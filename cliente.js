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
function cmCabecera(en,tabs=true){
  const L=(es,e)=>en?e:es,icon=cmIcon;
  const nav=[L('Bienvenida','Welcome'),L('Mi Tour','My Tour'),L('Contacto','Contact')];
  return `<div class="cm-head cm-welcome">
    ${V.own?`<button class="chip back" data-a="go" data-v="dia">‹ Volver a mi panel</button>`:''}
    <div class="cm-brand">${cmLogo}
    <button data-a="lang" aria-label="${L('Cambiar a inglés','Switch to Spanish')}"><b class="${en?'sel':''}">EN</b><b class="${en?'':'sel'}">ES</b></button></div>
    ${tabs?`<nav>${nav.map((n,i)=>`<button data-a="clp" data-i="${i}" ${i!==clPage?'':'aria-current="page"'}>${icon(['home','route','chat'][i])}${n}</button>`).join('')}</nav>`:''}
  </div>`;
}
function cmGuia(en,k=''){
  const L=(es,e)=>en?e:es;
  return `<a class="cm-sky cm-local" target="_blank" rel="noopener" href="${GUIA}">
    ${k?`<small>${k}</small>`:''}
    <strong>${L('Vive la isla como local','Explore Cozumel like a local')}</strong>
    <p>${L('Playas, comida, mapas, ferris y clima. Mis consejos para recorrer la isla.','Beaches, food, maps, ferries and weather. My tips for exploring the island.')}</p>
    <b>${L('Abrir mi guía gratis','Open my free guide')} ›</b>
    <span>${L('100 % gratis · Sin registro ni anuncios','100% free · No sign-up or ads')}<br>${L('Ábrela una vez con internet y consúltala después sin señal.','Open it once online and use it later offline.')}</span>
  </a>`;
}
function cmResena(en){
  return `<a class="trip" href="https://www.tripadvisor.${en?'com':'com.mx'}${TRIP}" target="_blank" rel="noopener"><span class="tbtn">${cmIcon('star')} ${en?'Leave a review on TripAdvisor':'Dejar reseña en TripAdvisor'}</span></a>`;
}
function cmCafe(en){
  return `<a class="btn ghost cafe coni" href="${CAFE}" target="_blank" rel="noopener">${ICB}${en?'Buy me a coffee':'Invítame un café'}</a>`;
}
const cmPalma='<div aria-hidden="true" class="cm-palm">🌴</div>';
function cmCaducada(en){
  return `<div class="cm-brand">${cmLogo}</div><section class="card c cm-ended">${cmPalma}
    <h1>${en?'Link closed':'Liga cerrada'}</h1>
    <p>${en?'Thanks for your visit.':'Gracias por tu visita.'}</p>
    ${cmResena(en)}${cmCafe(en)}
  </section>`;
}
function vFin(t,en,head){
  const L=(es,e)=>en?e:es,r=t.run,hecho=!!(r&&r.end)&&!t.cerrada;
  if(!V.own&&V.bye===undefined){try{V.bye=!localStorage.getItem('cm_bye_'+t.id);if(hecho)localStorage.setItem('cm_bye_'+t.id,'1')}catch(e){V.bye=true}}
  const bye=hecho&&(V.own?!V.after:V.bye);
  const cv=califDe(t),ve=t.vence!=null?t.vence:venceDe(t),vence=ve?`<div class="vence" data-vence="${ve}" data-en="${en?1:0}"><div class="vk">⏳ ${L('ESTA LIGA CADUCA EN','THIS LINK EXPIRES IN')}</div><div class="vt">${faltaTxt(ve-Date.now(),en)}</div><div class="vs">${L('Déjame tu reseña antes de que se cierre 🙏','Leave me your review before it closes 🙏')}</div></div>`:'';
  const rs=cv?cv:(V.rsel||0),mt=V.mej||'';
  const rate=`<div class="card c rate"><div class="big">${L('¿Cómo estuvo tu día?','How was your day?')}</div><div class="stars${cv?' hecho':''}">${[1,2,3,4,5].map(n=>`<button ${cv?'disabled':'data-a="rate"'} data-n="${n}" class="${rs>=n?'on':''}" aria-label="${n}">★</button>`).join('')}</div>${cv?`<p class="m g">${L('¡Gracias por calificar!','Thanks for rating!')} 💛</p>`:`<p class="m">${rs?L('Toca la misma estrella para quitarla','Tap the same star to clear it'):L('Toca una estrella','Tap a star')}</p>${rs&&rs<=3?`<label>${L('¿Qué puedo mejorar? (opcional)','What can I improve? (optional)')}<textarea id="mejora" rows="3" maxlength="900" placeholder="${L('Me lo envías solo a mí','It goes only to me')}">${esc(mt)}</textarea></label>`:''}<button class="btn rsend" data-a="rsend" ${rs?'':'disabled'}>${L('Enviar calificación','Submit rating')}</button>`}</div>`;
  const trip=rate+vence+cmResena(en),cafe=cmCafe(en),guia=k=>cmGuia(en,k);
  const ver=V.own&&hecho?`<button class="chip back" data-a="after">${V.after?L('Ver la despedida','See the farewell'):L('Ver si la abre después','See it opened later')}</button>`:'';
  if(!bye)return head+ver+`<div class="card c cm-thanks">${cmPalma}<div class="big">${L('Este tour ya terminó','This tour has ended')}</div><p class="m">${L('Por tu privacidad, la liga se cerró.','For your privacy, this link is closed.')}<br><b>${L('Gracias por tu visita.<br>¡Te esperamos la próxima!','Thanks for your visit.<br>We hope to see you again!')}</b></p></div>${trip}${cafe}${guia(L('PARA TU PRÓXIMA VISITA','FOR YOUR NEXT VISIT'))}<a class="btn ghost coni" href="${waHref(L('¡Hola Fernando!','Hi Fernando!'))}" target="_blank" rel="noopener">${ICW}${L('Escríbeme','Message me')}</a><div class="gap"></div>`;
  const stops=r.segs.filter(x=>x.k==='s'&&x.e);
  return head+ver+`<div class="hero cm-thanks"><div class="em">🌅🚙🌴</div><div class="big">${L('¡Gracias','Thank you')}, ${esc(first(t))}!</div><div>${L('Fue un gusto recorrer Cozumel contigo.','It was a pleasure exploring Cozumel with you.')}</div></div>
  <div class="card cm-summary"><div class="m">${L('TU DÍA','YOUR DAY')} · ${dayName(t.date,en?'en':'es')}</div><div class="big">⏱️ ${fmin(durOf(t))} ${L('juntos','together')}</div><div class="m">${clock(r.start)} – ${clock(r.end)} · ${stops.length} ${stops.length===1?L('parada','stop'):L('paradas','stops')}</div>
  ${stops.map(x=>`<div class="stop"><span>${CAT[x.id]?CAT[x.id].e:'📌'}</span><span class="gr">${esc(en&&CAT[x.id]?CAT[x.id].en:x.n)}</span><span class="m">${clock(x.s)} · ${fmin(elapsed(x))}</span></div>`).join('')}</div>
  ${trip}${cafe}${guia(L('¿TE QUEDAS MÁS DÍAS?','STAYING A FEW MORE DAYS?'))}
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
function costoAgregar(t,c){const t2=Object.assign({},t,{stops:t.stops.concat([{id:c.id,n:c.n,m:+c.m||DUR}])});RT.ordena(t2);return planMin(t2)-planMin(t)}
const cupoDe=t=>Math.max(0,MAXT+(+t.mas||0)-planMin(t));
function camino(t,en){
  const L=(es,e)=>en?e:es,r=t.run,fin=r&&r.end,cur=r&&!fin?curSeg(t):null,pd=cur?paradaDe(t):fin?t.stops.length:-1,n=t.stops.length,muchas=n>3;
  const punto=(ico,nombre,st)=>`<div class="pt ${st}"><i>${st==='pok'?'✓':ico}</i><span>${esc(nombre)}</span></div>`;
  const pts=t.stops.map((x,i)=>{const c=CAT[x.id]||{};return punto(c.e||'📌',en&&c.en?c.en:x.n,i<pd?'pok':i===pd?'pon':'')}).join('')+punto('🏁',L('Regreso','Back'),fin?'pok':cur&&pd>=n?'pon':'');
  const lleno=n?Math.max(0,Math.min(pd,n))/n*100:0,RR=RT.ruta(t),pg=progDe(t,RR);
  const ptsH=n?`<div class="pts" style="--n:${n+1}"><em><u style="width:${lleno}%"></u></em>${pts}</div>`:'';
  const live=cur&&cur.k==='s'?cur:null,place=live&&CAT[live.id],photo=place&&fotoDe(place.f);
  const spotlight=live?`<div class="cm-spot">${photo?`<img src="${esc(photo)}" alt="">`:''}<div><small>${L('Estás aquí','You are here')} · ${r.segs.slice(0,r.cur+1).filter(z=>z.k==='s').length} ${L('de','of')} ${n}</small><b>${esc(en&&place&&place.en?place.en:live.n)}</b></div></div>`:'';
  const cnow=`<div class="cnow"><span data-tm="foot"></span><b data-tm="falta"></b></div>`;
  /* el mapa va arriba; la tarjeta queda justo abajo y se pega arriba al deslizar (sin aparecer de golpe) */
  return `${RR.ok?`<div class="cmapa"><div class="mapc" data-tm="mapa">${RT.mapa({R:RR,prog:pg,deco:true,arrows:false})}</div><div class="cmh">⤢ ${L('Toca el mapa para verlo en grande','Tap the map to see it full screen')}</div></div>`:''}<i class="centi"></i>
   <div class="camino ${muchas?'muchas':''} ${RR.ok?'conmapa':''}" data-tm="box">${spotlight}<div class="cab"><div><small data-tm="head"></small><b class="tot" data-tm="cl"></b></div><div class="reg"><small>${L('REGRESO · HORA LOCAL','RETURN · LOCAL TIME')}</small><b data-tm="ret"></b>${barcoCli(t)?`<span class="retb">🚢 <b data-tm="retb" data-h="${barcoCli(t)}"></b> ${L('crucero','cruise ship')}</span>`:''}<div class="fx fxc"><div><span class="hlr">🕒 ${L('Ahora','Now')} <b data-tm="hl">${clock(Date.now())}</b></span>${barcoCli(t)?`<span class="hlr">🚢 <b data-tm="hb" data-h="${barcoCli(t)}">${clock(Date.now()+barcoCli(t)*36e5)}</b></span>`:''}</div></div></div></div>
   ${cnow}${ptsH}<div class="fx fxa"><div>${abordo(t,L)}${relojes(t,L,1)}</div></div></div>`;
}
// Bienvenida del cliente. Comparte datos y acciones con las otras pestañas.
function bienvenidaCM(t,en,L,hora,name){
  const icon=cmIcon;
  const step=etapa(t), keys=['mail','check','car','play','flag'], idx=en?2:1;
  const meet=t.meet[en?'en':'es']||t.meet.es||t.meet.en||'';
  const unread=t.chat.filter(m=>m.de==='f').length>vistos(t);
  const saved=yaInstalada();
  return `<div class="cm-welcome" lang="${en?'en':'es'}">
    ${cmCabecera(en)}
    <header class="cm-sky"><h1>${L('¡Hola','Hi')}${name?', '+name:''}!</h1><p>${L('Soy Fernando, tu guía local en Cozumel.','I’m Fernando, your local guide in Cozumel.')}</p></header>
    <section><div class="cm-state">${L('Estado del tour','Tour status')}<b>${ETAPAS[step-1][idx]}</b></div>
    <ol>${ETAPAS.map((s,i)=>`<li class="${i<step?'passed':''}" ${i+1===step?'aria-current="step"':''}><i>${icon(keys[i])}</i>${s[idx]}</li>`).join('')}</ol></section>
    <section class="cm-info"><b>${L('TU TOUR','YOUR TOUR')} · ${dayName(t.date,en?'en':'es')}</b>
    <div>${icon('pin')}<strong>${hora}</strong>${meet?`<span>${esc(meet)}</span>`:''}</div>
    ${t.ind?`<p>💡 ${esc(t.ind)}</p>`:''}
    <div>${icon('people')}<span>${[t.a+t.n+' '+L('personas','people'),esc(veh(t)),esc(t.ship)].filter(Boolean).join(' · ')}</span></div></section>
    <div class="cm-tools">
    <a href="${encUrl(t)}" target="_blank" rel="noopener">${icon('map')}${L('Punto de encuentro','Meeting point')}<small>Google Maps</small></a>
    <button data-a="clp" data-i="1">${icon('route')}${L('Itinerario','Itinerary')}<small>${L('Paradas y horarios','Stops & times')}</small></button>
    <button data-a="clp" data-i="2">${icon('chat')}${unread?`<em aria-label="${L('Mensaje nuevo','New message')}"></em>`:''}${L('Contáctame','Contact me')}<small>${L('Chat con Fernando','Chat with Fernando')}</small></button></div>
    <button class="cm-save" ${saved?'disabled':'data-a="install"'}>${icon(saved?'check':'phone')}${saved?L('Ya tienes la app instalada','App installed'):L('Guarda tu tour en tu celular','Save your tour on your phone')}${saved?'':'<b>›</b>'}</button>
    ${cmGuia(en)}
  </div>`;
}
function vCliente(){
  const t=tour(V.id);if(!t){V={v:'dia'};return vDia()}
  const en=(clLang||t.lang)==='en',L=(es,e)=>en?e:es,name=esc((t.client||'').split(' ')[0]);
  const hora=startMin(t)!=null?fromMin(startMin(t)):'--:--';
  if(cerrada(t))return vFin(t,en,cmCabecera(en,false))+(quitar?quitarHTML(en):'');
  if(clPage===0)return bienvenidaCM(t,en,L,hora,name);
  let h=cmCabecera(en);
  if(clPage===1){
    const r=t.run,s=r&&!r.end?curSeg(t):null,done=r?r.segs.filter(x=>x.k==='s'&&x.e).length:0;
    if(!t.run)h+=`<div class="card">${pasos(t,en)}</div>`;
    h+=camino(t,en);
    let at=t.run?toMin(clock(t.run.start)):startMin(t);
    h+=`<div class="sec">🗺️ ${L('TU ITINERARIO','YOUR ITINERARY')}</div>`+t.stops.map((x,i)=>{const here=s&&s.k==='s'&&i===done,c=CAT[x.id]||{},f=fotoDe(c.f),d=en?(c.de||c.d):(c.d||c.de),tip=en?(c.tpe||c.tp):(c.tp||c.tpe),m=+x.m||+c.m||0;
      if(at!=null)at+=legMin(t,i);const hh=at!=null?fromMin(at):'';if(at!=null)at+=m;
      return `<button class="act ${i<done?'ya':''} ${here?'aqui':''}" ${CAT[x.id]?`data-a="ficha" data-id="${x.id}"`:''}><span class="af" ${f?`style="background-image:url('${f}')"`:''}>${f?'':esc(c.e||'📌')}<b class="an">${i+1}</b>${i<done?`<b class="as">✓ ${L('Listo','Done')}</b>`:here?`<b class="as on">● ${L('Estás aquí','You are here')}</b>`:''}</span><span class="ab">${s&&i===done+(s.k==='s'?1:0)?`<small>${L('Siguiente parada','Next stop')}</small>`:''}<b>${esc(en&&c.en?c.en:x.n)}</b><small>${hh?'🕒 ≈ '+hh+' · ':''}${m?hm(m):''}</small>${d?`<span class="ad">${esc(d)}</span>`:''}${tip?`<span class="at">💡 ${esc(tip)}</span>`:''}</span></button>`}).join('')+(t.stops.length?`<div class="act fin"><span class="ab"><b>${esc(backLabel(t,en))}</b>${at!=null?`<small>🕒 ≈ ${fromMin(at+legMin(t,t.stops.length)+(+t.ajuste||0))}</small>`:''}</span></div>`:'')+`<p class="m c">${L('Horas aproximadas: pueden moverse un poco.','Approximate times: they may shift a little.')}</p>`;
    if(!(r&&r.end)){const cupo=cupoDe(t),lim=MAXT+(+t.mas||0),f=c=>{const co=costoAgregar(t,c);return{c,co,ok:co<=cupo}};
      h+=`<div class="sec">✨ ${L('¿QUIERES AGREGAR ALGO?','WANT TO ADD SOMETHING?')}</div><div class="cupo">⏱️ ${L('Tu tour dura','Your tour is')} <b>≈ ${hm(planMin(t))}</b> ${L('de','of')} <b>${hm(lim)}</b> · ${cupo?L('caben','room for')+' <b>'+hm(cupo)+'</b>':L('ya no cabe nada más','nothing else fits')}</div><div class="sugs">`+LUG.filter(c=>c.sug&&!t.stops.some(x=>x.id===c.id)).map(f).map(({c,co,ok})=>{const fo=fotoDe(c.f),ya=(t.pedidos||[]).includes(c.id);return `<div class="sg ${ok||ya?'':'no'}"><span class="af" data-a="ficha" data-id="${c.id}" ${fo?`style="background-image:url('${fo}')"`:''}>${fo?'':esc(c.e||'📍')}</span><b>${esc(en?c.en:c.n)}</b>${ya?`<span class="m g">✓ ${L('Enviado','Sent')}</span>`:ok?`<button class="chip on" data-a="ask" data-id="${c.id}">＋ ${L('Pedir','Ask')}</button><span class="cost">+${hm(co)}</span>`:`<button class="chip" disabled>✕ ${L('No disponible','Not available')}</button><span class="why">${L('Suma ','Adds ')}${hm(co)}</span>`}</div>`}).join('')+`</div>`}
    return h;
  }
  if(!V.own)try{localStorage.setItem('cm_visto_'+t.id,t.chat.filter(m=>m.de==='f').length)}catch(e){}
  return h+`<section class="cm-profile">
    <div class="cm-cover" aria-hidden="true"></div><div class="cm-avatar" aria-hidden="true">F</div>
    <h1>Fernando</h1><p>${L('Tu guía local en Cozumel','Your local guide in Cozumel')}</p>
    <h2>${L('¡Hola','Hi')}${name?', '+name:''}!</h2><p>${L('¿En qué puedo ayudarte?','How can I help you?')}</p>
    </section>
    <div class="two cm-contact"><a class="btn ghost coni" target="_blank" rel="noopener" href="${waHref(L('¡Hola Fernando!','Hi Fernando!'))}">${ICW}WhatsApp ↗</a><a class="btn ghost coni" href="mailto:${esc((S.datos||{}).mail||PERFIL.mail)}">${ICM}${L('Correo','Email')} ↗</a></div>
    <div class="chatbox"><div class="chathead">${L('Chat con Fernando','Chat with Fernando')}<small>${L('Escribe aquí y toca Enviar','Type here and tap Send')}</small></div>
   <div class="hilo"><div class="msg hola"><b>Fernando 🚙</b>${L('¡Hola','Hi')}, ${name}! 👋 ${L('Soy Fernando. ¡Qué gusto tenerte por aquí! 🌴 Dime, ¿cómo te puedo ayudar? Estoy a tus órdenes 😎','I’m Fernando. So happy to have you here! 🌴 How can I help? Just ask, I’ve got you 😎')}</div>${thread(t,'c',en)}</div>
   <div class="chips mid"><input id="say" placeholder="${L('Escribe tu mensaje…','Type your message…')}"><button class="chip on" data-a="say" data-de="c">${L('Enviar','Send')} ➤</button></div></div>
   ${cmGuia(en)}`;
}
let animAt=0;
const glitter=()=>`<div class="glit" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="left:${(i*43+5)%96}%;--d:${5+i%3*3}px;animation-delay:-${(i*56)%90/10}s"></i>`).join('')}</div>`;
const vistos=t=>{try{return +localStorage.getItem('cm_visto_'+t.id)||0}catch(e){return 0}};
function hello(text){let i=0;return `<div class="big hi">${text.split(' ').map(w=>`<span class="w">${[...w].map(c=>`<span class="l" style="animation-delay:calc(${(.7+.06*i++).toFixed(2)}s - var(--el,0s))">${esc(c)}</span>`).join('')}</span>`).join(' ')}<span class="k k1">✨</span><span class="k k2">✨</span></div>`}
const thread=(t,me,en)=>t.chat.map(m=>{const c=CALRE.exec(m.txt||'');const nt=c?(m.txt.split('\n').slice(1).join('\n').replace(/^💬\s*/,'').trim()):'';return c?`<div class="msg cal ${m.de===me?'me':''}">${'⭐'.repeat(+c[1])}<br>${en?'Rated':'Calificó'} ${c[1]}/5${nt?`<div class="calt">“${esc(nt)}”</div>`:''}<small>${clock(m.t)}</small></div>`:`<div class="msg ${m.de===me?'me':''}">${esc(m.txt)}<small>${clock(m.t)}</small></div>`}).join('');

