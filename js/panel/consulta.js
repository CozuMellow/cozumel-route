// Preferencias locales de Historial. Las fechas de consulta no cambian el calendario del panel.
const consultaHist=(()=>{
 const tipos={todos:'Todos los tipos',yo:'Mi tour',jrc:'Referidos',taxi:'Taxi'};
 const estados={todos:'Todos los estados',prox:'Próximos',term:'Terminados'};
 const periodos={dia:'Día',sem:'Semana',mes:'Mes'};
 const opciones={tipo:tipos,estado:estados,grupo:tipos,modo:{yo:'Mi tour',jrc:'Referidos',taxi:'Taxi'},periodo:periodos};
 const pref={},key='cm.historial.1';
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 for(const [k,o] of Object.entries(opciones))pref[k]=Object.hasOwn(o,saved[k])?saved[k]:k==='periodo'?'sem':Object.keys(o)[0];
 function cambiar(k,v){
   if(!opciones[k]||!Object.hasOwn(opciones[k],v))return;
   pref[k]=v;
   try{localStorage.setItem(key,JSON.stringify(pref))}catch{}
 }
 const selector=(k,label)=>`<select aria-label="${label}" data-hsel="${k}">${Object.entries(opciones[k]).map(([v,n])=>`<option value="${v}" ${v===pref[k]?'selected':''}>${n}</option>`).join('')}</select>`;
 const boton=(a,k,l,on=false)=>btnCM(a,l,'data-k="'+esc(k)+'" aria-pressed="'+on+'"','chip '+(on?'on':''));
 function lista(){
   const l=S.tours.filter(t=>(pref.tipo==='todos'||quienDe(t)===pref.tipo)&&(pref.estado==='todos'||(pref.estado==='term'?t.estado==='terminado':!['cancelado','terminado'].includes(t.estado)))).sort((a,b)=>b.date.localeCompare(a.date));
   const pendientes=new Map();
   return '<div class="hFilt">'+selector('tipo','Tipo de tour')+selector('estado','Estado del tour')+'</div>'+(l.map(t=>{
     const q=quienDe(t),m=startMin(t),id=esc(t.id),k=estK(t);
     let cobrar=false;
     if(q==='yo'&&k==='terminado'&&!t.pagado){
       const a=semanaCM(t.date);
       if(!pendientes.has(a))pendientes.set(a,liquidacion(a).pendiente>0);
       cobrar=pendientes.get(a)
     }
     return `<article class="li tl hTour e-${k}" data-a="hFicha" data-id="${id}">
      <div class="gr"><button class="hName" data-a="hFicha" data-id="${id}"><b>${esc(t.client||'Sin nombre')}</b><span>${short(t.date)}${m!=null?' · '+fromMin(m):''}</span></button>
      <em class="est ${k}">${ESTI[k]}</em> <em class="q ${q}">${QUIEN[q][1]}</em> ${cobrar?'<em class="est cobrar">Por cobrar</em>':''}
      ${califDe(t)?'<em class="est star">'+estrellas(califDe(t))+'</em>':''}
      <div class="hBadges">${fichaResumen(t)}${ligasCM.ficha(t)}</div></div>
      <button class="chip hDots" data-a="hMenu" data-id="${id}" aria-label="Opciones de ${esc(t.client)}">•••</button></article>`
   }).join('')||'<p class="m c">No hay tours con estos filtros.</p>')
 }
 function intervalo(){
   const d=V.fechaH||today(),p=V.periodoH||pref.periodo;
   if(p==='rango')return [V.desdeH,V.hastaH];
   if(p==='mes')return mes41(d.slice(0,7));
   if(p==='sem'){const a=semanaCM(d);return [a,addDays(a,6)]}
   return [d,d]
 }
 function controles(rep){
   const [a,b]=intervalo(),p=V.periodoH||pref.periodo;
   const ps=rep?{...periodos,rango:'Personalizado'}:periodos;
   const input=(k,n,d)=>`<label>${n}<input type="date" min="1900-01-01" max="9999-12-31" data-hdate="${k}" value="${d}"></label>`;
   return `<div class="hPeriods">${Object.entries(ps).map(([k,v])=>boton('hPeriodo',k,v,k===p)).join('')}</div>
   ${p==='rango'?'<div class="hFilt">'+input('desdeH','Desde',a)+input('hastaH','Hasta',b)+'</div>':
   `<div class="hDates"><button class="chip" aria-label="Periodo anterior" data-a="hMover" data-n="-1">‹</button>
   <button class="chip" data-a="hHoy" aria-label="Volver al periodo actual">${short(a)}${a===b?'':' – '+short(b)} · ${b.slice(0,4)}</button>
   <button class="chip" aria-label="Periodo siguiente" data-a="hMover" data-n="1">›</button></div>`}
   ${rep?selector('modo','Modalidad del reporte'):selector('grupo','Tipo de tour')}`
 }
 function resumen(){
   const [a,b]=intervalo(),q=pref.grupo;
   const l=S.tours.filter(t=>t.estado==='terminado'&&t.date>=a&&t.date<=b&&(q==='todos'||quienDe(t)===q));
   const refs=S.tours.filter(t=>isJ(t)&&t.estado!=='cancelado'&&t.date>=a&&t.date<=b);
   const montos=k=>Object.fromEntries(CUR.map(m=>[m,sumCM(l.filter(t=>!isJ(t)),t=>t.cierre[k+m[0]])]));
   const gas=montos('gas'),est=montos('est'),otro=montos('otro'),com=montos('com');
   for(const t of l)if(!isJ(t))for(const v of t.ventas||[])com[v.mon||S.precios.mon]+=num(v.importe??comVenta(v));
   const gastos=Object.fromEntries(CUR.map(m=>[m,gas[m]+est[m]+otro[m]]));
   const propiosVisibles=q==='todos'||q==='yo',c=califStats(l);
   const tours=l.map(t=>row(QUIEN[quienDe(t)][0],esc(t.client)+'<small>'+short(t.date)+'</small>','›','data-a="detail" data-id="'+esc(t.id)+'"')).join('');
   const cards=[
    ['actividad','👥','Actividad',l.length+' tours · '+sumCM(l,t=>+t.a + +t.n)+' personas',()=>l.length?'<div class="card">'+barsHTML(bars(l,a,b))+'</div>'+tours:'Sin tours terminados en este periodo.'],
    ['tiempos','⏱️','Tiempos',fmin(sumCM(l,durOf)),()=>tiemposHTML(l)],
    propiosVisibles&&['pagos','💵','Pagos pendientes',money(saldoPend().total,'MXN'),()=>saldoHTML(),'Jeep Riders · todas las semanas'],
    q!=='jrc'&&['saldo','💳','Saldos cobrados',showM(montos('saldo')),()=>desglose('saldo')],
    q!=='jrc'&&['gastos','⛽','Gastos',showM(gastos),()=>row('⛽','Gasolina',showM(gas))+row('🅿️','Estacionamiento',showM(est))+row('➕','Otros gastos',showM(otro))],
    ['stars','⭐','Calificaciones',c.n?c.prom.toFixed(1)+' / 5':'Sin calificar',()=>estrellasHTML(l)],
    propiosVisibles&&['resenas','🌟','Reseñas 5★',resDe(a,b),()=>bonosRes().filter(r=>r.date>=a&&r.date<=b).map(r=>row('★',short(r.date),esc(r.plataforma||'Reseña'))).join('')||'Sin reseñas registradas.'],
    q!=='jrc'&&['com','🥃','Comisiones 🔒',showM(com),()=>desglose('com'),'Ventas y otras comisiones'],
    (q==='jrc'||q==='todos')&&['refs','🤝','Referidos 🔒',refs.length+' reservas',()=>jrcHist(refs),'Comisiones y cobros'],
    q!=='jrc'&&['prop','⭐','Propinas 🔒',showM(montos('prop')),()=>desglose('prop')]
   ].filter(Boolean);
   function desglose(k){
    return l.filter(t=>!isJ(t)).map(t=>{
      const z=Object.fromEntries(CUR.map(m=>[m,num(t.cierre[k+m[0]])]));
      if(k==='com')for(const v of t.ventas||[])z[v.mon||S.precios.mon]+=num(v.importe??comVenta(v));
      return row('·',esc(t.client)+'<small>'+short(t.date)+'</small>',showM(z))
    }).join('')||'Sin registros en este periodo.'
   }
   const card=cards.find(x=>x[0]===V.hCard);
   return controles(false)+cards.map(([k,i,n,v,,sub])=>btnCM('hCard',`<span>${i}</span><span class="gr">${n}${sub?'<small>'+sub+'</small>':''}</span><b>${v}</b> ›`,'data-k="'+k+'"','li hCard')).join('')+(card?modal(card[2],card[4]()):'')
 }
 function modal(n,body){
   return `<div class="shade" data-a="hCerrar"></div><section class="modal hModal" role="dialog" aria-modal="true" aria-label="${esc(n)}"><div class="top"><span>${esc(n)}</span><button data-a="hCerrar" class="x" aria-label="Cerrar">✕</button></div>${body}</section>`
 }
 function vista(){
   const h=topBar('Mi historial '+ayudaCM.info('historial','Cómo leer el historial'));
   const tabs=[['lista','Tours'],['res','Resumen'],['rep','📤 Reporte']];
   const t=V.hMenu&&tour(V.hMenu);
   return `<header class="hHead">${h}<nav>${tabs.map(([k,n])=>boton('hTab',k,n,hv===k)).join('')}</nav></header>
   <section class="hBody">${hv==='lista'?lista():hv==='res'?resumen():controles(true)+previewCM(true)}</section>`+
   (porBorrar?borrarHTML():t?modal(t.client,btnCM('editar','Editar tour','data-id="'+esc(t.id)+'"','btn')+btnCM('hBorrar','Eliminar tour','data-id="'+esc(t.id)+'"','btn ghost')):'')
 }
 function reporte(){
   const [a,b]=intervalo(),p=V.periodoH||pref.periodo;
   if(pref.modo==='yo'){
     if(p==='mes')return reporteMesHist(a.slice(0,7));
     const w=liquidacion(a,b,null,p==='rango'&&(semanaCM(a)!==a||addDays(a,6)!==b));
     return w.fijo?{w,text:w.fijo.text}:informe41(w)
   }
   const l=S.tours.filter(t=>quienDe(t)===pref.modo&&t.date>=a&&t.date<=b&&t.estado!=='cancelado').sort((x,y)=>x.date.localeCompare(y.date));
   const text=[tipos[pref.modo]+' · '+a+' – '+b,l.length+' reservas · '+sumCM(l,t=>+t.a + +t.n)+' pasajeros','',...l.map(t=>[t.date,t.client,ESTADO[t.estado]||'Pendiente',guiaDe(t)||'',(+t.a + +t.n)+' pax'].filter(Boolean).join(' · '))].join('\n');
   return {w:{a,b,l,rs:[],externo:true},text}
 }
 function init(){
   Object.assign(A,{
    hTab:d=>{window.scrollTo({top:0,behavior:'instant'});hv=d.k;delete V.hCard;delete V.hMenu;if(hv!=='rep')delete V.periodoH},
    hMenu:d=>{V.hMenu=d.id},
    hFicha:d=>{V={v:'detalle',id:d.id}},
    hCard:d=>{V.hCard=d.k},
    hBorrar:d=>{delete V.hMenu;return A.borrar(d)},
    hCerrar:()=>{delete V.hCard;delete V.hMenu},
    hPeriodo:d=>{const [a,b]=intervalo();if(d.k==='rango'){V.periodoH='rango';V.desdeH=a;V.hastaH=b}else{delete V.periodoH;cambiar('periodo',d.k)}},
    hMover:d=>{const [a]=intervalo(),n=+d.n;V.fechaH=pref.periodo==='mes'?mes41(addDays(a,n>0?32:-1).slice(0,7))[0]:addDays(a,n*(pref.periodo==='sem'?7:1))},
    hHoy:()=>{delete V.fechaH},
    hCopiar:()=>{const {w,text}=reporteCM();if(listo41(w))navigator.clipboard?.writeText? navigator.clipboard.writeText(text).then(()=>toast('Reporte copiado'),()=>toast('Selecciona el texto de la vista previa para copiarlo')):toast('Selecciona el texto de la vista previa para copiarlo');return false}
   })
 }
 document.addEventListener('change',e=>{
   const {hsel,hdate}=e.target.dataset||{},v=e.target.value;
   if(V.v!=='hist')return;
   if(hsel)cambiar(hsel,v);
   else if(hdate&&['desdeH','hastaH'].includes(hdate)){
     if(!v||!e.target.validity.valid){toast('Revisa las fechas del periodo');e.target.value=V[hdate];return}
     V[hdate]=v;
     if(V.desdeH>V.hastaH)V.desdeH=V.hastaH=v
   }else return;
   render()
 });
 return {vista,reporte,init}
})();
