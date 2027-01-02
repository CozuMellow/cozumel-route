// Reservas, selección del vehículo y edición de tours.
const accionesReservas = {
  quien:d=>{draft.quien=d.q;draft.operador=operador(draft);if(d.q==='jrc'&&!draft.guiaId)draft.guiaId=draft.guiaSugerida||'';if(d.q==='taxi'){draft.v='taxi';draft.unidad=''}else if(draft.v==='taxi')draft.v='jeep'},
  jcur:d=>{jd(d.w==='draft'?draft:sel()).cur=d.c},
  jst:d=>{const j=jd(sel());j[d.k]=!j[d.k];if(d.k==='cobrada')j.fecha=j.cobrada?today():''},
  jsend:()=>{sendJrc(sel())},

  editar:d=>{const t=tour(d.id);if(isLive(t)){toast('Termina el tour antes de editarlo');return false}sheet=null;draft=Object.assign({meet:{es:'',en:''}},limpio(t),{editar:t.id,vuelve:V.v});mode='man';V={v:'nuevo'}},
  borrar:d=>{if(isLive(tour(d.id))){toast('Termina el tour antes de borrarlo');return false}porBorrar=d.id},
  noborrar:()=>{porBorrar=null},
  siborrar:()=>{const t=tour(porBorrar);porBorrar=null;if(!t)return;ubicacion.cerrarCanal(t);S.tours=S.tours.filter(x=>x!==t);if(S.sel===t.id)S.sel=null;delete lastT[t.id];
    const no=()=>toast('No se pudo borrar. Revisa la conexión');API.delTour(t.id).catch(no);if(t.sala38)API.delPub(t.sala38.id).catch(no);if(t.clave){delete lastPub[t.clave];if(!API.modoFirebaseCompat)API.delPub(t.clave).catch(no);API.delPub(galleryKey(t)).catch(no);API.delPub(t.clave+'_fin').catch(no);API.borrarVoto?.(t.clave).catch(no);t.pedidos.forEach(p=>API.delPedido(t.clave+'_'+p).catch(()=>{}))}toast('Tour borrado')},

  open:d=>{const t=tour(d.id);if(t.estado==='terminado')V={v:'detalle',id:t.id};else if(t.estado==='cancelado'){toast('Ese tour está cancelado');return false}else{S.day=t.date;S.sel=t.id;V={v:'dia'}}},
  cancel:()=>{const t=sel();if(armed!==t.id){armed=t.id;toast('Toca otra vez para cancelar el tour de '+t.client);setTimeout(()=>armed=0,4000);return false}armed=0;t.estado='cancelado';sheet=null;S.sel=null;toast('Tour cancelado')},

  new:()=>{V={v:'nuevo'};mode='msg';draft=null},
  mode:d=>{mode=d.m;draft=d.m==='man'?Object.assign(blank(),{date:S.day,stops:[],vueltaCompleta:true}):null},
  read:()=>{const x=document.querySelector('#msg').value.trim();if(!x){toast('Pega primero el mensaje');return false}draft=auto38(x);draft.vueltaCompleta=true;const leidas=draft.stops;draft.stops=[];const pendientes=[];pendientesReserva.set(draft,pendientes);
    for(const s of leidas){
      const c=CAT[s.id];
      if(!c){if(!pendientes.some(p=>normal38(p.n)===normal38(s.n)))pendientes.push({...s,id:'',m:+s.m||DUR});continue}
      if(c.secuencia?.length){if(!draft.stops.some(x=>x.actividad===c.id||x.id===c.id))actividades.incluir(draft,c)}
      else if(!draft.stops.some(x=>x.id===s.id))draft.stops.push({...s,m:+c.m||DUR})
    }},
  mas:d=>{(d.w==='draft'?draft:sel()).mas=+d.m},
  dstop:d=>actividades.elegir(draft,d.id),
  dstopQuitar:d=>{const i=Number(d.i),s=draft?.stops[i];if(!Number.isInteger(i)||!s||s.actividad||s.id&&CAT[s.id])return false;draft.stops.splice(i,1);RT.ordena(draft)},
  dstopRevisar:d=>{const lista=draft&&pendientesReserva.get(draft),i=Number(d.i);if(!lista||!Number.isInteger(i)||i<0||i>=lista.length||!['usar','omitir'].includes(d.m))return false;const s=lista.splice(i,1)[0];if(d.m==='usar'){draft.stops.push(s);RT.ordena(draft)}},

  civCM:()=>{
    if(!draft)return false;
    draft.civ=!draft.civ;
    if(draft.civ)draft.plataforma='Civitatis';
    else if(draft.plataforma==='Civitatis')draft.plataforma=''
  },
  savenew:d=>{
    if(!draft)return false;
    if(draft.editar&&(!tour(draft.editar)||isLive(tour(draft.editar)))){
      toast('La reserva cambió o aún no está disponible. Conservamos el formulario');return false
    }
    if(actividades.incompatibles(draft).length){toast('Revisa las paradas para el guía elegido');return false}
    draft.sugeridas=sugeridas(draft).map(x=>x.id);
    if(!preparar38(draft))return false;draft.operador=operador(draft);
    if(!draft.editar||tour(draft.editar)?.civ!==draft.civ)draft.tarifa=draft.civ?pagoCiv():pagoBase();
    if(!draft.client.trim()){toast('Escribe el nombre del cliente');return false}
    if(draft.editar){const{editar,vuelve,chat,pedidos,...o}=draft,t=tour(editar);if(t){if(isJ(o)&&t.guiaId!==o.guiaId)(o.cambiosGuia??=[]).push({fecha:today(),nombre:o.guiaNombre||"Por confirmar"});Object.assign(t,o)}avisoReserva=t.id;draft=null;V={v:vuelve};return}Object.assign(draft,{chat:[],pedidos:[],ventas:[],cierre:{}});avisoReserva=draft.id;S.tours.push(draft);if(isJ(draft)&&d.send)sendJrc(draft);S.day=draft.date;S.sel=draft.id;draft=null;V={v:'dia'}},

  dlang:d=>{draft.lang=d.l},
  dbarco:d=>{draft.barco=+d.h},tbarco:d=>{sel().barco=+d.h},
  dv:d=>{if(draft.v!==d.v)draft.unidad='';draft.v=d.v;draft.vok=true;sheet='unidad'},
  bsel:d=>{bselK=d.k;sheet='barcos'},
  bcierra:()=>{sheet=bselK==='e'?'encuentro':null},
  bpon:d=>{if(bselK==='e'){ponBarco(sel(),d.v);save()}else ponBarco(draft,d.v);sheet=bselK==='e'?'encuentro':null},
  dun:d=>{draft.unidad=d.n;sheet=null},civ:d=>{draft.civ=d.c==='1'},
};
