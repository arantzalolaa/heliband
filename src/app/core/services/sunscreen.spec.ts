import { TestBed } from '@angular/core/testing';

import { LocalStorage } from './local-storage';
import { Sunscreen } from './sunscreen';

describe('Sunscreen', () => {
  let service: Sunscreen;

  beforeEach(() => {
    localStorage.removeItem('heliband:sunscreen:v1:local');
    TestBed.configureTestingModule({ providers: [LocalStorage] });
    service = TestBed.inject(Sunscreen);
  });

  afterEach(() => {
    localStorage.removeItem('heliband:sunscreen:v1:local');
  });

  it('starts a two-hour local timer from a real application', () => {
    service.registerApplication(50, 'wristband', {
      remainingSeconds: 7200,
      deviceEventId: '1:sunscreen:10',
      syncedWithBand: true,
    });

    expect(service.timer.active).toBeTrue();
    expect(service.timer.remainingSeconds).toBe(7200);
    expect(service.getLatestApplication()?.source).toBe('wristband');
  });

  it('reconciles the timer from status without adding a history record', () => {
    service.reconcileTimer(6480, true);

    expect(service.timer.remainingSeconds).toBe(6480);
    expect(service.applications.length).toBe(0);
  });

  it('deduplicates the same firmware event', () => {
    service.registerApplication(50, 'wristband', { deviceEventId: 'event-1' });
    service.registerApplication(50, 'wristband', { deviceEventId: 'event-1' });

    expect(service.applications.length).toBe(1);
  });

  it('links an APP event to its confirmation record and deduplicates retransmission', () => {
    const appliedAt = new Date('2026-08-06T18:00:00.000Z');
    service.registerApplication(50, 'app', { appliedAt, syncedWithBand: true });
    service.registerApplication(50, 'app', {
      appliedAt: new Date(appliedAt.getTime() + 1000),
      deviceEventId: 'event-app-1',
      syncedWithBand: true,
    });
    service.registerApplication(50, 'app', {
      appliedAt: new Date(appliedAt.getTime() + 60_000),
      deviceEventId: 'event-app-1',
      syncedWithBand: true,
    });

    expect(service.applications.length).toBe(1);
    expect(service.getLatestApplication()?.deviceEventId).toBe('event-app-1');
  });
});
