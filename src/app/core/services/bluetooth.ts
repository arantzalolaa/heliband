import { Injectable, NgZone, inject } from '@angular/core';
import {
  BleClient,
  BleService,
  ScanResult,
} from '@capacitor-community/bluetooth-le';
import { Capacitor } from '@capacitor/core';
import {
  BehaviorSubject,
  Observable,
  Subject,
  filter,
  firstValueFrom,
  take,
  timeout,
} from 'rxjs';

import {
  BleDisplayTestDevice,
  BleDisplayTestSnapshot,
  TEMPORARY_MAX_DISPLAY_MESSAGE_LENGTH,
} from '../models/ble-display-test';
import {
  HELIBAND_BLE_NAME,
  HELIBAND_COMMAND_CHARACTERISTIC_UUID,
  HELIBAND_COMMAND_TIMEOUT_MS,
  HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID,
  HELIBAND_DATA_CHARACTERISTIC_UUID,
  HELIBAND_PREFERRED_MTU,
  HELIBAND_SCAN_TIMEOUT_MS,
  HELIBAND_SERVICE_UUID,
  HELIBAND_STATUS_TIMEOUT_MS,
  HeliBandConfirmation,
  HeliBandConnectionSnapshot,
  HeliBandDataPayload,
  HeliBandDeviceIdentity,
  HeliBandStatusPayload,
} from '../models/heliband-ble';
import { HeliBandDataSource } from './heliband-data-source';
import { HeliBandNative } from './heliband-native';
import { HeliBandProtocol, HeliBandProtocolError } from './heliband-protocol';
import { LocalStorage } from './local-storage';

const LAST_DEVICE_KEY = 'heliband:last-device:v1';
const AUTO_RECONNECT_KEY = 'heliband:auto-reconnect:v1';
const RECONNECT_DELAYS_MS = [1000, 3000, 6000, 15000, 30000] as const;

const INITIAL_CONNECTION: HeliBandConnectionSnapshot = {
  state: 'idle',
  platformSupported: Capacitor.getPlatform() === 'android',
  bluetoothEnabled: null,
  device: null,
  confirmationSubscribed: false,
  dataSubscribed: false,
  mtu: null,
  status: null,
  battery: null,
  lastReadingAt: null,
  lastConnectedAt: null,
  reconnectAttempt: 0,
  errorMessage: null,
};

const INITIAL_DISPLAY_SNAPSHOT: BleDisplayTestSnapshot = {
  state: 'idle',
  platformSupported: Capacitor.getPlatform() === 'android',
  bluetoothEnabled: null,
  device: null,
  notificationSubscribed: false,
  confirmationReceived: false,
  latencyMs: null,
  result: 'none',
  errorMessage: null,
};

interface PendingConfirmation {
  readonly expected: ReadonlySet<HeliBandConfirmation>;
  readonly resolve: (confirmation: HeliBandConfirmation) => void;
  readonly reject: (error: HeliBandBluetoothError) => void;
  readonly timer: ReturnType<typeof setTimeout>;
}

export class HeliBandBluetoothError extends Error {}

@Injectable({ providedIn: 'root' })
export class Bluetooth implements HeliBandDataSource {
  private readonly zone = inject(NgZone);
  private readonly protocol = inject(HeliBandProtocol);
  private readonly localStorage = inject(LocalStorage);
  private readonly native = inject(HeliBandNative);
  private readonly connectionSubject =
    new BehaviorSubject<HeliBandConnectionSnapshot>(INITIAL_CONNECTION);
  private readonly displaySubject =
    new BehaviorSubject<BleDisplayTestSnapshot>(INITIAL_DISPLAY_SNAPSHOT);
  private readonly dataSubject = new Subject<HeliBandDataPayload>();
  private readonly confirmationSubject = new Subject<HeliBandConfirmation>();

  readonly connection$: Observable<HeliBandConnectionSnapshot> =
    this.connectionSubject.asObservable();
  readonly snapshot$: Observable<BleDisplayTestSnapshot> =
    this.displaySubject.asObservable();
  readonly data$: Observable<HeliBandDataPayload> = this.dataSubject.asObservable();
  readonly confirmations$: Observable<HeliBandConfirmation> =
    this.confirmationSubject.asObservable();

  private initialized = false;
  private enabledListenerStarted = false;
  private connectedDeviceId: string | null = null;
  private manualDisconnect = false;
  private scanTimer: ReturnType<typeof setTimeout> | null = null;
  private scanResolve: ((device: HeliBandDeviceIdentity) => void) | null = null;
  private scanReject: ((error: HeliBandBluetoothError) => void) | null = null;
  private pendingConfirmation: PendingConfirmation | null = null;
  private writeQueue: Promise<void> = Promise.resolve();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectDelayResolve: (() => void) | null = null;
  private reconnecting = false;

  get connection(): HeliBandConnectionSnapshot {
    return this.connectionSubject.value;
  }

  get snapshot(): BleDisplayTestSnapshot {
    return this.displaySubject.value;
  }

  get isReady(): boolean {
    return this.connection.state === 'ready';
  }

  get shouldReconnectAutomatically(): boolean {
    const remembered = Boolean(
      this.localStorage.get<HeliBandDeviceIdentity>(LAST_DEVICE_KEY),
    );
    const preference = this.localStorage.get<boolean>(AUTO_RECONNECT_KEY);
    return !this.manualDisconnect && remembered && (preference ?? true);
  }

  async initialize(): Promise<void> {
    this.ensureAndroidPlatform();
    if (this.initialized) return;
    this.patchConnection({ state: 'initializing', errorMessage: null });
    this.patchDisplay({ state: 'requestingPermissions', errorMessage: null });

    try {
      await BleClient.initialize({ androidNeverForLocation: true });
      this.initialized = true;
      await this.startBluetoothStateListener();
    } catch (error: unknown) {
      throw this.fail(
        'No pudimos preparar Bluetooth. Revisa los permisos de HeliBand.',
        error,
        'permissionDenied',
      );
    }
  }

  async requestPermissions(): Promise<void> {
    if (!this.initialized) await this.initialize();
    this.patchConnection({ state: 'permissionRequired' });

    try {
      let enabled = await BleClient.isEnabled();
      this.patchBluetoothEnabled(enabled);
      if (!enabled) {
        await BleClient.requestEnable();
        enabled = await BleClient.isEnabled();
        this.patchBluetoothEnabled(enabled);
      }
      if (!enabled) {
        throw new HeliBandBluetoothError('Activa Bluetooth para buscar tu HeliBand.');
      }
    } catch (error: unknown) {
      if (error instanceof HeliBandBluetoothError) {
        this.setHumanError(error.message, 'bluetoothUnavailable');
        throw error;
      }
      throw this.fail(
        'Necesitamos Bluetooth activo y sus permisos para continuar.',
        error,
        'permissionDenied',
      );
    }
  }

  async scanForHeliBand(): Promise<BleDisplayTestDevice> {
    if (!this.initialized) {
      throw this.setHumanError('Primero permite el acceso a Bluetooth.', 'error');
    }
    await this.stopScan(false);
    this.patchConnection({ state: 'scanning', device: null, errorMessage: null });
    this.patchDisplay({
      state: 'scanning',
      device: null,
      errorMessage: null,
      confirmationReceived: false,
      latencyMs: null,
      result: 'none',
    });

    const promise = new Promise<HeliBandDeviceIdentity>((resolve, reject) => {
      this.scanResolve = resolve;
      this.scanReject = reject;
    });

    try {
      await BleClient.requestLEScan(
        {
          services: [HELIBAND_SERVICE_UUID],
          name: HELIBAND_BLE_NAME,
          optionalServices: [HELIBAND_SERVICE_UUID],
          allowDuplicates: false,
        },
        (result: ScanResult) => this.zone.run(() => this.handleScanResult(result)),
      );
      this.scanTimer = setTimeout(
        () => this.zone.run(() => void this.handleScanTimeout()),
        HELIBAND_SCAN_TIMEOUT_MS,
      );
      return await promise;
    } catch (error: unknown) {
      await this.stopScan(false);
      if (error instanceof HeliBandBluetoothError) throw error;
      throw this.fail(
        'No pudimos buscar la pulsera. Inténtalo nuevamente.',
        error,
        'error',
      );
    }
  }

  async connect(): Promise<void> {
    const device = this.connection.device;
    if (!device) {
      throw this.setHumanError('Busca una HeliBand antes de conectarte.', 'error');
    }
    if (this.connectedDeviceId === device.id) return;

    this.patchConnection({ state: 'connecting', errorMessage: null });
    this.patchDisplay({ state: 'connecting', errorMessage: null, result: 'none' });
    this.manualDisconnect = false;

    try {
      await BleClient.connect(
        device.id,
        () => this.zone.run(() => this.handleUnexpectedDisconnect()),
      );
      this.connectedDeviceId = device.id;
      const services = await BleClient.getServices(device.id);
      this.validateContract(services);
      const mtu = await this.readNegotiatedMtu(device.id);
      const connectedAt = new Date();
      this.localStorage.set(LAST_DEVICE_KEY, device);
      this.localStorage.set(AUTO_RECONNECT_KEY, true);
      this.patchConnection({ mtu, lastConnectedAt: connectedAt });
    } catch (error: unknown) {
      await this.disconnectAfterFailedConnection(device.id);
      if (error instanceof HeliBandBluetoothError) {
        this.setHumanError(error.message, 'error');
        throw error;
      }
      throw this.fail(
        'Encontramos la pulsera, pero no pudimos validar la conexión.',
        error,
        'error',
      );
    }
  }

  async subscribeToConfirmation(): Promise<void> {
    if (this.connection.confirmationSubscribed) return;
    const deviceId = this.requireConnectedDevice();
    this.patchConnection({ state: 'subscribing', errorMessage: null });
    this.patchDisplay({ state: 'subscribing', errorMessage: null });

    try {
      await BleClient.startNotifications(
        deviceId,
        HELIBAND_SERVICE_UUID,
        HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID,
        (value: DataView) => this.zone.run(() => this.handleConfirmation(value)),
      );
      this.patchConnection({ confirmationSubscribed: true });
    } catch (error: unknown) {
      throw this.fail(
        'La pulsera se conectó, pero no pudimos preparar sus confirmaciones.',
        error,
        'error',
      );
    }
  }

  async subscribeToData(): Promise<void> {
    if (this.connection.dataSubscribed) return;
    const deviceId = this.requireConnectedDevice();
    try {
      await BleClient.startNotifications(
        deviceId,
        HELIBAND_SERVICE_UUID,
        HELIBAND_DATA_CHARACTERISTIC_UUID,
        (value: DataView) => this.zone.run(() => this.handleData(value)),
      );
      this.patchConnection({ dataSubscribed: true });
      this.patchDisplay({ state: 'connected', notificationSubscribed: true });
    } catch (error: unknown) {
      throw this.fail(
        'La pulsera se conectó, pero no pudimos preparar sus lecturas.',
        error,
        'error',
      );
    }
  }

  async connectReady(useRememberedDevice = false): Promise<void> {
    if (this.isReady) {
      await this.startForegroundMonitoring();
      return;
    }
    if (this.isConnectionBusy() && !this.reconnecting) return;

    await this.initialize();
    await this.requestPermissions();

    if (!this.connectedDeviceId) {
      if (!this.connection.device && useRememberedDevice) {
        const remembered = this.localStorage.get<HeliBandDeviceIdentity>(LAST_DEVICE_KEY);
        if (remembered) this.patchDevice(remembered);
      }
      if (!this.connection.device) await this.scanForHeliBand();
      await this.connect();
    }

    await this.subscribeToConfirmation();
    await this.subscribeToData();
    await this.performHandshake();
    await this.startForegroundMonitoring();
  }

  async retryTimeSync(): Promise<void> {
    this.ensureSubscriptionsReady();
    this.patchConnection({ state: 'syncingTime', errorMessage: null });
    const confirmation = await this.sendCommand(
      this.protocol.createTimeSyncCommand(),
      ['TIME_SYNC_OK', 'TIME_SYNC_INVALID'],
    );
    if (confirmation !== 'TIME_SYNC_OK') {
      throw this.setHumanError(
        'No pudimos sincronizar la hora de HeliBand. Revisa la fecha del teléfono e inténtalo otra vez.',
        'error',
      );
    }
    this.patchConnection({ state: 'ready', errorMessage: null });
  }

  sendAck(sequence: number): Promise<HeliBandConfirmation> {
    return this.sendCommand(`ACK:${sequence}`, [
      'ACK_OK',
      'ACK_UNEXPECTED',
      'ACK_BUFFER_EMPTY',
    ]);
  }

  sendSunscreenApplied(): Promise<HeliBandConfirmation> {
    this.requireReady();
    return this.sendCommand('SUNSCREEN_APPLIED', ['SUNSCREEN_APPLIED_OK']);
  }

  dismissAlert(type: 'UV' | 'REAPPLY'): Promise<HeliBandConfirmation> {
    this.requireReady();
    return this.sendCommand(`DISMISS_ALERT:${type}`, [
      'ALERT_DISMISSED_OK',
      'ALERT_NOT_ACTIVE',
    ]);
  }

  async sendDisplayMessage(message: string): Promise<number> {
    const normalized = this.normalizeMessage(message);
    this.validateDisplayMessage(normalized);
    this.requireReady();
    const sentAt = performance.now();
    this.patchDisplay({
      state: 'sending',
      confirmationReceived: false,
      latencyMs: null,
      result: 'none',
      errorMessage: null,
    });

    try {
      this.patchDisplay({ state: 'waitingForConfirmation' });
      await this.sendCommand(`DISPLAY:${normalized}`, ['DISPLAY_OK']);
      const latencyMs = Math.max(0, Math.round(performance.now() - sentAt));
      this.patchDisplay({
        state: 'confirmed',
        confirmationReceived: true,
        latencyMs,
        result: 'confirmed',
      });
      return latencyMs;
    } catch (error: unknown) {
      const messageText = error instanceof Error
        ? error.message
        : 'No pudimos confirmar el mensaje.';
      this.patchDisplay({
        state: 'error',
        result: messageText.includes('5 segundos') ? 'timeout' : 'error',
        errorMessage: messageText,
      });
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    this.manualDisconnect = true;
    this.localStorage.set(AUTO_RECONNECT_KEY, false);
    this.cancelReconnect();
    await this.stopScan(false);
    this.rejectPendingConfirmation('La operación BLE fue cancelada.');
    this.patchConnection({ state: 'disconnecting' });

    const deviceId = this.connectedDeviceId;
    if (deviceId) {
      await this.stopAllNotifications(deviceId);
      try {
        await BleClient.disconnect(deviceId);
      } catch (error: unknown) {
        console.error('Error técnico al desconectar HeliBand:', error);
      }
    }
    this.connectedDeviceId = null;
    this.patchConnection({
      state: 'disconnected',
      confirmationSubscribed: false,
      dataSubscribed: false,
      status: null,
      battery: null,
      reconnectAttempt: 0,
      errorMessage: null,
    });
    this.patchDisplay({
      state: 'disconnected',
      notificationSubscribed: false,
      confirmationReceived: false,
      result: 'none',
    });
    await this.stopForegroundMonitoring();
  }

  async cleanup(): Promise<void> {
    await this.disconnect();
    if (this.enabledListenerStarted) {
      try {
        await BleClient.stopEnabledNotifications();
      } catch (error: unknown) {
        console.error('Error técnico al detener el listener de Bluetooth:', error);
      }
    }
    this.enabledListenerStarted = false;
    this.initialized = false;
  }

  normalizeMessage(message: string): string {
    return message.trim().replace(/\s+/g, ' ');
  }

  private async performHandshake(): Promise<void> {
    this.ensureSubscriptionsReady();
    this.patchConnection({ state: 'syncingTime', errorMessage: null });
    const timeConfirmation = await this.sendCommand(
      this.protocol.createTimeSyncCommand(),
      ['TIME_SYNC_OK', 'TIME_SYNC_INVALID'],
    );
    if (timeConfirmation !== 'TIME_SYNC_OK') {
      throw this.setHumanError(
        'HeliBand no aceptó la hora del teléfono. Corrige la fecha y vuelve a intentarlo.',
        'error',
      );
    }

    this.patchConnection({ state: 'loadingStatus' });
    const statusPromise = firstValueFrom(
      this.data$.pipe(
        filter((payload): payload is HeliBandStatusPayload => payload.type === 'status'),
        take(1),
        timeout(HELIBAND_STATUS_TIMEOUT_MS),
      ),
    );
    await this.sendCommand('GET_STATUS', ['STATUS_SENT']);
    await statusPromise;

    this.patchConnection({ state: 'syncingPending' });
    await this.sendCommand('SYNC_PENDING', ['SYNC_STARTED']);
    this.patchConnection({
      state: 'ready',
      reconnectAttempt: 0,
      errorMessage: null,
    });
    this.patchDisplay({ state: 'connected', notificationSubscribed: true });
  }

  private sendCommand(
    command: string,
    expected: readonly HeliBandConfirmation[],
  ): Promise<HeliBandConfirmation> {
    const operation = this.writeQueue.then(() => this.executeCommand(command, expected));
    this.writeQueue = operation.then(() => undefined, () => undefined);
    return operation;
  }

  private async executeCommand(
    command: string,
    expected: readonly HeliBandConfirmation[],
  ): Promise<HeliBandConfirmation> {
    this.ensureSubscriptionsReady();
    const deviceId = this.requireConnectedDevice();
    if (this.pendingConfirmation) {
      throw new HeliBandBluetoothError('Ya existe un comando BLE esperando confirmación.');
    }

    const confirmationPromise = new Promise<HeliBandConfirmation>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.zone.run(() => {
          if (!this.pendingConfirmation) return;
          this.pendingConfirmation = null;
          reject(new HeliBandBluetoothError('La pulsera no respondió en 5 segundos.'));
        });
      }, HELIBAND_COMMAND_TIMEOUT_MS);
      this.pendingConfirmation = {
        expected: new Set(expected),
        resolve,
        reject,
        timer,
      };
    });
    void confirmationPromise.catch(() => undefined);

    try {
      await BleClient.write(
        deviceId,
        HELIBAND_SERVICE_UUID,
        HELIBAND_COMMAND_CHARACTERISTIC_UUID,
        this.protocol.encode(command),
      );
      return await confirmationPromise;
    } catch (error: unknown) {
      this.rejectPendingConfirmation('No pudimos completar el comando BLE.');
      if (error instanceof HeliBandBluetoothError) throw error;
      console.error('Error técnico al escribir comando BLE:', { command, error });
      throw new HeliBandBluetoothError('No pudimos enviar la acción a HeliBand.');
    }
  }

  private handleConfirmation(value: DataView): void {
    try {
      const confirmation = this.protocol.parseConfirmation(value);
      if (!confirmation) {
        console.warn('Confirmación BLE desconocida ignorada.');
        return;
      }
      this.confirmationSubject.next(confirmation);
      const pending = this.pendingConfirmation;
      if (!pending) return;

      if (confirmation === 'UNKNOWN_COMMAND') {
        clearTimeout(pending.timer);
        this.pendingConfirmation = null;
        pending.reject(new HeliBandBluetoothError('HeliBand no reconoce el comando enviado.'));
        return;
      }
      if (!pending.expected.has(confirmation)) return;

      clearTimeout(pending.timer);
      this.pendingConfirmation = null;
      pending.resolve(confirmation);
    } catch (error: unknown) {
      console.error('Confirmación BLE inválida ignorada:', error);
    }
  }

  private handleData(value: DataView): void {
    try {
      const payload = this.protocol.parseData(value);
      if (payload.type === 'status') {
        this.patchConnection({ status: payload });
        if (!payload.storageAvailable) {
          console.warn('HeliBand reportó SPIFFS no disponible.');
        }
      } else if (payload.type === 'uv') {
        this.patchConnection({ lastReadingAt: new Date() });
      } else if (payload.type === 'battery') {
        this.patchConnection({ battery: payload });
      }
      this.dataSubject.next(payload);
    } catch (error: unknown) {
      if (error instanceof HeliBandProtocolError) {
        console.warn('Payload BLE rechazado:', error.message);
        return;
      }
      console.error('No pudimos procesar el payload BLE:', error);
    }
  }

  private handleScanResult(result: ScanResult): void {
    const name = result.localName ?? result.device.name ?? '';
    if (name !== HELIBAND_BLE_NAME || !this.scanResolve) return;
    const device: HeliBandDeviceIdentity = {
      id: result.device.deviceId,
      name,
      rssi: result.rssi ?? null,
    };
    void this.finishSuccessfulScan(device);
  }

  private async finishSuccessfulScan(device: HeliBandDeviceIdentity): Promise<void> {
    const resolve = this.scanResolve;
    if (!resolve) return;
    await this.stopScan(false);
    this.patchDevice(device);
    this.patchConnection({ state: 'deviceFound', errorMessage: null });
    this.patchDisplay({ state: 'deviceFound', errorMessage: null });
    resolve(device);
  }

  private async handleScanTimeout(): Promise<void> {
    const reject = this.scanReject;
    if (!reject) return;
    await this.stopScan(false);
    const error = this.setHumanError(
      'No encontramos HeliBand. Acércala, confirma que esté encendida y vuelve a buscar.',
      'error',
    );
    reject(error);
  }

  private async stopScan(rejectPending: boolean): Promise<void> {
    if (this.scanTimer) clearTimeout(this.scanTimer);
    this.scanTimer = null;
    const reject = this.scanReject;
    this.scanResolve = null;
    this.scanReject = null;
    try {
      await BleClient.stopLEScan();
    } catch (error: unknown) {
      console.debug('No había un escaneo BLE activo que detener:', error);
    }
    if (rejectPending && reject) {
      reject(new HeliBandBluetoothError('El escaneo fue cancelado.'));
    }
  }

  private validateContract(services: readonly BleService[]): void {
    const service = services.find(({ uuid }) => uuid.toLowerCase() === HELIBAND_SERVICE_UUID);
    const command = service?.characteristics.find(
      ({ uuid }) => uuid.toLowerCase() === HELIBAND_COMMAND_CHARACTERISTIC_UUID,
    );
    const confirmation = service?.characteristics.find(
      ({ uuid }) => uuid.toLowerCase() === HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID,
    );
    const data = service?.characteristics.find(
      ({ uuid }) => uuid.toLowerCase() === HELIBAND_DATA_CHARACTERISTIC_UUID,
    );
    if (
      !service ||
      !command?.properties.write ||
      !command.properties.writeWithoutResponse ||
      !confirmation?.properties.read ||
      !confirmation.properties.notify ||
      !data?.properties.read ||
      !data.properties.notify
    ) {
      throw new HeliBandBluetoothError(
        'Dispositivo inválido. Verifica que sea una HeliBand.',
      );
    }
  }

  private async readNegotiatedMtu(deviceId: string): Promise<number | null> {
    try {
      // El plugin solicita automáticamente el MTU máximo durante connect().
      const mtu = await BleClient.getMtu(deviceId);
      console.info('MTU BLE negociado:', { requestedByPlugin: true, preferred: HELIBAND_PREFERRED_MTU, mtu });
      return mtu;
    } catch (error: unknown) {
      console.warn('No fue posible consultar el MTU negociado; la conexión continuará.', error);
      return null;
    }
  }

  private async startBluetoothStateListener(): Promise<void> {
    if (this.enabledListenerStarted) return;
    await BleClient.startEnabledNotifications((enabled: boolean) => {
      this.zone.run(() => {
        this.patchBluetoothEnabled(enabled);
        if (!enabled && this.connectedDeviceId) this.handleUnexpectedDisconnect();
      });
    });
    this.enabledListenerStarted = true;
  }

  private handleUnexpectedDisconnect(): void {
    if (this.manualDisconnect) return;
    this.rejectPendingConfirmation('HeliBand se desconectó durante la operación.');
    this.connectedDeviceId = null;
    this.patchConnection({
      state: 'disconnected',
      confirmationSubscribed: false,
      dataSubscribed: false,
      status: null,
      battery: null,
      errorMessage: 'HeliBand se desconectó. Intentaremos recuperarla.',
    });
    this.patchDisplay({
      state: 'disconnected',
      notificationSubscribed: false,
      result: 'error',
      errorMessage: 'HeliBand se desconectó.',
    });
    void this.reconnectAutomatically();
  }

  async reconnectAutomatically(): Promise<void> {
    if (this.reconnecting || this.manualDisconnect) return;
    const remembered = this.localStorage.get<HeliBandDeviceIdentity>(LAST_DEVICE_KEY);
    if (!remembered) return;
    this.reconnecting = true;

    let index = 0;
    while (!this.manualDisconnect) {
      this.patchDevice(remembered);
      this.patchConnection({
        state: 'reconnecting',
        reconnectAttempt: index + 1,
        errorMessage: null,
      });
      await new Promise<void>((resolve) => {
        this.reconnectDelayResolve = resolve;
        const delay = RECONNECT_DELAYS_MS[
          Math.min(index, RECONNECT_DELAYS_MS.length - 1)
        ];
        this.reconnectTimer = setTimeout(resolve, delay);
      });
      this.reconnectTimer = null;
      this.reconnectDelayResolve = null;
      if (this.manualDisconnect) break;
      try {
        await this.connectReady(true);
        this.reconnecting = false;
        return;
      } catch (error: unknown) {
        console.warn(`Reintento BLE ${index + 1} falló:`, error);
      }
      index += 1;
    }

    this.reconnecting = false;
  }

  private async stopAllNotifications(deviceId: string): Promise<void> {
    const requests: Promise<void>[] = [];
    if (this.connection.confirmationSubscribed) {
      requests.push(BleClient.stopNotifications(
        deviceId,
        HELIBAND_SERVICE_UUID,
        HELIBAND_CONFIRMATION_CHARACTERISTIC_UUID,
      ));
    }
    if (this.connection.dataSubscribed) {
      requests.push(BleClient.stopNotifications(
        deviceId,
        HELIBAND_SERVICE_UUID,
        HELIBAND_DATA_CHARACTERISTIC_UUID,
      ));
    }
    await Promise.all(requests.map(async (request) => {
      try {
        await request;
      } catch (error: unknown) {
        console.error('Error técnico al detener NOTIFY:', error);
      }
    }));
  }

  private async disconnectAfterFailedConnection(deviceId: string): Promise<void> {
    try {
      await BleClient.disconnect(deviceId);
    } catch (error: unknown) {
      console.debug('No fue necesario cerrar la conexión BLE fallida:', error);
    }
    this.connectedDeviceId = null;
  }

  private cancelReconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectDelayResolve?.();
    this.reconnectTimer = null;
    this.reconnectDelayResolve = null;
    this.reconnecting = false;
  }

  private async stopForegroundMonitoring(): Promise<void> {
    try {
      await this.native.stopForegroundMonitoring();
    } catch (error: unknown) {
      console.warn('No pudimos detener el servicio de conexión HeliBand:', error);
    }
  }

  private async startForegroundMonitoring(): Promise<void> {
    try {
      await this.native.startForegroundMonitoring();
    } catch (error: unknown) {
      console.warn('No pudimos iniciar el servicio de conexión HeliBand:', error);
    }
  }

  private rejectPendingConfirmation(message: string): void {
    const pending = this.pendingConfirmation;
    if (!pending) return;
    clearTimeout(pending.timer);
    this.pendingConfirmation = null;
    pending.reject(new HeliBandBluetoothError(message));
  }

  private ensureAndroidPlatform(): void {
    if (Capacitor.getPlatform() !== 'android') {
      throw this.setHumanError(
        'La conexión real con HeliBand necesita la aplicación instalada en Android.',
        'error',
      );
    }
  }

  private ensureSubscriptionsReady(): void {
    if (!this.connection.confirmationSubscribed || !this.connection.dataSubscribed) {
      throw new HeliBandBluetoothError(
        'Espera a que las confirmaciones y lecturas de HeliBand estén preparadas.',
      );
    }
  }

  private requireReady(): void {
    if (!this.isReady) {
      throw new HeliBandBluetoothError('HeliBand todavía no está lista para esta acción.');
    }
  }

  private requireConnectedDevice(): string {
    if (!this.connectedDeviceId) {
      throw new HeliBandBluetoothError('Conecta HeliBand antes de continuar.');
    }
    return this.connectedDeviceId;
  }

  private validateDisplayMessage(message: string): void {
    const length = Array.from(message).length;
    if (!message) throw new HeliBandBluetoothError('Escribe un mensaje antes de enviarlo.');
    if (length > TEMPORARY_MAX_DISPLAY_MESSAGE_LENGTH) {
      throw new HeliBandBluetoothError(
        `El mensaje puede tener hasta ${TEMPORARY_MAX_DISPLAY_MESSAGE_LENGTH} caracteres.`,
      );
    }
  }

  private isConnectionBusy(): boolean {
    return [
      'initializing',
      'permissionRequired',
      'scanning',
      'connecting',
      'subscribing',
      'syncingTime',
      'loadingStatus',
      'syncingPending',
      'disconnecting',
    ].includes(this.connection.state);
  }

  private patchDevice(device: HeliBandDeviceIdentity): void {
    this.patchConnection({ device });
    this.patchDisplay({ device: { ...device } });
  }

  private patchBluetoothEnabled(enabled: boolean): void {
    this.patchConnection({ bluetoothEnabled: enabled });
    this.patchDisplay({ bluetoothEnabled: enabled });
  }

  private fail(
    message: string,
    error: unknown,
    state: HeliBandConnectionSnapshot['state'],
  ): HeliBandBluetoothError {
    console.error('Error técnico en Bluetooth HeliBand:', error);
    return this.setHumanError(message, state);
  }

  private setHumanError(
    message: string,
    state: HeliBandConnectionSnapshot['state'],
  ): HeliBandBluetoothError {
    this.patchConnection({ state, errorMessage: message });
    this.patchDisplay({ state: 'error', result: 'error', errorMessage: message });
    return new HeliBandBluetoothError(message);
  }

  private patchConnection(patch: Partial<HeliBandConnectionSnapshot>): void {
    this.connectionSubject.next({ ...this.connectionSubject.value, ...patch });
  }

  private patchDisplay(patch: Partial<BleDisplayTestSnapshot>): void {
    this.displaySubject.next({ ...this.displaySubject.value, ...patch });
  }
}
