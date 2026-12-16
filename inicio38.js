const fragmento=location.hash.match(/^#equipo=([\w-]{48})$/);
const hashInicial38=location.hash;
addEventListener("hashchange",()=>{if(location.hash!==hashInicial38&&(fragmento||location.hash.startsWith("#equipo=")))location.reload()});
if(!fragmento){
 const {getFirestore,query,collection,orderBy,limit,onSnapshot,deleteDoc,doc,getDocs,writeBatch,serverTimestamp,getDoc,runTransaction}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
 const arranca=window.__tc;
 window.__tc=x=>{
  const db=getFirestore(),gps=k=>/^gps40_[a-zA-Z0-9_-]{48}$/.test(k);
  const canal=k=>collection(db,'chats',k,'msgs');
  x.api.ultimasGPS=(k,cb,err)=>onSnapshot(query(canal(k),orderBy('t','desc'),limit(3)),s=>cb(s.docs.map(d=>({...d.data(),id:d.id,t:d.data().t?.toMillis()||Date.now()}))),err);
  const voto=k=>doc(db,'calificaciones',k);
  if(x.mode==='client'){
   x.api.calificar=(k,n,nota)=>{
    const b=writeBatch(db);
    b.set(voto(k),{n,t:serverTimestamp()});
    if(nota)b.set(doc(db,'comentariosTour',k),{nota,t:serverTimestamp()});
    return b.commit()
   };
   x.api.leerVoto=async k=>(await getDoc(voto(k))).data()?.n;
   x.api.verVoto=(k,cb)=>onSnapshot(voto(k),{includeMetadataChanges:true},s=>{
    if(!s.metadata.hasPendingWrites)cb(s.data()?.n)
   },()=>{if(fin46){fin46.soloEstrellas=true;if(V.rsel&&!V.rsending)render()}})
  }
  if(x.mode==='owner'){
   // Consume las solicitudes privadas por orden de llegada, sin sobrescribir votos.
   x.api.registrarPedido=(k,pid,n)=>runTransaction(db,async tx=>{
    const ref=voto(k),sol=doc(db,'pedidos',pid),fin=doc(db,'publico',k+'_fin');
    const [v,p,f]=await Promise.all([tx.get(ref),tx.get(sol),tx.get(fin)]);
    if(!p.exists()||!f.exists())return;
    const cierre=f.data(),pedido=p.data();
    if(pedido.clave!==k+'_fin'||pedido.id!=='estrellas'+n||pid!==pedido.clave+'_'+pedido.id)return;
    if(cierre.activo&&cierre.t?.finalizado&&!cierre.t.anterior&&!v.exists()){
     tx.set(ref,{n,t:pedido.t});
     tx.update(fin,{'t.anterior':n})
    }
    tx.delete(sol)
   });
   const observar=nombre=>cb=>onSnapshot(collection(db,nombre),q=>cb(q.docs.map(d=>({id:d.id,...d.data()}))),()=>toast('No se pudieron consultar las calificaciones'));
   x.api.verVotos=observar('calificaciones');x.api.verNotas=observar('comentariosTour');
   x.api.borrarVoto=k=>Promise.all([deleteDoc(voto(k)),deleteDoc(doc(db,'comentariosTour',k))]);
   x.api.purgarGPS=async k=>{
    if(!gps(k))return;
    const docs=await getDocs(canal(k));
    for(let i=0;i<docs.size;i+=400){
     const batch=writeBatch(db);
     docs.docs.slice(i,i+400).forEach(d=>batch.delete(d.ref));
     await batch.commit()
    }
   };
   const watch=x.api.watchAllChats;
   x.api.watchAllChats=(cb,err)=>{
    let previo;const limpiando=new Set();
    return watch(rows=>{
     const normal=[];
     for(const m of rows){
      if(!gps(m.clave)){normal.push(m);continue}
      if(m.t>Date.now()-180000||limpiando.has(m.id))continue;
      limpiando.add(m.id);
      deleteDoc(doc(canal(m.clave),m.id)).catch(()=>{}).finally(()=>limpiando.delete(m.id))
     }
     const firma=JSON.stringify(normal);
     if(firma!==previo){previo=firma;cb(normal)}
    },err)
   }
  }
  arranca(x)
 };
 await import('./firebase.js?v=lista38')
}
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
