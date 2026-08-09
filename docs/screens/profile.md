# Perfil y Skin Analysis

## Perfil

### Objetivo

Cuenta, protección y preferencias.

### Header

- Perfil;
- Cuenta y configuración;
- sin acciones redundantes.

### Card

- foto de Storage o iniciales como fallback;
- nombre;
- correo;
- verificación;
- editar dentro.

### Protección

Tipo de piel:

- calculado por Skin Analysis;
- orientativo;
- Analizar/Repetir;
- ajuste manual posterior con origen registrado.

FPS:

- visible;
- Cambiar;
- selector radio;
- guardar;
- toast;
- refresco.
- opciones 15, 30, 50, 70 y 100;
- no puede volver a `null` después de elegirlo.

### Preferencias

- notificaciones;
- apariencia.

### Ayuda

- ayuda y privacidad.

### Sesión

Confirmación y logout.

La confirmación usa la superficie temática global y conserva contraste en modo
oscuro.

### Estados

- skeleton;
- datos;
- error;
- guardando FPS;
- logout.
- las acciones Ajustar y Cambiar vuelven a habilitarse inmediatamente después
  de guardar, sin requerir cambiar de tab;
- card de usuario y bloque de protección mantienen contraste en modo oscuro.
- selectores emergentes de Fototipo y FPS usan superficie, texto, divisores y
  selección adecuados en modo oscuro.

---

## Editar perfil

### Objetivo

Editar cuenta.

### Campos

- nombre editable;
- correo read-only.
- fotografía editable;
- contraseña actual, nueva y confirmación.
- el correo indica de forma directa que no se puede modificar;
- la ayuda para confirmar la contraseña actual aparece junto a ese campo.

### Validación

- obligatorio;
- 3–80;
- espacios;
- letras, acentos, apóstrofe y guion.

### Guardado

- Auth displayName;
- Firestore fullName;
- timestamp;
- refresh;
- toast.
- foto en Storage y URL en Auth/Firestore;
- contraseña mediante reautenticación y `updatePassword()`.

### Pospuesto

- cambio de correo.

---

## Skin Analysis

### Objetivo

Calcular Fototipo I–VI.

### Intro

- explicación;
- aviso;
- comenzar.

### Cuestionario

- una pregunta;
- progreso;
- opciones;
- anterior;
- siguiente;
- respuesta obligatoria.

### Preguntas conceptuales

1. reacción sin protección;
2. facilidad de bronceado;
3. tono en zona no expuesta;
4. pecas;
5. reacción tras exposiciones.

La redacción y las seis opciones por pregunta están implementadas en
`SkinAnalysisService`. Cada respuesta se conserva en un borrador local por UID
para reanudar el cuestionario al volver a entrar.

### Análisis

Después del cuestionario se solicita una foto del antebrazo con luz uniforme.
Una función callable autenticada usa Gemini Developer API con las respuestas
como señal principal y la foto como señal complementaria. La imagen viaja en
memoria y no se guarda en Storage; la clave de AI Studio permanece como
secreto del backend.

### Resultado

- título;
- Fototipo;
- descripción;
- aviso;
- guardar;
- repetir.

El resultado muestra Fototipo I–VI, descripción orientativa y una opción para
ajustarlo antes de guardar. También puede ajustarse después desde Perfil.

### Persistencia

- skinType;
- completed;
- updatedAt.

`UserProfileService.saveSkinAnalysisResult()` valida Fototipo I–VI, registra
`skinTypeSource`, usa `serverTimestamp()` y refresca Perfil. Las reglas remotas
de Firestore todavía deben verificarse porque no están en la copia local.

### Estados

- intro;
- questionnaire;
- camera;
- analyzing;
- result;
- saving;
- error.

### Navegación

Perfil → análisis → Perfil.

### Restricciones

- no diagnóstico;
- no análisis de lesiones o enfermedades;
- no conservar la foto de análisis;
- no enfermedades.

## Formularios y mensajes

- Editar perfil, seguridad y soporte permanecen desplazables con el teclado
  abierto;
- los campos definen la acción de teclado apropiada (`Siguiente`, `Listo` o
  `Enviar`);
- al guardar o enviar correctamente se cierra el teclado;
- en soporte, asunto y mensaje muestran su error específico inmediatamente
  debajo del control;
- los toasts de Perfil usan el patrón global superior, debajo de la barra del
  sistema y con cierre por X.
