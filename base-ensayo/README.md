# Base privada de ensayo

La fuente completa del despliegue está en el sitio privado, separada del alojamiento estático de GitHub. Aquí se conserva el servidor, la migración, las pruebas y el adaptador de sincronización. No usar la raíz de producción como cliente. El proceso de publicación del sitio toma su propia carpeta public completa, compila con `node build.cjs` y aplica las migraciones mediante el alojamiento.

Cada cuenta tiene su propia revisión. El servidor rechaza revisiones antiguas. La cola local del ensayo reintenta la sincronización cuando vuelve la conexión. Para leer cambios de otro dispositivo vuelve a abrir la app. El botón Resolver permite descartar cambios pendientes con confirmación. Los archivos antiguos del navegador quedan en sus claves previas. No se importan datos reales.

Con el cliente completo del sitio, ejecutar `node test.mjs tours` y `node check-client.mjs tours` después de compilar. El almacenamiento estructurado usa DB y las fotos usan BUCKET. Cada revisión admite hasta 1 500 000 bytes por cuenta. No introducir datos reales en el ensayo.
