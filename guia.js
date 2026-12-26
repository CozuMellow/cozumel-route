// Interfaz del guía. Reutiliza la reserva, el cronómetro y las acciones del panel.
const guiaOS=(()=>{
 const pref=k=>localStorage.getItem('guia-'+k)==='1';
 const cambiar=k=>localStorage.setItem('guia-'+k,pref(k)?'0':'1');
 const b=(a,l,atr='',cl='osBtn')=>btnCM(a,l,atr,cl);
 const id=t=>'data-id="'+esc(t.id)+'"';
 const destino=v=>'data-v="'+v+'"';
 const go=(v,n)=>b('go',n,destino(v));
 const menu=(s,l)=>b('sheet',l,'data-s="'+s+'"');
 const avisos=t=>(t.chat||[]).filter((x,i)=>x.de!=='f'&&i>=leidoPanel(t)).length;
 function nav(){
  if(sheet)return '';
  return '<nav class="osNav" aria-label="Navegación principal">'+[['dia','Inicio','home'],['todos','Agenda','calendar'],['jornada','Jornada','car'],['hist','Finanzas','wallet'],['mas','Más','settings']].map(([v,l,icon])=>b('osNav',cmIcon(icon)+l,destino(v)+' aria-current="'+(V.v===v?'page':'false')+'"')).join('')+'</nav>'
 }
 A.osMapa=()=>{localStorage.setItem('compacto',localStorage.getItem('compacto')==='1'?'0':'1')};
 A.osNav=d=>{
  if(d.v==='jornada'){
   const t=sel();
   if(!t){toast('Selecciona un tour');return false}
   if(!jornada.boton(t)){toast('Selecciona un tour confirmado de hoy');return false}
   return A.jEntrar({id:t.id})
  }
  A.go(d);jornada.arriba()
 };
 A.osSol=()=>{cambiar('sol');modo()};
 A.osLuz=()=>{cambiar('luz');modo()};
 let lock;
 // La semana ocupa el espacio libre solo si caben los controles y la barra inferior.
 let medida;
 function ajustarSemana(){
  if(medida)medida.disconnect();
  const inicio=document.querySelector('#app.dia .osHome');
  const dias=inicio?.querySelector('.calgrid');
  if(!dias||typeof ResizeObserver==='undefined')return;
  const portada=inicio.querySelector('.osHero');
  const ajustar=()=>{
   if(!inicio.isConnected)return;
   // Medir con el espaciado mínimo para que la semana no oscile al redimensionar.
   inicio.style.removeProperty('--aire-dia');
   portada?.style.removeProperty('min-height');
   const alto=inicio.offsetHeight-(inicio.classList.contains('sinSemana')?0:dias.offsetHeight);
   const libre=document.documentElement.clientHeight-inicio.offsetTop-alto-6;
   const semana=libre>=dias.offsetHeight;
   inicio.classList.toggle('sinSemana',!semana);
   if(!portada)return;
   const disponible=Math.max(0,libre-(semana?dias.offsetHeight:0));
   // La ilustración original de Jeep Riders mide 1080 × 360.
   const base=portada.offsetHeight;
   const extra=Math.min(disponible,Math.max(0,Math.round(portada.clientWidth/3)-base));
   if(extra)portada.style.minHeight=(base+extra)+'px';
   const aire=Math.min(22,Math.floor((disponible-extra)/6));
   if(aire)inicio.style.setProperty('--aire-dia',aire+'px');
  };
  ajustar();
  medida=new ResizeObserver(ajustar);
  medida.observe(inicio);medida.observe(document.documentElement);
 }
 async function modo(){
  if(typeof ResizeObserver!=='undefined')ajustarSemana();
  document.body.classList.toggle('osCompact',localStorage.getItem('compacto')==='1');
  document.body.classList.toggle('osSol',pref('sol')&&!CLIENTE&&V.v!=='cliente');
  const activar=pref('luz')&&V.v==='jornada'&&!document.hidden;
  if(!activar&&lock){lock.release();lock=null}
  if(activar&&navigator.wakeLock&&!lock)try{lock=await navigator.wakeLock.request('screen');lock.onrelease=()=>lock=null}catch{}
 }
 document.addEventListener('visibilitychange',()=>{if(ready&&!CLIENTE)modo()});
 for(const v of ['todos','hist']){
  const vista=VIEWS[v];VIEWS[v]=()=>vista()+'<div style="height:88px"></div>'+nav()
 }
 const tile=(icon,label)=>cmIcon(icon)+'<span>'+label+'</span>';
 const modoBtn=(key,a,icon,label)=>b(a,tile(icon,label+'<small>'+(pref(key)?'Activo':'Inactivo')+'</small>'),'aria-label="'+(key==='luz'?'Mantener pantalla encendida en jornada':'Modo exterior')+'" aria-pressed="'+pref(key)+'"');
 VIEWS.mas=()=>'<section class="osHome osMenu">'+topBar('Más herramientas')+'<div class="osList">'+
   go('lugares',tile('map','Mis lugares'))+b('barcosv',tile('ship','Barcos'))+go('pendientes',tile('bell','Pendientes'))+
   b('go',tile('star','Reseñas'),destino('resenas')+' aria-label="Bonos y reseñas"')+(sel()?menu('dinero',tile('wallet','Dinero')):'')+b('go',tile('chart','Reportes'),destino('hist')+' aria-label="Historial y reportes"')+
   go('datos',tile('settings','Ajustes'))+modoBtn('sol','osSol','sun','Exterior')+modoBtn('luz','osLuz','phone','Pantalla fija')+
   b('lab48',tile('flask','Pruebas'))+'<button class="osBtn" data-ayuda="">'+tile('ayuda37','Ayuda')+'</button>'+
   (sel()&&sel().estado!=='terminado'&&!isLive(sel())?b('cancel',tile('flag','Cancelar tour')):'')+
   b('logout',tile('exit','Cerrar sesión'))+'</div></section>'+nav();
 function estadoDia(t){
  const actual=etapa(t);
  const iconos=ETAPAS.map(([icono,nombre],i)=>
   `<span aria-hidden="true" title="${nombre}" class="${i+1===actual?'actual':i+1<actual?'hecho':'pendiente'}"><i>${icono}</i></span>`).join('');
  return b('sheet',iconos,`data-s="estado" aria-label="Estado del tour: ${ETAPAS[actual-1][1]}. Ver detalles" style="--avance:${(actual-1)*25}%"`,'osProgreso')+
   b('sheet',cmIcon('bell'),'data-s="avisar" aria-label="Avisar al cliente" title="Avisar al cliente"','osAvisar')
 }
 function home(h,t){

  if(!t)return '<div class="osHome panel78">'+h+'</div>'+nav();
  const crear=(icon,n,v,a,attrs)=>b(a,cmIcon(icon)+'<span><b>'+n+'</b><small>'+esc(v)+'</small></span>›',attrs,'osRow');
  const ed=id(t),puede=!isLive(t)&&t.estado!=='terminado';
  const editar=(icon,n,v)=>crear(icon,n,v,puede?'editar':'ficha_t',ed);
  const estado=isLive(t)?'En curso':t.estado==='terminado'?'Terminado':t.estado==='confirmado'?'Confirmado':'Pendiente';

  const R=RT.ruta(t);
  // La terminal procede de la reserva o del horario del barco de ese día; nunca del punto de encuentro.
  const muelles=t.p==='cru'&&t.ship?[...new Set(delDia(t.date).filter(x=>x[0]===t.ship&&x[4]).map(x=>muelleDe(x[4])||x[4]))]:[];
  const terminal=t.p==='cru'?(t.pier|| (muelles.length===1?muelles[0]:'Por confirmar')):'';
  const barco=(t.ship||'Sin barco')+(terminal?' · Terminal: '+(muelleDe(terminal)||terminal):'');
  return '<section class="osHome panel78">'+h+
   '<article class="osCard '+(isT(t)?'osTaxi':isJ(t)?'osGuia':'osJeep')+'"><button class="osHero" data-a="ficha_t"><small>'+estado+' ›</small><strong>'+esc(t.client||'Reserva')+'</strong><span>'+esc(isT(t)?'Taxi 31':isJ(t)?'Referido · '+guiaDe(t):'Jeep Riders')+' · '+((+t.a||0)+(+t.n||0))+' '+((+t.a||0)+(+t.n||0)===1?'pasajero':'pasajeros')+'</span>'+horario(t)+'</button>'+
   '<div class="osFacts">'+crear('pin','Encuentro',t.meet?.es||t.meet?.en||'Elegir punto','sheet','data-s="encuentro"')+
   editar('car','Vehículo',veh(t))+crear('flag','Crucero',barco,'sheet','data-s="encuentro"')+
   crear('map','Recorrido',t.stops.length+' paradas'+(R.ok?' · '+f1(R.km)+' km':''),'sheet','data-s="paradas"')+
   '</div><div class="osLink cliente36">'+ligasCM.cliente(t)+'</div>'+
   (jornada.boton(t)?jornada.boton(t).replace('☀ Comenzar mi jornada','Iniciar jornada'):t.estado==='terminado'?b('detail','Ver resumen',ed,'btn'):externo(t)?'':b('ficha_t','Confirmar reserva','','btn'))+
   '<div class="osTools">'+(puede?b('editar',tile('edit','Editar'),ed):b('ficha_t',tile('id','Ficha')))+menu('chat',tile('chat','Chat '+(avisos(t)||'')))+menu('liga',tile('link','Liga y QR'))+b('cliente',tile('eye','Vista'))+'</div></article>'+
   referencia38(t)+recoger(t)+pedidosCM(t)+'<div class="osExtras">'+ubicacion.boton(t).replace('📍 Compartir GPS del tour','Compartir GPS').replace('◉ Detener GPS compartido','Detener GPS')+
   estadoDia(t)+'</div>'+postCM(t)+'</section>'+nav()
 }
 function margen(t){
  const fin=Date.now()+restante(t),dep=t.p==='cru'?toMin(t.dep||''):null;
  const limite=startMin(t);
  if(dep!=null&&fin>=tsCoz(t.date,dep)-3600000)return '<span class="osRisk">Revisa el embarque · menos de 1 h de margen</span>';
  if(limite==null)return '';
  const mins=Math.round((tsCoz(t.date,limite)+t.run.segs.reduce((a,x)=>a+x.plan,0)*60000-fin)/60000);
  if(t.demo48&&Math.abs(mins)>90)return '<span>Horario simulado</span>';
  return '<span class="'+(mins< -2?'osLate':'')+'">'+(Math.abs(mins)<=2?'En horario':Math.abs(mins)+(mins>0?' min de margen':' min de retraso'))+'</span>'
 }
 function tiempos(t){
  const p=curSeg(t),r=left(p),fin=Date.now()+restante(t);
  return '<div class="osClock"><span>Resta del tour<b>'+mmss(restante(t))+'</b></span><span>'+(p.pausedAt?'Pausa':p.k==='s'?'Visita':'Traslado')+'<b style="color:'+(r<0?'#ff8095':r<300000?'#ffaf64':r<600000?'#ffe477':'#66ffca')+'">'+(r<0?'+':'')+mmss(r)+'</b></span><span>Regreso ≈<b>'+clock(fin)+'</b></span></div>'+margen(t)
 }
 function balance(t){
  const c=t.cierre;
  return ['MXN','USD'].map(mon=>{
   const val=k=>num(c[k+mon[0]]);
   const com=val('com')+t.ventas.filter(v=>(v.mon||S.precios.mon)===mon).reduce((n,v)=>n+num(v.importe??comVenta(v)),0);
   const pago=mon==='MXN'?num(feeCM(t)):0,gasto=t.reembolsa?0:val('otro');
   return '<div><small>Pago '+pago+' · Comisiones '+com+' · Propinas '+val('prop')+' · Gastos sin reembolso '+gasto+'</small><b>'+money(pago+com+val('prop')-gasto,mon)+'</b></div>'
  }).join('')
 }
 function header(t,e){
  const n=avisos(t),s=e===2&&curSeg(t);
  const photo=s?.k==='s'&&/^[a-z0-9]+$/i.test(s.id)&&['bf','cm','ced','jd','tq','sg','ps','pm','ct','mb','co','th','rb','bp'].includes(s.id)?'img/'+s.id+'.webp':['img/ps.webp','img/cliente/isla-malecon.webp','costa.jpg','img/cliente/atardecer.webp'][e];
  const gps=e!==3?b('jIr',esc(ubicacion.estado(t)),'id="jGPS" data-dest="jAjustes"'):'';
  const chat=b('jIr',cmIcon('chat')+(n?'<b>'+n+'</b>':''),'data-dest="chat" aria-label="Chat"','osChat');
  return '<header class="osHead'+(photo==='costa.jpg'?' osCosta':'')+'" style="--foto:url('+photo+')">'+
   '<div class="jFila">'+b('jPanel',cmIcon('home')+'Mi panel')+gps+chat+'</div>'+
   '<div class="osTitle"><b>'+['Preparación','Encuentro','Recorrido','Cierre'][e]+'</b><strong>'+esc(first(t))+'</strong></div>'
 }
 function decision(title,msg,label,fn){
  const d=modalCM(title,'<p>'+esc(msg)+'</p>',fn,label);
  const x=document.createElement('button');x.className='btn ghost';x.textContent='Cancelar';x.onclick=()=>d.close();d.append(x)
 }
 return {tile,modo,nav,home,header,tiempos,balance,decision}
})();
