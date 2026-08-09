import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

import {
  HeliBandConfirmation,
  HeliBandConnectionSnapshot,
  HeliBandDataPayload,
} from '../models/heliband-ble';
import { UvLevel } from '../models/uv-level';
import { HeliBandDataSource } from './heliband-data-source';

const SIMULATED_DEVICE_ID = 'heliband-simulator';

const INITIAL_CONNECTION: HeliBandConnectionSnapshot = {
  state: 'idle',
  platformSupported: true,
  bluetoothEnabled: true,
  device: {
    id: SIMULATED_DEVICE_ID,
    name: 'HeliBand (simulación)',
    rssi: -48,
  },
  confirmationSubscribed: false,
  dataSubscribed: false,
  mtu: 185,
  status: null,
  battery: null,
  lastReadingAt: null,
  lastConnectedAt: null,
  reconnectAttempt: 0,
  errorMessage: null,
};

/** Origen determinista y explícito para revisar la UI sin hardware. */
@Injectable({ providedIn: 'root' })
export class SimulatedHeliBandDataSource implements HeliBandDataSource {
  private readonly connectionSubject =
    new BehaviorSubject<HeliBandConnectionSnapshot>(INITIAL_CONNECTION);
  private readonly dataSubject = new Subject<HeliBandDataPayload>();
  private readonly bootId = 900001;
  private sequence = 0;

  readonly connection$: Observable<HeliBandConnectionSnapshot> =
    this.connectionSubject.asObservable();
  readonly data$: Observable<HeliBandDataPayload> = this.dataSubject.asObservable();

  get connection(): HeliBandConnectionSnapshot {
    return this.connectionSubject.value;
  }

  get isReady(): boolean {
    return this.connection.state === 'ready';
  }

  get shouldReconnectAutomatically(): boolean {
    return this.connection.state === 'disconnected';
  }

  async connectReady(): Promise<void> {
    const now = new Date();
    const timestampSeconds = Math.floor(now.getTime() / 1000);
    const status = {
      type: 'status' as const,
      bootId: this.bootId,
      sequence: this.sequence,
      timestampSeconds,
      timeValid: true,
      uvIndex: 6.4,
      level: UvLevel.High,
      sunscreenApplied: false,
      timerActive: false,
      remainingSeconds: 0,
      uvAlertActive: false,
      reapplyAlertActive: false,
      bufferedReadings: 0,
      lostReadings: 0,
      storageAvailable: true,
    };
    const battery = {
      type: 'battery' as const,
      percentage: 82,
      voltage: 4.02,
      low: false,
      critical: false,
    };
    this.connectionSubject.next({
      ...this.connection,
      state: 'ready',
      confirmationSubscribed: true,
      dataSubscribed: true,
      status,
      battery,
      lastConnectedAt: now,
      errorMessage: null,
    });
    this.dataSubject.next(status);
    this.dataSubject.next(battery);
    this.emitReading(timestampSeconds);
  }

  reconnectAutomatically(): Promise<void> {
    return this.connectReady();
  }

  async disconnect(): Promise<void> {
    this.connectionSubject.next({
      ...this.connection,
      state: 'disconnected',
      confirmationSubscribed: false,
      dataSubscribed: false,
      status: null,
      battery: null,
    });
  }

  async retryTimeSync(): Promise<void> {
    if (!this.isReady) throw new Error('El simulador no está conectado.');
  }

  async sendAck(_sequence: number): Promise<HeliBandConfirmation> {
    return 'ACK_OK';
  }

  async sendSunscreenApplied(): Promise<HeliBandConfirmation> {
    if (!this.isReady) throw new Error('El simulador no está conectado.');
    const now = new Date();
    this.dataSubject.next({
      type: 'event',
      event: 'sunscreen_applied',
      origin: 'APP',
      bootId: this.bootId,
      timestampSeconds: Math.floor(now.getTime() / 1000),
      timeValid: true,
      uptimeMs: 1,
      uvIndex: 6.4,
      remainingSeconds: 7200,
    });
    return 'SUNSCREEN_APPLIED_OK';
  }

  async dismissAlert(_type: 'UV' | 'REAPPLY'): Promise<HeliBandConfirmation> {
    return 'ALERT_DISMISSED_OK';
  }

  private emitReading(timestampSeconds: number): void {
    this.sequence += 1;
    this.dataSubject.next({
      type: 'uv',
      bootId: this.bootId,
      sequence: this.sequence,
      timestampSeconds,
      timeValid: true,
      uptimeMs: this.sequence * 120_000,
      rawValue: 14766,
      uvIndex: 6.4,
      level: UvLevel.High,
      origin: 'PERIODIC',
    });
    this.connectionSubject.next({
      ...this.connection,
      lastReadingAt: new Date(timestampSeconds * 1000),
    });
  }
}
