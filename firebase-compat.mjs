/* Firebase-compatible adapter; dependencies injected. No configuration, CDN, credentials or network bootstrap.
   Connection and identity are supplied by the verified application bootstrap. */
export function crearFirebaseCompat({sdk,db,modo,uid,ownerUid,authUid,clave,ownerScope,storage,lock=fn=>fn(),syncLock=fn=>fn(),online=()=>true,estado=()=>{},clock=()=>Date.now(),uuid=()=>crypto.randomUUID()}){
 let closed=false; const subscriptions=new Set();
 const listen=(...args)=>{if(closed)return ()=>{};const i=typeof args[1]==="function"?1:2,cb=args[i],err=args[i+1];args[i]=v=>{if(!closed)cb(v)};args[i+1]=e=>{if(!closed)err?.(e)};const unsub=sdk.onSnapshot(...args);subscriptions.add(unsub);return ()=>{subscriptions.delete(unsub);unsub()}};
 const owner=modo==='owner', valid=v=>typeof v==='string'&&v.length>0&&v.length<=180&&!v.includes('/')&&!['.','..'].includes(v);
 const guard=()=>{if(closed)throw Error("Sesión cerrada");if(owner&&(!uid||uid!==ownerUid||authUid()!==uid))throw Error('Cuenta distinta');if(!owner&&(!valid(clave)||modo!=='client'))throw Error('Liga inválida')};
 const privateOnly=()=>{guard();if(!owner)throw Error('Operación privada')};
 const doc=(...p)=>sdk.doc(db,...p), col=(...p)=>sdk.collection(db,...p);
 const canon=v=>v===undefined?'undefined':v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';
 const equal=(a,b)=>canon(a)===canon(b), clean=v=>JSON.parse(JSON.stringify(v));
 const row=s=>s.exists()?s.data():null;
 const key='cm-firebase-compat:v1:'+(owner?'owner:'+uid:'client:'+clave);
 const verified='cm-firebase-verified:v1:'+ownerScope+':'; const mark=(name,v)=>{if(ownerScope)try{storage.setItem(verified+name,JSON.stringify(v))}catch{}}; const marked=name=>{try{return ownerScope?JSON.parse(storage.getItem(verified+name)||'null'):null}catch{return null}};
 guard();
 const readQ=()=>JSON.parse(storage.getItem(key)||'{}');
 const putQ=q=>storage.setItem(key,JSON.stringify(q));
 const pending=(k)=>readQ()[k];
 const initial=new Map();let allTours=false,serial=Promise.resolve();
 let lastTours=[],toursCb;
 const overlay=rows=>{
  const out=new Map(rows.map(t=>[t.id,t]));
  for(const item of Object.values(readQ()))if(item.kind==='tour'){
   if(item.value===null)out.delete(item.id);else out.set(item.id,{...item.value,id:item.id})
  }
  return [...out.values()]
 };
 const notifyTours=metadata=>{if(toursCb)toursCb(overlay(lastTours),metadata)};
 const watchDoc=(path,cb,err,transform=v=>v)=>{guard();return listen(doc(...path),s=>{guard();cb(transform(row(s)))},err)};
 const list=(ref,cb,err,transform=d=>({...d.data(),id:d.id}))=>listen(ref,q=>{guard();cb(q.docs.map(transform))},err);
 const message=d=>{const x=d.data({serverTimestamps:'estimate'});return {id:d.id,clave:d.ref.parent.parent.id,de:x.de,txt:x.txt,t:x.t?.toMillis?.()??(Number(x.t)||0)}};
 const ordered=a=>a.sort((x,y)=>x.t-y.t||x.id.localeCompare(y.id));
 const validTourKey=k=>{if(!valid(k))throw Error('Clave inválida')};
 function clientCan(k){guard();validTourKey(k);if(owner)return; if(k!==clave&&k!==clave+'_fin'&&k!==clave+'_mem'&&!allowedChannels.has(k))throw Error('Canal no autorizado')}
 const allowedChannels=new Set(); const gpsKey=k=>/^gps40_[a-zA-Z0-9_-]{48}$/.test(k);
 function subscribePublic(k,cb,err){
  guard();validTourKey(k);
  // Auxiliary public channels are only accepted after reading the primary link.
  if(!owner&&k!==clave&&k!==clave+'_fin'&&k!==clave+'_mem'&&k!=='decoracion_global_v1'&&!allowedChannels.has(k))return ()=>{};
  return watchDoc(['publico',k],v=>{
   if(!owner&&k===clave){
    allowedChannels.clear();
    if(v?.activo&&(!v.t?.vence||v.t.vence>clock())&&!v.t?.cerrada){
     for(const c of [v.t?.sala38?.id,v.t?.gps40?.k])if(valid(c))allowedChannels.add(c)
    }
   }
   cb(v)
  },err)
 }
 // Los cambios del guía se encolan sin esperar a que termine la red.
 // Mantener el control de versiones ante escrituras de otras pestañas.
 const propios=new Map();
 function enqueue(k,item,expectedToken){
  guard();
  return Promise.resolve(lock(()=>{
   guard();
   const q=readQ(),prior=q[k];
   if(prior&&equal({...prior,token:null},{...item,token:null}))return;
   if(item.kind==='tour'||item.kind==='doc'){
    if(prior&&prior.token!==expectedToken&&prior.token!==propios.get(k))throw conflict();
    if(prior)item.base=prior.base;
    else if(expectedToken&&propios.get(k)===expectedToken){
     item.base=item.kind==='tour'?initial.get(item.id)??null:settingsBase.get(item.path[1])
    }
   }
   q[k]={...item,token:uuid()};putQ(q);
   if(item.kind!=='chat')propios.set(k,q[k].token)
  })).then(()=>flush()).then(()=>!pending(k))
 }
 const conflict=()=>Object.assign(Error('Conflicto: cambios conservados'),{code:'compat-conflict'});
 async function apply(op){
  guard();
  if(op.kind==='tour'){
   privateOnly();
   const tr=doc('tours',op.id),pr=doc('publico',op.clave);
   await sdk.runTransaction(db,async tx=>{
    privateOnly();
    const existing=row(await tx.get(tr));
    const published=row(await tx.get(pr));
    if(equal(existing,op.value)&&equal(published,op.pub))return;
    if(!equal(existing,op.base))throw conflict();
    // An old confirmed edit must not reopen a closed or changed link outside this transaction.
    if(existing?.clave&&existing.clave!==op.clave)throw conflict();
    if(op.value===null)tx.delete(tr);else tx.set(tr,op.value);
    if(op.pub===null)tx.delete(pr);else tx.set(pr,op.pub)
   });
   initial.set(op.id,op.value)
  }else if(op.kind==='doc'){
   privateOnly();const ref=doc(...op.path);
   await sdk.runTransaction(db,async tx=>{privateOnly();const old=row(await tx.get(ref));if(equal(old,op.value))return;if(!equal(old,op.base))throw conflict();if(op.value===null)tx.delete(ref);else tx.set(ref,op.value)});settingsBase.set(op.path[1],op.value)
  }else if(op.kind==='chat'){
   clientCan(op.canal);if(!owner&&op.de!=='c')throw Error('Rol inválido');
   const ref=doc('chats',op.canal,'msgs',op.id);
   const old=row(await sdk.getDocFromServer(ref));
   if(old){if(old.de!==op.de||old.txt!==op.txt)throw conflict();return}
   await sdk.setDoc(ref,{de:op.de,txt:op.txt,t:sdk.serverTimestamp()})
  }else throw Error('Tipo no válido')
 }
 function flush(){
  const run=async()=>{
   guard();
   if(closed||!online()){estado('Pendiente sin conexión');return false}
   let failure='';
   for(const [k,op] of Object.entries(readQ())){
    try{
     await apply(op);guard();
     await lock(()=>{
      guard();
      const q=readQ();
      if(q[k]?.token===op.token){delete q[k];putQ(q)}
      else if(q[k]?.kind==='tour'||q[k]?.kind==='doc'){q[k].base=op.value;putQ(q)}
     })
    }catch(e){failure=e.code==='compat-conflict'?'Conflicto · cambios locales conservados':failure||'Pendiente · no confirmado'}
   }
   const pendiente=Object.keys(readQ()).length>0;
   estado(failure||(pendiente?'Pendiente de sincronización':'Sincronizado'));return !failure&&!pendiente
  };
  const locked=()=>syncLock(run);serial=serial.then(locked,locked);return serial
 }
 function guardarTour(t,pub){
  privateOnly();validTourKey(t?.id);validTourKey(t?.clave);
  if(!pub||typeof pub.activo!=='boolean'||!pub.t)throw Error('Proyección inválida');
  const k='tour:'+t.id,o=pending(k);
  if(!o&&!initial.has(t.id)&&!allTours)throw Error('Base de reservas no confirmada');
  const {id,...value}=clean(t);
  return enqueue(k,{kind:'tour',id,clave:t.clave,base:o?o.base:initial.get(id)??null,value,pub:clean(pub)},o?.token)
 }
 function borrarTour(id){
  privateOnly();validTourKey(id);const k='tour:'+id,o=pending(k),base=o?o.base:initial.get(id);
  const tour=o?.value||base;if(!tour?.clave)throw Error('Reserva no confirmada');
  return enqueue(k,{kind:'tour',id,clave:tour.clave,base,value:null,pub:null},o?.token)
 }
 const settingsBase=new Map();
 const setting=(name,cb,err,transform=v=>v)=>{privateOnly();return listen(doc('ajustes',name),{includeMetadataChanges:true},s=>{privateOnly();const v=row(s);if(!s.metadata?.fromCache&&!s.metadata?.hasPendingWrites){settingsBase.set(name,v);mark('ajustes:'+name,{exists:v!==null})}else if(!settingsBase.has(name)){const m=marked('ajustes:'+name);if(online()||!m||m.exists!==(v!==null)||s.metadata?.hasPendingWrites)return;settingsBase.set(name,v)};cb(transform(pending('ajustes:'+name)?.value??v))},err)};
 function saveSetting(name,value){
  privateOnly();const k='ajustes:'+name,o=pending(k);
  if(!o&&!settingsBase.has(name))throw Error('Base de ajustes no confirmada');
  return enqueue(k,{kind:'doc',path:['ajustes',name],base:o?o.base:settingsBase.get(name),value:clean(value)},o?.token)
 }
 const caps=new Set();let capsKnown=false;
 if(owner)listen(col('resenas'),{includeMetadataChanges:true},q=>{privateOnly();if(!q.metadata?.fromCache&&!q.metadata?.hasPendingWrites){caps.clear();for(const d of q.docs)caps.add(d.id);capsKnown=true}},()=>{capsKnown=false});
 const point=g=>Array.isArray(g)&&g.length===2&&g.every(Number.isFinite)&&Math.abs(g[0])<=90&&Math.abs(g[1])<=180;
 function validarLlegada(r){
   if(!r||!/^l[a-z0-9-]{6,80}$/.test(r.id)||!Number.isSafeInteger(r.mod))throw Error('Registro GPS inválido');
   if(r.borrado===true)return {id:r.id,mod:r.mod,borrado:true};
   if(typeof r.lugar!=='string'||!r.lugar||r.lugar.length>150||typeof r.nombre!=='string'||r.nombre.length>300||
    !Number.isSafeInteger(r.fecha)||!['pendiente','actualizado','confirmado'].includes(r.estado)||
    !(r.base===null||point(r.base))||!(r.g===null&&r.precision===null||point(r.g)&&Number.isFinite(r.precision)&&r.precision>=0))throw Error('Registro GPS inválido');
   const {id,mod,lugar,nombre,fecha,estado,g,precision,base}=r;return {id,mod,lugar,nombre,fecha,estado,g,precision,base}
 }
 async function gpsSync(body){
  privateOnly();if(!online()||!api.gpsCuenta())throw Error('GPS privado no confirmado');
  const ref=doc('ajustes','llegadasGPS_v1'),empty={rev:0,registros:{}};
  if(!body)return row(await sdk.getDocFromServer(ref))||empty;
  if(!Number.isSafeInteger(body.rev)||!Array.isArray(body.datos)||body.datos.length>100)throw Error('Lote inválido');
  const datos=body.datos.map(validarLlegada);
  return sdk.runTransaction(db,async tx=>{
   privateOnly();const previo=row(await tx.get(ref))||empty;
   if(previo.rev!==body.rev)throw Error('409');
   const registros={...previo.registros};
   for(const r of datos){
    const old=registros[r.id];if(old?.borrado||old?.mod>r.mod)continue;
    if(old?.mod===r.mod&&!equal(old,r))throw Error('409');
    registros[r.id]=r
   }
   if(new TextEncoder().encode(JSON.stringify(registros)).length>750000)throw Error('413');
   tx.set(ref,{rev:previo.rev+1,registros});return {rev:previo.rev+1}
  })
 }
 const api={
  modoFirebaseCompat:true, flush, tourPendiente:id=>!!pending('tour:'+id),
  watchTours(cb,err){privateOnly();toursCb=cb;return listen(col('tours'),{includeMetadataChanges:true},q=>{
   privateOnly();const cached=q.metadata?.fromCache||q.metadata?.hasPendingWrites,ids=q.docs.map(d=>d.id).sort();if(!allTours&&cached){if(online()||q.metadata?.hasPendingWrites||!equal(marked('tours'),ids))return;initial.clear();for(const d of q.docs)initial.set(d.id,d.data());allTours=true}lastTours=q.docs.map(d=>({...d.data(),id:d.id}));
   if(!cached){initial.clear();for(const d of q.docs)initial.set(d.id,d.data());allTours=true;mark('tours',ids)}
   notifyTours(q.metadata)
  },err)},
  saveTourBundle:guardarTour,saveTour(){throw Error('Usar guardado conjunto de reserva y liga')},delTour:borrarTour,
  watchPub:subscribePublic,
  async savePub(k,o){privateOnly();validTourKey(k);if(lastTours.some(t=>t.clave===k)||Object.values(readQ()).some(t=>t.kind==='tour'&&t.clave===k))throw Error('Usar guardado conjunto de reserva y liga');await sdk.setDoc(doc('publico',k),o);return true},
  async delPub(k){privateOnly();validTourKey(k);if(lastTours.some(t=>t.clave===k))throw Error('Usar borrado conjunto de reserva y liga');await sdk.deleteDoc(doc('publico',k));return true},
  watchExtra:(cb,e)=>setting('extra',cb,e),saveExtra:async o=>{if(!await saveSetting('extra',o))throw Error('Ajustes pendientes');return true},
  watchLug:(cb,e)=>setting('lugares',cb,e,v=>v?.items??null),watchCat:(cb,e)=>setting('lugares',cb,e,v=>v?.items??null),saveLug:async items=>{const ok=await saveSetting('lugares',{items,v:2});if(!ok)throw Error('Catálogo pendiente de confirmación');return true},
  watchPerfil:(cb,e)=>{privateOnly();return watchDoc(['ajustes','perfil'],cb,e)},
  watchPush:(cb,e)=>{privateOnly();return watchDoc(['ajustes','push'],cb,e)},
  verAcuses(k,cb,e){
   privateOnly();validTourKey(k);
   return watchDoc(['push_clientes_v1',k],cb,e,v=>{
    const devices=Object.values(v?.devices||{}).filter(d=>d.expires>clock());
    return {n:devices.length,items:devices.flatMap(d=>(d.acuses||[]).map(({id,recibido,abierto,fallo})=>({id,recibido,abierto,fallo})))}
   })
  },
  async contarAvisosCliente(k){privateOnly();validTourKey(k);const v=row(await sdk.getDocFromServer(doc('push_clientes_v1',k)));return Object.values(v?.devices||{}).filter(d=>Number.isSafeInteger(d.expires)&&d.expires>clock()).length},
  async savePush(o){privateOnly();await sdk.setDoc(doc('ajustes','push'),o,{merge:true});return true},
  async saveFoto(id,d){privateOnly();validTourKey(id);await sdk.setDoc(doc('fotos',id),{d});return true},
  async getFoto(id){guard();validTourKey(id);const ref=doc('fotos',id);try{return row(await sdk.getDocFromServer(ref))?.d||''}catch(e){if(!sdk.getDocFromCache)throw e;return row(await sdk.getDocFromCache(ref))?.d||''}},
  tieneCap(id){privateOnly();return capsKnown?caps.has(id):null},
  async saveCap(id,d){privateOnly();validTourKey(id);if(!capsKnown||caps.has(id))throw Error('Captura no confirmada');if(typeof d!=='string'||d.length>900000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(d))throw Error('Captura inválida');await sdk.setDoc(doc('resenas',id),{d});caps.add(id);return true},
  async getCap(id){privateOnly();validTourKey(id);return row(await sdk.getDocFromServer(doc('resenas',id)))?.d||''},
  async delCap(id){privateOnly();validTourKey(id);await sdk.deleteDoc(doc('resenas',id));caps.delete(id);return true},
  watchAllChats(cb,e){privateOnly();const cleaning=new Set();return listen(sdk.collectionGroup(db,'msgs'),q=>{privateOnly();const normal=[];for(const d of q.docs){const m=message(d);if(!gpsKey(m.clave)){normal.push(m);continue}if(q.metadata.fromCache||d.metadata.hasPendingWrites||!m.t||m.t>clock()-180000||cleaning.has(d.ref.path)||!online())continue;cleaning.add(d.ref.path);sdk.runTransaction(db,async tx=>{privateOnly();const snap=await tx.get(d.ref);const ts=snap.data()?.t?.toMillis?.();if(ts&&ts<=clock()-180000)tx.delete(d.ref)}).catch(()=>{}).finally(()=>cleaning.delete(d.ref.path))}cb(ordered(normal))},e)},
  ultimasGPS(k,cb,e){clientCan(k);if(!gpsKey(k))throw Error('Canal GPS inválido');return list(sdk.query(col('chats',k,'msgs'),sdk.orderBy('t','desc'),sdk.limit(3)),cb,e,message)},
  async purgarGPS(k){privateOnly();if(!gpsKey(k))throw Error('Canal GPS inválido');const q=await sdk.getDocs(col('chats',k,'msgs'));for(let i=0;i<q.docs.length;i+=400){privateOnly();const b=sdk.writeBatch(db);q.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}},
  watchChat(k,cb,e){clientCan(k);return list(col('chats',k,'msgs'),a=>cb(ordered(a)),e,message)},
  msgPendiente(k,de,txt){guard();return Object.values(readQ()).some(o=>o.kind==='chat'&&o.canal===k&&o.de===de&&o.txt===txt)},
  sendMsg(k,de,txt,aviso=false){clientCan(k);if(!['f','c','g'].includes(de)||!owner&&de!=='c'||typeof txt!=='string'||!txt.trim()||txt.length>1000)throw Error('Mensaje inválido');
   if(api.msgPendiente(k,de,txt))return flush().then(()=>!api.msgPendiente(k,de,txt));
   const id=(aviso&&owner&&de==='f'?'av-':'')+uuid();return enqueue('chat:'+id,{kind:'chat',id,canal:k,de,txt})},
  watchPedidos(cb,e){privateOnly();return list(col('pedidos'),cb,e,d=>({...d.data(),pid:d.id}))},
  async pedir(k,id){clientCan(k);validTourKey(id);if(!owner&&(k!==clave&&k!==clave+'_fin'))throw Error('Liga inválida');await sdk.setDoc(doc('pedidos',k+'_'+id),{clave:k,id,t:sdk.serverTimestamp()});return true},
  async delPedido(id){privateOnly();validTourKey(id);await sdk.deleteDoc(doc('pedidos',id));return true},
  async calificar(k,n,nota=''){clientCan(k);if(owner||k!==clave||!Number.isInteger(n)||n<1||n>5||typeof nota!=='string'||nota.length>900||n>3&&nota)throw Error('Voto inválido');const batch=sdk.writeBatch(db);batch.set(doc('calificaciones',k),{n,t:sdk.serverTimestamp()});if(nota)batch.set(doc('comentariosTour',k),{nota,t:sdk.serverTimestamp()});await batch.commit();return true},
  async leerVoto(k){clientCan(k);return row(await sdk.getDocFromServer(doc('calificaciones',k)))?.n||0},
  verVoto(k,cb,e){clientCan(k);return watchDoc(['calificaciones',k],cb,e,v=>v?.n||0)},
  verVotos(cb,e){privateOnly();return list(col('calificaciones'),cb,e)},
  verNotas(cb,e){privateOnly();return list(col('comentariosTour'),cb,e)},
  async borrarVoto(k){privateOnly();validTourKey(k);const b=sdk.writeBatch(db);b.delete(doc('calificaciones',k));b.delete(doc('comentariosTour',k));await b.commit();return true},
  async registrarPedido(k,pid,n){privateOnly();validTourKey(k);validTourKey(pid);if(!Number.isInteger(n)||n<1||n>5||pid!==k+'_fin_estrellas'+n)throw Error('Pedido inválido');await sdk.runTransaction(db,async tx=>{privateOnly();const v=doc('calificaciones',k),p=doc('pedidos',pid),f=doc('publico',k+'_fin');const [old,pedido,cierre]=await Promise.all([tx.get(v).then(row),tx.get(p).then(row),tx.get(f).then(row)]);if(!pedido||!cierre||pedido.clave!==k+'_fin'||pedido.id!=='estrellas'+n)return;if(cierre.activo&&cierre.t?.finalizado&&!cierre.t.anterior&&!old){tx.set(v,{n,t:pedido.t});tx.update(f,{'t.anterior':n})}tx.delete(p)});return true},
  gpsCuenta:()=>owner&&!closed&&authUid()===uid&&/^[a-f0-9]{64}$/.test(ownerScope||'')?ownerScope:null,
  gpsSync,
  signOut(){closed=true;toursCb=null;for(const unsub of subscriptions)unsub();subscriptions.clear();estado('Sesión cerrada')},
  estadoServicios:()=>({gpsBitacora:'adaptada-local',push:'integrado-pendiente-de-despliegue',cruceros:'pendiente',gpsCifrado:'pendiente'})
 };
 return api
}
