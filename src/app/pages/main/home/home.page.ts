import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonContent,
  IonIcon,
  IonModal,
  ToastController,
} from '@ionic/angular/standalone';
import { Observable } from 'rxjs';

import { addIcons } from 'ionicons';
import {
  closeOutline,
  cloudyOutline,
  cloudOfflineOutline,
  cloudUploadOutline,
  moonOutline,
  notificationsOutline,
  partlySunnyOutline,
  rainyOutline,
  shieldCheckmarkOutline,
  sunnyOutline,
  waterOutline,
} from 'ionicons/icons';

import { Alert } from '../../../core/models/alert';
import { AlertType } from '../../../core/models/alert-type';
import { HeliBandConnectionSnapshot } from '../../../core/models/heliband-ble';
import { LocationWeatherSnapshot } from '../../../core/models/location-weather';
import {
  SunscreenApplication,
  SunscreenTimerState,
} from '../../../core/models/sunscreen-application';
import { SyncRecord } from '../../../core/models/sync-record';
import { SyncStatus } from '../../../core/models/sync-status';
import { AppUser } from '../../../core/models/user';
import { UvLevel } from '../../../core/models/uv-level';
import {
  ActiveBandAlerts,
  Band,
  CurrentUvReading,
} from '../../../core/services/band';
import { NotificationService } from '../../../core/services/notification';
import { LocationWeatherService } from '../../../core/services/location-weather';
import { Sunscreen } from '../../../core/services/sunscreen';
import { Sync } from '../../../core/services/sync';
import { UserProfileService } from '../../../core/services/user-profile';
import { recommendationFor } from '../../../core/services/uv-guidance';

const SUNSCREEN_DURATION_SECONDS = 7200;

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [CommonModule, RouterLink, IonContent, IonIcon, IonModal],
})
export class HomePage implements OnDestroy {
  @ViewChild('notificationArea')
  private notificationArea?: ElementRef<HTMLElement>;

  private readonly band = inject(Band);
  private readonly sunscreen = inject(Sunscreen);
  private readonly syncService = inject(Sync);
  private readonly notificationService = inject(NotificationService);
  private readonly locationWeather = inject(LocationWeatherService);
  private readonly userProfileService = inject(UserProfileService);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);
  private readonly clockId: ReturnType<typeof setInterval>;

  readonly profile$: Observable<AppUser | null> = this.userProfileService.profile$;
  readonly syncStatus = SyncStatus;

  reading: CurrentUvReading | null = null;
  connection: HeliBandConnectionSnapshot = this.band.connection;
  sync: SyncRecord = this.syncService.record;
  recentAlerts: readonly Alert[] = this.notificationService.getRecentAlerts();
  activeAlerts: ActiveBandAlerts = { uv: false, reapply: false };
  weather: LocationWeatherSnapshot = this.locationWeather.snapshot;
  latestSunscreen = this.sunscreen.getLatestApplication();
  sunscreenHistory = this.sunscreen.getRecentApplications();
  sunscreenTimer: SunscreenTimerState = this.sunscreen.timer;
  undoableApplicationId = this.latestSunscreen?.syncedWithBand === false
    ? this.latestSunscreen.id
    : null;
  now = new Date();
  isOfflineBannerVisible = true;
  isNotificationsOpen = false;
  hasUnreadNotifications = this.notificationService.hasUnreadAlerts;
  unreadNotificationCount = this.notificationService.unreadAlertCount;
  isSunscreenHistoryOpen = false;
  isApplyingSunscreen = false;

  constructor() {
    addIcons({
      closeOutline,
      cloudyOutline,
      cloudOfflineOutline,
      cloudUploadOutline,
      moonOutline,
      notificationsOutline,
      partlySunnyOutline,
      rainyOutline,
      shieldCheckmarkOutline,
      sunnyOutline,
      waterOutline,
    });

    this.band.currentUv$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((reading) => { this.reading = reading; });
    this.band.connection$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((connection) => { this.connection = connection; });
    this.band.activeAlerts$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((alerts) => { this.activeAlerts = alerts; });
    this.syncService.record$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((sync) => { this.sync = sync; });
    this.notificationService.alerts$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((alerts) => {
        this.recentAlerts = alerts;
        this.hasUnreadNotifications = this.notificationService.hasUnreadAlerts;
        this.unreadNotificationCount = this.notificationService.unreadAlertCount;
      });
    this.sunscreen.applications$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.refreshSunscreenHistory());
    this.sunscreen.timer$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((timer) => { this.sunscreenTimer = timer; });
    this.locationWeather.snapshot$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((weather) => { this.weather = weather; });

    void this.locationWeather.refreshCurrent();

    this.clockId = setInterval(() => { this.now = new Date(); }, 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.clockId);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target;
    if (
      this.isNotificationsOpen &&
      target instanceof Node &&
      !this.notificationArea?.nativeElement.contains(target)
    ) {
      this.isNotificationsOpen = false;
    }
  }

  get greeting(): string {
    const hour = this.now.getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  get uvMarkerPosition(): number {
    return this.reading
      ? Math.min(Math.max((this.reading.uvIndex / 11) * 100, 2), 98)
      : 2;
  }

  get environmentIcon(): string {
    const weather = this.weather.weather;
    if (weather) {
      if (this.isPrecipitationWeather(weather.conditionCode, weather.precipitationMm)) {
        return 'rainy-outline';
      }
      if (!weather.isDay) return 'moon-outline';
      if (weather.cloudPercent >= 65 || [1003, 1006, 1009, 1030, 1135, 1147].includes(weather.conditionCode)) {
        return 'cloudy-outline';
      }
      return 'sunny-outline';
    }
    if (this.now.getHours() >= 19 || this.now.getHours() < 6) return 'moon-outline';
    if (!this.reading || this.reading.level === UvLevel.Low) return 'partly-sunny-outline';
    return 'sunny-outline';
  }

  get environmentIconLabel(): string {
    if (this.weather.weather) return this.weather.weather.conditionText;
    return this.reading ? 'Condición ambiental actual' : 'Esperando información ambiental';
  }

  get uvLevelLabel(): string {
    if (!this.reading) return 'Sin información';
    const labels: Readonly<Record<UvLevel, string>> = {
      [UvLevel.Low]: 'Bajo',
      [UvLevel.Moderate]: 'Moderado',
      [UvLevel.High]: 'Alto',
      [UvLevel.VeryHigh]: 'Muy alto',
      [UvLevel.Extreme]: 'Extremo',
    };
    return labels[this.reading.level];
  }

  get syncMessage(): string {
    if (!this.sync.isOnline) return 'Sin conexión.';
    if (this.sync.status === SyncStatus.Syncing) {
      const progress = this.sync.progressPercentage;
      return progress === null
        ? 'Sincronizando...'
        : `Sincronizando... ${progress}%`;
    }
    if (this.sync.status === SyncStatus.Synced && this.sync.cloudSyncConfigured) {
      return 'Sincronización completada.';
    }
    return 'Sincronización pendiente.';
  }

  get recommendationTitle(): string {
    if (!this.reading) return 'Conecta HeliBand para recibir orientación';
    if (
      this.weather.weather &&
      this.isPrecipitationWeather(
        this.weather.weather.conditionCode,
        this.weather.weather.precipitationMm,
      )
    ) {
      return 'Mantén la protección aunque esté lloviendo';
    }
    return recommendationFor(this.reading.level, this.recommendationSeed).title;
  }

  get recommendationText(): string {
    if (!this.reading) {
      return 'La recomendación aparecerá cuando la pulsera envíe una lectura válida.';
    }
    if (this.weather.weather?.cloudPercent && this.weather.weather.cloudPercent >= 65) {
      return 'Aunque el cielo esté nublado, mantén protector solar y busca sombra mientras el nivel UV siga elevado.';
    }
    return recommendationFor(this.reading.level, this.recommendationSeed).message;
  }

  get sunscreenCountdown(): string {
    if (!this.isBandConnected) return 'Sin conexión';
    const expiresAt = this.sunscreenTimer.expiresAt;
    if (!this.sunscreenTimer.active || !expiresAt) return 'Sin temporizador';
    const totalSeconds = Math.max(
      0,
      Math.floor((expiresAt.getTime() - this.now.getTime()) / 1000),
    );
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [hours, minutes, seconds]
      .map((value) => value.toString().padStart(2, '0'))
      .join(':');
  }

  get sunscreenPercentage(): number {
    if (!this.isBandConnected) return 0;
    const expiresAt = this.sunscreenTimer.expiresAt;
    if (!this.sunscreenTimer.active || !expiresAt) return 0;
    const remaining = Math.max(0, (expiresAt.getTime() - this.now.getTime()) / 1000);
    return Math.round(Math.min((remaining / SUNSCREEN_DURATION_SECONDS) * 100, 100));
  }

  get hasActiveSunscreenTimer(): boolean {
    return this.isBandConnected && this.sunscreenTimer.active && this.sunscreenTimer.expiresAt !== null;
  }

  getFirstName(fullName: string): string {
    return fullName.trim().split(/\s+/)[0] || 'bienvenido';
  }

  dismissOfflineBanner(): void {
    this.isOfflineBannerVisible = false;
  }

  openNotifications(): void {
    this.isNotificationsOpen = !this.isNotificationsOpen;
    if (this.isNotificationsOpen) {
      this.notificationService.markAllAsRead();
      this.hasUnreadNotifications = false;
      this.unreadNotificationCount = 0;
    }
  }

  openSunscreenHistory(): void {
    this.isSunscreenHistoryOpen = true;
  }

  async registerSunscreen(spf: number | null): Promise<void> {
    if (!this.isSupportedSpf(spf) || this.isApplyingSunscreen) return;
    if (!this.isBandConnected) {
      await this.presentToast('Conecta HeliBand para registrar la aplicación en ambos dispositivos.');
      return;
    }
    const confirmation = await this.alertController.create({
      cssClass: 'heli-confirm-alert',
      header: 'Confirmar aplicación',
      message: 'Registra el protector únicamente después de aplicarlo.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Protector aplicado',
          handler: () => { void this.applySunscreen(spf); },
        },
      ],
    });
    await confirmation.present();
  }

  async confirmUndoLatest(): Promise<void> {
    const confirmation = await this.alertController.create({
      cssClass: 'heli-confirm-alert',
      header: 'Cancelar última aplicación',
      message: 'Se eliminará el registro que solo quedó guardado en este teléfono.',
      buttons: [
        { text: 'Conservar', role: 'cancel' },
        {
          text: 'Eliminar registro',
          role: 'destructive',
          handler: () => this.undoLatestApplication(),
        },
      ],
    });
    await confirmation.present();
  }

  formatRelativeTime(date: Date): string {
    const minutes = Math.max(0, Math.round((this.now.getTime() - date.getTime()) / 60000));
    if (minutes < 1) return 'Ahora';
    if (minutes < 60) return `Hace ${minutes} min`;
    return `Hace ${Math.floor(minutes / 60)} h`;
  }

  formatApplicationDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  getAlertIcon(type: AlertType): string {
    return type === AlertType.ElevatedUv ? 'sunny-outline' : 'notifications-outline';
  }

  getAlertClass(alert: Alert): string {
    return alert.type === AlertType.ElevatedUv ? 'notice-icon--uv' : 'notice-icon--teal';
  }

  getSpfClass(spf: number | null): string {
    return spf ? `sunscreen-card--spf-${spf}` : '';
  }

  canUndoApplication(application: SunscreenApplication, isLatest: boolean): boolean {
    return (
      isLatest &&
      !application.syncedWithBand &&
      application.id === this.undoableApplicationId
    );
  }

  applicationSourceLabel(application: SunscreenApplication): string {
    return application.source === 'wristband' ? 'Desde la pulsera' : 'Desde la app';
  }

  private async applySunscreen(spf: SunscreenApplication['spf']): Promise<void> {
    this.isApplyingSunscreen = true;
    try {
      const result = await this.band.applySunscreen(spf);
      this.undoableApplicationId = result.sentToBand ? null : result.application.id;
      await this.presentToast(
        result.sentToBand
          ? 'Protector registrado también en HeliBand.'
          : 'Registro guardado en el teléfono; HeliBand no estaba conectada.',
      );
    } catch (error: unknown) {
      console.error('Error técnico al registrar el protector:', error);
      await this.presentToast('No pudimos enviar la aplicación a HeliBand.');
    } finally {
      this.isApplyingSunscreen = false;
    }
  }

  private undoLatestApplication(): void {
    this.sunscreen.removeLatestApplication();
    this.undoableApplicationId = null;
  }

  private refreshSunscreenHistory(): void {
    this.latestSunscreen = this.sunscreen.getLatestApplication();
    this.sunscreenHistory = this.sunscreen.getRecentApplications();
  }

  private isSupportedSpf(spf: number | null): spf is 15 | 30 | 50 | 70 | 100 {
    return spf !== null && [15, 30, 50, 70, 100].includes(spf);
  }

  get isBandConnected(): boolean {
    return this.connection.state === 'ready';
  }

  private get recommendationSeed(): number {
    return this.reading ? Math.floor(this.reading.measuredAt.getTime() / 60000) : 0;
  }

  private isPrecipitationWeather(conditionCode: number, precipitationMm: number): boolean {
    return precipitationMm > 0 || (
      conditionCode >= 1063 && conditionCode <= 1201
    ) || (
      conditionCode >= 1240 && conditionCode <= 1282
    );
  }

  private async presentToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2600,
      position: 'top',
      positionAnchor: 'heli-toast-safe-anchor',
      cssClass: 'heli-toast',
      buttons: [{ icon: 'close-outline', role: 'cancel', side: 'end' }],
    });
    await toast.present();
  }
}
