// Avisos de recogida. La ficha pública solo recibe textos, tiempos e identificadores.
const salidaCM=(()=>{
 const propia=t=>t&&!externo(t)&&!t.run&&!cerrada(t)&&t.estado!=='cancelado';
 const camino=t=>propia(t)&&etapa(t)===3;
 const frases={
  salida:['🚙 Tu guía va en camino al punto de encuentro.','🚙 Your guide is on the way to your meeting point.'],
  cerca:['📍 Tu guía está a menos de 1 km del punto de encuentro.','📍 Your guide is within 1 km of your meeting point.'],
  llegada:['👋 Tu guía llegó al punto de encuentro.','👋 Your guide has arrived at the meeting point.'],
  sigue:['🚙 Tu guía ha retomado el camino. ¡Hasta pronto!','🚙 Your guide is back on the road. See you soon!'],
  espera:['Tu guía ha pausado la salida. Te avisaremos al reanudar.','Your guide has paused the trip. We’ll let you know when it resumes.']
 };
 const motivos=[['Problema mecánico','Vehicle issue'],['Cambio de vehículo','Vehicle change'],['Tráfico','Traffic'],['Emergencia personal','Personal emergency'],['Otro','Other']];
 const lista=t=>Array.isArray(t.avisosRuta)?t.avisosRuta:[];
 const ultimo=t=>lista(t).at(-1);
 function evento(t,k,par=frases[k]){
  if(!propia(t)||!par||closedCM(t))return false;
  const a=lista(t);
  if(a.some(x=>x.id===k))return false;
  const nuevos=[...a,{id:k,es:par[0],en:par[1],t:Date.now()}],hitos=new Set(['salida','cerca','llegada']);
  // Conservar los hitos únicos aun cuando se acumulen muchos imprevistos.
  const fijos=nuevos.filter(x=>hitos.has(x.id)),recientes=new Set(nuevos.filter(x=>!hitos.has(x.id)).slice(-(40-fijos.length)));
  t.avisosRuta=nuevos.filter(x=>hitos.has(x.id)||recientes.has(x));
  return true
 }
 function etapaNueva(t,on){
  if(!propia(t))return;
  if(!on){
   ubicacion.cerrarCanal(t);
   if(ultimo(t)&&!t.incidente)evento(t,'espera'+uid(),frases.espera);
   return
  }
  if(t.incidente)return;
  if(ultimo(t)?.id.startsWith('espera'))evento(t,'sigue'+uid(),frases.sigue);
  else evento(t,'salida');
  if(!t.demo48&&gpsOn()&&ready&&navigator.geolocation){if(ubicacion.auto(t))ubicacion.automatico(t);else if(V.v!=='jornada')ubicacion.activar(t)}
 }
 function posicion(t,p,error){
  if(!camino(t)||t.incidente||!encG(t)||!Number.isFinite(error)||error<0||error>100||![p?.lat,p?.lon].every(Number.isFinite)||Math.abs(p.lat)>90||Math.abs(p.lon)>180||lista(t).some(x=>x.id==='llegada'))return false;
  const d=gDist([p.lat,p.lon],encG(t));
  if(d<=60&&error<=35)return evento(t,'llegada');
  if(d+error<=1000)return evento(t,'cerca');
  return false
 }
 function controles(t){
  if(!propia(t))return '';
  const attr='data-id="'+esc(t.id)+'"';
  if(!camino(t))return btnCM('modoSalida',t.salidaManual?'○ Avisar salida manualmente':'✓ Al recoger el vehículo, avisar que voy en camino',attr+' aria-pressed="'+!t.salidaManual+'"','chip');
  return '<div class="salida-op">'+(t.incidente?'<p>'+esc(t.incidente.motivo)+' · '+(t.incidente.min?'+'+t.incidente.min+' min':'Sin estimación')+'</p>'+btnCM('reanudarRuta','🚙 Reanudar y avisar',attr,'btn'):'')+
    btnCM('incidencia','⚠️ '+(t.incidente?'Actualizar imprevisto':'Reportar imprevisto'),attr,'chip')+
    (!t.incidente&&!lista(t).some(x=>x.id==='llegada')?btnCM('yaLlegue','📍 Ya llegué',attr,'chip'):'')+ubicacion.boton(t)+'</div>'
 }
 A.modoSalida=d=>{const t=tour(d.id);if(propia(t))t.salidaManual=!t.salidaManual};
 A.yaLlegue=d=>{const t=tour(d.id);if(camino(t)&&!t.incidente)evento(t,'llegada')};
 const marcar=A.marca;
 A.marca=d=>{
  const t=tour(d.id);
  if(d.k==='vehiculo'&&propia(t)&&!t.tareas?.vehiculo&&!t.salidaManual&&etapa(t)<3){
   if(t.date!==today()&&!confirm('Este tour no es de hoy. ¿Avisar al cliente que vas en camino?'))return false;
   if(t.id!==sel()?.id)return false;
   marcar(d);return marca('camino')
  }
  return marcar(d)
 };
 A.reanudarRuta=d=>{
  const t=tour(d.id);if(!camino(t)||!t.incidente)return false;
  const {id,pausa,avisado}=t.incidente;delete t.incidente;
  if(avisado)evento(t,'sigue'+id,frases.sigue);
  if(pausa&&!t.demo48&&navigator.geolocation)ubicacion.activar(t,ubicacion.auto(t))
 };
 function informe(t,i,min,u,pausa,avisar){
  if(!camino(t)||!motivos[i]||![0,5,10,15,30].includes(min)||i===1&&!u)return false;
  const unidad=u?.n||'',firma=JSON.stringify([i,min,unidad,pausa,avisar]);
  if(t.incidente?.firma===firma)return false;
  if(u)Object.assign(t,{v:u.tipo,unidad:u.n,unidadId:u.id,vok:true});
  const retomar=pausa&&(!!ubicacion.canal(t)||ubicacion.auto(t));
  if(pausa)ubicacion.cerrarCanal(t);
  const id=uid();
  t.incidente={id,motivo:motivos[i][0],min,avisado:avisar||!!t.incidente?.avisado,pausa:retomar||!!t.incidente?.pausa,firma};
  if(avisar){
   const m=i>2?['Imprevisto','Unexpected delay']:motivos[i];
   evento(t,'inc'+id,['⚠️ '+m[0]+(unidad?' · '+veh(t):'')+(min?'. Retraso estimado de '+min+' min.':'. Te avisaremos en cuanto haya novedades.'),
    '⚠️ '+m[1]+(unidad?' · '+unidad:'')+(min?'. Estimated delay of '+min+' min.':'. We’ll keep you updated.')])
  }
  return true
 }
 A.incidencia=d=>{
  const t=tour(d.id);if(!camino(t))return false;
  const dlg=document.createElement('dialog'),flota=flota38().filter(x=>x.estado==='libre'&&x.n!==t.unidad);
  dlg.className='salida-dialog';dlg.setAttribute('aria-label','Reportar imprevisto');
  dlg.innerHTML='<form><h2>Reportar imprevisto</h2><label>Motivo<select name="causa">'+motivos.map(([s],i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label><label>Retraso aproximado<select name="minutos">'+[0,5,10,15,30].map(m=>'<option value="'+m+'">'+(m?'+'+m+' min':'Sin estimación')+'</option>').join('')+'</select></label><label>Vehículo<select name="auto"><option value="">Conservar el actual</option>'+flota.map((u,i)=>'<option value="'+i+'">'+esc(u.n)+'</option>').join('')+'</select></label><label><input type="checkbox" name="pausar" checked> Pausar GPS compartido</label><label><input type="checkbox" name="avisar" checked> Notificar al cliente</label><small>Los motivos personales se muestran como imprevisto. El vehículo actualizado será visible en la liga.</small><p role="status"></p><button class="btn" type="submit">Aplicar</button><button class="chip" type="button">Cancelar</button></form>';
  document.body.append(dlg);
  const form=dlg.querySelector('form'),f=form.elements;
  form.querySelector('[type=button]').onclick=()=>dlg.close();
  dlg.onclose=()=>dlg.remove();
  form.onsubmit=e=>{
   e.preventDefault();
   const actual=tour(d.id);
   if(!informe(actual,+f.causa.value,+f.minutos.value,flota[f.auto.value],f.pausar.checked,f.avisar.checked)){
    form.querySelector('p').textContent=+f.causa.value===1&&!f.auto.value?'Selecciona el nuevo vehículo.':'Sin cambios que aplicar.';return
   }
   dlg.close();save();render()
  };
  dlg.showModal();return false
 };
 function chat(t,en){
  const auto=lista(t).map(x=>({de:'f',t:x.t,txt:en?x.en:x.es}));
  return {...t,chat:[...(t.chat||[]),...auto].sort((a,b)=>a.t-b.t)}
 }
 const vistos=new Set();
 function recibir(t){
  if(!CLIENTE||!t||t.run||cerrada(t)){document.getElementById('avisoSalida')?.remove();return}
  const x=ultimo(t);
  if(!x||!Number.isSafeInteger(x.t)||x.t>Date.now()||Date.now()-x.t>300000){document.getElementById('avisoSalida')?.remove();return}
  const key='cm-alerta:'+t.clave+':'+x.id+':'+x.t;
  if(vistos.has(key))return;
  vistos.add(key);
  try{if(localStorage.getItem(key)||localStorage.getItem('cm-alerta:'+t.clave+':'+x.id))return;localStorage.setItem(key,'1')}catch{}
  const en=clLang==='en',msg=en?x.en:x.es;
  document.getElementById('avisoSalida')?.remove();
  const b=document.createElement('div');b.id='avisoSalida';b.setAttribute('role','status');b.textContent=msg;
  const cerrar=document.createElement('button');cerrar.textContent='×';cerrar.setAttribute('data-cierre','');cerrar.setAttribute('aria-label',en?'Close':'Cerrar');cerrar.onclick=()=>b.remove();b.append(cerrar);
  document.body.append(b);setTimeout(()=>b.remove(),14000);

 }
 return {controles,evento,etapaNueva,posicion,informe,recibir,chat}
})();
