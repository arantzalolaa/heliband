import { Injectable } from '@angular/core';

import { SyncRecord } from '../models/sync-record';
import { SyncStatus } from '../models/sync-status';

@Injectable({
  providedIn: 'root',
})
export class MockSync {
  getCurrentStatus(): SyncRecord {
    return {
      status: SyncStatus.Pending,
      isOnline: false,
      cloudSyncConfigured: false,
      pendingReadings: 1,
      progressPercentage: null,
      lastSuccessfulSyncAt: new Date(Date.now() - 18 * 60 * 1000),
    };
  }
}
