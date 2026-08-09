import { TestBed } from '@angular/core/testing';

import { UvData } from './uv-data';
import { LocalStorage } from './local-storage';
import { UvLevel } from '../models/uv-level';

describe('UvData', () => {
  let service: UvData;

  beforeEach(() => {
    localStorage.removeItem('heliband:uv-readings:v1:local');
    TestBed.configureTestingModule({ providers: [LocalStorage] });
    service = TestBed.inject(UvData);
  });

  afterEach(() => {
    localStorage.removeItem('heliband:uv-readings:v1:local');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('deduplicates readings using bootId and sequence', async () => {
    const payload = {
      type: 'uv' as const,
      bootId: 44,
      sequence: 7,
      timestampSeconds: 1786042200,
      timeValid: true,
      uptimeMs: 1000,
      rawValue: 100,
      uvIndex: 6.4,
      level: UvLevel.High,
      origin: 'PERIODIC' as const,
    };

    const first = await service.persistPayload(payload);
    const duplicate = await service.persistPayload(payload);

    expect(first.inserted).toBeTrue();
    expect(duplicate.inserted).toBeFalse();
    expect(service.readings.length).toBe(1);
    expect(service.readings[0].deviceRecordId).toBe('44:7');
  });

  it('uses receivedAt without presenting it as an exact device time when tv=0', async () => {
    const receivedAt = new Date('2026-08-06T18:00:00.000Z');
    const result = await service.persistPayload({
      type: 'uv', bootId: 8, sequence: 1, timestampSeconds: 0,
      timeValid: false, uptimeMs: 200, rawValue: 5, uvIndex: 0.2,
      level: UvLevel.Low, origin: 'STARTUP',
    }, receivedAt);

    expect(result.reading.timeValid).toBeFalse();
    expect(result.reading.deviceTimestampSeconds).toBe(0);
    expect(result.reading.measuredAt).toEqual(receivedAt);
    expect(result.reading.receivedAt).toEqual(receivedAt);
  });
});
