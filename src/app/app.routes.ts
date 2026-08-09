import { Routes } from '@angular/router';

import {
  authGuard,
  guestGuard,
  sessionEntryGuard,
} from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [sessionEntryGuard],
    loadComponent: () =>
      import(
        './pages/auth/login/login.page'
      ).then(
        (m) => m.LoginPage,
      ),
  },

  // =====================================================
  // AUTENTICACIÓN
  // =====================================================

  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import(
        './pages/auth/login/login.page'
      ).then(
        (m) => m.LoginPage,
      ),
  },

  {
    path: 'register',
    loadComponent: () =>
      import(
        './pages/auth/register/register.page'
      ).then(
        (m) => m.RegisterPage,
      ),
  },

  {
    path: 'forgot-password',
    loadComponent: () =>
      import(
        './pages/auth/forgot-password/forgot-password.page'
      ).then(
        (m) => m.ForgotPasswordPage,
      ),
  },

  // =====================================================
  // TUTORIAL
  // =====================================================

  {
    path: 'tutorial',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/onboarding/tutorial/tutorial.page'
      ).then(
        (m) => m.TutorialPage,
      ),
  },

  // =====================================================
  // NAVEGACIÓN PRINCIPAL
  // =====================================================

  {
    path: 'tabs',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/main/tabs/tabs.page'
      ).then(
        (m) => m.TabsPage,
      ),

    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },

      {
        path: 'home',

        loadComponent: () =>
          import(
            './pages/main/home/home.page'
          ).then(
            (m) => m.HomePage,
          ),
      },

      {
        path: 'history',

        loadComponent: () =>
          import(
            './pages/main/history/history.page'
          ).then(
            (m) => m.HistoryPage,
          ),
      },

      {
        path: 'band',

        loadComponent: () =>
          import(
            './pages/main/band/band.page'
          ).then(
            (m) => m.BandPage,
          ),
      },

      {
        path: 'profile',

        loadComponent: () =>
          import(
            './pages/main/profile/profile.page'
          ).then(
            (m) => m.ProfilePage,
          ),
      },
    ],
  },

  // =====================================================
  // PROTECCIÓN SOLAR
  // =====================================================

  {
    path: 'exposure-detail',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/protection/exposure-detail/exposure-detail.page'
      ).then(
        (m) => m.ExposureDetailPage,
      ),
  },

  {
    path: 'alert-detail',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/protection/alert-detail/alert-detail.page'
      ).then(
        (m) => m.AlertDetailPage,
      ),
  },

  // =====================================================
  // PULSERA
  // =====================================================

  {
    path: 'pair-band',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/band/pair-band/pair-band.page'
      ).then(
        (m) => m.PairBandPage,
      ),
  },

  {
    path: 'band-information',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/band/band-information/band-information.page'
      ).then(
        (m) => m.BandInformationPage,
      ),
  },

  // =====================================================
  // PERFIL Y CONFIGURACIÓN
  // =====================================================

  {
    path: 'edit-profile',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/profile/edit-profile/edit-profile.page'
      ).then((m) => m.EditProfilePage),
  },

  {
    path: 'skin-analysis',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/profile/skin-analysis/skin-analysis.page'
      ).then((m) => m.SkinAnalysisPage),
  },

  {
    path: 'notification-settings',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/profile/notification-settings/notification-settings.page'
      ).then(
        (m) => m.NotificationSettingsPage,
      ),
  },

  {
    path: 'appearance',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/profile/appearance/appearance.page'
      ).then(
        (m) => m.AppearancePage,
      ),
  },

  {
    path: 'help-privacy',
    canActivate: [authGuard],

    loadComponent: () =>
      import(
        './pages/profile/help-privacy/help-privacy.page'
      ).then(
        (m) => m.HelpPrivacyPage,
      ),
  },

  // =====================================================
  // RUTA NO ENCONTRADA
  // =====================================================

  {
    path: '**',
    redirectTo: 'login',
  },
];
