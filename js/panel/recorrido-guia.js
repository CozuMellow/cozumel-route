// La tarjeta del guía trabaja directamente con el tour seleccionado.
const recorridoGuia=(()=>{
 const orden=[0,3,1,2],nombres=['Checklist','Tiempos','Info','Recorrido'];
 const clave=t=>'cm-pestana-guia:'+t.id;
 function abrir(t){
  let i=0;
  try{i=Number(localStorage.getItem(clave(t)))}catch{}
  ckT=orden.includes(i)?i:0;sheet='check'
 }
 function elegir(i){
  const t=sel();
  if(!t||sheet!=='check'||!orden.includes(i))return false;
  ckT=i;
  try{localStorage.setItem(clave(t),String(i))}catch{}
  render();return false
 }
 function tiempo(t){
  if(t.estado==='cancelado')return 'Cancelado';
  if(t.run?.end)return 'Finalizado';
  if(!t.run)return 'Plan · '+hm(planMin(t));
  const ms=restante(t);
  return (ms<0?'+':'')+mmss(ms)
 }
 function cabecera(t){
  const r=t.run,vivo=isLive(t),s=vivo?curSeg(t):null,fin=r?.end||t.estado==='terminado',actual=s?.k==='s';
  const proxima=vivo?r.segs.slice(r.cur+1).find(x=>x.k==='s'):t.stops[0];
  const estado=t.estado==='cancelado'?'Cancelado':fin?'Tour terminado':s?.pausedAt?'En pausa':actual?'En parada':vivo?(proxima?'En camino':'Regreso'):ETAPAS[etapa(t)-1][1];
  const destino=fin?'Recorrido completo':actual?s.n:proxima?.n||(vivo?backLabel(t):'Sin paradas');
  return '<div class="rg-resumen"><div><small>'+estado+'</small><strong>'+esc(destino)+'</strong></div><div><small>'+(vivo?'Restante':'Tour')+'</small><b data-rg-reloj>'+tiempo(t)+'</b></div></div>'+
   '<nav aria-label="Secciones del tour">'+orden.map(i=>'<button class="chip '+(ckT===i?'on':'')+'" aria-pressed="'+(ckT===i)+'" data-a="ckt" data-i="'+i+'">'+nombres[i]+'</button>').join('')+'</nav>'
 }
 function parada(t,x,i,visitas){
  const c=CAT[x.id]||{},foto=fotoDe(c.f),p=visitas[i],r=t.run;
  const activa=p&&isLive(t)&&(p.j===r.cur||p.j===r.cur+1)&&!p.e;
  const aqui=activa&&p.j===r.cur;
  const texto=p?.e?'✓ Visitada':aqui?'En curso':activa?'Siguiente':'Programada';
  const hora=p?.s&&V.v!=='jornada'?' · '+clock(p.s)+(p.e?' – '+clock(p.e):''):'';
  return '<article id="jParada'+i+'" class="rg-parada '+(activa?'rg-activa':p?.e?'rg-hecha':'')+'"><div class="rg-foto">'+
    (foto?fotoMarco47(c,foto)||'<img src="'+esc(foto)+'" alt="" loading="lazy">':esc(c.e||'📍'))+'</div><div><small>'+texto+hora+'</small><strong>'+(i+1)+'. '+esc(x.n||c.n)+'</strong><span>'+hm(+x.m||0)+' previstos</span></div>'+
    (V.v==='jornada'?jornada.ficha(t,x,i,p,activa,aqui):activa?'<button class="btn" data-a="rgPaso" data-id="'+esc(t.id)+'" data-j="'+p.j+'" data-cur="'+r.cur+'">'+(aqui?'Marcar salida':'Marcar llegada')+'</button>':'')+'</article>'
 }
 function vista(t){
  const r=t.run,R=RT.ruta(t),live=isLive(t)||!!ubicacion.canal(t);
  const visitas=(r?.segs||[]).map((s,j)=>({...s,j})).filter(x=>x.k==='s');
  const mapa=R.ok?'<div class="cmapa rg-mapa"><div class="mapc" data-tm="mapa">'+rosa41(false)+RT.mapa({R,vehiculo:live?marcaVehiculo40(t):null,prog:r?progDe(t,R):0,live,deco:true,arrows:true})+'</div><button type="button" class="cmh" aria-haspopup="dialog">⛶ Ampliar mapa · '+f1(R.km)+' km</button></div>'+(V.v==='jornada'?'':tarjeta40(t,false)):
   '<p class="m">El mapa necesita una ruta con ubicaciones disponibles.</p>';
  const n=visitas.filter(p=>p.e).length;
  const actual=isLive(t)&&curSeg(t).k==='s';
  const sig=actual?r.segs.slice(r.cur+1).find(x=>x.k==='s'):null;
  return '<section class="rg-ruta">'+(V.v==='jornada'?'<div class="osTools">'+btnCM('osMapa',guiaOS.tile('map',localStorage.getItem('compacto')==='1'?'Mapa normal':'Reducir'))+btnCM('jIr',guiaOS.tile('pin','Parada'),'data-dest="actual"')+btnCM('jIr',guiaOS.tile('time','Tiempos'),'data-dest="jTiempos"')+btnCM('jIr',guiaOS.tile('wallet','Registrar'),'data-dest="jRegistro"')+'</div>':'')+mapa+
   (V.v==='jornada'&&!CLIENTE?btnCM('sheet',t.stops.length-primeraEditable(t)>1?'↕ Reordenar paradas':'Ver paradas','data-s="paradas"','btn ghost'):'')+
   (actual&&V.v!=='jornada'?'<div class="rg-sigue">Después · '+esc(sig?.n||backLabel(t))+'</div>':'')+
   '<div class="rg-titulo" id="jRuta"><strong>Itinerario</strong><span>'+n+' de '+t.stops.length+' visitas</span></div>'+
   (t.stops.length?t.stops.map((x,i)=>parada(t,x,i,visitas)).join(''):'<p>Agrega paradas desde Mi panel.</p>')+
   '<div class="rg-regreso"><div class="rg-regreso-banner"><span class="rg-regreso-icon" aria-hidden="true">🏁</span><div class="rg-regreso-texto"><strong>'+esc(backLabel(t))+'</strong><p>'+esc(mensajeRegreso(t,false))+'</p></div></div>'+(V.v==='jornada'?jornada.regreso(t):'')+'</div></section>'
 }
 function hoja(t,ayuda){
  const contenido=ckT===3?vista(t):[checkHTML,tiemposCtl,infoTour][ckT](t);
  return '<div class="shade" data-a="close"></div><div class="sheet rg-hoja" role="dialog" aria-label="Seguimiento del tour"><div class="rg-fijo"><div class="top"><span>'+esc(t.client||'Sin nombre')+'</span>'+ayudaCM.info(ayuda)+'<button data-cierre type="button" class="x" data-a="close" aria-label="Cerrar">✕</button></div>'+cabecera(t)+'</div>'+(ckT===3?'':ligasCM.ficha(t))+contenido+'</div>'
 }
 A.rgPaso=d=>{
  const t=sel(),j=+d.j;
  if((V.v!=='jornada'&&(sheet!=='check'||ckT!==3))||t?.id!==d.id||!isLive(t)||t.run.cur!==+d.cur||t.run.segs[j]?.k!=='s'||(t.run.cur!==j&&t.run.cur!==j-1))return false;
  if(V.v==='jornada')return jornada.avanzar(t,'parada',j);return marca('parada',j)
 };
 function actualizar(){
  const dia=V.v==='jornada'&&!sheet;if(!dia&&sheet!=='check')return;
  const t=sel(),box=document.querySelector(dia?'.jornada':'.rg-hoja');
  if(!box||!t)return;
  const reloj=box.querySelector('[data-rg-reloj]');if(reloj)reloj.textContent=tiempo(t);
  if(!dia&&ckT!==3)return;
  const mp=box.querySelector('.rg-mapa .mapc');
  if(!mp)return;
  const R=RT.ruta(t);
  if(R.ok&&(isLive(t)||ubicacion.canal(t)))pintar40(t,R,document,mp,false,local(t));
  else if(!t.run&&mp.querySelector('.movil40'))mp.querySelector('.movil40').style.visibility='hidden'
 }
 // Solo en memoria. Reutiliza el sensor de avisos del guía sin abrir un canal al cliente.
 let ultima=null;
 function lectura(t,p){
  if(!CLIENTE&&p.coords.accuracy<=100&&Number.isFinite(p.coords.latitude)&&Number.isFinite(p.coords.longitude))
   ultima={id:t.id,ts:p.timestamp,lat:p.coords.latitude,lon:p.coords.longitude,rumbo:p.coords.heading}
 }
 function local(t){
  return gpsOn()&&ultima?.id===t.id&&Date.now()-ultima.ts<45000?ultima:null
 }
 let gesto=null;
 document.addEventListener('touchstart',e=>{
  gesto=null;
  if(sheet!=='check'||e.touches.length!==1||!e.target.closest('.rg-hoja')||
    e.target.closest('.mapc,.cmapa,.chips,.sqs,input,select,textarea,[contenteditable],.tri,button:not([data-a="ckt"]),a'))return;
  const p=e.touches[0];gesto={x:p.clientX,y:p.clientY,i:ckT,id:sel()?.id}
 },{passive:true});
 document.addEventListener('touchcancel',()=>gesto=null,{passive:true});
 document.addEventListener('touchend',e=>{
  const g=gesto;gesto=null;
  if(!g||e.touches.length||sheet!=='check'||g.i!==ckT||g.id!==sel()?.id||!e.target.closest('.rg-hoja'))return;
  const p=e.changedTouches[0],dx=p.clientX-g.x,dy=p.clientY-g.y;
  if(Math.abs(dx)<58||Math.abs(dx)<Math.abs(dy)*1.8)return;
  const i=orden[orden.indexOf(ckT)+(dx<0?1:-1)];
  if(i!=null){if(e.cancelable)e.preventDefault();elegir(i)}
 },{passive:false});
 return {vista,hoja,abrir,elegir,actualizar,lectura}
})();
