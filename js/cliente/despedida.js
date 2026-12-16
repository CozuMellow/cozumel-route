// Un único destino para la reseña, también al escanear desde otro dispositivo.
function codigoResena(){
 const q=qrcode(0,'H');q.addData(enlaceReview());q.make();
 const n=q.getModuleCount(),m=n+8,c=m/2;
 let grid='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(!q.isDark(y,x)||Math.max(Math.abs(y+4.5-c),Math.abs(x+4.5-c))<=4)continue;
  grid+=`<rect x="${x+4}" y="${y+4}" width="1.02" height="1.02" rx=".13"/>`
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${m} ${m}" role="img" aria-label="QR TripAdvisor"><rect width="100%" height="100%" fill="white"/><g fill="#131639">${grid}</g>
 <g transform="translate(${c} ${c})" fill="#07172b"><circle r="4.25" fill="#48eaca"/><path d="M-4-1.9H4L0 2.7Z"/>
 ${[-1.7,1.7].map(x=>`<circle cx="${x}" r="1.6" stroke="#07172b" stroke-width=".52" fill="white"/><circle cx="${x}" r=".8"/>`).join('')}</g></svg>`
}
function abrirResena42(en){
 const d=modalCM('Jeep Riders Cozumel',`<div class="scan42">${codigoResena()}<p>${en?'Scan with another phone':'Escanea con otro celular'}</p>${link42(en)}</div>`);
 d.classList.add('qr42');d.querySelector('.x').setAttribute('aria-label',en?'Close':'Cerrar')
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-tripqr]');
 if(b){e.preventDefault();e.stopPropagation();abrirResena42(b.dataset.tripqr==='en')}
},true);
function link42(en){
 return `<a href="${enlaceReview()}" class="review42" target="_blank" rel="noopener noreferrer">${en?'Review on TripAdvisor':'Dejar reseña en TripAdvisor'} ↗</a>`
}
function cmResena(en,t){
 if(!t||isT(t))return '';
 return `<div class="trip42">${link42(en)}<button type="button" data-tripqr="${en?'en':'es'}" aria-label="${en?'Show QR code':'Ver código QR'}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM11 12h4v3h3v4M12 16v3M18 11v2"/></svg>QR</button></div>`
}
function tiempo42(t,en){
 const v=t.vence??venceDe(t);
 if(!v||v<=Date.now())return '';
 const fecha=new Date(v-1).toLocaleDateString(en?'en-US':'es-MX',{day:'numeric',month:'short',timeZone:'America/Cancun'});
 return `<div class="plazo42" data-vence="${v}" data-en="${+!!en}">◷ ${en?'Link expires in':'La liga vence en'} <b class="vt">${faltaTxt(v-Date.now(),en)}</b> · ${fecha}</div>`
}
let qrFinal46='';
function cierre42(t,en,vencida){
 const L=(a,b)=>en?b:a,taxi=t&&isT(t);
 const guia=t&&!taxi?esc(guiaDe(t).trim().split(/\s+/)[0]):'';
 const nombre=!vencida&&t?esc(first(t)):'';
 const titulo=nombre?L('¡Gracias, '+nombre+'!','Thank you, '+nombre+'!'):L('¡Gracias por visitarnos!','Thank you for visiting!');
 const marca=t?(taxi?'Taxi 31':'Jeep Riders Cozumel'):'Cozumel';
 const hecho=t&&(t.finalizado||t.estado==='terminado'||t.run?.end)&&t.estado!=='cancelado';
 const plazo=vencida?btnCM('quitar',L('Cómo quitar la aplicación','How to remove the app'),'','plazo42'):tiempo42(t,en);
 return `<section class="costa42">
 <header><strong>${marca}</strong><h1>${titulo}</h1>
 <p>${guia?L('En Cozumel siempre tendrás un amigo.','You’ll always have a friend in Cozumel.')+' <b>— '+guia+'</b>':L('Fue un gusto acompañarte. ¡Hasta pronto!','It was a pleasure to be part of your day. See you soon!')}</p></header>
 ${plazo}
 ${t&&!taxi?`<div class="opinion46"><strong>${L('¿Cómo fue tu experiencia?','How was your experience?')}</strong>
 <span>${L('Escanea el código o toca el botón','Scan the code or tap the button')}</span>
 ${qrFinal46||(qrFinal46=codigoResena())}${link42(en)}</div>`:''}
 ${hecho?tarjetaVoto46(t,en):''}
 ${galleryCM(t,en)}
 ${t&&!externo(t)?`<a class="coffee42" href="${CAFE}" target="_blank" rel="noopener">${ICB} ${L('Invítame un café','Buy me a coffee')}</a>`:''}
 ${cmGuia(en,'arrecife')}
 <footer>Made with <span>♥</span> in Cozumel · Powered by <b>CozuMellow</b></footer></section>`
}
function cmCaducada(en,t=fin46||memories?.marca){return cierre42(t,en,true)}
