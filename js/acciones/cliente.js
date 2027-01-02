// Comparte el envío en curso entre pulsaciones y conserva el resultado ante un doble toque.
const enviosChat=new Map(),firmasEnCola=new Map();
const enColaChat=en=>en?'Saved on this device. Pending confirmation.':'Guardado en este equipo. Pendiente de confirmación.';
function enviarChat(canal,de,txt,firmante,aviso=false){
  const key=JSON.stringify([canal,de,txt,!!firmante,aviso]);
  if(enviosChat.has(key))return enviosChat.get(key);
  const envio=Promise.resolve().then(async()=>{
    // La firma lleva un identificador aleatorio. Consultar la firma original antes de repetir.
    let pendiente=txt;
    if(firmante){
      for(const [k,firma] of firmasEnCola){
        if(!API.msgPendiente?.(firma.canal,'c',firma.mensaje))firmasEnCola.delete(k);
      }
      if(firmasEnCola.has(key))return false;
      pendiente=await firmar38(firmante,canal,txt)
    }else if(API.msgPendiente?.(canal,de,txt))return false;
    const ok=await API.sendMsg(canal,de,pendiente,aviso);
    if(firmante&&ok===false)firmasEnCola.set(key,{canal,mensaje:pendiente});
    return ok
  });
  enviosChat.set(key,envio);
  envio.then(()=>setTimeout(()=>enviosChat.delete(key),1500),()=>enviosChat.delete(key));
  return envio
}
// El formulario permanece abierto con su texto si el mensaje no se pudo guardar.
function enviarChatEquipo(dialogo,canal,de,txt,firmante){
  const campos=dialogo.querySelectorAll('textarea,select,button.btn');
  campos.forEach(x=>x.disabled=true);
  enviarChat(canal,de,txt,firmante).then(ok=>{
    dialogo.close();
    toast(ok===false?enColaChat(false):'✓ Mensaje enviado')
  },()=>{
    campos.forEach(x=>x.disabled=false);
    dialogo.querySelector('[role=alert]').textContent='No se guardó el mensaje. Intenta de nuevo.'
  });
  return 'Enviando…'
}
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
  say:d=>{
    const el=document.querySelector('#say'),cliente=V.v==='cliente',t=cliente?tour(V.id):sel();
    if(!el||!t)return false;
    const original=el.value,txt=original.trim(),key=el.dataset.chatkey,en=cliente&&(clLang||t.lang)==='en';
    if(!txt||txt.length>1000)return false;
    if(V.own){toast(en?'Preview · message not sent':'Vista previa · no se envió');return false}
    draftChat[key]=original;
    el.focus();
    enviarChat(canal38(t),d.de,txt).then(ok=>{
      // No borrar un borrador que se haya modificado mientras se enviaba.
      if(draftChat[key]===original)draftChat[key]='';
      const x=document.querySelector('#say');
      if(x?.dataset.chatkey===key&&x.value===original){x.value='';growCM(x)}
      toast(ok===false?enColaChat(en):en?'✓ Message sent':'✓ Mensaje enviado')
    },()=>toast(en?'Message not saved. Try again.':'No se guardó el mensaje. Intenta de nuevo.'));
    return false
  },
  aviso:d=>{
    const t=sel(),texto=d.t?.trim();
    if(!t||!texto)return false;
    sheet=null;
    enviarChat(canal38(t),'f',texto,null,true).then(ok=>{
      toast(ok===false?enColaChat(false):'Aviso en el chat · Consulta la entrega ahí')
    },()=>toast('No se pudo guardar el aviso. Intenta de nuevo.'))
  },
  enviar:()=>{enviarLiga(sel());return false},
  qrbig:()=>{V={v:'qr',id:sel().id};sheet=null},
  cerrar:()=>{const t=sel();if(armed!=='liga'+t.id){armed='liga'+t.id;setTimeout(()=>armed=0,4000);toast('Toca otra vez para cerrar la liga');return false}armed=0;t.cerrada=true},
  reabrir:()=>{delete sel().cerrada},
  after:()=>{V.after=!V.after},
  quitar:()=>{quitar=true},
  noquitar:()=>{quitar=false},
  wa:()=>{const t=tour(V.id),en=(clLang||t.lang)==='en';open(waHref(en?'Hi Fernando!':'¡Hola Fernando!'),'_blank','noopener');return false},
  copyMsg:()=>{
    const t=sel();
    if(!t||CLIENTE||window.cmLocal||closedCM(t))return false;
    copiar(ligaMsg(t)).then(()=>toast('✓ Mensaje completo copiado'),()=>{
      const detalle=document.querySelector('[data-mensaje-liga]');
      if(!detalle||sel()?.id!==t.id)return;
      detalle.open=true;
      detalle.scrollIntoView({block:'nearest'});
      toast('Mantén presionado el mensaje para copiarlo')
    });
    return false
  },
  copy:()=>{const l=ligaDe(sel());copiar(l).then(()=>toast('✓ Liga copiada'),()=>toast('Mantén presionada la liga para copiarla'));return false},
};
