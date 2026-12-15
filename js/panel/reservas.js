/* Ruta CozuMellow · Panel de Fernando: mensajes, día, formulario, JRC, cierre, dinero, historial, liga/QR, ventanitas, Mis lugares, avisos, reloj y barcos */
/* ---------- leer el mensaje de WhatsApp de Arma tu tour ---------- */
/* ---------- mensaje de operación (tu jefe o una agencia) ---------- */
const MESES={enero:1,febrero:2,marzo:3,abril:4,mayo:5,junio:6,julio:7,agosto:8,septiembre:9,setiembre:9,octubre:10,noviembre:11,diciembre:12};
const h12=s=>{const m=String(s||'').match(/(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s*m\b/i)||String(s||'').match(/\b(\d{1,2}):(\d{2})\b/);if(!m)return '';let h=+m[1];const mi=+(m[2]||0);if(m[3]){const pm=/p/i.test(m[3]);if(h===12)h=pm?12:0;else if(pm)h+=12}return pad(h)+':'+pad(mi)};
// Palabras que llevan a tus lugares (para los "Incluye")
const KW=[[/costa este|east coast/i,'ce'],[/tequila/i,'tq'],[/almuerzo|comida|lunch/i,'cm'],[/snorkel|esn[oó]rquel/i,'sn'],[/san gervasio|ruinas/i,'sg'],[/cenote/i,'jd'],[/punta sur|faro/i,'ps'],[/centro|artesan/i,'ct'],[/ma[ií]z/i,'pm'],[/cueva/i,'rb'],[/club de playa|beach club/i,'bp'],[/cocina|cooking/i,'co']];
// El idioma del cliente: lo que diga el mensaje; si no, la clave del teléfono; si no, inglés
function idiomaDe(t,tel){
  if(/en español|in spanish|habla español|idioma:\s*espa|mexican[oa]s?\b/i.test(t))return 'es';
  if(/en ingl[eé]s|in english|idioma:\s*ingl|american[oa]s?\b|estadounidense/i.test(t))return 'en';
  return /^\s*\+?\s*52[\s\d-]{10,}/.test(tel||'')?'es':'en';
}
const MUELLES=[[/langosta/i,'Punta Langosta'],[/puerta\s*maya/i,'Puerta Maya'],[/\bssa\b|internacional|international/i,'International Pier (SSA)']];
const muelleDe=s=>(MUELLES.find(m=>m[0].test(s||''))||[])[1]||'';
// Punto de encuentro en los dos idiomas. "revisar" = el inglés no trae los detalles del mensaje
/* lugar de encuentro al inglés: cambia las palabras comunes y deja los nombres */
const aIngles=x=>[[/^a la salida (del|de la|de)\s+/i,'At the exit of '],[/^en (el |la )?/i,'At '],[/\bjunto a(l)?\s+/gi,'next to '],[/\bfrente a(l)?\s+/gi,'across from '],[/\ba un lado de(l)?\s+/gi,'next to '],[/\b(la )?entrada (del|de la|de)\s+/gi,'the entrance of '],[/\s+de (?=[A-ZÁÉÍÓÚ0-9])/g,' at ']].reduce((r,[a,b])=>r.replace(a,b),x).replace(/\.$/,'');
function meetDe(p,enc){
  const muelle=muelleDe(enc)||muelleDe(p.pier)||String(p.pier||'').replace(/^muelle\s+(de\s+)?/i,'');
  const base=meetDefault(Object.assign({},p,{pier:muelle}));
  if(!enc)return base;
  const simple=/^(a la salida del |en el |en la salida del )?muelle[^,.;]*$/i.test(enc)&&muelle;
  return{es:enc,en:simple?base.en:aIngles(enc),revisar:!simple};
}
function parseOp(t){
  const p=blank(),get=re=>((t.match(re)||[])[1]||'').trim();
  const d=t.match(/(\d{1,2})\s+de\s+([a-záéíóú]+)(?:\s+(?:de|del)\s+(\d{4}))?/i);
  if(d&&MESES[d[2].toLowerCase()]){const mo=MESES[d[2].toLowerCase()],now=new Date(),y0=now.getFullYear();
    const ys=d[3]?[+d[3]]:[y0-1,y0,y0+1];p.date=ys.map(y=>`${y}-${pad(mo)}-${pad(+d[1])}`).sort((a,b)=>Math.abs(new Date(a)-now)-Math.abs(new Date(b)-now))[0]}
  else if(/\bmañana\b/i.test(t)){const x=new Date();x.setDate(x.getDate()+1);p.date=ymd(x)}
  p.hora=h12(get(/Hora:\s*([^\n]*)/i));
  const pax=get(/Pax:\s*([^\n]*)/i),a=pax.match(/(\d+)\s*adult/i),n=pax.match(/(\d+)\s*(?:niñ|menor|child|infant|kid|beb)/i);
  p.a=a?+a[1]:(+(pax.match(/\d+/)||[2])[0]);p.n=n?+n[1]:0;
  p.client=get(/Cliente:\s*([^\n]*)/i);p.tel=get(/Tel(?:éfono)?:\s*([^\n]*)/i);
  p.agencia=get(/Agencia:\s*([^\n]*)/i);
  const res=get(/Reserva:\s*([^\n]*)/i),ref=get(/Referencia[^:\n]*:\s*([^\n]*)/i);p.reserva=[res,ref&&'Ref. '+ref].filter(Boolean).join(' · ');
  const tour=get(/Tour:\s*([^\n]*)/i);if(/buggy/i.test(tour))p.v='buggy';
  const ship=get(/Crucero:\s*([^\n]*)/i);
  if(ship){p.p='cru';p.ship=ship;p.pier=get(/Muelle:\s*([^\n]*)/i);p.arr=h12(get(/Llegada:\s*([^\n]*)/i));p.dep=h12(get(/Zarpe:\s*([^\n]*)/i))}
  else if(/ferry/i.test(t))p.p='fer';else{p.p='hot';p.place=get(/(?:Hotel|Recogida|Pickup):\s*([^\n]*)/i)}
  p.auto=p.p==='cru';
  p.lang=idiomaDe(t,p.tel);
  const enc=get(/Encuentro[^:\n]*:\s*([^\n]*)/i).replace(/\s*Pendiente de confirmar[^.]*\.?/i,'').trim();
  p.meet=Object.assign(meetDe(p,enc),{mapa:''});p.meetAuto=!enc;
  const extra=[];
  ((t.split(/Incluye:/i)[1]||'').split('\n')).forEach(l=>{const m=l.match(/^\s*[•\-*]\s*(.+?)\.?\s*$/);if(!m)return;const x=m[1];
    const ids=KW.filter(k=>k[0].test(x)).map(k=>k[1]).filter(id=>CAT[id]&&!p.stops.some(s=>s.id===id));
    const mine=LUG.find(c=>c.n&&x.toLowerCase().includes(c.n.toLowerCase())&&!p.stops.some(s=>s.id===c.id));
    if(mine)p.stops.push({id:mine.id,n:mine.n,m:+mine.m||0});
    else if(ids.length)ids.forEach(id=>p.stops.push({id,n:CAT[id].n,m:+CAT[id].m||0}));
    else if(/nevera|hielera|cerveza|refresco|agua|bebida|snack/i.test(x))extra.push(x);
    else p.stops.push({id:'',n:x.replace(/^(Recorrido|Visita)\s+(por|a)\s+(la\s+|el\s+)?/i,s=>'').replace(/^./,c=>c.toUpperCase()),m:30})});
  const des=get(/Desembarque[^:\n]*:\s*([^\n]*)/i);
  p.notes=[tour&&'Tour: '+tour,des&&'Desembarque: '+des,/Pendiente de confirmar/i.test(t)&&'Encuentro pendiente de confirmar con el cliente',extra.length&&'Incluye: '+extra.join('; ')].filter(Boolean).join('\n');
  return p;
}
function parseMsg(t){
  if(/Cliente:|Pax:|Agencia:/i.test(t)&&!/Arma tu tour|armé mi tour|built my tour/i.test(t))return parseOp(t);
  const p=blank(),get=re=>((t.match(re)||[])[1]||'').trim();
  p.lang=/armé mi tour|Fecha:/i.test(t)?'es':'en';
  const f=get(/(?:Fecha|Date):\s*(\d{4}-\d{2}-\d{2})/i);if(f)p.date=f;
  const per=get(/(?:Personas|People):\s*([^\n]*)/i);
  const a=per.match(/(\d+)\s*adult/i),n=per.match(/(\d+)\s*(?:niñ|menor|child|infant|kid|beb)/i);if(a)p.a=+a[1];p.n=n?+n[1]:0;
  if(/(?:Vehículo|Vehicle):\s*buggy/i.test(t))p.v='buggy';
  const pk=get(/(?:Recogida|Pickup):\s*([^\n]*)/i);
  p.p=/ferry/i.test(pk)?'fer':/hotel/i.test(pk)?'hot':'cru';
  const rest=(pk.split('·')[1]||'').trim();
  if(p.p==='cru'&&rest){const m=rest.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);if(m){p.arr=m[1].padStart(5,'0');p.dep=m[2].padStart(5,'0')}p.ship=rest.replace(/\s*\(.*$/,'').replace(/\s*\d{1,2}:\d{2}\s*[–-].*$/,'').trim()}
  if(p.p==='hot')p.place=rest;
  if(p.p!=='cru')p.auto=false;
  const sec=(t.split(/(?:Paradas|Stops):/i)[1]||'').split(/⏱️|(?:Tiempo estimado|Estimated time)/i)[0];
  sec.split('\n').forEach(l=>{const m=l.match(/^\s*[•\-*]\s*(.+)$/);if(!m)return;const name=m[1].trim(),lo=name.toLowerCase();
    const x=ATS.find(x=>x[2].toLowerCase()===lo||x[3].toLowerCase()===lo);
    if(x){const c=CAT[x[0]];p.stops.push({id:x[0],n:c?c.n:x[2],m:c?c.m:x[4]})}else if(!/recomiendes|recommendation/i.test(name))p.stops.push({id:'',n:name,m:30})});
  p.notes=get(/(?:Notas|Notes):\s*([^\n]*)/i);
  p.client=get(/(?:Mi nombre es|My name is):[ \t]*([^\n]*)/i);
  p.meet=Object.assign(meetDefault(p),{mapa:''});
  p.agencia='Arma tu tour';
  return p;
}

