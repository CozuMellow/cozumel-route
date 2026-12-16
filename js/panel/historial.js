/* ---------- cierre ---------- */
function vCierre(){
  const t=tour(V.id),c=t.cierre;
  const f=(i,l,k,mxn)=>`<div class="li"><div class="ic">${i}</div><div class="gr">${l}<div class="two">${mxn&&!num(c[k+'U'])?'':`<input type="number" inputmode="decimal" data-c="${k}U" value="${esc(c[k+'U']||'')}" placeholder="USD" aria-label="${l} en dólares">`}<input type="number" inputmode="decimal" data-c="${k}M" value="${esc(c[k+'M']||'')}" placeholder="MXN" aria-label="${l} en pesos"></div></div></div>`;
  return topBar('Cierre del tour')+`<p class="m">${esc(t.client)} · ${dayName(t.date,'es')}</p>${f('💵','Saldo cobrado','saldo')}${f('⛽','Gasolina (MXN)','gas',1)}${estacionamiento(t)}${f('➕','Otro gasto','otro')}
  <details class="card"><summary>🔒 Propina, comisiones y notas</summary><div class="card lock">${f('⭐','Propina','prop')}${f('🤝','Otra comisión','com')}</div>
  ${t.stops.filter(x=>tequilaCM(x.id)).map(x=>visitaBtn(t,x.id)).join('')}   </details><label>Observaciones para la compañía<textarea data-c="notaEmpresa">${esc(c.notaEmpresa||'')}</textarea></label>   <div class="card lock"><label>Notas privadas<textarea data-c="privado">${esc(c.privado||'')}</textarea></label></div>   ${btnCM('toggleG',t.gasEmpresa?'Gasolina de la empresa':'Gasolina pagada por mí','data-k="gasEmpresa"','btn ghost')}   ${btnCM('toggleG',t.reembolsa?'Otros gastos reembolsables':'Otros gastos sin reembolso','data-k="reembolsa"','btn ghost')}   ${propios(t)?btnCM('feeCM','Pago de salida · '+money(feeCM(t),'MXN')):''}   ${t.estado==='terminado'?marcaCM(t,'destino','Cliente en destino')+marcaCM(t,'devolver','Vehículo entregado')+marcaCM(t,'neveraFin','Nevera entregada')+entregar(t)+memoriaPanel(t)+btnCM('terminarCM','Guardar y completar cierre','','btn'):''}   <button class="btn ghost" data-a="go" data-v="dia">Volver al panel</button>`;
}

/* ---------- tequila ---------- */
const ventas=()=>S.tours.flatMap(t=>t.ventas.filter(isSale));
function comVenta(v){const P=S.precios;return (v.e||0)*num(P.entrada)+P.botellas.reduce((x,b)=>x+(v.b[b.n]||0)*num(b.p),0)}
function vPrecios(){
  const P=S.precios,f=(i,l,attr,v)=>row(i,esc(l),`<input class="sm" type="number" inputmode="decimal" ${attr} value="${esc(v)}" placeholder="$" aria-label="${esc(l)}">`);
  return topBar('Mis precios 🔒')+`<p class="m">Lo que ganas tú.</p><label>Moneda<select data-pr="mon">${CUR.map(c=>`<option ${P.mon===c?'selected':''}>${c}</option>`).join('')}</select></label>
  ${f('🎟️','Por entrada','data-pr="entrada"',P.entrada)}${P.botellas.map((b,i)=>f('🍾',b.n,`data-bot="${i}"`,b.p)).join('')}${f('🏆','Bono cada 10','data-pr="bono"',P.bono)}
  <div class="chips mid"><input id="botn" placeholder="Otra botella"><button class="chip on" data-a="addbot">＋</button></div><button class="btn" data-a="go" data-v="dia">LISTO</button>`;
}

/* ---------- historial y reporte ---------- */
function range(p){
  const h=today();if(p==='dia')return[h,h];
  if(p==='sem'){const a=addDays(semanaCM(h),7*wk);return[a,addDays(a,6)]}
  const[y,m]=h.split('-').map(Number);return[ymd(new Date(y,m-1,1)),ymd(new Date(y,m,0))];
}
const durOf=t=>t.run&&t.run.end?t.run.end-t.run.start:0;
function stats(a,b,taxi=false){
  const l=S.tours.filter(t=>!isJ(t)&&isT(t)===taxi&&t.date>=a&&t.date<=b&&t.estado==='terminado').sort((x,y)=>x.date<y.date?-1:1);
  const o={l,pax:0,dur:0,saldo:two(),gas:two(),est:two(),otro:two(),prop:two(),com:two()};
  l.forEach(t=>{o.pax+=t.a+t.n;o.dur+=durOf(t);['saldo','gas','est','otro','prop','com'].forEach(k=>{o[k].USD+=num(t.cierre[k+'U']);o[k].MXN+=num(t.cierre[k+'M'])});t.ventas.forEach(v=>o.com[v.mon||S.precios.mon]+=v.importe??comVenta(v))});
  return o;
}
function bars(l,a,b){
  const days=[];for(let d=a;d<=b;d=addDays(d,1))days.push(d);
  let g=days.map(d=>[l.filter(t=>t.date===d).length,'DLMMJVS'[new Date(dayTs(d,0)).getDay()]]);
  if(days.length>7){g=[];for(let i=0;i<days.length;i+=7)g.push([days.slice(i,i+7).reduce((x,d)=>x+l.filter(t=>t.date===d).length,0),'S'+(i/7+1)])}
  return g;
}
const barsHTML=g=>{const m=Math.max(1,...g.map(x=>x[0]));return `<div class="cols">${g.map(([v,l])=>`<div>${v}<i style="height:${v/m*60+3}px"></i>${l}</div>`).join('')}</div>`};
const short=d=>new Date(dayTs(d,0)).toLocaleDateString('es-MX',{day:'numeric',month:'short'});
const perNav=()=>per==='sem'?`<div class="chips mid"><button class="chip" data-a="week" data-n="-1">◀</button><span class="m">Dom ${short(range('sem')[0])} – sáb ${short(range('sem')[1])}</span><button class="chip" data-a="week" data-n="1">▶</button></div>`:'';
/* Resumen → ⭐ Estrellas: promedio, barras y cuántos no calificaron */
function estrellasHTML(){const l=S.tours.filter(t=>t.estado==='terminado'),c=califStats(l),pc=l.length?Math.round(c.n/l.length*100):0;
  if(!l.length)return '<div class="card c">Aún no hay tours terminados.</div>';
  return `<div class="card c"><div class="m">PROMEDIO TOTAL</div><div class="big y" style="font-size:44px">${c.n?c.prom.toFixed(1):'–'} ★</div><div class="m">${c.n} de ${l.length} tours calificados · ${c.sin} sin calificar (${pc} %)</div></div>
  <div class="card">${[5,4,3,2,1].map(e=>{const n=c.por[e]||0;return `<div class="sbar"><b>${e}★</b><span><i style="width:${c.n?n/c.n*100:0}%"></i></span><em>${n}</em></div>`}).join('')}</div>
  ${l.slice().sort((a,b)=>a.date<b.date?1:-1).slice(0,15).map(t=>row(califDe(t)?'⭐':'·',`${esc(t.client||'Sin nombre')}<small>${short(t.date)}</small>${notas46.has(t.clave)?'<small>'+esc(notas46.get(t.clave))+'</small>':''}`,califDe(t)?estrellas(califDe(t)):'Sin calificar')).join('')}`}
function vHist(){
  const h=topBar('Mi historial')+ayudaCM.info('historial','Cómo leer el historial')+`<div class="chips mid">${[['lista','Mis tours'],['res','📊 Resumen']].map(([k,l])=>`<button class="chip ${hv===k?'on':''}" data-a="hv" data-k="${k}">${l}</button>`).join('')}</div>`;
  if(hv==='lista')return h+listaTours()+(porBorrar?borrarHTML():'');
  const sub=`<div class="chips mid">${[['tie','⏱ Tiempos'],['din','💵 Dinero'],['est','⭐ Estrellas']].map(([k,l])=>`<button class="chip ${rt===k?'on':''}" data-a="rt" data-k="${k}">${l}</button>`).join('')}</div>`;
  if(rt==='tie')return h+sub+tiemposHTML();
  if(rt==='est')return h+sub+estrellasHTML();
  const[a,b]=range(per),o=stats(a,b,who==='taxi'),tx=who==='taxi';
  const tabs=`<div class="three">${[['yo','🚙 Mi tour'],['jrc','🤝 Referidos'],['taxi','🚕 Taxi']].map(([k,l])=>`<button class="chip ${who===k?'on':''}" data-a="who" data-k="${k}">${l}</button>`).join('')}</div>`;
  if(who==='jrc')return h+sub+tabs+jrcHist();
  return h+sub+tabs+(tx?'':saldoHTML())+`<div class="chips mid">${[['dia','Día'],['sem','Semana'],['mes','Mes']].map(([k,l])=>`<button class="chip ${per===k?'on':''}" data-a="per" data-k="${k}">${l}</button>`).join('')}</div>${perNav()}
  <div class="card"><div class="big">${o.l.length} ${o.l.length===1?'tour':'tours'} · ${o.pax} personas</div>${barsHTML(bars(o.l,a,b))}</div>
  ${tx?'':row('🌟','Reseñas 5★',String(resDe(a,b)))}${row('💵','Saldos',showM(o.saldo))}${row('⛽','Gasolina',showM(o.gas))}${row('🅿️','Estacionam.',showM(o.est))}${row('➕','Otros gastos',showM(o.otro))}${row('🥃','Comisiones 🔒',showM(o.com))}${row('⭐','Propinas 🔒',`<span class="p">${showM(o.prop)}</span>`)}
  ${o.l.map(t=>row('🚙',`${esc(t.client)}<small>${short(t.date)} · ${fmin(durOf(t))}</small>${ligasCM.ficha(t)}`,'›',`data-a="detail" data-id="${t.id}"`)).join('')}
  ${tx?'':'<button class="btn" data-a="go" data-v="rep">📤 Enviar reporte</button>'}`;
}
function vDetalle(){
  const t=tour(V.id),r=t.run,c=t.cierre,two_=k=>showM({USD:num(c[k+'U']),MXN:num(c[k+'M'])});
  return topBar('Detalle del tour','hist')+`<div class="card"><div class="big">${esc(t.client)}</div><div class="m">${dayName(t.date,'es')} · ${t.a+t.n} personas · ${esc(veh(t))}${t.civ?' · Civitatis':''}<br>${r&&r.end?`${clock(r.start)} – ${clock(r.end)} · <b class="g">${fmin(durOf(t))}</b>`:'Sin terminar'}</div></div>
  ${t.estado==='terminado'?'':ligasCM.ficha(t)}${detalle41(t)}${r?r.segs.filter(s=>s.e).map(s=>row(s.k==='s'?(ce(s.id)||'📌'):'🚙',esc(s.n),fmin(elapsed(s)))).join(''):''}
  ${row('💵','Saldo cobrado',two_('saldo'))}${row('⛽','Gasolina',two_('gas'))}${row('🅿️','Estacionamiento',two_('est'))}${row('⭐','Propina 🔒',`<span class="p">${two_('prop')}</span>`)}
  <button class="btn ghost" data-a="cierre" data-id="${t.id}">${t.reporte?'✓ Revisar cierre':'Completar cierre'}</button>${postCM(t)}`;
}
/* ---------- mi pago por salida ---------- */
const estacs=()=>[num(S.precios.est1)||20,num(S.precios.est2)||25];
const pagoBase=()=>num(S.precios.pago)||400,pagoCiv=()=>num(S.precios.civ)||450;
const pagoDe=t=>feeCM(t);
function saldoPend(){return {total:sumCM(semanasCM(),w=>Math.max(0,w.pendiente))}}
function saldoHTML(){
 return `<div class="card saldo"><div class="m">PAGOS PENDIENTES · JEEP RIDERS</div><div class="big">${money(saldoPend().total,'MXN')}</div>${V.v==='pagos'?'':btnCM('go','Ver semanas y pagos','data-v="pagos"')}</div>`
}
/* ---------- tiempos promedio (de los tours con cronómetro) ---------- */
function tiempos(tours){
  const st={},dr={n:0,real:0,plan:0};let n=0,tot=0;
  tours.filter(t=>t.run&&t.run.end).forEach(t=>{n++;tot+=durOf(t);t.run.segs.forEach(x=>{if(!x.e)return;const ms=elapsed(x);if(ms<60000)return;
    if(x.k!=='s'){dr.n++;dr.real+=ms;dr.plan+=+x.plan||0;return}
    const k=x.id||x.n,o=st[k]||(st[k]={id:x.id,n:x.n,v:0,real:0,plan:0});o.v++;o.real+=ms;o.plan+=+x.plan||0})});
  const stops=Object.values(st).map(o=>({id:o.id,n:o.n,v:o.v,min:Math.round(o.real/o.v/60000),plan:Math.round(o.plan/o.v)})).sort((a,b)=>(b.min-b.plan)-(a.min-a.plan));
  return {n,tot,prom:n?tot/n:0,drive:dr.n?{min:Math.round(dr.real/dr.n/60000),plan:Math.round(dr.plan/dr.n)}:null,stops};
}
const mins=m=>m>=60?`${Math.floor(m/60)} h ${pad(m%60)}`:`${m} min`;
function tiemposHTML(){
  const x=tiempos(S.tours);if(!x.n)return '<p class="m c">Aún no hay tours terminados con cronómetro.</p>';
  const f=(i,n,s,o)=>{const d=o.min-o.plan,c=Math.abs(d)<=3?'<span class="g">a tiempo</span>':d>0?`<span class="y">+${d} min</span>`:`<span class="g">−${-d} min</span>`;return row(i,`${n}<small>${s}</small>`,`<b>${mins(o.min)}</b><br>${c}`)};
  return `<div class="card"><div class="m">TOUR COMPLETO · ${x.n} ${x.n===1?'tour':'tours'}</div><div class="big">${fmin(x.prom)} en promedio</div></div>
  ${x.drive?f('🚙','Manejo por tramo',`Planeas ${mins(x.drive.plan)}`,x.drive):''}${x.stops.map(s=>f(ce(s.id)||'📌',esc(s.n),`Planeas ${mins(s.plan)} · ${s.v} ${s.v===1?'vez':'veces'}`,s)).join('')}`;
}

/* reporte para la jefa: nunca incluye propinas ni comisiones de venta */
const nEst=l=>sumCM(l,t=>num(t.cierre.estM)||num(t.cierre.estU)?t.cierre.estN||1:0);
function califStats(l){const por={};let s=0,n=0;l.forEach(t=>{const c=califDe(t);if(c){por[c]=(por[c]||0)+1;s+=c;n++}});return{n,prom:n?s/n:0,por,sin:l.length-n}}
function vRep(){return previewCM()}
