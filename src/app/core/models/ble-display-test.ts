import {
  HELIBAND_BLE_NAME,
  HELIBAND_COMMAND_CHARACTERISTIC_UUID,
  HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID,
  HELIBAND_SERVICE_UUID,
} from './heliband-ble';

export { HELIBAND_BLE_NAME } from './heliband-ble';
export const HELIBAND_DISPLAY_SERVICE_UUID = HELIBAND_SERVICE_UUID;
export const HELIBAND_DISPLAY_WRITE_CHARACTERISTIC_UUID =
  HELIBAND_COMMAND_CHARACTERISTIC_UUID;
export const HELIBAND_DISPLAY_NOTIFY_CHARACTERISTIC_UUID =
  HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID;
export const HELIBAND_DISPLAY_COMMAND_PREFIX = 'DISPLAY:';
export const HELIBAND_DISPLAY_CONFIRMATION = 'DISPLAY_OK';

/** Valor provisional hasta que el firmware confirme el límite definitivo. */
export const TEMPORARY_MAX_DISPLAY_MESSAGE_LENGTH = 24;
export const BLE_CONFIRMATION_TIMEOUT_MS = 5000;
export const BLE_SCAN_TIMEOUT_MS = 10000;

export type BleDisplayTestState =
  | 'idle'
  | 'requestingPermissions'
  | 'scanning'
  | 'deviceFound'
  | 'connecting'
  | 'subscribing'
  | 'connected'
  | 'sending'
  | 'waitingForConfirmation'
  | 'confirmed'
  | 'disconnected'
  | 'error';

export type BleDisplayTestResult = 'none' | 'confirmed' | 'timeout' | 'error';

export interface BleDisplayTestDevice {
  readonly id: string;
  readonly name: string;
  readonly rssi: number | null;
}

export interface BleDisplayTestSnapshot {
  readonly state: BleDisplayTestState;
  readonly platformSupported: boolean;
  readonly bluetoothEnabled: boolean | null;
  readonly device: BleDisplayTestDevice | null;
  readonly notificationSubscribed: boolean;
  readonly confirmationReceived: boolean;
  readonly latencyMs: number | null;
  readonly result: BleDisplayTestResult;
  readonly errorMessage: string | null;
}
