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
  return n?[x+dx*3.1*k/n,y+dy*3.1*k/n]:[x,y]
 }))
}
function selva41(mid){
 const contorno=MAPA.isl.join(' '),id='selva'+mid;
 return `<defs><pattern id="${id}" width="41" height="35" patternUnits="userSpaceOnUse" patternTransform="rotate(21)">
 ${Array.from({length:28},(_,i)=>`<circle cx="${(17*i+i*i)%41}" cy="${(13*i+3*i*i)%35}" r="${1.5+i%4}" fill="${['#183619','#cdf656','#285400','#8ed034'][i%4]}"/>`).join('')}</pattern></defs>
 <polygon points="${contorno}" fill="none" stroke="#26ffff" stroke-width="13" opacity=".16" stroke-linejoin="round"/>
 <polygon points="${contorno}" fill="none" stroke="#b2fffe" stroke-width="7" stroke-dasharray="2 1 4 2 1 3" stroke-linecap="round" opacity=".36"/>
 <polygon points="${contorno}" fill="url(#${id})" fill-opacity=".14" stroke="#fffbea" stroke-width="1.7" stroke-linejoin="round"/>
 <polygon points="${contorno}" fill="none" stroke="white" stroke-width="3.1" stroke-dasharray=".2 3 .5 1 2 4" stroke-linecap="round" opacity=".68"/>`
}
function gotas41(R,v,k,pg){
 const ids=R.ids||[],last=R.pts.length-1;
 const l=R.pts.map((p,i)=>({p:[p[0],p[1]-21*k],i}));
 if(last>0&&Math.hypot(R.pts[0][0]-R.pts[last][0],R.pts[0][1]-R.pts[last][1])<.01)l.pop();
 const {puntos}=posicionesRuta(l,332*k,41);
 const lines=[],pins=[];
 l.forEach(({i},j)=>{
  const p=R.pts[i],[x,y]=puntos[j],fin=i===last,stop=i&&!fin;
  const emoji=i===0?'⚓':fin?'🏁':esc(CAT[ids[i-1]]?.e||'📍');
  const color=stop?(pg!=null&&i<=pg?'#39ff9c':'#ff5fc4'):'#ffdb65';
  lines.push(`<path d="M${p}L${x} ${y}" fill="none" stroke="#efffff" stroke-width="${1.2*k}"/><circle cx="${p[0]}" cy="${p[1]}" r="${2*k}" fill="#fff"/>`);
  pins.push(`<g transform="translate(${x} ${y}) scale(${k})" data-parada="${i}"><g class="recto41">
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
 let activo=false,angulo=0,temporizador,ultimo=0,pendiente=0,token=0;
 function orientar(){
  const grados=activo?angulo:0;
  document.querySelectorAll('.rosa41').forEach(el=>{
   el.style.setProperty('--giro',-grados+'deg');el.setAttribute('aria-pressed',String(activo))
  });
  document.querySelectorAll('.mapc:has(.rosa41) .mundo41,#fmmap .mundo41').forEach(el=>{
   if(!activo&&FZ?.seguir&&el.closest('#fmmap'))return;
   const v=el.ownerSVGElement.viewBox.baseVal;
   const escala=activo&&v.width>=320 ? .78 : 1;
   el.style.transformOrigin=(v.x+v.width/2)+'px '+(v.y+v.height/2)+'px';
   el.style.transform='rotate('+(-grados)+'deg) scale('+escala+')';
   el.style.setProperty('--recto',grados+'deg')
  })
 }
 function detener(){
  token++;clearTimeout(temporizador);cancelAnimationFrame(pendiente);pendiente=0;
  if(!activo)return;
  activo=false;angulo=0;ultimo=0;
  window.removeEventListener('deviceorientationabsolute',sensor);window.removeEventListener('deviceorientation',sensor);orientar()
 }
 function sensor(e){
  if(!activo||Date.now()-ultimo<65)return;
  let h=e.webkitCompassHeading;
  if(!Number.isFinite(h)||h<0){
   if(!e.absolute||!Number.isFinite(e.alpha))return;
   const rad=Math.PI/180,b=(e.beta||0)*rad,g=(e.gamma||0)*rad;
   h=-e.alpha+Math.atan2(Math.sin(b)*Math.sin(g),Math.cos(b))/rad
  }
  h+=window.screen?.orientation?.angle||window.orientation||0;
  clearTimeout(temporizador);
  const delta=((h-angulo)%360+540)%360-180;
  angulo+=ultimo?delta*.42:delta;ultimo=Date.now();
  if(!pendiente)pendiente=requestAnimationFrame(()=>{pendiente=0;orientar()})
 }
 async function cambiar(){
  if(activo){detener();return}
  const n=++token,en=V.v==='cliente'&&(clLang||tour(V.id)?.lang)==='en';
  const error=()=>{if(n!==token)return;detener();toast(en?'Compass unavailable · north up':'Brújula no disponible · norte fijo')};
  try{
   const D=window.DeviceOrientationEvent;if(!D)return error();
   if(D.requestPermission&&await D.requestPermission(true)!=='granted')return error();
   if(n!==token||document.hidden||!document.querySelector('.rosa41'))return;
   activo=true;
   if(FZ)FZ.seguir=false;
   window.addEventListener('deviceorientationabsolute',sensor);
   window.addEventListener('deviceorientation',sensor);
   temporizador=setTimeout(error,4200);
   toast(en?'Compass on · tap again for north up':'Brújula activa · toca de nuevo para fijar el norte')
  }catch{error()}
 }
 function vector(x,y){
  if(!activo&&!FZ?.seguir)return [x,y];
  const a=(activo?angulo:FZ.rumbo41||0)*Math.PI/180,k=activo&&FZ?.v[2]>=320 ? .78 : 1;
  return [(x*Math.cos(a)-y*Math.sin(a))/k,(x*Math.sin(a)+y*Math.cos(a))/k]
 }
 function revisar(){
  if(!activo)return;
  const mapa=document.querySelector('.mapc:has(.rosa41)');
  if(document.hidden||(!FZ&&(!mapa||mapa.getBoundingClientRect().bottom<=0||mapa.getBoundingClientRect().top>=innerHeight)))detener();
  else orientar()
 }
 document.addEventListener('visibilitychange',revisar);addEventListener('pagehide',detener);
 return {cambiar,detener,revisar,vector,orientar}
})();
function barra41(t,en,R){
 const l=(a,b)=>en?b:a;
 const paradas=t.stops.map((s,i)=>({e:CAT[s.id]?.e||'📍',n:en&&CAT[s.id]?.en||s.n,id:s.id}));
 if(!paradas.length)return '';
 const ruta=[{e:'⚓',n:l('Salida','Start')},...paradas,{e:'🏁',n:backLabel(t,en)}];
 const min=t.stops.reduce((n,x)=>n+(+x.m||0),0);
 return `${plegable44(`<div class="totales41"><span>🚙 ${l('Manejo','Driving')} <b>${hm(R.ok?R.min:manejoMin(t))}</b></span><span>🌴 ${l('Actividades','Activities')} <b>${hm(min)}</b></span></div>`)}
 <div class="rail40"><div class="pts" style="--n:${ruta.length}"><em><u></u><b aria-hidden="true">${isT(t)?'🚕':'🚙'}</b></em>
 ${ruta.map((x,i)=>`<button type="button" class="pt" aria-label="${esc(x.n)}" data-a="${x.id?'ficha':'volverMapa41'}" data-id="${esc(x.id||'')}"><i>${x.e}</i><span>${esc(x.n)}</span></button>`).join('')}</div></div>
 <button type="button" class="mini41" data-a="volverMapa41"><span data-tm="mini"></span><b>↑ ${l('Mapa','Map')}</b></button>`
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
 if(pts.dataset.actual!==String(actual)){
  pts.dataset.actual=String(actual);
  pts.querySelectorAll('.pt').forEach((b,i)=>{
   b.classList.toggle('pok',i<actual);b.classList.toggle('pon',i===actual);
   if(i===actual)pts.parentElement.scrollLeft=b.offsetLeft-(pts.parentElement.clientWidth-b.offsetWidth)/2
  })
 }
 const sig=!r?(en?'Starts ':'Inicio ')+(t.hora||'—'):z?.actual?(en?'Live GPS':'GPS en vivo'):z?.p?(en?'Last signal':'Última señal'):(en?'Estimated':'Estimado');
 const mini=box.querySelector('[data-tm=mini]');
 mini.textContent=done+'/'+n+(en?' stops':' paradas')+' · '+sig+(z&&s?.k==='d'&&!z.fuera?' · '+f1(z.km)+' km':'');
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
 const v=FZ.v,prev=FZ.rumbo41||0,h=z.actual&&Number.isFinite(z.p.rumbo)?z.p.rumbo:0;
 const ang=FZ.rumbo41=prev+((h-prev)%360+540)%360-180;
 el.style.transformOrigin=(v[0]+v[2]/2)+'px '+(v[1]+v[3]/2)+'px';
 el.style.transform='rotate('+(-ang)+'deg)';
 el.style.setProperty('--recto',ang+'deg');
 document.querySelector('#fullmap .rosa41')?.style.setProperty('--giro',-ang+'deg')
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
