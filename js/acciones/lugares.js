// Catálogo, fotos de lugares y punto de encuentro.
const accionesLugares = {
  lugedit:d=>{LD=Object.assign({},limpio(CAT[d.id]),{volver:V.v==='miruta'?'miruta':'lugares'});V={v:'lugar'}},
  lugnuevo:()=>{LD={id:'u'+uid(),e:'📍',n:'',en:'',m:60,d:'',de:'',tp:'',tpe:'',f:'',sug:false,esNuevo:true,volver:V.v};V={v:'lugar'};sheet=null},

  enc:d=>{const o=d.k==='e'?sel():draft;o.enc=o.enc===d.v?'':d.v;if(o.enc)encMeet(o);if(!isLive(o))RT.ordena(o)},
  fin:d=>{const o=d.k==='e'?sel():draft;o.fin=d.v},
  pk:d=>{pkAbre(d)},
  indab:d=>{GV['ind'+d.k]=1},

  dura:d=>{const o=d.k==='e'?sel():draft;o.hasta='';o.dura=d.v},
  pktab:d=>{PK.tab=d.v},
  pkhot:d=>{const g=hotG(d.n);PK.mode='pin';PK.n=d.n;PK.g=g;PK.txt='';PK.z='isla';PK.msg=g?'✓ Ubicación guardada. Confirma o mueve el pin.':'Pon el pin de este hotel en el mapa (solo esta vez; ya queda guardado).';PK.ok=!!g},
  pkotro:()=>{PK.mode='pin';PK.n='';PK.g=null;PK.txt='';PK.msg='';PK.z='isla'},
  pkback:()=>{PK.mode='lista'},
  pkz:d=>{PK.z=d.v},
  pkmismo:()=>{PK.mismo=!PK.mismo},
  pkbuscar:()=>{pkBuscar();return false},
  pkusar:()=>pkUsar(),

  luglink:()=>{LD.verLiga=!LD.verLiga},
  lugz:d=>{LD.z=d.v;delete LD.centro9},
  rancho9:()=>{moverPin9(RANCHO_ALEJANDRA.slice());delete LD.centro9;LD.z='aqui'},
  lugaqui:()=>{if(!navigator.geolocation){toast('Este teléfono no da la ubicación');return false}
    const ficha9=LD;navigator.geolocation.getCurrentPosition(q=>{if(!LD||LD!==ficha9)return;const g=[+q.coords.latitude.toFixed(7),+q.coords.longitude.toFixed(7)];if(g[0]>19&&g[0]<22&&g[1]>-88&&g[1]<-85){moverPin9(g);delete LD.centro9;LD.z='aqui';toast('Pulsa Guardar lugar para confirmar')}else toast('Estás fuera de Cozumel: usa la liga de Maps');render()},()=>toast('No pude ver tu ubicación. Activa el GPS y el permiso del navegador'),{enableHighAccuracy:true,timeout:15000});return false},
  elegirFoto47:()=>{document.getElementById("lugfoto")?.click();return false},
  crop:()=>{cmCrop(LD.nueva||fotoDe(LD.f),true);return false},
  sinfoto:()=>{LD.nueva='';LD.f='';delete LD.marco47},
  lugsave:()=>{if(!LD.n.trim()){toast('Escribe el nombre en español');return false}
    if(LD.liga&&LD.liga.trim()&&!leeGPS(LD.liga)){toast('No pude leer la liga de Maps: usa las coordenadas');return false}
    if(LD.guardando9)return false;
    const ficha=LD,{volver,esNuevo,nueva,liga,verLiga,z,centro9,pendiente9,guardando9,...o}=LD;
    if(liga?.trim())o.g=leeGPS(liga);
    const problema=actividades.validar(o);if(problema){toast(problema);return false}
    if(o.id==='tq')o.ranchoCoord1=true;
    o.m=Number(o.m);o.e=(o.e||'').trim()||'📍';
    if(!Number.isInteger(o.m)||o.m<5){toast('Usa minutos enteros, mínimo 5');return false}
    let foto;
    if(nueva){const id='p_'+uid();FOTOS[id]=nueva;o.f='fs:'+id;foto=()=>API.saveFoto(id,nueva)}
    const lista=LUG.some(c=>c.id===o.id)?LUG.map(c=>c.id===o.id?o:c):[...LUG,o];
    ficha.guardando9=true;
    const enviar=()=>API.saveLug(limpio(lista));
    const guardar=async()=>{
     try{
      if(foto)await foto();
      await enviar()
     }catch(err){ficha.guardando9=false;toast(err?.name==='QuotaExceededError'?'Sin espacio. No se guardaron los cambios':'No se guardó el lugar. Intenta de nuevo');return}
     setCat(lista);
     if(ficha===LD&&V.v==='lugar'){
      if(volver==='nuevo'&&draft&&esNuevo&&actividades.posible(draft,o))actividades.incluir(draft,o);
      V={v:volver};LD=null
     }
     save();render();toast('✓ Lugar guardado'+(o.g?' · '+o.g.join(', '):''))
    };
    guardar();return false},
  lugdel:()=>{if(LUG.some(c=>c.id!==LD.id&&c.secuencia?.some(p=>p.id===LD.id))){toast('Quita primero este lugar del recorrido vinculado');return false}if(armed!=='lug'+LD.id){armed='lug'+LD.id;setTimeout(()=>armed=0,4000);toast('Toca otra vez para quitarlo');return false}armed=0;setCat(LUG.filter(c=>c.id!==LD.id));guardaLugares();V={v:'lugares'};LD=null;toast('Lugar quitado')},
  mapaParadas33:()=>{document.querySelector(".mapaParadas33")?.scrollIntoView({block:"nearest"});return false},
  ficha:d=>{verFicha(d.id,V.v!=='equipo'&&(clLang||tour(V.id)?.lang)==='en');return false},
};
