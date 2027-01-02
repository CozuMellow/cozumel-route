/* Herramientas del recorrido. Solo se publica la selección explícita de pubDe. */
const operador=t=>isT(t)?'propio':'jeep';
const jeep=t=>operador(t)==='jeep';
const empresa=t=>jeep(t)?'Jeep Riders Cozumel':'CozuMellow Tour Guide';
const gracias=(t,en)=>en?'Thank you for choosing '+empresa(t)+'!':'¡Gracias por elegir '+empresa(t)+'!';
const btnCM=(a,title,attrs='',cls='chip')=>`<button type="button" class="${cls}" data-a="${a}" ${attrs}>${title}</button>`;
const fld=(name,title,v='',type='text',extra='')=>`<label>${title}<input name="${name}" type="${type}" value="${esc(v??'')}" ${type==='number'?'min="0" step="0.01" inputmode="decimal"':''} ${extra}></label>`;
const selCM=(name,title,items,value)=>`<label>${title}<select name="${name}">${items.map(([id,n])=>`<option value="${esc(id)}" ${value===id?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
const areaCM=(name,title,v)=>`<label>${title}<textarea rows="4" name="${name}">${esc(v||'')}</textarea></label>`;
function modalCM(title,body,submit,label='Guardar'){
 const d=document.createElement('dialog');d.className='cm-box';
 d.innerHTML=`<form><div class="top"><span>${esc(title)}</span><button data-cierre type="button" aria-label="Cerrar" class="x">×</button></div>${body}<p role="alert" class="y"></p>${submit?`<button class="btn">${label}</button>`:''}</form>`;
 document.body.append(d);d.querySelector('.x').onclick=()=>d.close();d.onclose=()=>d.remove();
 d.querySelector('form').onsubmit=e=>{
   e.preventDefault();if(!submit)return;
   const err=submit(Object.fromEntries(new FormData(e.target)));
   if(typeof err==='string'){d.querySelector('[role=alert]').textContent=err;return}
   d.close();if(!CLIENTE)save();render()
 };
 d.showModal();return d
}
function ordenCM(t){
 // Misma salida, sentido y accesos que el itinerario. Ordenar una copia
 // evita tocar la selección manual o la secuencia de una actividad.
 const stops=[],sinGPS=[];
 for(const c of LUG)if(actividades.disponible(t,c))(RT.posDe(c)?stops:sinGPS).push(c);
 RT.ordena({...t,rt:1,man:false,stops});
 return stops.concat(sinGPS)
}
const opcionesCM=t=>ordenCM(t).filter(c=>actividades.posible(t,c));
const cabeCM=(t,c)=>!!c&&costoAgregar(t,c)<=cupoDe(t);
function sugeridas(t){
 if(!t.stops.length||cerrada(t)||(t.run?.segs&&t.run.cur===t.run.segs.length-1))return [];
 const ids=new Set(t.sugeridas||[]);
 return ids.size?opcionesCM(t).filter(c=>ids.has(c.id)&&cabeCM(t,c)):[]
}
function opcionesExtra(t){
 const n=sugeridas(t).length;
 return `<details class="card" id="opciones" ${V.extras?'open':''}><summary>✨ Sugerir paradas · ${n||'Desactivado'}</summary>
 <p class="m">${t.stops.length?'Disponibles '+hm(cupoDe(t))+'. Cada opción incluye traslado y se calcula por separado.':'Elige primero las paradas del tour.'}</p>
 ${t.stops.length?`<div class="sqs">${opcionesCM(t).map(c=>{
 const m=costoAgregar(t,c),r=cupoDe(t)-m,on=(t.sugeridas||[]).includes(c.id);
 return cuadro({...c,n:(r<0?'🔴 ':r<15?'🟡 ':'🟢 ')+c.n+' · '+(m>=0?'+':'')+m+' min'},on&&r>=0,`data-a="sugerir" data-id="${esc(c.id)}" ${r<0?'disabled':''}`)
 }).join('')}</div><small>🟡 Menos de 15 min libres · 🔴 Excede el tiempo</small>`:''}</details>`
}
function ajustesTour(t){
 return `<div class="card">
 <div class="chips wrap">${btnCM('civCM','Reserva Civitatis','',t.civ?'chip on':'chip')}${btnCM('fotoCM','📸 CozuMellow Memories','',t.fotos?'chip on':'chip')}</div>
 <label>Saldo por cobrar · 0 si está pagado<input type="number" min="0" inputmode="decimal" data-d="pendiente" value="${esc(t.pendiente||'')}" placeholder="0"></label>
 <div class="chips wrap">${['USD','MXN'].map(m=>btnCM('divCM',m,'data-m="'+m+'"',(t.divisa||'USD')===m?'chip on':'chip')).join('')}${btnCM('porCM',t.porPersona?'Por persona':'Total del grupo')}</div></div>`
}
const adeudo=t=>Math.max(0,Math.round(num(t.pendiente)*(t.porPersona?(+t.a + +t.n):1)*100)/100);
const divCM=t=>t.divisa==='MXN'?'MXN':'USD';
const restoCM=t=>Math.max(0,adeudo(t)-num(t.cierre?.[divCM(t)==='MXN'?'saldoM':'saldoU']));
function avisoSaldo(t,en){
 const saldo=CLIENTE?t.saldoCliente:restoCM(t);
 return saldo?`<div class="cm-debt">${en?'Please pay your guide before boarding':'Paga a tu guía antes de subir al vehículo'} · <b>${money(saldo,divCM(t))}</b></div>`:''
}
function solicitud(t,en){
 const E=(a,b)=>en?b:a;
 return `<p>${E('¿Cómo fue tu experiencia con','How was your experience with')} ${empresa(t)}?</p><p>${!guiaDe(t)||isT(t)?E('Gracias por tu opinión.','Thank you for your feedback.'):E('Tu opinión sincera me ayuda mucho. Si puedes, menciona a tu guía, Fernando.','Your honest feedback helps me. Please mention your guide, Fernando, if you can.').replace('Fernando',esc(guiaDe(t)))}</p>${cmResena(en,t)}`
}
let recordada='',popupCM='';
function relojCM(){
 if(!S||!V)return;
 if(CLIENTE){
   const t=tour(V.id);if(!t||cerrada(t)||!t.pideReview||popupCM===t.pideReview||document.querySelector('dialog[open]'))return;
   try{if(localStorage.getItem('review:'+V.id)==String(t.pideReview)){popupCM=t.pideReview;return}}catch{}
   const en=clLang==='en';popupCM=t.pideReview;
   const d=modalCM(en?'Share your experience':'Comparte tu experiencia',solicitud(t,en),null);
   if(en)d.querySelector('[data-cierre]').setAttribute('aria-label','Close');
   const later=document.createElement('button');later.className='btn ghost';later.textContent=en?'Maybe later':'Más tarde';later.onclick=()=>d.close();d.append(later);
   try{localStorage.setItem('review:'+V.id,String(popupCM))}catch{}
   return
 }
 if(!ready)return;
 for(const t of S.tours.filter(x=>isLive(x)&&!isT(x)&&!x.pideReview&&!x.cerrada)){
 const s=curSeg(t);if(!s||s.k!=='s'||t.run.cur!==t.run.segs.length-2||s.pausedAt)continue;
 const m=left(s)/60000;
 if(m<=20&&recordada!==t.id){recordada=t.id;toast('⭐ Última parada · recuerda pedir la reseña')}
 if(m<=15&&t.autoReview){t.pideReview=Date.now();save();repinta()}}
}
function reviewTools(t){
 if(isT(t))return '';
 return `<div class="card"><b>⭐ ${t.pideReview?'Reseña solicitada':'Solicitar reseña'}</b><div class="chips wrap">
 ${t.pideReview?'':btnCM('requestCM','Avisar al cliente')}${btnCM('showQR','Mostrar QR')}${btnCM('copyReview','Compartir enlace')}
 ${btnCM('autoReview','Automática · 15 min','',t.autoReview?'chip on':'chip')}${btnCM('markReview',t.pideReview?'Desmarcar':'Marcar solicitada')}</div>${cmResena(false,t)}</div>`
}
function enlaceReview(en){return 'https://www.tripadvisor.com.mx'+TRIP}
async function comparteCM(url){
 try{if(navigator.share)await navigator.share({url});else{await copiar(url);toast('✓ Enlace copiado')}}catch(e){if(e.name!=='AbortError')prompt('Enlace',url)}
}
const tempCM={},draftChat={};
function plantillaBase(){
 return [
 ['👋','Bienvenida','¡Hola, {nombre}! Soy Fernando, tu guía local. ¡Gracias por elegir {empresa}! 🌴','Hi {nombre}! I’m Fernando, your local guide. Thank you for choosing {empresa}! 🌴'],
 ['📍','Encuentro','Nos vemos a las {hora} en {lugar}.','See you at {lugar} at {hora}.'],
 ['🚙','En camino','¡Voy en camino, {nombre}! Mi vehículo es {vehiculo}.','I’m on my way, {nombre}! Look for {vehiculo}.'],
 ['📌','Llegué','Ya estoy en {lugar}.','I’m here at {lugar}.'],
 ['⏳','Retraso','Voy con un poco de retraso. Gracias por tu paciencia.','I’m running a little late. Thanks for your patience.'],
 ['☀️','Recordatorio','¡Nos vemos mañana a las {hora}!','See you tomorrow at {hora}!'],
 ['🙏','Despedida','¡Gracias por elegir {empresa}, {nombre}! Espero que te lleves un pedacito de Cozumel en tu corazón.','Thanks for choosing {empresa}, {nombre}! Take a little piece of Cozumel home in your heart.'],
 ['⭐','Reseña','Tu opinión sobre {empresa} me ayuda mucho. Si puedes, menciona a Fernando. {resena}','Your honest review of {empresa} helps me. Please mention Fernando if you can. {resena}'],
 ['☕','Café','Si quieres invitarme un café, aquí tienes el enlace. ¡Gracias! {cafe}','If you’d like to buy me a coffee, here’s the link. Thank you! {cafe}'],
 ['📲','Instalar','Abre {liga} y guarda tu tour en tu celular antes de salir.','Open {liga} and save your tour on your phone before we leave.'],
 ['📸','Recuerdos','¡Tus fotos y videos están listos! Descárgalos gratis en {liga}. Si quieres invitarme un café, encontrarás el botón ahí.','Your photos and videos are ready! Download them for free at {liga}. You can also buy me a coffee there if you wish.']
 ].map(([icon,n,es,en])=>({icon,n,es,en}))
}
const plantillas=()=>S.datos?.respuestas||plantillaBase();
function personaliza(t,p,lang){
 const en=lang==='en',o={nombre:first(t),empresa:empresa(t),hora:startMin(t)!=null?fromMin(startMin(t)):'—',lugar:t.meet?.[lang]||t.place||t.pier||'—',barco:t.ship||'—',vehiculo:veh(t),resena:enlaceReview(en),cafe:CAFE,liga:ligaDe(t)};
 if(externo(t)&&p.n==='Bienvenida')return (en?'Hi ':'¡Hola, ')+first(t)+'! '+gracias(t,en)+' '+saludo38(t,en);
 return (externo(t)?p[lang].replaceAll('Fernando',guiaDe(t)||empresa(t)).replaceAll('{cafe}',''):p[lang]).replace(/\{(\w+)\}/g,(m,k)=>o[k]??m)
}
// La campana envía al instante. Su catálogo es independiente del chat y de las notificaciones.
const iconosAviso=[['car','Vehículo'],['pin','Ubicación'],['time','Hora'],['people','Grupo'],['map','Mapa'],['route','Ruta'],['flag','Bandera'],['bell','Campana'],['chat','Mensaje'],['check','Listo']];
const avisosBase=()=>[
 ['car','Ya voy llegando','Ya voy llegando 🚙','I’m almost there 🚙'],
 ['pin','Los espero en el jeep','Los espero en el jeep','I’m waiting at the jeep'],
 ['time','Salimos en 5 minutos','Salimos en 5 minutos ⏱️','We leave in 5 minutes ⏱️'],
 ['map','Estoy en el punto de encuentro','Ya estoy en el punto de encuentro.','I’m at the meeting point.'],
 ['chat','¿Dónde están?','¿Me pueden decir dónde están para encontrarnos?','Could you tell me where you are so we can meet?'],
 ['route','Voy con retraso','Voy con un poco de retraso. Gracias por su paciencia.','I’m running a little late. Thanks for your patience.'],
 ['people','Volvamos al vehículo','Es hora de regresar al vehículo, por favor.','Please head back to the vehicle now.'],
 ['bell','Revisen sus cosas','Antes de salir, revisen que lleven todas sus pertenencias.','Before we leave, please check that you have all your belongings.'],
 ['flag','Hora de regresar','Es hora de iniciar el regreso. Nos vemos en el vehículo.','It’s time to head back. See you at the vehicle.']
].map(([icon,n,es,en])=>({icon,n,es,en}));
const avisosGuia=()=>S.datos?.avisosCliente??avisosBase();
function guardarAvisosGuia(lista){
 (S.datos??={}).avisosCliente=lista
}
function botonesAviso(t){
 const lista=avisosGuia(),en=t.lang==='en';
 const botones=lista.map(p=>btnCM('aviso',guiaOS.tile(p.icon,esc(p.n)),
  'data-t="'+esc(en?p.en:p.es)+'"','btn ghost')).join('');
 return '<p class="m">'+(lista.length?'Los avisos pueden verse en la pantalla bloqueada. Enviar en '+(en?'inglés':'español')+'.':'Aún no tienes avisos.')+'</p>'+
  '<div class="osAcciones">'+botones+'</div>'+
  btnCM('sheet','Editar avisos','data-s="catalogoAvisos"','chip')
}
function resumenAviso(p){
 const normalizar=v=>v.normalize('NFC').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
 return normalizar(p.n)===normalizar(p.es)?'':'<small>'+esc(p.es)+'</small>'
}
function catalogoAvisos(){
 const volver=V.v==='dia'?btnCM('sheet','‹ Volver a avisos','data-s="avisar"'):'';
 return '<div class="barraAvisos">'+volver+btnCM('editarAviso','＋ Nuevo aviso')+'</div>'+
  '<div class="listaAvisos">'+avisosGuia().map((p,i)=>btnCM('editarAviso',cmIcon(p.icon)+
  '<span><b>'+esc(p.n)+'</b>'+resumenAviso(p)+'</span>'+cmIcon('edit'),'data-i="'+i+'"','filaAviso')).join('')+'</div>'
}
function editarAviso(d){
 const lista=avisosGuia(),nuevo=d.i==null,i=nuevo?lista.length:+d.i,p=lista[i]||{};
 const posiciones=Array.from({length:lista.length+Number(nuevo)},(_,k)=>[String(k),String(k+1)]);
 const form=fld('n','Texto del botón',p.n,'text','maxlength="40" required')+
  '<div class="two">'+selCM('icon','Icono',iconosAviso,p.icon||'bell')+selCM('orden','Posición',posiciones,String(i))+'</div>'+
  areaCM('es','Mensaje en español',p.es)+areaCM('en','Mensaje en inglés',p.en);
 const dialog=modalCM(nuevo?'Nuevo aviso':'Editar aviso',form,v=>{
  const {icon,orden}=v,n=v.n.trim(),es=v.es.trim(),en=v.en.trim();
  if(!n||!es||!en)return 'Completa el botón y los dos mensajes.';
  if(Math.max(es.length,en.length)>1000)return 'Usa hasta 1000 caracteres por mensaje.';
  const copia=lista.slice();
  if(!nuevo)copia.splice(i,1);
  copia.splice(+orden,0,{icon,n,es,en});guardarAvisosGuia(copia)
 });
 dialog.classList.add('editorAviso');
 if(!nuevo){
  const del=document.createElement('button');del.type='button';del.className='btn ghost';del.textContent='Eliminar aviso';
  del.onclick=()=>guiaOS.decision('Eliminar aviso','¿Quitar «'+p.n+'» de la campana?','Eliminar',()=>{
   guardarAvisosGuia(lista.filter((_,k)=>k!==i));dialog.close()
  });
  dialog.append(del)
 }
 return false
}
function listaPlantillas(){
 return topBar('Respuestas rápidas','datos')+`<section class="cm-settings">
 ${btnCM('editarRapida','＋ Nueva respuesta','','btn')}
 <div class="card">${plantillas().map((p,i)=>`<button class="cm-pref" data-a="editarRapida" data-i="${i}"><i>${esc(p.icon)}</i><span>${esc(p.n)}<small>${esc(p.es)}</small></span>›</button>`).join('')}</div></section>`
}
function rapidList(){const cfg=S.datos??={};return cfg.respuestas??=plantillaBase()}
function elegirRapida43(){
 const t=sel(),lang=tempCM[t.id]||t.lang||'en';
 const opciones=plantillas().map((p,i)=>{
  if(externo(t)&&/cafe|café|coffee/i.test(p.n+p.es+p.en))return '';
  return `<button type="button" data-plantilla="${i}"><span aria-hidden="true">${esc(p.icon)}</span>${esc(p.n)}</button>`
 }).join('');
 const dlg=modalCM('Respuestas rápidas · '+lang.toUpperCase(),`<div class="respuestas43">${opciones}<button type="button" data-plantilla="nueva"><span>＋</span>Nueva</button></div>`);
 dlg.classList.add('selector43');
 dlg.addEventListener('click',e=>{
  const b=e.target.closest('[data-plantilla]');if(!b)return;
  const i=b.dataset.plantilla;dlg.close();
  if(sheet!=='chat'||sel()?.id!==t.id)return;
  if(i==='nueva')A.editarRapida({});
  else A.rapid({i})
 });
 return false
}
function elegirVigencia43(t){
 const actual=t.hasta?'fecha':t.dura||'1';
 const filas=[...DURA,['fecha','Fecha personalizada']].map(([k,n])=>
   `<label><input type="radio" name="dur" value="${k}" ${actual===k?'checked':''}>${esc(n)}</label>`).join('');
 const dlg=modalCM('Vigencia de la liga','<div class="plazos43">'+filas+'</div>'+fld('hasta','Fecha de vencimiento en Cozumel',t.hasta||t.date||today(),'date'),v=>{
   if(v.dur==='fecha'&&!v.hasta)return 'Selecciona una fecha';
   t.hasta=v.dur==='fecha'?v.hasta:'';t.dura=v.dur==='fecha'?'1':v.dur
 });
 const fecha=dlg.querySelector('[name=hasta]');
 function mostrar(){fecha.closest('label').hidden=fecha.disabled=dlg.querySelector('[name=dur]:checked').value!=='fecha'}
 dlg.addEventListener('change',mostrar);mostrar();return false
}
function chatCM(t,admin,en=false){
 const lang=tempCM[t.id]||t.lang||'en',key=(admin?'f':'c')+t.id;
 const quick=admin?`<div class="barraRapida43">${btnCM('chatLang',lang.toUpperCase(),'aria-label="Cambiar idioma de las respuestas"','chip on')}${btnCM('rapidas43','Respuestas rápidas','aria-haspopup="dialog"')}${btnCM('editarRapida','＋','aria-label="Nueva respuesta"')}</div>`:'';
 const hi=admin?'':`<div class="msg hola">${en?'Hi':'¡Hola'}, ${esc(first(t))}! 👋 ${gracias(t,en)} ${externo(t)?esc(saludo38(t,en)):""} ${en?'How can I help?':'¿Cómo te puedo ayudar?'}</div>`;
 return `<div class="chatbox cm-talk"><div class="hilo">${hi}${thread(salidaCM.chat(t,admin?t.lang==='en':en),admin?'f':'c',en)}</div>${quick}
 <div class="cm-write"><textarea id="say" rows="1" wrap="soft" aria-label="${en?'Message':'Mensaje'}" data-chatkey="${esc(key)}" maxlength="1000" placeholder="${en?'Type a message…':'Escribe un mensaje…'}">${esc(draftChat[key]||'')}</textarea>${btnCM('say','➤',`aria-label="${en?'Send':'Enviar'}" data-de="${admin?'f':'c'}"`,'chip on')}</div></div>`
}
function growCM(el){if(!el)return;el.style.height='auto';el.style.height=Math.min(156,el.scrollHeight+3)+'px'}
document.addEventListener('input',e=>{if(e.target.id==='say'){draftChat[e.target.dataset.chatkey]=e.target.value;growCM(e.target)}});
function chatSize(){
 const vv=window.visualViewport,h=Math.floor(vv?.height||innerHeight);
 document.documentElement.style.setProperty('--cm-height',h+'px');
 document.documentElement.style.setProperty('--cm-y',(vv?.offsetTop||0)+'px');
 const campo=document.activeElement;
 if(campo?.closest('.contenidoHoja')&&campo.matches('textarea,input')&&vv?.scale===1){
  requestAnimationFrame(()=>{
   if(document.activeElement!==campo)return;
   const zona=campo.closest('.contenidoHoja'),r=campo.getBoundingClientRect(),area=zona.getBoundingClientRect();
   if(r.top<area.top||r.height>area.height)zona.scrollTop+=r.top-area.top-5;
   else if(r.bottom>area.bottom)zona.scrollTop+=r.bottom-area.bottom+5
  })
 }
 document.documentElement.classList.toggle('typingCM',document.activeElement?.id==='say'&&innerHeight-h>90)
}
if(window.visualViewport){visualViewport.addEventListener('resize',chatSize);visualViewport.addEventListener('scroll',chatSize);chatSize()}
function ajustarGracias26(raiz=document){
 const el=raiz.querySelector('#app .cm-brand .jrc-gracias');
 if(!el||!el.clientWidth)return;
 const linea=document.createRange();
 linea.selectNodeContents(el);
 el.style.fontSize='14px';el.removeAttribute('data-wrap');
 const ancho=linea.getBoundingClientRect().width;
 if(ancho>el.clientWidth-3){
  el.setAttribute('data-wrap','')
 }
}
window.addEventListener('resize',()=>ajustarGracias26());
// Reducir el aire entre tarjetas solo cuando exceden la altura disponible.
function encajarInicio28(raiz=document){
 const vista=raiz.querySelector('#app.cli.p0:has(>.tabs13)');
 const cuerpo=vista?.querySelector(':scope > .cm-welcome[lang]');
 if(!cuerpo||vista.classList.contains('cm-arrastre'))return;
 const alto=Math.floor(window.visualViewport?.height||innerHeight);
 cuerpo.removeAttribute('data-ajuste');
 if(vista.offsetHeight>alto)cuerpo.dataset.ajuste='1';
 if(vista.offsetHeight>alto)cuerpo.dataset.ajuste='2'
}
let marcoInicio28=0;
function medirInicio28(){
 if(!marcoInicio28)marcoInicio28=requestAnimationFrame(()=>{marcoInicio28=0;encajarInicio28()})
}
window.addEventListener('resize',medirInicio28);
window.visualViewport?.addEventListener('resize',medirInicio28);
document.fonts?.ready.then(medirInicio28);
function afterCM(){
 const chat=document.querySelector('#app[data-panel] > .cm-adminchat');
 if(chat){
  chat.setAttribute('role','dialog');
  chat.setAttribute('aria-modal','true');
  chat.setAttribute('aria-label','Chat con el cliente');
  // render() reconstruye todo el panel al cerrar el chat.
  for(const el of chat.parentElement.children)if(el!==chat)el.inert=true;
 }
 ajustarGracias26();
 const x=document.querySelector('#say');if(x)growCM(x);
 if(window.visualViewport)chatSize();
 encajarInicio28()
}
const galleryKey=t=>t.clave+'_mem';
const endOfDay=d=>d?Date.parse(d+'T00:00:00-05:00')+86400000:0;
const closedCM=t=>{const v=t.vence??venceDe(t);return !!(t.cerrada||t.estado==='cancelado'||(v&&Date.now()>=v))};
const driveOK=s=>/^https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/[\w-]+(?:[?#][^\s]*)?$/.test(s||'');
let memories=null,stopMemory,fin46=null,stopFin46;
function publicarFin46(t){
 if(!t.clave||!API.savePub)return;
 const key=t.clave+'_fin',ok=t.estado!=='cancelado'&&!!(t.run?.end||t.estado==='terminado');
 const data=ok?{activo:true,t:{finalizado:true,quien:quienDe(t),guiaNombre:guiaDe(t).trim().split(/\s+/)[0],anterior:califDe(t)||0}}:{activo:false,t:{}};
 const val=JSON.stringify(data);
 if(lastPub[key]===val)return;
 lastPub[key]=val;API.savePub(key,data).catch(()=>{delete lastPub[key];toast('No se pudo guardar la despedida')})
}
function watchMemory(key){
 if(!stopFin46)stopFin46=API.watchPub(key+'_fin',o=>{
  fin46=o?.t?.finalizado?o.t:null;
  if(fin46?.anterior)votos46.set(key,fin46.anterior);else if(fin46)observarVoto46(key);
  if(V.expirada)pintaCerrada();else if(S.tours.length)repinta()
 },()=>{fin46=null;stopFin46=null;if(V.expirada)pintaCerrada()});
 if(!stopMemory)stopMemory=API.watchPub(key+'_mem',o=>{memories=o?.t||null;if(V.expirada)pintaCerrada();else if(S.tours.length)repinta()},()=>{memories={estado:'error'};stopMemory=null;if(V.expirada)pintaCerrada();else if(S.tours.length)repinta()})
}
function publicGallery(t){
 const g=t.galeria||{hasta:addDays(t.date||today(),29)};
 const datos={vence:endOfDay(g.hasta),url:g.url||"",marca:{quien:quienDe(t),guiaNombre:guiaDe(t).trim().split(/\s+/)[0]}};
 const visible=estadoFotos(t)==='live';
 datos.estado=estadoFotos(t);
 const pending=visible||estadoFotos(t)==='wait'&&t.estado==='terminado'&&datos.vence>Date.now();
 if(!visible)datos.url='';
 if(!pending)datos.vence=0;
 const key=galleryKey(t),value=JSON.stringify(datos);
 if(lastPub[key]===value)return;
 lastPub[key]=value;
 API.savePub(key,{activo:true,t:datos}).catch(()=>{delete lastPub[key];toast('No se pudo actualizar la galería')})
}
function galleryCM(t,en){
 const g=CLIENTE?memories:t?.galeria?.publica&&t.fotos?{url:t.galeria.url,vence:endOfDay(t.galeria.hasta)}:null;
 const L=(a,b)=>en?b:a;
 if(g?.estado==='expired'||g?.url&&Date.now()>=g.vence||!CLIENTE&&t&&estadoFotos(t)==='expired')return '';
 if(CLIENTE&&g?.estado==='error')return t?.fotos?'<div class="card">'+L('No se pudo consultar la galería. Vuelve a abrir la liga.','Gallery unavailable. Please reopen the link.')+'</div>':'';
 if(CLIENTE&&!g&&t?.fotos)return '<div class="card">'+L('Consultando disponibilidad de fotos…','Checking photo availability…')+'</div>';
 if(!g||!driveOK(g.url))return (g?.estado==='wait'||t?.fotos&&finVista(t)&&!closedCM(t))?`<div class="card">📸 CozuMellow Memories · ${L('Preparando tus recuerdos gratuitos','Preparing your free photos and videos')}</div>`:'';
 return `<a class="fotos42" target="_blank" rel="noopener noreferrer" href="${esc(g.url)}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 8H9L12 4H20L23 8H30V28H2Z"/><circle cx="16" cy="18" r="7"/></svg><span>CozuMellow Memories<b>${L('Ver mis fotos y videos','View my photos & videos')}</b><small>${L('Abrir Drive · Quedan ','Open Drive · ')+Math.ceil((g.vence-Date.now())/86400000)+L(' días · Hasta',' days left · Through')} ${new Date(g.vence-1).toLocaleDateString(en?'en-US':'es-MX',{timeZone:'America/Cancun'})}</small></span>›</a>`
}
const finVista=t=>t.estado==='terminado'||t.run?.end||closedCM(t);
function marks(t){return t.tareas||{}}
function marcaCM(t,k,l){
 const ok=marks(t)[k];return btnCM('marca',(ok?'✓ ':'○ ')+l+(ok?' · '+cuando(ok):''),`data-id="${t.id}" data-k="${k}"`,'li ck2 '+(ok?'ok':''))
}
const cobrado=t=>num(t.cierre?.saldoM)+num(t.cierre?.saldoU);
const efectivo=t=>showT({MXN:num(t.cierre?.saldoM),USD:num(t.cierre?.saldoU)});
function recoger(t){
 return restoCM(t)?btnCM('cobrar','💵 Cobrar antes de subir · '+money(restoCM(t),divCM(t)),'data-id="'+t.id+'"','btn cm-cash'):adeudo(t)?'<p class="g">✓ Saldo cobrado</p>':''
}
function entregar(t){
 if(!cobrado(t))return '';
 return btnCM('entregar',marks(t).efectivo?'✓ Entregado a '+esc(t.recibe)+' · '+cuando(marks(t).efectivo)+' · '+efectivo(t):'💵 Entregar '+efectivo(t),'data-id="'+t.id+'"','btn ghost')
}
function finalTareas(t){
 return btnCM('cierre',t.reporte?'✓ Revisar cierre':'📋 Completar cierre','data-id="'+t.id+'"','btn ghost')+memoriaPanel(t)
}
function postCM(t){
 if(t.estado!=='terminado')return '';
 return (V.v==='detalle'?'':finalTareas(t))+vigencia(t)+btnCM('finLiga',t.cerrada?'Reactivar liga':'🔒 Cerrar liga del cliente','data-id="'+t.id+'"','btn ghost')
}
function textoVigencia(t){
 const v=t.vence??venceDe(t);
 return closedCM(t)?'Liga cerrada':v?'Vigente hasta '+new Date(v-1).toLocaleString('es-MX',{timeZone:'America/Cancun',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Sin límite'
}
function vigencia(t,mostrarFecha=true){
 return `<div class="card vigencia43">${ligasCM.ficha(t)}${mostrarFecha?'<b>'+textoVigencia(t)+'</b>':''}${btnCM('plazo','Cambiar vigencia','data-id="'+t.id+'"')}</div>`
}
function registrarEntrega(t){
 if(!t.run){t.estado='confirmado';t.etapa=Math.max(2,t.etapa||0);(t.chk??={}).conf??=Date.now()}
 t.enviada=Date.now();save();render()
}
function abrirChatCM(t){
 if(!CLIENTE||!t||closedCM(t))return;
 for(const key of ['abierta',...(instalada()?['instalada']:[])]){
  try{if(localStorage.getItem('tc-event:'+key+t.id))continue}catch{}
  API.pedir(t.clave,'_cm_'+key).then(()=>{try{localStorage.setItem('tc-event:'+key+t.id,'1')}catch{}}).catch(()=>{})
 }
}
function alertasCM(){
 const out=[];
 for(const t of S.tours){
  if(t.estado==='cancelado')continue;
  const arr=[],v=venceDe(t),g=t.galeria;
  if(!t.cerrada&&v>Date.now()&&v-Date.now()<864e5)arr.push('Liga próxima a vencer');
  if(restoCM(t))arr.push('Falta cobrar');
  if(t.estado==='terminado'){
   if(!t.reporte)arr.push('Cierre pendiente');
   if(cobrado(t)&&!marks(t).efectivo)arr.push('Entregar efectivo');
   if(t.tareas?.vehiculo&&!marks(t).devolver)arr.push('Entregar vehículo');
   if(estadoFotos(t)==='wait')arr.push('Fotos pendientes');
   if(t.fotos&&g?.publica&&endOfDay(g.hasta)<Date.now()+2*864e5&&!marks(t).foto3)arr.push('Revisar acceso en Drive');
   if(t.pideReview&&propios(t)&&!bonosRes().some(r=>r.date===t.date))arr.push('Verificar reseña')
  }
  if(arr.length){
   const m=startMin(t);
   out.push(btnCM('open',cmIcon('bell')+'<strong>'+esc(t.client||'Sin nombre')+'</strong><small>'+short(t.date)+(m!=null?' · '+fromMin(m):'')+'</small><span>'+arr.join(' · ')+'</span>','data-id="'+esc(t.id)+'"','osPending'))
  }
 }
 return out.join('')
}
Object.assign(A,{
 sugerir:d=>{const target=sheet==='paradas'?sel():draft;if(!target)return false;V.extras=true;const ids=new Set(target.sugeridas||[]);if(ids.has(d.id))ids.delete(d.id);else if(cabeCM(target,CAT[d.id]))ids.add(d.id);target.sugeridas=[...ids]},

 fotoCM:()=>{draft.fotos=!draft.fotos},divCM:d=>draft.divisa=d.m,porCM:()=>{draft.porPersona=!draft.porPersona},
 editarAviso,
 rapidas43:elegirRapida43,
 chatLang:()=>{const t=sel();tempCM[t.id]=(tempCM[t.id]||t.lang)==='en'?'es':'en'},
 rapid:d=>{const t=sel(),x=document.querySelector('#say'),s=personaliza(t,plantillas()[+d.i],tempCM[t.id]||t.lang||'en');
 if(x.value.length+s.length+Number(!!x.value)>1000){toast('El mensaje excede 1000 caracteres');return false}
 x.value+=(x.value?'\n':'')+s;draftChat[x.dataset.chatkey]=x.value;growCM(x);x.focus();return false},
 editarRapida:d=>{const i=d.i==null?plantillas().length:+d.i,p=plantillas()[i]||{};
 const orden=selCM('orden','Posición en el chat',Array.from({length:plantillas().length+Number(d.i==null)},(_,j)=>[String(j),String(j+1)]),String(i));
 const dialog=modalCM('Respuesta rápida',orden+fld('icon','Icono',p.icon||'💬')+fld('n','Nombre',p.n)+areaCM('es','Español',p.es)+areaCM('en','Inglés',p.en)+'<small>{nombre} · {empresa} · {hora} · {lugar} · {barco} · {vehiculo} · {resena} · {cafe} · {liga}</small>',v=>{
 if(!v.n.trim()||!v.es.trim()||!v.en.trim())return 'Completa el nombre y ambos idiomas';const {orden,...msg}=v,l=rapidList();l.splice(i,1);l.splice(+orden,0,msg)});
 if(d.i!=null){
  const del=document.createElement('button');del.type='button';del.className='btn ghost p';del.textContent='Eliminar respuesta';
  del.onclick=()=>{guiaOS.decision('Respuestas rápidas','¿Eliminar esta respuesta?','Eliminar',()=>{rapidList().splice(i,1);dialog.close()})};dialog.append(del)
 }
 return false},
 guiaShare:()=>{comparteCM(GUIA);return false},
 requestCM:()=>{const t=sel();if(!t.pideReview)guiaOS.decision('Solicitar reseña','¿Mostrar la solicitud en la liga del grupo?','Mostrar solicitud',()=>{t.pideReview=Date.now()});return false},
 showQR:()=>{abrirResena42(sel().lang==='en');return false},
 copyReview:()=>{comparteCM(enlaceReview(sel().lang==='en'));return false},
 markReview:()=>{const t=sel();t.pideReview=t.pideReview?0:Date.now();t.soloMarca=!!t.pideReview},
 autoReview:()=>{const t=sel();t.autoReview=!t.autoReview},
 galleryAdmin:d=>{carpeta41(tour(d.id));return false},
 photoMsg:d=>{const t=tour(d.id);if(endOfDay(t.galeria.hasta)>Date.now())open('https://wa.me/?text='+encodeURIComponent(personaliza(t,plantillaBase().at(-1),t.lang||'en')),'_blank','noopener');return false},
 plazo:d=>elegirVigencia43(tour(d.id)),
 finLiga:d=>{const t=tour(d.id);const cerrar=!t.cerrada;guiaOS.decision('Liga de '+first(t),cerrar?'¿Cerrar el acceso al tour y al chat?':'¿Reactivar el acceso del grupo?',cerrar?'Cerrar liga':'Reactivar',()=>{t.cerrada=cerrar;(t.chk??={}).liga=cerrar?Date.now():0});return false},
 marca:d=>{const t=tour(d.id),m=t.tareas??={};m[d.k]=m[d.k]?0:Date.now()},
 cobrar:d=>{const t=tour(d.id);const pendiente=restoCM(t),mon=divCM(t);guiaOS.decision('Confirmar cobro','¿Recibiste '+money(pendiente,mon)+'?','Registrar cobro',()=>{if(pendiente!==restoCM(t)||mon!==divCM(t))return 'El saldo cambió. Vuelve a revisarlo.';t.cierre[divCM(t)==='MXN'?'saldoM':'saldoU']=adeudo(t);(t.tareas??={}).efectivo=0;t.cobro=Date.now()});return false},
 entregar:d=>{const t=tour(d.id);modalCM('Entregar '+efectivo(t),selCM('nombre','Recibe',[...new Set([t.recibe||guiaDe(t),...guias38().filter(g=>g.activo).map(g=>g.n)])].map(n=>[n,n]),t.recibe||guiaDe(t))+selCM('estado','Estado',[['si','Entregado'],['no','Pendiente']],'si'),v=>{if(!v.nombre.trim())return 'Indica quién recibe';t.recibe=v.nombre;(t.tareas??={}).efectivo=v.estado==='si'?Date.now():0});return false},
 entregada:()=>{registrarEntrega(sel());return false}
});
