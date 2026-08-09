# Estado actual de HeliBand

> **Última revisión documental:** 2026-08-08 — preparación segura del repositorio público  
> **Naturaleza de este archivo:** estado operativo del proyecto, no visión futura.

Este documento debe actualizarse después de cada implementación importante.

---

## Seguridad del repositorio público — 2026-08-08

- El remoto `arantzalolaa/heliband` ya existe y es público.
- Se revisaron el árbol de trabajo y los dos commits existentes sin encontrar
  claves privadas, cuentas de servicio, tokens de proveedores, keystores ni
  paquetes APK/AAB rastreados.
- La configuración web de Firebase permanece en `src/environments/`; identifica
  el proyecto pero no autoriza por sí sola el acceso a datos.
- Gemini y WeatherAPI continúan usando secretos de Cloud Functions mediante
  Secret Manager; sus valores no forman parte del repositorio.
- Firestore y Storage conservan reglas por UID, y las callable exigen
  Authentication y App Check.
- `.gitignore` y `android/.gitignore` bloquean archivos de entorno,
  credenciales administrativas, llaves de firma, certificados, configuración
  nativa de Firebase agregada accidentalmente y artefactos empaquetados.
- `npm run security:check` revisa todos los archivos que Git consideraría para
  un commit y falla si detecta nombres sensibles o patrones comunes de secretos.
- `.firebaserc` apunta únicamente al proyecto `heliband` para evitar despliegues
  accidentales a un alias ajeno.
- Los errores de red de WeatherAPI y Gemini ya no registran objetos externos
  completos que pudieran contener datos sensibles.

Validación local de esta revisión:

- `npm run security:check`: correcto; 384 archivos candidatos revisados sin
  secretos detectados;
- revisión separada de los dos commits existentes: sin patrones de credenciales
  privadas detectados;
- `npm run build`: correcto;
- `npm --prefix functions run build`: correcto;
- `npm audit --omit=dev`: cero vulnerabilidades en la aplicación;
- auditoría de Functions: siete avisos moderados transitivos de `uuid` sin una
  actualización compatible disponible en las versiones más recientes de
  Firebase Admin/Functions;
- auditoría completa: once avisos exclusivos del toolchain local, tres altos y
  ocho moderados; Angular CLI/Build ya usan el último parche 20 y Capacitor CLI
  el último parche 8, por lo que el resto exige una migración mayor;
- `npm run lint`: conserva 25 errores heredados de métodos de ciclo de vida
  vacíos en scaffolds no relacionados;
- conjunto publicable actual: 384 archivos, 9.77 MB en total y ningún archivo
  mayor de 1.47 MB.

Pendiente remoto antes de considerar cerrado el riesgo operativo:

- confirmar en Google Cloud que la clave cliente de Firebase está restringida
  únicamente a las APIs Firebase necesarias y no incluye Generative Language;
- confirmar que App Check está aplicado a Firestore, Storage, Authentication y
  las callable usadas por la aplicación;
- revisar o activar Secret scanning y Push protection en GitHub.

Consulta `docs/12-repository-security.md` antes de preparar cada publicación.

---

## 1. Resumen ejecutivo

HeliBand se encuentra en desarrollo activo.

La base técnica ya utiliza Ionic + Angular standalone, Capacitor, Firebase Authentication y Firestore. La autenticación y el registro han sido probados. El sistema visual global está definido. Perfil y la edición básica de cuenta tienen una implementación avanzada.

Inicio, Historial y Mi pulsera consumen el contrato BLE real y datos persistidos
localmente con una presentación orientada a hábitos. Las alertas se deduplican
y alimentan tanto el historial interno como Local Notifications. El esquema
remoto de lecturas, la subida automática y el clima por posición puntual están
implementados localmente. Falta configurar WeatherAPI, publicar reglas/Functions
y validar BLE, notificaciones, GPS y sincronización en el teléfono físico.

La implementación real debe comprobarse siempre en el repositorio local, ya que algunos cambios recientes fueron entregados como archivos para copiar y pegar y podrían no estar todavía reflejados en el repositorio remoto.

---

## 2. Funcionalmente confirmado

### 2.1 Base técnica

- [x] Proyecto Ionic creado.
- [x] Angular standalone.
- [x] Capacitor configurado como base móvil.
- [x] Firebase inicializado.
- [x] Firebase Authentication habilitado.
- [x] Firestore conectado.
- [x] Rutas principales y secundarias definidas.
- [x] Componentes compartidos creados.
- [x] Variables visuales globales definidas.
- [x] Fuentes Inter y Sora instaladas.
- [x] Assets de logo disponibles.

### 2.2 Autenticación

- [x] Registro con correo y contraseña.
- [x] Creación automática de `users/{uid}`.
- [x] Asignación de nombre al usuario.
- [x] Verificación de correo.
- [x] Inicio de sesión.
- [x] Recuperación de contraseña planteada dentro de su pantalla.
- [x] Cierre de sesión.
- [x] Guardia de autenticación existente para rutas privadas.

### 2.3 Sistema visual

- [x] Paleta de marca.
- [x] Variables de modo claro.
- [x] Variables de modo oscuro.
- [x] Escala UV.
- [x] Tokens de espaciado.
- [x] Radios.
- [x] Sombras.
- [x] Gradientes.
- [x] Estilos globales de página.
- [x] Botones globales.
- [x] Inputs globales.
- [x] Cards globales.
- [x] Chips y pills de estado.
- [x] Tarjeta UV y escala UV globales.

Assets conocidos:

```text
src/assets/images/heliband-symbol.png
src/assets/images/heliband-logo-stacked.png
src/assets/images/heliband-logo-horizontal.png
src/assets/images/heliband-pulsera.png
```

### 2.4 Perfil

Estado esperado según las decisiones más recientes:

- [x] Carga de nombre real.
- [x] Carga de correo.
- [x] Estado de verificación.
- [x] Foto de Storage con iniciales como fallback.
- [x] Botón editar dentro de la card del usuario.
- [x] Navegación a `/edit-profile`.
- [x] Fototipo orientativo con ajuste manual posterior.
- [x] Acceso a `/skin-analysis`.
- [x] FPS habitual visible.
- [x] Edición rápida de FPS desde Perfil.
- [x] Navegación a notificaciones.
- [x] Navegación a apariencia.
- [x] Navegación a ayuda y privacidad.
- [x] Confirmación antes de cerrar sesión.
- [x] Acciones de Fototipo y FPS recuperan su estado visual al terminar de guardar.
- [x] Card de usuario y controles de protección adaptados correctamente al modo oscuro.
- [x] Selectores emergentes de Fototipo y FPS con contraste completo en modo oscuro.

### 2.5 Editar perfil

- [x] Edición de nombre completo.
- [x] Validación de nombre.
- [x] Actualización de `displayName` en Authentication.
- [x] Actualización de `fullName` en Firestore.
- [x] Refresco del perfil después de guardar.
- [x] Correo visible como dato de solo lectura.
- [x] Cambio de contraseña con reautenticación.
- [x] Carga y reemplazo de foto de perfil en Storage.
- [x] Encabezado alineado con el botón de regreso y textos de cuenta refinados.

---

## 3. Parcialmente implementado

### 3.1 Editar perfil

Pendiente dentro de esta área:

- [ ] Cambio de correo.
- [ ] Reautenticación para cambiar correo.
- [ ] Verificación de la nueva dirección.
- [ ] Validar reglas desplegadas de Firestore y Storage en el proyecto real.

### 3.2 Skin Analysis

Estado local comprobado el 2026-08-04:

- [x] Ruta `/skin-analysis`.
- [x] Carpeta generada.
- [x] Ruta protegida con `authGuard`.
- [x] Introducción funcional y aviso no médico.
- [x] Cuestionario propuesto por pasos.
- [x] Una pregunta visible e indicador de progreso.
- [x] Validación por pregunta y borrador local conservado al reingresar.
- [x] Responsive, modo oscuro por tokens y accesibilidad básica.
- [x] Estados tipados y pantalla de resultado preparada.
- [x] Método de persistencia preparado en `UserProfileService`.
- [x] Análisis multimodal implementado con Gemini Developer API mediante una función callable segura.
- [x] Resultado Fototipo I–VI y ajuste manual.
- [x] App Check inicializado antes de Auth y token debug registrado en consola.
- [x] Firebase JS SDK unificado en 11.10.0 para AngularFire, App Check y Functions.
- [x] Login validado bajo `ionic serve` sin `appCheck/use-before-activation`.
- [x] Modelo visual configurado en `gemini-3.5-flash-lite`, estable,
  multimodal y disponible en Free Tier.
- [x] Función `analyzeSkin` preparada con Auth, App Check y secreto `GEMINI_API_KEY`.
- [x] Función `analyzeSkin` desplegada en `heliband`; Auth y App Check validados.
- [x] `GEMINI_API_KEY` versión 3 aceptada por Gemini; el cambio de
  `401 UNAUTHENTICATED` a una respuesta de modelo confirma que la credencial
  ya es válida.
- [ ] Desplegar la actualización a `gemini-3.5-flash-lite`; el modelo anterior
  responde `404 NOT_FOUND` porque dejó de estar disponible para usuarios
  nuevos.
- [ ] Ejecución real de Gemini Developer API validada con una fotografía.
- [ ] Persistencia validada contra reglas desplegadas de Firestore.
- [ ] Refresco de Perfil validado después de guardar un resultado real.
- [x] Repetición del análisis.
- [x] Estados de guardado y error preparados.

El flujo pasa de cuestionario a cámara, envía la imagen temporalmente a una
función autenticada que llama Gemini y permite confirmar o ajustar el resultado. No analiza
lesiones ni presenta el resultado como diagnóstico.

### 3.3 Pantallas principales

Las rutas existen para:

- Inicio;
- Historial;
- Mi pulsera;
- Perfil;
- detalle de exposición;
- detalle de alerta;
- emparejar pulsera;
- información de pulsera;
- notificaciones;
- apariencia;
- ayuda y privacidad.

No asumir que todas están funcionalmente terminadas. Inspeccionar cada carpeta antes de modificarla.

Inicio recibe la última lectura real, alertas y estado del protector desde
`Band`. Presenta índice UV y riesgo sin exponer el origen técnico, usa estados
de sincronización sin cantidades y puede enriquecer el icono y recomendación
con clima real sin cambiar su estructura visual.

Historial usa exclusivamente `UvData` y `Sunscreen`. Agrupa muestras cercanas,
ofrece variación UV y nivel de exposición, y deriva tiempos, hábitos, momentos
relevantes y sugerencias sin presentar mediciones manuales ni cantidades de
registros.

Mi pulsera inicia la búsqueda solo al tocar `Buscar`, valida el contrato BLE y
presenta tres estados simples. UUID, MTU, suscripciones y cantidades permanecen
en los servicios y logs, no en la interfaz de producto.

La Herramienta temporal BLE conserva `DISPLAY:<mensaje>` y `DISPLAY_OK`, usa la
misma conexión preparada, permanece separada de ACK y ya no duplica búsqueda,
estado, dispositivo o desconexión.

La confirmación de cierre de sesión reutiliza la superficie temática global y
mantiene contraste correcto en modo oscuro.

### 3.4 Tutorial

- [x] Ruta `/tutorial`.
- [ ] Contenido final.
- [ ] Flujo final.
- [ ] Estado de completado confirmado.

El tutorial está pospuesto y no debe bloquear el núcleo del proyecto.

---

## 4. Pendiente de desarrollar

### 4.1 Skin Analysis

- cuestionario final;
- opciones de respuesta;
- puntuación;
- cálculo Fototipo I–VI;
- resultado;
- guardado;
- fecha de análisis;
- actualización de Perfil.

### 4.2 BLE

- [x] plugin BLE compatible instalado y reutilizado;
- [x] plataforma Android y permisos BLE configurados;
- [x] escaneo, conexión, validación de características y doble NOTIFY;
- [x] hora, estado, pendientes, comandos serializados y ACK;
- [x] reconexión limitada y limpieza de listeners;
- [ ] validación con teléfono y pulsera físicos;

### 4.3 Contrato con firmware

- [x] nombre, servicio y tres características definitivas;
- [x] comandos y confirmaciones tipados;
- [x] payloads `uv`, `status` y `event`;
- [x] timestamps válidos o recibidos;
- [x] deduplicación `<bootId>:<sequence>`;
- [x] flujo de ACK aprobado;
- [x] batería real recibida mediante `t="battery"`;
- [ ] versión de firmware, todavía no expuesta por el contrato actual.

### 4.4 Datos offline

- [x] almacenamiento local por UID;
- [x] persistencia antes de ACK;
- [x] deduplicación y recuperación tras reinicio;
- [x] estado pendiente y conectividad real;
- [x] cola Firestore y reintento automático al volver la conexión;
- [ ] validar offline → online contra reglas desplegadas.

### 4.5 Lecturas UV

- [x] modelo local definitivo para el contrato actual;
- [x] niveles, origen, hora y estado de sincronización;
- [x] fuente BLE real y simulador explícito opcional;
- [x] subcolección Firestore y reglas locales por UID;
- [ ] política de retención remota;
- [ ] pantalla de detalle.

### 4.6 Inicio

- [x] UV real, categoría y escala;
- [x] recomendación preventiva;
- [x] estado real de conexión y última actualización;
- [x] alertas recibidas por BLE;
- [x] escenario offline y pendiente real;
- [x] saludo por hora y nombre del perfil;
- [x] historial visual de notificaciones;
- [x] contador y porcentaje del recordatorio de protector;
- [x] registro persistente de aplicaciones desde app o pulsera;
- [x] sincronización local con Historial;
- [x] riesgo UV con lenguaje amigable y sin origen técnico visible;
- [x] estados de sincronización sin cantidades;
- [x] aviso de reaplicación a consideración del usuario;
- [x] ubicación puntual y servicio WeatherAPI preparados sin alterar HTML/SCSS;
- [x] fallback sin clima inventado para permiso denegado, falta de red o error;
- [ ] desplegar la callable, configurar el secreto y probar clima real;
- [ ] variantes visibles de todos los estados de error y vacío.

### 4.7 Historial

- [x] selector Día/Semana/Mes con datos locales reales;
- [x] calendario funcional con fechas disponibles;
- [x] selector Variación UV / Nivel de exposición;
- [x] gráfica SVG y barras responsive con ayuda contextual;
- [x] agrupación de muestras cercanas;
- [x] métricas de tiempo únicamente entre lecturas continuas;
- [x] resumen de hábitos y momentos de mayor exposición;
- [x] sugerencia personalizada derivada de datos reales;
- [x] orígenes BUTTON y RAPID_CHANGE conservados internamente;
- [x] estado vacío y persistencia offline real;
- [x] subida Firestore implementada;
- [ ] reconciliación validada contra el proyecto desplegado.

### 4.8 Mi pulsera

- [x] dispositivo real con validación de contrato;
- [x] estados de producto Sin conectar/Conectando/Conectada;
- [x] última lectura recibida automáticamente;
- [x] reconexión limitada y desconexión con confirmación;
- [x] última conexión y estado de datos sin cantidades;
- [x] detalles técnicos ocultos en la interfaz de producto;
- [x] información y recomendaciones de uso separadas;
- [x] búsqueda manual, sin conexión al abrir el tab;
- [x] imagen `heliband-pulsera.png`;
- [x] batería real con porcentaje y estados bajo/crítico, además de vacío honesto;
- [x] integración BLE definitiva para lecturas UV;
- [x] persistencia del último dispositivo;
- [x] integración con datos locales reales;
- [ ] Pair Band funcional;
- [x] prueba BLE temporal para enviar texto a la OLED;
- [x] NOTIFY obligatorio antes de WRITE;
- [x] confirmación visible sin latencia ni controles técnicos duplicados;
- [ ] validación física de `DISPLAY_OK`.

### 4.9 Notificaciones

- [x] pantalla de preferencias y categorías;
- [x] solicitud de permiso en entornos compatibles;
- [x] persistencia en Firestore;
- [x] plugin oficial y canal Android;
- [x] mismo evento BLE para historial interno y aviso del sistema;
- [x] deduplicación por ID de evento;
- [x] categorías UV y reaplicación respetadas;
- [ ] funcionamiento físico validado con app visible y en segundo plano;
- [x] foreground service Android `connectedDevice` incorporado y enlazado a la
  sesión BLE;
- [ ] duración BLE y notificaciones validadas físicamente con la app suspendida.

### 4.10 Configuración y soporte

- [x] apariencia sistema/claro/oscuro;
- [x] persistencia local y remota de tema;
- [x] ayuda, resumen de privacidad y soporte por correo;
- textos legales;
- soporte;
- tutorial.

### 4.11 Foto de perfil

- [x] provider de Storage;
- [x] validación JPG/PNG/WebP y límite de 5 MB;
- [x] upload, reemplazo y eliminación del objeto anterior;
- [x] `photoUrl` y `photoStoragePath`;
- [ ] publicar y validar `storage.rules` en Firebase;
- [ ] compresión previa al upload.

---

## 5. Problemas técnicos conocidos

### 5.1 Incompatibilidad con `docData()`

Error observado:

```text
FirebaseError: Expected type '_Query', but it was: a custom _DocumentReference object
```

Solución aprobada:

- usar `getDoc()` para leer `users/{uid}`;
- mapear el resultado a `AppUser`;
- manejar documento inexistente;
- manejar error con `catchError()` o `try/catch` según el flujo.

No reintroducir la implementación anterior sin validar versiones e imports.

### 5.2 Posible diferencia entre código local y remoto

Algunos archivos recientes de Perfil y Editar perfil fueron entregados para copia manual. Codex debe:

1. abrir el código local;
2. compararlo con esta documentación;
3. informar diferencias;
4. evitar sobrescribir trabajo local más reciente.

### 5.3 Configuración remota pendiente

El código usa `users/{uid}/uvReadings/{bootId:sequence}` y `firestore.rules`
contiene validación por UID, campos cerrados y tipos. La callable de clima usa
el secreto `WEATHER_API_KEY`. Ninguno de estos cambios se publicó desde esta
tarea: deben desplegarse y probarse contra Firebase y WeatherAPI reales.

### 5.4 Validación del repositorio

- `npm run build`: correcto; conserva advertencias heredadas de imports sin usar.
- `npm run lint`: Mi pulsera, Historial y los archivos de Perfil modificados no
  aportan errores; quedan 26 errores preexistentes en autenticación, páginas pendientes
  y componentes scaffold.
- pruebas específicas actuales: 32 correctas para protocolo, batería,
  notificaciones, BLE, sincronización, persistencia, Inicio y Mi pulsera.
- suite completa: 77 pruebas correctas y 31 fallos heredados por componentes
  standalone declarados como NgModule o providers ausentes en specs antiguos.
- revisión local en navegador: Login carga sin errores de consola; las rutas
  privadas no se inspeccionaron visualmente porque no había una sesión activa.
- Functions: TypeScript compila `analyzeSkin` y `getCurrentWeather`.
- reglas: el emulador de Firestore no logró iniciar dentro del límite de dos
  minutos; no se publicaron reglas.
- plataforma Android: Capacitor sincroniza ocho plugins, incluidos BLE 8.2.0,
  Network 8.0.1, Geolocation 8.2.1 y Local Notifications 8.2.1;
  `assembleDebug` compila el APK. El APK actualizado se instaló correctamente
  conservando los datos de la aplicación; la validación física del nuevo
  contrato con la pulsera sigue pendiente.

---

## 6. Decisiones recientes que afectan el estado actual

- Se descartó una pantalla `protection-settings` exclusiva para FPS.
- FPS se modifica directamente en Perfil.
- Skin Analysis propone el fototipo y la usuaria puede ajustarlo después.
- Editar perfil incluye nombre, foto y contraseña; el correo sigue read-only.
- Correo no se modifica todavía.
- Storage se limita a fotografía de perfil.
- Mi pulsera no se duplica dentro de Perfil.
- Notificaciones no se duplican en el header de Perfil.

---

## 7. Diferencias conocidas entre visión y código

Las siguientes funciones forman parte del producto, pero no deben asumirse como implementadas:

- despliegue y validación real de la subida Firestore de lecturas UV;
- clave y despliegue de WeatherAPI;
- comportamiento BLE y notificaciones Android con la app suspendida;
- análisis de piel validado en el proyecto Firebase real;
- Pair Band y Band Information completos.

---

## 8. Próximo paso recomendado

### Tarea inmediata

Probar el contrato BLE completo en un teléfono Android y la HeliBand real.

### Orden recomendado

1. Configurar `WEATHER_API_KEY` y desplegar la callable y reglas.
2. Validar búsqueda, doble NOTIFY, hora y estado.
3. Validar lecturas STARTUP, PERIODIC, BUTTON y RAPID_CHANGE con ACK.
4. Validar protector, alertas y notificaciones con app visible/segundo plano.
5. Validar permiso GPS concedido/denegado y clima real.
6. Probar la subida offline → online y el porcentaje general.

Consulta `tasks/CURRENT.md` para criterios de aceptación completos.

---

## 9. Última tarea completada documentada

Alineaciones puntuales de Historial y prueba de pantalla BLE simplificada.
Firestore, GPS y WeatherAPI quedaron implementados localmente sin rediseñar
Inicio. Build web, Functions, 22 pruebas y APK son correctos. Permanecen
pendientes el despliegue y la validación física/remota.

## Actualización funcional BLE y conectividad — 2026-08-07

La aplicación acepta `RAPID_CHANGE` como lectura histórica, actualiza Inicio
antes del siguiente periodo y confirma después de persistir. El contrato añade
batería real, reconexión progresiva continua, foreground service Android,
recuperación dinámica de red, `Recordarme`, persistencia de alertas leídas y
recomendaciones UV variables. El diseño general no fue modificado.

La implementación compila en web y Android. Las pruebas físicas con el firmware
actual, la app suspendida y el cambio real entre redes siguen siendo necesarias
antes de declarar garantizado el comportamiento de radio en todos los teléfonos.

## Cierre UI/UX de safe areas y formularios — 2026-08-07

La capa global de UI utiliza ahora los insets CSS proporcionados por Capacitor
SystemBars. Todos los toasts creados por la aplicación se anclan debajo de la
safe area superior, conservan autocierre y ofrecen una X accesible. Android
mantiene `StatusBar.overlaysWebView: false` como compatibilidad para versiones
donde el sistema todavía permite controlar la superposición.

Autenticación dispone de variantes oscuras del logo apilado y horizontal; solo
la palabra `Heli` cambia a blanco y el arcoíris se conserva. Registro y la barra
de tabs dejaron de depender de superficies claras fijas. Los formularios usan
`Keyboard.resize: body`, avance por `Siguiente`, acciones `Listo`/`Enviar`,
scroll condicionado al área realmente visible y cierre del teclado al tocar
fuera. Soporte muestra errores debajo del asunto o mensaje correspondiente.

Validación actual: build web, sincronización Capacitor y APK debug correctos.
Login, Registro y Recuperación fueron revisados en navegador móvil sin overflow
horizontal ni errores de consola. Karma no inició por un cierre del proceso GPU
de Chrome antes de ejecutar pruebas. Lint conserva 25 errores heredados en
scaffolds fuera del alcance. BLE, Firestore, autenticación y lógica funcional no
fueron modificados en este cierre.

## Identidad del APK Android — 2026-08-07

El nombre visible de la aplicación es `HeliBand` en Capacitor, Android y el
título web. La imagen aprobada se conserva en `resources/icon-source.png`; una
versión normalizada con transparencia vive en `resources/icon.png`. Android
incluye iconos legacy para las cinco densidades, foreground adaptable dentro de
la zona segura y fondo crema. El splash predeterminado de Capacitor fue
reemplazado por una composición HeliBand para vertical, horizontal y todas las
densidades existentes.

El APK debug compila, declara la etiqueta `HeliBand`, usa `versionCode 1` y
`versionName 1.0`, y está firmado con Android Debug. La identidad Android ya es
permanente: Capacitor, Gradle y las clases Java utilizan `com.heliband.app`.
Esto permite instalar HeliBand como una aplicación independiente de proyectos
Ionic que todavía usen `io.ionic.starter`.

El cambio de paquete crea almacenamiento local separado en Android: la sesión,
los permisos y los datos locales de una instalación anterior no se migran. La
configuración web de Firebase no cambió; en una instalación debug nueva, App
Check puede emitir un token de depuración diferente que debe registrarse si la
protección está aplicada. Para Play Store todavía se requiere un keystore de
release propio.
