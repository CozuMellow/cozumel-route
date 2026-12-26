// Se conserva el trazado original para tiempos, distancia y posición del GPS.
function carriles41(R,k){
 const borde=(a,b)=>[a,b].map(q=>q.map(x=>x.toFixed(2)).join(',')).sort().join(':');
 const veces=new Map();
 for(const {path:p} of R.legs)for(let j=1;j<p.length;j++){
  const id=borde(p[j-1],p[j]);veces.set(id,(veces.get(id)||0)+1)
 }
 return R.legs.map(({path:p})=>p.map(([x,y],j)=>{
  let dx=0,dy=0,n=0;
  for(const i of [j-1,j])if(i>=0&&i+1<p.length&&veces.get(borde(p[i],p[i+1]))>1){
   const a=p[i],b=p[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!d)continue;
   dx-=(b[1]-a[1])/d;dy+=(b[0]-a[0])/d;n++
  }
  // Un tramo compartido converge en la parada, sin mover el punto GPS.
  if(!n||!j||j===p.length-1)return [x,y];
  const offset=Math.min(2.75*k,...[p[j-1],p[j+1]].map(a=>.26*Math.hypot(a[0]-x,a[1]-y)));
  return [x+dx*offset/n,y+dy*offset/n]
 }))
}
function gotas41(R,v,k,pg){
 const ids=R.ids||[],last=R.pts.length-1;
 const l=R.pts.map((p,i)=>({p:ids[i-1]==='tq'?[p[0]-28*k,p[1]+8*k]:[p[0],p[1]-21*k],i}));
 if(last>0&&Math.hypot(R.pts[0][0]-R.pts[last][0],R.pts[0][1]-R.pts[last][1])<.01)l.pop();
 const {puntos}=posicionesRuta(l,332*k,41);
 for(const q of puntos)if(Math.hypot(q[0]-69.9,q[1]-359.1+9*(.25+.64*k))<23*k)q[0]=69.9+24*k;
 const lines=[],pins=[];
 l.forEach(({i},j)=>{
  const p=R.pts[i],[x,y]=puntos[j],fin=i===last,stop=i&&!fin;
  const emoji=i===0?'⚓':fin?'🏁':esc(CAT[ids[i-1]]?.e||'📍');
  const color=tono48(i,last);
  lines.push(`<path d="M${p}L${x} ${y}" fill="none" stroke="#efffff" stroke-width="${1.2*k}"/><circle cx="${p[0]}" cy="${p[1]}" r="${2*k}" fill="#fff"/>`);
  pins.push(`<g transform="translate(${x} ${y}) scale(${k})" data-parada="${i}" data-x9="${x}" data-y9="${y}"><g class="recto41">
  <path ${stop?'data-stop="'+i+'"':''} d="M0 22Q-15 8 -15 0a15 15 0 1 1 30 0Q15 8 0 22Z" stroke="#fff" stroke-width="1.5" fill="${color}"/>
  <circle r="12.2" fill="#200e38"/><text y="5.8" font-size="17" text-anchor="middle">${emoji}</text>
  ${stop?`<circle cx="-10" cy="-11" r="7.2" stroke="white" fill="#200e38"/><text x="-10" y="-7.5" fill="#fff" text-anchor="middle" font-size="10" font-weight="900">${i}</text>`:''}</g></g>`)
 });
 return lines.join('')+pins.join('')
}
function rosa41(en){
 return `<button class="rosa41" type="button" data-a="rumbo41" aria-pressed="false" aria-label="${en?'Rotate map with phone':'Orientar mapa con el teléfono'}"><span><b>N</b><i></i></span></button>`
}
const norte41=(()=>{
 let activo=false,angulo=0,temporizador,pendiente=0,token=0;
 let objetivo=null,anterior=0,fuente='',lectura=0;
 function factor(w){return activo||FZ?.manual||FZ?.seguir?1-.28*Math.max(0,Math.min(1,(w-210)/128)):1}
 // El mapa y los símbolos reciben el mismo ángulo en el mismo fotograma.
 // Limitar el cambio a los símbolos evita propagar estilos a toda la ruta.
 function aplicar(el,v,giro,escala){
  el.style.transformOrigin=(v.x+v.width/2)+'px '+(v.y+v.height/2)+'px';
  el.style.transform='rotate('+(-giro)+'deg) scale('+escala+')';
  // Contrarrestar el zoom y la reducción de encuadre sin anular el giro de la isla.
  const rotulo=el.querySelector?.('[data-capa="rotulo-isla"]');
  if(rotulo){
   const valor='scale('+(v.width/(FZ?.v0[2]||v.width)/escala)+')';
   if(rotulo.getAttribute('transform')!==valor)rotulo.setAttribute('transform',valor)
  }
  for(const pin of el.querySelectorAll('.recto41'))pin.style.transform='rotate('+giro+'deg)'
 }
 function orientar(){
  const grados=activo?angulo:0;
  const giro=FZ?(FZ.seguir?FZ.rumbo41||0:FZ.manual||grados):grados;
  const rosa=document.querySelector(FZ?'#fullmap .rosa41':'.mapc .rosa41');
  if(rosa){
   rosa.style.setProperty('--giro',-giro+'deg');
   if(rosa.getAttribute('aria-pressed')!==String(activo))rosa.setAttribute('aria-pressed',String(activo))
  }
  const el=document.querySelector(FZ?'#fmmap .mundo41':'.mapc:has(.rosa41) .mundo41');
  if(!el)return;
  const v=el.ownerSVGElement.viewBox.baseVal;
  aplicar(el,v,giro,factor(v.width))
 }
 function medir(){
  if(FZ&&typeof escala47==='function')requestAnimationFrame(escala47)
 }
 function detener(){
  token++;clearTimeout(temporizador);temporizador=0;
  cancelAnimationFrame(pendiente);pendiente=0;
  activo=false;angulo=0;objetivo=null;anterior=0;fuente='';lectura=0;
  window.removeEventListener('deviceorientationabsolute',sensor);
  window.removeEventListener('deviceorientation',sensor);
  orientar();medir()
 }
 function cuadro(t){
  pendiente=0;
  if(!activo||objetivo===null)return;
  const dt=anterior?Math.min(50,t-anterior):16;
  const delta=objetivo-angulo;
  // Suavizado temporal independiente de la frecuencia de la pantalla.
  const fin=Math.abs(delta)<.12;
  angulo=fin?objetivo:angulo+delta*(1-Math.exp(-dt/90));
  anterior=fin?0:t;
  orientar();
  if(!fin)pendiente=requestAnimationFrame(cuadro)
 }
 function sensor(e){
  if(!activo)return;
  const rad=Math.PI/180,screenAngle=window.screen?.orientation?.angle??window.orientation??0;
  let h=e.webkitCompassHeading;
  if(Number.isFinite(h)&&h>=0){
   if(e.webkitCompassAccuracy<0)return;
   h+=screenAngle
  }else{
   if(!e.absolute||!Number.isFinite(e.alpha))return;
   // Proyección horizontal del borde superior de la pantalla. Al sostener
   // el móvil verticalmente esa proyección deja de ser fiable.
   const a=screenAngle*rad,b=(e.beta||0)*rad,g=(e.gamma||0)*rad;
   const x=Math.sin(a)*Math.cos(g),y=Math.cos(a)*Math.cos(b)+Math.sin(a)*Math.sin(b)*Math.sin(g);
   if(Math.hypot(x,y)<.18)return;
   h=-e.alpha+Math.atan2(x,y)/rad
  }
  if(!Number.isFinite(h))return;
  // Algunos móviles publican las dos clases de evento con rumbos distintos.
  const ahora=performance.now();
  if(fuente&&fuente!==e.type&&ahora-lectura<700)return;
  fuente=e.type;lectura=ahora;
  if(objetivo===null){
   clearTimeout(temporizador);temporizador=0;
   toast(clLang==='en'?'Compass on · tap for north up':'Brújula activa · toca para fijar el norte');
   objetivo=angulo
  }
  const delta=((h-objetivo)%360+540)%360-180;
  if(Math.abs(delta)<1.2)return;
  objetivo+=delta;
  if(!pendiente)pendiente=requestAnimationFrame(cuadro)
 }
 async function cambiar(){
  if(FZ)FZ.manual=0;
  if(activo){detener();return}
  const n=++token,en=V.v==='cliente'&&(clLang||tour(V.id)?.lang)==='en';
  const error=()=>{if(n!==token)return;detener();toast(en?'Compass unavailable · north up':'Brújula no disponible · norte fijo')};
  try{
   const D=window.DeviceOrientationEvent;if(!D)return error();
   if(D.requestPermission&&await D.requestPermission(true)!=='granted')return error();
   if(n!==token||document.hidden||!document.querySelector('.rosa41'))return;
   activo=true;
   if(FZ){FZ.seguir=false;delete FZ.rumbo41}
   window.addEventListener('deviceorientationabsolute',sensor);
   window.addEventListener('deviceorientation',sensor);
   temporizador=setTimeout(error,4200);
   orientar();medir()
  }catch{error()}
 }
 function vector(x,y){
  if(!activo&&!FZ?.seguir&&!FZ?.manual)return [x,y];
  const a=(activo?angulo:FZ.seguir?FZ.rumbo41||0:FZ.manual||0)*Math.PI/180,k=factor(FZ?.v[2]||0);
  return [(x*Math.cos(a)-y*Math.sin(a))/k,(x*Math.sin(a)+y*Math.cos(a))/k]
 }
 function revisar(){
  if(!activo){orientar();return}
  const mapa=document.querySelector('.mapc:has(.rosa41)');
  if(document.hidden||(!FZ&&(!mapa||mapa.getBoundingClientRect().bottom<=0||mapa.getBoundingClientRect().top>=innerHeight)))detener();
  else orientar()
 }
 document.addEventListener('visibilitychange',revisar);addEventListener('pagehide',detener);
 function girar(delta){
  const primerGiro=!FZ.manual;
  FZ.manual=((activo?angulo:FZ.manual||0)-delta)%360;
  if(activo||temporizador){detener();temporizador=0}else orientar();
  if(primerGiro||!FZ.manual)medir()
 }
 return {cambiar,detener,revisar,vector,orientar,girar}
})();
function paradas33(t,en,editor=false,avance=0){
 const l=(a,b)=>en?b:a;
 const paradas=t.stops.map((s,i)=>({e:CAT[s.id]?.e||'📍',n:en&&CAT[s.id]?.en||s.n,id:s.id}));
 if(!paradas.length)return '';
 const ruta=[{e:'⚓',n:l('Salida','Start')},...paradas,{e:'🏁',n:backLabel(t,en)}];
 return `<div class="rail40"><div class="pts" style="--n:${ruta.length};--avance:${avance}%"><em><u></u><b aria-hidden="true">${isT(t)?'🚕':'🚙'}</b></em>
 ${ruta.map((x,i)=>`<button type="button" class="pt" style="--colorRuta:${tono48(i,ruta.length-1)}" aria-label="${esc(x.n)}" data-a="${x.id?'ficha':editor?'mapaParadas33':'volverMapa41'}" data-id="${esc(x.id||'')}"><i>${x.e}</i><span>${esc(x.n)}</span></button>`).join('')}</div></div>`
}
function barra41(t,en,R){
 if(!t.stops.length)return "";
 const l=(a,b)=>en?b:a;
 const min=t.stops.reduce((n,x)=>n+(+x.m||0),0);
 return `${plegable44(`<div class="totales41"><span>🚙 ${l('Manejo est.','Est. drive')} <b>${hm(R.ok?R.min:manejoMin(t))}</b></span><span>🌴 ${l('En paradas','At stops')} <b>${hm(min)}</b></span></div>`)}
 ${paradas33(t,en)}
 <div class="mini41"><span data-tm="mini"></span></div>`
}
function actualizar41(t,R,pg,z,raiz,en){
 const box=raiz.querySelector('[data-tm=box]'),pts=box?.querySelector('.pts');if(!pts)return;
 const n=t.stops.length,r=t.run,s=isLive(t)?curSeg(t):null;
 const done=r?r.segs.filter(x=>x.k==='s'&&x.e).length:0;
 const pos=r?.end?n+1:pg??(s?done+Number(s.k==='s'):0);
 const phase=!s?'espera':s.k==='s'?(left(s)<=180000?'salida':'visita'):done>=n?'fin':'viaje';
 const actual=s?Math.min(done+1,n+1):r?.end?n+1:0;
 box.dataset.fase=phase;
 const pct=Math.min(100,Math.max(0,100*pos/(n+1)));
 pts.style.setProperty('--avance',pct+'%');
 if(FZ&&raiz===document)document.querySelector('#fullmap .fm-dots')?.style.setProperty('--avance',pct+'%');
 if(pts.dataset.actual!==String(actual)){
  pts.dataset.actual=String(actual);
  pts.querySelectorAll('.pt').forEach((b,i)=>{
   b.classList.toggle('pok',i<actual);b.classList.toggle('pon',i===actual);
   if(i===actual)pts.parentElement.scrollLeft=b.offsetLeft-(pts.parentElement.clientWidth-b.offsetWidth)/2
  })
 }
 const sig=!r?(en?'Starts ':'Inicio ')+(t.hora||'—'):z?.actual?(en?'Live GPS':'GPS en vivo'):z?.p?(en?'Last signal':'Última señal'):(en?'Estimated':'Estimado');
 const mini=box.querySelector('[data-tm=mini]');
 mini.textContent=done+'/'+n+(en?' stops':' paradas')+' · '+sig+(s?.k==='s'?(en?' · Time left here':' · Tiempo restante aquí'):z&&s?.k==='d'&&!z.fuera?' · ≈ '+f1(z.km)+' km '+(en?'to go':'restantes'):'');
 if(phase==='salida'&&left(s)>0){
  const x=t.stops[done+1];
  box.querySelector('[data-tm=head]').textContent=(en?'Leaving soon · ':'Salimos pronto · ')+(x?(en&&CAT[x.id]?.en||x.n):backLabel(t,en))
 }
}
A.volverMapa41=()=>{document.querySelector('.cmapa')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return false};
A.rumbo41=()=>{norte41.cambiar();return false};
function seguir41(z){
 if(!FZ.seguir){
  if(FZ.rumbo41!=null){delete FZ.rumbo41;norte41.orientar()}
  return
 }
 const el=document.querySelector('#fmmap .mundo41');if(!el)return;
 const prev=FZ.rumbo41||0,h=z.actual&&Number.isFinite(z.p.rumbo)?z.p.rumbo:0;
 FZ.rumbo41=prev+((h-prev)%360+540)%360-180;
 norte41.orientar()
}
function avisoConexion41(){
 const el=document.querySelector('.offline41');
 if(V.v!=='cliente'||navigator.onLine!==false){el?.remove();return}
 if(!el){
  const span=document.createElement('small');span.className='offline41';
  span.textContent=(clLang||tour(V.id)?.lang)==='en'?'Offline · saved itinerary':'Sin conexión · itinerario guardado';
  app().append(span)
 }
}

// Los tonos se interpolan por distancia a lo largo de cada tramo, incluso al doblar.
function tono48(i,n){
 const paleta=['#ff805d','#ff4f9a','#b66aff','#528bff','#00ddeb','#36f5b5'];
 return i<=0||i>=n?'#ffd166':paleta[n===2?2:Math.round((i-1)*5/(n-2))]
}
function degradado48(p,i,n,w){
 const rgb=j=>tono48(j,n).slice(1).match(/../g).map(x=>parseInt(x,16));
 const a=rgb(i),b=rgb(i+1),dist=[0];
 for(let j=1;j<p.length;j++)dist.push(dist[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));
 const len=dist.at(-1),steps=Math.min(32,Math.max(2,Math.ceil(len/4)));
 if(!len)return '';
 let j=1,prev=p[0],out='';
 for(let s=1;s<=steps;s++){
  const d=len*s/steps,pts=[prev];
  while(j<p.length-1&&dist[j]<=d)pts.push(p[j++]);
  const r=(d-dist[j-1])/(dist[j]-dist[j-1]||1);
  prev=p[j-1].map((v,k)=>v+(p[j][k]-v)*r);
  pts.push(prev);
  const c=a.map((v,k)=>Math.round(v+(b[k]-v)*(s-1)/(steps-1)));
  out+='<polyline stroke="rgb('+c+')" points="'+pts.map(q=>q.map(x=>x.toFixed(2)).join(',')).join(' ')+'"/>';
 }
 return '<g stroke-width="'+w+'" fill="none" stroke-linejoin="round" stroke-linecap="round">'+out+'</g>'
}
