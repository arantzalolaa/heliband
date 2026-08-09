import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import {
  AlertController,
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonSpinner,
  ToastController,
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import {
  checkmarkCircleOutline,
  eyeOffOutline,
  eyeOutline,
  lockClosedOutline,
  mailOutline,
  personOutline,
} from 'ionicons/icons';

import { FirebaseError } from '@angular/fire/app';

import { AuthService } from '../../../core/services/auth';
import { KeyboardUxService } from '../../../core/services/keyboard-ux';

interface RegisterForm {
  fullName: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
  acceptTerms: FormControl<boolean>;
}

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonIcon,
    IonButton,
    IonSpinner,
  ],
})
export class RegisterPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);
  private readonly alertController = inject(AlertController);
  private readonly keyboardUx = inject(KeyboardUxService);

  showPassword = false;
  showConfirmPassword = false;
  isSubmitting = false;
  submitted = false;

  readonly registerForm =
    this.formBuilder.group<RegisterForm>({
      fullName: this.formBuilder.control('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(70),
          Validators.pattern(
            /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'.-]+$/,
          ),
        ],
      }),

      email: this.formBuilder.control('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.email,
          Validators.maxLength(120),
        ],
      }),

      password: this.formBuilder.control('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(64),
        ],
      }),

      confirmPassword: this.formBuilder.control('', {
        nonNullable: true,
        validators: [
          Validators.required,
        ],
      }),

      acceptTerms: this.formBuilder.control(false, {
        nonNullable: true,
        validators: [
          Validators.requiredTrue,
        ],
      }),
    });

  constructor() {
    addIcons({
      personOutline,
      mailOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      checkmarkCircleOutline,
    });
  }

  get fullNameControl(): FormControl<string> {
    return this.registerForm.controls.fullName;
  }

  get emailControl(): FormControl<string> {
    return this.registerForm.controls.email;
  }

  get passwordControl(): FormControl<string> {
    return this.registerForm.controls.password;
  }

  get confirmPasswordControl(): FormControl<string> {
    return this.registerForm.controls.confirmPassword;
  }

  get acceptTermsControl(): FormControl<boolean> {
    return this.registerForm.controls.acceptTerms;
  }

  get passwordsMatch(): boolean {
    const password = this.passwordControl.value;
    const confirmPassword =
      this.confirmPasswordControl.value;

    return Boolean(
      password &&
      confirmPassword &&
      password === confirmPassword,
    );
  }

  get passwordHasMinimumLength(): boolean {
    return this.passwordControl.value.length >= 8;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword =
      !this.showConfirmPassword;
  }

  async createAccount(): Promise<void> {
    this.submitted = true;

    if (
      this.registerForm.invalid ||
      !this.passwordsMatch ||
      this.isSubmitting
    ) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const {
      fullName,
      email,
      password,
    } = this.registerForm.getRawValue();

    try {
      await this.authService.register({
        fullName,
        email,
        password,
      });

      await this.keyboardUx.dismiss();

      await this.showSuccessAlert();

      await this.router.navigateByUrl('/login', {
        replaceUrl: true,
      });
    } catch (error: unknown) {
      console.error(
        'Error al crear la cuenta:',
        error,
      );

      const message =
        this.getFirebaseErrorMessage(error);

      await this.showToast(message, 'danger');
    } finally {
      this.isSubmitting = false;
    }
  }

  private async showSuccessAlert(): Promise<void> {
    const alert = await this.alertController.create({
      cssClass: 'heliband-success-alert',
      header: 'Cuenta creada',
      message:
        'Te enviamos un correo de verificación. Ábrelo para confirmar tu cuenta antes de iniciar sesión.',
      buttons: [
        {
          text: 'Ir a iniciar sesión',
          role: 'confirm',
        },
      ],
    });

    await alert.present();
    await alert.onDidDismiss();
  }

  private async showToast(
    message: string,
    color:
      | 'danger'
      | 'success'
      | 'warning'
      | 'primary',
  ): Promise<void> {
    const toast = await this.toastController.create({
      message,
      duration: 3500,
      position: 'top',
      positionAnchor: 'heli-toast-safe-anchor',
      color,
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

  private getFirebaseErrorMessage(
    error: unknown,
  ): string {
    if (error instanceof FirebaseError) {
      switch (error.code) {
        case 'auth/email-already-in-use':
          return 'Este correo ya está registrado. Intenta iniciar sesión.';

        case 'auth/invalid-email':
          return 'El correo electrónico no es válido.';

        case 'auth/weak-password':
          return 'La contraseña es demasiado débil. Utiliza al menos 8 caracteres.';

        case 'auth/operation-not-allowed':
          return 'El registro con correo y contraseña no está habilitado en Firebase.';

        case 'auth/network-request-failed':
          return 'No se pudo conectar con Firebase. Revisa tu conexión a internet.';

        case 'auth/too-many-requests':
          return 'Se realizaron demasiados intentos. Espera unos minutos e inténtalo de nuevo.';

        case 'permission-denied':
          return 'Firebase bloqueó la creación del perfil. Revisa las reglas de Firestore.';

        default:
          return 'No pudimos crear tu cuenta. Inténtalo nuevamente.';
      }
    }

    return 'Ocurrió un problema inesperado al crear la cuenta.';
  }
}
