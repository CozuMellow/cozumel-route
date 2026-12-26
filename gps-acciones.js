// Contrato compartido entre el panel y el Service Worker. No modifica tours.
const gpsAcciones=(()=>{
 const ttl=10*60*1000, cuentaOk=c=>typeof c==='string'&&/^[a-f0-9]{64}$/.test(c);
 const valida=(q,now=Date.now())=>!!q&&cuentaOk(q.cuenta)&&typeof q.tid==='string'&&q.tid.length>0&&q.tid.length<=150&&
  Number.isSafeInteger(q.j)&&q.j>=0&&['at','done','fin'].includes(q.tipo)&&
  Number.isSafeInteger(q.inicio)&&q.inicio>0&&Number.isSafeInteger(q.tramo)&&q.tramo>0&&
  typeof q.destino==='string'&&q.destino.length<=500&&Number.isSafeInteger(q.fecha)&&q.fecha<=now&&now-q.fecha<=ttl;
 const clave=q=>JSON.stringify([q.cuenta,q.tid,q.inicio,q.j,q.tramo,q.tipo,q.destino,q.fecha]);
 const cache='cozumellow:gps-acciones:v1';
 const llave=(raiz,cuenta)=>new URL('.gps-pendiente/'+cuenta,raiz).href;
 async function guardar(raiz,q){
  if(!valida(q))return false;
  const c=await caches.open(cache);
  await c.put(llave(raiz,q.cuenta),new Response(JSON.stringify(q)));
  return true
 }
 async function leer(raiz,cuenta){
  if(!cuentaOk(cuenta))return null;
  const c=await caches.open(cache),r=await c.match(llave(raiz,cuenta));
  if(!r)return null;
  const q=await r.json();
  return valida(q)&&q.cuenta===cuenta?q:null
 }
 async function quitar(raiz,q){
  if(!cuentaOk(q?.cuenta))return;
  const c=await caches.open(cache),k=llave(raiz,q.cuenta),r=await c.match(k);
  if(r&&clave(await r.json())===clave(q))await c.delete(k)
 }
 function esPanel(url,raiz){
  const u=new URL(url),r=new URL(raiz);
  return u.origin===r.origin&&(u.pathname===r.pathname||u.pathname===new URL('index.html',r).pathname)&&!u.search&&!u.hash
 }
 return {valida,clave,guardar,leer,quitar,esPanel,cuentaOk}
})();
