import { BandConnectionStatus } from './band-connection-status';

export interface BandDevice {
  readonly id: string;
  readonly displayName: string;
  readonly connectionStatus: BandConnectionStatus;
  readonly lastReadingAt: Date | null;
  readonly lastConnectedAt: Date | null;
}
