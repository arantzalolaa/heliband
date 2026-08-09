import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent,
  IonIcon,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  checkmarkCircleOutline,
  moonOutline,
  phonePortraitOutline,
  sunnyOutline,
} from 'ionicons/icons';

import { ThemePreference } from '../../../core/models/user';
import { ThemeService } from '../../../core/services/theme';
import {
  UserProfileService,
} from '../../../core/services/user-profile';

@Component({
  selector: 'app-appearance',
  templateUrl: './appearance.page.html',
  styleUrls: ['./appearance.page.scss'],
  standalone: true,
  imports: [IonContent, IonIcon],
})
export class AppearancePage implements OnInit {
  private readonly themeService = inject(ThemeService);
  private readonly userProfileService =
    inject(UserProfileService);
  private readonly router = inject(Router);
  private readonly toastController =
    inject(ToastController);

  selectedTheme: ThemePreference = 'system';
  isLoading = true;
  isSaving = false;
  errorMessage = '';

  constructor() {
    addIcons({
      arrowBackOutline,
      checkmarkCircleOutline,
      moonOutline,
      phonePortraitOutline,
      sunnyOutline,
    });
  }

  async ngOnInit(): Promise<void> {
    try {
      const profile = await this.userProfileService
        .getCurrentProfile();
      this.selectedTheme =
        profile?.themePreference ??
        this.themeService.currentPreference;
      this.themeService.apply(this.selectedTheme);
    } catch (error: unknown) {
      console.error(
        'Error técnico al cargar la apariencia:',
        error,
      );
      this.errorMessage =
        'No pudimos cargar tu preferencia guardada.';
    } finally {
      this.isLoading = false;
    }
  }

  async selectTheme(
    preference: ThemePreference,
  ): Promise<void> {
    if (this.isSaving || preference === this.selectedTheme) {
      return;
    }

    const previousTheme = this.selectedTheme;
    this.selectedTheme = preference;
    this.themeService.apply(preference);
    this.errorMessage = '';
    this.isSaving = true;

    try {
      await this.userProfileService
        .updateThemePreference(preference);

      const toast = await this.toastController.create({
        message: 'La apariencia se actualizó.',
        duration: 2000,
        position: 'top',
        positionAnchor: 'heli-toast-safe-anchor',
        color: 'success',
        cssClass: 'heli-toast',
        buttons: [{ icon: 'close-outline', role: 'cancel', side: 'end' }],
      });
      await toast.present();
    } catch (error: unknown) {
      console.error(
        'Error técnico al guardar la apariencia:',
        error,
      );
      this.selectedTheme = previousTheme;
      this.themeService.apply(previousTheme);
      this.errorMessage =
        'No pudimos guardar la apariencia. Inténtalo nuevamente.';
    } finally {
      this.isSaving = false;
    }
  }

  goBack(): void {
    void this.router.navigateByUrl('/tabs/profile');
  }
}
