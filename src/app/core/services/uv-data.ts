import { Injectable, inject } from '@angular/core';
import { Auth, authState } from '@angular/fire/auth';
import { BehaviorSubject, Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  HeliBandUvPayload,
  PersistReadingResult,
} from '../models/heliband-ble';
import { SyncStatus } from '../models/sync-status';
import { UvReading } from '../models/uv-reading';
import { LocalStorage } from './local-storage';

interface StoredUvReading extends Omit<UvReading, 'measuredAt' | 'receivedAt'> {
  readonly measuredAt: string;
  readonly receivedAt: string;
}

const STORAGE_PREFIX = 'heliband:uv-readings:v1';

@Injectable({
  providedIn: 'root',
})
export class UvData {
  private readonly localStorage = inject(LocalStorage);
  private readonly auth = inject(Auth, { optional: true });
  private readonly readingsSubject = new BehaviorSubject<readonly UvReading[]>([]);
  private loadedStorageKey = '';

  readonly readings$: Observable<readonly UvReading[]> =
    this.readingsSubject.asObservable();
  readonly latestReading$: Observable<UvReading | null> = this.readings$.pipe(
    map((readings) => readings[readings.length - 1] ?? null),
  );

  constructor() {
    this.ensureLoaded();
    if (this.auth) {
      authState(this.auth).subscribe(() => this.ensureLoaded());
    }
  }

  get readings(): readonly UvReading[] {
    this.ensureLoaded();
    return this.readingsSubject.value;
  }

  async persistPayload(
    payload: HeliBandUvPayload,
    receivedAt = new Date(),
  ): Promise<PersistReadingResult<UvReading>> {
    this.ensureLoaded();
    const deviceRecordId = `${payload.bootId}:${payload.sequence}`;
    const existing = this.readingsSubject.value.find(
      (reading) => reading.deviceRecordId === deviceRecordId,
    );

    if (existing) {
      return { reading: existing, inserted: false };
    }

    const deviceDate = new Date(payload.timestampSeconds * 1000);
    const measuredAt = payload.timeValid && !Number.isNaN(deviceDate.getTime())
      ? deviceDate
      : receivedAt;
    const reading: UvReading = {
      id: deviceRecordId,
      deviceRecordId,
      bootId: payload.bootId,
      sequence: payload.sequence,
      uvIndex: payload.uvIndex,
      rawValue: payload.rawValue,
      level: payload.level,
      measuredAt,
      receivedAt,
      deviceTimestampSeconds: payload.timestampSeconds,
      timeValid: payload.timeValid,
      uptimeMs: payload.uptimeMs,
      origin: payload.origin,
      source: environment.useSimulatedHardware ? 'simulated' : 'band',
      syncStatus: SyncStatus.Pending,
    };
    const next = [...this.readingsSubject.value, reading]
      .sort((left, right) => left.measuredAt.getTime() - right.measuredAt.getTime());

    this.persist(next);
    this.readingsSubject.next(next);
    return { reading, inserted: true };
  }

  has(deviceRecordId: string): boolean {
    this.ensureLoaded();
    return this.readingsSubject.value.some(
      (reading) => reading.deviceRecordId === deviceRecordId,
    );
  }

  markSynced(deviceRecordId: string): void {
    this.ensureLoaded();
    const next = this.readingsSubject.value.map((reading) =>
      reading.deviceRecordId === deviceRecordId
        ? { ...reading, syncStatus: SyncStatus.Synced }
        : reading,
    );
    this.persist(next);
    this.readingsSubject.next(next);
  }

  private persist(readings: readonly UvReading[]): void {
    const stored = readings.map<StoredUvReading>((reading) => ({
      ...reading,
      measuredAt: reading.measuredAt.toISOString(),
      receivedAt: reading.receivedAt.toISOString(),
    }));
    const key = this.storageKey();
    this.localStorage.set(key, stored);

    const verification = this.localStorage.get<readonly StoredUvReading[]>(key);
    if (
      !verification ||
      verification.length !== stored.length ||
      stored.some((reading) => !verification.some(
        (verified) => verified.deviceRecordId === reading.deviceRecordId,
      ))
    ) {
      throw new Error('La lectura no pudo verificarse en el almacenamiento local.');
    }
  }

  private ensureLoaded(): void {
    const key = this.storageKey();
    if (this.loadedStorageKey === key) return;

    const stored = this.localStorage.get<readonly StoredUvReading[]>(key) ?? [];
    const readings = stored
      .map((reading) => this.restore(reading))
      .filter((reading): reading is UvReading => reading !== null)
      .sort((left, right) => left.measuredAt.getTime() - right.measuredAt.getTime());
    this.loadedStorageKey = key;
    this.readingsSubject.next(readings);
  }

  private restore(reading: StoredUvReading): UvReading | null {
    const measuredAt = new Date(reading.measuredAt);
    const receivedAt = new Date(reading.receivedAt);
    if (Number.isNaN(measuredAt.getTime()) || Number.isNaN(receivedAt.getTime())) {
      return null;
    }
    return { ...reading, measuredAt, receivedAt };
  }

  private storageKey(): string {
    return `${STORAGE_PREFIX}:${this.auth?.currentUser?.uid ?? 'local'}`;
  }
}
