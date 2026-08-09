import { TestBed } from '@angular/core/testing';

import { UvLevel } from '../models/uv-level';
import { HeliBandProtocol, HeliBandProtocolError } from './heliband-protocol';

describe('HeliBandProtocol', () => {
  let protocol: HeliBandProtocol;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    protocol = TestBed.inject(HeliBandProtocol);
  });

  it('parses a real UV reading and maps its level and origin', () => {
    const payload = protocol.parseData(JSON.stringify({
      t: 'uv', b: 123, q: 25, ts: 1786042200, tv: 1,
      up: 845000, r: 14766, uv: 6.42, l: 'ALTO', s: 'BUTTON',
    }));

    expect(payload.type).toBe('uv');
    if (payload.type !== 'uv') return;
    expect(payload.level).toBe(UvLevel.High);
    expect(payload.origin).toBe('BUTTON');
    expect(payload.timeValid).toBeTrue();
  });

  it('accepts relevant rapid-change readings as historical UV data', () => {
    const payload = protocol.parseData(JSON.stringify({
      t: 'uv', b: 123, q: 26, ts: 1786042210, tv: 1,
      up: 855000, r: 21000, uv: 9.1, l: 'MUY ALTO', s: 'RAPID_CHANGE',
    }));

    expect(payload.type).toBe('uv');
    if (payload.type !== 'uv') return;
    expect(payload.origin).toBe('RAPID_CHANGE');
    expect(payload.level).toBe(UvLevel.VeryHigh);
  });

  it('parses real battery telemetry', () => {
    const payload = protocol.parseData(JSON.stringify({
      t: 'battery', p: 18, v: 3.62, low: 1, crit: 0,
    }));

    expect(payload.type).toBe('battery');
    if (payload.type !== 'battery') return;
    expect(payload.percentage).toBe(18);
    expect(payload.low).toBeTrue();
    expect(payload.critical).toBeFalse();
  });

  it('parses status flags as booleans without creating a UV history entry', () => {
    const payload = protocol.parseData(JSON.stringify({
      t: 'status', b: 123, q: 25, ts: 1786042200, tv: 1,
      uv: 6.42, l: 'ALTO', spf: 1, tm: 1, rem: 6480,
      au: 0, ar: 1, buf: 4, lost: 0, fs: 1,
    }));

    expect(payload.type).toBe('status');
    if (payload.type !== 'status') return;
    expect(payload.timerActive).toBeTrue();
    expect(payload.reapplyAlertActive).toBeTrue();
    expect(payload.bufferedReadings).toBe(4);
  });

  it('parses wristband events', () => {
    const payload = protocol.parseData(JSON.stringify({
      t: 'event', e: 'sunscreen_applied', s: 'WRISTBAND', b: 123,
      ts: 1786042200, tv: 1, up: 925500, uv: 6.42, rem: 7200,
    }));

    expect(payload.type).toBe('event');
    if (payload.type !== 'event') return;
    expect(payload.event).toBe('sunscreen_applied');
    expect(payload.origin).toBe('WRISTBAND');
  });

  it('rejects invalid JSON and invalid firmware levels', () => {
    expect(() => protocol.parseData('{bad json')).toThrowError(HeliBandProtocolError);
    expect(() => protocol.parseData(JSON.stringify({
      t: 'uv', b: 1, q: 1, ts: 0, tv: 0, up: 1,
      r: 1, uv: 2, l: 'DESCONOCIDO', s: 'PERIODIC',
    }))).toThrowError(HeliBandProtocolError);
  });

  it('keeps tv=0 as an invalid device time and builds time sync from the phone', () => {
    const payload = protocol.parseData(JSON.stringify({
      t: 'uv', b: 1, q: 2, ts: 0, tv: 0, up: 100,
      r: 4, uv: 0.5, l: 'BAJO', s: 'STARTUP',
    }));
    const now = new Date('2026-08-06T18:30:00.000Z');

    expect(payload.type).toBe('uv');
    if (payload.type !== 'uv') return;
    expect(payload.timeValid).toBeFalse();
    expect(protocol.createTimeSyncCommand(now)).toBe(
      `TIME_SYNC:${Math.floor(now.getTime() / 1000)}:${-now.getTimezoneOffset()}`,
    );
  });
});
