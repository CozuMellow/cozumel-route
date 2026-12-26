const ayudaCM=(()=>{
  const info=(tema,label='Más información')=>`<button type="button" class="ay-info" data-ayuda="${tema}" aria-label="${label}">ⓘ</button>`;
  const buscar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function abrir(b){
    const cliente=CLIENTE||V.v==='cliente'||b.hasAttribute('data-publico');
    const en=cliente&&b.dataset.publico==='en';
    const indice=cliente?indiceClienteCM(en):indicePanelCM();
    const leyenda=cliente?{}:ligasCM.leyenda;
    const tema=b.dataset.ayuda, estado=b.dataset.estado;
    const d=document.createElement('dialog');
    d.className='ay-centro';
    d.lang=en?'en':'es';
    d.setAttribute('aria-labelledby','ay-titulo');
    d.innerHTML=`<header><h2 id="ay-titulo">${en?'Tour help':cliente?'Ayuda del tour':'Ayuda y glosario'}</h2><button data-cierre type="button" aria-label="${en?'Close':'Cerrar ayuda'}" autofocus>✕</button></header><section></section>`;
    const cuerpo=d.querySelector('section');
    const item=k=>`<div class="ay-color">${ligasCM.punto(k)}<div><strong>${leyenda[k][0]} · ${leyenda[k][1]}</strong><p>${leyenda[k][3]}</p></div></div>`;
    function lista(foco){
      const hint=en?'Search for a topic':cliente?'Buscar un tema':'Buscar por tema, color o icono';
      cuerpo.innerHTML=`<input type="search" placeholder="${hint}" aria-label="${hint}"><div class="ay-temas">${Object.entries(indice).map(([k,[titulo,txt]])=>`<details data-tema-ay="${k}"><summary>${titulo}</summary><p>${txt}</p>${k==='ligas'?Object.keys(leyenda).map(item).join(''):''}</details>`).join('')}<p hidden role="status">${en?'No matches. Try another word.':'Sin resultados. Prueba otra palabra.'}</p></div>`;
      const bloques=Array.from(cuerpo.querySelectorAll('details'));
      const campo=cuerpo.querySelector('input');
      campo.oninput=()=>{
        const palabras=buscar(campo.value.trim()).split(/\s+/);
        for(const el of bloques){
          const texto=buscar(el.textContent+' '+(indice[el.dataset.temaAy][2]||''));
          el.hidden=!palabras.every(p=>texto.includes(p));
        }
        cuerpo.querySelector('[role=status]').hidden=bloques.some(el=>!el.hidden);
      };
      if(foco){
        const el=bloques.find(el=>el.dataset.temaAy===foco);
        if(el){el.open=true;el.querySelector('summary').focus();el.scrollIntoView({block:'start'})}
      }
    }
    const desdeCliente=b.hasAttribute('data-cliente36');
    if(Object.hasOwn(indice,tema)&&!desdeCliente){
      cuerpo.innerHTML=(Object.hasOwn(leyenda,estado)?item(estado):`<h3>${indice[tema][0]}</h3><p>${indice[tema][1]}</p>`)+
        '<button type="button" class="ay-mas">Ver en Ayuda y glosario ›</button>';
      cuerpo.querySelector('button').onclick=()=>lista(tema);
    }else if(!desdeCliente)lista();
    d.querySelector('header button').onclick=()=>d.close();
    d.addEventListener('close',()=>d.remove(),{once:true});
    document.body.append(d);
    d.showModal();
    if(desdeCliente)lista("ligas");
  }
  // Evita que al tocar una insignia también se abra la tarjeta que la contiene.
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-ayuda]');
    if(!b)return;
    e.stopPropagation();e.preventDefault();
    abrir(b);
  },true);
  return {info};
})();
