// Adaptado de rutas.js. Las coordenadas geográficas siempre son [latitud, longitud].
const GT=[304,48.5,948.4141082924125,-1.9009600647557328,-81.27359574010681,-20.5927,0.9370993491224588];
const gps2px=(la,lo)=>{const e=lo*GT[6]-GT[4],n=-la-GT[5];return[GT[0]+GT[2]*e-GT[3]*n,GT[1]+GT[3]*e+GT[2]*n]};
const px2gps=(x,y)=>{const dx=x-GT[0],dy=y-GT[1],k=GT[2]*GT[2]+GT[3]*GT[3],e=(GT[2]*dx+GT[3]*dy)/k,n=(-GT[3]*dx+GT[2]*dy)/k;return[+(-(n+GT[5])).toFixed(6),+((e+GT[4])/GT[6]).toFixed(6)]};
export const cozumel = { proyectar: gps2px, invertir: px2gps };

function posicionesRuta(lugares,[izq,arriba,ancho,alto],separacion=33){
  const z=Math.min(ancho,alto)/332, escala=z*(1+.23*Math.max(0,1-z)), margen=21*escala, paso=separacion*escala;
  const puntos=lugares.map(({p})=>p.slice());
  const limitar=q=>{
    q[0]=Math.min(izq+ancho-margen,Math.max(izq+margen,q[0]));
    q[1]=Math.min(arriba+alto-margen,Math.max(arriba+margen,q[1]));
  };
  puntos.forEach(limitar);
  for(let vuelta=0;vuelta<90;vuelta++){
    let cambio=false;
    for(let i=0;i<puntos.length;i++)for(let j=0;j<i;j++){
      const a=puntos[i],b=puntos[j];
      let x=a[0]-b[0],y=a[1]-b[1];
      if(Math.abs(x)>=paso||Math.abs(y)>=paso)continue;
      const d=Math.hypot(x,y);
      if(d>=paso-.01*escala)continue;
      if(d<.0001){x=Math.cos(i*2.4+j);y=Math.sin(i*2.4+j)}
      else{x/=d;y/=d}
      const m=(paso-d)*.5;
      a[0]+=x*m;a[1]+=y*m;b[0]-=x*m;b[1]-=y*m;
      limitar(a);limitar(b);cambio=true
    }
    if(!cambio)break
  }
  return {puntos,escala}
}

function par(g) {
  if (!Array.isArray(g) || g.length !== 2 || !g.every(Number.isFinite))
    throw new TypeError('Se requieren dos coordenadas numéricas');
  return g;
}
function validar(g) {
  const [lat, lon] = par(g);
  if (Math.abs(lat)>90 || Math.abs(lon)>180) throw new RangeError('GPS inválido');
  return [lat, lon];
}
function nodo(padre, tipo, attrs, texto) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tipo);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
  if (texto != null) el.textContent = texto;
  padre.append(el);
  return el;
}

// Montar sobre un SVG con viewBox. El anfitrión conserva el fondo y las rutas.
export function montarMapa(svg, {
  proyeccion = cozumel, lugares = [], seleccion = null, editable = false,
  navegar = false, alElegir, alTocar, alCambiar
} = {}) {
  function vista() {
    const {x,y,width,height} = svg.viewBox.baseVal;
    if (!(width>0 && height>0)) throw new Error('Falta viewBox válido');
    return [x,y,width,height];
  }
  const inicial = vista();
  let datos = new Map(), filtro = seleccion === null ? null : new Set(seleccion);
  function preparar(l) {
    const {id,n,e,g} = l;
    if (typeof id !== 'string' || !id.trim()) throw new TypeError('Falta id');
    const gps = validar(g);
    return {id,n:String(n ?? id),e:String(e || '📍'),g:gps,p:par(proyeccion.proyectar(...gps))};
  }
  for (const lugar of lugares) {
    const l = preparar(lugar);
    if (datos.has(l.id)) throw new Error('Id duplicado');
    datos.set(l.id,l);
  }
  const capa = nodo(svg,'g',{'data-capa':'lugares'});
  const eventos = new AbortController();
  function pintar() {
    const v = vista(), [x,y,w,h] = v;
    const visibles = [...datos.values()].filter(({id,p:[a,b]}) =>
      (!filtro || filtro.has(id)) && a>=x && a<=x+w && b>=y && b<=y+h);
    const {puntos,escala} = posicionesRuta(visibles,v);
    capa.replaceChildren();
    const guias = nodo(capa,'g',{'pointer-events':'none'});
    visibles.forEach(({id,n,e,p},i)=>{
      const [a,b] = puntos[i];
      for (const [stroke,width] of [['#111637',2.5],['white',1.2]])
        nodo(guias,'line',{x1:p[0],y1:p[1],x2:a,y2:b,stroke,'stroke-width':width*escala});
      nodo(guias,'circle',{cx:p[0],cy:p[1],r:2*escala,fill:'white'});
      const pin = nodo(capa,'g',{'data-lugar':id,transform:'translate('+a+' '+b+') scale('+escala+')',
        ...(alElegir ? {role:'button',tabindex:0,cursor:'pointer'} : {}),'aria-label':n});
      nodo(pin,'title',{},n);
      nodo(pin,'path',{d:'M0 18 Q-14 8 -14 0 A14 14 0 1 1 14 0 Q14 8 0 18',
        fill:'#24153d',stroke:'#ff65be','stroke-width':1.5});
      nodo(pin,'text',{y:5.4,'text-anchor':'middle','font-size':16,fill:'white'},e);
    });
  }
  const observador = new MutationObserver(pintar);
  observador.observe(svg,{attributes:true,attributeFilter:['viewBox']});
  pintar();
  function escuchar(tipo,fn) {
    svg.addEventListener(tipo,fn,{signal:eventos.signal,passive:false});
  }
  function punto(ev) {
    const p = new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x,p.y];
  }
  function pin(ev) {
    const el = ev.target.closest('[data-lugar]');
    return capa.contains(el) ? el.dataset.lugar : null;
  }
  let arrastre, movido = false;
  escuchar('keydown',ev=>{
    const id = pin(ev);
    if (id && alElegir && ['Enter',' '].includes(ev.key)) {
      ev.preventDefault();
      alElegir(id);
    }
  });
  escuchar('click',ev=>{
    if (movido) return;
    const id = pin(ev);
    if (id) alElegir?.(id);
    else if (editable && alTocar) {
      const [a,b] = punto(ev), [x,y,w,h] = vista();
      if (a>=x && a<=x+w && b>=y && b<=y+h)
        alTocar(validar(proyeccion.invertir(a,b)));
    }
  });
  const touch = svg.style.touchAction;
  function encuadrar(x,y,w,h) {
    const [a,b,c,d] = inicial;
    svg.setAttribute('viewBox',[Math.max(a,Math.min(a+c-w,x)),Math.max(b,Math.min(b+d-h,y)),w,h].join(' '));
  }
  function zoom(factor, centro) {
    if (!navegar || !(factor>0)) throw new Error('Zoom desactivado o inválido');
    const [x,y,w,h] = vista(), [a,b] = par(centro ?? [x+w/2,y+h/2]);
    const k = Math.min(inicial[2],Math.max(inicial[2]/32,w/factor))/w;
    encuadrar(a+(x-a)*k,b+(y-b)*k,w*k,h*k);
  }
  escuchar('pointerdown',ev=>{
    if (!ev.isPrimary) return;
    movido = false;
    if (navegar && ev.button===0) arrastre = {id:ev.pointerId,p:punto(ev),x:ev.clientX,y:ev.clientY};
  });
  if (navegar) {
    svg.style.touchAction='none';
    escuchar('wheel',ev=>{ev.preventDefault();zoom(ev.deltaY<0?1.25:.8,punto(ev))});
    escuchar('dblclick',ev=>{if (!editable && !pin(ev)) zoom(2,punto(ev))});
    escuchar('pointermove',ev=>{
      if (arrastre?.id!==ev.pointerId) return;
      if (!movido && Math.hypot(ev.clientX-arrastre.x,ev.clientY-arrastre.y)<5) return;
      movido=true;
      svg.setPointerCapture(ev.pointerId);
      const [a,b]=punto(ev), [x,y,w,h]=vista();
      encuadrar(x+arrastre.p[0]-a,y+arrastre.p[1]-b,w,h);
    });
    for (const tipo of ['pointerup','pointercancel','lostpointercapture'])
      escuchar(tipo,ev=>{if (ev.pointerId===arrastre?.id) arrastre=null});
  }
  function listar() {
    return [...datos.values()].map(({id,n,e,g})=>({id,n,e,g:[...g]}));
  }
  function cambiar(tipo,id,valor) {
    if (!editable) throw new Error('Solo lectura');
    if (tipo==='agregar' ? datos.has(id) : !datos.has(id)) throw new Error('Id duplicado o inexistente');
    if (tipo==='quitar') datos.delete(id);
    else datos.set(id,preparar({...datos.get(id),...valor,id}));
    pintar();
    alCambiar?.(listar(),tipo,id);
  }
  return {
    listar,zoom,
    mostrar(ids) { filtro=ids===null ? null : new Set(ids); pintar() },
    agregar(l) { cambiar('agregar',l.id,l) },
    editar(id,cambios) { cambiar('editar',id,cambios) },
    mover(id,g) { cambiar('mover',id,{g}) },
    quitar(id) { cambiar('quitar',id) },
    destruir() {
      observador.disconnect();
      eventos.abort();
      capa.remove();
      if (navegar) {
        svg.style.touchAction=touch;
        svg.setAttribute('viewBox',inicial.join(' '));
      }
    }
  };
}
