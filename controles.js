function cmStopControls(i,n,inicio=0){
  const btn=(a,label,path,disabled)=>`<button type="button" data-a="${a}" data-i="${i}" aria-label="${label} parada ${i+1}" ${disabled?'disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`;
  return `<div class="cm-move">${btn('up','Subir','M5 15l7-7 7 7',i===inicio)}${btn('dn','Bajar','M5 9l7 7 7-7',i===n-1)}${btn('del','Quitar','M6 6l12 12M6 18L18 6')}</div>`;
}
document.addEventListener('change',e=>{
  if(e.target.id!=='lugfoto'||!e.target.files.length)return;
  cmCrop(e.target.files[0]);
  e.target.value='';
});
// El encuadre es relativo a un lienzo de 896 × 560. Nunca modifica la foto guardada.
function fotoMarco47(c,src){
  const r=c?.marco47;
  if(!src||!r||![r.w,r.h,r.x,r.y,r.angle,r.zoom].every(Number.isFinite))return '';
  return `<svg class="foto47" aria-hidden="true" viewBox="0 0 896 560" preserveAspectRatio="xMidYMid slice">
    <rect width="896" height="560" fill="#101630"/>
    <image href="${esc(src)}" width="${r.w}" height="${r.h}" x="${-r.w/2}" y="${-r.h/2}" transform="translate(${448+r.x} ${280+r.y}) rotate(${r.angle*90})"/>
  </svg>`
}
async function cmCrop(src,reubicar=false){
  const place=LD,img=new Image(),file=src instanceof Blob;
  if(!place||!src||document.querySelector('.cm-crop'))return;
  if(!reubicar&&!file&&/^https?:/.test(src))img.crossOrigin='anonymous';
  img.src=file?URL.createObjectURL(src):src;
  try{await img.decode()}catch{toast('No se pudo abrir la foto. Selecciónala desde tu galería.');return}
  finally{if(file)URL.revokeObjectURL(img.src)}
  if(place!==LD||document.querySelector('.cm-crop'))return;
  const d=document.createElement('dialog');
  d.className='cm-crop';
  d.setAttribute('aria-label','Encuadrar foto');
  d.innerHTML=`<div class="top">Encuadrar foto<button class="x" aria-label="Cerrar">✕</button></div>
    <p class="m">Arrastra la foto para moverla. Ajusta el zoom para elegir qué parte se verá.</p>
    <canvas width="896" height="560"></canvas>
    <label>Zoom<input type="range" min="0" max="4" step="any" value="0"></label>
    <div class="two"><button class="btn ghost">↻ Girar</button><button class="btn ghost">Restablecer</button></div>
    <button class="btn">Usar encuadre</button>`;
  document.body.append(d);
  const c=d.querySelector('canvas'),ctx=c.getContext('2d'),zoom=d.querySelector('input');
  const [exit,rotate,reset,ok]=d.querySelectorAll('button');
  const previo=reubicar?place.marco47:null;
  let angle=previo?.angle||0,x=previo?.x||0,y=previo?.y||0,drag=null,frame=0,marco;
  function llenar(extra=1){
    const w=angle%2?img.height:img.width,h=angle%2?img.width:img.height;
    const relacion=Math.max(c.width/w,c.height/h)/Math.min(c.width/w,c.height/h);
    zoom.value=4*Math.log(relacion*extra)/Math.log(4*relacion)
  }
  function draw(){
    cancelAnimationFrame(frame);frame=0;
    const w=angle%2?img.height:img.width,h=angle%2?img.width:img.height;
    const fit=Math.min(c.width/w,c.height/h),cover=Math.max(c.width/w,c.height/h);
    // El extremo izquierdo siempre conserva la imagen completa, incluso al girarla.
    const k=fit*Math.pow(4*cover/fit,Number(zoom.value)/4);
    const limit=(v,r)=>r<0.001?0:Math.min(r,Math.max(-r,v));
    x=limit(x,(w*k-c.width)/2);y=limit(y,(h*k-c.height)/2);
    marco={angle,zoom:+zoom.value,x,y,w:img.width*k,h:img.height*k};
    ctx.fillStyle='#101630';ctx.fillRect(0,0,c.width,c.height);
    ctx.save();ctx.translate(c.width/2+x,c.height/2+y);
    ctx.rotate(angle*Math.PI/2);ctx.scale(k,k);
    ctx.drawImage(img,-img.width/2,-img.height/2);ctx.restore();
  }
  function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
  c.onpointerdown=e=>{
    if(drag)return;
    c.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  c.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    if(reubicar&&Math.max(marco.w,marco.h)<=c.width+.01&&Math.min(marco.w,marco.h)<=c.height+.01)llenar(1.12);
    const k=c.width/c.getBoundingClientRect().width;
    x+=(e.clientX-drag.x)*k;y+=(e.clientY-drag.y)*k;
    drag.x=e.clientX;drag.y=e.clientY;redraw();
  };
  c.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
  zoom.oninput=redraw;
  function center(){x=y=0;zoom.value=0;draw()}
  reset.onclick=()=>{angle=0;center()};
  rotate.onclick=()=>{angle=(angle+1)%4;center()};
  exit.onclick=()=>d.close();
  d.onclose=()=>{cancelAnimationFrame(frame);d.remove()};
  ok.onclick=()=>{
    if(place!==LD){d.close();return}
    draw();
    if(reubicar){
      place.marco47=marco;
      d.close();render();return
    }
    try{place.nueva=c.toDataURL('image/jpeg',.82);delete place.marco47}
    catch{toast('Selecciona la foto desde tu galería para editarla');d.close();return}
    d.close();render();
  };
  d.showModal();
  if(previo){zoom.value=previo.zoom;draw()}
  else if(reubicar){llenar();draw()}
  else center();
}
