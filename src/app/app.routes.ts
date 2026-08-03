import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  // =====================================================
  // AUTENTICACIÓN
  // =====================================================

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/auth/login/login.page').then(
        (m) => m.LoginPage
      ),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/auth/register/register.page').then(
        (m) => m.RegisterPage
      ),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import(
        './pages/auth/forgot-password/forgot-password.page'
      ).then((m) => m.ForgotPasswordPage),
  },

  // =====================================================
  // TUTORIAL
  // =====================================================

  {
    path: 'tutorial',
    loadComponent: () =>
      import(
        './pages/onboarding/tutorial/tutorial.page'
      ).then((m) => m.TutorialPage),
  },

  // =====================================================
  // NAVEGACIÓN PRINCIPAL
  // =====================================================

  {
    path: 'tabs',
    loadComponent: () =>
      import('./pages/main/tabs/tabs.page').then(
        (m) => m.TabsPage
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
          import('./pages/main/home/home.page').then(
            (m) => m.HomePage
          ),
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./pages/main/history/history.page').then(
            (m) => m.HistoryPage
          ),
      },
      {
        path: 'band',
        loadComponent: () =>
          import('./pages/main/band/band.page').then(
            (m) => m.BandPage
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/main/profile/profile.page').then(
            (m) => m.ProfilePage
          ),
      },
    ],
  },

  // =====================================================
  // PROTECCIÓN
  // =====================================================

  {
    path: 'exposure-detail',
    loadComponent: () =>
      import(
        './pages/protection/exposure-detail/exposure-detail.page'
      ).then((m) => m.ExposureDetailPage),
  },
  {
    path: 'alert-detail',
    loadComponent: () =>
      import(
        './pages/protection/alert-detail/alert-detail.page'
      ).then((m) => m.AlertDetailPage),
  },

  // =====================================================
  // PULSERA
  // =====================================================

  {
    path: 'pair-band',
    loadComponent: () =>
      import('./pages/band/pair-band/pair-band.page').then(
        (m) => m.PairBandPage
      ),
  },
  {
    path: 'band-information',
    loadComponent: () =>
      import(
        './pages/band/band-information/band-information.page'
      ).then((m) => m.BandInformationPage),
  },

  // =====================================================
  // PERFIL Y CONFIGURACIÓN
  // =====================================================

  {
    path: 'edit-profile',
    loadComponent: () =>
      import(
        './pages/profile/edit-profile/edit-profile.page'
      ).then((m) => m.EditProfilePage),
  },
  {
    path: 'skin-analysis',
    loadComponent: () =>
      import(
        './pages/profile/skin-analysis/skin-analysis.page'
      ).then((m) => m.SkinAnalysisPage),
  },
  {
    path: 'notification-settings',
    loadComponent: () =>
      import(
        './pages/profile/notification-settings/notification-settings.page'
      ).then((m) => m.NotificationSettingsPage),
  },
  {
    path: 'appearance',
    loadComponent: () =>
      import(
        './pages/profile/appearance/appearance.page'
      ).then((m) => m.AppearancePage),
  },
  {
    path: 'help-privacy',
    loadComponent: () =>
      import(
        './pages/profile/help-privacy/help-privacy.page'
      ).then((m) => m.HelpPrivacyPage),
  },

  // =====================================================
  // RUTA NO ENCONTRADA
  // =====================================================

  {
    path: '**',
    redirectTo: 'login',
  },
];