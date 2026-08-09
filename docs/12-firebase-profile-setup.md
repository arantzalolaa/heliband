# Configuración de Firebase para Perfil

## Estado

La aplicación conserva el proyecto Firebase actual. Storage ya fue activado
en consola y el cliente registra `provideStorage()`.

## Storage

Publicar el contenido de `storage.rules` desde Firebase Console > Storage >
Rules. La ruta usada por las fotos es:

```text
users/{uid}/profile/avatar-{timestamp}.{ext}
```

Las reglas limitan lectura y escritura al propietario autenticado, aceptan
JPG, PNG o WebP y restringen cada imagen a 5 MB.

## Firestore

Las reglas actuales permiten que cada usuario autenticado lea y modifique
únicamente su propio documento `users/{uid}`. No usan una lista cerrada de
campos, por lo que el cliente agrega automáticamente los campos siguientes la
primera vez que cada función se guarda; no deben crearse a mano en consola:

```text
photoUrl
photoStoragePath
notificationPreferences
themePreference
skinTypeSource
skinAnalysisCompleted
skinAnalysisUpdatedAt
```

Los documentos antiguos pueden contener `skintype` en minúsculas. Firestore
distingue mayúsculas y minúsculas: el nombre canónico es `skinType`. El cliente
lee ambos para conservar compatibilidad y elimina `skintype` cuando guarda un
análisis nuevo o un ajuste manual.

`notificationPreferences` contiene:

```text
enabled
uvLevelAlerts
sunscreenReminders
bandConnectionAlerts
syncAlerts
```

Los valores permitidos por el cliente son:

- `themePreference`: `system`, `light` o `dark`;
- `skinTypeSource`: `analysis` o `manual`;
- `habitualSpf`: 15, 30, 50, 70 o 100 una vez configurado.

No se almacena la contraseña en Firestore.

## Authentication

No se requiere activar otro proveedor. El cambio de contraseña usa el
proveedor Correo/contraseña ya habilitado, reautentica con la contraseña
actual y después actualiza la credencial en Authentication.

## Gemini Developer API

Skin Analysis utiliza una clave de Google AI Studio en Free Tier. La clave no
se guarda en Angular ni en los archivos `environment`, porque Google prohíbe
exponer claves de Gemini en aplicaciones web o móviles de producción.

El cliente invoca la función callable autenticada `analyzeSkin` del proyecto
Firebase principal. La función valida el cuestionario y la fotografía, llama a
`gemini-3.5-flash-lite` y devuelve únicamente Fototipo I–VI, calidad de foto y
confianza. La fotografía viaja en memoria y no se sube a Storage.

Configuración inicial desde la raíz del repositorio:

```powershell
firebase login
firebase use heliband
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions:analyzeSkin
```

El comando de secretos solicita la clave de forma interactiva. No pegarla en
el código, en `environment.ts`, en `.env` ni en Git. Si la clave se compartió
en un chat o repositorio, revocarla en AI Studio y generar otra.

La función exige Firebase Authentication y App Check. Para probar mediante
`ionic serve`, el token debug debe estar registrado en Firebase Console > App
Check > Manage debug tokens. Para producción móvil debe configurarse la
atestación nativa correspondiente.

App Check se inicializa en `main.ts` inmediatamente después de crear
`FirebaseApp` y antes de Auth, Firestore o Storage. Este orden es obligatorio;
inicializarlo desde `AppComponent` provoca `appCheck/use-before-activation`.
`ionic serve` es compatible y utiliza el proveedor debug en desarrollo.

AngularFire 20.0.1 y la aplicación deben resolver una sola copia de Firebase
11.10.0. Mantener simultáneamente Firebase 11 dentro de AngularFire y Firebase
12 en la raíz crea dos registros internos: Auth consulta uno y App Check activa
el otro, lo que también produce `appCheck/use-before-activation`. Los imports de
App Check y Functions deben conservarse desde `@angular/fire/app-check` y
`@angular/fire/functions`.

Si Gemini devuelve `429`, el proyecto de AI Studio alcanzó temporalmente su
cuota gratuita. La interfaz conserva el borrador para reintentar después. El
proyecto principal `heliband` conserva Auth, Firestore, Storage, App Check y la
función intermediaria; no se requiere un segundo proyecto Firebase.

## Notificaciones

La pantalla persiste las categorías y solicita el permiso del sistema cuando
la API de notificaciones está disponible. La programación de alertas nativas
requiere agregar la plataforma Android/iOS y el plugin oficial de
notificaciones locales; esas plataformas todavía no existen en esta copia del
repositorio.
