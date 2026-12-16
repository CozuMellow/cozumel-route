const registro41=a=>S.precios.semanas41?.[a]||{};
const edita41=a=>((S.precios.semanas41??={})[a]??={});
const fechaBono=r=>r.corte||r.date;
const firmaBonos=w=>w.rs.map(x=>x.date).sort().join('|');
const faltaCaptura=w=>w.rs.length&&registro41(w.a).capturas!==firmaBonos(w);
const esSemana=w=>!w.externo&&w.b===addDays(w.a,6)&&semanaCM(w.a)===w.a;
function estadoSemana(w){
 if(w.total&&w.pendiente<=.001)return 'Pago recibido';
 if(w.recibido)return 'Pago parcial';
 if(faltaCaptura(w))return 'Capturas pendientes';
 return registro41(w.a).enviado?'Reporte enviado':'En preparación'
}
function guardarCorte41(a){
 const w=liquidacion(a);
 if(!w.total||w.pendiente>.001||registro41(a).fijo)return;
 const {conceptos,total,previo}=w;
 const text=informe41(w).text;
 edita41(a).fijo={conceptos,total,previo,text,ids:w.l.map(t=>t.id),dias:w.rs.map(r=>r.date)}
}
function mes41(m){
 const a=m+'-01',b=new Date(Date.parse(a+'T12:00:00Z')+32*86400000).toISOString().slice(0,7)+'-01';
 return [a,addDays(b,-1)]
}
function reporteMesHist(mes){
  const [a,b]=mes41(mes);
  const w=liquidacion(a,b,null,true);
  const pagos=pagosCM().filter(p=>p.fecha?.slice(0,7)===a.slice(0,7));
  const weeks=semanasCM().filter(x=>x.b>=a&&x.b<=b);
  const text=informe41(w).text+'\n\nDEPÓSITOS Y PAGOS REGISTRADOS EN EL MES · '+money(sumCM(pagos,x=>x.monto),'MXN')+
    '\nSEMANAS QUE TOCAN EL MES (cortes completos)\n'+weeks.map(x=>x.a+' – '+x.b+' · '+estadoSemana(x)+' · Pendiente '+money(Math.max(0,x.pendiente),'MXN')).join('\n');
  return {w,text}
 }
function reporteCM(){
 if(V.v==='hist'&&hv==='rep')return consultaHist.reporte();
 if(repMode==='mes'&&!V.individual)return reporteMesHist(V.mes||today().slice(0,7));
 const t=V.individual?tour(V.individual):null;
 const a=t?t.date:repMode==='dia'?S.day:V.semana||range('sem')[0],b=t||repMode==='dia'?a:addDays(a,6);
 const w=liquidacion(a,b,t?.id);
 return w.fijo?{w,text:w.fijo.text}:informe41(w)
}
function vResenas(){
 const a=V.semana||semanaCM(today()),w=liquidacion(a);
 const dias=new Map();
 for(const t of S.tours.filter(propios).sort((x,y)=>y.date.localeCompare(x.date))){
  if(!dias.has(t.date))dias.set(t.date,[]);
  dias.get(t.date).push(t)
 }
 const bonos=bonosRes(),lista=[],prev=[];
 for(const [date,l] of dias){
  const r=bonos.find(v=>v.date===date);
  if(date>w.b||date<a&&r&&r.corte!==a)continue;
  (date<a?prev:lista).push(btnCM('diaBono41',`<span>${short(date)} · ${esc(l.map(t=>t.client).join(', '))}${date<a&&r?'<small>Bono atrasado</small>':''}</span><b>${r?'✓':'○'}</b>`,'data-date="'+date+'" aria-pressed="'+!!r+'"','li ck2 '+(r?'ok':'')))
 }
 return topBar('Bonos por reseñas')+`<section class="card"><b>${short(a)} – ${short(w.b)} · ${money(w.conceptos.bono,'MXN')}</b>
 <p>Marca una vez por día de servicio si viste 5★ y tu nombre en TripAdvisor u otra plataforma. $100 MXN por día.</p>
 <a class="btn ghost" href="https://www.tripadvisor.com/Attraction_Review-g150809-d12845134-Reviews-Jeep_Riders_Cozumel_Tours-Cozumel_Yucatan_Peninsula.html" target="_blank" rel="noopener">Abrir TripAdvisor ↗</a></section>
 ${lista.join('')||'<p>Sin salidas propias terminadas esta semana.</p>'}
 ${w.rs.filter(r=>r.date<a&&!dias.has(r.date)).map(r=>'<p>★ '+esc(r.date)+' · Bono atrasado</p>').join('')}
 <details class="card"><summary>Días anteriores · ${prev.length}</summary>${prev.join('')}</details>
 ${btnCM('semReporte','Ver reporte semanal','data-fecha="'+a+'"','btn')}`
}
function chequeo41(w){
 const a=w.a,r=registro41(a);
 const check=(ok,l)=>'<p class="'+(ok?'g':'y')+'">'+(ok?'✓ ':'○ ')+l+'</p>';
 const entregas=w.l.every(t=>!restoCM(t)&&(!cobrado(t)||marks(t).efectivo));
 return `<section class="card rpChequeo"><b>${short(a)} – ${short(w.b)} · ${estadoSemana(w)}</b>
 ${w.fijo?'<p>✓ Corte pagado y protegido</p>':check(w.l.every(t=>t.reporte),'Cierres y gastos revisados')+check(entregas,'Cobros y entregas al día')+
 btnCM('bonos41','★ Revisar bonos · '+money(w.conceptos.bono,'MXN'),'data-a41="'+a+'"')+
 (w.rs.length?btnCM('capturas41',(faltaCaptura(w)?'○ ':'✓ ')+'Capturas enviadas a Aremi','data-a41="'+a+'"','li ck2 '+(faltaCaptura(w)?'':'ok')):'')}
 ${r.enviado?'<p>✓ Envío confirmado · '+cuando(r.enviado)+'</p>':''}</section>`
}
// El texto del reporte se conserva intacto al añadir énfasis visual.
function papelReporte(text){
 const lineas=text.split('\n').map((linea,i)=>{
  const clase=i===0?'rpTitulo':/^(CONTROL DE EFECTIVO|PAGO EN MXN|DEPÓSITOS Y PAGOS|SEMANAS QUE TOCAN)/.test(linea)?'rpSeccion':/^(TOTAL GENERADO|POR RECIBIR|Recibido )/.test(linea)?'rpTotal':/^\d{4}-\d\d-\d\d · /.test(linea)?'rpSalida':'';
  return clase?'<strong class="'+clase+'">'+esc(linea)+'</strong>':esc(linea)
 });
 return '<pre class="rpTexto" aria-label="Vista previa del reporte">'+lineas.join('\n')+'</pre>'
}
function previewCM(hist=false){
 const {w,text}=reporteCM(),sem=esSemana(w),attr='data-a41="'+w.a+'"';
 const btn=(k,l)=>btnCM('periodoCM',l,'data-k="'+k+'"','chip '+((V.individual?'dia':repMode)===k?'on':''));
 const marcar=sem&&!w.fijo?btnCM('enviado41',registro41(w.a).enviado?'Deshacer envío marcado':'Marcar como enviado',attr):'';
 const deposito=sem&&w.pendiente>0?btnCM('pagoCM','Registrar depósito','data-fecha="'+w.a+'"'):'';
 const pagos=w.externo?'':btnCM('go','Pagos','data-v="pagos"');
 return (hist?'':topBar('Reporte para Jeep Riders','hist')+`<div class="chips mid">${btn('dia','Día')}${btn('sem','Semana')}${btn('mes','Mes')}</div>`)+`
 ${!hist&&repMode==='mes'&&!V.individual?'<input type="month" aria-label="Mes del reporte" id="mes41" value="'+w.a.slice(0,7)+'">':''}
 <div class="rpFila rpEnvio">
 ${btnCM('hCopiar','Copiar reporte','','btn ghost')}
 ${btnCM('waInforme41',ICW+' WhatsApp','aria-label="Enviar por WhatsApp"','btn')}
 </div>
 ${sem?chequeo41(w):''}
 ${sem&&!w.fijo?w.l.filter(t=>!t.reporte).map(t=>btnCM('cierre','Completar · '+esc(first(t)),'data-id="'+esc(t.id)+'"')).join(''):''}
 <section class="rpVista"><h3>Vista previa</h3>${papelReporte(text)}</section>
 <small class="rpNota">Solo se comparte el texto de la vista previa.${sem?' Adjunta las capturas en WhatsApp.':''}</small>
 ${pagos?'<div class="rpFila rpGestion">'+marcar+deposito+pagos+'</div>':''}
 <section class="rpFormatos"><h3>Otros formatos</h3><div class="rpFila">${btnCM('textoCM','Texto')}${btnCM('imagenCM','Imagen')}${btnCM('pdfCM','PDF')}</div></section>`
}
function listo41(w){
 return !esSemana(w)||!!w.fijo||!faltaCaptura(w)||confirm('Falta confirmar las capturas de las reseñas. ¿Continuar de todos modos?')
}
document.addEventListener('change',e=>{if(e.target.id==='mes41'&&e.target.value){V.mes=e.target.value;render()}});
function acciones41(){consultaHist.init();Object.assign(A,{
 bonos41:d=>{V={v:'resenas',semana:d.a41}},
 diaBono41:d=>{
  const l=S.tours.filter(t=>propios(t)&&t.date===d.date);if(!l.length)return false;
  const r=bonosRes().find(x=>x.date===d.date);
  let a=r?semanaCM(fechaBono(r)):semanaCM(today());
  if(r){
   if(registro41(a).fijo||registro41(a).enviado||liquidacion(a).recibido||!r.corte){toast('Bono ya registrado o protegido');return false}
   if(!confirm('¿Quitar este bono del reporte?'))return false;
   S.resenas=S.resenas.filter(x=>x!==r)
  }else{
   while(registro41(a).enviado||registro41(a).fijo||liquidacion(a).recibido)a=addDays(a,7);
   if(!confirm('¿Confirmas 5★ y mención de Fernando el '+short(d.date)+'? Se suman $100 al corte del '+short(a)+'.'))return false;
   (S.resenas??=[]).push({id:uid(),date:d.date,corte:a,tour:l[0].id,stars:5,mencion:true,verificada:true})
  }
  V.semana=a;delete edita41(a).capturas
 },
 capturas41:d=>{const w=liquidacion(d.a41);edita41(w.a).capturas=faltaCaptura(w)?firmaBonos(w):''},
 enviado41:d=>{const r=edita41(d.a41);if(r.enviado)delete r.enviado;else if(listo41(liquidacion(d.a41)))r.enviado=Date.now()},
 waInforme41:()=>{
  const {w,text}=reporteCM();
  if(listo41(w))window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');
  return false
 }
});
}
