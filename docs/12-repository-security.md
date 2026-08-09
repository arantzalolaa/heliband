# Seguridad para publicar el repositorio

Esta guía define qué puede subirse a GitHub y qué debe permanecer fuera del
repositorio de HeliBand.

## Estado revisado

El remoto `arantzalolaa/heliband` ya existe y es público. El 2026-08-08 se
revisaron el árbol local y los dos commits existentes. No se encontraron claves
privadas, cuentas de servicio, tokens de proveedores, keystores ni APK/AAB
rastreados.

La configuración web visible en `src/environments/environment.ts` y
`src/environments/environment.prod.ts` identifica la aplicación Firebase. No
contiene la clave de Gemini ni la de WeatherAPI y no sustituye las reglas de
seguridad ni App Check.

## Nunca publicar

- valores de `GEMINI_API_KEY` o `WEATHER_API_KEY`;
- tokens de depuración de Firebase App Check;
- cuentas de servicio de Firebase Admin;
- archivos `.env` con valores reales;
- keystores, certificados privados o contraseñas de firma;
- `android/local.properties`;
- logs locales, datos del emulador o cachés;
- directorios `node_modules`, `www`, `dist`, `build` o `functions/lib`;
- APK y AAB generados.

Los secretos de Functions deben configurarse con Secret Manager. Las llaves de
firma release deben guardarse fuera del repositorio y respaldarse de forma
segura.

## Archivos publicables

- código Angular, Ionic, Capacitor y Functions;
- `firestore.rules` y `storage.rules`;
- `firebase.json` y `.firebaserc` apuntando solo a `heliband`;
- configuración web cliente de Firebase;
- documentación, recursos de marca y scripts reproducibles;
- archivos lock de npm.

`google-services.json` y `GoogleService-Info.plist` son configuraciones cliente,
pero están ignorados para que su incorporación futura sea una decisión explícita
y no un accidente.

## Comprobación antes de subir

Ejecutar desde la raíz:

```powershell
npm run security:check
npm run security:audit
npm run build
npm run lint
git status --short
```

`security:check` inspecciona archivos rastreados y archivos nuevos que no estén
ignorados. Informa únicamente el tipo de hallazgo y su ruta; no imprime el valor
detectado.

`security:audit` revisa por separado las dependencias de producción de la
aplicación y de Cloud Functions. Requiere acceso al registro de npm.

Si encuentra un secreto real, no basta con agregarlo a `.gitignore` cuando ya
fue confirmado en un commit: se debe revocar o rotar la credencial y limpiar el
historial antes de publicar cambios adicionales.

## Verificaciones remotas

Antes de considerar la publicación completamente cerrada:

1. En Google Cloud, confirmar que la clave cliente de Firebase permite solo las
   APIs Firebase necesarias y que no permite Generative Language API.
2. En Firebase, confirmar reglas desplegadas por UID y enforcement de App Check
   para los productos usados.
3. En GitHub, revisar Secret scanning y Push protection.
4. Evitar subir el APK debug; la distribución final requiere un keystore release
   propio y un APK/AAB firmado.

## Estado de dependencias revisado el 2026-08-08

- Angular se actualizó de 20.3.25 a 20.3.27 para corregir dos avisos altos del
  framework.
- Angular CLI y Build Angular se actualizaron de 20.3.28 a 20.3.33, el último
  parche disponible de la línea 20.
- La aplicación reporta cero vulnerabilidades de producción con `npm audit
  --omit=dev`.
- Cloud Functions conserva siete avisos moderados en `uuid` 9 transitivo de las
  versiones más recientes de `firebase-admin` 14.2.0 y `firebase-functions`
  7.3.2. HeliBand no invoca las variantes UUID afectadas; npm solo propone un
  downgrade incompatible de Firebase Admin.
- La auditoría completa conserva once avisos exclusivos de herramientas de
  desarrollo: tres altos y ocho moderados en cadenas de Angular CLI/serve y
  Capacitor CLI. Eliminarlos exige migrar a versiones mayores o forzar
  dependencias internas, por lo que permanecen documentados en vez de alterar
  la arquitectura sin una decisión aprobada.
