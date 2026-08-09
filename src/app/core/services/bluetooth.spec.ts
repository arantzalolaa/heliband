import { TestBed } from '@angular/core/testing';
import {
  BleCharacteristicProperties,
  BleClient,
  BleService,
} from '@capacitor-community/bluetooth-le';
import { Capacitor } from '@capacitor/core';

import {
  HELIBAND_COMMAND_CHARACTERISTIC_UUID,
  HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID,
  HELIBAND_DATA_CHARACTERISTIC_UUID,
  HELIBAND_SERVICE_UUID,
} from '../models/heliband-ble';
import { Bluetooth } from './bluetooth';
import { HeliBandProtocol } from './heliband-protocol';
import { HeliBandNative } from './heliband-native';
import { LocalStorage } from './local-storage';

describe('Bluetooth', () => {
  let service: Bluetooth;
  let confirmationCallback: ((value: DataView) => void) | undefined;
  let dataCallback: ((value: DataView) => void) | undefined;
  let disconnectCallback: (() => void) | undefined;
  let writtenCommands: string[];

  beforeEach(() => {
    localStorage.removeItem('heliband:last-device:v1');
    localStorage.removeItem('heliband:auto-reconnect:v1');
    writtenCommands = [];
    spyOn(Capacitor, 'getPlatform').and.returnValue('android');
    spyOn(BleClient, 'initialize').and.resolveTo();
    spyOn(BleClient, 'startEnabledNotifications').and.resolveTo();
    spyOn(BleClient, 'isEnabled').and.resolveTo(true);
    spyOn(BleClient, 'requestEnable').and.resolveTo();
    spyOn(BleClient, 'stopLEScan').and.resolveTo();
    spyOn(BleClient, 'requestLEScan').and.callFake(async (_options, callback) => {
      callback({
        device: { deviceId: 'AA:BB:CC', name: 'HeliBand' },
        localName: 'HeliBand',
        rssi: -45,
      });
    });
    spyOn(BleClient, 'connect').and.callFake(async (_id, onDisconnect) => {
      disconnectCallback = onDisconnect ? () => onDisconnect('AA:BB:CC') : undefined;
    });
    spyOn(BleClient, 'getServices').and.resolveTo(createServices());
    spyOn(BleClient, 'getMtu').and.resolveTo(185);
    spyOn(BleClient, 'startNotifications').and.callFake(
      async (_id, _service, characteristic, callback) => {
        if (characteristic === HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID) {
          confirmationCallback = callback;
        }
        if (characteristic === HELIBAND_DATA_CHARACTERISTIC_UUID) {
          dataCallback = callback;
        }
      },
    );
    spyOn(BleClient, 'write').and.callFake(async (_id, _service, _characteristic, value) => {
      const command = decode(value);
      writtenCommands.push(command);
      setTimeout(() => respondToCommand(command, confirmationCallback, dataCallback), 0);
    });
    spyOn(BleClient, 'stopNotifications').and.resolveTo();
    spyOn(BleClient, 'disconnect').and.resolveTo();
    spyOn(BleClient, 'stopEnabledNotifications').and.resolveTo();

    TestBed.configureTestingModule({
      providers: [
        LocalStorage,
        HeliBandProtocol,
        {
          provide: HeliBandNative,
          useValue: {
            startForegroundMonitoring: () => Promise.resolve(),
            stopForegroundMonitoring: () => Promise.resolve(),
          },
        },
      ],
    });
    service = TestBed.inject(Bluetooth);
  });

  afterEach(async () => {
    await service.cleanup();
    localStorage.removeItem('heliband:last-device:v1');
    localStorage.removeItem('heliband:auto-reconnect:v1');
  });

  it('normalizes surrounding and repeated spaces', () => {
    expect(service.normalizeMessage('  HOLA    ARI  ')).toBe('HOLA ARI');
  });

  it('follows subscriptions, time sync, status and pending sync before ready', async () => {
    await service.connectReady();

    expect(service.connection.state).toBe('ready');
    expect(service.connection.confirmationSubscribed).toBeTrue();
    expect(service.connection.dataSubscribed).toBeTrue();
    expect(service.connection.mtu).toBe(185);
    expect(writtenCommands[0]).toMatch(/^TIME_SYNC:\d+:-?\d+$/);
    expect(writtenCommands.slice(1)).toEqual(['GET_STATUS', 'SYNC_PENDING']);
  });

  it('serializes ACK commands instead of writing them concurrently', async () => {
    await service.connectReady();
    writtenCommands = [];

    await Promise.all([service.sendAck(1), service.sendAck(2)]);

    expect(writtenCommands).toEqual(['ACK:1', 'ACK:2']);
  });

  it('exposes real battery telemetry received from HeliBand', async () => {
    await service.connectReady();

    dataCallback?.(encode(JSON.stringify({
      t: 'battery', p: 18, v: 3.62, low: 1, crit: 0,
    })));

    expect(service.connection.battery?.percentage).toBe(18);
    expect(service.connection.battery?.low).toBeTrue();
  });

  it('starts a bounded reconnection after an unexpected disconnect', async () => {
    await service.connectReady();

    disconnectCallback?.();
    await Promise.resolve();

    expect(service.connection.state).toBe('reconnecting');
    expect(service.connection.reconnectAttempt).toBe(1);
  });

  it('stops both listeners during cleanup', async () => {
    await service.connectReady();

    await service.cleanup();

    expect(BleClient.stopNotifications).toHaveBeenCalledTimes(2);
    expect(BleClient.disconnect).toHaveBeenCalledWith('AA:BB:CC');
  });
});

function respondToCommand(
  command: string,
  confirmationCallback: ((value: DataView) => void) | undefined,
  dataCallback: ((value: DataView) => void) | undefined,
): void {
  if (command.startsWith('TIME_SYNC:')) {
    confirmationCallback?.(encode('TIME_SYNC_OK'));
    return;
  }
  if (command === 'GET_STATUS') {
    dataCallback?.(encode(JSON.stringify({
      t: 'status', b: 1, q: 0, ts: 1786042200, tv: 1, uv: 2.4,
      l: 'BAJO', spf: 0, tm: 0, rem: 0, au: 0, ar: 0,
      buf: 0, lost: 0, fs: 1,
    })));
    confirmationCallback?.(encode('STATUS_SENT'));
    return;
  }
  if (command === 'SYNC_PENDING') {
    confirmationCallback?.(encode('SYNC_STARTED'));
    return;
  }
  if (command.startsWith('ACK:')) {
    confirmationCallback?.(encode('ACK_OK'));
  }
}

function createServices(): BleService[] {
  const baseProperties: BleCharacteristicProperties = {
    broadcast: false,
    read: false,
    writeWithoutResponse: false,
    write: false,
    notify: false,
    indicate: false,
    authenticatedSignedWrites: false,
  };
  return [{
    uuid: HELIBAND_SERVICE_UUID,
    characteristics: [
      {
        uuid: HELIBAND_COMMAND_CHARACTERISTIC_UUID,
        properties: { ...baseProperties, write: true, writeWithoutResponse: true },
        descriptors: [],
      },
      {
        uuid: HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID,
        properties: { ...baseProperties, read: true, notify: true },
        descriptors: [],
      },
      {
        uuid: HELIBAND_DATA_CHARACTERISTIC_UUID,
        properties: { ...baseProperties, read: true, notify: true },
        descriptors: [],
      },
    ],
  }];
}

function encode(value: string): DataView {
  const bytes = new TextEncoder().encode(value);
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function decode(value: DataView): string {
  return new TextDecoder().decode(
    new Uint8Array(value.buffer, value.byteOffset, value.byteLength),
  );
}
