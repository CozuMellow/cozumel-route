// Vista del cliente, calificación, mensajes y enlaces.
const accionesCliente = {
  rate:d=>{const t=tourVoto46(),n=+d.n;if(!t||califDe(t))return false;const x=document.querySelector('#mejora');if(x)V.mej=x.value;V.rsel=V.rsel===n?0:n},
  rsend:()=>{enviarVoto46();return false},

  cliente:()=>{quitar=false;const t=sel();V={v:'cliente',id:t.id,own:1};sheet=null;clPage=0;miBarco=null;barcoAbre=false;clLang=null},
  mbab:()=>{barcoAbre=!barcoAbre},
  mbar:d=>{miBarco=+d.h;barcoAbre=false;if(!V.own)try{localStorage.setItem('tc-barco:'+V.id,d.h)}catch(e){}},
  clp:d=>{clPage=+d.i;if(!V.own)try{localStorage.setItem('tc-pag:'+V.id,d.i)}catch(e){}},
  lang:()=>{
    clLang=(clLang||tour(V.id)?.lang)==='en'?'es':'en';
    if(CLIENTE){
      try{localStorage.setItem('tc-lang:'+V.id,clLang)}catch(e){}
      setAppLang(clLang)
    }
  },
  install:()=>{const en=(clLang||(tour(V.id)||{}).lang)==='en';if(window.__bip){window.__bip.prompt();window.__bip.userChoice.finally(()=>{window.__bip=null})}else toast(/iPhone|iPad/i.test(navigator.userAgent)?(en?'Tap Share ⬆️ and then “Add to Home Screen”':'Toca Compartir ⬆️ y luego “Agregar a inicio”'):(en?'Open the ⋮ menu and tap “Install app”':'Abre el menú ⋮ y toca “Instalar app”'));return false},

  ask:d=>{const t=tour(V.id);if(V.own||!(t.sugeridas||[]).includes(d.id)||t.pedidos.includes(d.id))return false;if(CAT[d.id]&&costoAgregar(t,CAT[d.id])>cupoDe(t)){toast((clLang||t.lang)==='en'?'There isn’t enough time for this stop.':'No hay tiempo suficiente para esta parada.');return false}t.pedidos.push(d.id);if(!V.own){try{localStorage.setItem('cm_ped_'+t.clave,JSON.stringify(t.pedidos))}catch(e){}API.pedir(t.clave,d.id).catch(()=>toast(V.v==='cliente'&&(clLang||t.lang)==='en'?'Could not send':'No se pudo enviar'))}},
  say:d=>{  const el=document.querySelector('#say'),txt=el.value.trim(),key=el.dataset.chatkey;  if(!txt||txt.length>1000)return false;  const t=V.v==='cliente'?tour(V.id):sel();  if(V.own){toast('Vista previa · no se envió');return false}  draftChat[key]='';el.value='';growCM(el);el.focus();  API.sendMsg(canal38(t),d.de,txt).catch(()=>{  draftChat[key]=txt+(draftChat[key]?'\n'+draftChat[key]:'');  const x=document.querySelector('#say');if(x?.dataset.chatkey===key){x.value=draftChat[key];growCM(x)}  toast(CLIENTE&&clLang==='en'?'Could not send':'No se pudo enviar')});return false},
  aviso:d=>{const t=sel();API.sendMsg(canal38(t),'f',d.t).catch(()=>toast('No se pudo enviar'));sheet=null;toast('✓ Aviso enviado al chat')},
  enviar:()=>{enviarLiga(sel());return false},
  qrbig:()=>{V={v:'qr',id:sel().id};sheet=null},
  cerrar:()=>{const t=sel();if(armed!=='liga'+t.id){armed='liga'+t.id;setTimeout(()=>armed=0,4000);toast('Toca otra vez para cerrar la liga');return false}armed=0;t.cerrada=true},
  reabrir:()=>{delete sel().cerrada},
  after:()=>{V.after=!V.after},
  quitar:()=>{quitar=true},
  noquitar:()=>{quitar=false},
  wa:()=>{const t=tour(V.id),en=(clLang||t.lang)==='en';open(waHref(en?'Hi Fernando!':'¡Hola Fernando!'),'_blank','noopener');return false},
  copy:()=>{const l=ligaDe(sel());copiar(l).then(()=>toast('✓ Liga copiada'),()=>toast('Mantén presionada la liga para copiarla'));return false},
};
