export async function arrancarPortal({firebaseConfig,appSdk,sdk,token,conectarEmulador}){
 const {initializeApp}=appSdk;
 const {getFirestore,doc,getDoc,collection,addDoc,onSnapshot,serverTimestamp}=sdk;
 const db=getFirestore(initializeApp(firebaseConfig,'asignaciones'));
 conectarEmulador?.(db);
 const chat=k=>collection(db,'chats',k,'msgs');
 await portal38({
  vigilar:(key,cb,err)=>onSnapshot(doc(db,'publico',key),{includeMetadataChanges:true},s=>{
   if(!s.metadata.fromCache)cb(s.data()?.activo?s.data().t:null)
  },err),
  watchChat:(k,cb,err)=>onSnapshot(chat(k),s=>cb(s.docs.map(d=>({...d.data(),id:d.id,t:d.data().t?.toMillis()||Date.now()})).sort((a,b)=>a.t-b.t)),err),
  sendMsg:async(k,de,txt)=>{await addDoc(chat(k),{de,txt,t:serverTimestamp()});return true},
  getFoto:async id=>(await getDoc(doc(db,'fotos',id))).data()?.d||''
 },token);
 return db;
}
