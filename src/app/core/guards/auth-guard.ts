import { inject } from '@angular/core';
import {
  CanActivateFn,
  Router,
} from '@angular/router';

import {
  Auth,
  authState,
} from '@angular/fire/auth';

import {
  map,
  take,
} from 'rxjs/operators';

export const authGuard: CanActivateFn = (
  route,
  state,
) => {
  const auth = inject(Auth);
  const router = inject(Router);

  return authState(auth).pipe(
    take(1),

    map((user) => {
      /*
       * Solo permitimos entrar cuando existe una sesión
       * y el correo electrónico está confirmado.
       */
      if (user && user.emailVerified) {
        return true;
      }

      /*
       * Si existe una sesión de una cuenta que todavía
       * no está verificada, tampoco permitimos el acceso.
       */
      return router.createUrlTree(
        ['/login'],
        {
          queryParams: {
            returnUrl: state.url,
          },
        },
      );
    }),
  );
};

/**
 * Permite que la ruta de entrada redirija a Inicio solamente después de que
 * Firebase haya terminado de restaurar la sesión persistida.
 */
export const sessionEntryGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return authState(auth).pipe(
    take(1),
    map((user) => router.createUrlTree([
      user?.emailVerified ? '/tabs/home' : '/login',
    ])),
  );
};

/**
 * Evita mostrar Login cuando Firebase ya restauró una sesión válida.
 */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return authState(auth).pipe(
    take(1),
    map((user) => user?.emailVerified
      ? router.createUrlTree(['/tabs/home'])
      : true),
  );
};
