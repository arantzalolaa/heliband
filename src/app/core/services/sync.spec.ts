import { TestBed } from '@angular/core/testing';

import { SyncStatus } from '../models/sync-status';
import { UvLevel } from '../models/uv-level';
import { Sync } from './sync';
import { UvData } from './uv-data';

describe('Sync', () => {
  let service: Sync;

  beforeEach(() => {
    localStorage.removeItem('heliband:uv-readings:v1:local');
    TestBed.configureTestingModule({});
    service = TestBed.inject(Sync);
  });

  afterEach(() => {
    localStorage.removeItem('heliband:uv-readings:v1:local');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('keeps a durable reading pending when no authenticated cloud is available', async () => {
    const uvData = TestBed.inject(UvData);
    await uvData.persistPayload({
      type: 'uv',
      bootId: 2,
      sequence: 8,
      timestampSeconds: 1786042200,
      timeValid: true,
      uptimeMs: 900,
      rawValue: 80,
      uvIndex: 5.2,
      level: UvLevel.Moderate,
      origin: 'PERIODIC',
    });

    await service.synchronizePending();

    expect(service.record.status).toBe(SyncStatus.Pending);
    expect(service.record.pendingReadings).toBe(1);
    expect(service.record.progressPercentage).toBeNull();
    expect(uvData.readings[0].syncStatus).toBe(SyncStatus.Pending);
  });
});
