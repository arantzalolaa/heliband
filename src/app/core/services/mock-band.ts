import { Injectable } from '@angular/core';

import { BandConnectionStatus } from '../models/band-connection-status';
import { BandDevice } from '../models/band-device';

@Injectable({ providedIn: 'root' })
export class MockBand {
  private device: BandDevice = {
    id: 'HB-C3-0427',
    displayName: 'Mi HeliBand',
    connectionStatus: BandConnectionStatus.Connected,
    lastReadingAt: new Date(Date.now() - 2 * 60 * 1000),
    lastConnectedAt: new Date(Date.now() - 38 * 60 * 1000),
  };

  getCurrentDevice(): BandDevice {
    return { ...this.device };
  }

  connect(): BandDevice {
    this.device = {
      ...this.device,
      connectionStatus: BandConnectionStatus.Connected,
      lastConnectedAt: new Date(),
    };
    return this.getCurrentDevice();
  }

  disconnect(): BandDevice {
    this.device = {
      ...this.device,
      connectionStatus: BandConnectionStatus.Disconnected,
    };
    return this.getCurrentDevice();
  }

  refreshReadings(): BandDevice {
    if (this.device.connectionStatus !== BandConnectionStatus.Connected) {
      return this.getCurrentDevice();
    }

    this.device = { ...this.device, lastReadingAt: new Date() };
    return this.getCurrentDevice();
  }
}
