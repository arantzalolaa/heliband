# Autenticación

## Login

Objetivo: autenticar.

Componentes:

- logo;
- correo;
- contraseña;
- opción `Recordarme` sin almacenar la contraseña;
- visibilidad;
- iniciar;
- recuperar;
- registro.

Validaciones:

- correo;
- contraseña;
- loading;
- errores amigables.

Flujo:

1. validar;
2. login;
3. verificar correo;
4. actualizar perfil;
5. navegar.

`Recordarme` usa persistencia local de Firebase. Al desactivarlo se usa
persistencia de sesión. El cambio de Wi-Fi o datos renueva la ruta de red y
permite reintentar sin cerrar la aplicación.

Al iniciar la aplicación, la ruta de entrada espera la restauración de Firebase:
una sesión recordada y verificada abre Inicio; Login solo se muestra cuando no
existe una sesión válida.

Estados:

- inicial;
- loading;
- inválido;
- red;
- no verificado.

## Registro

- nombre;
- correo;
- contraseña;
- confirmación;
- crear Auth;
- displayName;
- documento;
- verificación.

Estado: probado funcional.

## Recuperación

- correo;
- enviar;
- éxito;
- error;
- volver.

## Guard

Protege privadas y requiere autenticación/verificación según implementación.

## Casos

- documento ausente;
- verificación;
- usuario ya autenticado;
- red;
- sesión expirada.

## Ajustes visuales y de teclado

- Login, Registro y Recuperación muestran la variante de logo correspondiente
  al tema; en oscuro `Heli` es blanco y el arcoíris no cambia;
- los formularios usan `Siguiente` entre campos y `Listo`/`Enviar` en la última
  acción;
- el foco avanza sin enviar formularios incompletos;
- el área de contenido sigue siendo desplazable con el teclado abierto;
- los márgenes superior e inferior respetan las safe areas del dispositivo;
- Registro usa únicamente tokens de superficie, texto y borde compatibles con
  modo claro y oscuro.
