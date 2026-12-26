/* Una sola página contigua, aislada para que sus controles, SVG y chat
   no reciban eventos ni lecturas hasta confirmar el desplazamiento. */
const pestanas=(()=>{
 let toque=null,par=null,capa=null,marco=0,fin=null,ignorarHasta=0;
 const pausa=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mover=x=>'translate3d('+x+'px,0,0)';
 function preparar(){
  if(capa||!document.body?.attachShadow||pausa())return;
  capa=document.createElement('div');
  capa.hidden=true;capa.inert=true;capa.setAttribute('aria-hidden','true');
  capa.className='cm-adyacente';
  const raiz=capa.attachShadow({mode:'open'});
  for(const link of document.querySelectorAll('link[rel="stylesheet"]'))raiz.append(link.cloneNode());
  const pagina=document.createElement('div');pagina.id='app';raiz.append(pagina);
  document.body.append(capa)
 }
 function limpiar(){
  toque=null;
  if(marco)cancelAnimationFrame(marco);
  marco=0;
  if(!par)return;
  if(fin){for(const a of fin)a.cancel();fin=null}
  par.actual.style.removeProperty('--avance23');
  par.actual.classList.remove('cm-arrastre');
  capa.hidden=true;capa.shadowRoot.getElementById('app').replaceChildren();
  par=null
 }
 function mostrar(i){
  preparar();
  const actual=app();
  if(!capa||!actual.animate||pausa())return false;
  const caja=actual.getBoundingClientRect(),signo=Math.sign(i-clPage);
  const raiz=capa.shadowRoot;
  if([...raiz.querySelectorAll('link[rel="stylesheet"]')].some(link=>!link.sheet))return false;
  const vista=raiz.getElementById('app');
  vista.className='cli '+['p0','cm-tour','p2'][i];
  vista.innerHTML=vCliente(i);
  const tabs=actual.querySelector('.tabs13');
  if(!tabs||!vista.querySelector('.tabs13'))return false;
  const borde=tabs.getBoundingClientRect().bottom;
  // Conservar el mismo flujo y los estilos :has(>.tabs13) que tendrá al entrar.
  // La capa empieza bajo la navegación real, incluso si está pegada arriba.
  vista.style.transform='none';
  capa.style.top=borde+'px';
  actual.classList.remove('entra');
  actual.classList.add('cm-arrastre');
  Object.assign(capa.style,{width:caja.width+'px',left:caja.left+'px',transform:mover(signo*caja.width)});
  capa.hidden=false;
  ajustarGracias26(raiz);
  if(i===0)encajarInicio28(raiz);
  const cabecera=vista.querySelector('.tabs13').getBoundingClientRect().bottom-capa.getBoundingClientRect().top;
  vista.style.transform='translateY('+(-cabecera)+'px)';
  const hilo=vista.querySelector('.hilo');
  if(hilo){growCM(vista.querySelector('#say'));hilo.scrollTop=hilo.scrollHeight}
  if(i===1){relojRuta(vista);cmSync(vista)}
  par={actual,i,signo,ancho:caja.width,x:0,id:V.id};
  return true
 }
 function pintar(){
  marco=0;if(!par)return;
  const {actual,x,signo,ancho}=par;
  actual.style.setProperty('--avance23',x+'px');
  capa.style.transform=mover(x+signo*ancho)
 }
 function activar(i){
  A.clp({i});render();window.scrollTo(0,0)
 }
 function soltar(aceptar){
  toque=null;
  if(!par||fin)return;
  if(marco){cancelAnimationFrame(marco);pintar()}
  const p=par,dist=p.signo*p.ancho,destino=aceptar?-dist:0;
  const terminar=()=>{
   if(par!==p)return;
   limpiar();
   if(aceptar&&V.v==='cliente'&&V.id===p.id&&!V.expirada&&!sheet&&!fmAbierto())activar(p.i)
  };
  if(pausa()||Math.abs(destino-p.x)<1){terminar();return}
  const opciones={duration:135+165*Math.abs(destino-p.x)/p.ancho,easing:'cubic-bezier(.22,.7,.24,1)',fill:'forwards'};
  fin=[...p.actual.querySelectorAll(':scope > .tabs13 ~ *')].map(el=>
   el.animate([{translate:p.x+'px'},{translate:destino+'px'}],opciones));
  fin.push(capa.animate([{transform:mover(p.x+dist)},{transform:mover(destino+dist)}],opciones));
  Promise.all(fin.map(a=>a.finished)).then(terminar,()=>{if(par===p)limpiar()})
 }
 function ir(i){
  if(i===clPage||fin)return;
  limpiar();
  if(mostrar(i))soltar(true);else activar(i)
 }
 // El panel y la ficha se mantienen a escala. El mapa ampliado
 // gestiona sus dos punteros directamente, sin cancelar su captura.
 function protegerEscala(e){
  if(!e.cancelable)return;
  const zona=e.target.closest?.('#app, #fullmap');
  if(!zona&&!fmAbierto()&&V.v!=='cliente'&&!CLIENTE)return;
  if(e.type==='touchmove'&&(e.touches.length<2||e.target.closest?.('#fmmap, .cm-crop canvas')))return;
  e.preventDefault()
 }
 for(const tipo of ['gesturestart','gesturechange','touchmove']){
  document.addEventListener(tipo,protegerEscala,{passive:false,capture:true})
 }
 function inicio(e){
  if(fin)return;
  limpiar();
  if(e.touches.length>1&&!fmAbierto()&&(V.v==='cliente'||e.target.closest?.('#app'))){
   ignorarHasta=Date.now()+420;return
  }
  ignorarHasta=0;
  if(e.touches.length!==1||V.v!=='cliente'||V.expirada||sheet||fmAbierto())return;
  const t=tour(V.id),q=e.touches[0];
  if(!t||cerrada(t)||q.clientX<28||q.clientX>innerWidth-28||
    e.target.closest('input,textarea,.chips,.pts,dialog,.capver,[contenteditable]'))return;
  toque={x:q.clientX,y:q.clientY,t:Date.now(),dir:0}
 }
 function moverDedo(e){
  if(!toque)return;
  if(e.touches.length!==1){soltar(false);return}
  const q=e.touches[0],dx=q.clientX-toque.x,dy=q.clientY-toque.y;
  if(!toque.dir){
   if(Math.max(Math.abs(dx),Math.abs(dy))<9)return;
   if(Math.abs(dx)<1.35*Math.abs(dy)){toque=null;return}
   toque.dir=-Math.sign(dx);
   const i=clPage+toque.dir;
   if(i<0||i>2){toque=null;return}
   mostrar(i)
  }
  if(!par)return;
  par.x=-par.signo*Math.min(par.ancho,Math.max(0,-par.signo*dx));
  if(!marco)marco=requestAnimationFrame(pintar)
 }
 function levantar(e){
  if(!toque)return;
  const q=e.changedTouches[0],dx=q.clientX-toque.x,dy=q.clientY-toque.y;
  const dir=toque.dir||-Math.sign(dx),i=clPage+dir;
  const distancia=-dir*dx,ancho=par?.ancho||Math.min(innerWidth,430);
  const ok=i>=0&&i<=2&&(toque.dir||Math.abs(dx)>1.35*Math.abs(dy))&&
    (distancia>=ancho*.27||(distancia>36&&distancia/Math.max(1,Date.now()-toque.t)>.48));
  if(toque.dir||ok)ignorarHasta=Date.now()+360;
  if(par)soltar(ok);
  else{toque=null;if(ok)ir(i)}
 }
 addEventListener('touchstart',inicio,{passive:true});
 addEventListener('touchmove',moverDedo,{passive:true});
 addEventListener('touchend',levantar,{passive:true});
 addEventListener('touchcancel',()=>soltar(false),{passive:true});
 addEventListener('orientationchange',limpiar);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)limpiar()});
 document.addEventListener('click',e=>{
  if(fin||(e.detail&&Date.now()<ignorarHasta)){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 return {ir,preparar,limpiar,validar(){
  if(par&&(V.v!=='cliente'||V.id!==par.id||V.expirada||sheet||!tour(V.id)||cerrada(tour(V.id))))limpiar()
 }}
})();

