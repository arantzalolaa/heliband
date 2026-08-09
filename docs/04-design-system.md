# Sistema visual de HeliBand

## 1. Identidad

HeliBand usa una identidad cálida y tecnológica.

Jerarquía cromática:

- navy: estructura y texto;
- coral: acción primaria;
- teal: conexión, sincronización, selección y foco;
- crema: fondo;
- blanco: superficies;
- arcoíris: marca y espectro;
- colores UV: significado UV.

El arcoíris no debe saturar la interfaz.

---

## 2. Paleta de marca

### Navy

| Token | HEX | RGB | Uso |
|---|---|---|---|
| `--heli-navy-950` | `#071526` | `7, 21, 38` | Profundidad y overlays |
| `--heli-navy-900` | `#0D1B2A` | `13, 27, 42` | Texto principal |
| `--heli-navy-800` | `#162B44` | `22, 43, 68` | Superficies oscuras |
| `--heli-navy-700` | `#29425F` | `41, 66, 95` | Estructura secundaria |
| `--heli-navy-600` | `#3E5874` | `62, 88, 116` | Texto secundario |

### Teal

| Token | HEX | RGB | Uso |
|---|---|---|---|
| `--heli-teal-700` | `#007F91` | `0, 127, 145` | Texto y acciones secundarias |
| `--heli-teal-600` | `#009BAD` | `0, 155, 173` | Gradiente |
| `--heli-teal-500` | `#00B4C8` | `0, 180, 200` | Selección, foco, sincronización |
| `--heli-teal-400` | `#3CC6D5` | `60, 198, 213` | Detalles |
| `--heli-teal-100` | `#DFF7FA` | `223, 247, 250` | Fondo de estado |
| `--heli-teal-50` | `#F0FBFC` | `240, 251, 252` | Fondo suave |

### Coral

| Token | HEX | RGB | Uso |
|---|---|---|---|
| `--heli-coral-700` | `#D94831` | `217, 72, 49` | Texto coral |
| `--heli-coral-600` | `#EF5A40` | `239, 90, 64` | Acción |
| `--heli-coral-500` | `#FF6A4D` | `255, 106, 77` | CTA principal |
| `--heli-coral-400` | `#FF826B` | `255, 130, 107` | Variante clara |
| `--heli-coral-100` | `#FFE3DC` | `255, 227, 220` | Fondo/borde |
| `--heli-coral-50` | `#FFF3EF` | `255, 243, 239` | Fondo tenue |

### Espectro de marca

| Token | HEX | RGB |
|---|---|---|
| `--heli-yellow-500` | `#FFD166` | `255, 209, 102` |
| `--heli-orange-500` | `#FF9F1C` | `255, 159, 28` |
| `--heli-pink-500` | `#FF4D9D` | `255, 77, 157` |
| `--heli-purple-500` | `#A855F7` | `168, 85, 247` |
| `--heli-blue-500` | `#4AA3FF` | `74, 163, 255` |

---

## 3. Superficies

| Token | HEX/RGBA | Uso |
|---|---|---|
| `--heli-background` | `#FFFAF5` | Fondo principal |
| `--heli-background-secondary` | `#FFF6ED` | Fondo alterno |
| `--heli-surface` | `#FFFFFF` | Cards |
| `--heli-surface-soft` | `#FFFDFB` | Superficie cálida |
| `--heli-surface-muted` | `#F7F8FA` | Read-only, skeleton |
| `--heli-overlay` | `rgba(7,21,38,.5)` | Overlay |

---

## 4. Texto

| Token | HEX | RGB |
|---|---|---|
| `--heli-text-primary` | `#0D1B2A` | `13, 27, 42` |
| `--heli-text-secondary` | `#526174` | `82, 97, 116` |
| `--heli-text-muted` | `#8995A5` | `137, 149, 165` |
| `--heli-text-disabled` | `#B7C0CA` | `183, 192, 202` |
| `--heli-text-inverse` | `#FFFFFF` | `255, 255, 255` |

---

## 5. Bordes

| Token | HEX | RGB |
|---|---|---|
| `--heli-border-light` | `#EDF0F4` | `237, 240, 244` |
| `--heli-border-medium` | `#DCE2E8` | `220, 226, 232` |
| `--heli-border-strong` | `#C8D0DA` | `200, 208, 218` |
| `--heli-border-focus` | `#00B4C8` | `0, 180, 200` |

---

## 6. Escala UV

Los colores UV son semánticos. No usarlos como decoración arbitraria.

| Nivel | Base | Oscuro | Suave |
|---|---|---|---|
| Bajo | `#22C55E` | `#15803D` | `#EAFBED` |
| Moderado | `#FACC15` | `#A16207` | `#FFF9D9` |
| Alto | `#FB923C` | `#C2410C` | `#FFF0E5` |
| Muy alto | `#EF4444` | `#B91C1C` | `#FEECEC` |
| Extremo | `#D946EF` | `#A21CAF` | `#FAE8FF` |

Escala visual:

```text
verde → amarillo → naranja → rojo → magenta
```

---

## 7. Estados generales

| Estado | Base | Oscuro | Suave |
|---|---|---|---|
| Éxito | `#22C55E` | `#15803D` | `#ECFDF3` |
| Advertencia | `#F59E0B` | `#A16207` | `#FFF8E6` |
| Error | `#EF4444` | `#B91C1C` | `#FFF0F0` |
| Información | `#3B82F6` | `#1D4ED8` | `#EFF6FF` |

---

## 8. Gradientes

### Primario

```css
linear-gradient(
  135deg,
  #ff7a45 0%,
  #ff5f4f 48%,
  #ff4d83 100%
)
```

### Teal

```css
linear-gradient(
  135deg,
  #009bad 0%,
  #00b4c8 100%
)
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

### Suave

```css
linear-gradient(
  145deg,
  #fff8f1 0%,
  #ffffff 55%,
  #f0fbfc 100%
)
```

### Página

Manchas radiales coral y teal discretas sobre fondo crema.

---

## 9. Tipografía

### Sora

Uso:

- títulos;
- cifras;
- nombre destacado;
- resultado de Skin Analysis;
- valor UV.

### Inter

Uso:

- cuerpo;
- botones;
- campos;
- navegación;
- ayudas;
- etiquetas.

Escala:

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

Guía:

- título de pantalla: 28–34px;
- título de sección: 16–17px;
- cuerpo: 13–15px;
- subtítulo: 11.5–13px;
- ayuda: 9.5–11px;
- UV principal: 54px.

---

## 10. Espaciado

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

- padding de página: 20px;
- ancho global: 640px;
- algunas pantallas: 680 o 760px;
- bottom nav: 72px;
- header: 64px;
- safe areas obligatorias.
- separación superior sobre la safe area: 32px en tabs y superficies generales,
  28px en configuración con botón de regreso.

---

## 11. Radios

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

---

## 12. Sombras

| Token | Valor |
|---|---|
| `--heli-shadow-xs` | `0 2px 8px rgba(13,27,42,.04)` |
| `--heli-shadow-sm` | `0 5px 16px rgba(13,27,42,.06)` |
| `--heli-shadow-md` | `0 10px 28px rgba(13,27,42,.08)` |
| `--heli-shadow-lg` | `0 16px 42px rgba(13,27,42,.11)` |
| `--heli-shadow-coral` | `0 10px 24px rgba(255,106,77,.23)` |
| `--heli-shadow-teal` | `0 10px 24px rgba(0,180,200,.20)` |

Sombras suaves. Evitar sombras negras o dramáticas.

---

## 13. Iconografía

- Ionicons outline;
- sin emojis como iconos;
- 15–22px;
- botones de icono cercanos a 44×44;
- contenedores contextuales 38–39px;
- registrar con `addIcons()`.

Iconos ya usados:

- `sunny-outline`;
- `sparkles-outline`;
- `create-outline`;
- `pencil-outline`;
- `shield-checkmark-outline`;
- `notifications-outline`;
- `color-palette-outline`;
- `help-circle-outline`;
- `log-out-outline`;
- `chevron-forward-outline`;
- `arrow-back-outline`;
- `mail-outline`;
- `person-outline`;
- `checkmark-circle-outline`.

---

## 14. Logo e ilustración

Decisiones del logo:

- sol blanco grande;
- rayos;
- contorno arcoíris grueso;
- `Band` puede ser arcoíris;
- mancha ovalada/circular;
- sol ligeramente a la izquierda;
- evitar similitud con Fotos de Apple;
- sin texto `UV`;
- sin pulsera literal;
- sin slogan;
- sin estrella central;
- sin líneas laterales.

Assets:

```text
src/assets/images/heliband-symbol.png
src/assets/images/heliband-logo-stacked.png
src/assets/images/heliband-logo-horizontal.png
```

Ilustración:

- suave;
- limpia;
- moderna;
- no infantil;
- no médica;
- gradientes discretos;
- formas redondeadas.

---

## 15. Botones

Base:

- altura mínima 52px;
- radio 16px;
- Inter 15px, peso 700;
- icono 20px;
- active scale 0.98;
- disabled opacity 0.45.

Variantes:

- primary: gradiente coral;
- secondary: fondo blanco, borde teal;
- teal: gradiente teal;
- neutral: superficie muted;
- ghost: transparente;
- danger: fondo rojo suave;
- small: 40px.

Reglas:

- una CTA principal;
- destructivo no parece CTA;
- cancelar es neutral;
- conexión puede usar teal.

---

## 16. Inputs

Base:

- altura 56px;
- fondo blanco;
- borde claro;
- radio 16px;
- padding 16px;
- icono 20px;
- Inter 15px.

Focus:

- borde teal;
- halo de 4px suave.

Error:

- borde danger;
- texto de error;
- no solo color.

Read-only:

- superficie muted;
- no aparentar edición.

---

## 17. Cards

Base:

- fondo blanco;
- borde claro;
- radio 24px;
- padding 20px;
- sombra sm.

Variantes:

- compacta;
- pequeña;
- elevada;
- gradiente;
- interactiva.

Card de usuario:

- avatar coral;
- decoración de logo tenue;
- editar dentro de card;
- nombre;
- correo;
- verificación.

Card de protección:

- tipo de piel read-only;
- FPS editable rápido;
- acceso al análisis;
- sin pantalla exclusiva para FPS.

---

## 18. Listas

Fila:

- icono;
- título;
- subtítulo;
- chevron;
- 62px mínimo;
- divisor suave;
- active discreto.

Colores:

- notificaciones: naranja;
- apariencia: morado;
- ayuda: gris.

---

## 19. Navegación

Tabs:

1. Inicio.
2. Historial.
3. Mi pulsera.
4. Perfil.

Reglas:

- cuatro tabs;
- secundarias fuera;
- header simple;
- back 43–44px;
- no duplicar acciones;
- modal/action sheet para cambios rápidos.

---

## 20. Tablas

No existe un componente final.

En móvil, preferir cards o listas cuando corresponda. No inventar una tabla compleja sin necesidad.

---

## 21. Gráficas

Planeadas:

- diaria;
- semanal;
- tendencias;
- lecturas UV.

No se confirmó librería.

Reglas:

- colores UV con significado;
- etiquetas legibles;
- distinguir falta de datos;
- distinguir datos pendientes;
- no usar arcoíris decorativo.

---

## 22. Animaciones

Tokens:

- fast: 140ms;
- normal: 220ms;
- slow: 320ms.

Permitido:

- escala ligera;
- opacidad;
- sombra;
- skeleton pulse.

Evitar:

- rebotes;
- esperas artificiales;
- motion permanente.

---

## 23. Estados vacíos

Deben:

- explicar qué falta;
- indicar siguiente acción;
- usar un CTA;
- distinguir vacío de error;
- evitar términos técnicos.

Casos:

- historial vacío;
- pulsera no vinculada;
- análisis no realizado;
- FPS sin configurar;
- sin alertas.

---

## 24. Carga

Patrón:

- card;
- skeleton;
- pulse 1.4s;
- mensaje breve.

No mostrar pantalla vacía.

---

## 25. Error

- danger soft;
- danger dark;
- radio 14px;
- mensaje humano;
- reintento si aplica;
- log técnico.

---

## 26. Modo oscuro

Clase:

```text
body.heli-dark
```

Tokens clave:

| Uso | HEX |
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

---

## 27. Responsive

- mobile-first;
- safe areas;
- ancho máximo;
- 700px tablet;
- 420px ajuste;
- 359px pantalla pequeña;
- apilar acciones;
- no overflow;
- probar correos largos.

---

## 28. Accesibilidad

- `aria-label`;
- `aria-hidden`;
- `role="alert"`;
- labels visibles;
- estados no solo por color;
- targets de 44px;
- contraste;
- disabled real;
- navegación de teclado web;
- placeholder no sustituye label.

No existe auditoría WCAG formal.

---

## 29. Safe areas, toasts y marca oscura

- las safe areas se consumen mediante `--heli-safe-area-top`,
  `--heli-safe-area-right`, `--heli-safe-area-bottom` y
  `--heli-safe-area-left`;
- estas variables priorizan los insets CSS de Capacitor SystemBars y conservan
  `env(safe-area-inset-*)` como fallback web;
- los toasts superiores se relacionan con `#heli-toast-safe-anchor`; no se deben
  corregir mediante offsets arbitrarios por pantalla;
- todo toast debe mantener cierre accesible de 44 px, mensaje humano y
  autocierre cuando corresponda;
- en modo oscuro se usa el recurso `*-dark.png`: `Heli` blanco, `Band` y el
  espectro sin cambios;
- la selección de recurso depende de `body.heli-dark`; no se aplican filtros CSS
  que alteren los colores del arcoíris.

---

## 30. Icono y pantalla de arranque Android

- la fuente aprobada del icono está en `resources/icon-source.png`;
- `resources/icon.png` conserva la composición completa con esquinas transparentes;
- los iconos legacy usan la composición completa;
- el foreground adaptable usa dos tercios del lienzo para respetar las máscaras
  circular, squircle y redondeada de los launchers Android;
- el background adaptable y el splash usan crema `#FFF9F3`;
- el splash presenta el icono centrado y sustituye cualquier marca de Capacitor;
- para regenerar recursos se usa `scripts/generate-android-icon.ps1`.
