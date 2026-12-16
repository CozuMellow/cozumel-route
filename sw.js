// Service worker de CozuMellow Tours: permite instalar la app y abrirla aunque falle la señal.
// Arranque con recursos de la versión instalada.
const CACHE = 'tours-final-100-20261216-arranque1';
const FOTOS = 'tours-fotos'; // las fotos casi no cambian: se guardan aparte y no se borran al actualizar
const BASE = [
  './js/panel/actividades.js',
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
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(path => c.add(new Request(new URL(path,self.location.href),{cache:'reload'})).catch(error => {if (/\.(js|css|html|webp)$/.test(path)&&!path.includes('/img/')) throw error})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.open(CACHE).then(async next=>{
    for(const name of await caches.keys())if(name.startsWith('tours-')&&name!==CACHE&&name!==FOTOS){
      const old=await caches.open(name);
      for(const req of await old.keys())if(req.url.startsWith('https://www.gstatic.com/firebasejs/10.12.2/')){
        const hit=await old.match(req);if(hit)await next.put(req,hit).catch(()=>{});
      }
    }
  }).then(()=>caches.keys()).then(ks => Promise.all(ks.filter(k => k.startsWith('tours-') && k !== CACHE && k !== FOTOS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  const u = new URL(r.url);
  // Se guardan la app y las librerías de Firebase (para abrir sin señal); los datos, fuentes y cruceros van directo
  if (r.method !== 'GET' || (u.origin !== location.origin && !u.href.startsWith('https://www.gstatic.com/firebasejs/'))) return;
  // Fotos: primero la copia guardada (abren al instante) y por detrás se busca si cambió
  if (u.origin === location.origin && u.pathname.includes('/img/')) {
    const red = caches.open(FOTOS).then(c => fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }));
    e.respondWith(caches.open(FOTOS).then(c => c.match(r)).then(m => m || caches.match(r)).then(m => m || red));
    e.waitUntil(red.catch(() => {}));
    return;
  }
  const inicio=r.mode==='navigate' && [new URL('./',self.location.href).pathname,new URL('./index.html',self.location.href).pathname].includes(u.pathname);
  const fijo=u.origin!==location.origin || BASE.some(path=>new URL(path,self.location.href).pathname===u.pathname);
  if(!inicio&&!fijo)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const key=inicio?'./index.html':r;
    const hit=await cache.match(key,{ignoreSearch:true});
    if(hit && r.cache!=='reload')return hit;
    try{
      const res=await fetch(r,{signal:AbortSignal.timeout(7000)});
      if(!res.ok)return hit||res;
      if(!inicio)await cache.put(key,res.clone()).catch(()=>{});
      return res;
    }catch{return hit||Response.error()}
  })());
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
