import {
  EnvironmentInjector,
  Injectable,
  inject,
  runInInjectionContext,
} from '@angular/core';
import { Auth, authState } from '@angular/fire/auth';
import {
  Firestore,
  Timestamp,
  doc,
  serverTimestamp,
  setDoc,
} from '@angular/fire/firestore';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';

import { SyncRecord } from '../models/sync-record';
import { SyncStatus } from '../models/sync-status';
import { Network } from './network';
import { UvData } from './uv-data';

@Injectable({
  providedIn: 'root',
})
export class Sync {
  private readonly uvData = inject(UvData);
  private readonly network = inject(Network);
  private readonly auth = inject(Auth, { optional: true });
  private readonly firestore = inject(Firestore, { optional: true });
  private readonly injector = inject(EnvironmentInjector);
  private synchronization: Promise<void> | null = null;
  private lastSuccessfulSyncAt: Date | null = null;
  private progressPercentage: number | null = null;
  private readonly recordSubject = new BehaviorSubject<SyncRecord>({
    status: SyncStatus.Synced,
    isOnline: this.network.isOnline,
    cloudSyncConfigured: Boolean(this.auth && this.firestore),
    pendingReadings: 0,
    progressPercentage: null,
    lastSuccessfulSyncAt: null,
  });

  readonly record$: Observable<SyncRecord> = this.recordSubject.asObservable();

  constructor() {
    combineLatest([this.uvData.readings$, this.network.online$]).subscribe(
      ([readings, isOnline]) => {
        const pendingReadings = readings.filter(
          (reading) => reading.syncStatus !== SyncStatus.Synced,
        ).length;
        this.updateRecord(pendingReadings, isOnline);

        if (isOnline && pendingReadings > 0) {
          void this.synchronizePending();
        }
      },
    );

    if (this.auth) {
      authState(this.auth).subscribe((user) => {
        if (user && this.network.isOnline) {
          void this.synchronizePending();
        }
      });
    }
  }

  get record(): SyncRecord {
    return this.recordSubject.value;
  }

  async synchronizePending(): Promise<void> {
    if (this.synchronization) return this.synchronization;
    if (
      !this.network.isOnline ||
      !this.auth?.currentUser ||
      !this.firestore ||
      this.record.pendingReadings === 0
    ) {
      return;
    }

    this.synchronization = this.performSynchronization();
    try {
      await this.synchronization;
    } finally {
      this.synchronization = null;
    }
  }

  private async performSynchronization(): Promise<void> {
    const user = this.auth?.currentUser;
    const firestore = this.firestore;
    if (!user || !firestore) return;

    const pending = this.uvData.readings.filter(
      (reading) => reading.syncStatus !== SyncStatus.Synced,
    );
    if (pending.length === 0) return;

    this.progressPercentage = 0;
    this.recordSubject.next({
      ...this.record,
      status: SyncStatus.Syncing,
      progressPercentage: 0,
    });

    try {
      for (const [index, reading] of pending.entries()) {
        if (!this.network.isOnline || this.auth?.currentUser?.uid !== user.uid) {
          break;
        }

        await runInInjectionContext(this.injector, () => setDoc(
          doc(firestore, 'users', user.uid, 'uvReadings', reading.deviceRecordId),
          {
            id: reading.id,
            deviceRecordId: reading.deviceRecordId,
            bootId: reading.bootId,
            sequence: reading.sequence,
            uvIndex: reading.uvIndex,
            rawValue: reading.rawValue,
            level: reading.level,
            measuredAt: Timestamp.fromDate(reading.measuredAt),
            receivedAt: Timestamp.fromDate(reading.receivedAt),
            deviceTimestampSeconds: reading.deviceTimestampSeconds,
            timeValid: reading.timeValid,
            uptimeMs: reading.uptimeMs,
            origin: reading.origin,
            source: reading.source,
            syncedAt: serverTimestamp(),
          },
          { merge: true },
        ));

        this.uvData.markSynced(reading.deviceRecordId);
        this.progressPercentage = Math.round(((index + 1) / pending.length) * 100);
        this.recordSubject.next({
          ...this.record,
          status: SyncStatus.Syncing,
          progressPercentage: this.progressPercentage,
        });
      }

      const remaining = this.uvData.readings.filter(
        (reading) => reading.syncStatus !== SyncStatus.Synced,
      ).length;
      if (remaining === 0) {
        this.lastSuccessfulSyncAt = new Date();
        this.progressPercentage = 100;
        this.recordSubject.next({
          status: SyncStatus.Synced,
          isOnline: this.network.isOnline,
          cloudSyncConfigured: true,
          pendingReadings: 0,
          progressPercentage: 100,
          lastSuccessfulSyncAt: this.lastSuccessfulSyncAt,
        });
      } else {
        this.progressPercentage = null;
        this.recordSubject.next({
          status: SyncStatus.Pending,
          isOnline: this.network.isOnline,
          cloudSyncConfigured: true,
          pendingReadings: remaining,
          progressPercentage: null,
          lastSuccessfulSyncAt: this.lastSuccessfulSyncAt,
        });
      }
    } catch (error: unknown) {
      console.error('No pudimos sincronizar las lecturas pendientes:', error);
      this.progressPercentage = null;
      this.recordSubject.next({
        ...this.record,
        status: this.network.isOnline ? SyncStatus.Error : SyncStatus.Pending,
        isOnline: this.network.isOnline,
        progressPercentage: null,
      });
    }
  }

  private updateRecord(pendingReadings: number, isOnline: boolean): void {
    const isSynchronizing = this.synchronization !== null;
    this.recordSubject.next({
      status: isSynchronizing
        ? SyncStatus.Syncing
        : pendingReadings > 0
          ? SyncStatus.Pending
          : SyncStatus.Synced,
      isOnline,
      cloudSyncConfigured: Boolean(this.auth && this.firestore),
      pendingReadings,
      progressPercentage: isSynchronizing ? this.progressPercentage : null,
      lastSuccessfulSyncAt: this.lastSuccessfulSyncAt,
    });
  }
}
