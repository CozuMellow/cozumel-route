/* ---------- ventanitas ---------- */
function opcionesRegreso(t,origen='panel'){
  const seleccion=RT.vueltaCompleta(t);
  const opcion=(vueltaCompleta,titulo)=>{
    const tramo=RT.ruta({...t,vueltaCompleta}).legs?.at(-1);
    const activa=seleccion===vueltaCompleta;
    return `<button type="button" data-a="regreso" data-origen="${origen}" data-modo="${vueltaCompleta?'vuelta':'directo'}" aria-pressed="${activa}">
      <strong>${activa?'✓ ':''}${titulo}</strong>${tramo?`<span>${f1(tramo.km)} km · ${tramo.min} min</span>`:''}</button>`;
  };
  return `<div class="cm-regreso" role="group" aria-label="Recorrido de regreso">
    ${opcion(true,'Vuelta completa')}${opcion(false,'Regreso directo')}
    <small>${!t.stops.length?'Elige paradas para comparar distancia y tiempo.':!RT.ruta(t).ok?'Para calcular el regreso, todas las paradas deben tener ubicación.':seleccion?'Continúa en el sentido de la ruta '+(t.rev?'↺':'↻')+' hasta el destino final.':'Toma el camino más corto desde la última parada.'}</small>
  </div>`;
}
function sheetHTML(){
  if(V.v==='datos'){
    const contenido=opciones37(sheet);
    if(contenido)return `<div class="shade" data-a="close"></div><div class="sheet opcion37" role="dialog" aria-modal="true" aria-labelledby="titulo37"><div class="top"><span id="titulo37">${contenido[0]}</span><button data-cierre type="button" class="x" data-a="close" aria-label="Cerrar">✕</button></div>${contenido[1]}<button type="button" class="btn" data-a="close">Listo</button></div>`
  }
  if(sheet==='barcos')return barcosHTML();
  if(sheet==='bdia')return bdiaHTML();
  if(sheet==='lugar'&&PK)return `<div class="shade" data-a="close"></div><div class="sheet">${lugarHTML()}</div>`;
  if(sheet==='unidad'&&draft){const v=draft.v,l=flota38().filter(x=>x.tipo===v&&x.estado==='libre').map(x=>x.n);return `<div class="shade" data-a="close"></div><div class="sheet"><div class="top"><span>${TIPOS[v]||'Vehículo'} · ¿cuál te tocó?</span><button data-cierre type="button" class="x" data-a="close" aria-label="Cerrar">✕</button></div>
   <div class="g2u">${l.map(n=>`<button class="chip ${draft.unidad===n?'on':''}" data-a="dun" data-n="${esc(n)}">${esc(n.replace(/ (Jeep|Buggy)$/,''))}</button>`).join('')}</div>
   <label>${v==='otro'?'Otro vehículo':'Otro nombre'}<input data-d="unidad" placeholder="Escribe el nombre" value="${l.includes(draft.unidad)?'':esc(draft.unidad||'')}"></label>
   <div class="two"><button class="btn ghost" data-a="dun" data-n="">Sin asignar</button><button class="btn" data-a="close">LISTO</button></div></div>`}
  const t=sel();let h='',title='';
  if(sheet==='referido'&&isJ(t)){title='Referido';h=contenidoReferido34(t)}
  if(sheet==='paradas'){title='Paradas';const RR=RT.ruta(t),live=isLive(t),inicio=primeraEditable(t),n=t.stops.length,sm=startMin(t);
    const reg=n?`<div class="li"><div class="ic">🏁</div><div class="gr">${esc(backLabel(t))}<small>🚙 ${RR.ok?f1(RR.legs[n].km)+' km · ':''}${legMin(t,n)} min${sm!=null?' · ≈ '+fromMin(sm+planMin(t)):''}</small></div><div class="val"></div></div>`:'';
    h=pedidosCM(t)+barra(t,'sel')+opcionesExtra(t)+(live?'':`<div class="chips mid"><button class="chip ${t.rt&&!t.rev?'on':''}" data-a="rev" data-r="0">↻ Ruta normal</button><button class="chip ${t.rt&&t.rev?'on':''}" data-a="rev" data-r="1">↺ Al revés</button></div>`)
      +(RR.ok?`<div class="mapc mapaParadas33">${rosa41(false)}${RT.mapa({R:RR,editor33:true,prog:progDe(t,RR),live:!!t.run,arrows:true,deco:true})}</div>`:t.rt&&n?`<p class="m">Algún lugar no tiene ubicación: en Mis lugares dale “Estoy aquí” o pega una liga de Maps para verlo en el mapa.</p>`:'')
      +t.stops.map((s,i)=>row(ce(s.id)||'📌',`${RR.ok?(i+1)+'. ':''}${esc(s.n)}<small>🕒 ${hm(+s.m||0)} · 🚙 ${RR.ok?f1(RR.legs[i].km)+' km · '+RR.legs[i].min:legMin(t,i)} min de manejo</small>`,i<inicio?'<small>'+(live&&curSeg(t).k==='s'&&i===inicio-1?'En curso':'Registrada')+'</small>':cmStopControls(i,n,inicio))).join('')+reg+(RR.ok&&!live&&!t.run&&t.estado!=='terminado'?opcionesRegreso(t):'')
      +(t.run?.end||['terminado','cancelado'].includes(t.estado)?'':(live?'<p class="m">Puedes mover o quitar las paradas pendientes. El regreso queda al final.</p>':t.stops.length>1?'<p class="m">Se acomodan solas según tu vuelta. Si mueves una con ↑↓, se respeta.</p>':'')+listaLugares(opcionesCM(t),'Toca para agregar una parada.','add'))}
  if(sheet==='encuentro'){title='Encuentro';h=`<label>Hora${btnHora('enc',startMin(t)!=null?fromMin(startMin(t)):'')}</label>${encSel(t,'e')}${indCampo(t,'e')}${barcoCampo(t,'e')}<button class="btn" data-a="close">LISTO</button>`}
  if(sheet==='chat')return `<section class="cm-adminchat"><div class="top"><button class="chip" data-a="close">‹ Volver</button><span>${esc(t.client)}</span>${ayudaCM.info('chat')}</div>${chatCM(t,true)}</section>`;
  if(sheet==='check')return recorridoGuia.hoja(t,ckT===3?'ruta':'tiempo');
  if(sheet==='dinero'){title='Dinero';h=finanzasCM(t)}
  if(sheet==='tarifas'){title='Pagos';const f=(i,l,k,v)=>row(i,l,`<input class="sm" type="number" inputmode="decimal" data-pr="${k}" value="${esc(v)}" aria-label="${l} en pesos">`);h=`<p class="m">En pesos.</p>${f('🚙','Pago por salida','pago',pagoBase())}${f('🌐','Salida Civitatis','civ',pagoCiv())}<button class="btn" data-a="close">LISTO</button>`}
  if(sheet==='liga'){title='Liga de '+esc(first(t))+(window.cmLocal?'':'<small class="fechaLiga">'+esc(textoVigencia(t))+'</small>');h=sheetLiga(t)}
  if(sheet==='estado'){
    title='Estado del tour';
    h=pasos(t,false,true)+(!isLive(t)&&t.estado!=='terminado'?btnCM('cancel','Cancelar tour','','btn ghost'):'')+postCM(t)
  }
  if(sheet==='avisar'){title='Avisar al cliente';h=botonesAviso(t)}
  if(sheet==='catalogoAvisos'){title='Avisos al cliente';h=catalogoAvisos()}
  if(sheet==='mas'){title='Más';h=`<button class="btn ghost" data-a="sheet" data-s="paradas">${guiaOS.tile('map','Paradas')}</button>${t.stops.filter(x=>tequilaCM(x.id)).map(x=>visitaBtn(t,x.id,true)).join('')}<button class="btn ghost" data-a="cliente">${guiaOS.tile('eye','Vista cliente')}</button><button class="btn ghost" data-a="sheet" data-s="chat">${guiaOS.tile('chat','Chat')}</button>`}
  const detalle=V.v==='jornada'&&jornada.ventana(sheet);
  if(detalle)[title,h]=detalle;
  if(detalle||['catalogoAvisos','avisar','liga'].includes(sheet))h='<div class="contenidoHoja">'+h+'</div>';
  const temaAyuda={liga:'ligas',check:'tiempo',paradas:'ruta',encuentro:'ruta',dinero:'dinero',referido:'equipo',avisar:'chat'}[sheet];
  return `<div class="shade" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="tituloHoja" data-ventana="${esc(sheet)}"><div class="top"><span id="tituloHoja">${title}</span>${temaAyuda?ayudaCM.info(temaAyuda):''}<button data-cierre type="button" class="x" data-a="close" aria-label="Cerrar">✕</button></div>${sheet==='mas'?'<div class="osAcciones">'+h+'</div>':h}</div>`;
}
