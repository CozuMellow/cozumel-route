const ENVIADOR='https://cozumellow-avisos.kukulcan-84.workers.dev';
const AVISOS=[['chat','💬','Mensaje nuevo','Cuando tu cliente te escribe'],['parada','🗺️','Piden una parada','Para que aceptes o rechaces'],['tour','⏰','Tu tour empieza pronto','1 hora antes'],['salir','🚙','Hora de salir de la parada','Faltan 5 min'],['barco','🚢','Regreso al barco','30 min antes de tu hora límite']];
let PUSH={subs:[],off:[]},miSub='';
const puedeAvisos=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const activado=()=>puedeAvisos()&&Notification.permission==='granted'&&PUSH.subs.some(s=>s.endpoint===miSub);
function guardaPush(o){PUSH=Object.assign({},PUSH,o);API.savePush(o).catch(()=>toast('No se pudo guardar. Revisa la conexión'))}
// Solo se ejecuta al solicitar una prueba desde el panel privado.
let temporizadorPrueba;
function textoPruebaGuia(){
 try{
  const p=JSON.parse(localStorage.getItem('cm-prueba-guia-v1')||'null');
  if(!p||p.id!==PUSH.prueba||Date.now()-p.id>30*60000||!activado())return '';
  const local={activo:'activo en el navegador',aceptado:'aceptado por el navegador',rechazado:'bloqueado o no disponible'};
  const remoto={activo:'recibido y activo en el navegador',aceptado:'recibido y aceptado por el navegador',rechazado:'recibido, pero el navegador no pudo mostrarlo'};
  const pendiente=Date.now()-p.id<120000;
  const red=remoto[p.red]||(pendiente?'esperando hasta dos minutos':'sin confirmación en este teléfono');
  return 'Prueba local · '+local[p.local]+'. Internet · '+red+'.'
 }catch{return ''}
}
async function leerPruebaGuia(){
 clearTimeout(temporizadorPrueba);
 if(CLIENTE||V.v!=='avisos'||!textoPruebaGuia())return;
 try{
  const p=JSON.parse(localStorage.getItem('cm-prueba-guia-v1'));
  if(!p.red){
   const c=await caches.open('cm-prueba-guia-v1');
   const r=await c.match(new URL('prueba-avisos-local',location.href).href);
   const dato=r&&await r.json();
   if(dato?.id===p.id&&PUSH.prueba===p.id&&['activo','aceptado','rechazado'].includes(dato.resultado)){
    p.red=dato.resultado;
    localStorage.setItem('cm-prueba-guia-v1',JSON.stringify(p))
   }
  }
  const el=document.getElementById('estadoPruebaGuia');
  if(el)el.textContent=textoPruebaGuia();
  if(!p.red&&Date.now()-p.id<120000&&V.v==='avisos')temporizadorPrueba=setTimeout(leerPruebaGuia,3000)
 }catch{}
}
async function pruebaLocalGuia(reg,id){
 const tag='cm-local-'+id;
 let local='aceptado';
 try{
  await reg.showNotification('Ruta CozuMellow · Prueba local',{body:'Este aviso se generó en tu teléfono. La prueba por internet va por separado.',tag,data:{guia:true}})
 }catch{local='rechazado'}
 try{
  if(local!=='rechazado'&&(await reg.getNotifications({tag})).some(n=>n.tag===tag))local='activo'
 }catch{}
 try{
  if(PUSH.prueba!==id||CLIENTE)return;
  localStorage.setItem('cm-prueba-guia-v1',JSON.stringify({id,local}));
  leerPruebaGuia()
 }catch{}
}
let registrandoAvisos=false,estadoAvisos='';
async function activaAvisos(){
  if(registrandoAvisos||CLIENTE||window.cmLocal)return;
  if(!puedeAvisos()){toast('Este navegador no admite avisos push');return}
  const api=API;
  registrandoAvisos=true;
  let fallo='No se pudo conectar al servicio de avisos. Revisa tu conexión.';
  const estado=s=>{estadoAvisos=s;if(V.v==='avisos')repinta()};
  try{
    if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted'){
      estado('Activa el permiso de notificaciones para este sitio en tu teléfono.');return
    }
    estado('Conectando con el servicio de avisos…');
    const respuesta=await fetch(ENVIADOR+'/clave',{cache:'no-store',signal:AbortSignal.timeout(15000)});
    if(!respuesta.ok)throw Error();
    const r=await respuesta.json();
    const key=Uint8Array.from(atob(r.key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    if(key.length!==65||key[0]!==4)throw Error();
    fallo='El teléfono no pudo registrar los avisos. Revisa los permisos del sitio y vuelve a intentar.';
    let timer;
    const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>{timer=setTimeout(reject,15000)})]).finally(()=>clearTimeout(timer));
    let s=await reg.pushManager.getSubscription();
    if(s?.options?.applicationServerKey){
      const actual=new Uint8Array(s.options.applicationServerKey);
      if(actual.length!==key.length||actual.some((x,i)=>x!==key[i])){
        estado('La suscripción usa otra clave. No se cambió la suscripción existente.');return
      }
    }
    if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    const j=s.toJSON();
    if(!j.endpoint||!j.keys?.p256dh||!j.keys?.auth||API!==api||CLIENTE)throw Error();
    const registro={endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth};
    const subs=[...PUSH.subs.filter(x=>x.endpoint!==j.endpoint),registro].slice(-4);
    fallo='No se confirmó el registro en el servidor. Vuelve a intentar con conexión.';
    estado('Esperando confirmación del servidor. Mantén la conexión.');
    const prueba=Date.now();
    if(await api.savePush({subs,prueba})===false)throw Error();
    if(API!==api||CLIENTE)return;
    miSub=j.endpoint;
    PUSH={...PUSH,subs,prueba};
    pruebaLocalGuia(reg,prueba);
    estadoAvisos='Registro confirmado. Prueba solicitada. El aviso puede tardar un minuto.';
    toast('Prueba de notificación solicitada');
  }catch(e){
    estadoAvisos=e?.code==='permission-denied'?'El servidor rechazó el registro de avisos para esta cuenta.':fallo;
  }finally{
    registrandoAvisos=false;
    if(API===api&&V.v==='avisos')repinta()
  }
}
function vAvisos(){const on=activado();if(on&&textoPruebaGuia())queueMicrotask(leerPruebaGuia);return topBar('Avisos','datos')+`<p class="m">La prueba solicita dos avisos, uno local y otro por internet.</p>`+AVISOS.map(([k,i,t,s])=>row(i,`${t}<small>${s}</small>`,PUSH.off.includes(k)?'<b style="opacity:.6">○ No</b>':'<b style="color:#7dffb0">● Sí</b>',`data-a="avtipo" data-k="${k}"`)).join('')+`<button class="btn" data-a="avactivar" ${registrandoAvisos?'disabled':''}>${registrandoAvisos?'REGISTRANDO…':on?'✓ ACTIVADOS · PROBAR':'ACTIVAR AVISOS'}</button><p role="status" class="m">${esc(estadoAvisos)}</p><p id="estadoPruebaGuia" role="status" class="m">${esc(textoPruebaGuia())}</p>${on?'<button class="btn ghost" data-a="pruebaCliente12">Probar como cliente</button><p class="m" role="status" id="estadoCliente12"></p>':''}`}
/* ---------- selector de hora ---------- */
let reloj=null; // {w:'draft'|'enc', m: minutos desde medianoche}
const hora12=m=>`${Math.floor(m/60)%12||12}:${pad(m%60)}`,ampm=m=>m<720?'AM':'PM';
const btnHora=(w,v)=>`<button type="button" class="chip hbtn" data-a="hora" data-w="${w}" data-v="${v}">${toMin(v)==null?'Escoger hora':hora12(toMin(v))+' '+ampm(toMin(v))} 🕒</button>`;
function relojHTML(){
  const m=reloj.m,b=(txt,a,n,on)=>`<button type="button" class="chip${on?' on':''}" data-a="${a}" data-n="${n}" ${a==='hm'?'aria-pressed="'+on+'"':''} aria-label="${a==='hmas'?(n<0?'Restar ':'Sumar ')+Math.abs(n)+' minutos':n+' minutos'}">${txt}</button>`;
  return `<div class="relojbg"><div class="sheet reloj" role="dialog" aria-labelledby="tituloReloj"><div class="top"><span id="tituloReloj">${reloj.t||'Hora de encuentro'}</span><button data-cierre type="button" class="x" data-a="hno" aria-label="Cerrar">✕</button></div>
  <div class="rbig"><input class="rin" type="text" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Escribe la hora" value="${hora12(m)}"><span class="rap">${['AM','PM'].map(x=>`<button type="button" data-a="hapv" aria-pressed="${ampm(m)===x}" data-v="${x}" class="${ampm(m)===x?'on':''}">${x}</button>`).join('')}</span></div><p class="m c rtip">Desliza la hora o los minutos ↕ · Toca para escribir</p>
 <div class="ajustesHora46"><div>${b('−','hmas',-60)}<b>Hora</b>${b('+','hmas',60)}</div><div>${b('−','hmas',-5)}<b>5 min</b>${b('+','hmas',5)}</div></div>
 <div class="g4">${[0,15,30,45].map(x=>b(':'+pad(x),'hm',x,x===m%60)).join('')}</div>
 <button class="btn" data-a="hok">Confirmar hora</button></div></div>`;
}
function vDatos(){
 const item=(icon,title,hint,attrs)=>`<button type="button" class="cm-pref" ${attrs}>${cmIcon(icon)}<span title="${esc(hint)}">${title}${['link','bell','star'].includes(icon)?'<small>'+esc(hint.split(' · ')[0])+'</small>':''}</span><b aria-hidden="true">›</b></button>`;
 const ir=v=>`data-a="go" data-v="${v}"`,abrir=s=>`data-a="sheet" data-s="${s}" aria-haspopup="dialog"`;
 return topBar('Configuración')+`<section class="cm-settings ajustes37"><div class="card">
 ${item('id','Guías','Equipo Jeep Riders',ir('guias'))}
 ${item('car','Vehículos','Jeep, buggy y otros',ir('flota'))}
 ${item('link','Accesos y ligas',total38()+' pendientes',ir('accesos'))}
 ${item('chat','Respuestas rápidas',plantillas().length+' mensajes · Editar y ordenar',ir('rapidas'))}
 ${item('mail','Avisos al cliente',avisosGuia().length+' mensajes · Editar y ordenar',abrir('catalogoAvisos'))}
 ${item('bell','Mis notificaciones',activado()?'Activas · Elegir avisos':'Activar y elegir avisos',ir('avisos'))}
 ${item('pin','Ubicación y GPS','Avisos de llegada y salida',abrir('gps37'))}
 ${item('route','Rutas GPS privadas','Grabar, consultar y exportar recorridos','data-bitacora aria-haspopup="dialog"')}
 ${item('star','Temporada',temas42[actual42]||temas42.off,abrir('tema37'))}
 ${item('mail','Contacto','WhatsApp y correo electrónico',abrir('contacto37'))}
 ${item('calendar','Aviso semanal','Aviso del sábado al abrir el panel',abrir('semana37'))}
 ${item('ayuda37','Ayuda y glosario','Funciones, colores e iconos','data-ayuda="" aria-haspopup="dialog"')}
 </div>${versionPanel()}</section>`
}
function opciones37(tipo){
 const d=S.datos||{};
 if(tipo==='contacto37')return ['Datos de contacto',`<p>Visibles en la liga del cliente</p>${telefono41('wa','Mi WhatsApp',d.wa||PERFIL.wa)}
 ${telefono41('waPublico','Jeep Riders · WhatsApp para clientes',d.waPublico)}
 <small>Visible en Contacto para tours propios y referidos. Deja vacío para ocultarlo.</small>
 <label>Mi correo<input type="email" data-me="mail" value="${esc(d.mail??PERFIL.mail)}"></label>
 <p>Privados · para compartir por WhatsApp</p>
 ${telefono41('waJrc','Jeep Riders',d.waJrc)}${telefono41('waTaxi','Taxi',d.waTaxi)}
 <small>Si lo dejas vacío podrás elegir el contacto al compartir.</small>`];
 if(tipo==='semana37')return ['Recordatorio semanal',`<label>Aviso del sábado al abrir el panel<input type="time" data-me="sabado" value="${esc(d.sabado==='off'?'':d.sabado||'09:00')}"></label><small>Borra la hora para desactivarlo.</small>`];
 if(tipo==='tema37')return ['Temporada',selector42()];
 if(tipo==='gps37')return ['Ubicación y GPS',`<button class="cm-pref" data-a="gpstog" role="switch" aria-checked="${gpsOn()}">${cmIcon('pin')}<span>Avisos por GPS<small>Llegadas y salidas con la app abierta</small></span><i></i></button>
 <p role="status" id="permiso37">Al activar los avisos se comprueba la ubicación.</p>
 <small>La grabación de recorridos privados y el envío de ubicación al cliente se controlan por separado.</small>`];
}
async function comprobar37(){
 const b=document.querySelector('[data-a="gpstog"]'),p=document.getElementById('permiso37');
 if(!b||!p)return;
 if(!navigator.geolocation){b.disabled=true;b.setAttribute('aria-checked','false');p.textContent='Ubicación no disponible en este dispositivo.';return}
 if(!gpsOn()){p.textContent='Activa los avisos para solicitar acceso a tu ubicación.';return}
 try{
  const permiso=await navigator.permissions.query({name:'geolocation'});
  if(!b.isConnected||b.disabled)return;
  b.setAttribute('aria-checked',String(permiso.state==='granted'));
  p.textContent=permiso.state==='denied'?'La ubicación está bloqueada. Habilítala en los permisos del sitio y vuelve a activar los avisos.':permiso.state==='prompt'?'Activa los avisos para permitir el acceso a tu ubicación.':'Avisos activos con permiso de ubicación.'
 }catch{}
}
function permisoGPS(){
 const b=document.querySelector('[data-a="gpstog"]'),p=document.getElementById('permiso37');
 if(!navigator.geolocation||!b||!p||b.disabled)return;
 b.disabled=true;p.textContent='Comprobando ubicación…';
 navigator.geolocation.getCurrentPosition(()=>{
  try{localStorage.setItem('cm_gps','1')}catch{b.disabled=false;p.textContent='No se pudo guardar la preferencia.';return}
  b.disabled=false;b.setAttribute('aria-checked','true');p.textContent='Avisos GPS activos.';toast('Avisos GPS activos');render()
 },e=>{b.disabled=false;p.textContent=e.code===1?'Permite la ubicación en los ajustes del navegador y vuelve a intentarlo.':'Revisa el GPS de tu teléfono y vuelve a intentarlo.'},{timeout:12000,maximumAge:30000})
}
const QUIEN={yo:['🚙','Mi tour'],jrc:['🤝','Referido'],taxi:['🚕','Taxi']};
const quienDe=t=>isJ(t)?'jrc':isT(t)?'taxi':'yo';
const ESTADO={pendiente:'Pendiente',confirmado:'Confirmado',terminado:'Terminado',cancelado:'Cancelado'};
const estK=t=>isLive(t)?'curso':ESTADO[t.estado]?t.estado:'pendiente',ESTI={pendiente:'⏳ Pendiente',confirmado:'✅ Confirmado',curso:'🌴 En curso',terminado:'🏁 Terminado',cancelado:'✖ Cancelado'};
function filaReservaCM(t,cobrar,hist=false){
  const q=quienDe(t),m=startMin(t),id=esc(t.id),k=estK(t),nombre=esc(t.client||'Sin nombre');
  const extra=[q==='taxi'?'':esc(veh(t)),q==='yo'&&t.civ?'Civitatis':'',califDe(t)?estrellas(califDe(t)):k==='terminado'?'Sin calificar':''].filter(Boolean);
  const datos=extra.join(' · ')+fichaResumen(t)+ligasCM.ficha(t);
  return `<article class="cmReserva">
    <button class="cmAbrir" data-a="${hist?'hFicha':'open'}" data-id="${id}">
      <strong>${nombre}</strong><span>${short(t.date)}${m!=null?' · '+fromMin(m):''}</span>
      <span>${ESTI[k]} · ${QUIEN[q][1]}${cobrar?' · Por cobrar':''}</span>
    </button>
    ${hist?`<button class="chip" data-a="hMenu" data-id="${id}" aria-label="Opciones de ${nombre}">•••</button>`:`<button class="chip" data-a="editar" data-id="${id}" aria-label="Editar a ${nombre}">✎</button>`}
    ${datos||!hist?`<details><summary>Detalles${hist?'':' y opciones'}</summary>${datos}${hist?'':`<button class="chip" data-a="borrar" data-id="${id}">Borrar tour</button>`}</details>`:''}
  </article>`
}
function listaTours(){
  const l=[...S.tours].sort((a,b)=>a.date<b.date?1:-1).filter(t=>(fq==='todos'||quienDe(t)===fq)&&(fe==='todos'||(fe==='term'?t.estado==='terminado':t.estado!=='terminado'&&t.estado!=='cancelado')));
  return `<div class="cuatro">${[['todos','📋','Todos'],...Object.entries(QUIEN).map(([k,v])=>[k,...v])].map(([k,i,n])=>`<button class="chip ${fq===k?'on':''}" data-a="fq" data-k="${k}">${guiaOS.tile(({todos:'calendar',yo:'route',jrc:'people',taxi:'car'})[k],n)}</button>`).join('')}</div>
  <div class="chips mid">${[['todos','Cualquiera'],['prox','Próximos'],['term','Terminados']].map(([k,n])=>`<button class="chip ${fe===k?'on':''}" data-a="fe" data-k="${k}">${n}</button>`).join('')}</div>
  ${l.map(t=>filaReservaCM(t,quienDe(t)==='yo'&&t.estado==='terminado'&&!t.pagado&&liquidacion(semanaCM(t.date)).pendiente>0)).join('')||'<p class="m c">No hay tours aquí.</p>'}`;
}
function vTodos(){return topBar('Mis tours')+listaTours()+(porBorrar?borrarHTML():'')}
function borrarHTML(){
  const t=tour(porBorrar);if(!t){porBorrar=null;return ''}
  return `<div class="shade" data-a="noborrar"></div><div class="modal"><div class="big">¿Borrar el tour de ${esc(t.client||'Sin nombre')}?</div><p class="m">${dayName(t.date,'es')}<br>Se borra para siempre, con sus ventas y su cierre, y su liga deja de abrir.</p><button class="btn" data-a="siborrar">🗑️ BORRAR</button><button class="btn ghost" data-a="noborrar">No, dejarlo</button></div>`;
}
const BONO_RES=100;
const CAPS={};
const resDe=(a,b)=>bonosRes().filter(r=>r.date>=a&&r.date<=b).length;
