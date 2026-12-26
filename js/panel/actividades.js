// El ensayo usa su propio catálogo. Los puntos introducidos por el guía siempre ganan.
const actividades = (()=>{
 const aeropuerto='aeropuertoMonumentos';
 const iniciales={
  pm:[20.48038,-86.91232],rb:[20.3326239,-86.9299221],tq:[20.4748064,-86.9119007],
  th:[20.50349,-86.94123],co:[20.48575,-86.95463],[aeropuerto]:[20.52045,-86.9439]
 };
 const objetivos='ct sg jd pm rb ps cm tq th co mz cl cr sm mi mo ch tg mb bf ced'.split(' ');
 const mercado={id:'mercadoCoz',n:'Mercado Municipal',en:'Municipal Market',e:'🛒',g:[20.5065283,-86.947327],m:45};
 const esAeropuerto=c=>c.id===aeropuerto||/aeropuerto|airport/i.test(c.n||'');
 const valido=g=>gOk(g)&&g.every(Number.isFinite)&&g[0]>20.23&&g[0]<20.64&&g[1]>-87.13&&g[1]<-86.69;
 const igual=(a,b)=>valido(a)&&valido(b)&&a.every((x,i)=>x===b[i]);
 function cargar(lista){
  if(!lista.some(esAeropuerto))lista.push({...completar38({id:aeropuerto,n:'Visita al aeropuerto y monumentos históricos',en:'Airport and historic monuments',e:'✈️',m:30}),sug:false});
  for(const c of lista){
   const g=c.baseGPS||iniciales[esAeropuerto(c)?aeropuerto:c.id];
   if(!gOk(c.g)&&valido(g))c.g=g.slice();
   if(c.id==='co'&&c.secuencia==null){
    const total=Math.max(10,+c.m||240),visita=Math.min(45,Math.floor(total/2));
    c.secuencia=[{id:mercado.id,m:visita},{id:c.id,m:total-visita}];
    c.m=total;
    c.guias??=ids({guias:['taniaInicial']})
   }
  }
  return lista
 }
 const originales=()=>[...objetivos.map(id=>CAT[id]),LUG.find(esAeropuerto)];
 const revisado=c=>!!c&&igual(c.g,c.verificadoGPS);
 let guardando=false;
 const listaGPS=()=>originales().every(revisado);
 function resumen(){
  const l=originales(),n=l.filter(revisado).length,pend=l.filter(c=>!revisado(c));
  const hechas=l.every(c=>c&&igual(c.g,c.baseGPS));
  return `<details class="card act-config"><summary>📍 Coordenadas · ${n}/22 verificadas</summary>
  <p class="m">Verifica el punto donde paras en cada ficha y guarda el lugar. Si mueves un punto, tendrás que verificarlo de nuevo.</p>
  ${pend.map(c=>c?`<button type="button" class="li" data-a="lugedit" data-id="${esc(c.id)}"><span class="gr">${esc(c.n)}<small>${valido(c.g)?'Por verificar':'Faltan coordenadas propias'}</small></span>›</button>`:'<p>Falta una ficha del catálogo original.</p>').join('')}
  <button class="btn" data-a="basesGPS" ${pend.length||hechas?'disabled':''}>${hechas?'✓ Predeterminadas guardadas':'Guardar las 22 como predeterminadas'}</button></details>`
 }
 async function guardarBases(){
  if(guardando||CLIENTE||!listaGPS()||!confirm('¿Usar estos 22 puntos verificados como ubicaciones predeterminadas del ensayo? Podrás seguir editándolos.'))return;
  guardando=true;
  const originalesSet=new Set(originales());
  const l=LUG.map(c=>originalesSet.has(c)?{...c,baseGPS:c.g.slice()}:c);
  try{const listo=API.saveLug(limpio(l));await listo;setCat(l);save();render();toast('✓ Coordenadas predeterminadas guardadas')}
  catch{toast('No se pudieron guardar las coordenadas')}
  finally{guardando=false}
 }
 function controlGPS(c){
  const g=c.g,a=valido(g);
  return `<div class="act-gps">${a?`<a class="chip" href="https://www.google.com/maps?q=${g.join(',')}" target="_blank" rel="noopener noreferrer">Ver punto en Maps ↗</a>`:''}
  <button type="button" class="chip ${revisado(c)?'on':''}" data-a="verGPS" ${a?'':'disabled'}>${revisado(c)?'✓ Punto verificado':'Verificar este punto'}</button>
  ${valido(c.baseGPS)&&!igual(g,c.baseGPS)?'<button type="button" class="chip" data-a="restGPS">Restaurar predeterminada</button>':''}</div>`
 }
 const ids=c=>(c?.guias||[]).map(id=>id==='taniaInicial'?(guias38().find(g=>normal38(g.n).split(' ')[0]==='tania')?.id||id):id);
 function permite(t,c){
  if(!c)return false;
  if(CLIENTE||!c.guias?.length)return true;
  const guia=externo(t)?asignado(t):guias38().find(g=>g.yo)?.id;
  return !!guia&&ids(c).includes(guia)
 }
 const puntos=c=>c.secuencia?.length?c.secuencia:[{id:c.id,m:+c.m||DUR}];
 const disponible=(t,c)=>permite(t,c)&&puntos(c).every(p=>p.id===c.id||permite(t,CAT[p.id]));
 const posible=(t,c)=>disponible(t,c)&&!puntos(c).some(p=>t.stops.some(s=>s.id===p.id));
 function filas(c){
  return puntos(c).map(p=>{
   const lugar=CAT[p.id]||c;
   return {id:p.id,n:lugar.n,m:+p.m||DUR,...(c.secuencia?.length?{actividad:c.id}:{})}
  })
 }
 function incluir(t,c){
  const nuevas=filas(c);
  if(nuevas.length>1){
   t.rt=1;
   if(!t.stops.length&&!t.fin&&t.vueltaCompleta==null)t.vueltaCompleta=false;
   t.man=true
  }
  t.stops.push(...nuevas);
  if(!isLive(t))RT.ordena(t);
  return nuevas.length
 }
 function elegir(t,id){
  const s=t.stops.find(x=>x.id===id||x.actividad===id);
  if(s){
   t.stops=t.stops.filter(x=>s.actividad?x.actividad!==s.actividad:x!==s);
   RT.ordena(t);return
  }
  if(!posible(t,CAT[id])){toast('Comprueba el guía o quita la parada repetida');return false}
  incluir(t,CAT[id])
 }
 function incompatibles(t){
  return t.stops.filter(s=>[s.id,s.actividad].some(id=>id&&CAT[id]&&!permite(t,CAT[id])))
 }
 function seleccion(t){
  const fuera=incompatibles(t);
  const aviso=fuera.length?'Elige un guía compatible o quita las actividades marcadas.':'';
  return `<div class="act-seleccion">${aviso?'<p class="y">'+aviso+'</p>':''}${t.stops.map((s,i)=>s.actividad||fuera.includes(s)?
  `<button type="button" class="li" data-a="dstop" data-id="${esc(s.id)}"><span class="gr">${i+1}. ${esc(s.n)} · ${hm(s.m)}${fuera.includes(s)?'<small>Guía incompatible</small>':''}</span> ×</button>`:'').join('')}</div>`
 }
 function editor(c){
  const ver=ids(c),equipo=[...guias38(),{id:'taxi31',n:'Taxi 31',activo:true}].filter(g=>g.activo||g.yo||ver.includes(g.id));
  const disponibles=[mercado,...LUG.filter(x=>x.id!==c.id&&!x.secuencia?.length)].filter(x=>!puntos(c).some(p=>p.id===x.id));
  const nombre=p=>p.id===c.id?(c.n||'Este lugar'):CAT[p.id]?.n||'Lugar no disponible';
  const boton=(a,txt,data='',on=false)=>`<button type="button" class="chip ${on?'on':''}" aria-pressed="${on}" data-a="${a}" ${data}>${txt}</button>`;
  return `<details class="card act-config" id="actGuias"><summary>👥 Guías · ${ver.length?ver.map(id=>esc(equipo.find(g=>g.id===id)?.n||'Sin asignar')).join(', '):'Todos'}</summary>
   <p class="m">Elige uno o varios guías. Todos incluye a los guías nuevos.</p>
   <div class="act-gps">${boton('actGuia','Todos','',!ver.length)}${equipo.map(g=>boton('actGuia',esc(g.n),'data-id="'+esc(g.id)+'"',ver.includes(g.id))).join('')}</div></details>
   <details class="card act-config" id="actRuta"><summary>🗺️ Recorrido · ${c.secuencia?.length?c.secuencia.length+' paradas':'Una parada'}</summary>
   <p class="m">La recogida y el regreso se toman del tour. Ajusta la duración de cada visita. El manejo se calcula aparte.</p>
   ${!c.secuencia?.length?'<p class="m">1. '+esc(c.n||'Este lugar')+'</p>':puntos(c).map((p,i)=>`<div class="act-fila"><strong>${i+1}. ${esc(nombre(p))}</strong><div class="act-gps">
   <label>Minutos<input aria-label="Minutos de ${esc(nombre(p))}" type="number" min="5" max="600" data-actmin="${i}" value="${+p.m}"></label>
   ${i?boton('actMover','↑','aria-label="Subir" data-i="'+i+'" data-p="-1"'):''}${i<puntos(c).length-1?boton('actMover','↓','aria-label="Bajar" data-i="'+i+'" data-p="1"'):''}
   ${p.id!==c.id?boton('actMover','×','aria-label="Quitar" data-i="'+i+'" data-p="0"'):''}</div></div>`).join('')}
   <label>Agregar una parada<select id="actNueva"><option value="">Elige un lugar</option>${disponibles.map(x=>`<option value="${esc(x.id)}">${esc(x.n)}</option>`).join('')}</select></label>
   ${boton('actAgregar','＋ Agregar parada')}</details>`
 }
 function actualizar(id){
  render();const el=document.getElementById(id);if(el)el.open=true;return false
 }
 function total(){
  LD.m=LD.secuencia.reduce((s,p)=>s+Number(p.m),0);
  const campo=document.querySelector('[data-lg="m"]');if(campo)campo.value=LD.m
 }
 function validar(c){
  if(c.g&&!valido(c.g))return 'Verifica las coordenadas de Cozumel';
  if(!revisado(c))delete c.verificadoGPS;
  if(c.guias)c.guias=ids(c);
  if(!c.secuencia?.length)return '';
  if(!valido(c.g)&&!RT.POS0[c.id]||c.secuencia.some(p=>p.id!==c.id&&!RT.posDe(p)))return 'Indica la ubicación de cada parada para calcular el recorrido';
  if(!c.secuencia.some(p=>p.id===c.id)||new Set(c.secuencia.map(p=>p.id)).size!==c.secuencia.length)return 'Revisa las paradas repetidas';
  if(c.secuencia.some(p=>!Number.isInteger(p.m)||p.m<5||p.m>600))return 'Usa entre 5 y 600 minutos enteros por parada';
  if(c.secuencia.some(p=>p.id!==c.id&&(!CAT[p.id]||CAT[p.id].secuencia?.length))||LUG.some(x=>x.id!==c.id&&x.secuencia?.some(p=>p.id===c.id)))return 'Usa lugares individuales para formar el recorrido';
  const guias=[...guias38().filter(g=>g.activo||g.yo).map(g=>g.id),'taxi31'];
  if(!guias.some(id=>puntos(c).every(p=>{const a=ids(p.id===c.id?c:CAT[p.id]);return !a.length||a.includes(id)})))return 'Las paradas deben tener al menos un guía en común';
  c.m=c.secuencia.reduce((s,p)=>s+p.m,0);
  return ''
 }
 Object.assign(A,{
  verGPS:()=>{if(!valido(LD.g))return false;LD.verificadoGPS=revisado(LD)?null:LD.g.slice()},
  restGPS:()=>{if(valido(LD.baseGPS)){moverPin9(LD.baseGPS.slice());delete LD.centro9;LD.z='aqui'}},
  basesGPS:()=>{guardarBases();return false},
  actGuia:({id})=>{const s=new Set(ids(LD).filter(x=>x!=='taniaInicial'));if(!id)s.clear();else if(s.has(id))s.delete(id);else s.add(id);LD.guias=[...s];return actualizar('actGuias')},
  actAgregar:()=>{const id=document.getElementById('actNueva').value,c=CAT[id];if(!c||puntos(LD).some(p=>p.id===id)){toast('Elige otra parada');return false}
   LD.secuencia=[...puntos(LD),{id,m:+c.m||DUR}];total();return actualizar('actRuta')},
  actMover:({i,p})=>{const l=LD.secuencia,j=+i+ +p;if(!l?.[i]||!l[j])return false;
   if(+p)[l[i],l[j]]=[l[j],l[i]];else if(l[i].id!==LD.id)l.splice(i,1);
   total();if(l.length===1)LD.secuencia=[];return actualizar('actRuta')}
 });
 document.addEventListener('input',e=>{
  const i=e.target.dataset.actmin;if(i==null||!LD)return;
  if(LD.secuencia?.[i]){LD.secuencia[i].m=Number(e.target.value);total()}
 });
 function publico(c){
  const {guias,baseGPS,verificadoGPS,...resto}=c;
  return resto
 }
 return {mercado,cargar,resumen,controlGPS,editor,validar,publico,elegir,incluir,posible,disponible,filas,incompatibles,seleccion,listaGPS}
})();
