import { TestBed } from '@angular/core/testing';

import { BandConnectionStatus } from '../models/band-connection-status';
import { MockBand } from './mock-band';

describe('MockBand', () => {
  let service: MockBand;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MockBand);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should preserve the same device while its connection state changes', () => {
    const deviceId = service.getCurrentDevice().id;

    const disconnected = service.disconnect();
    const connected = service.connect();

    expect(disconnected.connectionStatus).toBe(BandConnectionStatus.Disconnected);
    expect(connected.connectionStatus).toBe(BandConnectionStatus.Connected);
    expect(connected.id).toBe(deviceId);
    expect(connected.lastConnectedAt).not.toBeNull();
  });

  it('should only refresh readings while connected', () => {
    service.disconnect();
    const previousReading = service.getCurrentDevice().lastReadingAt;

    const disconnectedRefresh = service.refreshReadings();
    service.connect();
    const connectedRefresh = service.refreshReadings();

    expect(disconnectedRefresh.lastReadingAt).toEqual(previousReading);
    expect(connectedRefresh.lastReadingAt?.getTime()).toBeGreaterThanOrEqual(
      previousReading?.getTime() ?? 0,
    );
  });
});
