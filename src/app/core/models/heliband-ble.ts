import { UvLevel } from './uv-level';

export const HELIBAND_BLE_NAME = 'HeliBand';
export const HELIBAND_SERVICE_UUID = 'c487cba4-1ca3-4819-bd47-f3d4725b77c6';
export const HELIBAND_COMMAND_CHARACTERISTIC_UUID =
  'af55e0cc-add3-4490-9dfe-dfee6b18ff91';
export const HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID =
  'baf70869-c33a-45ff-a886-38e860b2a5de';
export const HELIBAND_DATA_CHARACTERISTIC_UUID =
  '921b42f1-5f4c-4d7f-9d55-f8d8f8cfaf31';

export const HELIBAND_PREFERRED_MTU = 185;
export const HELIBAND_COMMAND_TIMEOUT_MS = 5000;
export const HELIBAND_STATUS_TIMEOUT_MS = 5000;
export const HELIBAND_SCAN_TIMEOUT_MS = 10000;
export const HELIBAND_MAX_PAYLOAD_BYTES = 2048;

export type HeliBandConnectionState =
  | 'idle'
  | 'initializing'
  | 'permissionRequired'
  | 'permissionDenied'
  | 'bluetoothUnavailable'
  | 'scanning'
  | 'deviceFound'
  | 'connecting'
  | 'subscribing'
  | 'syncingTime'
  | 'loadingStatus'
  | 'syncingPending'
  | 'ready'
  | 'disconnecting'
  | 'disconnected'
  | 'reconnecting'
  | 'error';

export type HeliBandConfirmation =
  | 'TIME_SYNC_OK'
  | 'TIME_SYNC_INVALID'
  | 'SUNSCREEN_APPLIED_OK'
  | 'STATUS_SENT'
  | 'SYNC_STARTED'
  | 'ACK_OK'
  | 'ACK_UNEXPECTED'
  | 'ACK_BUFFER_EMPTY'
  | 'ALERT_DISMISSED_OK'
  | 'ALERT_NOT_ACTIVE'
  | 'DISPLAY_OK'
  | 'STORAGE_CLEARED'
  | 'UNKNOWN_COMMAND';

export type HeliBandReadingOrigin =
  | 'STARTUP'
  | 'PERIODIC'
  | 'BUTTON'
  | 'RAPID_CHANGE';
export type HeliBandEventOrigin = 'WRISTBAND' | 'APP';
export type HeliBandEventName =
  | 'uv_alert_started'
  | 'uv_alert_dismissed'
  | 'reapply_alert_started'
  | 'reapply_alert_dismissed'
  | 'sunscreen_applied';

export interface HeliBandDeviceIdentity {
  readonly id: string;
  readonly name: string;
  readonly rssi: number | null;
}

export interface HeliBandUvPayload {
  readonly type: 'uv';
  readonly bootId: number;
  readonly sequence: number;
  readonly timestampSeconds: number;
  readonly timeValid: boolean;
  readonly uptimeMs: number;
  readonly rawValue: number;
  readonly uvIndex: number;
  readonly level: UvLevel;
  readonly origin: HeliBandReadingOrigin;
}

export interface HeliBandStatusPayload {
  readonly type: 'status';
  readonly bootId: number;
  readonly sequence: number;
  readonly timestampSeconds: number;
  readonly timeValid: boolean;
  readonly uvIndex: number;
  readonly level: UvLevel;
  readonly sunscreenApplied: boolean;
  readonly timerActive: boolean;
  readonly remainingSeconds: number;
  readonly uvAlertActive: boolean;
  readonly reapplyAlertActive: boolean;
  readonly bufferedReadings: number;
  readonly lostReadings: number;
  readonly storageAvailable: boolean;
}

export interface HeliBandEventPayload {
  readonly type: 'event';
  readonly event: HeliBandEventName;
  readonly origin: HeliBandEventOrigin;
  readonly bootId: number;
  readonly timestampSeconds: number;
  readonly timeValid: boolean;
  readonly uptimeMs: number;
  readonly uvIndex: number;
  readonly remainingSeconds: number;
}

export interface HeliBandBatteryPayload {
  readonly type: 'battery';
  readonly percentage: number;
  readonly voltage: number;
  readonly low: boolean;
  readonly critical: boolean;
}

export type HeliBandDataPayload =
  | HeliBandUvPayload
  | HeliBandStatusPayload
  | HeliBandEventPayload
  | HeliBandBatteryPayload;

export interface HeliBandConnectionSnapshot {
  readonly state: HeliBandConnectionState;
  readonly platformSupported: boolean;
  readonly bluetoothEnabled: boolean | null;
  readonly device: HeliBandDeviceIdentity | null;
  readonly confirmationSubscribed: boolean;
  readonly dataSubscribed: boolean;
  readonly mtu: number | null;
  readonly status: HeliBandStatusPayload | null;
  readonly battery: HeliBandBatteryPayload | null;
  readonly lastReadingAt: Date | null;
  readonly lastConnectedAt: Date | null;
  readonly reconnectAttempt: number;
  readonly errorMessage: string | null;
}

export interface PersistReadingResult<T> {
  readonly reading: T;
  readonly inserted: boolean;
}
