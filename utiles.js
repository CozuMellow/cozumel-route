/* Ruta CozuMellow · Ayudas generales: textos, horas de Cozumel y plan del tour */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const rnd=()=>{const a=new Uint8Array(24);crypto.getRandomValues(a);return Array.from(a,b=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b&63]).join('')};
/* ---------- tiempo ---------- */
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>ymd(new Date());
const fmt=ms=>{ms=Math.max(0,ms);const t=Math.floor(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return h?`${h}:${pad(m)}:${pad(s)}`:`${pad(m)}:${pad(s)}`};
const fmin=ms=>{const m=Math.round(Math.abs(ms)/60000);return m>=60?`${Math.floor(m/60)} h ${pad(m%60)} min`:`${m} min`};
const hm=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return r?(h?`${h} h ${r} min`:`${r} min`):`${h} h`};
/* las horas siempre en hora de Cozumel (UTC-5 todo el año), aunque el teléfono traiga la del barco */
const fmtCZ=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Cancun',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const clock=t=>fmtCZ.format(t);
const tsCoz=(date,min)=>{const[y,mo,d]=date.split('-').map(Number);return Date.UTC(y,mo-1,d,5,min)};
const toMin=s=>/^\d{1,2}:\d{2}$/.test(s||'')?+s.split(':')[0]*60+ +s.split(':')[1]:null;
const fromMin=m=>`${pad(Math.floor(((m%1440)+1440)%1440/60))}:${pad(((m%60)+60)%60)}`;
const hhmm=s=>/^\d{4}$/.test(s||'')?s.slice(0,2)+':'+s.slice(2):'';
const dayTs=(date,min)=>{const[y,mo,d]=date.split('-').map(Number);return new Date(y,mo-1,d,0,min).getTime()};
const dayName=(date,lang)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return '';const[y,m,d]=date.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(lang==='en'?'en-US':'es-MX',{weekday:'long',day:'numeric',month:'long'})};
const money=(v,c)=>(c==='MXN'?'$':'US$')+Number(v||0).toLocaleString('en-US',{maximumFractionDigits:2})+(c==='MXN'?' MXN':'');

/* ---------- plan del tour ---------- */
function backLabel(p,en){if(p.fin)return en?'Drop-off: '+finNom(p,1):'Los dejamos en: '+finNom(p);if(p.enc==='ho')return en?'Back to your hotel':'Regreso al hotel';if(en)return p.p==='cru'?'Back to the cruise pier':p.p==='fer'?'Back to the ferry pier':'Back'+(p.place?' to '+p.place:'');return p.p==='cru'?'Regreso al muelle de cruceros':p.p==='fer'?'Regreso al muelle de ferris':'Regreso'+(p.place?' a '+p.place:'')}
// Cierre amable del itinerario: no implica que el tour ya haya terminado.
function mensajeRegreso(t,en){
 const nombre=String(t.client||'').trim().split(/\s+/)[0];
 const saludo=nombre?nombre+', ':'';
 return en?saludo+(nombre?'enjoy':'Enjoy')+' this last stretch and take a little piece of Cozumel home in your heart.':saludo+(nombre?'disfruta':'Disfruta')+' este último tramo y llévate un pedacito de Cozumel en el corazón.';
}

function meetDefault(p){
  if(p.p==='cru')return{es:'A la salida del muelle de cruceros'+(p.pier?' '+p.pier:''),en:'As you walk out of the cruise pier'+(p.pier?' ('+p.pier+')':'')};
  if(p.p==='fer')return{es:'A la salida del muelle de los ferris, en el centro',en:'As you leave the downtown ferry pier'};
  return{es:p.place?'En '+p.place:'',en:p.place?'At '+p.place:''};
}
/* calificación del cliente: viaja como mensaje del chat que empieza con ★N (no hace falta cambiar reglas) */
const CALRE=/^★([1-5])\b/;
function califDe(t){let v=null;(t.chat||[]).forEach(m=>{if(m.de==='c'){const x=CALRE.exec(m.txt||'');if(x)v=+x[1]}});return voto46(t)||t.myRate||v}
const estrellas=n=>'★'.repeat(n)+'☆'.repeat(5-n);
/* la liga del cliente caduca sola: fin del día del tour + N días (dura: 'dia' | '1' | '3' | '7' | 'no') */
const DURA=[['dia','Hasta el fin del día del tour'],['1','1 día después del tour'],['3','3 días después'],['7','1 semana después'],['no','Sin límite']];
function venceDe(t){if(t.hasta)return endOfDay(t.hasta);const d=t.dura||'1';if(d==='no'||!t.date)return 0;return Date.parse(t.date+'T00:00:00-05:00')+864e5*(1+({dia:0,'1':1,'3':3,'7':7}[d]||0))}
const faltaTxt=(ms,en)=>{const m=Math.max(0,Math.round(ms/6e4)),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;return d?`${d} ${en?'d':'d'} ${h} h`:h?`${h} h ${mi} min`:`${mi} min`};
function blank(){return{id:uid(),estado:'pendiente',dura:'3',client:'',tel:'',lang:'en',date:today(),a:2,n:0,v:'jeep',p:'cru',ship:'',arr:'',dep:'',pier:'',place:'',limit:'',auto:true,hora:'',drive:20,rt:1,rev:false,vueltaCompleta:false,stops:[],notes:'',
  meet:{es:'',en:'',mapa:''},meetAuto:true,precio:'',moneda:'USD',anticipo:'',metodo:'',pagado:false,propina:'',monedaP:'USD',comision:'',comisionA:'',agencia:'',reserva:'',clave:rnd(),liga:true,sug:true,no:[],run:null,creado:Date.now()}}
function segsOf(p){const s=[];p.stops.forEach((x,i)=>{s.push({k:'d',n:'Manejo a '+x.n,en:'Driving to '+(CAT[x.id]?CAT[x.id].en:(x.en||x.n)),plan:legMin(p,i),to:x.id||''});s.push({k:'s',id:x.id||'',n:x.n,en:CAT[x.id]?CAT[x.id].en:(x.en||x.n),plan:+x.m||0})});
  if(s.length)s.push({k:'d',n:backLabel(p),en:backLabel(p,1),plan:legMin(p,p.stops.length),last:1});return s}
function startMin(p){const h=toMin(p.hora);if(h!=null)return h;if(p.p==='cru'&&toMin(p.arr)!=null)return toMin(p.arr)+30;return null}
const isLive=t=>t&&t.run&&!t.run.end;

