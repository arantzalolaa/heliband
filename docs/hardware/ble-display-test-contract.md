# Contrato BLE temporal — Envío de texto a OLED

## Estado

Contrato recibido del firmware e implementado del lado de la aplicación. La
comunicación física con la pulsera continúa pendiente de validación.

## Dispositivo

- Nombre BLE: `HeliBand`
- Microcontrolador: ESP32-C3
- Librería: NimBLE
- Codificación: UTF-8

## Servicio BLE

```text
c487cba4-1ca3-4819-bd47-f3d4725b77c6
```

## Característica de escritura

UUID:

```text
af55e0cc-add3-4490-9dfe-dfee6b18ff91
```

Propiedades:

```text
WRITE
WRITE WITHOUT RESPONSE
```

En NimBLE:

```cpp
NIMBLE_PROPERTY::WRITE |
NIMBLE_PROPERTY::WRITE_NR
```

Formato:

```text
DISPLAY:<mensaje>
```

Ejemplo:

```text
DISPLAY:HOLA ARI
```

## Característica de confirmación

UUID:

```text
baf70869-c33a-45ff-a886-38e860b2a5de
```

Propiedades:

```text
READ
NOTIFY
```

En NimBLE:

```cpp
NIMBLE_PROPERTY::READ |
NIMBLE_PROPERTY::NOTIFY
```

Confirmación exacta:

```text
DISPLAY_OK
```

## Regla crítica

La app debe suscribirse a NOTIFY antes de enviar `DISPLAY:<mensaje>`.

## Secuencia obligatoria

1. Inicializar BLE.
2. Solicitar permisos.
3. Buscar `HeliBand`.
4. Conectarse.
5. Descubrir el servicio.
6. Suscribirse a NOTIFY.
7. Confirmar localmente la suscripción.
8. Formar `DISPLAY:<mensaje>`.
9. Registrar tiempo inicial.
10. Escribir el comando.
11. Esperar `DISPLAY_OK`.
12. Calcular latencia.
13. Mostrar resultado.

## Límite de caracteres

El firmware todavía no confirmó el máximo exacto.

Usar provisionalmente:

```text
24 caracteres
```

El valor debe quedar en una constante centralizada y marcado como temporal.

## Timeout sugerido

```text
5000 ms
```

## Restricciones

- Prueba temporal.
- No usa Firebase.
- No usa Firestore.
- No usa Storage.
- No usa AI Logic.
- No se guarda en historial.
- No modifica lecturas UV.
- No crea un botón de actualización UV.
- No almacena mensajes ni latencias.
- Debe quedar fácil de eliminar.

## Implementación en la aplicación

- plugin: `@capacitor-community/bluetooth-le` 8.2.0;
- servicio: `src/app/core/services/bluetooth.ts`;
- tipos y constantes: `src/app/core/models/ble-display-test.ts`;
- interfaz: `src/app/shared/components/ble-display-test/`;
- ubicación visible: parte inferior del tab Mi pulsera;
- Android: permisos de escaneo y conexión con `neverForLocation`;
- timeout de confirmación: 5000 ms;
- escritura usada: `WRITE` estándar;
- persistencia: ninguna.

El plugin solicita permisos durante `BleClient.initialize()`. La aplicación
comprueba después que Bluetooth esté habilitado y puede abrir la solicitud del
sistema para activarlo.

Consulta `android-ble-display-test.md` para compilar, instalar, probar y retirar
esta herramienta temporal.
