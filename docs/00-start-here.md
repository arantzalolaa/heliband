# Empezar aquí — HeliBand

Este documento ofrece el contexto mínimo necesario para que un agente nuevo entienda el proyecto antes de abrir o modificar código.

---

## 1. Qué es HeliBand

HeliBand es un sistema formado por:

- una pulsera física;
- una aplicación móvil;
- almacenamiento local temporal;
- sincronización con Firebase.

La pulsera mide radiación UV ambiental y comunica información al teléfono mediante BLE. La aplicación interpreta, presenta, almacena y sincroniza esos datos, además de administrar perfil, historial, alertas, recordatorios y configuración.

Flujo conceptual:

```text
Pulsera HeliBand
    ↓ BLE
Aplicación móvil
    ↓
Almacenamiento local temporal
    ↓ Internet disponible
Firebase / Firestore
    ↓
Historial, gráficas, alertas y configuración
```

---

## 2. Problema que resuelve

HeliBand ayuda a que el usuario:

- conozca el nivel UV ambiental;
- reciba alertas comprensibles;
- recuerde reaplicar protector solar;
- consulte exposición e historial;
- mantenga datos personales de protección;
- use una pulsera conectada sin enfrentarse a términos técnicos.

La aplicación debe orientar sin presentarse como herramienta médica.

---

## 3. Filosofía del producto

La aplicación debe sentirse:

- cálida;
- confiable;
- moderna;
- limpia;
- amable;
- preventiva, no alarmista;
- tecnológica, pero no fría;
- visual, pero no infantil;
- directa y centrada en acciones concretas.

---

## 4. Arquitectura en una frase

```text
ESP32-C3 + LTR390 → BLE → Ionic/Angular → datos locales → Firestore
```

La pulsera mide y alerta. La aplicación concentra la experiencia del usuario.

---

## 5. Hardware definido

- ESP32-C3 SuperMini;
- sensor UV LTR390;
- acelerómetro MPU6050;
- pantalla OLED de 0.96 pulgadas;
- motor de vibración;
- botón físico.

El MPU6050 no implica un módulo de pasos. Actividad física y podómetro están fuera de alcance.

---

## 6. Stack actual

- Ionic Angular;
- Angular standalone;
- TypeScript;
- SCSS;
- Capacitor;
- Firebase Authentication;
- Firestore;
- RxJS;
- Ionicons;
- Inter;
- Sora.

Firebase Storage está activo para fotografía de perfil.

---

## 7. Navegación principal

Tabs:

1. Inicio.
2. Historial.
3. Mi pulsera.
4. Perfil.

Rutas secundarias relevantes:

```text
/edit-profile
/skin-analysis
/notification-settings
/appearance
/help-privacy
/pair-band
/band-information
/exposure-detail
/alert-detail
```

La ruta `/protection-settings` fue descartada y no debe formar parte de la versión actual.

---

## 8. Estado actual resumido

### Funcional o confirmado

- proyecto Ionic + Angular standalone;
- Firebase inicializado;
- Authentication con correo y contraseña;
- Firestore conectado;
- registro funcional;
- documento `users/{uid}` creado en registro;
- verificación de correo;
- inicio de sesión;
- rutas principales;
- sistema visual global;
- Perfil;
- edición de nombre;
- FPS habitual editable desde Perfil;
- cerrar sesión.

### Parcial

- Editar perfil: nombre, contraseña y foto funcionales; correo solo lectura;
- Skin Analysis: ruta y carpeta existen, pero la página es scaffold;
- varias pantallas tienen ruta o estructura, pero no lógica final.

### Pendiente principal

- Skin Analysis;
- BLE real;
- contrato de datos con firmware;
- almacenamiento local offline;
- sincronización;
- lecturas UV reales;
- Inicio con datos reales;
- Historial y gráficas;
- notificaciones;
- ayuda y privacidad;
- configuración final de App Check y alertas nativas.

---

## 9. Reglas críticas que nunca deben asumirse de otra forma

- HeliBand no diagnostica.
- No calcula tiempo exacto para quemarse.
- No indica cantidad exacta de protector.
- El FPS no alarga automáticamente el recordatorio de dos horas.
- Agua, sudor y toalla pueden adelantar la reaplicación.
- La lectura de muñeca es ambiental, no una dosis corporal exacta.
- Skin Analysis propone el fototipo y la usuaria puede ajustarlo después.
- El tipo de piel proviene de Skin Analysis.
- El resultado de Skin Analysis es orientativo.
- El FPS se cambia directamente desde Perfil.
- No crear una pantalla exclusiva para FPS.
- No duplicar Mi pulsera dentro de Perfil.
- La foto de perfil usa Storage con reglas por UID.
- El correo permanece de solo lectura.
- No implementar pasos o actividad física.
- BLE es la conexión principal.
- La app debe tolerar falta temporal de internet.

---

## 10. Estado de Perfil

Perfil debe contener:

- nombre;
- correo;
- estado de verificación;
- botón de edición dentro de la card del usuario;
- fototipo orientativo con ajuste posterior;
- acceso a analizar o repetir análisis;
- FPS habitual;
- acción rápida para cambiar FPS;
- Preferencias;
- Ayuda y privacidad;
- Cerrar sesión.

No debe contener:

- controles de pulsera duplicados;
- botón de notificaciones en header;
- múltiples botones de edición;
- selección manual sin haber realizado antes Skin Analysis;
- acceso a una pantalla `protection-settings`.

---

## 11. Corrección técnica importante

Se produjo este error al consultar perfil mediante `docData()`:

```text
FirebaseError: Expected type '_Query', but it was: a custom _DocumentReference object
```

La solución actual usa `getDoc()` para leer `users/{uid}`.

No reintroducir `docData()` sin comprobar compatibilidad con las versiones actuales.

---

## 12. Prioridad actual

La tarea actual es implementar **Skin Analysis**.

La carpeta existe:

```text
src/app/pages/profile/skin-analysis/
```

El proceso debe:

- explicar que es orientativo;
- mostrar una pregunta por paso;
- impedir avanzar sin respuesta;
- mantener respuestas al retroceder;
- calcular Fototipo I–VI;
- guardar el resultado;
- refrescar Perfil;
- permitir repetir el análisis.

La puntuación final no está aprobada. No ocultar un algoritmo improvisado dentro del código.

Consulta `tasks/CURRENT.md` antes de trabajar.

---

## 13. Información que no debe inventarse

- UUIDs BLE;
- formato del payload;
- frecuencia de lectura;
- algoritmo final de Skin Analysis;
- estructura completa de lecturas UV;
- almacenamiento local elegido;
- librería de gráficas;
- política de retención;
- textos legales;
- soporte iOS final;
- uso definitivo del MPU6050;
- batería reportada por hardware.

Cuando uno de estos datos sea indispensable, documentar el bloqueo y solicitar una decisión concreta.
