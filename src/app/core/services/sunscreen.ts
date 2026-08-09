import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { BehaviorSubject, Observable } from 'rxjs';

import {
  SunscreenApplication,
  SunscreenTimerState,
} from '../models/sunscreen-application';
import { LocalStorage } from './local-storage';

type SupportedSpf = 15 | 30 | 50 | 70 | 100;

interface StoredSunscreenApplication
  extends Omit<SunscreenApplication, 'appliedAt' | 'nextReminderAt'> {
  readonly appliedAt: string;
  readonly nextReminderAt: string;
}

interface StoredSunscreenState {
  readonly applications: readonly StoredSunscreenApplication[];
  readonly timer: {
    readonly active: boolean;
    readonly remainingSeconds: number;
    readonly anchoredAt: string;
    readonly expiresAt: string | null;
  };
}

const STORAGE_PREFIX = 'heliband:sunscreen:v1';
const REMINDER_SECONDS = 7200;
const MAX_RECENT_APPLICATIONS = 50;
const EMPTY_TIMER: SunscreenTimerState = {
  active: false,
  remainingSeconds: 0,
  anchoredAt: new Date(0),
  expiresAt: null,
};

@Injectable({
  providedIn: 'root',
})
export class Sunscreen {
  private readonly localStorage = inject(LocalStorage);
  private readonly auth = inject(Auth, { optional: true });
  private readonly applicationsSubject =
    new BehaviorSubject<readonly SunscreenApplication[]>([]);
  private readonly timerSubject = new BehaviorSubject<SunscreenTimerState>(EMPTY_TIMER);
  private loadedStorageKey = '';

  readonly applications$: Observable<readonly SunscreenApplication[]> =
    this.applicationsSubject.asObservable();
  readonly timer$: Observable<SunscreenTimerState> = this.timerSubject.asObservable();

  constructor() {
    this.ensureLoaded();
  }

  get applications(): readonly SunscreenApplication[] {
    this.ensureLoaded();
    return this.applicationsSubject.value;
  }

  get timer(): SunscreenTimerState {
    this.ensureLoaded();
    return this.timerSubject.value;
  }

  getLatestApplication(): SunscreenApplication | null {
    return this.applications[0] ?? null;
  }

  getRecentApplications(limit = 5): readonly SunscreenApplication[] {
    return this.applications.slice(0, limit);
  }

  registerApplication(
    spf: SupportedSpf | null,
    source: SunscreenApplication['source'],
    options: {
      readonly appliedAt?: Date;
      readonly remainingSeconds?: number;
      readonly deviceEventId?: string | null;
      readonly syncedWithBand?: boolean;
    } = {},
  ): SunscreenApplication {
    this.ensureLoaded();
    const appliedAt = options.appliedAt ?? new Date();
    const remainingSeconds = this.normalizeRemaining(
      options.remainingSeconds ?? REMINDER_SECONDS,
    );
    const deviceEventId = options.deviceEventId ?? null;

    if (deviceEventId) {
      const duplicate = this.applicationsSubject.value.find(
        (application) => application.deviceEventId === deviceEventId,
      );
      if (duplicate) {
        this.reconcileTimer(remainingSeconds);
        return duplicate;
      }
    }

    const recentEquivalent = this.applicationsSubject.value.find((application) =>
      application.source === source &&
      Math.abs(application.appliedAt.getTime() - appliedAt.getTime()) <= 10_000,
    );
    if (recentEquivalent) {
      let result = recentEquivalent;
      if (deviceEventId && recentEquivalent.deviceEventId !== deviceEventId) {
        result = {
          ...recentEquivalent,
          deviceEventId,
          syncedWithBand: true,
        };
        this.applicationsSubject.next(
          this.applicationsSubject.value.map((application) =>
            application.id === recentEquivalent.id ? result : application,
          ),
        );
      }
      this.reconcileTimer(remainingSeconds);
      return result;
    }

    const application: SunscreenApplication = {
      id: deviceEventId ?? `${source}:${appliedAt.getTime()}`,
      appliedAt,
      nextReminderAt: new Date(appliedAt.getTime() + remainingSeconds * 1000),
      spf,
      source,
      deviceEventId,
      syncedWithBand: options.syncedWithBand ?? source === 'wristband',
    };
    const next = [application, ...this.applicationsSubject.value]
      .slice(0, MAX_RECENT_APPLICATIONS);
    this.applicationsSubject.next(next);
    this.reconcileTimer(remainingSeconds);
    this.persist();
    return application;
  }

  reconcileTimer(remainingSeconds: number, active = remainingSeconds > 0): void {
    this.ensureLoaded();
    const normalized = this.normalizeRemaining(remainingSeconds);
    const anchoredAt = new Date();
    this.timerSubject.next({
      active: active && normalized > 0,
      remainingSeconds: normalized,
      anchoredAt,
      expiresAt: active && normalized > 0
        ? new Date(anchoredAt.getTime() + normalized * 1000)
        : null,
    });
    this.persist();
  }

  removeLatestApplication(): void {
    this.ensureLoaded();
    const next = this.applicationsSubject.value.slice(1);
    this.applicationsSubject.next(next);
    const latest = next[0];
    if (latest) {
      const remaining = Math.max(
        0,
        Math.floor((latest.nextReminderAt.getTime() - Date.now()) / 1000),
      );
      this.reconcileTimer(remaining);
    } else {
      this.timerSubject.next(EMPTY_TIMER);
    }
    this.persist();
  }

  private ensureLoaded(): void {
    const key = this.storageKey();
    if (this.loadedStorageKey === key) return;
    this.loadedStorageKey = key;

    const stored = this.localStorage.get<StoredSunscreenState>(key);
    if (!stored) {
      this.applicationsSubject.next([]);
      this.timerSubject.next(EMPTY_TIMER);
      return;
    }

    const applications = stored.applications
      .map((application) => this.restoreApplication(application))
      .filter((application): application is SunscreenApplication => application !== null);
    const anchoredAt = new Date(stored.timer.anchoredAt);
    const expiresAt = stored.timer.expiresAt ? new Date(stored.timer.expiresAt) : null;
    this.applicationsSubject.next(applications);
    this.timerSubject.next({
      active: stored.timer.active && Boolean(expiresAt && expiresAt.getTime() > Date.now()),
      remainingSeconds: stored.timer.remainingSeconds,
      anchoredAt: Number.isNaN(anchoredAt.getTime()) ? new Date() : anchoredAt,
      expiresAt: expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
    });
  }

  private persist(): void {
    if (!this.loadedStorageKey) return;
    const timer = this.timerSubject.value;
    const state: StoredSunscreenState = {
      applications: this.applicationsSubject.value.map((application) => ({
        ...application,
        appliedAt: application.appliedAt.toISOString(),
        nextReminderAt: application.nextReminderAt.toISOString(),
      })),
      timer: {
        ...timer,
        anchoredAt: timer.anchoredAt.toISOString(),
        expiresAt: timer.expiresAt?.toISOString() ?? null,
      },
    };
    this.localStorage.set(this.loadedStorageKey, state);
  }

  private restoreApplication(
    application: StoredSunscreenApplication,
  ): SunscreenApplication | null {
    const appliedAt = new Date(application.appliedAt);
    const nextReminderAt = new Date(application.nextReminderAt);
    if (Number.isNaN(appliedAt.getTime()) || Number.isNaN(nextReminderAt.getTime())) {
      return null;
    }
    return { ...application, appliedAt, nextReminderAt };
  }

  private normalizeRemaining(value: number): number {
    return Math.min(Math.max(Math.floor(value), 0), REMINDER_SECONDS);
  }

  private storageKey(): string {
    return `${STORAGE_PREFIX}:${this.auth?.currentUser?.uid ?? 'local'}`;
  }
}
