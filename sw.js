importScripts('./gps-acciones.js');
const raiz=self.registration.scope;
// Service worker de CozuMellow Tours: permite instalar la app y abrirla aunque falle la señal.
// Arranque con recursos de la versión instalada.
const CACHE = 'tours-final-100-20270101-c12-avisos';
const FOTOS = 'tours-fotos'; // las fotos casi no cambian: se guardan aparte y no se borran al actualizar
const BASE = [
  "./",
  "./config.js",
  "./accesos38.js",
  "./ajustes38.js",
  "./app.js",
  "./apple-touch-icon.png",
  "./avisos-tour.css",
  "./avisos-tour.js",
  "./cliente.js",
  "./controles.js",
  "./costa.jpg",
  "./cronometro.js",
  "./css/ayuda.css",
  "./css/beta4.css",
  "./css/cierres.css",
  "./css/cliente.css",
  "./css/controles.css",
  "./css/despedida.css",
  "./css/historial.css",
  "./css/inicio.css",
  "./css/iris4.css",
  "./css/isla41.css",
  "./css/jornada.css",
  "./css/mapa-y-ventanas.css",
  "./css/movil.css",
  "./css/operacion.css",
  "./css/panel-base.css",
  "./css/panel-form.css",
  "./css/panel-isla.css",
  "./css/panel-jornada.css",
  "./css/panel-listas.css",
  "./css/panel-lugares.css",
  "./css/panel-ventanas.css",
  "./css/panel78.css",
  "./css/recorrido-guia.css",
  "./css/recorrido.css",
  "./css/recorrido40.css",
  "./css/revision8.css",
  "./css/tarjetas-y-selectores.css",
  "./css/tema.css",
  "./css/temporada.css",
  "./cuentas.js",
  "./datos.js",
  "./estilos.css",
  "./experiencia.js",
  "./favicon.png",
  "./firebase-arranque.mjs",
  "./firebase-compat.mjs",
  "./firebase.js",
  "./gestion38.js",
  "./gps-acciones.js",
  "./guia.css",
  "./guia.js",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./img/arrecife.webp",
  "./img/bf.webp",
  "./img/bienvenida-jrc.webp",
  "./img/bmc.webp",
  "./img/bp.webp",
  "./img/ced.webp",
  "./img/cliente/atardecer.webp",
  "./img/cliente/golondrina.webp",
  "./img/cliente/isla-arena.webp",
  "./img/cliente/isla-malecon.webp",
  "./img/cliente/mantarraya.webp",
  "./img/cliente/pez-angel.webp",
  "./img/cliente/playa-estrellas.webp",
  "./img/cliente/templo.webp",
  "./img/cm.webp",
  "./img/co.webp",
  "./img/ct.webp",
  "./img/estado-tour.webp",
  "./img/faro.webp",
  "./img/jd.webp",
  "./img/jeep-riders-sello.jpg",
  "./img/jeep-riders.jpg",
  "./img/mb.webp",
  "./img/pm.webp",
  "./img/ps.webp",
  "./img/rb.webp",
  "./img/sg.webp",
  "./img/th.webp",
  "./img/tq.webp",
  "./index.html",
  "./inicio38.js",
  "./isla.webp",
  "./isla41.js",
  "./js/acciones/cliente.js",
  "./js/acciones/lugares.js",
  "./js/acciones/panel.js",
  "./js/acciones/recorrido.js",
  "./js/acciones/reservas.js",
  "./js/ayuda/centro.js",
  "./js/ayuda/cliente.js",
  "./js/ayuda/ligas.js",
  "./js/ayuda/panel.js",
  "./js/bitacora8.js",
  "./js/cliente/calificaciones.js",
  "./js/cliente/despedida.js",
  "./js/cliente/temporada.js",
  "./js/costa8.js",
  "./js/datos/cliente.js",
  "./js/datos/graficos.js",
  "./js/datos/panel.js",
  "./js/datos/persistencia.js",
  "./js/interfaz/eventos.js",
  "./js/interfaz/hora.js",
  "./js/interfaz/navegacion.js",
  "./js/interfaz/recorrido.js",
  "./js/interfaz/vistas.js",
  "./js/panel/actividades.js",
  "./js/panel/consulta.js",
  "./js/panel/cruceros.js",
  "./js/panel/formulario.js",
  "./js/panel/gestion.js",
  "./js/panel/historial.js",
  "./js/panel/jornada.js",
  "./js/panel/ligas.js",
  "./js/panel/llegadas.js",
  "./js/panel/lugares.js",
  "./js/panel/recorrido-guia.js",
  "./js/panel/reservas.js",
  "./js/panel/salida.js",
  "./js/panel/seguimiento.js",
  "./js/panel/semanal.js",
  "./js/panel/ventanas.js",
  "./manifest.webmanifest",
  "./mapa.js",
  "./panel.js",
  "./pestanas.js",
  "./playa.jpg",
  "./portal38.js",
  "./portal-firebase.mjs",
  "./qr.js",
  "./recorrido40.js",
  "./rutas.js",
  "./ubicacion.js",
  "./utiles.js",
  "./vendor/firebase-app.js",
  "./vendor/firebase-auth.js",
  "./vendor/firebase-firestore.js"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(path => c.add(new Request(new URL(path,self.location.href),{cache:'reload'})).catch(error => {if (/\.(mjs|js|css|html|webp)$/.test(path)&&!path.includes('/img/')) throw error})))).then(() => self.skipWaiting()));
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
// Diagnóstico de la última prueba del guía. No se conserva el contenido del aviso.
async function registrarPruebaGuia(id,resultado){
 try{
  const c=await caches.open('cm-prueba-guia-v1');
  await c.put(new URL('prueba-avisos-local',raiz).href,new Response(JSON.stringify({id,resultado})))
 }catch{}
}
async function avisoPruebaGuia(d){
 const id=Number(d.tag.slice(2));
 let resultado='aceptado';
 try{
  await self.registration.showNotification(d.t.slice(0,180),{body:d.b.slice(0,300),tag:d.tag,icon:'icon-192.png',badge:'favicon.png',data:{guia:true},silent:false})
 }catch{
  try{
   await self.registration.showNotification('Avisos activados',{body:'Prueba por internet de Ruta CozuMellow',tag:d.tag,data:{guia:true}})
  }catch{await registrarPruebaGuia(id,'rechazado');return}
 }
 try{
  const lista=await self.registration.getNotifications({tag:d.tag});
  if(lista.some(n=>n.tag===d.tag))resultado='activo'
 }catch{}
 await registrarPruebaGuia(id,resultado)
}
// Los acuses son exclusivos de Avisar. Nunca transmiten el mensaje ni el endpoint.
async function acuseCliente12(data,estado){
 if(!claveTourAviso(data.tour)||!/^[a-f0-9]{64}$/.test(data.acuse||''))return;
 for(let i=0;i<2;i++)try{
  const r=await fetch('https://cozumellow-avisos.kukulcan-84.workers.dev/cliente/v1',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'acuse',tour:data.tour,token:data.acuse,estado}),credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5500)});
  if(r.ok||r.status<500)return
 }catch{}
}
async function mostrarCliente12(d){
 const data={tour:d.tour,vence:d.vence,acuse:d.acuse,ensayo:d.ensayo===true};
 const o={body:d.b.slice(0,1000),tag:d.tag,data};
 try{
  await self.registration.showNotification(d.t.slice(0,180),{...o,icon:'icon-192.png',badge:'favicon.png'})
 }catch{
  try{await self.registration.showNotification(d.t.slice(0,180),o)}
  catch{return acuseCliente12(data,'fallo')}
 }
 return acuseCliente12(data,'recibido')
}
// Mantener el contrato del Worker de Cloudflare que usa {t,b,tag}.
self.addEventListener('push',e=>{let d;try{d=e.data.json()}catch{return}if(!d||typeof d.t!=='string'||!d.t.trim()||typeof d.b!=='string'||typeof d.tag!=='string')return;
 const cliente=Object.prototype.hasOwnProperty.call(d,'tour');if(cliente&&(!claveTourAviso(d.tour)||!/^cm-cli:[a-f0-9]{64}$/.test(d.tag)||!Number.isSafeInteger(d.vence)||d.vence<=Date.now()||d.vence>Date.now()+6*60000))return;
 if(cliente&&/^[a-f0-9]{64}$/.test(d.acuse||'')){e.waitUntil(mostrarCliente12(d));return}
 if(!cliente&&/^x:[0-9]{13}$/.test(d.tag)){e.waitUntil(avisoPruebaGuia(d));return}
 e.waitUntil(self.registration.showNotification(d.t.slice(0,180),{body:d.b.slice(0,300),tag:d.tag.slice(0,180),icon:'icon-192.png',badge:'favicon.png',data:cliente?{tour:d.tour,vence:d.vence}:{guia:true}}))});
self.addEventListener('notificationclick',event=>{
 const data=event.notification.data||{};
 if(data.acuse)event.waitUntil(acuseCliente12(data,'abierto'));
 if(data.gps){
   event.notification.close();
   if(!gpsAcciones.valida(data.gps))return;
   // Tanto el cuerpo como el botón abren una revisión: nunca avanzan el tour solos.
   event.waitUntil((async()=>{
     if(!await gpsAcciones.guardar(raiz,data.gps))return;
     const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
     const w=list.find(x=>gpsAcciones.esPanel(x.url,raiz));
     if(w){await w.focus();w.postMessage({gpsPendiente:true})}
     else await self.clients.openWindow(raiz)
   })());
   return
 }
 if(data.ensayo===true||data.guia===true||(!data.tour&&!data.gps)){
   event.notification.close();
   event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const w=list.find(x=>gpsAcciones.esPanel(x.url,raiz));return w?w.focus():self.clients.openWindow(raiz)
   }));
   return
 }
 const k=data.tour;
 event.notification.close();
 if(!claveTourAviso(k)||data.vence!==undefined&&(!Number.isSafeInteger(data.vence)||data.vence<=Date.now()))return;
 const dest=new URL(raiz);dest.searchParams.set('t',k);if(['yo','jrc','taxi'].includes(event.notification.data.modo))dest.searchParams.set('modo',event.notification.data.modo);
 event.waitUntil(self.clients.matchAll({type:'window'}).then(list=>{
   const w=list.find(x=>{const u=new URL(x.url);return u.origin===new URL(raiz).origin&&u.searchParams.get('t')===k});
   return w?w.focus():self.clients.openWindow(dest.href)
 }))
});
const claveTourAviso=k=>typeof k==='string'&&/^[A-Za-z0-9_-]{16,63}$/.test(k);
