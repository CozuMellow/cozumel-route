/* ---------- nuevo tour ---------- */
/* ---------- lugares: fotos y cuadros ---------- */
const FOTOS={};
function fotoDe(f){if(!okImg(f))return '';if(!f.startsWith('fs:')){
    // Conserva las fotos personalizadas y reconoce las rutas guardadas en reservas anteriores.
    const local=/^img\/([a-z0-9]+)\.webp$/.exec(f);
    return local && Object.hasOwn(graficosCM,local[1]) ? graficosCM[local[1]] : f;
  }
  const id=f.slice(3);
  if(FOTOS[id]===undefined){FOTOS[id]='';API.getFoto(id).then(u=>{FOTOS[id]=u||'';if(u)repinta()},()=>{delete FOTOS[id]})}return FOTOS[id]}
const cuadro=(c,on,attr,orden=0)=>{const f=fotoDe(c.f),marco=fotoMarco47(c,f);return `<button class="sq ${on?'on':''}" aria-pressed="${!!on}" ${attr}>${on?`<b class="check38">✓ ${orden||''}</b>`:''}<span class="ft" ${f&&!marco?`style="background-image:url('${f}')"`:''}>${f?marco:esc(c.e||'📍')}</span><span class="nm">${esc(c.n)}${c.secuencia?.length?'<small>'+c.secuencia.length+' paradas</small>':''}${c.m?`<small>🕒 ${hm(+c.m)}</small>`:''}</span></button>`};

// La navegación pertenece al formulario, nunca a los datos de la reserva.
const pasosReserva=[
  ['people','Cliente','Cliente'],
  ['calendar','Fecha','Fecha y transporte'],
  ['pin','Punto','Encuentro'],
  ['map','Ruta','Recorrido'],
  ['wallet','Pagos','Pagos y extras']
];
const pasoReserva=new WeakMap(), textoReserva=new WeakMap(), pendientesReserva=new WeakMap();
// Una parada no reconocida se revisa antes de incluirla; los borradores previos siguen editables.
function paradasPendientesHTML(d){
 const lista=pendientesReserva.get(d)||[];
 const fuera=d.stops.map((s,i)=>({s,i})).filter(({s})=>!s.actividad&&(!s.id||!CAT[s.id]));
 const quitar=fuera.map(({s,i})=>`<div class="resParadaPendiente"><span>${esc(s.n)}<small>Sin ficha en Mis lugares</small></span><button type="button" class="chip" data-a="dstopQuitar" data-i="${i}">Quitar</button></div>`).join('');
 const revisar=lista.map((s,i)=>`<div class="resParadaPendiente"><span>${esc(s.n)}</span><button type="button" class="chip" data-a="dstopRevisar" data-i="${i}" data-m="usar">Agregar</button><button type="button" class="chip" data-a="dstopRevisar" data-i="${i}" data-m="omitir">Omitir</button></div>`).join('');
 return (quitar?'<section class="resParadasExtra"><h3>Paradas sin ficha</h3>'+quitar+'</section>':'')+(revisar?'<section class="resParadasExtra"><h3>Del mensaje · por revisar</h3><p class="m">No se agregan al itinerario hasta que las aceptes.</p>'+revisar+'</section>':'');
}
function resumenReserva(d){
  const n=+d.a + +d.n, fecha=(d.date||'').split('-').reverse().join('/');
  return [d.client.trim()||'Sin nombre',fecha,d.hora,n+(n===1?' pasajero':' pasajeros'),
    d.stops.length+(d.stops.length===1?' parada':' paradas'),adeudo(d)?'Saldo '+money(adeudo(d),divCM(d)):''].filter(Boolean).join(' · ');
}
function navReserva(i){
  return `<nav class="resPasos" aria-label="Secciones del tour">${pasosReserva.map(([ico,corto,titulo],k)=>
    `<button type="button" data-res-paso="${k}" aria-controls="resPaso${k}" aria-label="${titulo}" aria-current="${i===k?'step':'false'}">${cmIcon(ico)}${corto}</button>`).join('')}</nav>
    <h2 id="resTitulo" tabindex="-1">${pasosReserva[i][2]} <span>${i+1} de 5</span></h2>`;
}
document.addEventListener('input',e=>{
  if(e.target.id==='msg'&&V.v==='nuevo')textoReserva.set(V,e.target.value);
  if(e.target.dataset.d&&V.v==='nuevo')queueMicrotask(()=>{
    const resumen=document.getElementById('resResumen');
    if(resumen&&draft)resumen.textContent=resumenReserva(draft);
  });
});
function mostrarPasoReserva(i){
  const form=document.getElementById('resFormulario');
  if(!form||!draft||!pasosReserva[i])return;
  pasoReserva.set(draft,i);
  form.querySelectorAll('[data-res-seccion]').forEach(el=>el.hidden=+el.dataset.resSeccion!==i);
  form.querySelector('.resCabecera').innerHTML=navReserva(i);
  const siguiente=form.querySelector('.resSiguiente');
  const ultimo=i===pasosReserva.length-1;
  siguiente.disabled=ultimo;
  form.querySelectorAll('.resAcciones [data-a=savenew]').forEach(el=>{el.disabled=!ultimo;if(el.dataset.send)el.hidden=!ultimo});
  siguiente.dataset.resPaso=i+1;
  document.getElementById('resTitulo').focus({preventScroll:true});
  form.querySelector('.resCabecera').scrollIntoView({block:'nearest'});
  form.querySelectorAll('textarea.crece').forEach(el=>{if(el.offsetWidth)crece(el)});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('#resFormulario button');
  if(!b||!draft)return;
  if(b.dataset.resPaso!==undefined)mostrarPasoReserva(+b.dataset.resPaso);
  if(b.dataset.a==='savenew'){
    if(actividades.incompatibles(draft).length)mostrarPasoReserva(3);
    else if(!draft.client.trim()){
      mostrarPasoReserva(0);
      document.querySelector('#resFormulario [data-d=client]').focus();
    }
  }
},true);
function vNuevo(){
  let h=draft?.editar?topBar('Editar tour',draft.vuelve):topBar('Nuevo tour');
  const pegar=`<label class="resTextoReserva">Mensaje de la reserva<textarea id="msg" rows="5" placeholder="Pega aquí el mensaje de WhatsApp o de la agencia">${esc(textoReserva.get(V)||'')}</textarea></label><button class="btn ghost leer" data-a="read">${cmIcon('chat')} Leer mensaje</button>`;
  if(!draft)return h+`<div class="resInicio"><div class="two"><button class="chip on" data-a="mode" data-m="msg">${guiaOS.tile('chat','Pegar mensaje')}</button><button class="chip" data-a="mode" data-m="man">${guiaOS.tile('edit','A mano')}</button></div>${pegar}</div>`;
  const d=draft,j=isJ(d),i=pasoReserva.get(d)??0;
  const seccion=k=>`<section id="resPaso${k}" data-res-seccion="${k}" aria-label="${pasosReserva[k][2]}" ${i===k?'':'hidden'}>`;
  h+=`<div id="resFormulario">
    <div id="resResumen">${esc(resumenReserva(d))}</div>
    <div class="resCabecera">${navReserva(i)}</div>
    ${seccion(0)}
    ${d.editar?'':`<details class="resMensaje"><summary>${cmIcon('chat')} ${mode==='msg'?'Revisar mensaje':'Pegar mensaje'}</summary><p>Leer otro mensaje reemplaza los datos del borrador.</p>${pegar}</details>`}
    ${mode==='msg'?'<p class="m">Revisa los datos del mensaje antes de guardar.</p>':''}
  <label>Cliente<input data-d="client" value="${esc(d.client)}"></label>  <div class="two"><label>Adultos<input type="number" min="1" inputmode="numeric" data-d="a" value="${d.a}"></label><label>Infantes<input type="number" min="0" inputmode="numeric" data-d="n" value="${d.n}"></label></div>  <p class="m">Idioma del cliente</p><div class="two"><button class="chip ${d.lang==='en'?'on':''}" data-a="dlang" data-l="en">🇺🇸 English</button><button class="chip ${d.lang==='es'?'on':''}" data-a="dlang" data-l="es">🇲🇽 Español</button></div>
    </section>
    ${seccion(1)}
    <p class="m">Modalidad de la salida</p><div class="three">${[['yo','🚙 Mi tour'],['jrc','🤝 Referido'],['taxi','🚕 Taxi 31']].map(([k,l])=>`<button class="chip ${(d.quien||'yo')===k?'on':''}" data-a="quien" data-q="${k}">${l}</button>`).join('')}</div>  <div class="two"><label>Fecha<input type="date" data-d="date" value="${d.date}"></label><label>Hora${btnHora('draft',d.hora||(startMin(d)!=null?fromMin(startMin(d)):''))}</label></div>${isT(d)?'':`<p class="m">¿En qué vehículo?</p><div class="tri">${Object.entries(TIPOS).map(([k,l])=>`<button class="chip veh ${(d.vok||d.editar)&&d.v===k?'on':''}" data-a="dv" data-v="${k}">${l}</button>`).join('')}</div>${d.unidad?`<button class="chip unid" data-a="dv" data-v="${d.v}">${TIPOS[d.v]?TIPOS[d.v].split(' ')[0]:'🚙'} ${esc(d.unidad)} <span class="m">✎ cambiar</span></button>`:''}`}${paleta40(d)}${seleccion38(d)}
    </section>
    ${seccion(2)}
  ${barcoCampo(d,'d')}${d.p==='cru'&&d.ship&&!isT(d)?barcoChips(d,'dbarco'):''}${encSel(d,'d')}${indCampo(d,'d')}
    </section>
    ${seccion(3)}
  ${d.lang==='en'?d.stops.map((s,i)=>s.id?'':`<label>“${esc(s.n)}” en inglés<input data-sen="${i}" value="${esc(s.en||'')}" placeholder="Write it in English"></label>`).join(''):''}  <p class="m">Paradas (toca para elegir)</p>${barra(d,'draft')}${actividades.seleccion(d)}${paradasPendientesHTML(d)}${listaLugares(ordenCM(d),'Lugares disponibles','dstop',d.stops,true)}
    ${!d.run&&d.estado!=='terminado'?`<p class="m">Regreso desde la última parada</p>${opcionesRegreso(d,'draft')}`:''}
    </section>
    ${seccion(4)}
    ${ajustesTour(d)}${j?comBox(d,'draft'):''}${duraCampo(d,'d')}${opcionesExtra(d)}
    </section>
    <div class="resAcciones">
      <button type="button" class="resSiguiente" data-res-paso="${i+1}" ${i===4?'disabled':''}>${cmIcon('route')} Siguiente</button>
      <button type="button" data-a="savenew" ${i!==4?'disabled':''}>${cmIcon('check')} ${d.editar?'Guardar cambios':'Guardar'}</button>
      ${j&&!d.editar?`<button type="button" data-a="savenew" data-send="1" ${i!==4?'hidden':''}>${ICW} Enviar a Jeep Riders</button>`:''}
    </div>
  </div>`;
  return h;
}
/* ---------- Jeep Riders Cozumel ---------- */
function comBox(t,w){const j=jd(t);return `<div class="card lock"><div class="m p">🔒 MI COMISIÓN</div><div class="chips"><input type="number" inputmode="decimal" data-j="${w}" value="${esc(j.com)}" placeholder="Cantidad" aria-label="Mi comisión" style="flex:1">${CUR.map(c=>`<button class="chip ${j.cur===c?'on':''}" data-a="jcur" data-c="${c}" data-w="${w}">${c}</button>`).join('')}</div></div>`}
/* el mensaje para JRC nunca lleva la comisión */
function jrcMsg(t){
 const m=startMin(t);
 const datos=[
  'Cliente: '+t.client,t.tel&&'Tel: '+t.tel,
  'Fecha: '+dayName(t.date,'es'),m!=null&&'Hora: '+fromMin(m),
  'Personas: '+(t.a+t.n)+(t.n?' ('+paxDet(t)+')':''),
  'Vehículo: '+veh(t),t.ship&&'Crucero: '+t.ship,
  t.meet?.es&&'Punto de encuentro: '+t.meet.es,
  t.stops.length&&'Paradas:\n'+t.stops.map(x=>'• '+x.n).join('\n')
 ].filter(Boolean).join('\n');
 const liga=t.clave&&!closedCM(t)
  ?'¿Me ayudas a pasarle esta liga al cliente, porfa? Ahí puede ver su itinerario y el punto de encuentro. ¡Gracias! 🙌\n'+ligaDe(t)
  :'La liga del cliente no está activa.';
 return ['¡Hola! 👋 Aquí reportándome. Te paso los datos para una reserva.',datos,liga].join('\n\n')
}
function numeroJrc(valor){
 const raw=String(valor||'').trim();
 if(!raw)return '';
 if(!/^\+?[\d\s().-]+$/.test(raw))return null;
 const n=raw.replace(/\D/g,'').replace(/^00/,'');
 if(!raw.startsWith('+')&&!raw.startsWith('00')&&/^[1-9]\d{9}$/.test(n))return '52'+n;
 return (/^52\d{10}$/.test(n)||/^(?!52)[1-9]\d{7,14}$/.test(n))?n:null
}
function sendJrc(t){
 const n=numeroJrc(S.datos?.waJrc);
 if(n===null){toast('Revisa el WhatsApp de Jeep Riders en Configuración');return}
 open('https://wa.me/'+n+'?text='+encodeURIComponent(jrcMsg(t)),'_blank','noopener')
}
function jrcDay(t){const j=jd(t),m=startMin(t);const st=(k,i,l)=>row(i,`${l}${j[k]?'':'<small>Toca para marcar</small>'}`,j[k]?'<span class="g">✓</span>':'',`data-a="jst" data-k="${k}"`);
  return `
  ${comBox(t,'sel')}<div class="jst">${st('enviado',ICW,'Enviado a JRC')}${st('conf','✅','Confirmado')}${st('cobrada','💵','Comisión cobrada')}</div><button class="btn ghost" data-a="jsend">${ICW} Enviar a Jeep Riders</button>`}
function jrcHist(tours=S.tours){const l=tours.filter(t=>isJ(t)&&t.estado!=='cancelado').sort((a,b)=>a.date<b.date?1:-1),pend=two(),cob=two();l.forEach(t=>{const j=jd(t);(j.cobrada?cob:pend)[j.cur]+=num(j.com)});
  return `<div class="card"><div class="big">${l.length} para JRC</div><div class="m">Por cobrar: <b class="y">${showT(pend)}</b><br>Cobradas: <b class="g">${showT(cob)}</b></div></div>${l.map(t=>row('🤝',`${esc(t.client)}<small>${short(t.date)} · ${esc(guiaDe(t)||'Por confirmar')} · ${jd(t).fecha?esc(jd(t).fecha)+' · ':''}${jd(t).com?money(jd(t).com,jd(t).cur):'sin comisión anotada'}</small>`,jd(t).cobrada?'<span class="g">Cobrada</span>':'<span class="y">Pendiente</span>',`data-a="open" data-id="${t.id}"`)).join('')||'<p class="m c">Aún no tienes tours para JRC.</p>'}`}

