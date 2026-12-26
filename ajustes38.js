/* Posición independiente para la pantalla, las hojas y sus desplegables. */
const offsets38=new Map();
let pantalla38='',hoja38='';
function recordar38(){
 if(!pantalla38)return;
 const root=app(),sheetEl=root.querySelector('.sheet>.contenidoHoja')||root.querySelector('.sheet');
 const save=(key,el,y)=>{
 if(!el)return;
 offsets38.set(key,{y,top:el.scrollTop,x:el.scrollLeft,open:Array.from(el.querySelectorAll('details')).map(n=>n.open),
 inner:Array.from(el.querySelectorAll('.chips,.sqs,.g2u,.cm-quick,.pts,.calgrid')).map(n=>[n.scrollLeft,n.scrollTop])})
 };
 save(pantalla38,root,scrollY);
 if(pantalla38.startsWith('jornada:')&&V.v==='jornada'){
  let card=root.querySelector('.rg-parada.rg-activa');
  // Al deshacer una salida, la ficha que crece es la anterior.
  const run=tour(V.id)?.run;
  const previo=root.querySelector('.jornada [data-a="jPaso"]')?.dataset.cur;
  if(run&&run.cur<Number(previo)&&curSeg(tour(V.id)).k==='s'){
   const i=run.segs.slice(0,run.cur).filter(x=>x.k==='s').length;
   card=root.querySelector('#jParada'+i)
  }
  if(card){
   const pos=card.getBoundingClientRect();
   if(pos.bottom>0&&pos.top<innerHeight){
    offsets38.get(pantalla38).card=[card.id,pos.top]
   }
  }
 }
 if(hoja38)save(hoja38,sheetEl,sheetEl?.scrollTop)
}
function restaurar38(){
 const key=V.v+':'+(V.id||'')+':'+(V.persona||'')+':'+(V.chat?'chat':V.interno?'interno':'')+':'+(V.v==='cliente'?clPage:'')+':'+(draft?.id||'');
 const sub=sheet?key+':'+sheet+':'+(S.sel||'')+(sheet==='check'?':'+ckT:''):'';
 const root=app(),same=key===pantalla38;
 if(!same&&['nuevo','cliente','dia'].includes(V.v)&&!['lugar','cliente','datos','guias','flota','rapidas','avisos','accesos','buzon','equipo','detalle','precios','rep','miruta'].includes(pantalla38.split(':')[0]))offsets38.delete(key);
 const restore=(k,el)=>{
  if(!el)return 0;
  const r=offsets38.get(k);if(!r)return 0;
  el.querySelectorAll('details').forEach((n,i)=>{if(i<r.open.length)n.open=r.open[i]});
  el.querySelectorAll('.chips,.sqs,.g2u,.cm-quick,.pts,.calgrid').forEach((n,i)=>{if(r.inner[i])[n.scrollLeft,n.scrollTop]=r.inner[i]});
  el.scrollTop=r.top;el.scrollLeft=r.x;return r.y
 };
 const y=restore(key,root),pane=root.querySelector('.sheet>.contenidoHoja')||root.querySelector('.sheet');
 if(pane&&sub)pane.scrollTop=restore(sub,pane);
 pantalla38=key;hoja38=sub;
 const anchor=same&&offsets38.get(key)?.card;
 const card=anchor&&document.getElementById(anchor[0]);
 const top=card?scrollY+card.getBoundingClientRect().top-anchor[1]:y;
 if(scrollY!==top)scrollTo({top,behavior:'instant'});
 if(offsets38.size>60)offsets38.delete(offsets38.keys().next().value)
}
const consejos38={
 mz:['Busca el punto donde la carretera transversal se encuentra con el mar. Es una buena primera foto de la costa oriental.','Look for the spot where the cross-island road meets the sea. It’s a great first photo of the east coast.'],
 cl:['Pídeme un momento para hacer una foto de grupo con el Caribe de fondo.','Ask me for a group photo with the Caribbean in the background.'],
 cr:['Fíjate en los cambios de color del agua entre las rocas y el mar abierto.','Notice how the water changes color between the rocks and the open sea.'],
 sm:['Prueba una foto panorámica para captar toda la curva de la playa.','Take a panorama to capture the sweep of the beach.'],
 mi:['Ten tu cámara lista para captar las olas desde el mirador.','Keep your camera ready to catch the waves from the lookout.'],
 mo:['Pregunta qué frutas frescas tienen hoy y si puedes pedir tu bebida sin alcohol.','Ask about today’s fresh fruit and alcohol-free options.'],
 ch:['Antes de instalarte, confirmemos juntos la hora de regreso al vehículo.','Let’s agree on a meeting time at the vehicle before you settle in.'],
 tg:['Pregunta qué incluye cada actividad y cuánto dura antes de elegir.','Ask what each activity includes and how long it lasts before choosing.'],
 mb:['Si llevas cámara acuática, este es buen momento para tenerla lista.','If you brought an underwater camera, now is a good time to get it ready.'],
 bf:['Pregunta cómo reconocer a la abeja melipona y qué papel tiene en la cultura maya.','Ask how to recognize a stingless melipona bee and why it matters in Maya culture.'],
 ced:['Pregúntame por las historias familiares detrás de la fiesta de El Cedral.','Ask me about the family stories behind the El Cedral festival.']
};
function completar38(c){
 const base=SEED.find(x=>x.id===c.id),extra=PAMPAM.find(x=>x[0]===c.id),added=PAM4[c.id];
 const origen=extra?.slice(1)||added;
 const airport=/aeropuerto|airport/i.test(c.n||c.en);
 const text=airport?['Un recorrido por los alrededores del aeropuerto y los monumentos que cuentan parte de la historia de Cozumel.','Explore the area around the airport and discover monuments that tell part of Cozumel’s story.']:PAMTX4[c.id]||PAMTX[c.id]||origen?.slice(4)||[];
 const tip=consejos38[c.id]||(airport?['Busca los detalles de las esculturas y pregúntame por su historia.','Look closely at the sculptures and ask me about their history.']:[]);
 const o={...c},fallback={n:base?.n||origen?.[1]||c.en,en:base?.en||origen?.[2]||(airport?'Airport and historic monuments':c.n),d:text[0]||base?.d,de:text[1]||base?.de,tp:tip[0]||base?.tp,tpe:tip[1]||base?.tpe};
 for(const [k,v] of Object.entries(fallback))if(!o[k]?.trim()&&v)o[k]=v;
 if(!o.d)o.d='En '+o.n+' tendrás tiempo para conocer el lugar a tu ritmo y descubrir otra faceta de Cozumel.';
 if(!o.de)o.de='Take some time to explore '+o.en+' at your own pace and discover another side of Cozumel.';
 if(!o.tp)o.tp='Pregúntame qué podemos descubrir aquí en los '+(o.m||DUR)+' minutos de tu visita.';
 if(!o.tpe)o.tpe='Ask me what we can explore here during your '+(o.m||DUR)+'-minute visit.';
 return o
}
function marca38(t){
 return t&&jeep(t)?firma40():'<div class="marca38">'+cmLogo+'<small>Tour Guide</small></div>'
}
function referencia38(t){
 if(!isJ(t))return '';
 const j=jd(t);
 return `<button type="button" class="btn ghost referido34" data-a="sheet" data-s="referido" aria-haspopup="dialog">🤝 Referido · ${esc(guiaDe(t)||'Por confirmar')} · ${j.cobrada?'Cobrado':'Pendiente'}</button>`
}
function contenidoReferido34(t){
 const j=jd(t);
 return `<p class="c">🤝 ${esc(guiaDe(t)||'Por confirmar')} · ${j.cobrada?'Cobrado':'Pendiente'}</p>
 ${btnCM('reasignar38','Cambiar guía')}${jrcDay(t)}
 <p class="m">${j.fecha?'Cobrado el '+esc(j.fecha):''}</p>
 ${(t.cambiosGuia||[]).map(x=>`<small>${esc(x.fecha+' · '+x.nombre)}</small>`).join('<br>')}`
}
A.reasignar38=()=>{
 const t=sel();
 modalCM('Asignar guía',selCM('guia','Guía',[['','Por confirmar'],...guias38().filter(x=>x.activo&&!x.yo).map(x=>[x.id,x.n])],t.guiaId),v=>{
  const tmp={...t,guiaId:v.guia};if(actividades.incompatibles(tmp).length)return 'Hay actividades no disponibles para este guía. Revisa Paradas.';if(!preparar38(tmp))return 'Comprueba el horario';
  t.guiaId=tmp.guiaId;t.guiaNombre=tmp.guiaNombre;(t.cambiosGuia??=[]).push({fecha:today(),nombre:t.guiaNombre||'Por confirmar'})
 });return false
};
