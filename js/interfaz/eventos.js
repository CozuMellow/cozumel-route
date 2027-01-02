// Delegación de clics y cambios de formularios.
document.addEventListener('click',e=>{const pl=e.target.closest('.pinmap[data-pl]');if(pl&&LD){const sv=pl.querySelector('svg');if(sv&&sv.getScreenCTM){const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse()),g=RT.px2gps(q.x,q.y);if(g[0]>20.25&&g[0]<20.62&&g[1]>-87.05&&g[1]<-86.7){moverPin9(g);render()}}return}
  if(e.target.closest('.rosa41')){A.rumbo41();return}
  if(e.target.closest('#fullmap [data-a="centrar40"]')){FZ.seguir=!FZ.seguir;if(FZ.seguir){FZ.manual=0;norte41.detener();centrar40()}relojRuta(document);return}
  if(e.target.closest('.camino[data-plegado=listo]')&&!e.target.closest('[data-a]')){A.volverMapa41();return}
  if(e.target.closest('.mapc .movil40')){info40();return}
  const zb=e.target.closest('#fullmap [data-z]');if(zb){const el=document.getElementById('fullmap'),z=zb.dataset.z;if(z==='x'){cierraFull();syncHist();return}if(z==='0'){FZ.manual=0;FZ.seguir=false;norte41.detener();fzSet(FZ.v0,true);return}fzZoom(z==='+'?1.6:1/1.6);return}
  const fc=e.target.closest('#fullmap [data-fz],#fullmap [data-fzs]');if(fc&&FZ&&FZ.it){const n=FZ.it.length;fzSel(fc.dataset.fz!=null?+fc.dataset.fz:FZ.sel<0?(+fc.dataset.fzs>0?0:n-1):(FZ.sel+ +fc.dataset.fzs+n)%n);return}
  if(e.target.closest('#fullmap'))return;
  const mc=e.target.closest('.mapc')||e.target.closest('.cmh')?.closest('.cmapa')?.querySelector('.mapc');if(mc&&!mc.classList.contains('pinmap')&&!e.target.closest('[data-a]')){const sv=mc.querySelector('svg');if(sv){mapaFull(sv.dataset.mid);const pin=e.target.closest('[data-parada]');if(pin&&FZ?.it)fzSel(+pin.dataset.parada);return}}
  const pm=e.target.closest('.pinmap');if(pm&&PK){const sv=pm.querySelector('svg');if(sv&&sv.getScreenCTM){const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse()),g=RT.px2gps(q.x,q.y);if(g[0]>20.25&&g[0]<20.62&&g[1]>-87.05&&g[1]<-86.7){PK.g=g;PK.msg='✓ Pin puesto';PK.ok=true;render()}}return}
  const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='clp'){pestanas.ir(+b.dataset.i);return}if(A[b.dataset.a](b.dataset)===false)return;save();render()});
document.addEventListener('change',e=>{if(e.target.dataset.d!=='date'||!draft)return;const antes=draft.arr&&draft.ship;if(antes&&BARCOS&&typeof BARCOS==='object')ponBarco(draft,delDia(draft.date).some(x=>x[0]===draft.ship)?draft.ship:'');render()});
document.addEventListener('input',e=>{const d=e.target.dataset,v=e.target.value;
  if(d.p&&PK){PK[d.p]=v;return}
  if(d.d==='ind'&&draft){draft.ind=v;if(e.target.classList.contains('crece'))crece(e.target);return}
  if(d.e==='ind'){const t=sel();if(t){t.ind=v;save()}if(e.target.classList.contains('crece'))crece(e.target);return}
  if(e.target.classList.contains('crece'))crece(e.target);
  if(d.d==='barco'){ponBarco(draft,v);render();return}
  if(d.e==='barco'){ponBarco(sel(),v);save();render();return}
  {const kk=d.d||d.e;if(kk&&/^(enc|fin)(Liga|N)$/.test(kk)){const o=d.d?draft:sel(),w=kk.slice(0,3);
    if(/Liga$/.test(kk)){GV[(d.d?'d':'e')+w+'t']=v;const g=leeGPS(v);if(g){o[w+'G']=g;if(w==='enc'&&!isLive(o))RT.ordena(o);if(d.e)save();repinta();const h=document.getElementById('gh-'+(d.d?'d':'e')+w);if(h)h.textContent='✓ Ubicación guardada: '+g[0]+', '+g[1];toast('✓ Ubicación leída')}}
    else{o[kk]=v;if(kk==='encN')encMeet(o);if(d.e)save()}return}}
  if(d.d){if(d.d==='guiaId'){draft.guiaId=v;render();return}if(d.d==='plataforma'){draft.plataforma=v;draft.civ=v==='Civitatis';render();return}if(d.d==='meet'){draft.meet[draft.lang]=v;draft.meetAuto=false}else if(d.d==='a')draft.a=Math.max(1,num(v));else if(d.d==='n')draft.n=Math.max(0,num(v));else draft[d.d]=v;return}
  if(d.lg){LD[d.lg]=v;if(d.lg==='liga'){const g=leeGPS(v),h=document.getElementById('ligahint');if(g){moverPin9(g);LD.liga=v;delete LD.centro9;LD.z='aqui';const marco=document.querySelector('.pinmap[data-pl]');if(marco){const aux=document.createElement('div');aux.innerHTML=ubicacionLugar(LD);const mapa=aux.querySelector('.pinmap');marco.nextElementSibling.replaceWith(mapa.nextElementSibling);marco.replaceWith(mapa)}const control=document.getElementById('controlGPS');if(control)control.innerHTML=actividades.controlGPS(LD);if(h)h.textContent='Pulsa Guardar lugar para confirmar'}else if(h&&v.trim())h.textContent='⚠️ No pude leer esa liga. Las ligas cortas (maps.app.goo.gl) no se pueden leer. En Google Maps deja presionado el lugar: arriba salen las coordenadas; tócalas para copiarlas y pégalas aquí.'}return}
  if(d.sen!==undefined){draft.stops[+d.sen].en=v;return}
  if(d.c){const t=tour(V.id);t.reporte=0;if(d.c.startsWith('saldo'))(t.tareas??={}).efectivo=0;t.cierre[d.c]=v;if(d.c==='estM')delete tour(V.id).cierre.estN;save()}
  if(d.e){const t=sel();if(d.e==='meet')t.meet=Object.assign({},t.meet,{[t.lang]:v});else t[d.e]=v;save()}
  if(d.j){jd(d.j==='draft'?draft:sel()).com=v;if(d.j==='sel')save();return}
  if(d.me){(S.datos=S.datos||{})[d.me]=d.me==='sabado'&&!v?'off':v;save()}
  if(d.pr){S.precios[d.pr]=v;save()}
  if(d.bot){S.precios.botellas[+d.bot].p=v;save()}
});
