// Suscripciones a la liga y al chat del cliente.
function pintaCerrada(){ubicacion.actualizar();
  pestanas.limpiar();
  const lang=clLang||tourLang(V.id);clLang=lang;
  const a=app();
  a.className='cli cm-farewell cm-expired';
  a.innerHTML=cmCabecera(lang==='en',false)+cmCaducada(lang==='en')+(quitar?quitarHTML(lang==='en'):'');
  document.documentElement.lang=lang;temporada42();alinearResena34()
}
function cliente(clave){
  CLIENTE=true;S={tours:[],datos:{},day:today()};
  escucharTema42();
  let chat=[],directos=[],extras=[],privSala,canal='',ped=[];
  function juntar(){chat=directos.concat(extras).sort((a,b)=>a.t-b.t);if(S.tours[0]){S.tours[0].chat=chat;repinta()}}
  // Escuchar mensajes solo mientras exista una conversación visible.
  let pararDirecto,turnoChat=0;
  function chatActivo(activo){
    if(!activo){
      turnoChat++;pararDirecto?.();pararDirecto=null;
      escucha(null);directos=[];extras=[];chat=[];return;
    }
    if(pararDirecto)return;
    const turno=++turnoChat;
    pararDirecto=API.watchChat(clave,l=>{
      if(turno===turnoChat){directos=l;juntar()}
    },()=>{if(turno===turnoChat)pararDirecto=null});
  }
  function escucha(sala){
    if((sala?.id||'')===canal)return;
    privSala?.();extras=[];canal=sala?.id||'';chat=directos.slice();
    if(sala)privSala=API.watchChat(canal,async l=>{const ms=await mensajes38(l,sala);if(canal===sala.id){extras=ms;juntar()}},()=>{})
  }try{ped=JSON.parse(localStorage.getItem('cm_ped_'+clave))||[]}catch(e){}
  clLang=tourLang(clave);memories=null;fin46=null;stopMemory?.();stopMemory=null;stopFin46?.();stopFin46=null;
  const cerradaYa=()=>{
    chatActivo(false);S.tours=[];S.datos={};chat=[];sheet=null;quitar=false;clPage=0;
    V={v:'cliente',id:clave,expirada:true};
    clearTimeout(fzT);cierraFull();document.querySelectorAll('.capver').forEach(el=>el.remove());
    lastHTML='';lastV='';pintaCerrada();scrollTo(0,0);if(API.pedir&&(!stopMemory||!stopFin46))watchMemory(clave)
  };
  API.watchPub(clave,o=>{
    if(clave.endsWith("_fin")||clave===claveTema42||!o||!o.t||o.t.equipo38||o.t.canalGPS||clave.startsWith("gps40_")||clave.startsWith('chat_')||clave.endsWith("_mem")||o.activo===false||o.t.cerrada||(o.t.vence&&Date.now()>o.t.vence))return cerradaYa();
    if(V.expirada){V={v:'cliente',id:clave};app().classList.remove('cm-expired')}
    if(document.documentElement.lang!==clLang)setAppLang(clLang);
    const activo=!cerrada(o.t);
    chatActivo(activo);
    if(activo)escucha(o.t.sala38);
    const t=Object.assign({stops:[]},o.t,{id:clave,chat,pedidos:ped});
    if(cerrada(t)){
      if(API.pedir&&!memories&&!stopMemory)watchMemory(clave);
      if(fmAbierto()){clearTimeout(fzT);cierraFull()}
      document.querySelectorAll('.capver').forEach(el=>el.remove())
    }
    t.sugeridas=t.porTour?o.sug||[]:[];if(API.pedir)abrirChatCM(t);S.tours=[t];S.datos={wa:o.wa,mail:o.mail};const L=Object.assign({},CAT,o.lug||{});setCat(Object.values(L).map(c=>Object.assign({},c,{sug:(o.sug||[]).includes(c.id)})));
    if(V.v!=='cliente'){V={v:'cliente',id:clave};try{clPage=[1,2].find(i=>i===+localStorage.getItem('tc-pag:'+clave))||0;const b=localStorage.getItem('tc-barco:'+clave);if(b!=null&&[-1,0,1].includes(+b))miBarco=+b}catch(e){}}
    const renovarMapa=fmAbierto()&&FZ?.R&&!cerrada(t)&&(FZ.R!==RT.ruta(t)||!!FZ.o.vehiculo!==!!(isLive(t)||ubicacion.canal(t)));
    repinta();
    if(renovarMapa){
      const mapa=document.querySelector('[data-tm="mapa"] svg[data-mid]');
      if(mapa)mapaFull(mapa.dataset.mid);else cierraFull();
    }
    precarga(Object.keys(o.lug||{}));
  },cerradaYa);

}
