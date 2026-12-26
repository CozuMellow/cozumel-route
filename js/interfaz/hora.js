// Entrada manual de hora, gestos y selector del reloj.
/* escribir la hora con el teclado: 930, 9:30, 1430… (1 a 6 = pm, 7 a 11 = am, 13+ = 24 h) */
function leeHora(v){const d=String(v).replace(/[^\d:]/g,'');let h,mi;
  if(d.includes(':')){const[a,b]=d.split(':');h=+a;mi=+(b||0)}else if(d.length<=2){h=+d;mi=0}else{h=+d.slice(0,-2);mi=+d.slice(-2)}
  if(!d||isNaN(h)||isNaN(mi)||h>23||mi>59)return null;if(h<13){h=h%12;if(h>=1&&h<=6||h===0&&/^0?12/.test(d))h+=12}return h*60+mi}
/* 9 → "9:" · 915 → "9:15" · 1030 → "10:30" (al borrar no se agregan los dos puntos) */
function fmtHora(raw,del){const d=raw.replace(/\D/g,'').slice(0,4);if(!d)return '';const h1=+d[0],hl=d.length===4?2:h1>1?1:d.length>=2&&+d.slice(0,2)<=12?2:1;
  if(d.length<=hl)return d+(!del&&d.length===hl&&(hl===2||h1>1)?':':'');return d.slice(0,hl)+':'+d.slice(hl,hl+2)}
document.addEventListener('input',e=>{if(!e.target.classList.contains('rin')||!reloj)return;
  {const x=e.target,f=fmtHora(x.value,/^delete/.test(e.inputType||''));if(f!==x.value){x.value=f;try{x.setSelectionRange(f.length,f.length)}catch(_){}}}
  let m=leeHora(e.target.value);
  const h=Number(e.target.value.split(':')[0]);
  if(m!==null&&h>=1&&h<=12)m=m%720+(reloj.m>=720?720:0);
  e.target.classList.toggle('mal',m==null&&e.target.value!=='');if(m==null)return;reloj.m=m;
  const r=e.target.closest('.reloj');r.querySelectorAll('.rap button').forEach(b=>marcaHora(b,b.dataset.v===ampm(m)));r.querySelectorAll('[data-a=hh]').forEach(b=>marcaHora(b,+b.dataset.n===Math.floor(m/60)));r.querySelectorAll('[data-a=hm]').forEach(b=>marcaHora(b,+b.dataset.n===m%60))});
document.addEventListener('focusin',e=>{const x=e.target;if(!x.classList.contains('rin'))return;x.select();setTimeout(()=>{if(x.value===x.defaultValue)x.select()},0)});
document.addEventListener('focusout',e=>{if(e.target.classList.contains('rin')&&reloj){e.target.value=hora12(reloj.m);e.target.classList.remove('mal')}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('rin'))e.target.blur()});
// Un toque conserva la entrada numérica. El arrastre modifica solo la columna elegida.
function deslizarHora34(x){
 let arrastre=null;
 x.onpointerdown=e=>{
  if(!reloj||!e.isPrimary||e.button!==0)return;
  const r=x.getBoundingClientRect();
  arrastre={id:e.pointerId,y:e.clientY,m:reloj.m,hora:e.clientX-r.left<r.width*(x.value.indexOf(':')===1 ? .41 : .5),pasos:0};
  x.setPointerCapture(e.pointerId)
 };
 x.onpointermove=e=>{
  const a=arrastre;if(!a||!reloj||e.pointerId!==a.id)return;
  const pasos=Math.trunc((a.y-e.clientY)/18);
  if(pasos===a.pasos)return;
  a.pasos=pasos;a.movido=true;
  reloj.m=a.hora?((a.m+pasos*60)%1440+1440)%1440:a.m-a.m%60+((a.m%60+pasos)%60+60)%60;
  x.value=hora12(reloj.m);x.classList.remove('mal');
  const r=x.closest('.reloj');
  r.querySelectorAll('.rap button').forEach(b=>marcaHora(b,b.dataset.v===ampm(reloj.m)));
  r.querySelectorAll('[data-a=hm]').forEach(b=>marcaHora(b,+b.dataset.n===reloj.m%60))
 };
 x.onpointerup=x.onpointercancel=e=>{
  const a=arrastre;if(!a||a.id!==e.pointerId)return;
  arrastre=null;
  if(!reloj||!a.movido)return;
  if(e.type==='pointercancel')reloj.m=a.m;
  x.blur();document.getElementById('rj')._h=null;pintaReloj()
 }
}
function marcaHora(b,on){
  b.classList.toggle('on',on);
  b.setAttribute('aria-pressed',String(on))
}
function pintaReloj(){
  let e=document.querySelector('#rj');const h=reloj?relojHTML():'';
  if(!e){if(!h)return;e=document.body.appendChild(document.createElement('div'));e.id='rj'}
  if(e._h!==h){e._h=h;e.innerHTML=h;const x=e.querySelector('.rin');if(x)deslizarHora34(x)}
}
