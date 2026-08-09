# Tarea actual — preparación segura del repositorio para GitHub

> **Estado:** endurecimiento local completado; verificaciones remotas pendientes  
> **Fecha:** 2026-08-08  
> **Plataforma:** repositorio público y Android

## Objetivo actual

Preparar el árbol local para publicar todos los cambios funcionales sin incluir
credenciales, secretos, llaves de firma, configuraciones locales ni artefactos
generados, y dejar una comprobación reproducible antes de cada commit.

## Implementado para GitHub

- revisión del árbol de trabajo y de los dos commits existentes;
- confirmación de que el remoto existente ya es público;
- reglas de ignore ampliadas para archivos de entorno, credenciales Firebase
  administrativas, keystores, certificados, configuración nativa accidental,
  logs, builds, APK y AAB;
- alias Firebase ajeno eliminado de `.firebaserc`;
- valores de `GEMINI_API_KEY` y `WEATHER_API_KEY` ausentes del repositorio y
  conservados mediante Secret Manager;
- registro de errores externos reducido a su tipo para no filtrar datos del
  proveedor;
- comando `npm run security:check` agregado como control previo a commit/push;
- guía operativa en `docs/12-repository-security.md`.

## Validación actual

- `npm run security:check`: correcto; 384 archivos candidatos sin secretos;
- historial local completo: dos commits revisados sin credenciales privadas;
- `npm run build`: correcto;
- `npm --prefix functions run build`: correcto;
- `npm audit --omit=dev`: cero vulnerabilidades de producción en la aplicación;
- Functions: siete avisos moderados transitivos sin actualización compatible en
  las versiones más recientes de Firebase Admin/Functions;
- toolchain local: once avisos (tres altos y ocho moderados) después de actualizar
  Angular CLI/Build al último parche 20; resolverlos exige migraciones mayores;
- `npm run lint`: falla por 25 métodos de ciclo de vida vacíos heredados en
  scaffolds no relacionados con esta revisión;
- tamaño candidato para GitHub: 9.77 MB; archivo mayor: 1.47 MB.

## Pendiente remoto

- comprobar restricciones de la clave web de Firebase en Google Cloud;
- comprobar enforcement de App Check en los productos desplegados;
- revisar o activar Secret scanning y Push protection en GitHub;
- crear el commit y hacer push únicamente cuando la usuaria lo solicite o lo
  realice directamente.

---

## Contexto previo — identidad única del APK Android

> **Estado:** nombre, icono, splash e identificador único completados; publicación firmada pendiente  
> **Fecha:** 2026-08-07  
> **Plataforma:** Android

## Objetivo de empaquetado actual

Sustituir por completo la identidad provisional de Ionic por HeliBand en el
paquete Android sin alterar Firebase, BLE ni la lógica funcional existente.

## Implementado en el APK

- nombre visible `HeliBand` en Capacitor, Android y el título web;
- imagen aprobada guardada como fuente dentro de `resources/`;
- iconos legacy mdpi, hdpi, xhdpi, xxhdpi y xxxhdpi;
- foreground adaptable con margen de seguridad para las máscaras de Android;
- esquinas negras de la imagen original sustituidas por transparencia;
- fondo adaptable crema `#FFF9F3`;
- splash Android renovado en todas las densidades y orientaciones;
- script reproducible `scripts/generate-android-icon.ps1`;
- `appId`, `applicationId`, `namespace` y paquetes Java migrados a
  `com.heliband.app` para evitar colisiones con otras aplicaciones Ionic.

## Validación de empaquetado

- `npm run build`: correcto;
- `npx cap sync android`: correcto;
- `android/gradlew assembleDebug`: correcto;
- manifiesto del APK: paquete `com.heliband.app`, actividad
  `com.heliband.app.MainActivity`, etiqueta `HeliBand`, icono `ic_launcher` y
  versión 1.0;
- firma APK: certificado Android Debug válido;
- SHA-256 del APK: `1C6B38CB79311434001444ED9BC3794800EA940E6CEA2C00174D0D4F300BFDE1`;
- teléfono no disponible por ADB durante esta revisión, por lo que la apariencia
  final del launcher todavía debe confirmarse físicamente.

## Pendiente antes de publicar

- validar en teléfono la instalación independiente, el inicio de sesión, los
  permisos, BLE y App Check con el nuevo almacenamiento local;
- crear y respaldar un keystore de release;
- configurar firma release y generar un APK/AAB firmado;
- completar pruebas físicas y los pendientes funcionales/remotos ya documentados.

---

## Contexto previo — cierre UI/UX, safe areas y formularios

> **Estado:** implementación, build web, sincronización y build Android completados; validación física pendiente  
> **Fecha:** 2026-08-07  
> **Pantallas:** autenticación, formularios de Perfil y capas globales

## Objetivo UI/UX actual

Cerrar la revisión visual solicitada sin modificar BLE, Firestore,
autenticación ni la lógica de negocio: respetar la barra de estado en todos los
toasts, conservar la marca en modo oscuro, mejorar el comportamiento del
teclado y corregir contrastes o espacios evidentes.

## Implementado en la revisión UI/UX

- ancla global de safe area para todos los toasts superiores, con cierre por X
  y autocierre;
- `SystemBars` configurado para insets CSS y `StatusBar` sin superposición en
  plataformas Android donde todavía se permite;
- variables centrales para safe areas, reutilizadas por pantallas y tabs;
- variantes oscuras del logo apilado y horizontal: solo `Heli` cambia a blanco
  y se conserva el arcoíris original;
- correcciones de contraste en Registro y barra de tabs;
- avance real con `Siguiente`, envío con `Listo`/`Enviar`, cierre de teclado al
  tocar fuera y scroll únicamente cuando el campo queda fuera del área visible;
- errores de asunto y mensaje de soporte colocados junto al campo correspondiente;
- limpieza de imports sin uso en autenticación y navegación afectados.

## Validación UI/UX actual

- `npm run build`: correcto, sin advertencias Angular;
- `npx cap sync android`: correcto;
- `android/gradlew assembleDebug`: correcto;
- navegador integrado a 390 × 844 y 360 × 640: Login, Registro y Recuperación
  sin desbordamiento horizontal ni errores de consola;
- modo oscuro: logos correctos y formularios públicos legibles;
- teclado web: `Siguiente` desplaza el foco de nombre a correo en Registro;
- `npm run lint`: quedan 25 errores heredados en scaffolds no relacionados;
- pruebas Karma dirigidas: no iniciaron porque Chrome/ChromeHeadless falló en el
  proceso GPU del entorno antes de cargar la suite.

## Validación física pendiente de UI/UX

- confirmar en el teléfono Android que el toast queda debajo de la barra del
  sistema en los distintos tamaños/densidades;
- recorrer los formularios privados con el teclado nativo abierto;
- comprobar ambas orientaciones y el comportamiento con tamaño de fuente grande.

---

## Contexto previo vigente — BLE continuo, recuperación de red y telemetría real

> **Estado:** implementación y compilación local completadas; validación física y despliegue remoto pendientes  
> **Fecha:** 2026-08-07  
> **Pantallas:** Login, Inicio y Mi pulsera

## Objetivo

Adaptar la aplicación al firmware que entrega `RAPID_CHANGE` y batería,
mantener la sesión BLE en segundo plano mediante un foreground service,
recuperar red y sesión sin reiniciar la app y conservar el flujo offline,
Firestore, clima y protector existentes sin rediseñar las pantallas.

## Implementado

- `STARTUP`, `PERIODIC`, `BUTTON` y `RAPID_CHANGE` usan el mismo flujo durable;
- `RAPID_CHANGE` actualiza Inicio, se guarda en historial/local, queda pendiente
  para Firestore, genera la alerta y recibe ACK después de persistirse;
- batería `t="battery"` con porcentaje, voltaje y estados bajo/crítico;
- batería visible solo cuando existe telemetría válida y conexión lista;
- handshake con suscripciones, hora, `GET_STATUS` y `SYNC_PENDING` en conexión y
  reconexión;
- reconexión automática progresiva mientras exista una pulsera recordada y la
  desconexión no haya sido manual;
- foreground service Android `connectedDevice` ligado a la sesión BLE;
- notificación persistente discreta durante la conexión;
- alertas UV humanas y recomendaciones variables por categoría;
- estado leído/no leído de alertas persistido localmente;
- `Recordarme` elige persistencia local o de sesión sin almacenar contraseña;
- `@capacitor/network` observa cambios de transporte y valida acceso real;
- puente nativo renueva la ruta de red del WebView al cambiar Wi‑Fi/datos;
- login permite reintentar sin cerrar la app;
- Sync reacciona a la recuperación de internet y WeatherAPI vuelve a consultar
  tras estados offline/error;
- protector desde la app exige conexión lista y se reconcilia mediante comando,
  evento o estado;
- sin conexión BLE no se presenta `00:00:00` como temporizador real.

## Validaciones completadas

- `npm run build`: correcto;
- 32 pruebas dirigidas de BLE, protocolo, batería, ACK, notificaciones,
  persistencia, sincronización, Inicio y Mi pulsera: correctas;
- suite completa: 77 correctas y 31 fallos heredados de configuración en specs;
- `npx cap sync android`: correcto; detecta ocho plugins;
- `android/gradlew assembleDebug`: correcto;
- APK generado en `android/app/build/outputs/apk/debug/app-debug.apk` e instalado
  en el teléfono conectado sin borrar sus datos.

## Validaciones pendientes

- probar `RAPID_CHANGE`, batería y vaciado SPIFFS con el firmware físico actual;
- dejar la app en segundo plano y apagar pantalla para validar duración real BLE;
- provocar desconexión y confirmar reconexión prolongada;
- validar notificaciones con app visible, en segundo plano y suspendida;
- probar Wi‑Fi sin internet → hotspot/datos sin reiniciar;
- desplegar y probar `firestore.rules` y `getCurrentWeather` en Firebase;
- probar ubicación concedida, denegada y GPS apagado;
- `npm run lint` conserva 26 errores heredados en scaffolds no relacionados.

## Configuración remota necesaria

1. Confirmar `WEATHER_API_KEY` en Secret Manager.
2. Desplegar `getCurrentWeather`.
3. Desplegar `firestore.rules`, que ya admite `RAPID_CHANGE`.

## Pendientes de producto

- retención y borrado remoto de lecturas;
- almacenamiento local nativo si el volumen supera `localStorage`;
- validación física de servicio en primer plano según las políticas de energía
  del teléfono utilizado;
- iOS continúa fuera del alcance actual.
