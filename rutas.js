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
  lugares=lugares.map(l=>l.c.id==='sg'?{...l,p:RT.punto26(l.p)}:l);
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
  const POS0={ct:[101.7,128.9],co:[103,126.5],sg:gps2px(20.50166,-86.8476),pm:[140,134.5],jd:gps2px(...JADE47),ced:gps2px(20.36761,-86.99353),rb:[132.4,285.7],ps:[74.8,350.3],cm:[137.4,294.6],tq:gps2px(...RANCHO_ALEJANDRA),mz:[202.7,208.8],cl:[193.6,221.6],cr:[179.8,239.1],sm:[166.4,258.7],mi:[124.9,311.7],mo:[105.6,326.5],ch:[49.3,230.9],tg:[63.9,199.1],mb:[77.9,178.8],bf:[198.8,205.4],th:[122,214],sn:[61.8,185.1],bp:[66,172.5],ce:[188,226]};
  // El Cedral predeterminado, OSM vía Mapcarta 19824150. posDe conserva el GPS del guía.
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
    const cerrados=(t.run?.segs||[]).slice(0,t.run?.cur||0).filter(x=>x.k==='d');
    const ced=posDe({id:"ced"}),s0=inicio(t),s1=finG(t)?llegada(t):s0,key=JSON.stringify([cerrados.map(x=>[x.to,x.plan]),ps,ced,s0,s1,t.rev,t.man,vueltaCompleta(t),t.stops.map(x=>x.id)]);if(memo[key])return memo[key];
    const pts=[s0].concat(ps,[s1]),sent=t.man?undefined:(t.rev?-1:1),legs=[],n=pts.length-1;
    for(let i=1;i<=n;i++){let s=i===1?undefined:sent;const a=pts[i-1],b=pts[i];
      if(i===1&&sent){const A=enRuta(a).s,B=t.stops[0].id==="sg"?8:ramal47(t.stops[0].id)?entrada47.s:enRuta(b).s,off=sent>0?((B-A)%LOOPKM+LOOPKM)%LOOPKM:((A-B)%LOOPKM+LOOPKM)%LOOPKM;s=off>LOOPKM-3?undefined:sent} /* si la 1.ª parada queda justo ahí, el camino corto */
      if(i===n)s=vueltaCompleta(t)?(t.rev?-1:1):undefined;
      // Cuando se añade una parada fuera del orden automático durante la
      // jornada, no forzar otra vuelta para volver a una parada anterior.
      if(sent&&i>1&&i<n&&clave(t.stops[i-1],t)<clave(t.stops[i-2],t))s=undefined;
      const calcular=dir=>viaCedral47(a,b,t.stops[i-2]?.id,t.stops[i-1]?.id,dir,ced);
      let leg=calcular(s);
      // Al pasar a orden manual puede cambiar el sentido por defecto.
      // Conservar el sentido compatible con la duración original del
      // tramo cerrado. No usar el tiempo real, que incluye demoras.
      const previo=cerrados[i-1];
      if(previo&&previo.to===t.stops[i-1]?.id&&previo.plan!==leg.min){
        for(const dir of [1,-1]){
          const candidato=calcular(dir);
          if(candidato.min===previo.plan){leg=candidato;break}
        }
      }
      if(leg.path.length===1)leg.path.push(b);legs.push(leg)}
    const r={ok:true,pts,ids:t.stops.map(x=>x.id),legs,km:legs.reduce((x,l)=>x+l.km,0),min:legs.reduce((x,l)=>x+l.min,0)};
    memo[key]=r;const ks=Object.keys(memo);if(ks.length>40)delete memo[ks[0]];return r}
  const pl=p=>p.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
  const pathLen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
  function cut(p,frac){const L=pathLen(p)*frac;let a=0,out=[p[0]];for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(a+d>=L){const t=d?(L-a)/d:0;out.push([p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]);return out}out.push(p[i]);a+=d}return out}
  // Los senderos son ilustrativos. El cálculo del recorrido solo usa LOOP.
  const giro24=[104.7,123.55];
  const esMuelle24=([x,y])=>Math.hypot(x-TOWN[0],y-TOWN[1])<.2;
  // La vía de fondo, ambos sentidos del tour y el vehículo usan los mismos vértices.
  let ultimoSG24;
  function viaSG24(){
    const finSG24=posDe({id:'sg'});
    const [sx24,sy24]=finSG24;
    if(ultimoSG24?.x===sx24&&ultimoSG24.y===sy24)return ultimoSG24;
    // El ramal ilustrado conserva sus curvas, alineado al punto real de llegada.
    const [x,y]=entradaSG,dx=sx24-x,dy=sy24-y,k=24**2+737**2;
    const c=(24*dx-737*dy)/k,s=(737*dx+24*dy)/k;
    const puntos=[entradaSG,...[[54.5,-332],[109,-664],[109,-671],[104,-675],[80,-679],[74,-682],[49,-720]]
      .map(([u,v])=>[x+c*u-s*v,y+s*u+c*v]),finSG24];
    const trazo=new Map(caminoSG(finSG24).map((p,i)=>[p.join(','),puntos[i]]));
    return ultimoSG24={x:sx24,y:sy24,puntos,trazo}
  }
  const costaDibujo22=[
    [77.6,179.5],[76.7,174.2],[77.1,170.2],[79.6,166.4],[82,162.6],
    [84.4,157.3],[87.5,151.9],[89.6,148.9],[92.1,144.9],[94.7,140.5],
    [96.4,136.3],[98.1,133.4],[99.1,131.1],[100.8,129.3],[102.7,127.1],giro24
  ];
  // Proyectar únicamente el tramo urbano sobre el malecón de la ilustración.
  // LOOP, los puntos GPS y los cálculos de distancia conservan su geometría.
  const inicioCosta22=LOOP.length-costaDibujo22.length;
  function punto26(p){return esMuelle24(p)?giro24:viaSG24().trazo.get(p.join(','))||p}
  function dibujo22(p){
    if(esMuelle24(p))return giro24;
    const [x,y]=p;
    if(x<77||x>108||y<126||y>180)return p;
    for(let j=inicioCosta22;j<LOOP.length-1;j++){
      const [a,b]=LOOP[j],dx=LOOP[j+1][0]-a,dy=LOOP[j+1][1]-b;
      const t=((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy);
      if(t<0||t>1||Math.hypot(x-a-t*dx,y-b-t*dy)>.001)continue;
      const i=j-inicioCosta22;
      return costaDibujo22[i].map((v,k)=>v+t*(costaDibujo22[i+1][k]-v))
    }
    return p
  }
  function camino22(path){
    const salida=[],{trazo}=viaSG24();
    path.forEach((p,i)=>{
      if(i){
        const [x,y]=path[i-1], acceso=[[87.1,333],[85.3,337.8],[82.5,341.4],[78,346.1]];
        if(x===87.9&&y===329.6&&p[0]===74.8&&p[1]===350.3)salida.push(...acceso);
        if(x===74.8&&y===350.3&&p[0]===87.9&&p[1]===329.6)salida.push(...acceso.reverse())
      }
      salida.push(trazo.get(p.join(',')) || (esMuelle24(p)||i&&i<path.length-1?dibujo22(p):p))
    });
    return sendero8(salida,posDe({id:'ced'}),posDe({id:'jd'}),acceso47)
  }
  // Miniatura cartográfica de El Cedral. Calles, viviendas y arbolado ilustrativos.
  function poblado26(){
    const tejas=['#dd7545','#f0c48a','#d6e2de','#c65d35','#e5dbb8','#86b6b7'];
    const casas=[[-4.4,-1.55,1,0],[-3.25,-1.44,.85,2],[-2.05,-1.57,1,3],[-.97,-1.53,.72,1],
      [.64,-1.46,.92,4],[1.86,-1.36,.84,0],[3.32,-1.27,1,2],[4.61,-1.18,.85,3],
      [-2.09,-2.98,.91,4],[-.82,-3.17,1.12,0],[.81,-2.92,.78,1],[2.07,-2.9,1,5],
      [-4.5,.83,.88,2],[-3.34,1.05,.93,1],[-2.04,.94,.91,0],[-.87,1.05,.78,4],
      [3.43,1.08,.96,3],[4.63,1.21,.81,1],[-3.28,2.64,.79,3],[-1.93,2.74,.95,2],[-.91,2.66,.75,1],
      [.74,2.82,1,0],[1.95,2.83,.82,4],[3.59,2.88,.99,2],[.9,3.97,.78,5],[-1.49,3.88,.91,3]];
    const arboles=[[-4.88,-.83],[-3.81,-2.08],[-2.31,-2.55],[.14,-2.79],[1.41,-1.14],[4.07,-1.72],[-4,1.26],[-1.6,.56],[.68,.62],[2.06,1.44],[-3.82,2.36],[-.58,3.37],[1.39,3.34],[4.18,2.69]];
    return `<g transform="rotate(8)" stroke="none">
      <path fill="#9b934d" opacity=".35" d="M-5 -.3L-4.6 -2.2 -2.8 -2.4 -2.4 -3.6 2.4 -3.4 3 -2 5 -1.6 5.3 1.6 3.9 3.2 1.3 3.6 -2.4 4 -2.8 3.1 -4 2.9Z"/>
      <g fill="none" stroke="#ecd4a4" stroke-width=".24" opacity=".88">
        <path d="M-4.6 -2.17H2.8L4.7 -2 M-4.7 1.87L4.95 2.06 M-2.63 -3.18V3.48L3.65 3.66 M-.21 -3.62V4.13 M2.78 -2.9V3.62 M-3.94 -.7V1.91 M4.06 -.1V2.05"/>
      </g>
      <path fill="#d9bc86" d="M.04 .35H2.57V1.77H.04Z"/>
      <path fill="#789239" d="M.18 .49H1.1V1.6H.18Z"/>
      <path fill="#fff0c6" d="M1.27 .52H2.21V1.55H1.27Z"/>
      <path fill="#be5732" d="M1.35 .45H2.11V1.37H1.35Z"/>
      <path fill="#ffe3ad" d="M1.23 .42H1.67V.86H1.23Z"/>
      ${casas.map(([x,y,s,c],i)=>`<g transform="translate(${x} ${y}) rotate(${i%3*6-6}) scale(${s})">
        <path fill="#232819" opacity=".7" d="M-.38 -.26H.58V.55H-.38Z"/>
        <path fill="#ffe3b6" d="M-.46 -.31H.46V.4H-.46Z"/>
        <path fill="${tejas[c]}" d="M-.49 -.37H.47V.22H-.49Z"/>
        <path fill="#753925" opacity=".38" d="M-.49 .22L-.27 -.1H.25L.47 .22Z"/>
        <path fill="#fff8db" opacity=".54" d="M-.49 -.37H.47L.25 -.1H-.27Z"/>
      </g>`).join('')}
      ${arboles.map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r=".38" fill="#193c19"/><circle cx="-.08" cy="-.09" r=".3" fill="#548322"/><circle cx="-.16" cy="-.17" r=".15" fill="#9aad32"/></g>`).join('')}
    </g>`
  }
  function cedral25(){
    const pueblo=posDe({id:'ced'}),jade=posDe({id:'jd'});
    const acceso=pl(sendero8([acceso47,pueblo],pueblo,jade,acceso47));
    const sendero=pl(sendero8([pueblo,jade],pueblo,jade,acceso47));
    return `<g data-capa="el-cedral">
      <g transform="translate(${pueblo.join(' ')})">${poblado26()}</g>
      <path d="M${acceso}" stroke="#45351e" stroke-width="1.08" opacity=".48"/>
      <path d="M${acceso}" stroke="#f4dcb3" stroke-width=".66"/>
    </g>
    <g data-capa="cenote-jade">
      <path d="M${sendero}" stroke="#493c28" stroke-width=".94" opacity=".52"/>
      <path d="M${sendero}" stroke="#f1d8ab" stroke-width=".5"/>
    </g>`
  }
  function carreteras21(){
    const eje=pl(LOOP.map(dibujo22)),accesoSG24=viaSG24().puntos;
    const norte='M202.7 208.8 Q205 203 209 200 T215 194 Q218 191 224 189 T230 185 Q231 180 235 177 T242 171 Q247 169 249 165 L253 161 Q258 157 260 152 T265 144 L269 138 Q273 132 274 126 T277 115 Q278 110 283 105 T290 98 Q293 92 295 90 T299 84 Q300 79 302 76 T305 69 L308 64 Q310 61 311 55 L313.3 49.5';
    const sur='M87.9 329.6 L87.1 333 85.3 337.8 82.5 341.4 78 346.1 74.8 350.3 Q72.5 353.8 69.9 359.1';
    return `<g pointer-events="none" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g data-capa="accesos" stroke="#f2daac">
        <path d="M138 152.3 Q140.6 147.95 144.7 145.35 M76.85 172.2 C79.3 171.95 81.5 173.8 83.15 173.18" stroke-width="1.04" opacity=".25"/>
        <path d="M138 152.3 Q140.6 147.95 144.7 145.35 M76.85 172.2 C79.3 171.95 81.5 173.8 83.15 173.18" stroke-width=".64" opacity=".88"/>
      </g>
      ${cedral25()}
      <g data-capa="san-gervasio">
        <path d="M${pl(accesoSG24)}" stroke="#45351e" stroke-width="1.08" opacity=".48"/>
        <path d="M${pl(accesoSG24)}" stroke="#f4dcb3" stroke-width=".66"/>
      </g>
      <g data-capa="senderos">
        <path d="${norte} ${sur}" stroke="#493c28" stroke-opacity=".52" stroke-width=".96"/>
        <path d="${norte} ${sur}" stroke="#f1d8ab" stroke-width=".53"/>
      </g>
      <g data-capa="perimetral">
        <path d="M${eje}Z" stroke="#433223" stroke-opacity=".55" stroke-width="1.17"/>
        <path d="M${eje}Z" stroke="#f6e3bf" stroke-width=".73"/>
      </g>
    </g>`
  }
  function mar47(id){
    return `<defs>
    <image id="isla${id}" href="img/cliente/isla-malecon.webp" width="333" height="372" preserveAspectRatio="none"/>
    <pattern id="agua${id}" width="136" height="136" patternUnits="userSpaceOnUse">
      <use href="#isla${id}" transform="translate(68 68)"/>
      <use href="#isla${id}" transform="translate(68 68) scale(-1 1)"/>
      <use href="#isla${id}" transform="translate(68 68) scale(1 -1)"/>
      <use href="#isla${id}" transform="translate(68 68) scale(-1 -1)"/>
    </pattern>
    <linearGradient id="bordeX${id}"><stop stop-color="black"/><stop offset=".106" stop-color="white"/><stop offset=".974" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
    <linearGradient id="bordeY${id}" x2="0" y2="1"><stop stop-color="black"/><stop offset=".069" stop-color="white"/><stop offset=".94" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
    <mask id="marX${id}"><rect width="333" height="372" fill="url(#bordeX${id})"/></mask>
    <mask id="marY${id}"><rect width="333" height="372" fill="url(#bordeY${id})"/></mask>
    </defs><rect x="-1400" y="-1400" width="3200" height="3200" fill="#03345e"/><rect x="-1400" y="-1400" width="3200" height="3200" opacity=".36" fill="url(#agua${id})"/>
    <g transform="translate(-5 15)" mask="url(#marX${id})"><use href="#isla${id}" mask="url(#marY${id})"/></g>`
  }
  function estadoFlecha29(i,pg){
    if(pg==null||!Number.isFinite(pg))return 'pendiente29';
    return i<Math.floor(pg)?'completo29':i===Math.floor(pg)?'activo41':'pendiente29'
  }
  function flechas47(path,k){
    let largo=0;
    for(let i=1;i<path.length;i++)largo+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
    if(largo<5*k)return '';
    const n=Math.min(64,Math.max(1,Math.round(largo/(19*k)))),dur=largo/(8*k);
    return `<g class="cm-flow rumbo47" pointer-events="none" fill="#101b46" stroke="#ffffff" paint-order="stroke fill" stroke-width=".44" style="--dur47:${dur}s;--via47:path('M${pl(path)}')">${Array.from({length:n},(_,j)=>`<g style="animation-delay:-${dur*(j+.5)/n}s"><path transform="scale(${k})" d="M-2 -1.6L.1 -1.6L2 0 .1 1.6H-2L-.2 0Z"/></g>`).join('')}</g>`
  }
  /* el mapa: o = {R:ruta, prog:0..legs (null = sin avance), view, deco, arrows, extra:[svg], lw, r, mk} */
  function advance(box,R,pg,real){
    if(!box||pg==null||!R.legs.length)return;
    const svg=box.querySelector('svg[data-mid]');
    if(!svg)return;
    const entry=MREG[svg.dataset.mid];
    if(entry)entry.prog=pg;
    if(box.id==='fmmap')document.querySelector('#fullmap .fm-dots')?.style.setProperty('--avance',100*pg/R.legs.length+'%');
    svg.querySelectorAll('[data-leg41]').forEach(el=>{
      const estado=estadoFlecha29(+el.dataset.leg41,pg);
      if(el.getAttribute('class')!==estado)el.setAttribute('class',estado)
    });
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
      const q=real||cut(camino22(R.legs[i].path),Math.max(0,Math.min(1,pg-i))).at(-1);
      if(car.dataset?.k9)separar9(car,svg,q);
      car.style.transform='translate('+q[0]+'px,'+q[1]+'px)';
    }
  }
  // Punto fijo de la selva, independiente de la posición de los pines.
  function nombreIsla22(mid,escala){
    const piedra='piedra'+mid,relieve='relieve'+mid;
    const texto='text-anchor="middle" font-family="Palatino Linotype, Book Antiqua, Georgia, serif" font-weight="bold" font-size="18" textLength="76" lengthAdjust="spacingAndGlyphs" stroke-linejoin="round" paint-order="stroke"';
    return `<g transform="translate(127 215) scale(.89)" pointer-events="none">
      <g data-capa="rotulo-isla" transform="scale(${escala})">
        <defs>
          <linearGradient id="${relieve}" x2=".16" y2="1">
            <stop stop-color="#fff6d6"/><stop offset=".38" stop-color="#fce7ba"/>
            <stop offset=".8" stop-color="#e4c58c"/><stop offset="1" stop-color="#c69c65"/>
          </linearGradient>
          <pattern id="${piedra}" width="7" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 1.7h2l.9.6 1.4-.4M4.5 5l1-.7H7M1 3.9l.6-.6" fill="none" stroke="#694522" stroke-width=".25" opacity=".4"/>
            <path d="M.3 2h1.6L3 2.6M4.4 5.4l1-.8H7" fill="none" stroke="#fffbe4" stroke-width=".28" opacity=".8"/>
            <circle cx="4.8" cy=".8" r=".29" fill="#795839" opacity=".5"/><circle cx="2.9" cy="4.5" r=".22" fill="#61472a" opacity=".5"/>
          </pattern>
        </defs>
        <g aria-hidden="true">
          <text ${texto} y="1.35" x=".42" fill="#52331c" stroke="#251e13" stroke-width="2.15">Cozumel</text>
          <text ${texto} y=".72" fill="#946e46" stroke="#765134" stroke-width="1.25">Cozumel</text>
        </g>
        <text ${texto} fill="url(#${relieve})" stroke="#fff3c9" stroke-width=".48">Cozumel</text>
        <text ${texto} fill="url(#${piedra})" aria-hidden="true">Cozumel</text>
        <image href="img/cliente/templo.webp" x="-16.5" y="3.2" width="33" height="22" aria-hidden="true"/>
      </g></g>`
  }
  function mapa(o){
    const mid=o.full?'full':'m'+(++MREGN%40);
    if(!o.full)MREG[mid]=o;
    // Margen de mar para Punta Molas en Mi Tour y en el editor de paradas.
    const R=o.R,v=o.view||[1,19,338,359];
    const k=Math.max(.14,Math.min(1,v[2]/332));
    let vehiculo='',g=`<g class="mundo41">${mar47(mid)}${carreteras21()}`;
    g+=faros8(k)+(o.deco?nombreIsla22(mid,o.full?v[2]/(FZ?.v0[2]||338):1):"");
    if(R&&R.ok){const prog=o.prog==null?0:o.prog,lw=4.6*k;
      const caminos=carriles41({legs:R.legs.map(l=>({path:camino22(l.path)}))},k);
      caminos.forEach((total,i)=>{
        const from=0,to=total.length;
        const path=total.slice(from,to);
        if(path.length<2){g+='<g data-leg41="'+i+'"><path class="cm-leg" fill="none"/></g>';return}
        const t=Math.max(0,Math.min(1,prog-i)),p=pl(path);
        g+=`<g data-leg41="${i}" class="${estadoFlecha29(i,o.prog)}">${degradado48(path,i,caminos.length,lw)}`;
        if(o.prog!=null)g+=`<polyline class="cm-leg" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:${1-t}" points="${p}" fill="none" stroke="#ffffff" opacity=".28" stroke-width="${lw}" stroke-linejoin="round"/>`;
        if(o.arrows||o.full||o.flow!==false)g+=flechas47(path,k);
        g+='</g>'
      });
      if(o.prog!=null){const i=Math.min(R.legs.length-1,Math.floor(o.prog)),t=Math.min(1,o.prog-i),c=cut(camino22(R.legs[i].path),t),q=c[c.length-1];vehiculo=o.vehiculo?coche40(o.vehiculo,k,o.posicion40||q):`<g class="cm-car" style="transform:translate(${q[0]}px,${q[1]}px)"><circle r="${9*k}" fill="#39ff9c" opacity=".25"/><text y="${5*k}" font-size="${(o.mk||13)*k}" text-anchor="middle">🚙</text></g>`}
      g+=gotas41({...R,pts:R.pts.map(punto26)},v,k,o.prog);
    }
    g+=vehiculo;
    (o.extra||[]).forEach(e=>g+=e);
    if(o.lugares)g+=`<g class="cm-pines">${pinesRuta(o.lugares,v[2])}</g>`;

    return `<svg viewBox="${v.join(' ')}" data-mid="${mid}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;${o.full?'height:100%':'border-radius:14px;background:#043661'}" role="img" aria-label="${V.v==='cliente'&&(clLang||tour(V.id)?.lang)==='en'?'Map of Cozumel':'Mapa de Cozumel'}">${g}</g>${o.full?'':`<text x="${v[0]+v[2]-3}" y="${v[1]+v[3]-3}" font-size="5.5" text-anchor="end" fill="#9fb4d6" opacity=".8">© OpenStreetMap</text>`}</svg>`}
  function vuelta(){let t=0;for(let k=0;k<LOOPKM;k+=.5){const s=k+.25;let i=1;while(i<LOOPS.length-1&&LOOPS[i]*F<s)i++;const q=LOOP[i];t+=.5/(enCiudad(q[0],q[1])?40:70)*60}return{km:LOOPKM,min:Math.round(t)}}
  return{punto26,vuelta,vueltaCompleta,gps2px,px2gps,enRuta,tramo,posDe,inicio,ordena,ruta,mapa,advance,LOOP,LOOPKM,F,enCiudad,POS0,KMPX,TOWN}
})();
/* coordenadas de una liga larga de Google Maps o escritas a mano ("20.42, -86.97") */
function leeGPS(t){try{t=decodeURIComponent(String(t||'').trim())}catch{return null}const ok=(a,o)=>Math.abs(a)<=90&&Math.abs(o)<=180&&a>19&&a<22&&o>-88&&o<-85?[+(+a).toFixed(7),+(+o).toFixed(7)]:null;
  for(const r of [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,/@(-?\d+\.\d+),(-?\d+\.\d+)/,/\/(?:search|place|dir)\/(-?\d+\.\d+),\+?(-?\d+\.\d+)/,/[?&](?:q|ll|query|destination|center)=(-?\d+\.\d+)[, ]+(-?\d+\.\d+)/,/^\s*(-?\d+\.\d+)\s*[, ]\s*(-?\d+\.\d+)\s*$/]){const m=t.match(r);if(m){const g=ok(+m[1],+m[2]);if(g)return g}}return null}
const f1=n=>(Math.round(n*10)/10).toString().replace(/\.0$/,'');
/* minutos de manejo del tramo i (0 = salida→1.ª parada, n = regreso): por distancia si hay ruta, si no los de siempre */
function legMin(t,i){const R=RT.ruta(t);return R.ok&&R.legs[i]?R.legs[i].min:(+t.drive||0)}
const manejoMin=t=>{const R=RT.ruta(t);return R.ok?R.min:(t.stops.length+1)*(+t.drive||0)};
const CRU_URL=location.hostname==='appassets.androidplatform.net'?'cruceros.json':'https://raw.githubusercontent.com/CozuMellow/Cozumel-cruceros/main/cruceros.json';

/* ---- mapa a pantalla completa: zoom con dos dedos, arrastrar, tarjetas de paradas ---- */
let FZ=null;
function mapaFull(mid){
  const o=MREG[mid]||{},R=o.R&&o.R.ok?o.R:null,cli=V.v==='cliente',t=(cli||V.v==='equipo')?tour(V.id):(typeof sel==='function'?sel():null);
  const en=cli&&t&&(clLang||t.lang)==='en',L=(es,e)=>en?e:es,v0=(o.view||[1,19,338,359]).slice();
  clearTimeout(FZ?.cierre);clearTimeout(fzT);
  FZ={o,v0,anchoDibujo:v0[2],v:v0.slice(),pts:new Map(),R,volver:FZ?.volver||document.activeElement};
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
  const sendero=[['jd','Jade'],['sg','San Gervasio'],['ced','El Cedral']].filter(([id])=>o.lugares||R?.ids?.includes(id)).map(([,n])=>n).join(' / ');
  el.innerHTML=`<div class="fm-stage"><div class="escala47" aria-hidden="true"></div><div class="fm-map" id="fmmap">${RT.mapa(Object.assign({},o,{full:true,deco:true,arrows:true,view:FZ.v}))}</div></div>
   <section class="fm-bot" aria-label="${L('Controles del mapa','Map controls')}">
    <div class="fm-ctl">${rosa41(en)}<button data-z="+" aria-label="${L('Acercar','Zoom in')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><button data-z="-" aria-label="${L('Alejar','Zoom out')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><button class="isla" data-z="0" aria-label="${L('Toda la isla','Show entire island')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>${o.vehiculo&&isLive(t)?'<button type="button" class="seguirRuta" data-a="centrar40" aria-pressed="false">'+textoSeguir(en)+'</button>':''}</div>
    <button type="button" class="fm-tip" data-z="x">${L('Toca el mapa para cerrar','Tap the map to close')}</button>
    <div class="fm-info47">
      <div class="fm-tt"><b>${tt}</b><small>${sub}</small></div>

    </div>
    ${chips}
    <div class="credito47">${L('Mapa ilustrado','Illustrated map')}${sendero?' · '+sendero+L(' (aprox.)',' (approx.)'):''}<span>© OpenStreetMap</span></div>
   </section>`;
  el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tt);
  document.documentElement.classList.add('fmopen');el.style.display='flex';el.focus({preventScroll:true});fzEv();cmSync(el);norte41.orientar();escala47();if(o.vehiculo)relojRuta(document);syncHist()}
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
function fzSel(k){FZ.seguir=false;FZ.sel=k;const x=FZ.it[k],p=FZ.R.pts[x.p];if(p){const q=RT.punto26(p);const w=FZ.v0[2]/3.2,h=w*FZ.v0[3]/FZ.v0[2];fzSet([q[0]-w/2,q[1]-h/2,w,h],true)}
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
function fzSet(v,redo){const ancho=FZ.v[2];FZ.v=fzClamp(v);const m=document.getElementById('fmmap');if(!m)return;
  requestAnimationFrame(escala47);
  if(FZ.o.lugares){
    const svg=m.querySelector('svg');if(!svg)return;
    svg.setAttribute('viewBox',FZ.v.join(' '));
    if(ancho!==FZ.v[2])pinesRuta(FZ.o.lugares,FZ.v[2],svg.querySelector('.cm-pines'));
    norte41.revisar();
    return
  }
  if(redo&&FZ.anchoDibujo!==FZ.v[2]){FZ.anchoDibujo=FZ.v[2];m.innerHTML=RT.mapa(Object.assign({},FZ.o,{full:true,deco:true,arrows:true,view:FZ.v}));cmSync(m);norte41.orientar();if(FZ.o.vehiculo)relojRuta(document);return}
  const sv=m.querySelector('svg');if(sv)sv.setAttribute('viewBox',FZ.v.join(' '));norte41.revisar()}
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
