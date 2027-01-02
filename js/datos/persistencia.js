// Estado compartido, proyección pública del tour y guardado.
let API,CLIENTE=false,CHATS=[],PEDS=[],lastT={},lastPub={},lastExtra='',ready=false;
const limpio=o=>JSON.parse(JSON.stringify(o));
const sinLocal=t=>{const o=limpio(t);delete o.chat;delete o.pedidos;return o};
// Lo que ve el cliente: nunca precios, pagos, teléfono ni notas.
function pubDe(t){
  const d=S.datos||{},base={id:t.clave,clave:t.clave,client:first(t),lang:t.lang,date:t.date,estado:t.estado,cerrada:!!t.cerrada,etapa:t.etapa||0,a:t.a,n:t.n,v:t.v,p:t.p,ship:t.ship||'',unidad:t.unidad||'',dep:t.dep||'',drive:+t.drive||0,rt:t.rt?1:0,rev:!!t.rev,man:!!t.man,vueltaCompleta:RT.vueltaCompleta(t),enc:t.enc||'',encN:t.encN||'',encG:gOk(t.encG)?t.encG:null,fin:t.fin||'',finN:t.finN||'',finG:gOk(t.finG)?t.finG:null,mas:+t.mas||0,ajuste:+t.ajuste||0,barco:+t.barco||0,ind:t.ind||'',vence:venceDe(t),hora:t.hora,arr:t.arr,pier:t.pier,place:t.place,meet:t.meet,stops:[],run:null};
  if(t.cerrada||t.estado==='cancelado')return {activo:false,t:{vence:1}};
  Object.assign(base,{avisosRuta:t.avisosRuta||[],gps40:ubicacion.canal(t),colorMapa:color40(t),quien:quienDe(t),guiaNombre:guiaDe(t),sala38:t.sala38||null,porTour:true,operador:operador(t),saldoCliente:restoCM(t),divisa:divCM(t),fotos:!!t.fotos,pideReview:t.soloMarca?0:t.pideReview||0});
  const fin=!!(t.run&&t.run.end)&&!t.cerrada;
  if(fin||!cerrada(t))Object.assign(base,{stops:t.stops,run:t.run});
  const sug=cerrada(t)?[]:sugeridas(t).map(c=>c.id),lug={};
  [...base.stops.map(s=>s.id),...sug].forEach(id=>{if(CAT[id]){const {sug:old,...c}=actividades.publico(CAT[id]);lug[id]=c;
    if(!sug.includes(id))delete c.secuencia;
    if(sug.includes(id))for(const p of c.secuencia||[])if(CAT[p.id])lug[p.id]=actividades.publico(CAT[p.id])}});
  return limpio({activo:true,t:base,sug,lug,...(jeep(t)&&numeroJrc(d.waPublico)?{waPublico:'+'+numeroJrc(d.waPublico)}:{}),wa:d.wa||PERFIL.wa||'',mail:d.mail||PERFIL.mail});
}
let avisoReserva=null;
const bundlesCompat=new Map();
function publicar(t){
 if(API?.modoFirebaseCompat){
  const privado=sinLocal(t),o=pubDe(t),j=JSON.stringify([privado,o]);
  if(bundlesCompat.get(t.id)===j)return;
  const avisar=avisoReserva===t.id;if(avisar)avisoReserva=null;
  bundlesCompat.set(t.id,j);
  Promise.resolve().then(()=>API.saveTourBundle(privado,o)).then(ok=>{
   if(!ok){if(bundlesCompat.get(t.id)===j)bundlesCompat.delete(t.id);toast('Reserva y liga pendientes de sincronización');return}
   if(avisar&&bundlesCompat.get(t.id)===j)toast('✓ Reserva sincronizada');
   publicarFin46(t);publicGallery(t);
  }).catch(()=>{if(bundlesCompat.get(t.id)===j)bundlesCompat.delete(t.id);toast('No se pudo guardar la reserva y su liga')});
  return
 }
 publicarFin46(t);publicGallery(t);const o=pubDe(t),j=JSON.stringify(o);if(lastPub[t.clave]===j)return;lastPub[t.clave]=j;API.savePub(t.clave,o).catch(()=>{delete lastPub[t.clave];toast('No se pudo actualizar la liga')})}
const extra=()=>limpio({precios:S.precios,datos:S.datos||{},resenas:S.resenas||[],hoteles:S.hot||[],mig:S.mig|0});
function save(){
  if(CLIENTE||!ready)return;
  const fail=()=>toast('No se pudo guardar. Revisa la conexión');
  for(const t of S.tours){if(API.modoFirebaseCompat&&bundlesCompat.get(t.id)===JSON.stringify([sinLocal(t),pubDe(t)])){if(avisoReserva===t.id){avisoReserva=null;toast(API.tourPendiente(t.id)?'Reserva pendiente de sincronización':'Sin cambios nuevos')}continue;}prepararSala38(t);ubicacion.preparar(t);const o=sinLocal(t),j=JSON.stringify(o);if(!API.modoFirebaseCompat&&lastT[t.id]!==j){lastT[t.id]=j;API.saveTour(o).catch(()=>{if(lastT[t.id]===j)delete lastT[t.id];fail()})}publicar(t)}
  publicarEquipo38();
  const e=extra(),j=JSON.stringify(e);if(j!==lastExtra){lastExtra=j;API.saveExtra(e).catch(()=>{if(lastExtra===j)lastExtra=null;fail()})}
}
