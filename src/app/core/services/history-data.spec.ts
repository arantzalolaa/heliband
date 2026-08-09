import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { SyncStatus } from '../models/sync-status';
import { UvLevel } from '../models/uv-level';
import { UvReading } from '../models/uv-reading';
import { HistoryData } from './history-data';
import { Sunscreen } from './sunscreen';
import { UvData } from './uv-data';

describe('HistoryData', () => {
  const readings = [
    reading('1:1', 3.2, 'PERIODIC', new Date(2026, 7, 6, 10, 0)),
    reading('1:2', 6.4, 'BUTTON', new Date(2026, 7, 6, 10, 2)),
  ];
  let service: HistoryData;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        HistoryData,
        {
          provide: UvData,
          useValue: {
            readings,
            readings$: new BehaviorSubject(readings).asObservable(),
          },
        },
        {
          provide: Sunscreen,
          useValue: {
            applications: [],
            applications$: new BehaviorSubject([]).asObservable(),
          },
        },
      ],
    });
    service = TestBed.inject(HistoryData);
  });

  it('groups nearby real readings to keep the chart readable', () => {
    const data = service.getPeriod('day', '2026-08-06');

    expect(data.hasData).toBeTrue();
    expect(data.chartPoints.length).toBe(1);
    expect(data.chartPoints[0].value).toBe(4.8);
  });

  it('derives useful exposure metrics without exposing the reading origin', () => {
    const data = service.getPeriod('day', '2026-08-06');

    expect(data.totalExposureMinutes).toBe(2);
    expect(data.predominantLevel).toBe(UvLevel.Moderate);
    expect(data.peakMoments[0].value).toBe(6.4);
  });
});

function reading(
  id: string,
  uvIndex: number,
  origin: UvReading['origin'],
  measuredAt: Date,
): UvReading {
  const [bootId, sequence] = id.split(':').map(Number);
  return {
    id, deviceRecordId: id, bootId, sequence, uvIndex, rawValue: 100,
    level: uvIndex >= 6 ? UvLevel.High : UvLevel.Moderate,
    measuredAt, receivedAt: measuredAt,
    deviceTimestampSeconds: Math.floor(measuredAt.getTime() / 1000),
    timeValid: true, uptimeMs: sequence * 1000, origin, source: 'band',
    syncStatus: SyncStatus.Pending,
  };
}
