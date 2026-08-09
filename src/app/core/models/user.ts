import { SkinType } from './skin-profile';

export type ThemePreference =
  | 'system'
  | 'light'
  | 'dark';

export interface NotificationPreferences {
  enabled: boolean;
  uvLevelAlerts: boolean;
  sunscreenReminders: boolean;
  bandConnectionAlerts: boolean;
  syncAlerts: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES:
NotificationPreferences = {
  enabled: false,
  uvLevelAlerts: true,
  sunscreenReminders: true,
  bandConnectionAlerts: true,
  syncAlerts: false,
};

export interface AppUser {
  uid: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  photoUrl: string | null;
  photoStoragePath: string | null;

  onboardingCompleted: boolean;

  skinType: SkinType | null;
  skinAnalysisCompleted: boolean;
  skinAnalysisUpdatedAt?: unknown;
  skinTypeSource?: 'analysis' | 'manual';
  habitualSpf: number | null;

  notificationPreferences:
    NotificationPreferences;
  themePreference: ThemePreference;

  createdAt?: unknown;
  updatedAt?: unknown;
}
