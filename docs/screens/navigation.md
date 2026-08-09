# Navegación

## Root

Redirige a login.

## Públicas

- login;
- register;
- forgot-password.

## Tutorial

Existe y está pospuesto.

## Tabs

- home;
- history;
- band;
- profile.

## Secundarias

- exposure-detail;
- alert-detail;
- pair-band;
- band-information;
- edit-profile;
- skin-analysis;
- notification-settings;
- appearance;
- help-privacy.

## Reglas

- secundarias fuera de tabs;
- back predecible;
- no `/protection-settings`;
- no más tabs sin decisión;
- replaceUrl en flujos completados;
- auth guard.

## Safe areas del sistema

- Capacitor SystemBars publica insets CSS para Android edge-to-edge;
- las pantallas y la barra de tabs consumen las variables globales
  `--heli-safe-area-*`;
- los toasts se posicionan respecto al ancla global superior y no respecto al
  borde físico de la WebView;
- el estilo de iconos del sistema se sincroniza con `body.heli-dark`.
