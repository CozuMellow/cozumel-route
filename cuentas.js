/* Registros administrativos. Los importes de las visitas se guardan al capturarlas. */
const preciosCM=()=>S.precios;
const parkingCM=()=>preciosCM().parking||[{n:'Puerta Maya',p:25},{n:'Palmeras',p:20}];
const tasasCM=id=>preciosCM().locales?.[id]||{e:num(S.precios.entrada),p:S.precios.botellas.map(b=>num(b.p)),mon:S.precios.mon||'MXN',base:0,meta:10,bono:num(S.precios.bono),modo:'off',min:6,extra:0};
const tequilaCM=id=>['tq','th'].includes(id)||!!preciosCM().locales?.[id];
const sumCM=(l,f)=>l.reduce((v,x)=>v+Number(f(x)||0),0);
const cuentaLocal=id=>{
 const p=tasasCM(id),lista=S.tours.filter(t=>t.estado!=='cancelado').flatMap(t=>t.ventas||[]).filter(v=>v.local===id);
 const n=p.base+sumCM(lista,v=>v.creditos),ciclos=Math.floor(n/p.meta),pagos=p.pagos||[];
 return {p,n,ciclos,pagos,lista}
};
function registroVisita(t,id,incrustada=false){
 const local=CAT[id],antes=t.ventas.find(v=>v.local===id),p=antes?.tarifa||tasasCM(id),tipos=antes?.tipos||S.precios.botellas.map(b=>b.n);
 const html=fld('e','Personas que degustaron',antes?.e||0,'number','required')+tipos.map((n,i)=>fld('b'+i,'Botellas · '+n,antes?.b[n]||0,'number')).join('')+
 (p.modo!=='off'?fld('max','Mayor número de botellas en una sola compra',antes?.max||0,'number'):'')+'<p class="g" id="calculo"></p><small>Un registro por visita. Para anotar una visita sin comisión deja todo en cero.</small>';
 function calcular(v){
 const b=Object.fromEntries(tipos.map((k,i)=>[k,num(v['b'+i])])),n=sumCM(Object.values(b),x=>x),e=num(v.e),max=num(v.max),vol=max>=p.min;
 const creditos=n?1+Number(vol&&p.modo==='venta'):0;
 const importe=e*p.e+sumCM(tipos,(k)=>b[k]*num(p.p[tipos.indexOf(k)]))+(vol&&p.modo==='dinero'?p.extra:0);
 return {local:id,fecha:antes?.fecha||Date.now(),n,b,max,e,creditos,importe,mon:p.mon,tipos,tarifa:{...p,pagos:[]}}
 }
 const guardarVisita=v=>{
 const r=calcular(v);if(r.max>r.n||![r.max,r.e,...Object.values(r.b)].every(Number.isInteger))return 'Revisa las cantidades de botellas y personas';
 const prev=cuentaLocal(id).ciclos;
 if(antes)Object.assign(antes,r);else t.ventas.push(r);
 const now=cuentaLocal(id);if(!incrustada?.zona||now.ciclos>prev)toast(now.ciclos>prev?'🎉 ¡Bono conseguido!':'✓ Visita guardada');
 };
 if(incrustada==='ficha'){
  const contador=(k,n,v)=>`<div class="jNum"><span>${esc(n)}</span><button type="button" data-ajuste="-1" aria-label="Restar ${esc(n)}">−</button><input aria-label="${esc(n)}" name="${k}" type="number" min="0" max="9999" step="1" inputmode="numeric" value="${num(v)}"><button type="button" data-ajuste="1" aria-label="Sumar ${esc(n)}">+</button></div>`;
  const campo=(k,n,v)=>`<label>${n}<input type="number" name="${k}" inputmode="decimal" step=".01" min="0" value="${v??''}"></label>`;
  const campos=tequilaCM(id)?contador('e','Degustaciones',antes?.e)+tipos.map((n,i)=>contador('b'+i,n,antes?.b[n])).join('')+(p.modo!=='off'?contador('max','Mayor compra',antes?.max):''):
    '<div class="jImportes">'+campo('consumo','Consumo',antes?.consumo)+campo('importe','Comisión',antes?.importe)+'</div><select aria-label="Moneda" name="mon">'+['MXN','USD'].map(m=>'<option '+(m===antes?.mon?'selected':'')+'>'+m+'</option>').join('')+'</select>';
  return '<div class="jVenta" data-local="'+esc(id)+'"><strong>🔒 Ventas y comisión</strong>'+campos+'<output aria-live="polite">'+(antes?resumenVenta(antes):'Privado · Se guarda al escribir')+'</output></div>'
 }
 if(incrustada?.zona){
  const {zona}=incrustada,campos=[...zona.querySelectorAll('input,select')],v=Object.fromEntries(campos.map(x=>[x.name,x.value]));
  if(campos.some(x=>!x.validity.valid||!Number.isFinite(+x.value)&&x.name!=='mon'))return 'Revisa las cantidades';
  if(tequilaCM(id))return guardarVisita(v);
  const r={local:id,fecha:antes?.fecha||Date.now(),e:0,b:{},creditos:0,n:0,importe:num(v.importe),consumo:num(v.consumo),mon:v.mon};
  if(antes)Object.assign(antes,r);else t.ventas.push(r);
  return
 }
 if(incrustada){
  const zona='jVisita-'+id;
  if(incrustada===true)return '<details id="'+esc(zona)+'"><summary>'+esc(local?.n||'Visita')+(antes?' ✓':' · Registrar visita')+'</summary>'+html.replace('id="calculo"','')+btnCM('jVisita','Guardar visita','data-local="'+esc(id)+'"')+'</details>';
  const valores=Object.fromEntries([...document.getElementById(zona).querySelectorAll('input')].map(x=>[x.name,x.value]));
  if(Object.values(valores).some(x=>+x<0))return 'Revisa las cantidades';
  return guardarVisita(valores)
 }
 const d=modalCM(local?.n||'Visita',html,guardarVisita);
 const update=()=>{const r=calcular(Object.fromEntries(new FormData(d.querySelector('form'))));d.querySelector('#calculo').textContent='🔒 '+money(r.importe,r.mon)+' · '+r.creditos+' para el bono'};
 d.oninput=update;update()
}
function visitaBtn(t,id,icono=false){
 const v=t.ventas.find(x=>x.local===id);
 return btnCM('visita',(icono?cmIcon('pin'):'')+esc(CAT[id]?.n||'Tequilera')+' · '+(v?'✓ '+v.e+' degustaciones · '+v.n+' bot. · '+money(v.importe,v.mon):'Registrar visita'),`data-id="${t.id}" data-local="${esc(id)}"`,'btn ghost')
}
function localesCM(){
 const list=LUG.filter(c=>tequilaCM(c.id));
 return topBar('Tequileras')+`<p class="m">Una venta por visita con compra. Configura el saldo inicial en cada lugar, por ejemplo 9 ventas.</p>${list.map(c=>{
 const {p,n,ciclos,pagos,lista}=cuentaLocal(c.id);
 return `<div class="card"><b>${esc(c.n)}</b><p>${n%p.meta}/${p.meta} ventas · ${ciclos} bonos · ${pagos.length} cobrados</p>
 <progress value="${n%p.meta}" max="${p.meta}"></progress><p>${lista.length} visitas · ${sumCM(lista,v=>v.e)} degustaciones · ${sumCM(lista,v=>v.n)} botellas</p>
 ${btnCM('localCfg','Tarifas y contador','data-id="'+c.id+'"')}
 ${ciclos>pagos.length?btnCM('bonoPago','Cobrar bono · '+money(p.bono,p.mon),'data-id="'+c.id+'"'):''}
 ${pagos.length?btnCM('bonoUndo','Deshacer último cobro','data-id="'+c.id+'"'):''}</div>`
 }).join('')}<label>Agregar establecimiento<select id="localNuevo">${lugOrden().map(c=>`<option value="${esc(c.id)}">${esc(c.n)}</option>`).join('')}</select></label>${btnCM('localCfg','Configurar establecimiento')}${btnCM('go','Catálogo de botellas','data-v="precios"','btn ghost')}`
}
function guardarLocal(id,p){(S.precios.locales??={})[id]=p}
function localCfg(id){
 const p=tasasCM(id);
 modalCM(CAT[id].n,selCM('mon','Moneda',CUR.map(x=>[x,x]),p.mon)+fld('e','Comisión por degustación',p.e,'number')+
 S.precios.botellas.map((b,i)=>fld('p'+i,'Comisión · '+b.n,p.p[i]||0,'number')).join('')+
 fld('base','Ventas acumuladas antes de este registro',p.base,'number')+fld('meta','Ventas para bono',p.meta,'number')+fld('bono','Importe del bono',p.bono,'number')+
 selCM('modo','Volumen en una sola compra',[['off','Desactivado'],['venta','Una venta adicional'],['dinero','Importe adicional']],p.modo)+fld('min','Mínimo de botellas',p.min,'number')+fld('extra','Importe adicional',p.extra,'number'),v=>{
 if(![v.base,v.meta,v.min].every(n=>Number.isInteger(+n))||+v.meta<1||+v.min<1)return 'Verifica las cantidades';
 guardarLocal(id,{...p,mon:v.mon,e:+v.e,p:S.precios.botellas.map((_,i)=>+v['p'+i]),base:+v.base,meta:+v.meta,bono:+v.bono,modo:v.modo,min:+v.min,extra:+v.extra})
 })
}
function estacionamiento(t){
 const l=t.parking||[];
 return `<div class="card"><b>🅿️ Estacionamientos · ${money(t.cierre.estM,'MXN')}</b><div class="chips wrap">${parkingCM().map((x,i)=>btnCM('park','＋ '+esc(x.n)+' $'+x.p,'data-i="'+i+'"',/maya/i.test(x.n)&&/maya/i.test([t.pier,t.meet?.es].join(' '))?'chip on':'chip')).join('')}${V.v==='jornada'?jornada.parking():btnCM('parkOtro','Otro')+btnCM('parkCfg','⚙ Tarifas')}</div>
 ${(t.parking||parkPrev(t)).map((x,i)=>row('🅿️',esc(x.n)+' · $'+x.p,btnCM('parkDel','Quitar','data-i="'+i+'"'))).join('')}</div>`
}
const parkPrev=t=>num(t.cierre.estM)?[{n:'Registro anterior',p:num(t.cierre.estM),unidades:t.cierre.estN||1}]:[];
function parkChange(i,x){const t=tour(V.id),l=t.parking??=parkPrev(t);if(x)l.push({...x});else l.splice(i,1);t.cierre.estM=sumCM(l,x=>x.p);t.cierre.estN=sumCM(l,x=>x.unidades||1);t.reporte=0}
const semanaCM=d=>addDays(d,-new Date(d+'T12:00:00Z').getUTCDay());
const propios=t=>jeep(t)&&!isJ(t)&&!isT(t)&&t.estado==='terminado';
const feeCM=t=>t.tarifa??(t.civ?pagoCiv():pagoBase());
const labelsCM={salida:'Servicios',gas:'Gasolina propia',est:'Estacionamiento',otro:'Otros reembolsos',bono:'Reseñas verificadas'};
function bonosRes(){
 const out=[],seen=new Set();
 for(const r of S.resenas||[]){
  if((r.stars||5)!==5||r.verificada===false||r.mencion===false)continue;
  // Mantener criterios antiguos únicamente en cortes previos que ya recibieron dinero.
  const historico=!r.corte&&S.precios.modoRes&&S.precios.modoRes!=='dia'&&pagosCM().some(p=>p.a===semanaCM(r.date));
  const key=historico?(S.precios.modoRes==='individual'?r.id:r.tour||r.date):r.date;
  if(seen.has(key))continue;seen.add(key);out.push(r)
 }
 return out
}
const pagosCM=()=>S.precios.pagos||[];
function liquidacion(a,b=addDays(a,6),solo=null,mes=false){
 const l=S.tours.filter(t=>propios(t)&&t.date>=a&&t.date<=b&&(!solo||t.id===solo)).sort((x,y)=>x.date.localeCompare(y.date));
 const diario=a===b;
 const rs=bonosRes().filter(r=>{const d=diario?r.date:fechaBono(r);return d>=a&&d<=b&&(!solo||r.tour===solo)});
 const fijo=!diario&&!mes&&registro41(a).fijo;
 if(fijo){
  const pagos=pagosCM().filter(x=>x.a===a),recibido=fijo.previo+sumCM(pagos,x=>x.monto);
  return {...fijo,fijo,a,b,l,rs,pagos,recibido,pendiente:fijo.total-recibido}
 }
 const conceptos={salida:sumCM(l,feeCM),gas:sumCM(l,t=>t.gasEmpresa?0:t.cierre.gasM),est:sumCM(l,t=>t.cierre.estM),otro:sumCM(l,t=>t.reembolsa?t.cierre.otroM:0),bono:rs.length*100};
 const pagos=pagosCM().filter(x=>x.a===a);
 const previo=sumCM(l.filter(t=>t.pagado),feeCM);
 const total=sumCM(Object.values(conceptos),x=>x),recibido=previo+sumCM(pagos,x=>x.monto);
 return {a,b,l,rs,conceptos,total,pagos,recibido,previo,pendiente:total-recibido}
}
function semanasCM(){
 return [...new Set([...S.tours.filter(propios).map(t=>t.date),...bonosRes().map(fechaBono),...Object.keys(S.precios.semanas41||{}),...pagosCM().map(x=>x.a)].filter(Boolean).map(semanaCM))].sort().reverse().map(d=>liquidacion(d))
}
function pagosHTML(){
 const weeks=semanasCM();
 const abiertas=weeks.filter(w=>w.pendiente>0).length;
 return topBar('Pagos de Jeep Riders')+saldoHTML()+`<div class="cmCorte">${abiertas} de ${weeks.length} semanas por cobrar</div>`+weeks.map(w=>`<details class="card cmPago"><summary>${short(w.a)} – ${short(w.b)} · ${w.b.slice(0,4)}<b>${estadoSemana(w)} · ${money(w.pendiente,'MXN')}</b></summary>
 <p>Generado ${w.total} · Recibido ${w.recibido} MXN</p>${Object.entries(w.conceptos).map(([k,v])=>row('·',labelsCM[k],(k==='salida'?w.previo:0)+sumCM(w.pagos.filter(x=>x.k===k),x=>x.monto)+' / '+v)).join('')}
 ${w.pagos.map(x=>row('✓',esc(x.persona+' · '+x.metodo+' · '+x.fecha+' · '+x.monto+' · '+(labelsCM[x.k]||'General')+' '+x.notas),btnCM('quitaPago','Anular','data-id="'+x.id+'"'))).join('')}
 ${w.pendiente>0?btnCM('pagoCM','Registrar pago','data-fecha="'+w.a+'"'):''}${btnCM('semReporte','Ver reporte','data-fecha="'+w.a+'"')}</details>`).join('')
}
function informe41(w){
 const {a,b,l}=w;
 const rating=califStats(l),dur=sumCM(l,durOf);
 const total=k=>showT(Object.fromEntries(CUR.map(m=>[m,sumCM(l,t=>t.cierre[k+m[0]])])));
 const lines=['JEEP RIDERS COZUMEL','Fernando Carrazco · '+a+(a===b?'':' al '+b),'',l.length+' salidas · '+sumCM(l,t=>+t.a + +t.n)+' pasajeros · '+fmin(dur)];
 for(const t of l){
  const c=t.cierre;
  lines.push('',t.date+' · '+t.client+' · '+veh(t),(+t.a + +t.n)+' pax · '+(t.civ?'Civitatis':'Regular')+' · '+money(feeCM(t),'MXN')+' · '+(califDe(t)?califDe(t)+'/5':'Sin calificación'),
  'Cobrado '+efectivo(t)+(cobrado(t)?marks(t).efectivo?' · Entregado a '+t.recibe:' · Por entregar':''),
  'Gasolina '+money(c.gasM,'MXN')+(t.gasEmpresa?' (empresa)':'')+' · Estac. '+money(c.estM,'MXN'),
  'Otros gastos '+showT({MXN:num(c.otroM),USD:num(c.otroU)}));
  if(c.notaEmpresa)lines.push('Observaciones: '+c.notaEmpresa)
 }
 lines.push('','CONTROL DE EFECTIVO','Cobros '+total('saldo'),'Entregado '+showT(Object.fromEntries(CUR.map(m=>[m,sumCM(l.filter(t=>marks(t).efectivo),t=>t.cierre['saldo'+m[0]])]))),
 'Estacionamientos: '+nEst(l)+' · '+total('est'),'Calificación interna: '+(rating.n?rating.prom.toFixed(2)+'/5 · '+rating.n+' de '+l.length:'Sin respuestas'),
 '','PAGO EN MXN','Regulares '+l.filter(t=>!t.civ).length+' · Civitatis '+l.filter(t=>t.civ).length);
 for(const [k,n] of Object.entries(w.conceptos))lines.push(labelsCM[k]+' · '+money(n,'MXN'));
 for(const r of w.rs)lines.push((r.date<a?'Bono atrasado · ':'')+r.date+' · '+(r.plataforma||'Reseña')+' · 5/5');
 lines.push('TOTAL GENERADO '+money(w.total,'MXN'));
 if(esSemana(w))lines.push('Recibido '+money(w.recibido,'MXN'),'POR RECIBIR '+money(w.pendiente,'MXN'));
 return {w,text:lines.join('\n')}
}
function descargarCM(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function paginasCM(){
 const pages=[];let ctx,y;
 function page(){const c=document.createElement('canvas');c.width=1080;c.height=1528;ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#231135';ctx.font='29px sans-serif';y=70;pages.push(c)}
 page();
 function line(s){if(y>1460)page();ctx.fillText(s,52,y);y+=42}
 for(const s of reporteCM().text.split('\n')){let l='';for(const ch of s){if(ctx.measureText(l+ch).width>970){line(l);l=''}l+=ch}line(l)}
 return pages
}
function pdfCM(){
 const pages=paginasCM(),objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>'];
 pages.forEach((p,i)=>{
 const jpeg=atob(p.toDataURL('image/jpeg',.91).split(',')[1]),n=3+3*i,cmd='q 595 0 0 842 0 0 cm /Im Do Q';
 objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`,
 `<< /Type /XObject /Subtype /Image /Width 1080 /Height 1528 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n${jpeg}\nendstream`,
 `<< /Length ${cmd.length} >>\nstream\n${cmd}\nendstream`)
 });
 let s='%PDF-1.4\n',offsets='0000000000 65535 f \n';
 objects.forEach((o,i)=>{offsets+=String(s.length).padStart(10,'0')+' 00000 n \n';s+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
 const start=s.length;s+='xref\n0 '+(objects.length+1)+'\n'+offsets+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF';
 descargarCM(new Blob([Uint8Array.from(s,c=>c.charCodeAt(0))],{type:'application/pdf'}),'Jeep-Riders.pdf')
}
function finanzasCM(t){
 const v=t?.ventas||[],pend=semanasCM().reduce((n,w)=>n+Math.max(0,w.pendiente),0);
 return `<div class="card"><b>Pagos pendientes · ${money(pend,'MXN')}</b></div><div class="osAcciones">${t&&!isJ(t)?btnCM('cierre',guiaOS.tile('receipt','Cierre y gastos'),'data-id="'+t.id+'"','btn')+t.stops.filter(x=>tequilaCM(x.id)).map(x=>visitaBtn(t,x.id,true)).join(''):''}
 ${btnCM('go',guiaOS.tile('wallet','Pagos Jeep Riders'),'data-v="pagos"','btn ghost')}${btnCM('go',guiaOS.tile('star','Tequileras y bonos'),'data-v="bono"','btn ghost')}${btnCM('sheet',guiaOS.tile('chart','Tarifas de salida'),'data-s="tarifas"','btn ghost')}</div>`
}
function visitaAviso(t){
 const s=curSeg(t);
 if(s.k==='s'&&tequilaCM(s.id)&&!t.ventas.some(v=>v.local===s.id)&&!confirm('Visita sin registrar. ¿Continuar y anotarla más tarde?')){
 registroVisita(t,s.id);return true
 }
 return false
}
Object.assign(VIEWS,{pagos:pagosHTML,bono:localesCM,rep:previewCM});
Object.assign(A,{
 visita:d=>{registroVisita(tour(d.id),d.local);return false},
 localCfg:d=>{localCfg(d.id||document.querySelector('#localNuevo').value);return false},
 bonoPago:d=>{const p=tasasCM(d.id);if(confirm('¿Confirmar cobro de '+money(p.bono,p.mon)+'?')){(p.pagos??=[]).push({t:Date.now(),m:p.bono});guardarLocal(d.id,p)}},
 bonoUndo:d=>{if(confirm('¿Anular último cobro?'))tasasCM(d.id).pagos.pop()},
 park:d=>parkChange(null,parkingCM()[+d.i]),parkDel:d=>parkChange(+d.i),
 parkOtro:()=>{modalCM('Estacionamiento',fld('n','Lugar','Otro')+fld('p','MXN','','number','required'),v=>{parkChange(null,{n:v.n,p:+v.p})});return false},
 parkCfg:()=>{modalCM('Estacionamientos',areaCM('lista','Una línea por lugar · nombre, precio MXN',parkingCM().map(x=>x.n+', '+x.p).join('\n')),v=>{
 const l=v.lista.split('\n').filter(x=>x.trim()).map(x=>{const i=x.lastIndexOf(',');return {n:i>0?x.slice(0,i).trim():'',p:Number(x.slice(i+1))}});
 if(l.some(x=>!x.n||!Number.isFinite(x.p)||x.p<0))return 'Revisa el formato';S.precios.parking=l});return false},
 toggleG:d=>{const t=tour(V.id);t[d.k]=!t[d.k];t.reporte=0},
 feeCM:()=>{const t=tour(V.id);modalCM('Pago de esta salida',fld('fee','MXN',feeCM(t),'number','required'),v=>{t.tarifa=+v.fee;t.reporte=0});return false},
 terminarCM:()=>{const t=tour(V.id);if(restoCM(t)&&!confirm('Sigue pendiente el cobro. ¿Completar reporte de todos modos?'))return false;
 t.reporte=Date.now();V={v:'dia'};S.day=t.date;S.sel=t.id;toast('Cierre guardado')},
 semReporte:d=>{repMode='sem';V={v:'rep',semana:d.fecha}},
 periodoCM:d=>{repMode=d.k;V={v:'rep'}},
 pagoCM:d=>{
 const w=liquidacion(d.fecha);
 modalCM('Pago · '+d.fecha,fld('monto','Importe MXN',w.pendiente,'number','required')+fld('fecha','Fecha y hora',today()+'T'+clock(Date.now()),'datetime-local','required')+
 fld('persona','Quién paga','Aremi')+selCM('metodo','Método',[['Efectivo','Efectivo'],['Transferencia','Transferencia']],'Efectivo')+
 selCM('k','Concepto',[['general','General / varios'],...Object.entries(labelsCM)],'general')+areaCM('notas','Notas privadas',''),v=>{
 const current=liquidacion(d.fecha),importe=+v.monto;
 if(importe<=0||importe>current.pendiente+.001)return 'Revisa el saldo pendiente';
 if(v.k!=='general'&&importe>current.conceptos[v.k]-sumCM(current.pagos.filter(x=>x.k===v.k),x=>x.monto)-(v.k==='salida'?current.previo:0)+.001)return 'El importe supera el concepto';
 (S.precios.pagos??=[]).push({...v,id:uid(),a:d.fecha,monto:importe});guardarCorte41(d.fecha)
 });return false},
 quitaPago:d=>{const p=pagosCM().find(p=>p.id===d.id);if(p&&confirm('¿Anular este pago y reabrir el corte para corregirlo?')){delete edita41(p.a).fijo;S.precios.pagos=pagosCM().filter(x=>x.id!==d.id)}},
 textoCM:()=>{if(!listo41(reporteCM().w))return false;const text=reporteCM().text;if(navigator.share)navigator.share({text}).catch(()=>{});else copiar(text).then(()=>toast('Texto copiado'));return false},
 imagenCM:()=>{if(!listo41(reporteCM().w))return false;const files=paginasCM().map((c,i)=>new File([Uint8Array.from(atob(c.toDataURL().split(',')[1]),x=>x.charCodeAt(0))],'Reporte-'+(i+1)+'.png',{type:'image/png'}));if(navigator.canShare?.({files}))navigator.share({files}).catch(()=>{});else files.forEach(f=>descargarCM(f,f.name));return false},
 pdfCM:()=>{if(listo41(reporteCM().w))pdfCM();return false}
})

function totalVenta(v){
 if(tequilaCM(v.local)&&!v.importe&&!S.precios.locales?.[v.local]&&
   (v.e&&!S.precios.entrada||S.precios.botellas.some(b=>v.b[b.n]&&!b.p)))return 'Revisa las tarifas';
 return money(v.importe,v.mon)
}
function resumenVenta(v){
 return '✓ '+(totalVenta(v)==='Revisa las tarifas'?'':'Comisión ')+totalVenta(v)+(tequilaCM(v.local)?' · '+v.n+(v.n===1?' botella':' botellas'):'')+' · Guardado'
}
function editarVenta(el){
 const zona=el.closest('.jVenta');
 if(!zona||CLIENTE||V.v!=='jornada')return;
 const t=tour(V.id),id=zona.dataset.local;
 if(!t?.stops.some(x=>x.id===id))return;
 const error=registroVisita(t,id,{zona}),out=zona.querySelector('output');
 if(error){out.textContent=error+' · Sin guardar';zona.dataset.error='1';return}
 delete zona.dataset.error;
 const venta=t.ventas.find(x=>x.local===id);
 out.textContent=resumenVenta(venta);
 const editar=zona.closest('.jCompleta')?.querySelector('.jEditar');
 if(editar)editar.textContent='🔒 '+totalVenta(venta)+' · Editar';
 save()
}
document.addEventListener('input',e=>{if(e.target.closest('.jVenta'))editarVenta(e.target)});
document.addEventListener('click',e=>{
 const b=e.target.closest('.jNum [data-ajuste]');if(!b)return;
 const el=b.parentElement.querySelector('input');
 el.value=Math.max(0,Math.min(9999,num(el.value)+Number(b.dataset.ajuste)));
 editarVenta(el)
});
