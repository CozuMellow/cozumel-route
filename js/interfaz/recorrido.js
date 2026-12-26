// Seguimiento visual de la ruta, cuenta regresiva y reloj del tour.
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
function tick(){if(document.hidden)return;temporada42();ubicacion.actualizar();recorridoGuia.actualizar();jornada.tick();revisarSabado41();avisoConexion41();cuenta();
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
    let z;const mp=q('mapa');if(mp&&RRm&&(isLive(t)||ubicacion.canal(t))){
      z=pintar40(t,RRm,raiz,mp,en);
      if(z.actual&&!z.fuera&&curSeg(t).k==='d')val=z.min<=0?L('Llegando','Arriving'):z.min+' min';
      if(z.actual&&!z.fuera)falta='🚙 '+f1(kmFalta(RRm,z.pg))+' km '+L('por recorrer','to go')
    }else if(mp&&!r&&mp.querySelector('.movil40')){
      // El canal puede caducar sin recibir otro evento de red.
      raiz.querySelectorAll('.movil40,.gps40,[data-a="centrar40"]').forEach(el=>el.style.display='none')
    }else if(mp&&RRm&&r){RT.advance(mp,RRm,pgm);if(raiz===document&&FZ&&FZ.o.live){FZ.o.prog=pgm;RT.advance(document.getElementById("fmmap"),RRm,pgm)}}
    if(!r&&m!=null&&t.date===today()){head=L('TU TOUR COMIENZA','YOUR TOUR STARTS');val=L('Hoy · ','Today · ')+fromMin(m)}
    if(plan&&!r?.end){
      foot=L('⏱ Duración ≈ ','⏱ Total ≈ ')+hm(plan);
      falta=RRm?L('Ruta total ','Total route ')+f1(RRm.km)+' km':'';
    }
    q('head').textContent=head;q('cl').textContent=val;q('cl').style.fontSize=val.length>9?'30px':'';q('ret').textContent=ret;q('foot').textContent=foot;q('falta').textContent=falta;actualizar41(t,route,z?.pg??pgm,z,raiz,en);if(raiz===document)flota();
  }
}
