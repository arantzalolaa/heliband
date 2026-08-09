import { Observable } from 'rxjs';

import {
  HeliBandConfirmation,
  HeliBandConnectionSnapshot,
  HeliBandDataPayload,
} from '../models/heliband-ble';

export interface HeliBandDataSource {
  readonly connection$: Observable<HeliBandConnectionSnapshot>;
  readonly data$: Observable<HeliBandDataPayload>;

  readonly connection: HeliBandConnectionSnapshot;
  readonly isReady: boolean;
  readonly shouldReconnectAutomatically: boolean;

  connectReady(useRememberedDevice?: boolean): Promise<void>;
  reconnectAutomatically(): Promise<void>;
  disconnect(): Promise<void>;
  retryTimeSync(): Promise<void>;
  sendAck(sequence: number): Promise<HeliBandConfirmation>;
  sendSunscreenApplied(): Promise<HeliBandConfirmation>;
  dismissAlert(type: 'UV' | 'REAPPLY'): Promise<HeliBandConfirmation>;
}
