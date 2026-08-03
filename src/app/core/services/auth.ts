import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  Auth,
  User,
  UserCredential,
  authState,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from '@angular/fire/auth';

import {
  Firestore,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from '@angular/fire/firestore';

import { AppUser } from '../models/user';

export interface RegisterCredentials {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);

  /**
   * Emite el usuario actual de Firebase o null
   * cuando no existe una sesión activa.
   */
  readonly user$: Observable<User | null> =
    authState(this.auth);

  /**
   * Devuelve el usuario actual de manera inmediata.
   */
  get currentUser(): User | null {
    return this.auth.currentUser;
  }

  /**
   * Indica si hay una sesión iniciada.
   */
  get isAuthenticated(): boolean {
    return Boolean(this.auth.currentUser);
  }

  /**
   * Crea una nueva cuenta, actualiza el nombre,
   * crea el perfil en Firestore y envía el correo
   * de verificación.
   */
  async register(
    credentials: RegisterCredentials,
  ): Promise<UserCredential> {
    const fullName =
      credentials.fullName.trim();

    const email =
      this.normalizeEmail(credentials.email);

    const userCredential =
      await createUserWithEmailAndPassword(
        this.auth,
        email,
        credentials.password,
      );

    const user = userCredential.user;

    try {
      await updateProfile(user, {
        displayName: fullName,
      });

      await this.createUserProfile(
        user,
        fullName,
      );

      await sendEmailVerification(user);

      /*
       * Firebase inicia sesión automáticamente
       * al crear la cuenta. Cerramos la sesión para
       * obligar a verificar el correo antes de entrar.
       */
      await signOut(this.auth);

      return userCredential;
    } catch (error) {
      /*
       * La cuenta ya pudo haberse creado aunque falle
       * algún paso posterior. El error se vuelve a lanzar
       * para que la pantalla lo muestre.
       */
      throw error;
    }
  }

  /**
   * Inicia sesión con correo y contraseña.
   * Si el correo no está verificado, cierra la sesión
   * inmediatamente y devuelve un error controlado.
   */
  async login(
    credentials: LoginCredentials,
  ): Promise<UserCredential> {
    const email =
      this.normalizeEmail(credentials.email);

    const userCredential =
      await signInWithEmailAndPassword(
        this.auth,
        email,
        credentials.password,
      );

    if (!userCredential.user.emailVerified) {
      await signOut(this.auth);

      throw new Error(
        'auth/email-not-verified',
      );
    }

    await this.updateEmailVerificationStatus(
      userCredential.user,
    );

    return userCredential;
  }

  /**
   * Envía un correo para restablecer la contraseña.
   */
  async sendPasswordReset(
    email: string,
  ): Promise<void> {
    const normalizedEmail =
      this.normalizeEmail(email);

    await sendPasswordResetEmail(
      this.auth,
      normalizedEmail,
    );
  }

  /**
   * Reenvía el correo de verificación.
   *
   * Requiere que exista un usuario temporalmente
   * autenticado. Por eso recibe correo y contraseña.
   */
  async resendVerificationEmail(
    email: string,
    password: string,
  ): Promise<void> {
    const normalizedEmail =
      this.normalizeEmail(email);

    const userCredential =
      await signInWithEmailAndPassword(
        this.auth,
        normalizedEmail,
        password,
      );

    try {
      if (userCredential.user.emailVerified) {
        throw new Error(
          'auth/email-already-verified',
        );
      }

      await sendEmailVerification(
        userCredential.user,
      );
    } finally {
      await signOut(this.auth);
    }
  }

  /**
   * Actualiza la información del usuario guardada
   * en Authentication y Firestore.
   */
  async updateDisplayName(
    fullName: string,
  ): Promise<void> {
    const user = this.auth.currentUser;

    if (!user) {
      throw new Error(
        'auth/user-not-authenticated',
      );
    }

    const normalizedName = fullName.trim();

    await updateProfile(user, {
      displayName: normalizedName,
    });

    const userReference = doc(
      this.firestore,
      `users/${user.uid}`,
    );

    await updateDoc(userReference, {
      fullName: normalizedName,
      updatedAt: serverTimestamp(),
    });
  }

  /**
   * Cierra la sesión actual.
   */
  async logout(): Promise<void> {
    await signOut(this.auth);
  }

  /**
   * Crea el documento principal del usuario.
   */
  private async createUserProfile(
    user: User,
    fullName: string,
  ): Promise<void> {
    const userReference = doc(
      this.firestore,
      `users/${user.uid}`,
    );

    const profile: AppUser = {
      uid: user.uid,
      fullName,
      email: user.email ?? '',
      emailVerified: user.emailVerified,

      onboardingCompleted: false,

      skinType: null,
      habitualSpf: null,

      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(
      userReference,
      profile,
    );
  }

  /**
   * Después del primer inicio de sesión verificado,
   * actualiza Firestore para que el perfil refleje
   * el estado real de Authentication.
   */
  private async updateEmailVerificationStatus(
    user: User,
  ): Promise<void> {
    const userReference = doc(
      this.firestore,
      `users/${user.uid}`,
    );

    await setDoc(
      userReference,
      {
        emailVerified:
          user.emailVerified,

        updatedAt:
          serverTimestamp(),
      },
      {
        merge: true,
      },
    );
  }

  /**
   * Limpia y normaliza el correo antes de enviarlo
   * a Firebase.
   */
  private normalizeEmail(
    email: string,
  ): string {
    return email
      .trim()
      .toLowerCase();
  }
}