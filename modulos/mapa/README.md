# Mapa de lugares

Módulo ES para superponer lugares sobre un SVG con viewBox. No crea paneles ni carga mapas, cuentas, bases de datos o servicios. Se puede importar en otra app sin cargar Tours. La app aporta el fondo y conserva los datos completos de cada ficha.

## Uso

```js
import { montarMapa } from './lugares.mjs';

const mapa = montarMapa(svg, {
  lugares: [{id:'demo', n:'Ejemplo', e:'🍽️', g:[20.51,-86.95]}],
  alElegir: id => abrirFicha(id),
  navegar: true
});
mapa.mostrar(['demo']); // Filtrar por identificadores
mapa.mostrar([]);       // Ocultar todos
mapa.mostrar(null);     // Quitar filtro
// Al salir de la vista
mapa.destruir();
```

En el cliente entrega solo las paradas autorizadas. El filtro es visual y listar() devuelve todos los puntos recibidos. Cada id debe ser un texto único. La posición g sigue el orden latitud, longitud. Los íconos cercanos se separan con líneas guía sin mover las coordenadas. En zonas densas puede hacer falta acercar el mapa.

## Edición opcional

```js
const editor = montarMapa(svg, {
  lugares: puntos,
  editable: true,
  alElegir: id => seleccionar(id),
  alTocar: g => editor.mover(idSeleccionado, g),
  alCambiar: (puntos, accion, id) => registrarCambio(puntos, accion, id)
});
editor.agregar({id:'nuevo', n:'Ejemplo', e:'☕', g:[20.51,-86.95]});
editor.editar('nuevo', {n:'Café'});
editor.quitar('nuevo');
```

La app gestiona la selección y decide si un toque agrega o mueve un punto. Valida que exista idSeleccionado antes de mover. Los cambios están en memoria. Para guardarlos, combina por id los campos id, n, e y g con las fichas originales. El módulo omite los demás campos. Las funciones de apertura, selección y guardado de los ejemplos las proporciona cada aplicación.

## Integración futura

- Tours usa la proyección de rutas.js y un viewBox de isla de 4 34 332 344. Montar sobre el SVG base sin los pines anteriores. Para lugares sin g, obtener la posición con RT.posDe y convertirla con RT.px2gps si existe. Revisar los ajustes visuales especiales de RT.punto26 al integrar. El trazado, la brújula y el seguimiento del vehículo siguen a cargo de Tours.
- Para un plano urbano distinto, pasar proyeccion con proyectar(lat, lon) que devuelve [x,y] e invertir(x,y) que devuelve [lat,lon]. Usar el sistema de coordenadas de la raíz del SVG. Mantener la atribución del fondo.
- navegar es false por defecto. El módulo observa cambios de viewBox. Si la app ya controla gestos, conservar sus controles. Con navegar activo se admite arrastre, rueda, doble clic en modo lectura y zoom(factor, [x,y]) hasta 32 veces. No incluye gesto de pinza.

## Pruebas

Ejecutar `node --test lugares.test.mjs` desde esta carpeta. Usan un SVG simulado en Node. Verificar por separado la interacción en dispositivos reales.
