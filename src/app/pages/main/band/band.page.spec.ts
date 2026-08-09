import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertController, ToastController } from '@ionic/angular/standalone';
import { BehaviorSubject } from 'rxjs';

import { HeliBandConnectionSnapshot } from '../../../core/models/heliband-ble';
import { SyncStatus } from '../../../core/models/sync-status';
import { Band } from '../../../core/services/band';
import { Sync } from '../../../core/services/sync';
import { BandPage } from './band.page';

const CONNECTION: HeliBandConnectionSnapshot = {
  state: 'disconnected', platformSupported: true, bluetoothEnabled: true,
  device: null, confirmationSubscribed: false, dataSubscribed: false,
  mtu: null, status: null, battery: null, lastReadingAt: null, lastConnectedAt: null,
  reconnectAttempt: 0, errorMessage: null,
};

describe('BandPage', () => {
  let component: BandPage;
  let fixture: ComponentFixture<BandPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BandPage],
      providers: [
        {
          provide: AlertController,
          useValue: { create: jasmine.createSpy('create') },
        },
        {
          provide: ToastController,
          useValue: { create: jasmine.createSpy('create') },
        },
        {
          provide: Band,
          useValue: {
            connection: CONNECTION,
            connection$: new BehaviorSubject(CONNECTION).asObservable(),
          },
        },
        {
          provide: Sync,
          useValue: {
            record: {
              status: SyncStatus.Synced, isOnline: true,
              cloudSyncConfigured: false, pendingReadings: 0,
              lastSuccessfulSyncAt: null,
            },
            record$: new BehaviorSubject({
              status: SyncStatus.Synced, isOnline: true,
              cloudSyncConfigured: false, pendingReadings: 0,
              lastSuccessfulSyncAt: null,
            }).asObservable(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BandPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not report a physical connection as ready', () => {
    expect(component.isConnected).toBeFalse();
    expect(component.connectionLabel).toBe('Sin conectar');
  });

  it('formats an unavailable reading with a human message', () => {
    expect(component.formatRelativeTime(null)).toBe('Aún sin lectura');
  });
});
