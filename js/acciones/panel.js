// Navegación, avisos, calendario, cruceros y reportes.
const accionesPanel = {
  avtipo:d=>{guardaPush({off:PUSH.off.includes(d.k)?PUSH.off.filter(x=>x!==d.k):[...PUSH.off,d.k]})},
  avactivar:()=>{activaAvisos();return false},
  hora:d=>{reloj={w:d.w,m:toMin(d.v)??540}},
  hh:d=>{reloj.m=+d.n*60+reloj.m%60},
  hm:d=>{reloj.m=reloj.m-reloj.m%60+ +d.n},
  hmas:d=>{reloj.m=(reloj.m+ +d.n+1440)%1440},
  hapv:d=>{if(ampm(reloj.m)!==d.v)reloj.m=(reloj.m+720)%1440},
  hno:()=>{reloj=null},
  hok:()=>{if(reloj.w==='chk'){if(ckHoraOk(reloj.m)===false)return false;reloj=null;return}const v=fromMin(reloj.m);if(reloj.w==='draft')draft.hora=v;else sel().hora=v;reloj=null},

  who:d=>{who=d.k},
  hv:d=>{hv=d.k},fq:d=>{fq=d.k},fe:d=>{fe=d.k},

  logout:()=>{API.signOut();return false},
  go:d=>{if(d.v==='rep')repMode=V.v==='hist'?per:'sem';V={v:d.v};sheet=null;draft=null;porBorrar=null},
  calexpand:()=>{abrirCalendario31();return false},
  caltoggle:()=>{S.day=today();S.sel=null},
  calnav:d=>{S.day=addDays(S.day,7*d.n);S.sel=null},
  calmes:d=>{const [y,m,a]=S.day.split('-').map(Number),n=Number(d.n);if(![-1,1].includes(n))return false;const fecha=new Date(y,m-1+n,1);fecha.setDate(Math.min(a,new Date(fecha.getFullYear(),fecha.getMonth()+1,0).getDate()));S.day=ymd(fecha);S.sel=null},
  pick:d=>{S.day=d.d;S.sel=null},
  sel:d=>{S.sel=d.id},
  ficha_t:()=>jornada.abrir(sel()),
  sheet:d=>{sheet=d.s},
  close:()=>{sheet=null},

  cierre:d=>{V={v:'cierre',id:d.id};sheet=null},
  detail:d=>{V={v:'detalle',id:d.id}},



  addbot:()=>{const n=document.querySelector('#botn').value.trim();if(n&&!S.precios.botellas.some(b=>b.n===n))S.precios.botellas.push({n,p:''})},
  per:d=>{per=d.k},
  week:d=>{wk+=+d.n},
  rep:d=>{repMode=d.k},

  vercap:d=>{const ver=x=>{if(!x){toast('No encontré la captura');return}const m=document.createElement('div');m.className='capver';m.innerHTML=`<img src="${x}" alt="Captura de la reseña"><button class="btn">CERRAR</button>`;m.querySelector('button').onclick=()=>m.remove();document.body.appendChild(m)};
    if(CAPS[d.id])ver(CAPS[d.id]);else API.getCap(d.id).then(x=>ver(CAPS[d.id]=x),()=>toast('Sin señal: no se pudo abrir'));return false},
  quitares:d=>{if(armed!=='res'+d.id){armed='res'+d.id;setTimeout(()=>armed=0,4000);toast('Toca otra vez para borrarla');return false}armed=0;S.resenas=S.resenas.filter(r=>r.id!==d.id);API.delCap(d.id).catch(()=>{})},
  barcosv:()=>{BDAY=S.day;sheet='bdia';refrescarBarcos()},
  bdn:d=>{BDAY=addDays(BDAY||S.day,+d.n)},
  breintenta:()=>{cargaBarcos()},
  bdia:d=>{S.day=addDays(S.day,+d.n);S.sel=null},

  rt:d=>{rt=d.k},
  copiarrep:()=>{copiar(repTexto()).then(()=>toast('✓ Texto copiado'),()=>toast('No se pudo copiar'));return false},
};
