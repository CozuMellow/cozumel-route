/* ===== panel ===== */
// La versión visible y la compilación son independientes de la caché y de S.mig.
const VERSION_APP=Object.freeze({version:'Beta 1.0',compilacion:37,fecha:'2026-12-16'});
function versionPanel(){
  const {version,compilacion,fecha}=VERSION_APP;
  const dia=new Date(fecha+'T12:00:00-05:00').toLocaleDateString('es-MX',{day:'numeric',month:'long',year:'numeric',timeZone:'America/Cancun'});
  return '<footer class="c version37"><b>CozuMellow Tour Guide · '+version+'</b><div class="m">Compilación '+compilacion+'</div><small>Actualización del '+dia+'</small></footer>'
}
const DUR=60;
const COLS=['#ff5fc4','#8b3dff','#2fe0c8','#ffd84d','#4fd8ff','#ff8a5b','#39ff9c'];
function barra(t,ctl,en){
  const L=(es,e)=>en?e:es,dr=+t.drive||0,st=t.stops||[],RR=RT.ruta(t);if(!st.length)return ctl?`<div class="tb vacio">⏱️ ${L('Elige paradas y aquí verás cuánto dura el tour (máximo 5 h).','')}</div>`:'';
  const act=st.reduce((x,s)=>x+(+s.m||0),0),man=manejoMin(t),tot=act+man,lim=MAXT+(+t.mas||0),esc2=Math.max(tot,lim),pc=m=>(m/esc2*100).toFixed(2)+'%',sobra=lim-tot;
  const fr=[legMin(t,0)];let segs=`<i class="mj"></i>`;st.forEach((s,i)=>{const c=CAT[s.id]||{};fr.push(+s.m||0,legMin(t,i+1));segs+=`<i style="background:${COLS[i%COLS.length]}">${(+s.m||0)/esc2>.09?esc(c.e||'📌'):''}</i><i class="mj"></i>`});if(esc2>tot){fr.push(esc2-tot);segs+='<i class="vac"></i>'}
  return `<div class="tb"><div class="tbh"><b>⏱️ ${hm(tot)}</b>${ctl?'':`<span class="m">${L('Duración aproximada','Approximate length')}</span>`}<span style="${ctl?'':'display:none'}" class="${sobra<0?'p':sobra<=30?'y':'g'}">${sobra<0?L('Te pasas ','Over by ')+hm(-sobra):L('Quedan ','')+hm(sobra)+L('',' left')} · ${L('límite','limit')} ${hm(lim)}</span></div>
   ${ctl==='sel'?`<div class="editor33">${paradas33(t,en,true,100*(progDe(t,RR)||0)/(st.length+1))}
   <div class="tbl"><span>🚙 Manejo est. ${hm(man)} ${RR.ok?'· '+f1(RR.km)+' km':''}</span><span>🌴 En paradas ${hm(act)}</span></div></div>`: `<div class="tbb" style="grid-template-columns:${fr.map(x=>x+'fr').join(' ')}">${segs}<u style="left:${pc(MAXT)}"></u>${t.mas?`<u class="ux" style="left:${pc(lim)}"></u>`:''}</div>
   <div class="tbl"><span><i style="background:linear-gradient(90deg,#ff5fc4,#8b3dff,#2fe0c8)"></i>${L('Actividades','Activities')} ${hm(act)}</span><span><i class="mj"></i>${L('Manejo','Driving')} ${hm(man)} <small>(${RR.ok?f1(RR.km)+' km':(st.length+1)+'×'+dr+' min'})</small></span></div>`}
   ${ctl?`<div class="tbx"><span>${L('Tiempo extra','Extra time')}</span>${[0,30,60].map(m=>`<button class="chip ${(+t.mas||0)===m?'on':''}" data-a="mas" data-w="${ctl}" data-m="${m}">${m?'+'+hm(m):L('Sin extra','None')}</button>`).join('')}</div>`:t.mas?`<p class="m">${L('Incluye ','Includes ')}+${hm(t.mas)} ${L('extra acordado con tu guía','extra agreed with your guide')}</p>`:''}</div>`;
}
const GUIA='https://cozumellow.github.io/likealocal/';
const addDays=(d,n)=>{const[y,m,a]=d.split('-').map(Number);return ymd(new Date(y,m-1,a+n))};
const num=v=>+String(v||'').replace(/,/g,'')||0;
const CUR=['USD','MXN'];
const two=()=>({USD:0,MXN:0});
const showM=o=>{const a=CUR.filter(c=>o[c]).map(c=>money(o[c],c));return a.join('<br>')||'—'};
const showT=o=>CUR.filter(c=>o[c]).map(c=>money(o[c],c)).join(' + ')||'0';

const isSale=v=>Object.values(v.b||{}).some(x=>x>0);
let S;
const isJ=t=>t.quien==='jrc';
const isT=t=>t.quien==='taxi';
const ico=t=>isJ(t)?'🤝':isT(t)?'🚕':'🚙';
/* vehículos que asignan en Jeep Riders */
const UNIDADES={jeep:['Vader','Storm Trooper','Chilli Jeep','Marrufo Jeep','Rodolfo Jeep','Ferinco Jeep','Rooster Jeep','Carlos Franco Jeep','Alex Jeep'],buggy:['Marrufo Buggy','Rodolfo Buggy','Ferinco Buggy','Rooster Buggy','Cesar Buggy','Josh Buggy'],otro:['Gol','Tahoe']};
const TIPOS={jeep:'🚙 Jeep',buggy:'🏎️ Buggy',otro:'🚗 Otro'};
const veh=t=>(t.v==='taxi'?'Taxi':t.v==='buggy'?'Buggy':t.v==='otro'?'Otro':'Jeep')+(t.unidad&&t.v!=='taxi'?' · '+t.unidad:'');
const jd=t=>t.jrc||(t.jrc={com:'',cur:'USD'});
const tour=id=>S.tours.find(t=>t.id===id);
const dayTours=()=>S.tours.filter(t=>t.date===S.day&&t.estado!=='cancelado').sort((a,b)=>(startMin(a)??9999)-(startMin(b)??9999));
const sel=()=>{const l=dayTours();let t=l.find(t=>t.id===S.sel);if(!t){t=l.find(isLive)||l[0];S.sel=t&&t.id}return t};

/* ---------- vistas ---------- */
let V={v:'dia'},sheet=null,draft=null,mode='msg',per='sem',rt='din',repMode='sem',clPage=0,clLang=null,sale=null,wk=0,ckT=0,who='yo',hv='lista',fq='todos',fe='todos',porBorrar=null,quitar=false;
const app=()=>document.querySelector('#app');
const topBar=(t,back='dia')=>`<div class="top"><span>${t}</span><button class="x" data-a="go" data-v="${back}" aria-label="Cerrar">✕</button></div>`;
const row=(i,t,v='',attr='')=>`<div class="li" ${attr}><div class="ic">${i}</div><div class="gr">${t}</div><div class="val">${v}</div></div>`;


// El desplazamiento mensual solo vive mientras está abierto el diálogo.
function abrirCalendario31(){
  const dlg=document.createElement('dialog');
  dlg.id='calendario31';
  dlg.setAttribute('aria-label','Elegir fecha del tour');
  dlg.innerHTML='<div class="fechas31"></div><div class="pie31"><button data-hoy>Hoy</button><button data-cerrar>Cerrar</button></div>';
  let offset=0;
  const pintar=()=>{dlg.querySelector('.fechas31').innerHTML=calHTML(true,offset)};
  pintar();
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  dlg.addEventListener('click',e=>{
    e.stopPropagation();
    if(e.target===dlg){
      const r=dlg.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
      return;
    }
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.n){
      offset+=Number(b.dataset.n);
      pintar();
      dlg.querySelector('[data-n="'+b.dataset.n+'"]').focus();
      return;
    }
    dlg.close();
    if(b.hasAttribute('data-cerrar'))return;
    if(b.hasAttribute('data-hoy'))A.caltoggle();
    else A.pick(b.dataset);
    save();
    render();
  });
  document.body.append(dlg);
  dlg.showModal();
  dlg.querySelector('.sel, [data-hoy]').focus();
}
function calHTML(calOpen=false,calM=0){
  const[y,m]=S.day.split('-').map(Number),base=new Date(y,m-1+(calOpen?calM:0),1);
  let days=[];
  if(calOpen){const first=addDays(ymd(base),-base.getDay()),n=Math.ceil((base.getDay()+new Date(base.getFullYear(),base.getMonth()+1,0).getDate())/7)*7;for(let i=0;i<n;i++)days.push(addDays(first,i))}
  else{const first=addDays(S.day,-new Date(dayTs(S.day,0)).getDay());for(let i=0;i<7;i++)days.push(addDays(first,i))}
  const name=base.toLocaleDateString('es-MX',{month:'long'}),title=name[0].toUpperCase()+name.slice(1)+(calOpen||base.getFullYear()!==new Date().getFullYear()?' '+base.getFullYear():'');
  const head=calOpen?`<div class="mes31">
    <button data-n="-12" aria-label="Año anterior">«</button><button data-n="-1" aria-label="Mes anterior">‹</button>
    <strong aria-live="polite">${title}</strong>
    <button data-n="1" aria-label="Mes siguiente">›</button><button data-n="12" aria-label="Año siguiente">»</button>
  </div>`:`<div class="calhead"><button data-a="calnav" data-n="-1" aria-label="Semana anterior">‹</button><button data-a="calexpand" aria-haspopup="dialog" aria-label="${title}, ver mes">${title} ▾</button><button data-a="caltoggle">Hoy</button><button data-a="calnav" data-n="1" aria-label="Semana siguiente">›</button></div>`;
  return `<div class="cal">${head}
  <div class="calgrid ${days.length>35?'r6':''}">${[...'DLMMJVS'].map(d=>`<span>${d}</span>`).join('')}${days.map(d=>{const dots=S.tours.filter(t=>t.date===d&&t.estado!=='cancelado').slice(0,3).map(t=>`<i class="${isJ(t)?'j':isT(t)?'tx':''}"></i>`).join(''),out=calOpen&&+d.slice(5,7)!==base.getMonth()+1;return `<button class="${d===S.day?'sel':''} ${d===today()?'hoy':''} ${out?'out':''}" data-a="pick" data-d="${d}" aria-label="${dayName(d,'es')}">${+d.slice(8)}<b>${dots}</b></button>`}).join('')}</div></div>`;
}
/* hora en que empieza y en que debe terminar (sin paradas se cuentan 5 h) */
function horario(t){
  const r=t.run,m=startMin(t);if(!r&&m==null)return '';
  const dur=planMin(t)||300;
  const ini=r?clock(r.start):fromMin(m),fin=r?clock(r.end||Date.now()+restante(t)):fromMin(m+dur);
  return `<div class="horas">🕒 Empieza ${ini} · ${r&&r.end?'Terminó':'Termina'} ${fin}</div>`;
}
const cmLogo=`<strong><svg aria-hidden="true" viewBox="0 0 68 32"><path fill="#00f5ff" d="M0 25Q12 28 24 12Q45 -10 61 18Q41 4 27 21Q15 35 0 25"/><path fill="#ff43ce" d="M13 24Q27 6 43 17Q55 27 68 17Q59 36 40 24Q29 17 13 24"/></svg>CozuMellow</strong>`;
const cmPaths={
    ayuda37:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 2.83Q12 12.3 12 14M12 17v.2',
    settings:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h3m4 0h9M13 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    calendar:'M3 5h18v16H3ZM3 10h18M7 2v6m10-6v6',
    id:'M2 4h20v16H2ZM12 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM5 17q4-6 8 0M15 9h4m-4 4h4',
    wallet:'M20 7V3L3 6v14h18V7H3m18 5h-6v4h6',
    star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
    chart:'M3 21V12h4v9ZM10 21V8h4v13ZM17 21V3h4v18Z',
    link:'M10 8l3-3a5 5 0 0 1 7 7l-3 3M14 16l-3 3a5 5 0 0 1-7-7l3-3M8 16l8-8',
    eye:'M1 12Q12-4 23 12Q12 28 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
    bell:'M3 18l2-4V9a7 7 0 0 1 14 0v5l2 4ZM10 21q2 2 4 0',
    home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
    route:'M12 2v20M3 5h15l3 3-3 3H3ZM21 14H6l-3 3 3 3h15Z',
    chat:'M7 19 3 21l1-5a9 9 0 1 1 3 3Z',
    mail:'M2 5h20v14H2ZM2 5l10 8L22 5',
    check:'M4 12l5 5L20 6',
    car:'M3 17v-6l3-6h12l3 6v6ZM3 11h18M6 14h1m10 0h1M5 17v3m14-3v3',
    play:'M7 3v18l14-9Z',flag:'M4 22V4q4-3 8 0t8 0v11q-4 3-8 0t-8 0',
    pin:'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    people:'M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21v-2q0-5 8-5t8 5v2M18 4q5 3 0 6m2 5q3 1 3 5',
    map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
    phone:'M6 2h12v20H6ZM11 19h2'
  };
const cmIcon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${cmPaths[k]}"/></svg>`;

function vDia(){
  const l=dayTours(),t=sel();
  let h=cabecera41()+relojes(t,(es,e)=>es,0)+calHTML()+`
  <div class="agenda37"><div class="chips reservas37" role="group" aria-label="Reservas del día">${l.map(x=>`<button class="chip ${t&&x.id===t.id?'on':''}" data-a="sel" data-id="${x.id}">${ico(x)} ${startMin(x)!=null?fromMin(startMin(x))+' ':''}${esc((x.client||'Sin nombre').split(' ')[0])}${x.estado==='terminado'?' ✓':''}</button>`).join('')}${t?'<button class="chip" data-a="new" aria-label="Nuevo tour">＋ Nuevo</button>':''}</div>
  ${t?`<div class="sec cliente36">${ligasCM.cliente(t)}</div>`:''}
  <button type="button" class="chip barcos37" data-a="barcosv"><span>🚢 Barcos</span>${t&&startMin(t)!=null&&!t.run?`<small class="cd" data-cd="${dayTs(t.date,startMin(t))}"></small>`:''}</button></div>`;
  const mk=(i,n,v,s='',c='')=>`<button class="tile" data-a="go" data-v="${v}"><i>${cmIcon(i)}</i><b>${n}</b><span class="${c}">${s}</span></button>`;
  const neg=`<div class="sec mio">🔒 COZUMELLOW</div><div class="four seis">${mk('calendar','Mis tours','todos')}${mk('pin','Lugares','lugares')}${mk('chart','Historial','hist',S.tours.filter(x=>x.estado==='terminado'&&!x.reporte).length+' pendientes')}${(()=>{const c=t&&!isJ(t),ok=c&&Object.values(t.cierre).some(Boolean);return `<button class="tile" data-a="sheet" data-s="dinero"><i>${cmIcon('wallet')}</i><b>Dinero</b><span class="${c?ok?'g':'y':'g'}">${saldoPend().total?'$'+saldoPend().total:'Al día'}</span></button>`})()}${mk('star','Bonos','resenas',bonosRes().filter(x=>semanaCM(fechaBono(x))===semanaCM(today())).length+' esta semana','g')}${mk('settings','Configuración','datos')}</div>`;
  const foot=`<details class="extra48"><summary aria-label="Más opciones">•••</summary><section><button type="button" class="ay-menu" data-ayuda="">ⓘ Ayuda y glosario</button><div class="foot">${t&&t.estado!=='terminado'&&!isLive(t)?'<button data-a="cancel">✕ Cancelar tour</button>':'<span></span>'}<button data-a="logout">Cerrar sesión</button></div><div class="foot mid"><span class="ver">CozuMellow Tour Guide · ${VERSION_APP.version}</span></div>`;
  if(!t)return h+`<div class="card c">No hay tours este día.<button class="btn cm-add" data-a="new">＋ Agregar tour</button></div>`+neg+foot+'</section></details>';

  const nuevos=t.chat.length?t.chat.filter((m,i)=>m.de!=='f'&&i>=leidoPanel(t)).length:0;
  const tile=(i,n,s,c,sh)=>`<button class="tile ${sh==='chat'&&nuevos?'cm-unread':''}" data-a="${sh==='cliente'?'cliente':'sheet'}" data-s="${sh}"><i>${cmIcon(i)}</i><b>${n}</b><span class="${c}">${s}</span></button>`;
  const punto=t.meet.es||t.meet.en,lista=punto&&startMin(t)!=null;
  h+=`<div class="card tarjeta" data-a="ficha_t" role="button" aria-label="Abrir información del tour"><div class="big">${esc(t.client||'Sin nombre')}<span class="ir">${isLive(t)?'En curso':t.estado==='terminado'?'Terminado':t.estado==='confirmado'?'Confirmado':'Pendiente'} ›</span></div>${horario(t)}<div class="m">👥 ${t.n?paxDet(t):t.a+t.n} · ${isT(t)?'🚕 <b class="y">Taxi 31</b>':'🚙 '+esc(veh(t))}${t.ship?' · 🚢 '+esc(t.ship):''}<br>📍 <span class="dos-l">${esc(punto||'Sin punto de encuentro')}</span></div>${pasos(t,false,true)}</div>
  ${recoger(t)}${!isLive(t)?pedidosCM(t):""}<div class="five">${tile('map','Paradas',t.stops.length?'✓ '+t.stops.length:'Faltan',t.stops.length?'g':'y','paradas')}${tile('pin','Punto',lista?'✓ Listo':'Falta',lista?'g':'y','encuentro')}${tile('chat','Chat',nuevos?nuevos+' nuevos':'Al día',nuevos?'p':'g','chat')}${tile('link','Liga',closedCM(t)?'Cerrada':'Con QR','','liga')}${tile('eye','Vista','Ver','','cliente')}</div>`+ubicacion.boton(t)+referencia38(t)+neg;
  h+=isLive(t)?`<button class="btn end" data-a="go" data-v="tour">⏱ VOLVER AL TOUR</button>`:t.estado==='terminado'?`<button class="btn end" data-a="detail" data-id="${t.id}">VER RESUMEN</button>`:`<div class="dos end"><button class="btn ghost" data-a="sheet" data-s="avisar">${cmIcon('bell')} Avisar</button><button class="btn" data-a="start">▶ EMPEZAR TOUR</button></div>`;
  return h+foot+postCM(t)+'</section></details>';
}

