import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
} from '@angular/core';

import {
  Router,
  RouterLink,
} from '@angular/router';

import {
  AlertController,
  IonContent,
  IonIcon,
  ToastController,
} from '@ionic/angular/standalone';

import { Observable } from 'rxjs';

import { addIcons } from 'ionicons';

import {
  chevronForwardOutline,
  colorPaletteOutline,
  createOutline,
  helpCircleOutline,
  logOutOutline,
  notificationsOutline,
  pencilOutline,
  shieldCheckmarkOutline,
  sparklesOutline,
  sunnyOutline,
} from 'ionicons/icons';

import { AppUser } from '../../../core/models/user';
import { SkinType } from '../../../core/models/skin-profile';

import {
  AuthService,
} from '../../../core/services/auth';

import {
  UserProfileService,
} from '../../../core/services/user-profile';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    IonContent,
    IonIcon,
  ],
})
export class ProfilePage {
  private readonly authService = inject(AuthService);
  private readonly userProfileService =
    inject(UserProfileService);
  private readonly router = inject(Router);
  private readonly alertController =
    inject(AlertController);
  private readonly toastController =
    inject(ToastController);
  private readonly changeDetectorRef =
    inject(ChangeDetectorRef);

  readonly profile$: Observable<AppUser | null>;

  isLoggingOut = false;
  isUpdatingSpf = false;
  isUpdatingSkinType = false;

  constructor() {
    this.profile$ =
      this.userProfileService.profile$;

    addIcons({
      chevronForwardOutline,
      colorPaletteOutline,
      createOutline,
      helpCircleOutline,
      logOutOutline,
      notificationsOutline,
      pencilOutline,
      shieldCheckmarkOutline,
      sparklesOutline,
      sunnyOutline,
    });
  }

  getInitials(
    fullName: string | null | undefined,
  ): string {
    if (!fullName?.trim()) {
      return 'HB';
    }

    const names = fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (names.length === 1) {
      return names[0]
        .slice(0, 2)
        .toUpperCase();
    }

    return (
      names[0].charAt(0) +
      names[names.length - 1].charAt(0)
    ).toUpperCase();
  }

  getSkinTypeLabel(
    skinType: string | null | undefined,
  ): string {
    return skinType ||
      'Sin configurar';
  }

  getSpfLabel(
    habitualSpf: number | null | undefined,
  ): string {
    if (!habitualSpf) {
      return 'Sin configurar';
    }

    return `FPS ${habitualSpf}`;
  }

  async openSpfSelector(
    currentSpf: number | null,
  ): Promise<void> {
    if (this.isUpdatingSpf) {
      return;
    }

    const alert =
      await this.alertController.create({
        header:
          'Protector habitual',
        subHeader:
          'Selecciona el FPS que utilizas con mayor frecuencia.',
        cssClass:
          'heli-profile-selector-alert',
        inputs: [
          {
            type: 'radio',
            label: 'FPS 15',
            value: 15,
            checked:
              currentSpf === 15,
          },
          {
            type: 'radio',
            label: 'FPS 30',
            value: 30,
            checked:
              currentSpf === 30,
          },
          {
            type: 'radio',
            label: 'FPS 50',
            value: 50,
            checked:
              currentSpf === 50,
          },
          {
            type: 'radio',
            label: 'FPS 70',
            value: 70,
            checked: currentSpf === 70,
          },
          {
            type: 'radio',
            label: 'FPS 100',
            value: 100,
            checked: currentSpf === 100,
          },
        ],
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
          },
          {
            text: 'Guardar',
            handler: (
              selectedSpf: number,
            ) => {
              if (selectedSpf) {
                void this.saveSpf(selectedSpf);
              }
            },
          },
        ],
      });

    await alert.present();
  }

  async openSkinTypeSelector(
    currentSkinType: SkinType,
  ): Promise<void> {
    if (this.isUpdatingSkinType) {
      return;
    }

    const alert = await this.alertController.create({
      header: 'Ajustar fototipo',
      cssClass: 'heli-profile-selector-alert',
      message:
        'Elige el resultado que consideras que mejor te representa. Esta corrección quedará marcada como manual.',
      inputs: ['I', 'II', 'III', 'IV', 'V', 'VI'].map(
        (skinType) => ({
          type: 'radio' as const,
          label: `Fototipo ${skinType}`,
          value: skinType,
          checked: currentSkinType === skinType,
        }),
      ),
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (skinType: SkinType) => {
            if (skinType) {
              void this.saveSkinTypeOverride(skinType);
            }
          },
        },
      ],
    });

    await alert.present();
  }

  async confirmLogout(): Promise<void> {
    if (this.isLoggingOut) {
      return;
    }

    const alert =
      await this.alertController.create({
        header: 'Cerrar sesión',
        cssClass: 'heli-confirm-alert',
        message:
          '¿Estás segura de que deseas cerrar tu sesión en HeliBand?',
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
          },
          {
            text: 'Cerrar sesión',
            role: 'destructive',
            handler: () => {
              void this.logout();
            },
          },
        ],
      });

    await alert.present();
  }

  private async saveSpf(
    habitualSpf: number,
  ): Promise<void> {
    if (this.isUpdatingSpf) {
      return;
    }

    this.isUpdatingSpf = true;

    try {
      await this.userProfileService
        .updateHabitualSpf(
          habitualSpf,
        );

      const toast =
        await this.toastController.create({
          message:
            `Tu protector habitual se actualizó a FPS ${habitualSpf}.`,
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
        'Error técnico al actualizar el FPS:',
        error,
      );

      const toast =
        await this.toastController.create({
          message:
            'No pudimos actualizar tu protector habitual.',
          duration: 3000,
          position: 'top',
          positionAnchor: 'heli-toast-safe-anchor',
          color: 'danger',
          cssClass: 'heli-toast',
          buttons: [{ icon: 'close-outline', role: 'cancel', side: 'end' }],
        });

      await toast.present();
    } finally {
      this.isUpdatingSpf = false;
      this.changeDetectorRef.detectChanges();
    }
  }

  private async saveSkinTypeOverride(
    skinType: SkinType,
  ): Promise<void> {
    if (this.isUpdatingSkinType) {
      return;
    }

    this.isUpdatingSkinType = true;

    try {
      await this.userProfileService
        .saveSkinTypeOverride(skinType);

      const toast = await this.toastController.create({
        message: `Tu perfil se ajustó a Fototipo ${skinType}.`,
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
        'Error técnico al ajustar el fototipo:',
        error,
      );

      const toast = await this.toastController.create({
        message:
          'No pudimos ajustar tu fototipo. Inténtalo nuevamente.',
        duration: 3000,
        position: 'top',
        positionAnchor: 'heli-toast-safe-anchor',
        color: 'danger',
        cssClass: 'heli-toast',
        buttons: [{ icon: 'close-outline', role: 'cancel', side: 'end' }],
      });
      await toast.present();
    } finally {
      this.isUpdatingSkinType = false;
      this.changeDetectorRef.detectChanges();
    }
  }

  private async logout(): Promise<void> {
    if (this.isLoggingOut) {
      return;
    }

    this.isLoggingOut = true;

    try {
      await this.authService.logout();

      await this.router.navigateByUrl(
        '/login',
        {
          replaceUrl: true,
        },
      );
    } catch (error: unknown) {
      console.error(
        'Error técnico al cerrar sesión:',
        error,
      );

      await this.showLogoutError();
    } finally {
      this.isLoggingOut = false;
    }
  }

  private async showLogoutError():
    Promise<void> {
    const toast =
      await this.toastController.create({
        message:
          'No pudimos cerrar tu sesión. Revisa tu conexión e inténtalo nuevamente.',
        duration: 3500,
        position: 'top',
        positionAnchor: 'heli-toast-safe-anchor',
        color: 'danger',
        cssClass: 'heli-toast',
        buttons: [
          {
            icon: 'close-outline',
            side: 'end',
            role: 'cancel',
          },
        ],
      });

    await toast.present();
  }
}
