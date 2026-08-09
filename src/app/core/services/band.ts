import { Injectable, inject } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { AlertType } from '../models/alert-type';
import {
  HeliBandConnectionSnapshot,
  HeliBandDataPayload,
  HeliBandEventPayload,
  HeliBandReadingOrigin,
  HeliBandStatusPayload,
  HeliBandUvPayload,
} from '../models/heliband-ble';
import { SunscreenApplication } from '../models/sunscreen-application';
import { DEFAULT_NOTIFICATION_PREFERENCES } from '../models/user';
import { UvLevel } from '../models/uv-level';
import { Bluetooth } from './bluetooth';
import { HeliBandDataSource } from './heliband-data-source';
import { NotificationService } from './notification';
import { SimulatedHeliBandDataSource } from './simulated-heliband-data-source';
import { Sunscreen } from './sunscreen';
import { Sync } from './sync';
import { UserProfileService } from './user-profile';
import { UvData } from './uv-data';
import { levelFromUvIndex, notificationFor } from './uv-guidance';

export interface CurrentUvReading {
  readonly uvIndex: number;
  readonly level: UvLevel;
  readonly measuredAt: Date;
  readonly timeValid: boolean;
  readonly origin: HeliBandReadingOrigin | 'STATUS';
}

export interface ActiveBandAlerts {
  readonly uv: boolean;
  readonly reapply: boolean;
}

export interface SunscreenApplicationResult {
  readonly application: SunscreenApplication;
  readonly sentToBand: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class Band {
  private readonly bluetooth = inject(Bluetooth);
  private readonly simulatedSource = inject(SimulatedHeliBandDataSource);
  private readonly source: HeliBandDataSource = environment.useSimulatedHardware
    ? this.simulatedSource
    : this.bluetooth;
  private readonly uvData = inject(UvData);
  private readonly sunscreen = inject(Sunscreen);
  private readonly sync = inject(Sync);
  private readonly notifications = inject(NotificationService);
  private readonly userProfile = inject(UserProfileService);
  private readonly currentUvSubject = new BehaviorSubject<CurrentUvReading | null>(null);
  private readonly activeAlertsSubject = new BehaviorSubject<ActiveBandAlerts>({
    uv: false,
    reapply: false,
  });
  private readingQueue: Promise<void> = Promise.resolve();
  private habitualSpf: SunscreenApplication['spf'] = null;

  readonly connection$: Observable<HeliBandConnectionSnapshot> =
    this.source.connection$;
  readonly currentUv$: Observable<CurrentUvReading | null> =
    this.currentUvSubject.asObservable();
  readonly activeAlerts$: Observable<ActiveBandAlerts> =
    this.activeAlertsSubject.asObservable();

  constructor() {
    const latest = this.uvData.readings[this.uvData.readings.length - 1];
    if (latest) {
      this.currentUvSubject.next({
        uvIndex: latest.uvIndex,
        level: latest.level,
        measuredAt: latest.measuredAt,
        timeValid: latest.timeValid,
        origin: latest.origin,
      });
    }

    this.source.data$.subscribe((payload) => this.handlePayload(payload));
    this.userProfile.profile$.subscribe((profile) => {
      const spf = profile?.habitualSpf ?? null;
      this.habitualSpf = this.isSupportedSpf(spf) ? spf : null;
      this.notifications.setPreferences(
        profile?.notificationPreferences ?? DEFAULT_NOTIFICATION_PREFERENCES,
      );
    });

    if (Capacitor.isNativePlatform()) {
      if (this.source.shouldReconnectAutomatically) {
        void this.reconnectRemembered();
      }
      void App.addListener('resume', () => {
        if (this.source.shouldReconnectAutomatically) {
          void this.reconnectRemembered();
        }
      });
    }
  }

  get connection(): HeliBandConnectionSnapshot {
    return this.source.connection;
  }

  get isReady(): boolean {
    return this.source.isReady;
  }

  async connect(): Promise<void> {
    await this.source.connectReady(false);
    try {
      await this.notifications.requestPermission();
    } catch (error: unknown) {
      console.warn('No pudimos solicitar permiso para las alertas del sistema:', error);
    }
  }

  async disconnect(): Promise<void> {
    await this.source.disconnect();
  }

  async retryTimeSync(): Promise<void> {
    await this.source.retryTimeSync();
  }

  async applySunscreen(
    spf: SunscreenApplication['spf'],
  ): Promise<SunscreenApplicationResult> {
    if (!this.source.isReady) {
      throw new Error('band/not-connected');
    }

    await this.source.sendSunscreenApplied();
    const application = this.sunscreen.registerApplication(spf, 'app', {
      remainingSeconds: 7200,
      syncedWithBand: true,
    });
    return { application, sentToBand: true };
  }

  async dismissAlert(type: 'UV' | 'REAPPLY'): Promise<boolean> {
    const confirmation = await this.source.dismissAlert(type);
    if (confirmation !== 'ALERT_DISMISSED_OK') return false;
    this.activeAlertsSubject.next({
      ...this.activeAlertsSubject.value,
      uv: type === 'UV' ? false : this.activeAlertsSubject.value.uv,
      reapply: type === 'REAPPLY' ? false : this.activeAlertsSubject.value.reapply,
    });
    return true;
  }

  private handlePayload(payload: HeliBandDataPayload): void {
    if (payload.type === 'uv') {
      this.readingQueue = this.readingQueue
        .then(() => this.persistAndAcknowledge(payload))
        .catch((error: unknown) => {
          console.error('No pudimos resguardar y confirmar la lectura UV:', error);
        });
      return;
    }
    if (payload.type === 'status') {
      this.handleStatus(payload);
      return;
    }
    if (payload.type === 'battery') return;
    this.handleEvent(payload);
  }

  private async persistAndAcknowledge(payload: HeliBandUvPayload): Promise<void> {
    const receivedAt = new Date();
    const result = await this.uvData.persistPayload(payload, receivedAt);

    this.currentUvSubject.next({
      uvIndex: result.reading.uvIndex,
      level: result.reading.level,
      measuredAt: result.reading.measuredAt,
      timeValid: result.reading.timeValid,
      origin: result.reading.origin,
    });

    if (result.reading.origin === 'RAPID_CHANGE') {
      this.activeAlertsSubject.next({
        ...this.activeAlertsSubject.value,
        uv: true,
      });
      this.addUvAlert(
        this.uvAlertId(payload.bootId, payload.timestampSeconds),
        result.reading.measuredAt,
        result.reading.uvIndex,
        result.reading.level,
      );
    }

    const confirmation = await this.source.sendAck(payload.sequence);
    if (confirmation !== 'ACK_OK') {
      console.info('ACK de lectura aceptado con estado alterno:', confirmation);
    }
    await this.sync.synchronizePending();
  }

  private handleStatus(status: HeliBandStatusPayload): void {
    const measuredAt = status.timeValid
      ? new Date(status.timestampSeconds * 1000)
      : new Date();
    if (Number.isFinite(status.uvIndex)) {
      this.currentUvSubject.next({
        uvIndex: status.uvIndex,
        level: status.level,
        measuredAt,
        timeValid: status.timeValid,
        origin: 'STATUS',
      });
    }
    this.sunscreen.reconcileTimer(
      status.remainingSeconds,
      status.sunscreenApplied && status.timerActive,
    );
    this.activeAlertsSubject.next({
      uv: status.uvAlertActive,
      reapply: status.reapplyAlertActive,
    });

    if (status.uvAlertActive) {
      this.addUvAlert(
        `status-uv:${status.bootId}`,
        measuredAt,
        status.uvIndex,
        status.level,
      );
    }
    if (status.reapplyAlertActive) {
      this.addReapplyAlert(
        `status-reapply:${status.bootId}`,
        measuredAt,
      );
    }
  }

  private handleEvent(event: HeliBandEventPayload): void {
    const occurredAt = event.timeValid
      ? new Date(event.timestampSeconds * 1000)
      : new Date();
    const eventId = [
      event.bootId,
      event.event,
      event.timestampSeconds,
      event.uptimeMs,
      event.origin,
    ].join(':');

    switch (event.event) {
      case 'sunscreen_applied':
        this.sunscreen.registerApplication(
          this.habitualSpf,
          event.origin === 'WRISTBAND' ? 'wristband' : 'app',
          {
            appliedAt: occurredAt,
            remainingSeconds: event.remainingSeconds,
            deviceEventId: eventId,
            syncedWithBand: true,
          },
        );
        break;
      case 'uv_alert_started':
        this.activeAlertsSubject.next({
          ...this.activeAlertsSubject.value,
          uv: true,
        });
        this.addUvAlert(
          this.uvAlertId(event.bootId, event.timestampSeconds),
          occurredAt,
          event.uvIndex,
          levelFromUvIndex(event.uvIndex),
        );
        break;
      case 'uv_alert_dismissed':
        this.activeAlertsSubject.next({
          ...this.activeAlertsSubject.value,
          uv: false,
        });
        break;
      case 'reapply_alert_started':
        this.activeAlertsSubject.next({
          ...this.activeAlertsSubject.value,
          reapply: true,
        });
        this.sunscreen.reconcileTimer(event.remainingSeconds);
        this.addReapplyAlert(eventId, occurredAt);
        break;
      case 'reapply_alert_dismissed':
        this.activeAlertsSubject.next({
          ...this.activeAlertsSubject.value,
          reapply: false,
        });
        break;
    }
  }

  private addUvAlert(
    id: string,
    createdAt: Date,
    uvIndex: number,
    level: UvLevel,
  ): void {
    const guidance = notificationFor(uvIndex, level);
    void this.notifications.addAlert({
      id,
      type: AlertType.ElevatedUv,
      title: guidance.title,
      message: guidance.message,
      createdAt,
    });
  }

  private uvAlertId(bootId: number, timestampSeconds: number): string {
    return `uv-alert:${bootId}:${timestampSeconds}`;
  }

  private addReapplyAlert(id: string, createdAt: Date): void {
    void this.notifications.addAlert({
      id,
      type: AlertType.SunscreenReminder,
      title: 'Es momento de reaplicar',
      message: 'Han transcurrido dos horas desde la última aplicación registrada.',
      createdAt,
    });
  }

  private async reconnectRemembered(): Promise<void> {
    if (this.source.isReady) return;
    try {
      await this.source.reconnectAutomatically();
    } catch (error: unknown) {
      console.warn('No fue posible reconectar HeliBand al reanudar:', error);
    }
  }

  private isSupportedSpf(value: number | null): value is 15 | 30 | 50 | 70 | 100 {
    return value !== null && [15, 30, 50, 70, 100].includes(value);
  }
}
