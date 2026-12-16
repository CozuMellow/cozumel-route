/* Operación y catálogos privados */
const nombres38='Sergio Tania Ricardo Jordi Kevin Katty John Miguel Fernando Amado Pastor Rocky Jorge'.split(' ');
const guias38=()=>S.datos?.guias||nombres38.map((n,i)=>({id:'g'+i,n,activo:true,yo:n==='Fernando'}));
const flota38=()=>S.datos?.flota||Object.entries(UNIDADES).flatMap(([tipo,l])=>l.map((n,i)=>({id:tipo+i,n,tipo,estado:'libre'})));
const personas38=()=>[...guias38().filter(x=>!x.yo),{id:'taxi31',n:'Taxi 31',wa:S.datos?.waTaxi||'',activo:true}];
const asignado=t=>isT(t)?'taxi31':isJ(t)?t.guiaId||'':'';
const externo=t=>!!(t&&(isJ(t)||isT(t)));
const guiaDe=t=>!t?'':!externo(t)?'Fernando':isT(t)?'Taxi 31':t.guiaNombre||'';
const saludo38=(t,en)=>isT(t)?(en?'Your ride is with Taxi 31.':'Tu transporte es Taxi 31.'):guiaDe(t)?(en?'I’m '+guiaDe(t)+', your local guide.':'Soy '+guiaDe(t)+', tu guía local.'):(en?'We’ll confirm your guide shortly.':'Pronto confirmaremos tu guía.');
const chatNombre=(t,en)=>(en?'Chat with ':'Chat con ')+esc(guiaDe(t)||empresa(t));
const opcionesPlataforma=['','Civitatis','Viator','Tripadvisor','Expedia','Booking.com','GetYourGuide','Jeep Riders','Otra'];
const normal38=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function auto38(texto){
 const s=texto.replace(/\*/g,'').replace(/^(?:nombre(?: del cliente)?|name|guest|customer)\s*[:-]/gim,'Cliente:').replace(/^(?:personas|pasajeros|passengers|guests)\s*[:-]/gim,'Pax:').replace(/^(?:horario|hora de inicio|time|pickup time)\s*[:-]/gim,'Hora:').replace(/^(?:punto de encuentro|meeting point|pick up)\s*[:-]/gim,'Recogida:');
 const t=parseMsg(s),a=' '+normal38(s)+' ';
 const reg=[/\bcivitatis\b/,/\bviator\b/,/\btrip ?advisor\b/,/\bexpedia\b/,/\bbooking\b/,/\b(get ?your ?guide|gyg)\b/,/\b(jeep riders|jrc|jrct)\b/];
 const i=reg.findIndex(r=>r.test(a));
 t.plataforma=opcionesPlataforma[i+1];t.civ=i===0;
 const g=normal38(s.match(/(?:gu[ií]a|guide)\s*[:-]\s*([^\n]+)/i)?.[1]);
 const guia=guias38().find(x=>x.activo&&g&&normal38(x.n)===g);
 if(guia&&!guia.yo)t.guiaSugerida=guia.id;
 const u=flota38().filter(x=>x.estado==='libre'&&a.includes(' '+normal38(x.n)+' '));
 if(u.length===1)Object.assign(t,{unidad:u[0].n,unidadId:u[0].id,v:u[0].tipo,vok:true});
 return t
}
function selGuia(t){
 const gs=guias38().filter(g=>!g.yo&&(g.activo||g.id===t.guiaId));
 return `<label>Guía asignado<select data-d="guiaId"><option value="">Por confirmar</option>${gs.map(g=>`<option value="${g.id}" ${t.guiaId===g.id?'selected':''}>${esc(g.n)}</option>`).join('')}</select></label>`
}
function seleccion38(t){
 return (isJ(t)?selGuia(t):t.guiaSugerida&&!isT(t)?`<p class="m">Guía detectado · ${esc(guias38().find(x=>x.id===t.guiaSugerida)?.n)}. Selecciona Referido para asignarlo.</p>`:'')+
 `<label>Plataforma de reserva<select data-d="plataforma">${opcionesPlataforma.map(p=>`<option ${(t.plataforma||(t.civ?'Civitatis':''))===p?'selected':''} value="${p}">${p||'Sin especificar'}</option>`).join('')}</select></label>${!externo(t)?`<p class="m">Pago por salida · ${money(t.civ?pagoCiv():pagoBase(),'MXN')}</p>`:''}`
}
function preparar38(t){
 const g=guias38().find(x=>x.id===t.guiaId);
 if(!isJ(t))t.guiaId='';
 t.guiaNombre=isJ(t)?g?.n||'':'';
 delete t.guiaSugerida;
 const u=flota38().find(x=>x.n===t.unidad&&x.tipo===t.v);
 t.unidadId=u?.id||'';
 const alertas=[];
 if(+u?.cap>0&&+u.cap<+t.a + +t.n)alertas.push('Pasajeros por encima de la capacidad');
 const a=startMin(t);
 for(const x of S.tours){
  if(x.id===t.id||x.id===t.editar||x.estado==='cancelado'||x.date!==t.date)continue;
  const b=startMin(x);
  if(a!=null&&b!=null&&(a+(planMin(t)||300)<=b||b+(planMin(x)||300)<=a))continue;
  if((asignado(t)&&asignado(t)===asignado(x))||(!externo(t)&&!externo(x)))alertas.push('Mismo guía o conductor · '+x.client);
  if(t.unidad&&(u&&x.unidadId===u.id||x.unidad===t.unidad))alertas.push('Mismo vehículo · '+x.client)
 }
 return !alertas.length||confirm(alertas.join('\n')+'\n¿Guardar de todas formas?')
}
function directorio38(){
 const f=V.v==='flota',l=f?flota38():guias38();
 const fila=x=>`<button class="cm-pref" data-a="ficha38" data-id="${x.id}">${x.f&&okImg(x.f)?`<img width="32" height="32" alt="" src="${esc(fotoDe(x.f))}">`:cmIcon(f?'pin':'id')}<span>${esc(x.n)}<small>${f?esc([({libre:'Disponible',taller:'En mantenimiento',baja:'Fuera de servicio'})[x.estado],x.color,x.cap&&x.cap+' pax'].filter(Boolean).join(' · ')):x.yo?'Mi perfil':(x.activo?'Activo':'Inactivo')+' · '+S.tours.filter(t=>t.guiaId===x.id).length+' referidos'}</small></span>›</button>`;
 return topBar(f?'Vehículos':'Guías','datos')+`<section class="cm-settings">${btnCM('ficha38',f?'＋ Nuevo vehículo':'＋ Nuevo guía','','btn')}${(f?Object.keys(TIPOS):['']).map(k=>`<div class="card"><b>${TIPOS[k]||'Jeep Riders'}</b>${l.filter(x=>!k||x.tipo===k).map(fila).join('')}</div>`).join('')}</section>`
}
function ficha38(d){
 const f=V.v==='flota',list=f?flota38():guias38(),x=list.find(o=>o.id===d.id)||{id:uid(),activo:true};
 const t=S.tours.filter(t=>f?t.unidadId===x.id||t.unidad===x.n&&!!x.n:t.guiaId===x.id);
 let foto=x.f||'';
 const campos=f?selCM('tipo','Categoría',Object.entries(TIPOS),x.tipo)+fld('color','Color',x.color)+fld('cap','Pasajeros',x.cap,'number','step="1"')+selCM('estado','Disponibilidad',[['libre','Disponible'],['taller','En mantenimiento'],['baja','Fuera de servicio']],x.estado):
 telefono41('wa','WhatsApp opcional',x.wa)+fld('idiomas','Idiomas',x.idiomas)+(x.yo?'':selCM('activo','Estado',[['si','Activo'],['no','Inactivo']],x.activo?'si':'no'));
 const persist=l=>{(S.datos??={})[f?'flota':'guias']=l};
 const dialog=modalCM(f?'Vehículo':'Guía',fld('n',f?'Nombre del vehículo':'Nombre',x.n,'text','required maxlength="60"')+campos+'<label>Foto opcional<input type="file" accept="image/*"></label>'+(!f?t.map(r=>`<small>${esc(r.date+' · '+r.client+' · '+r.estado)}</small>`).join('<br>'):''),v=>{
  v.n=v.n.trim();if(!v.n||list.some(o=>o.id!==x.id&&normal38(o.n)===normal38(v.n)))return 'Escribe un nombre único';
  const next={...x,...v,f:foto,activo:f||x.yo||v.activo==='si'};
  if(!next.activo&&accesos38()[x.id]?.on)return 'Primero desactiva su liga en Accesos y ligas';
  if(!next.activo&&t.some(abierto38))return 'Reasigna sus tours pendientes primero';
  if(!f)for(const r of t.filter(abierto38))r.guiaNombre=v.n;
  persist(d.id?list.map(o=>o.id===x.id?next:o):list.concat(next))
 });
 const inp=dialog.querySelector('[type=file]');
 inp.onchange=async()=>{const file=inp.files[0];if(!file)return;const submit=dialog.querySelector('.btn');submit.disabled=true;
 try{const im=await createImageBitmap(file),cv=document.createElement('canvas');cv.width=cv.height=180;const s=Math.min(im.width,im.height);
 cv.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,180,180);im.close();const id=uid();await API.saveFoto(id,cv.toDataURL('image/jpeg',.78));foto='fs:'+id;toast('Foto lista')}catch{toast('No se pudo cargar la foto')}finally{submit.disabled=false}};
 if(d.id&&!x.yo&&!t.length&&!accesos38()[x.id]){
  const b=document.createElement('button');b.className='btn ghost';b.textContent='Eliminar';b.onclick=()=>{if(confirm('¿Eliminar este registro?')){persist(list.filter(o=>o.id!==x.id));dialog.close();save();render()}};dialog.append(b)
 }
}
const abierto38=t=>!['terminado','cancelado'].includes(t.estado);
Object.assign(VIEWS,{guias:directorio38,flota:directorio38});
Object.assign(PADRE,{guias:'datos',flota:'datos',accesos:'datos',equipo:'accesos',buzon:'accesos'});
A.ficha38=d=>{ficha38(d);return false};
