// Ejecutar con node tests/modulos.cjs desde la raíz, sin credenciales ni red.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const leer = ruta => fs.readFileSync(ruta, 'utf8');
const html = leer('index.html');
const ensayo = fs.existsSync('sw-ensayo.js');
const cache = leer(ensayo ? 'sw-ensayo.js' : 'sw.js');
const archivos = Array.from(html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css))(?:\?[^"]*)?"/g), m => m[1]);
assert.equal(new Set(archivos).size, archivos.length, 'Hay recursos repetidos');
for (const ruta of archivos) {
  assert(fs.existsSync(ruta), 'Falta ' + ruta);
  assert(cache.includes("'./"+ruta+"'") || cache.includes('"'+ruta+'"'), 'Falta en la caché: '+ruta);
}
const noop = () => {};
const document = {
  addEventListener: noop, querySelector: () => null, querySelectorAll: () => [],
  documentElement: {style: {setProperty: noop}}, createElement: () => ({getContext: () => ({})})
};
const contexto = vm.createContext({
  document, addEventListener: noop, localStorage: {getItem: () => null},
  sessionStorage: {getItem: () => null}, navigator: {}, location: new URL('https://ejemplo.invalid/'),
  URL, URLSearchParams, crypto: require('node:crypto').webcrypto, history: {},
  setInterval: noop, setTimeout: noop, requestAnimationFrame: noop, Image: class {},
  matchMedia: () => ({matches: false, addEventListener: noop}), tourLang: () => 'es', devLang: () => 'es'
});
contexto.window = contexto;
const ejecutar = codigo => vm.runInContext(codigo, contexto);
const grupos = [];
for (const ruta of archivos) {
  // Los adaptadores de conexión e instalación se verifican por separado.
  if (!ruta.endsWith('.js') || /^(beta\/|prueba\.js|inicio38\.js)/.test(ruta)) continue;
  const texto = leer(ruta);
  vm.runInContext(texto, contexto, {filename: ruta});
  if (ruta.startsWith('js/acciones/')) {
    const nombre = texto.match(/const (acciones\w+)\s*=/)[1];
    grupos.push(...ejecutar('Object.keys('+nombre+')'));
  }
  if (ruta === 'app.js') {
    assert.equal(new Set(grupos).size, grupos.length, 'Se repite una acción entre módulos');
    assert.deepEqual([...ejecutar('Object.keys(A)')].sort(), grupos.sort());
  }
}
assert.equal(typeof contexto.__tc,'function');
assert(grupos.length > 0);
ejecutar(`
  const reservaPrueba = Object.assign(blank(), {
    client:'Prueba',chat:[],ventas:[],cierre:{},pedidos:[]
  });
  S={tours:[reservaPrueba],day:today(),datos:{},resenas:[],precios:{botellas:[]},hot:[]};
  PEDS=[{clave:reservaPrueba.clave,id:'_cm_instalada'}];
`);
const pantallas = {
  dia:'data-claves="instalada"', todos:'data-estado="instalada"', hist:'data-estado="instalada"',
  detalle:'data-estado="instalada"', datos:'Ayuda y glosario', cliente:'data-publico'
};
for (const [vista,marca] of Object.entries(pantallas)) {
  const resultado = ejecutar(`V={v:'${vista}',id:reservaPrueba.id}; VIEWS[V.v]()`);
  assert(resultado.includes(marca), 'Error en '+vista);
}
console.log(archivos.length,'recursos locales,',grupos.length,'acciones base y',Object.keys(pantallas).length,'vistas correctas.');
