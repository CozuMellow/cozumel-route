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
const cuadro=(c,on,attr,orden=0)=>{const f=fotoDe(c.f),marco=fotoMarco47(c,f);return `<button class="sq ${on?'on':''}" aria-pressed="${!!on}" ${attr}>${on?`<b class="check38">✓ ${orden||''}</b>`:''}<span class="ft" ${f&&!marco?`style="background-image:url('${f}')"`:''}>${f?marco:esc(c.e||'📍')}</span><span class="nm">${esc(c.n)}${c.m?`<small>🕒 ${hm(+c.m)}</small>`:''}</span></button>`};
function vNuevo(){
  let h=draft&&draft.editar?topBar('Editar tour',draft.vuelve):topBar('Nuevo tour')+`<div class="two"><button class="chip ${mode==='msg'?'on':''}" data-a="mode" data-m="msg">Pegar mensaje</button><button class="chip ${mode==='man'?'on':''}" data-a="mode" data-m="man">A mano</button></div>`;
  if(mode==='msg')h+=`<textarea id="msg" rows="6" class="${draft?'':'grande'}" placeholder="Pega aquí el mensaje de WhatsApp (Arma tu tour, tu jefa o una agencia)"></textarea><button class="btn ghost ${draft?'':'leer'}" data-a="read">✨ Leer mensaje</button>`;
  if(draft){const d=draft,j=isJ(d);h+=`<p class="m">Modalidad de la salida</p><div class="three">${[['yo','🚙 Mi tour'],['jrc','🤝 Referido'],['taxi','🚕 Taxi 31']].map(([k,l])=>`<button class="chip ${(d.quien||'yo')===k?'on':''}" data-a="quien" data-q="${k}">${l}</button>`).join('')}</div>${mode==='msg'?'<p class="m">Revisa lo que entendió:</p>':''}
  <label>Cliente<input data-d="client" value="${esc(d.client)}"></label>
  <div class="two"><label>Fecha<input type="date" data-d="date" value="${d.date}"></label><label>Hora${btnHora('draft',d.hora||(startMin(d)!=null?fromMin(startMin(d)):''))}</label></div>
  <div class="two"><label>Adultos<input type="number" min="1" inputmode="numeric" data-d="a" value="${d.a}"></label><label>Infantes<input type="number" min="0" inputmode="numeric" data-d="n" value="${d.n}"></label></div>${isT(d)?'':`<p class="m">¿En qué vehículo?</p><div class="tri">${Object.entries(TIPOS).map(([k,l])=>`<button class="chip veh ${(d.vok||d.editar)&&d.v===k?'on':''}" data-a="dv" data-v="${k}">${l}</button>`).join('')}</div>${d.unidad?`<button class="chip unid" data-a="dv" data-v="${d.v}">${TIPOS[d.v]?TIPOS[d.v].split(' ')[0]:'🚙'} ${esc(d.unidad)} <span class="m">✎ cambiar</span></button>`:''}`}${paleta40(d)}${seleccion38(d)}
  <p class="m">Idioma del cliente</p><div class="two"><button class="chip ${d.lang==='en'?'on':''}" data-a="dlang" data-l="en">🇺🇸 English</button><button class="chip ${d.lang==='es'?'on':''}" data-a="dlang" data-l="es">🇲🇽 Español</button></div>
  ${barcoCampo(d,'d')}${d.p==='cru'&&d.ship&&!isT(d)?barcoChips(d,'dbarco'):''}${encSel(d,'d')}${indCampo(d,'d')}${duraCampo(d,'d')}
  ${ajustesTour(d)}${d.lang==='en'?d.stops.map((s,i)=>s.id?'':`<label>“${esc(s.n)}” en inglés<input data-sen="${i}" value="${esc(s.en||'')}" placeholder="Write it in English"></label>`).join(''):''}
  <p class="m">Paradas (toca para elegir)</p>${barra(d,'draft')}<div class="sqs">${ordenCM(d).map(c=>cuadro(c,d.stops.some(s=>s.id===c.id),`data-a="dstop" data-id="${c.id}"`,d.stops.findIndex(x=>x.id===c.id)+1)).join('')}${d.stops.filter(s=>!s.id).map(s=>cuadro({e:'📌',n:s.n},true,'')).join('')}<button class="sq" data-a="lugnuevo"><span class="ft">＋</span><span class="nm">Nuevo lugar</span></button></div>
  ${opcionesExtra(d)}${!d.run&&d.estado!=='terminado'?`<p class="m">Regreso desde la última parada</p>${opcionesRegreso(d,'draft')}`:''}
  ${d.editar?(j?comBox(d,'draft'):'')+'<button class="btn" data-a="savenew">GUARDAR CAMBIOS</button>':j?comBox(d,'draft')+'<button class="btn ghost" data-a="savenew">GUARDAR</button><button class="btn" data-a="savenew" data-send="1">'+ICW+' Enviar a Jeep Riders</button>':'<button class="btn" data-a="savenew">GUARDAR TOUR</button>'}`}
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

