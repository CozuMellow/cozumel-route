function cmStopControls(i,n){
  const btn=(a,label,path,disabled)=>`<button type="button" data-a="${a}" data-i="${i}" aria-label="${label} parada ${i+1}" ${disabled?'disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`;
  return `<div class="cm-move">${btn('up','Subir','M5 15l7-7 7 7',i===0)}${btn('dn','Bajar','M5 9l7 7 7-7',i===n-1)}${btn('del','Quitar','M6 6l12 12M6 18L18 6')}</div>`;
}
document.addEventListener('change',e=>{
  if(e.target.id!=='lugfoto'||!e.target.files.length)return;
  cmCrop(e.target.files[0]);
  e.target.value='';
});
async function cmCrop(src){
  const place=LD,img=new Image(),file=src instanceof Blob;
  if(!place||!src||document.querySelector('.cm-crop'))return;
  if(!file&&/^https?:/.test(src))img.crossOrigin='anonymous';
  img.src=file?URL.createObjectURL(src):src;
  try{await img.decode()}catch{toast('No se pudo abrir la foto. Selecciónala desde tu galería.');return}
  finally{if(file)URL.revokeObjectURL(img.src)}
  if(place!==LD)return;
  const d=document.createElement('dialog');
  d.className='cm-crop';
  d.setAttribute('aria-label','Encuadrar foto');
  d.innerHTML=`<div class="top">Encuadrar foto<button class="x" aria-label="Cerrar">✕</button></div>
    <p class="m">Al mínimo verás la foto completa. Acerca y arrastra para recortar.</p>
    <canvas width="896" height="560"></canvas>
    <label>Zoom<input type="range" min="0" max="4" step="any" value="0"></label>
    <div class="two"><button class="btn ghost">↻ Girar</button><button class="btn ghost">Restablecer</button></div>
    <button class="btn">Usar encuadre</button>`;
  document.body.append(d);
  const c=d.querySelector('canvas'),ctx=c.getContext('2d'),zoom=d.querySelector('input');
  const [exit,rotate,reset,ok]=d.querySelectorAll('button');
  let angle=0,x=0,y=0,drag=null,frame=0;
  function draw(){
    cancelAnimationFrame(frame);frame=0;
    const w=angle%2?img.height:img.width,h=angle%2?img.width:img.height;
    const fit=Math.min(c.width/w,c.height/h),cover=Math.max(c.width/w,c.height/h);
    // El extremo izquierdo siempre conserva la imagen completa, incluso al girarla.
    const k=fit*Math.pow(4*cover/fit,Number(zoom.value)/4);
    const limit=(v,r)=>r<0.001?0:Math.min(r,Math.max(-r,v));
    x=limit(x,(w*k-c.width)/2);y=limit(y,(h*k-c.height)/2);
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
    try{place.nueva=c.toDataURL('image/jpeg',.82)}
    catch{toast('Selecciona la foto desde tu galería para editarla');d.close();return}
    d.close();render();
  };
  d.showModal();center();
}
