# Historial

## Objetivo

Transformar las lecturas reales de radiación ambiental en tendencias y hábitos
comprensibles, sin convertirlas en dosis corporal ni información médica.

## Implementación actual

`HistoryData` deriva todo el contenido de las lecturas persistidas por `UvData`
y las aplicaciones guardadas por `Sunscreen`:

- calendario con fechas que realmente tienen información;
- periodos Día, Semana y Mes;
- selector entre `Variación UV del día` y `Nivel de exposición`;
- ayuda contextual independiente para cada gráfica;
- ayuda ubicada debajo del selector para no superponer títulos;
- promedio de muestras en intervalos de 15 minutos para la gráfica diaria;
- promedio diario para Semana y Mes, sin rellenar días sin datos;
- gráfica de barras Bajo, Moderado, Alto y Muy alto; Extremo se agrupa en Muy
  alto únicamente para esta comparación visual;
- UV promedio, tiempo acumulado alto y nivel predominante;
- exposición total observada, periodo continuo de mayor exposición y nivel
  predominante;
- resumen de protector aplicado, tiempo protegido y exposición sin protección;
- tabla `Hora | Nivel | UV` con hasta cinco momentos relevantes agrupados;
- sugerencia derivada de exposición, niveles y aplicaciones reales;
- estado pendiente de sincronización sin mostrar cantidades.

Los tiempos se calculan únicamente entre lecturas consecutivas separadas por un
máximo de cinco minutos. Una interrupción mayor no se interpreta como exposición.
Un periodo sin datos muestra un estado vacío. El origen técnico y las mediciones
manuales no se muestran en la pantalla.

## Archivos principales

- `src/app/core/services/history-data.ts`;
- `src/app/core/services/uv-data.ts`;
- `src/app/pages/main/history/`;
- `src/app/shared/components/history-chart/`;
- `src/app/shared/components/date-picker-sheet/`.

Los archivos `mock-history*` permanecen aislados para pruebas heredadas y no
son fuente de la pantalla normal.

## Pendientes

- publicar reglas y validar la reconciliación Firestore con datos reales;
- validación visual autenticada con un volumen representativo de datos reales;
- prueba offline → reinicio → reconexión con hardware.
