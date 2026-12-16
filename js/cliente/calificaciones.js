// La clave del enlace identifica un solo voto. Los comentarios nunca se publican.
const votos46=new Map(),notas46=new Map();
const claveFin46=t=>t?.clave||(V.expirada?V.id:'');
function voto46(t){
 const k=claveFin46(t);
 if(!k)return 0;
 const v=votos46.get(k)||t?.anterior||(CLIENTE&&V.id===k&&fin46?.anterior);
 if(v||!CLIENTE)return v||0;
 try{return +localStorage.getItem('voto46:'+k)||0}catch{return 0}
}
function tarjetaVoto46(t,en){
 const L=(a,b)=>en?b:a,cv=califDe(t),rs=cv||V.rsel||0;
 return `<div class="rate"><div><b>${L('¿Qué tan útil te resultó esta app?','How useful was this app?')}</b>
 <div class="stars${cv?' hecho':''}">${[1,2,3,4,5].map(n=>`<button type="button" ${cv||V.rsending?'disabled':'data-a="rate"'} data-n="${n}" class="${rs>=n?'on':''}" aria-label="${n} ${L('de 5','of 5')}" aria-pressed="${n===rs}">★</button>`).join('')}</div></div>
 ${cv?`<b>${L('¡Gracias!','Thanks!')}</b>`:`<button class="rsend" data-a="rsend" ${!rs||V.rsending?'disabled':''}>${V.rsending?'…':L('Enviar','Send')}</button>
 ${rs&&rs<=3&&!fin46?.soloEstrellas?`<label>${L('¿Qué mejorarías de la app? (opcional)','What would you improve about the app? (optional)')}<textarea id="mejora" rows="2" maxlength="900">${esc(V.mej||'')}</textarea></label>`:''}`}</div>`
}
function tourVoto46(){
 if(V.expirada)return fin46;
 const t=tour(V.id);
 return t&&(t.run?.end||t.estado==='terminado')?t:null
}
async function enviarVoto46(){
 const t=tourVoto46(),k=claveFin46(t),n=V.rsel,en=(clLang||t?.lang)==='en';
 if(V.own||!CLIENTE){toast('Vista previa');return}
 if(!t||!k||!Number.isInteger(n)||n<1||n>5||califDe(t)||V.rsending)return;
 V.mej=document.querySelector('#mejora')?.value.trim().slice(0,900)||'';
 V.rsending=true;render();
 try{
  try{
   if(fin46?.soloEstrellas)throw {code:'permission-denied'};
   await API.calificar(k,n,n<=3?V.mej:'')
  }
  catch(e){
   if(e.code!=='permission-denied'||!API.pedir||!fin46?.finalizado)throw e;
   if(fin46.anterior){votos46.set(k,fin46.anterior);return}
   await API.pedir(k+'_fin','estrellas'+n);
   if(V.mej)toast(en?'Rating sent. The private comment could not be sent.':'Estrellas enviadas. No se pudo enviar el comentario privado.')
  }
  try{localStorage.setItem('voto46:'+k,String(n))}catch{}
  votos46.set(k,n);V.mej='';V.rsel=0
 }catch{
  const previo=await API.leerVoto(k).catch(()=>0);
  if(previo)votos46.set(k,previo);
  else toast(en?'Could not save your rating. Please try again.':'No se pudo guardar la calificación. Intenta de nuevo.')
 }finally{V.rsending=false;render()}
}
let detenerVoto46;
function observarVoto46(k){
 detenerVoto46?.();
 detenerVoto46=API.verVoto?.(k,n=>{
  if(n&&votos46.get(k)!==n){votos46.set(k,n);if(V.v==='cliente')render()}
 })
}
function avisosVoto46(){
 let inicial=true;
 API.verVotos?.(rows=>{
  const nuevos=[];
  for(const {id,n} of rows){
   if(!votos46.has(id)&&!inicial)nuevos.push(n);
   votos46.set(id,n)
  }
  inicial=false;
  if(ready)S.tours.forEach(publicarFin46);
  if(ready)repinta();
  if(nuevos.length){
   const aviso=nuevos.length===1?'Nueva calificación · '+nuevos[0]+'/5':'Nuevas calificaciones · '+nuevos.length;
   toast(aviso);
   if(document.hidden&&window.Notification?.permission==='granted')navigator.serviceWorker?.ready.then(r=>r.showNotification('CozuMellow',{body:aviso})).catch(()=>{})
  }
 });
 API.verNotas?.(rows=>{for(const {id,nota} of rows)notas46.set(id,nota);if(ready)repinta()})
}

const conciliando46=new Set();
function procesarVotos46(){
 if(CLIENTE||!ready||!API.registrarPedido)return;
 const pendientes=PEDS.filter(p=>typeof p.clave==='string'&&p.clave.endsWith('_fin')&&/^estrellas[1-5]$/.test(p.id))
 .sort((a,b)=>(a.t?.seconds-b.t?.seconds)||(a.t?.nanoseconds-b.t?.nanoseconds));
 for(const p of pendientes){
  const k=p.clave.slice(0,-4);
  if(conciliando46.has(k)||!S.tours.some(t=>t.clave===k))continue;
  conciliando46.add(k);
  (async()=>{
   try{
    for(const sol of pendientes.filter(x=>x.clave===p.clave)){
     await API.registrarPedido(k,sol.pid,Number(sol.id.at(-1)))
    }
   }catch{toast('No se pudo procesar una calificación. Se reintentará al sincronizar.')}
   finally{conciliando46.delete(k)}
  })()
 }
}
