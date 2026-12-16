# Mapa de referencia de Cozumel

La base compartida para proyectos de CozuMellow es [Cozumel-base.svg](Cozumel-base.svg). Incluye la ilustración de la isla y el mar, con la ciudad y el malecón, y un grupo editable para la red vial. [Cozumel-carreteras.svg](Cozumel-carreteras.svg) contiene solo los trazos sobre fondo transparente.

El lienzo original mide 1365 × 1536 px. Ambos SVG usan el mismo viewBox `-5 15 333 372`. Al combinarlos con el fondo usa la misma escala y el mismo encuadre para todas las capas. Evita superponer los trazos dos veces.

La app usa el fondo WebP y dibuja las carreteras desde `rutas.js`. Conserva los nombres, faros, marcadores y recorridos en capas independientes. Los accesos a Punta Molas y al faro Celarain son ilustrativos. El mapa no es una guía de navegación.

Datos viales © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL.
