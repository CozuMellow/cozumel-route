/* Identidad y posición del vehículo sobre el trazado original. */
const tonos40={azul:'#319aff',blanco:'#ffffff',negro:'#222238',rosa:'#ff58b6',rosado:'#ff58b6',verde:'#58eb94',amarillo:'#ffdc41',rojo:'#ff4646',naranja:'#ff8e38',gris:'#b8c5d4',morado:'#ae73ef',turquesa:'#24eee9'};
function color40(t){
 const valor=t.pintura||t.colorMapa||(!CLIENTE&&flota38().find(u=>u.n===t.unidad&&u.tipo===t.v)?.color)||'';
 return /^#[a-f0-9]{6}$/i.test(valor)?valor:tonos40[normal38(valor)]||(isT(t)?'#ffffff':'#319aff')
}
function paleta40(t){
 return `<label>Color del vehículo en esta salida<select data-d="pintura"><option value="">Usar color de la flota</option>${Object.keys(tonos40).filter(x=>x!=='rosado').map(n=>`<option value="${n}" ${t.pintura===n?'selected':''}>${n[0].toUpperCase()+n.slice(1)}</option>`).join('')}</select></label>`
}
function marcaVehiculo40(t){
 return {color:color40(t),tipo:isT(t)?'taxi':t.v,jrc:jeep(t)}
}
function coche40(m,k,q){
 if(m.jrc)return `<g data-k9="${k}" class="cm-car movil40" style="transform:translate(${q[0]}px,${q[1]}px)"><g transform="scale(${k})"><path class="guia9" stroke="#fff3be" stroke-width="1.5"/><circle r="3" fill="#53fff2" stroke="#190e31"/><g class="insignia9"><circle class="pulso40" r="18" fill="#6dffe4"/><circle class="aro40" r="17" stroke="#ffe5a0" stroke-width="1.6" fill="white"/><g class="recto41"><title>JRC · Jeep Riders Cozumel</title><image href="img/jeep-riders-sello.jpg" x="-16" y="-16" width="32" height="32" style="clip-path:circle(49% at center);transform-box:fill-box"/></g></g></g></g>`;
 const color=/^#[a-f0-9]{6}$/i.test(m.color)?m.color:'#319aff';
 const buggy=m.tipo==='buggy',taxi=m.tipo==='taxi',otro=m.tipo==='otro';
 return `<g class="cm-car movil40" style="transform:translate(${q[0]}px,${q[1]}px)">
 <g transform="scale(${k})"><circle class="pulso40" r="18" fill="#6dffe4"/><circle class="aro40" r="17" stroke="#65ffe5" stroke-width="1.6" fill="#19082f"/>
 <g transform="translate(0 -3.7)"><g class="rumbo40">
 <path d="M0 -12l-3 3h6Z" fill="#67ffed"/>
 <path d="M-6 -6v3m0 6v3M6 -6v3m0 6v3" stroke="#04050d" stroke-width="3.5" stroke-linecap="round"/>
 <rect x="-5" y="-8" width="10" height="16" rx="${taxi||otro?4:1.7}" fill="${color}" stroke="white" stroke-width=".65"/>
 <path d="M-4 -4h8l-1 3h-6ZM-3 3h6l1 2h-8Z" fill="#102438"/>
 ${buggy?'<path d="M-5 -3L5 5M5 -3L-5 5" stroke="#121634" stroke-width="1.4"/>':taxi?'<rect x="-3.8" y="0" height="2" width="7.6" fill="#ffd74c"/>':otro?'':'<rect x="-3" y="6" width="6" height="3" rx="1" fill="#12152c"/>'}
 </g></g><text text-anchor="middle" font-family="system-ui" font-weight="900" font-size="8" y="12.8" fill="white">${m.jrc?'JRC':'TAXI'}</text></g></g>`
}
// Proyectar exclusivamente sobre el tramo activo evita confundir la ida y el regreso.
function proyeccion40(path,q){
 let total=0,avance=0,error=Infinity;
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y,d=Math.hypot(dx,dy);
  if(!d)continue;
  const f=Math.min(1,Math.max(0,((q[0]-x)*dx+(q[1]-y)*dy)/(d*d)));
  const h=Math.hypot(q[0]-x-dx*f,q[1]-y-dy*f);
  if(h<error){error=h;avance=total+d*f}
  total+=d
 }
 return {fraccion:total?avance/total:0,metros:error*RT.KMPX*1000}
}
function calculo40(t,R,local=null){
 const p=local||ubicacion.punto(t),actual=!!p&&Date.now()-p.ts<45000&&(!!local||navigator.onLine!==false);
 if(!t.run)return {p,actual,pg:0,q:p?RT.gps2px(p.lat,p.lon):null,fuera:true};
 let pg=progDe(t,R);
 const i=t.run.segs.slice(0,t.run.cur).filter(s=>s.k==='d').length,s=curSeg(t);
 const q=p?RT.gps2px(p.lat,p.lon):null;
 const tramo=R.legs[Math.min(i,R.legs.length-1)];
 const proy=q&&s.k==='d'?proyeccion40(tramo.path,q):null;
 const sendero=tramo.inicioJade||tramo.finJade;
 const fuera=proy&&!sendero&&proy.metros>350;
 if(actual&&proy&&!fuera&&!sendero)pg=i+proy.fraccion;
 const destino=t.stops[i],lugar=destino&&CAT[destino.id];
 const frac=s.k==='s'?0:Math.min(1,Math.max(0,pg-i));
 const km=tramo.km*(1-frac),min=Math.round(tramo.min*(1-frac)+(s.k==='s'?Math.max(0,left(s)/60000):0));
 return {p,q,actual,pg,fuera,destino,lugar,km,min}
}
function pintar40(t,R,raiz,mp,en,local=null){
 const z=calculo40(t,R,local),L=(a,b)=>en?b:a;
 const visible=!!(t.run||z.q);
 let estado,destino,detalle;
 if(!t.run){
  const g=encG(t),nombre=t.encN||ENC[t.enc]?.[en?'en':'n']||t.meet?.[en?'en':'es'];
  estado=z.p?(z.actual?L('GPS en vivo','Live GPS'):L('Última señal','Last signal'))+' · '+clock(z.p.ts):L('Esperando señal GPS','Waiting for GPS');
  destino=L('Tu guía va en camino','Your guide is on the way')+(nombre?' · '+nombre:'');
  detalle=z.actual&&gOk(g)?'≈ '+f1(gDist([z.p.lat,z.p.lon],g)/1000)+L(' km en línea recta',' km straight-line distance'):''
 }else{
  estado=z.actual?L('GPS en vivo','Live GPS'):z.p?L('Última señal','Last signal')+' · '+clock(z.p.ts):L('Avance estimado','Estimated progress');
  destino=L('Siguiente · ','Next · ')+(z.destino?(en&&z.lugar?.en||z.destino.n):backLabel(t,en));
  detalle=z.fuera?L('Fuera del trazado · distancia pendiente','Off route · distance unavailable'):'≈ '+f1(z.km)+' km · '+z.min+' min'
 }
 const pintar=box=>{
  if(!box)return;
  RT.advance(box,R,z.pg,z.q);
  const el=box.querySelector('.movil40');
  if(!el)return;
  el.style.visibility=visible?'':'hidden';
  el.classList.toggle('vivo',z.actual);
  const giro=el.querySelector('.rumbo40');
  if(giro&&Number.isFinite(z.p?.rumbo)){
   const ant=+giro.dataset.angulo||0;
   const ang=ant+((z.p.rumbo-ant+540)%360+360)%360-180;
   giro.dataset.angulo=String(ang);giro.style.transform='rotate('+ang+'deg)'
  }
 };
 pintar(mp);
 raiz.querySelectorAll('[data-a="centrar40"]').forEach(b=>b.disabled=!visible);
 if(raiz===document&&FZ?.o.live){
  const boton=document.querySelector('#fullmap [data-a="centrar40"]');
  if(boton){boton.setAttribute("aria-pressed",String(!!FZ.seguir));const texto=textoSeguir(en,FZ.seguir);if(boton.textContent!==texto)boton.textContent=texto}
  if(visible&&FZ.seguir&&!FZ.pts.size){
   const pin=mp.querySelector('.movil40'),q=z.q||pin?.style.transform.match(/-?[\d.]+/g)?.map(Number);
   if(q){const [,,w,h]=FZ.v;fzSet([q[0]-w/2,q[1]-h/2,w,h])}
  }
  seguir41(z);FZ.o.prog=z.pg;FZ.o.posicion40=z.q;pintar(document.getElementById('fmmap'))}
 const escribe=(sel,v)=>raiz.querySelectorAll(sel).forEach(el=>{if(el.textContent!==v)el.textContent=v});
 escribe('[data-gps-label]',estado);escribe('[data-gps-dest]',destino);
 escribe('[data-gps-eta]',detalle);
 return z
}
function textoSeguir(en,activo=false){
 return activo?(en?'Stop following':'Dejar de seguir'):(en?'Follow my route':'Seguir mi recorrido')
}
function tarjeta40(t,en,ampliado=false){
 if(!isLive(t)&&!ubicacion.canal(t))return '';
 return `<div class="gps40">${ampliado?'':'<button type="button" data-a="centrar40">'+textoSeguir(en)+'</button>'}<b data-gps-label>${!t.run?(en?'Waiting for GPS':'Esperando señal GPS'):(en?'Estimated progress':'Avance estimado')}</b><span data-gps-dest></span><small data-gps-eta></small></div>`
}
function centrar40(){
 const box=document.getElementById('fmmap'),pin=box?.querySelector('.movil40');
 if(!pin||!FZ)return;
 const q=pin.style.transform.match(/-?[\d.]+/g)?.map(Number);
 if(!q||q.length<2)return;
 const w=FZ.v0[2]/3,h=FZ.v0[3]/3;
 fzSet([q[0]-w/2,q[1]-h/2,w,h],true);
 relojRuta(document)
}
A.centrar40=()=>{
 const svg=document.querySelector('[data-tm="mapa"] svg[data-mid]');
 if(svg){norte41.detener();mapaFull(svg.dataset.mid);FZ.seguir=true;relojRuta(document);centrar40()}
 return false
};
function tema40(c,i){
 const n=normal38((c.n||'')+' '+(c.en||''));
 const tipo=[/abeja|bee friendly/,/playa|beach|snorkel/,/ruina|maya|cueva|cedral|rancho/,/comida|restaurant|mirador/,/tequila|mojito/,/faro|punta sur/,/centro|aeropuerto|artesania/].findIndex(re=>re.test(n));
 return 'ambiente'+(tipo<0?i%7:tipo)
}
function firma40(){
 return '<span class="firma40">'+cmLogo.slice(cmLogo.indexOf('<svg'),cmLogo.indexOf('</svg>')+6)+'<span>Cozumel <small lang="en">Powered by <b>CozuMellow</b></small></span></span>'
}
const ola40='<svg class="ola40" viewBox="0 0 320 32" preserveAspectRatio="none" aria-hidden="true"><path d="M0 13 Q46 -3 115 16 T240 13 T330 11 V32H0Z" fill="currentColor" opacity=".15"/><path d="M0 12 C97 -12 109 40 217 17 Q280 2 330 14M-5 23 Q57 10 133 22 T320 9" stroke="currentColor" fill="none" stroke-width="1.3"/></svg>';
function info40(){
 const t=tour(V.id);if(!isLive(t)&&!ubicacion.canal(t))return;
 const en=V.v==='cliente'&&(clLang||t.lang)==='en';
 modalCM(isT(t)?'Taxi':veh(t)||'GPS', '<div class="gps40"><b data-gps-label></b><span data-gps-dest></span><small data-gps-eta></small></div>',null);
 relojRuta(document)
}
function isla40(){
 const p=MAPA.isl.filter((_,i)=>i%3===0).join(' ');
 return `<svg class="isla40" aria-hidden="true" viewBox="0 0 340 400" fill="currentColor"><polygon points="${p}"/><path d="M248 370Q294 295 268 220Q250 286 207 276Q217 232 258 215Q218 219 186 242Q198 190 254 201Q211 148 188 158Q250 137 266 194Q283 144 331 157Q301 166 282 201Q332 184 339 236Q312 212 282 217Q324 231 308 276L278 229Q309 317 270 370Z"/></svg>`
}
// La coordenada y el centro de seguimiento permanecen en q. Solo se aparta el sello.
function separar9(car,svg,q){
 const k=Number(car.dataset.k9);
 const sitios=Array.from(svg.querySelectorAll('[data-x9]'),p=>[(+p.dataset.x9-q[0])/k,(+p.dataset.y9-q[1])/k]);
 const libre=([x,y])=>sitios.every(([a,b])=>Math.hypot(a-x,b-y)>42);
 const posiciones=[[0,0],[32,21],[0,40],[-32,21],[39,0],[-39,0],[0,-43],[35,-32],[-35,-32],[0,59]];
 const [x,y]=posiciones.find(libre)||[0,59];
 car.querySelector('.insignia9').setAttribute('transform','translate('+x+' '+y+')');
 car.querySelector('.guia9').setAttribute('d',x||y?'M0 0L'+x+' '+y:'')
}
