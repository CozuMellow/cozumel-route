// Arranque común de producción. Las dependencias inyectadas permiten probarlo con el emulador sin importar config.js real.
import {crearFirebaseCompat} from './firebase-compat.mjs';
export async function arrancarFirebase({firebaseConfig,ownerUid,appSdk,authSdk,sdk,conectarEmuladores,loginPrueba,transportAvisos,storage=localStorage}){
 const $=id=>document.getElementById(id),status=$('status');
 const show=msg=>{status.hidden=false;status.replaceChildren();const h=document.createElement('p');h.textContent=msg;status.append(h)};
 const button=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=text;b.onclick=fn;status.append(b);return b};
 if(!firebaseConfig?.apiKey||!firebaseConfig.projectId){show('Falta configurar Firebase.');return}
 const q=new URLSearchParams(location.search),clave=q.get('t'),cliente=q.has('t');
 if(cliente&&!/^[A-Za-z0-9_-]{1,63}$/.test(clave||'')){show('Liga no disponible · Tour link unavailable');return}
 const app=cliente?appSdk.initializeApp(firebaseConfig,'cliente-publico'):appSdk.initializeApp(firebaseConfig);
 const auth=authSdk.getAuth(app);
 if(cliente)await authSdk.setPersistence(auth,authSdk.inMemoryPersistence);
 // No compartir la caché administrativa con el acceso público.
 const db=sdk.initializeFirestore(app,{localCache:cliente?sdk.memoryLocalCache():sdk.persistentLocalCache({tabManager:sdk.persistentMultipleTabManager()})});
 if(conectarEmuladores)await conectarEmuladores({db,auth});
 const abort=new AbortController();let api,uidActual,closing=false,stopApi;
 const close=()=>{if(closing)return;closing=true;stopApi?.();abort.abort();location.reload()};
 const logout=async()=>{closing=true;stopApi?.();abort.abort();try{await authSdk.signOut(auth)}finally{location.reload()}};
 const accountScope=async uid=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(firebaseConfig.projectId+':'+uid))),v=>v.toString(16).padStart(2,'0')).join('');
 async function open(mode,uid=null){
  const scope=uid?await accountScope(uid):null;
  if(mode==='owner'&&auth.currentUser?.uid!==uid)return;
  const lockKey='cm-firebase:'+firebaseConfig.projectId+':'+(uid||clave);
  api=crearFirebaseCompat({sdk,db,modo:mode,uid,ownerUid,authUid:()=>auth.currentUser?.uid||null,clave,ownerScope:scope,storage,lock:fn=>navigator.locks?navigator.locks.request(lockKey,fn):fn(),syncLock:fn=>navigator.locks?navigator.locks.request(lockKey+':sync',fn):fn(),online:()=>navigator.onLine,estado:s=>{document.documentElement.dataset.firebaseEstado=s}});
  stopApi=api.signOut.bind(api);api.signOut=logout;
  api.cerrarSesion=logout;api.serviciosProduccion=!conectarEmuladores;
  if(mode==='client'&&(!conectarEmuladores||transportAvisos))api.avisoCliente=async body=>{if(closing||body?.tour!==clave)throw Error('Liga distinta');if(transportAvisos&&conectarEmuladores)return transportAvisos(body);const r=await fetch(ENVIADOR+'/cliente/v1',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Avisos no disponibles');const data=await r.json();if(data?.ok!==true||closing)throw Error('Avisos no confirmados');return data};
  const retry=()=>{if(!closing&&navigator.onLine&&!document.hidden)api.flush().catch(()=>{})};
  addEventListener('online',retry,{signal:abort.signal});addEventListener('focus',retry,{signal:abort.signal});document.addEventListener('visibilitychange',retry,{signal:abort.signal});addEventListener('storage',e=>{if(e.key?.startsWith('cm-firebase-compat:v1:'))retry()},{signal:abort.signal});
  status.hidden=true;status.replaceChildren();window.__tc({mode,clave,api});if(mode==='owner'){llegadasGPS.iniciar();retry()}
  // Solo la prueba local recibe las referencias para comprobar los documentos creados.
  if(conectarEmuladores)return {app,db,auth,api,mode};
 }
 if(cliente){if(auth.currentUser)await authSdk.signOut(auth);return open('client')}
 function login(msg='Entra con tu cuenta de Google para ver tu panel de tours.'){
  show(msg);const b=button('Entrar con Google',async()=>{b.disabled=true;try{
   if(loginPrueba&&conectarEmuladores){await loginPrueba(auth);return}
   const p=new authSdk.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await authSdk.signInWithPopup(auth,p)}catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment','auth/cancelled-popup-request'].includes(e.code))await authSdk.signInWithRedirect(auth,p);else throw e}
  }catch(e){login('No se pudo entrar. '+(e.code||'Reintenta'))}finally{b.disabled=false}})
 }
 authSdk.getRedirectResult(auth).catch(()=>{});
 return new Promise(resolve=>authSdk.onAuthStateChanged(auth,async u=>{
  if(uidActual){if(u?.uid!==uidActual)close();return}
  if(!u){login();return}
  if(!ownerUid||u.uid!==ownerUid){show('Esta cuenta no tiene acceso al panel.'+(u.email?' Cuenta activa: '+u.email:''));button('Cerrar sesión y elegir otra cuenta',logout);return}
  uidActual=u.uid;try{resolve(await open('owner',u.uid))}catch(e){show('No fue posible iniciar el panel. Reintenta con conexión.');console.error(e)}
 }));
}
