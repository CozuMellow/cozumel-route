// Invitación por tour y dispositivo. El permiso se pide solo tras tocar el botón.
const avisosTour=(()=>{
 const vistos=new Set(),identidad=()=>CLIENTE&&V.v==='cliente'&&!V.own&&!V.expirada?tour(V.id)?.clave||null:null;
 const key=t=>t?.clave&&identidad()===t.clave?'cm-webpush:firebase:v1:'+t.clave:null;
 function leer(t){try{const k=key(t),v=k&&localStorage.getItem(k);const o=v&&JSON.parse(v);return o&&['on','seen'].includes(o.estado)?o:null}catch{return null}}
 function guardar(t,v){try{const k=key(t);if(!k)return false;localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 const activo=t=>leer(t)?.estado==='on';
 const nuevoToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
 async function api(body,cuenta=identidad()){if(!cuenta||identidad()!==cuenta||body.tour!==cuenta||!API?.avisoCliente)throw Error('Liga no confirmada');const data=await API.avisoCliente(body);if(identidad()!==cuenta||data?.ok!==true)throw Error('Cambio no confirmado');return data}
 function abrir(t,en){
  if(document.querySelector('#cmAvisos')||!t?.clave||cerrada(t))return;
  const cuentaDialogo=identidad(),L=(es,eng)=>en?eng:es;
  const d=document.createElement('dialog');d.id='cmAvisos';d.setAttribute('aria-labelledby','cmAvisosTitulo');d.lang=en?'en':'es';
  d.innerHTML=`<div class="cabAviso"><div class="cmCampana" aria-hidden="true">🔔</div><button data-cierre type="button" class="cmSalir" aria-label="${L('Cerrar','Close')}">✕</button></div>
   <h2 id="cmAvisosTitulo" tabindex="-1" autofocus>${L('¡Mantente conectado con tu guía!','Stay connected with your guide!')}</h2>
   <ul>
    <li>🚙 <span>${L('Entérate cuando vaya en camino.', 'Know when I’m on my way.')}</span></li>
    <li>📍 <span>${L('Recibe avisos de llegada.', 'Get arrival alerts.')}</span></li>
    <li>💬 <span>${L('Mantente al día durante tu tour.', 'Stay updated during your tour.')}</span></li>
   </ul>
   <button class="cmActivar"></button><p role="status" aria-live="polite"></p>
   <section><b>📸 ${L('¡Quédate con los recuerdos, no con la app!','Keep the memories, not the app!')}</b>
   <p>${L('Si tomamos fotos, tendrás 30 días para descargarlas.','If we take photos, you’ll have 30 days to download them.')}</p>
   <p>${L('¡No te preocupes! Instalar la app es opcional. Si la instalas, puedes desinstalarla al terminar tu tour.','Don’t worry! Installing the app is optional. If you install it, you can uninstall it after your tour.')} 🌴</p></section>`;
  const b=d.querySelector('.cmActivar'),status=d.querySelector('[role=status]');
  const etiqueta=()=>{b.textContent=activo(t)?L('Desactivar avisos del tour','Turn off tour alerts'):L('Activar notificaciones','Enable notifications')};
  etiqueta();
  d.querySelector('.cmSalir').onclick=()=>d.close();
  d.onclose=()=>{if(identidad()===cuentaDialogo&&!leer(t))guardar(t,{estado:'seen'});d.remove()};
  b.onclick=async()=>{
   if(b.disabled)return;
   const off=activo(t),cuenta=identidad();
   if(cuenta!==cuentaDialogo){status.textContent=L('La cuenta cambió. Cierra y vuelve a abrir los avisos.','The account changed. Close and reopen alerts.');return}
   if(!API?.avisoCliente){status.textContent=L('Servicio de avisos no disponible.','Alerts service unavailable.');return}
   if(window.cmLocal||V.own||!CLIENTE){status.textContent=L('Vista de prueba · no se cambian suscripciones.','Preview · subscriptions are not changed.');return}
   if(!cuenta||cuenta!==t.clave){status.textContent=L('Liga no verificada. Reabre la app con conexión.','Link not verified. Reopen the app online.');return}
   if(!off&&!puedeAvisos()){
    status.textContent=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?
     L('En Safari, toca Compartir → Agregar a inicio. Abre la app desde su ícono y vuelve a intentarlo.','In Safari, tap Share → Add to Home Screen. Open the app from its icon and try again.'):
     L('Este navegador no admite avisos push. Puedes seguir tu tour aquí.','This browser doesn’t support push alerts. You can still follow your tour here.');return
   }
   b.disabled=true;status.textContent=L('Conectando…','Connecting…');
   try{
    if(!off&&Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted'){
     status.textContent=L('Sin permiso. Puedes activarlo desde los ajustes de tu navegador.','Permission not granted. You can enable notifications in your browser settings.');return
    }
    const run=async()=>{if(identidad()!==cuenta)throw Error('Liga distinta');const anterior=leer(t)||{estado:'seen'}, token=anterior.token||nuevoToken();
    if(off){
     if(!anterior.token)throw Error('Registro sin identificar');
     await api({tour:t.clave,token,op:'off'},cuenta);
     const local=guardar(t,{estado:'seen',token});etiqueta();
     status.textContent=local?L('Avisos desactivados para este tour.','Tour alerts turned off.'):L('Baja confirmada; no se pudo actualizar el indicador local.','Deactivation confirmed; local indicator could not be updated.');return
    }
    // Guardar la capacidad antes de la red: permite reintentar sin duplicar el registro.
    if(!guardar(t,{estado:'seen',token}))throw Error('Almacenamiento no disponible');
    const {key}=await api({tour:t.clave,op:'key'},cuenta);
    const applicationServerKey=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,12000))]);
    let sub=await reg.pushManager.getSubscription();
    if(sub?.options?.applicationServerKey){const actual=new Uint8Array(sub.options.applicationServerKey);if(actual.length!==applicationServerKey.length||actual.some((v,i)=>v!==applicationServerKey[i]))throw Error('Clave de aviso distinta')}
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
    if(!sub||identidad()!==cuenta)throw Error('Sin suscripcion');
    await api({tour:t.clave,token,sub:sub.toJSON(),lang:en?'en':'es',op:'on'},cuenta);
    const local=guardar(t,{estado:'on',token});etiqueta();
    status.textContent=local?L('Registro confirmado. Recibirás avisos mientras el tour esté vigente.','Registration confirmed. You will receive alerts while your tour is active.'):L('Registro confirmado; no se pudo actualizar el indicador local.','Registration confirmed; local indicator could not be updated.');
    };
    if(navigator.locks)await navigator.locks.request('cm-aviso-cliente:'+t.clave,run);else await run();
   }catch{status.textContent=L('No se pudo confirmar el cambio. Revisa tu conexión y vuelve a intentarlo.','Couldn’t confirm the change. Check your connection and try again.')}
   finally{b.disabled=false}
  };
  document.body.append(d);d.showModal();
  const saved=leer(t);if(saved?.token&&API?.avisoCliente){b.disabled=true;api({tour:t.clave,token:saved.token,op:'status'},cuentaDialogo).then(r=>{if(d.isConnected&&identidad()===cuentaDialogo){guardar(t,{estado:r.active?'on':'seen',token:saved.token});etiqueta()}}).catch(()=>{if(d.isConnected)status.textContent=L('No se pudo verificar el registro remoto.','Could not verify remote registration.')}).finally(()=>{b.disabled=false})}
 }
 function inicio(){
  if(V.v!=='cliente'||sheet||V.expirada||document.querySelector('#cmInicio'))return;
  const q=new URLSearchParams(location.search),demo=q.has('avisos')&&q.has('vista');
  if(!CLIENTE&&!demo)return;
  const t=tour(V.id);if(!t?.clave||cerrada(t))return;
  const k=key(t)||'sin-cuenta:'+t.clave;if(vistos.has(k)||!demo&&leer(t))return;
  vistos.add(k);abrir(t,demo&&q.has('idioma')?q.get('idioma')==='en':(clLang||t.lang)==='en')
 }
 A.avisosTour=()=>{const t=tour(V.id);if(t)abrir(t,(clLang||t.lang)==='en');return false};
 document.addEventListener('cmAbierto',inicio);
 return {inicio,activo}
})();
const consultasAvisos=new Map();
function consultarAvisos(){
 const box=document.getElementById('cmSuscripciones'),t=sel();
 if(!box||!t||CLIENTE)return;
 if(window.cmLocal){box.textContent='🧪 Modo local · sin suscripciones remotas';return}
 const cuenta=API?.gpsCuenta?.();if(!cuenta||!API?.contarAvisosCliente){box.textContent='🔔 Estado de avisos no disponible';return}
 const k=cuenta+':'+t.clave;let q=consultasAvisos.get(k);
 if(!q||Date.now()-q.fecha>15000){
  const tarea=API.contarAvisosCliente(t.clave);
  q={fecha:Date.now(),tarea};consultasAvisos.set(k,q);
  if(consultasAvisos.size>50)consultasAvisos.delete(consultasAvisos.keys().next().value)
 }
 const vigente=()=>box.isConnected&&sel()?.clave===t.clave&&API?.gpsCuenta?.()===cuenta;
 q.tarea.then(n=>{if(vigente())box.textContent=n?'🟢 Avisos · '+n+' dispositivo'+(n===1?' registrado':'s registrados'):'⚪ Sin dispositivos registrados'})
 .catch(()=>{if(vigente())box.textContent='🔔 Estado de avisos no disponible'})
}

// Avisos privados del guía: solo tras identificar una cuenta. No se solicita permiso aquí.
function avisoGuiaUnaVez(tipo,items,formato,sistema){
 const cuenta=API?.gpsCuenta?.();if(CLIENTE||!gpsAcciones.cuentaOk(cuenta)||!items.length)return Promise.resolve(false);
 const pref='cm-aviso-guia:'+cuenta+':'+tipo+':';
 const run=async()=>{
  if(CLIENTE||API?.gpsCuenta?.()!==cuenta)return false;
  const nuevos=[];
  try{
   for(const x of items){const k=pref+String(x.id);if(localStorage.getItem(k))continue;localStorage.setItem(k,'1');nuevos.push(x)}
  }catch{return false}
  if(!nuevos.length)return false;
  const texto=formato(nuevos);toast(texto);
  if(sistema&&window.Notification?.permission==='granted'&&navigator.serviceWorker){
   try{const reg=await navigator.serviceWorker.getRegistration?.();
    if(reg&&API?.gpsCuenta?.()===cuenta&&!CLIENTE)await reg.showNotification('CozuMellow',{body:texto,tag:'cm-guia:'+cuenta.slice(0,16)+':'+tipo, data:{guia:true}})
   }catch{}
  }
  return true
 };
 return navigator.locks?navigator.locks.request(pref,run):run()
}
