# Prueba BLE de pantalla en Android

## Alcance

Esta guía corresponde únicamente a la herramienta temporal **Prueba BLE de
desarrollo**. No valida lecturas UV, sincronización, almacenamiento ni el
contrato BLE definitivo.

## Dependencias

```text
@capacitor-community/bluetooth-le 8.2.0
@capacitor/android 8.5.0
```

La serie 8 del plugin corresponde a Capacitor 8.

## Permisos Android

`android/app/src/main/AndroidManifest.xml` declara:

- `BLUETOOTH_SCAN` con `neverForLocation`;
- `BLUETOOTH_CONNECT`;
- permisos de ubicación limitados hasta Android 11;
- Bluetooth clásico limitado hasta Android 11;
- hardware BLE como característica opcional.

El servicio inicializa el plugin con:

```ts
BleClient.initialize({ androidNeverForLocation: true });
```

La declaración nativa y el valor de inicialización deben conservarse
coordinados.

## Compilación

Desde la raíz:

```bash
npm run build
npx cap sync android
```

Después:

```powershell
cd android
.\gradlew.bat assembleDebug
```

APK generado:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

`android/local.properties` contiene la ruta local del SDK y está ignorado por
Git. En otro equipo debe generarse o configurarse `ANDROID_HOME`.

## Prueba física

1. Instalar el APK de depuración en un teléfono Android con BLE.
2. Encender la HeliBand y mantenerla cerca.
3. Abrir Mi pulsera.
4. Bajar hasta Prueba BLE de desarrollo.
5. Pulsar Buscar HeliBand y aceptar permisos.
6. Cuando aparezca `HeliBand`, pulsar Conectar.
7. Esperar el estado `NOTIFY listo`.
8. Escribir un mensaje de hasta 24 caracteres.
9. Pulsar Enviar a pulsera.
10. Confirmar que la OLED muestra el mensaje y que la app recibe
    `DISPLAY_OK`.

La latencia mostrada mide desde el inicio del envío hasta la recepción de
`DISPLAY_OK`. No representa el tiempo exacto de renderizado de la OLED.

## Errores esperables

- permiso denegado;
- Bluetooth apagado;
- HeliBand fuera de alcance o sin anunciarse;
- UUID o propiedades distintos al contrato;
- desconexión inesperada;
- `DISPLAY_OK` ausente o distinto;
- timeout después de 5000 ms.

Un timeout no desconecta automáticamente. La usuaria puede volver a enviar.

## Cómo retirar la prueba

1. Quitar `<app-ble-display-test />` de `band.page.html`.
2. Quitar `BleDisplayTestComponent` de los imports de `band.page.ts`.
3. Eliminar `src/app/shared/components/ble-display-test/`.
4. Eliminar `src/app/core/models/ble-display-test.ts`.
5. Eliminar o devolver a scaffold `src/app/core/services/bluetooth.ts` si no se
   reutilizará en la integración definitiva.
6. Desinstalar `@capacitor-community/bluetooth-le` solo si ninguna otra función
   lo utiliza y ejecutar `npx cap sync android`.

No eliminar la plataforma Android si ya se utiliza para otras funciones de la
aplicación.
