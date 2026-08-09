import { TestBed } from '@angular/core/testing';

import { MockHistory } from './mock-history';

describe('MockHistory', () => {
  let service: MockHistory;

  beforeEach(() => {
    service = TestBed.inject(MockHistory);
  });

  it('should derive readable chart points for every period', () => {
    for (const period of ['day', 'week', 'month'] as const) {
      const data = service.getPeriod(period, service.defaultDate);

      expect(data.chartPoints.length).toBeGreaterThan(0);
      expect(data.averageUv).toBeGreaterThanOrEqual(0);
      expect(data.peakMoments.length).toBeGreaterThan(0);
    }
  });

  it('should provide highlighted dates that can be selected', () => {
    expect(service.availableDates.length).toBeGreaterThan(1);
    expect(service.hasRecords(service.defaultDate)).toBeTrue();
    expect(service.hasRecords('2026-09-01')).toBeFalse();
  });

  it('should keep the current partial month readable as a trend', () => {
    const data = service.getPeriod('month', service.defaultDate);

    expect(data.chartPoints.length).toBeGreaterThan(1);
    expect(data.axisLabels.length).toBe(data.chartPoints.length);
  });
});
