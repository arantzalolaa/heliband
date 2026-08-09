import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject, of } from 'rxjs';

import {
  HeliBandConnectionSnapshot,
  HeliBandUvPayload,
} from '../models/heliband-ble';
import { SyncStatus } from '../models/sync-status';
import { UvLevel } from '../models/uv-level';
import { UvReading } from '../models/uv-reading';
import { Band } from './band';
import { Bluetooth } from './bluetooth';
import { NotificationService } from './notification';
import { Sunscreen } from './sunscreen';
import { Sync } from './sync';
import { UserProfileService } from './user-profile';
import { UvData } from './uv-data';

const CONNECTION: HeliBandConnectionSnapshot = {
  state: 'ready', platformSupported: true, bluetoothEnabled: true,
  device: { id: 'device-1', name: 'HeliBand', rssi: -40 },
  confirmationSubscribed: true, dataSubscribed: true, mtu: 185,
  status: null, battery: null, lastReadingAt: null, lastConnectedAt: new Date(),
  reconnectAttempt: 0, errorMessage: null,
};

describe('Band', () => {
  let service: Band;
  let dataSubject: Subject<HeliBandUvPayload>;
  let persistPayload: jasmine.Spy;
  let sendAck: jasmine.Spy;
  let addAlert: jasmine.Spy;

  beforeEach(() => {
    dataSubject = new Subject<HeliBandUvPayload>();
    persistPayload = jasmine.createSpy('persistPayload');
    sendAck = jasmine.createSpy('sendAck').and.resolveTo('ACK_OK');
    addAlert = jasmine.createSpy('addAlert').and.resolveTo();
    const connectionSubject = new BehaviorSubject(CONNECTION);

    TestBed.configureTestingModule({
      providers: [
        Band,
        {
          provide: Bluetooth,
          useValue: {
            data$: dataSubject.asObservable(),
            connection$: connectionSubject.asObservable(),
            connection: CONNECTION,
            isReady: true,
            shouldReconnectAutomatically: false,
            sendAck,
          },
        },
        {
          provide: UvData,
          useValue: { readings: [], persistPayload },
        },
        {
          provide: Sunscreen,
          useValue: {
            registerApplication: jasmine.createSpy('registerApplication'),
            reconcileTimer: jasmine.createSpy('reconcileTimer'),
          },
        },
        {
          provide: Sync,
          useValue: { synchronizePending: jasmine.createSpy('synchronizePending').and.resolveTo() },
        },
        {
          provide: NotificationService,
          useValue: {
            addAlert,
            setPreferences: jasmine.createSpy('setPreferences'),
          },
        },
        {
          provide: UserProfileService,
          useValue: { profile$: of(null) },
        },
      ],
    });
    service = TestBed.inject(Band);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('sends ACK only after durable persistence resolves', async () => {
    let resolvePersistence!: (value: { reading: UvReading; inserted: boolean }) => void;
    persistPayload.and.returnValue(new Promise((resolve) => {
      resolvePersistence = resolve;
    }));
    const payload = createPayload();

    dataSubject.next(payload);
    await Promise.resolve();
    expect(sendAck).not.toHaveBeenCalled();

    resolvePersistence({ reading: createReading(), inserted: true });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(sendAck).toHaveBeenCalledOnceWith(payload.sequence);
  });

  it('acknowledges a valid retransmission that was already stored', async () => {
    persistPayload.and.resolveTo({ reading: createReading(), inserted: false });

    dataSubject.next(createPayload());
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(sendAck).toHaveBeenCalledOnceWith(25);
  });

  it('updates and alerts immediately for a RAPID_CHANGE reading', async () => {
    const payload = { ...createPayload(), origin: 'RAPID_CHANGE' as const };
    const reading = { ...createReading(), origin: 'RAPID_CHANGE' as const };
    persistPayload.and.resolveTo({ reading, inserted: true });
    let currentUv = 0;
    service.currentUv$.subscribe((current) => { currentUv = current?.uvIndex ?? 0; });

    dataSubject.next(payload);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(currentUv).toBe(6.42);
    expect(addAlert).toHaveBeenCalled();
    expect(sendAck).toHaveBeenCalledOnceWith(25);
  });
});

function createPayload(): HeliBandUvPayload {
  return {
    type: 'uv', bootId: 123, sequence: 25, timestampSeconds: 1786042200,
    timeValid: true, uptimeMs: 845000, rawValue: 14766, uvIndex: 6.42,
    level: UvLevel.High, origin: 'PERIODIC',
  };
}

function createReading(): UvReading {
  const measuredAt = new Date(1786042200 * 1000);
  return {
    id: '123:25', deviceRecordId: '123:25', bootId: 123, sequence: 25,
    uvIndex: 6.42, rawValue: 14766, level: UvLevel.High, measuredAt,
    receivedAt: measuredAt, deviceTimestampSeconds: 1786042200, timeValid: true,
    uptimeMs: 845000, origin: 'PERIODIC', source: 'band',
    syncStatus: SyncStatus.Pending,
  };
}
