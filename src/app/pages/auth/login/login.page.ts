import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { sunnyOutline } from 'ionicons/icons';

import { HeliButtonComponent } from '../../../shared/components/heli-button/heli-button.component';
import { HeliInputComponent } from '../../../shared/components/heli-input/heli-input.component';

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
  email = '';
  password = '';

  emailError = '';
  passwordError = '';
  generalError = '';

  isLoading = false;

  constructor(
    private readonly router: Router,
  ) {
    addIcons({
      sunnyOutline,
    });
  }

  async submitLogin(form: NgForm): Promise<void> {
    if (this.isLoading) {
      return;
    }

    this.clearErrors();

    const isFormValid = this.validateFields();

    if (!isFormValid || form.invalid) {
      return;
    }

    this.isLoading = true;

    try {
      /*
       * Autenticación simulada temporal.
       * Después se reemplazará por AuthService y Supabase.
       */
      await this.simulateLogin();

      await this.router.navigateByUrl('/tutorial', {
        replaceUrl: true,
      });
    } catch {
      this.generalError =
        'No pudimos iniciar sesión. Revisa tu conexión e inténtalo nuevamente.';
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

    this.email = this.email.trim().toLowerCase();

    if (!this.email) {
      this.emailError = 'Ingresa tu correo electrónico.';
      isValid = false;
    } else if (!this.isValidEmail(this.email)) {
      this.emailError =
        'Ingresa un correo electrónico válido.';
      isValid = false;
    }

    if (!this.password) {
      this.passwordError = 'Ingresa tu contraseña.';
      isValid = false;
    } else if (this.password.length < 6) {
      this.passwordError =
        'La contraseña debe tener al menos 6 caracteres.';
      isValid = false;
    }

    return isValid;
  }

  private isValidEmail(email: string): boolean {
    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(email);
  }

  private clearErrors(): void {
    this.emailError = '';
    this.passwordError = '';
    this.generalError = '';
  }

  private simulateLogin(): Promise<void> {
    return new Promise((resolve) => {
      window.setTimeout(resolve, 900);
    });
  }
}