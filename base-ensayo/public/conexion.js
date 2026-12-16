// Se sincronizan únicamente claves del ensayo nuevo. La cola local sobrevive a una desconexión.
function conectarEnsayo(app,prefix,alRecibir){
 const storage=localStorage, meta=prefix+'__control', lock=prefix+'envio';
 const control=()=>JSON.parse(storage.getItem(meta)||'{"rev":0,"pendientes":{}}');
 const set=c=>storage.setItem(meta,JSON.stringify(c));
 const headers={'X-Ensayo':app,'Content-Type':'application/json'};
 const aviso=document.createElement('button');
 aviso.type='button';aviso.style.cssText='position:fixed;top:6px;right:6px;z-index:2147483647;padding:9px;background:#302317;color:white;font:600 13px system-ui;border:1px solid #ffcd79;border-radius:9px;max-width:80vw';
 aviso.hidden=true;document.body.append(aviso);
 const mostrar=t=>{aviso.textContent=t;aviso.hidden=!t};
 async function pedir(options={},extra=''){
   const res=await fetch('/api/ensayo'+extra,{cache:'no-store',headers,redirect:'error',signal:AbortSignal.timeout(12000),...options});
   if(!res.ok)throw Error(String(res.status));
   return res.json();
 }
 function aplicar(remote){
   for(const [k,v] of Object.entries(remote.values))if(!k.startsWith('foto:'))storage.setItem(prefix+k,JSON.stringify(v));
   set({rev:remote.rev,pendientes:{}});
   alRecibir?.(remote.values);
 }
 async function ciclo(inicio){
   try{
     if(inicio){
       const r=await pedir(),c=control();
       if(Object.keys(c.pendientes).length===0)aplicar(r);
       else if(r.rev!==c.rev)throw Error('409');
     }
     for(;;){
       const c=control(),keys=Object.keys(c.pendientes).slice(0,80);
       if(!keys.length)break;
       const ops=keys.map(k=>({k,op:'set',v:JSON.parse(storage.getItem(prefix+k))}));
       const result=await pedir({method:'POST',body:JSON.stringify({rev:c.rev,ops})});
       const now=control();
       now.rev=result.rev;
       for(const k of keys)if(c.pendientes[k]===now.pendientes[k])delete now.pendientes[k];
       set(now);
     }
     mostrar('');
   }catch(e){
     mostrar(e.message==='409'?'Cambios en otro dispositivo · Resolver':e.message==='413'?'Sin sincronizar · Datos demasiado grandes':'Solo en este equipo · Reintentar');
   }
 }
 let seq=Promise.resolve();
 function sync(first=false){
   const run=()=>navigator.locks?navigator.locks.request(lock,()=>ciclo(first)):ciclo(first);
   return seq=seq.then(run,run);
 }
 aviso.onclick=async()=>{
   if(aviso.textContent.includes('Resolver')){
     if(!confirm('¿Descartar los cambios pendientes de este equipo y cargar la versión de la base de ensayo?'))return;
     try{const remote=await pedir();for(const k of Object.keys(control().pendientes))storage.removeItem(prefix+k);aplicar(remote);location.reload()}catch{mostrar('Solo en este equipo · Reintentar')}
   }else await sync(true);
 };
 addEventListener('online',()=>sync(true));
 return {sync,guardar(k,v){
   storage.setItem(prefix+k,JSON.stringify(v));
   const c=control();c.pendientes[k]=crypto.randomUUID();set(c);
   return sync();
 },foto:async k=>(await pedir({},'?foto='+encodeURIComponent(k))).img};
}
