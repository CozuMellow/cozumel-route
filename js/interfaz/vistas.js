// Pantallas, renderizado y conservación de la escritura al actualizar.
const VIEWS={rapidas:()=>listaPlantillas(),miruta:vMiRuta,avisos:vAvisos,lugar:vLugar,resenas:vResenas,barcos:vBarcos,lugares:vLugares,datos:vDatos,todos:vTodos,dia:vDia,tour:vTour,nuevo:vNuevo,cierre:vCierre,precios:vPrecios,hist:vHist,detalle:vDetalle,rep:vRep,cliente:vCliente,qr:vQr};
let lastV='',lastHTML='';
function crece(x){x.style.height='auto';x.style.height=x.scrollHeight+2+'px'}
function cmSync(box){
  const now=document.timeline?.currentTime;
  if(now==null)return;
  box.querySelectorAll('.cm-flow').forEach(line=>{
    for(const anim of line.getAnimations())if(anim.animationName==='cmFlow'&&anim.playState==='running')anim.startTime=now-now%1100;
  });
}
const MAPIO='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const e of entries){
    e.target.classList.toggle('cm-paused',!e.isIntersecting);
    if(e.isIntersecting)cmSync(e.target);
  }
}):null;
function vigilaMapas(){
  MAPIO?.disconnect();
  document.querySelectorAll('.mapc svg').forEach(svg=>MAPIO?MAPIO.observe(svg):cmSync(svg));
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(S&&document.querySelector('#say'))registrarLectura();cmSync(document);if(S&&(ready||CLIENTE))tick()}});
let resena34;
function alinearResena34(){
 resena34?.disconnect();
 const c=document.querySelector('.opinion46'),qr=c?.querySelector('svg'),btn=c?.querySelector('.review42');
 if(!qr||!btn)return;
 const medir=()=>{
  const dy=qr.getBoundingClientRect().bottom-c.getBoundingClientRect().top-c.clientTop-btn.offsetTop-btn.offsetHeight;
  const titulo=c.querySelector('strong'),nota=c.querySelector('span');
  const espacio=(nota?.offsetHeight?nota:btn).offsetTop-titulo.offsetTop-titulo.offsetHeight-2;
  c.style.setProperty('--ajuste34',Math.max(-Math.max(0,espacio),Math.min(0,dy))+'px')
 };
 medir();
 if(typeof ResizeObserver!=='undefined'){resena34=new ResizeObserver(medir);resena34.observe(c);resena34.observe(qr);resena34.observe(btn)}
}
function render(){
  if(!CLIENTE&&typeof bitacora8!=="undefined")bitacora8.revisar();
  jornada.recuperar();pestanas.validar();
  ubicacion.actualizar();if(V.v==="acceso")return;
  if(CLIENTE&&V.expirada){pintaCerrada();return}
  syncHist();pintaReloj();if(!CLIENTE){gpsSync();gpsPinta()}
  if(!CLIENTE&&V.v!=='cliente'&&V.v!=='equipo')app().setAttribute('data-panel',V.v);
  else app().removeAttribute('data-panel');
  const finCliente=V.v==='cliente'&&cerrada(tour(V.id)||{});
  app().classList.toggle('cm-farewell',!!finCliente);
  app().classList.toggle('cm-tour',V.v==='equipo'||V.v==='cliente'&&!finCliente&&clPage===1);
  if(V.v==='nuevo'){
    V.extras=document.querySelector('#opciones')?.open??V.extras;
    const otros=document.querySelector('#resPaso3 .lugLista details');
    if(otros)V.masParadas=otros.dataset.abierto!==undefined&&otros.closest('.filtrando')?otros.dataset.abierto==='true':otros.open;
  }
  registrarLectura();
  const ventanaPrevia=app().querySelector('.sheet:has(>.contenidoHoja)')?.dataset.ventana;
  recordar38();const key=V.v+clPage+(finCliente?'fin':'');
  if(key!==lastV&&!(V.v==="cliente"&&lastV.startsWith("cliente")&&!finCliente)){const a=app();a.classList.remove('entra');void a.offsetWidth;a.classList.add('entra');clearTimeout(window.__en);window.__en=setTimeout(()=>a.classList.remove('entra'),200)}
  app().classList.toggle('dia',V.v==='dia');app().classList.toggle('cli',V.v==='cliente');app().classList.toggle('p0',V.v==='cliente'&&clPage===0&&!cerrada(tour(V.id)||{}));app().classList.toggle('p2',V.v==='cliente'&&clPage===2&&!cerrada(tour(V.id)||{}));MREGN=0;const html=VIEWS[V.v]()+(sheet?sheetHTML():'');if(html===lastHTML&&key===lastV){tick();return}lastHTML=html;app().innerHTML=html;
  guiaOS.modo();afterCM();alinearResena34();
  if(!CLIENTE&&sheet&&typeof consultarAvisos==="function")consultarAvisos();
  document.querySelectorAll('textarea.crece').forEach(crece);
  tick();const hl=document.querySelector('.hilo');if(hl)hl.scrollTop=hl.scrollHeight;restaurar38();
  const flotante=app().querySelector('.sheet:has(>.contenidoHoja)');
  if(flotante){
    const fondo=app().querySelector('main.jornada');
    if(fondo)fondo.inert=true;
    if(ventanaPrevia!==sheet)flotante.querySelector('.x')?.focus({preventScroll:true});
  }else if(!sheet&&ventanaPrevia&&V.v==='jornada'){
    app().querySelector('.jAccesos [data-dest="'+CSS.escape(ventanaPrevia)+'"]')?.focus({preventScroll:true});
  }
  if(V.v==='datos'&&sheet==='gps37')comprobar37();
  flota();lastV=key;
  vigilaMapas();
  if(V.v==="cliente"&&!finCliente)pestanas.preparar();
  if(typeof avisosTour!=="undefined")avisosTour.inicio();
}
let tT=0;function toast(m){const e=document.querySelector('#toast');e.textContent=m;e.className='on';clearTimeout(tT);tT=setTimeout(()=>e.className='',2600)}
const escribiendo=()=>document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);
function repinta(){
  if(!escribiendo()){render();return}
  const a=document.activeElement,id=a.id,val=a.value;
  if(id==='say'){const start=a.selectionStart,end=a.selectionEnd;render();const n=document.querySelector('#say');if(n){n.value=val;n.focus({preventScroll:true});n.setSelectionRange(start,end);growCM(n)}}
}
