import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonIcon,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  bluetoothOutline,
  notificationsOutline,
  refreshOutline,
  sunnyOutline,
  timeOutline,
} from 'ionicons/icons';

import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NotificationPreferences,
} from '../../../core/models/user';
import {
  NotificationService,
} from '../../../core/services/notification';
import {
  UserProfileService,
} from '../../../core/services/user-profile';

@Component({
  selector: 'app-notification-settings',
  templateUrl: './notification-settings.page.html',
  styleUrls: ['./notification-settings.page.scss'],
  standalone: true,
  imports: [FormsModule, IonContent, IonIcon],
})
export class NotificationSettingsPage implements OnInit {
  private readonly userProfileService =
    inject(UserProfileService);
  private readonly notificationService =
    inject(NotificationService);
  private readonly router = inject(Router);
  private readonly toastController =
    inject(ToastController);

  preferences: NotificationPreferences = {
    ...DEFAULT_NOTIFICATION_PREFERENCES,
  };

  isLoading = true;
  isSaving = false;
  errorMessage = '';

  constructor() {
    addIcons({
      arrowBackOutline,
      bluetoothOutline,
      notificationsOutline,
      refreshOutline,
      sunnyOutline,
      timeOutline,
    });
  }

  async ngOnInit(): Promise<void> {
    try {
      const profile = await this.userProfileService
        .getCurrentProfile();

      if (!profile) {
        this.errorMessage =
          'No pudimos cargar tus preferencias.';
        return;
      }

      this.preferences = {
        ...DEFAULT_NOTIFICATION_PREFERENCES,
        ...profile.notificationPreferences,
      };
      this.notificationService.setPreferences(this.preferences);
    } catch (error: unknown) {
      console.error(
        'Error técnico al cargar notificaciones:',
        error,
      );
      this.errorMessage =
        'No pudimos cargar tus preferencias.';
    } finally {
      this.isLoading = false;
    }
  }

  async save(): Promise<void> {
    if (this.isSaving) {
      return;
    }

    this.errorMessage = '';
    this.isSaving = true;

    try {
      if (this.preferences.enabled) {
        const permission =
          await this.notificationService
            .requestPermission();

        if (permission !== 'granted') {
          this.preferences.enabled = false;
          this.errorMessage =
            permission === 'unsupported'
              ? 'Este entorno todavía no admite notificaciones del sistema.'
              : 'Activa el permiso de notificaciones en tu dispositivo para habilitarlas.';
          return;
        }
      }

      await this.userProfileService
        .updateNotificationPreferences(
          this.preferences,
        );
      this.notificationService.setPreferences(this.preferences);

      const toast =
        await this.toastController.create({
          message:
            'Tus preferencias de notificación se guardaron.',
          duration: 2400,
          position: 'top',
          positionAnchor: 'heli-toast-safe-anchor',
          color: 'success',
          cssClass: 'heli-toast',
          buttons: [{ icon: 'close-outline', role: 'cancel', side: 'end' }],
        });

      await toast.present();
    } catch (error: unknown) {
      console.error(
        'Error técnico al guardar notificaciones:',
        error,
      );
      this.errorMessage =
        'No pudimos guardar tus preferencias. Inténtalo nuevamente.';
    } finally {
      this.isSaving = false;
    }
  }

  goBack(): void {
    void this.router.navigateByUrl('/tabs/profile');
  }
}
