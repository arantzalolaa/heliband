import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { BleDisplayTestSnapshot } from '../../../core/models/ble-display-test';
import { Bluetooth } from '../../../core/services/bluetooth';
import { BleDisplayTestComponent } from './ble-display-test.component';

describe('BleDisplayTestComponent', () => {
  let component: BleDisplayTestComponent;
  let fixture: ComponentFixture<BleDisplayTestComponent>;

  const snapshot: BleDisplayTestSnapshot = {
    state: 'idle',
    platformSupported: true,
    bluetoothEnabled: null,
    device: null,
    notificationSubscribed: false,
    confirmationReceived: false,
    latencyMs: null,
    result: 'none',
    errorMessage: null,
  };
  const snapshotSubject = new BehaviorSubject(snapshot);
  const bluetoothMock = {
    snapshot$: snapshotSubject.asObservable(),
    snapshot,
    initialize: jasmine.createSpy('initialize'),
    requestPermissions: jasmine.createSpy('requestPermissions'),
    scanForHeliBand: jasmine.createSpy('scanForHeliBand'),
    connect: jasmine.createSpy('connect'),
    subscribeToConfirmation: jasmine.createSpy('subscribeToConfirmation'),
    sendDisplayMessage: jasmine.createSpy('sendDisplayMessage'),
    disconnect: jasmine.createSpy('disconnect'),
    cleanup: jasmine.createSpy('cleanup'),
    normalizeMessage: (value: string) => value.trim().replace(/\s+/g, ' '),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BleDisplayTestComponent],
      providers: [{ provide: Bluetooth, useValue: bluetoothMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(BleDisplayTestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should enforce the temporary character limit', () => {
    component.onMessageChange('123456789012345678901234567890');

    expect(component.message).toBe('123456789012345678901234');
    expect(component.messageLength).toBe(24);
  });

  it('should not enable sending before NOTIFY is ready', () => {
    component.message = 'HOLA';

    expect(component.canSend(snapshot)).toBeFalse();
    expect(
      component.canSend({ ...snapshot, state: 'connected', notificationSubscribed: true }),
    ).toBeTrue();
  });

  it('does not duplicate connection controls inside the display test', () => {
    const text = fixture.nativeElement.textContent as string;

    expect(text).not.toContain('Buscar HeliBand');
    expect(text).not.toContain('Desconectar HeliBand');
    expect(text).not.toContain('Dispositivo encontrado');
    expect(text).not.toContain('Disponible únicamente');
  });
});
