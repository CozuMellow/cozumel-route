# Organización de Ruta CozuMellow

El navegador carga los archivos en el orden de `index.html`. Los scripts clásicos comparten el ámbito global. Las funciones de cada pantalla conservan sus nombres para que los complementos existentes puedan usarlas.

| Si cambia esta parte | Revisar |
|---|---|
| Arranque, temporizador y mensajes del servicio en segundo plano | `app.js` |
| Hora, navegación, gestos, presentación y eventos del formulario | `js/interfaz/` |
| Botones de reservas, lugares, recorrido, panel o cliente | `js/acciones/` |
| Guardado y selección de datos visibles al cliente | `js/datos/persistencia.js` |
| Escuchas del guía e índices por liga | `js/datos/panel.js` |
| Acceso del cliente, chat y cierre | `js/datos/cliente.js` |
| Contenido de las tarjetas y ventanas | `js/panel/`, `js/cliente/`, `panel.js` y `cliente.js` |
| Indicadores, buscador y artículos | `js/ayuda/` |

## Cambiar una acción

El atributo HTML `data-a` identifica la acción. El controlador en `js/interfaz/eventos.js` busca la función en `A`. Los cinco grupos se reúnen en `app.js` y las extensiones se cargan después. Devolver `false` evita que el controlador guarde y vuelva a dibujar automáticamente.

## Probar una compilación

1. Actualiza las referencias de los scripts modificados en `index.html` y la versión de caché. Registra archivos nuevos en `sw.js` y en `sw-ensayo.js` del sitio privado.
2. Ejecuta `node tests/modulos.cjs` en la raíz del repositorio. También puedes ejecutar ese mismo archivo por ruta absoluta desde el directorio estático del ensayo.
3. Verifica en el ensayo los flujos modificados. El ensayo emplea datos locales y su propio registro de caché. Conserva esas diferencias al trasladar cambios.
