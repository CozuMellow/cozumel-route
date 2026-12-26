/* ---------- liga y QR ---------- */
const TRIP='/UserReviewEdit-g150809-d12845134-Jeep_Riders_Cozumel-Cozumel_Yucatan_Peninsula.html';
const CAFE='https://buymeacoffee.com/cozumellow';
/* iconos oficiales: el vaso es el mismo de la guía; el de WhatsApp viene del paquete simple-icons */
const ICM='<svg class="bi ml" viewBox="-4 -4 32 32" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="M3 7l9 6.5L21 7"/></svg>';
const ICB='<img class="bi" src="'+graficosCM.bmc+'" alt="" width="30" height="30">';
const ICW='<svg class="bi wa" viewBox="-4 -4 32 32" aria-hidden="true"><path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
const ligaDe=t=>location.origin+location.pathname+'?t='+t.clave+'&modo='+quienDe(t);
const cerrada=t=>!!finVista(t);
const first=t=>(t.client||'').trim().split(' ')[0];
const waHref=txt=>{let n=((S.datos||{}).wa||PERFIL.wa||'').replace(/\D/g,'');if(n.length===10)n='52'+n;return'https://wa.me/'+n+'?text='+encodeURIComponent(txt)};
const logo=new Image();let logoOk=false,qrMemo={};logo.onload=()=>{logoOk=true;qrMemo={};if(S&&(ready||CLIENTE&&S.tours.length))render()};logo.src='icon-192.png';
const logoJ38=new Image();let jOk38=false;
logoJ38.onload=()=>{jOk38=true;qrMemo={};if(S&&ready&&sheet==='liga')render()};logoJ38.src='img/jeep-riders-sello.jpg';
function qrImg(url,j=false){
  const cache=(j?'jrc:':'')+url;
  if(qrMemo[cache])return qrMemo[cache];
  const q=qrcode(0,'H');q.addData(url);q.make();
  const n=q.getModuleCount(),P=3,W=840,u=W/(n+2*P),cv=document.createElement('canvas');cv.width=cv.height=W;
  const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,W,W);g.addColorStop(0,'#3b1a8e');g.addColorStop(1,'#a3217f');
  x.fillStyle='#fff';x.fillRect(0,0,W,W);x.fillStyle=x.strokeStyle=g;
  const box=(px,py,w,r)=>{x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+w,r);x.arcTo(px+w,py+w,px,py+w,r);x.arcTo(px,py+w,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()};
  const k=Math.floor(n*.25)|1,a0=(n-k)/2,eye=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7),mid=(r,c)=>(j?jOk38:logoOk)&&r>=a0&&r<a0+k&&c>=a0&&c<a0+k;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c)&&!eye(r,c)&&!mid(r,c)){x.beginPath();x.arc((c+P+.5)*u,(r+P+.5)*u,u*.47,0,7);x.fill()}
  for(const[r,c]of[[0,0],[0,n-7],[n-7,0]]){x.lineWidth=u;box((c+P+.5)*u,(r+P+.5)*u,6*u,1.9*u);x.stroke();box((c+P+2)*u,(r+P+2)*u,3*u,u);x.fill()}
  if(j?jOk38:logoOk){const L=(k-.8)*u,o=(a0+P+.4)*u;x.save();box(o,o,L,L*.24);x.clip();x.drawImage(j?logoJ38:logo,o,o,L,L);x.restore()}
  qrMemo['cv:'+cache]=cv;return qrMemo[cache]=cv.toDataURL('image/png');
}
/* imagen horizontal para WhatsApp (16:9): el QR no se recorta en la vista previa */
function qrCard(t){const url=ligaDe(t),cache=(jeep(t)?'jrc:':'')+url;qrImg(url,jeep(t));const q=qrMemo['cv:'+cache],en=t.lang==='en',W=1280,H=720,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a0f5e');g.addColorStop(.55,'#5b1a7a');g.addColorStop(1,'#b0216f');x.fillStyle=g;x.fillRect(0,0,W,H);
  const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
  x.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<5;i++){x.beginPath();x.arc(1100-i*40,120+i*20,260-i*40,0,7);x.fill()}
  const S=600,ox=60,oy=60;x.save();x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=30;rr(ox,oy,S,S,36);x.fillStyle='#fff';x.fill();x.restore();x.drawImage(q,ox+12,oy+12,S-24,S-24);
  const tx=720;x.textBaseline='top';x.fillStyle='#ffd84a';x.font='800 34px system-ui,sans-serif';x.fillText(jeep(t)?'Jeep Riders Cozumel Tours':'CozuMellow Tour Guide',tx,96,500);
  x.fillStyle='#fff';x.font='900 58px system-ui,sans-serif';const nom=(en?'Hi ':'¡Hola, ')+first(t)+(en?'!':'!');
  let fs=58;while(x.measureText(nom).width>W-tx-50&&fs>34){fs-=2;x.font=`900 ${fs}px system-ui,sans-serif`}x.fillText(nom,tx,150);
  x.font='700 36px system-ui,sans-serif';x.fillStyle='#f4e9ff';const ln=en?['Your tour companion 🚙','Stops, times and','live countdown']:['Tu compañero de tour 🚙','Paradas, horarios y','cuenta regresiva en vivo'];ln.forEach((l,i)=>x.fillText(l,tx,240+i*48));
  rr(tx,420,W-tx-60,110,28);x.fillStyle='rgba(57,255,156,.18)';x.fill();x.strokeStyle='#39ff9c';x.lineWidth=3;x.stroke();
  x.fillStyle='#7dffbf';x.font='800 32px system-ui,sans-serif';x.fillText(en?'📷 Scan the code':'📷 Escanea el código',tx+28,438);x.font='600 27px system-ui,sans-serif';x.fillStyle='#e8fff4';x.fillText(en?'or tap the link in the message':'o toca la liga del mensaje',tx+28,482);
  x.font='600 24px system-ui,sans-serif';x.fillStyle='rgba(255,255,255,.7)';x.fillText(en?'Private link · no app needed':'Liga privada · sin descargar nada',tx,600);
  return cv.toDataURL('image/png')}
const qrTag=(t,w)=>`<img class="qr" style="width:${w}px" src="${qrImg(ligaDe(t),jeep(t))}" alt="Código QR de la liga">`;
function ligaMsg(t){
 const en=t.lang==='en',L=(a,b)=>en?b:a;
 const items=[
  L('¡Hola, ','Hi ')+first(t)+'! 👋🌴 '+saludo38(t,en)+' '+gracias(t,en),
  L('🚙 *¡Tu tour, a tu manera!*','🚙 *Your tour, your way!*'),
  L('Descubre Cozumel a tu ritmo. ¡Personalicemos juntos tu aventura!','Discover Cozumel at your own pace. Let’s customize your adventure together!'),
  '━━━━━━━━━━━━━━',
  L('👇 *ABRE TU TOUR PRIVADO*','👇 *OPEN YOUR PRIVATE TOUR*'),
  L('¡Todo lo que necesitas para tu aventura en un solo lugar!','Everything you need for your adventure in one place!'),
  [L('📍 Punto de encuentro y horario','📍 Meeting point and schedule'),
   L('🗺️ Itinerario personalizado y mapa interactivo','🗺️ Personalized itinerary and interactive map'),
   L('⏱️ Cuenta regresiva y regreso estimado','⏱️ Live countdown and estimated return time'),
   L('💬 Chat con tu guía','💬 Chat with your personal guide'),
   jeep(t)&&numeroJrc(S.datos?.waPublico)&&L('🏢 Contacto directo con Jeep Riders Cozumel','🏢 Direct contact with Jeep Riders Cozumel')].filter(Boolean).join('\n'),
  '🔗 '+ligaDe(t),
  L('📷 También puedes escanear el código QR de arriba.','📷 Or scan the QR code above.'),
  '━━━━━━━━━━━━━━',
  L('📲 *Guarda tu tour en el teléfono*\nEs gratis, opcional y sin registro. Ábrelo primero con internet para consultar tu itinerario guardado sin conexión. El chat y las actualizaciones requieren internet.','📲 *Save your tour on your phone*\nFree, optional and no sign-up required. Open it online first to access your saved itinerary offline. Chat and live updates require internet.'),
  L('👨‍👩‍👧‍👦 *¿Comparten la aventura?*\nSi viajas con amigos o familiares, comparte esta liga con ellos para que puedan seguir el itinerario, explorar el mapa y mantenerse en contacto.','👨‍👩‍👧‍👦 *Sharing the adventure?*\nTraveling with friends or family? Feel free to share this link with them so everyone can follow the itinerary, explore the interactive map and stay connected throughout the tour.'),
  L('🔒 *Tu privacidad*\nComparte la liga solo con tu grupo. Quien tenga la liga podrá ver el itinerario y el chat grupal.','🔒 *Your privacy*\nPlease share this link only with members of your group. Anyone with the link can access your itinerary and group chat.'),
  t.fotos&&L('📸 *¡Llévate tus recuerdos a casa!*\nAl finalizar tu tour, tus fotografías gratuitas estarán disponibles en Google Drive durante *30 días*. ¡Recuerda descargar tus favoritas antes de que termine ese plazo!','📸 *Take your memories home!*\nAfter your tour, your complimentary photos will be available on Google Drive for *30 days*. Make sure to download your favorites before they’re gone!'),
  L('📱 *Cuando termine tu aventura*\nPuedes eliminar la app de tu teléfono cuando quieras. Sin compromisos, ¡solo grandes recuerdos!','📱 *Once your adventure is over*\nYou can safely remove the app from your phone whenever you like. No commitments, just great memories!'),
  L('¡Nos vemos pronto en Cozumel! 🌴','See you soon in Cozumel! 🌴')];
 return items.filter(Boolean).join('\n\n')
}
function enviarLiga(t){
  const txt=ligaMsg(t),bin=atob(qrCard(t).split(',')[1]),f=new File([Uint8Array.from(bin,c=>c.charCodeAt(0))],'tour-cozumellow.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){
    copiar(txt).then(()=>toast('Mensaje copiado, por si no se pega solo'),()=>{});
    navigator.share({files:[f],text:txt}).then(()=>registrarEntrega(t)).catch(e=>{if(e.name!=='AbortError')toast('No se pudo compartir. Usa “Copiar liga”')});
  }else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();open(waHref(txt),'_blank','noopener');toast('QR descargado: adjúntalo en WhatsApp')}
}
function sheetLiga(t){
 if(window.cmLocal)return '<section class="card"><b>🧪 Solo en este teléfono</b><p>Esta reserva de prueba no genera una liga pública.</p>'+btnCM("cliente","Vista del cliente","","btn")+'</section>';
 const off=closedCM(t),fin=t.estado==='cancelado';
 const estado=vigencia(t,false)+(off?"":'<div class="card" id="cmSuscripciones">🔔 Consultando avisos…</div>');
 const vista=btnCM('cliente',guiaOS.tile('eye','Vista cliente'),'aria-label="Vista del cliente"','btn ghost osVista');
 if(off)return estado+`<div class="card c">El cliente ya no ve datos del tour.</div>`+
   (fin||!t.cerrada?'':btnCM('reabrir','Reactivar liga','','btn'))+vista+memoriaPanel(t);
 return estado+`
 <section class="card liga43">
  <button type="button" class="qr43" data-a="qrbig" aria-label="Ampliar código QR">${qrTag(t,190)}</button>
  <div class="dosLiga43 osAcciones">${btnCM('copy',guiaOS.tile('copy','Copiar liga'),'','btn ghost')}${btnCM('qrbig',guiaOS.tile('qr','Ampliar QR'),'','btn ghost')}
  ${vista}<a class="btn ghost" href="${esc(ligaDe(t))}" target="_blank" rel="noopener">${guiaOS.tile('openLink','Abrir liga')}</a></div>
  <details class="direccionLiga"><summary>Ver enlace</summary><p class="link">${esc(ligaDe(t))}</p></details>
  ${btnCM('enviar',ICW+' Enviar liga + QR','','btn')}
  ${t.enviada?'<small class="g">✓ Entrega confirmada</small>':btnCM('entregada','Confirmar liga entregada','','btn ghost')}
 </section>
 ${memoriaPanel(t)}
 <button class="btn ghost pk" data-a="cerrar">Cerrar liga ahora</button>`
}
function vQr(){
  const t=tour(V.id);
  return `<div class="qrbig"><div class="big">¡Hola, ${esc(first(t))}! 🌴</div><p class="m">Scan to see your tour<br>Escanea para ver tu tour</p>${qrTag(t,310)}<p class="m">${empresa(t)} · Powered by CozuMellow</p></div><button class="btn ghost end" data-a="go" data-v="dia">✕ Cerrar</button><div class="gap"></div>`;
}

// Siempre devolver una promesa, también cuando el navegador bloquea el portapapeles.
async function copiar(texto){
  if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(texto);
  const campo=document.createElement('textarea');
  campo.value=texto;
  campo.style.cssText='position:fixed;left:-9999px;top:0';
  document.body.append(campo);
  try{campo.select();if(!document.execCommand('copy'))throw new Error('Copia no disponible')}
  finally{campo.remove()}
}
