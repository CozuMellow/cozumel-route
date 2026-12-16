/* Ruta CozuMellow · Puntos de encuentro, motor de rutas, mapas y mapa a pantalla completa */
/* ---------- Rutas: distancias, orden y mapa de Cozumel (OSM © colaboradores, ODbL; el mismo mapa de la guía) ---------- */
/* Puntos de encuentro más comunes (ubicación exacta tomada en Google Maps) */
const ENC={pm:{e:'🏪',n:'7-Eleven · Puerta Maya',g:[20.4774159,-86.9729957],es:'En el 7-Eleven, junto a la gasolinera Pemex, cerca de Puerta Maya',en:'At the 7-Eleven next to the Pemex gas station, near Puerta Maya'},
  pl:{e:'☕',n:'Faro y Starbucks · Punta Langosta',g:[20.5074805,-86.9552646],es:'En el faro junto al Starbucks, en el muelle de Punta Langosta',en:'At the lighthouse next to the Starbucks, at the Punta Langosta pier'},
  fe:{e:'🍴',n:'Esquina Palmeras · frente al ferry',g:[20.5111078,-86.9498167],es:'En la esquina del restaurante Palmeras, cruzando la calle de la terminal del ferry de pasajeros',en:'At the corner of the Palmeras restaurant, across the street from the passenger ferry terminal'}};
const gOk=g=>Array.isArray(g)&&g.length===2&&isFinite(g[0])&&isFinite(g[1]);
const encG=t=>t.enc==='ho'?(gOk(t.encG)?t.encG:null):(ENC[t.enc]?ENC[t.enc].g:null);
const finG=t=>t.fin==='ot'?(gOk(t.finG)?t.finG:null):(ENC[t.fin]?ENC[t.fin].g:null);
const finNom=(t,en)=>t.fin==='ot'?(t.finN||(en?'another place':'otro lugar')):(ENC[t.fin]?ENC[t.fin].n:'');
/* "Cómo llegar" del cliente: directo al punto de encuentro de su tour */
const encUrl=t=>{const g=encG(t);if(g)return `https://www.google.com/maps/dir/?api=1&destination=${g[0]},${g[1]}`;if(t.enc==='ho'&&t.encN)return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(t.encN+' Cozumel')}`;return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((t.pier||t.place||'Muelle')+' Cozumel')}`};
/* Mi ruta. Las coordenadas de los lugares y de la carretera permanecen fijas.
   Solo desplazamos las etiquetas. La separación depende de la escala del mapa. */
function posicionesRuta(lugares,ancho,separacion=33){
  const z=ancho/332, escala=z*(1+.23*(1-z)), margen=21*escala, paso=separacion*escala;
  const puntos=lugares.map(({p})=>p.slice());
  const limitar=q=>{
    q[0]=Math.min(336-margen,Math.max(4+margen,q[0]));
    q[1]=Math.min(378-margen,Math.max(34+margen,q[1]));
  };
  puntos.forEach(limitar);
  for(let vuelta=0;vuelta<90;vuelta++){
    let cambio=false;
    for(let i=0;i<puntos.length;i++)for(let j=0;j<i;j++){
      const a=puntos[i],b=puntos[j];
      let x=a[0]-b[0],y=a[1]-b[1];
      if(Math.abs(x)>=paso||Math.abs(y)>=paso)continue;
      const d=Math.hypot(x,y);
      if(d>=paso-.01*escala)continue;
      if(d<.0001){x=Math.cos(i*2.4+j);y=Math.sin(i*2.4+j)}
      else{x/=d;y/=d}
      const m=(paso-d)*.5;
      a[0]+=x*m;a[1]+=y*m;b[0]-=x*m;b[1]-=y*m;
      limitar(a);limitar(b);cambio=true
    }
    if(!cambio)break
  }
  return {puntos,escala}
}
function pinesRuta(lugares,ancho,capa){
  const {puntos,escala}=posicionesRuta(lugares,ancho);
  const lineas=[],marcas=[];
  lugares.forEach(({c,p},i)=>{
    const [x,y]=puntos[i];
    const guia=`M0 0L${(x-p[0])/escala} ${(y-p[1])/escala}`;
    const origen=`translate(${p[0]} ${p[1]}) scale(${escala})`;
    const destino=`translate(${x} ${y}) scale(${escala})`;
    if(capa){
      const linea=capa.children[i];
      linea.setAttribute('transform',origen);
      linea.children[0].setAttribute('d',guia);
      linea.children[1].setAttribute('d',guia);
      capa.children[lugares.length+i].setAttribute('transform',destino);
      return
    }
    lineas.push(`<g transform="${origen}"><path d="${guia}" stroke="#111637" stroke-width="2.5"/><path d="${guia}" stroke="#fff" stroke-width="1.2"/><circle r="1.9" fill="white" stroke="#331448" stroke-width=".7"/></g>`);
    marcas.push(`<g transform="${destino}"><title>${esc(c.n)}</title><path d="M0 18 Q-14 8 -14 0 A14 14 0 1 1 14 0 Q14 8 0 18" fill="#24153d" stroke="#ff65be" stroke-width="1.5"/><text y="5.4" text-anchor="middle" font-size="16">${esc(c.e||'📍')}</text></g>`)
  });
  return lineas.join('')+marcas.join('')
}
const MREG={};let MREGN=0;
const JADE47=[20.3578993,-86.9694964];
const RT=(()=>{
  if(typeof MAPA==='undefined')window.MAPA={isl:[],roads:['0,0 1,1'],av:''};
  const GT=[304,48.5,948.4141082924125,-1.9009600647557328,-81.27359574010681,-20.5927,0.9370993491224588];
  const gps2px=(la,lo)=>{const e=lo*GT[6]-GT[4],n=-la-GT[5];return[GT[0]+GT[2]*e-GT[3]*n,GT[1]+GT[3]*e+GT[2]*n]};
  const px2gps=(x,y)=>{const dx=x-GT[0],dy=y-GT[1],k=GT[2]*GT[2]+GT[3]*GT[3],e=(GT[2]*dx+GT[3]*dy)/k,n=(-GT[3]*dx+GT[2]*dy)/k;return[+(-(n+GT[5])).toFixed(6),+((e+GT[4])/GT[6]).toFixed(6)]};
  const KMPX=111.19/948.414,SPUR=1.1,LOOPKM=71;
  const PIERS={pm:[78.5,158.5],ssa:[82.5,153.5],pl:gps2px(...ENC.pl.g),fe:gps2px(...ENC.fe.g)};
  /* lugares de Arma tu tour (posición en píxeles del mapa; si das una ubicación en Mis lugares, esa manda) */
  const POS0={ct:[101.7,128.9],co:[103,126.5],sg:gps2px(20.50166,-86.8476),pm:[140,134.5],jd:gps2px(...JADE47),ced:[61.9,260.1],rb:[132.4,285.7],ps:[74.8,350.3],cm:[137.4,294.6],tq:gps2px(...RANCHO_ALEJANDRA),mz:[202.7,208.8],cl:[193.6,221.6],cr:[179.8,239.1],sm:[166.4,258.7],mi:[124.9,311.7],mo:[105.6,326.5],ch:[49.3,230.9],tg:[63.9,199.1],mb:[77.9,178.8],bf:[198.8,205.4],th:[122,214],sn:[61.8,185.1],bp:[66,172.5],ce:[188,226]};
  // Ejes de OSM ya proyectados en mapa.js (MAPA.av y roads). Sentido horario.
  // SICT Datos Viales Quintana Roo 2025, vías 32 y 19. Promedio de ambos
  // sentidos cuando hay dos aforos. Son controles puntuales, no un levantamiento.
  const aforo=(lat,lon)=>gps2px(lat,lon);
  const TOWN=[107.81,126.14];
  const transversal=[TOWN,[109.38,127.50],[112.27,130.03],[117.30,134.38],
    [118.71,135.58],[122.35,138.75],[126.48,142.32],[139.81,153.87],
    aforo(20.4805955,-86.9121995)];
  const costa=MAPA.roads[0].split(' ').map(s=>s.split(',').map(Number));
  const malecon=[[92.70,146],[94.03,143.6],[95.04,142.1],[99.55,134.37],
    [101.12,131.95],[102.72,129.79],[103.29,129.41],[105.17,128.63],
    [106.47,127.64],TOWN];
  const LOOP=[...transversal,...costa.slice(1,-1).flatMap(p=>{
    const [x,y]=p;
    if(x===100&&y===332.7)return [p,aforo(20.294386,-86.965919)];
    if(x===47.4&&y===267)return [p,aforo(20.362961,-87.018042),aforo(20.3852645,-87.018396)];
    if(x===77.6&&y===179.5)return [p,aforo(20.461140,-86.980546)];
    return [p]
  }),[88.18,154.29],...malecon];
  const LOOPS=(()=>{let s=0;return LOOP.map((p,i)=>(i&&(s+=Math.hypot(p[0]-LOOP[i-1][0],p[1]-LOOP[i-1][1])*KMPX),s))})();
  const F=LOOPKM/LOOPS[LOOPS.length-1]; /* el trazo simplificado se ajusta a ~71 km reales */
  function enRuta(p){let best=null;for(let i=1;i<LOOP.length;i++){const a=LOOP[i-1],b=LOOP[i],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2;t=t<0?0:t>1?1:t;const x=a[0]+t*dx,y=a[1]+t*dy,d=Math.hypot(p[0]-x,p[1]-y);if(!best||d<best.d)best={d,x,y,i,s:LOOPS[i-1]+Math.hypot(x-a[0],y-a[1])*KMPX}}return{s:best.s*F,d:best.d*KMPX*SPUR,x:best.x,y:best.y,i:best.i}}
  const enCiudad=(x,y)=>Math.hypot(x-TOWN[0],y-TOWN[1])*KMPX<5;
  /* km y minutos entre dos puntos: ciudad 40 km/h, carretera 70 km/h, desvíos a 30 km/h */
  function tramo(a,b,sent){const A=enRuta(a),B=enRuta(b);let ds=B.s-A.s,dir=ds>=0?1:-1;
    if(sent){dir=sent;ds=dir>0?(B.s-A.s+LOOPKM)%LOOPKM:(A.s-B.s+LOOPKM)%LOOPKM}else if(Math.abs(ds)>LOOPKM/2){dir=-dir;ds=LOOPKM-Math.abs(ds)}else ds=Math.abs(ds);
    let min=(A.d+B.d)/30*60,km=A.d+B.d;
    for(let k=0;k<ds;k+=.25){const w=Math.min(.25,ds-k),s=((A.s+dir*(k+w/2))%LOOPKM+LOOPKM)%LOOPKM;let i=1;while(i<LOOPS.length-1&&LOOPS[i]*F<s)i++;const q=LOOP[i];min+=w/(enCiudad(q[0],q[1])?40:70)*60;km+=w}
    return{km,min}}
  /* camino dibujado entre dos puntos, siguiendo la vuelta */
  function trazo(a,b,sent){const A=enRuta(a),B=enRuta(b);let dir=B.s>=A.s?1:-1,pts=[a,[A.x,A.y]];
    if(sent)dir=sent;else if(Math.abs(B.s-A.s)>LOOPKM/2)dir=-dir;
    let i=A.i,guard=0;const n=LOOP.length;
    // Si ambos caen en el mismo segmento, el sentido puede requerir cruzar el inicio.
    const rodeo=A.i===B.i&&dir*(B.s-A.s)<0&&Math.abs(B.s-A.s)<LOOPKM;
    if(dir>0){while((i!==B.i||rodeo&&!guard)&&guard++<n){pts.push(LOOP[i]);i=i+1>=n?1:i+1}}else{i=A.i-1;while((i!==B.i-1||rodeo&&!guard)&&guard++<n){pts.push(LOOP[i]);i=i-1<0?n-2:i-1}}
    pts.push([B.x,B.y],b);return pts}
  const posDe=x=>{const c=CAT[x.id];return c&&c.g&&c.g.length===2?gps2px(c.g[0],c.g[1]):(POS0[x.id]||null)};
  const inicio=t=>{const g=encG(t);if(g)return gps2px(g[0],g[1]);const p=t.pier||'';if(t.p==='cru')return /langosta/i.test(p)?PIERS.pl:/\bssa\b|internacional|international/i.test(p)?PIERS.ssa:PIERS.pm;return PIERS.fe};
  const llegada=t=>{const g=finG(t);return g?gps2px(g[0],g[1]):inicio(t)};
  // Acceso aproximado desde la Perimetral, a la altura de Alberto’s.
  // El sendero privado se representa como enlace, sin inventar curvas GPS.
  const entrada47=enRuta(gps2px(20.37192,-87.02381));
  const acceso47=[entrada47.x,entrada47.y];
  const ramal47=id=>id==='ced'||id==='jd';
  // INAH, lugares.inah.gob.mx/es/node/5381: acceso por el km 8 de la Transversal.
  // Referencia del sitio: OSM vía Mapcarta 34491442. Interior ilustrativo, sin traza GPS.
  const tramoSG=LOOPS.findIndex(d=>d*F>=8),aSG=LOOP[tramoSG-1],bSG=LOOP[tramoSG];
  const entradaSG=aSG.map((x,i)=>x+(bSG[i]-x)*(8/F-LOOPS[tramoSG-1])/(LOOPS[tramoSG]-LOOPS[tramoSG-1]));
  function caminoSG(fin){
    const [x,y]=entradaSG,dx=fin[0]-x,dy=fin[1]-y;
    return [entradaSG,...[[.14,-.025],[.28,-.027],[.43,.009],[.6,.012],[.71,-.015],[.86,-.012],[.94,.014]].map(([t,h])=>[x+dx*t-dy*h,y+dy*t+dx*h]),fin]
  }
  // Ramal orientativo de Rancho Alejandra. La misma polilínea sirve para el
  // fondo, el trayecto en ambos sentidos y la interpolación del vehículo.
  function accesoRancho(p){
    const {x,y}=enRuta(p),dx=p[0]-x,dy=p[1]-y;
    return [[x,y],...[ [.61,.035],[.69,-.055],[.91,-.055] ].map(([u,v])=>
      [x+dx*u-dy*v,y+dy*u+dx*v]),p]
  }
  function viaCedral47(a,b,ida,idb,s,ced){
    if(ida==='tq'||idb==='tq'){
      const sale=ida==='tq',entra=idb==='tq';
      if(sale&&entra)return {path:[a,b],km:0,min:0};
      const rama=accesoRancho(sale?a:b);
      const r=viaCedral47(sale?rama[0]:a,entra?rama[0]:b,sale?null:ida,entra?null:idb,s,ced);
      r.path=sale?rama.slice().reverse().concat(r.path.slice(1)):r.path.slice(0,-1).concat(rama);
      const km=pathLen(rama)*KMPX;
      r.km+=km;r.min+=Math.round(km*2);
      return r
    }
    if(ida==='sg'||idb==='sg'){
      const sale=ida==='sg',entra=idb==='sg';
      if(sale&&entra)return {path:[a,b],km:0,min:0};
      const r=viaCedral47(sale?entradaSG:a,entra?entradaSG:b,sale?null:ida,entra?null:idb,s,ced);
      const rama=caminoSG(sale?a:b),km=pathLen(rama)*KMPX;
      r.path=sale?rama.reverse().concat(r.path.slice(1)):r.path.slice(0,-1).concat(rama);
      r.km+=km;r.min+=Math.round(km*2);
      return r
    }
    const salir=ramal47(ida),entrar=ramal47(idb);
    const A=salir?acceso47:a,B=entrar?acceso47:b;
    let path,extra=0,r={km:0,min:0};
    if(salir&&entrar){
      path=[a,b];extra=pathLen(path)
    }else{
      path=trazo(A,B,s);r=tramo(A,B,s);
      if(salir||entrar){
        const id=salir?ida:idb,fin=salir?a:b;
        const rama=id==='jd'?[acceso47,ced,fin]:[acceso47,fin];
        extra=pathLen(rama);
        path=salir?rama.reverse().concat(path.slice(1)):path.concat(rama.slice(1))
      }
    }
    const km=extra*KMPX*SPUR;
    return {path:path.filter((q,j)=>!j||q[0]!==path[j-1][0]||q[1]!==path[j-1][1]),km:r.km+km,min:Math.round(r.min+km*2),
      inicioJade:ida==='jd',finJade:idb==='jd'}
  }
  /* lugar de cada parada contando desde la salida, en el sentido elegido; las que quedan casi en la salida van primero */
  const clave=(x,t)=>{const p=posDe(x);if(!p)return 0;const S=enRuta(inicio(t)).s,s=x.id==="sg"?8:ramal47(x.id)?entrada47.s:enRuta(p).s,k=t.rev?((S-s)%LOOPKM+LOOPKM)%LOOPKM:((s-S)%LOOPKM+LOOPKM)%LOOPKM;return k>LOOPKM-3?k-LOOPKM:k};
  /* acomoda las paradas según la vuelta (↻ normal, ↺ al revés); si las moviste a mano (t.man) se respeta */
  function ordena(t){if(!t.rt||t.man||t.stops.length<2||t.stops.some(x=>!posDe(x)))return;
    const o=t.stops.map((x,i)=>[x,i]).sort((a,b)=>clave(a[0],t)-clave(b[0],t)||a[1]-b[1]);t.stops.splice(0,t.stops.length,...o.map(a=>a[0]))}
  // Los tours anteriores conservan su criterio de regreso hasta que el guía elija.
  const vueltaCompleta=t=>t.vueltaCompleta??(!t.man&&!finG(t));
  const memo={};
  /* la ruta del tour: ok = hay mapa para todas las paradas; si no, se usan los minutos fijos de siempre */
  function ruta(t){
    if(!t||!t.rt||!t.stops||!t.stops.length)return{ok:false};
    const ps=t.stops.map(posDe);if(ps.some(p=>!p))return{ok:false};
    const ced=posDe({id:"ced"}),s0=inicio(t),s1=finG(t)?llegada(t):s0,key=JSON.stringify([ps,ced,s0,s1,t.rev,t.man,vueltaCompleta(t),t.stops.map(x=>x.id)]);if(memo[key])return memo[key];
    const pts=[s0].concat(ps,[s1]),sent=t.man?undefined:(t.rev?-1:1),legs=[],n=pts.length-1;
    for(let i=1;i<=n;i++){let s=i===1?undefined:sent;const a=pts[i-1],b=pts[i];
      if(i===1&&sent){const A=enRuta(a).s,B=t.stops[0].id==="sg"?8:ramal47(t.stops[0].id)?entrada47.s:enRuta(b).s,off=sent>0?((B-A)%LOOPKM+LOOPKM)%LOOPKM:((A-B)%LOOPKM+LOOPKM)%LOOPKM;s=off>LOOPKM-3?undefined:sent} /* si la 1.ª parada queda justo ahí, el camino corto */
      if(i===n)s=vueltaCompleta(t)?(t.rev?-1:1):undefined;
      const leg=viaCedral47(a,b,t.stops[i-2]?.id,t.stops[i-1]?.id,s,ced);if(leg.path.length===1)leg.path.push(b);legs.push(leg)}
    const r={ok:true,pts,ids:t.stops.map(x=>x.id),legs,km:legs.reduce((x,l)=>x+l.km,0),min:legs.reduce((x,l)=>x+l.min,0)};
    memo[key]=r;const ks=Object.keys(memo);if(ks.length>40)delete memo[ks[0]];return r}
  const pl=p=>p.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
  const pathLen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
  function cut(p,frac){const L=pathLen(p)*frac;let a=0,out=[p[0]];for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(a+d>=L){const t=d?(L-a)/d:0;out.push([p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]);return out}out.push(p[i]);a+=d}return out}
  /* flechitas que marcan hacia dónde va el recorrido */
  // Un recorte de mar abierto continúa bajo la ilustración al girar la isla.
  // Capa cartográfica en píxeles del fondo original. Las coordenadas de
  // navegación siguen en LOOP. Solo el dibujo necesita corregir la costa.
  function carreteras16(id){
    const sx=1182/320,sy=1330/360;
    const eje=LOOP.map(([x,y])=>[(x*sx-118),(y-20)*sy-345]);
    const litoral='M398 150L622 352 Q623 356 615 365 Q595 387 582 412 C563 434 556 427 531 474 Q521 491 504 507 C481 530 480 562 447 616 Q444 620 433 620 Q408 619 384 661 L340 726 Q326 748 296 757 Q280 760 262 792 Q256 804 244 806 Q208 805 198 792 L61 586 Q45 564 46 550 L48 461 Q55 436 71 391 L94 337 Q100 322 124 306 Q148 290 154 261 Q165 230 187 201 L196 176';
    const este='M621 349 Q632 352 626 364 L592 413 Q587 421 570 435 L538 483 Q531 495 514 511 L454 621 Q452 626 439 625 Q422 623 410 640 L348 730 Q334 756 300 763 Q287 765 268 800 Q262 811 248 812';
    return `<g pointer-events="none" transform="translate(0 20) scale(${1/sx} ${1/sy}) translate(118 345)" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <pattern id="selva16${id}" width="170" height="190" patternUnits="userSpaceOnUse">
          <use href="#isla${id}" transform="translate(-315 -619) scale(${sx} ${sy})"/>
        </pattern>
      </defs>
      <path d="${este}" stroke="#f8daa7" stroke-width="26"/>
      <g stroke="url(#selva16${id})">
        <path d="${litoral}" stroke-width="29"/>
        <path d="M623 344L613 336 M50 556 Q51 580 77 617L172 760 M62 449L89 362 Q102 333 122 319 Q145 304 158 277" stroke-width="21"/>
        <path d="M397 150L628 353 M44 572 Q49 585 68 615 L191 799 Q197 809 222 811" stroke-width="22"/>
        <path d="${este}" stroke-width="19"/>
        <path d="M336 106L396 147L480 218" stroke-width="23"/>
        <path d="M260 64L349 113" stroke-width="18"/>
        <path d="M255 65Q239 87 202 159L196 178" stroke-width="10"/>
      </g>
      <path d="M253 62L344 111L388 141 M398 150L411 136 M266 66l13 -16 M275 77l13 -16 M283 85l16 -20 M294 90l15 -19 M315 101l13 -16 M327 109l17 -23 M342 115l13 -20 M353 126l14 -13 M377 149l12 -11 M185 210L197 216 M204 165l9 3" stroke="#ecd9b5" stroke-width="2.5"/>
      <path d="M${pl(eje)}Z" stroke="#433223" stroke-opacity=".55" stroke-width="4.6"/>
      <path d="M${pl(eje)}Z" stroke="#f6e3bf" stroke-width="3"/>
    </g>`
  }
  function mar47(id){
    return `<defs>
    <image id="isla${id}" href="img/cliente/isla-arena.webp" width="320" height="360" preserveAspectRatio="none"/>
    <pattern id="agua${id}" width="136" height="136" patternUnits="userSpaceOnUse">
      <use href="#isla${id}" transform="translate(68 68)"/>
      <use href="#isla${id}" transform="translate(68 68) scale(-1 1)"/>
      <use href="#isla${id}" transform="translate(68 68) scale(1 -1)"/>
      <use href="#isla${id}" transform="translate(68 68) scale(-1 -1)"/>
    </pattern>
    <linearGradient id="bordeX${id}"><stop stop-color="black"/><stop offset=".106" stop-color="white"/><stop offset=".974" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
    <linearGradient id="bordeY${id}" x2="0" y2="1"><stop stop-color="black"/><stop offset=".069" stop-color="white"/><stop offset=".94" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
    <mask id="marX${id}"><rect width="320" height="360" fill="url(#bordeX${id})"/></mask>
    <mask id="marY${id}"><rect width="320" height="360" fill="url(#bordeY${id})"/></mask>
    </defs><rect x="-1400" y="-1400" width="3200" height="3200" fill="#03345e"/><rect x="-1400" y="-1400" width="3200" height="3200" opacity=".36" fill="url(#agua${id})"/>
    <g transform="translate(0 20)" mask="url(#marX${id})"><use href="#isla${id}" mask="url(#marY${id})"/></g>`
  }
  function flechas47(path,k){
    let largo=0;
    for(let i=1;i<path.length;i++)largo+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
    if(largo<5*k)return '';
    const n=Math.min(64,Math.max(1,Math.round(largo/(19*k)))),dur=largo/(8*k);
    return `<g class="cm-flow rumbo47" pointer-events="none" fill="white" stroke="#331a50" stroke-width=".44" style="--dur47:${dur}s;--via47:path('M${pl(path)}')">${Array.from({length:n},(_,j)=>`<g style="animation-delay:-${dur*(j+.5)/n}s"><path transform="scale(${k})" d="M-2 -1.6L.1 -1.6L2 0 .1 1.6H-2L-.2 0Z"/></g>`).join('')}</g>`
  }
  /* el mapa: o = {R:ruta, prog:0..legs (null = sin avance), view, deco, arrows, extra:[svg], lw, r, mk} */
  function advance(box,R,pg,real){
    if(!box||pg==null||!R.legs.length)return;
    const svg=box.querySelector('svg[data-mid]');
    if(!svg)return;
    const entry=MREG[svg.dataset.mid];
    if(entry)entry.prog=pg;
    if(box.id==='fmmap')document.querySelector('#fullmap .fm-dots')?.style.setProperty('--avance',100*pg/R.legs.length+'%');
    svg.querySelectorAll('[data-leg41]').forEach(el=>el.classList.toggle('activo41',+el.dataset.leg41===Math.floor(pg)));
    svg.querySelectorAll('.cm-leg').forEach((el,i)=>{
      const offset=String(1-Math.min(1,Math.max(0,pg-i)));
      if(el.style.strokeDashoffset!==offset)el.style.strokeDashoffset=offset;
    });
    svg.querySelectorAll('[data-stop]').forEach(el=>{
      const fill=tono48(+el.dataset.stop,R.legs.length);
      if(el.getAttribute('fill')!==fill)el.setAttribute('fill',fill);
    });
    const car=svg.querySelector('.cm-car'),i=Math.min(R.legs.length-1,Math.max(0,Math.floor(pg)));
    if(car){
      const q=real||cut(R.legs[i].path,Math.max(0,Math.min(1,pg-i))).at(-1);
      if(car.dataset?.k9)separar9(car,svg,q);
      car.style.transform='translate('+q[0]+'px,'+q[1]+'px)';
    }
  }
  function sanGervasio([x,y],o,k){
    // Reservar espacio para el pin sin mover la parada ni el camino.
    const cerca=([a,b])=>Math.hypot(a-x,b-y)<27*k;
    const pin=o.R?.pts?.some(cerca)||o.lugares?.some(l=>cerca(l.p));
    const escala=.25+.64*k;
    return `<g pointer-events="none" transform="translate(${x} ${y})"><g class="recto41">
      <g transform="translate(${pin?34*escala:0} 0) scale(${escala})">
        <title>San Gervasio</title>
        <ellipse rx="14" ry="2.2" fill="#133b39" opacity=".55"/>
        <g stroke="#49322b" stroke-width=".9" stroke-linejoin="round">
          <path fill="#dba96d" d="M-13 0v-3h3v-3h3v-3H7v3h3v3h3v3Z"/>
          <path fill="#ffedc1" d="M-7-9v-6H7v6Z M-8-15v-2h4v-1h5v1h7v2Z"/>
          <path fill="#49322b" d="M-2-9v-5h4v5Z"/>
          <path fill="#ffe1a0" d="M-4 0l2-9h4l2 9Z"/>
          <path fill="none" stroke-width=".65" d="M-10-3h20M-7-6H7M-5-15v6M5-15v6"/>
        </g>
      </g></g></g>`
  }
  // Punto fijo de la selva, independiente de la posición de los pines.
  function nombreIsla17(ancho){
    return `<g transform="translate(127 215)" pointer-events="none"><g class="recto41">
      <g data-nombre17 transform="scale(${.89*ancho/332})" style="transform-origin:0 0">
        <g style="transform:scale(var(--ajuste-nombre,1));transform-origin:0 0"><text y="5" text-anchor="middle" font-family="Georgia, 'Palatino Linotype', serif" font-weight="bold" font-style="italic" font-size="18" letter-spacing=".6" fill="#fff3cd" stroke="#123d34" stroke-width="2.8" stroke-linejoin="round" paint-order="stroke">Cozumel</text></g>
      </g></g></g>`
  }
  function mapa(o){
    const mid=o.full?'full':'m'+(++MREGN%40);
    if(!o.full)MREG[mid]=o;
    const R=o.R,v=o.view||[4,34,332,344];
    const k=Math.max(.14,Math.min(1,v[2]/332));
    const sg=o.sg9||posDe({id:'sg'});
    let vehiculo='',g=`<g class="mundo41">${mar47(mid)}${carreteras16(mid)}`;
    const pueblo=posDe({id:'ced'}),jade=posDe({id:'jd'});
    g+=faros8(k)+sanGervasio(sg,o,k)+(o.deco?nombreIsla17(v[2]):"");
    if(R&&R.ok){const prog=o.prog==null?0:o.prog,lw=4.6*k;
      const caminos=carriles41({legs:R.legs.map(l=>({path:sendero8(l.path,pueblo,jade)}))},k);
      caminos.forEach((total,i)=>{
        const from=0,to=total.length;
        const path=total.slice(from,to);
        if(path.length<2){g+='<g data-leg41="'+i+'"><path class="cm-leg" fill="none"/></g>';return}
        const t=Math.max(0,Math.min(1,prog-i)),p=pl(path);
        g+=`<g data-leg41="${i}" class="${o.live&&Math.floor(prog)===i?'activo41':''}">${degradado48(path,i,caminos.length,lw)}`;
        if(o.prog!=null)g+=`<polyline class="cm-leg" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:${1-t}" points="${p}" fill="none" stroke="#ffffff" opacity=".28" stroke-width="${lw}" stroke-linejoin="round"/>`;
        if(o.arrows||o.full||o.flow!==false)g+=flechas47(path,k);
        g+='</g>'
      });
      if(o.prog!=null){const i=Math.min(R.legs.length-1,Math.floor(o.prog)),t=Math.min(1,o.prog-i),c=cut(R.legs[i].path,t),q=c[c.length-1];vehiculo=o.vehiculo?coche40(o.vehiculo,k,o.posicion40||q):`<g class="cm-car" style="transform:translate(${q[0]}px,${q[1]}px)"><circle r="${9*k}" fill="#39ff9c" opacity=".25"/><text y="${5*k}" font-size="${(o.mk||13)*k}" text-anchor="middle">🚙</text></g>`}
      g+=gotas41(R,v,k,o.prog);
    }
    g+=vehiculo;
    (o.extra||[]).forEach(e=>g+=e);
    if(o.lugares)g+=`<g class="cm-pines">${pinesRuta(o.lugares,v[2])}</g>`;

    return `<svg viewBox="${v.join(' ')}" data-mid="${mid}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;${o.full?'height:100%':'border-radius:14px;background:#043661'}" role="img" aria-label="${V.v==='cliente'&&(clLang||tour(V.id)?.lang)==='en'?'Map of Cozumel':'Mapa de Cozumel'}">${g}</g>${o.full?'':`<text x="${v[0]+v[2]-3}" y="${v[1]+v[3]-3}" font-size="5.5" text-anchor="end" fill="#9fb4d6" opacity=".8">© OpenStreetMap</text>`}</svg>`}
  function vuelta(){let t=0;for(let k=0;k<LOOPKM;k+=.5){const s=k+.25;let i=1;while(i<LOOPS.length-1&&LOOPS[i]*F<s)i++;const q=LOOP[i];t+=.5/(enCiudad(q[0],q[1])?40:70)*60}return{km:LOOPKM,min:Math.round(t)}}
  return{vuelta,vueltaCompleta,gps2px,px2gps,enRuta,tramo,posDe,inicio,ordena,ruta,mapa,advance,LOOP,LOOPKM,F,enCiudad,POS0,KMPX,TOWN}
})();
/* coordenadas de una liga larga de Google Maps o escritas a mano ("20.42, -86.97") */
function leeGPS(t){try{t=decodeURIComponent(String(t||'').trim())}catch{return null}const ok=(a,o)=>Math.abs(a)<=90&&Math.abs(o)<=180&&a>19&&a<22&&o>-88&&o<-85?[+(+a).toFixed(7),+(+o).toFixed(7)]:null;
  for(const r of [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,/@(-?\d+\.\d+),(-?\d+\.\d+)/,/\/(?:search|place|dir)\/(-?\d+\.\d+),\+?(-?\d+\.\d+)/,/[?&](?:q|ll|query|destination|center)=(-?\d+\.\d+)[, ]+(-?\d+\.\d+)/,/^\s*(-?\d+\.\d+)\s*[, ]\s*(-?\d+\.\d+)\s*$/]){const m=t.match(r);if(m){const g=ok(+m[1],+m[2]);if(g)return g}}return null}
const f1=n=>(Math.round(n*10)/10).toString().replace(/\.0$/,'');
/* minutos de manejo del tramo i (0 = salida→1.ª parada, n = regreso): por distancia si hay ruta, si no los de siempre */
function legMin(t,i){const R=RT.ruta(t);return R.ok&&R.legs[i]?R.legs[i].min:(+t.drive||0)}
const manejoMin=t=>{const R=RT.ruta(t);return R.ok?R.min:(t.stops.length+1)*(+t.drive||0)};
const CRU_URL='https://raw.githubusercontent.com/CozuMellow/Cozumel-cruceros/main/cruceros.json';

/* ---- mapa a pantalla completa: zoom con dos dedos, arrastrar, tarjetas de paradas ---- */
let FZ=null;
function mapaFull(mid){
  const o=MREG[mid]||{},R=o.R&&o.R.ok?o.R:null,cli=V.v==='cliente',t=(cli||V.v==='equipo')?tour(V.id):(typeof sel==='function'?sel():null);
  const en=cli&&t&&(clLang||t.lang)==='en',L=(es,e)=>en?e:es,v0=(o.view||[4,34,332,344]).slice();
  clearTimeout(FZ?.cierre);clearTimeout(fzT);
  FZ={o,v0,v:v0.slice(),pts:new Map(),R,volver:FZ?.volver||document.activeElement};
  let el=document.getElementById('fullmap');if(!el){el=document.createElement('div');el.id='fullmap';el.className='fullmap';document.body.appendChild(el)}
  let tt=`🗺️ ${L('Cozumel','Cozumel')}`,sub=L('La vuelta a la isla','Around the island'),chips='';
  if(R&&t){const n=t.stops.length,man=R.legs.reduce((x,l)=>x+l.min,0);
    tt=L("Tu ruta","Your route");
    sub=`${n} ${L(n===1?'parada':'paradas',n===1?'stop':'stops')} · ${f1(R.km)} km · 🚙 ${hm(man)}${typeof planMin==='function'?` · ⏱️ ≈ ${hm(planMin(t))}`:''}`;
    const sal=t.enc==='ho'?(t.encN||L('Hotel','Hotel')):ENC[t.enc]?ENC[t.enc].n:(t.pier||L('Salida','Start'));
    const it=[{p:0,i:'⚓',n:L('Salida','Start'),d:esc(sal),c:'ini'}].concat(t.stops.map((x,i)=>{const c=CAT[x.id]||{};return{p:i+1,i:c.e||'📍',n:`${i+1}. ${esc(en&&c.en?c.en:x.n)}`,d:`⏱️ ${hm(+x.m||c.m||60)} · 🚙 ${f1(R.legs[i].km)} km`,c:''}}),[{p:R.pts.length-1,i:'🏁',n:esc(backLabel(t,en)),d:`🚙 ${f1(R.legs[R.legs.length-1].km)} km`,c:'fin'}]);
    FZ.it=it;FZ.sel=-1;FZ.hint=L('Toca un círculo o las flechas para ver cada parada','Tap a circle or the arrows to see each stop');
    chips=`${o.vehiculo&&t?tarjeta40(t,en,true):''}<div class="rail40"><div class="fm-dots"  style="--n:${it.length};--avance:${100*(o.prog||0)/(it.length-1)}%"><em></em>${it.map((x,k)=>`<button class="fmd ${x.c}" style="--colorRuta:${tono48(k,it.length-1)}" data-fz="${k}" aria-label="${x.n}"><i>${x.i}</i></button>`).join('')}</div>
     </div><div class="fm-card"><button class="fm-ar" data-fzs="-1" aria-label="${L('Anterior','Previous')}">‹</button><div class="fm-cc" id="fmcc"><small>${FZ.hint}</small></div><button class="fm-ar" data-fzs="1" aria-label="${L('Siguiente','Next')}">›</button></div>`}
  const sendero=[['jd','Jade'],['sg','San Gervasio']].filter(([id])=>o.lugares||R?.ids?.includes(id)).map(([,n])=>n).join(' / ');
  el.innerHTML=`<div class="fm-stage"><div class="escala47" aria-hidden="true"></div><div class="fm-map" id="fmmap">${RT.mapa(Object.assign({},o,{full:true,deco:true,arrows:true,view:FZ.v}))}</div></div>
   <section class="fm-bot" aria-label="${L('Controles del mapa','Map controls')}">
    <div class="fm-ctl">${rosa41(en)}<button data-z="+" aria-label="${L('Acercar','Zoom in')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><button data-z="-" aria-label="${L('Alejar','Zoom out')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><button class="isla" data-z="0" aria-label="${L('Toda la isla','Show entire island')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>${o.vehiculo&&isLive(t)?'<button type="button" class="seguirRuta" data-a="centrar40" aria-pressed="false">'+textoSeguir(en)+'</button>':''}</div>
    <button type="button" class="fm-tip" data-z="x">${L('Toca el mapa para cerrar','Tap the map to close')}</button>
    <div class="fm-info47">
      <div class="fm-tt"><b>${tt}</b><small>${sub}</small></div>

    </div>
    ${chips}
    <div class="credito47">${sendero?sendero+L(' · trazo aproximado',' · approximate trail'):''}<span>© OpenStreetMap</span></div>
   </section>`;
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tt);
  el.style.display='flex';el.querySelector('.fm-tip')?.focus({preventScroll:true});document.documentElement.classList.add('fmopen');fzEv();cmSync(el);norte41.orientar();escala47();if(o.vehiculo)relojRuta(document);syncHist()}
function escala47(){
  const bar=document.querySelector('#fullmap .escala47');
  const m=document.querySelector('#fmmap .mundo41')?.getScreenCTM?.();
  if(!FZ||!bar||!m)return;
  const px=Math.hypot(m.a,m.b)/RT.KMPX;
  if(!px||!Number.isFinite(px))return;
  const km=[20,10,5,2,1,.5,.2,.1,.05,.02,.01].find(d=>d*px<=76)||.01;
  bar.style.width=(km*px)+'px';bar.textContent=km>=1?km+' km':Math.round(km*1000)+' m'
}
addEventListener('resize',()=>{if(FZ)requestAnimationFrame(escala47)});
function fzSel(k){FZ.seguir=false;FZ.sel=k;const x=FZ.it[k],q=FZ.R.pts[x.p];if(q){const w=FZ.v0[2]/3.2,h=w*FZ.v0[3]/FZ.v0[2];fzSet([q[0]-w/2,q[1]-h/2,w,h],true)}
  const cc=document.getElementById('fmcc');if(cc)cc.innerHTML=`<i class="${x.c}">${x.i}</i><span><b>${x.n}</b><small>${x.d}</small></span>`;
  document.querySelectorAll('#fullmap .fmd').forEach((b,j)=>{b.classList.toggle('on',j===k);b.classList.toggle('ya',j<k);
    if(j===k){const rail=b.closest?.('.rail40');if(rail)rail.scrollTo({left:b.getBoundingClientRect().left-rail.getBoundingClientRect().left+rail.scrollLeft+(b.offsetWidth-rail.clientWidth)/2,behavior:'smooth'})}})}
/* nunca más lejos que "toda la isla" y la vista no se sale del área de la isla */
let ISBB=null;const islaBB=()=>ISBB||(ISBB=MAPA.isl.reduce((b,q)=>[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[0]),Math.max(b[3],q[1])],[1e9,1e9,-1e9,-1e9]));
function fzClamp(v){const v0=FZ.v0,w=Math.max(v0[2]/7,Math.min(v0[2],v[2])),h=w*v0[3]/v0[2],B=islaBB(),cl=(c,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,c));
  /* el centro de la vista se queda sobre la isla y la vista no se sale del área del mapa */
  let px=v[0]+v[2]/2,py=v[1]+v[3]/2;const P=MAPA.isl;
  /* si el centro cae en el mar, se acerca a la orilla más cercana (la isla nunca se pierde) */
  let dentro=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>py)!==(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])dentro=!dentro}
  if(!dentro&&P.length){let best=null;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;let t=((px-a[0])*dx+(py-a[1])*dy)/L;t=t<0?0:t>1?1:t;const x=a[0]+t*dx,y=a[1]+t*dy,d=(px-x)**2+(py-y)**2;if(!best||d<best[2])best=[x,y,d]}
    const m=Math.min(w,h)*.22,dd=Math.sqrt(best[2]);if(dd>m){px=best[0]+(px-best[0])*m/dd;py=best[1]+(py-best[1])*m/dd}}
  const cx=cl(px,v0[0]+w/2,v0[0]+v0[2]-w/2),cy=cl(py,v0[1]+h/2,v0[1]+v0[3]-h/2);return[cx-w/2,cy-h/2,w,h]}
function vista17(svg,v){
  svg.setAttribute('viewBox',v.join(' '));
  svg.querySelector('[data-nombre17]')?.setAttribute('transform','scale('+(.89*v[2]/332)+')');
}
function fzSet(v,redo){const ancho=FZ.v[2];FZ.v=fzClamp(v);const m=document.getElementById('fmmap');if(!m)return;
  requestAnimationFrame(escala47);
  if(FZ.o.lugares){
    const svg=m.querySelector('svg');if(!svg)return;
    vista17(svg,FZ.v);
    if(ancho!==FZ.v[2])pinesRuta(FZ.o.lugares,FZ.v[2],svg.querySelector('.cm-pines'));
    norte41.revisar();
    return
  }
  if(redo){m.innerHTML=RT.mapa(Object.assign({},FZ.o,{full:true,deco:true,arrows:true,view:FZ.v}));cmSync(m);norte41.orientar();if(FZ.o.vehiculo)relojRuta(document);return}
  const sv=m.querySelector('svg');if(sv)vista17(sv,FZ.v);norte41.revisar()}
let fzT=0;const fzLater=()=>{clearTimeout(fzT);fzT=setTimeout(()=>{if(FZ)fzSet(FZ.v,true)},180)};
function fzZoom(f,cx,cy){const v=FZ.v;if(cx==null){cx=v[0]+v[2]/2;cy=v[1]+v[3]/2}const w=v[2]/f,h=v[3]/f;fzSet([cx-(cx-v[0])/f,cy-(cy-v[1])/f,w,h]);fzLater()}
function fzUnit(){const m=document.getElementById('fmmap'),r=m.getBoundingClientRect(),v=FZ.v,u=Math.max(v[2]/r.width,v[3]/r.height);return{r,u,ox:(r.width-v[2]/u)/2,oy:(r.height-v[3]/u)/2}}
function fzPt(x,y){const{r,u,ox,oy}=fzUnit(),v=FZ.v;const [dx,dy]=norte41.vector((x-r.left-ox)*u-v[2]/2,(y-r.top-oy)*u-v[3]/2);return[v[0]+v[2]/2+dx,v[1]+v[3]/2+dy]}
function fzEv(){const m=document.getElementById('fmmap');if(!m)return;
  const sesion=FZ;
  let last=null,inicio=null,prevTap=null,giro=0,rotando=false;
  function cancelar(){clearTimeout(sesion.cierre);prevTap=null}
  function pellizco(){
    if(sesion.pts.size!==2)return null;
    const [a,b]=sesion.pts.values();
    return {ang:Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,d:Math.hypot(a[0]-b[0],a[1]-b[1]),c:[(a[0]+b[0])/2,(a[1]+b[1])/2]}
  }
  function tocar(e,pin){
    if(pin){cancelar();if(pin.classList?.contains('movil40')){info40();return}if(pin.hasAttribute('data-parada')&&FZ.it)fzSel(+pin.dataset.parada);return}
    const x=e.clientX,y=e.clientY;
    if(prevTap&&Date.now()-prevTap.t<330&&Math.hypot(x-prevTap.x,y-prevTap.y)<38){
      cancelar();fzZoom(2,...fzPt(x,y));return
    }
    prevTap={x,y,t:Date.now()};
    sesion.cierre=setTimeout(()=>{if(FZ===sesion&&!sesion.pts.size){cierraFull();syncHist()}},330)
  }
  m.addEventListener('pointerdown',e=>{if(FZ!==sesion||e.button!==0)return;
    clearTimeout(sesion.cierre);
    inicio=FZ.pts.size?null:{x:e.clientX,y:e.clientY,t:Date.now(),pin:e.target.closest('[data-parada],.cm-pines,.cm-car')};
    if(!inicio){cancelar();giro=0;rotando=false}
    m.setPointerCapture(e.pointerId);FZ.pts.set(e.pointerId,[e.clientX,e.clientY]);last=pellizco()});
  m.addEventListener('pointermove',e=>{if(FZ!==sesion||!FZ.pts.has(e.pointerId))return;
    if(inicio){
      if(Math.hypot(e.clientX-inicio.x,e.clientY-inicio.y)<8)return;
      inicio=null;cancelar()
    }
    if(FZ.seguir){FZ.manual=FZ.rumbo41||0;FZ.seguir=false;norte41.orientar()}const prev=FZ.pts.get(e.pointerId);FZ.pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(FZ.pts.size===1){const{u}=fzUnit(),v=FZ.v;const [dx,dy]=norte41.vector(e.clientX-prev[0],e.clientY-prev[1]);fzSet([v[0]-dx*u,v[1]-dy*u,v[2],v[3]])}
    else if(FZ.pts.size===2){
      const {d,c,ang}=pellizco();
      if(last&&d>0&&last.d>0){
        const v=FZ.v,p=fzPt(...last.c),u=fzUnit().u;
        const factor=Math.min(FZ.v0[2],Math.max(FZ.v0[2]/7,v[2]*last.d/d))/v[2];
        giro+=(ang-last.ang+540)%360-180;
        if(d>22&&(rotando||Math.abs(giro)>3)){rotando=true;norte41.girar(giro);giro=0}
        const destino=fzPt(...c),dx=(destino[0]-p[0])/u,dy=(destino[1]-p[1])/u;
        fzSet([p[0]-(p[0]-v[0]+dx*u)*factor,p[1]-(p[1]-v[1]+dy*u)*factor,v[2]*factor,v[3]*factor])
      }
      last={d,c,ang}}});
  const up=e=>{
    if(FZ!==sesion||!FZ.pts.delete(e.pointerId))return;
    last=pellizco();
    const p=inicio;inicio=null;
    if(!FZ.pts.size&&p&&e.type==='pointerup'&&Date.now()-p.t<450&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<8){
      tocar(e,p.pin)
    }else{cancelar();if(!FZ.pts.size)fzLater()}
  };
  for(const evento of ['pointerup','pointercancel','lostpointercapture'])m.addEventListener(evento,up);
  m.addEventListener('wheel',e=>{
    if(FZ!==sesion)return;
    e.preventDefault();cancelar();inicio=null;
    fzZoom(e.deltaY<0?1.25:.8,...fzPt(e.clientX,e.clientY))
  },{passive:false});
  document.getElementById('fullmap').onpointerdown=e=>{
    if(!m.contains(e.target)){cancelar();inicio=null}
  }
}
