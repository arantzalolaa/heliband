# Hardware, BLE y sincronización

## 1. Hardware

- ESP32-C3 SuperMini;
- LTR390;
- MPU6050;
- OLED 0.96";
- motor de vibración;
- botón físico.

## 2. Responsabilidades

La pulsera mide UV, calcula el índice, muestra información mínima, genera
eventos, conserva lecturas pendientes en SPIFFS y se comunica por BLE. No
administra cuentas ni habla directamente con Firestore.

La app gestiona permisos, conexión, validación, persistencia local, ACK,
presentación, historial, alertas, protector y posterior sincronización remota.
El teléfono es el puente a internet.

```text
LTR390 → ESP32-C3 → BLE → app → almacenamiento local → Firestore
```

La lectura de muñeca representa radiación ambiental, no dosis corporal exacta.
El MPU6050 no se usa para pasos.

## 3. Contrato BLE aprobado

El contrato definitivo fue proporcionado el 2026-08-06 y está documentado con
todos sus payloads en `docs/hardware/ble-production-contract.md`.

Resumen:

- nombre: `HeliBand`;
- servicio: `c487cba4-1ca3-4819-bd47-f3d4725b77c6`;
- comandos: `af55e0cc-add3-4490-9dfe-dfee6b18ff91`;
- confirmaciones: `baf70869-c33a-45ff-a886-38e860b2a5de`;
- datos: `921b42f1-5f4c-4d7f-9d55-f8d8f8cfaf31`;
- MTU preferido: 185;
- formato: comandos y confirmaciones UTF-8, datos JSON compacto UTF-8.

La app usa `@capacitor-community/bluetooth-le` 8.2.0 y Android/Capacitor 8.
No usa Web Bluetooth ni una segunda librería.

## 4. Conexión

Estados tipados:

```text
idle
initializing
permissionRequired
permissionDenied
bluetoothUnavailable
scanning
deviceFound
connecting
subscribing
syncingTime
loadingStatus
syncingPending
ready
disconnecting
disconnected
reconnecting
error
```

Solo `ready` habilita acciones que dependen de la pulsera. El handshake
suscribe confirmaciones y datos antes de escribir, sincroniza la hora, solicita
estado e inicia la entrega de pendientes.

En Android BLE se inicializa con `androidNeverForLocation: true`; el escaneo no
usa resultados para inferir ubicación. La aplicación sí solicita ubicación de
forma separada y puntual para WeatherAPI. El plugin solicita el MTU durante la
conexión y la app registra el negociado.

## 5. Recepción y validación

El parser central valida:

- máximo 2048 bytes por notificación;
- UTF-8 válido;
- JSON válido y objeto;
- tipo `uv`, `status` o `event`;
- enteros seguros, números finitos y rangos;
- flags estrictos 0/1;
- niveles, orígenes y eventos cerrados.

Los mensajes desconocidos se registran y se ignoran sin romper el stream.
`TextEncoder` y `TextDecoder` centralizan la codificación.

## 6. Lecturas, fechas y deduplicación

Las lecturas se identifican por `<bootId>:<sequence>` y guardan ambos valores.
`STARTUP`, `PERIODIC`, `BUTTON` y `RAPID_CHANGE` son lecturas históricas reales.
`RAPID_CHANGE` se emite solo ante un cambio relevante y actualiza Inicio y las
alertas sin esperar el periodo de dos minutos. Si `tv` es 0,
se conserva el timestamp no confiable, se marca `timeValid: false` y se usa la
hora de recepción del teléfono para presentación y orden.

No se generan lecturas faltantes, promedios artificiales ni mediciones desde la
app.

## 7. Regla de ACK y operación offline

La app responde `ACK:<sequence>` únicamente después de guardar y verificar la
lectura en el almacenamiento local. Una retransmisión ya persistida recibe ACK
otra vez. Un payload inválido o una escritura local fallida no recibe ACK.

La falta de internet no impide recibir, persistir, mostrar, graficar o confirmar
una lectura. Los registros permanecen `pending` y `Sync` los sube cuando vuelve
la conexión, sin retrasar el ACK.

## 8. Protector y alertas

El recordatorio general es de 7200 segundos y no cambia según el FPS. La app
envía `SUNSCREEN_APPLIED`, espera confirmación y reconcilia el evento. La
pulsera puede originar el mismo evento con `WRISTBAND`. La cuenta regresiva se
calcula localmente y se corrige con estado o eventos.

Las alertas UV y de reaplicación se integran con el historial local de avisos y
se deduplican por ID de evento. Ese mismo evento puede emitir una Local
Notification cuando el permiso general y su categoría están habilitados. Los
comandos de descarte esperan confirmación antes de cambiar el estado visible.

Android usa el canal `heliband-alerts` mediante
`@capacitor/local-notifications` 8.2.1. Esto no garantiza por sí solo que
Android mantenga BLE activo cuando la aplicación está suspendida; ese
comportamiento requiere validación física.

## 9. Reconexión

Se recuerda el último dispositivo y se reintenta con esperas progresivas de 1,
3, 6, 15 y hasta 30 segundos mientras no exista una desconexión manual. Las
suscripciones se limpian y se crean de nuevo en cada conexión. Android usa un
foreground service `connectedDevice` durante la sesión lista.

## Batería

El mensaje `battery` conserva porcentaje `p`, voltaje `v`, batería baja `low`
y crítica `crit`. La app muestra el porcentaje real y elimina el dato visible
al desconectar; no existe un valor simulado permanente.

## 10. Simulación

La fuente normal es BLE real. Para desarrollo sin hardware puede activarse
`useSimulatedHardware: true` solo en `environment.ts`. El simulador usa la
misma interfaz de datos y es determinista. Producción permanece en `false`.

## 11. Sincronización remota

La arquitectura está separada:

```text
Bluetooth: transporte y protocolo
UvData/Sunscreen: persistencia y deduplicación local
Band: orquestación y estado de dominio
Sync: conectividad y futura subida
UI: presentación
```

Firestore usa `users/{uid}/uvReadings/{bootId:sequence}`. `Sync` escribe de
forma idempotente, conserva progreso general y marca localmente cada lectura
solo después de una escritura remota correcta. `firestore.rules` autoriza
exclusivamente al UID propietario y valida campos; su despliegue y la prueba
offline → online contra el proyecto real continúan pendientes.

## 12. Pruebas físicas pendientes

La web y las pruebas unitarias no validan radio BLE. Debe probarse en Android:

- permisos y Bluetooth apagado;
- escaneo, conexión y dos NOTIFY;
- `TIME_SYNC_OK`, estado y pendientes;
- lectura inicial, periódica y por botón;
- persistencia antes de ACK;
- protector desde app y pulsera;
- alertas y descarte;
- desconexión, reinicio y reconexión;
- operación sin internet;
- `lost > 0` y `fs === 0` cuando puedan provocarse de forma segura.
