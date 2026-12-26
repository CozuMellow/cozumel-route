const fragmento=location.hash.match(/^#equipo=([\w-]{48})$/);
const hashInicial38=location.hash;
addEventListener("hashchange",()=>{if(location.hash!==hashInicial38&&(fragmento||location.hash.startsWith("#equipo=")))location.reload()});
if(!fragmento){await import('./firebase.js?v=prod-100-c2')}

else{
 const {firebaseConfig}=await import('./config.js?v=19f27de');
 const appSdk=await import('./vendor/firebase-app.js');
 const sdk=await import('./vendor/firebase-firestore.js');
 const {arrancarPortal}=await import('./portal-firebase.mjs');
 await arrancarPortal({firebaseConfig,appSdk,sdk,token:fragmento[1]});
}
