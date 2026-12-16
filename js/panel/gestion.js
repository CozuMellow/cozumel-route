const ENVIADOR='https://cozumellow-avisos.kukulcan-84.workers.dev';
const AVISOS=[['chat','💬','Mensaje nuevo','Cuando tu cliente te escribe'],['parada','🗺️','Piden una parada','Para que aceptes o rechaces'],['tour','⏰','Tu tour empieza pronto','1 hora antes'],['salir','🚙','Hora de salir de la parada','Faltan 5 min'],['barco','🚢','Regreso al barco','30 min antes de tu hora límite']];
let PUSH={subs:[],off:[]},miSub='';
const puedeAvisos=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const activado=()=>puedeAvisos()&&Notification.permission==='granted'&&PUSH.subs.some(s=>s.endpoint===miSub);
function guardaPush(o){PUSH=Object.assign({},PUSH,o);API.savePush(o).catch(()=>toast('No se pudo guardar. Revisa la conexión'))}
async function activaAvisos(){
  if(!puedeAvisos()){toast('En iPhone, primero agrega la app a la pantalla de inicio');return}
  try{
    if(await Notification.requestPermission()!=='granted'){toast('No diste permiso para las notificaciones');return}
    const r=await(await fetch(ENVIADOR+'/clave')).json(),reg=await navigator.serviceWorker.ready;
    const key=Uint8Array.from(atob(r.key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    let s=await reg.pushManager.getSubscription();
    if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    const j=s.toJSON();miSub=j.endpoint;
    guardaPush({subs:[...PUSH.subs.filter(x=>x.endpoint!==miSub),{endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth}].slice(-4),prueba:Date.now()});
    toast('✓ En un minuto te llega un aviso de prueba');render();
  }catch(e){toast('No se pudo activar. Revisa la conexión')}
}
function vAvisos(){const on=activado();return topBar('Notificaciones','datos')+`<p class="m">Te llegan aunque la app esté cerrada.</p>`+AVISOS.map(([k,i,t,s])=>row(i,`${t}<small>${s}</small>`,PUSH.off.includes(k)?'<b style="opacity:.6">○ No</b>':'<b style="color:#7dffb0">● Sí</b>',`data-a="avtipo" data-k="${k}"`)).join('')+`<button class="btn" data-a="avactivar">${on?'✓ ACTIVADOS · PROBAR':'ACTIVAR AVISOS'}</button>`}
/* ---------- selector de hora ---------- */
let reloj=null; // {w:'draft'|'enc', m: minutos desde medianoche}
const hora12=m=>`${Math.floor(m/60)%12||12}:${pad(m%60)}`,ampm=m=>m<720?'AM':'PM';
const btnHora=(w,v)=>`<button type="button" class="chip hbtn" data-a="hora" data-w="${w}" data-v="${v}">${toMin(v)==null?'Escoger hora':hora12(toMin(v))+' '+ampm(toMin(v))} 🕒</button>`;
function relojHTML(){
  const m=reloj.m,b=(txt,a,n,on)=>`<button type="button" class="chip${on?' on':''}" data-a="${a}" data-n="${n}" aria-label="${a==='hmas'?(n<0?'Restar ':'Sumar ')+Math.abs(n)+' minutos':n+' minutos'}">${txt}</button>`;
  return `<div class="relojbg"><div class="sheet reloj"><div class="top"><span>${reloj.t||'Hora de encuentro'}</span><button class="x" data-a="hno" aria-label="Cerrar">✕</button></div>
  <div class="rbig"><input class="rin" type="text" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Escribe la hora" value="${hora12(m)}"><span class="rap">${['AM','PM'].map(x=>`<button type="button" data-a="hapv" data-v="${x}" class="${ampm(m)===x?'on':''}">${x}</button>`).join('')}</span></div><p class="m c rtip">Desliza la hora o los minutos ↕ · Toca para escribir</p>
 <div class="ajustesHora46"><div>${b('−','hmas',-60)}<b>Hora</b>${b('+','hmas',60)}</div><div>${b('−','hmas',-5)}<b>5 min</b>${b('+','hmas',5)}</div></div>
 <div class="g4">${[0,15,30,45].map(x=>b(':'+pad(x),'hm',x,x===m%60)).join('')}</div>
 <button class="btn" data-a="hok">Confirmar hora</button></div></div>`;
}
function vDatos(){
 const d=S.datos||{};
 const item=(icon,title,hint,target)=>`<button class="cm-pref" data-a="go" data-v="${target}">${cmIcon(icon)}<span>${title}<small>${hint}</small></span>›</button>`;
 return topBar('Configuración')+`<section class="cm-settings"><button type="button" class="ay-menu" data-ayuda="">ⓘ Ayuda y glosario</button>
 <div class="card">
 ${item('id','Guías','Equipo Jeep Riders','guias')}
 ${item('pin','Vehículos','Jeep, buggy y otros','flota')}
 ${item('link','Accesos y ligas',total38()+' solicitudes pendientes','accesos')}
 ${item('chat','Respuestas rápidas',plantillas().length+' mensajes · Editar y ordenar','rapidas')}
 ${item('bell','Notificaciones',activado()?'Activas · Elegir avisos':'Activar y elegir avisos','avisos')}
 <button class="cm-pref" data-a="gpstog" role="switch" aria-checked="${gpsOn()}">${cmIcon('pin')}<span>Ubicación y GPS<small>Avisos de llegada y salida con la app abierta</small></span><i></i></button>
 <button class="chip" data-a="gpsPermiso">Permitir o comprobar ubicación</button>
 </div>
 ${selector42()}
 <details class="card"><summary>Datos de contacto</summary><p class="m">Visibles en la liga del cliente</p>${telefono41('wa','Mi WhatsApp',d.wa||PERFIL.wa)}<label>Mi correo<input type="email" data-me="mail" value="${esc(d.mail??PERFIL.mail)}"></label>
 <p class="m">Privados · para compartir por WhatsApp</p>
 ${telefono41('waJrc','Jeep Riders',d.waJrc)}${telefono41('waTaxi','Taxi',d.waTaxi)}
 <small>Si lo dejas vacío podrás elegir el contacto al compartir.</small></details>
 <details class="card"><summary>Recordatorio semanal</summary>
 <label>Aviso del sábado al abrir el panel<input type="time" data-me="sabado" value="${esc(d.sabado==='off'?'':d.sabado||'09:00')}"></label><small>Borra la hora para desactivarlo.</small></details>
 ${versionPanel()}</section>`
}
function permisoGPS(){
 if(!navigator.geolocation){toast('Ubicación no disponible');return}
 navigator.geolocation.getCurrentPosition(()=>{
  try{localStorage.setItem('cm_gps','1')}catch{}
  toast('Ubicación disponible · Avisos GPS activos');render()
 },e=>toast(e.code===1?'Permite la ubicación en los ajustes del navegador':'Revisa el GPS de tu teléfono'),{timeout:12000,maximumAge:30000})
}
const QUIEN={yo:['🚙','Mi tour'],jrc:['🤝','Referido'],taxi:['🚕','Taxi']};
const quienDe=t=>isJ(t)?'jrc':isT(t)?'taxi':'yo';
const ESTADO={pendiente:'Pendiente',confirmado:'Confirmado',terminado:'Terminado',cancelado:'Cancelado'};
const estK=t=>isLive(t)?'curso':ESTADO[t.estado]?t.estado:'pendiente',ESTI={pendiente:'⏳ Pendiente',confirmado:'✅ Confirmado',curso:'🌴 En curso',terminado:'🏁 Terminado',cancelado:'✖ Cancelado'};
function listaTours(){
  const l=[...S.tours].sort((a,b)=>a.date<b.date?1:-1).filter(t=>(fq==='todos'||quienDe(t)===fq)&&(fe==='todos'||(fe==='term'?t.estado==='terminado':t.estado!=='terminado'&&t.estado!=='cancelado')));
  return `<div class="cuatro">${[['todos','📋','Todos'],...Object.entries(QUIEN).map(([k,v])=>[k,...v])].map(([k,i,n])=>`<button class="chip ${fq===k?'on':''}" data-a="fq" data-k="${k}"><i>${i}</i>${n}</button>`).join('')}</div>
  <div class="chips mid">${[['todos','Cualquiera'],['prox','Próximos'],['term','Terminados']].map(([k,n])=>`<button class="chip ${fe===k?'on':''}" data-a="fe" data-k="${k}">${n}</button>`).join('')}</div>
  ${l.map(t=>{const q=quienDe(t),m=startMin(t);return `<div class="li tl e-${estK(t)}" data-a="open" data-id="${t.id}"><div class="ic">${QUIEN[q][0]}</div><div class="gr">${esc(t.client||'Sin nombre')}<small>${short(t.date)}${m!=null?' · '+fromMin(m):''}</small><em class="est ${estK(t)}">${ESTI[estK(t)]}</em>${quienDe(t)==='yo'&&t.estado==='terminado'&&!t.pagado&&liquidacion(semanaCM(t.date)).pendiente>0?' <em class="est cobrar">💰 Por cobrar</em>':''}${t.estado==='terminado'?(califDe(t)?` <em class="est star">${estrellas(califDe(t))}</em>`:' <em class="est nocal">Sin calificar</em>'):''} <em class="q ${q}">${QUIEN[q][1]}</em>${q==='taxi'?'':` <em class="q v">${esc(veh(t))}</em>`}${t.civ&&q==='yo'?' <em class="q civ">Civitatis</em>':''}${fichaResumen(t)}${ligasCM.ficha(t)}</div><button class="chip" data-a="editar" data-id="${t.id}" aria-label="Editar">✏️</button><button class="chip" data-a="borrar" data-id="${t.id}" aria-label="Borrar">🗑️</button></div>`}).join('')||'<p class="m c">No hay tours aquí.</p>'}`;
}
function vTodos(){return topBar('Mis tours')+listaTours()+(porBorrar?borrarHTML():'')}
function borrarHTML(){
  const t=tour(porBorrar);if(!t){porBorrar=null;return ''}
  return `<div class="shade" data-a="noborrar"></div><div class="modal"><div class="big">¿Borrar el tour de ${esc(t.client||'Sin nombre')}?</div><p class="m">${dayName(t.date,'es')}<br>Se borra para siempre, con sus ventas y su cierre, y su liga deja de abrir.</p><button class="btn" data-a="siborrar">🗑️ BORRAR</button><button class="btn ghost" data-a="noborrar">No, dejarlo</button></div>`;
}
const BONO_RES=100;
const CAPS={};
const resDe=(a,b)=>bonosRes().filter(r=>r.date>=a&&r.date<=b).length;
