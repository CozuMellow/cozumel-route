/* Ruta CozuMellow · Arranque: pantallas, navegación (atrás), acciones, eventos y conexión con Firebase */
const VIEWS={rapidas:()=>listaPlantillas(),miruta:vMiRuta,avisos:vAvisos,lugar:vLugar,resenas:vResenas,barcos:vBarcos,lugares:vLugares,datos:vDatos,todos:vTodos,dia:vDia,tour:vTour,nuevo:vNuevo,cierre:vCierre,precios:vPrecios,hist:vHist,detalle:vDetalle,rep:vRep,cliente:vCliente,qr:vQr};
let lastV='',lastHTML='';
function crece(x){x.style.height='auto';x.style.height=x.scrollHeight+2+'px'}
/* escribir la hora con el teclado: 930, 9:30, 1430… (1 a 6 = pm, 7 a 11 = am, 13+ = 24 h) */
function leeHora(v){const d=String(v).replace(/[^\d:]/g,'');let h,mi;
  if(d.includes(':')){const[a,b]=d.split(':');h=+a;mi=+(b||0)}else if(d.length<=2){h=+d;mi=0}else{h=+d.slice(0,-2);mi=+d.slice(-2)}
  if(!d||isNaN(h)||isNaN(mi)||h>23||mi>59)return null;if(h<13){h=h%12;if(h>=1&&h<=6||h===0&&/^0?12/.test(d))h+=12}return h*60+mi}
/* 9 → "9:" · 915 → "9:15" · 1030 → "10:30" (al borrar no se agregan los dos puntos) */
function fmtHora(raw,del){const d=raw.replace(/\D/g,'').slice(0,4);if(!d)return '';const h1=+d[0],hl=d.length===4?2:h1>1?1:d.length>=2&&+d.slice(0,2)<=12?2:1;
  if(d.length<=hl)return d+(!del&&d.length===hl&&(hl===2||h1>1)?':':'');return d.slice(0,hl)+':'+d.slice(hl,hl+2)}
document.addEventListener('input',e=>{if(!e.target.classList.contains('rin')||!reloj)return;
  {const x=e.target,f=fmtHora(x.value,/^delete/.test(e.inputType||''));if(f!==x.value){x.value=f;try{x.setSelectionRange(f.length,f.length)}catch(_){}}}
  let m=leeHora(e.target.value);
  const h=Number(e.target.value.split(':')[0]);
  if(m!==null&&h>=1&&h<=12)m=m%720+(reloj.m>=720?720:0);
  e.target.classList.toggle('mal',m==null&&e.target.value!=='');if(m==null)return;reloj.m=m;
  const r=e.target.closest('.reloj');r.querySelectorAll('.rap button').forEach(b=>b.classList.toggle('on',b.dataset.v===ampm(m)));r.querySelectorAll('[data-a=hh]').forEach(b=>b.classList.toggle('on',+b.dataset.n===Math.floor(m/60)));r.querySelectorAll('[data-a=hm]').forEach(b=>b.classList.toggle('on',+b.dataset.n===m%60))});
document.addEventListener('focusin',e=>{const x=e.target;if(!x.classList.contains('rin'))return;x.select();setTimeout(()=>{if(x.value===x.defaultValue)x.select()},0)});
document.addEventListener('focusout',e=>{if(e.target.classList.contains('rin')&&reloj){e.target.value=hora12(reloj.m);e.target.classList.remove('mal')}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('rin'))e.target.blur()});
// Un toque conserva la entrada numérica. El arrastre modifica solo la columna elegida.
function deslizarHora34(x){
 let arrastre=null;
 x.onpointerdown=e=>{
  if(!reloj||!e.isPrimary||e.button!==0)return;
  const r=x.getBoundingClientRect();
  arrastre={id:e.pointerId,y:e.clientY,m:reloj.m,hora:e.clientX-r.left<r.width*(x.value.indexOf(':')===1 ? .41 : .5),pasos:0};
  x.setPointerCapture(e.pointerId)
 };
 x.onpointermove=e=>{
  const a=arrastre;if(!a||!reloj||e.pointerId!==a.id)return;
  const pasos=Math.trunc((a.y-e.clientY)/18);
  if(pasos===a.pasos)return;
  a.pasos=pasos;a.movido=true;
  reloj.m=a.hora?((a.m+pasos*60)%1440+1440)%1440:a.m-a.m%60+((a.m%60+pasos)%60+60)%60;
  x.value=hora12(reloj.m);x.classList.remove('mal');
  const r=x.closest('.reloj');
  r.querySelectorAll('.rap button').forEach(b=>b.classList.toggle('on',b.dataset.v===ampm(reloj.m)));
  r.querySelectorAll('[data-a=hm]').forEach(b=>b.classList.toggle('on',+b.dataset.n===reloj.m%60))
 };
 x.onpointerup=x.onpointercancel=e=>{
  const a=arrastre;if(!a||a.id!==e.pointerId)return;
  arrastre=null;
  if(!reloj||!a.movido)return;
  if(e.type==='pointercancel')reloj.m=a.m;
  x.blur();document.getElementById('rj')._h=null;pintaReloj()
 }
}
function pintaReloj(){
  let e=document.querySelector('#rj');const h=reloj?relojHTML():'';
  if(!e){if(!h)return;e=document.body.appendChild(document.createElement('div'));e.id='rj'}
  if(e._h!==h){e._h=h;e.innerHTML=h;const x=e.querySelector('.rin');if(x)deslizarHora34(x)}
}
/* ---- regresar con el gesto o botón "atrás" del celular, sin minimizar la app ---- */
const PADRE={rapidas:'datos',avisos:'datos',lugar:'lugares',miruta:'lugares'};
const fmAbierto=()=>{const f=document.getElementById('fullmap');return !!(f&&f.style.display==='flex')};
function enCasa(){if(personal38&&!fmAbierto()&&!V.id&&!V.interno)return true;if(fmAbierto()||reloj||sheet||porBorrar||quitar)return false;if(V.v==='cliente')return CLIENTE?clPage===0:false;return V.v==='dia'}
function cierraFull(){clearTimeout(fzT);clearTimeout(FZ?.cierre);const f=document.getElementById('fullmap');if(f){f.style.display='none';f.onpointerdown=null;requestAnimationFrame(()=>{if(!FZ&&f.style.display==='none')f.replaceChildren()})}const volver=FZ?.volver;FZ=null;norte41.revisar();document.documentElement.classList.remove('fmopen');if(volver?.isConnected)volver.focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fmAbierto()){cierraFull();syncHist()}});
function atras(){
  if(fmAbierto())cierraFull();
  else if(personal38)turno38({});
  else if(reloj)reloj=null;
  else if(sheet){sheet=null;PK=null}
  else if(porBorrar)porBorrar=null;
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
  pestanas.validar();
  ubicacion.actualizar();if(V.v==="acceso")return;
  if(CLIENTE&&V.expirada){pintaCerrada();return}
  syncHist();pintaReloj();if(!CLIENTE){gpsSync();gpsPinta()}
  const finCliente=V.v==='cliente'&&cerrada(tour(V.id)||{});
  app().classList.toggle('cm-farewell',!!finCliente);
  app().classList.toggle('cm-tour',V.v==='equipo'||V.v==='cliente'&&!finCliente&&clPage===1);
  if(V.v==='nuevo')V.extras=document.querySelector('#opciones')?.open??V.extras;
  registrarLectura();
  recordar38();const key=V.v+clPage+(finCliente?'fin':'');
  if(key!==lastV&&!(V.v==="cliente"&&lastV.startsWith("cliente")&&!finCliente)){const a=app();a.classList.remove('entra');void a.offsetWidth;a.classList.add('entra');clearTimeout(window.__en);window.__en=setTimeout(()=>a.classList.remove('entra'),200)}
  app().classList.toggle('dia',V.v==='dia');app().classList.toggle('cli',V.v==='cliente');app().classList.toggle('p0',V.v==='cliente'&&clPage===0&&!cerrada(tour(V.id)||{}));app().classList.toggle('p2',V.v==='cliente'&&clPage===2&&!cerrada(tour(V.id)||{}));MREGN=0;const html=VIEWS[V.v]()+(sheet?sheetHTML():'');if(html===lastHTML&&key===lastV){tick();return}lastHTML=html;app().innerHTML=html;
  afterCM();alinearResena34();
  document.querySelectorAll('textarea.crece').forEach(crece);
  tick();const hl=document.querySelector('.hilo');if(hl)hl.scrollTop=hl.scrollHeight;restaurar38();
  if(V.v==='datos'&&sheet==='gps37')comprobar37();
  if(V.v==='dia'){
    const lista=document.querySelector('.reservas37'),activo=lista?.querySelector('.chip.on');
    if(activo){
      const r=lista.getBoundingClientRect(),c=activo.getBoundingClientRect();
      if(c.left<r.left||c.right>r.right)lista.scrollLeft+=c.left-r.left-4
    }
  }
  flota();lastV=key;
  vigilaMapas();
  if(V.v==="cliente"&&!finCliente)pestanas.preparar();
}
function cuenta(){document.querySelectorAll('[data-cd]').forEach(x=>{const ms=+x.dataset.cd-Date.now(),m=Math.round(ms/60000);x.textContent=ms<0?'⏱ ya es hora':m<60?`⏱ en ${m} min`:m<1440?`⏱ en ${Math.floor(m/60)} h ${pad(m%60)}`:`📅 en ${Math.round(m/1440)} días`})}
/* La referencia está antes del sticky y no cambia de posición al plegarse. */
let frameCamino=0;
function flota(){
 norte41.revisar();
 const c=document.querySelector('.camino'),s=document.querySelector('.centi');
 if(!c||!s)return;
 const inicio=parseFloat(getComputedStyle(c).top)||0;
 const distancia=Math.max(0,inicio-s.getBoundingClientRect().top);
 const piezas=Array.from(c.querySelectorAll('.plegar44'));
 if(!piezas.length)return;
 if(!distancia&&!c.hasAttribute('data-plegado'))return;
 // Leer las alturas naturales antes de escribir. El contenido interior nunca se comprime.
 const alturas=piezas.map(el=>el.firstElementChild.getBoundingClientRect().height);
 const total=alturas.reduce((a,b)=>a+b,0);
 const fijo=matchMedia('(max-height:490px)').matches;
 const fraccion=fijo||!total?0:Math.min(1,distancia/Math.max(96,total+12));
 const p=matchMedia('(prefers-reduced-motion: reduce)').matches&&fraccion<1?0:fraccion;
 const estado=p===1?'listo':p?'plegando':'';
 if(!estado){
  c.removeAttribute('data-plegado');
  c.style.removeProperty('--pliegue');
  c.style.marginBottom='';
  for(const el of piezas)el.style.height='';
  return
 }
 if(c.dataset.plegado!==estado)c.dataset.plegado=estado;
 c.style.setProperty('--pliegue',String(p));
 piezas.forEach((el,i)=>{el.style.height=alturas[i]*(1-p)+'px'});
 // Nunca se reserva más espacio del que ya pasó por arriba de la pantalla.
 c.style.marginBottom=total*p+'px'
}
addEventListener('resize',revisarCamino,{passive:true});
function revisarCamino(){
 if(!frameCamino)frameCamino=requestAnimationFrame(()=>{frameCamino=0;flota()})
}
addEventListener('scroll',revisarCamino,{passive:true});
function tick(){if(document.hidden)return;temporada42();ubicacion.actualizar();revisarSabado41();avisoConexion41();cuenta();
  document.querySelectorAll('[data-vence]').forEach(e=>{const v=e.querySelector('.vt'),s=faltaTxt(+e.dataset.vence-Date.now(),e.dataset.en==='1');if(v&&v.textContent!==s)v.textContent=s});
  const ahora=clock(Date.now());document.querySelectorAll('[data-tm=hl]').forEach(e=>{if(e.textContent!==ahora)e.textContent=ahora});
  document.querySelectorAll('[data-tm=hb]').forEach(e=>{const h=clock(Date.now()+e.dataset.h*36e5);if(e.textContent!==h)e.textContent=h});
  const q=k=>document.querySelector(`[data-tm=${k}]`);
  if(q('left2')){const ms=left(curSeg(sel()));q('left2').textContent=(ms<0?'+':'')+mmss(ms)}
  if(V.v==='tour'&&q('left')){const t=sel(),s=curSeg(t),ms=left(s);q('left').textContent=(ms<0?'+':'')+mmss(ms);q('left').style.color=ms<0?'var(--p)':ms<=3e5?'var(--y)':'';q('bar').style.width=Math.min(100,elapsed(s)/(s.lim*600))+'%'}
  if(V.v==='cliente'||V.v==='equipo')relojRuta(document);
}
function relojRuta(raiz){
  const q=k=>raiz.querySelector(`[data-tm=${k}]`);
  if(q('cl')){
    const t=tour(V.id),en=V.v==='cliente'&&(clLang||t.lang)==='en',L=(es,e)=>en?e:es,r=t.run,nom=x=>en&&CAT[x.id]&&CAT[x.id].en?CAT[x.id].en:x.n;
    const plan=planMin(t),m=startMin(t),route=RT.ruta(t),RRm=route.ok?route:null,pgm=RRm&&r?progDe(t,RRm):null;
    let head,val,ret='--:--',foot='',falta='';
    if(!r){const ms=m==null?0:tsCoz(t.date,m)-Date.now();head=L('TU TOUR EMPIEZA EN','YOUR TOUR STARTS IN');val=ms>0?fmin(ms):L('¡Hoy!','Today!');if(m!=null&&plan)ret='≈ '+fromMin(m+plan);foot=plan?'⏱️ ≈ '+hm(plan):L('Tu guía está armando las paradas','Your guide is planning your stops');falta=plan?(RRm?`🚙 ${f1(RRm.km)} km`:hm(plan)):''}
    else if(r.end){head=L('TOUR TERMINADO','TOUR COMPLETE');val='🌴';ret=clock(r.end);foot=L('¡Gracias por acompañarme!','Thanks for joining me!')}
    else{const s=curSeg(t),ms=left(s),rest=restante(t),sig=r.segs.slice(r.cur).find(x=>x.k==='s');
      ret='≈ '+clock(Date.now()+rest);foot='⏱️ ≈ '+hm(plan);
      if(s.k==='d'){head=sig?L('SIGUIENTE PARADA · ','NEXT STOP · ')+nom(sig).toUpperCase():backLabel(t,en).toUpperCase();val=ms<=0?L('Llegando','Arriving'):Math.max(1,Math.ceil(ms/60000))+' min'}
      else if(ms<=0){head=L('CUANDO GUSTEN','WHENEVER YOU’RE READY');val='🚙'}
      else{head=ms<=3e5?L('PREPÁRENSE PARA SALIR','GET READY TO LEAVE'):L('ESTÁN EN · ','YOU’RE AT · ')+nom(s).toUpperCase();val=mmss(ms)}
      falta=RRm?`🚙 ${f1(kmFalta(RRm,pgm))} km ${L('por recorrer','to go')}`:''}
    raiz.querySelectorAll('[data-tm=retb]').forEach(e=>{const m=ret.match(/\d\d:\d\d/);e.textContent=m?'≈ '+fromMin(toMin(m[0])+e.dataset.h*60):'--:--'});
    let z;const mp=q('mapa');if(mp&&RRm&&isLive(t)){
      z=pintar40(t,RRm,raiz,mp,en);
      if(z.actual&&!z.fuera&&curSeg(t).k==='d')val=z.min<=0?L('Llegando','Arriving'):z.min+' min';
      if(z.actual&&!z.fuera)falta='🚙 '+f1(kmFalta(RRm,z.pg))+' km '+L('por recorrer','to go')
    }else if(mp&&RRm&&r){RT.advance(mp,RRm,pgm);if(raiz===document&&FZ&&FZ.o.live){FZ.o.prog=pgm;RT.advance(document.getElementById("fmmap"),RRm,pgm)}}
    if(!r&&m!=null&&t.date===today()){head=L('TU TOUR COMIENZA','YOUR TOUR STARTS');val=L('Hoy · ','Today · ')+fromMin(m)}
    if(plan&&!r?.end){
      foot=L('⏱ Duración ≈ ','⏱ Total ≈ ')+hm(plan);
      falta=RRm?L('Ruta total ','Total route ')+f1(RRm.km)+' km':'';
    }
    q('head').textContent=head;q('cl').textContent=val;q('cl').style.fontSize=val.length>9?'30px':'';q('ret').textContent=ret;q('foot').textContent=foot;q('falta').textContent=falta;actualizar41(t,route,z?.pg??pgm,z,raiz,en);if(raiz===document)flota();
  }
}
let tT=0;function toast(m){const e=document.querySelector('#toast');e.textContent=m;e.className='on';clearTimeout(tT);tT=setTimeout(()=>e.className='',2600)}

/* ---------- acciones ---------- */
let armed=0;
const A={
  avtipo:d=>{guardaPush({off:PUSH.off.includes(d.k)?PUSH.off.filter(x=>x!==d.k):[...PUSH.off,d.k]})},
  avactivar:()=>{activaAvisos();return false},
  hora:d=>{reloj={w:d.w,m:toMin(d.v)??540}},
  hh:d=>{reloj.m=+d.n*60+reloj.m%60},
  hm:d=>{reloj.m=reloj.m-reloj.m%60+ +d.n},
  hmas:d=>{reloj.m=(reloj.m+ +d.n+1440)%1440},
  hapv:d=>{if(ampm(reloj.m)!==d.v)reloj.m=(reloj.m+720)%1440},
  hno:()=>{reloj=null},
  hok:()=>{if(reloj.w==='chk'){if(ckHoraOk(reloj.m)===false)return false;reloj=null;return}const v=fromMin(reloj.m);if(reloj.w==='draft')draft.hora=v;else sel().hora=v;reloj=null},
  quien:d=>{draft.quien=d.q;draft.operador=operador(draft);if(d.q==='jrc'&&!draft.guiaId)draft.guiaId=draft.guiaSugerida||'';if(d.q==='taxi'){draft.v='taxi';draft.unidad=''}else if(draft.v==='taxi')draft.v='jeep'},
  jcur:d=>{jd(d.w==='draft'?draft:sel()).cur=d.c},
  jst:d=>{const j=jd(sel());j[d.k]=!j[d.k];if(d.k==='cobrada')j.fecha=j.cobrada?today():''},
  jsend:()=>{sendJrc(sel())},
  who:d=>{who=d.k},
  hv:d=>{hv=d.k},fq:d=>{fq=d.k},fe:d=>{fe=d.k},
  editar:d=>{const t=tour(d.id);if(isLive(t)){toast('Termina el tour antes de editarlo');return false}sheet=null;draft=Object.assign({meet:{es:'',en:''}},limpio(t),{editar:t.id,vuelve:V.v});mode='man';V={v:'nuevo'}},
  borrar:d=>{if(isLive(tour(d.id))){toast('Termina el tour antes de borrarlo');return false}porBorrar=d.id},
  noborrar:()=>{porBorrar=null},
  siborrar:()=>{const t=tour(porBorrar);porBorrar=null;if(!t)return;ubicacion.cerrarCanal(t);S.tours=S.tours.filter(x=>x!==t);if(S.sel===t.id)S.sel=null;delete lastT[t.id];
    const no=()=>toast('No se pudo borrar. Revisa la conexión');API.delTour(t.id).catch(no);if(t.sala38)API.delPub(t.sala38.id).catch(no);if(t.clave){delete lastPub[t.clave];API.delPub(t.clave).catch(no);API.delPub(galleryKey(t)).catch(no);API.delPub(t.clave+'_fin').catch(no);API.borrarVoto?.(t.clave).catch(no);t.pedidos.forEach(p=>API.delPedido(t.clave+'_'+p).catch(()=>{}))}toast('Tour borrado')},
  lugedit:d=>{LD=Object.assign({},CAT[d.id],{volver:V.v==='miruta'?'miruta':'lugares'});V={v:'lugar'}},
  lugnuevo:()=>{LD={id:'u'+uid(),e:'📍',n:'',en:'',m:60,d:'',de:'',tp:'',tpe:'',f:'',sug:false,esNuevo:true,volver:V.v};V={v:'lugar'};sheet=null},

  enc:d=>{const o=d.k==='e'?sel():draft;o.enc=o.enc===d.v?'':d.v;if(o.enc)encMeet(o);if(!isLive(o))RT.ordena(o)},
  fin:d=>{const o=d.k==='e'?sel():draft;o.fin=d.v},
  pk:d=>{pkAbre(d)},
  indab:d=>{GV['ind'+d.k]=1},
  rate:d=>{const t=tourVoto46(),n=+d.n;if(!t||califDe(t))return false;const x=document.querySelector('#mejora');if(x)V.mej=x.value;V.rsel=V.rsel===n?0:n},
  rsend:()=>{enviarVoto46();return false},
  dura:d=>{const o=d.k==='e'?sel():draft;o.hasta='';o.dura=d.v},
  pktab:d=>{PK.tab=d.v},
  pkhot:d=>{const g=hotG(d.n);PK.mode='pin';PK.n=d.n;PK.g=g;PK.txt='';PK.z='isla';PK.msg=g?'✓ Ubicación guardada. Confirma o mueve el pin.':'Pon el pin de este hotel en el mapa (solo esta vez; ya queda guardado).';PK.ok=!!g},
  pkotro:()=>{PK.mode='pin';PK.n='';PK.g=null;PK.txt='';PK.msg='';PK.z='isla'},
  pkback:()=>{PK.mode='lista'},
  pkz:d=>{PK.z=d.v},
  pkmismo:()=>{PK.mismo=!PK.mismo},
  pkbuscar:()=>{pkBuscar();return false},
  pkusar:()=>pkUsar(),

  luglink:()=>{LD.verLiga=!LD.verLiga},
  lugz:d=>{LD.z=d.v;delete LD.centro9},
  rancho9:()=>{moverPin9(RANCHO_ALEJANDRA.slice());delete LD.centro9;LD.z='aqui'},
  lugaqui:()=>{if(!navigator.geolocation){toast('Este teléfono no da la ubicación');return false}
    const ficha9=LD;navigator.geolocation.getCurrentPosition(q=>{if(!LD||LD!==ficha9)return;const g=[+q.coords.latitude.toFixed(7),+q.coords.longitude.toFixed(7)];if(g[0]>19&&g[0]<22&&g[1]>-88&&g[1]<-85){moverPin9(g);delete LD.centro9;LD.z='aqui';toast('Pulsa Guardar lugar para confirmar')}else toast('Estás fuera de Cozumel: usa la liga de Maps');render()},()=>toast('No pude ver tu ubicación. Activa el GPS y el permiso del navegador'),{enableHighAccuracy:true,timeout:15000});return false},
  elegirFoto47:()=>{document.getElementById("lugfoto")?.click();return false},
  crop:()=>{cmCrop(LD.nueva||fotoDe(LD.f),true);return false},
  sinfoto:()=>{LD.nueva='';LD.f='';delete LD.marco47},
  lugsave:()=>{if(!LD.n.trim()){toast('Escribe el nombre en español');return false}
    if(LD.liga&&LD.liga.trim()&&!leeGPS(LD.liga)){toast('No pude leer la liga de Maps: usa las coordenadas');return false}
    if(LD.guardando9)return false;
    const ficha=LD,{volver,esNuevo,nueva,liga,verLiga,z,centro9,pendiente9,guardando9,...o}=LD;
    if(liga?.trim())o.g=leeGPS(liga);
    if(o.id==='tq')o.ranchoCoord1=true;
    o.m=num(o.m)||60;o.e=o.e.trim()||'📍';
    let foto;
    if(nueva){const id='p_'+uid();FOTOS[id]=nueva;o.f='fs:'+id;foto=()=>API.saveFoto(id,nueva)}
    const lista=LUG.some(c=>c.id===o.id)?LUG.map(c=>c.id===o.id?o:c):[...LUG,o];
    ficha.guardando9=true;
    const enviar=()=>API.saveLug(limpio(lista));
    const guardar=async()=>{
     try{
      if(foto)await foto();
      await enviar()
     }catch(err){ficha.guardando9=false;toast(err?.name==='QuotaExceededError'?'Sin espacio. No se guardaron los cambios':'No se guardó el lugar. Intenta de nuevo');return}
     setCat(lista);
     if(ficha===LD&&V.v==='lugar'){
      if(volver==='nuevo'&&draft&&esNuevo)draft.stops.push({id:o.id,n:o.n,m:DUR});
      V={v:volver};LD=null
     }
     save();render();toast('✓ Lugar guardado'+(o.g?' · '+o.g.join(', '):''))
    };
    guardar();return false},
  lugdel:()=>{if(armed!=='lug'+LD.id){armed='lug'+LD.id;setTimeout(()=>armed=0,4000);toast('Toca otra vez para quitarlo');return false}armed=0;setCat(LUG.filter(c=>c.id!==LD.id));guardaLugares();V={v:'lugares'};LD=null;toast('Lugar quitado')},
  mapaParadas33:()=>{document.querySelector(".mapaParadas33")?.scrollIntoView({block:"nearest"});return false},
  ficha:d=>{verFicha(d.id,V.v!=='equipo'&&(clLang||tour(V.id)?.lang)==='en');return false},
  open:d=>{const t=tour(d.id);if(t.estado==='terminado')V={v:'detalle',id:t.id};else if(t.estado==='cancelado'){toast('Ese tour está cancelado');return false}else{S.day=t.date;S.sel=t.id;V={v:'dia'}}},
  cancel:()=>{const t=sel();if(armed!==t.id){armed=t.id;toast('Toca otra vez para cancelar el tour de '+t.client);setTimeout(()=>armed=0,4000);return false}armed=0;t.estado='cancelado';S.sel=null;toast('Tour cancelado')},
  logout:()=>{API.signOut();return false},
  go:d=>{if(d.v==='rep')repMode=V.v==='hist'?per:'sem';V={v:d.v};sheet=null;draft=null;porBorrar=null},
  calexpand:()=>{abrirCalendario31();return false},
  caltoggle:()=>{S.day=today();S.sel=null},
  calnav:d=>{S.day=addDays(S.day,7*d.n);S.sel=null},
  pick:d=>{S.day=d.d;S.sel=null},
  sel:d=>{S.sel=d.id},
  ficha_t:()=>{ckT=0;sheet='check'},
  sheet:d=>{sheet=d.s},
  close:()=>{sheet=null},
  new:()=>{V={v:'nuevo'};mode='msg';draft=null},
  mode:d=>{mode=d.m;draft=d.m==='man'?Object.assign(blank(),{date:S.day,stops:[]}):null},
  read:()=>{const x=document.querySelector('#msg').value.trim();if(!x){toast('Pega primero el mensaje');return false}draft=auto38(x);draft.stops.forEach(s=>s.m=DUR)},
  mas:d=>{(d.w==='draft'?draft:sel()).mas=+d.m},
  dstop:d=>{const i=draft.stops.findIndex(s=>s.id===d.id);i<0?draft.stops.push({id:d.id,n:CAT[d.id].n,m:+CAT[d.id].m||DUR}):draft.stops.splice(i,1);RT.ordena(draft)},
  savenew:d=>{
    draft.sugeridas=sugeridas(draft).map(x=>x.id);
    if(!preparar38(draft))return false;draft.operador=operador(draft);
    if(!draft.editar||tour(draft.editar)?.civ!==draft.civ)draft.tarifa=draft.civ?pagoCiv():pagoBase();
    if(!draft.client.trim()){toast('Escribe el nombre del cliente');return false}
    if(draft.editar){const{editar,vuelve,chat,pedidos,...o}=draft,t=tour(editar);if(t){if(isJ(o)&&t.guiaId!==o.guiaId)(o.cambiosGuia??=[]).push({fecha:today(),nombre:o.guiaNombre||"Por confirmar"});Object.assign(t,o)}draft=null;V={v:vuelve};toast('✓ Cambios guardados');return}Object.assign(draft,{chat:[],pedidos:[],ventas:[],cierre:{}});S.tours.push(draft);if(isJ(draft)&&d.send)sendJrc(draft);S.day=draft.date;S.sel=draft.id;draft=null;V={v:'dia'}},
  start:()=>start(sel()),
  step:()=>step(sel()),
  pause:()=>{const s=curSeg(sel());if(s.pausedAt){s.p=(s.p||0)+Date.now()-s.pausedAt;delete s.pausedAt}else s.pausedAt=Date.now()},
  plus:d=>{const t=sel();ponMin(t,paradaDe(t),curSeg(t).lim+ +d.n)},
  setmin:()=>{const n=Math.round(num(document.querySelector('#mins').value));if(n<1||n>600){toast('Escribe los minutos (1 a 600)');return false}ponMin(sel(),paradaDe(sel()),n)},
  ped:d=>{const t=sel();if(d.ok==='1'&&!sugeridas(t).some(x=>x.id===d.id)){toast('Ya no cabe en el tour');return false}t.sugeridas=(t.sugeridas||[]).filter(id=>id!==d.id);API.delPedido(t.clave+'_'+d.id).catch(()=>{});t.pedidos=t.pedidos.filter(x=>x!==d.id);if(d.ok==='1')addStop(t,d.id)},
  add:d=>addStop(sel(),d.id),
  del:d=>{const t=sel();if(!confirm("¿Quitar "+t.stops[+d.i].n+" de este tour?"))return false;t.stops.splice(+d.i,1);RT.ordena(t)},
  up:d=>{const t=sel(),s=t.stops,i=+d.i;if(i){[s[i-1],s[i]]=[s[i],s[i-1]];t.man=true}},
  dn:d=>{const t=sel(),s=t.stops,i=+d.i;if(i<s.length-1){[s[i+1],s[i]]=[s[i],s[i+1]];t.man=true}},
  regreso:d=>{
    if(d.origen==='draft'){
      if(!draft||draft.run||draft.estado==='terminado')return false;
      draft.rt=1;
      draft.vueltaCompleta=d.modo==='vuelta';
      return;
    }
    const t=sel();
    if(!t||t.run||t.estado==='terminado'||!RT.ruta(t).ok)return false;
    const y=document.querySelector('#app .sheet')?.scrollTop||0;
    t.vueltaCompleta=d.modo==='vuelta';
    requestAnimationFrame(()=>{const el=document.querySelector('#app .sheet');if(el&&sheet==='paradas')el.scrollTop=y});
  },
  rev:d=>{const t=sel();if(isLive(t)){toast('Termina el tour antes de cambiar el sentido');return false}t.rt=1;t.rev=d.r==='1';t.man=false;RT.ordena(t)},
  cierre:d=>{V={v:'cierre',id:d.id};sheet=null},
  detail:d=>{V={v:'detalle',id:d.id}},



  addbot:()=>{const n=document.querySelector('#botn').value.trim();if(n&&!S.precios.botellas.some(b=>b.n===n))S.precios.botellas.push({n,p:''})},
  per:d=>{per=d.k},
  week:d=>{wk+=+d.n},
  rep:d=>{repMode=d.k},

  cliente:()=>{quitar=false;const t=sel();V={v:'cliente',id:t.id,own:1};sheet=null;clPage=0;miBarco=null;barcoAbre=false;clLang=null},
  mbab:()=>{barcoAbre=!barcoAbre},
  mbar:d=>{miBarco=+d.h;barcoAbre=false;if(!V.own)try{localStorage.setItem('tc-barco:'+V.id,d.h)}catch(e){}},
  clp:d=>{clPage=+d.i;if(!V.own)try{localStorage.setItem('tc-pag:'+V.id,d.i)}catch(e){}},
  lang:()=>{
    clLang=(clLang||tour(V.id)?.lang)==='en'?'es':'en';
    if(CLIENTE){
      try{localStorage.setItem('tc-lang:'+V.id,clLang)}catch(e){}
      setAppLang(clLang)
    }
  },
  install:()=>{const en=(clLang||(tour(V.id)||{}).lang)==='en';if(window.__bip){window.__bip.prompt();window.__bip.userChoice.finally(()=>{window.__bip=null})}else toast(/iPhone|iPad/i.test(navigator.userAgent)?(en?'Tap Share ⬆️ and then “Add to Home Screen”':'Toca Compartir ⬆️ y luego “Agregar a inicio”'):(en?'Open the ⋮ menu and tap “Install app”':'Abre el menú ⋮ y toca “Instalar app”'));return false},



  vercap:d=>{const ver=x=>{if(!x){toast('No encontré la captura');return}const m=document.createElement('div');m.className='capver';m.innerHTML=`<img src="${x}" alt="Captura de la reseña"><button class="btn">CERRAR</button>`;m.querySelector('button').onclick=()=>m.remove();document.body.appendChild(m)};
    if(CAPS[d.id])ver(CAPS[d.id]);else API.getCap(d.id).then(x=>ver(CAPS[d.id]=x),()=>toast('Sin señal: no se pudo abrir'));return false},
  quitares:d=>{if(armed!=='res'+d.id){armed='res'+d.id;setTimeout(()=>armed=0,4000);toast('Toca otra vez para borrarla');return false}armed=0;S.resenas=S.resenas.filter(r=>r.id!==d.id);API.delCap(d.id).catch(()=>{})},
  barcosv:()=>{BDAY=S.day;sheet='bdia';if(!BARCOS||BARCOS==='error')cargaBarcos()},
  bdn:d=>{BDAY=addDays(BDAY||S.day,+d.n)},
  breintenta:()=>{cargaBarcos()},
  bdia:d=>{S.day=addDays(S.day,+d.n);S.sel=null},
  dlang:d=>{draft.lang=d.l},
  dbarco:d=>{draft.barco=+d.h},tbarco:d=>{sel().barco=+d.h},
  dv:d=>{if(draft.v!==d.v)draft.unidad='';draft.v=d.v;draft.vok=true;sheet='unidad'},
  bsel:d=>{bselK=d.k;sheet='barcos'},
  bcierra:()=>{sheet=bselK==='e'?'encuentro':null},
  bpon:d=>{if(bselK==='e'){ponBarco(sel(),d.v);save()}else ponBarco(draft,d.v);sheet=bselK==='e'?'encuentro':null},
  dun:d=>{draft.unidad=d.n;sheet=null},civ:d=>{draft.civ=d.c==='1'},
  rt:d=>{rt=d.k},
  copiarrep:()=>{copiar(repTexto()).then(()=>toast('✓ Texto copiado'),()=>toast('No se pudo copiar'));return false},
  ck:d=>marca(d.k,+d.j),
  ckyn:d=>{const t=sel(),on=etapa(t)>=(d.k==='conf'?2:3);if((d.v==='1')!==on)return marca(d.k)},
  cks:d=>{const t=sel(),r=t.run,j=+d.j;if(!r||r.end)return false;const st=r.cur===j?'at':r.cur===j-1?'go':'';
    if(d.v===st)return false;
    if(d.v==='at'&&st==='go'){step(t);toast('📍 Llegaron')}
    else if(d.v==='done'){if(st==='go')step(t);step(t);toast('✅ Terminado: van a la siguiente')}
    else if(d.v==='go'&&st==='at')deshacer(t)},
  ckundo:()=>{deshacer(sel())},
  gpsok:()=>{if(!GP.prop||!gpsHaz(GP.prop))return false},
  gpsno:()=>{if(GP.prop)GP.no[GP.prop.key]=1;gpsQuita();return false},
  gpstog:()=>{
    const b=document.querySelector('[data-a="gpstog"]');
    if(!b||b.disabled)return false;
    if(b.getAttribute('aria-checked')!=='true'){permisoGPS();return false}
    try{localStorage.setItem('cm_gps','0')}catch{toast('No se pudo guardar la preferencia');return false}
    toast('Avisos por GPS apagados')
  },
  cktime:d=>{const t=sel(),r=t.run,c=t.chk||{},j=+d.j,k=d.k;const ts=k==='conf'||k==='camino'?c[k]:k==='rec'?r.start:k==='s'?r.segs[j].s:k==='e'?r.segs[j].e:r.end;if(!ts)return false;
    reloj={w:'chk',k,j,ts,m:toMin(clock(ts)),t:{conf:'Hora de confirmación',camino:'Hora de salida',rec:'Hora de recogida',s:'Hora de llegada',e:'Hora de salida',end:'Hora de término'}[k]}},
  ckt:d=>{ckT=+d.i},
  ttot:d=>{const t=sel(),n=+d.n;if(n<0&&(t.run?restante(t)/60000:planMin(t))<15)return false;t.ajuste=(+t.ajuste||0)+n},
  tmin:d=>{const t=sel(),i=+d.i,s=t.run&&t.run.segs.filter(s=>s.k==='s')[i],v=(s?s.lim:+t.stops[i].m||DUR)+ +d.n;if(v<5)return false;ponMin(t,i,v)},
  ask:d=>{const t=tour(V.id);if(V.own||!(t.sugeridas||[]).includes(d.id)||t.pedidos.includes(d.id))return false;if(CAT[d.id]&&costoAgregar(t,CAT[d.id])>cupoDe(t)){toast((clLang||t.lang)==='en'?'There isn’t enough time for this stop.':'No hay tiempo suficiente para esta parada.');return false}t.pedidos.push(d.id);if(!V.own){try{localStorage.setItem('cm_ped_'+t.clave,JSON.stringify(t.pedidos))}catch(e){}API.pedir(t.clave,d.id).catch(()=>toast(V.v==='cliente'&&(clLang||t.lang)==='en'?'Could not send':'No se pudo enviar'))}},
  say:d=>{  const el=document.querySelector('#say'),txt=el.value.trim(),key=el.dataset.chatkey;  if(!txt||txt.length>1000)return false;  const t=V.v==='cliente'?tour(V.id):sel();  if(V.own){toast('Vista previa · no se envió');return false}  draftChat[key]='';el.value='';growCM(el);el.focus();  API.sendMsg(canal38(t),d.de,txt).catch(()=>{  draftChat[key]=txt+(draftChat[key]?'\n'+draftChat[key]:'');  const x=document.querySelector('#say');if(x?.dataset.chatkey===key){x.value=draftChat[key];growCM(x)}  toast(CLIENTE&&clLang==='en'?'Could not send':'No se pudo enviar')});return false},
  aviso:d=>{const t=sel();API.sendMsg(canal38(t),'f',d.t).catch(()=>toast('No se pudo enviar'));sheet=null;toast('✓ Aviso enviado al chat')},
  enviar:()=>{enviarLiga(sel());return false},
  qrbig:()=>{V={v:'qr',id:sel().id};sheet=null},
  cerrar:()=>{const t=sel();if(armed!=='liga'+t.id){armed='liga'+t.id;setTimeout(()=>armed=0,4000);toast('Toca otra vez para cerrar la liga');return false}armed=0;t.cerrada=true},
  reabrir:()=>{delete sel().cerrada},
  after:()=>{V.after=!V.after},
  quitar:()=>{quitar=true},
  noquitar:()=>{quitar=false},
  wa:()=>{const t=tour(V.id),en=(clLang||t.lang)==='en';open(waHref(en?'Hi Fernando!':'¡Hola Fernando!'),'_blank','noopener');return false},
  copy:()=>{const l=ligaDe(sel());copiar(l).then(()=>toast('✓ Liga copiada'),()=>toast('Mantén presionada la liga para copiarla'));return false},
};
function addStop(t,id){if(t.stops.some(s=>s.id===id))return;const s={id,n:CAT[id].n,m:+CAT[id].m||DUR};t.stops.push(s);if(!isLive(t))RT.ordena(t);
  if(isLive(t)){const r=t.run,back=r.segs[r.segs.length-1],add=segsOf(Object.assign({},t,{stops:[s]})).slice(0,2);add.forEach(x=>x.lim=x.k==='s'?x.plan||DUR:x.plan);
    if(r.cur===r.segs.length-1){ /* ya de regreso */ Object.assign(add[0],{s:Date.now()});back.e=Date.now();r.segs.push(...add,Object.assign({},back,{s:0,e:0,p:0}));r.cur++}else r.segs.splice(r.segs.length-1,0,...add)}}
document.addEventListener('click',e=>{const pl=e.target.closest('.pinmap[data-pl]');if(pl&&LD){const sv=pl.querySelector('svg');if(sv&&sv.getScreenCTM){const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse()),g=RT.px2gps(q.x,q.y);if(g[0]>20.25&&g[0]<20.62&&g[1]>-87.05&&g[1]<-86.7){moverPin9(g);render()}}return}
  if(e.target.closest('.rosa41')){A.rumbo41();return}
  if(e.target.closest('#fullmap [data-a="centrar40"]')){FZ.seguir=!FZ.seguir;if(FZ.seguir){FZ.manual=0;norte41.detener();centrar40()}relojRuta(document);return}
  if(e.target.closest('.camino[data-plegado=listo]')&&!e.target.closest('[data-a]')){A.volverMapa41();return}
  if(e.target.closest('.mapc .movil40')){info40();return}
  const zb=e.target.closest('#fullmap [data-z]');if(zb){const el=document.getElementById('fullmap'),z=zb.dataset.z;if(z==='x'){cierraFull();syncHist();return}if(z==='0'){FZ.manual=0;FZ.seguir=false;norte41.detener();fzSet(FZ.v0,true);return}fzZoom(z==='+'?1.6:1/1.6);return}
  const fc=e.target.closest('#fullmap [data-fz],#fullmap [data-fzs]');if(fc&&FZ&&FZ.it){const n=FZ.it.length;fzSel(fc.dataset.fz!=null?+fc.dataset.fz:FZ.sel<0?(+fc.dataset.fzs>0?0:n-1):(FZ.sel+ +fc.dataset.fzs+n)%n);return}
  if(e.target.closest('#fullmap'))return;
  const mc=e.target.closest('.mapc')||e.target.closest('.cmh')?.closest('.cmapa')?.querySelector('.mapc');if(mc&&!mc.classList.contains('pinmap')&&!e.target.closest('[data-a]')){const sv=mc.querySelector('svg');if(sv){mapaFull(sv.dataset.mid);const pin=e.target.closest('[data-parada]');if(pin&&FZ?.it)fzSel(+pin.dataset.parada);return}}
  const pm=e.target.closest('.pinmap');if(pm&&PK){const sv=pm.querySelector('svg');if(sv&&sv.getScreenCTM){const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse()),g=RT.px2gps(q.x,q.y);if(g[0]>20.25&&g[0]<20.62&&g[1]>-87.05&&g[1]<-86.7){PK.g=g;PK.msg='✓ Pin puesto';PK.ok=true;render()}}return}
  const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='clp'){pestanas.ir(+b.dataset.i);return}if(A[b.dataset.a](b.dataset)===false)return;save();render()});
document.addEventListener('change',e=>{if(e.target.dataset.d!=='date'||!draft)return;const antes=draft.arr&&draft.ship;if(antes&&BARCOS&&typeof BARCOS==='object')ponBarco(draft,delDia(draft.date).some(x=>x[0]===draft.ship)?draft.ship:'');render()});
document.addEventListener('input',e=>{const d=e.target.dataset,v=e.target.value;
  if(d.p&&PK){PK[d.p]=v;return}
  if(d.d==='ind'&&draft){draft.ind=v;if(e.target.classList.contains('crece'))crece(e.target);return}
  if(d.e==='ind'){const t=sel();if(t){t.ind=v;save()}if(e.target.classList.contains('crece'))crece(e.target);return}
  if(e.target.classList.contains('crece'))crece(e.target);
  if(d.d==='barco'){ponBarco(draft,v);render();return}
  if(d.e==='barco'){ponBarco(sel(),v);save();render();return}
  {const kk=d.d||d.e;if(kk&&/^(enc|fin)(Liga|N)$/.test(kk)){const o=d.d?draft:sel(),w=kk.slice(0,3);
    if(/Liga$/.test(kk)){GV[(d.d?'d':'e')+w+'t']=v;const g=leeGPS(v);if(g){o[w+'G']=g;if(w==='enc'&&!isLive(o))RT.ordena(o);repinta();const h=document.getElementById('gh-'+(d.d?'d':'e')+w);if(h)h.textContent='✓ Ubicación guardada: '+g[0]+', '+g[1];toast('✓ Ubicación leída')}}
    else{o[kk]=v;if(kk==='encN')encMeet(o);if(d.e)save()}return}}
  if(d.d){if(d.d==='plataforma'){draft.plataforma=v;draft.civ=v==='Civitatis';render();return}if(d.d==='meet'){draft.meet[draft.lang]=v;draft.meetAuto=false}else if(d.d==='a')draft.a=Math.max(1,num(v));else if(d.d==='n')draft.n=Math.max(0,num(v));else draft[d.d]=v;return}
  if(d.lg){LD[d.lg]=v;if(d.lg==='liga'){const g=leeGPS(v),h=document.getElementById('ligahint');if(g){moverPin9(g);LD.liga=v;delete LD.centro9;LD.z='aqui';const marco=document.querySelector('.pinmap[data-pl]');if(marco){const aux=document.createElement('div');aux.innerHTML=ubicacionLugar(LD);const mapa=aux.querySelector('.pinmap');marco.nextElementSibling.replaceWith(mapa.nextElementSibling);marco.replaceWith(mapa)}if(h)h.textContent='Pulsa Guardar lugar para confirmar'}else if(h&&v.trim())h.textContent='⚠️ No pude leer esa liga. Las ligas cortas (maps.app.goo.gl) no se pueden leer. En Google Maps deja presionado el lugar: arriba salen las coordenadas; tócalas para copiarlas y pégalas aquí.'}return}
  if(d.sen!==undefined){draft.stops[+d.sen].en=v;return}
  if(d.c){const t=tour(V.id);t.reporte=0;if(d.c.startsWith('saldo'))(t.tareas??={}).efectivo=0;t.cierre[d.c]=v;if(d.c==='estM')delete tour(V.id).cierre.estN;save()}
  if(d.e){const t=sel();if(d.e==='meet')t.meet=Object.assign({},t.meet,{[t.lang]:v});else t[d.e]=v;save()}
  if(d.j){jd(d.j==='draft'?draft:sel()).com=v;if(d.j==='sel')save();return}
  if(d.me){(S.datos=S.datos||{})[d.me]=d.me==='sabado'&&!v?'off':v;save()}
  if(d.pr){S.precios[d.pr]=v;save()}
  if(d.bot){S.precios.botellas[+d.bot].p=v;save()}
});
/* ---------- conexión con Firebase ---------- */
let API,CLIENTE=false,CHATS=[],PEDS=[],lastT={},lastPub={},lastExtra='',ready=false;
const limpio=o=>JSON.parse(JSON.stringify(o));
const sinLocal=t=>{const o=limpio(t);delete o.chat;delete o.pedidos;return o};
// Lo que ve el cliente: nunca precios, pagos, teléfono ni notas.
function pubDe(t){
  const d=S.datos||{},base={id:t.clave,clave:t.clave,client:first(t),lang:t.lang,date:t.date,estado:t.estado,cerrada:!!t.cerrada,etapa:t.etapa||0,a:t.a,n:t.n,v:t.v,p:t.p,ship:t.ship||'',unidad:t.unidad||'',dep:t.dep||'',drive:+t.drive||0,rt:t.rt?1:0,rev:!!t.rev,man:!!t.man,vueltaCompleta:RT.vueltaCompleta(t),enc:t.enc||'',encN:t.encN||'',encG:gOk(t.encG)?t.encG:null,fin:t.fin||'',finN:t.finN||'',finG:gOk(t.finG)?t.finG:null,mas:+t.mas||0,ajuste:+t.ajuste||0,barco:+t.barco||0,ind:t.ind||'',vence:venceDe(t),hora:t.hora,arr:t.arr,pier:t.pier,place:t.place,meet:t.meet,stops:[],run:null};
  if(t.cerrada||t.estado==='cancelado')return {activo:false,t:{vence:1}};
  Object.assign(base,{gps40:isLive(t)?t.gps40||null:null,colorMapa:color40(t),quien:quienDe(t),guiaNombre:guiaDe(t),sala38:t.sala38||null,porTour:true,operador:operador(t),saldoCliente:restoCM(t),divisa:divCM(t),fotos:!!t.fotos,pideReview:t.soloMarca?0:t.pideReview||0});
  const fin=!!(t.run&&t.run.end)&&!t.cerrada;
  if(fin||!cerrada(t))Object.assign(base,{stops:t.stops,run:t.run});
  const sug=cerrada(t)?[]:sugeridas(t).map(c=>c.id),lug={};
  [...base.stops.map(s=>s.id),...sug].forEach(id=>{if(CAT[id]){const {sug:old,...c}=CAT[id];lug[id]=c}});
  return limpio({activo:true,t:base,sug,lug,wa:d.wa||PERFIL.wa||'',mail:d.mail||PERFIL.mail});
}
function publicar(t){publicarFin46(t);publicGallery(t);const o=pubDe(t),j=JSON.stringify(o);if(lastPub[t.clave]===j)return;lastPub[t.clave]=j;API.savePub(t.clave,o).catch(()=>{delete lastPub[t.clave];toast('No se pudo actualizar la liga')})}
const extra=()=>limpio({precios:S.precios,datos:S.datos||{},resenas:S.resenas||[],hoteles:S.hot||[],mig:S.mig|0});
function save(){
  if(CLIENTE||!ready)return;
  const fail=()=>toast('No se pudo guardar. Revisa la conexión');
  for(const t of S.tours){prepararSala38(t);ubicacion.preparar(t);const o=sinLocal(t),j=JSON.stringify(o);if(lastT[t.id]!==j){lastT[t.id]=j;API.saveTour(o).catch(()=>{if(lastT[t.id]===j)delete lastT[t.id];fail()})}publicar(t)}
  publicarEquipo38();
  const e=extra(),j=JSON.stringify(e);if(j!==lastExtra){lastExtra=j;API.saveExtra(e).catch(()=>{if(lastExtra===j)lastExtra=null;fail()})}
}
const escribiendo=()=>document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);
function repinta(){
  if(!escribiendo()){render();return}
  const a=document.activeElement,id=a.id,val=a.value;
  if(id==='say'){const start=a.selectionStart,end=a.selectionEnd;render();const n=document.querySelector('#say');if(n){n.value=val;n.focus({preventScroll:true});n.setSelectionRange(start,end);growCM(n)}}
}
// Cada escucha entrega un arreglo nuevo. Reutiliza el índice mientras no cambie.
const agruparPorLiga=()=>{
  let origen, grupos;
  return filas=>{
    if(origen!==filas){
      origen=filas;grupos=new Map();
      for(const fila of filas){
        if(!grupos.has(fila.clave))grupos.set(fila.clave,[]);
        grupos.get(fila.clave).push(fila);
      }
    }
    return grupos;
  };
};
const chatsPorLiga=agruparPorLiga(), pedidosPorLiga=agruparPorLiga();
function mezcla(){
  const chats=chatsPorLiga(CHATS), pedidos=pedidosPorLiga(PEDS);
  S.tours.forEach(t=>{if(!t.sala38&&!t.salasPasadas)t.chat=(chats.get(t.clave)||[]).slice();t.pedidos=(pedidos.get(t.clave)||[]).filter(p=>CAT[p.id]&&(t.sugeridas||[]).includes(p.id)&&!t.stops.some(s=>s.id===p.id)).map(p=>p.id)});
  if(S.tours.some(t=>t.sala38||t.salasPasadas))mezclarSalas38();
}
const sinPermiso=()=>{const s=document.querySelector('#status');s.hidden=false;s.innerHTML='<h2>No se pudieron leer tus datos</h2><p class="m">Revisa que las reglas de Firestore estén publicadas.</p>'};
function panel(){
  S={tours:[],precios:{mon:'MXN',entrada:'',bono:'',botellas:[{n:'Blanco',p:''},{n:'Reposado',p:''},{n:'Añejo',p:''}]},day:today()};
  let hayTours=false,hayExtra=false;
  let hayLug=false,catalogoGuardado=false;
  const migra=()=>{if(!hayLug||!hayExtra||(S.mig|0)>=4)return;const m0=S.mig|0;S.mig=4;
    // Las plantillas solo inicializan un catálogo nuevo, nunca reescriben uno recibido.
    if(catalogoGuardado)return;
    const l=LUG.map(c=>Object.assign({},c));
    if(m0<3){
    Object.entries(PAMTX).forEach(([id,[d,de]])=>{const c=l.find(x=>x.id===id);if(!c)return;if((c.d||'').length<d.length)c.d=d;if((c.de||'').length<de.length)c.de=de});
    PAMPAM.forEach(([id,e,n,en,m,d,de])=>{if(!l.some(x=>x.id===id))l.push({id,e,n,en,m,d,de,tp:'',tpe:'',f:'',sug:true})})}
    /* mig 4: El Cedral, textos de Cenote Jade y El Mirador (comida), Chula's costa oeste, iconos */
    Object.entries(PAMTX4).forEach(([id,[d,de]])=>{const c=l.find(x=>x.id===id);if(!c)return;if((c.d||'').length<d.length)c.d=d;if((c.de||'').length<de.length)c.de=de});
    Object.entries(PAM4).forEach(([id,[e,n,en,m,d,de]])=>{if(!l.some(x=>x.id===id))l.push({id,e,n,en,m,d,de,tp:'',tpe:'',f:'',sug:true})});
    const ch=l.find(x=>x.id==='ch');if(ch){ch.d=(ch.d||'').replace('ubicado en la costa este de Cozumel','ubicado en la costa oeste de Cozumel');ch.de=(ch.de||'').replace("located on Cozumel's eastern coast","located on Cozumel's western coast")}
    Object.entries(ICO4).forEach(([id,[a,b]])=>{const c=l.find(x=>x.id===id);if(c&&c.e===a)c.e=b});
    setCat(l.map(completar38));guardaLugares();save()};
  escucharTema42();
  const listo=()=>{if(!hayTours||!hayExtra)return;ready=true;migra();if(JSON.stringify(extra())!==lastExtra)save();mezcla();S.tours.forEach(publicarFin46);procesarVotos46();repinta()};
  avisosVoto46();
  API.watchExtra(x=>{if(x){S.precios=x.precios||S.precios;S.datos=x.datos||{};S.resenas=x.resenas||[];S.hot=x.hoteles||[];S.mig=x.mig|0;lastExtra=JSON.stringify(extra())}hayExtra=true;listo()},sinPermiso);
  // Mis lugares
  const usa=(l,guardado=true)=>{catalogoGuardado=guardado;setCat(l.map(c=>guardado?{...c}:completar38(c)));hayLug=true;migra();if(ready){S.tours.forEach(publicar);publicarEquipo38();if(V.v!=='lugar'&&V.v!=='nuevo')repinta()}};
  let copiado=false;
  setTimeout(()=>precarga(),1500);
  API.watchLug(l=>{if(l){usa(l);precarga();return}if(copiado)return;copiado=true;API.watchCat(r=>{if(r&&r.length)usa(r.map(c=>Object.assign({},c)),false);else{hayLug=true;migra()}},()=>{hayLug=true;migra()})},()=>{});
  API.watchPerfil(o=>{if(o){PERFIL=Object.assign({},PERFIL,o);if(ready){S.tours.forEach(publicar);repinta()}}},()=>{});
  API.watchTours(l=>{lastT={};l.forEach(t=>lastT[t.id]=JSON.stringify(t));S.tours=l.map(t=>Object.assign({stops:[],ventas:[],cierre:{},no:[],chat:[],pedidos:[]},t));hayTours=true;listo()},sinPermiso);
  API.watchPush(o=>{PUSH=Object.assign({subs:[],off:[]},o||{});if(ready)repinta()},()=>{});
  if(puedeAvisos())navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription()).then(s=>{miSub=s?s.endpoint:'';if(ready)repinta()}).catch(()=>{});
  API.watchAllChats(l=>{CHATS=l;if(ready){mezcla();S.tours.forEach(publicarFin46);procesarVotos46();repinta()}},()=>{});
  API.watchPedidos(l=>{PEDS=l;if(ready){mezcla();procesarVotos46();repinta()}},()=>{});
}
function pintaCerrada(){ubicacion.actualizar();
  pestanas.limpiar();
  const lang=clLang||tourLang(V.id);clLang=lang;
  const a=app();
  a.className='cli cm-farewell cm-expired';
  a.innerHTML=cmCabecera(lang==='en',false)+cmCaducada(lang==='en')+(quitar?quitarHTML(lang==='en'):'');
  document.documentElement.lang=lang;temporada42();alinearResena34()
}
function cliente(clave){
  CLIENTE=true;S={tours:[],datos:{},day:today()};
  escucharTema42();
  let chat=[],directos=[],extras=[],privSala,canal='',ped=[];
  function juntar(){chat=directos.concat(extras).sort((a,b)=>a.t-b.t);if(S.tours[0]){S.tours[0].chat=chat;repinta()}}
  // Escuchar mensajes solo mientras exista una conversación visible.
  let pararDirecto,turnoChat=0;
  function chatActivo(activo){
    if(!activo){
      turnoChat++;pararDirecto?.();pararDirecto=null;
      escucha(null);directos=[];extras=[];chat=[];return;
    }
    if(pararDirecto)return;
    const turno=++turnoChat;
    pararDirecto=API.watchChat(clave,l=>{
      if(turno===turnoChat){directos=l;juntar()}
    },()=>{if(turno===turnoChat)pararDirecto=null});
  }
  function escucha(sala){
    if((sala?.id||'')===canal)return;
    privSala?.();extras=[];canal=sala?.id||'';chat=directos.slice();
    if(sala)privSala=API.watchChat(canal,async l=>{const ms=await mensajes38(l,sala);if(canal===sala.id){extras=ms;juntar()}},()=>{})
  }try{ped=JSON.parse(localStorage.getItem('cm_ped_'+clave))||[]}catch(e){}
  clLang=tourLang(clave);memories=null;fin46=null;stopMemory?.();stopMemory=null;stopFin46?.();stopFin46=null;
  const cerradaYa=()=>{
    chatActivo(false);S.tours=[];S.datos={};chat=[];sheet=null;quitar=false;clPage=0;
    V={v:'cliente',id:clave,expirada:true};
    clearTimeout(fzT);cierraFull();document.querySelectorAll('.capver').forEach(el=>el.remove());
    lastHTML='';lastV='';pintaCerrada();scrollTo(0,0);if(API.pedir&&(!stopMemory||!stopFin46))watchMemory(clave)
  };
  API.watchPub(clave,o=>{
    if(clave.endsWith("_fin")||clave===claveTema42||!o||!o.t||o.t.equipo38||o.t.canalGPS||clave.startsWith("gps40_")||clave.startsWith('chat_')||clave.endsWith("_mem")||o.activo===false||o.t.cerrada||(o.t.vence&&Date.now()>o.t.vence))return cerradaYa();
    if(V.expirada){V={v:'cliente',id:clave};app().classList.remove('cm-expired')}
    if(document.documentElement.lang!==clLang)setAppLang(clLang);
    const activo=!cerrada(o.t);
    chatActivo(activo);
    if(activo)escucha(o.t.sala38);
    const t=Object.assign({stops:[]},o.t,{id:clave,chat,pedidos:ped});
    if(cerrada(t)){
      if(API.pedir&&!memories&&!stopMemory)watchMemory(clave);
      if(fmAbierto()){clearTimeout(fzT);cierraFull()}
      document.querySelectorAll('.capver').forEach(el=>el.remove())
    }
    t.sugeridas=t.porTour?o.sug||[]:[];if(API.pedir)abrirChatCM(t);S.tours=[t];S.datos={wa:o.wa,mail:o.mail};const L=Object.assign({},CAT,o.lug||{});setCat(Object.values(L).map(c=>Object.assign({},c,{sug:(o.sug||[]).includes(c.id)})));
    if(V.v!=='cliente'){V={v:'cliente',id:clave};try{clPage=[1,2].find(i=>i===+localStorage.getItem('tc-pag:'+clave))||0;const b=localStorage.getItem('tc-barco:'+clave);if(b!=null&&[-1,0,1].includes(+b))miBarco=+b}catch(e){}}
    const renovarMapa=fmAbierto()&&FZ?.R&&!cerrada(t)&&FZ.R!==RT.ruta(t);
    repinta();
    if(renovarMapa){
      const mapa=document.querySelector('[data-tm="mapa"] svg[data-mid]');
      if(mapa)mapaFull(mapa.dataset.mid);else cierraFull();
    }
    precarga(Object.keys(o.lug||{}));
  },cerradaYa);

}
window.__tc=x=>{API=x.api;x.mode==='client'?cliente(x.clave):panel()};
setInterval(()=>{if(S&&!document.hidden){
 if(CLIENTE&&memories?.url&&memories.vence<=Date.now()){memories={...memories,url:'',estado:'expired'};render()}
 relojCM();if(CLIENTE?S.tours.length:ready)tick()}const t=CLIENTE&&!personal38&&S&&S.tours[0];if(t&&t.vence&&Date.now()>t.vence)location.reload()},1000);
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const q=e.data&&e.data.gps;if(q&&!CLIENTE&&ready&&gpsHaz(q)){save();render()}});
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
