// Solo panel de ensayo. Nunca se adjunta la bitácora a un tour ni al catálogo.
const llegadasGPS=(()=>{
 const headers={'X-Ensayo':'tours','Content-Type':'application/json'};
 const cuenta=()=>API?.gpsCuenta?.()||null;
 const panel=()=>!CLIENTE&&!personal38&&gpsAcciones.cuentaOk(cuenta())&&!new URLSearchParams(location.search).has('t');
 const pref=()=> 'cm-llegada-v2:'+cuenta()+':';
 const leer=id=>panel()?JSON.parse(localStorage.getItem(pref()+id)||'null'):null;
 const todos=()=>panel()?Object.keys(localStorage).filter(k=>k.startsWith(pref())).map(k=>leer(k.slice(pref().length))).filter(Boolean):[];
 const activos=()=>todos().filter(r=>!r.borrado).sort((a,b)=>b.fecha-a.fecha);
 const habilitado=()=>localStorage.getItem('cm-captura-llegadas:'+cuenta())!=='0';
 const distancia=(a,b)=>a&&b?Math.round(gDist(a,b)):null;
 const punto=c=>c?.g?.length===2?c.g.slice():c?.baseGPS|| (c&&RT.POS0[c.id]?RT.px2gps(...RT.POS0[c.id]):null);
 const zona=g=>g&&g[0]>20.23&&g[0]<20.64&&g[1]>-87.13&&g[1]<-86.69;
 const fecha=ms=>new Date(ms).toLocaleString('es-MX',{timeZone:'America/Cancun',dateStyle:'medium',timeStyle:'medium'});
 let dlg,cuentaDlg=null,filtro='',ocupado=false,estado='En este dispositivo',reintento,timer;
 const almacenar=r=>{if(!panel())throw Error("Cuenta no disponible");localStorage.setItem(pref()+r.id,JSON.stringify(r))};
 function guardar(r){
  almacenar({...r,mod:Math.max(Date.now(),(r.mod||0)+1),pendiente:true});
  estado='Respaldo pendiente';clearTimeout(timer);timer=setTimeout(sync,400)
 }
 async function pedir(body,identidad=cuenta()){
  if(API?.modoFirebaseCompat){if(identidad!==cuenta())throw Error('Cuenta distinta');return API.gpsSync(body)}
  const res=await fetch('/api/llegadas',{method:body?'POST':'GET',headers:{...headers,'X-Cuenta-Cap':identidad},body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error(res.status);
  return res.json()
 }
 async function sync(){
  if(dlg?.open&&(!panel()||cuentaDlg!==cuenta())){dlg.close();dlg.replaceChildren()}
  if(!panel()||ocupado)return;
  ocupado=true;const identidad=cuenta();clearTimeout(reintento);
  try{
   const {rev,registros}=await pedir(undefined,identidad);
   if(!panel()||cuenta()!==identidad)return;
   let cambio=false;
   for(const r of Object.values(registros)){
    const local=leer(r.id);
    if(!local||(!local.borrado&&r.borrado)||(!local.borrado&&local.mod<r.mod)){
     almacenar(r);cambio=true
    }
   }
   const datos=todos().filter(r=>r.pendiente).slice(0,100);
   if(datos.length){
    const ack=await pedir({rev,datos},identidad);
    if(!panel()||cuenta()!==identidad)return;
    if(ack.rev!==rev+1)throw Error("Revisión no confirmada");
    for(const r of datos)if(leer(r.id)?.mod===r.mod)almacenar({...r,pendiente:false})
   }
   const falta=todos().some(r=>r.pendiente);
   estado=falta?'Respaldo pendiente':(API?.modoFirebaseCompat?'Sincronizado · Firebase de prueba':'Sincronizado · Ensayo privado');
   if(falta)reintento=setTimeout(sync,800);
   if(cambio&&dlg?.open&&cuentaDlg===cuenta())pintar()
  }catch(e){
   estado='Sin sincronizar · copia local';
   reintento=setTimeout(sync,e.message==='409'?1500:60000)
  }finally{
   ocupado=false;
   if(dlg?.open&&(!panel()||cuentaDlg!==cuenta())){dlg.close();dlg.replaceChildren()}
   const out=dlg?.querySelector('output');if(out)out.textContent=estado
  }
 }
 function iniciar(){
  if(CLIENTE||personal38)return;
  addEventListener('online',sync);
  addEventListener('storage',e=>{if(e.key==='tours-db:__control')sync()});
  addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  setTimeout(sync,1200)
 }
 async function registrar(c,fechaLlegada=Date.now(),manual=false,event=null){
  if(!panel()||!c?.id||!manual&&!habilitado())return;
  const identidad=cuenta();
  const id=event?'l'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(event)))),x=>x.toString(16).padStart(2,'0')).join(''):'l'+uid();
  if(!panel()||cuenta()!==identidad||leer(id))return;
  const r={id,lugar:c.id,nombre:c.n||c.id,fecha:fechaLlegada,base:punto(c),g:null,precision:null,estado:'pendiente'};
  guardar(r);
  if(dlg?.open)pintar();
  const aviso=m=>{if(!panel()||cuenta()!==identidad)return;if(dlg?.open&&cuentaDlg===cuenta())pintar();toast(m)};
  const fallo=err=>aviso(err?.code===1?'GPS sin permiso. Llegada guardada sin coordenadas.':'Sin señal GPS. Puedes volver a medir desde Mis lugares.');
  if(!navigator.geolocation){fallo();return}
  navigator.geolocation.getCurrentPosition(pos=>{
   if(!panel()||cuenta()!==identidad)return;
   const actual=leer(id);
   if(!actual||actual.borrado)return;
   const {latitude,longitude,accuracy}=pos.coords;
   if(![latitude,longitude,accuracy].every(Number.isFinite)||accuracy<0||Math.abs(latitude)>90||Math.abs(longitude)>180||!Number.isFinite(pos.timestamp)||pos.timestamp>Date.now()||pos.timestamp<fechaLlegada-5000){fallo();return}
   const g=[latitude,longitude],d=distancia(g,r.base);
   try{guardar({...actual,g,precision:accuracy})}catch{aviso('Sin espacio para guardar la lectura GPS');return}
   aviso('📍 '+r.nombre+' · ±'+Math.ceil(accuracy)+' m'+(d>Math.max(50,accuracy*2)?' · Revisa el marcador ('+d+' m)':''))
  },fallo,{enableHighAccuracy:true,maximumAge:0,timeout:15000})
 }
 function llegada(t,s){
  try{
   if(t.demo48||s?.k!=='s'||externo(t)||!panel())return;
   registrar(CAT[s.id]||s,s.s,false,[t.id,t.run.start,t.run.cur,s.id,s.s]).catch(()=>toast("La llegada quedó marcada. No se pudo guardar el GPS."))
  }catch{toast('La llegada quedó marcada. No se pudo guardar el GPS.')}
 }
 function analizar(rows){
  const dias=new Map();
  for(const r of rows)if(zona(r.g)&&r.precision<=30){
   const dia=new Date(r.fecha).toLocaleDateString('es-MX',{timeZone:'America/Cancun'});
   if(!dias.has(dia)||dias.get(dia).precision>r.precision)dias.set(dia,r)
  }
  const v=[...dias.values()];
  if(v.length<2)return 'Para comparar se necesitan dos días con precisión de ±30 m o mejor.';
  const grupos=v.map(r=>v.filter(x=>distancia(r.g,x.g)<=40)).sort((a,b)=>b.length-a.length);
  const grupo=grupos[0];
  if(grupo.length<=v.length/2)return 'Las visitas están dispersas. Verifica dónde sueles detenerte.';
  const mejor=grupo.slice().sort((a,b)=>a.precision-b.precision)[0];
  return grupo.length+' de '+v.length+' días coinciden en un radio de 40 m. Mejor lectura del grupo: '+mejor.g.join(', ')+' (±'+Math.ceil(mejor.precision)+' m).'
 }
 function csv(rows){
  const celda=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
  return ['Lugar,Fecha Cozumel,Latitud,Longitud,Precision m,Latitud anterior,Longitud anterior,Diferencia m,Estado',...rows.map(r=>[
   /^[\s]*[=+@-]/.test(r.nombre)?"'"+r.nombre:r.nombre,fecha(r.fecha),r.g?.[0],r.g?.[1],r.precision,r.base?.[0],r.base?.[1],distancia(r.g,r.base),r.estado
  ].map(celda).join(','))].join('\r\n')
 }
 function exportar(tipo,rows){
  const json=tipo==='json',data=json?JSON.stringify(rows.map(({pendiente,mod,...r})=>({...r,fechaLocal:fecha(r.fecha),diferenciaMetros:distancia(r.g,r.base)})),null,2):'\ufeff'+csv(rows);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:json?'application/json':'text/csv;charset=utf-8'}));
  a.download='Llegadas-Cozumel-'+today()+'.'+tipo;dlg.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const boton=(k,label,id='')=>'<button type="button" class="chip" data-accion="'+k+'" data-reg="'+esc(id)+'">'+label+'</button>';
 const maps=g=>'<a class="chip" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps?q='+g.join(',')+'">Google Maps ↗</a>';
 const filtrados=()=>activos().filter(r=>!filtro||r.lugar===filtro);
 function ficha(r){
  const c=LUG.find(x=>x.id===r.lugar),base=punto(c),d=distancia(r.g,base),alto=d>Math.max(50,r.precision*2);
  return '<article><strong>'+esc(r.nombre)+'</strong><small>'+fecha(r.fecha)+' · '+esc(r.estado)+'</small>'+
   (r.g?'<b>'+r.g.join(', ')+'</b><small>Precisión ±'+Math.ceil(r.precision)+' m'+(r.precision>30?' · Baja precisión':'')+'</small>'+
    (base?'<small>Marcador actual · '+base.join(', ')+'</small><strong>'+(alto?'⚠️ Revisa el punto · ':'')+d+' m de diferencia</strong>':'')+
    '<div>'+boton('copiar','Copiar',r.id)+maps(r.g)+'</div>'+
    (c&&zona(r.g)&&r.estado==='pendiente'?'<div>'+boton('usar','Usar esta lectura',r.id)+(zona(base)?boton('actual','Confirmar marcador actual',r.id):'')+'</div>':''):
    '<small>Sin coordenadas · Puedes tomar otra lectura si aún estás aquí.</small>')+
   '<div>'+boton('borrar','Descartar',r.id)+'</div></article>'
 }
 function pintar(){
  const y=dlg.scrollTop,rows=filtrados(),opciones=new Map(activos().map(r=>[r.lugar,r.nombre]));
  for(const c of LUG)opciones.set(c.id,c.n);
  dlg.innerHTML='<header><b>📍 Llegadas GPS</b>'+boton('cerrar','Listo')+'</header><output>'+estado+'</output>'+
   '<label><input type="checkbox" '+(habilitado()?'checked':'')+'> Capturar al marcar llegada</label>'+
   '<small>Solo tus tours. Una lectura por llegada, con respaldo privado en Ensayo. No se muestra al cliente.</small>'+
   '<select aria-label="Filtrar por lugar"><option value="">Todos los lugares</option>'+[...opciones].sort((a,b)=>a[1].localeCompare(b[1])).map(([id,n])=>'<option value="'+esc(id)+'" '+(id===filtro?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'+
   (filtro&&CAT[filtro]?boton('medir','📍 Usar mi ubicación actual')+'<small>Guarda una lectura nueva para revisar.</small>':'')+
   '<div>'+boton('sync','Sincronizar')+(rows.length?boton('csv','CSV')+boton('json','JSON'):'')+'</div>'+
   (filtro?'<p>'+esc(analizar(rows))+'</p>':'<small>Elige un lugar para comparar visitas o tomar una lectura.</small>')+
   '<p role="status"></p>'+(rows.map(ficha).join('')||'<p>Sin llegadas registradas.</p>');
  dlg.scrollTop=y
 }
 async function confirmar(r,usar){
  const identidad=cuenta(),c=LUG.find(x=>x.id===r.lugar);if(!panel()||!c)return;
  const g=usar?r.g:punto(c);if(!zona(g))return;
  if(!confirm((usar?'¿Cambiar el marcador de ':'¿Conservar y verificar el marcador de ')+c.n+'?\n'+g.join(', ')+(usar?' · ±'+Math.ceil(r.precision)+' m':'')+(usar&&r.precision>30?'\nPrecisión baja. Conviene repetir la medición.':'')+'\nSolo se actualizará el catálogo del ensayo.'))return;
  const lista=LUG.map(x=>x===c?{...x,g:g.slice(),verificadoGPS:g.slice(),...(c.id==='tq'?{ranchoCoord1:true}:{})}:x);
  await API.saveLug(limpio(lista));if(!panel()||cuenta()!==identidad)return;setCat(lista);
  guardar({...r,estado:usar?'actualizado':'confirmado'});save();render();pintar()
 }
 function abrir(id){
  if(!panel())return;
  cuentaDlg=cuenta();filtro=id||'';
  if(!dlg){
   dlg=document.createElement('dialog');dlg.id='gpsLlegadas';dlg.setAttribute('aria-label','Llegadas GPS');document.body.append(dlg);
   dlg.onchange=e=>{
    if(e.target.tagName==='SELECT'){filtro=e.target.value;pintar()}
    else if(e.target.type==='checkbox')localStorage.setItem('cm-captura-llegadas:'+cuenta(),e.target.checked?'1':'0')
   };
   dlg.onclick=async e=>{
    const b=e.target.closest('button');if(!b||!panel())return;
    const {accion:k,reg:id}=b.dataset;
    try{
     if(k==='cerrar')return dlg.close();
     if(k==='medir')return await registrar(CAT[filtro],Date.now(),true);
     if(k==='sync')return sync();
     if(k==='csv'||k==='json')return exportar(k,filtrados());
     const r=leer(id);if(!r||r.borrado)return;
     if(k==='copiar'){await navigator.clipboard.writeText(r.g.join(', '));b.textContent='✓ Copiado'}
     if(k==='borrar'&&confirm('¿Descartar esta lectura de '+r.nombre+' del teléfono y del respaldo?')){guardar({id,mod:r.mod,borrado:true});pintar()}
     if(k==='usar'||k==='actual')await confirmar(r,k==='usar')
    }catch{dlg.querySelector('[role=status]').textContent='No se pudo completar la acción. Revisa los permisos y el espacio disponible.'}
   }
  }
  pintar();dlg.showModal();dlg.scrollTop=0;sync()
 }
 A.llegadasGPS=d=>{abrir(d.id);return false};
 return {iniciar,llegada,analizar,csv,distancia,punto,sync}
})();
