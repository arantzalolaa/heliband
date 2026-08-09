# Roadmap de HeliBand

Estados:

- pendiente;
- análisis;
- bloqueada;
- desarrollo;
- validación;
- terminada.

## P0 — Estabilización

- [ ] Comparar local con documentación.
- [ ] Eliminar `protection-settings`.
- [ ] Confirmar Perfil.
- [ ] Confirmar Editar perfil.
- [ ] Confirmar servicio.
- [ ] Build.
- [ ] Lint.

## P1 — Skin Analysis

- [ ] Preguntas.
- [ ] Respuestas.
- [ ] Puntuación.
- [ ] Rangos.
- [ ] UI intro.
- [ ] Flujo.
- [ ] Progreso.
- [ ] Resultado.
- [ ] Modelo.
- [ ] Servicio.
- [ ] Firestore Rules.
- [ ] Refresco.
- [ ] Repetición.
- [ ] Tests.

Dependencia: aprobación del algoritmo.

## P2 — BLE

- [ ] Contrato.
- [ ] Plugin.
- [ ] Permisos.
- [ ] Escaneo.
- [ ] Conexión.
- [ ] Reconexión.
- [ ] Lecturas.
- [ ] Batería.
- [ ] Prueba Android.

Dependencia: firmware.

## P3 — Datos y sincronización

- [ ] Modelo UV.
- [ ] Local storage.
- [ ] Cola.
- [ ] IDs.
- [ ] Retry.
- [ ] Deduplicación.
- [ ] Firestore.
- [ ] Rules.
- [ ] Estado UI.

## P4 — Inicio

- [ ] UV actual.
- [ ] Categoría.
- [ ] Escala.
- [ ] Recomendación.
- [ ] Pulsera.
- [ ] Última lectura.
- [ ] Alertas.
- [ ] Offline.

## P5 — Historial

- [ ] Diario.
- [ ] Semanal.
- [ ] Gráfica.
- [ ] Lista.
- [ ] Filtros.
- [ ] Vacíos.
- [ ] Pendientes.

## P6 — Notificaciones

- [ ] Permisos.
- [ ] Alertas UV.
- [ ] Reaplicación 2h.
- [ ] Agua/sudor/toalla.
- [ ] Canales Android.
- [ ] Background.
- [ ] Duplicados.

## P7 — Configuración

- [ ] Apariencia.
- [ ] Persistencia tema.
- [ ] Ayuda.
- [ ] Privacidad.
- [ ] Legal.
- [ ] Tutorial.

## P8 — Storage

- [ ] Provider.
- [ ] Rules.
- [ ] Foto.
- [ ] Compresión.
- [ ] Eliminación.
- [ ] `photoUrl`.

No adelantar.

## P9 — Calidad

- [ ] Unit tests.
- [ ] Integración.
- [ ] Offline.
- [ ] BLE.
- [ ] Accesibilidad.
- [ ] Rendimiento.
- [ ] Privacidad.
- [ ] Crash reporting si se aprueba.

## Dependencias

```text
Skin Analysis → Perfil completo
Contrato BLE → Servicio BLE
Servicio BLE → Lecturas
Lecturas → Inicio/Historial
Local storage → Sincronización
Notificaciones → Permisos y eventos
Storage → Foto
```
