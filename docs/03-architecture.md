# Arquitectura técnica de HeliBand

## 1. Stack observado

| Tecnología | Función | Versión observada |
|---|---|---:|
| Angular | Framework | 20.3.27 |
| Angular CLI | Herramientas | 20.3.33 |
| Ionic Angular | Componentes y navegación móvil | ^8.0.0 |
| Capacitor Core | Runtime nativo | 8.5.0 |
| AngularFire | Integración Angular/Firebase | ^20.0.1 |
| Firebase JS SDK | Authentication, Firestore, Storage, App Check y Functions | 11.10.0 |
| Cloud Functions for Firebase | Intermediario seguro para Gemini Developer API | 7.3.2 |
| RxJS | Flujos reactivos | ~7.8.0 |
| TypeScript | Lenguaje | ~5.9.0 |
| Ionicons | Iconografía | ^7.0.0 |
| Inter | Tipografía de cuerpo | ^5.3.0 |
| Sora | Tipografía display | ^5.3.0 |
| ESLint | Calidad estática | ^9.16.0 |
| Jasmine/Karma | Pruebas | Configurado |

`@angular-devkit/build-angular` también está fijado en 20.3.33. La actualización
de parches del 2026-08-08 corrige los avisos de seguridad que afectaban a Angular
20.3.25 sin migrar el proyecto a otra versión mayor.

Plugins Capacitor observados:

- `@capacitor-community/bluetooth-le` 8.2.0;
- `@capacitor/android` 8.5.0;
- `@capacitor/app`;
- `@capacitor/geolocation` 8.2.1;
- `@capacitor/haptics`;
- `@capacitor/keyboard`;
- `@capacitor/local-notifications` 8.2.1;
- `@capacitor/network` 8.0.1;
- `@capacitor/status-bar`.

La plataforma Android está generada. La integración real y la prueba de
pantalla reutilizan `@capacitor-community/bluetooth-le`, compatible con
Capacitor 8. El contrato definitivo está centralizado en
`docs/hardware/ble-production-contract.md`.

Android registra además `HeliBandNativePlugin` y
`HeliBandForegroundService`. El puente inicia/detiene el servicio
`connectedDevice` con la sesión BLE y renueva la ruta de red del WebView al
cambiar entre Wi‑Fi y datos.

### Identidad nativa Android

- nombre visible: `HeliBand`;
- iconos launcher: recursos legacy y adaptables en `mipmap-*`;
- splash: recursos HeliBand en `drawable*`;
- versión debug actual: `versionCode 1`, `versionName 1.0`;
- identificador Android permanente: `com.heliband.app`;
- Capacitor `appId`, Gradle `namespace`/`applicationId` y los paquetes Java
  nativos deben conservar exactamente ese identificador;
- la publicación requiere una firma release propia.

---

## 2. Modelo de aplicación

La aplicación usa:

- componentes standalone;
- rutas con `loadComponent`;
- servicios `providedIn: 'root'`;
- formularios template-driven en las pantallas actuales;
- AngularFire;
- Firestore;
- RxJS;
- SCSS por pantalla;
- tokens globales.

No migrar a NgModules.

---

## 3. Bootstrap

El proyecto usa `bootstrapApplication()`.

Providers esperados:

- `RouteReuseStrategy` con `IonicRouteStrategy`;
- `provideIonicAngular()`;
- `provideRouter()`;
- `provideFirebaseApp()`;
- `provideAuth()`;
- `provideFirestore()`.
- `provideFunctions()`.

`provideStorage()` está registrado para la foto de perfil.

El proyecto principal Firebase conserva Auth, Firestore, Storage y App Check.
Skin Analysis llama a la función callable `analyzeSkin`, que protege la clave
de Google AI Studio mediante Secret Manager y consume Gemini Developer API en
Free Tier. No existe una segunda `FirebaseApp` ni una clave privada en Angular.

---

## 4. Organización de carpetas

```text
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   ├── models/
│   │   └── services/
│   ├── pages/
│   │   ├── auth/
│   │   ├── onboarding/
│   │   ├── main/
│   │   ├── protection/
│   │   ├── band/
│   │   └── profile/
│   ├── shared/
│   │   └── components/
│   ├── app.component.*
│   └── app.routes.ts
├── assets/
│   └── images/
├── environments/
├── theme/
│   ├── variables.scss
│   └── components.scss
├── global.scss
└── main.ts
```

### Core

Contiene:

- guardias;
- modelos;
- servicios compartidos.

### Pages

Contiene pantallas agrupadas por dominio.

### Shared

Contiene componentes reutilizables como:

- `HeliButton`;
- `HeliCard`;
- `HeliInput`.

### Theme

Contiene la fuente de verdad visual.

---

## 5. Rutas

### Públicas

```text
/login
/register
/forgot-password
```

### Tutorial

```text
/tutorial
```

### Tabs

```text
/tabs/home
/tabs/history
/tabs/band
/tabs/profile
```

### Protección

```text
/exposure-detail
/alert-detail
```

### Pulsera

```text
/pair-band
/band-information
```

### Perfil y configuración

```text
/edit-profile
/skin-analysis
/notification-settings
/appearance
/help-privacy
```

### Ruta descartada

```text
/protection-settings
```

No recrearla. El FPS se cambia desde Perfil.

---

## 6. Autenticación

Firebase Authentication se utiliza para:

- registro;
- login;
- verificación;
- recuperación;
- `displayName`;
- logout.

El usuario final no debe ver el término Firebase.

---

## 7. Firestore

Uso actual confirmado:

```text
users/{uid}
users/{uid}/uvReadings/{bootId:sequence}
```

Operaciones:

- creación en registro;
- lectura de perfil;
- actualización de nombre;
- actualización de FPS;
- actualización de Skin Analysis;
- subida idempotente de lecturas UV pendientes.

No guardar contraseñas.

Revisar reglas antes de ampliar campos.

---

## 8. Lectura de perfil

Hubo una incompatibilidad con `docData()`.

Patrón vigente:

- obtener `Auth.currentUser`;
- crear referencia con `doc()`;
- leer con `getDoc()`;
- comprobar `snapshot.exists()`;
- mapear a `AppUser`.

No reintroducir `docData()` sin verificar el entorno.

---

## 9. Refresco de perfil

Patrón acordado:

- observable `profile$`;
- disparador interno como `BehaviorSubject<void>`;
- después de guardar, emitir refresco;
- Perfil vuelve a consultar el documento.

Se puede mejorar el patrón si existe una razón técnica clara, pero no romper el comportamiento reactivo.

---

## 10. Convenciones TypeScript

- evitar `any`;
- usar `unknown` en errores;
- tipos de retorno explícitos;
- propiedades `readonly` cuando corresponda;
- interfaces para payloads;
- enums o uniones literales para estados cerrados;
- normalizar cadenas;
- no mezclar acceso a Firestore con presentación.

Ejemplo de error:

```ts
catch (error: unknown) {
  console.error('Error técnico:', error);
  this.errorMessage = 'No pudimos completar la acción.';
}
```

---

## 11. Convenciones Angular

- standalone;
- imports explícitos;
- `@if` y `@for`;
- `RouterLink` para enlaces;
- `navigateByUrl` para flujos;
- bloquear doble submit;
- estados visibles;
- componentes compartidos cuando ya existen.

---

## 12. Convenciones SCSS

- tokens globales primero;
- BEM o nombres estructurados;
- comentarios por sección;
- mobile-first;
- safe areas;
- máximo de contenido;
- breakpoints aproximados 700, 420 y 359px;
- modo oscuro;
- no codificar una segunda identidad visual.

---

## 13. Manejo de errores

Reglas:

- log técnico;
- mensaje humano;
- no mostrar stack;
- no mostrar código Firebase;
- diferenciar carga, vacío y error;
- ofrecer reintento cuando sea útil;
- no dejar spinner infinito.

---

## 14. Seguridad

- usuario solo accede a sus datos;
- UID se obtiene de Auth;
- Firestore Rules validan propiedad;
- no confiar solo en frontend;
- no almacenar contraseña;
- proteger datos de análisis;
- revisar permisos Bluetooth y notificaciones;
- no guardar respuestas sensibles sin necesidad.

---

## 15. Restricciones técnicas

- no escribir en Git remoto;
- mantener Storage limitado a fotos de perfil y protegido por UID;
- BLE requiere dispositivo real;
- web no valida toda la integración nativa;
- no asumir soporte iOS final;
- no implementar BLE sin contrato;
- no usar MPU6050 para pasos;
- no asumir librería de gráficas;
- no crear nuevas colecciones definitivas sin esquema aprobado.

---

## 16. Comandos

```bash
npm install
npm start
npm run build
npm run lint
npm test
```

Generar página standalone:

```bash
ionic g page pages/<grupo>/<nombre> --standalone
```

No generar una página si ya existe.

---

## 17. Dependencias futuras que requieren decisión

- almacenamiento local nativo de mayor capacidad;
- librería de gráficas;
- notificaciones locales;
- ejecución en background;
- manejo de firmware.

No instalarlas silenciosamente.

---

## 18. Flujo BLE y de datos

La UI no conoce UUID ni Firebase. `Bluetooth` implementa el origen real de
datos y `SimulatedHeliBandDataSource` implementa la misma interfaz solo cuando
la configuración explícita lo solicita. `Band` elige el origen y orquesta los
servicios de dominio.

```text
Bluetooth / simulador
  → Band
    → UvData (persistencia durable + deduplicación)
      → Home / HistoryData
      → ACK después de persistir
      → Sync (subida Firestore al disponer de red)
    → Sunscreen
    → NotificationService
```

`UvData` usa una clave local por UID y verifica la escritura antes de resolver.
`Sync` observa lecturas, sesión y conectividad. Escribe la subcolección privada,
actualiza un porcentaje general y solo entonces cambia el estado local a
`synced`. BLE conserva la responsabilidad de transporte y ACK; una falla de
Firestore no elimina la lectura ni bloquea la confirmación a la pulsera.
