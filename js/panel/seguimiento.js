// El estado de la galería es independiente del vencimiento de la liga del tour.
function estadoFotos(t){
 const g=t.galeria||{};
 if(!t.fotos)return 'off';
 if(!g.publica||!driveOK(g.url)||!endOfDay(g.hasta))return 'wait';
 if(endOfDay(g.hasta)<=Date.now())return 'expired';
 return t.estado==='terminado'||t.run?.end?'live':'scheduled'
}
const fotosTexto={off:'Desactivado',wait:'Fotos pendientes',live:'Fotos publicadas',scheduled:'Listas para el cierre',expired:'Acceso vencido'};
function resumenFotos(t){
 const estado=estadoFotos(t);
 return `<small class="mem41 ${estado}">📸 ${fotosTexto[estado]}${estado==='live'?' · hasta '+short(t.galeria.hasta):''}</small>`
}
function fichaResumen(t){
 const fin=t.estado==='terminado';
 const pendiente=restoCM(t)?'Cobro pendiente':fin&&cobrado(t)&&!marks(t).efectivo?'Entregar efectivo':fin&&!t.reporte?'Completar cierre':'';
 return (externo(t)?'<small>Guía · '+esc(guiaDe(t)||'Por asignar')+'</small>':'')+
 (fin||t.fotos?resumenFotos(t):'')+(pendiente?'<small class="y">'+pendiente+'</small>':'')
}
function carpeta41(t){
 const g=t.galeria||{},estado=estadoFotos(t);
 const compartir=estado==='live'||estado==='scheduled';
 const fin=!!(t.run?.end||t.estado==='terminado');
 const d=modalCM('CozuMellow Memories',`<p>${esc(t.client)} · ${short(t.date)}</p>`+
 fld('url','Carpeta de Google Drive',g.url||'','url','placeholder="https://drive.google.com/drive/folders/…"')+
 '<button type="button" class="chip" id="probar41">Probar carpeta ↗</button>'+
 fld('hasta','Compartir hasta',endOfDay(g.hasta)>Date.now()?g.hasta:addDays(fin?today():[today(),t.date].sort().pop(),29),'date','required')+
 '<small>Usa una carpeta exclusiva de este grupo, con permiso de lectura. También estará disponible en la despedida y la liga cerrada. Al vencer, retira el permiso en Drive.</small>'+
 (!compartir?'<button type="button" class="btn ghost" id="espera41">Dejar pendiente sin compartir</button>':'')+
 (t.fotos?'<button type="button" class="chip" id="off41">Desactivar en la app</button>':''),v=>{
 const url=v.url.trim();
 if(!driveOK(url))return 'Pega la liga de una carpeta de Google Drive.';
 if(!(endOfDay(v.hasta)>Date.now()))return 'Elige una fecha de acceso vigente.';
 t.fotos=true;t.galeria={url,hasta:v.hasta,publica:true};
 if(g.url!==url||g.hasta!==v.hasta)delete (t.tareas??={}).foto3
 },fin?'Guardar y compartir ahora':'Guardar y compartir al finalizar');
 const input=d.querySelector('[name=url]');
 d.querySelector('#probar41').onclick=()=>{const url=input.value.trim();if(driveOK(url))window.open(url,'_blank','noopener,noreferrer');else d.querySelector('[role=alert]').textContent='Revisa el enlace de la carpeta.'};
 function guardar(espera){
  if(!espera&&!confirm('¿Quitar el acceso desde la app? El permiso de Google Drive se administra por separado.'))return;
  if(espera&&input.value&&!driveOK(input.value.trim())){d.querySelector('[role=alert]').textContent='Revisa el enlace de la carpeta.';return}
  t.fotos=espera;t.galeria={...g,publica:false};
  if(espera)Object.assign(t.galeria,{url:input.value.trim(),hasta:d.querySelector('[name=hasta]').value});
  d.close();save();render()
 }
 d.querySelector('#espera41')?.addEventListener('click',()=>guardar(true));
 d.querySelector('#off41')?.addEventListener('click',()=>guardar(false))
}
function memoriaPanel(t){
 const e=estadoFotos(t);
 return `<section class="card"><b>CozuMellow Memories</b> ${ayudaCM.info('fotos','Ayuda sobre las fotos')}${resumenFotos(t)}
 ${btnCM('galleryAdmin',e==='off'?'Agregar carpeta':'Gestionar carpeta','data-id="'+esc(t.id)+'"')}
 ${e==='live'?`<a class="chip" href="${esc(t.galeria.url)}" target="_blank" rel="noopener noreferrer">Abrir ↗</a>`+btnCM('photoMsg',ICW+' Avisar al cliente','data-id="'+esc(t.id)+'"'):''}
 ${e==='expired'?marcaCM(t,'foto3','Acceso retirado en Drive'):''}</section>`
}
function detalle41(t){
 const notas=[closedCM(t)?'Liga cerrada':'Liga activa', t.reporte?'Cierre completo':'Cierre pendiente'];
 if(propios(t)){
  const w=liquidacion(semanaCM(t.date));
  notas.push('Semana · '+estadoSemana(w));
  if(bonosRes().some(r=>r.date===t.date))notas.push('★ Bono del día registrado')
 }else if(isJ(t))notas.push(jd(t).cobrada?'Comisión cobrada':'Comisión pendiente');
 return memoriaPanel(t)+'<p class="card">'+notas.join(' · ')+'</p>'
}
function recordatorio41(){
 const dia=today(),a=semanaCM(dia);
 return dia===addDays(a,6)&&S.datos?.sabado!=='off'&&clock(Date.now())>=(S.datos?.sabado||'09:00')&&!registro41(a).enviado&&liquidacion(a).total>0
}
function cabecera41(){
 const n=(alertasCM().match(/data-a="open"/g)||[]).length+total38()+Number(recordatorio41());
 return `<div class="cm-brand cab41">${cmLogo}${n?btnCM('go',cmIcon('bell')+'<b>'+n+'</b>','data-v="pendientes" aria-label="Pendientes"','bell41'):''}</div>`
}
acciones41();
VIEWS.pendientes=()=>topBar('Pendientes','mas')+(recordatorio41()?btnCM('semReporte','Revisar bonos y preparar reporte del sábado','data-fecha="'+semanaCM(today())+'"','btn'):'')+(total38()?btnCM('go','Solicitudes del equipo · '+total38(),'data-v="accesos"'):'')+ '<div class="osPendingGrid">'+(alertasCM()||'<p>Sin pendientes por ahora.</p>')+'</div>';
const ladas41=['52','1','34','44','33','49','39','55','57','54','51','56','502','506','501','507'];
function telefono41(key,label,raw=''){
 const num=String(raw||'').replace(/\D/g,'').replace(/^00/,'').replace(/^521(?=\d{10}$)/,'52');
 const pref=num.length===10&&!String(raw).startsWith('+')?'52':ladas41.find(p=>num.startsWith(p))||(num?'otro':'52');
 const local=pref==='otro'||pref==='52'&&num.length===10?num:num.slice(pref.length);
 return `<div class="tel41" data-tel41="${key}"><span>${label}</span><div><select aria-label="Lada de ${label}">${ladas41.concat('otro').map(n=>`<option value="${n}" ${pref===n?'selected':''}>${n==='otro'?'Otra +':n==='52'?'🇲🇽 +52':'+'+n}</option>`).join('')}</select><input type="tel" inputmode="numeric" autocomplete="off" aria-label="${label}" placeholder="987 123 4567" value="${formato41(pref,local)}"><input type="hidden" name="${key}" value="${esc(raw||'')}"></div><small role="status"></small></div>`
}
const formato41=(p,v)=>p==='52'?v.replace(/^(\d{3})(\d{1,3})?(\d+)?$/,'$1 $2 $3').trim():v;
function validarTel41(e){
 const box=e.target.closest?.('[data-tel41]');if(!box)return;
 const s=box.querySelector('select'),i=box.querySelector('input'),h=box.querySelector('[type=hidden]');
 let v=i.value.replace(/\D/g,'').replace(/^00/,'');
 if(v.length===13&&v.startsWith('521'))v=v.slice(0,2)+v.slice(3);
 if(/^\s*(\+|00)/.test(i.value)||v.length===12&&v.startsWith('52')){
  s.value=ladas41.find(p=>v.startsWith(p))||'otro';
  if(s.value!=='otro')v=v.slice(s.value.length)
 }
 const p=s.value,n=(p==='otro'?'':p)+v,ok=!v||(p==='52'?v.length===10:/^[1-9]\d{7,14}$/.test(n));
 if(e.type==='change'||v.length>=10||/\+/.test(i.value))i.value=formato41(p,v);
 const msg=ok?'':p==='52'?'Escribe los 10 dígitos.':'Revisa la lada y el teléfono.';
 i.setCustomValidity(msg);box.querySelector('small').textContent=msg;
 if(ok){
  h.value=v?'+'+n:'';
  if(!box.closest('dialog')&&e.type==='change'){(S.datos??={})[box.dataset.tel41]=h.value;save();box.querySelector('small').textContent='Guardado'}
 }
}
document.addEventListener('input',validarTel41);
document.addEventListener('change',validarTel41);
// Recordatorio dentro del panel. No se envía ningún mensaje automáticamente.
let ultimoMinuto41='',ultimoAviso41='';
function revisarSabado41(){
 if(CLIENTE||!ready||V.v!=='dia'||sheet||document.hidden)return;
 const hora=clock(Date.now()),fecha=today(),key=fecha+hora;
 if(ultimoMinuto41===key)return;ultimoMinuto41=key;
 if(!recordatorio41()||ultimoAviso41===fecha)return;
 ultimoAviso41=fecha;
 const el=document.querySelector('.cab41');if(el)el.outerHTML=cabecera41();
 // Conservar el indicador antiguo del día sin apropiarlo como historial de otra cuenta.
 avisoGuiaUnaVez('sabado',[{id:fecha}],()=> 'Sábado · Revisa TripAdvisor y prepara tu reporte',activado()).catch(()=>{})
}
