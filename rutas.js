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
function posicionesRuta(lugares,ancho){
  const z=ancho/332, escala=z*(1+.23*(1-z)), margen=13*escala, paso=26*escala;
  const puntos=lugares.map(({p})=>p.slice());
  const limitar=q=>{
    q[0]=Math.min(336-margen,Math.max(4+margen,q[0]));
    q[1]=Math.min(378-margen,Math.max(34+margen,q[1]));
  };
  puntos.forEach(limitar);
  for(let vuelta=0;vuelta<36;vuelta++){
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
    marcas.push(`<g transform="${destino}"><title>${esc(c.n)}</title><circle r="11.3" fill="#24153d" stroke="#ff65be" stroke-width="1.5"/><text y="5.4" text-anchor="middle" font-size="15">${esc(c.e||'📍')}</text></g>`)
  });
  return lineas.join('')+marcas.join('')
}
const MREG={};let MREGN=0;
const RT=(()=>{
  if(typeof MAPA==='undefined')window.MAPA={isl:[],roads:['0,0 1,1'],av:''};
  const GT=[304,48.5,948.4141082924125,-1.9009600647557328,-81.27359574010681,-20.5927,0.9370993491224588];
  const gps2px=(la,lo)=>{const e=lo*GT[6]-GT[4],n=-la-GT[5];return[GT[0]+GT[2]*e-GT[3]*n,GT[1]+GT[3]*e+GT[2]*n]};
  const px2gps=(x,y)=>{const dx=x-GT[0],dy=y-GT[1],k=GT[2]*GT[2]+GT[3]*GT[3],e=(GT[2]*dx+GT[3]*dy)/k,n=(-GT[3]*dx+GT[2]*dy)/k;return[+(-(n+GT[5])).toFixed(6),+((e+GT[4])/GT[6]).toFixed(6)]};
  const KMPX=111.19/948.414,SPUR=1.1,LOOPKM=71;
  const PIERS={pm:[78.5,158.5],ssa:[82.5,153.5],pl:[100.6,132.2],fe:[101.7,130.3]};
  /* lugares de Arma tu tour (posición en píxeles del mapa; si das una ubicación en Mis lugares, esa manda) */
  const POS0={ct:[101.7,128.9],co:[103,126.5],sg:[221.7,137.8],pm:[140,134.5],jd:[90.7,271.5],ced:[61.9,260.1],rb:[132.4,285.7],ps:[74.8,350.3],cm:[137.4,294.6],tq:[147.5,165.6],mz:[202.7,208.8],cl:[193.6,221.6],cr:[179.8,239.1],sm:[166.4,258.7],mi:[124.9,311.7],mo:[105.6,326.5],ch:[49.3,230.9],tg:[63.9,199.1],mb:[77.9,178.8],bf:[198.8,205.4],th:[122,214],sn:[61.8,185.1],bp:[66,172.5],ce:[188,226]};
  const TOWN=[101.7,130];
  /* la vuelta a la isla: del centro por la transversal, costa este al sur y regreso por la zona hotelera */
  const LOOP=[TOWN].concat(MAPA.roads[0].split(' ').map(s=>s.split(',').map(Number)));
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
  /* lugar de cada parada contando desde la salida, en el sentido elegido; las que quedan casi en la salida van primero */
  const clave=(x,t)=>{const p=posDe(x);if(!p)return 0;const S=enRuta(inicio(t)).s,s=enRuta(p).s,k=t.rev?((S-s)%LOOPKM+LOOPKM)%LOOPKM:((s-S)%LOOPKM+LOOPKM)%LOOPKM;return k>LOOPKM-3?k-LOOPKM:k};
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
    const s0=inicio(t),s1=finG(t)?llegada(t):s0,key=JSON.stringify([ps,s0,s1,t.rev,t.man,vueltaCompleta(t),t.stops.map(x=>x.id)]);if(memo[key])return memo[key];
    const pts=[s0].concat(ps,[s1]),sent=t.man?undefined:(t.rev?-1:1),legs=[],n=pts.length-1;
    for(let i=1;i<=n;i++){let s=i===1?undefined:sent;const a=pts[i-1],b=pts[i];
      if(i===1&&sent){const A=enRuta(a).s,B=enRuta(b).s,off=sent>0?((B-A)%LOOPKM+LOOPKM)%LOOPKM:((A-B)%LOOPKM+LOOPKM)%LOOPKM;s=off>LOOPKM-3?undefined:sent} /* si la 1.ª parada queda justo ahí, el camino corto */
      if(i===n)s=vueltaCompleta(t)?(t.rev?-1:1):undefined;
      const r=tramo(a,b,s);legs.push({km:r.km,min:Math.round(r.min),path:trazo(a,b,s)})}
    const r={ok:true,pts,ids:t.stops.map(x=>x.id),legs,km:legs.reduce((x,l)=>x+l.km,0),min:legs.reduce((x,l)=>x+l.min,0)};
    memo[key]=r;const ks=Object.keys(memo);if(ks.length>40)delete memo[ks[0]];return r}
  const pl=p=>p.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
  const pathLen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
  function cut(p,frac){const L=pathLen(p)*frac;let a=0,out=[p[0]];for(let i=1;i<p.length;i++){const d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(a+d>=L){const t=d?(L-a)/d:0;out.push([p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]);return out}out.push(p[i]);a+=d}return out}
  /* flechitas que marcan hacia dónde va el recorrido */
  function flechas(R){let o='';R.legs.forEach(l=>{const a=l.path;let acc=0,next=14;for(let i=1;i<a.length;i++){const dx=a[i][0]-a[i-1][0],dy=a[i][1]-a[i-1][1],d=Math.hypot(dx,dy);while(acc+d>=next){const k=(next-acc)/d;o+=`<path d="M-2.6,-2.4 L2.8,0 L-2.6,2.4 L-1.2,0Z" transform="translate(${(a[i-1][0]+dx*k).toFixed(1)},${(a[i-1][1]+dy*k).toFixed(1)}) rotate(${(Math.atan2(dy,dx)*180/Math.PI).toFixed(0)})" fill="#fff" stroke="#190a33" stroke-width=".5"/>`;next+=22}acc+=d}});return o}
  /* el mapa: o = {R:ruta, prog:0..legs (null = sin avance), view, deco, arrows, extra:[svg], lw, r, mk} */
  function advance(box,R,pg,real){
    if(!box||pg==null||!R.legs.length)return;
    const svg=box.querySelector('svg[data-mid]');
    if(!svg)return;
    const entry=MREG[svg.dataset.mid];
    if(entry)entry.prog=pg;
    svg.querySelectorAll('.cm-leg').forEach((el,i)=>{
      const offset=String(1-Math.min(1,Math.max(0,pg-i)));
      if(el.style.strokeDashoffset!==offset)el.style.strokeDashoffset=offset;
    });
    svg.querySelectorAll('[data-stop]').forEach(el=>{
      const fill=+el.dataset.stop<=pg?'#39ff9c':'#ff5fc4';
      if(el.getAttribute('fill')!==fill)el.setAttribute('fill',fill);
    });
    const car=svg.querySelector('.cm-car'),i=Math.min(R.legs.length-1,Math.max(0,Math.floor(pg)));
    if(car){
      const q=real||cut(R.legs[i].path,Math.max(0,Math.min(1,pg-i))).at(-1);
      car.style.transform='translate('+q[0]+'px,'+q[1]+'px)';
    }
  }
  function mapa(o){
    const mid=o.full?'full':'m'+(++MREGN%40);
    if(!o.full)MREG[mid]=o;
    const R=o.R,v=o.view||[4,34,332,344];
    const k=o.full?Math.max(.18,Math.min(1,v[2]/332)):1;
    let vehiculo='';let g=`<defs><filter id="glw${mid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${2*k}"/></filter></defs>
      <rect x="-500" y="-500" width="1400" height="1500" fill="#04214f"/>
      <image href="isla.webp" x="-70" y="-20" width="400" height="450" preserveAspectRatio="none"/>
      ${o.deco?'<text x="203" y="126" text-anchor="middle" font-size="14" font-weight="800" fill="white" stroke="#093629" stroke-width="2.3" paint-order="stroke">Cozumel</text>':''}`;
    g+=`<path d="${MAPA.av}" fill="none" stroke="#6e8f7d" stroke-width=".7"/>`+MAPA.roads.map(r=>`<polyline points="${r}" fill="none" stroke="#ede1a9" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`).join('');
    if(R&&R.ok){const prog=o.prog==null?0:o.prog,lw=(o.lw||2.2)*k;
      if(o.full)R.legs.forEach(l=>{g+=`<polyline points="${pl(l.path)}" fill="none" stroke="#ff5fc4" stroke-width="${lw*2.8}" stroke-linecap="round" stroke-linejoin="round" opacity=".55" filter="url(#glw${mid})"/>`});
      R.legs.forEach((l,i)=>{const t=Math.max(0,Math.min(1,prog-i));g+=`<polyline points="${pl(l.path)}" fill="none" stroke="#ff5fc4" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>`;
        if(o.prog!=null)g+=`<polyline class="cm-leg" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:${1-t}" points="${pl(l.path)}" fill="none" stroke="#39ff9c" stroke-width="${lw+1.4*k}" stroke-linecap="butt" stroke-linejoin="round"/>`;
        if(o.full||o.flow!==false){const P=7*k;g+=`<polyline points="${pl(l.path)}" fill="none" stroke="#fff" stroke-width="${lw*.42}" stroke-linecap="round" stroke-dasharray="${1.4*k} ${P-1.4*k}" opacity=".9" class="cm-flow" style="--shift:${-P}px"/>`}});
      if(o.arrows)g+=flechas(R);
      if(o.prog!=null){const i=Math.min(R.legs.length-1,Math.floor(o.prog)),t=Math.min(1,o.prog-i),c=cut(R.legs[i].path,t),q=c[c.length-1];vehiculo=o.vehiculo?coche40(o.vehiculo,k,o.posicion40||q):`<g class="cm-car" style="transform:translate(${q[0]}px,${q[1]}px)"><circle r="${9*k}" fill="#39ff9c" opacity=".25"/><text y="${5*k}" font-size="${(o.mk||13)*k}" text-anchor="middle">🚙</text></g>`}
      {const n=R.pts.length,r=(o.r||10)*(o.full?k:Math.max(.5,Math.min(1,v[2]/332))),ids=R.ids||[],idx=[];
       for(let i=0;i<n;i++)if(!(i===n-1&&R.pts[i]===R.pts[0]))idx.push(i);
       const D=idx.map(i=>R.pts[i].slice());
       for(let it=0;it<60;it++){let mv=0;for(let a=0;a<D.length;a++)for(let b2=a+1;b2<D.length;b2++){let dx=D[b2][0]-D[a][0],dy=D[b2][1]-D[a][1],d=Math.hypot(dx,dy);const m=r*2.15;if(d<m){if(d<.01){dx=Math.cos(a*2.4);dy=Math.sin(a*2.4);d=1}const k=(m-d)/2/d;D[a][0]-=dx*k;D[a][1]-=dy*k;D[b2][0]+=dx*k;D[b2][1]+=dy*k;mv=1}}if(!mv)break}
       idx.forEach((i,j)=>{const p=R.pts[i],q=D[j],moved=Math.hypot(p[0]-q[0],p[1]-q[1])>1.2,done=o.prog!=null&&i<=o.prog,last=i===n-1,em=i===0?'⚓':last?'🏁':(CAT[ids[i-1]]&&CAT[ids[i-1]].e)||'';
        if(moved)g+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#fff" stroke-width=".8" opacity=".8"/><circle cx="${p[0]}" cy="${p[1]}" r="1.3" fill="#fff"/>`;
        g+=`<g data-parada="${i}"><circle cx="${q[0]}" cy="${q[1]}" r="${r}" ${i?'data-stop="'+i+'"':''} fill="${i===0?'#ffd84d':done?'#39ff9c':'#ff5fc4'}" stroke="#fff" stroke-width="1.4"/>`+(em?`<text x="${q[0]}" y="${q[1]+r*.36}" font-size="${r*1.15}" text-anchor="middle">${esc(em)}</text>`:`<text x="${q[0]}" y="${q[1]+r*.36}" font-size="${r*1.1}" font-weight="800" text-anchor="middle" fill="#190a33">${i}</text>`)
        +(i>0&&!last?`<circle cx="${q[0]-r*.78}" cy="${q[1]-r*.78}" r="${r*.42}" fill="#190a33" stroke="#fff" stroke-width=".6"/><text x="${q[0]-r*.78}" y="${q[1]-r*.78+r*.15}" font-size="${r*.5}" font-weight="800" text-anchor="middle" fill="#fff">${i}</text>`:'')+'</g>'})}}
    g+=vehiculo;
    (o.extra||[]).forEach(e=>g+=e);
    if(o.lugares)g+=`<g class="cm-pines">${pinesRuta(o.lugares,v[2])}</g>`;

    return `<svg viewBox="${v.join(' ')}" data-mid="${mid}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;${o.full?'height:100%':'border-radius:14px;background:#16214f'}" role="img" aria-label="${V.v==='cliente'&&(clLang||tour(V.id)?.lang)==='en'?'Map of Cozumel':'Mapa de Cozumel'}">${g}${o.full?'':`<text x="${v[0]+v[2]-3}" y="${v[1]+v[3]-3}" font-size="5.5" text-anchor="end" fill="#9fb4d6" opacity=".8">© OpenStreetMap</text>`}</svg>`}
  function vuelta(){let t=0;for(let k=0;k<LOOPKM;k+=.5){const s=k+.25;let i=1;while(i<LOOPS.length-1&&LOOPS[i]*F<s)i++;const q=LOOP[i];t+=.5/(enCiudad(q[0],q[1])?40:70)*60}return{km:LOOPKM,min:Math.round(t)}}
  return{vuelta,vueltaCompleta,gps2px,px2gps,enRuta,tramo,posDe,inicio,ordena,ruta,mapa,advance,LOOP,LOOPKM,F,enCiudad,POS0,KMPX,TOWN}
})();
/* coordenadas de una liga larga de Google Maps o escritas a mano ("20.42, -86.97") */
function leeGPS(t){t=decodeURIComponent(String(t||'').trim());const ok=(a,o)=>Math.abs(a)<=90&&Math.abs(o)<=180&&a>19&&a<22&&o>-88&&o<-85?[+(+a).toFixed(5),+(+o).toFixed(5)]:null;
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
    tt=`🗺️ ${L('Ruta del tour','Your route')}`;
    sub=`${n} ${L(n===1?'parada':'paradas',n===1?'stop':'stops')} · ${f1(R.km)} km · 🚙 ${hm(man)}${typeof planMin==='function'?` · ⏱️ ≈ ${hm(planMin(t))}`:''}`;
    const sal=t.enc==='ho'?(t.encN||L('Hotel','Hotel')):ENC[t.enc]?ENC[t.enc].n:(t.pier||L('Salida','Start'));
    const it=[{p:0,i:'⚓',n:L('Salida','Start'),d:esc(sal),c:'ini'}].concat(t.stops.map((x,i)=>{const c=CAT[x.id]||{};return{p:i+1,i:c.e||'📍',n:`${i+1}. ${esc(en&&c.en?c.en:x.n)}`,d:`⏱️ ${hm(+x.m||c.m||60)} · 🚙 ${f1(R.legs[i].km)} km`,c:''}}),[{p:R.pts.length-1,i:'🏁',n:esc(backLabel(t,en)),d:`🚙 ${f1(R.legs[R.legs.length-1].km)} km`,c:'fin'}]);
    FZ.it=it;FZ.sel=-1;FZ.hint=L('Toca un círculo o las flechas para ver cada parada','Tap a circle or the arrows to see each stop');
    chips=`${o.vehiculo&&t?tarjeta40(t,en):''}<div class="rail40"><div class="fm-dots"  style="--n:${it.length}"><em></em>${it.map((x,k)=>`<button class="fmd ${x.c}" data-fz="${k}" aria-label="${x.n}"><i>${x.i}</i></button>`).join('')}</div>
     </div><div class="fm-card"><button class="fm-ar" data-fzs="-1" aria-label="${L('Anterior','Previous')}">‹</button><div class="fm-cc" id="fmcc"><small>${FZ.hint}</small></div><button class="fm-ar" data-fzs="1" aria-label="${L('Siguiente','Next')}">›</button></div>`}
  el.innerHTML=`<div class="fm-top"><div class="fm-tt"><b>${tt}</b><small>${sub}</small><span class="fm-tip">${L('Toca el fondo para cerrar · Doble toque para acercar','Tap background to close · Double-tap to zoom')}</span></div><button class="fm-x" data-z="x" aria-label="${L('Cerrar','Close')}">✕</button></div>
   <div class="fm-stage"><div class="fm-map" id="fmmap">${RT.mapa(Object.assign({},o,{full:true,deco:true,arrows:true,view:FZ.v}))}</div>
   <span class="fm-rose" role="img" aria-label="${L('Brújula, norte arriba','Compass, north up')}">N</span><div class="fm-ctl"><button data-z="+" aria-label="${L('Acercar','Zoom in')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><button data-z="-" aria-label="${L('Alejar','Zoom out')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><button class="isla" data-z="0" aria-label="${L('Toda la isla','Show entire island')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>
   </div>${chips?`<div class="fm-bot">${chips}</div>`:''}<div class="fm-osm">© OpenStreetMap</div>`;
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tt);
  el.style.display='flex';el.querySelector('.fm-x')?.focus({preventScroll:true});document.documentElement.classList.add('fmopen');fzEv();cmSync(el);if(o.vehiculo)relojRuta(document);syncHist()}
function fzSel(k){FZ.sel=k;const x=FZ.it[k],q=FZ.R.pts[x.p];if(q){const w=FZ.v0[2]/3.2,h=w*FZ.v0[3]/FZ.v0[2];fzSet([q[0]-w/2,q[1]-h/2,w,h],true)}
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
  if(FZ.o.lugares){
    const svg=m.querySelector('svg');if(!svg)return;
    svg.setAttribute('viewBox',FZ.v.join(' '));
    if(ancho!==FZ.v[2])pinesRuta(FZ.o.lugares,FZ.v[2],svg.querySelector('.cm-pines'));
    return
  }
  if(redo){m.innerHTML=RT.mapa(Object.assign({},FZ.o,{full:true,deco:true,arrows:true,view:FZ.v}));cmSync(m);if(FZ.o.vehiculo)relojRuta(document);return}
  const sv=m.querySelector('svg');if(sv)sv.setAttribute('viewBox',FZ.v.join(' '))}
let fzT=0;const fzLater=()=>{clearTimeout(fzT);fzT=setTimeout(()=>{if(FZ)fzSet(FZ.v,true)},180)};
function fzZoom(f,cx,cy){const v=FZ.v;if(cx==null){cx=v[0]+v[2]/2;cy=v[1]+v[3]/2}const w=v[2]/f,h=v[3]/f;fzSet([cx-(cx-v[0])/f,cy-(cy-v[1])/f,w,h]);fzLater()}
function fzUnit(){const m=document.getElementById('fmmap'),r=m.getBoundingClientRect(),v=FZ.v,u=Math.max(v[2]/r.width,v[3]/r.height);return{r,u,ox:(r.width-v[2]/u)/2,oy:(r.height-v[3]/u)/2}}
function fzPt(x,y){const{r,u,ox,oy}=fzUnit(),v=FZ.v;return[v[0]+(x-r.left-ox)*u,v[1]+(y-r.top-oy)*u]}
function fzEv(){const m=document.getElementById('fmmap');if(!m)return;
  const sesion=FZ;
  let last=null,inicio=null,prevTap=null;
  function cancelar(){clearTimeout(sesion.cierre);prevTap=null}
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
    if(!inicio)cancelar();
    m.setPointerCapture(e.pointerId);FZ.pts.set(e.pointerId,[e.clientX,e.clientY]);last=null});
  m.addEventListener('pointermove',e=>{if(FZ!==sesion||!FZ.pts.has(e.pointerId))return;
    if(inicio){
      if(Math.hypot(e.clientX-inicio.x,e.clientY-inicio.y)<8)return;
      inicio=null;cancelar()
    }
    const prev=FZ.pts.get(e.pointerId);FZ.pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(FZ.pts.size===1){const{u}=fzUnit(),v=FZ.v;fzSet([v[0]-(e.clientX-prev[0])*u,v[1]-(e.clientY-prev[1])*u,v[2],v[3]])}
    else if(FZ.pts.size===2){const[a,b]=[...FZ.pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      if(last&&d>0&&last.d>0){const p=fzPt(c[0],c[1]),f=d/last.d,v=FZ.v;const{u}=fzUnit();let nv=[p[0]-(p[0]-v[0])/f,p[1]-(p[1]-v[1])/f,v[2]/f,v[3]/f];nv[0]-=(c[0]-last.c[0])*u;nv[1]-=(c[1]-last.c[1])*u;fzSet(nv)}
      last={d,c}}});
  const up=e=>{
    if(FZ!==sesion||!FZ.pts.delete(e.pointerId))return;
    last=null;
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
