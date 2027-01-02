// La elección de pantalla es local. El recorrido y sus gastos usan los datos del tour.
const jornada=(()=>{
 const key='cm-jornada-v1';
 let inicial=true,ultimo=0,actual='';
 try{actual=localStorage.getItem(key)||''}catch{}
 function guardar(id){
  actual=id;try{if(id)localStorage.setItem(key,id);else localStorage.removeItem(key)}catch{}
 }
 const apto=t=>t&&!externo(t)&&t.estado!=='cancelado'&&(isLive(t)||etapa(t)===3||t.estado==='confirmado'&&(t.date===today()||t.id===actual)||t.estado==='terminado'&&!t.reporte);
 function entrar(t){
  guardar(t.id);inicial=false;S.day=t.date;S.sel=t.id;V={v:'jornada',id:t.id};sheet=null
 }
 // Solo al arrancar. Una elección explícita del guía tiene prioridad.
 document.addEventListener('click',e=>{
  if(ready&&!CLIENTE&&e.target.closest('[data-a]'))inicial=false
 },true);
 function recuperar(){
  if(CLIENTE||!ready||personal38)return;
  const t=actual&&tour(actual);
  if(t&&apto(t)&&ubicacion.automatico(t))save();
  if(V.v==='jornada'){
   inicial=false;
   if(!t||!apto(t)||t.id!==V.id){
    // Una lectura incompleta no significa que la jornada haya terminado.
    inicial=!t&&!!actual&&actual===V.id;
    sheet=null;V={v:'dia'};
    if(t&&!apto(t))guardar('')
   }else{S.day=t.date;S.sel=t.id}
  }else if(inicial&&V.v==='dia'&&!sheet){
   if(actual&&!t)return;
   if(t&&apto(t)&&!t.demo48){entrar(t);return}
   if(t)guardar('');
   const activas=S.tours.filter(a=>!a.demo48&&apto(a)&&(isLive(a)||etapa(a)===3));
   if(activas.length===1)entrar(activas[0]);
   else if(S.tours.length)inicial=false
  }
 }
 function boton(t){
  return apto(t)?btnCM('jEntrar',actual===t.id||isLive(t)||etapa(t)===3?'▶ Retomar jornada':t.estado==='terminado'?'Completar cierre':'☀ Comenzar mi jornada','data-id="'+esc(t.id)+'"','btn end'):''
 }
 const arriba=()=>requestAnimationFrame(()=>{app().scrollTop=0;window.scrollTo(0,0)});
 function reloj(t){
  if(t.run?.end)return 'Duración · '+mmss(t.run.end-t.run.start);
  if(isLive(t))return 'Restan '+mmss(restante(t))+' · Regreso ≈ '+clock(Date.now()+restante(t));
  const m=startMin(t);if(m==null)return 'Encuentro sin hora';
  const falta=tsCoz(t.date,m)-Date.now();
  return fromMin(m)+' · '+(falta>0?'Faltan '+mmss(falta):'Hora de encuentro')
 }
 function tick(){
  if(V.v!=='jornada')return;
  const t=tour(V.id),el=document.querySelector('#jTiempo');if(!el||!t)return;
  if(isLive(t))el.innerHTML=guiaOS.tiempos(t);else el.textContent=reloj(t);
  const balance=document.querySelector('#osBalance');if(balance){const html=guiaOS.balance(t);if(balance.innerHTML!==html)balance.innerHTML=html}
  const cuenta=document.querySelector('#jCuenta');
  if(cuenta&&isLive(t)){
   const paso=curSeg(t);
   cuenta.textContent=relojVisita(paso);
   cuenta.previousElementSibling.textContent=paso.pausedAt?'En pausa':left(paso)<0?'Tiempo extra':'Restante'
  }
  if(ubicacion.automatico(t)){save();repinta();return}
  const g=document.querySelector('#jGPS');
  if(g){const estado=ubicacion.estado(t);if(g.textContent!==estado)g.textContent=estado}
  const prog=document.querySelector('#jCrono');
  if(prog&&isLive(t))prog.textContent='Transcurrido '+mmss(Date.now()-t.run.start)+' · Tramo '+(left(curSeg(t))<0?'+':'')+mmss(left(curSeg(t)))
 }
 function tarea(t,k,label){
  const hecho=marks(t)[k];
  return btnCM('jMarca','<span>'+label+'</span><b>'+(hecho?'✓ '+clock(hecho):'Listo')+'</b>','data-k="'+k+'" data-id="'+esc(t.id)+'" aria-pressed="'+!!hecho+'"','jTarea')
 }
 function accion(t,k,label){
  return btnCM('jPaso',label.replace(/^🚙/,'<span class="osAuto">'+(isT(t)?'🚕':'🚙')+'</span>'),'data-id="'+esc(t.id)+'" data-k="'+k+'" data-cur="'+(t.run?.cur??-1)+'"','btn')
 }
 function siguiente(t){
  const m=marks(t),e=etapa(t);
  if(e===5)return ['finDia','Terminar jornada'];
  if(e===2){
   if(!m.nevera)return ['nevera','🧊 Nevera recogida'];
   if(!m.vehiculo)return ['vehiculo',t.salidaManual?'🚙 Vehículo recogido':'🚙 Vehículo recogido · Voy en camino'];
   return ['camino','🚙 Voy en camino']
  }
  if(e===3){
   if(t.incidente)return ['reanudar','Reanudar y avisar'];
   if(!(t.avisosRuta||[]).some(x=>x.id==='llegada')&&!m.llegueJ)return ['llegue','📍 Ya llegué al encuentro'];
   return ['recogido','Cliente recogido · Iniciar tour']
  }
  const r=t.run,s=curSeg(t);
  if(r.cur===r.segs.length-1)return ['fin','🏁 Finalizar tour'];
  return ['parada',s.k==='s'?'Salimos de '+s.n:'Llegamos a '+r.segs[r.cur+1].n]
 }
 function resumen(t,e){
  const m=marks(t),s=isLive(t)&&curSeg(t),sig=s&&(s.k==='s'?s:t.run.segs[t.run.cur+1]);
  const titulo=e<2?t.meet?.es||t.meet?.en||'Sin punto de encuentro':sig?.n||backLabel(t);
  const historial=[['nevera','Nevera'],['vehiculo','Vehículo']].filter(([k])=>m[k]).map(([k,n])=>'✓ '+n+' '+clock(m[k]));
  if(t.chk?.camino)historial.push('✓ Salida '+clock(t.chk.camino));
  const llegada=t.avisosRuta?.find(x=>x.id==='llegada')?.t||m.llegueJ;
  if(llegada)historial.push('✓ Encuentro '+clock(llegada));
  if(t.run)historial.push('✓ Inicio '+clock(t.run.start));
  return '<section id="jLista" class="jResumen"><small>'+(e<2?'PUNTO DE ENCUENTRO':!sig?'REGRESO':s.k==='s'?'ESTÁS EN':'SIGUIENTE PARADA')+'</small><strong>'+esc(titulo)+'</strong>'+
   (e<2&&t.ind?'<span>'+esc(t.ind)+'</span>':'')+
   (s?'<span id="jCrono"></span>':'')+
   (t.incidente?'<b>⚠ '+esc(t.incidente.motivo)+'</b>':'')+
   (restoCM(t)?btnCM('jIr','Por cobrar · '+money(restoCM(t),divCM(t)),'data-dest="jRegistro"'):'')+
   (e<2&&historial.length?'<small class="jHecho">'+historial.join(' · ')+'</small>':'')+
   (e===0?'<small>'+(t.salidaManual?'Salida manual.':'Al marcar el vehículo avisarás al cliente.')+'</small>':'')+
   '</section>'
 }
 function ajustes(t,e){

  return '<section class="osSettings">'+
   (e===0?btnCM('jCancelar','Cancelar preparación'):!t.demo48?ubicacion.boton(t):'')+
   ubicacion.opcion(t)+(e===2?btnCM('pause',curSeg(t).pausedAt?'▶ Continuar cronómetro':'Ⅱ Pausar cronómetro')+
   (!t.demo48&&curSeg(t).k==='s'?btnCM('llegadasGPS','Ver llegada GPS','data-id="'+esc(curSeg(t).id)+'"'):''):'')+
   btnCM('sheet','Editar paradas','data-s="paradas"')+'</section>'
 }
 const flechaAtras='<svg aria-hidden="true" focusable="false" viewBox="0 0 36 36"><path d="M4 16a14 14 0 1 1 18 15.42l-1.45-4.8A9 9 0 1 0 9.2 16H14L6.6 24 0 16Z"/></svg>';
 function control(t,k,label){
  return '<div class="jControl">'+(etapa(t)>2||marks(t).nevera||marks(t).vehiculo?btnCM('jUndo',flechaAtras,'aria-label="Deshacer último paso"','jAtras'):'')+accion(t,k,label)+'</div>'
 }
 function relojVisita(p){
  const saldo=left(p);
  return (saldo<0?'+':'')+mmss(saldo)
 }
 function horasVisita(p){
  const dato=(nombre,valor,id='')=>'<div><small>'+nombre+'</small><b'+(id?' id="'+id+'"':'')+'>'+valor+'</b></div>';
  return '<div class="jHoras">'+dato('Llegada',clock(p.s))+
    (p.e?dato('Duración',mmss(elapsed(p))):dato(p.pausedAt?'En pausa':'Restante',relojVisita(p),'jCuenta'))+
    (p.e?dato('Salida',clock(p.e)):dato('Salida aprox.',p.pausedAt?'—':clock(p.s+p.lim*60000+(p.p||0))))+'</div>'
 }
 function pasosVisita(t,p,aqui){
  const datos='data-id="'+esc(t.id)+'" data-cur="'+t.run.cur+'" data-k="parada"';
  const paso=(nombre,icono,listo,habilitado)=>btnCM('jPaso',cmIcon(listo?'check':icono)+nombre,datos+(habilitado?'':' disabled'),'jPasoFicha'+(listo?' listo':''));
  return '<div class="jPasos">'+btnCM('jUndo',cmIcon('undo')+'Deshacer','aria-label="Deshacer último paso"','jAtras')+
   paso('Llegada','pin',aqui,!aqui)+btnCM('pause',p.pausedAt?cmIcon('play')+'Seguir':cmIcon('pause')+'Pausa',aqui?'':'disabled','jPausa')+
   paso('Salida','depart',false,aqui)+'</div>'
 }
 function puedeCerrarVenta(modal){
  if(!modal.querySelector('[data-error]'))return true;
  if(!confirm('Hay cantidades sin guardar. ¿Descartarlas y cerrar?'))return false;
  const zona=modal.querySelector('.jVenta');
  zona.outerHTML=registroVisita(tour(V.id),zona.dataset.local,'ficha');
  return true
 }
 function ficha(t,x,i,p,activa,aqui){
  if(!p||(!activa&&!p.e))return '';
  if(!aqui&&!p.e)return pasosVisita(t,p,false);
  const venta=t.ventas.find(v=>v.local===x.id);
  const form=registroVisita(t,x.id,'ficha');
  const editar=btnCM('jEditar',venta?'🔒 '+totalVenta(venta)+' · Editar':'🔒 Registrar venta','data-i="'+i+'" aria-haspopup="dialog"','jEditar');
  const ventana='<div class="jCompleta">'+editar+'<dialog class="jVentasModal" aria-labelledby="jLocal'+i+'">'+
   '<h2 id="jLocal'+i+'">'+esc(x.n||CAT[x.id]?.n||'Visita')+'</h2>'+form+
   btnCM('jVentaCerrar',cmIcon('check')+'Cerrar','data-i="'+i+'"','jListo')+'</dialog></div>';
  return horasVisita(p)+(p.e?'':pasosVisita(t,p,true))+(p.e&&!tequilaCM(x.id)&&!venta?'':ventana)
 }
 function regreso(t){
  return isLive(t)&&siguiente(t)[0]==='fin'?control(t,...siguiente(t)):''
 }

 function entrega(t){
  if(!cobrado(t))return '';
  const persona=t.recibe||guiaDe(t);
  return '<label>Recibe el efectivo<select data-e="recibe">'+[...new Set([persona,...guias38().filter(x=>x.activo).map(x=>x.n)])].map(n=>'<option>'+esc(n)+'</option>').join('')+'</select></label>'+tarea(t,'efectivo','Efectivo entregado · '+efectivo(t))
 }
 function registro(t,fold){
  return fold('jRegistro','wallet','Gastos, cobros y notas','<small>Se guardan al escribir · Importes acumulados</small>'+vCierre(true)+
   (t.estado==='terminado'?'<label>Pago de salida · MXN<input type="number" inputmode="decimal" data-e="tarifa" value="'+esc(feeCM(t))+'"></label><label id="jAviso" '+(restoCM(t)?'':'hidden')+'><input id="jSaldo" type="checkbox"> Cerrar con saldo pendiente</label>':''))
 }
 function cierre(t,fold){
  const g=t.galeria||{};
  return fold('jLista','flag','Regreso y entrega',
    tarea(t,'destino','Cliente en destino')+tarea(t,'devolver','Vehículo entregado')+tarea(t,'neveraFin','Nevera entregada')+
    '<div id="osEntrega">'+entrega(t)+'</div>'+btnCM('markReview',t.pideReview?'✓ Reseña solicitada':'Marcar reseña solicitada'))+
    registro(t,fold)+
    fold('jMemories','link','Fotos · CozuMellow Memories',resumenFotos(t)+
    '<label>Carpeta de Google Drive<input type="url" id="jDrive" value="'+esc(t.borradorDrive??g.url??'')+'" placeholder="https://drive.google.com/drive/folders/…"></label>'+
    btnCM('jFotos','Compartir carpeta · 30 días')+'<small>Usa una carpeta exclusiva del grupo. Al vencer, retira el permiso en Drive.</small>')+
    fold('jResumen','chart','Resumen del servicio','<strong>🔒 Neto estimado</strong><div id="osBalance">'+guiaOS.balance(t)+'</div>')
 }
 function parking(){return '<input aria-label="Otro estacionamiento en pesos" placeholder="Otro · MXN" id="jPark" type="number" min="0" inputmode="decimal">'+btnCM('jPark','Agregar')}
 function preparar(t,e){
  const m=marks(t),k=siguiente(t),datos='data-id="'+esc(t.id)+'"';
  const listo=(n,h)=>'<div class="osDone">✓ '+n+'<b>'+(h?clock(h):'')+'</b></div>';
  const tel=String(t.tel||'').replace(/\D/g,''),wa=tel.length===10?(t.lang==='en'?'1':'52')+tel:tel;
  if(e)return '<section class="jCard">'+btnCM('jIr','Ver mapa del recorrido','data-dest="mapa"')+
    (wa.length>=10?'<a class="chip" href="https://wa.me/'+wa+'">WhatsApp</a>':'')+
   (m.llegueJ?listo('Ya llegué',m.llegueJ):'')+tarea(t,'localizado','Cliente localizado')+control(t,...k)+btnCM('incidencia','⚠ Reportar imprevisto',datos)+'</section>';
  return '<section class="jCard"><strong>Antes de salir · '+esc(veh(t))+'</strong>'+listo('Reserva confirmada',t.chk?.conf)+
    '<div class="osLink cliente36">'+ligasCM.cliente(t)+btnCM('sheet','Ver liga','data-s="liga"')+'</div>'+(m.nevera?listo('Nevera recogida',m.nevera):'')+
    (m.vehiculo?listo('Vehículo recogido',m.vehiculo):'')+control(t,...k)+
    (!m.nevera?'<small>○ Vehículo recogido</small>':'')+tarea(t,'verificado','Vehículo verificado')+
    btnCM('editar','Cambiar vehículo',datos)+salidaCM.controles(t)+'</section>'
 }
 const abiertos=new Set();
 document.addEventListener('toggle',ev=>{
  const el=ev.target;
  if(el.isConnected&&el.matches('details.jFold'))el.open?abiertos.add(el.dataset.key):abiertos.delete(el.dataset.key);
 },true);
 const accesos={
  jTiempos:['time','Tiempos',tiemposCtl],
  jDatos:['id','Datos del cliente',infoTour],
  jAjustes:['settings','Seguimiento',t=>ajustes(t,isLive(t)?2:etapa(t)===3?1:0)],
  jRegistro:['wallet','Gastos, cobros y notas',t=>registro(t,(_id,_icon,_title,body)=>body)]
 };
 function ventana(id){
  const t=tour(V.id);
  if(!t||!Object.hasOwn(accesos,id))return null;
  const [,title,body]=accesos[id];
  return [title,body(t)]
 }
 function vista(){
  const t=tour(V.id),fin=t.estado==='terminado',e=fin?3:isLive(t)?2:etapa(t)===3?1:0;
  const fold=(id,icon,title,body)=>{
   const key=esc(t.id+'-'+e+'-'+id);
   return '<details class="jCard jFold" id="'+id+'" data-key="'+key+'"'+(abiertos.has(key)?' open':'')+'><summary>'+cmIcon(icon)+title+'</summary>'+body+'</details>'
  };
  return '<main class="jornada osJ fase'+e+'">'+guiaOS.header(t,e)+
   '<div class="jEtapas">'+['Preparación','Encuentro','Tour','Cierre'].map((l,i)=>'<span class="'+(i===e?'ahora':i<e?'hecha':'')+'"'+(i===e?' aria-current="step"':'')+'><i aria-hidden="true">'+['🧊','🤝','<em class="osAuto">'+(isT(t)?'🚕':'🚙')+'</em>','🏁'][i]+'</i>'+l+'</span>').join('')+'</div></header><div id="jTiempo">'+(isLive(t)?guiaOS.tiempos(t):reloj(t))+'</div>'+
   (fin?cierre(t,fold):resumen(t,e)+(e<2?preparar(t,e):'')+(e===0&&!t.demo48&&!ubicacion.auto(t)?'<div class="jConsent">'+ubicacion.opcion(t)+'</div>':'')+pedidosCM(t)+recorridoGuia.vista(t))+
   (fin?fold('jDatos','id','Datos del cliente',infoTour(t)):
    '<div class="jAccesos">'+Object.entries(accesos).map(([id,[icon,title]])=>
     btnCM('jIr',guiaOS.tile(icon,title),'aria-haspopup="dialog" data-dest="'+id+'"','jCuadro')).join('')+'</div>')+
   (fin?'<section class="jCard" id="jCerrar">'+control(t,...siguiente(t))+'</section>':'')+
   guiaOS.nav()+'</main>'
 }
 function abrir(t){
  if(!apto(t))return recorridoGuia.abrir(t);
  entrar(t);arriba()
 }
 function ejecutar(d){
  const t=tour(V.id);if(V.v!=='jornada'||!t||t.id!==d.id||+d.cur!==(t.run?.cur??-1)||d.k!==siguiente(t)[0]||Date.now()-ultimo<300)return false;
  const k=d.k;
  const error=document.querySelector('.jVenta[data-error]');
  if(error){error.closest('.jCompleta')?.querySelector('[hidden]')?.removeAttribute('hidden');error.scrollIntoView({block:'center'});toast('Corrige los importes antes de avanzar');return false}
  if(['camino','recogido','parada'].includes(k))return avanzar(t,k,k==='parada'?t.run.cur+Number(curSeg(t).k!=='s'):undefined);
  ultimo=Date.now();
  if(k==='finDia'&&restoCM(t)&&!document.querySelector('#jSaldo')?.checked)return A.jFin();
  if(k==='finDia'||k==='fin'){
   guiaOS.decision(k==='fin'?'Finalizar recorrido':'Terminar jornada',k==='fin'?'Se detendrá el cronómetro y pasarás a las entregas.':'Se guardarán las entregas y el balance de '+first(t)+'.',k==='fin'?'Finalizar tour':'Guardar y terminar',()=>{
    if(V.v!=='jornada'||V.id!==t.id||siguiente(t)[0]!==k)return;
    if(k==='fin')marca('fin');else A.jFin()
   });return false
  }
  if(k==='llegue'){A.yaLlegue(d);(t.tareas??={}).llegueJ=Date.now()}
  if(k==='reanudar')A.reanudarRuta(d);
  if(k==='nevera'||k==='vehiculo')return A.marca(d);
 }
 function retroceder(){
  if(Date.now()-ultimo<300)return false;
  ultimo=Date.now();
  const t=tour(V.id),m=marks(t);
  if(t.run){
   // deshacer() pide dos pulsaciones para quitar el inicio del tour.
   deshacer(t)
  }else if(etapa(t)===3){
   if(t.incidente){toast('Primero resuelve el imprevisto');return false}
   if(m.llegueJ||t.avisosRuta?.some(x=>x.id==='llegada')){
    m.llegueJ=0;t.avisosRuta=(t.avisosRuta||[]).filter(x=>x.id!=='llegada')
   }else{marca('camino');if(!t.salidaManual)m.vehiculo=0}
  }else if(m.vehiculo)m.vehiculo=0;else m.nevera=0;
 }
 function avanzar(t,k,j){
  if(Date.now()-ultimo<300)return false;
  ultimo=Date.now();
  const r=marca(k,j);

  return r
 }
 Object.assign(A,{
  jEntrar:d=>{const t=tour(d.id);if(!apto(t)||CLIENTE)return false;entrar(t);if(typeof offsets38==='undefined'||!offsets38.has('jornada:'+t.id+'::::'))arriba()},
  jPanel:()=>{V={v:'dia'};arriba()},
  jCancelar:()=>{const t=tour(V.id);if(etapa(t)!==2)return false;guardar('');sheet=null;V={v:'dia'}},
  jMarca:d=>{
   const t=tour(V.id);if(!t||t.id!==d.id)return false;
   if(d.k==='efectivo'&&!t.recibe)t.recibe=guiaDe(t);
   if(d.k==='efectivo'&&!marks(t).efectivo&&(!cobrado(t)||!t.recibe?.trim())){toast('Anota el monto y quién recibe');return false}
   const m=t.tareas??={};m[d.k]=m[d.k]?0:Date.now()
  },
  jEditar:d=>{
   const modal=document.querySelector('#jParada'+d.i+' .jVentasModal');
   modal.oncancel=e=>{if(!puedeCerrarVenta(modal))e.preventDefault()};
   modal.showModal();return false
  },
  jVentaCerrar:d=>{
   const modal=document.querySelector('#jParada'+d.i+' .jVentasModal');
   if(puedeCerrarVenta(modal))modal.close();
   return false
  },
  jPaso:ejecutar,jUndo:retroceder,
  jIr:d=>{if(d.dest==='aviso')return A.incidencia({id:V.id});if(d.dest==='chat'){sheet='chat';return}
   if(Object.hasOwn(accesos,d.dest)&&tour(V.id).estado!=='terminado'){
    sheet=d.dest;return
   }
   const el=document.querySelector(d.dest==='actual'?'.jornada .rg-activa,.jornada #jRuta:not(:has(~ .rg-activa))':d.dest==='mapa'?'.jornada .rg-mapa':'#'+d.dest);
   if(el?.matches('details.jFold'))el.open=true;
   if(el)el.scrollIntoView({block:'start'});else toast('Mapa sin ruta disponible');return false},
  jVisita:d=>{const error=registroVisita(tour(V.id),d.local,'guardar');if(error){toast(error);return false}},
  jPark:()=>{const p=Number(document.querySelector('#jPark').value);if(!(p>0&&Number.isFinite(p)))return false;parkChange(null,{n:'Otro',p})},
  jFotos:()=>{const t=tour(V.id),url=document.querySelector('#jDrive').value.trim();if(!driveOK(url)){toast('Revisa la liga de la carpeta de Google Drive');return false}
   t.fotos=true;t.galeria={url,publica:true,hasta:addDays(t.date,29)};delete t.borradorDrive;delete (t.tareas??={}).foto3;toast('Carpeta compartida en la liga')},
  jFin:()=>{const t=tour(V.id);if(!t?.run?.end&&t?.estado!=='terminado')return false;
   if(restoCM(t)&&!document.querySelector('#jSaldo')?.checked){toast('Revisa el saldo pendiente');document.querySelector('#jRegistro').open=true;document.querySelector('#jAviso')?.scrollIntoView({block:'center'});return false}
   t.reporte=Date.now();V={v:'dia'};S.day=t.date;S.sel=t.id;toast('Cierre guardado');guardar('');arriba()}
 });
 document.addEventListener('input',e=>{if(V.v==='jornada'&&e.target.dataset.c?.startsWith('saldo')){
   const aviso=document.querySelector('#jAviso');if(aviso){aviso.hidden=!restoCM(tour(V.id));document.querySelector('#jSaldo').checked=false}
   const box=document.querySelector('#osEntrega');if(box)box.innerHTML=entrega(tour(V.id));
   const efectivoEl=document.querySelector('[data-k="efectivo"]');if(efectivoEl){efectivoEl.querySelector('span').textContent='Efectivo entregado · '+efectivo(tour(V.id));efectivoEl.setAttribute('aria-pressed','false');efectivoEl.querySelector('b').textContent='Listo'}
  }
  if(V.v==='jornada'&&e.target.dataset.e==='recibe'){
   const t=tour(V.id);(t.tareas??={}).efectivo=0;save();render()
  }
  if(V.v==='jornada'&&e.target.id==='jDrive'){tour(V.id).borradorDrive=e.target.value;save()}});
 VIEWS.jornada=vista;
 return {ventana,abrir,recuperar,boton,tick,arriba,avanzar,parking,ficha,regreso}
})();
