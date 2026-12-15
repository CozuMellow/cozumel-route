/* Ruta CozuMellow · Panel de Fernando: mensajes, día, formulario, JRC, cierre, dinero, historial, liga/QR, ventanitas, Mis lugares, avisos, reloj y barcos */
/* ---------- leer el mensaje de WhatsApp de Arma tu tour ---------- */
/* ---------- mensaje de operación (tu jefe o una agencia) ---------- */
const MESES={enero:1,febrero:2,marzo:3,abril:4,mayo:5,junio:6,julio:7,agosto:8,septiembre:9,setiembre:9,octubre:10,noviembre:11,diciembre:12};
const h12=s=>{const m=String(s||'').match(/(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s*m\b/i)||String(s||'').match(/\b(\d{1,2}):(\d{2})\b/);if(!m)return '';let h=+m[1];const mi=+(m[2]||0);if(m[3]){const pm=/p/i.test(m[3]);if(h===12)h=pm?12:0;else if(pm)h+=12}return pad(h)+':'+pad(mi)};
// Palabras que llevan a tus lugares (para los "Incluye")
const KW=[[/costa este|east coast/i,'ce'],[/tequila/i,'tq'],[/almuerzo|comida|lunch/i,'cm'],[/snorkel|esn[oó]rquel/i,'sn'],[/san gervasio|ruinas/i,'sg'],[/cenote/i,'jd'],[/punta sur|faro/i,'ps'],[/centro|artesan/i,'ct'],[/ma[ií]z/i,'pm'],[/cueva/i,'rb'],[/club de playa|beach club/i,'bp'],[/cocina|cooking/i,'co']];
// El idioma del cliente: lo que diga el mensaje; si no, la clave del teléfono; si no, inglés
function idiomaDe(t,tel){
  if(/en español|in spanish|habla español|idioma:\s*espa|mexican[oa]s?\b/i.test(t))return 'es';
  if(/en ingl[eé]s|in english|idioma:\s*ingl|american[oa]s?\b|estadounidense/i.test(t))return 'en';
  return /^\s*\+?\s*52[\s\d-]{10,}/.test(tel||'')?'es':'en';
}
const MUELLES=[[/langosta/i,'Punta Langosta'],[/puerta\s*maya/i,'Puerta Maya'],[/\bssa\b|internacional|international/i,'International Pier (SSA)']];
const muelleDe=s=>(MUELLES.find(m=>m[0].test(s||''))||[])[1]||'';
// Punto de encuentro en los dos idiomas. "revisar" = el inglés no trae los detalles del mensaje
/* lugar de encuentro al inglés: cambia las palabras comunes y deja los nombres */
const aIngles=x=>[[/^a la salida (del|de la|de)\s+/i,'At the exit of '],[/^en (el |la )?/i,'At '],[/\bjunto a(l)?\s+/gi,'next to '],[/\bfrente a(l)?\s+/gi,'across from '],[/\ba un lado de(l)?\s+/gi,'next to '],[/\b(la )?entrada (del|de la|de)\s+/gi,'the entrance of '],[/\s+de (?=[A-ZÁÉÍÓÚ0-9])/g,' at ']].reduce((r,[a,b])=>r.replace(a,b),x).replace(/\.$/,'');
function meetDe(p,enc){
  const muelle=muelleDe(enc)||muelleDe(p.pier)||String(p.pier||'').replace(/^muelle\s+(de\s+)?/i,'');
  const base=meetDefault(Object.assign({},p,{pier:muelle}));
  if(!enc)return base;
  const simple=/^(a la salida del |en el |en la salida del )?muelle[^,.;]*$/i.test(enc)&&muelle;
  return{es:enc,en:simple?base.en:aIngles(enc),revisar:!simple};
}
function parseOp(t){
  const p=blank(),get=re=>((t.match(re)||[])[1]||'').trim();
  const d=t.match(/(\d{1,2})\s+de\s+([a-záéíóú]+)(?:\s+(?:de|del)\s+(\d{4}))?/i);
  if(d&&MESES[d[2].toLowerCase()]){const mo=MESES[d[2].toLowerCase()],now=new Date(),y0=now.getFullYear();
    const ys=d[3]?[+d[3]]:[y0-1,y0,y0+1];p.date=ys.map(y=>`${y}-${pad(mo)}-${pad(+d[1])}`).sort((a,b)=>Math.abs(new Date(a)-now)-Math.abs(new Date(b)-now))[0]}
  else if(/\bmañana\b/i.test(t)){const x=new Date();x.setDate(x.getDate()+1);p.date=ymd(x)}
  p.hora=h12(get(/Hora:\s*([^\n]*)/i));
  const pax=get(/Pax:\s*([^\n]*)/i),a=pax.match(/(\d+)\s*adult/i),n=pax.match(/(\d+)\s*(?:niñ|menor|child|infant|kid|beb)/i);
  p.a=a?+a[1]:(+(pax.match(/\d+/)||[2])[0]);p.n=n?+n[1]:0;
  p.client=get(/Cliente:\s*([^\n]*)/i);p.tel=get(/Tel(?:éfono)?:\s*([^\n]*)/i);
  p.agencia=get(/Agencia:\s*([^\n]*)/i);
  const res=get(/Reserva:\s*([^\n]*)/i),ref=get(/Referencia[^:\n]*:\s*([^\n]*)/i);p.reserva=[res,ref&&'Ref. '+ref].filter(Boolean).join(' · ');
  const tour=get(/Tour:\s*([^\n]*)/i);if(/buggy/i.test(tour))p.v='buggy';
  const ship=get(/Crucero:\s*([^\n]*)/i);
  if(ship){p.p='cru';p.ship=ship;p.pier=get(/Muelle:\s*([^\n]*)/i);p.arr=h12(get(/Llegada:\s*([^\n]*)/i));p.dep=h12(get(/Zarpe:\s*([^\n]*)/i))}
  else if(/ferry/i.test(t))p.p='fer';else{p.p='hot';p.place=get(/(?:Hotel|Recogida|Pickup):\s*([^\n]*)/i)}
  p.auto=p.p==='cru';
  p.lang=idiomaDe(t,p.tel);
  const enc=get(/Encuentro[^:\n]*:\s*([^\n]*)/i).replace(/\s*Pendiente de confirmar[^.]*\.?/i,'').trim();
  p.meet=Object.assign(meetDe(p,enc),{mapa:''});p.meetAuto=!enc;
  const extra=[];
  ((t.split(/Incluye:/i)[1]||'').split('\n')).forEach(l=>{const m=l.match(/^\s*[•\-*]\s*(.+?)\.?\s*$/);if(!m)return;const x=m[1];
    const ids=KW.filter(k=>k[0].test(x)).map(k=>k[1]).filter(id=>CAT[id]&&!p.stops.some(s=>s.id===id));
    const mine=LUG.find(c=>c.n&&x.toLowerCase().includes(c.n.toLowerCase())&&!p.stops.some(s=>s.id===c.id));
    if(mine)p.stops.push({id:mine.id,n:mine.n,m:+mine.m||0});
    else if(ids.length)ids.forEach(id=>p.stops.push({id,n:CAT[id].n,m:+CAT[id].m||0}));
    else if(/nevera|hielera|cerveza|refresco|agua|bebida|snack/i.test(x))extra.push(x);
    else p.stops.push({id:'',n:x.replace(/^(Recorrido|Visita)\s+(por|a)\s+(la\s+|el\s+)?/i,s=>'').replace(/^./,c=>c.toUpperCase()),m:30})});
  const des=get(/Desembarque[^:\n]*:\s*([^\n]*)/i);
  p.notes=[tour&&'Tour: '+tour,des&&'Desembarque: '+des,/Pendiente de confirmar/i.test(t)&&'Encuentro pendiente de confirmar con el cliente',extra.length&&'Incluye: '+extra.join('; ')].filter(Boolean).join('\n');
  return p;
}
function parseMsg(t){
  if(/Cliente:|Pax:|Agencia:/i.test(t)&&!/Arma tu tour|armé mi tour|built my tour/i.test(t))return parseOp(t);
  const p=blank(),get=re=>((t.match(re)||[])[1]||'').trim();
  p.lang=/armé mi tour|Fecha:/i.test(t)?'es':'en';
  const f=get(/(?:Fecha|Date):\s*(\d{4}-\d{2}-\d{2})/i);if(f)p.date=f;
  const per=get(/(?:Personas|People):\s*([^\n]*)/i);
  const a=per.match(/(\d+)\s*adult/i),n=per.match(/(\d+)\s*(?:niñ|menor|child|infant|kid|beb)/i);if(a)p.a=+a[1];p.n=n?+n[1]:0;
  if(/(?:Vehículo|Vehicle):\s*buggy/i.test(t))p.v='buggy';
  const pk=get(/(?:Recogida|Pickup):\s*([^\n]*)/i);
  p.p=/ferry/i.test(pk)?'fer':/hotel/i.test(pk)?'hot':'cru';
  const rest=(pk.split('·')[1]||'').trim();
  if(p.p==='cru'&&rest){const m=rest.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);if(m){p.arr=m[1].padStart(5,'0');p.dep=m[2].padStart(5,'0')}p.ship=rest.replace(/\s*\(.*$/,'').replace(/\s*\d{1,2}:\d{2}\s*[–-].*$/,'').trim()}
  if(p.p==='hot')p.place=rest;
  if(p.p!=='cru')p.auto=false;
  const sec=(t.split(/(?:Paradas|Stops):/i)[1]||'').split(/⏱️|(?:Tiempo estimado|Estimated time)/i)[0];
  sec.split('\n').forEach(l=>{const m=l.match(/^\s*[•\-*]\s*(.+)$/);if(!m)return;const name=m[1].trim(),lo=name.toLowerCase();
    const x=ATS.find(x=>x[2].toLowerCase()===lo||x[3].toLowerCase()===lo);
    if(x){const c=CAT[x[0]];p.stops.push({id:x[0],n:c?c.n:x[2],m:c?c.m:x[4]})}else if(!/recomiendes|recommendation/i.test(name))p.stops.push({id:'',n:name,m:30})});
  p.notes=get(/(?:Notas|Notes):\s*([^\n]*)/i);
  p.client=get(/(?:Mi nombre es|My name is):[ \t]*([^\n]*)/i);
  p.meet=Object.assign(meetDefault(p),{mapa:''});
  p.agencia='Arma tu tour';
  return p;
}

/* ---------- cruceros del día (lista de la guía) ---------- */
/* ===== panel ===== */
const DUR=60;
const COLS=['#ff5fc4','#8b3dff','#2fe0c8','#ffd84d','#4fd8ff','#ff8a5b','#39ff9c'];
function barra(t,ctl,en){
  const L=(es,e)=>en?e:es,dr=+t.drive||0,st=t.stops||[],RR=RT.ruta(t);if(!st.length)return ctl?`<div class="tb vacio">⏱️ ${L('Elige paradas y aquí verás cuánto dura el tour (máximo 5 h).','')}</div>`:'';
  const act=st.reduce((x,s)=>x+(+s.m||0),0),man=manejoMin(t),tot=act+man,lim=MAXT+(+t.mas||0),esc2=Math.max(tot,lim),pc=m=>(m/esc2*100).toFixed(2)+'%',sobra=lim-tot;
  const fr=[legMin(t,0)];let segs=`<i class="mj"></i>`;st.forEach((s,i)=>{const c=CAT[s.id]||{};fr.push(+s.m||0,legMin(t,i+1));segs+=`<i style="background:${COLS[i%COLS.length]}">${(+s.m||0)/esc2>.09?esc(c.e||'📌'):''}</i><i class="mj"></i>`});if(esc2>tot){fr.push(esc2-tot);segs+='<i class="vac"></i>'}
  return `<div class="tb"><div class="tbh"><b>⏱️ ${hm(tot)}</b>${ctl?'':`<span class="m">${L('Duración aproximada','Approximate length')}</span>`}<span style="${ctl?'':'display:none'}" class="${sobra<0?'p':sobra<=30?'y':'g'}">${sobra<0?L('Te pasas ','Over by ')+hm(-sobra):L('Quedan ','')+hm(sobra)+L('',' left')} · ${L('límite','limit')} ${hm(lim)}</span></div>
   <div class="tbb" style="grid-template-columns:${fr.map(x=>x+'fr').join(' ')}">${segs}<u style="left:${pc(MAXT)}"></u>${t.mas?`<u class="ux" style="left:${pc(lim)}"></u>`:''}</div>
   <div class="tbl"><span><i style="background:linear-gradient(90deg,#ff5fc4,#8b3dff,#2fe0c8)"></i>${L('Actividades','Activities')} ${hm(act)}</span><span><i class="mj"></i>${L('Manejo','Driving')} ${hm(man)} <small>(${RR.ok?f1(RR.km)+' km':(st.length+1)+'×'+dr+' min'})</small></span></div>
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
let V={v:'dia'},sheet=null,draft=null,mode='msg',per='sem',rt='din',repMode='sem',clPage=0,clLang=null,sale=null,wk=0,ckT=0,who='yo',hv='lista',fq='todos',fe='todos',porBorrar=null,calOpen=false,calM=0,quitar=false;
const app=()=>document.querySelector('#app');
const topBar=(t,back='dia')=>`<div class="top"><span>${t}</span><button class="x" data-a="go" data-v="${back}" aria-label="Cerrar">✕</button></div>`;
const row=(i,t,v='',attr='')=>`<div class="li" ${attr}><div class="ic">${i}</div><div class="gr">${t}</div><div class="val">${v}</div></div>`;

function calHTML(){
  const[y,m]=S.day.split('-').map(Number),base=new Date(y,m-1+(calOpen?calM:0),1);
  let days=[];
  if(calOpen){const first=addDays(ymd(base),-base.getDay()),n=Math.ceil((base.getDay()+new Date(base.getFullYear(),base.getMonth()+1,0).getDate())/7)*7;for(let i=0;i<n;i++)days.push(addDays(first,i))}
  else{const first=addDays(S.day,-new Date(dayTs(S.day,0)).getDay());for(let i=0;i<7;i++)days.push(addDays(first,i))}
  const name=base.toLocaleDateString('es-MX',{month:'long'}),title=name[0].toUpperCase()+name.slice(1)+(base.getFullYear()!==new Date().getFullYear()?' '+base.getFullYear():'');
  return `<div class="cal"><div class="calhead"><button data-a="calnav" data-n="-1" aria-label="Anterior">‹</button><button data-a="calexpand" aria-expanded="${calOpen}" aria-label="${title}, ver ${calOpen?'semana':'mes'}">${title} ${calOpen?'▴':'▾'}</button><button data-a="caltoggle">Hoy</button><button data-a="calnav" data-n="1" aria-label="Siguiente">›</button></div>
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
  let h=`<div class="cm-brand">${cmLogo}<button data-a="go" data-v="avisos">${cmIcon('bell')} Avisos</button></div>`+relojes(t,(es,e)=>es,0)+calHTML()+`
  <div class="chips wrap">${l.map(x=>`<button class="chip ${t&&x.id===t.id?'on':''}" data-a="sel" data-id="${x.id}">${ico(x)} ${startMin(x)!=null?fromMin(startMin(x))+' ':''}${esc((x.client||'Sin nombre').split(' ')[0])}${x.estado==='terminado'?' ✓':''}</button>`).join('')}${t&&!isJ(t)?'<button class="chip" data-a="new">＋ Nuevo tour</button>':''}<button class="chip" data-a="barcosv">🚢 Barcos</button></div>`;
  const mk=(i,n,v,s='',c='')=>`<button class="tile" data-a="go" data-v="${v}"><i>${cmIcon(i)}</i><b>${n}</b><span class="${c}">${s}</span></button>`;
  const neg=`<div class="sec mio">🔒 COZUMELLOW</div><div class="four seis">${mk('calendar','Mis tours','todos')}${mk('pin','Lugares','lugares')}${mk('id','Mis datos','datos')}${(()=>{const c=t&&!isJ(t),ok=c&&Object.values(t.cierre).some(Boolean);return `<button class="tile" data-a="sheet" data-s="dinero"><i>${cmIcon('wallet')}</i><b>Dinero</b><span class="${c?ok?'g':'y':'g'}">${c?ok?'✓ Anotado':'Falta':'🥃 '+ventas().length%10+'/10'}</span></button>`})()}${mk('star','Reseñas','resenas',(S.resenas||[]).length+' de 5★','g')}${mk('chart','Historial','hist')}</div>`;
  const foot=`<div class="foot">${t&&t.estado!=='terminado'&&!isLive(t)?'<button data-a="cancel">✕ Cancelar tour</button>':'<span></span>'}<button data-a="logout">Cerrar sesión</button></div><div class="foot mid"><span class="ver">Ruta CozuMellow · v1.0</span></div>`;
  if(!t)return h+`<div class="card c">No hay tours este día.<button class="btn cm-add" data-a="new">＋ Agregar tour</button></div>`+neg+foot;
  if(isJ(t))return h+jrcDay(t)+neg+`<button class="btn end" data-a="new">＋ NUEVO TOUR</button>`+foot;
  const nuevos=t.chat.length?t.chat.filter((m,i)=>m.de==='c'&&i>=(t.leido||0)).length:0;
  const tile=(i,n,s,c,sh)=>`<button class="tile ${sh==='chat'&&nuevos?'cm-unread':''}" data-a="${sh==='cliente'?'cliente':'sheet'}" data-s="${sh}"><i>${cmIcon(i)}</i><b>${n}</b><span class="${c}">${s}</span></button>`;
  const punto=t.meet.es||t.meet.en,lista=punto&&startMin(t)!=null;
  h+=`<div class="sec">👤 CLIENTE <small>(lo ve en su liga)</small>${startMin(t)!=null&&!t.run?`<span class="cd" data-cd="${dayTs(t.date,startMin(t))}"></span>`:''}</div><div class="card tarjeta" data-a="ficha_t" role="button" aria-label="Abrir información del tour"><div class="big">${esc(t.client||'Sin nombre')}<span class="ir">${isLive(t)?'En curso':t.estado==='terminado'?'Terminado':t.estado==='confirmado'?'Confirmado':'Pendiente'} ›</span></div>${horario(t)}<div class="m">👥 ${t.n?paxDet(t):t.a+t.n} · ${isT(t)?'🚕 <b class="y">Taxi 31</b>':'🚙 '+esc(veh(t))}${t.ship?' · 🚢 '+esc(t.ship):''}<br>📍 <span class="dos-l">${esc(punto||'Sin punto de encuentro')}</span></div>${pasos(t,false,true)}</div>
  <div class="five">${tile('map','Paradas',t.stops.length?'✓ '+t.stops.length:'Faltan',t.stops.length?'g':'y','paradas')}${tile('pin','Punto',lista?'✓ Listo':'Falta',lista?'g':'y','encuentro')}${tile('chat','Chat',nuevos?nuevos+' nuevos':'Al día',nuevos?'p':'g','chat')}${tile('link','Liga',cerrada(t)?'Cerrada':'Con QR',cerrada(t)?'':'g','liga')}${tile('eye','Vista','Ver','','cliente')}</div>`+neg;
  h+=isLive(t)?`<button class="btn end" data-a="go" data-v="tour">⏱ VOLVER AL TOUR</button>`:t.estado==='terminado'?`<button class="btn end" data-a="detail" data-id="${t.id}">VER RESUMEN</button>`:`<div class="dos end"><button class="btn ghost" data-a="sheet" data-s="avisar">${cmIcon('bell')} Avisar</button><button class="btn" data-a="start">▶ EMPEZAR TOUR</button></div>`;
  return h+foot;
}

/* ---------- nuevo tour ---------- */
/* ---------- lugares: fotos y cuadros ---------- */
const FOTOS={};
function fotoDe(f){if(!okImg(f))return '';if(!f.startsWith('fs:'))return f;const id=f.slice(3);
  if(FOTOS[id]===undefined){FOTOS[id]='';API.getFoto(id).then(u=>{FOTOS[id]=u||'';if(u)repinta()},()=>{delete FOTOS[id]})}return FOTOS[id]}
const cuadro=(c,on,attr)=>{const f=fotoDe(c.f);return `<button class="sq ${on?'on':''}" ${attr}><span class="ft" ${f?`style="background-image:url('${f}')"`:''}>${f?'':esc(c.e||'📍')}</span><span class="nm">${esc(c.n)}${c.m?`<small>🕒 ${hm(+c.m)}</small>`:''}</span></button>`};
function vNuevo(){
  let h=draft&&draft.editar?topBar('Editar tour',draft.vuelve):topBar('Nuevo tour')+`<div class="two"><button class="chip ${mode==='msg'?'on':''}" data-a="mode" data-m="msg">Pegar mensaje</button><button class="chip ${mode==='man'?'on':''}" data-a="mode" data-m="man">A mano</button></div>`;
  if(mode==='msg')h+=`<textarea id="msg" rows="6" class="${draft?'':'grande'}" placeholder="Pega aquí el mensaje de WhatsApp (Arma tu tour, tu jefa o una agencia)"></textarea><button class="btn ghost ${draft?'':'leer'}" data-a="read">✨ Leer mensaje</button>`;
  if(draft){const d=draft,j=isJ(d);h+=`<p class="m">¿Quién hace este tour?</p><div class="three">${[['yo','🚙 Yo'],['jrc','🤝 JRC'],['taxi','🚕 Taxi 31']].map(([k,l])=>`<button class="chip ${(d.quien||'yo')===k?'on':''}" data-a="quien" data-q="${k}">${l}</button>`).join('')}</div>${mode==='msg'?'<p class="m">Revisa lo que entendió:</p>':''}
  <label>Cliente<input data-d="client" value="${esc(d.client)}"></label>
  <div class="two"><label>Fecha<input type="date" data-d="date" value="${d.date}"></label><label>Hora${btnHora('draft',d.hora||(startMin(d)!=null?fromMin(startMin(d)):''))}</label></div>
  <div class="two"><label>Adultos<input type="number" min="1" inputmode="numeric" data-d="a" value="${d.a}"></label><label>Infantes<input type="number" min="0" inputmode="numeric" data-d="n" value="${d.n}"></label></div>${isT(d)?'':`<p class="m">¿En qué vehículo?</p><div class="tri">${Object.entries(TIPOS).map(([k,l])=>`<button class="chip veh ${(d.vok||d.editar)&&d.v===k?'on':''}" data-a="dv" data-v="${k}">${l}</button>`).join('')}</div>${d.unidad?`<button class="chip unid" data-a="dv" data-v="${d.v}">${TIPOS[d.v]?TIPOS[d.v].split(' ')[0]:'🚙'} ${esc(d.unidad)} <span class="m">✎ cambiar</span></button>`:''}`}${quienDe(d)==='yo'?`<p class="m">¿De dónde viene?</p><div class="two"><button class="chip ${d.civ?'':'on'}" data-a="civ" data-c="0">Normal · ${money(pagoBase(),'MXN').replace(' MXN','')}</button><button class="chip ${d.civ?'on':''}" data-a="civ" data-c="1">Civitatis · ${money(pagoCiv(),'MXN').replace(' MXN','')}</button></div>`:''}
  <p class="m">Idioma del cliente</p><div class="two"><button class="chip ${d.lang==='en'?'on':''}" data-a="dlang" data-l="en">🇺🇸 English</button><button class="chip ${d.lang==='es'?'on':''}" data-a="dlang" data-l="es">🇲🇽 Español</button></div>
  ${barcoCampo(d,'d')}${d.p==='cru'&&d.ship&&!isT(d)?barcoChips(d,'dbarco'):''}${encSel(d,'d')}${indCampo(d,'d')}${duraCampo(d,'d')}
  ${d.lang==='en'?d.stops.map((s,i)=>s.id?'':`<label>“${esc(s.n)}” en inglés<input data-sen="${i}" value="${esc(s.en||'')}" placeholder="Write it in English"></label>`).join(''):''}
  <p class="m">Paradas (toca para elegir)</p>${barra(d,'draft')}<div class="sqs">${LUG.map(c=>cuadro(c,d.stops.some(s=>s.id===c.id),`data-a="dstop" data-id="${c.id}"`)).join('')}${d.stops.filter(s=>!s.id).map(s=>cuadro({e:'📌',n:s.n},true,'')).join('')}<button class="sq" data-a="lugnuevo"><span class="ft">＋</span><span class="nm">Nuevo lugar</span></button></div>
  ${!d.run&&d.estado!=='terminado'?`<p class="m">Regreso desde la última parada</p>${opcionesRegreso(d,'draft')}`:''}
  ${d.editar?(j?comBox(d,'draft'):'')+'<button class="btn" data-a="savenew">GUARDAR CAMBIOS</button>':j?comBox(d,'draft')+'<button class="btn ghost" data-a="savenew">GUARDAR</button><button class="btn" data-a="savenew" data-send="1">🟢 Enviar a JRC</button>':'<button class="btn" data-a="savenew">GUARDAR TOUR</button>'}`}
  return h;
}

/* ---------- Jeep Riders Cozumel ---------- */
function comBox(t,w){const j=jd(t);return `<div class="card lock"><div class="m p">🔒 MI COMISIÓN</div><div class="chips"><input type="number" inputmode="decimal" data-j="${w}" value="${esc(j.com)}" placeholder="Cantidad" aria-label="Mi comisión" style="flex:1">${CUR.map(c=>`<button class="chip ${j.cur===c?'on':''}" data-a="jcur" data-c="${c}" data-w="${w}">${c}</button>`).join('')}</div></div>`}
/* el mensaje para JRC nunca lleva la comisión */
function jrcMsg(t){const m=startMin(t);return ['Tour para Jeep Riders Cozumel','Cliente: '+t.client,t.tel&&'Tel: '+t.tel,'Fecha: '+dayName(t.date,'es'),m!=null&&'Hora: '+fromMin(m),'Pax: '+(t.a+t.n)+(t.n?` (${paxDet(t)})`:''),'Vehículo: '+veh(t),t.ship&&'Crucero: '+t.ship,t.meet.es&&'Encuentro: '+t.meet.es,t.stops.length&&'Paradas:\n'+t.stops.map(x=>'• '+x.n).join('\n')].filter(Boolean).join('\n')}
function sendJrc(t){open('https://wa.me/?text='+encodeURIComponent(jrcMsg(t)),'_blank','noopener');jd(t).enviado=true}
function jrcDay(t){const j=jd(t),m=startMin(t);const st=(k,i,l)=>row(i,`${l}${j[k]?'':'<small>Toca para marcar</small>'}`,j[k]?'<span class="g">✓</span>':'',`data-a="jst" data-k="${k}"`);
  return `<div class="card" style="border:2px solid var(--y)"><div class="m y">🤝 JEEP RIDERS COZUMEL</div><div class="big">${esc(t.client)}</div><div class="m">${dayName(t.date,'es')}${m!=null?' · '+fromMin(m):''}<br>👥 ${t.a+t.n} · 🚙 ${veh(t)}${t.ship?' · 🚢 '+esc(t.ship):''}${t.tel?'<br>📞 '+esc(t.tel):''}<br>📍 ${esc(t.meet.es||'Sin punto de encuentro')}${t.stops.length?'<br>🗺️ '+t.stops.map(x=>esc(x.n)).join(', '):''}${t.notes?'<br>📝 '+esc(t.notes):''}</div></div>
  ${comBox(t,'sel')}<div class="jst">${st('enviado','📤','Enviado a JRC')}${st('conf','✅','Confirmado')}${st('cobrada','💵','Comisión cobrada')}</div><button class="btn ghost" data-a="jsend">🟢 Enviar a JRC</button>`}
function jrcHist(){const l=S.tours.filter(t=>isJ(t)&&t.estado!=='cancelado').sort((a,b)=>a.date<b.date?1:-1),pend=two(),cob=two();l.forEach(t=>{const j=jd(t);(j.cobrada?cob:pend)[j.cur]+=num(j.com)});
  return `<div class="card"><div class="big">${l.length} para JRC</div><div class="m">Por cobrar: <b class="y">${showT(pend)}</b><br>Cobradas: <b class="g">${showT(cob)}</b></div></div>${l.map(t=>row('🤝',`${esc(t.client)}<small>${short(t.date)} · ${jd(t).com?money(jd(t).com,jd(t).cur):'sin comisión anotada'}</small>`,jd(t).cobrada?'<span class="g">Cobrada</span>':'<span class="y">Pendiente</span>',`data-a="open" data-id="${t.id}"`)).join('')||'<p class="m c">Aún no tienes tours para JRC.</p>'}`}

/* ---------- cierre ---------- */
function vCierre(){
  const t=tour(V.id),c=t.cierre;
  const f=(i,l,k,mxn)=>`<div class="li"><div class="ic">${i}</div><div class="gr">${l}<div class="two">${mxn&&!num(c[k+'U'])?'':`<input type="number" inputmode="decimal" data-c="${k}U" value="${esc(c[k+'U']||'')}" placeholder="USD" aria-label="${l} en dólares">`}<input type="number" inputmode="decimal" data-c="${k}M" value="${esc(c[k+'M']||'')}" placeholder="MXN" aria-label="${l} en pesos"></div></div></div>`;
  return topBar('Cierre del tour')+`<p class="m">${esc(t.client)} · ${dayName(t.date,'es')}</p>${f('💵','Saldo cobrado','saldo')}${f('⛽','Gasolina (MXN)','gas',1)}${f('🅿️','Estacionamiento (MXN)','est',1)}<div class="chips mid">${estacs().map(n=>`<button class="chip" data-a="estp" data-n="${n}">🅿️ +$${n}</button>`).join('')}${num(c.estM)?`<button class="chip" data-a="estx">Borrar $${num(c.estM)}</button>`:''}</div>${f('➕','Otro gasto','otro')}
  <div class="card lock"><div class="m p">🔒 SOLO PARA TI</div>${f('⭐','Propina','prop')}${f('🤝','Otra comisión','com')}</div>
  <button class="btn ghost" data-a="venta">🥃 Venta de tequila (${t.ventas.length})</button><button class="btn" data-a="go" data-v="dia">GUARDAR CIERRE</button>`;
}

/* ---------- tequila ---------- */
const ventas=()=>S.tours.flatMap(t=>t.ventas.filter(isSale));
function comVenta(v){const P=S.precios;return (v.e||0)*num(P.entrada)+P.botellas.reduce((x,b)=>x+(v.b[b.n]||0)*num(b.p),0)}
function vVenta(){
  const t=tour(V.id),P=S.precios;
  const cnt=(i,l,n,k)=>row(i,esc(l),`<button class="chip" data-a="cnt" data-k="${esc(k)}" data-n="-1">−</button><b>${n}</b><button class="chip on" data-a="cnt" data-k="${esc(k)}" data-n="1">＋</button>`);
  const com=comVenta(sale);
  return topBar('🥃 Tequilera',V.back)+`<p class="m">${esc(t.client)} · Cada compra es 1 venta, lleve las botellas que lleve.</p>${cnt('🎟️','Entradas',sale.e,'_e')}<p class="m">Botellas</p>${P.botellas.map(b=>cnt('🍾',b.n,sale.b[b.n]||0,b.n)).join('')}
  <div class="card lock"><div class="m p">🔒 TU COMISIÓN</div><div class="big">${com?money(com,P.mon):'Pon tus precios en Precios'}</div></div><button class="btn end" data-a="savesale">GUARDAR VENTA</button>`;
}
function vBono(){
  const l=ventas(),n=l.length%10,all=S.tours.flatMap(t=>t.ventas);
  return topBar('Mi bono 🔒')+`<div class="card c"><div class="m">VENTAS PARA EL BONO</div><div class="timer">${n} / 10</div><div class="bar"><i style="width:${n*10}%"></i></div><p class="m">Te faltan ${10-n} 🎉</p></div>
  ${row('🏆','Bonos ganados',Math.floor(l.length/10))}${row('🎟️','Entradas',all.reduce((x,v)=>x+(v.e||0),0))}${row('🍾','Botellas',all.reduce((x,v)=>x+Object.values(v.b).reduce((a,b)=>a+b,0),0))}
  <button class="btn end" data-a="go" data-v="precios">Mis precios</button>`;
}
function vPrecios(){
  const P=S.precios,f=(i,l,attr,v)=>row(i,esc(l),`<input class="sm" type="number" inputmode="decimal" ${attr} value="${esc(v)}" placeholder="$" aria-label="${esc(l)}">`);
  return topBar('Mis precios 🔒')+`<p class="m">Lo que ganas tú.</p><label>Moneda<select data-pr="mon">${CUR.map(c=>`<option ${P.mon===c?'selected':''}>${c}</option>`).join('')}</select></label>
  ${f('🎟️','Por entrada','data-pr="entrada"',P.entrada)}${P.botellas.map((b,i)=>f('🍾',b.n,`data-bot="${i}"`,b.p)).join('')}${f('🏆','Bono cada 10','data-pr="bono"',P.bono)}
  <div class="chips mid"><input id="botn" placeholder="Otra botella"><button class="chip on" data-a="addbot">＋</button></div><button class="btn" data-a="go" data-v="dia">LISTO</button>`;
}

/* ---------- historial y reporte ---------- */
function range(p){
  const h=today();if(p==='dia')return[h,h];
  if(p==='sem'){const a=addDays(h,-new Date().getDay()+7*wk);return[a,addDays(a,6)]}
  const[y,m]=h.split('-').map(Number);return[ymd(new Date(y,m-1,1)),ymd(new Date(y,m,0))];
}
const durOf=t=>t.run&&t.run.end?t.run.end-t.run.start:0;
function stats(a,b,taxi=false){
  const l=S.tours.filter(t=>isT(t)===taxi&&t.date>=a&&t.date<=b&&t.estado==='terminado').sort((x,y)=>x.date<y.date?-1:1);
  const o={l,pax:0,dur:0,saldo:two(),gas:two(),est:two(),otro:two(),prop:two(),com:two()};
  l.forEach(t=>{o.pax+=t.a+t.n;o.dur+=durOf(t);['saldo','gas','est','otro','prop','com'].forEach(k=>{o[k].USD+=num(t.cierre[k+'U']);o[k].MXN+=num(t.cierre[k+'M'])});t.ventas.forEach(v=>o.com[S.precios.mon]+=comVenta(v))});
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
  ${l.slice().sort((a,b)=>a.date<b.date?1:-1).slice(0,15).map(t=>row(califDe(t)?'⭐':'·',`${esc(t.client||'Sin nombre')}<small>${short(t.date)}</small>`,califDe(t)?estrellas(califDe(t)):'Sin calificar')).join('')}`}
function vHist(){
  const h=topBar('Mi historial')+`<div class="chips mid">${[['lista','Mis tours'],['res','📊 Resumen']].map(([k,l])=>`<button class="chip ${hv===k?'on':''}" data-a="hv" data-k="${k}">${l}</button>`).join('')}</div>`;
  if(hv==='lista')return h+listaTours()+(porBorrar?borrarHTML():'');
  const sub=`<div class="chips mid">${[['tie','⏱ Tiempos'],['din','💵 Dinero'],['est','⭐ Estrellas']].map(([k,l])=>`<button class="chip ${rt===k?'on':''}" data-a="rt" data-k="${k}">${l}</button>`).join('')}</div>`;
  if(rt==='tie')return h+sub+tiemposHTML();
  if(rt==='est')return h+sub+estrellasHTML();
  const[a,b]=range(per),o=stats(a,b,who==='taxi'),tx=who==='taxi';
  const tabs=`<div class="three">${[['yo','🚙 Yo'],['jrc','🤝 JRC'],['taxi','🚕 Taxi']].map(([k,l])=>`<button class="chip ${who===k?'on':''}" data-a="who" data-k="${k}">${l}</button>`).join('')}</div>`;
  if(who==='jrc')return h+sub+tabs+jrcHist();
  return h+sub+tabs+(tx?'':saldoHTML())+`<div class="chips mid">${[['dia','Día'],['sem','Semana'],['mes','Mes']].map(([k,l])=>`<button class="chip ${per===k?'on':''}" data-a="per" data-k="${k}">${l}</button>`).join('')}</div>${perNav()}
  <div class="card"><div class="big">${o.l.length} ${o.l.length===1?'tour':'tours'} · ${o.pax} personas</div>${barsHTML(bars(o.l,a,b))}</div>
  ${tx?'':row('🌟','Reseñas 5★',String(resDe(a,b)))}${row('💵','Saldos',showM(o.saldo))}${row('⛽','Gasolina',showM(o.gas))}${row('🅿️','Estacionam.',showM(o.est))}${row('➕','Otros gastos',showM(o.otro))}${row('🥃','Comisiones 🔒',showM(o.com))}${row('⭐','Propinas 🔒',`<span class="p">${showM(o.prop)}</span>`)}
  ${o.l.map(t=>row('🚙',`${esc(t.client)}<small>${short(t.date)} · ${fmin(durOf(t))}</small>`,'›',`data-a="detail" data-id="${t.id}"`)).join('')}
  ${tx?'':'<button class="btn" data-a="go" data-v="rep">📤 Enviar reporte</button>'}`;
}
function vDetalle(){
  const t=tour(V.id),r=t.run,c=t.cierre,two_=k=>showM({USD:num(c[k+'U']),MXN:num(c[k+'M'])});
  return topBar('Detalle del tour','hist')+`<div class="card"><div class="big">${esc(t.client)}</div><div class="m">${dayName(t.date,'es')} · ${t.a+t.n} personas · ${veh(t)}${t.civ?' · Civitatis':''}<br>${r&&r.end?`${clock(r.start)} – ${clock(r.end)} · <b class="g">${fmin(durOf(t))}</b>`:'Sin terminar'}</div></div>
  ${r?r.segs.filter(s=>s.e).map(s=>row(s.k==='s'?(ce(s.id)||'📌'):'🚙',esc(s.n),fmin(elapsed(s)))).join(''):''}
  ${row('💵','Saldo cobrado',two_('saldo'))}${row('⛽','Gasolina',two_('gas'))}${row('🅿️','Estacionamiento',two_('est'))}${row('⭐','Propina 🔒',`<span class="p">${two_('prop')}</span>`)}
  <button class="btn ghost" data-a="cierre" data-id="${t.id}">✏️ Editar cierre</button>`;
}
/* ---------- mi pago por salida ---------- */
const estacs=()=>[num(S.precios.est1)||20,num(S.precios.est2)||25];
const pagoBase=()=>num(S.precios.pago)||400,pagoCiv=()=>num(S.precios.civ)||450;
const pagoDe=t=>t.civ?pagoCiv():pagoBase();
const porPagar=()=>S.tours.filter(t=>quienDe(t)==='yo'&&t.estado==='terminado'&&!t.pagado).sort((a,b)=>a.date<b.date?-1:1);
const pesos=v=>money(v,'MXN').replace(' MXN','');
function saldoPend(){
  const l=porPagar(),g={};l.forEach(t=>{const k=(t.civ?'c':'n')+pagoDe(t);(g[k]||(g[k]={civ:!!t.civ,p:pagoDe(t),n:0})).n++});
  return {l,total:l.reduce((x,t)=>x+pagoDe(t),0),g:Object.values(g).sort((a,b)=>a.civ-b.civ).map(x=>x.civ?`${x.n} Civitatis × ${pesos(x.p)}`:`${x.n} ${x.n===1?'salida':'salidas'} × ${pesos(x.p)}`)};
}
function saldoHTML(){
  const p=saldoPend();
  return `<div class="card saldo"><div class="m y">💰 SALDO POR PAGAR</div><div class="big">${money(p.total,'MXN')}</div><div class="m">${p.l.length?`${p.l.length} ${p.l.length===1?'salida':'salidas'} sin pagar`:'Todo pagado ✓'}</div></div>${p.l.slice(-8).map(t=>row('🚙',`${esc(t.client)}<small>${short(t.date)} · ${t.civ?'Civitatis':'Normal'}</small>`,`<b>${pesos(pagoDe(t))}</b>`,`data-a="detail" data-id="${t.id}"`)).join('')}${p.l.length>8?`<p class="m c">y ${p.l.length-8} anteriores</p>`:''}${p.l.length?'<button class="btn" data-a="pagaron">✓ YA ME PAGARON</button>':''}`;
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
function repData(){const[a,b]=repMode==='dia'?[today(),today()]:range('sem');return{a,b,o:stats(a,b)}}
const repVeh=l=>{const b=l.filter(t=>t.v==='buggy').length,o=l.filter(t=>t.v==='otro').length;return {j:l.length-b-o,b,o}};
const nEst=l=>l.reduce((x,t)=>x+(num(t.cierre.estU)||num(t.cierre.estM)?t.cierre.estN||1:0),0);
function repTexto(){
  const{a,b,o}=repData(),v=repVeh(o.l),x=tiempos(o.l),p=saldoPend(),m=c=>showT(c);
  return [`🚙 *Reporte CozuMellow*`,repMode==='dia'?dayName(a,'es'):`Semana del ${short(a)} al ${short(b)}`,'',
    `• Salidas: ${o.l.length} (${v.j} Jeep, ${v.b} Buggy${v.o?`, ${v.o} otro`:''})`,`• Pasajeros: ${o.pax}`,`• Saldos cobrados: ${m(o.saldo)}`,`• Estacionamientos: ${nEst(o.l)} pagados, ${m(o.est)}`,`• Gasolina: ${m(o.gas)}`,`• Otros gastos: ${m(o.otro)}`,`• Reseñas 5★: ${resDe(a,b)}`,
    ...(x.n?['','⏱ *Tiempos*',`• En recorrido: ${fmin(x.tot)}`,`• Promedio por tour: ${fmin(x.prom)}`,...(x.drive?[`• Manejo por tramo: ${mins(x.drive.min)}`]:[])]:[]),
    ...(p.total?['',`💰 *Saldo por pagar: ${money(p.total,'MXN')}*`,...p.g.map(g=>'• '+g)]:[]),
    ...(()=>{const cs=califStats(o.l),ct=califStats(S.tours.filter(t=>t.estado==='terminado'));return cs.n||ct.n?['','⭐ *Calificaciones de los clientes*',`• ${repMode==='dia'?'Hoy':'Esta semana'}: ${cs.n?cs.prom.toFixed(1)+' ★ ('+cs.n+' de '+o.l.length+' calificaron)':'sin calificaciones'}`,`• Promedio total de los tours: ${ct.n?ct.prom.toFixed(1)+' ★ ('+ct.n+(ct.n===1?' calificación)':' calificaciones)'):'sin calificaciones'}`]:[]})()].join('\n');
}
function drawRep(cv){
  const{a,b,o}=repData(),v=repVeh(o.l),tm=tiempos(o.l),p=saldoPend(),x=cv.getContext('2d');
  const tl=[];if(tm.n){tl.push(`Promedio por tour: ${fmin(tm.prom)}`);if(tm.drive)tl.push(`Manejo por tramo: ${mins(tm.drive.min)} (planeado ${mins(tm.drive.plan)})`);tm.stops.slice(0,2).forEach(s=>tl.push(`${s.n}: ${mins(s.min)} (planeado ${mins(s.plan)})`))}
  const sem=repMode!=='dia',top=sem?470:310;
  const cs=califStats(o.l),ct=califStats(S.tours.filter(t=>t.estado==='terminado')),cBox=cs.n||ct.n?520:0;
  const H=top+o.l.length*78+14+4*34+(tl.length?56+tl.length*34:0)+(p.total?56+p.g.length*32:0)+cBox+40;cv.width=720;cv.height=H;
  const T=(s,px,py,sz=26,col='#fff',w=400,al='left')=>{x.fillStyle=col;x.font=`${w} ${sz}px system-ui,sans-serif`;x.textAlign=al;x.fillText(s,px,py,al==='left'?720-px-30:undefined)};
  x.fillStyle='#120a24';x.fillRect(0,0,720,H);
  T('🚙 Reporte CozuMellow',40,70,40,'#39ff9c',700);T(sem?`Dom ${short(a)} – sáb ${short(b)}`:dayName(a,'es'),40,110,26,'#bcaee0');
  T(`${o.l.length} ${o.l.length===1?'salida':'salidas'} · ${o.pax} pasajeros`,40,170,38,'#fff',700);T(`${fmin(o.dur)} de recorrido · ⭐ ${resDe(a,b)} ${resDe(a,b)===1?'reseña':'reseñas'} de 5★`,40,208,26,'#bcaee0');
  T(`🚙 ${v.j} en Jeep · 🏎️ ${v.b} en Buggy${v.o?` · 🚗 ${v.o} otro`:''}`,40,244,26,'#ffd95e',700);
  if(sem){const g=bars(o.l,a,b),m=Math.max(1,...g.map(q=>q[0]));g.forEach(([n,l],i)=>{const w=640/g.length,px=40+i*w,h=n/m*70+4;x.fillStyle='#39ff9c';x.fillRect(px+8,380-h,w-16,h);T(String(n),px+w/2,370-h,22,'#fff',400,'center');T(l,px+w/2,412,22,'#bcaee0',400,'center')})}
  let y=top;
  o.l.forEach(t=>{const c=t.cierre,q=k=>showT({USD:num(c[k+'U']),MXN:num(c[k+'M'])});const cv2=califDe(t);T(`${short(t.date)} · ${first(t)} · ${t.a+t.n} pax · ${veh(t)}${t.run&&t.run.end?' · '+fmin(durOf(t)):''}`,40,y,25,'#fff',700);x.save();T(cv2?estrellas(cv2):'Sin calificar',680,y+32,cv2?24:20,cv2?'#ffd84a':'#8f84b8',700,'right');x.restore();T(`Saldo ${q('saldo')} · Gas ${q('gas')} · Est. ${q('est')}`,40,y+32,22,'#bcaee0');y+=78});
  y+=14;T('TOTALES',40,y,24,'#39ff9c',700);[['Saldos cobrados',o.saldo],['Gasolina',o.gas],[`Estacionamiento (${nEst(o.l)})`,o.est],['Otros gastos',o.otro]].forEach(([l,c])=>{y+=34;T(`${l}: ${showT(c)}`,40,y,26)});
  if(tl.length){y+=56;T('⏱ TIEMPOS',40,y,24,'#39ff9c',700);tl.forEach(s=>{y+=34;T(s,40,y,26)})}
  if(p.total){y+=56;T(`💰 Saldo por pagar: ${money(p.total,'MXN')}`,40,y,30,'#ffd95e',700);p.g.forEach(s=>{y+=32;T(s,40,y,24,'#bcaee0')})}
  if(cBox){y+=70;const y0=y;x.fillStyle='rgba(255,216,74,.10)';x.strokeStyle='rgba(255,216,74,.55)';x.lineWidth=2;x.beginPath();x.roundRect(24,y0-40,672,470,22);x.fill();x.stroke();
    T('⭐ CALIFICACIONES DE LOS CLIENTES',44,y,24,'#ffd84a',700);y+=48;T(sem?'Esta semana':'Hoy',44,y,24,'#bcaee0');y+=56;
    if(cs.n){T(estrellas(Math.round(cs.prom)),44,y,44,'#ffd84a',700);T(cs.prom.toFixed(1),300,y,48,'#fff',800);T(`${cs.n} de ${o.l.length} clientes calificaron`,400,y-8,22,'#bcaee0')}else T('Sin calificaciones todavía',44,y-8,26,'#8f84b8',700);
    y+=44;[5,4,3,2,1].forEach((e,i)=>{const yy=y+i*32,n=cs.por[e]||0;T(e+'★',44,yy,22,'#ffd84a',700);x.fillStyle='#2a1d4d';x.fillRect(100,yy-17,380,16);x.fillStyle='#ffd84a';x.fillRect(100,yy-17,cs.n?380*n/cs.n:0,16);T(String(n),500,yy,22,'#fff',700)});
    y+=5*32+6;x.strokeStyle='rgba(255,255,255,.15)';x.beginPath();x.moveTo(44,y);x.lineTo(676,y);x.stroke();y+=40;T('Promedio total de los tours',44,y,24,'#bcaee0');y+=58;
    if(ct.n){T(estrellas(Math.round(ct.prom)),44,y,44,'#39ff9c',700);T(ct.prom.toFixed(1),300,y,48,'#39ff9c',800);T(`de ${ct.n} ${ct.n===1?'calificación':'calificaciones'}`,400,y-8,22,'#bcaee0')}else T('Sin calificaciones todavía',44,y-8,26,'#8f84b8',700)}
}
/* promedio y conteo de estrellas de una lista de tours */
function califStats(l){const por={};let s=0,n=0;l.forEach(t=>{const c=califDe(t);if(c){por[c]=(por[c]||0)+1;s+=c;n++}});return{n,prom:n?s/n:0,por,sin:l.length-n}}
function vRep(){
  return topBar('Reporte','hist')+`<div class="two"><button class="chip ${repMode==='dia'?'on':''}" data-a="rep" data-k="dia">Del día</button><button class="chip ${repMode==='sem'?'on':''}" data-a="rep" data-k="sem">Semanal</button></div>
  <canvas id="cv" aria-label="Vista previa del reporte"></canvas><p class="m">💬 Texto que va con la imagen</p><div class="card reptxt">${esc(repTexto()).replace(/\*(.+?)\*/g,'<b>$1</b>')}</div><p class="m g">✓ Sin propinas ni comisiones</p><button class="btn" data-a="share">🟢 Enviar imagen y texto</button><button class="btn ghost" data-a="copiarrep">📋 Copiar texto</button>`;
}
function share(){
  document.querySelector('#cv').toBlob(async b=>{
    const f=new File([b],'reporte-cozumellow.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:repTexto()});return}catch(e){if(e.name==='AbortError')return}}
    const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();toast('Imagen descargada: adjúntala en WhatsApp');
  });
}

/* ---------- liga y QR ---------- */
const TRIP='/UserReviewEdit-g150809-d12845134-Jeep_Riders_Cozumel_Tours-Cozumel_Yucatan_Peninsula.html';
const CAFE='https://buymeacoffee.com/cozumellow';
/* iconos oficiales: el vaso es el mismo de la guía; el de WhatsApp viene del paquete simple-icons */
const ICM='<svg class="bi ml" viewBox="-4 -4 32 32" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="M3 7l9 6.5L21 7"/></svg>';
const ICB='<img class="bi" src="img/bmc.webp" alt="" width="30" height="30">';
const ICW='<svg class="bi wa" viewBox="-4 -4 32 32" aria-hidden="true"><path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
const ligaDe=t=>location.origin+location.pathname+'?t='+t.clave;
const cerrada=t=>!!(t.cerrada||(t.run&&t.run.end)||t.estado==='terminado'||t.estado==='cancelado');
const first=t=>(t.client||'').trim().split(' ')[0];
const waHref=txt=>{let n=((S.datos||{}).wa||PERFIL.wa||'').replace(/\D/g,'');if(n.length===10)n='52'+n;return'https://wa.me/'+n+'?text='+encodeURIComponent(txt)};
const logo=new Image();let logoOk=false,qrMemo={};logo.onload=()=>{logoOk=true;qrMemo={};if(S&&(ready||CLIENTE&&S.tours.length))render()};logo.src='icon-192.png';
function qrImg(url){
  if(qrMemo[url])return qrMemo[url];
  const q=qrcode(0,'H');q.addData(url);q.make();
  const n=q.getModuleCount(),P=3,W=840,u=W/(n+2*P),cv=document.createElement('canvas');cv.width=cv.height=W;
  const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,W,W);g.addColorStop(0,'#3b1a8e');g.addColorStop(1,'#a3217f');
  x.fillStyle='#fff';x.fillRect(0,0,W,W);x.fillStyle=x.strokeStyle=g;
  const box=(px,py,w,r)=>{x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+w,r);x.arcTo(px+w,py+w,px,py+w,r);x.arcTo(px,py+w,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()};
  const k=Math.floor(n*.25)|1,a0=(n-k)/2,eye=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7),mid=(r,c)=>logoOk&&r>=a0&&r<a0+k&&c>=a0&&c<a0+k;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c)&&!eye(r,c)&&!mid(r,c)){x.beginPath();x.arc((c+P+.5)*u,(r+P+.5)*u,u*.47,0,7);x.fill()}
  for(const[r,c]of[[0,0],[0,n-7],[n-7,0]]){x.lineWidth=u;box((c+P+.5)*u,(r+P+.5)*u,6*u,1.9*u);x.stroke();box((c+P+2)*u,(r+P+2)*u,3*u,u);x.fill()}
  if(logoOk){const L=(k-.8)*u,o=(a0+P+.4)*u;x.save();box(o,o,L,L*.24);x.clip();x.drawImage(logo,o,o,L,L);x.restore()}
  qrMemo['cv:'+url]=cv;return qrMemo[url]=cv.toDataURL('image/png');
}
/* imagen horizontal para WhatsApp (16:9): el QR no se recorta en la vista previa */
function qrCard(t){const url=ligaDe(t);qrImg(url);const q=qrMemo['cv:'+url],en=t.lang==='en',W=1280,H=720,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a0f5e');g.addColorStop(.55,'#5b1a7a');g.addColorStop(1,'#b0216f');x.fillStyle=g;x.fillRect(0,0,W,H);
  const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
  x.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<5;i++){x.beginPath();x.arc(1100-i*40,120+i*20,260-i*40,0,7);x.fill()}
  const S=600,ox=60,oy=60;x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=30;rr(ox,oy,S,S,36);x.fillStyle='#fff';x.fill();x.restore();x.drawImage(q,ox+12,oy+12,S-24,S-24);
  const tx=720;x.textBaseline='top';x.fillStyle='#ffd84a';x.font='800 34px system-ui,sans-serif';x.fillText('🌴 COZUMELLOW',tx,96);
  x.fillStyle='#fff';x.font='900 58px system-ui,sans-serif';const nom=(en?'Hi ':'¡Hola, ')+first(t)+(en?'!':'!');
  let fs=58;while(x.measureText(nom).width>W-tx-50&&fs>34){fs-=2;x.font=`900 ${fs}px system-ui,sans-serif`}x.fillText(nom,tx,150);
  x.font='700 36px system-ui,sans-serif';x.fillStyle='#f4e9ff';const ln=en?['Your tour companion 🚙','Stops, times and','live countdown']:['Tu compañero de tour 🚙','Paradas, horarios y','cuenta regresiva en vivo'];ln.forEach((l,i)=>x.fillText(l,tx,240+i*48));
  rr(tx,420,W-tx-60,110,28);x.fillStyle='rgba(57,255,156,.18)';x.fill();x.strokeStyle='#39ff9c';x.lineWidth=3;x.stroke();
  x.fillStyle='#7dffbf';x.font='800 32px system-ui,sans-serif';x.fillText(en?'📷 Scan the code':'📷 Escanea el código',tx+28,438);x.font='600 27px system-ui,sans-serif';x.fillStyle='#e8fff4';x.fillText(en?'or tap the link in the message':'o toca la liga del mensaje',tx+28,482);
  x.font='600 24px system-ui,sans-serif';x.fillStyle='rgba(255,255,255,.7)';x.fillText(en?'Private link · no app needed':'Liga privada · sin descargar nada',tx,600);
  return cv.toDataURL('image/png')}
const qrTag=(t,w)=>`<img class="qr" style="width:${w}px" src="${qrImg(ligaDe(t))}" alt="Código QR de la liga">`;
function ligaMsg(t){
  const url=ligaDe(t),n=first(t);
  return t.lang==='en'
  ?`Hi ${n}! 🌴 I'm Fernando, your guide in Cozumel.\n\nThis is *your tour companion* 🚙, a page made just for your day with me:\n\n📍 Where and when we meet\n🗺️ Your stops and approximate times\n⏱️ A live countdown at each stop\n💬 Message me directly, anytime\n\n👉 *Tap to open it:*\n${url}\nOr scan the code from another phone.\n\nNo download or sign-up needed. It's private and closes when our tour ends. See you soon! 😎`
  :`¡Hola, ${n}! 🌴 Soy Fernando, tu guía en Cozumel.\n\nEste es *tu compañero de tour* 🚙, una página hecha solo para tu día conmigo:\n\n📍 Dónde y a qué hora nos vemos\n🗺️ Tus paradas y horas aproximadas\n⏱️ Cuenta regresiva en cada parada\n💬 Escríbeme directo cuando quieras\n\n👉 *Toca para abrirlo:*\n${url}\nO escanea el código desde otro celular.\n\nNo necesitas descargar ni registrarte. Es privado y se cierra al terminar el tour. ¡Nos vemos pronto! 😎`;
}
const copiar=x=>navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject();
function enviarLiga(t){
  const txt=ligaMsg(t),bin=atob(qrCard(t).split(',')[1]),f=new File([Uint8Array.from(bin,c=>c.charCodeAt(0))],'tour-cozumellow.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){
    copiar(txt).then(()=>toast('Mensaje copiado, por si no se pega solo'),()=>{});
    navigator.share({files:[f],text:txt}).catch(e=>{if(e.name!=='AbortError')toast('No se pudo compartir. Usa “Copiar liga”')});
  }else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();open(waHref(txt),'_blank','noopener');toast('QR descargado: adjúntalo en WhatsApp')}
}
function sheetLiga(t){
  const off=cerrada(t),fin=t.estado==='terminado'||t.estado==='cancelado';
  if(off)return `<div class="card c"><div class="big">🔒 Liga cerrada</div><div class="m">El cliente ya no ve datos del tour.</div></div><button class="btn ghost" data-a="cliente">👁️ Ver lo que ve el cliente</button>${fin?'':'<button class="btn" data-a="reabrir">🔗 Activar otra vez</button>'}`;
  return `<div class="card c">${qrTag(t,200)}<p class="link">${esc(ligaDe(t))}</p><div class="m g">● Activa · se cierra al terminar</div></div>
  <button class="btn" data-a="enviar">🟢 Enviar liga + QR</button><button class="btn ghost" data-a="copy">📋 Copiar liga</button>
  ${row('🔳','Mostrar QR en grande','›','data-a="qrbig"')}${row('👁️','Ver lo que ve el cliente','›','data-a="cliente"')}
  <button class="btn ghost pk" data-a="cerrar">✕ Cerrar liga ahora</button>
  <a class="btn ligab" href="${esc(ligaDe(t))}" target="_blank" rel="noopener">🔗 Abrir liga</a>`;
}
function vQr(){
  const t=tour(V.id);
  return `<div class="qrbig"><div class="big">¡Hola, ${esc(first(t))}! 🌴</div><p class="m">Scan to see your tour<br>Escanea para ver tu tour</p>${qrTag(t,310)}<p class="m">🚙 CozuMellow</p></div><button class="btn ghost end" data-a="go" data-v="dia">✕ Cerrar</button><div class="gap"></div>`;
}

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
    ${opcion(false,'Regreso directo')}${opcion(true,'Vuelta completa')}
    <small>${!t.stops.length?'Elige paradas para comparar distancia y tiempo.':!RT.ruta(t).ok?'Para calcular el regreso, todas las paradas deben tener ubicación.':seleccion?'Continúa en el sentido de la ruta '+(t.rev?'↺':'↻')+' hasta el destino final.':'Toma el camino más corto desde la última parada.'}</small>
  </div>`;
}
function sheetHTML(){
  if(sheet==='barcos')return barcosHTML();
  if(sheet==='bdia')return bdiaHTML();
  if(sheet==='lugar'&&PK)return `<div class="shade" data-a="close"></div><div class="sheet">${lugarHTML()}</div>`;
  if(sheet==='unidad'&&draft){const v=draft.v,l=UNIDADES[v]||[];return `<div class="shade" data-a="close"></div><div class="sheet"><div class="top"><span>${TIPOS[v]||'Vehículo'} · ¿cuál te tocó?</span><button class="x" data-a="close" aria-label="Cerrar">✕</button></div>
   <div class="g2u">${l.map(n=>`<button class="chip ${draft.unidad===n?'on':''}" data-a="dun" data-n="${esc(n)}">${esc(n.replace(/ (Jeep|Buggy)$/,''))}</button>`).join('')}</div>
   <label>${v==='otro'?'Otro vehículo':'Otro nombre'}<input data-d="unidad" placeholder="Escribe el nombre" value="${l.includes(draft.unidad)?'':esc(draft.unidad||'')}"></label>
   <div class="two"><button class="btn ghost" data-a="dun" data-n="">Sin asignar</button><button class="btn" data-a="close">LISTO</button></div></div>`}
  const t=sel();let h='',title='';
  if(sheet==='paradas'){title='Paradas';const RR=RT.ruta(t),live=isLive(t),n=t.stops.length,sm=startMin(t);
    const reg=n?`<div class="li"><div class="ic">🏁</div><div class="gr">${esc(backLabel(t))}<small>🚙 ${RR.ok?f1(RR.legs[n].km)+' km · ':''}${legMin(t,n)} min${sm!=null?' · ≈ '+fromMin(sm+planMin(t)):''}</small></div><div class="val"></div></div>`:'';
    h=barra(t,'sel')+(live?'':`<div class="chips mid"><button class="chip ${t.rt&&!t.rev?'on':''}" data-a="rev" data-r="0">↻ Ruta normal</button><button class="chip ${t.rt&&t.rev?'on':''}" data-a="rev" data-r="1">↺ Al revés</button></div>`)
      +(RR.ok?`<div class="mapc">${RT.mapa({R:RR,arrows:true,deco:true})}</div>`:t.rt&&n?`<p class="m">Algún lugar no tiene ubicación: en Mis lugares dale “Estoy aquí” o pega una liga de Maps para verlo en el mapa.</p>`:'')
      +t.stops.map((s,i)=>row(ce(s.id)||'📌',`${RR.ok?(i+1)+'. ':''}${esc(s.n)}<small>🕒 ${hm(+s.m||0)} · 🚙 ${RR.ok?f1(RR.legs[i].km)+' km · '+RR.legs[i].min:legMin(t,i)} min de manejo</small>`,`${live?'':`${cmStopControls(i,n)}`}`)).join('')+reg+(RR.ok&&!live&&!t.run&&t.estado!=='terminado'?opcionesRegreso(t):'')
      +(live?'<p class="m">Puedes agregar paradas; se ponen al final.</p>':t.stops.length>1?'<p class="m">Se acomodan solas según tu vuelta. Si mueves una con ↑↓, se respeta.</p>':'')+`<p class="m">Toca para agregar</p><div class="sqs">${LUG.filter(c=>!t.stops.some(s=>s.id===c.id)).map(c=>cuadro(c,false,`data-a="add" data-id="${c.id}"`)).join('')}</div>`}
  if(sheet==='encuentro'){title='Encuentro';h=`<label>Hora${btnHora('enc',startMin(t)!=null?fromMin(startMin(t)):'')}</label>${encSel(t,'e')}${indCampo(t,'e')}${duraCampo(t,'e')}${barcoCampo(t,'e')}<button class="btn" data-a="close">LISTO</button>`}
  if(sheet==='chat'){title='Chat con '+esc(t.client);h=thread(t,'f')+`<div class="chips mid"><input id="say" placeholder="Responder…"><button class="chip on" data-a="say" data-de="f">➤</button></div>`}
  if(sheet==='check'){title=esc(t.client||'Sin nombre');h=`<div class="chips mid tres">${['☑️ Checklist','⏱ Tiempos','ℹ️ Info'].map((l,i)=>`<button class="chip ${ckT===i?'on':''}" data-a="ckt" data-i="${i}">${l}</button>`).join('')}</div>`+[checkHTML,tiemposCtl,infoTour][ckT](t)}
  if(sheet==='dinero'){title='Dinero';h=(t&&!isJ(t)?`<button class="btn" data-a="cierre" data-id="${t.id}">💵 Saldo, gastos y propina</button><button class="btn ghost" data-a="venta">🥃 Venta de tequila</button>`:'')+`<div class="two"><button class="btn ghost" data-a="go" data-v="precios">💲 Precios</button><button class="btn ghost" data-a="go" data-v="bono">🥃 Bono ${ventas().length%10}/10</button></div><button class="btn ghost" data-a="sheet" data-s="tarifas">⚙️ Mis pagos y estacionamientos</button>`}
  if(sheet==='tarifas'){title='Pagos y estacionamientos';const f=(i,l,k,v)=>row(i,l,`<input class="sm" type="number" inputmode="decimal" data-pr="${k}" value="${esc(v)}" aria-label="${l} en pesos">`);h=`<p class="m">En pesos.</p>${f('🚙','Pago por salida','pago',pagoBase())}${f('🌐','Salida Civitatis','civ',pagoCiv())}${f('🅿️','Estacionamiento 1','est1',estacs()[0])}${f('🅿️','Estacionamiento 2','est2',estacs()[1])}<button class="btn" data-a="close">LISTO</button>`}
  if(sheet==='liga'){title='Liga de '+esc(first(t));h=sheetLiga(t)}
  if(sheet==='avisar'){title='Avisar al cliente';h=[['Ya voy llegando 🚙','I’m almost there 🚙'],['Los espero en el jeep','I’m waiting at the jeep'],['Salimos en 5 minutos ⏱️','We leave in 5 minutes ⏱️']].map(([es,en])=>`<button class="btn ghost" data-a="aviso" data-t="${t.lang==='en'?en:es}">${es}</button>`).join('')}
  if(sheet==='mas'){title='Más';h=`<button class="btn ghost" data-a="sheet" data-s="paradas">🗺️ Paradas</button><button class="btn ghost" data-a="venta">🥃 Venta de tequila</button><button class="btn ghost" data-a="cliente">👁️ Ver como cliente</button><button class="btn ghost" data-a="sheet" data-s="chat">💬 Chat</button>`}
  return `<div class="shade" data-a="close"></div><div class="sheet"><div class="top"><span>${title}</span><button class="x" data-a="close" aria-label="Cerrar">✕</button></div>${h}</div>`;
}

let LD=null;
/* los lugares en el orden de la vuelta a la isla (sentido del reloj); los que no tienen ubicación van al final */
function lugOrden(){const k=c=>{const p=RT.posDe({id:c.id});return p?RT.enRuta(p).s:1e9};return LUG.map((c,i)=>[c,i]).sort((a,b)=>k(a[0])-k(b[0])||a[1]-b[1]).map(a=>a[0])}
function vLugares(){
  return topBar('Mis lugares')+`<button class="btn ghost cm-route" data-a="go" data-v="miruta">🗺️ Mi ruta · la vuelta a la isla</button><p class="m">Toca un lugar para editarlo. ✓ = se lo sugieres al cliente.</p><div class="sqs">${lugOrden().map(c=>cuadro(Object.assign({},c,{n:(c.sug?'✓ ':'')+c.n}),false,`data-a="lugedit" data-id="${c.id}"`)).join('')}<button class="sq" data-a="lugnuevo"><span class="ft">＋</span><span class="nm">Nuevo lugar</span></button></div>`;
}
function ubicacionLugar(d){
  const p=d.g&&d.g.length===2?RT.gps2px(d.g[0],d.g[1]):RT.POS0[d.id],e=p?RT.enRuta(p):null;
  const pin=p?`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#ff5fc4" stroke="#fff" stroke-width="1.6"/><text x="${p[0]}" y="${p[1]+2.6}" font-size="7" text-anchor="middle" fill="#190a33" font-weight="800">★</text>`:'';
  return `<p class="m">Ubicación en el mapa</p><p class="m">Toca el mapa para poner el pin donde está el lugar (toca otra vez para moverlo).</p><div class="two" style="grid-template-columns:repeat(5,1fr)">${[['aqui','Zoom'],['isla','Isla'],['n','Norte'],['c','Centro'],['s','Sur']].map(([k,t])=>`<button class="chip ${(d.z||'aqui')===k?'on':''}" style="padding:8px 2px;font-size:12.5px" data-a="lugz" data-v="${k}">${t}</button>`).join('')}</div>
  <div class="two" style="grid-template-columns:1fr"><button class="chip ${d.verLiga?'on':''}" data-a="luglink">🔗 Liga o coordenadas de Maps</button></div>
  ${d.verLiga?`<label>Liga de Google Maps o coordenadas<input data-lg="liga" value="${esc(d.liga||'')}" placeholder="https://www.google.com/maps/…@20.42,-86.97"></label><p class="m" id="ligahint">${d.liga&&!leeGPS(d.liga)?'⚠️ No pude leer esa liga. ':''}Las ligas cortas (maps.app.goo.gl) no se pueden leer. En Google Maps deja presionado el lugar: arriba salen las coordenadas; tócalas para copiarlas y pégalas aquí.</p>`:''}
  ${p?`<div class="mapc pinmap" data-pl="1">${RT.mapa({view:(d.z||'aqui')==='aqui'?[p[0]-62,p[1]-48,124,96]:PKV[d.z]||undefined,extra:[pin]})}</div><div class="card"><div class="m">${d.g?'UBICACIÓN GUARDADA':'UBICACIÓN POR OMISIÓN'}</div>${d.g?`<div class="big g" style="font-size:17px">${d.g[0]}, ${d.g[1]}</div>`:''}<div class="m">≈ ${f1(e.s)} km del centro${e.d>.5?` · desvío ${f1(e.d)} km`:''}</div></div>`:'<p class="m">Sin ubicación: no saldrá en el mapa ni se calculará su manejo.</p>'}`}
function vMiRuta(){
  const L=RT.LOOP,v=RT.vuelta(),poly=`<polyline points="${L.concat([L[0]]).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}" fill="none" stroke="#ff5fc4" stroke-width="2.6"/><polyline class="cm-flow" points="${L.concat([L[0]]).map(q=>q.join(',')).join(' ')}" fill="none" stroke="white" stroke-width="1.1" stroke-dasharray="1.4 5.6" stroke-linecap="round"/>`;
  const con=LUG.map(c=>{const p=RT.posDe({id:c.id});return p?{c,p,e:RT.enRuta(p)}:null}).filter(Boolean).sort((a,b)=>a.e.s-b.e.s);
  const pins=con.map(({c,p})=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#2a1a4d" stroke="#ff5fc4" stroke-width="1.4"/><text x="${p[0]}" y="${p[1]+3.4}" font-size="8.5" text-anchor="middle">${esc(c.e||'📍')}</text>`).join('');
  return `<div class="top"><span>🗺️ Mi ruta</span><button class="x" data-a="go" data-v="lugares" aria-label="Cerrar">✕</button></div>
  <div class="card c"><p class="m">LA VUELTA A LA ISLA</p><div class="big g">${v.km} km · ≈ ${hm(v.min)}</div><p class="m">sin paradas, en sentido del reloj ↻</p></div>
  <div class="mapc">${RT.mapa({deco:true,extra:[poly,pins]})}</div>
  <p class="m">Tus lugares en orden · km desde el centro</p>${con.map(({c,e})=>`<button class="li cm-place" data-a="lugedit" data-id="${esc(c.id)}"><span class="ic">${esc(c.e||"📍")}</span><span class="gr">${esc(c.n)}</span><span class="g">km ${f1(e.s)}${e.d>.5?` <em>+${f1(e.d)}</em>`:''}</span> ›</button>`).join('')}<div class="gap"></div>`}
/* punto de encuentro y dónde los dejas (formulario k='d' y ficha k='e') */
const GV={};
function encMeet(o){const E=ENC[o.enc];if(E)o.meet=Object.assign({},o.meet,{es:E.es,en:E.en,mapa:''});else if(o.enc==='ho')o.meet=Object.assign({},o.meet,o.encK==='dir'?{es:'Pasamos por ti en'+(o.encN?': '+o.encN:' tu dirección'),en:'We pick you up at'+(o.encN?': '+o.encN:' your address'),mapa:''}:{es:'Pasamos por ti a tu hotel'+(o.encN?': '+o.encN:''),en:'We pick you up at your hotel'+(o.encN?': '+o.encN:''),mapa:''});o.meetAuto=false}
/* indicaciones extra para el cliente (p. ej. "busca el jeep rojo") */
function indCampo(o,k){const a=k==='d'?'data-d':'data-e',ab=o.ind||GV['ind'+k];
  return ab?`<label>Indicaciones extra (las lee tu cliente)<textarea rows="2" class="crece" ${a}="ind" placeholder="${o.lang==='en'?'Look for the red jeep':'Busca el jeep rojo'}">${esc(o.ind||'')}</textarea></label>`:`<button class="chip" style="text-align:left" data-a="indab" data-k="${k}">＋ Indicaciones extra</button>`}
function duraCampo(o,k){return `<p class="m">⏳ La liga del cliente dura</p><div class="encs">${DURA.map(([v,n])=>`<button class="chip ${(o.dura||'1')===v?'on':''}" style="text-align:left" data-a="dura" data-k="${k}" data-v="${v}">${n}</button>`).join('')}</div>`}
function encSel(o,k){
  const chip=(act,v,on,t)=>`<button class="chip ${on?'on':''}" style="text-align:left" data-a="${act}" data-k="${k}" data-v="${v}">${t}</button>`,
   pk=(w,on,t,m='')=>`<button class="chip ${on?'on':''}" style="text-align:left" data-a="pk" data-k="${k}" data-w="${w}" data-m="${m}">${t}</button>`,
   sum=(w)=>{const n=o[w+'N'],g=o[w+'G'];return `${esc(n||(w==='enc'?'Hotel o dirección':'Otro lugar'))} ✎${g?'':'<small style="display:block;opacity:.7">Falta poner el pin</small>'}`};
  const dir=o.enc==='ho'&&o.encK==='dir',hot=o.enc==='ho'&&!dir,txt=!o.enc&&((o.meet||{})[o.lang]||(o.meet||{}).es);
  return `<p class="m">Punto de encuentro</p><div class="encs">${['pm','pl','fe'].map(c=>chip('enc',c,o.enc===c,ENC[c].e+' '+ENC[c].n)).join('')}${pk('enc',hot,'🏨 '+(hot?sum('enc'):'Hotel'),'')}${pk('enc',dir,'📍 '+(dir?sum('enc'):'Otra dirección'),'pin')}</div>${txt?`<p class="m">Del mensaje: “${esc(txt)}”. Elige un botón para ponerlo en el mapa.</p>`:''}
  <p class="m">¿Dónde los dejas al final?</p><div class="encs">${chip('fin','',!o.fin,'↩ Donde salimos')}${['pm','pl','fe'].map(c=>chip('fin',c,o.fin===c,ENC[c].e+' '+ENC[c].n)).join('')}${pk('fin',o.fin==='ot','📍 '+(o.fin==='ot'?sum('fin'):'Otro lugar (restaurante, su casa…)'),'pin')}</div>`}
/* ---- ventana para elegir hotel o poner el pin ---- */
const HOT0={n:['Suites Turquesa','Hotel B Unique','Meliá Cozumel','Playa Azul','El Cozumeleño','The Westin','Zel Cozumel'],c:['Hotel Plaza Cozumel','Hotel Kiin','Luna Azul'],s:['Cozumel Palace','Casa del Mar','Presidente InterContinental','Occidental Grand','Dreams Cozumel Cape','Allegro Cozumel','Iberostar Waves']};
const PKV={isla:null,n:[85,75,80,60],c:[80,100,50,50],s:[20,120,110,110]};
let PK=null;
const hotG=n=>{const h=(S.hot||[]).find(x=>x.n.toLowerCase()===n.toLowerCase());return h&&gOk(h.g)?h.g:null};
function pkMapa(){
  const pin=PK.g?(()=>{const q=RT.gps2px(PK.g[0],PK.g[1]);return `<g><circle cx="${q[0]}" cy="${q[1]}" r="1.6" fill="#ff3d9a" opacity=".3"/><path d="M${q[0]} ${q[1]}c-1.8-2.4-2.7-3.8-2.7-5.2a2.7 2.7 0 0 1 5.4 0c0 1.4-.9 2.8-2.7 5.2z" fill="#ff3d9a" stroke="#fff" stroke-width=".5"/><circle cx="${q[0]}" cy="${q[1]-5.2}" r="1" fill="#fff"/></g>`})():'';
  return RT.mapa({view:PKV[PK.z]||undefined,lw:0,r:0,extra:[pin]})}
function lugarHTML(){
  const w=PK.w,tit=w==='enc'?'¿Dónde los recoges?':'¿Dónde los dejas?',chip=(a,v,on,t,x='')=>`<button class="chip ${on?'on':''}" data-a="${a}" data-v="${v}" ${x}>${t}</button>`;
  let h=`<div class="top"><span>${w==='enc'?'🏨':'📍'} ${tit}</span><button class="x" data-a="close" aria-label="Cerrar">✕</button></div>`;
  if(PK.mode==='lista'){
    const q=(PK.q||'').toLowerCase(),nom=PK.tab==='m'?(S.hot||[]).filter(x=>!Object.values(HOT0).flat().some(y=>y.toLowerCase()===x.n.toLowerCase())).map(x=>x.n):HOT0[PK.tab]||[];
    h+=`<div class="two" style="grid-template-columns:repeat(4,1fr)">${[['n','Norte'],['c','Centro'],['s','Sur'],['m','Mis lugares']].map(([k,t])=>chip('pktab',k,PK.tab===k,t,'style="padding:9px 4px;font-size:13px"')).join('')}</div>
    <div class="g2u">${nom.filter(n=>!q||n.toLowerCase().includes(q)).map(n=>`<button class="chip" style="text-align:left;padding:10px 12px;font-size:14px" data-a="pkhot" data-n="${esc(n)}">${esc(n)}<small style="display:block;opacity:.65;font-size:11px">${hotG(n)?'✓ ubicación guardada':'poner pin (1.ª vez)'}</small></button>`).join('')||'<p class="m">Nada aquí todavía.</p>'}</div>
    <button class="chip" style="text-align:left" data-a="pkotro">➕ Otro hotel, dirección o lugar</button>`}
  else{
    h+=`${PK.msg?`<p class="m ${PK.ok?'g':''}">${esc(PK.msg)}</p>`:''}
    <label>Dirección, coordenadas o liga de Google Maps / Earth<input data-p="txt" value="${esc(PK.txt||'')}" placeholder="Pega aquí lo que tengas"></label>
    <button class="chip on" data-a="pkbuscar">🔍 Buscar</button>
    <p class="m">O toca el mapa para poner el pin (toca otra vez para moverlo)</p>
    <div class="two" style="grid-template-columns:repeat(4,1fr)">${[['isla','Isla'],['n','Norte'],['c','Centro'],['s','Sur']].map(([k,t])=>chip('pkz',k,(PK.z||'isla')===k,t,'style="padding:8px 4px;font-size:13px"')).join('')}</div>
    <div class="pinmap">${pkMapa()}</div>
    <label>Nombre del lugar<input data-p="n" value="${esc(PK.n||'')}" placeholder="Hotel, restaurante o dirección"></label>
    ${w==='enc'?chip('pkmismo','',PK.mismo,(PK.mismo?'✓ ':'')+'Los dejo aquí mismo'):''}
    <div class="two"><button class="btn ghost" data-a="pkback">← Lista</button><button class="btn" data-a="pkusar">${w==='enc'&&!PK.mismo?'SIGUIENTE':'USAR ESTE LUGAR'}</button></div>`}
  return h}
function pkAbre(d){const o=d.k==='e'?sel():draft,w=d.w,ya=o[w+'G']&&((w==='enc'&&o.enc==='ho')||(w==='fin'&&o.fin==='ot'));
  const dir=d.m==='pin';PK={k:d.k,w,dir,mode:ya||dir?'pin':'lista',tab:'n',q:'',txt:'',n:ya?o[w+'N']||'':'',g:ya?o[w+'G']:null,z:'isla',msg:'',mismo:!(o.fin&&o.fin!==''),ok:false};if(w==='fin')PK.mismo=false;sheet='lugar'}
function pkBuscar(){
  const v=(PK.txt||'').trim();if(!v){PK.msg='Escribe o pega algo primero';return}
  const g=leeGPS(v);if(g){PK.g=g;PK.msg='✓ Ubicación leída';PK.ok=true;PK.z='isla';render();return}
  if(/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)/i.test(v)){PK.msg='Las ligas cortas no se pueden leer. Copia las coordenadas o pon el pin en el mapa.';PK.ok=false;return}
  PK.msg='Buscando…';PK.ok=false;render();
  fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=mx&viewbox=-87.05,20.62,-86.70,20.25&bounded=1&q='+encodeURIComponent(v)).then(r=>r.json()).then(j=>{
    const r=j&&j[0];if(r){PK.g=[+(+r.lat).toFixed(6),+(+r.lon).toFixed(6)];PK.msg='✓ Encontrado. Revisa el pin y ajústalo si hace falta.';PK.ok=true;if(!PK.n)PK.n=v.split(',')[0]}else{PK.msg='No encontré esa dirección. Pon el pin en el mapa.';PK.ok=false}render()}).catch(()=>{PK.msg='No pude buscar (sin señal). Pon el pin en el mapa.';PK.ok=false;render()})}
function pkUsar(){
  if(!PK.g){toast('Pon el pin en el mapa o busca la dirección');return false}
  if(!PK.n.trim()){toast('Ponle un nombre al lugar');return false}
  const o=PK.k==='e'?sel():draft,w=PK.w;S.hot=(S.hot||[]).filter(x=>x.n.toLowerCase()!==PK.n.trim().toLowerCase()).concat([{n:PK.n.trim(),g:PK.g}]);
  if(w==='enc'){o.enc='ho';o.encK=PK.dir?'dir':'hot';o.encN=PK.n.trim();o.encG=PK.g;encMeet(o);if(!isLive(o))RT.ordena(o);
    if(PK.mismo){o.fin='';o.finN='';o.finG=null;sheet=null;PK=null;return}
    PK=Object.assign({},PK,{w:'fin',mode:'lista',tab:'n',n:'',g:null,txt:'',msg:'',z:'isla',mismo:false});return}
  o.fin='ot';o.finN=PK.n.trim();o.finG=PK.g;sheet=null;PK=null}
function vLugar(){
  const d=LD,f=d.nueva||fotoDe(d.f),c=(k,l,ph='')=>`<label>${l}<input data-lg="${k}" value="${esc(d[k]??'')}" placeholder="${ph}"></label>`,area=(k,l)=>`<label>${l}<textarea rows="3" data-lg="${k}">${esc(d[k]||'')}</textarea></label>`;
  return `<div class="top"><span>${d.esNuevo?'Nuevo lugar':'Editar lugar'}</span><button class="x" data-a="go" data-v="${d.volver}" aria-label="Cerrar">✕</button></div>
  <label class="fotobox" ${f?`style="background-image:url('${f}')"`:''}><span>${f?'📷 Cambiar foto':'📷 Agregar foto'}</span><input type="file" accept="image/*" id="lugfoto" hidden></label>
  ${f?'<div class="two"><button class="btn ghost" data-a="crop">Encuadrar</button><button class="btn ghost" data-a="sinfoto">Quitar foto</button></div>':''}
  <div class="two">${c('e','Ícono (emoji)','📍')}<label>Minutos<input type="number" inputmode="numeric" min="5" data-lg="m" value="${esc(d.m)}"></label></div>
  ${c('n','Nombre en español')}${c('en','Nombre en inglés','Lo lee tu cliente')}
  ${area('d','Descripción en español')}${area('de','Descripción en inglés')}${c('tp','Consejo en español')}${c('tpe','Consejo en inglés')}
  ${ubicacionLugar(d)}
  <button class="chip ${d.sug?'on':''}" data-a="lugsug">${d.sug?'✓ Se lo sugieres al cliente':'No se sugiere al cliente'}</button>
  <button class="btn" data-a="lugsave">GUARDAR LUGAR</button>${d.esNuevo?'':'<button class="btn ghost pk" data-a="lugdel">🗑️ Quitar lugar</button>'}<div class="gap"></div>`;
}
function guardaLugares(){API.saveLug(limpio(LUG)).catch(()=>toast('No se pudo guardar el lugar'))}

// Ficha que ve el cliente al tocar una parada
function verFicha(id,en){const c=CAT[id];if(!c)return;const m=document.createElement('div');m.className='capver';
  const pinta=()=>{const f=fotoDe(c.f),d=en?(c.de||c.d):(c.d||c.de),tip=en?(c.tpe||c.tp):(c.tp||c.tpe);
    m.innerHTML=`<div class="ficha">${f?`<img src="${f}" alt="">`:`<div class="em">${esc(c.e||'📍')}</div>`}<div class="big">${esc(en?(c.en||c.n):c.n)}</div>${d?`<p>${esc(d)}</p>`:''}${tip?`<p class="m">💡 ${esc(tip)}</p>`:''}</div><button class="btn">${en?'CLOSE':'CERRAR'}</button>`;m.querySelector('button').onclick=()=>m.remove()};
  pinta();document.body.appendChild(m);if(c.f&&c.f.startsWith('fs:')&&!fotoDe(c.f))API.getFoto(c.f.slice(3)).then(u=>{FOTOS[c.f.slice(3)]=u;if(u&&m.isConnected)pinta()},()=>{})}
const ENVIADOR='https://cozumellow-avisos.kukulcan-84.workers.dev';
const AVISOS=[['chat','💬','Mensaje nuevo','Cuando tu cliente te escribe'],['parada','🗺️','Piden una parada','Para que aceptes o rechaces'],['tour','⏰','Tu tour empieza pronto','1 hora antes'],['salir','🚙','Hora de salir de la parada','Faltan 5 min'],['barco','🚢','Regreso al barco','30 min antes de tu hora límite']];
let PUSH={subs:[],off:[]},miSub='';
const puedeAvisos=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const activado=()=>puedeAvisos()&&Notification.permission==='granted'&&PUSH.subs.some(s=>s.endpoint===miSub);
function guardaPush(o){PUSH=Object.assign({},PUSH,o);API.savePush(o).catch(()=>toast('No se pudo guardar. Revisa la conexión'))}
async function activaAvisos(){
  if(!puedeAvisos()){toast('En iPhone, primero agrega la app a la pantalla de inicio');return}
  try{
    if(await Notification.requestPermission()!=='granted'){toast('No diste permiso para las notificaciones');return}
    const r=await(await fetch(ENVIADOR+'/clave')).json(),reg=await navigator.serviceWorker.ready;
    const key=Uint8Array.from(atob(r.key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    let s=await reg.pushManager.getSubscription();
    if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    const j=s.toJSON();miSub=j.endpoint;
    guardaPush({subs:[...PUSH.subs.filter(x=>x.endpoint!==miSub),{endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth}].slice(-4),prueba:Date.now()});
    toast('✓ En un minuto te llega un aviso de prueba');render();
  }catch(e){toast('No se pudo activar. Revisa la conexión')}
}
function vAvisos(){const on=activado();return topBar('Mis avisos')+`<p class="m">Te llegan aunque la app esté cerrada.</p>`+AVISOS.map(([k,i,t,s])=>row(i,`${t}<small>${s}</small>`,PUSH.off.includes(k)?'<b style="opacity:.6">○ No</b>':'<b style="color:#7dffb0">● Sí</b>',`data-a="avtipo" data-k="${k}"`)).join('')+`<button class="btn" data-a="avactivar">${on?'✓ ACTIVADOS · PROBAR':'ACTIVAR AVISOS'}</button><div class="sec">📍 CON LA APP ABIERTA</div>`+row('📍',`Avisos por GPS<small>Al llegar o salir de cada parada te pregunta si la marcas</small>`,gpsOn()?'<b style="color:#7dffb0">● Sí</b>':'<b style="opacity:.6">○ No</b>','data-a="gpstog"')+`<p class="m">Funciona con la app abierta en pantalla y el permiso de ubicación. Usa el pin de cada lugar (corrígelo en Mis lugares).</p>`}
/* ---------- selector de hora ---------- */
let reloj=null; // {w:'draft'|'enc', m: minutos desde medianoche}
const hora12=m=>`${Math.floor(m/60)%12||12}:${pad(m%60)}`,ampm=m=>m<720?'AM':'PM';
const btnHora=(w,v)=>`<button type="button" class="chip hbtn" data-a="hora" data-w="${w}" data-v="${v}">${toMin(v)==null?'Escoger hora':hora12(toMin(v))+' '+ampm(toMin(v))} 🕒</button>`;
function relojHTML(){
  const m=reloj.m,h=Math.floor(m/60),b=(txt,a,n,on)=>`<button type="button" class="chip${on?' on':''}" data-a="${a}" data-n="${n}">${txt}</button>`;
  return `<div class="relojbg"><div class="sheet reloj"><div class="top"><span>${reloj.t||'Hora de encuentro'}</span><button class="x" data-a="hno" aria-label="Cerrar">✕</button></div>
  <div class="rbig"><input class="rin" type="text" inputmode="numeric" maxlength="5" autocomplete="off" aria-label="Escribe la hora" value="${hora12(m)}"><span class="rap">${['AM','PM'].map(x=>`<button type="button" data-a="hapv" data-v="${x}" class="${ampm(m)===x?'on':''}">${x}</button>`).join('')}</span></div><p class="m c rtip">✎ Toca la hora para escribirla</p><p class="m">Hora</p><div class="g4">${[7,8,9,10,11,12,13,14,15,16,17,18].map(x=>b(`${x%12||12} ${x<12?'am':'pm'}`,'hh',x,x===h)).join('')}</div>
  <p class="m">Minutos</p><div class="g4">${[0,15,30,45].map(x=>b(':'+pad(x),'hm',x,x===m%60)).join('')}</div>
  <div class="g2">${b('−5 min','hmas',-5)}${b('+5 min','hmas',5)}</div><button class="btn" data-a="hok">LISTO</button></div></div>`;
}
function vDatos(){const d=S.datos||{};return topBar('Mis datos')+`<label>Mi WhatsApp<input type="tel" data-me="wa" value="${esc(d.wa||PERFIL.wa||'')}"></label><label>Mi correo<input type="email" data-me="mail" value="${esc(d.mail??PERFIL.mail)}"></label><p class="m">Lo que escribas aquí lo ve tu cliente en su liga.</p><button class="btn" data-a="go" data-v="dia">LISTO</button>`}
const QUIEN={yo:['🚙','Yo'],jrc:['🤝','Jeep Riders'],taxi:['🚕','Taxi']};
const quienDe=t=>isJ(t)?'jrc':isT(t)?'taxi':'yo';
const ESTADO={pendiente:'Pendiente',confirmado:'Confirmado',terminado:'Terminado',cancelado:'Cancelado'};
const estK=t=>isLive(t)?'curso':ESTADO[t.estado]?t.estado:'pendiente',ESTI={pendiente:'⏳ Pendiente',confirmado:'✅ Confirmado',curso:'🌴 En curso',terminado:'🏁 Terminado',cancelado:'✖ Cancelado'};
function listaTours(){
  const l=[...S.tours].sort((a,b)=>a.date<b.date?1:-1).filter(t=>(fq==='todos'||quienDe(t)===fq)&&(fe==='todos'||(fe==='term'?t.estado==='terminado':t.estado!=='terminado'&&t.estado!=='cancelado')));
  return `<div class="cuatro">${[['todos','📋','Todos'],...Object.entries(QUIEN).map(([k,v])=>[k,...v])].map(([k,i,n])=>`<button class="chip ${fq===k?'on':''}" data-a="fq" data-k="${k}"><i>${i}</i>${n}</button>`).join('')}</div>
  <div class="chips mid">${[['todos','Cualquiera'],['prox','Próximos'],['term','Terminados']].map(([k,n])=>`<button class="chip ${fe===k?'on':''}" data-a="fe" data-k="${k}">${n}</button>`).join('')}</div>
  ${l.map(t=>{const q=quienDe(t),m=startMin(t);return `<div class="li tl e-${estK(t)}" data-a="open" data-id="${t.id}"><div class="ic">${QUIEN[q][0]}</div><div class="gr">${esc(t.client||'Sin nombre')}<small>${short(t.date)}${m!=null?' · '+fromMin(m):''}</small><em class="est ${estK(t)}">${ESTI[estK(t)]}</em>${quienDe(t)==='yo'&&t.estado==='terminado'&&!t.pagado?' <em class="est cobrar">💰 Por cobrar</em>':''}${t.estado==='terminado'?(califDe(t)?` <em class="est star">${estrellas(califDe(t))}</em>`:' <em class="est nocal">Sin calificar</em>'):''} <em class="q ${q}">${QUIEN[q][1]}</em>${q==='taxi'?'':` <em class="q v">${veh(t)}</em>`}${t.civ&&q==='yo'?' <em class="q civ">Civitatis</em>':''}</div><button class="chip" data-a="editar" data-id="${t.id}" aria-label="Editar">✏️</button><button class="chip" data-a="borrar" data-id="${t.id}" aria-label="Borrar">🗑️</button></div>`}).join('')||'<p class="m c">No hay tours aquí.</p>'}`;
}
function vTodos(){return topBar('Mis tours')+listaTours()+(porBorrar?borrarHTML():'')}
function borrarHTML(){
  const t=tour(porBorrar);if(!t){porBorrar=null;return ''}
  return `<div class="shade" data-a="noborrar"></div><div class="modal"><div class="big">¿Borrar el tour de ${esc(t.client||'Sin nombre')}?</div><p class="m">${dayName(t.date,'es')}<br>Se borra para siempre, con sus ventas y su cierre, y su liga deja de abrir.</p><button class="btn" data-a="siborrar">🗑️ BORRAR</button><button class="btn ghost" data-a="noborrar">No, dejarlo</button></div>`;
}
const BONO_RES=100;
let CAP='';const CAPS={};
const resDe=(a,b)=>(S.resenas||[]).filter(r=>r.date>=a&&r.date<=b).length;
// La captura se achica antes de guardarla
document.addEventListener('change',e=>{if(e.target.id!=='capfile'||!e.target.files[0])return;const u=URL.createObjectURL(e.target.files[0]),im=new Image();
  im.onload=()=>{const k=Math.min(1,900/im.width,1800/im.height),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);CAP=c.toDataURL('image/jpeg',.72);URL.revokeObjectURL(u);const l=document.querySelector('#caplbl');if(l)l.firstChild.textContent='✓ Captura lista (toca para cambiarla)'};
  im.onerror=()=>toast('No pude abrir esa imagen');im.src=u});
function vResenas(){
  const l=S.resenas||[],dom=addDays(today(),-new Date().getDay()),sem=l.filter(r=>r.date>=dom).length;
  return topBar('Reseñas 5★')+`<div class="card c"><div class="m">ESTA SEMANA (dom a sáb)</div><div class="big">${sem} ⭐ = ${money(sem*BONO_RES,'MXN')}</div><div class="m">En total: ${l.length} ⭐ = ${money(l.length*BONO_RES,'MXN')}</div></div>
  <label>Nombre del cliente (opcional)<input id="resnom"></label><label>Fecha de la reseña<input type="date" id="resfecha" value="${today()}"></label>
  <label class="btn ghost" id="caplbl">${CAP?'✓ Captura lista (toca para cambiarla)':'🖼️ Agregar captura de TripAdvisor'}<input type="file" accept="image/*" id="capfile" hidden></label><button class="btn" data-a="resena">＋ ANOTAR RESEÑA 5★</button>
  ${[...l].reverse().map(r=>row('⭐',`${esc(r.n||'Sin nombre')}<small>${dayName(r.date,'es')}</small>`,`${r.cap?`<button class="chip" data-a="vercap" data-id="${r.id}" aria-label="Ver captura">🖼️</button>`:''}<button class="chip" data-a="quitares" data-id="${r.id}">✕</button>`)).join('')}`;
}
let BARCOS=null;
function cargaBarcos(){BARCOS='cargando';fetch(CRU_URL).then(r=>r.json()).then(j=>{BARCOS=j.fechas||{};BMETA={oh:j.oficial_hasta||''};if(V.v==='barcos'||V.v==='nuevo'||sheet==='encuentro'||sheet==='bdia')render()}).catch(()=>{BARCOS='error';if(V.v==='nuevo'||sheet==='encuentro'||sheet==='bdia')render();if(V.v==='barcos')app().innerHTML=topBar('Barcos')+'<div class="card c">No se pudo cargar la lista. Revisa tu señal y vuelve a entrar.</div>'})}
const delDia=date=>(BARCOS&&typeof BARCOS==='object'?BARCOS[date]||[]:[]).filter(x=>x[5]!=='c').sort((a,b)=>String(a[2]).localeCompare(String(b[2])));
function barcoCampo(o,k){
  if(!BARCOS)cargaBarcos();
  const escribir=`<input data-${k}="ship" value="${esc(o.ship)}" placeholder="Nombre del barco">`;
  if(BARCOS==='error')return `<label>Barco${escribir}</label>`;
  const l=delDia(o.date),esta=l.some(x=>x[0]===o.ship),sin=!o.ship&&o.p!=='cru',op=(v,txt,on)=>`<option value="${esc(v)}" ${on?'selected':''}>${esc(txt)}</option>`;
  const x=l.find(b=>b[0]===o.ship),txt=o.shipOtro?'✏️ Otro barco':o.ship?`🚢 ${esc(o.ship)}${x?`<small>${esc(muelleDe(x[4])||x[4]||'Muelle por confirmar')} · ${hhmm(x[2])||'--'} → ${hhmm(x[3])||'--'}</small>`:''}`:sin?'🏨 Sin barco (hotel o ferry)':BARCOS==='cargando'?'Cargando la lista…':'🚢 Elige el barco';
  return `<label>Barco</label><button type="button" class="chip bsel" data-a="bsel" data-k="${k}"><span>${txt}</span><b>✎</b></button>${o.shipOtro?`<label>Nombre del barco${escribir}</label>`:''}`;
}
/* ventana para elegir el barco, separada por muelle */
let bselK='d';
const ORDEN_M=['International Pier (SSA)','Punta Langosta','Puerta Maya'];
function barcosHTML(){
  const o=bselK==='e'?sel():draft,l=delDia(o.date),g={};
  l.forEach(x=>{const m=muelleDe(x[4])||x[4]||'Muelle por confirmar';(g[m]=g[m]||[]).push(x)});
  const ms=Object.keys(g).sort((a,b)=>(ORDEN_M.indexOf(a)+1||9)-(ORDEN_M.indexOf(b)+1||9));
  const lista=BARCOS==='cargando'?'<div class="card c">Cargando…</div>':BARCOS==='error'?'<div class="card c">No se pudo cargar la lista. Escríbelo con "Otro".</div>':ms.length?ms.map(m=>`<p class="m bmu">📍 ${esc(m)} <small>${g[m].length}</small></p>${g[m].map(x=>`<button class="li bbar ${o.ship===x[0]&&!o.shipOtro?'on':''}" data-a="bpon" data-v="${esc(x[0])}"><div class="gr">${esc(x[0])}<small>${esc(x[1]||'')}</small></div><span class="bh">${hhmm(x[2])||'--'}<i>→</i>${hhmm(x[3])||'--'}</span></button>`).join('')}`).join(''):'<div class="card c">No hay barcos en la lista para este día.</div>';
  return `<div class="shade" data-a="bcierra"></div><div class="sheet"><div class="top"><span>Barcos · ${esc(short(o.date))}</span><button class="x" data-a="bcierra" aria-label="Cerrar">✕</button></div><p class="m c">Llega → sale</p>${lista}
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
  const d=BDAY||S.day,top=`<div class="shade" data-a="close"></div><div class="sheet bsh"><div class="top"><span>🚢 Barcos del día</span><button class="x" data-a="close" aria-label="Cerrar">✕</button></div><div class="bnav"><button class="chip" data-a="bdn" data-n="-1" aria-label="Día anterior">◀</button><b>${esc(dayName(d,'es'))}</b><button class="chip" data-a="bdn" data-n="1" aria-label="Día siguiente">▶</button></div>`;
  if(BARCOS==='cargando'||!BARCOS)return top+'<div class="card c">Cargando…</div></div>';
  if(BARCOS==='error')return top+'<div class="card c">No se pudo cargar la lista. Revisa tu señal.</div><button class="btn ghost" data-a="breintenta">↻ Intentar otra vez</button></div>';
  const l=(BARCOS[d]||[]).slice().sort((a,b)=>String(a[2]).localeCompare(String(b[2])));
  if(!l.length)return top+'<div class="card c">No hay barcos en la lista para este día.</div></div>';
  const mi=x=>/^\d{4}$/.test(x||'')?+x.slice(0,2)*60+ +x.slice(2):null,F=m=>fromMin(((m%1440)+1440)%1440),g={};
  l.forEach(x=>{const k=muelleDe(x[4]);(g[k]=g[k]||[]).push(x)});
  const ks=Object.keys(g).sort((a,b)=>(a===''?9:ORDEN_M.indexOf(a)+1||8)-(b===''?9:ORDEN_M.indexOf(b)+1||8));
  const act=l.filter(x=>x[5]!=='c'),ar=act.map(x=>mi(x[2])).filter(x=>x!=null),sa=act.map(x=>mi(x[3])).filter(x=>x!=null);
  const of=BMETA.oh?(d<=BMETA.oh?'<em class="ok">✓ Oficial (APIQROO)</em>':'<em class="wa">⚠️ Horario estimado</em>'):'';
  let h=top+`<div class="bres"><em>${act.length} ${act.length===1?'barco':'barcos'}</em>${ks.map(k=>{const n=g[k].filter(x=>x[5]!=='c').length;return n?`<em>${BMU[k]?BMU[k][0]:'📍'} ${n}</em>`:''}).join('')}${ar.length&&sa.length?`<em>Primero ${F(Math.min(...ar))} · último sale ${F(Math.max(...sa))}</em>`:''}${of}</div>`;
  ks.forEach(k=>{const m=BMU[k]||['📍',k.toUpperCase()];h+=`<div class="bpu">${m[0]} ${esc(m[1])}<small>${g[k].length} ${g[k].length===1?'barco':'barcos'}</small></div>`;
    g[k].forEach(x=>{const c=x[5]==='c',a=mi(x[2]),s=mi(x[3]),ok=a!=null&&s!=null&&s>a,T=(i,n,v,cl='')=>`<div class="${cl}"><i>${i}</i>${n}<b>${v}</b></div>`;
      h+=`<div class="bsh1 ${c?'can':''}"><div class="n"><b>${esc(x[0])}</b><i>${c?'<span class="tag">✖ CANCELADO</span>':esc(x[1]||'')}</i></div>${c?'':`<div class="btl">${T('🛳️','Llega',a!=null?F(a):'--:--')}${T('⚓','Atraca',ok?F(a+15):'--:--',ok?'ap':'')}${T('🚶','Bajan',ok?F(a+30):'--:--',ok?'ap':'')}${T('⏰','A bordo',s!=null?F(s-60):'--:--','kb')}${T('🌅','Sale',s!=null?F(s):'--:--')}</div>${a!=null&&s!=null&&s<=a?'<p class="bwarn">⚠️ Horario por confirmar</p>':''}`}</div>`})});
  return h+`<p class="bnot">≈ calculado: atraca 15 min y bajan 30 min después de llegar · a bordo 1 h antes de salir${BMETA.oh?` · oficial hasta ${esc(short(BMETA.oh))}`:''}</p></div>`;
}
function vBarcos(){
  if(BARCOS==='error')BARCOS=null;
  if(!BARCOS)cargaBarcos();
  const nav=`<div class="chips mid"><button class="chip" data-a="bdia" data-n="-1">◀</button><span class="m">${dayName(S.day,'es')}</span><button class="chip" data-a="bdia" data-n="1">▶</button></div>`;
  if(BARCOS==='cargando')return topBar('Barcos del día')+nav+'<div class="card c">Cargando…</div>';
  const l=(BARCOS[S.day]||[]).filter(x=>x[5]!=='c').sort((a,b)=>String(a[2]).localeCompare(String(b[2])));
  return topBar('Barcos del día')+nav+(l.length?l.map(x=>row('🚢',`${esc(x[0])}<small>${esc(x[4]||'Muelle por confirmar')}</small>`,`${hhmm(x[2])||'--'}<br>${hhmm(x[3])||'--'}`)).join('')+'<p class="m c">Hora de llegada y de salida.</p>':'<div class="card c">No hay barcos en la lista para este día.</div>');
}
