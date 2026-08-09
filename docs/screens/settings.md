# Configuración

## Notificaciones

Estado implementado:

- interruptor general;
- permiso del sistema solicitado al guardar;
- categorías para nivel UV, reaplicación, conexión de pulsera y sincronización;
- persistencia en `users/{uid}.notificationPreferences`;
- carga, guardado y mensajes de error.
- interruptor general y casillas con estilo propio para modo claro y oscuro;
- encabezado y título de card con espaciado uniforme.
- `@capacitor/local-notifications` 8.2.1 sincronizado con Android;
- canal Android `heliband-alerts`;
- deduplicación por el mismo ID del evento BLE antes de guardar o notificar;
- avisos UV y reaplicación filtrados por sus categorías guardadas.

La pantalla no cambia las reglas del producto: el recordatorio general sigue
siendo de dos horas, un FPS mayor no lo extiende y agua, sudor o secarse con
toalla pueden adelantarlo.

Las alertas del sistema se generan cuando la aplicación recibe el evento BLE.
Falta validar permiso, presentación y comportamiento real con Android en primer
y segundo plano; la suspensión de BLE por el sistema operativo no se considera
resuelta solo por instalar el plugin.

## Apariencia

Estado implementado:

- sistema;
- claro;
- oscuro;
- aplicación inmediata mediante `body.heli-dark`;
- caché local para aplicarlo al arrancar;
- persistencia en `users/{uid}.themePreference`.

## Ayuda y privacidad

Incluye:

- formulario de soporte con asunto y mensaje que prepara un correo mediante
  `mailto:` sin mostrar la dirección destinataria en la interfaz;
- resumen de datos y permisos;
- explicación de cuenta, fotografías, cámara, Bluetooth y notificaciones con
  lenguaje de producto, sin nombres técnicos del backend;
- aviso no médico y lectura UV ambiental;
- estado explícito de textos legales pendientes.

Los términos y el aviso de privacidad definitivos requieren revisión legal y
publicación; la app no presenta un texto provisional como documento legal.
