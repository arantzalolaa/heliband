# Documentación de HeliBand

Esta carpeta contiene la documentación funcional, técnica, visual y operativa oficial de HeliBand.

Su objetivo es permitir que una IA o una persona nueva pueda continuar el proyecto sin depender de la conversación original en la que se tomaron las decisiones.

---

## 1. Cómo usar esta documentación

Antes de modificar código:

1. Lee `../AGENTS.md`.
2. Lee `00-start-here.md`.
3. Revisa `02-current-state.md`.
4. Revisa `tasks/CURRENT.md`.
5. Revisa `08-decisions.md` cuando exista.
6. Abre los documentos relacionados con la tarea.
7. Inspecciona el código real.

No asumas que la documentación y el código están completamente sincronizados.

---

## 2. Fuentes de verdad

Cada fuente cumple una función distinta:

| Fuente | Función |
|---|---|
| Código | Estado realmente implementado |
| `01-product.md` | Alcance, propósito y límites del producto |
| `02-current-state.md` | Estado actual, problemas y pendientes |
| `03-architecture.md` | Stack, estructura, rutas, servicios y convenciones |
| `04-design-system.md` | Sistema visual oficial |
| `05-ux-guidelines.md` | Reglas de navegación y experiencia |
| `06-data-model.md` | Firestore, entidades y procesos |
| `07-hardware-ble.md` | Hardware, BLE y sincronización |
| `hardware/ble-production-contract.md` | UUID, comandos, payloads, ACK y reconexión definitivos |
| `08-decisions.md` | Decisiones aprobadas, descartadas y pospuestas |
| `09-roadmap.md` | Prioridades y dependencias |
| `10-agent-workflow.md` | Flujo de trabajo y validación |
| `11-open-questions.md` | Datos aún no definidos que no deben asumirse |
| `12-repository-security.md` | Publicación segura, secretos e historial Git |
| `screens/` | Especificaciones de cada pantalla |
| `tasks/CURRENT.md` | Tarea activa y criterios de aceptación |
| `reference/master-context.md` | Documento maestro histórico |

Cuando el código y la documentación se contradigan, no alterar comportamiento importante de forma silenciosa. Primero documentar la diferencia.

---

## 3. Índice de documentación general

| Archivo | Contenido esperado | Estado de este paquete |
|---|---|---|
| `00-start-here.md` | Contexto rápido para comenzar | Incluido |
| `01-product.md` | Producto, público, filosofía y exclusiones | Incluido |
| `02-current-state.md` | Estado real del proyecto | Incluido |
| `03-architecture.md` | Arquitectura y convenciones | Incluido |
| `04-design-system.md` | Sistema visual completo | Incluido |
| `05-ux-guidelines.md` | Guía UX | Incluido |
| `06-data-model.md` | Modelo de datos | Incluido |
| `07-hardware-ble.md` | Hardware y BLE | Incluido |
| `08-decisions.md` | Registro de decisiones | Incluido |
| `09-roadmap.md` | Roadmap | Incluido |
| `10-agent-workflow.md` | Flujo operativo | Incluido |
| `11-open-questions.md` | Preguntas abiertas | Incluido |
| `12-repository-security.md` | Seguridad para publicar el repositorio | Incluido |

---

## 4. Documentación por pantalla

La carpeta futura `screens/` debe contener:

```text
screens/
├── README.md
├── auth.md
├── navigation.md
├── home.md
├── history.md
├── band.md
├── profile.md
├── settings.md
└── protection.md
```

Cada especificación de pantalla debe incluir:

- objetivo;
- componentes;
- datos utilizados;
- flujo del usuario;
- comportamiento;
- validaciones;
- estados;
- navegación;
- notificaciones;
- accesibilidad;
- casos especiales;
- archivos relacionados;
- estado de implementación.

---

## 5. Tarea activa

La tarea actual se encuentra en:

```text
tasks/CURRENT.md
```

En este momento, la prioridad es **validar BLE real y definir el esquema
Firestore de lecturas UV**.

Antes de trabajar en ella, revisar como mínimo:

- `00-start-here.md`;
- `02-current-state.md`;
- `tasks/CURRENT.md`;
- `07-hardware-ble.md`;
- `hardware/ble-production-contract.md`;
- `06-data-model.md`;
- `src/app/core/services/bluetooth.ts`;
- `src/app/core/services/band.ts`;
- `src/app/core/services/uv-data.ts`;
- `src/app/core/services/sync.ts`.

---

## 6. Matriz de lectura por tipo de tarea

### Cambios visuales

Leer:

- `04-design-system.md`;
- `05-ux-guidelines.md`;
- especificación de la pantalla.

### Autenticación

Leer:

- `03-architecture.md`;
- `06-data-model.md`;
- `screens/auth.md`.

### Perfil o Skin Analysis

Leer:

- `05-ux-guidelines.md`;
- `06-data-model.md`;
- `08-decisions.md`;
- `screens/profile.md`;
- `tasks/CURRENT.md` si es la tarea activa.

### BLE o pulsera

Leer:

- `03-architecture.md`;
- `07-hardware-ble.md`;
- `screens/band.md`;
- `11-open-questions.md`.

### Inicio, UV o alertas

Leer:

- `01-product.md`;
- `04-design-system.md`;
- `07-hardware-ble.md`;
- `screens/home.md`;
- `screens/protection.md`.

### Historial y gráficas

Leer:

- `06-data-model.md`;
- `07-hardware-ble.md`;
- `screens/history.md`;
- `11-open-questions.md`.

### Firebase o persistencia

Leer:

- `03-architecture.md`;
- `06-data-model.md`;
- `10-agent-workflow.md`;
- reglas reales de Firestore.

---

## 7. Regla para documentación pendiente

Los archivos marcados como pendientes en este paquete se entregarán en lotes posteriores.

No rellenar esos huecos con suposiciones. Mientras un documento específico no exista, consultar:

```text
reference/master-context.md
```

cuando este archivo haya sido copiado al proyecto.

---

## 8. Documento maestro

La documentación original completa debe guardarse en:

```text
reference/master-context.md
```

Ese documento funciona como respaldo histórico. No debe sustituir la lectura de los archivos divididos, porque contiene información extensa y algunos elementos que todavía están pendientes de implementación.
