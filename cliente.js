/* Ruta CozuMellow · Vista del cliente y despedida */
/* ---------- despedida y liga cerrada ---------- */
const instalada=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
/* abierta como app, o ya instalada desde este navegador (si la borra, el navegador vuelve a ofrecer instalarla) */
const yaInstalada=()=>{if(instalada())return true;try{return !window.__bip&&localStorage.getItem('tc-inst')==='1'}catch(e){return false}};
const iphone=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function quitarHTML(en){
  const L=(es,e)=>en?e:es,os=iphone()?'iPhone':'Android';
  const paso=(n,x)=>`<div class="paso"><div class="ic">${n}</div><div>${x}</div></div>`;
  return `<div class="shade" data-a="noquitar"></div><div class="modal" role="dialog"><div style="font-size:34px">👋</div><div class="big">${L('Quitar la app','Remove the app')}</div><div class="m">${L('Son 2 pasos en tu ','2 steps on your ')}${os}:</div>
  ${paso(1,L('En tu <b>pantalla de inicio</b>, mantén presionado el ícono <b>CozuMellow</b>','On your <b>home screen</b>, touch and hold the <b>CozuMellow</b> icon'))}
  ${paso(2,iphone()?L('Toca <b>Eliminar</b> y confirma','Tap <b>Remove</b> or <b>Delete</b> and confirm'):L('Toca <b>Desinstalar</b><br><span class="m">Si no sale, entra primero en ⓘ</span>','Tap <b>Uninstall</b><br><span class="m">If you don’t see it, tap ⓘ first</span>'))}
  <button class="btn" data-a="noquitar">${L('Entendido','Got it')}</button></div>`;
}
// Cabecera común, acciones públicas y guía. La liga vencida no necesita datos del tour.
function cmCabecera(en,tabs=true,pagina=clPage){
  const L=(es,e)=>en?e:es,icon=cmIcon;
  const t=tour(V.id),unread=t&&pagina!==2?Math.max(0,t.chat.filter(m=>m.de!=='c').length-vistos(t)):0;
  const nav=[L('Bienvenida','Welcome'),L('Mi Tour','My Tour'),L('Contacto','Contact')];
  return `<div class="cm-head cm-welcome">
    ${V.own?`<button class="chip back" data-a="go" data-v="dia">‹ Volver a mi panel</button>`:''}
    <div class="cm-brand">${tabs&&t&&jeep(t)?(pagina===0?'<span class="jrc-gracias">'+gracias(t,en)+'</span>':firma40()):marca38(t)}
    <button data-a="lang" aria-label="${L('Cambiar a inglés','Switch to Spanish')}"><b class="${en?'sel':''}">EN</b><b class="${en?'':'sel'}">ES</b></button></div>
    ${tabs?`<nav>${nav.map((n,i)=>`<button data-a="clp" data-i="${i}" ${i!==pagina?'':'aria-current="page"'}>${icon(['home','route','chat'][i])}${n}${i===2&&unread?'<em class="badgeCM">'+unread+'</em>':''}</button>`).join('')}</nav>`:''}
  </div>`;
}
function cmGuia(en,contacto=false){
 const titulo=contacto?(en?'Explore the reef':'Explora el arrecife'):(en?'Live the island like a local':'Vive la isla como local');
 const texto=contacto?(en?'Discover local wildlife, reefs and island history.':'Descubre la fauna, los arrecifes y la historia de Cozumel.'):(en?'Beaches, food, ferry and weather. Works offline.':'Playas, comida, ferri y clima. También sin conexión.');
 return `<a class="cm-sky cm-local guia39 ${contacto?'arrecife':'faro'}" target="_blank" rel="noopener" href="${GUIA}">
 <strong>${titulo}</strong><p>${texto}</p>
 <b>${en?'Open my free guide':'Abrir mi guía gratis'} ›</b></a>`
}
function cmResena(en,t){if(t&&isT(t))return '';
  return `<a class="trip" href="https://www.tripadvisor.${en?'com':'com.mx'}${TRIP}" target="_blank" rel="noopener"><span class="tbtn">${t&&jeep(t)?sello38:cmIcon('star')} ${en?'Leave a review on TripAdvisor':'Dejar reseña en TripAdvisor'}</span></a>`;
}
function cmCafe(en,t){if(externo(t))return '';
  return `<a class="btn ghost cafe coni" href="${CAFE}" target="_blank" rel="noopener">${ICB}${en?'Buy me a coffee':'Invítame un café'}</a>`;
}
const cmPalma='<div aria-hidden="true" class="cm-palm">🌴</div>';
function cmCaducada(en,t=memories?.marca){
  return `<div class="cm-brand">${marca38(t)}</div><section class="card c cm-ended">${cmPalma}
    <h1>${en?'Link closed':'Liga cerrada'}</h1>
    <p>${en?'Thanks for your visit.':'Gracias por tu visita.'}</p>
    ${CLIENTE?galleryCM(t,en):"<!--gallery-->"}${t?cmResena(en,t)+cmCafe(en,t):''}${guiaFinal(en)}
  </section>`;
}
function vFin(t,en,head){
  const L=(es,e)=>en?e:es,r=t.run,hecho=!!(r&&r.end)&&!t.cerrada;
  if(!hecho||closedCM(t)||V.own&&V.after)return (V.own?head+btnCM('after','Ver despedida'):'')+cmCaducada(en,t).replace('<!--gallery-->',galleryCM(t,en));
  const cv=califDe(t),ve=t.vence!=null?t.vence:venceDe(t),vence=ve?`<div class="vence" data-vence="${ve}" data-en="${en?1:0}"><div class="vk">⏳ ${L('ESTA LIGA CADUCA EN','THIS LINK EXPIRES IN')}</div><div class="vt">${faltaTxt(ve-Date.now(),en)}</div><div class="vs">${L('Déjame tu reseña antes de que se cierre 🙏','Leave me your review before it closes 🙏')}</div></div>`:'';
  const rs=cv?cv:(V.rsel||0),mt=V.mej||'';
  const rate=`<div class="card c rate"><div class="big">${L('¿Cómo estuvo tu día?','How was your day?')}</div><div class="stars${cv?' hecho':''}">${[1,2,3,4,5].map(n=>`<button ${cv?'disabled':'data-a="rate"'} data-n="${n}" class="${rs>=n?'on':''}" aria-label="${n}">★</button>`).join('')}</div>${cv?`<p class="m g">${L('¡Gracias por calificar!','Thanks for rating!')} 💛</p>`:`<p class="m">${rs?L('Toca la misma estrella para quitarla','Tap the same star to clear it'):L('Toca una estrella','Tap a star')}</p>${rs&&rs<=3?`<label>${L('¿Qué puedo mejorar? (opcional)','What can I improve? (optional)')}<textarea id="mejora" rows="3" maxlength="900" placeholder="${L('Me lo envías solo a mí','It goes only to me')}">${esc(mt)}</textarea></label>`:''}<button class="btn rsend" data-a="rsend" ${rs?'':'disabled'}>${L('Enviar calificación','Submit rating')}</button>`}</div>`;
  const trip=rate+vence+cmResena(en,t),cafe=cmCafe(en,t);
  const ver=V.own&&hecho?`<button class="chip back" data-a="after">${V.after?L('Ver la despedida','See the farewell'):L('Ver si la abre después','See it opened later')}</button>`:'';
  const stops=r.segs.filter(x=>x.k==='s'&&x.e);
  return head+ver+`<div class="hero cm-thanks"><div class="em">${jeep(t)?sello38:"🌅🚕"}</div><div class="big">${L('¡Gracias','Thank you')}, ${esc(first(t))}!</div><div>${L('Fue un gusto recorrer Cozumel contigo.','It was a pleasure exploring Cozumel with you.')}</div></div>
  <div class="card cm-summary"><div class="m">${L('TU DÍA','YOUR DAY')} · ${dayName(t.date,en?'en':'es')}</div><div class="big">⏱️ ${fmin(durOf(t))} ${L('juntos','together')}</div><div class="m">${clock(r.start)} – ${clock(r.end)} · ${stops.length} ${stops.length===1?L('parada','stop'):L('paradas','stops')}</div>
  ${stops.map(x=>`<div class="stop"><span>${CAT[x.id]?CAT[x.id].e:'📌'}</span><span class="gr">${esc(en&&CAT[x.id]?CAT[x.id].en:x.n)}</span><span class="m">${clock(x.s)} · ${fmin(elapsed(x))}</span></div>`).join('')}</div>
  <p class="c">${gracias(t,en)}</p>${trip}${galleryCM(t,en)}${cafe}${guiaFinal(en)}
  ${!V.own?chatCM(t,false,en):''}
  ${row(ICW,`${L('Mándame un WhatsApp','Send me a WhatsApp')}<small>${L('Comentarios, fotos o tu próximo tour','Comments, photos or your next tour')}</small>`,'›',`data-a="wa"`)}
  ${instalada()||V.own?`<button class="btn ghost" data-a="quitar">🗑️ ${L('Quitar la app','Remove the app')}</button>`:''}<p class="m c">${L('¡Buen viaje!','Safe travels!')} ⚓</p><div class="gap"></div>`;
}
/* ---------- vista del cliente ---------- */
/* crucero: hora de estar a bordo (30 min antes de que salga) en hora local y del barco */
function abordo(t,L){
  const d=t.p==='cru'&&toMin(t.dep||'');if(d==null||d===false)return '';const hb=barcoCli(t),ab=d-60;
  return `<div class="abordo"><span>🚢 <small>${L('A bordo','All aboard')}</small><b>≈ ${fromMin(ab)}</b>${hb?`<em>${fromMin(ab+hb*60)} ${L('crucero','ship')}</em>`:''}</span><span class="sale">${L('Sale','Departs')} ${fromMin(d)}</span></div>`;
}
/* cuánto del recorrido llevan (0..tramos): los tramos de manejo ya hechos más lo que va del actual */
function progDe(t,R){const r=t.run;if(!R.ok||!r)return null;const n=R.legs.length;if(r.end)return n;
  let p=r.segs.slice(0,r.cur).filter(x=>x.k==='d').length;const c=r.segs[r.cur];if(c&&c.k==='d'&&c.lim)p+=Math.max(0,Math.min(1,elapsed(c)/(c.lim*60000)));return Math.min(n,p)}
const kmFalta=(R,p)=>{const i=Math.min(R.legs.length-1,Math.floor(p));return R.legs.slice(i).reduce((x,l)=>x+l.km,0)-(p-i)*R.legs[i].km};
/* ¿cabe una parada más? el límite son 5 h (más el extra que acordaste tú, t.mas) */
function costoAgregar(t,c){const t2=Object.assign({},t,{stops:t.stops.concat([{id:c.id,n:c.n,m:+c.m||DUR}])});if(!isLive(t))RT.ordena(t2);return planMin(t2)-planMin(t)}
const cupoDe=t=>Math.max(0,MAXT+(+t.mas||0)-planMin(t));
function camino(t,en){
  const L=(es,e)=>en?e:es,r=t.run,fin=r&&r.end,cur=r&&!fin?curSeg(t):null,pd=cur?paradaDe(t):fin?t.stops.length:-1,n=t.stops.length,muchas=n>3;
  const punto=(ico,nombre,st)=>`<div class="pt ${st}"><i>${st==='pok'?'✓':ico}</i><span>${esc(nombre)}</span></div>`;
  const pts=t.stops.map((x,i)=>{const c=CAT[x.id]||{};return punto(c.e||'📌',en&&c.en?c.en:x.n,i<pd?'pok':i===pd?'pon':'')}).join('')+punto('🏁',L('Regreso','Back'),fin?'pok':cur&&pd>=n?'pon':'');
  const lleno=n?Math.max(0,Math.min(pd,n))/n*100:0,RR=RT.ruta(t),pg=progDe(t,RR);
  const ptsH=n?`<div class="rail40"><div class="pts" style="--n:${n+1}"><em><u style="width:${lleno}%"></u></em>${pts}</div></div>`:'';
  const live=cur&&cur.k==='s'?cur:null,place=live&&CAT[live.id],photo=place&&fotoDe(place.f);
  const spotlight=live?`<div class="cm-spot">${photo?`<img src="${esc(photo)}" alt="">`:''}<div><small>${L('Estás aquí','You are here')} · ${r.segs.slice(0,r.cur+1).filter(z=>z.k==='s').length} ${L('de','of')} ${n}</small><b>${esc(en&&place&&place.en?place.en:live.n)}</b></div></div>`:'';
  const cnow=`<div class="cnow"><span data-tm="foot"></span><b data-tm="falta"></b></div>`;
  /* el mapa va arriba; la tarjeta queda justo abajo y se pega arriba al deslizar (sin aparecer de golpe) */
  return `${RR.ok?`<div class="cmapa"><div class="mapc" data-tm="mapa">${RT.mapa({R:RR,vehiculo:isLive(t)?marcaVehiculo40(t):null,prog:pg,live:!!t.run,deco:true,arrows:true})}</div><button type="button" class="cmh" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M4 4l6 6m10-6-6 6m6 10-6-6M4 20l6-6"/></svg>${L('Ver mapa en pantalla completa','View full-screen map')}</button></div>${tarjeta40(t,en)}`:''}<i class="centi"></i>
   <div class="camino ${muchas?'muchas':''} ${RR.ok?'conmapa':''}" data-tm="box">${spotlight}<div class="cab"><div><small data-tm="head"></small><b class="tot" data-tm="cl"></b></div><div class="reg"><small>${L('REGRESO · HORA LOCAL','RETURN · LOCAL TIME')}</small><b data-tm="ret"></b>${barcoCli(t)?`<span class="retb">🚢 <b data-tm="retb" data-h="${barcoCli(t)}"></b> ${L('crucero','cruise ship')}</span>`:''}<div class="fx fxc"><div><span class="hlr">🕒 ${L('Ahora','Now')} <b data-tm="hl">${clock(Date.now())}</b></span>${barcoCli(t)?`<span class="hlr">🚢 <b data-tm="hb" data-h="${barcoCli(t)}">${clock(Date.now()+barcoCli(t)*36e5)}</b></span>`:''}</div></div></div></div>
   ${cnow}${ptsH}<div class="fx fxa"><div>${abordo(t,L)}${relojes(t,L,1)}</div></div></div>`;
}
// Bienvenida del cliente. Comparte datos y acciones con las otras pestañas.
function bienvenidaCM(t,en,L,hora,name){
  const icon=cmIcon;
  const step=etapa(t), keys=['mail','check','car','play','flag'], idx=en?2:1;
  const meet=t.meet[en?'en':'es']||t.meet.es||t.meet.en||'';
  const unread=t.chat.filter(m=>m.de!=='c').length>vistos(t);
  const saved=yaInstalada();
  return `<div class="cm-welcome" lang="${en?'en':'es'}">
    ${cmCabecera(en,true,0)}
    ${jeep(t)?`<header class="cm-sky jrc-noche">
      <span class="jrc-cielo" aria-hidden="true"></span>
      <h1>${L('¡Hola','Hi')}${name?', '+name:''}!</h1>
      <p>${esc(saludo38(t,en))}</p>
      <small lang="en">Powered by <b>CozuMellow</b></small>
    </header>`:`<header class="cm-sky"><h1>${L('¡Hola','Hi')}${name?', '+name:''}!</h1><p>${gracias(t,en)} ${esc(saludo38(t,en))}</p></header>`}
    ${avisoSaldo(t,en)}<section><div class="cm-state">${L('Estado del tour','Tour status')}<b>${ETAPAS[step-1][idx]}</b></div>
    <ol>${ETAPAS.map((s,i)=>`<li class="${i<step?'passed':''}" ${i+1===step?'aria-current="step"':''}><i>${icon(keys[i])}</i>${s[idx]}</li>`).join('')}</ol></section>
    <section class="cm-info"><b>${L('TU TOUR','YOUR TOUR')} · ${dayName(t.date,en?'en':'es')}</b>
    <div>${icon('pin')}<strong>${hora}</strong>${meet?`<span>${esc(meet)}</span>`:''}</div>
    ${t.ind?`<p>💡 ${esc(t.ind)}</p>`:''}
    <div>${icon('people')}<span>${[t.a+t.n+' '+L('personas','people'),esc(veh(t)),esc(t.ship)].filter(Boolean).join(' · ')}</span></div></section>
    <div class="cm-tools">
    <a href="${encUrl(t)}" target="_blank" rel="noopener">${icon('map')}${L('Punto de encuentro','Meeting point')}<small>Google Maps</small></a>
    <button data-a="clp" data-i="1">${icon('route')}${L('Itinerario','Itinerary')}<small>${L('Paradas y horarios','Stops & times')}</small></button>
    <button data-a="clp" data-i="2">${icon('chat')}${unread?`<em aria-label="${L('Mensaje nuevo','New message')}"></em>`:''}${L('Contáctame','Contact me')}<small>${chatNombre(t,en)}</small></button></div>
    <button class="cm-save" ${saved?'disabled':'data-a="install"'}>${icon(saved?'check':'phone')}${saved?L('Ya tienes la app instalada','App installed'):L('Guarda tu tour en tu celular','Save your tour on your phone')}${saved?'':'<b>›</b>'}</button>
    ${cmGuia(en)}
  </div>`;
}
function vCliente(pagina=clPage){
  const t=tour(V.id);if(!t){V={v:'dia'};return vDia()}
  const en=(clLang||t.lang)==='en',L=(es,e)=>en?e:es,name=esc((t.client||'').split(' ')[0]);
  const hora=startMin(t)!=null?fromMin(startMin(t)):'--:--';
  if(cerrada(t))return vFin(t,en,cmCabecera(en,false))+(quitar?quitarHTML(en):'');
  if(pagina===0)return bienvenidaCM(t,en,L,hora,name);
  let h=cmCabecera(en,true,pagina);
  if(pagina===1){
    h+=avisoSaldo(t,en);
    const r=t.run,s=r&&!r.end?curSeg(t):null,done=r?r.segs.filter(x=>x.k==='s'&&x.e).length:0;
    h+=`<div class="card cm-status">${jeep(t)?isla40():""}${pasos(t,en)}</div>`;
    h+=camino(t,en);
    h+=itinerario38(t,en,L);
    if(t.fotos)h+=galleryCM(t,en);
    if(sugeridas(t).length){const cupo=cupoDe(t),lim=MAXT+(+t.mas||0),f=c=>{const co=costoAgregar(t,c);return{c,co,ok:co<=cupo}};
      h+=`<div class="sec">✨ ${L('¿QUIERES AGREGAR ALGO?','WANT TO ADD SOMETHING?')}</div><div class="cupo">⏱️ ${L('Tu tour dura','Your tour is')} <b>≈ ${hm(planMin(t))}</b> ${L('de','of')} <b>${hm(lim)}</b> · ${cupo?L('caben','room for')+' <b>'+hm(cupo)+'</b>':L('ya no cabe nada más','nothing else fits')}</div><div class="sugs">`+sugeridas(t).map(f).map(({c,co,ok})=>{const fo=fotoDe(c.f),ya=(t.pedidos||[]).includes(c.id);return `<div class="sg ${ok||ya?'':'no'}"><span class="af" data-a="ficha" data-id="${c.id}" ${fo?`style="background-image:url('${fo}')"`:''}>${fo?'':esc(c.e||'📍')}</span><b>${esc(en?c.en:c.n)}</b>${ya?`<span class="m g">✓ ${L('Enviado','Sent')}</span>`:ok?`<button class="chip on" data-a="ask" data-id="${c.id}">＋ ${L('Pedir','Ask')}</button><span class="cost">+${hm(co)}</span>`:`<button class="chip" disabled>✕ ${L('No disponible','Not available')}</button><span class="why">${L('Suma ','Adds ')}${hm(co)}</span>`}</div>`}).join('')+`</div>`}
    return h;
  }

  return h+`<div class="cm-chat-title">${chatNombre(t,en)} <small>${jeep(t)?"Jeep Riders Cozumel Tours":empresa(t)}</small></div>
    ${chatCM(t,false,en)}
    <section class="cm-others">${jeep(t)?ola40:""}<small>${externo(t)?L('Reservaciones · Fernando','Bookings · Fernando'):L('Otras formas de contactarme','Other ways to reach me')}</small>
    <div class="two cm-contact"><a class="btn ghost coni" target="_blank" rel="noopener" href="${waHref(L('¡Hola Fernando!','Hi Fernando!'))}">${ICW}WhatsApp ↗</a><a class="btn ghost coni" href="mailto:${esc((S.datos||{}).mail||PERFIL.mail)}">${ICM}${L('Correo','Email')} ↗</a></div>
    ${cmGuia(en,true)}</section>`;
}
// La vista del guía y cada dispositivo del visitante mantienen lecturas independientes.
const lecturasCM=new Map();
const llaveLectura=t=>(V.own?'cm_preview_':'cm_visto_')+t.id;
function lecturaCM(k){
 let n=lecturasCM.get(k)||0;
 try{n=Math.max(n,Number(localStorage.getItem(k))||0)}catch{}
 return n
}
function leerCM(k,n){
 if(n<=lecturaCM(k))return;
 lecturasCM.set(k,n);try{localStorage.setItem(k,String(n))}catch{}
}
const vistos=t=>lecturaCM(llaveLectura(t));
const leidoPanel=t=>Math.max(t.leido||0,lecturaCM('cm_panel_'+t.id));
function registrarLectura(){
 if(document.hidden)return;
 if(V.v==='cliente'&&clPage===2&&!sheet){
  const t=tour(V.id);
  if(t&&!cerrada(t))leerCM(llaveLectura(t),t.chat.filter(m=>m.de!=='c').length)
 }else if(!CLIENTE&&sheet==='chat'){
  const t=sel();if(!t||!t.chat.length)return;
  leerCM('cm_panel_'+t.id,t.chat.length);
  if((t.leido||0)<t.chat.length){t.leido=t.chat.length;if(ready)save()}
 }
}
const thread=(t,me,en)=>t.chat.map((m,i)=>{const c=CALRE.exec(m.txt||'');const nt=c?(m.txt.split('\n').slice(1).join('\n').replace(/^💬\s*/,'').trim()):'';return (i&&new Date(t.chat[i-1].t).toDateString()===new Date(m.t).toDateString()?'':'<small class="cm-date">'+new Date(m.t).toLocaleDateString(en?'en-US':'es-MX',{month:'short',day:'numeric'})+'</small>')+(c?`<div class="msg cal ${m.de===me?'me':''}">${'⭐'.repeat(+c[1])}<br>${en?'Rated':'Calificó'} ${c[1]}/5${nt?`<div class="calt">“${esc(nt)}”</div>`:''}<small>${clock(m.t)}</small></div>`:`<div class="msg ${m.de===me?'me':''}">${m.de==='g'?'<b>'+esc(m.autor)+'</b><br>':m.de==='f'&&externo(t)?'<b>Fernando · '+(en?'Bookings':'Reservaciones')+'</b><br>':''}${esc(m.txt)}<small>${clock(m.t)}</small></div>`)}).join('');


function itinerario38(t,en,L){
 const r=t.run,s=r&&!r.end?curSeg(t):null,done=r?r.segs.filter(x=>x.k==='s'&&x.e).length:0;
 let h='';
    let at=t.run?toMin(clock(t.run.start)):startMin(t);
    h+=`<div class="sec">🗺️ ${L('TU ITINERARIO','YOUR ITINERARY')}</div>`+t.stops.map((x,i)=>{const here=s&&s.k==='s'&&i===done,c=CAT[x.id]||{},f=fotoDe(c.f),d=en?(c.de||c.d):(c.d||c.de),tip=en?(c.tpe||c.tp):(c.tp||c.tpe),m=+x.m||+c.m||0;
      if(at!=null)at+=legMin(t,i);const hh=at!=null?fromMin(at):'';if(at!=null)at+=m;
      const foto=f?`<img src="${esc(f)}" alt="" decoding="async" loading="${i?'lazy':'eager'}" draggable="false">`:'';
      const estado=i<done?`<b class="as">✓ ${L('Listo','Done')}</b>`:here?`<b class="as on">● ${L('Estás aquí','You are here')}</b>`:'';
      return `<button type="button" data-tema="${tema40(c,i)}" class="act ${i<done?'ya':''} ${here?'aqui':''}" ${CAT[x.id]?`data-a="ficha" data-id="${esc(x.id)}"`:''}>
        <span class="af${okImg(c.f)?'':' sin-foto'}">
          ${foto||esc(c.e||'📌')}<b class="an">${i+1}</b>${estado}
        </span>
        <span class="ab">
          ${s&&i===done+(s.k==='s'?1:0)?`<small>${L('Siguiente parada','Next stop')}</small>`:''}
          <b>${esc(en&&c.en?c.en:x.n)}</b>
          <small>${[hh&&'🕒 ≈ '+hh,m&&hm(m)].filter(Boolean).join(' · ')}</small>
          ${d?`<span class="ad">${esc(d)}</span>`:''}
          ${tip?`<span class="at">💡 ${esc(tip)}</span>`:''}
          ${ola40}
        </span>
      </button>`
    }).join('')+(t.stops.length?`<div class="act fin">${ola40}<span class="ab"><b>${esc(backLabel(t,en))}</b>${at!=null?`<small>🕒 ≈ ${fromMin(at+legMin(t,t.stops.length)+(+t.ajuste||0))}</small>`:''}</span></div>`:'')+`<p class="m c">${L('Horas aproximadas: pueden moverse un poco.','Approximate times: they may shift a little.')}</p>`;
 return h
}
