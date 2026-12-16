// Adaptador del ensayo privado. Cola independiente de los datos locales anteriores.
(async()=>{
  const key='tours-db:';
  const nube=conectarEnsayo('tours',key);
  await nube.sync(true);
  const leer=(k,v)=>JSON.parse(localStorage.getItem(key+k)??'null')??v;
  const guardar=(k,v)=>nube.guardar(k,v);
  const vacio=()=>{},fin=async()=>{},ver=(k,v)=>cb=>{cb(leer(k,v));return vacio};
  const tours=laboratorio.iniciar(leer,guardar);
  const listeners=new Map(),subscribe=(k,cb,v)=>{listeners.set(k,cb);cb(leer(k,v));return ()=>listeners.delete(k)};
  const emit=(k,v)=>{guardar(k,v);listeners.get(k)?.(v)};
  const api={
    watchExtra:ver('extra',{}),watchTours:ver('tours',[]),watchLug:cb=>{
      const actualizar=e=>{
        if(e.key!==key+'lugares'||!e.newValue)return;
        const ampliado=!!FZ?.R;
        cb(leer('lugares',null));
        if(ampliado&&V.v==='cliente'){
          const id=document.querySelector('[data-tm="mapa"] svg[data-mid]')?.dataset.mid;
          if(id)mapaFull(id)
        }
      };
      addEventListener('storage',actualizar);cb(leer('lugares',null));
      return ()=>removeEventListener('storage',actualizar)
    },watchCat:ver('catalogo',SEED),watchPerfil:ver('perfil',{}),watchPush:ver('push',{}),
    watchAllChats:cb=>subscribe('chat',cb,[]),watchPedidos:cb=>{
      const actualizar=ev=>{if(ev.key===key+'pedidos')cb(leer('pedidos',[]))};
      addEventListener('storage',actualizar);cb(leer('pedidos',[]));
      return ()=>removeEventListener('storage',actualizar)
    },watchPub:(k,cb)=>subscribe('pub:'+k,cb,null),
    saveTour:async t=>{const l=leer('tours',[]),i=l.findIndex(x=>x.id===t.id);if(i<0)l.push(t);else l[i]=t;guardar('tours',l)},
    delTour:async id=>guardar('tours',leer('tours',[]).filter(t=>t.id!==id)),
    saveLug:async l=>guardar('lugares',l),saveExtra:async e=>guardar('extra',e),
    saveFoto:async(k,u)=>guardar('foto:'+k,u),getFoto:async k=>await catalogo10.getFoto(k)||await nube.foto('foto:'+k).catch(()=>''),
    savePub:async(k,v)=>emit('pub:'+k,v),delPub:async k=>emit('pub:'+k,null),
    savePush:fin,delPedido:fin,delCap:fin,getCap:fin,purgarGPS:fin,
    sendMsg:async(clave,de,txt)=>emit('chat',[...leer('chat',[]),{clave,de,txt,id:uid(),t:Date.now()}]),
    watchChat:(k,cb)=>subscribe('chat',rows=>cb(rows.filter(r=>r.clave===k)),[]),
    signOut:()=>location.reload()
  };
  document.title='CozuMellow · '+VERSION_APP.version;
  const qs=new URLSearchParams(location.search),c=qs.get('t');
  if(c&&leer('pub:'+c,null)){
    const pub=leer('pub:'+c,null);
    if(pub?.activo&&pub.t?.clave===c&&!closedCM(pub.t)){
      const lista=leer('pedidos',[]);
      for(const id of ['_cm_abierta',...(instalada()?['_cm_instalada']:[])]){
        if(!lista.some(p=>p.clave===c&&p.id===id))lista.push({clave:c,id,pid:c+'_'+id,t:Date.now()})
      }
      guardar('pedidos',lista)
    }
    window.__tc({mode:'client',clave:c,api});return}
  catalogo10.instalar();
  laboratorio.instalar(()=>{laboratorio.iniciar(leer,guardar,true);location.reload()});
  window.__tc({mode:'owner',api});
  for(const t of S.tours.filter(t=>t.demo48))for(const x of t.stops)if(CAT[x.id])x.n=CAT[x.id].n;
  if(!dayTours().length&&tours.length)S.day=tours[0].date;
  if(qs.has("demo")){const t=tours.find(t=>t.demo48&&t.id==="lab4-"+qs.get("demo"));if(t){S.day=t.date;S.sel=t.id}}
  if(qs.has('vista')&&sel())A.cliente();
  if(qs.has('mapa')&&sel()){A.cliente();clPage=1;clLang='es'}
  if(qs.has('lugares'))V={v:'lugares'};
  if(qs.has('rancho')){V={v:'lugares'};A.lugedit({id:'tq'})}
  if(qs.has('foto'))A.lugedit({id:'jd'});
  render();
})();
