# Producto HeliBand

## 1. Nombre oficial

El nombre oficial es **HeliBand**.

Debe escribirse exactamente así, con `H` y `B` mayúsculas. No usar variantes como HeliVan, Heliband o Heli Band.

---

## 2. Visión general

HeliBand es un sistema de protección solar compuesto por una pulsera física y una aplicación móvil.

La pulsera mide radiación ultravioleta ambiental y comunica la información al teléfono mediante BLE. La aplicación interpreta, presenta, almacena y sincroniza las lecturas, además de administrar perfil, historial, alertas, recordatorios y configuración.

Arquitectura conceptual:

```text
Pulsera HeliBand
    ↓ BLE
Aplicación móvil
    ↓
Almacenamiento local temporal
    ↓ Internet disponible
Firebase / Firestore
    ↓
Historial, alertas, gráficas y configuración
```

---

## 3. Objetivo del producto

Ayudar al usuario a comprender su exposición ambiental a radiación UV y a mantener hábitos de protección solar mediante:

- lecturas UV provenientes de un dispositivo portátil;
- alertas claras;
- recordatorios de reaplicación;
- historial diario y semanal;
- recomendaciones generales;
- datos personales de protección;
- experiencia móvil sencilla.

---

## 4. Problema que resuelve

La radiación UV no siempre se percibe directamente. Una persona puede permanecer expuesta sin notar un cambio inmediato.

Los problemas principales que HeliBand aborda son:

- falta de percepción del nivel UV ambiental;
- dificultad para interpretar cifras UV;
- olvido de reaplicar protector;
- ausencia de historial personal de exposición;
- desconexión entre un sensor físico y una experiencia móvil comprensible;
- interfaces solares demasiado técnicas, clínicas o alarmistas.

---

## 5. Público objetivo

No se definió un rango de edad cerrado.

El producto se orienta a personas que:

- realizan actividades al aire libre;
- desean mejorar hábitos de protección solar;
- quieren recibir alertas y recordatorios;
- desean consultar datos históricos;
- pueden usar una pulsera conectada por Bluetooth;
- no necesariamente tienen conocimientos médicos o técnicos.

No asumir que el usuario conoce términos como BLE, GATT, Firestore, dosis eritemática o fototipo.

---

## 6. Filosofía del producto

HeliBand debe sentirse:

- cálido;
- confiable;
- moderno;
- limpio;
- amable;
- preventivo, no alarmista;
- tecnológico, pero no frío;
- visual, pero no infantil;
- directo;
- útil;
- centrado en acciones concretas.

La aplicación no debe sentirse como:

- herramienta clínica;
- panel técnico de sensores;
- app meteorológica genérica;
- app de fitness;
- app infantil;
- producto que busca asustar al usuario.

---

## 7. Principios de producto

### 7.1 Orientar sin diagnosticar

HeliBand ofrece información orientativa. No diagnostica enfermedades ni sustituye una valoración profesional.

### 7.2 Presentar acciones claras

La información debe responder preguntas como:

- ¿Cuál es el nivel UV?
- ¿Qué tan reciente es el dato?
- ¿Mi pulsera está conectada?
- ¿Tengo datos pendientes?
- ¿Debo prestar más atención?
- ¿Cuándo debo reaplicar de forma general?

### 7.3 Mantener contexto

Una cifra aislada no es suficiente. El valor UV debe acompañarse de categoría, color semántico y recomendación general.

### 7.4 Minimizar fricción

Acciones simples deben resolverse con pocos pasos. Ejemplo: el FPS habitual se cambia mediante un selector desde Perfil, no mediante una pantalla separada.

### 7.5 Funcionar con conectividad imperfecta

La falta temporal de internet no debe provocar pérdida inmediata de datos. La aplicación debe conservarlos y sincronizarlos después.

### 7.6 Comunicar límites

La lectura en la muñeca representa radiación ambiental en ese punto. No equivale a una dosis corporal exacta.

---

## 8. Alcance funcional aprobado

### Cuenta

- registro;
- inicio de sesión;
- verificación de correo;
- recuperación de contraseña;
- edición de nombre;
- cierre de sesión.

### Perfil

- nombre;
- correo;
- estado de verificación;
- FPS habitual;
- tipo de piel orientativo;
- preferencias;
- ayuda y privacidad.

### Protección

- lectura UV actual;
- categoría UV;
- alertas;
- recomendaciones generales;
- recordatorio de reaplicación;
- historial;
- gráficas.

### Pulsera

- emparejamiento BLE;
- conexión;
- estado;
- recepción de lecturas;
- sincronización;
- información del dispositivo cuando el firmware la exponga.

### Configuración

- notificaciones;
- apariencia;
- ayuda;
- privacidad.

---

## 9. Fuera de alcance

No implementar dentro del alcance actual:

- diagnóstico dermatológico;
- análisis de lesiones, lunares o manchas;
- detección de enfermedades;
- tiempo exacto restante antes de una quemadura;
- cantidad exacta de protector;
- promesas de prevención total;
- pasos;
- podómetro;
- módulo de ejercicio;
- clasificación clínica definitiva por fotografía; el análisis implementado es solo orientativo;
- interpretación de la muñeca como dosis exacta del cuerpo completo;
- fotografías de análisis conservadas de forma permanente.

---

## 10. Reaplicación del protector

Decisión vigente:

- recordatorio general: dos horas;
- un FPS mayor no extiende automáticamente el intervalo;
- nadar puede adelantar la reaplicación;
- sudar puede adelantar la reaplicación;
- secarse con toalla puede adelantar la reaplicación.

La aplicación no debe comunicar que FPS 50 dura más tiempo que FPS 30.

---

## 11. Tipo de piel

El tipo de piel:

- se propone mediante Skin Analysis y puede corregirse después si no representa a la usuaria;
- se obtiene mediante Skin Analysis;
- se muestra como Fototipo I–VI;
- es orientativo;
- puede actualizarse repitiendo el análisis;
- no es un diagnóstico.

---

## 12. Criterios cualitativos de éxito

HeliBand se considera bien diseñada cuando:

- el usuario entiende el nivel UV sin conocimiento técnico;
- puede identificar si el dato es reciente;
- puede saber si la pulsera está conectada;
- puede consultar historial;
- puede cambiar datos frecuentes con pocos pasos;
- la app no parece médica;
- la app no promete precisión que no tiene;
- la falta temporal de internet no destruye la experiencia;
- las pantallas mantienen coherencia visual;
- cada acceso tiene una función clara.

No se definieron métricas numéricas de negocio o adopción.
