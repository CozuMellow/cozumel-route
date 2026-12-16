const fragmento=location.hash.match(/^#equipo=([\w-]{48})$/);
const hashInicial38=location.hash;
addEventListener("hashchange",()=>{if(location.hash!==hashInicial38&&(fragmento||location.hash.startsWith("#equipo=")))location.reload()});
if(!fragmento)await import('./firebase.js?v=lista1');
else{
 const {firebaseConfig}=await import('./config.js?v=19f27de');
 const {initializeApp}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
 const {getFirestore,doc,getDoc,collection,addDoc,onSnapshot,serverTimestamp}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
 const db=getFirestore(initializeApp(firebaseConfig,'asignaciones'));
 const chat=k=>collection(db,'chats',k,'msgs');
 await portal38({
  vigilar:(key,cb,err)=>onSnapshot(doc(db,'publico',key),{includeMetadataChanges:true},s=>{
   if(!s.metadata.fromCache)cb(s.data()?.activo?s.data().t:null)
  },err),
  watchChat:(k,cb,err)=>onSnapshot(chat(k),s=>cb(s.docs.map(d=>({...d.data(),id:d.id,t:d.data().t?.toMillis()||Date.now()})).sort((a,b)=>a.t-b.t)),err),
  sendMsg:(k,de,txt)=>addDoc(chat(k),{de,txt,t:serverTimestamp()}),
  getFoto:async id=>(await getDoc(doc(db,'fotos',id))).data()?.d||''
 },fragmento[1])
}
