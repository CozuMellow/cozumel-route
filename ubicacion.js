/* Cada salida tiene un canal aleatorio separado de la conversación.
   Autorización por salida o preferencia explícita en el teléfono del guía. */
const ubicacion=(()=>{
 let emisor=null,lector=null;
 const ahora=()=>Date.now();
 const camino=t=>!t.run&&!externo(t)&&t.etapa===3&&t.estado==='confirmado';
 // La recogida conserva el canal autorizado y su límite original de doce horas.
 const inicio=t=>t.gps40?.previo?t.gps40.inicio:(t.run?.start??ahora());
 const viva=t=>!!(t&&(isLive(t)||camino(t))&&!closedCM(t)&&t.estado!=='terminado'&&inicio(t)<=ahora()&&ahora()<inicio(t)+12*3600000);
 const canal=t=>viva(t)&&t.gps40?.hasta>ahora()?t.gps40:null;
 const misma=(s,t)=>s&&t&&s.id===t.id&&canal(t)?.k===s.k;
 function cerrarCanal(t){
  const g=t.gps40;if(!g)return;
  delete t.gps40;
  if(emisor?.k===g.k)parar(false);
  API.delPub(g.k).then(()=>g.llave&&API.purgarGPS?.(g.k)).catch(()=>toast('Revisa la conexión al cerrar el GPS'))
 }
 function preparar(t){
  const sala=externo(t)?t.sala38?.id:'propio';
  if(t.gps40&&(!canal(t)||!sala||t.gps40.hasta>Math.min(inicio(t)+12*3600000,venceDe(t)||Infinity)||t.gps40.sala!==sala||t.gps40.inicio!==inicio(t)||(!t.run&&!t.gps40.previo)))cerrarCanal(t);
  if(!viva(t)||!sala||t.gps40||(!externo(t)&&emisor?.id!==t.id))return;
  const desde=inicio(t),hasta=Math.min(desde+12*3600000,venceDe(t)||Infinity);
  const g=t.gps40={k:'gps40_'+rnd()+rnd(),sala,hasta,inicio:desde,previo:!t.run};
  if(externo(t))g.llave=b6438(crypto.getRandomValues(new Uint8Array(32)));
  else emisor.k=g.k;
  API.savePub(g.k,{activo:true,t:{vence:hasta,canalGPS:true}}).catch(()=>toast('No se pudo abrir el GPS'))
 }
 const valida=p=>Number.isFinite(p?.ts)&&p.ts>=ahora()-180000&&p.ts<=ahora()+10000&&
   Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&p.lat>20.23&&p.lat<20.64&&p.lon>-87.13&&p.lon< -86.69;
 async function cifrar(g,p){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const k=await crypto.subtle.importKey('raw',bytes38(g.llave),'AES-GCM',false,['encrypt']);
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,utf38(JSON.stringify(p)));
  return b6438(iv)+'.'+b6438(data)
 }
 async function descifrar(g,texto){
  const [iv,d]=texto.split('.');
  const k=await crypto.subtle.importKey('raw',bytes38(g.llave),'AES-GCM',false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes38(iv)},k,bytes38(d))))
 }
 async function publicar(s,p){
  if(s.equipo){
   const txt=await firmar38(s.firma,s.k,await cifrar(s.g,p));
   if(!p.off&&(s!==emisor||!misma(s,tour(s.id))||document.hidden))return;
   return API.sendMsg(s.k,'c',txt)
  }
  return API.savePub(s.k,{activo:true,t:{canalGPS:true,vence:Math.min(s.g.hasta,p.ts+180000),p}})
 }
 function indicador(){
  document.querySelectorAll('[data-gps-estado]').forEach(el=>{
   const s=emisor;if(s?.id!==el.dataset.gpsEstado)return;
   el.textContent=s.estado
  })
 }
 function leer(pos,s=emisor){
  if(!s||s!==emisor||!misma(s,tour(s.id))||document.hidden||!navigator.onLine)return;
  const c=pos.coords;
  if(!Number.isFinite(c.accuracy)||c.accuracy>100||ahora()-pos.timestamp>30000)return;
  const p={lat:+c.latitude.toFixed(4),lon:+c.longitude.toFixed(4),ts:Math.round(pos.timestamp),
   rumbo:Number.isFinite(c.heading)&&c.speed>1.5?Math.round(c.heading):null};
  if(!valida(p)||p.ts<s.g.inicio)return;
  if(s.p&&p.rumbo===null&&gDist([p.lat,p.lon],[s.p.lat,s.p.lon])>24)
    p.rumbo=Math.atan2((p.lon-s.p.lon)*.937,s.p.lat-p.lat)*180/Math.PI;
  if(p.rumbo===null)p.rumbo=s.p?.rumbo??0;
  if(!CLIENTE&&salidaCM.posicion(tour(s.id),p,c.accuracy)){save();render()}
  if(s.enviando||ahora()-s.ultimo<12000)return;
  s.enviando=true;s.ultimo=ahora();s.p=p;
  publicar(s,p).then(()=>{
   s.estado='Señal enviada · '+clock(p.ts);indicador()
  },()=>{s.estado='No se pudo enviar la ubicación';indicador()}).finally(()=>s.enviando=false)
 }
 function detenerSensor(s){
  if(s?.watch!=null){navigator.geolocation.clearWatch(s.watch);s.watch=null}
 }
 function parar(avisar=true){
  const s=emisor;if(!s)return;
  emisor=null;detenerSensor(s);
  if(avisar&&s.equipo&&s.g)publicar(s,{ts:ahora(),off:true}).catch(()=>{});
  if(!s.equipo&&avisar){
   const t=tour(s.id);if(t?.gps40?.k===s.k)cerrarCanal(t)
  }
 }
 function sensor(s){
  if(!s||s.watch!=null||document.hidden||!navigator.onLine)return;
  s.estado='Buscando señal GPS…';indicador();
  s.watch=navigator.geolocation.watchPosition(p=>leer(p,s),err=>{
    if(s!==emisor)return;
    if(err.code===1){if(!CLIENTE){recordar(permiso,false);recordar(bloqueo({id:s.id,date:tour(s.id)?.date}),true)}parar();if(!CLIENTE)save();render();toast('Ubicación sin permiso');return}
    s.estado='Esperando mejor señal';indicador()
  },{enableHighAccuracy:true,maximumAge:5000,timeout:25000})
 }
 const permiso='cm-gps-auto-jornada', bloqueo=t=>'cm-gps-pausa:'+t.id+':'+t.date;
 function preferencia(k){try{return localStorage.getItem(k)==='1'}catch{return false}}
 function recordar(k,v){try{localStorage.setItem(k,v?'1':'0')}catch{toast('No se pudo guardar la preferencia de GPS')}}
 function auto(t){
  return !!(t&&!t.demo48&&!CLIENTE&&!personal38&&!externo(t)&&!t.incidente?.pausa&&gpsOn()&&preferencia(permiso)&&!preferencia(bloqueo(t)))
 }
 function automatico(t){
  if(!ready||!navigator.onLine||!auto(t)||!viva(t)||document.hidden||emisor)return;
  activar(t,true);
  if(misma(emisor,t))return true
 }
 function estado(t){
  if(t.demo48)return 'Ruta simulada';
  if(misma(emisor,t))return emisor.estado||'Buscando señal GPS…';
  if(!viva(t))return 'GPS privado';
  return auto(t)&&!navigator.onLine?'GPS sin conexión':'GPS sin compartir'
 }
 function opcion(t){
  if(window.cmLocal)return "<small>Usa GPS privado en la barra superior para grabar en este dispositivo.</small>";
  if(t.demo48)return '<small>Demostración · No se comparte tu ubicación real.</small>';
  const on=preferencia(permiso);
  return btnCM('jAuto',on?'✓ GPS automático · Desactivar':'Autorizar GPS automático','aria-pressed="'+on+'"','chip')+
   '<small>En tus tours, comparte la ubicación de este teléfono con quienes tengan la liga desde «Voy en camino» hasta el final. Mantén la app visible.'+(!gpsOn()?' Activa Ubicación y GPS en Configuración.':'')+'</small>'
 }
 A.jAuto=()=>{
  const t=tour(V.id);if(CLIENTE||!t||externo(t)||t.demo48||V.v!=='jornada')return false;
  const on=!preferencia(permiso);recordar(permiso,on);
  if(!on&&misma(emisor,t))parar();
  if(on){recordar(bloqueo(t),false);automatico(t)}
 };
 function activar(t,autorizado=false,aceptado=false){
  if(!viva(t)||!navigator.geolocation||!navigator.onLine||!RT.ruta(t).ok)return;
  if(CLIENTE&&(!personal38||!externo(t)||!canal(t)?.llave))return;
  if(!CLIENTE&&externo(t))return;
  if(emisor&&emisor.id!==t.id){toast('Detén primero la ubicación de la otra salida');return}
  if(misma(emisor,t))return;
  if(!aceptado&&!(autorizado&&auto(t))){
   const nombre=first(t),clave=t.clave;
   guiaOS.decision('Compartir ubicación','Quienes tengan la liga de '+nombre+' podrán ver tu ubicación durante el tour. Mantén la app abierta. Puedes detener el envío cuando quieras.','Compartir GPS',()=>{
    const actual=tour(t.id);
    if(actual&&actual.clave===clave&&first(actual)===nombre&&viva(actual))activar(actual,false,true)
   });return
  }
  if(!CLIENTE)recordar(bloqueo(t),false);
  const s=emisor={id:t.id,equipo:!!personal38,firma:personal38&&{key:personal38.key,priv:personal38.priv},ultimo:0};
  if(!CLIENTE)preparar(t);
  s.g=canal(t);if(!s.g){parar(false);return}
  s.k=s.g.k;sensor(s)
 }
 function boton(t){
  if(window.cmLocal)return "";
  if(!viva(t)||!RT.ruta(t).ok||(CLIENTE?!personal38||!t.gps40?.llave:externo(t)))return '';
  const activo=misma(emisor,t);
  return '<div class="gps-emite">'+btnCM('compartirGPS',activo?'◉ Detener GPS compartido':'📍 Compartir GPS del tour','data-id="'+esc(t.id)+'"','chip '+(activo?'on':''))+
   (activo?'<small data-gps-estado="'+esc(t.id)+'">'+esc(emisor.estado||'Buscando señal…')+'</small>':'')+'</div>'
 }
 A.compartirGPS=d=>{
   const t=tour(d.id);if(!t)return false;
   if(misma(emisor,t)){if(!CLIENTE)recordar(bloqueo(t),true);parar()}
   else if(!navigator.onLine||!navigator.geolocation){toast('Revisa conexión y permisos de ubicación');return false}
   else activar(t)
 };
 function validar(){
  if(!emisor)return;
  const s=emisor;
  if(!misma(s,tour(s.id))||(s.equipo&&(!personal38||s.firma.key!==personal38.key))){
   parar(false);return
  }
  if(document.hidden||!navigator.onLine){
   detenerSensor(s);s.estado='GPS en pausa · mantén la app visible y en línea';indicador()
  }else sensor(s)
 }
 function recibir(l,p){
  if(lector!==l||!p||!Number.isFinite(p.ts)||p.ts<=l.fecha||p.ts>ahora()+10000||p.ts<l.g.inicio)return;
  if(!p.off&&!valida(p))return;
  l.fecha=p.ts;l.p=p.off?null:p
 }
 function desconectar(){
  const l=lector;lector=null;
  if(l){l.stop?.();clearTimeout(l.retry)}
 }
 function escuchar(t){
  const g=canal(t);
  if(lector&&g?.k===lector.k)return;
  desconectar();if(!g||personal38)return;
  const l=lector={k:g.k,g,fecha:0};
  const fallo=()=>{if(l===lector){clearTimeout(l.retry);l.retry=setTimeout(conectar,30000)}};
  function conectar(){
   if(l!==lector)return;
   l.stop?.();
   if(!g.llave)l.stop=API.watchPub(g.k,o=>{if(o?.activo)recibir(l,o.t?.p);else l.p=null},fallo);
   else if(t.sala38&&API.ultimasGPS)l.stop=API.ultimasGPS(g.k,async rows=>{
    const ms=await mensajes38(rows,{...t.sala38,id:g.k});
    for(const m of ms)if(m.de==='g')try{recibir(l,await descifrar(g,m.txt))}catch{}
   },fallo)
  }
  conectar()
 }
 function punto(t){
  const g=canal(t);if(!g)return null;
  const p=emisor?.k===g.k?emisor.p:lector?.k===g.k?lector.p:null;
  return valida(p)?p:null
 }
 function actualizar(){
  validar();
  const t=(V.v==='cliente'&&clPage===1&&!V.expirada||V.v==='equipo'&&V.id)&&S?tour(V.id):null;
  if(canal(t)&&!document.hidden)escuchar(t);else desconectar()
 }
 for(const evento of ['online','offline','pageshow'])addEventListener(evento,actualizar);
 document.addEventListener('visibilitychange',actualizar);
 addEventListener('pagehide',()=>{detenerSensor(emisor);desconectar()});
 return {automatico,auto,estado,opcion,canal,preparar,cerrarCanal,activar,boton,actualizar,punto,validar}
})();
