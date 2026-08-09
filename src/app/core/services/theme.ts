import { Injectable } from '@angular/core';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

import { ThemePreference } from '../models/user';

const THEME_STORAGE_KEY =
  'heliband.theme-preference';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private mediaQuery:
    MediaQueryList | null = null;
  private preference:
    ThemePreference = 'system';

  initialize(): void {
    const storedPreference =
      this.readStoredPreference();

    this.apply(storedPreference);
  }

  apply(preference: ThemePreference): void {
    this.preference = preference;

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        THEME_STORAGE_KEY,
        preference,
      );
    }

    this.bindSystemPreference();
    this.applyBodyClass();
  }

  get currentPreference(): ThemePreference {
    return this.preference;
  }

  private readStoredPreference():
    ThemePreference {
    if (typeof localStorage === 'undefined') {
      return 'system';
    }

    const value =
      localStorage.getItem(THEME_STORAGE_KEY);

    if (
      value === 'light' ||
      value === 'dark' ||
      value === 'system'
    ) {
      return value;
    }

    return 'system';
  }

  private bindSystemPreference(): void {
    if (typeof window === 'undefined') {
      return;
    }

    if (!this.mediaQuery) {
      this.mediaQuery = window.matchMedia(
        '(prefers-color-scheme: dark)',
      );
      this.mediaQuery.addEventListener(
        'change',
        this.handleSystemThemeChange,
      );
    }
  }

  private readonly handleSystemThemeChange =
    (): void => {
      if (this.preference === 'system') {
        this.applyBodyClass();
      }
    };

  private applyBodyClass(): void {
    if (typeof document === 'undefined') {
      return;
    }

    const isDark =
      this.preference === 'dark' ||
      (
        this.preference === 'system' &&
        Boolean(this.mediaQuery?.matches)
      );

    document.body.classList.toggle(
      'heli-dark',
      isDark,
    );

    if (Capacitor.isNativePlatform()) {
      void SystemBars.setStyle({
        style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
      }).catch((error: unknown) => {
        console.warn('No pudimos ajustar el contraste de las barras del sistema:', error);
      });
    }
  }
}
