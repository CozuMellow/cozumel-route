// Service worker de CozuMellow Tours: permite instalar la app y abrirla aunque falle la señal.
// Siempre intenta la red primero; si no hay red, usa la última copia guardada.
const revisionGraficos = '595e1c1b2666f5b3';
const CACHE = 'tours-beta-20261216-45-'+revisionGraficos;
const FOTOS = 'tours-fotos'; // las fotos casi no cambian: se guardan aparte y no se borran al actualizar
const compartidos = [
  './img/bf.webp',
  './img/bmc.webp',
  './img/bp.webp',
  './img/ced.webp',
  './img/cm.webp',
  './img/co.webp',
  './img/ct.webp',
  './img/jd.webp',
  './img/mb.webp',
  './img/pm.webp',
  './img/ps.webp',
  './img/rb.webp',
  './img/sg.webp',
  './img/th.webp',
  './img/tq.webp',
];
const BASE = [
  ...compartidos, './js/datos/graficos.js',
  './js/interfaz/hora.js',
  './js/interfaz/navegacion.js',
  './js/interfaz/vistas.js',
  './js/interfaz/recorrido.js',
  './js/acciones/panel.js',
  './js/acciones/reservas.js',
  './js/acciones/lugares.js',
  './js/acciones/recorrido.js',
  './js/acciones/cliente.js',
  './js/interfaz/eventos.js',
  './js/datos/persistencia.js',
  './js/datos/panel.js',
  './js/datos/cliente.js',
  './js/ayuda/ligas.js', './js/ayuda/panel.js', './js/ayuda/cliente.js', './js/ayuda/centro.js', './css/ayuda.css',
  './js/costa8.js','./js/bitacora8.js','./css/revision8.css','./img/cliente/mantarraya.webp','./img/cliente/golondrina.webp','./img/cliente/atardecer.webp','./css/beta4.css','./js/cliente/calificaciones.js','./img/cliente/pez-angel.webp','./js/cliente/temporada.js','./css/temporada.css','./js/cliente/despedida.js','./css/despedida.css','./img/cliente/playa-estrellas.webp','./css/isla41.css','./js/panel/consulta.js','./css/historial.css','./js/panel/semanal.js','./js/panel/seguimiento.js','./isla41.js','./ubicacion.js','./recorrido40.js','./css/recorrido40.css','./img/estado-tour.webp','./pestanas.js','./img/faro.webp','./img/arrecife.webp','./img/bienvenida-jrc.webp','./gestion38.js','./accesos38.js','./portal38.js','./ajustes38.js','./inicio38.js','./css/operacion.css','./img/jeep-riders.jpg','./img/jeep-riders-sello.jpg','./experiencia.js','./cuentas.js','./img/cliente/templo.webp','./img/cliente/isla-malecon.webp','./controles.js','./img/bmc.webp','./playa.jpg','./costa.jpg', './', './index.html', './firebase.js', './config.js', './mapa.js', './estilos.css',
  './css/tema.css',
  './css/recorrido.css',
  './css/tarjetas-y-selectores.css',
  './css/inicio.css',
  './css/mapa-y-ventanas.css',
  './css/cliente.css',
  './css/controles.css',
  './css/movil.css', './utiles.js', './datos.js', './rutas.js', './qr.js', './js/panel/reservas.js',
  './panel.js',
  './js/panel/formulario.js',
  './js/panel/historial.js',
  './js/panel/ligas.js',
  './js/panel/ventanas.js',
  './js/panel/lugares.js',
  './js/panel/gestion.js',
  './js/panel/cruceros.js', './cronometro.js', './cliente.js', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(path => c.add(new Request(new URL(path,self.location.href),{cache:'reload'})).catch(error => {if (compartidos.includes(path) || /\.(js|css|html|webp)$/.test(path)&&!path.includes('/img/')) throw error})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tours-') && k !== CACHE && k !== FOTOS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  // Se guardan la app y las librerías de Firebase (para abrir sin señal); los datos, fuentes y cruceros van directo
  if (r.method !== 'GET' || (u.origin !== location.origin && !u.href.startsWith('https://www.gstatic.com/firebasejs/'))) return;
  if (u.origin === location.origin && compartidos.some(p=>new URL(p,self.location.href).pathname===u.pathname)) {
    e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(m=>m||fetch(r)));
    return;
  }
  // Fotos: primero la copia guardada (abren al instante) y por detrás se busca si cambió
  if (u.origin === location.origin && u.pathname.includes('/img/')) {
    const red = caches.open(FOTOS).then(c => fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }));
    e.respondWith(caches.open(FOTOS).then(c => c.match(r)).then(m => m || caches.match(r)).then(m => m || red));
    e.waitUntil(red.catch(() => {}));
    return;
  }
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
// Avisos push (los manda avisos/worker.js)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.t || 'CozuMellow', { body: d.b || '', tag: d.tag, icon: 'icon-192.png', badge: 'favicon.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const g = e.notification.data && e.notification.data.gps;
  if (g && e.action === 'gpsok') {
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
      const w = l.find(c => c.url.startsWith(self.registration.scope) && !c.url.includes('?t='));
      if (w) { w.postMessage({ gps: g }); return; }
      return self.clients.openWindow('./');
    }));
    return;
  }
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => {
    const w = l.find(c => c.url.startsWith(self.registration.scope) && !c.url.includes('?t='));
    return w ? w.focus() : self.clients.openWindow('./');
  }));
});
