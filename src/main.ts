import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';

import {
  IonicRouteStrategy,
  provideIonicAngular,
} from '@ionic/angular/standalone';

import {
  FirebaseApp,
  initializeApp,
  provideFirebaseApp,
} from '@angular/fire/app';
import {
  ReCaptchaEnterpriseProvider,
  initializeAppCheck,
} from '@angular/fire/app-check';

import {
  getAuth,
  provideAuth,
} from '@angular/fire/auth';

import {
  getFirestore,
  provideFirestore,
} from '@angular/fire/firestore';

import {
  getFunctions,
  provideFunctions,
} from '@angular/fire/functions';

import {
  getStorage,
  provideStorage,
} from '@angular/fire/storage';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { environment } from './environments/environment';

function initializeHeliBandFirebase(): FirebaseApp {
  if (
    !environment.production &&
    environment.appCheckSiteKey
  ) {
    const debugGlobal = globalThis as
      typeof globalThis & {
        FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean;
      };

    debugGlobal.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }

  const firebaseApp = initializeApp(
    environment.firebase,
  );

  if (environment.appCheckSiteKey) {
    initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaEnterpriseProvider(
        environment.appCheckSiteKey,
      ),
      isTokenAutoRefreshEnabled: true,
    });
  }

  return firebaseApp;
}

bootstrapApplication(AppComponent, {
  providers: [
    {
      provide: RouteReuseStrategy,
      useClass: IonicRouteStrategy,
    },

    provideIonicAngular({
      scrollAssist: true,
      scrollPadding: true,
      inputBlurring: false,
    }),

    provideRouter(
      routes,
      withPreloading(PreloadAllModules),
    ),

    provideFirebaseApp(() =>
      initializeHeliBandFirebase()
    ),

    provideAuth(() =>
      getAuth()
    ),

    provideFirestore(() =>
      getFirestore()
    ),

    provideFunctions(() =>
      getFunctions(undefined, 'us-central1')
    ),

    provideStorage(() =>
      getStorage()
    ),
  ],
}).catch((error) => {
  console.error(
    'Error al iniciar HeliBand:',
    error
  );
});
