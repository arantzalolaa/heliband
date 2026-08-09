# Contrato BLE de producción de HeliBand

> Estado: implementado en la aplicación; validación física pendiente.
> Fecha: 2026-08-06.

## Dispositivo y características

| Elemento | Valor |
|---|---|
| Nombre anunciado | `HeliBand` |
| Service UUID | `c487cba4-1ca3-4819-bd47-f3d4725b77c6` |
| Comandos, WRITE y WRITE WITHOUT RESPONSE | `af55e0cc-add3-4490-9dfe-dfee6b18ff91` |
| Confirmaciones, READ y NOTIFY | `baf70869-c33a-45ff-a886-38e860b2a5de` |
| Datos, READ y NOTIFY | `921b42f1-5f4c-4d7f-9d55-f8d8f8cfaf31` |
| MTU preferido | 185 |

La app reutiliza `@capacitor-community/bluetooth-le` 8.2.0. El plugin Android
solicita el MTU máximo durante `connect()`; después la app consulta y registra
el valor negociado. Un valor diferente de 185 no cancela por sí solo la
conexión.

## Orden de conexión

1. Inicializar BLE con `androidNeverForLocation`.
2. Comprobar permisos y Bluetooth activo.
3. Escanear por nombre y Service UUID.
4. Conectar y validar las tres características y sus propiedades.
5. Consultar el MTU negociado.
6. Suscribir confirmaciones.
7. Suscribir datos.
8. Enviar `TIME_SYNC:<epochUTC>:<offsetMinutos>`.
9. Esperar `TIME_SYNC_OK`.
10. Enviar `GET_STATUS`, esperar `STATUS_SENT` y recibir el payload `status`.
11. Enviar `SYNC_PENDING` y esperar `SYNC_STARTED`.
12. Cambiar a `ready` y procesar lecturas en vivo o almacenadas en la pulsera.

No se envían comandos antes de que ambas suscripciones estén activas. Estar
conectada físicamente no equivale a estar lista.

## Comandos

```text
TIME_SYNC:<epochUTC>:<offsetMinutos>
SUNSCREEN_APPLIED
GET_STATUS
SYNC_PENDING
ACK:<sequence>
DISMISS_ALERT:UV
DISMISS_ALERT:REAPPLY
DISPLAY:<mensaje>
CLEAR_STORAGE
```

`DISPLAY` permanece en la sección de desarrollo. `CLEAR_STORAGE` forma parte
del contrato, pero no está expuesto en la interfaz ni se envía en ejecución
normal. El firmware no admite un comando para solicitar una medición UV; la
medición manual se genera con el botón físico.

## Confirmaciones

```text
TIME_SYNC_OK
TIME_SYNC_INVALID
SUNSCREEN_APPLIED_OK
STATUS_SENT
SYNC_STARTED
ACK_OK
ACK_UNEXPECTED
ACK_BUFFER_EMPTY
ALERT_DISMISSED_OK
ALERT_NOT_ACTIVE
DISPLAY_OK
STORAGE_CLEARED
UNKNOWN_COMMAND
```

Las confirmaciones se parsean de forma centralizada y los comandos se
serializan. La resolución de WRITE, la confirmación textual y los payloads JSON
son canales distintos.

## Lectura UV

Ejemplo:

```json
{"t":"uv","b":123456789,"q":25,"ts":1786042200,"tv":1,"up":845000,"r":14766,"uv":6.42,"l":"ALTO","s":"PERIODIC"}
```

| Clave | Significado |
|---|---|
| `t` | Tipo `uv` |
| `b` | `bootId` del ESP32 |
| `q` | Secuencia |
| `ts` | Epoch UTC del dispositivo |
| `tv` | 1 si la hora es confiable; 0 si no |
| `up` | Uptime en milisegundos |
| `r` | Valor UV bruto |
| `uv` | Índice UV calculado por el firmware |
| `l` | `BAJO`, `MODERADO`, `ALTO`, `MUY ALTO` o `EXTREMO` |
| `s` | `STARTUP`, `PERIODIC`, `BUTTON` o `RAPID_CHANGE` |

La identidad persistida es `<bootId>:<sequence>`. `BUTTON` y `RAPID_CHANGE` son
lecturas UV reales y conservan su origen. `RAPID_CHANGE` actualiza Inicio,
genera la alerta correspondiente y forma parte del historial. Si `tv` es 0 se conserva `ts`, se marca
`timeValid: false` y se usa `receivedAt` para ordenar; no se presenta como hora
exacta del dispositivo.

## Batería

Ejemplo:

```json
{"t":"battery","p":18,"v":3.62,"low":1,"crit":0}
```

`p` se valida entre 0 y 100, `v` conserva el voltaje informado por el firmware
y `low`/`crit` aceptan únicamente 0 o 1. La app no inventa batería: al
desconectar o antes de recibir telemetría muestra un estado vacío.

## Persistencia y ACK

```text
NOTIFY de lectura
→ validar y deduplicar
→ guardar en localStorage por UID
→ volver a leer y verificar la escritura
→ publicar el nuevo estado a Home e Historial
→ enviar ACK:<sequence>
→ intentar sincronización remota
```

Una retransmisión con el mismo `<bootId>:<sequence>` no se inserta otra vez,
pero sí vuelve a recibir ACK después de comprobar que el registro existe. JSON
inválido o un fallo de almacenamiento no reciben ACK. La red no interviene en
esta confirmación.

## Estado

Ejemplo:

```json
{"t":"status","b":123456789,"q":25,"ts":1786042200,"tv":1,"uv":6.42,"l":"ALTO","spf":1,"tm":1,"rem":6480,"au":0,"ar":0,"buf":4,"lost":0,"fs":1}
```

`spf`, `tm`, `au`, `ar` y `fs` se convierten de 0/1 a booleanos. El estado
reconcilia el UV actual, el temporizador, las alertas activas y el número de
lecturas que aún guarda la pulsera. `lost > 0` y `fs === 0` se muestran como
advertencias comprensibles. Un `status` nunca se guarda como lectura histórica.

## Eventos

Ejemplo:

```json
{"t":"event","e":"sunscreen_applied","s":"WRISTBAND","b":123456789,"ts":1786042200,"tv":1,"up":925500,"uv":6.42,"rem":7200}
```

Eventos admitidos:

- `uv_alert_started` y `uv_alert_dismissed`;
- `reapply_alert_started` y `reapply_alert_dismissed`;
- `sunscreen_applied`.

Los orígenes admitidos son `WRISTBAND` y `APP`. La app deduplica por identidad
del evento y reconcilia una confirmación de aplicación con su evento APP para
no crear dos registros. El protocolo no permite descargar el historial SPIFFS
de eventos; solo se reciben eventos en vivo y `GET_STATUS` reconcilia el estado.

## Protector y alertas

`SUNSCREEN_APPLIED` solo se considera enviado a la pulsera después de
`SUNSCREEN_APPLIED_OK`. El evento ajusta el temporizador con `rem`; entre
eventos, el teléfono calcula localmente la cuenta regresiva. Si no hay conexión,
la app conserva un registro local claramente marcado como no enviado y nunca
lo reenvía automáticamente.

Las alertas se descartan con `DISMISS_ALERT:UV` o
`DISMISS_ALERT:REAPPLY`. La UI espera `ALERT_DISMISSED_OK`; también maneja
`ALERT_NOT_ACTIVE` sin afirmar que el comando tuvo un efecto nuevo.

## Reconexión y limpieza

La app recuerda el identificador del último dispositivo y reintenta con
esperas progresivas de 1, 3, 6, 15 y hasta 30 segundos entre intentos. Continúa
mientras no exista una desconexión manual. Cada reconexión vuelve a suscribir
ambas características y repite hora, estado y pendientes. Al desconectar se
cancelan escaneo, timeout, confirmación pendiente y NOTIFY para evitar listeners
duplicados.

Android mantiene el proceso de comunicación mediante un foreground service de
tipo `connectedDevice`. La notificación persistente se retira cuando la persona
desconecta HeliBand manualmente. No se usan ciclos artificiales para mantener la
aplicación viva.

## Simulación explícita

El modo normal usa BLE real:

```ts
useSimulatedHardware: false
```

Para revisar la interfaz sin pulsera, cambiar temporalmente a `true` en
`src/environments/environment.ts` y ejecutar `ionic serve`. El simulador
implementa la misma interfaz que el origen BLE y emite un estado y una lectura
deterministas; no usa números aleatorios ni modifica producción. Antes de
compilar el APK, devolver siempre la bandera a `false`.

## Limitaciones actuales

- La comunicación física sigue pendiente de probarse con Android y ESP32-C3.
- La persistencia local usa `localStorage` por UID; es durable entre reinicios,
  pero todavía no se ha migrado a una base nativa de mayor capacidad.
- Las reglas y la callable de clima deben desplegarse y comprobarse en el
  proyecto Firebase real.
- iOS no está implementado.
- No existe descarga histórica de eventos ni comando para cancelar el
  temporizador de la pulsera.
