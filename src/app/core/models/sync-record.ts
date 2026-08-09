import { SyncStatus } from './sync-status';

export interface SyncRecord {
  readonly status: SyncStatus;
  readonly isOnline: boolean;
  readonly cloudSyncConfigured: boolean;
  readonly pendingReadings: number;
  readonly progressPercentage: number | null;
  readonly lastSuccessfulSyncAt: Date | null;
}
