/* El panel operativo usa una sesión en memoria, sin guardar las salidas en caché. */
let personal38=null,stopSala38,seqSala38=0;
const soloEquipo38=()=>!!personal38;
function calendario38(){
 const data=personal38||datosEquipo38(personas38().find(x=>x.id===V.persona));
 const l=data.tours.slice().sort((a,b)=>a.date.localeCompare(b.date)||startMin(a)-startMin(b));
 const t=l.find(x=>x.id===V.id);
 const top=personal38?`<div class="top"><span>${esc(data.nombre)}</span>${btnCM('salir38','Salir')}</div>`:topBar('Vista · '+esc(data.nombre),'accesos');
 let h=top+`<div class="chips wrap">${btnCM('turno38','Mis salidas')}${btnCM('interno38','Chat interno')}</div>`;
 if(V.interno)return h+hilo38(personal38?personal38.notas:log38(accesos38()[V.persona]?.key),false)+(personal38?btnCM('nota38','Escribir a Fernando','','btn'):'');
 if(!t)return h+'<div class="sec">Salidas asignadas</div>'+ (l.map(r=>`<button class="card cm-salida" data-a="turno38" data-id="${esc(r.id)}"><b>${esc(dayName(r.date,'es'))} · ${esc(r.hora||'—')}</b><p>${esc(r.client)} · ${esc(veh(r))}</p><small>${esc(r.meet?.es||r.place||r.pier||'Por confirmar')}</small></button>`).join('')||'<p class="card">Sin salidas asignadas.</p>');
 h+=`<div class="card"><b>${esc(t.client)} · ${t.a+t.n} pax</b><p>${esc(t.date)} · ${esc(t.hora||'—')} · ${esc(veh(t))}</p><p>📍 ${esc(t.meet?.es||t.place||t.pier||'Por confirmar')}</p>${t.saldoCliente?'Por cobrar · '+money(t.saldoCliente,t.divisa):'Sin saldo pendiente'}</div>
 <div class="chips wrap">${btnCM('turno38','Mi recorrido','data-id="'+t.id+'"')}${btnCM('turno38','Chat del tour','data-id="'+t.id+'" data-chat="1"')}${personal38?btnCM('nota38','Avisar o solicitar cambio','data-sol="1"'):''}</div>`;
 if(V.chat){
  const msgs=personal38?personal38.mensajes:tour(t.id).chat;
  return h+`<div class="card">${msgs.map(m=>`<p class="msg ${m.de==='g'?'me':''}"><small>${m.de==='c'?'Cliente':m.de==='g'?esc(m.autor):'Fernando'} · ${clock(m.t)}</small>${esc(m.txt)}</p>`).join('')||'Sin mensajes'}</div>`+(personal38&&t.sala38?btnCM('mensaje38','Responder al cliente','','btn'):personal38?'<p>Chat no disponible</p>':'')
 }
 return h+(personal38?ubicacion.boton(t):"")+camino(t,false)+pasos(t,false)+itinerario38(t,false,(a,b)=>a)
}
function notaEquipo38(sol){
 const t=tour(V.id),id=t?.id;
 modalCM(sol?'Avisar a Fernando':'Chat interno', (sol?selCM('motivo','Motivo',['Recibido','En camino','Cliente recogido','Cobro realizado','Tour terminado','Horario','Punto de encuentro','Paradas','Vehículo','Incidencia','Otro'].map(x=>[x,x]),'Recibido'):'')+areaCM('texto','Mensaje','')+'<small>Solo Fernando puede cambiar la salida.</small>',v=>{
  if(sol&&!tour(id))return 'Esta salida ya no está asignada';
  const txt=(sol?t.date+' · '+t.client+' · '+v.motivo+' · ':'')+v.texto.trim();
  if(!txt||txt.length>760)return 'Revisa el mensaje (máximo 760 caracteres)';
  const payload=JSON.stringify({tipo:sol?'sol':'nota',txt,id});
  if(payload.length>1000)return 'Acorta el mensaje';
  API.sendMsg(personal38.key,'c',payload).then(()=>toast('Enviado a Fernando'),()=>toast('No se pudo enviar'))
 })
}
function turno38(d){
 V={v:'equipo',persona:V.persona,id:d.id,chat:!!d.chat};
 if(!personal38)return;
 const p=personal38,sala=tour(d.id)?.sala38;
 p.mensajes=[];stopSala38?.();stopSala38=null;
 const seq=++seqSala38;
 if(d.chat&&sala)stopSala38=API.watchChat(sala.id,async l=>{
   const msgs=await mensajes38(l,sala);if(seq!==seqSala38)return;
   p.mensajes=msgs;repinta()
 },()=>toast('Chat no disponible'))
}
Object.assign(A,{
 turno38,interno38:()=>{turno38({});V.interno=true},
 salir38:()=>{localStorage.removeItem('recordar38:'+location.hash);location.reload();return false},
 nota38:d=>{notaEquipo38(!!d.sol);return false},
 mensaje38:()=>{
  const sala=tour(V.id)?.sala38,p=personal38;
  modalCM('Chat del tour',areaCM('txt','Mensaje al grupo',''),v=>{
    if(!v.txt.trim()||v.txt.length>800)return 'Escribe entre 1 y 800 caracteres';
    if(tour(V.id)?.sala38?.id!==sala?.id)return 'Salida reasignada';
    firmar38(p,sala.id,v.txt.trim()).then(txt=>API.sendMsg(sala.id,'c',txt)).catch(()=>toast('Mensaje no enviado'))
  });return false
 }
});
VIEWS.equipo=calendario38;
async function portal38(api,token){
 CLIENTE=true;API=api;S={tours:[],day:today(),datos:{}};
 const keyStore='recordar38:'+location.hash;
 let unsub,priv,evento=false;
 function bloquear(msg){
  evento=false;
  unsub?.();priv?.();stopSala38?.();seqSala38++;
  personal38=null;S.tours=[];ubicacion.validar();V={v:'acceso'};lastHTML='';lastV='';
  if(fmAbierto())cierraFull();
  document.querySelectorAll('dialog,.capver').forEach(x=>x.remove());
  app().innerHTML=`<form class="card" id="puerta"><h2>Mis salidas</h2><p>${esc(msg)}</p><label>PIN personal<input type="password" name="pin" inputmode="numeric" pattern="[0-9]{8}" required></label><label><input type="checkbox" name="recordar" style="width:auto"> Recordar en este dispositivo</label><button class="btn">Entrar</button></form>`;
  document.querySelector('#puerta').onsubmit=async e=>{
   e.preventDefault();const f=e.target;f.querySelector('button').disabled=true;
   try{abrir(await cred38(token,f.pin.value),f.recordar.checked)}catch{bloquear('No se pudo abrir el acceso')}
  }
 }
 function abrir(key,recordar){
  const fallo=()=>{try{localStorage.removeItem(keyStore)}catch{}bloquear('Comprueba tu conexión, PIN y acceso.')};
  unsub=api.vigilar(key,data=>{
   if(!data?.equipo38)return fallo();
   if(recordar)try{localStorage.setItem(keyStore,key)}catch{}
   const prev=tour(V.id);
   personal38={...data,key,notas:personal38?.notas||[],mensajes:personal38?.mensajes||[]};
   S.tours=data.tours;setCat(Object.values(data.lugares));
   if(V.v!=='equipo')V={v:'equipo'};
   if(prev&&(!tour(V.id)||prev.sala38?.id!==tour(V.id).sala38?.id)){
    turno38({});if(fmAbierto())cierraFull();document.querySelectorAll('dialog,.capver').forEach(x=>x.remove())
   }
   if(!evento){
    evento=true;
    priv=api.watchChat(key,l=>{if(personal38){personal38.notas=l;repinta()}},fallo);
    api.sendMsg(key,'c',JSON.stringify({tipo:'entrada',txt:'Acceso'})).catch(()=>{})
   }
   render()
  },fallo)
 }
 addEventListener('offline',()=>{evento=false;bloquear('Conéctate para consultar tus salidas')});
 let recordado;try{recordado=localStorage.getItem(keyStore)}catch{}
 if(recordado)abrir(recordado,true);else bloquear('Usa la clave que te entregó Fernando.')
}
