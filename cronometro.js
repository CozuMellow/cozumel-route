/* Ruta CozuMellow · Cronómetro del tour, hora del barco, estado y checklist */
/* ---------- cronómetro ---------- */
const curSeg=t=>t.run.segs[t.run.cur];
function elapsed(s,now=Date.now()){return (s.e||s.pausedAt||now)-s.s-(s.p||0)}
function left(s){return s.lim*60000-elapsed(s)}
const mmss=ms=>fmt(Math.abs(ms));
/* lo que falta de todo el tour: lo que queda del tramo actual más los que siguen */
const restante=t=>Math.max(0,Math.max(0,left(curSeg(t)))+t.run.segs.slice(t.run.cur+1).reduce((x,s)=>x+s.lim*60000,0)+(+t.ajuste||0)*60000);
/* duración planeada de todo el tour: paradas, manejo y lo que ajustes a mano */
const planMin=t=>t.stops.length?segsOf(t).reduce((x,s)=>x+s.plan,0)+(+t.ajuste||0):0;
function start(t){
  if(t?.run){toast('Esta jornada ya tiene un recorrido registrado');return}
  if(V.v!=='jornada'&&restoCM(t)&&!confirm('Falta cobrar '+money(restoCM(t),divCM(t))+'. ¿Iniciar y cobrar después?'))return;
  t.tarifa??=feeCM(t);
  if(!t.stops.length){toast('Primero agrega paradas');return}
  const other=S.tours.find(x=>!x.demo48&&x.id!==t.id&&isLive(x)&&!externo(x)&&!externo(t));if(other){toast('Termina primero el tour de '+other.client);return}
  const segs=segsOf(t).map(s=>Object.assign(s,{lim:s.k==='s'?s.plan||DUR:s.plan}));
  segs[0].s=Date.now();t.run={segs,cur:0,start:Date.now()};if(typeof bitacora8!=='undefined')bitacora8.iniciar(t);t.estado='confirmado';V={v:'tour'};
  delete t.incidente;
}
function step(t,capturar=true){
  const r=t.run,s=curSeg(t),now=Date.now();
  if(V.v!=='jornada'&&visitaAviso(t))return;
  if(r.cur===r.segs.length-1&&V.v!=='jornada'&&restoCM(t)&&!confirm('Saldo pendiente. ¿Terminar de todos modos?'))return;
  if(s.pausedAt){s.p=(s.p||0)+now-s.pausedAt;delete s.pausedAt}
  s.e=now;
  if(r.cur<r.segs.length-1){r.cur++;r.segs[r.cur].s=now;if(capturar)llegadasGPS.llegada(t,curSeg(t))}else{r.end=now;t.estado='terminado';if(V.v!=='jornada')V={v:'cierre',id:t.id};else jornada.arriba()}
}
/* cambia los minutos de una parada en el plan y en el cronómetro (tu cliente lo ve al momento) */
function ponMin(t,i,v){const x=t.stops[i];if(!x)return;v=Math.max(1,Math.min(600,v));x.m=v;
  const s=t.run&&t.run.segs.filter(s=>s.k==='s')[i];if(s&&!s.e)s.lim=v}
const paradaDe=t=>t.run.segs.slice(0,t.run.cur).filter(s=>s.k==='s').length;
function tiemposCtl(t){
  if(!t.stops.length)return '<p class="m">Agrega paradas para poder cambiar sus tiempos.</p>';
  const r=t.run,ss=r?r.segs.filter(s=>s.k==='s'):[],fin=r&&r.end||etapa(t)===5;
  return `${horario(t)}<p class="m">Lo que cambies aquí lo ve tu cliente al momento.</p>${fin?'':`<div class="tm total"><div class="gr">⏱️ Todo el tour<small>${+t.ajuste?`Ajuste ${t.ajuste>0?'+':''}${t.ajuste} min`:'Paradas y manejo'}</small></div><button class="x" data-a="ttot" data-n="-15" aria-label="Quitar 15 minutos a todo el tour">−15</button><b>${hm(r?restante(t)/60000:planMin(t))}<small>${r?'faltan':'total'}</small></b><button class="x" data-a="ttot" data-n="15" aria-label="Agregar 15 minutos a todo el tour">+15</button></div>`}${t.stops.map((x,i)=>{const s=ss[i],hecho=fin||s&&s.e,aqui=!hecho&&r&&curSeg(t)===s,va=!hecho&&r&&!aqui&&paradaDe(t)===i,min=s?s.lim:+x.m||DUR;
    return `<div class="tm ${aqui||va?'aqui':''} ${hecho?'ya':''}"><div class="gr">${ce(x.id)||'📌'} ${esc(x.n)}<small>${hecho?'✓ Lista':aqui?'Están aquí · quedan <b data-tm="left2"></b>':va?'En camino':hm(min)}</small></div>${hecho?'':`<button class="x" data-a="tmin" data-i="${i}" data-n="-5" aria-label="Quitar 5 minutos">−5</button><b>${min}<small>min</small></b><button class="x" data-a="tmin" data-i="${i}" data-n="5" aria-label="Agregar 5 minutos">+5</button>`}</div>`}).join('')}`;
}
const paxDet=t=>`${t.a} ${t.a===1?'adulto':'adultos'}, ${t.n} ${t.n===1?'infante':'infantes'}`;
/* hora del barco: Fernando la marca (±1 h) si el barco trae otra distinta a la de Cozumel */
const barcoH=t=>t&&t.p==='cru'?+t.barco||0:0;
/* el cliente puede corregirla en su teléfono (no cambia nada en tu panel) */
let miBarco=null,barcoAbre=false;
const barcoCli=t=>t.p!=='cru'?0:miBarco!=null?miBarco:barcoH(t);
const barcoChips=(t,a)=>`<p class="m">🚢 Hora del barco (pregúntale a tu cliente)</p><div class="chips mid tres">${[[-1,'1 h menos'],[0,'Igual'],[1,'1 h más']].map(([h,l])=>`<button class="chip ${(+t.barco||0)===h?'on':''}" data-a="${a}" data-h="${h}">${l}</button>`).join('')}</div>`;
/* cápsula con hora local y, en crucero, la del barco (el cliente la toca para cambiarla) */
function relojes(t,L,cli){
  const hb=cli?barcoCli(t):barcoH(t),cru=t&&t.p==='cru';
  const barco=cru&&(cli||hb)?`<${cli?'button data-a="mbab"':'div'} class="rl rb"><small>🚢 ${L('Hora de crucero','Cruise ship time')}${cli?' ✎':''}</small>${hb?`<b data-tm="hb" data-h="${hb}">${clock(Date.now()+hb*36e5)}</b>`:`<b class="igual">${L('Misma hora','Same time')}</b>`}</${cli?'button':'div'}>`:'';
  const ops=cli&&barcoAbre?`<div class="chips mid tres">${[[-1,L('1 h menos','1 h behind')],[0,L('Igual','Same')],[1,L('1 h más','1 h ahead')]].map(([v,l])=>`<button class="chip ${hb===v?'on':''}" data-a="mbar" data-h="${v}">${l}</button>`).join('')}</div>`:'';
  if(!cli)return barco?`<div class="relojes">${barco}</div>`:"";
  return `<div class="relojes"><div class="rl"><small><span class="hora-icono" aria-hidden="true">🕒</span> ${L('Hora local','Local time')}</small><b data-tm="hl">${clock(Date.now())}</b></div>${barco}</div>${ops}`;
}
function infoTour(t){
  const d=String(t.tel||'').replace(/\D/g,''),wa=d.length===10?(t.lang==='en'?'1':'52')+d:d,f=(i,l,v)=>v?row(i,`<small>${l}</small>${v}`):'';
  return `<div class="info">${d?`<div class="li"><div class="ic">📞</div><div class="gr"><small>Teléfono</small>${esc(t.tel)}</div></div><div class="two"><a class="btn ghost coni" href="tel:${String(t.tel).replace(/[^\d+]/g,'')}">📞 Llamar</a><a class="btn ghost coni" target="_blank" rel="noopener" href="https://wa.me/${wa}">${ICW}WhatsApp</a></div>`:f('📞','Teléfono','Sin número')}
  ${f('📅','Fecha',dayName(t.date,'es'))}${horario(t)}
  ${f('👥','Pasajeros',`${t.a+t.n}${t.n?` (${paxDet(t)})`:''}`)}
  ${f(isT(t)?'🚕':'🚙','Vehículo y salida',`${isT(t)?'Taxi 31':veh(t)+' · '+QUIEN[quienDe(t)][1]}${t.civ?' · Civitatis':''}`)}
  ${f('🚢','Crucero',t.ship?esc(t.ship)+(t.arr?` · llega ${t.arr}`:'')+(t.dep?` · sale ${t.dep}`:''):'')}${t.p==='cru'?barcoChips(t,'tbarco'):''}
  ${f('📍','Punto de encuentro',esc(t.meet.es||t.meet.en||'Falta'))}
  ${f('🗺️','Paradas',t.stops.map(x=>esc(x.n)).join(', ')||'Sin paradas')}
  ${f('🗣️','Idioma del cliente',t.lang==='en'?'Inglés':'Español')}
  ${f('📝','Notas',esc(t.notes||''))}</div>${isLive(t)?'':`<button class="btn ghost" data-a="editar" data-id="${t.id}">✏️ Editar tour</button>`}`;
}
function vTour(){
  const t=sel();if(!t||!isLive(t)){V={v:'dia'};return vDia()}
  const s=curSeg(t),stop=s.k==='s',next=t.run.segs.slice(t.run.cur+1).find(x=>x.k==='s');
  const peds=pedidosCM(t);
  return `<div class="top"><button class="x" data-a="go" data-v="dia">‹</button><span class="gr">En tour · ${esc(t.client.split(' ')[0])}</span><button class="x" data-a="sheet" data-s="mas">⋯</button></div>
  <div class="card c"><div class="m">${stop?'SALIMOS EN':'EN CAMINO · LLEGAMOS EN'}</div><div class="timer" data-tm="left"></div><div class="bar"><i data-tm="bar"></i></div>
  ${stop?`<div class="chips mid">${[5,10,15].map(n=>`<button class="chip" data-a="plus" data-n="${n}">+${n}</button>`).join('')}</div>
  <div class="chips mid"><input id="mins" type="number" inputmode="numeric" min="1" placeholder="Minutos: ${s.lim}" aria-label="Minutos de la parada"><button class="chip on" data-a="setmin">Cambiar</button></div>`:''}</div>
  <div class="card"><div class="m g">AHORA</div><div class="big">${stop?ce(s.id):'🚙 '}${esc(s.n)}</div></div>
  ${next?`<div class="card"><div class="m">SIGUE</div><div class="big">${ce(next.id)}${esc(next.n)}</div></div>`:''}${peds}
  ${recoger(t)}${ubicacion.boton(t)}${!CLIENTE&&!externo(t)?'<button class="chip" data-bitacora>GPS privado</button>':''}${stop&&tequilaCM(s.id)?visitaBtn(t,s.id):''}${reviewTools(t)}
  <button class="btn ghost end pk" data-a="sheet" data-s="avisar">📣 Avisar al cliente</button>
  <button class="btn" data-a="step">${stop?'🚗 SALIMOS':s.last?'🏁 TERMINAR TOUR':'📍 LLEGAMOS'}</button>
  <button class="btn ghost" data-a="pause">${s.pausedAt?'▶ Seguir':'⏸ Pausa'}</button>`;
}


/* ---------- estado del tour ---------- */
const ETAPAS=[['📥','Recibido','Received'],['✅','Confirmado','Confirmed'],['🚙','Voy en camino','On my way'],['🌴','Tour iniciado','Tour started'],['🏁','Terminado','Finished']];
const etapa=t=>(t.run&&t.run.end)||t.estado==='terminado'?5:t.run?4:Math.min(3,t.etapa||(t.estado==='confirmado'?2:1));
const pasos=(t,en,own)=>(own?'':`<div class="ahora">${en?'Tour status':'Estado del tour'}<b>${ETAPAS[etapa(t)-1][en?2:1]}</b></div>`)+`<div class="pasos ${own?'':'solo'}" style="--avance:${(etapa(t)-1)*25}%">${ETAPAS.map(([i,es,e],k)=>{const n=k+1,a=etapa(t);return `<div class="pp ${n<a?'ok':n===a?'ya':''}"><i>${i}</i>${en?e:es}</div>`}).join('')}</div>`;

/* ---------- checklist del tour ---------- */
const cuando=ms=>{if(!ms)return '';const d=ymd(new Date(ms));return (d===today()?'Hoy':short(d))+' · '+clock(ms)};
function checkList(t){
  const r=t.run,c=t.chk||{},e=etapa(t),fin=e===5,l=[];
  l.push({k:'info',i:'📥',n:'Información recibida',ok:1,s:'Datos del tour guardados'});
  l.push({k:'conf',i:'✅',n:'Liga entregada · confirmado',ok:e>=2,s:e>=2?cuando(c.conf):'Toca cuando te confirme'});
  l.push({k:'camino',i:'🚙',n:'Voy en camino',ok:e>=3,s:e>=3?cuando(c.camino):'Toca cuando salgas'});
  l.push({k:'recogido',i:'🤝',n:'Cliente recogido',ok:e>=4,s:r?cuando(r.start):fin?'':'Arranca el cronómetro'});
  if(r)r.segs.forEach((x,k)=>{if(x.k!=='s')return;const aqui=!r.end&&r.cur===k,va=!r.end&&r.cur===k-1;
    l.push({k:'parada',j:k,i:ce(x.id)||'📌',n:esc(x.n),ok:!!x.e,s:x.e?cuando(x.e):aqui?'Están aquí · toca al salir':va?'En camino · toca al llegar':'Se marca con el cronómetro'})});
  else t.stops.forEach(x=>l.push({k:'parada',i:ce(x.id)||'📌',n:esc(x.n),ok:fin,s:fin?'':'Se marca con el cronómetro'}));
  l.push({k:'fin',i:'🏁',n:'Tour terminado',ok:fin,s:r&&r.end?cuando(r.end):'Después anotas el cierre'});
  for(const k of ['nevera','vehiculo','localizado','destino','devolver','neveraFin'])l.push({k,ok:!!marks(t)[k]});
  if(adeudo(t))l.push({k:'cobro',ok:!restoCM(t)});
  if(cobrado(t))l.push({k:'entrega',ok:!!marks(t).efectivo});
  l.push({k:'reporte',ok:!!t.reporte});
  l.push({k:'liga',i:'🔒',n:'Cerrar la liga del cliente',ok:!!t.cerrada,s:t.cerrada?cuando(c.liga):'Último paso'});
  return l;
}
function checkHTML(t){
  const l=checkList(t),r=t.run,c=t.chk||{},e=etapa(t),hb=(k,j,ms,lab)=>`<button class="hch" data-a="cktime" data-k="${k}" data-j="${j??''}">${lab} <b>${clock(ms)}</b> ✎</button>`;
  const yn=(k,on,ms)=>`<div class="li ck2 ${on?'ok':''}"><span class="gr">${k==='conf'?'✅ Liga entregada · confirmado':'🚙 Voy en camino'}${on&&ms?`<small>${hb(k,'',ms,'Hora')}</small>`:''}</span><span class="yn"><button class="chip ${on?'on':''}" data-a="ckyn" data-k="${k}" data-v="1">Sí</button><button class="chip ${on?'':'on no'}" data-a="ckyn" data-k="${k}" data-v="0">No</button></span></div>`;
  const listos=l.filter(x=>x.ok).length;
  let h=pedidosCM(t)+`<div class="cm-check"><span class="osAuto">${isT(t)?'🚕':t.v==='buggy'?'🏎️':t.v==='otro'?'🚗':'🚙'}</span> ${isT(t)?'Taxi':esc(veh(t))} · ${listos} de ${l.length} listos<progress aria-label="Avance" value="${listos}" max="${l.length}"></progress></div>`;
  h+=`<div class="li ck2 ok"><span class="gr">📥 Información recibida<small>Datos del tour guardados</small></span></div>`;
  h+=yn('conf',e>=2,c.conf)+marcaCM(t,'nevera','Nevera recogida')+marcaCM(t,'vehiculo','Vehículo recogido')+yn('camino',e>=3,c.camino)+salidaCM.controles(t)+marcaCM(t,'localizado','Cliente localizado')+recoger(t);
  h+=r?`<div class="li ck2 ok"><span class="gr">🤝 Cliente recogido<small>${hb('rec','',r.start,'Hora')}</small></span></div>`
      :`<button class="li ck2 sig" data-a="ck" data-k="recogido"><span class="gr">🤝 Cliente recogido<small>Toca para arrancar el cronómetro</small></span><span class="go">▶</span></button>`;
  if(r&&!r.end&&!externo(t)&&curSeg(t)?.k==='s')h+=btnCM('llegadasGPS','📍 Ver llegada GPS','data-id="'+esc(curSeg(t).id)+'"','chip');
  if(r){r.segs.forEach((x,j)=>{if(x.k!=='s')return;const nom=`${ce(x.id)||'📌'} ${esc(x.n)}`,fin=!!r.end;
      if(x.e)h+=`<div class="li ck2 ok"><span class="gr">${nom}<small>${hb('s',j,x.s,'Llegaron')} · ${hb('e',j,x.e,'Salieron')}</small></span></div>`;
      else if(!fin&&(r.cur===j||r.cur===j-1)){const st=r.cur===j?'at':'go';
        h+=`<div class="li ck2 cur"><span class="gr">${nom}<small>${st==='at'?hb('s',j,x.s,'Llegaron'):'Van en camino'}</small></span></div><div class="tri">${[['go','🚙','En camino'],['at','📍','Llegamos'],['done','✅','Terminado']].map(([v,i,n])=>`<button class="chip ${st===v?'on':''}" data-a="cks" data-j="${j}" data-v="${v}"><i>${i}</i>${n}</button>`).join('')}</div>`}
      else h+=`<div class="li ck2 fut"><span class="gr">${nom}<small>Se marca en su turno</small></span></div>`});
    const last=r.segs.length-1,back=r.segs[last];
    if(r.end)h+=`<div class="li ck2 ok"><span class="gr">🏁 Tour terminado<small>${hb('end','',r.end,'Llegaron')}</small></span></div>`;
    else if(r.cur===last)h+=`<div class="li ck2 cur"><span class="gr">🏁 ${esc(backLabel(t))}<small>Van de regreso</small></span></div><button class="btn" data-a="ck" data-k="fin">🏁 LLEGAMOS · TERMINAR TOUR</button>`;
    else h+=`<div class="li ck2 fut"><span class="gr">🏁 Tour terminado<small>Al final del recorrido</small></span></div>`;
    h+=`<button class="btn ghost" data-a="ckundo">↩ Deshacer último paso</button>`}
  else{t.stops.forEach(x=>h+=`<div class="li ck2 fut"><span class="gr">${ce(x.id)||'📌'} ${esc(x.n)}<small>Se marca con el cronómetro</small></span></div>`);h+=`<div class="li ck2 fut"><span class="gr">🏁 Tour terminado</span></div>`}
  h+=t.stops.filter(x=>tequilaCM(x.id)).map(x=>visitaBtn(t,x.id)).join('');
  if(!closedCM(t))h+=reviewTools(t);
  if(isLive(t))h+='<button class="btn ghost" data-a="go" data-v="tour">⏱ Ver cronómetro</button>';
  if(e===5)h+=finalTareas(t)+vigencia(t);
  if(e===5)h+=`<button class="li ck2 ${t.cerrada?'ok':''}" data-a="ck" data-k="liga"><span class="gr">🔒 Cerrar la liga del cliente<small>${t.cerrada?cuando(c.liga)+' · toca para reabrir':e<5?'Último paso':'Toca para cerrarla'}</small></span></button>`;
  return h;
}
/* deshacer el último paso del cronómetro (el cliente lo ve al momento) */
function deshacer(t){const r=t.run;if(!r)return toast('No hay nada que deshacer');
  if(r.end){delete r.end;const s=r.segs[r.cur];delete s.e;t.estado='confirmado';toast('↩ Tour reabierto');return}
  if(r.cur>0){const s=r.segs[r.cur];s.s=0;delete s.e;delete s.pausedAt;s.p=0;r.cur--;const p=r.segs[r.cur];delete p.e;toast('↩ Listo, se deshizo');return}
  if(armed!=='undo'+t.id){armed='undo'+t.id;setTimeout(()=>armed=0,4000);return toast('Toca otra vez para quitar "Cliente recogido"')}
  armed=0;delete t.run;t.etapa=3;t.estado='confirmado';toast('↩ Cronómetro quitado')}
/* cambiar una hora del checklist con el selector de hora */
function ckHoraOk(m){const t=sel(),r=t.run,c=t.chk||(t.chk={}),k=reloj.k,j=reloj.j,ts0=reloj.ts,dm=((m-toMin(clock(ts0)))%1440+2160)%1440-720,T=ts0+dm*6e4; /* cerca de medianoche no da la vuelta de día */
  const mal=()=>{toast('Esa hora no cuadra con las paradas de antes y después');return false};
  if(k==='conf'||k==='camino'){c[k]=T;return}
  if(!r)return;
  if(k==='rec'){if(r.segs[0].e&&T>r.segs[0].e)return mal();r.start=T;r.segs[0].s=T;return}
  if(k==='s'){const p=r.segs[j-1];if((p&&p.s&&T<p.s)||(r.segs[j].e&&T>r.segs[j].e))return mal();r.segs[j].s=T;if(p)p.e=T;return}
  if(k==='e'){const n=r.segs[j+1];if(T<r.segs[j].s||(n&&n.e&&T>n.e))return mal();r.segs[j].e=T;if(n&&n.s)n.s=T;return}
  if(k==='end'){const b2=r.segs[r.segs.length-1];if(T<b2.s)return mal();r.end=T;b2.e=T}}
function marca(k,j){
  const t=sel(),e=etapa(t),c=t.chk||(t.chk={}),r=t.run,aviso=m=>{toast(m);return false};
  if(k==='conf'||k==='camino'){
    if(e>=4)return aviso('El tour ya empezó');
    const n=k==='conf'?2:3,pon=e<n;
    if(pon&&k==='camino'&&t.incidente)return aviso('Primero resuelve el imprevisto');
    if(!pon&&t.incidente)return aviso('Reanuda el recorrido antes de cambiar el estado');
    t.etapa=pon?n:n-1;t.estado=t.etapa>1?'confirmado':'pendiente';
    if(k==='camino'||e===3)salidaCM.etapaNueva(t,pon);
    if(pon){c[k]=Date.now();if(n===3&&!c.conf)c.conf=c[k];toast('✓ '+ETAPAS[n-1][1]+': tu cliente ya lo ve')}else{delete c[k];if(k==='conf')delete c.camino}
    return;
  }
  if(k==='recogido'){
    if(e>=4)return false;
    if(t.date!==today()&&armed!=='rec'+t.id){armed='rec'+t.id;setTimeout(()=>armed=0,4000);return aviso('Este tour no es de hoy. Toca otra vez para arrancar')}
    armed=0;const v=V;start(t);if(!t.run)return false;V=v;toast('⏱ Cronómetro en marcha');return;
  }
  if(k==='parada'){
    if(!r||r.end)return r?false:aviso('Primero marca "Cliente recogido"');
    if(r.cur===j){step(t);return}
    if(r.cur===j-1){step(t);toast(V.v==='jornada'?'✓ Llegada registrada':'📍 Llegaron. Toca otra vez al salir');return}
    return r.cur>j?false:aviso('Primero marca la parada anterior');
  }
  if(k==='fin'){
    if(e===5)return false;
    if(!r)return aviso('Primero marca "Cliente recogido"');
    if(r.cur!==r.segs.length-1)return aviso('Faltan paradas por marcar');
    step(t);sheet=null;return;
  }
  if(k==='liga'){
    if(t.cerrada){delete t.cerrada;delete c.liga;return}
    if(e<5)return aviso('Primero termina el tour');
    t.cerrada=true;c.liga=Date.now();return;
  }
  return false;
}

/* ---------- avisos por GPS: con la app abierta, propone marcar "Llegamos" / "Terminado" (nunca marca solo) ---------- */
const GP={w:null,t:null,dent:0,fuera:0,prop:null,no:{},err:0};
const gpsCuenta=()=>API?.gpsCuenta?.()||null;
const gpsPanel=()=>!CLIENTE&&!personal38&&ready&&gpsAcciones.cuentaOk(gpsCuenta());
const gpsRaiz=()=>new URL("./",location.href).href;
const gpsDestino=o=>JSON.stringify([o.id,o.n,o.g]);
const gpsOn=()=>{try{return localStorage.getItem('cm_gps')!=='0'}catch(e){return true}};
const gDist=(a,b)=>{const R=6371e3,r=Math.PI/180,dl=(b[0]-a[0])*r,dn=(b[1]-a[1])*r,x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
const gStop=id=>{const c=CAT[id];if(c&&gOk(c.g))return c.g;const p=RT.posDe({id});return p?RT.px2gps(p[0],p[1]):null};
const gFin=t=>finG(t)||encG(t)||(p=>RT.px2gps(p[0],p[1]))(RT.inicio(t));
/* a qué paso toca estar atento ahora */
function gObjetivo(t){const r=t.run;if(!r||r.end)return null;const s=r.segs[r.cur],last=r.cur===r.segs.length-1;
  if(s.k==='s')return{tipo:'done',j:r.cur,n:s.n,id:s.id,g:gStop(s.id)};
  if(last)return{tipo:'fin',j:r.cur,n:backLabel(t),id:'',g:gFin(t)};
  const x=r.segs[r.cur+1];return{tipo:'at',j:r.cur,n:x.n,id:x.id,g:gStop(x.id)}}
function gpsSync(){
  const t=gpsPanel()&&gpsOn()&&'geolocation' in navigator?S.tours.find(x=>!x.demo48&&!['cancelado','terminado'].includes(x.estado)&&isLive(x)&&!externo(x)):null;
  if(!t){if(GP.w!=null){navigator.geolocation.clearWatch(GP.w);GP.w=null}gpsQuita();return}
  if(GP.prop&&!gpsVigente(GP.prop))gpsQuita();
  if(window.cmLocal)return;
  if(GP.w==null)GP.w=navigator.geolocation.watchPosition(gpsLee,e=>{if(e.code===1&&!GP.err){GP.err=1;toast('📍 Sin permiso de ubicación: los avisos por GPS no funcionan')}},{enableHighAccuracy:true,maximumAge:10000,timeout:30000});
}
function gpsLee(p){
  if(!gpsPanel()||!gpsOn())return;
  const t=S.tours.find(x=>!x.demo48&&!['cancelado','terminado'].includes(x.estado)&&isLive(x)&&!externo(x));if(!t)return;const o=gObjetivo(t);if(!o||!o.g)return;
  const acc=p.coords.accuracy;if(![p.coords.latitude,p.coords.longitude,acc,p.timestamp].every(Number.isFinite)||Math.abs(p.coords.latitude)>90||Math.abs(p.coords.longitude)>180||acc<0||p.timestamp>Date.now()){GP.desde=0;GP.fuera=GP.dent=0;return}
  GP.err=0;recorridoGuia.lectura(t,p);
  if(acc>65||Date.now()-p.timestamp>30000){GP.desde=0;GP.fuera=GP.dent=0;return}
  const d=gDist([p.coords.latitude,p.coords.longitude],o.g),R=Math.max(150,Math.min(350,acc*1.5)),key=JSON.stringify([gpsCuenta(),t.id,t.run.start,o.j,t.run.segs[o.j].s,o.tipo,gpsDestino(o)]);
  if(GP.key!==key){GP.key=key;GP.dent=0;GP.fuera=0;GP.desde=0;GP.base=null;GP.ultima=0;GP.reubicar=false}
  if(o.tipo==='done'){
    const now=p.timestamp||Date.now(),s=t.run.segs[o.j],pos=[p.coords.latitude,p.coords.longitude];
    if(now<=GP.ultima)return;
    if(now-GP.ultima>90000){GP.desde=0;GP.fuera=0}
    GP.ultima=now;
    // Referencia privada de esta visita, incluso si el pin del catálogo está desplazado.
    if(!GP.base&&now>=s.s&&(now-s.s<180000||GP.reubicar)){GP.base=pos;GP.reubicar=false}
    const distancia=GP.base?gDist(pos,GP.base):d;
    if(distancia-acc<=300||now-s.s<180000){
      GP.fuera=GP.desde=0;if(GP.prop?.key===key)gpsQuita();return
    }
    if(!GP.desde){GP.desde=now;GP.inicial=distancia}
    if(++GP.fuera>=3&&now-GP.desde>=45000&&distancia>=GP.inicial+45)gpsPropone(t,o,key)
  }
  else{if(p.timestamp<=GP.ultima)return;if(p.timestamp-GP.ultima>30000)GP.dent=0;GP.ultima=p.timestamp;GP.dent=d<=R?GP.dent+1:0;if(GP.dent>=2)gpsPropone(t,o,key)}
}
function gpsPropone(t,o,key){
  if(GP.no[key]>Date.now()||(GP.prop&&GP.prop.key===key))return;
  const q={cuenta:gpsCuenta(),tid:t.id,j:o.j,tipo:o.tipo,inicio:t.run.start,tramo:t.run.segs[o.j].s,destino:gpsDestino(o),fecha:Date.now()};
  if(!gpsVigente(q))return;
  gpsMostrar(q,t,o,key);
  try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(x){}
  if('Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(g=>{
   if(GP.prop?.fecha!==q.fecha||!gpsVigente(q))return;
   return g.showNotification(GP.prop.tit,{body:'Abre el panel para confirmar · '+(t.client||'Tour'),tag:'gps',renotify:true,icon:'icon-192.png',actions:[{action:'gpsok',title:'Revisar llegada o salida'}],data:{gps:q}})
  }).catch(()=>{});
}
function gpsMostrar(q,t,o,key){
  const e=ce(o.id)||(o.tipo==='fin'?'🏁':'📍'),tit=o.tipo==='at'?`📍 Llegaste a ${o.n}`:o.tipo==='done'?`🚙 ¿Ya salieron de ${o.n}?`:`🏁 Llegaste: ${o.n}`,
    btn=o.tipo==='at'?'✅ Sí, llegamos':o.tipo==='done'?'✅ Terminado':'🏁 Terminar tour';
  GP.prop={...q,key,tit,btn,e};gpsPinta();
}
function gpsVigente(q){
 if(!gpsPanel()||!gpsOn()||!gpsAcciones.valida(q)||q.cuenta!==gpsCuenta())return null;
 const t=S.tours.find(x=>x.id===q.tid);
 if(!t||t.demo48||['cancelado','terminado'].includes(t.estado)||externo(t)||!isLive(t)||t.run.start!==q.inicio||t.run.cur!==q.j||t.run.segs[q.j]?.s!==q.tramo)return null;
 const o=gObjetivo(t);
 return o&&o.tipo===q.tipo&&gpsDestino(o)===q.destino?{t,o}:null
}
let gpsLeyendo=false;
async function gpsRecuperar(){
 if(gpsLeyendo||!gpsPanel()||document.hidden)return;
 gpsLeyendo=true;
 try{
  const cuenta=gpsCuenta(),q=await gpsAcciones.leer(gpsRaiz(),cuenta);
  if(!q||cuenta!==gpsCuenta()||!gpsPanel())return;
  const v=gpsVigente(q);
  if(!v){await gpsAcciones.quitar(gpsRaiz(),q);return}
  if(GP.prop&&gpsAcciones.clave(GP.prop)===gpsAcciones.clave(q))return;
  const {t,o}=v,key=JSON.stringify([q.cuenta,t.id,q.inicio,q.j,q.tramo,q.tipo,q.destino]);
  if(GP.no[key]>Date.now()){await gpsAcciones.quitar(gpsRaiz(),q);return}
  gpsMostrar(q,t,o,key)
 }catch{}finally{gpsLeyendo=false}
}
function gpsPinta(){
  let el=document.getElementById('gpsav');const p=GP.prop;
  document.body.classList.toggle('congps',!!p&&V.v!=='cliente');if(!p||V.v==='cliente'){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='gpsav';document.body.appendChild(el)}
  const h=`<div class="ge">${p.e}</div><div class="gt"><b>${esc(p.tit)}</b><small>Aviso por GPS · confirma tú</small></div><div class="gb"><button class="btn" data-a="gpsok">${p.btn}</button><button class="btn ghost" data-a="gpsno">${p.tipo==='done'?'Sigo aquí':'Ahora no'}</button></div>`;
  if(el.dataset.k!==p.key+V.v){el.dataset.k=p.key+V.v;el.innerHTML=h}
}
function gpsQuita(){const q=GP.prop;GP.prop=null;gpsPinta();if(!q)return;gpsAcciones.quitar(gpsRaiz(),q).catch(()=>{});if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(g=>g&&g.getNotifications({tag:'gps'})).then(l=>(l||[]).forEach(n=>{if(n.data?.gps&&gpsAcciones.clave(n.data.gps)===gpsAcciones.clave(q))n.close()})).catch(()=>{})}
/* confirmar (desde el aviso de la app o desde la notificación) */
function gpsHaz(q){
  const valido=gpsVigente(q);if(!valido){gpsQuita();toast('El aviso GPS ya no corresponde al recorrido actual');return false}
  const {t,o}=valido,v=V,antes=t.run.cur;step(t);
  if(t.run.cur===antes&&!t.run.end)return false;
  if(o.tipo!=='fin')V=v;
  toast(o.tipo==='at'?'📍 Llegaron a '+o.n:o.tipo==='done'?'✅ Terminado: van a la siguiente':'🏁 Tour terminado');
  gpsQuita();return true}

function pedidosCM(t){if(cerrada(t))return "";return opcionesCM(t).filter(x=>(t.pedidos||[]).includes(x.id)).map(x=>x.id).map(id=>`<div class="li"><div class="ic">✋</div><div class="gr">Pide una parada<small>${esc(CAT[id].n)}</small></div><button class="x g" data-a="ped" data-id="${id}" data-ok="1">✓</button><button class="x p" data-a="ped" data-id="${id}" data-ok="0">✕</button></div>`).join('');}
