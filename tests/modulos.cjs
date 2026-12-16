// Ejecutar con node tests/modulos.cjs desde la raíz, sin credenciales ni red.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const leer = ruta => fs.readFileSync(ruta, 'utf8');
const html = leer('index.html');
const ensayo = fs.existsSync('sw-ensayo.js');
const cache = leer(ensayo ? 'sw-ensayo.js' : 'sw.js');
const archivos = Array.from(html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css))(?:\?[^"]*)?"/g), m => m[1]);
assert.equal(new Set(archivos).size, archivos.length, 'Hay recursos repetidos');
for (const ruta of archivos) {
  assert(fs.existsSync(ruta), 'Falta ' + ruta);
  assert(cache.includes("'./"+ruta+"'") || cache.includes('"'+ruta+'"'), 'Falta en la caché: '+ruta);
}
const noop = () => {};
const document = {
  addEventListener: noop, querySelector: () => null, querySelectorAll: () => [],
  documentElement: {style: {setProperty: noop}}, createElement: () => ({getContext: () => ({})})
};
const contexto = vm.createContext({
  document, addEventListener: noop, localStorage: {getItem: () => null},
  sessionStorage: {getItem: () => null}, navigator: {}, location: new URL('https://ejemplo.invalid/'),
  URL, URLSearchParams, crypto: require('node:crypto').webcrypto, history: {},
  setInterval: noop, setTimeout: noop, requestAnimationFrame: noop, Image: class {},
  matchMedia: () => ({matches: false, addEventListener: noop}), tourLang: () => 'es', devLang: () => 'es'
});
contexto.window = contexto;
const ejecutar = codigo => vm.runInContext(codigo, contexto);
const grupos = [];
for (const ruta of archivos) {
  // Los adaptadores de conexión e instalación se verifican por separado.
  if (!ruta.endsWith('.js') || /^(beta\/|prueba\.js|inicio38\.js)/.test(ruta)) continue;
  const texto = leer(ruta);
  vm.runInContext(texto, contexto, {filename: ruta});
  if (ruta.startsWith('js/acciones/')) {
    const nombre = texto.match(/const (acciones\w+)\s*=/)[1];
    grupos.push(...ejecutar('Object.keys('+nombre+')'));
  }
  if (ruta === 'app.js') {
    assert.equal(new Set(grupos).size, grupos.length, 'Se repite una acción entre módulos');
    assert.deepEqual([...ejecutar('Object.keys(A)')].sort(), grupos.sort());
  }
}
assert.equal(typeof contexto.__tc,'function');
assert(grupos.length > 0);
ejecutar(`
  const reservaPrueba = Object.assign(blank(), {
    client:'Prueba',chat:[],ventas:[],cierre:{},pedidos:[]
  });
  S={tours:[reservaPrueba],day:today(),datos:{},resenas:[],precios:{botellas:[]},hot:[]};
  PEDS=[{clave:reservaPrueba.clave,id:'_cm_instalada'}];
`);
const pantallas = {
  dia:'data-claves="instalada"', todos:'data-estado="instalada"', hist:'data-estado="instalada"',
  detalle:'data-estado="instalada"', datos:'Ayuda y glosario', cliente:'data-publico'
};
for (const [vista,marca] of Object.entries(pantallas)) {
  const resultado = ejecutar(`V={v:'${vista}',id:reservaPrueba.id}; VIEWS[V.v]()`);
  assert(resultado.includes(marca), 'Error en '+vista);
}
console.log(archivos.length,'recursos locales,',grupos.length,'acciones base y',Object.keys(pantallas).length,'vistas correctas.');

// Pruebas locales sin conexión a cuentas ni envíos.
contexto.confirm=()=>true;
contexto.verificar=assert;
ejecutar(`
 V={v:'dia'};
 const t43=reservaPrueba;
 S.sel=t43.id;BARCOS={};
 t43.date=today();t43.dura='no';
 sheet='encuentro';verificar(!sheetHTML().includes('data-a="dura"'));
 qrImg=()=>'';sheet='liga';
 const liga43=sheetHTML();
 for(const a of ['plazo','copy','enviar','cliente','qrbig','entregada','cerrar'])verificar(liga43.includes('data-a="'+a+'"'),a);
 t43.cerrada=true;verificar(!sheetHTML().includes('data-a="enviar"'));t43.cerrada=false;
 sheet='chat';verificar(sheetHTML().includes('data-a="rapidas43"'));verificar(!sheetHTML().includes('cm-quick'));
 verificar(!chatCM(t43,false).includes('rapidas43'));
 const campo43={value:'Hola',dataset:{chatkey:'f'+t43.id},style:{},focus(){}};
 document.querySelector=()=>campo43;
 A.rapid({i:0});verificar(campo43.value.startsWith('Hola\\n'));verificar.equal(t43.chat.length,0);
 document.querySelector=()=>null;
 sheet='paradas';
 t43.stops=['ced','tq','mz','mb'].map((id,i)=>({id,n:id,m:30+i}));
 verificar.equal(sheetHTML().split('data-a="del"').length,5);
 A.dn({i:0});verificar.equal(t43.stops[0].id,'tq');
 t43.run={start:1,cur:0,segs:segsOf(t43).map(x=>({...x,lim:x.plan}))};
 const r43=t43.run;
 Object.assign(r43.segs[0],{s:100,p:7,pausedAt:500});
 verificar.equal(sheetHTML().split('data-a="del"').length,5);
 A.up({i:1});verificar.equal(curSeg(t43).to,'ced');verificar.equal(curSeg(t43).pausedAt,500);
 A.del({i:0});verificar.equal(curSeg(t43).to,'tq');verificar.equal(curSeg(t43).s,100);
 r43.cur=1;r43.segs[0].e=600;r43.segs[1].s=600;
 const pasados43=JSON.stringify(r43.segs.slice(0,2));
 verificar.equal(A.del({i:0}),false);verificar.equal(A.up({i:1}),false);
 verificar.equal(sheetHTML().split('data-a="del"').length,3);
 A.up({i:2});verificar.equal(t43.stops[1].id,'mb');
 A.del({i:2});verificar.equal(JSON.stringify(r43.segs.slice(0,2)),pasados43);
 verificar.equal(r43.segs.at(-1).last,1);verificar.equal(r43.segs.length,5);
 verificar.deepEqual(r43.segs.filter(x=>x.k==='s').map(x=>x.id),t43.stops.map(x=>x.id));
 r43.end=800;t43.estado='terminado';verificar.equal(A.del({i:1}),false);
`);
console.log('Liga, Encuentro, Chat, edición de paradas en marcha y protección de visitas correctos.');
ejecutar(`
 let copia43='',dialogo43,html43,guardar43,click43,seleccion43='no';
 navigator.clipboard={writeText:v=>{copia43=v}};
 copiar(ligaDe(t43));verificar.equal(copia43,ligaDe(t43));
 const fecha43={closest:()=>({})};
 modalCM=(titulo,contenido,guardar)=>{
  html43=contenido;guardar43=guardar;
  return dialogo43={classList:{add(){}},close(){},querySelector:q=>q==='[name=hasta]'?fecha43:{value:seleccion43},addEventListener:(k,f)=>{click43=f}}
 };
 A.plazo({id:t43.id});
 verificar.equal(fecha43.disabled,true);
 verificar.equal(html43.split('name="dur"').length,7);
 seleccion43='fecha';click43();verificar.equal(fecha43.disabled,false);
 guardar43({dur:'fecha',hasta:'2027-01-01'});verificar.equal(venceDe(t43),endOfDay('2027-01-01'));
 guardar43({dur:'no'});verificar.equal(venceDe(t43),0);
 sheet='chat';document.querySelector=()=>campo43;
 campo43.value='Mi borrador';
 A.rapidas43();verificar(html43.includes('data-plantilla="0"'));
 click43({target:{closest:()=>({dataset:{plantilla:'0'}})}});
 verificar(campo43.value.startsWith('Mi borrador\\n'));verificar.equal(t43.chat.length,0);
`);
console.log('Portapapeles, vigencia personalizada y selección de plantilla correctos.');
