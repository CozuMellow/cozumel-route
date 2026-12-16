// La actividad y la vigencia son independientes. El cierre tiene prioridad.
const ligasCM = (() => {
  const leyenda = {
    generada: ['Generada','Blanco','#fff','Hay una liga disponible sin envío registrado. Copiarla o mostrar el QR no confirma que la compartiste.'],
    compartida: ['Compartida','Azul','#62afff','Se completó la acción de compartir o marcaste «Confirmar liga entregada». No confirma la entrega ni la lectura en WhatsApp.'],
    abierta: ['Abierta','Verde','#39ff9c','Se registró al menos una apertura de la liga. Puede ser de cualquier persona con el enlace, incluso tú. No muestra quién está conectado ni cuántas veces entró.'],
    instalada: ['Instalada','Morado','#cb97ff','Se abrió la liga en modo de aplicación instalada al menos una vez. El registro permanece aunque después la desinstalen.'],
    pronto: ['Próxima a vencer','Naranja','#ffa64c','Quedan menos de 24 horas. En Liga → Cambiar vigencia puedes ampliar el plazo.'],
    vencida: ['Vencida','Rojo','#ff727d','Terminó el plazo del tour. Revisa Cambiar vigencia para volver a dar acceso. Las fotos tienen su propio plazo.'],
    desactivada: ['Desactivada','Negro','#08070c','Cerraste la liga manualmente o cancelaste el tour. Para un tour vigente sin cancelar puedes activarla otra vez.']
  };
  let fuente, eventos;
  function estados(t, ahora=Date.now()) {
    if(t.cerrada || t.estado==='cancelado') return ['desactivada'];
    const fin=t.vence??venceDe(t);
    if(fin && fin<=ahora) return ['vencida'];
    // watchPedidos sustituye el arreglo completo en cada actualización.
    if(fuente!==PEDS){
      fuente=PEDS;
      eventos=new Set(PEDS.map(p=>p.clave+'|'+p.id));
    }
    const hay=id=>eventos.has(t.clave+'|_cm_'+id);
    const uso=hay('instalada')?'instalada':hay('abierta')?'abierta':t.enviada?'compartida':'generada';
    return fin && fin-ahora<86400000?[uso,'pronto']:[uso];
  }
  const punto=k=>`<i aria-hidden="true" class="liga-punto" style="--tono:${leyenda[k][2]}"></i>`;
  function botones(t){
    return estados(t).map(k=>`<button type="button" data-ayuda="ligas" data-estado="${k}" aria-label="Liga ${leyenda[k][0]}. Ver significado">${punto(k)}${leyenda[k][0]}</button>`).join('');
  }
  function ficha(t){
    return `<span class="liga-ayuda" data-liga-id="${esc(t.id)}">Liga ${botones(t)}</span>`;
  }
  function rotulo(keys){
    const k=keys.at(-1),uso=keys[0];
    return punto(k)+'CLIENTE · '+(k==='pronto'?'Vence pronto':leyenda[k][0])+(k!==uso?' · '+leyenda[uso][0]:'')+' ⓘ'
  }
  function cliente(t){
    const keys=estados(t);
    return `<button type="button" data-ayuda="ligas" data-cliente36="${esc(t.id)}" data-claves="${keys.join()}" aria-haspopup="dialog">${rotulo(keys)}</button>`
  }
  function actualizar(){
    if(!CLIENTE && V.v==='dia'){
      const b=document.querySelector('[data-cliente36]'),t=b&&sel();
      if(t && b.dataset.cliente36===String(t.id)){
        const keys=estados(t);
        if(b.dataset.claves!==keys.join()){b.dataset.claves=keys.join();b.innerHTML=rotulo(keys)}
      }
    }
    if(CLIENTE)return;
    const nodos=document.querySelectorAll('[data-liga-id]');
    if(!nodos.length)return;
    const tours=new Map(S.tours.map(t=>[String(t.id),t]));
    nodos.forEach(n=>{
      const t=tours.get(n.dataset.ligaId);
      if(t && estados(t).join()!==Array.from(n.children,b=>b.dataset.estado).join())
        n.innerHTML='Liga '+botones(t);
    });
  }
  setInterval(actualizar,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)actualizar()});
  return {leyenda,punto,estados,ficha,cliente};
})();
