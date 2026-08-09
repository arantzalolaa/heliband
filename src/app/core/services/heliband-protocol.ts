import { Injectable } from '@angular/core';

import {
  HELIBAND_MAX_PAYLOAD_BYTES,
  HeliBandBatteryPayload,
  HeliBandConfirmation,
  HeliBandDataPayload,
  HeliBandEventName,
  HeliBandEventOrigin,
  HeliBandEventPayload,
  HeliBandReadingOrigin,
  HeliBandStatusPayload,
  HeliBandUvPayload,
} from '../models/heliband-ble';
import { UvLevel } from '../models/uv-level';

const CONFIRMATIONS = new Set<HeliBandConfirmation>([
  'TIME_SYNC_OK',
  'TIME_SYNC_INVALID',
  'SUNSCREEN_APPLIED_OK',
  'STATUS_SENT',
  'SYNC_STARTED',
  'ACK_OK',
  'ACK_UNEXPECTED',
  'ACK_BUFFER_EMPTY',
  'ALERT_DISMISSED_OK',
  'ALERT_NOT_ACTIVE',
  'DISPLAY_OK',
  'STORAGE_CLEARED',
  'UNKNOWN_COMMAND',
]);

const READING_ORIGINS = new Set<HeliBandReadingOrigin>([
  'STARTUP',
  'PERIODIC',
  'BUTTON',
  'RAPID_CHANGE',
]);

const EVENT_NAMES = new Set<HeliBandEventName>([
  'uv_alert_started',
  'uv_alert_dismissed',
  'reapply_alert_started',
  'reapply_alert_dismissed',
  'sunscreen_applied',
]);

const EVENT_ORIGINS = new Set<HeliBandEventOrigin>(['WRISTBAND', 'APP']);

export class HeliBandProtocolError extends Error {}

@Injectable({ providedIn: 'root' })
export class HeliBandProtocol {
  decode(value: DataView): string {
    if (value.byteLength > HELIBAND_MAX_PAYLOAD_BYTES) {
      throw new HeliBandProtocolError('El payload BLE supera el límite permitido.');
    }

    const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }

  encode(value: string): DataView {
    const bytes = new TextEncoder().encode(value);
    return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  parseConfirmation(value: DataView | string): HeliBandConfirmation | null {
    const text = typeof value === 'string' ? value : this.decode(value);
    const normalized = text.trim() as HeliBandConfirmation;
    return CONFIRMATIONS.has(normalized) ? normalized : null;
  }

  parseData(value: DataView | string): HeliBandDataPayload {
    const text = typeof value === 'string' ? value : this.decode(value);
    let candidate: unknown;

    try {
      candidate = JSON.parse(text) as unknown;
    } catch (error: unknown) {
      throw new HeliBandProtocolError(
        `La pulsera envió JSON inválido: ${this.errorDetail(error)}`,
      );
    }

    if (!this.isRecord(candidate) || typeof candidate['t'] !== 'string') {
      throw new HeliBandProtocolError('El payload BLE no incluye un tipo válido.');
    }

    if (candidate['t'] === 'uv') return this.parseUv(candidate);
    if (candidate['t'] === 'status') return this.parseStatus(candidate);
    if (candidate['t'] === 'event') return this.parseEvent(candidate);
    if (candidate['t'] === 'battery') return this.parseBattery(candidate);

    throw new HeliBandProtocolError(`Tipo de payload desconocido: ${candidate['t']}.`);
  }

  createTimeSyncCommand(now = new Date()): string {
    const epochUtc = Math.floor(now.getTime() / 1000);
    const offsetMinutes = -now.getTimezoneOffset();
    return `TIME_SYNC:${epochUtc}:${offsetMinutes}`;
  }

  mapLevel(value: unknown): UvLevel {
    const levels: Readonly<Record<string, UvLevel>> = {
      BAJO: UvLevel.Low,
      MODERADO: UvLevel.Moderate,
      ALTO: UvLevel.High,
      'MUY ALTO': UvLevel.VeryHigh,
      EXTREMO: UvLevel.Extreme,
    };

    if (typeof value !== 'string' || !levels[value]) {
      throw new HeliBandProtocolError('El nivel UV recibido no es válido.');
    }

    return levels[value];
  }

  private parseUv(payload: Record<string, unknown>): HeliBandUvPayload {
    const origin = payload['s'];
    if (typeof origin !== 'string' || !READING_ORIGINS.has(origin as HeliBandReadingOrigin)) {
      throw new HeliBandProtocolError('El origen de la lectura UV no es válido.');
    }

    return {
      type: 'uv',
      bootId: this.integer(payload, 'b'),
      sequence: this.integer(payload, 'q'),
      timestampSeconds: this.integer(payload, 'ts'),
      timeValid: this.booleanFlag(payload, 'tv'),
      uptimeMs: this.integer(payload, 'up'),
      rawValue: this.finiteNumber(payload, 'r', 0, Number.MAX_SAFE_INTEGER),
      uvIndex: this.finiteNumber(payload, 'uv', 0, 100),
      level: this.mapLevel(payload['l']),
      origin: origin as HeliBandReadingOrigin,
    };
  }

  private parseStatus(payload: Record<string, unknown>): HeliBandStatusPayload {
    return {
      type: 'status',
      bootId: this.integer(payload, 'b'),
      sequence: this.integer(payload, 'q'),
      timestampSeconds: this.integer(payload, 'ts'),
      timeValid: this.booleanFlag(payload, 'tv'),
      uvIndex: this.finiteNumber(payload, 'uv', 0, 100),
      level: this.mapLevel(payload['l']),
      sunscreenApplied: this.booleanFlag(payload, 'spf'),
      timerActive: this.booleanFlag(payload, 'tm'),
      remainingSeconds: this.integer(payload, 'rem', 7200),
      uvAlertActive: this.booleanFlag(payload, 'au'),
      reapplyAlertActive: this.booleanFlag(payload, 'ar'),
      bufferedReadings: this.integer(payload, 'buf'),
      lostReadings: this.integer(payload, 'lost'),
      storageAvailable: this.booleanFlag(payload, 'fs'),
    };
  }

  private parseEvent(payload: Record<string, unknown>): HeliBandEventPayload {
    const event = payload['e'];
    const origin = payload['s'];

    if (typeof event !== 'string' || !EVENT_NAMES.has(event as HeliBandEventName)) {
      throw new HeliBandProtocolError('El nombre del evento BLE no es válido.');
    }
    if (typeof origin !== 'string' || !EVENT_ORIGINS.has(origin as HeliBandEventOrigin)) {
      throw new HeliBandProtocolError('El origen del evento BLE no es válido.');
    }

    return {
      type: 'event',
      event: event as HeliBandEventName,
      origin: origin as HeliBandEventOrigin,
      bootId: this.integer(payload, 'b'),
      timestampSeconds: this.integer(payload, 'ts'),
      timeValid: this.booleanFlag(payload, 'tv'),
      uptimeMs: this.integer(payload, 'up'),
      uvIndex: this.finiteNumber(payload, 'uv', 0, 100),
      remainingSeconds: this.integer(payload, 'rem', 7200),
    };
  }

  private parseBattery(payload: Record<string, unknown>): HeliBandBatteryPayload {
    return {
      type: 'battery',
      percentage: this.integer(payload, 'p', 100),
      voltage: this.finiteNumber(payload, 'v', 0, 10),
      low: this.booleanFlag(payload, 'low'),
      critical: this.booleanFlag(payload, 'crit'),
    };
  }

  private integer(
    payload: Record<string, unknown>,
    key: string,
    maximum = Number.MAX_SAFE_INTEGER,
  ): number {
    const value = this.finiteNumber(payload, key, 0, maximum);
    if (!Number.isSafeInteger(value)) {
      throw new HeliBandProtocolError(`El campo ${key} debe ser un entero válido.`);
    }
    return value;
  }

  private booleanFlag(payload: Record<string, unknown>, key: string): boolean {
    const value = payload[key];
    if (value !== 0 && value !== 1) {
      throw new HeliBandProtocolError(`El campo ${key} debe ser 0 o 1.`);
    }
    return value === 1;
  }

  private finiteNumber(
    payload: Record<string, unknown>,
    key: string,
    minimum: number,
    maximum: number,
  ): number {
    const value = payload[key];
    if (
      typeof value !== 'number' ||
      !Number.isFinite(value) ||
      value < minimum ||
      value > maximum
    ) {
      throw new HeliBandProtocolError(`El campo ${key} contiene un número inválido.`);
    }
    return value;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private errorDetail(error: unknown): string {
    return error instanceof Error ? error.message : 'formato no reconocido';
  }
}
