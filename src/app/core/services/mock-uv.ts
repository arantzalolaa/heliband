import { Injectable } from '@angular/core';

import { UvLevel } from '../models/uv-level';
import { UvReading } from '../models/uv-reading';
import { SyncStatus } from '../models/sync-status';

@Injectable({
  providedIn: 'root',
})
export class MockUv {
  getCurrentReading(): UvReading {
    return {
      id: 'mock-uv-current',
      deviceRecordId: 'simulated:1',
      bootId: 0,
      sequence: 1,
      uvIndex: 6.4,
      rawValue: 0,
      level: UvLevel.High,
      measuredAt: new Date(Date.now() - 2 * 60 * 1000),
      receivedAt: new Date(Date.now() - 2 * 60 * 1000),
      deviceTimestampSeconds: Math.floor((Date.now() - 2 * 60 * 1000) / 1000),
      timeValid: true,
      uptimeMs: 0,
      origin: 'PERIODIC',
      source: 'simulated',
      syncStatus: SyncStatus.Pending,
    };
  }
}
