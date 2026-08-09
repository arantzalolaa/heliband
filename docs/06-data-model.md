# Modelo de datos de HeliBand

## 1. Backend actual

Firebase Authentication, Firestore y Storage.

---

## 2. Perfil

Ruta:

```text
users/{uid}
```

Modelo observado:

```ts
export interface AppUser {
  uid: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  photoUrl: string | null;
  photoStoragePath: string | null;
  onboardingCompleted: boolean;
  skinType: SkinType | null;
  skinAnalysisCompleted: boolean;
  skinAnalysisUpdatedAt?: unknown;
  skinTypeSource?: 'analysis' | 'manual';
  habitualSpf: number | null;
  notificationPreferences: NotificationPreferences;
  themePreference: 'system' | 'light' | 'dark';
  createdAt?: unknown;
  updatedAt?: unknown;
}
```

---

## 3. Campos

| Campo | Tipo | Estado | Descripción |
|---|---|---|---|
| `uid` | string | Implementado | UID de Auth |
| `fullName` | string | Implementado | Nombre |
| `email` | string | Implementado | Correo |
| `emailVerified` | boolean | Implementado | Verificación |
| `photoUrl` | string/null | Implementado | URL de foto de perfil |
| `photoStoragePath` | string/null | Implementado | Objeto que debe eliminarse al reemplazar la foto |
| `onboardingCompleted` | boolean | Implementado | Tutorial |
| `skinType` | `I`–`VI`/null | Implementado en modelo | Resultado orientativo |
| `skinAnalysisCompleted` | boolean | Implementado en modelo | Indica si existe un resultado guardado |
| `skinAnalysisUpdatedAt` | timestamp/null | Implementado en modelo | Fecha remota del análisis |
| `skinTypeSource` | `analysis`/`manual` | Implementado | Origen del resultado vigente |
| `habitualSpf` | number/null | Implementado | FPS |
| `notificationPreferences` | map | Implementado | Activación y categorías de alertas |
| `themePreference` | string | Implementado | Sistema, claro u oscuro |
| `createdAt` | timestamp | Implementado/esperado | Creación |
| `updatedAt` | timestamp | Implementado/esperado | Actualización |

Los perfiles nuevos se crean con `skinAnalysisCompleted: false` y
`skinAnalysisUpdatedAt: null`. Los perfiles anteriores reciben esos valores
como fallback durante la lectura.

No se guardan respuestas ni puntuación en Firestore. El borrador del
cuestionario es local y la foto del análisis no se conserva. Solo se guarda el
fototipo confirmado, su origen y la fecha remota.

---

## 4. Valores de FPS

Valores aprobados:

```text
15, 30, 50, 70, 100
```

`null` se conserva para cuentas nuevas o antiguas que aún no lo hayan
configurado. Después de la primera selección, la interfaz no permite volver a
`null` porque el dato se considera esencial.

No almacenar `"50+"` si el tipo es number.

---

## 5. Entidades conceptuales

Se definieron:

- usuarios;
- lecturas UV;
- recomendaciones;
- alertas;
- sesiones de protector;
- sincronización;
- personalización;
- configuración de pulsera.

`users` y la subcolección privada de lecturas UV están confirmadas en el código
local. Las reglas todavía deben publicarse y validarse en el proyecto real.

---

## 6. Lecturas UV

Modelo local implementado:

```ts
export interface UvReading {
  id: string;
  deviceRecordId: string;
  bootId: number;
  sequence: number;
  uvIndex: number;
  rawValue: number;
  level: UvLevel;
  measuredAt: Date;
  receivedAt: Date;
  deviceTimestampSeconds: number;
  timeValid: boolean;
  uptimeMs: number;
  origin: 'STARTUP' | 'PERIODIC' | 'BUTTON' | 'RAPID_CHANGE';
  source: 'band' | 'simulated';
  syncStatus: SyncStatus;
}
```

`deviceRecordId` e `id` se construyen como `<bootId>:<sequence>`. Si la hora
del firmware no es válida, `deviceTimestampSeconds` se conserva y
`measuredAt` toma `receivedAt` sin presentarse como hora exacta.

La persistencia local se guarda por UID bajo una versión de clave. Las fechas
se serializan como ISO y se restauran como `Date`. La escritura se vuelve a
leer y verificar antes de permitir el ACK.

Ruta remota aprobada:

```text
users/{uid}/uvReadings/{bootId:sequence}
```

Cada documento conserva `id`, `deviceRecordId`, `bootId`, `sequence`,
`uvIndex`, `rawValue`, `level`, `measuredAt`, `receivedAt`,
`deviceTimestampSeconds`, `timeValid`, `uptimeMs`, `origin`, `source` y
`syncedAt`. La identidad del documento vuelve idempotente cada reintento. Las
reglas limitan acceso al UID autenticado, cierran las llaves y validan tipos,
rangos y enumeraciones.

---

## 7. Alertas

Posibles tipos:

- UV elevado;
- reaplicación;
- desconexión;
- sincronización pendiente.

La colección remota de alertas continúa pendiente; el modelo local ya está definido.

El historial local de alertas conserva `id`, tipo, título, mensaje,
`createdAt` y `readAt`. Las alertas antiguas sin `readAt` se consideran no
leídas una sola vez y, al abrir el panel, la fecha de lectura se persiste para
que la burbuja no reaparezca en la siguiente sesión.

---

## 8. Sesiones de protector

Representan aplicación o reaplicación.

Lógica:

- recordatorio general 2 horas;
- agua/sudor/toalla adelantan;
- FPS no extiende.

Campos pendientes.

---

## 9. Pulsera

Debe relacionar usuario y dispositivo.

Posibles datos solo si firmware los expone:

- deviceId;
- nombre;
- firmware;
- batería;
- última conexión;
- última sincronización.

No inventarlos.

---

## 10. Relaciones conceptuales

```text
User 1 ── N UVReadings
User 1 ── N Alerts
User 1 ── N SunscreenSessions
User 1 ── 1 Personalization
User 1 ── 0..N BandConfigurations
Band 1 ── N UVReadings
```

Las lecturas UV usan una subcolección del usuario. Las demás entidades siguen
sin ruta remota aprobada.

---

## 11. Procesos

### Registro

1. Auth.
2. displayName.
3. `users/{uid}`.
4. verificación.

### Login

1. autenticar;
2. revisar verificación;
3. actualizar documento;
4. navegar.

### Editar nombre

1. validar;
2. actualizar Auth;
3. actualizar Firestore;
4. timestamp;
5. refrescar.

### Cambiar FPS

1. selector;
2. validar;
3. actualizar;
4. timestamp;
5. refrescar;
6. toast.

### Skin Analysis

1. responder;
2. calcular;
3. mostrar;
4. guardar;
5. timestamp;
6. refrescar.

### Lectura UV

1. recibir BLE;
2. validar;
3. crear `<bootId>:<sequence>`;
4. deduplicar;
5. guardar y verificar localmente;
6. actualizar estado y pantallas;
7. enviar `ACK:<sequence>`;
8. intentar sincronización remota sin bloquear el ACK.

---

## 12. Seguridad

Principios:

- usuario solo accede a datos propios;
- UID de Auth;
- reglas por colección;
- validar tipos;
- limitar campos;
- no contraseñas;
- datos personales protegidos;
- respuestas de análisis solo si son necesarias.

---

## 13. Offline

Estado implementado:

- `localStorage` persistente por UID para lecturas y protector;
- estado `pending` por lectura;
- deduplicación antes de insertar;
- recuperación al crear los servicios después de reiniciar;
- Home e Historial consumen datos locales sin red;
- la conexión a internet se observa con eventos `online` y `offline`.

`Sync` sube documentos pendientes cuando existe usuario y red, marca cada
lectura como sincronizada solo después de `setDoc()` y reintenta al recibir una
nueva lectura, restaurarse la sesión o volver el evento `online`. La interfaz
muestra estados generales y porcentaje, nunca cantidades. Las reglas aún deben
desplegarse. También puede evaluarse una base local nativa si el volumen real
supera lo adecuado para `localStorage`.

---

## 14. Migraciones

Cuando se añadan campos:

- mantener null/default;
- no romper usuarios existentes;
- leer campos faltantes con fallback;
- actualizar reglas;
- actualizar modelo;
- actualizar servicio;
- documentar.

---

## 15. Preguntas abiertas

- retención;
- agregaciones;
- respuestas Skin Analysis;
- política de reintentos y reconciliación de nube;
- almacenamiento local nativo de mayor capacidad;
- borrado de cuenta;
- exportación.
