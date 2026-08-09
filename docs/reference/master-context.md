# Contexto maestro histórico

> Este documento conserva la transferencia original.
>
> No debe utilizarse como única fuente diaria.
> Consultar primero `docs/README.md`, `docs/02-current-state.md`,
> `docs/08-decisions.md` y `docs/tasks/CURRENT.md`.

---

# HeliBand — Documentación maestra para migración a Codex

> **Propósito de este documento**  
> Transferir a una IA nueva todo el contexto funcional, técnico, visual y de producto acumulado durante el desarrollo de HeliBand. No es un resumen cronológico del chat: es una especificación operativa para continuar el proyecto sin haber leído la conversación original.

> **Estado de la información**  
> Este documento combina decisiones aprobadas durante la conversación, estructura observada en el repositorio `arantzalolaa/heliband` y propuestas acordadas que pueden no estar todavía aplicadas en el repositorio remoto. Cuando algo no está definido o no se confirmó su implementación, se indica expresamente.

> **Regla de repositorio**  
> El repositorio GitHub se usa como referencia de lectura. La IA no debe crear ramas, commits, pull requests ni modificar el repositorio remoto. La usuaria copia, prueba y publica los cambios localmente.

---

# 1. Visión general del proyecto

## 1.1 Nombre

**HeliBand**.

El nombre debe escribirse exactamente así, respetando la mayúscula interna en `Band`. No usar variantes como “HeliVan”, “Heliband” ni nombres alternativos.

## 1.2 Objetivo del producto

HeliBand es un sistema compuesto por una pulsera física y una aplicación móvil orientado a ayudar a las personas a comprender su exposición ambiental a radiación ultravioleta y a mantener mejores hábitos de protección solar.

La pulsera actúa como dispositivo de medición y alerta. La aplicación concentra, interpreta, almacena y presenta la información, además de permitir configurar datos personales de protección, revisar historial y administrar la conexión con el dispositivo.

El flujo conceptual central es:

```text
Pulsera HeliBand
    ↓ BLE
Aplicación móvil
    ↓ Internet disponible
Firebase / almacenamiento remoto
    ↓
Historial, gráficas, recomendaciones y configuración
```

Cuando el teléfono no tiene internet, la aplicación debe conservar temporalmente los datos y sincronizarlos más adelante.

## 1.3 Problema que resuelve

HeliBand busca resolver varios problemas prácticos:

- La radiación UV no siempre se percibe directamente y puede pasar desapercibida.
- Muchas personas no saben cuándo el nivel UV ambiental requiere mayor precaución.
- Es común olvidar la reaplicación del protector solar.
- Las aplicaciones meteorológicas presentan datos generales, pero no necesariamente integran una lectura procedente de un sensor portátil.
- El usuario necesita una forma clara de revisar su exposición del día y sus tendencias históricas.
- La información relacionada con el sol suele presentarse de forma alarmista, médica o demasiado técnica; HeliBand busca comunicarla de forma comprensible y útil.

## 1.4 Público objetivo

No se definió formalmente un rango de edad cerrado durante la conversación. El producto está pensado para personas que:

- realizan actividades al aire libre;
- desean formar hábitos de protección solar;
- quieren recibir alertas de radiación UV y reaplicación;
- valoran una interfaz móvil amigable y visual;
- pueden usar una pulsera conectada por Bluetooth a su teléfono.

No asumir que el público tiene conocimientos médicos, dermatológicos o técnicos.

## 1.5 Filosofía del producto

HeliBand debe sentirse:

- cálido;
- confiable;
- moderno;
- limpio;
- amable;
- preventivo, no alarmista;
- tecnológico, pero no frío;
- visual, pero no infantil;
- útil y directo;
- centrado en acciones concretas.

La aplicación no debe presentarse como herramienta médica. Debe orientar, informar y facilitar hábitos, sin diagnosticar ni prometer precisión clínica.

## 1.6 Alcance funcional

El alcance aprobado incluye:

- autenticación;
- perfil de usuario;
- configuración de FPS habitual;
- análisis orientativo de tipo de piel;
- conexión BLE con la pulsera;
- recepción de lecturas UV;
- estado de sincronización;
- almacenamiento local temporal;
- sincronización remota;
- alertas UV;
- recordatorios de reaplicación del protector;
- historial diario y semanal;
- gráficas;
- configuración de notificaciones;
- configuración de apariencia;
- ayuda y privacidad.

## 1.7 Funciones descartadas o fuera de alcance

No implementar como parte del alcance actual:

- diagnóstico dermatológico;
- análisis clínico de lesiones, manchas o enfermedades;
- tiempo exacto restante antes de una quemadura;
- promesas de prevención total;
- cantidad exacta de protector que el usuario debe aplicar;
- pasos, podómetro o módulo de actividad física;
- clasificación médica definitiva a partir de una fotografía;
- interpretación de la lectura de muñeca como dosis exacta recibida por todo el cuerpo.

---

# 2. Estado actual del proyecto

## 2.1 Estado general

El proyecto está en desarrollo activo. Existe una base Ionic + Angular standalone, configuración de Firebase Authentication y Firestore, rutas principales, sistema visual global, componentes compartidos y varias pantallas generadas.

La implementación real debe comprobarse siempre en el repositorio local de la usuaria, porque algunas propuestas recientes fueron entregadas como código para copiar y pegar y pueden no estar aún publicadas en GitHub.

## 2.2 Terminado o funcionalmente confirmado

### Base técnica

- Proyecto Ionic + Angular standalone creado.
- Capacitor configurado como base móvil.
- Firebase inicializado.
- Firebase Authentication con correo y contraseña.
- Firestore conectado.
- Registro de usuario funcional.
- Creación automática de documento `users/{uid}` durante registro.
- Verificación de correo integrada.
- Inicio de sesión funcional.
- Recuperación de contraseña planteada/implementada en su pantalla.
- Guardia de autenticación existente para rutas privadas.
- Rutas principales y secundarias definidas.

### Sistema visual

- Variables globales de marca.
- Modo claro y variables de modo oscuro.
- Fuentes Inter y Sora.
- Componentes globales para botones, campos, cards, chips, estados, tarjetas UV y escala UV.
- Assets del logotipo:
  - `src/assets/images/heliband-symbol.png`
  - `src/assets/images/heliband-logo-stacked.png`
  - `src/assets/images/heliband-logo-horizontal.png`

### Perfil

- Pantalla de Perfil desarrollada.
- Carga de nombre, correo, verificación, tipo de piel y FPS desde Firestore.
- Edición de nombre en pantalla separada `/edit-profile`.
- Actualización de `displayName` en Authentication y `fullName` en Firestore.
- FPS habitual movido a edición rápida desde Perfil mediante selector modal/alerta, evitando una pantalla exclusiva.
- Tipo de piel mostrado como solo lectura.
- Acceso a análisis de piel desde la tarjeta de protección.
- Cerrar sesión con confirmación.
- Navegación a notificaciones, apariencia y ayuda/privacidad.

### Corrección técnica importante

Se detectó incompatibilidad al consultar un documento mediante `docData()`:

```text
FirebaseError: Expected type '_Query', but it was: a custom _DocumentReference object
```

La solución aprobada fue utilizar `getDoc()` para consultar `users/{uid}`. No reintroducir `docData()` sin comprobar que la versión y los imports sean completamente compatibles.

## 2.3 Parcialmente implementado

### Editar perfil

- La edición de nombre está definida.
- El correo se muestra como solo lectura.
- La fotografía de perfil fue pospuesta.
- Firebase Storage no debe integrarse todavía.
- El cambio de correo no está implementado; requiere flujo independiente de reautenticación y verificación.

### Skin Analysis

- La ruta y carpeta existen.
- La página actual del repositorio es todavía un scaffold básico.
- Se acordó que debe convertirse en un cuestionario orientativo.
- El tipo de piel no será seleccionable manualmente.
- Falta implementar cálculo, resultado y persistencia.

### Pantallas principales

Las rutas existen para:

- Inicio;
- Historial;
- Mi pulsera;
- Perfil;
- detalle de exposición;
- detalle de alerta;
- emparejar pulsera;
- información de pulsera;
- notificaciones;
- apariencia;
- ayuda y privacidad.

No todas están funcionalmente completas. Revisar cada archivo antes de asumir su estado.

### Tutorial

- Existe ruta `/tutorial`.
- Su desarrollo se pospuso.
- No debe bloquear el avance del núcleo del producto.

## 2.4 Pendiente

- Implementar `skin-analysis`.
- Persistir resultado de análisis de piel.
- Definir campos adicionales del análisis en el modelo y Firestore.
- Implementar BLE real.
- Definir servicio de conexión y protocolo de datos con ESP32-C3.
- Implementar almacenamiento local offline.
- Implementar cola de sincronización.
- Implementar historial y gráficas con datos reales.
- Implementar alertas UV y recordatorios.
- Implementar configuración de notificaciones.
- Implementar apariencia si aún es scaffold.
- Implementar ayuda y privacidad.
- Implementar detalle de exposición y detalle de alerta.
- Completar estados vacíos, error y carga de todas las pantallas.
- Implementar Firebase Storage y foto de perfil en una fase posterior.
- Definir reglas Firestore definitivas para todas las colecciones.
- Crear pruebas unitarias y de integración.
- Validar accesibilidad.
- Validar funcionamiento Android físico.

## 2.5 Próximos pasos sugeridos

1. Terminar `skin-analysis`.
2. Guardar `skinType` y metadatos del análisis en Firestore.
3. Confirmar que Perfil se actualice automáticamente al volver del análisis.
4. Revisar y estabilizar Editar perfil y selector de FPS.
5. Implementar la experiencia de Mi pulsera y emparejamiento BLE.
6. Definir el contrato de datos entre ESP32-C3 y aplicación.
7. Implementar recepción de lecturas, almacenamiento local y sincronización.
8. Construir Inicio e Historial con datos reales.

---

# 3. Arquitectura técnica

## 3.1 Tecnologías

Versiones observadas en `package.json`:

| Tecnología | Uso | Versión observada |
|---|---|---:|
| Angular | Framework principal | 20.3.25 |
| Angular CLI | Herramientas de proyecto | 20.3.28 |
| Ionic Angular | UI y navegación móvil | ^8.0.0 |
| Capacitor Core | Runtime nativo | 8.5.0 |
| AngularFire | Integración Angular/Firebase | ^20.0.1 |
| Firebase JS SDK | Auth, Firestore y servicios futuros | ^12.17.0 |
| RxJS | Flujos reactivos | ~7.8.0 |
| TypeScript | Lenguaje | ~5.9.0 |
| Ionicons | Iconografía | ^7.0.0 |
| Inter | Tipografía de cuerpo | ^5.3.0 |
| Sora | Tipografía de títulos | ^5.3.0 |
| ESLint | Linting | ^9.16.0 |
| Jasmine/Karma | Pruebas | configurado |

Plugins Capacitor observados:

- `@capacitor/app`
- `@capacitor/haptics`
- `@capacitor/keyboard`
- `@capacitor/status-bar`

No se confirmó todavía un plugin BLE instalado. Elegirlo solo después de revisar compatibilidad con Angular 20, Ionic 8 y Capacitor 8.

## 3.2 Backend y servicios

### Firebase Authentication

Usos actuales:

- registro por correo/contraseña;
- inicio de sesión;
- verificación de correo;
- recuperación de contraseña;
- actualización de `displayName`;
- cierre de sesión.

### Firestore

Usos actuales:

- documento de usuario en `users/{uid}`;
- lectura de perfil;
- actualización de nombre;
- actualización de FPS habitual;
- futura persistencia de tipo de piel y datos de análisis.

### Firebase Storage

Estado: **pospuesto**.

No añadir `provideStorage`, reglas de Storage, `photoUrl` ni lógica de carga de imágenes hasta retomar explícitamente esa fase.

## 3.3 Bootstrapping

El proyecto usa `bootstrapApplication()` y providers standalone.

Providers observados:

- `RouteReuseStrategy` con `IonicRouteStrategy`;
- `provideIonicAngular()`;
- `provideRouter()` con precarga;
- `provideFirebaseApp()`;
- `provideAuth()`;
- `provideFirestore()`.

No migrar a NgModules sin una razón explícita.

## 3.4 Organización de carpetas

```text
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   ├── models/
│   │   └── services/
│   ├── pages/
│   │   ├── auth/
│   │   ├── onboarding/
│   │   ├── main/
│   │   ├── protection/
│   │   ├── band/
│   │   └── profile/
│   ├── shared/
│   │   └── components/
│   ├── app.component.*
│   └── app.routes.ts
├── assets/
│   └── images/
├── environments/
├── theme/
│   ├── variables.scss
│   └── components.scss
├── global.scss
└── main.ts
```

La carpeta `protection-settings` fue propuesta y después descartada. Si existe localmente, eliminarla junto con su ruta.

## 3.5 Rutas

### Públicas

```text
/login
/register
/forgot-password
```

### Tutorial

```text
/tutorial
```

### Tabs principales

```text
/tabs/home
/tabs/history
/tabs/band
/tabs/profile
```

### Protección

```text
/exposure-detail
/alert-detail
```

### Pulsera

```text
/pair-band
/band-information
```

### Perfil y configuración

```text
/edit-profile
/skin-analysis
/notification-settings
/appearance
/help-privacy
```

### Ruta descartada

```text
/protection-settings
```

No debe existir en la versión final actual porque una pantalla completa solo para elegir FPS generaba navegación innecesaria.

## 3.6 Convenciones de código

- Todas las páginas nuevas usan `standalone: true`.
- Los imports se declaran explícitamente.
- Servicios con `providedIn: 'root'`.
- Errores técnicos se registran en consola.
- Mensajes al usuario no mencionan Firebase.
- Métodos async con `Promise<void>` cuando aplica.
- `readonly` para propiedades inmutables.
- HTML usa `@if` y `@for` cuando corresponde.
- SCSS se organiza por bloques comentados.
- Navegación declarativa con `RouterLink`.
- Navegación programática con `navigateByUrl()`.
- Usar `replaceUrl: true` cuando no tenga sentido volver al formulario completado.
- Registrar iconos utilizados con `addIcons()`.
- Consultar perfil con `getDoc()`.
- Refrescar el perfil mediante un trigger reactivo después de actualizar.

## 3.7 Patrones de desarrollo

- Separación entre UI, servicios y modelos.
- Firebase encapsulado en servicios.
- Componentes compartidos para controles repetidos.
- Variables CSS como fuente principal del sistema visual.
- Tabs para las cuatro áreas principales.
- Pantallas secundarias fuera de tabs.
- Formularios template-driven en las pantallas actuales.
- Estados de carga, error y guardado explícitos.
- Confirmaciones para acciones destructivas.

## 3.8 Restricciones técnicas

- No modificar GitHub directamente.
- No añadir Storage todavía.
- No asumir que BLE funciona antes de probar en dispositivo físico.
- La web sirve para UI, pero BLE debe validarse en Android/iOS real.
- No depender exclusivamente de conexión permanente.
- No usar la lectura de muñeca como representación exacta de la dosis corporal completa.
- No exponer mensajes de Firebase al usuario.
- No almacenar contraseñas en Firestore.
- No confiar únicamente en validaciones del frontend.

---

# 4. Sistema visual completo

## 4.1 Identidad visual

La identidad combina navy para estructura y confianza, coral para acciones primarias, teal para conexión/sincronización/selección, fondo crema cálido, superficies blancas y arcoíris restringido a branding y espectro.

## 4.2 Paleta de marca

### Navy

| Token | HEX | RGB | Uso |
|---|---|---|---|
| `--heli-navy-950` | `#071526` | `7, 21, 38` | fondos oscuros profundos |
| `--heli-navy-900` | `#0D1B2A` | `13, 27, 42` | texto principal |
| `--heli-navy-800` | `#162B44` | `22, 43, 68` | superficies oscuras |
| `--heli-navy-700` | `#29425F` | `41, 66, 95` | estructura secundaria |
| `--heli-navy-600` | `#3E5874` | `62, 88, 116` | tonos secundarios |

### Teal

| Token | HEX | RGB | Uso |
|---|---|---|---|
| `--heli-teal-700` | `#007F91` | `0, 127, 145` | texto de acciones secundarias |
| `--heli-teal-600` | `#009BAD` | `0, 155, 173` | gradiente teal |
| `--heli-teal-500` | `#00B4C8` | `0, 180, 200` | selección, foco, sincronización |
| `--heli-teal-400` | `#3CC6D5` | `60, 198, 213` | detalles suaves |
| `--heli-teal-100` | `#DFF7FA` | `223, 247, 250` | fondos de estado teal |
| `--heli-teal-50` | `#F0FBFC` | `240, 251, 252` | fondos muy suaves |

### Coral

| Token | HEX | RGB | Uso |
|---|---|---|---|
| `--heli-coral-700` | `#D94831` | `217, 72, 49` | texto coral oscuro |
| `--heli-coral-600` | `#EF5A40` | `239, 90, 64` | acciones y marcadores |
| `--heli-coral-500` | `#FF6A4D` | `255, 106, 77` | acción primaria |
| `--heli-coral-400` | `#FF826B` | `255, 130, 107` | variación clara |
| `--heli-coral-100` | `#FFE3DC` | `255, 227, 220` | bordes/fondos coral |
| `--heli-coral-50` | `#FFF3EF` | `255, 243, 239` | fondo coral tenue |

### Espectro de marca

| Token | HEX | RGB |
|---|---|---|
| `--heli-yellow-500` | `#FFD166` | `255, 209, 102` |
| `--heli-orange-500` | `#FF9F1C` | `255, 159, 28` |
| `--heli-pink-500` | `#FF4D9D` | `255, 77, 157` |
| `--heli-purple-500` | `#A855F7` | `168, 85, 247` |
| `--heli-blue-500` | `#4AA3FF` | `74, 163, 255` |

## 4.3 Superficies

| Token | HEX/RGBA | RGB | Uso |
|---|---|---|---|
| `--heli-background` | `#FFFAF5` | `255, 250, 245` | fondo principal |
| `--heli-background-secondary` | `#FFF6ED` | `255, 246, 237` | fondo alterno |
| `--heli-surface` | `#FFFFFF` | `255, 255, 255` | cards y controles |
| `--heli-surface-soft` | `#FFFDFB` | `255, 253, 251` | superficie cálida |
| `--heli-surface-muted` | `#F7F8FA` | `247, 248, 250` | zonas suaves/read-only |
| `--heli-overlay` | `rgba(7,21,38,.5)` | — | modal/overlay |

## 4.4 Texto

| Token | HEX | RGB |
|---|---|---|
| `--heli-text-primary` | `#0D1B2A` | `13, 27, 42` |
| `--heli-text-secondary` | `#526174` | `82, 97, 116` |
| `--heli-text-muted` | `#8995A5` | `137, 149, 165` |
| `--heli-text-disabled` | `#B7C0CA` | `183, 192, 202` |
| `--heli-text-inverse` | `#FFFFFF` | `255, 255, 255` |

## 4.5 Bordes

| Token | HEX | RGB |
|---|---|---|
| `--heli-border-light` | `#EDF0F4` | `237, 240, 244` |
| `--heli-border-medium` | `#DCE2E8` | `220, 226, 232` |
| `--heli-border-strong` | `#C8D0DA` | `200, 208, 218` |
| `--heli-border-focus` | `#00B4C8` | `0, 180, 200` |

## 4.6 Escala UV

| Nivel | Base | Oscuro | Suave |
|---|---|---|---|
| Bajo | `#22C55E` | `#15803D` | `#EAFBED` |
| Moderado | `#FACC15` | `#A16207` | `#FFF9D9` |
| Alto | `#FB923C` | `#C2410C` | `#FFF0E5` |
| Muy alto | `#EF4444` | `#B91C1C` | `#FEECEC` |
| Extremo | `#D946EF` | `#A21CAF` | `#FAE8FF` |

Estos colores tienen significado semántico. No utilizarlos como decoración arbitraria.

## 4.7 Estados generales

| Estado | Base | Oscuro | Suave |
|---|---|---|---|
| Éxito | `#22C55E` | `#15803D` | `#ECFDF3` |
| Advertencia | `#F59E0B` | `#A16207` | `#FFF8E6` |
| Error | `#EF4444` | `#B91C1C` | `#FFF0F0` |
| Información | `#3B82F6` | `#1D4ED8` | `#EFF6FF` |

## 4.8 Gradientes

### Primario

```css
linear-gradient(135deg, #ff7a45 0%, #ff5f4f 48%, #ff4d83 100%)
```

### Teal

```css
linear-gradient(135deg, #009bad 0%, #00b4c8 100%)
```

### Arcoíris

```css
linear-gradient(
  90deg,
  #ffd166 0%,
  #ff9f1c 16%,
  #ff6a4d 33%,
  #ff4d9d 51%,
  #a855f7 69%,
  #4aa3ff 84%,
  #00b4c8 100%
)
```

### Fondo suave

```css
linear-gradient(145deg, #fff8f1 0%, #ffffff 55%, #f0fbfc 100%)
```

## 4.9 Tipografías

- Display: `Sora`.
- Body: `Inter`.

| Token | Tamaño |
|---|---:|
| `--heli-font-size-2xs` | 10px |
| `--heli-font-size-xs` | 12px |
| `--heli-font-size-sm` | 13px |
| `--heli-font-size-md` | 15px |
| `--heli-font-size-lg` | 17px |
| `--heli-font-size-xl` | 20px |
| `--heli-font-size-2xl` | 24px |
| `--heli-font-size-3xl` | 28px |
| `--heli-font-size-4xl` | 34px |

Referencias de uso:

- título de página: 28–34px, Sora, 650–700;
- título de sección/card: 16–17px;
- cuerpo: 13–15px;
- subtítulo: 11.5–13px;
- ayudas/metadatos: 9.5–11px;
- valor UV principal: 54px.

## 4.10 Espaciado

| Token | Valor |
|---|---:|
| `--heli-space-1` | 4px |
| `--heli-space-2` | 8px |
| `--heli-space-3` | 12px |
| `--heli-space-4` | 16px |
| `--heli-space-5` | 20px |
| `--heli-space-6` | 24px |
| `--heli-space-7` | 28px |
| `--heli-space-8` | 32px |
| `--heli-space-9` | 36px |
| `--heli-space-10` | 40px |
| `--heli-space-12` | 48px |
| `--heli-space-16` | 64px |

Layout:

- padding horizontal de página: 20px;
- máximo global de contenido: 640px;
- algunas pantallas específicas usan 680px o 760px;
- navegación inferior: 72px;
- header base: 64px;
- respetar safe areas.

## 4.11 Radios

| Token | Valor |
|---|---:|
| `--heli-radius-xs` | 8px |
| `--heli-radius-sm` | 12px |
| `--heli-radius-md` | 16px |
| `--heli-radius-lg` | 20px |
| `--heli-radius-xl` | 24px |
| `--heli-radius-2xl` | 28px |
| `--heli-radius-3xl` | 34px |
| `--heli-radius-round` | 999px |

## 4.12 Sombras y elevación

| Token | Sombra |
|---|---|
| `--heli-shadow-xs` | `0 2px 8px rgba(13,27,42,.04)` |
| `--heli-shadow-sm` | `0 5px 16px rgba(13,27,42,.06)` |
| `--heli-shadow-md` | `0 10px 28px rgba(13,27,42,.08)` |
| `--heli-shadow-lg` | `0 16px 42px rgba(13,27,42,.11)` |
| `--heli-shadow-coral` | `0 10px 24px rgba(255,106,77,.23)` |
| `--heli-shadow-teal` | `0 10px 24px rgba(0,180,200,.20)` |

Las sombras deben ser suaves, no dramáticas.

## 4.13 Iconografía

- Sistema: Ionicons outline.
- No usar emojis como iconos de interfaz.
- Tamaños comunes: 15–22px.
- Botones de icono: 44×44px aproximadamente.
- Icono contextual en card: contenedor de 38–39px.
- Registrar con `addIcons()`.

## 4.14 Ilustraciones y branding

### Logo

- sol blanco grande;
- rayos claros;
- contorno arcoíris grueso;
- `Band` puede usar arcoíris;
- mancha circular/ovalada de color;
- sol ligeramente desplazado a la izquierda;
- evitar similitud con Fotos de Apple;
- no incluir texto `UV`;
- no incluir pulsera literal;
- no incluir slogans;
- no agregar estrella central;
- no agregar líneas laterales innecesarias.

### Ilustración en app

- suave, limpia y moderna;
- no infantil;
- no médica explícita;
- formas redondeadas y halos discretos;
- no saturar de arcoíris.

## 4.15 Botones

- CTA principal: coral.
- Conexión/sincronización: teal.
- Altura mínima base: 52px.
- Radio base: 16px.
- Inter 15px, peso 700.
- Disabled: opacidad 0.45 y sin sombra.

Variantes globales:

- primary;
- secondary;
- teal;
- neutral;
- ghost;
- danger;
- small.

## 4.16 Inputs

- altura mínima: 56px;
- fondo blanco;
- borde claro;
- radio 16px;
- sombra xs;
- focus teal con halo;
- error con borde danger y mensaje;
- read-only con superficie muted;
- placeholder no sustituye label.

## 4.17 Cards

- fondo blanco;
- borde claro;
- radio 24px;
- padding 20px;
- sombra sm.

Card de usuario:

- avatar coral;
- símbolo decorativo de baja opacidad;
- editar dentro de card;
- nombre, correo y verificación.

Card de protección:

- tipo de piel de solo lectura;
- FPS editable con acción rápida;
- acceso a análisis;
- sin pantalla separada para FPS.

## 4.18 Listas y menús

- icono, título, subtítulo y chevron;
- altura mínima 62px;
- divisores suaves;
- feedback active discreto;
- notificaciones en naranja suave;
- apariencia en morado suave;
- ayuda en gris suave.

## 4.19 Navegación

Tabs:

1. Inicio
2. Historial
3. Mi pulsera
4. Perfil

Reglas:

- solo cuatro tabs;
- secundarias fuera de tabs;
- headers sencillos;
- botón volver 43–44px;
- evitar acciones duplicadas;
- usar modal/action sheet para cambios rápidos.

## 4.20 Tablas

No se definió un componente de tabla para la app. No inventar uno.

## 4.21 Gráficas

Se acordaron gráfica diaria y semanal, pero no se confirmó librería ni especificación visual completa. No asumir Chart.js. Los colores UV deben conservar significado semántico.

## 4.22 Animaciones

- fast: 140ms ease;
- normal: 220ms ease;
- slow: 320ms ease;
- escala ligera al presionar;
- pulse de skeleton de 1.4s;
- evitar animaciones largas o decorativas.

## 4.23 Estados vacíos

Deben explicar qué falta, indicar siguiente acción, evitar texto técnico, usar un CTA claro y distinguir “sin datos” de “error”.

## 4.24 Estados de carga

- skeleton dentro de card;
- bloques grises;
- animación pulse;
- mensaje de carga;
- nunca pantalla completamente en blanco.

## 4.25 Estados de error

- danger soft;
- texto danger dark;
- mensaje accionable;
- error técnico en consola;
- no mostrar códigos Firebase.

## 4.26 Modo oscuro

Variables observadas:

| Uso | Valor |
|---|---|
| Fondo | `#081320` |
| Fondo secundario | `#0D1A29` |
| Superficie | `#122033` |
| Superficie soft | `#16263B` |
| Superficie muted | `#1B2B40` |
| Texto principal | `#F4F7FB` |
| Texto secundario | `#C0CAD7` |
| Texto muted | `#8693A5` |
| Borde light | `#223248` |
| Borde medium | `#30445E` |
| Borde strong | `#3A506B` |

Activación mediante `body.heli-dark`.

## 4.27 Responsive

- mobile-first;
- safe areas;
- contenido centrado;
- breakpoint tablet observado: 700px;
- ajustes 420px y 359px;
- apilar acciones en pantallas pequeñas;
- probar correos y nombres largos.

## 4.28 Accesibilidad

- `aria-label` en botones de icono;
- `aria-hidden` en iconos decorativos;
- `role="alert"` en errores;
- labels visibles;
- no depender solo del color;
- targets táctiles cercanos a 44px;
- estados disabled reales;
- contraste suficiente.

No existe auditoría WCAG formal terminada.

---

# 5. Guía UX

## 5.1 Sensación deseada

Herramienta cotidiana de autocuidado, no panel clínico ni app meteorológica genérica. Debe ser rápida, comprensible, tranquilizadora, preventiva y coherente.

## 5.2 Principios

- Una acción simple no merece una pantalla completa.
- Cada acceso debe tener una función diferente.
- Mostrar datos donde se usan.
- No hacer seleccionable un dato calculado.
- Separar procesos complejos de cambios rápidos.
- No duplicar navegación.

## 5.3 Qué debe evitar

- pantallas vacías;
- navegación fragmentada;
- acciones repetidas;
- texto médico;
- promesas de precisión clínica;
- saturación de color;
- arcoíris sin propósito;
- cards anidadas innecesariamente;
- headers con demasiados botones;
- términos técnicos para usuario final;
- estados “No disponible” usados como relleno amateur;
- estética semejante a Fotos de Apple;
- slogans bajo el logo.

## 5.4 Errores ya detectados

### Branding

- centrar demasiado el sol;
- cambiar su forma entre iteraciones;
- parecerse a Fotos de Apple;
- añadir mar/fondo no solicitado;
- añadir slogans;
- estrella central y líneas laterales.

### Perfil

- botones superiores duplicados;
- notificaciones duplicadas;
- sección de pulsera dentro de Perfil;
- Editar perfil y Datos de protección llevando al mismo sitio;
- pantalla completa solo para FPS.

## 5.5 Decisiones descartadas

- `/protection-settings`;
- edición manual del tipo de piel;
- foto de perfil en esta fase;
- Storage inmediato;
- pulsera dentro de Perfil;
- botón de notificaciones en header;
- tiempo exacto a quemadura;
- pasos/actividad.

---

# 6. Documentación pantalla por pantalla

## 6.1 Login

**Objetivo:** autenticar al usuario.

**Componentes:** logo, correo, contraseña, mostrar/ocultar, iniciar sesión, recuperar contraseña, registro.

**Flujo:** validar → autenticar → comprobar verificación → actualizar Firestore si procede → entrar a zona privada.

**Estados:** inicial, cargando, credenciales inválidas, sin conexión, correo no verificado.

**Casos especiales:** usuario autenticado sin documento, correo pendiente, red caída.

## 6.2 Registro

**Objetivo:** crear cuenta y documento de usuario.

**Comportamiento:** crear Auth, asignar nombre, crear `users/{uid}`, enviar verificación.

**Validaciones:** nombre, correo, contraseña, confirmación, correo duplicado.

**Estado:** funcionalmente confirmado.

## 6.3 Recuperar contraseña

**Objetivo:** enviar correo de restablecimiento.

**Estados:** formulario, enviando, éxito, error.

## 6.4 Tutorial

**Estado:** ruta existente, contenido final pospuesto. No inventar slides ni textos.

## 6.5 Tabs

- Inicio
- Historial
- Mi pulsera
- Perfil

No añadir más tabs sin rediseñar arquitectura.

## 6.6 Inicio

**Objetivo:** mostrar estado UV actual y acciones prioritarias.

**Componentes esperados:** valor UV, categoría, escala, estado de pulsera, sincronización, recomendación, protector, detalle y alertas.

**Casos:** no vinculada, desconectada, sin lectura, dato antiguo, offline, pendiente de sync, Bluetooth apagado.

**Restricción:** no mostrar tiempo exacto a quemadura.

## 6.7 Historial

**Objetivo:** revisar lecturas por día/semana.

**Componentes planeados:** selector de periodo, gráfica, lista de eventos, resumen, estado de sync.

**Estado:** ruta existente; implementación completa no confirmada.

## 6.8 Mi pulsera

**Objetivo:** centralizar hardware.

**Componentes esperados:** conexión, batería si existe, última sync, identificador, conectar/desconectar, información y emparejamiento.

**Regla:** no duplicar en Perfil.

## 6.9 Perfil

**Header:** título Perfil y subtítulo Cuenta y configuración; sin botones redundantes.

**Card de usuario:** iniciales, nombre, correo, verificación, lápiz interno a `/edit-profile`.

**Protección:** tipo de piel solo lectura, acceso Analizar/Repetir, FPS habitual y acción Cambiar.

**Preferencias:** Notificaciones y Apariencia.

**Ayuda:** Ayuda y privacidad.

**Sesión:** cerrar con confirmación.

**FPS:** selector `ion-alert`; valores aprobados inicialmente `null, 15, 30, 50`. Se sugirió ampliar a 70 y 100. Si se amplía, modificar tanto UI como allowlist del servicio.

## 6.10 Editar perfil

**Objetivo:** editar cuenta, no protección.

**Campos:** nombre editable, correo solo lectura.

**Validación de nombre:** obligatorio, 3–80 caracteres, normalizar espacios, patrón:

```regex
^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$
```

**Guardado:** Auth `displayName`, Firestore `fullName`, `updatedAt`, refrescar perfil, toast, volver.

**Foto:** pospuesta.

**Correo:** no editable todavía.

## 6.11 Skin Analysis

**Objetivo:** determinar orientativamente el fototipo mediante cuestionario.

**Regla:** el usuario no selecciona manualmente el tipo de piel.

**Enfoque:** una pregunta por paso, progreso, respuestas táctiles, mayor peso a quemadura y bronceado, resultado I–VI, aviso no médico, guardar y repetir.

**Preguntas propuestas:**

1. ¿Qué sucede normalmente cuando expones tu piel al sol sin protección?
2. ¿Qué tan fácilmente te bronceas?
3. ¿Cómo describirías el tono natural de tu piel en una zona poco expuesta?
4. ¿Tienes pecas de forma natural?
5. ¿Cómo reacciona tu piel después de varias exposiciones al sol?

La redacción y opciones finales no están cerradas.

**Estados:** introducción, pregunta, validación, calculando, resultado, guardando, error, resultado previo.

**Persistencia mínima propuesta:**

```ts
skinType: string | null
skinAnalysisCompleted: boolean
skinAnalysisUpdatedAt: Timestamp | null
```

Los últimos dos campos aún no existen en el modelo observado.

## 6.12 Notification Settings

**Objetivo:** alertas UV, reaplicación y permisos.

**Regla:** reaplicación genérica a 2 horas; FPS no amplía intervalo; agua, sudor y toalla pueden adelantarla.

## 6.13 Apariencia

**Objetivo:** sistema/claro/oscuro.

**Implementación visual:** `body.heli-dark`.

Persistencia y UI final no confirmadas.

## 6.14 Ayuda y privacidad

Debe explicar que HeliBand no es dispositivo médico, que la lectura es ambiental, que las recomendaciones son orientativas y cómo se manejan permisos y datos. Textos legales definitivos no definidos.

## 6.15 Pair Band

**Flujo:** explicar → permisos → buscar → identificar → conectar → validar GATT → guardar vínculo → éxito.

**Estados:** Bluetooth apagado, permiso denegado, buscando, no encontrado, conectando, timeout, error, éxito.

## 6.16 Band Information

Puede mostrar identificador, firmware, batería, última conexión, última sync y sensores solo si el firmware los reporta. No inventar datos.

## 6.17 Exposure Detail

Puede mostrar valor, categoría, hora, fuente, antigüedad y recomendaciones. Nunca tiempo exacto a quemadura ni dosis corporal exacta.

## 6.18 Alert Detail

Explica motivo y acción recomendada. Casos posibles: UV alto, reaplicación, desconexión y sync pendiente. Tipos finales no cerrados.

---

# 7. Base de datos

## 7.1 Backend

Firebase Firestore.

## 7.2 `users/{uid}`

Modelo observado:

```ts
export interface AppUser {
  uid: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  onboardingCompleted: boolean;
  skinType: string | null;
  habitualSpf: number | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}
```

Campos futuros conceptualmente aprobados:

```ts
skinAnalysisCompleted: boolean
skinAnalysisUpdatedAt: Timestamp | null
```

## 7.3 Entidades conceptuales del proyecto

- users/usuarios;
- lecturas UV;
- recomendaciones;
- alertas;
- sesiones de protector;
- sincronización;
- personalización de usuario;
- configuración de pulsera.

Los nombres y campos exactos de las colecciones nuevas no quedaron cerrados.

## 7.4 Relaciones conceptuales

```text
User 1 ── N UVReadings
User 1 ── N Alerts
User 1 ── N SunscreenSessions
User 1 ── 1 UserPersonalization
User 1 ── 0..N BandConfigurations
Band 1 ── N UVReadings
```

Firestore puede modelarlo con subcolecciones o colecciones raíz; la decisión final está pendiente.

## 7.5 Reglas

- usuario autenticado solo accede a sus datos;
- no confiar en UID del frontend;
- validar tipos y campos;
- no almacenar contraseñas;
- proteger lecturas y análisis;
- Storage fuera por ahora.

Codex debe abrir las reglas reales antes de cambiarlas.

## 7.6 Procesos

### Registro

Auth → displayName → documento user → verificación.

### Login

Auth → comprobar correo → actualizar `emailVerified` → navegar.

### Editar nombre

Validar → Auth → Firestore → timestamp → refrescar.

### Cambiar FPS

Selector → validar allowlist → Firestore → refrescar → toast.

### Análisis

Respuestas → cálculo → resultado → guardar → refrescar Perfil.

---

# 8. Integración con la pulsera

## 8.1 Hardware

- ESP32-C3 SuperMini;
- LTR390;
- MPU6050;
- OLED 0.96";
- vibración;
- botón.

## 8.2 Responsabilidad de la pulsera

- medir UV ambiental;
- mostrar información mínima;
- vibrar;
- emitir datos por BLE;
- responder a controles físicos definidos.

## 8.3 Responsabilidad de la app

- emparejar;
- conectar;
- recibir;
- interpretar;
- mostrar;
- guardar localmente;
- sincronizar;
- generar historial;
- configurar usuario;
- administrar alertas.

## 8.4 Conectividad

Decisión principal:

```text
Pulsera → BLE → teléfono → internet → backend
```

La pulsera no se conecta directamente a Firebase.

## 8.5 Flujo de lectura

1. LTR390 mide.
2. ESP32-C3 empaqueta.
3. OLED/vibración reaccionan según firmware.
4. App recibe por BLE.
5. App añade timestamps y estado.
6. App guarda localmente.
7. App sincroniza al recuperar internet.
8. Inicio e Historial consumen datos.

## 8.6 MPU6050

No usar para pasos ni fitness. Cualquier uso nuevo debe acordarse.

## 8.7 Contrato BLE pendiente

Definir antes de codificar:

- nombre anunciado;
- Service UUID;
- Characteristic UUIDs;
- payload;
- endianness;
- frecuencia;
- comandos;
- batería;
- firmware;
- acknowledgements;
- reconexión;
- buffer offline;
- timestamps;
- deduplicación.

## 8.8 Offline y sincronización

- conservar datos sin internet;
- sincronizar después;
- evitar duplicados;
- mostrar conectado/desconectado/sincronizando/pendiente/error;
- minimizar pérdida de datos al cerrar app.

## 8.9 Notificaciones espejo

Definir si la alerta nace en firmware, app o ambos; evitar duplicados y contemplar app cerrada, permisos y canales Android.

## 8.10 Comunicación responsable

- lectura ambiental de muñeca;
- no dosis corporal exacta;
- ropa, sombra, orientación y movimiento influyen;
- recomendaciones generales, no clínicas.

---

# 9. Decisiones tomadas

1. Nombre final: HeliBand.
2. Una sola versión final.
3. Ionic + Angular standalone.
4. Firebase Auth y Firestore.
5. Storage y foto después.
6. BLE principal.
7. Teléfono sincroniza al backend.
8. Operación offline temporal.
9. Tabs: Inicio, Historial, Mi pulsera, Perfil.
10. Auth antes de tabs.
11. Tutorial pospuesto.
12. Perfil no duplica Mi pulsera.
13. Header de Perfil sin acciones redundantes.
14. Lápiz dentro de la card.
15. Notificaciones en Preferencias.
16. Editar perfil solo cuenta.
17. Correo solo lectura.
18. FPS se cambia en Perfil.
19. `/protection-settings` descartada.
20. Tipo de piel no manual.
21. Tipo de piel por análisis.
22. Skin Analysis es orientativo.
23. Mayor peso a quemadura y bronceado.
24. Resultado I–VI.
25. Análisis repetible.
26. FPS no cambia intervalo de 2 horas.
27. Agua/sudor/toalla adelantan reaplicación.
28. No tiempo exacto a quemadura.
29. No cantidad exacta de protector.
30. No pasos.
31. Muñeca no equivale a dosis corporal.
32. Navy estructura.
33. Coral CTA.
34. Teal conexión/selección/sync.
35. Crema y blanco para superficies.
36. Arcoíris principalmente branding.
37. Colores UV reservados.
38. Fuentes Sora e Inter.
39. Logo sin UV, slogan ni pulsera literal.
40. Sol ligeramente a la izquierda.
41. Evitar Fotos de Apple.
42. No reintroducir `docData()` sin verificar.
43. Perfil con `getDoc()`.
44. Refrescar tras actualizar.
45. No mencionar Firebase en UI.
46. Entregar archivos completos cuando se pida.
47. GitHub solo lectura.

---

# 10. Reglas permanentes del proyecto

## 10.1 Repositorio

- Nunca crear commits, ramas ni PRs.
- Leer antes de proponer.
- Entregar rutas exactas y archivos completos.
- Indicar qué eliminar.

## 10.2 Antes de implementar

1. Revisar archivo actual.
2. Revisar rutas.
3. Revisar modelo.
4. Revisar servicio.
5. Revisar componentes compartidos.
6. Revisar variables visuales.
7. Confirmar decisiones descartadas.
8. Evitar duplicar función.
9. Confirmar estado de Firebase/Capacitor.
10. Confirmar si requiere dispositivo físico.

## 10.3 Código

- standalone;
- TypeScript estricto;
- evitar `any`;
- errores `unknown`;
- loading y disabled;
- `try/catch`;
- logs técnicos en consola;
- mensajes humanos;
- `serverTimestamp()`;
- Firebase en servicios;
- iconos registrados;
- HTML accesible;
- SCSS con tokens;
- no colores nuevos arbitrarios.

## 10.4 UX

- no pantalla completa para selección simple;
- no accesos duplicados;
- no mezclar cuenta/pulsera/protección sin razón;
- CTA claro;
- estados completos;
- no depender del color;
- no términos técnicos;
- no diagnóstico.

## 10.5 Producto y seguridad

- no afirmaciones médicas;
- no tiempo exacto a quemadura;
- no dosis corporal exacta;
- no cambiar reaplicación por FPS;
- no pasos;
- proteger datos;
- no contraseñas;
- explicar permisos.

## 10.6 Visual

- respetar tokens;
- mantener crema/navy/coral/teal;
- arcoíris moderado;
- UV solo para UV;
- Sora display, Inter body;
- cards redondeadas;
- no Apple Photos;
- no cambiar geometría del logo;
- no recentrar el sol.

## 10.7 Respuesta de la IA

- español;
- directa y cálida;
- incluir comandos;
- explicar ubicación de archivos;
- no afirmar éxito sin prueba;
- no inventar;
- marcar pendientes.

## 10.8 Validación de cierre

- build;
- imports;
- rutas;
- imports Ionic;
- iconos;
- validaciones;
- doble envío;
- red;
- reglas;
- refresco;
- volver;
- responsive;
- dark mode;
- accesibilidad;
- no Firebase en UI;
- coherencia con decisiones.

---

# 11. Roadmap

## Prioridad 0 — Estabilización

- Comparar local con remoto.
- Eliminar restos de `protection-settings`.
- Confirmar Perfil/Edit Profile/UserProfileService.
- Añadir FPS 70/100 solo si se desea, en UI y allowlist.
- Ejecutar build y lint.

## Prioridad 1 — Skin Analysis

- preguntas finales;
- opciones;
- puntuación;
- rangos I–VI;
- flujo por pasos;
- progreso;
- resultado;
- modelo;
- servicio;
- reglas;
- refresco de Perfil;
- aviso no médico;
- repetición;
- pruebas.

## Prioridad 2 — Mi pulsera y BLE

- protocolo;
- plugin;
- permisos;
- escaneo;
- emparejamiento;
- reconexión;
- características;
- dispositivo Android real.

## Prioridad 3 — Datos y sincronización

- modelo de lectura;
- almacenamiento local;
- cola offline;
- deduplicación;
- colecciones;
- reglas;
- estado visible.

## Prioridad 4 — Inicio

- UV actual;
- escala;
- recomendación;
- pulsera;
- actualización;
- alertas;
- detalle.

## Prioridad 5 — Historial

- diario/semanal;
- gráfica;
- eventos;
- vacíos;
- pendientes.

## Prioridad 6 — Notificaciones

- permisos;
- UV;
- reaplicación;
- agua/sudor/toalla;
- canales;
- duplicados.

## Prioridad 7 — Configuración

- apariencia;
- ayuda;
- privacidad;
- legal;
- tutorial.

## Prioridad 8 — Foto y Storage

- provider;
- reglas;
- compresión;
- upload;
- eliminación;
- `photoUrl`.

## Prioridad 9 — Calidad

- unit tests;
- integración;
- offline;
- BLE;
- accesibilidad;
- rendimiento;
- privacidad.

---

# 12. Contexto para otra IA

Estás continuando HeliBand, una app móvil Ionic + Angular que acompaña a una pulsera con ESP32-C3, sensor UV LTR390, MPU6050, OLED, vibración y botón. Tu función es actuar como agente principal de desarrollo, pero el repositorio remoto es únicamente de lectura. La usuaria trabaja localmente, prueba y sube los cambios. Antes de proponer cualquier modificación, abre los archivos actuales y entrega código completo listo para copiar y pegar.

La arquitectura usa componentes standalone, AngularFire, Firebase Authentication y Firestore. Registro y autenticación ya funcionan. El perfil vive en `users/{uid}`. El modelo actual contiene UID, nombre, correo, verificación, onboarding, tipo de piel y FPS habitual. Hubo un error con `docData()` y `DocumentReference`; se resolvió usando `getDoc()`. No vuelvas a usar `docData()` de forma automática.

El sistema visual está definido en `src/theme/variables.scss` y `src/theme/components.scss`. Usa navy para estructura, coral para CTA, teal para conexión/selección, crema para fondo y blanco para superficies. Los colores UV solo representan niveles UV. Sora para títulos e Inter para cuerpo. Cards redondeadas y sombras suaves. Arcoíris principalmente branding.

El Perfil ya fue simplificado. No agregues botones redundantes al header. La edición de cuenta se hace desde el lápiz dentro de la card. No pongas Mi pulsera dentro de Perfil. No pongas Notificaciones en el header. No crees `protection-settings`: fue descartada. El FPS se cambia desde Perfil mediante selector rápido. El tipo de piel no se edita manualmente; lo calcula Skin Analysis.

La siguiente tarea prioritaria es `skin-analysis`. La carpeta y ruta existen, pero el archivo observado sigue siendo scaffold. Debe convertirse en cuestionario breve, una pregunta por paso, con progreso, validación, resultado Fototipo I–VI y guardado en Firestore. Debe ponderar especialmente cómo se quema y cómo se broncea la piel. El resultado es orientativo y no médico. Debe poder repetirse. Antes de implementar, define o documenta la tabla de puntuación; no improvises una clasificación médica escondida en el código.

No integres fotografía ni Storage todavía. El correo queda de solo lectura. Cambiarlo requerirá reautenticación y verificación.

La pulsera se conecta por BLE al teléfono. El teléfono sincroniza al backend. La app debe conservar datos sin internet y enviarlos después. No existe contrato BLE final: antes de desarrollar el servicio, exige UUIDs, características, payload, timestamps, frecuencia y comandos. No uses MPU6050 para pasos.

HeliBand no es una app médica. Nunca calcules tiempo exacto a quemadura, cantidad exacta de protector ni diagnóstico. El recordatorio de reaplicación es genérico a 2 horas y no aumenta por FPS mayor. Agua, sudor y toalla pueden adelantarlo. La lectura de muñeca es ambiental y no dosis exacta de todo el cuerpo.

Al terminar una tarea, comprueba imports, rutas, build, carga, errores, navegación, responsive, accesibilidad, dark mode y actualización de Firestore. No afirmes que algo funciona sin prueba. No rellenes huecos con suposiciones: marca lo pendiente y pide el dato técnico concreto cuando sea indispensable.

---

# Apéndice A — Comandos habituales

```bash
npm install
npm start
npm run build
npm run lint
npm test
```

Generar página standalone:

```bash
ionic g page pages/<grupo>/<nombre> --standalone
```

No generar una página si ya existe.

# Apéndice B — Rutas

```text
/login
/register
/forgot-password
/tutorial
/tabs/home
/tabs/history
/tabs/band
/tabs/profile
/exposure-detail
/alert-detail
/pair-band
/band-information
/edit-profile
/skin-analysis
/notification-settings
/appearance
/help-privacy
```

Ruta eliminada:

```text
/protection-settings
```

# Apéndice C — Checklist Skin Analysis

- [ ] Revisar scaffold actual.
- [ ] Definir preguntas finales.
- [ ] Definir respuestas finales.
- [ ] Definir puntuación documentada.
- [ ] Definir rangos I–VI.
- [ ] Añadir progreso.
- [ ] Bloquear siguiente sin respuesta.
- [ ] Permitir anterior.
- [ ] Conservar respuestas.
- [ ] Aviso no médico.
- [ ] Resultado.
- [ ] Guardar resultado y fecha.
- [ ] Refrescar Perfil.
- [ ] Permitir repetir.
- [ ] Manejar red.
- [ ] Probar dark mode.
- [ ] Probar pantalla pequeña.
- [ ] Revisar accesibilidad.

# Apéndice D — Incertidumbres abiertas

- algoritmo final de análisis;
- redacción de preguntas y respuestas;
- esquema completo de lecturas UV;
- contrato BLE;
- plugin BLE;
- almacenamiento local;
- librería de gráficas;
- frecuencia de muestreo;
- campos de alertas;
- campos de sesiones de protector;
- textos legales;
- tutorial;
- retención de datos;
- soporte iOS final;
- firmware y actualizaciones;
- uso definitivo del MPU6050;
- batería reportada;
- foto de perfil;
- cambio de correo.

No tomar decisiones silenciosas sobre estos puntos.
