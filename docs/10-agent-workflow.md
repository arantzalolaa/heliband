# Flujo de trabajo para Codex

## 1. Antes de comenzar

Leer:

- `AGENTS.md`;
- `docs/README.md`;
- `docs/00-start-here.md`;
- `docs/02-current-state.md`;
- `docs/tasks/CURRENT.md`;
- documentación específica.

Inspeccionar código.

---

## 2. Reporte previo

Antes de cambios importantes:

```md
## Estado observado
## Archivos relacionados
## Diferencias
## Riesgos
## Plan
## Decisiones requeridas
```

---

## 3. Cuándo preguntar

Preguntar cuando falta:

- contrato BLE;
- algoritmo;
- esquema;
- decisión UX;
- dependencia;
- permiso para arquitectura.

No preguntar por detalles resolubles leyendo código.

---

## 4. Implementación

- cambio mínimo;
- no refactor ajeno;
- tipos;
- loading;
- errores;
- accesibilidad;
- documentación;
- sin dependencias innecesarias.

---

## 5. Firebase

- servicio;
- Auth.currentUser;
- reglas;
- serverTimestamp;
- mensajes humanos;
- no contraseña;
- no Storage.

---

## 6. BLE

- no implementar sin contrato;
- permisos;
- dispositivo real;
- estados;
- reconexión;
- validación;
- offline.

---

## 7. UI

- tokens;
- mobile-first;
- modo oscuro;
- safe areas;
- no duplicar;
- estados;
- iconos registrados.

---

## 8. Validación

```bash
npm run build
npm run lint
npm test
```

Ejecutar lo disponible.

Checklist:

- imports;
- rutas;
- tipos;
- Ionic;
- iconos;
- formularios;
- doble submit;
- red;
- Firestore;
- refresco;
- back;
- responsive;
- dark;
- accesibilidad;
- mensajes;
- decisiones.

---

## 9. Documentación

Actualizar:

- estado;
- tarea;
- pantalla;
- modelo;
- decisiones si se aprueba;
- preguntas abiertas.

No marcar terminado sin prueba.

---

## 10. Reporte final

```md
## Trabajo realizado
## Archivos modificados
## Validaciones ejecutadas
## Resultado
## Problemas encontrados
## Pendientes
## Documentación actualizada
```
