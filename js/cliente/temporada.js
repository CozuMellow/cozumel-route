// Un ajuste del panel. Solo viaja el identificador público en las vistas de cliente.
const temas42={off:'Sin decoración',navidad:'Navidad',anio:'Año Nuevo',primavera:'Primavera',verano:'Verano'};
function tema42(valor){return Object.hasOwn(temas42,valor)?valor:'off'}
const claveTema42='decoracion_global_v1';
let actual42='off',desuscribir42,reintento42,intentos42=0;
function escucharTema42(){
 clearTimeout(reintento42);
 if(typeof desuscribir42==='function')desuscribir42();
 desuscribir42=API.watchPub(claveTema42,o=>{
  intentos42=0;actual42=tema42(o?.t?.tema);
  const menu=document.getElementById('elegir-temporada');
  if(menu)menu.value=actual42;
  if(V?.v==='cliente')temporada42()
 },()=>{actual42='off';if(!CLIENTE)toast('No se pudo consultar la temporada');else if(intentos42++<3)reintento42=setTimeout(escucharTema42,30000*intentos42)})
}
document.addEventListener('change',async e=>{
 const menu=e.target;
 if(menu.id!=='elegir-temporada'||CLIENTE||!ready||V.v!=='datos')return;
 menu.disabled=true;
 try{
  await API.savePub(claveTema42,{activo:true,t:{tema:tema42(menu.value)}});
  toast('Temporada actualizada')
 }catch{menu.value=actual42;toast('No se pudo guardar la temporada')}
 finally{menu.disabled=false}
});
function selector42(){
 return `<label class="card">Temporada · todas las ligas de clientes
 <select id="elegir-temporada">${Object.entries(temas42).map(([k,n])=>`<option value="${k}" ${actual42===k?'selected':''}>${n}</option>`).join('')}</select>
 <small>Se aplica al elegir. Las campanas de Navidad solo suenan al tocarlas. La cuenta regresiva aparece del 25 al 31 de diciembre.</small></label>`
}
function anio42(ms,en){
 // Cozumel, UTC−5. Mantener el saludo del año natural hasta finales de noviembre.
 const local=new Date(ms-18000000),y=local.getUTCFullYear(),dic=local.getUTCMonth()===11;
 const fin=Date.UTC(y+1,0,1,5),faltan=Math.ceil((fin-ms)/1000);
 if(!dic||faltan>604800)return (en?'Happy ':'¡Feliz ')+(dic?y+1:y)+'!';
 const dos=x=>String(x).padStart(2,'0');
 return (y+1)+' · '+Math.floor(faltan/86400)+' d '+[Math.floor(faltan/3600)%24,Math.floor(faltan/60)%60,faltan%60].map(dos).join(':')
}
function temporada42(){
 const vieja=document.getElementById('temporada42');
 const fin=V.expirada||app()?.classList?.contains?.('cm-farewell');
 const tema=V.v!=='cliente' || (!fin&&clPage!==0)||fmAbierto()||sheet?'off':
 actual42;
 if(tema==='off'){vieja?.remove();return}
 const en=document.documentElement.lang==='en';
 const host=document.querySelector(fin?'.costa42':'.cm-welcome header.cm-sky');
 if(!host){vieja?.remove();return}
 const key=tema+en+!!fin;
 let capa=vieja;
 if(!vieja||vieja.dataset.key!==key||vieja.parentNode!==host){
  vieja?.remove();capa=document.createElement('div');capa.id='temporada42';capa.dataset.key=key;
  const adornos={navidad:'🎄',anio:'✨',primavera:'🌸 🐝',verano:'☀️'};
  capa.innerHTML=`<span aria-hidden="true">${adornos[tema]}</span>`;
  if(tema==='navidad'){
   capa.innerHTML+=`<i aria-hidden="true">🎅🏻 🛷</i><button type="button" aria-label="${en?'Play bells':'Tocar campanas'}">🔔</button>`;
   capa.querySelector('button').onclick=e=>{e.stopPropagation();campanas42()}
  }
  if(!fin&&tema==='anio')capa.innerHTML+='<output aria-live="off"></output>';
  host.append(capa)
 }
 const reloj=capa.querySelector('output');
 if(reloj){const txt=anio42(Date.now(),en);if(reloj.textContent!==txt)reloj.textContent=txt}
}
let sonido42;
async function campanas42(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio||sonido42)return;
 try{
  const ctx=sonido42=new Audio();
  setTimeout(()=>{ctx.close().catch(()=>{});sonido42=null},1900);
  await ctx.resume();
  [988,1319,1568].forEach((hz,i)=>{
   const a=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime+i*.22;
   a.frequency.value=hz;g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.045,s+.012);
   g.gain.exponentialRampToValueAtTime(.0001,s+1);a.connect(g).connect(ctx.destination);a.start(s);a.stop(s+1)
  })
 }catch{sonido42=null}
}
