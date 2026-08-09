import { SyncStatus } from './sync-status';
import { HeliBandReadingOrigin } from './heliband-ble';
import { UvLevel } from './uv-level';

export interface UvReading {
  readonly id: string;
  readonly deviceRecordId: string;
  readonly bootId: number;
  readonly sequence: number;
  readonly uvIndex: number;
  readonly rawValue: number;
  readonly level: UvLevel;
  readonly measuredAt: Date;
  readonly receivedAt: Date;
  readonly deviceTimestampSeconds: number;
  readonly timeValid: boolean;
  readonly uptimeMs: number;
  readonly origin: HeliBandReadingOrigin;
  readonly source: 'band' | 'simulated';
  readonly syncStatus: SyncStatus;
}
