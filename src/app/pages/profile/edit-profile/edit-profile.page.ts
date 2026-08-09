import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonIcon,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  cameraOutline,
  checkmarkCircleOutline,
  eyeOffOutline,
  eyeOutline,
  keyOutline,
  mailOutline,
  personOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';

import { AppUser } from '../../../core/models/user';
import { AuthService } from '../../../core/services/auth';
import { KeyboardUxService } from '../../../core/services/keyboard-ux';
import {
  UserProfileService,
} from '../../../core/services/user-profile';

@Component({
  selector: 'app-edit-profile',
  templateUrl: './edit-profile.page.html',
  styleUrls: ['./edit-profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonIcon,
  ],
})
export class EditProfilePage implements OnInit {
  private readonly userProfileService =
    inject(UserProfileService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastController =
    inject(ToastController);
  private readonly keyboardUx = inject(KeyboardUxService);

  profile: AppUser | null = null;

  fullName = '';
  email = '';
  photoUrl: string | null = null;

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  nameError = '';
  generalError = '';
  passwordError = '';
  photoError = '';

  isLoading = true;
  isSaving = false;
  isChangingPassword = false;
  isUploadingPhoto = false;

  constructor() {
    addIcons({
      arrowBackOutline,
      cameraOutline,
      checkmarkCircleOutline,
      eyeOffOutline,
      eyeOutline,
      keyOutline,
      mailOutline,
      personOutline,
      shieldCheckmarkOutline,
    });
  }

  async ngOnInit(): Promise<void> {
    await this.loadProfile();
  }

  getInitials(): string {
    const cleanName = this.fullName.trim();

    if (!cleanName) {
      return 'HB';
    }

    const names = cleanName
      .split(/\s+/)
      .filter(Boolean);

    if (names.length === 1) {
      return names[0].slice(0, 2).toUpperCase();
    }

    return (
      names[0].charAt(0) +
      names[names.length - 1].charAt(0)
    ).toUpperCase();
  }

  clearErrors(): void {
    this.nameError = '';
    this.generalError = '';
  }

  clearPasswordError(): void {
    this.passwordError = '';
  }

  async saveProfile(form: NgForm): Promise<void> {
    if (this.isSaving || this.isLoading) {
      return;
    }

    this.clearErrors();

    if (!this.validateName() || form.invalid) {
      return;
    }

    this.isSaving = true;

    try {
      await this.userProfileService
        .updateAccountDetails(this.fullName);
      await this.keyboardUx.dismiss();
      await this.showToast(
        'Tu información se actualizó correctamente.',
      );

      await this.router.navigateByUrl(
        '/tabs/profile',
        { replaceUrl: true },
      );
    } catch (error: unknown) {
      console.error(
        'Error técnico al actualizar la cuenta:',
        error,
      );
      this.generalError =
        'No pudimos guardar tus cambios. Inténtalo nuevamente.';
    } finally {
      this.isSaving = false;
    }
  }

  async changePassword(): Promise<void> {
    if (this.isChangingPassword) {
      return;
    }

    this.passwordError = '';

    if (!this.currentPassword) {
      this.passwordError =
        'Ingresa tu contraseña actual.';
      this.focusField('currentPassword');
      return;
    }

    if (this.newPassword.length < 8) {
      this.passwordError =
        'La nueva contraseña debe tener al menos 8 caracteres.';
      this.focusField('newPassword');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordError =
        'Las contraseñas nuevas no coinciden.';
      this.focusField('confirmPassword');
      return;
    }

    if (this.currentPassword === this.newPassword) {
      this.passwordError =
        'La nueva contraseña debe ser diferente de la actual.';
      this.focusField('newPassword');
      return;
    }

    this.isChangingPassword = true;

    try {
      await this.authService.changePassword(
        this.currentPassword,
        this.newPassword,
      );

      this.currentPassword = '';
      this.newPassword = '';
      this.confirmPassword = '';

      await this.keyboardUx.dismiss();

      await this.showToast(
        'Tu contraseña se actualizó correctamente.',
      );
    } catch (error: unknown) {
      console.error(
        'Error técnico al cambiar la contraseña:',
        error,
      );

      const code = this.getErrorCode(error);
      this.passwordError =
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password'
          ? 'La contraseña actual no es correcta.'
          : code === 'auth/weak-password'
            ? 'La nueva contraseña es demasiado débil.'
            : 'No pudimos cambiar tu contraseña. Inténtalo nuevamente.';
    } finally {
      this.isChangingPassword = false;
    }
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file || this.isUploadingPhoto) {
      return;
    }

    this.photoError = '';
    this.isUploadingPhoto = true;

    try {
      this.photoUrl = await this.userProfileService
        .updateProfilePhoto(file);
      await this.showToast(
        'Tu foto de perfil se actualizó correctamente.',
      );
    } catch (error: unknown) {
      console.error(
        'Error técnico al actualizar la foto:',
        error,
      );

      const message =
        error instanceof Error ? error.message : '';

      this.photoError =
        message === 'profile-photo/invalid-type'
          ? 'Selecciona una imagen JPG, PNG o WebP.'
          : message === 'profile-photo/file-too-large'
            ? 'La imagen no puede superar 5 MB.'
            : 'No pudimos subir tu foto. Revisa Storage e inténtalo nuevamente.';
    } finally {
      this.isUploadingPhoto = false;
    }
  }

  goBack(): void {
    void this.router.navigateByUrl('/tabs/profile');
  }

  private async loadProfile(): Promise<void> {
    this.isLoading = true;

    try {
      const profile = await this.userProfileService
        .getCurrentProfile();

      if (!profile) {
        this.generalError =
          'No pudimos cargar la información de tu perfil.';
        return;
      }

      this.profile = profile;
      this.fullName = profile.fullName ?? '';
      this.email = profile.email ?? '';
      this.photoUrl = profile.photoUrl ?? null;
    } catch (error: unknown) {
      console.error(
        'Error técnico al cargar el perfil:',
        error,
      );
      this.generalError =
        'No pudimos cargar la información de tu perfil.';
    } finally {
      this.isLoading = false;
    }
  }

  private validateName(): boolean {
    this.fullName = this.fullName
      .trim()
      .replace(/\s+/g, ' ');

    if (!this.fullName) {
      this.nameError = 'Ingresa tu nombre completo.';
      return false;
    }

    if (this.fullName.length < 3) {
      this.nameError =
        'El nombre debe tener al menos 3 caracteres.';
      return false;
    }

    if (this.fullName.length > 80) {
      this.nameError =
        'El nombre no puede superar los 80 caracteres.';
      return false;
    }

    const validNamePattern =
      /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/;

    if (!validNamePattern.test(this.fullName)) {
      this.nameError =
        'El nombre contiene caracteres no permitidos.';
      return false;
    }

    return true;
  }

  private async showToast(message: string): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 2500,
      position: 'top',
      positionAnchor: 'heli-toast-safe-anchor',
      color: 'success',
      icon: 'checkmark-circle-outline',
      cssClass: 'heli-toast',
      buttons: [{ icon: 'close-outline', role: 'cancel', side: 'end' }],
    });

    await toast.present();
  }

  private focusField(id: string): void {
    window.setTimeout(() => {
      const field = document.getElementById(id);
      field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      field?.focus({ preventScroll: true });
    });
  }

  private getErrorCode(error: unknown): string {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      typeof error.code === 'string'
    ) {
      return error.code;
    }

    return '';
  }
}
