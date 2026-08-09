# Mi pulsera

## Estado actual

El tab consume el estado real de `Band` y `Bluetooth`. No conecta
automáticamente al entrar: el botón `Buscar` inicia escaneo, valida nombre,
servicio y características, y solo entonces completa el handshake.

La tarjeta principal muestra:

- ilustración `assets/images/heliband-pulsera.png`;
- nombre HeliBand;
- estado simplificado `Sin conectar`, `Conectando` o `Conectada`;
- batería real, con estado vacío hasta recibir telemetría válida;
- acción Buscar o Desconectar.

El UUID, MTU, características, suscripciones y cantidades internas no aparecen
en la interfaz de producto. Debajo se muestran dos filas:

- última lectura con tiempo relativo, incluidos segundos;
- datos `Aún sin sincronizar`, `Pendiente`, `Sincronizando` o `Sincronizado`.
  Durante una subida activa puede mostrar el porcentaje general, sin cantidades.

Información de la pulsera y Recomendaciones de uso son secciones separadas. La
modal de información contiene únicamente estado, batería, actividad reciente y
sincronización. Una desconexión inesperada conserva el backoff limitado definido
  en el servicio. Una conexión recordada se recupera automáticamente salvo que
  la desconexión anterior haya sido manual.

Un periférico que no cumple el contrato aprobado muestra `Dispositivo inválido`.

## Herramienta temporal BLE

La prueba `DISPLAY:<mensaje>` permanece al final del tab, visualmente separada y
marcada `Herramienta temporal BLE`. Usa la misma conexión preparada y espera
`DISPLAY_OK`; no se confunde con el ACK de lecturas. La tarjeta solo conserva
el campo `Mensaje para la pulsera`, la acción `Enviar a pulsera` y el resultado
`Mensaje recibido por la pulsera`. Buscar, estado Bluetooth, dispositivo y
Desconectar permanecen exclusivamente en la tarjeta principal.

`CLEAR_STORAGE` no se expone en la UI.

## Compatibilidad

BLE real requiere Android con Capacitor. En navegador se informa que la
plataforma no puede buscar la pulsera. La bandera explícita de simulación está
desactivada en desarrollo normal y producción.

## Pendientes

- prueba física de búsqueda, validación y vaciado SPIFFS;
- versión de firmware hasta que el contrato del dispositivo la proporcione;
- publicar reglas y validar la sincronización remota offline → online.
