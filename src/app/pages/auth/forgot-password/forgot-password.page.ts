import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  IonContent,
  IonIcon,
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  checkmarkCircleOutline,
  mailOutline,
} from 'ionicons/icons';

import { AuthService } from '../../../core/services/auth';

import {
  HeliButtonComponent,
} from '../../../shared/components/heli-button/heli-button.component';

import {
  HeliInputComponent,
} from '../../../shared/components/heli-input/heli-input.component';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon,
    HeliButtonComponent,
    HeliInputComponent,
  ],
})
export class ForgotPasswordPage {
  private readonly authService = inject(AuthService);

  email = '';

  emailError = '';
  generalError = '';

  isLoading = false;
  emailSent = false;

  constructor() {
    addIcons({
      arrowBackOutline,
      checkmarkCircleOutline,
      mailOutline,
    });
  }

  async submitReset(
    form: NgForm,
  ): Promise<void> {
    if (this.isLoading) {
      return;
    }

    this.clearErrors();

    const isEmailValid =
      this.validateEmail();

    if (!isEmailValid || form.invalid) {
      return;
    }

    this.isLoading = true;

    try {
      await this.authService.sendPasswordReset(
        this.email,
      );

      this.emailSent = true;
    } catch (error: unknown) {
      console.error(
        'Error técnico al solicitar recuperación:',
        error,
      );

      this.handleResetError(error);
    } finally {
      this.isLoading = false;
    }
  }

  clearEmailError(): void {
    if (this.emailError) {
      this.emailError = '';
    }

    if (this.generalError) {
      this.generalError = '';
    }
  }

  sendAgain(): void {
    this.emailSent = false;
    this.clearErrors();
  }

  private validateEmail(): boolean {
    this.email =
      this.email.trim().toLowerCase();

    if (!this.email) {
      this.emailError =
        'Ingresa tu correo electrónico.';

      return false;
    }

    if (!this.isValidEmail(this.email)) {
      this.emailError =
        'Ingresa un correo electrónico válido.';

      return false;
    }

    return true;
  }

  private isValidEmail(
    email: string,
  ): boolean {
    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(email);
  }

  private clearErrors(): void {
    this.emailError = '';
    this.generalError = '';
  }

  private handleResetError(
    error: unknown,
  ): void {
    const errorCode =
      this.getErrorCode(error);

    switch (errorCode) {
      case 'auth/user-not-found':
        this.emailError =
          'No encontramos una cuenta registrada con este correo electrónico.';
        return;

      case 'auth/invalid-email':
        this.emailError =
          'El correo electrónico no tiene un formato válido.';
        return;

      case 'auth/network-request-failed':
        this.generalError =
          'No tienes conexión a internet. Revisa tu red e inténtalo nuevamente.';
        return;

      case 'auth/too-many-requests':
        this.generalError =
          'Has realizado demasiadas solicitudes. Espera unos minutos antes de intentarlo nuevamente.';
        return;

      case 'auth/user-disabled':
        this.generalError =
          'Esta cuenta está deshabilitada y no puede recuperar su contraseña.';
        return;

      case 'auth/operation-not-allowed':
        this.generalError =
          'La recuperación de contraseña no está disponible en este momento. Inténtalo más tarde.';
        return;

      case 'auth/internal-error':
      case 'auth/timeout':
        this.generalError =
          'No pudimos enviar el correo en este momento. Inténtalo nuevamente en unos minutos.';
        return;

      default:
        console.error(
          'Código de recuperación no controlado:',
          errorCode,
        );

        this.generalError =
          'No pudimos enviar el correo de recuperación. Revisa los datos e inténtalo nuevamente.';
    }
  }

  private getErrorCode(
    error: unknown,
  ): string {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      typeof error.code === 'string'
    ) {
      return error.code;
    }

    return 'unknown';
  }
}
