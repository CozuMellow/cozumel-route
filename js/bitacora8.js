// Solo el teléfono del titular. No escribir trayectos en el tour, chat, informes ni API.
const bitacora8=(()=>{
 let aviso="",db,activo=null,dialogo,lock,reloj,replay;
 const abrir=()=>db||(db=new Promise((ok,no)=>{
  const r=indexedDB.open('cozumellow-recorridos-8',1);
  r.onupgradeneeded=()=>{r.result.createObjectStore('sesiones');r.result.createObjectStore('puntos')};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
 }));
 async function tx(fn,mode='readwrite'){
  const base=await abrir();
  return new Promise((ok,no)=>{
   const t=base.transaction(['sesiones','puntos'],mode);
   const r=fn(t.objectStore('sesiones'),t.objectStore('puntos'));
   t.oncomplete=()=>ok(r?.result);t.onabort=()=>no(t.error)
  })
 }
 const rango=id=>IDBKeyRange.bound([id,0],[id,Number.MAX_SAFE_INTEGER]);
 const leer=id=>tx((s,p)=>p.getAll(rango(id)),'readonly');
 const auto=()=>localStorage.getItem('gps8-auto')!=='0';
 function intervalo(p,q){
  if(!q)return 0;
  if(p.h!=null&&q.h!=null&&Math.abs((p.h-q.h+540)%360-180)>22)return 3;
  const d=Math.hypot((p.lat-q.lat)*111190,(p.lon-q.lon)*104200);
  if(d<7&&(p.v??0)<.7)return 60;
  if(p.a>15||p.v==null)return 5;
  return p.v>=14?15:10
 }
 function estado(){
  const b=document.querySelector('[data-estado8]');
  if(b)b.textContent=activo?(activo.libre?'Manual · ':'Tour · ')+(activo.error||((activo.pausa?'En pausa':'Grabando')+' · '+activo.n+' puntos · '+(activo.prev?new Date(activo.prev.t).toLocaleTimeString():'Buscando GPS'))):(aviso||'Sin grabación activa')
 }
 function parar(fin=true,mensaje=''){
  const a=activo;if(!a)return;
  if(a.watch!=null)navigator.geolocation.clearWatch(a.watch);
  aviso=mensaje||(a.n?'Recorrido guardado en este dispositivo':'Sin puntos GPS para guardar');
  activo=null;
  if(fin){if(!a.libre)localStorage.removeItem('gps8-actual');if(lock)lock.release().catch(()=>{});if(dialogo?.open&&dialogo.querySelector('[data-estado8]'))menu()}
  estado()
 }
 function observar(a){
  a.error='';a.pausa=false;const token=a.token=Symbol();
  a.watch=navigator.geolocation.watchPosition(pos=>{
   if(activo!==a||a.pausa||a.token!==token)return;
   const c=pos.coords,p={t:Math.round(pos.timestamp),lat:c.latitude,lon:c.longitude,h:c.heading,v:c.speed,a:c.accuracy};
   if(!Number.isFinite(p.lat+p.lon+p.t+p.a)||p.a>65){a.error='Señal GPS débil';estado();return}
   if(a.prev&&p.t-a.prev.t<intervalo(p,a.prev)*1000)return;
   p.corte=!!a.corte||!!a.prev&&p.t-a.prev.t>95000;a.corte=false;
   a.prev=p;a.error='';
   tx((s,b)=>{b.put(p,[a.id,p.t]);s.put({id:a.id,t:a.t,fin:p.t,n:++a.n},a.id)}).then(estado).catch(()=>{if(a===activo){parar(true,'No hay espacio para guardar el GPS')}})
  },err=>{if(a!==activo||a.pausa||a.token!==token)return;a.error=err.code===1?'GPS sin permiso':'Esperando señal GPS';estado();if(err.code===1){parar(true,'Autoriza la ubicación para grabar el recorrido')}},{enableHighAccuracy:true,maximumAge:0,timeout:30000})
 }
 async function iniciar(t,manual=false){
  const libre=manual&&t===null;
  if(CLIENTE||activo||(!libre&&(!t||externo(t)||!isLive(t)||!manual&&(!auto()||!gpsOn()||t.demo48))))return;
  if(!navigator.geolocation||!window.indexedDB){aviso='Este dispositivo no permite grabar el GPS local';estado();return}
  const inicio=libre?Date.now():t.run.start;
  const id=libre?'manual_'+inicio:t.id+'_'+inicio,a=activo={id,t:inicio,n:0,libre};
  try{
   const pts=await leer(id);if(activo!==a)return;
   a.n=pts.length;a.prev=pts.at(-1);a.corte=!!a.prev;
   if(!libre)localStorage.setItem('gps8-actual',id);observar(a);estado()
  }catch{if(activo===a){parar(true,'No se pudo abrir el registro GPS local')}}
 }
 function revisar(){
  if(typeof localStorage==='undefined'||typeof ready==='undefined'||!ready||CLIENTE||!S?.tours)return;
  if(activo?.libre)return;
  const id=activo?.id||localStorage.getItem('gps8-actual');if(!id)return;
  const t=S.tours.find(x=>isLive(x)&&!externo(x)&&x.id+'_'+x.run.start===id);
  if(!t){if(activo)parar();else localStorage.removeItem('gps8-actual')}
  else if(!activo)iniciar(t,true)
 }
 function exportar(pts,tipo){
  const tramos=[];for(const p of pts){if(p.corte||!tramos.length)tramos.push([]);tramos.at(-1).push(p)}
  const xml=tipo==='gpx'?'<gpx version="1.1" creator="CozuMellow" xmlns="http://www.topografix.com/GPX/1/1"><trk>'+tramos.map(g=>'<trkseg>'+g.map(p=>`<trkpt lat="${p.lat}" lon="${p.lon}"><time>${new Date(p.t).toISOString()}</time></trkpt>`).join('')+'</trkseg>').join('')+'</trk></gpx>':
   '<kml xmlns="http://www.opengis.net/kml/2.2"><Placemark><MultiGeometry>'+tramos.map(g=>'<LineString><coordinates>'+g.map(p=>p.lon+','+p.lat).join(' ')+'</coordinates></LineString>').join('')+'</MultiGeometry></Placemark></kml>';
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([xml],{type:'application/xml'}));link.download='Cozumel-'+pts[0].t+'.'+tipo;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 function limpiar(){clearInterval(reloj);clearInterval(replay);if(lock){lock.release().catch(()=>{});lock=null}dialogo.classList.remove('oscuro8')}
 async function vela(){
  if(!dialogo?.open||!dialogo.classList.contains('oscuro8')||document.hidden)return;
  try{const l=await navigator.wakeLock.request('screen');if(!dialogo.open||!dialogo.classList.contains('oscuro8'))l.release();else{lock=l;l.onrelease=()=>{if(dialogo.querySelector('output'))dialogo.querySelector('output').textContent='Pantalla sin bloqueo activo'}}}
  catch{dialogo.querySelector('output').textContent='Este dispositivo puede apagar la pantalla'}
 }
 function expedicion(){
  dialogo.classList.add('oscuro8');dialogo.innerHTML='<b>Modo expedición</b><output>Pantalla activa</output><p data-estado8></p><label>Desliza para volver<input type="range" min="0" max="100" value="0"></label>';
  dialogo.querySelector('input').oninput=e=>{if(+e.target.value>=94)menu()};
  estado();reloj=setInterval(estado,5000);vela()
 }
 function ver(pts){
  limpiar();
  dialogo.innerHTML='<button data-volver>‹ Recorridos</button><svg viewBox="0 0 320 230"></svg><output></output><input aria-label="Punto del recorrido" type="range" min="0" value="0" max="'+(pts.length-1)+'"><div><button data-play>▶ / Ⅱ</button> <select aria-label="Velocidad"><option>1</option><option selected>5</option><option>15</option></select> puntos/s</div><button data-gpx>GPX</button> <button data-kml>KML</button>';
  const xs=pts.map(p=>p.lon*.937),ys=pts.map(p=>-p.lat),x=Math.min(...xs),y=Math.min(...ys),k=Math.min(290/(Math.max(...xs)-x||1e-6),200/(Math.max(...ys)-y||1e-6));
  const xy=xs.map((v,i)=>[15+k*(v-x),15+k*(ys[i]-y)]);
  const q=s=>dialogo.querySelector(s),slider=q('input');
  q('svg').innerHTML='<path fill="none" stroke="#77ffdc" stroke-width="2" d="'+xy.map((p,i)=>(i&&!pts[i].corte?'L':'M')+p.join(' ')).join(' ')+'"/><circle r="5" fill="#ffda58"/>';
  const pintar=()=>{const i=+slider.value,p=pts[i];q('circle').setAttribute('cx',xy[i][0]);q('circle').setAttribute('cy',xy[i][1]);q('output').textContent=new Date(p.t).toLocaleTimeString()+' · ±'+Math.round(p.a)+' m'+(p.corte?' · interrupción':'')};
  pintar();slider.oninput=pintar;q('[data-volver]').onclick=menu;
  q('[data-play]').onclick=()=>{if(replay){clearInterval(replay);replay=null;return}if(slider.value===slider.max)slider.value=0;replay=setInterval(()=>{slider.value=+slider.value+1;pintar();if(slider.value===slider.max){clearInterval(replay);replay=null}},1000/+q('select').value)};
  for(const tipo of ['gpx','kml'])q('[data-'+tipo+']').onclick=()=>exportar(pts,tipo)
 }
 async function menu(){
  if(CLIENTE)return;
  if(!dialogo){dialogo=document.createElement('dialog');dialogo.id='registro8';dialogo.setAttribute('aria-label','GPS privado');document.body.append(dialogo);dialogo.onclose=limpiar;document.addEventListener('visibilitychange',vela)}
  limpiar();replay=null;
  const t=S.tours.find(x=>isLive(x)&&!externo(x)&&!x.demo48)||S.tours.find(x=>isLive(x)&&!externo(x));
  dialogo.innerHTML='<header><h3 id="tituloGPS34">GPS privado</h3><button data-fin>Listo</button></header><p>Solo en este dispositivo. No se incluye en reportes ni ligas. Al bloquear el teléfono puede haber interrupciones.</p><label class="auto34"><input type="checkbox" '+(auto()?'checked':'')+'><span>Grabar al iniciar mis tours con GPS</span></label><p data-estado8 role="status"></p><div class="acciones34"></div><section></section>';
  if(!dialogo.open)dialogo.showModal();
  estado();dialogo.querySelector('[data-fin]').onclick=()=>dialogo.close();
  dialogo.querySelector('input').onchange=e=>localStorage.setItem('gps8-auto',e.target.checked?'1':'0');
  function boton(el,txt,fn){const b=document.createElement('button');b.textContent=txt;b.onclick=fn;el.append(b)}
  const d=dialogo.querySelector('div'),a=activo;
  if(a){
   const nota=document.createElement('small');
   nota.textContent=a.pausa?'El registro seguirá en pausa al cerrar.':'«Listo» cierra la ventana y sigue grabando. Para finalizar, toca «Detener y guardar».';
   d.before(nota);
   boton(d,a.pausa?'Continuar':'Pausar',()=>{if(a.pausa)observar(a);else{navigator.geolocation.clearWatch(a.watch);a.pausa=true;a.corte=true;if(!a.libre)localStorage.removeItem('gps8-actual')}if(!a.pausa&&!a.libre)localStorage.setItem('gps8-actual',a.id);menu()});
   boton(d,'Detener y guardar',()=>parar());boton(d,'Modo expedición',expedicion)
  }else{
   const comenzar=async tour=>{if(activo)return;await iniciar(tour,true);if(dialogo.open&&d.isConnected)menu()};
   boton(d,'Iniciar recorrido manual',()=>comenzar(null));
   if(t)boton(d,t.demo48?'Grabar tour de prueba':'Grabar tour actual',()=>comenzar(t))
  }
  const lista=dialogo.querySelector('section');
  try{const rows=await tx(s=>s.getAll(),'readonly');
   for(const r of rows.sort((a,b)=>b.t-a.t)){
    const fila=document.createElement('p');lista.append(fila);
    boton(fila,(String(r.id).startsWith('manual_')?'Manual · ':'Tour · ')+new Date(r.t).toLocaleString('es-MX')+' · '+r.n+' puntos',async()=>ver(await leer(r.id)));
    if(r.id!==activo?.id)boton(fila,'Eliminar',async()=>{if(confirm('¿Eliminar este recorrido del dispositivo?')){await tx((s,p)=>{s.delete(r.id);p.delete(rango(r.id))});menu()}})
   }
  }catch{lista.textContent='Almacenamiento local no disponible'}
 }
 document.addEventListener('click',e=>{if(!CLIENTE&&e.target.closest?.('[data-bitacora]'))menu()});
 return {iniciar,revisar,intervalo,parar}
})();
