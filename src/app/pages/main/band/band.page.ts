import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnDestroy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AlertController,
  IonContent,
  IonIcon,
  IonModal,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  batteryHalfOutline,
  bluetoothOutline,
  chevronForwardOutline,
  cloudUploadOutline,
  informationCircleOutline,
  radioOutline,
  shieldCheckmarkOutline,
  unlinkOutline,
  watchOutline,
} from 'ionicons/icons';

import {
  HeliBandConnectionSnapshot,
  HeliBandConnectionState,
} from '../../../core/models/heliband-ble';
import { SyncRecord } from '../../../core/models/sync-record';
import { SyncStatus } from '../../../core/models/sync-status';
import { Band } from '../../../core/services/band';
import { Sync } from '../../../core/services/sync';
import { BleDisplayTestComponent } from '../../../shared/components/ble-display-test/ble-display-test.component';

@Component({
  selector: 'app-band',
  templateUrl: './band.page.html',
  styleUrls: ['./band.page.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, IonIcon, IonModal, BleDisplayTestComponent],
})
export class BandPage implements OnDestroy {
  private readonly band = inject(Band);
  private readonly syncService = inject(Sync);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);
  private readonly clockId: ReturnType<typeof setInterval>;

  connection: HeliBandConnectionSnapshot = this.band.connection;
  sync: SyncRecord = this.syncService.record;
  isInformationOpen = false;
  now = new Date();

  constructor() {
    addIcons({
      alertCircleOutline,
      batteryHalfOutline,
      bluetoothOutline,
      chevronForwardOutline,
      cloudUploadOutline,
      informationCircleOutline,
      radioOutline,
      shieldCheckmarkOutline,
      unlinkOutline,
      watchOutline,
    });

    this.band.connection$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((connection) => { this.connection = connection; });
    this.syncService.record$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((sync) => { this.sync = sync; });
    this.clockId = setInterval(() => { this.now = new Date(); }, 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.clockId);
  }

  get isConnected(): boolean {
    return this.connection.state === 'ready';
  }

  get isConnecting(): boolean {
    return this.isConnectingState(this.connection.state);
  }

  get connectionLabel(): 'Sin conectar' | 'Conectando' | 'Reconectando...' | 'Conectada' {
    if (this.isConnected) return 'Conectada';
    if (this.connection.state === 'reconnecting') return 'Reconectando...';
    return this.isConnecting ? 'Conectando' : 'Sin conectar';
  }

  get connectionDescription(): string {
    if (!this.connection.platformSupported) {
      return 'Abre HeliBand desde Android para buscar tu pulsera por Bluetooth.';
    }
    if (this.isConnected) return 'Tu pulsera está lista para compartir información contigo.';
    if (this.connection.errorMessage) return this.connection.errorMessage;
    if (this.isConnecting) return 'Mantén la pulsera cerca mientras completamos la conexión.';
    return 'Acerca tu pulsera y toca Buscar cuando quieras conectarla.';
  }

  get batteryLabel(): string {
    const battery = this.connection.battery;
    if (!this.isConnected || !battery) return 'Aún sin datos';
    if (battery.critical) return `${battery.percentage}% · Crítica`;
    if (battery.low) return `${battery.percentage}% · Baja`;
    return `${battery.percentage}%`;
  }

  get syncLabel(): string {
    if (!this.sync.isOnline && this.sync.pendingReadings > 0) return 'Sin conexión';
    if (this.sync.status === SyncStatus.Syncing) {
      return this.sync.progressPercentage === null
        ? 'Sincronizando...'
        : `Sincronizando... ${this.sync.progressPercentage}%`;
    }
    if (this.sync.cloudSyncConfigured && this.sync.status === SyncStatus.Synced) {
      return 'Sincronizado';
    }
    if (this.sync.status === SyncStatus.Pending) return 'Pendiente';
    return 'Aún sin sincronizar';
  }

  async search(): Promise<void> {
    if (this.isConnecting || this.isConnected) return;
    try {
      await this.band.connect();
      await this.presentToast('HeliBand se conectó correctamente.');
    } catch (error: unknown) {
      console.error('Error técnico al buscar la pulsera:', error);
      await this.presentToast(
        this.connection.errorMessage ?? 'No pudimos encontrar una HeliBand. Inténtalo nuevamente.',
      );
    }
  }

  async confirmDisconnect(): Promise<void> {
    if (!this.isConnected) return;
    const alert = await this.alertController.create({
      cssClass: 'heli-confirm-alert',
      header: 'Desconectar HeliBand',
      message: 'Dejarás de recibir información hasta que vuelvas a conectarla.',
      buttons: [
        { text: 'Conservar conexión', role: 'cancel' },
        {
          text: 'Desconectar',
          role: 'destructive',
          handler: () => { void this.band.disconnect(); },
        },
      ],
    });
    await alert.present();
  }

  openInformation(): void {
    this.isInformationOpen = true;
  }

  closeInformation(): void {
    this.isInformationOpen = false;
  }

  formatRelativeTime(date: Date | null): string {
    if (!date) return 'Aún sin lectura';
    const seconds = Math.max(0, Math.floor((this.now.getTime() - date.getTime()) / 1000));
    if (seconds < 5) return 'Ahora';
    if (seconds < 60) return `Hace ${seconds} segundos`;
    const minutes = Math.floor(seconds / 60);
    if (minutes === 1) return 'Hace 1 minuto';
    if (minutes < 60) return `Hace ${minutes} minutos`;
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return 'Hace 1 hora';
    if (hours < 24) return `Hace ${hours} horas`;
    return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(date);
  }

  formatDateTime(date: Date | null): string {
    if (!date) return 'Aún no disponible';
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  private isConnectingState(state: HeliBandConnectionState): boolean {
    return [
      'initializing',
      'permissionRequired',
      'scanning',
      'deviceFound',
      'connecting',
      'subscribing',
      'syncingTime',
      'loadingStatus',
      'syncingPending',
      'reconnecting',
    ].includes(state);
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'top',
      positionAnchor: 'heli-toast-safe-anchor',
      cssClass: 'heli-toast',
      buttons: [{ icon: 'close-outline', role: 'cancel', side: 'end' }],
    });
    await toast.present();
  }
}
