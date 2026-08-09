# Registro de decisiones

Estados:

- **Aprobada**
- **Descartada**
- **Pospuesta**
- **Pendiente**

No borrar decisiones descartadas.

## Producto

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-001 | Aprobada | Nombre HeliBand | No usar variantes |
| DEC-002 | Aprobada | Una versión final | No mantener conceptos paralelos |
| DEC-003 | Aprobada | Orientación preventiva | No enfoque clínico |
| DEC-004 | Aprobada | No diagnóstico | Mensajes no médicos |
| DEC-005 | Aprobada | No tiempo exacto a quemadura | No calcularlo |
| DEC-006 | Aprobada | No cantidad exacta de protector | No prescribir |
| DEC-007 | Aprobada | Sin pasos | No módulo fitness |
| DEC-008 | Aprobada | Muñeca = ambiente | No dosis corporal exacta |

## Arquitectura

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-009 | Aprobada | Ionic Angular standalone | No NgModules |
| DEC-010 | Aprobada | Firebase Auth + Firestore | Backend actual |
| DEC-011 | Aprobada | Firebase Storage para foto de perfil | Reglas por UID y límite de 5 MB |
| DEC-012 | Aprobada | BLE principal | Teléfono como puente |
| DEC-013 | Aprobada | Offline temporal | Cola futura |
| DEC-014 | Aprobada | Pantallas secundarias fuera de tabs | Navegación |
| DEC-015 | Aprobada | Cuatro tabs | Inicio, Historial, Mi pulsera, Perfil |
| DEC-016 | Pospuesta | Tutorial | No bloquea núcleo |

## Perfil

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-017 | Aprobada | Editar dentro de card | Sin botón duplicado en header |
| DEC-018 | Aprobada | Correo read-only | Cambio futuro separado |
| DEC-019 | Aprobada | Foto de perfil | Storage + `photoUrl` |
| DEC-020 | Aprobada | No Mi pulsera en Perfil | Existe tab |
| DEC-021 | Aprobada | No notificación en header | Preferencias |
| DEC-022 | Aprobada | FPS rápido | Selector en Perfil |
| DEC-023 | Descartada | `/protection-settings` | Eliminar ruta |
| DEC-024 | Aprobada | Fototipo calculado y ajustable | IA propone; usuaria puede corregir |

## Skin Analysis

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-025 | Aprobada | Cuestionario | No selección directa |
| DEC-026 | Aprobada | Fototipo I–VI | Resultado estándar interno |
| DEC-027 | Aprobada | Orientativo | Aviso visible |
| DEC-028 | Aprobada | Repetible | Actualiza resultado |
| DEC-029 | Aprobada | Peso quemadura/bronceado | Algoritmo transparente |
| DEC-030 | Descartada | Puntuación determinista local | Se reemplaza por análisis multimodal con IA |
| DEC-031 | Aprobada | Borrador local de respuestas | Reanudar sin guardar respuestas en Firestore |

## Protector

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-032 | Aprobada | Reaplicación general 2h | Regla base |
| DEC-033 | Aprobada | FPS no extiende tiempo | No variar recordatorio |
| DEC-034 | Aprobada | Agua/sudor/toalla adelantan | Eventos futuros |
| DEC-035 | Aprobada | FPS 15/30/50/70/100 | `null` solo antes de la primera configuración |

## Visual

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-036 | Aprobada | Navy estructura | Texto y jerarquía |
| DEC-037 | Aprobada | Coral CTA | Acción primaria |
| DEC-038 | Aprobada | Teal conexión/selección | Estados |
| DEC-039 | Aprobada | Crema fondo | Base cálida |
| DEC-040 | Aprobada | Arcoíris branding | Uso restringido |
| DEC-041 | Aprobada | UV colors semánticos | No decoración |
| DEC-042 | Aprobada | Sora + Inter | Tipografía |
| DEC-043 | Aprobada | Cards redondeadas | UI |
| DEC-044 | Aprobada | Sombras suaves | Elevación |
| DEC-045 | Aprobada | Sol a la izquierda | Logo |
| DEC-046 | Aprobada | No parecido Apple Photos | Branding |
| DEC-047 | Descartada | Texto UV en logo | No usar |
| DEC-048 | Descartada | Slogan | No usar |
| DEC-049 | Descartada | Estrella central | No usar |

## Código

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-050 | Aprobada | `getDoc()` para perfil | Evitar error |
| DEC-051 | Aprobada | Refresco reactivo | Actualizar Perfil |
| DEC-052 | Aprobada | Firebase encapsulado | Servicios |
| DEC-053 | Aprobada | Mensajes sin Firebase | UX |
| DEC-054 | Aprobada | Código completo cuando se pide | Entrega |
| DEC-055 | Aprobada | Git remoto read-only | No commits/PR |

## Hardware

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-056 | Aprobada | ESP32-C3 | Microcontrolador |
| DEC-057 | Aprobada | LTR390 | UV |
| DEC-058 | Aprobada | MPU6050 no pasos | Uso pendiente |
| DEC-059 | Aprobada | OLED/vibración/botón | Interfaz física |
| DEC-060 | Aprobada | Contrato BLE definitivo entregado el 2026-08-06 | Habilita lecturas, estado, eventos, comandos y ACK reales |

## Perfil funcional — 2026-08-04

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-061 | Aprobada | Cambio de contraseña con contraseña actual | Reautenticación de Firebase Auth |
| DEC-062 | Aprobada | Categorías de notificación | UV, protector, pulsera y sincronización |
| DEC-063 | Aprobada | Apariencia sistema/claro/oscuro | Persistencia local y en Firestore |
| DEC-064 | Aprobada | Soporte por correo | `arantzals@outlook.com` |
| DEC-065 | Descartada | Análisis visual con Firebase AI Logic | Sustituido por Gemini Developer API mediante backend seguro |
| DEC-066 | Aprobada | Corrección manual posterior del fototipo | Guardar origen `manual` |
| DEC-067 | Descartada | Proyecto Firebase secundario para IA gratuita | AI Studio aporta la clave Free Tier sin crear otro Firebase |
| DEC-068 | Aprobada | Gemini Developer API mediante función callable | Clave en Secret Manager; Auth y App Check obligatorios; foto temporal |

## BLE futuro — 2026-08-05

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-069 | Aprobada | `@capacitor-community/bluetooth-le` para la aplicación | Será la capa BLE de Ionic/Capacitor cuando se implemente hardware real |
| DEC-070 | Aprobada | NimBLE-Arduino para el firmware | Será la librería BLE del ESP32-C3; el contrato de datos sigue pendiente |

## Inicio — refinamiento visual 2026-08-05

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-071 | Aprobada | No duplicar estado de pulsera en Inicio | Mi pulsera conserva esa responsabilidad |
| DEC-072 | Aprobada | Historial de notificaciones desde el header de Inicio | Desplegable anclado al botón de campana |
| DEC-073 | Aprobada | Protector con porcentaje y cuenta regresiva | El porcentaje representa el intervalo del recordatorio, no eficacia |
| DEC-074 | Aprobada | Recomendación futura basada en UV, clima, ubicación y entorno | Clima y ubicación permanecen pendientes hasta definir permisos y proveedor; no se simulan |

## Historial — refinamiento visual 2026-08-05

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-075 | Aprobada | Historial permite consultar Día, Semana y Mes | Todo el contenido se recalcula según el periodo |
| DEC-076 | Aprobada | Calendario funcional en el header | Solo se seleccionan fechas que contienen registros |
| DEC-077 | Sustituida | Registros destacados por relevancia UV | Sustituido por momentos de mayor exposición con contexto temporal |
| DEC-078 | Aprobada | Gráfica antes de métricas y con ejes explícitos | La gráfica es el elemento principal de análisis |
| DEC-079 | Aprobada | Valores derivados de una fuente coherente | Gráfica, métricas, eventos y recomendaciones no se escriben por separado |

## Prueba BLE temporal — 2026-08-05

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-080 | Aprobada | Contrato temporal `DISPLAY:<mensaje>` / `DISPLAY_OK` | Solo valida comunicación con OLED; no define lecturas UV |
| DEC-081 | Aprobada | Prueba visible únicamente dentro de Mi pulsera | No integrar con Inicio, Historial, Perfil o Firebase |
| DEC-082 | Aprobada | Límite provisional de 24 caracteres y timeout de 5 s | Deben permanecer centralizados y ser fáciles de sustituir |

## BLE de producción y persistencia — 2026-08-06

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-083 | Aprobada | Tres características para comandos, confirmaciones y datos | WRITE, confirmación textual y JSON se procesan por separado |
| DEC-084 | Aprobada | Identidad de lectura `<bootId>:<sequence>` | Deduplicación estable entre reinicios del ESP32 |
| DEC-085 | Aprobada | Persistencia local verificada antes del ACK | La red y Firestore no bloquean el vaciado seguro de SPIFFS |
| DEC-086 | Aprobada | `BUTTON` es lectura UV real | Se guarda como dato real, pero el origen manual no se expone en la UI |
| DEC-087 | Aprobada | Cuenta regresiva local a partir de `rem` | No requiere una notificación BLE por segundo |
| DEC-088 | Sustituida | Reconexión limitada 1/3/6 s | Sustituida por reconexión progresiva persistente |
| DEC-089 | Aprobada | Simulación solo mediante bandera explícita | BLE real es la fuente normal y producción permanece en `false` |
| DEC-090 | Aprobada | Lecturas UV en `users/{uid}/uvReadings/{bootId:sequence}` | Escritura idempotente, reglas por UID y campos cerrados antes de marcar localmente como sincronizada |

## UX de datos reales y notificaciones — 2026-08-07

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-091 | Aprobada | Un evento BLE alimenta la alerta interna y la notificación del sistema | Deduplicar antes de ambas presentaciones |
| DEC-092 | Aprobada | Local Notifications oficial de Capacitor | Canal Android y permiso administrados sin un servicio externo |
| DEC-093 | Aprobada | Historial interpreta hábitos en lugar de listar lecturas | Agrupar muestras, mostrar tiempos y contexto temporal |
| DEC-094 | Aprobada | Mi pulsera inicia búsqueda solo por acción del usuario | No conectar automáticamente al abrir el tab |
| DEC-095 | Aprobada | Ocultar UUID, MTU, buffers, suscripciones y cantidades de sincronización | Mantener detalles en servicios y logs, no en la UI de producto |
| DEC-096 | Sustituida | No inventar batería ni clima | El clima sigue siendo real; batería ya forma parte del contrato BLE |
| DEC-097 | Aprobada | Ubicación puntual y WeatherAPI mediante callable | La clave permanece en Secret Manager; no se guarda la ubicación ni se expone en el APK |
| DEC-098 | Aprobada | La prueba de pantalla reutiliza la conexión principal sin controles BLE duplicados | La tarjeta solo envía el mensaje y presenta su confirmación |

## BLE continuo y conectividad — 2026-08-07

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-099 | Aprobada | `RAPID_CHANGE` es lectura histórica relevante | Actualiza Inicio, persiste, sincroniza, alerta y recibe ACK |
| DEC-100 | Aprobada | Batería real mediante payload `battery` | Mostrar `p`, bajo/crítico y vacío al desconectar |
| DEC-101 | Aprobada | Foreground service Android `connectedDevice` | Mantener el proceso BLE mientras exista sesión activa |
| DEC-102 | Aprobada | Reconexión progresiva persistente | 1/3/6/15/30 s y continuar; detener solo por desconexión manual |
| DEC-103 | Aprobada | Alertas leídas persistentes | La burbuja refleja únicamente alertas sin `readAt` |
| DEC-104 | Aprobada | `Recordarme` controla persistencia de Auth | Local o sesión; nunca guardar contraseña |
| DEC-105 | Aprobada | Cambios de red mediante Capacitor Network y renovación nativa | Login, Sync y clima reaccionan sin reiniciar la app |

## Identidad Android — 2026-08-07

| ID | Estado | Decisión | Implicación |
|---|---|---|---|
| DEC-106 | Aprobada | Imagen cuadrada entregada el 2026-08-07 como icono oficial Android | Generar variantes legacy/adaptables y conservarla en `resources/` |
| DEC-107 | Aprobada | Nombre visible `HeliBand` | Usar capitalización exacta en Capacitor, Android y título web |
| DEC-108 | Aprobada | Splash Android con icono HeliBand y fondo crema | Eliminar la marca visual predeterminada de Capacitor |
| DEC-109 | Aprobada | Identidad Android permanente `com.heliband.app` | Evita colisiones con proyectos Ionic; la instalación usa sesión, permisos y almacenamiento local independientes |

## Actualización

Cuando se cierre una decisión pendiente:

1. cambiar estado;
2. documentar motivo;
3. actualizar documento técnico;
4. actualizar estado;
5. actualizar tarea.
