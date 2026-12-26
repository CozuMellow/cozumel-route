// Índices locales y suscripciones del panel del guía.
// Cada escucha entrega un arreglo nuevo. Reutiliza el índice mientras no cambie.
const agruparPorLiga=()=>{
  let origen, grupos;
  return filas=>{
    if(origen!==filas){
      origen=filas;grupos=new Map();
      for(const fila of filas){
        if(!grupos.has(fila.clave))grupos.set(fila.clave,[]);
        grupos.get(fila.clave).push(fila);
      }
    }
    return grupos;
  };
};
const chatsPorLiga=agruparPorLiga(), pedidosPorLiga=agruparPorLiga();
function mezcla(){
  const chats=chatsPorLiga(CHATS), pedidos=pedidosPorLiga(PEDS);
  S.tours.forEach(t=>{if(!t.sala38&&!t.salasPasadas)t.chat=(chats.get(t.clave)||[]).slice();t.pedidos=(pedidos.get(t.clave)||[]).filter(p=>CAT[p.id]&&(t.sugeridas||[]).includes(p.id)&&!t.stops.some(s=>s.id===p.id)).map(p=>p.id)});
  if(S.tours.some(t=>t.sala38||t.salasPasadas))mezclarSalas38();
}
const sinPermiso=()=>{const s=document.querySelector('#status');s.hidden=false;s.innerHTML='<h2>No se pudieron leer tus datos</h2><p class="m">Revisa que las reglas de Firestore estén publicadas.</p>'};
function panel(){
  S={tours:[],precios:{mon:'MXN',entrada:'',bono:'',botellas:[{n:'Blanco',p:''},{n:'Reposado',p:''},{n:'Añejo',p:''}]},day:today()};
  let hayTours=false,hayExtra=false;
  let hayLug=false,catalogoGuardado=false;
  const migra=()=>{if(!hayLug||!hayExtra||(S.mig|0)>=4)return;const m0=S.mig|0;S.mig=4;
    // Las plantillas solo inicializan un catálogo nuevo, nunca reescriben uno recibido.
    if(catalogoGuardado)return;
    const l=LUG.map(c=>Object.assign({},c));
    if(m0<3){
    Object.entries(PAMTX).forEach(([id,[d,de]])=>{const c=l.find(x=>x.id===id);if(!c)return;if((c.d||'').length<d.length)c.d=d;if((c.de||'').length<de.length)c.de=de});
    PAMPAM.forEach(([id,e,n,en,m,d,de])=>{if(!l.some(x=>x.id===id))l.push({id,e,n,en,m,d,de,tp:'',tpe:'',f:'',sug:true})})}
    /* mig 4: El Cedral, textos de Cenote Jade y El Mirador (comida), Chula's costa oeste, iconos */
    Object.entries(PAMTX4).forEach(([id,[d,de]])=>{const c=l.find(x=>x.id===id);if(!c)return;if((c.d||'').length<d.length)c.d=d;if((c.de||'').length<de.length)c.de=de});
    Object.entries(PAM4).forEach(([id,[e,n,en,m,d,de]])=>{if(!l.some(x=>x.id===id))l.push({id,e,n,en,m,d,de,tp:'',tpe:'',f:'',sug:true})});
    const ch=l.find(x=>x.id==='ch');if(ch){ch.d=(ch.d||'').replace('ubicado en la costa este de Cozumel','ubicado en la costa oeste de Cozumel');ch.de=(ch.de||'').replace("located on Cozumel's eastern coast","located on Cozumel's western coast")}
    Object.entries(ICO4).forEach(([id,[a,b]])=>{const c=l.find(x=>x.id===id);if(c&&c.e===a)c.e=b});
    setCat(l.map(completar38));guardaLugares();save()};
  escucharTema42();
  const listo=()=>{if(!hayTours||!hayExtra||API.modoFirebaseCompat&&!hayLug)return;
    if(API.modoFirebaseCompat){const primera=!ready;ready=true;if(primera){for(const t of S.tours)bundlesCompat.set(t.id,JSON.stringify([sinLocal(t),pubDe(t)]));lastExtra=JSON.stringify(extra());queueMicrotask(gpsRecuperar)}mezcla();procesarVotos46();repinta();return}ready=true;queueMicrotask(gpsRecuperar);migra();if(JSON.stringify(extra())!==lastExtra)save();mezcla();S.tours.forEach(publicarFin46);procesarVotos46();repinta()};
  avisosVoto46();
  API.watchExtra(x=>{if(x){S.precios=x.precios||S.precios;S.datos=x.datos||{};S.resenas=x.resenas||[];S.hot=x.hoteles||[];S.mig=x.mig|0;lastExtra=JSON.stringify(extra())}hayExtra=true;listo()},sinPermiso);
  // Mis lugares
  const usa=(l,guardado=true)=>{catalogoGuardado=guardado;setCat(actividades.cargar(l.map(c=>guardado?{...c}:completar38(c))));hayLug=true;if(API.modoFirebaseCompat){listo();return}migra();if(ready){S.tours.forEach(publicar);publicarEquipo38();if(V.v!=='lugar'&&V.v!=='nuevo')repinta()}};
  let copiado=false;
  setTimeout(()=>precarga(),1500);
  API.watchLug(l=>{if(l){usa(l);precarga();return}if(API.modoFirebaseCompat){hayLug=true;listo();return}if(copiado)return;copiado=true;API.watchCat(r=>{if(r&&r.length)usa(r.map(c=>Object.assign({},c)),false);else{hayLug=true;migra()}},()=>{hayLug=true;migra()})},()=>{});
  API.watchPerfil(o=>{if(o){PERFIL=Object.assign({},PERFIL,o);if(ready){if(!API.modoFirebaseCompat)S.tours.forEach(publicar);repinta()}}},()=>{});
  API.watchTours(l=>{lastT={};l.forEach(t=>lastT[t.id]=JSON.stringify(t));S.tours=l.map(t=>Object.assign({stops:[],ventas:[],cierre:{},no:[],chat:[],pedidos:[]},t));if(API.modoFirebaseCompat&&ready){for(const t of S.tours)if(!API.tourPendiente(t.id))bundlesCompat.set(t.id,JSON.stringify([sinLocal(t),pubDe(t)]))}hayTours=true;listo()},sinPermiso);
  API.watchPush(o=>{PUSH=Object.assign({subs:[],off:[]},o||{});if(ready)repinta()},()=>{});
  if(puedeAvisos())navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription()).then(s=>{miSub=s?s.endpoint:'';if(ready)repinta()}).catch(()=>{});
  API.watchAllChats(l=>{CHATS=l;if(ready){mezcla();if(!API.modoFirebaseCompat)S.tours.forEach(publicarFin46);procesarVotos46();repinta()}},()=>{});
  API.watchPedidos(l=>{PEDS=l;if(ready){mezcla();procesarVotos46();repinta()}},()=>{});
}
