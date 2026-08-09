import {
  Injectable,
  inject,
} from '@angular/core';

import {
  Auth,
  authState,
  updateProfile,
} from '@angular/fire/auth';

import {
  Storage,
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from '@angular/fire/storage';

import {
  Firestore,
  deleteField,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from '@angular/fire/firestore';

import {
  BehaviorSubject,
  Observable,
  combineLatest,
  from,
  of,
} from 'rxjs';

import {
  catchError,
  map,
  switchMap,
} from 'rxjs/operators';

import {
  AppUser,
  DEFAULT_NOTIFICATION_PREFERENCES,
  NotificationPreferences,
  ThemePreference,
} from '../models/user';
import {
  SKIN_TYPE_VALUES,
  SkinType,
} from '../models/skin-profile';

interface StoredAppUser extends Partial<AppUser> {
  skintype?: SkinType | null;
}

@Injectable({
  providedIn: 'root',
})
export class UserProfileService {
  private readonly auth = inject(Auth);
  private readonly firestore = inject(Firestore);
  private readonly storage = inject(Storage);

  private readonly refreshProfileSubject =
    new BehaviorSubject<void>(undefined);

  readonly profile$: Observable<AppUser | null> =
    combineLatest([
      authState(this.auth),
      this.refreshProfileSubject,
    ]).pipe(
      switchMap(([user]) => {
        if (!user) {
          return of(null);
        }

        const userReference = doc(
          this.firestore,
          'users',
          user.uid,
        );

        return from(
          getDoc(userReference),
        ).pipe(
          map((snapshot) => {
            if (!snapshot.exists()) {
              console.warn(
                'No se encontró el documento del perfil.',
              );

              return null;
            }

            const profile =
              snapshot.data() as StoredAppUser;

            return {
              ...profile,
              uid: profile.uid ?? user.uid,
              fullName:
                profile.fullName ??
                user.displayName ??
                '',
              email:
                profile.email ??
                user.email ??
                '',
              emailVerified:
                user.emailVerified,
              photoUrl:
                profile.photoUrl ??
                user.photoURL ??
                null,
              photoStoragePath:
                profile.photoStoragePath ?? null,
              onboardingCompleted:
                profile.onboardingCompleted ?? false,
              skinType:
                profile.skinType ??
                profile.skintype ??
                null,
              skinAnalysisCompleted:
                profile.skinAnalysisCompleted ??
                false,
              skinAnalysisUpdatedAt:
                profile.skinAnalysisUpdatedAt ??
                null,
              habitualSpf:
                profile.habitualSpf ?? null,
              notificationPreferences: {
                ...DEFAULT_NOTIFICATION_PREFERENCES,
                ...profile.notificationPreferences,
              },
              themePreference:
                profile.themePreference ?? 'system',
            };
          }),
        );
      }),

      catchError((error: unknown) => {
        console.error(
          'Error técnico al consultar el perfil:',
          error,
        );

        return of(null);
      }),
    );

  async getCurrentProfile():
    Promise<AppUser | null> {
    const user = this.auth.currentUser;

    if (!user) {
      return null;
    }

    const userReference = doc(
      this.firestore,
      'users',
      user.uid,
    );

    const snapshot =
      await getDoc(userReference);

    if (!snapshot.exists()) {
      return null;
    }

    const profile =
      snapshot.data() as StoredAppUser;

    return {
      ...profile,
      uid: profile.uid ?? user.uid,
      fullName:
        profile.fullName ??
        user.displayName ??
        '',
      email:
        profile.email ??
        user.email ??
        '',
      emailVerified:
        user.emailVerified,
      photoUrl:
        profile.photoUrl ??
        user.photoURL ??
        null,
      photoStoragePath:
        profile.photoStoragePath ?? null,
      onboardingCompleted:
        profile.onboardingCompleted ?? false,
      skinType:
        profile.skinType ??
        profile.skintype ??
        null,
      skinAnalysisCompleted:
        profile.skinAnalysisCompleted ??
        false,
      skinAnalysisUpdatedAt:
        profile.skinAnalysisUpdatedAt ??
        null,
      habitualSpf:
        profile.habitualSpf ?? null,
      notificationPreferences: {
        ...DEFAULT_NOTIFICATION_PREFERENCES,
        ...profile.notificationPreferences,
      },
      themePreference:
        profile.themePreference ?? 'system',
    };
  }

  async updateAccountDetails(
    fullName: string,
  ): Promise<void> {
    const user = this.auth.currentUser;

    if (!user) {
      throw new Error(
        'No existe una sesión activa.',
      );
    }

    const cleanFullName =
      fullName
        .trim()
        .replace(/\s+/g, ' ');

    const userReference = doc(
      this.firestore,
      'users',
      user.uid,
    );

    await updateProfile(
      user,
      {
        displayName: cleanFullName,
      },
    );

    await updateDoc(
      userReference,
      {
        fullName: cleanFullName,
        updatedAt:
          serverTimestamp(),
      },
    );

    this.refreshProfile();
  }

  async updateHabitualSpf(
    habitualSpf: number,
  ): Promise<void> {
    const user = this.auth.currentUser;

    if (!user) {
      throw new Error(
        'No existe una sesión activa.',
      );
    }

    const allowedValues: ReadonlyArray<number> = [
      15,
      30,
      50,
      70,
      100,
    ];

    if (
      !allowedValues.includes(
        habitualSpf,
      )
    ) {
      throw new Error(
        'El FPS seleccionado no es válido.',
      );
    }

    const userReference = doc(
      this.firestore,
      'users',
      user.uid,
    );

    await updateDoc(
      userReference,
      {
        habitualSpf,
        updatedAt:
          serverTimestamp(),
      },
    );

    this.refreshProfile();
  }

  async updateProfilePhoto(
    file: File,
  ): Promise<string> {
    const user = this.auth.currentUser;

    if (!user) {
      throw new Error(
        'No existe una sesión activa.',
      );
    }

    this.validateProfilePhoto(file);

    const currentProfile =
      await this.getCurrentProfile();
    const extension =
      this.getPhotoExtension(file.type);
    const storagePath =
      `users/${user.uid}/profile/avatar-${Date.now()}.${extension}`;
    const photoReference = ref(
      this.storage,
      storagePath,
    );

    await uploadBytes(
      photoReference,
      file,
      {
        contentType: file.type,
        customMetadata: {
          ownerUid: user.uid,
        },
      },
    );

    try {
      const photoUrl =
        await getDownloadURL(photoReference);
      const userReference = doc(
        this.firestore,
        'users',
        user.uid,
      );

      await updateProfile(user, {
        photoURL: photoUrl,
      });

      await updateDoc(userReference, {
        photoUrl,
        photoStoragePath: storagePath,
        updatedAt: serverTimestamp(),
      });

      if (
        currentProfile?.photoStoragePath &&
        currentProfile.photoStoragePath !== storagePath
      ) {
        try {
          await deleteObject(
            ref(
              this.storage,
              currentProfile.photoStoragePath,
            ),
          );
        } catch (error: unknown) {
          console.warn(
            'No se pudo eliminar la foto anterior:',
            error,
          );
        }
      }

      this.refreshProfile();

      return photoUrl;
    } catch (error: unknown) {
      try {
        await deleteObject(photoReference);
      } catch (cleanupError: unknown) {
        console.warn(
          'No se pudo limpiar la foto sin asociar:',
          cleanupError,
        );
      }

      throw error;
    }
  }

  async updateNotificationPreferences(
    preferences: NotificationPreferences,
  ): Promise<void> {
    await this.updateUserFields({
      notificationPreferences: preferences,
    });
  }

  async updateThemePreference(
    themePreference: ThemePreference,
  ): Promise<void> {
    if (
      !['system', 'light', 'dark'].includes(
        themePreference,
      )
    ) {
      throw new Error(
        'La apariencia seleccionada no es válida.',
      );
    }

    await this.updateUserFields({
      themePreference,
    });
  }

  async saveSkinAnalysisResult(
    skinType: SkinType,
  ): Promise<void> {
    const user = this.auth.currentUser;

    if (!user) {
      throw new Error(
        'No existe una sesión activa.',
      );
    }

    if (!SKIN_TYPE_VALUES.includes(skinType)) {
      throw new Error(
        'El fototipo no es válido.',
      );
    }

    const userReference = doc(
      this.firestore,
      'users',
      user.uid,
    );

    await updateDoc(
      userReference,
      {
        skinType,
        skintype: deleteField(),
        skinTypeSource: 'analysis',
        skinAnalysisCompleted: true,
        skinAnalysisUpdatedAt:
          serverTimestamp(),
        updatedAt:
          serverTimestamp(),
      },
    );

    this.refreshProfile();
  }

  async saveSkinTypeOverride(
    skinType: SkinType,
  ): Promise<void> {
    if (!SKIN_TYPE_VALUES.includes(skinType)) {
      throw new Error('El fototipo no es válido.');
    }

    await this.updateUserFields({
      skinType,
      skintype: deleteField(),
      skinTypeSource: 'manual',
      skinAnalysisCompleted: true,
      skinAnalysisUpdatedAt: serverTimestamp(),
    });
  }

  refreshProfile(): void {
    this.refreshProfileSubject.next();
  }

  private async updateUserFields(
    fields: Record<string, unknown>,
  ): Promise<void> {
    const user = this.auth.currentUser;

    if (!user) {
      throw new Error(
        'No existe una sesión activa.',
      );
    }

    await updateDoc(
      doc(this.firestore, 'users', user.uid),
      {
        ...fields,
        updatedAt: serverTimestamp(),
      },
    );

    this.refreshProfile();
  }

  private validateProfilePhoto(file: File): void {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error('profile-photo/invalid-type');
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error('profile-photo/file-too-large');
    }
  }

  private getPhotoExtension(
    contentType: string,
  ): string {
    if (contentType === 'image/png') {
      return 'png';
    }

    if (contentType === 'image/webp') {
      return 'webp';
    }

    return 'jpg';
  }
}
