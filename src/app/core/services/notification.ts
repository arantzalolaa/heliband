import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { BehaviorSubject, Observable } from 'rxjs';

import { Alert } from '../models/alert';
import { AlertType } from '../models/alert-type';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NotificationPreferences,
} from '../models/user';
import { LocalStorage } from './local-storage';

export type NotificationPermissionState =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly channelId = 'heliband-alerts';
  private readonly localStorage = inject(LocalStorage);
  private readonly storageKey = 'heliband:alerts:v1';
  private readonly alertsSubject = new BehaviorSubject<readonly Alert[]>(
    this.restoreAlerts(),
  );
  private preferences: NotificationPreferences = {
    ...DEFAULT_NOTIFICATION_PREFERENCES,
  };

  readonly alerts$: Observable<readonly Alert[]> = this.alertsSubject.asObservable();

  get permission(): NotificationPermissionState {
    if (Capacitor.isNativePlatform()) return 'default';
    if (typeof window === 'undefined') {
      return 'unsupported';
    }

    const notificationApi = window.Notification;

    if (!notificationApi) {
      return 'unsupported';
    }

    return notificationApi.permission;
  }

  async requestPermission():
    Promise<NotificationPermissionState> {
    if (Capacitor.isNativePlatform()) {
      const current = await LocalNotifications.checkPermissions();
      const permission = current.display === 'prompt' || current.display === 'prompt-with-rationale'
        ? await LocalNotifications.requestPermissions()
        : current;

      if (permission.display === 'granted') {
        await this.prepareNativeChannel();
      }

      return this.normalizeNativePermission(permission.display);
    }

    if (typeof window === 'undefined') {
      return 'unsupported';
    }

    const notificationApi = window.Notification;

    if (!notificationApi) {
      return 'unsupported';
    }

    return notificationApi.requestPermission();
  }

  setPreferences(preferences: NotificationPreferences): void {
    this.preferences = { ...preferences };
  }

  getRecentAlerts(limit = 20): readonly Alert[] {
    return this.alertsSubject.value.slice(0, limit);
  }

  get hasUnreadAlerts(): boolean {
    return this.alertsSubject.value.some((alert) => !alert.readAt);
  }

  get unreadAlertCount(): number {
    return this.alertsSubject.value.filter((alert) => !alert.readAt).length;
  }

  markAllAsRead(readAt = new Date()): void {
    if (!this.hasUnreadAlerts) return;
    const next = this.alertsSubject.value.map((alert) =>
      alert.readAt ? alert : { ...alert, readAt },
    );
    this.alertsSubject.next(next);
    this.persistAlerts(next);
  }

  async addAlert(alert: Alert): Promise<void> {
    if (this.alertsSubject.value.some((current) => current.id === alert.id)) return;
    const unreadAlert: Alert = { ...alert, readAt: null };
    const next = [unreadAlert, ...this.alertsSubject.value].slice(0, 50);
    this.alertsSubject.next(next);
    this.persistAlerts(next);
    try {
      await this.presentSystemNotification(alert);
    } catch (error: unknown) {
      console.error('No pudimos mostrar la notificación del sistema:', error);
    }
  }

  private async presentSystemNotification(alert: Alert): Promise<void> {
    if (!this.shouldPresentSystemNotification(alert.type)) return;

    if (Capacitor.isNativePlatform()) {
      const permission = await LocalNotifications.checkPermissions();
      if (permission.display !== 'granted') return;
      await this.prepareNativeChannel();
      await LocalNotifications.schedule({
        notifications: [{
          id: this.toNativeNotificationId(alert.id),
          title: alert.title,
          body: alert.message,
          largeBody: alert.message,
          channelId: this.channelId,
          group: 'heliband-alerts',
          autoCancel: true,
          extra: { alertId: alert.id, alertType: alert.type },
        }],
      });
      return;
    }

    if (typeof window !== 'undefined' && window.Notification?.permission === 'granted') {
      new window.Notification(alert.title, {
        body: alert.message,
        tag: alert.id,
      });
    }
  }

  private shouldPresentSystemNotification(type: AlertType): boolean {
    if (!this.preferences.enabled) return false;
    if (type === AlertType.ElevatedUv) return this.preferences.uvLevelAlerts;
    return this.preferences.sunscreenReminders;
  }

  private async prepareNativeChannel(): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') return;
    await LocalNotifications.createChannel({
      id: this.channelId,
      name: 'Alertas de HeliBand',
      description: 'Avisos de exposición UV y recordatorios de protector solar.',
      importance: 4,
      visibility: 1,
      lights: true,
      lightColor: '#FF6A4D',
      vibration: true,
    });
  }

  private normalizeNativePermission(
    permission: 'prompt' | 'prompt-with-rationale' | 'granted' | 'denied',
  ): NotificationPermissionState {
    if (permission === 'granted' || permission === 'denied') return permission;
    return 'default';
  }

  private toNativeNotificationId(id: string): number {
    let hash = 0;
    for (const character of id) {
      hash = ((hash * 31) + character.charCodeAt(0)) | 0;
    }
    return (hash & 0x7fffffff) || 1;
  }

  private restoreAlerts(): readonly Alert[] {
    const stored = this.localStorage.get<readonly (Omit<Alert, 'createdAt' | 'readAt'> & {
      readonly createdAt: string;
      readonly readAt?: string | null;
    })[]>(this.storageKey) ?? [];
    return stored
      .map((alert) => ({
        ...alert,
        createdAt: new Date(alert.createdAt),
        readAt: alert.readAt ? new Date(alert.readAt) : null,
      }))
      .filter((alert) =>
        !Number.isNaN(alert.createdAt.getTime()) &&
        (!alert.readAt || !Number.isNaN(alert.readAt.getTime())),
      );
  }

  private persistAlerts(alerts: readonly Alert[]): void {
    this.localStorage.set(
      this.storageKey,
      alerts.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
        readAt: item.readAt?.toISOString() ?? null,
      })),
    );
  }
}
