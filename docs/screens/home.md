# Inicio

## Objetivo

Mostrar el índice UV actual, el nivel de riesgo y los hábitos de protección con
lenguaje cotidiano, sin presentar diagnósticos, dosis corporal ni tiempo exacto
antes de una quemadura.

## Fuente de datos actual

Inicio consume `Band`, `Sunscreen`, `Sync`, `NotificationService`,
`LocationWeatherService` y `UserProfileService`. En ejecución normal `Band` usa BLE real; no importa
servicios `Mock*`, no genera UV al azar y no ofrece un botón para solicitar una
medición.

El origen técnico `STARTUP`, `PERIODIC`, `BUTTON`, `RAPID_CHANGE` o `STATUS` se conserva para el
dominio y la persistencia, pero ya no se presenta al usuario. La interfaz muestra
únicamente índice UV, riesgo y hora de actualización.

## Estados y funciones

- saludo por hora y nombre real;
- historial de alertas BLE deduplicadas dentro de la aplicación;
- lectura de alertas persistente entre sesiones; la burbuja solo representa
  avisos realmente pendientes;
- notificación del sistema para el mismo evento, cuando la categoría y el
  permiso están habilitados;
- estado sin información UV;
- aviso offline descartable;
- sincronización con mensajes sin cantidades técnicas;
- recomendación preventiva derivada del nivel real;
- recomendaciones variables y progresivas para bajo, moderado, alto, muy alto
  y extremo;
- icono y recomendación enriquecidos con clima real cuando existe permiso,
  ubicación y red;
- protector con FPS, cuenta regresiva y últimas cinco aplicaciones;
- aplicación desde app con confirmación BLE;
- aplicación desde pulsera mediante evento `sunscreen_applied`;
- aviso “Reaplica a tu consideración”.

Si HeliBand no está lista, la acción de aplicar protector desde Inicio se
deshabilita y no se presenta una cuenta `00:00:00` como temporizador real.

## Simulación de desarrollo

`useSimulatedHardware: true` en el entorno de desarrollo activa un origen
determinista que implementa la misma interfaz. Desarrollo normal y producción
permanecen en `false`, por lo que no hay datos simulados visibles.

## Ubicación y clima

`LocationWeatherService` solicita una posición puntual con
`@capacitor/geolocation`; no mantiene seguimiento continuo. La posición se
envía a la callable autenticada `getCurrentWeather`, que consulta WeatherAPI.
La clave `WEATHER_API_KEY` se conserva como secreto de Functions y no forma
parte de los entornos Angular ni del APK. Si se niega el permiso, no hay red o
falla el proveedor, Inicio conserva exactamente su diseño y continúa con UV y
hora reales, sin inventar clima.

## Pendientes

- validar los estados con hardware físico;
- publicar `firestore.rules` y probar la subida remota en el proyecto real;
- configurar `WEATHER_API_KEY`, desplegar `getCurrentWeather` y validar permiso,
  rechazo y clima real en Android.
