/* Acceso por capacidad. El token va en el fragmento de la liga. El PIN viaja aparte.
   La clave de acceso nunca se incluye en el documento del visitante. */
const accesos38=()=>S.datos?.accesos||{};
const canal38=t=>t.sala38?.id||t.clave;
const enlace38=a=>location.origin+location.pathname+'#equipo='+a.token;
const utf38=s=>new TextEncoder().encode(s);
const b6438=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('/','_').replaceAll('+','-').replaceAll('=','');
const bytes38=s=>Uint8Array.from(atob(s.replaceAll('_','/').replaceAll('-','+')),c=>c.charCodeAt(0));
async function cred38(token,pin){
 const k=await crypto.subtle.importKey('raw',utf38(pin),'PBKDF2',false,['deriveBits']);
 return 'eq_'+b6438(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:utf38(token)},k,256))
}
const ec38={name:'ECDSA',namedCurve:'P-256'},firma38={name:'ECDSA',hash:'SHA-256'};
async function nuevoAcceso38(){
 const pair=await crypto.subtle.generateKey(ec38,true,['sign','verify']);
 const token=rnd()+rnd(),pin=String(crypto.getRandomValues(new Uint32Array(1))[0]%100000000).padStart(8,'0');
 return {token,pin,key:await cred38(token,pin),on:true,priv:await crypto.subtle.exportKey('jwk',pair.privateKey),pub:await crypto.subtle.exportKey('jwk',pair.publicKey)}
}
async function firmar38(a,id,txt){
 const k=await crypto.subtle.importKey('jwk',a.priv,ec38,false,['sign']);
 const body=rnd()+':'+txt;
 return 'CM38:'+b6438(await crypto.subtle.sign(firma38,k,utf38(id+':'+body)))+':'+body
}
async function mensajes38(l,sala){
 if(!sala)return l;
 const k=await crypto.subtle.importKey('jwk',sala.pub,ec38,false,['verify']);
 const seen=new Set(),out=[];
 for(const m of l){
  if(m.de==='c'&&m.txt.startsWith('CM38:')){
   const [,sig,nonce,...v]=m.txt.split(':'),txt=v.join(':');
   try{if(!seen.has(nonce)&&await crypto.subtle.verify(firma38,k,bytes38(sig),utf38(sala.id+':'+nonce+':'+txt))){
    seen.add(nonce);out.push({...m,txt,de:'g',autor:sala.nombre})
   }}catch{}
  }else out.push(m)
 }
 return out
}
function prepararSala38(t){
 const a=accesos38()[asignado(t)],old=t.sala38;
 const active=a?.on&&abierto38(t)&&!closedCM(t);
 if(old&&(!active||old.pub.x!==a.pub.x)){
  (t.salasPasadas??=[]).push(old);delete t.sala38;
  API.delPub(old.id).catch(()=>toast('Revisa la conexión al cerrar el chat'))
 }
 if(active&&!t.sala38)t.sala38={id:'chat_'+rnd()+rnd(),pub:a.pub,nombre:guiaDe(t)};
 if(t.sala38){
  t.sala38.nombre=guiaDe(t);
  const key=t.sala38.id,v=venceDe(t);
  if(lastPub[key]!==v){lastPub[key]=v;API.savePub(key,{activo:true,t:{vence:v}}).catch(()=>{delete lastPub[key];toast('No se pudo abrir el chat del equipo')})}
 }
}
let revision38=0;
async function mezclarSalas38(){
 const version=++revision38;
 for(const t of S.tours){
  const salas=[...(t.salasPasadas||[]),t.sala38].filter(Boolean);if(!salas.length)continue;
  const rows=await Promise.all(salas.map(o=>mensajes38(log38(o.id),o)));
  if(version!==revision38)return;
  t.chat=[...log38(t.clave),...rows.flat()].sort((a,b)=>a.t-b.t)
 }
 if(version===revision38&&S.tours.some(t=>t.sala38||t.salasPasadas))repinta()
}
function proyectar38(t){
 const p=pubDe(t).t;
 const {clave,id,fotos,pideReview,...turno}=p;
 return limpio({...turno,id:t.id,client:t.client,stops:t.stops,run:t.run,estado:t.estado,sala38:t.sala38||null,quien:t.quien})
}
function datosEquipo38(persona){
 const tours=S.tours.filter(t=>asignado(t)===persona.id&&abierto38(t)&&!t.cerrada).map(proyectar38);
 const lugares={};
 for(const t of tours)for(const s of t.stops){const c=CAT[s.id];if(c){const {secuencia,...lugar}=actividades.publico(c);lugares[s.id]=lugar}}
 return {nombre:persona.n,tours,lugares}
}
function publicarEquipo38(){
 if(CLIENTE||!ready)return;
 for(const p of personas38()){
  const a=accesos38()[p.id];if(!a?.on||!p.activo)continue;
  const doc={activo:true,t:{vence:0,equipo38:true,...datosEquipo38(p),priv:a.priv}},j=JSON.stringify(doc);
  if(lastPub[a.key]===j)continue;
  lastPub[a.key]=j;API.savePub(a.key,doc).catch(()=>{delete lastPub[a.key];toast('No se sincronizó el acceso de '+p.n)})
 }
}
const log38=k=>chatsPorLiga(CHATS).get(k)||[];
function nota38(m){try{const o=JSON.parse(m.txt);if(o&&typeof o.txt==='string')return o}catch{}return {txt:m.txt}}
function pendientes38(a){
 const l=log38(a.key);return l.filter(m=>m.de==='c'&&nota38(m).tipo==='sol'&&!l.some(x=>x.de==='f'&&nota38(x).ref===m.id))
}
const total38=()=>Object.values(accesos38()).reduce((n,a)=>n+pendientes38(a).length,0);
function vAccesos38(){
 return topBar('Accesos y ligas','datos')+`<p class="m">Una liga por persona. Entrega el PIN por separado. Al regenerar se invalida el acceso anterior.</p>`+personas38().filter(p=>p.activo||accesos38()[p.id]).map(p=>{
 const a=accesos38()[p.id],l=a?log38(a.key):[],ultimo=l.filter(m=>nota38(m).tipo==='entrada').at(-1);
 const b=(act,label)=>btnCM('acceso38',label,`data-id="${p.id}" data-op="${act}"`);
 return `<div class="card"><b>${esc(p.n)}</b> · ${a?a.on?'🟢 Activa':'Pausada':'Sin generar'}
 <p class="m">${datosEquipo38(p).tours.length} salidas${ultimo?' · Acceso '+new Date(ultimo.t).toLocaleString('es-MX'):''}</p>
 <div class="chips wrap">${b('ver','Vista')}${a?b('chat','Mensajes · '+pendientes38(a).length+' solicitudes')+(a.on?b('share','Liga y QR'):'')+b('toggle',a.on?'Desactivar':'Activar')+b('new','Regenerar')+b('delete','Eliminar'):b('new','Generar liga')}</div></div>`
 }).join('')
}
async function acceso38(d){
 const p=personas38().find(x=>x.id===d.id),a=accesos38()[d.id],op=d.op;
 if(op==='ver'){V={v:'equipo',persona:p.id};render();return}
 if(op==='chat'){V={v:'buzon',persona:p.id};render();return}
 if(op==='share'){
  const url=enlace38(a);
  modalCM('Acceso · '+p.n,`<div class="c"><img width="210" src="${qrImg(url)}" alt="QR de acceso"><p>PIN · ${a.pin}</p><small>Comunícalo por otro medio.</small></div>${btnCM('copiar38','Copiar liga','data-id="'+p.id+'"')}<a class="btn" href="https://wa.me/${numeroJrc(p.wa)||''}?text=${encodeURIComponent('Tu panel de salidas · '+url)}" target="_blank" rel="noopener">${ICW} WhatsApp</a>`,null);return
 }
 if(!p.activo&&op!=='delete'){toast('Activa el guía primero');return}
 if(a&&!confirm('¿'+({new:'Regenerar la liga y el PIN',delete:'Eliminar este acceso',toggle:a.on?'Desactivar el acceso':'Reactivar el acceso'})[op]+' de '+p.n+'?'))return;
 if(!navigator.onLine)throw Error('offline');
 const next=op==='new'?await nuevoAcceso38():op==='toggle'?{...a,on:!a.on}:null;
 if(a&&a.on){
  await API.delPub(a.key);delete lastPub[a.key];
 }
 const l=((S.datos??={}).accesos??={});
 if(next)l[d.id]=next;else delete l[d.id];
 save();render()
}
function hilo38(l,admin){
 return l.filter(m=>nota38(m).tipo!=='entrada').map(m=>{
 const n=nota38(m),pend=admin&&n.tipo==='sol'&&m.de==='c'&&!l.some(z=>z.de==='f'&&nota38(z).ref===m.id);
 return `<div class="card"><small>${m.de==='f'?'Fernando':'Equipo'} · ${new Date(m.t).toLocaleString('es-MX')}</small><p>${esc(n.txt)}</p>${pend?btnCM('resolver38','Resolver','data-id="'+esc(m.id)+'"'):''}</div>`
 }).join('')
}
function buzon38(){
 const a=accesos38()[V.persona];
 return topBar('Chat interno · '+esc(personas38().find(x=>x.id===V.persona)?.n),'accesos')+(a?hilo38(log38(a.key),true)+btnCM('respuesta38','Escribir mensaje','','btn'):'Acceso eliminado')
}
function responder38(ref){
 const a=accesos38()[V.persona];
 modalCM(ref?'Resolver solicitud':'Mensaje privado',(ref?selCM('estado','Decisión',[['Aprobada','Aprobar'],['Rechazada','Rechazar']],'Aprobada')+'<small>Los cambios de la reserva se hacen manualmente desde tu panel.</small>':'')+areaCM('msg','Respuesta',''),v=>{
 const txt=(v.estado?v.estado+' · ':'')+v.msg.trim();if(!txt||txt.length>800)return 'Escribe hasta 780 caracteres';
 API.sendMsg(a.key,'f',JSON.stringify({ref,txt})).catch(()=>toast('No se pudo responder'))
 })
}
Object.assign(A,{acceso38:d=>{acceso38(d).catch(()=>toast('No se pudo actualizar. Revisa la conexión'));return false},copiar38:d=>{copiar(enlace38(accesos38()[d.id]));toast('Liga copiada');return false},resolver38:d=>{responder38(d.id);return false},respuesta38:()=>{responder38('');return false}});
Object.assign(VIEWS,{accesos:vAccesos38,buzon:buzon38});
