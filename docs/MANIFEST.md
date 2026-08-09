# Manifiesto de documentación

Este paquete contiene la documentación completa para que Codex continúe HeliBand sin depender de la conversación original.

## Instalación

Copia el contenido del ZIP directamente en la raíz del proyecto:

```text
heliband/
├── AGENTS.md
└── docs/
```

No reemplaza el código de `src/`. Únicamente agrega instrucciones y documentación.

## Archivos incluidos

### Instrucciones para el agente

- `../AGENTS.md`
- `README.md`
- `00-start-here.md`
- `10-agent-workflow.md`

### Producto y estado

- `01-product.md`
- `02-current-state.md`
- `08-decisions.md`
- `09-roadmap.md`
- `11-open-questions.md`

### Arquitectura e integración

- `03-architecture.md`
- `06-data-model.md`
- `07-hardware-ble.md`
- `hardware/ble-production-contract.md`

### Diseño y UX

- `04-design-system.md`
- `05-ux-guidelines.md`

### Pantallas

- `screens/README.md`
- `screens/auth.md`
- `screens/navigation.md`
- `screens/home.md`
- `screens/history.md`
- `screens/band.md`
- `screens/profile.md`
- `screens/settings.md`
- `screens/protection.md`

### Gestión de tareas

- `tasks/CURRENT.md`
- `tasks/TEMPLATE.md`

### Contexto histórico

- `reference/master-context.md`

## Regla de uso

La fuente de verdad se divide así:

- el código muestra lo implementado;
- `08-decisions.md` muestra lo ya decidido;
- `02-current-state.md` muestra el estado real;
- `tasks/CURRENT.md` muestra la tarea activa;
- el resto de documentos define el comportamiento esperado.

Cuando haya contradicciones, Codex debe informar antes de alterar comportamiento importante.
