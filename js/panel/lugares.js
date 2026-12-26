let LD=null;
function moverPin9(g){
 if(!LD)return;
 delete LD.verificadoGPS;LD.g=g;LD.pendiente9=true;LD.liga='';
 if(LD.id==='tq')LD.ranchoCoord1=true
}
function vistaPin9(d,p){
 if(d.z&&d.z!=='aqui')return PKV[d.z]||undefined;
 const c=d.centro9||(d.centro9=p.slice());
 return [c[0]-24,c[1]-18,48,36]
}
/* los lugares en el orden de la vuelta a la isla (sentido del reloj); los que no tienen ubicación van al final */
function lugOrden(){const k=c=>{const p=RT.posDe({id:c.id});return p?RT.enRuta(p).s:1e9};return LUG.map((c,i)=>[c,i]).sort((a,b)=>k(a[0])-k(b[0])||a[1]-b[1]).map(a=>a[0])}
// El buscador trabaja sobre la lista ya ordenada y autorizada para cada vista.
function listaLugares(items,titulo,accion,paradas=null,nuevo=false){
  const ruta=!accion,limite=items.length;
  const grupo=filas=>'<div class="'+(ruta?'rutaLista':'sqs')+'">'+filas.map(c=>{
    if(ruta)return c;
    const orden=paradas?paradas.findIndex(s=>s.id===c.id||s.actividad===c.id)+1:0;
    // Si está seleccionada, mostrar la duración planificada del tour, no la predeterminada del catálogo.
    const grupoActividad=orden&&paradas.filter(s=>s.actividad===c.id);
    const minutos=orden?(grupoActividad.length?grupoActividad.reduce((n,s)=>n+(+s.m||0),0):+paradas[orden-1].m):+c.m;
    return cuadro(orden?{...c,m:minutos}:c,orden>0,`data-a="${accion}" data-id="${esc(c.id)}"`,orden)}).join('')+(nuevo?cuadro({n:'Nuevo lugar',e:'＋'},false,'data-a="lugnuevo"'):'')+'</div>';
  return `<section class="lugLista">
    <p class="m">${titulo}</p>
    ${items.length>6?'<input type="search" placeholder="Buscar lugar" aria-label="Buscar lugar" autocomplete="off" data-busca-lugar>':''}
    <div role="status" class="lugEstado">${items.length?'':'No hay lugares disponibles.'}</div>
    ${grupo(items.slice(0,limite))}
    ${items.length>limite?`<details ${paradas&&V.masParadas?'open':''}><summary>Otros ${items.length-limite} lugares</summary>${grupo(items.slice(limite))}</details>`:''}
  </section>`
}
document.addEventListener('input',e=>{
  if(!e.target.matches?.('[data-busca-lugar]'))return;
  const lista=e.target.closest('.lugLista'),mas=lista.querySelector('details');
  const normalizar=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const q=normalizar(e.target.value.trim());
  if(mas){
    if(q&&!lista.classList.contains('filtrando'))mas.dataset.abierto=String(mas.open);
    mas.open=!!q||mas.dataset.abierto==='true';
  }
  lista.classList.toggle('filtrando',!!q);
  let encontrados=0;
  for(const boton of lista.querySelectorAll('button')){
    if(boton.dataset.a==='lugnuevo'){boton.hidden=false;continue}
    boton.hidden=!normalizar(boton.querySelector('.nm,.gr').textContent).includes(q);
    if(!boton.hidden)encontrados++;
  }
  lista.querySelector('.lugEstado').textContent=q?(encontrados?`Coincidencias · ${encontrados}`:'Sin coincidencias'):'';
});
function vLugares(){
  return topBar('Mis lugares')+`<div class="osList"><button class="osBtn" data-a="go" data-v="miruta">${guiaOS.tile('route','Mi ruta')}</button><button class="osBtn" data-a="llegadasGPS">${guiaOS.tile('pin','Llegadas GPS')}</button></div>${actividades.resumen()}${listaLugares(lugOrden(),'Toca un lugar para editarlo.','lugedit',null,true)}`;
}
function ubicacionLugar(d){
  const coords=d.g?.length===2?d.g:d.baseGPS||(d.id==='jd'?JADE47:d.id==='tq'?RANCHO_ALEJANDRA:null);
  const p=coords?RT.gps2px(...coords):RT.POS0[d.id],e=p?RT.enRuta(p):null;
  const vista=p?vistaPin9(d,p):null;
  const escala=(vista?.[2]||332)/200;
  const pin=p?`<g transform="translate(${p}) scale(${escala})"><circle r="5" fill="#ff5fc44d" stroke="#fff" stroke-width="1.25"/><circle r="2.3" fill="#ff3285" stroke="#341137" stroke-width=".7"/></g>`:'';
  return `<p class="m">Ubicación en el mapa</p><p class="m">Toca el mapa para mover el punto. Zoom lo centra. Guarda para aplicar el cambio.</p><div class="two" style="grid-template-columns:repeat(5,1fr)">${[['aqui','Zoom'],['isla','Isla'],['n','Norte'],['c','Centro'],['s','Sur']].map(([k,t])=>`<button class="chip ${(d.z||'aqui')===k?'on':''}" style="padding:8px 2px;font-size:14px;min-height:44px" data-a="lugz" data-v="${k}">${t}</button>`).join('')}</div>
  <div class="two" style="grid-template-columns:1fr"><button class="chip ${d.verLiga?'on':''}" data-a="luglink">🔗 Liga o coordenadas de Maps</button></div>
  ${d.verLiga?`<label>Liga de Google Maps o coordenadas<input data-lg="liga" value="${esc(d.liga||'')}" placeholder="https://www.google.com/maps/…@20.42,-86.97"></label><p class="m" id="ligahint">${d.liga&&!leeGPS(d.liga)?'⚠️ No pude leer esa liga. ':''}Las ligas cortas (maps.app.goo.gl) no se pueden leer. En Google Maps deja presionado el lugar: arriba salen las coordenadas; tócalas para copiarlas y pégalas aquí.</p>`:''}
  ${p?`<div class="mapc pinmap" data-pl="1">${RT.mapa({view:vista,sg9:d.id==='sg'?p:null,rancho9:d.id==='tq'?p:null,extra:[pin]})}</div><div class="card"><div class="m">${d.pendiente9?'CAMBIO SIN GUARDAR':d.g?'UBICACIÓN GUARDADA':'UBICACIÓN POR OMISIÓN'}</div>${coords?`<div class="big g" style="font-size:17px">${coords[0]}, ${coords[1]}</div>`:''}<div class="m">${d.id==='tq'?'Rancho Alejandra · acceso aproximado desde la Transversal<br>':''}≈ ${f1(e.s)} km del centro${e.d>.5?` · desvío ${f1(e.d)} km`:''}</div></div>`:'<p class="m">Sin ubicación: no saldrá en el mapa ni se calculará su manejo.</p>'}`}
function vMiRuta(){
  const L=RT.LOOP,v=RT.vuelta(),poly=`<polyline vector-effect="non-scaling-stroke" points="${L.concat([L[0]]).map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}" fill="none" stroke="#ff5fc4" stroke-width="2.6"/><polyline vector-effect="non-scaling-stroke" class="cm-flow" points="${L.concat([L[0]]).map(q=>q.join(',')).join(' ')}" fill="none" stroke="white" stroke-width="1.1" stroke-dasharray="1.4 5.6" stroke-linecap="round"/>`;
  const con=LUG.map(c=>{const p=RT.posDe({id:c.id});return p?{c,p,e:RT.enRuta(p)}:null}).filter(Boolean).sort((a,b)=>a.e.s-b.e.s);
  return `<div class="top"><span>🗺️ Mi ruta</span><button data-cierre type="button" class="x" data-a="go" data-v="lugares" aria-label="Cerrar">✕</button></div>
  <div class="card c"><p class="m">LA VUELTA A LA ISLA</p><div class="big g">${v.km} km · ≈ ${hm(v.min)}</div><p class="m">sin paradas, en sentido del reloj ↻</p></div>
  <div class="mapc">${RT.mapa({deco:true,extra:[poly],lugares:con})}</div>
  ${listaLugares(con.map(({c,e})=>`<button class="li cm-place" data-a="lugedit" data-id="${esc(c.id)}"><span class="ic">${esc(c.e||"📍")}</span><span class="gr">${esc(c.n)}</span><span class="g">km ${f1(e.s)}${e.d>.5?` <em>+${f1(e.d)}</em>`:''}</span> ›</button>`),'Tus lugares en orden · km desde el centro')}<div class="gap"></div>`}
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
  const nombre=c=>c==='pm'?'7-Eleven · Puerta Maya / SSA':ENC[c].n;
  return `<section class="encGrupo encRecogida"><h3>Punto de encuentro</h3><div class="encs">${['pm','pl','fe'].map(c=>chip('enc',c,o.enc===c,ENC[c].e+' '+nombre(c))).join('')}${pk('enc',hot,'🏨 '+(hot?sum('enc'):'Hotel'),'')}${pk('enc',dir,'📍 '+(dir?sum('enc'):'Otra dirección'),'pin')}</div>${txt?`<p class="m">Del mensaje: “${esc(txt)}”. Elige un botón para ponerlo en el mapa.</p>`:''}
  </section><section class="encGrupo encDestino"><h3>¿Dónde los dejas al final?</h3><div class="encs">${chip('fin','',!o.fin,'↩ Donde salimos')}${['pm','pl','fe'].map(c=>chip('fin',c,o.fin===c,ENC[c].e+' '+nombre(c))).join('')}${pk('fin',o.fin==='ot','📍 '+(o.fin==='ot'?sum('fin'):'Otro lugar (restaurante, su casa…)'),'pin')}</div></section>`}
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
  let h=`<div class="top"><span>${w==='enc'?'🏨':'📍'} ${tit}</span><button data-cierre type="button" class="x" data-a="close" aria-label="Cerrar">✕</button></div>`;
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
  const d=LD,f=d.nueva||fotoDe(d.f),c=(k,l,ph='')=>`<label>${l}<input data-lg="${k}" value="${esc(d[k]??'')}" placeholder="${ph}"></label>`,area=(k,l)=>`<label>${l}<textarea class="lugDescripcion" rows="6" data-lg="${k}">${esc(d[k]||'')}</textarea></label>`;
  return `<div class="top"><span>${d.esNuevo?'Nuevo lugar':'Editar lugar'}</span><button data-cierre type="button" class="x" data-a="go" data-v="${d.volver}" aria-label="Cerrar">✕</button></div>
  <input type="file" accept="image/*" id="lugfoto" hidden>
  ${f?`<button class="fotobox reubicar47" type="button" data-a="crop">
    ${fotoMarco47(d,f)||`<img src="${esc(f)}" alt="">`}<span>✥ Reubicar foto</span></button>
    <div class="two"><button type="button" class="btn ghost" data-a="elegirFoto47">Cambiar foto</button><button type="button" class="btn ghost" data-a="sinfoto">Quitar foto</button></div>`:
    `<button type="button" class="fotobox reubicar47" data-a="elegirFoto47"><span>📷 ${d.f?'Cambiar':'Agregar'} foto</span></button>`}
  <div class="two">${c('e','Ícono (emoji)','📍')}<label>${d.secuencia?.length?'Minutos totales':'Minutos'}<input type="number" inputmode="numeric" min="5" data-lg="m" ${d.secuencia?.length?'readonly aria-label="Total de minutos. Editar en Recorrido"':''} value="${esc(d.m)}"></label></div>
  ${c('n','Nombre en español')}${c('en','Nombre en inglés','Lo lee tu cliente')}
  ${area('d','Descripción en español')}${area('de','Descripción en inglés')}${c('tp','Consejo en español')}${c('tpe','Consejo en inglés')}
  ${actividades.editor(d)}
  ${ubicacionLugar(d)}
  <div id="controlGPS">${actividades.controlGPS(d)}</div>

  <button class="btn" data-a="lugsave">GUARDAR LUGAR</button>${d.id==='tq'?'<button class="chip" data-a="rancho9">Restablecer coordenadas de Rancho Alejandra</button>':''}${d.esNuevo?'':'<button class="btn ghost pk" data-a="lugdel">🗑️ Quitar lugar</button>'}<div class="gap"></div>`;
}
function guardaLugares(){API.saveLug(limpio(LUG)).catch(()=>toast('No se pudo guardar el lugar'))}

// Ficha que ve el cliente al tocar una parada
function verFicha(id,en){const c=CAT[id];if(!c)return;const m=document.createElement('div');m.className='capver';
  const pinta=()=>{const f=fotoDe(c.f),d=en?(c.de||c.d):(c.d||c.de),tip=en?(c.tpe||c.tp):(c.tp||c.tpe);
    m.innerHTML=`<div class="ficha">${f?fotoMarco47(c,f)||`<img src="${esc(f)}" alt="">`:`<div class="em">${esc(c.e||'📍')}</div>`}<div class="big">${esc(en?(c.en||c.n):c.n)}</div>${d?`<p>${esc(d)}</p>`:''}${tip?`<p class="m">💡 ${esc(tip)}</p>`:''}</div><button class="btn">${en?'CLOSE':'CERRAR'}</button>`;m.querySelector('button').onclick=()=>m.remove()};
  pinta();document.body.appendChild(m);if(c.f&&c.f.startsWith('fs:')&&!fotoDe(c.f))API.getFoto(c.f.slice(3)).then(u=>{FOTOS[c.f.slice(3)]=u;if(u&&m.isConnected)pinta()},()=>{})}
