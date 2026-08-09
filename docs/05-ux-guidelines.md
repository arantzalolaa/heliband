# Guía UX de HeliBand

## 1. Sensación

HeliBand debe sentirse como una herramienta cotidiana de autocuidado.

Debe ser:

- rápida;
- clara;
- tranquila;
- preventiva;
- coherente;
- cálida;
- simple;
- útil.

No debe sentirse:

- clínica;
- alarmista;
- técnica;
- fragmentada;
- saturada;
- infantil.

---

## 2. Principios de interacción

### Una acción simple no merece una pantalla completa

Cambiar FPS es una acción rápida. Se resuelve desde Perfil.

### Cada acceso tiene una función

Editar cuenta no debe llevar al mismo flujo que análisis de piel.

### Mostrar datos donde se usan

FPS y tipo de piel se muestran en Protección solar.

### No hacer editable un dato calculado

El tipo de piel proviene de Skin Analysis.

### Separar procesos complejos

- nombre: Editar perfil;
- FPS: selector rápido;
- Skin Analysis: pantalla completa;
- emparejamiento: flujo completo.

### No duplicar navegación

No repetir:

- editar en header y card;
- notificaciones en header y preferencias;
- pulsera en Perfil y tab Mi pulsera.

---

## 3. Reglas de navegación

- cuatro tabs;
- pantallas secundarias fuera;
- back predecible;
- `replaceUrl` después de completar cuando aplica;
- no crear rutas de una sola opción;
- no dejar rutas descartadas;
- mantener el contexto al volver;
- no obligar a pasar por pantallas sin valor.

---

## 4. Reglas de contenido

- lenguaje simple;
- evitar Firebase, Firestore, BLE GATT;
- explicar estados;
- evitar promesas;
- diferenciar orientación de diagnóstico;
- no usar “No disponible” como relleno cuando puede decirse “Sin configurar”, “Sin datos” o “Aún no hay lecturas”;
- acciones con verbos claros;
- títulos cortos;
- ayudas breves.

---

## 5. Feedback

Cada acción importante debe comunicar:

- que comenzó;
- que está en proceso;
- que terminó;
- que falló.

Usar:

- disabled;
- loading;
- toast;
- error en contexto;
- confirmación destructiva.

No usar:

- spinners indefinidos;
- toast como única explicación de error persistente;
- mensajes técnicos.

---

## 6. Permisos

Bluetooth y notificaciones deben solicitarse con contexto.

Antes del permiso:

- explicar para qué;
- explicar qué ocurre si se rechaza;
- no pedir permisos antes de que el usuario entienda la función.

Después de rechazo:

- explicar cómo continuar;
- ofrecer abrir ajustes cuando sea posible;
- no culpar al usuario.

---

## 7. Errores visuales detectados

### Logo

Se descartó:

- sol demasiado centrado;
- forma cambiante;
- parecido con Fotos de Apple;
- mar debajo del sol;
- slogan;
- estrella central;
- líneas laterales;
- texto UV.

### Perfil

Se descartó:

- múltiples botones superiores;
- notificaciones duplicadas;
- Mi pulsera dentro de Perfil;
- dos accesos al mismo formulario;
- pantalla completa solo para FPS;
- tipo de piel elegido manualmente antes de Skin Analysis.

---

## 8. Decisiones descartadas

- `/protection-settings`;
- foto de análisis persistida sin necesidad;
- Storage fuera de las rutas aprobadas;
- cambio de correo rápido;
- selección manual previa al análisis;
- pasos;
- diagnóstico;
- tiempo de quemadura;
- cantidad exacta;
- Wi-Fi directo como arquitectura principal;
- saturar arcoíris.

---

## 9. Estados

### Vacío

Explicar y ofrecer acción.

### Carga

Skeleton o indicador visible.

### Error

Mensaje humano y reintento.

### Offline

Distinguir:

- datos locales;
- pendientes;
- sincronizados;
- antiguos.

### Desconectado

No tratar igual que error de internet.

---

## 10. Accesibilidad UX

- controles grandes;
- labels;
- foco;
- mensajes;
- no solo color;
- contraste;
- lectura lineal;
- opciones seleccionables con estado visible;
- no ocultar acciones esenciales detrás de gestos.

---

## 11. Teclado y formularios

- el teclado no debe tapar el campo activo ni la acción principal;
- `Siguiente` mueve el foco al próximo control editable del mismo formulario;
- `Listo` o `Enviar` ejecutan la acción prevista y evitan dobles envíos;
- el scroll automático solo ocurre cuando el campo queda fuera del viewport
  visible; no debe regresar arbitrariamente al inicio;
- tocar fuera de un control cierra el teclado sin bloquear el scroll;
- al validar, el primer campo inválido se revela y recibe foco;
- cada error se coloca inmediatamente debajo de su campo y se asocia mediante
  estado accesible;
- todas las pantallas deben conservar espacio inferior suficiente para la safe
  area, sin bloques vacíos excesivos.

## 12. Mensajes transitorios

- los toasts aparecen arriba, debajo de la barra del sistema;
- conservan autocierre y una X visible para cierre manual;
- no deben solaparse con hora, señal, cámara o recortes del dispositivo;
- el mismo patrón global se reutiliza; no crear posiciones particulares por
  pantalla.
