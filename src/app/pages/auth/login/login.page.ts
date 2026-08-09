import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  IonContent,
  IonIcon,
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import { sunnyOutline } from 'ionicons/icons';

import { AuthService } from '../../../core/services/auth';
import { KeyboardUxService } from '../../../core/services/keyboard-ux';

import {
  HeliButtonComponent,
} from '../../../shared/components/heli-button/heli-button.component';

import {
  HeliInputComponent,
} from '../../../shared/components/heli-input/heli-input.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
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
export class LoginPage {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly keyboardUx = inject(KeyboardUxService);

  email = '';
  password = '';
  rememberMe = true;

  emailError = '';
  passwordError = '';
  generalError = '';

  isLoading = false;

  constructor() {
    addIcons({
      sunnyOutline,
    });
  }

  async submitLogin(
    form: NgForm,
  ): Promise<void> {
    if (this.isLoading) {
      return;
    }

    this.clearErrors();

    const isFormValid =
      this.validateFields();

    if (!isFormValid || form.invalid) {
      return;
    }

    this.isLoading = true;

    try {
      await this.authService.login({
        email: this.email,
        password: this.password,
        rememberMe: this.rememberMe,
      });
      await this.keyboardUx.dismiss();

      /*
       * Por el momento, después de iniciar sesión
       * correctamente se envía directamente a Inicio.
       * El tutorial se integrará más adelante.
       */
      await this.router.navigateByUrl(
        '/tabs/home',
        {
          replaceUrl: true,
        },
      );
    } catch (error: unknown) {
      console.error(
        'Error técnico al iniciar sesión:',
        error,
      );

      this.handleLoginError(error);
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

  clearPasswordError(): void {
    if (this.passwordError) {
      this.passwordError = '';
    }

    if (this.generalError) {
      this.generalError = '';
    }
  }

  private validateFields(): boolean {
    let isValid = true;

    this.email =
      this.email.trim().toLowerCase();

    if (!this.email) {
      this.emailError =
        'Ingresa tu correo electrónico.';

      isValid = false;
    } else if (!this.isValidEmail(this.email)) {
      this.emailError =
        'Ingresa un correo electrónico válido.';

      isValid = false;
    }

    if (!this.password) {
      this.passwordError =
        'Ingresa tu contraseña.';

      isValid = false;
    } else if (this.password.length < 8) {
      this.passwordError =
        'La contraseña debe tener al menos 8 caracteres.';

      isValid = false;
    }

    return isValid;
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
    this.passwordError = '';
    this.generalError = '';
  }

  private handleLoginError(
    error: unknown,
  ): void {
    const errorCode =
      this.getErrorCode(error);

    switch (errorCode) {
      /*
       * Este error es generado manualmente
       * desde nuestro AuthService.
       */
      case 'auth/email-not-verified':
        this.generalError =
          'Aún no has confirmado tu correo electrónico. Revisa tu bandeja de entrada para activar tu cuenta.';
        return;

      /*
       * Firebase puede devolver este código cuando
       * el correo no pertenece a ninguna cuenta.
       */
      case 'auth/user-not-found':
        this.emailError =
          'No encontramos una cuenta registrada con este correo electrónico.';
        return;

      /*
       * Algunas configuraciones todavía devuelven
       * un código específico para contraseña incorrecta.
       */
      case 'auth/wrong-password':
        this.passwordError =
          'La contraseña es incorrecta. Verifícala e inténtalo nuevamente.';
        return;

      /*
       * Firebase normalmente agrupa el correo inexistente
       * y la contraseña incorrecta en invalid-credential
       * para proteger la privacidad de las cuentas.
       */
      case 'auth/invalid-credential':
      case 'auth/invalid-login-credentials':
        this.generalError =
          'El correo o la contraseña son incorrectos. Verifica tus datos e inténtalo nuevamente.';
        return;

      case 'auth/invalid-email':
        this.emailError =
          'El correo electrónico no tiene un formato válido.';
        return;

      case 'auth/user-disabled':
        this.generalError =
          'Esta cuenta está deshabilitada. Comunícate con soporte para recibir ayuda.';
        return;

      case 'auth/too-many-requests':
        this.generalError =
          'Has realizado demasiados intentos. Espera unos minutos antes de intentarlo nuevamente.';
        return;

      case 'auth/network-request-failed':
        this.generalError =
          'No tienes conexión a internet. Revisa tu red e inténtalo nuevamente.';
        return;

      case 'auth/operation-not-allowed':
        this.generalError =
          'El inicio de sesión no está disponible en este momento. Inténtalo más tarde.';
        return;

      case 'auth/internal-error':
      case 'auth/timeout':
        this.generalError =
          'No pudimos iniciar sesión en este momento. Inténtalo nuevamente en unos minutos.';
        return;

      default:
        console.error(
          'Código de inicio de sesión no controlado:',
          errorCode,
        );

        this.generalError =
          'No pudimos iniciar sesión. Verifica tus datos e inténtalo nuevamente.';
    }
  }

  private getErrorCode(
    error: unknown,
  ): string {
    /*
     * Error personalizado lanzado en AuthService
     * cuando el usuario no verificó su correo.
     */
    if (
      error instanceof Error &&
      error.message ===
        'auth/email-not-verified'
    ) {
      return 'auth/email-not-verified';
    }

    /*
     * Los errores de AngularFire normalmente incluyen
     * una propiedad code, aunque no siempre conservan
     * correctamente la clase FirebaseError.
     */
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
