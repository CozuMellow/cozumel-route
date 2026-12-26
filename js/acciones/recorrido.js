// Etapas, tiempos, paradas, checklist y GPS.
const accionesRecorrido = {
  start:()=>start(sel()),
  step:()=>step(sel()),
  pause:()=>{const s=curSeg(sel());if(s.pausedAt){s.p=(s.p||0)+Date.now()-s.pausedAt;delete s.pausedAt}else s.pausedAt=Date.now()},
  plus:d=>{const t=sel();ponMin(t,paradaDe(t),curSeg(t).lim+ +d.n)},
  setmin:()=>{const n=Math.round(num(document.querySelector('#mins').value));if(n<1||n>600){toast('Escribe los minutos (1 a 600)');return false}ponMin(sel(),paradaDe(sel()),n)},
  ped:d=>{const t=sel();if(d.ok==='1'&&!sugeridas(t).some(x=>x.id===d.id)){toast('Ya no cabe en el tour');return false}t.sugeridas=(t.sugeridas||[]).filter(id=>id!==d.id);API.delPedido(t.clave+'_'+d.id).catch(()=>{});t.pedidos=t.pedidos.filter(x=>x!==d.id);if(d.ok==='1')addStop(t,d.id)},
  add:d=>addStop(sel(),d.id),
  del:d=>editarParada(sel(),+d.i,0),
  up:d=>editarParada(sel(),+d.i,-1),
  dn:d=>editarParada(sel(),+d.i,1),
  regreso:d=>{
    if(d.origen==='draft'){
      if(!draft||draft.run||draft.estado==='terminado')return false;
      draft.rt=1;
      draft.vueltaCompleta=d.modo==='vuelta';
      return;
    }
    const t=sel();
    if(!t||t.run||t.estado==='terminado'||!RT.ruta(t).ok)return false;
    const y=document.querySelector('#app .sheet')?.scrollTop||0;
    t.vueltaCompleta=d.modo==='vuelta';
    requestAnimationFrame(()=>{const el=document.querySelector('#app .sheet');if(el&&sheet==='paradas')el.scrollTop=y});
  },
  rev:d=>{const t=sel();if(isLive(t)){toast('Termina el tour antes de cambiar el sentido');return false}t.rt=1;t.rev=d.r==='1';t.man=t.stops.some(x=>x.actividad);RT.ordena(t)},

  ck:d=>marca(d.k,+d.j),
  ckyn:d=>{const t=sel(),on=etapa(t)>=(d.k==='conf'?2:3);if((d.v==='1')!==on)return marca(d.k)},
  cks:d=>{const t=sel(),r=t.run,j=+d.j;if(!r||r.end)return false;const st=r.cur===j?'at':r.cur===j-1?'go':'';
    if(d.v===st)return false;
    if(d.v==='at'&&st==='go'){step(t);toast('📍 Llegaron')}
    else if(d.v==='done'){if(st==='go')step(t,false);step(t);toast('✅ Terminado: van a la siguiente')}
    else if(d.v==='go'&&st==='at')deshacer(t)},
  ckundo:()=>{deshacer(sel())},
  gpsok:()=>{if(!GP.prop||!gpsHaz(GP.prop))return false},
  gpsno:()=>{if(GP.prop){GP.no[GP.prop.key]=GP.prop.tipo==='done'?Date.now()+600000:Infinity;GP.base=null;GP.desde=GP.fuera=0;GP.reubicar=true}gpsQuita();return false},
  gpstog:()=>{
    const b=document.querySelector('[data-a="gpstog"]');
    if(!b||b.disabled)return false;
    if(b.getAttribute('aria-checked')!=='true'){permisoGPS();return false}
    try{localStorage.setItem('cm_gps','0')}catch{toast('No se pudo guardar la preferencia');return false}
    toast('Avisos por GPS apagados')
  },
  cktime:d=>{const t=sel(),r=t.run,c=t.chk||{},j=+d.j,k=d.k;const ts=k==='conf'||k==='camino'?c[k]:k==='rec'?r.start:k==='s'?r.segs[j].s:k==='e'?r.segs[j].e:r.end;if(!ts)return false;
    reloj={w:'chk',k,j,ts,m:toMin(clock(ts)),t:{conf:'Hora de confirmación',camino:'Hora de salida',rec:'Hora de recogida',s:'Hora de llegada',e:'Hora de salida',end:'Hora de término'}[k]}},
  ckt:d=>recorridoGuia.elegir(+d.i),
  ttot:d=>{const t=sel(),n=+d.n;if(n<0&&(t.run?restante(t)/60000:planMin(t))<15)return false;t.ajuste=(+t.ajuste||0)+n},
  tmin:d=>{const t=sel(),i=+d.i,s=t.run&&t.run.segs.filter(s=>s.k==='s')[i],v=(s?s.lim:+t.stops[i].m||DUR)+ +d.n;if(v<5)return false;ponMin(t,i,v)},
};

// Una visita que ya comenzó queda en la bitácora. El destino de un manejo sí puede cambiar.
function primeraEditable(t){
 if(t.run?.end||['terminado','cancelado'].includes(t.estado))return t.stops.length;
 return t.run?t.run.segs.slice(0,t.run.cur+1).filter(x=>x.k==='s').length:0
}
function editarParada(t,i,paso,confirmado=false){
 const inicio=primeraEditable(t),j=i+paso,n=t.stops.length;
 if(!Number.isInteger(i)||i<inicio||j<inicio||i>=n||j>=n)return false;
 if(!paso&&!confirmado){
  const parada=t.stops[i];
  guiaOS.decision('Quitar parada','¿Quitar '+parada.n+' de este tour?','Quitar parada',()=>{
   if(tour(t.id)!==t||t.stops[i]!==parada)return 'El itinerario cambió. Vuelve a revisarlo.';
   editarParada(t,i,0,true)
  });return false
 }
 const stops=t.stops.slice();
 if(paso)[stops[i],stops[j]]=[stops[j],stops[i]];
 else stops.splice(i,1);
 const plan={...t,stops,man:true,vueltaCompleta:RT.vueltaCompleta(t)};
 if(isLive(t)){
   const r=t.run,c=curSeg(t),andar=c.k==='d';
   const pendientes=segsOf(plan).slice(inicio*2);
   if(!stops.length)pendientes.push({k:'d',last:1,n:backLabel(t),en:backLabel(t,true),plan:+t.drive||0});
   for(const x of pendientes)x.lim=x.k==='s'?x.plan||DUR:x.plan;
   // Preserva inicio, pausas y duración consumida aunque cambie el siguiente destino.
   if(andar){
     const actual=pendientes[0];
     for(const k of ['s','p','pausedAt'])if(c[k]!=null)actual[k]=c[k];
     if(c.to===actual.to&&c.n===actual.n)actual.lim=c.lim
   }
   r.segs.splice(r.cur+(andar?0:1),Infinity,...pendientes)
 }
 t.vueltaCompleta=plan.vueltaCompleta;t.man=true;t.stops=stops
}
function addStop(t,id){if(t.run?.end||['terminado','cancelado'].includes(t.estado)||t.stops.some(s=>s.id===id))return;const c=CAT[id];if(!actividades.posible(t,c)){toast('Revisa el guía o las paradas repetidas');return false}
  const cantidad=actividades.incluir(t,c);
  if(isLive(t)){const r=t.run,back=r.segs[r.segs.length-1],add=segsOf(t).slice(-2*cantidad-1,-1);add.forEach(x=>x.lim=x.k==='s'?x.plan||DUR:x.plan);
    if(r.cur===r.segs.length-1){ /* ya de regreso */ Object.assign(add[0],{s:Date.now()});back.e=Date.now();r.segs.push(...add,Object.assign({},back,{s:0,e:0,p:0}));r.cur++}else r.segs.splice(r.segs.length-1,0,...add);const fin=r.segs.at(-1);fin.lim=fin.plan=legMin(t,t.stops.length)}}
