/* ---------- cruceros del día (lista de la guía) ---------- */
let BARCOS=null,ultimaConsulta=0;
function refrescarBarcos(){
 if(BARCOS!=='cargando'&&(!BARCOS||BARCOS==='error'||BMETA.copia||Date.now()-ultimaConsulta>=15*60*1000))return cargaBarcos();
}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('online',()=>{
 if(BARCOS&&['barcos','bdia'].includes(sheet))refrescarBarcos();
});
function horariosValidos(j){
  const fecha=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  const hora=s=>typeof s==='string'&&/^(?:[01]\d|2[0-3])[0-5]\d$|^n\/a$/.test(s);
  const texto=s=>typeof s==='string'&&s.length<=180;
  if(!j||!texto(j.actualizado)||!fecha(j.actualizado.slice(0,10))||!Number.isFinite(Date.parse(j.actualizado))||
     !fecha(j.oficial_hasta)||!j.fechas||typeof j.fechas!=='object'||Array.isArray(j.fechas))return false;
  const dias=Object.entries(j.fechas);
  return dias.some(([,l])=>Array.isArray(l)&&l.length)&&dias.every(([d,l])=>fecha(d)&&Array.isArray(l)&&l.every(x=>
    Array.isArray(x)&&x.length===6&&texto(x[0])&&x[0].trim()&&texto(x[1])&&hora(x[2])&&hora(x[3])&&
    (x[4]===null||texto(x[4]))&&['','a','c','p'].includes(x[5])));
}
function avisoHorarios(d){
  if(!BMETA.oh||!BARCOS||typeof BARCOS!=='object')return '';
  const notas=[];
  if(BMETA.copia)notas.push('Lista de respaldo · '+BMETA.copia);
  if(today()>BMETA.oh)notas.push('Vigencia oficial vencida el '+BMETA.oh);
  if(d>BMETA.oh)notas.push('Datos provisionales · horario estimado · oficial hasta '+BMETA.oh);
  return notas.length?'<small class="bwarn">'+esc(notas.join(' · '))+' · Confirma el horario</small>':'';
}
async function cargaBarcos(){
  if(BARCOS==='cargando')return;
  BARCOS='cargando';
  const mostrar=()=>{if(['barcos','nuevo'].includes(V.v)||['encuentro','bdia','barcos'].includes(sheet))repinta()};
  const leer=async url=>{
   const headers=url==='/api/cruceros'?{'X-Ensayo':'tours'}:{};
   const r=await fetch(url,{headers,cache:'no-store',signal:AbortSignal.timeout(9500)});
   if(!r.ok)throw Error();
   const j=await r.json();
   if(!horariosValidos(j))throw Error();
   return j
  };
  try{
   const datos=await leer(CRU_URL);
   ultimaConsulta=Date.now();
   BARCOS=datos.fechas;BMETA={oh:datos.oficial_hasta};
   try{localStorage.setItem('cm-cruceros',JSON.stringify({datos}))}catch{}
  }catch{
   let ultimo;
   try{
    const guardado=JSON.parse(localStorage.getItem('cm-cruceros'))?.datos;
    if(horariosValidos(guardado))ultimo=guardado
   }catch{}
   BARCOS=ultimo?.fechas||'error';BMETA=ultimo?{oh:ultimo.oficial_hasta,copia:ultimo.actualizado.slice(0,10)}:{}
  }
  mostrar()
}
const delDia=date=>(BARCOS&&typeof BARCOS==='object'?BARCOS[date]||[]:[]).filter(x=>x[5]!=='c').sort((a,b)=>String(a[2]).localeCompare(String(b[2])));
function barcoCampo(o,k){
  if(!BARCOS)cargaBarcos();
  const escribir=`<input data-${k}="ship" value="${esc(o.ship)}" placeholder="Nombre del barco">`;
  if(BARCOS==='error')return `<label>Barco${escribir}</label>`;
  const l=delDia(o.date),esta=l.some(x=>x[0]===o.ship),sin=!o.ship&&o.p!=='cru',op=(v,txt,on)=>`<option value="${esc(v)}" ${on?'selected':''}>${esc(txt)}</option>`;
  const x=l.find(b=>b[0]===o.ship),txt=o.shipOtro?'✏️ Otro barco':o.ship?`🚢 ${esc(o.ship)}${x?`<small>${esc(muelleDe(x[4])||x[4]||'Muelle por confirmar')} · ${hhmm(x[2])||'--'} → ${hhmm(x[3])||'--'}</small>`:''}`:sin?'🏨 Sin barco (hotel o ferry)':BARCOS==='cargando'?'Cargando la lista…':'🚢 Elige el barco';
  return `<label>Barco</label>${avisoHorarios(o.date)}<button type="button" class="chip bsel" data-a="bsel" data-k="${k}"><span>${txt}</span><b>✎</b></button>${o.shipOtro?`<label>Nombre del barco${escribir}</label>`:''}`;
}
/* ventana para elegir el barco, separada por muelle */
let bselK='d';
const ORDEN_M=['International Pier (SSA)','Punta Langosta','Puerta Maya'];
function barcosHTML(){
  const o=bselK==='e'?sel():draft,l=delDia(o.date),g={};
  l.forEach(x=>{const m=muelleDe(x[4])||x[4]||'Muelle por confirmar';(g[m]=g[m]||[]).push(x)});
  const ms=Object.keys(g).sort((a,b)=>(ORDEN_M.indexOf(a)+1||9)-(ORDEN_M.indexOf(b)+1||9));
  const lista=BARCOS==='cargando'?'<div class="card c">Cargando…</div>':BARCOS==='error'?'<div class="card c">No se pudo cargar la lista. Escríbelo con "Otro".</div>':ms.length?ms.map(m=>`<p class="m bmu">📍 ${esc(m)} <small>${g[m].length}</small></p>${g[m].map(x=>`<button class="li bbar ${o.ship===x[0]&&!o.shipOtro?'on':''}" data-a="bpon" data-v="${esc(x[0])}"><div class="gr">${esc(x[0])}<small>${esc(x[1]||'')}</small></div><span class="bh">${hhmm(x[2])||'--'}<i>→</i>${hhmm(x[3])||'--'}</span></button>`).join('')}`).join(''):'<div class="card c">No hay barcos en la lista para este día.</div>';
  return `<div class="shade" data-a="bcierra"></div><div class="sheet"><div class="top"><span>Barcos · ${esc(short(o.date))}</span><button data-cierre type="button" class="x" data-a="bcierra" aria-label="Cerrar">✕</button></div><p class="m c">Llega → sale</p>${avisoHorarios(o.date)}${lista}
   <div class="two"><button class="btn ghost" data-a="bpon" data-v="_no">🏨 Sin barco</button><button class="btn ghost" data-a="bpon" data-v="_otro">✏️ Otro</button></div></div>`;
}
function ponBarco(o,v){
  const x=delDia(o.date).find(b=>b[0]===v);
  o.shipOtro=v==='_otro';o.ship=v&&v[0]!=='_'?v:'';o.arr=x?hhmm(x[2]):'';o.dep=x?hhmm(x[3]):'';o.pier=x&&x[4]?x[4]:'';
  o.p=v==='_no'?'hot':'cru';
}
/* ventana "Barcos del día": por muelle, con línea de tiempo (llega, atraca ≈, bajan ≈, a bordo, sale) */
let BDAY=null,BMETA={};
const BMU={'Puerta Maya':['🛳️','PUERTA MAYA'],'International Pier (SSA)':['⚓','MUELLE INTERNACIONAL (SSA)'],'Punta Langosta':['🗼','PUNTA LANGOSTA'],'':['📍','MUELLE POR CONFIRMAR']};
function bdiaHTML(){
  const d=BDAY||S.day,top=`<div class="shade" data-a="close"></div><div class="sheet bsh"><div class="top"><span>🚢 Barcos del día</span><button data-cierre type="button" class="x" data-a="close" aria-label="Cerrar">✕</button></div><div class="bnav"><button class="chip" data-a="bdn" data-n="-1" aria-label="Día anterior">◀</button><b>${esc(dayName(d,'es'))}</b><button class="chip" data-a="bdn" data-n="1" aria-label="Día siguiente">▶</button></div>${avisoHorarios(d)}${(BMETA.copia||today()>BMETA.oh)&&BARCOS&&typeof BARCOS==='object'?btnCM('breintenta','Actualizar horarios'):''}`;
  if(BARCOS==='cargando'||!BARCOS)return top+'<div class="card c">Cargando…</div></div>';
  if(BARCOS==='error')return top+'<div class="card c">No se pudo cargar la lista. Revisa tu señal.</div><button class="btn ghost" data-a="breintenta">↻ Intentar otra vez</button></div>';
  const l=(BARCOS[d]||[]).slice().sort((a,b)=>String(a[2]).localeCompare(String(b[2])));
  if(!l.length)return top+'<div class="card c">No hay barcos en la lista para este día.</div></div>';
  const mi=x=>/^\d{4}$/.test(x||'')?+x.slice(0,2)*60+ +x.slice(2):null,F=m=>fromMin(((m%1440)+1440)%1440),g={};
  l.forEach(x=>{const k=muelleDe(x[4]);(g[k]=g[k]||[]).push(x)});
  const ks=Object.keys(g).sort((a,b)=>(a===''?9:ORDEN_M.indexOf(a)+1||8)-(b===''?9:ORDEN_M.indexOf(b)+1||8));
  const act=l.filter(x=>x[5]!=='c'),ar=act.map(x=>mi(x[2])).filter(x=>x!=null),sa=act.map(x=>mi(x[3])).filter(x=>x!=null);
  const of=!BMETA.copia&&BMETA.oh&&today()<=BMETA.oh&&d<=BMETA.oh?'<em class="ok">✓ Oficial (APIQROO)</em>':'';
  let h=top+`<div class="bres"><em>${act.length} ${act.length===1?'barco':'barcos'}</em>${ks.map(k=>{const n=g[k].filter(x=>x[5]!=='c').length;return n?`<em>${BMU[k]?BMU[k][0]:'📍'} ${n}</em>`:''}).join('')}${ar.length&&sa.length?`<em>Primero ${F(Math.min(...ar))} · último sale ${F(Math.max(...sa))}</em>`:''}${of}</div>`;
  ks.forEach(k=>{const m=BMU[k]||['📍',k.toUpperCase()];h+=`<div class="bpu">${m[0]} ${esc(m[1])}<small>${g[k].length} ${g[k].length===1?'barco':'barcos'}</small></div>`;
    g[k].forEach(x=>{const c=x[5]==='c',a=mi(x[2]),s=mi(x[3]),ok=a!=null&&s!=null&&s>a,T=(i,n,v,cl='')=>`<div class="${cl}"><i>${i}</i>${n}<b>${v}</b></div>`;
      h+=`<div class="bsh1 ${c?'can':''}"><div class="n"><b>${esc(x[0])}</b><i>${c?'<span class="tag">✖ CANCELADO</span>':esc(x[1]||'')}</i></div>${c?'':`<div class="btl">${T('🛳️','Llega',a!=null?F(a):'--:--')}${T('⚓','Atraca',ok?F(a+15):'--:--',ok?'ap':'')}${T('🚶','Bajan',ok?F(a+30):'--:--',ok?'ap':'')}${T('⏰','A bordo',s!=null?F(s-60):'--:--','kb')}${T('🌅','Sale',s!=null?F(s):'--:--')}</div>${a!=null&&s!=null&&s<=a?'<p class="bwarn">⚠️ Horario por confirmar</p>':''}`}</div>`})});
  return h+`<p class="bnot">≈ calculado: atraca 15 min y bajan 30 min después de llegar · a bordo 1 h antes de salir${BMETA.oh?` · oficial hasta ${esc(short(BMETA.oh))}`:''}</p></div>`;
}
function vBarcos(){
  if(BARCOS==='error')return topBar('Barcos del día')+btnCM('breintenta','Actualizar horarios');
  if(!BARCOS)cargaBarcos();
  const nav=`<div class="chips mid"><button class="chip" data-a="bdia" data-n="-1">◀</button><span class="m">${dayName(S.day,'es')}</span><button class="chip" data-a="bdia" data-n="1">▶</button></div>`;
  if(BARCOS==='cargando')return topBar('Barcos del día')+nav+'<div class="card c">Cargando…</div>';
  const l=(BARCOS[S.day]||[]).filter(x=>x[5]!=='c').sort((a,b)=>String(a[2]).localeCompare(String(b[2])));
  return topBar('Barcos del día')+nav+avisoHorarios(S.day)+(l.length?l.map(x=>row('🚢',`${esc(x[0])}<small>${esc(x[4]||'Muelle por confirmar')}</small>`,`${hhmm(x[2])||'--'}<br>${hhmm(x[3])||'--'}`)).join('')+'<p class="m c">Hora de llegada y de salida.</p>':'<div class="card c">No hay barcos en la lista para este día.</div>');
}
