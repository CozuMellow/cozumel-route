// Historial, tecla Escape y gesto de regreso.
/* ---- regresar con el gesto o botón "atrás" del celular, sin minimizar la app ---- */
const PADRE={rapidas:'datos',avisos:'datos',lugar:'lugares',miruta:'lugares'};
const fmAbierto=()=>{const f=document.getElementById('fullmap');return !!(f&&f.style.display==='flex')};
function enCasa(){if(personal38&&!fmAbierto()&&!V.id&&!V.interno)return true;if(fmAbierto()||reloj||sheet||porBorrar||quitar)return false;if(V.v==='cliente')return CLIENTE?clPage===0:false;return V.v==='dia'}
function cierraFull(){clearTimeout(fzT);clearTimeout(FZ?.cierre);const f=document.getElementById('fullmap');if(f){f.style.display='none';f.onpointerdown=null;requestAnimationFrame(()=>{if(!FZ&&f.style.display==='none')f.replaceChildren()})}const volver=FZ?.volver;FZ=null;norte41.revisar();document.documentElement.classList.remove('fmopen');if(volver?.isConnected)volver.focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open]'))return;
  if(fmAbierto()){cierraFull();syncHist()}
  else if(reloj){reloj=null;pintaReloj();syncHist()}
  else if(sheet&&document.querySelector('#app[data-panel] .sheet [data-a=close]')){atras();syncHist()}});
function atras(){
  const captura=document.querySelector('dialog.capver[open]');
  if(captura){captura.close();syncHist();return}
  if(fmAbierto())cierraFull();
  else if(personal38)turno38({});
  else if(reloj)reloj=null;
  else if(sheet){sheet=null;PK=null}
  else if(porBorrar)porBorrar=null;
  else if(V.v==='hist'&&(V.hCard||V.hMenu))A.hCerrar();
  else if(V.v==='detalle')V={v:'hist'};
  else if(quitar)quitar=false;
  else if(V.v==='cliente'){if(clPage!==0)clPage=0;else if(!CLIENTE)V={v:'dia'}}
  else if(V.v==='lugar'){V={v:(LD&&LD.volver)||'lugares'};LD=null}
  else{V={v:PADRE[V.v]||'dia'};draft=null}
  render()}
let sinPop=false;
function syncHist(){try{const st=history.state&&history.state.cm;if(!enCasa()&&!st)history.pushState({cm:1},'');else if(enCasa()&&st){sinPop=true;history.back()}}catch(e){}}
addEventListener('popstate',()=>{if(sinPop){sinPop=false;return}if(!enCasa())atras();else syncHist()});
/* iPhone instalado como app: deslizar desde la orilla izquierda para regresar */
if(navigator.standalone){let sx=null,sy=0;addEventListener('touchstart',e=>{const q=e.touches[0];sx=e.touches.length===1&&!fmAbierto()&&q.clientX<22?q.clientX:null;sy=q.clientY},{passive:true});
  addEventListener('touchend',e=>{if(sx==null)return;const q=e.changedTouches[0];if(q.clientX-sx>70&&Math.abs(q.clientY-sy)<60&&!enCasa())atras();sx=null},{passive:true})}
// Solo el encabezado arrastra una hoja. El contenido mantiene el scroll vertical.
(()=>{
 let drag=null;
 function cancelar(){
  if(drag)drag.el.style.removeProperty('translate');
  drag=null
 }
 document.addEventListener('touchstart',e=>{
  cancelar();
  if(!sheet||fmAbierto()||e.touches.length!==1||e.target.closest('button,a,input,select,textarea'))return;
  const el=e.target.closest('.sheet');
  if(!el||el.matches('#app[data-panel] .sheet:not(.bsh,.rg-hoja)')||(!e.target.closest('.top')&&e.touches[0].clientY-el.getBoundingClientRect().top>30))return;
  drag={el,x:e.touches[0].clientX,y:e.touches[0].clientY,dy:0,key:sheet}
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(!drag)return;
  const p=e.touches[0];
  if(e.touches.length!==1||Math.abs(p.clientX-drag.x)>Math.max(14,p.clientY-drag.y))return cancelar();
  drag.dy=Math.max(0,p.clientY-drag.y);
  if(drag.dy>6&&e.cancelable)e.preventDefault();
  drag.el.style.translate='0 '+drag.dy+'px'
 },{passive:false});
 document.addEventListener('touchcancel',cancelar,{passive:true});
 document.addEventListener('touchend',()=>{
  const cerrar=drag&&drag.dy>=76&&drag.key===sheet&&drag.el.isConnected;
  cancelar();if(cerrar)atras()
 },{passive:true})
})();
