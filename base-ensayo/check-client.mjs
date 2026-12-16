import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker from './dist/server/index.js';
const app=process.argv[2],sql=new DatabaseSync(':memory:');
sql.exec(fs.readFileSync('drizzle/0000_ensayo.sql','utf8'));
const env={DB:{prepare:q=>({bind:(...args)=>({first:()=>sql.prepare(q).get(...args),run:()=>({meta:sql.prepare(q).run(...args)})})})}};
function device(){
 const store=new Map(),localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const aviso={style:{}};
 let online=true;
 const ctx={localStorage,document:{body:{append(){}},createElement:()=>aviso},navigator:{},addEventListener(){},AbortSignal,crypto,fetch:(url,o)=>{
 if(!online)throw Error('sin red');
 return worker.fetch(new Request('https://local.test'+url,{...o,headers:{...o.headers,origin:'https://local.test','oai-authenticated-user-id':'persona'}}),env);
 }};
 vm.runInNewContext(fs.readFileSync('public/conexion.js','utf8'),ctx);
 const sync=ctx.conectarEnsayo(app,'prueba:');
 return {sync,store,aviso,net:v=>online=v};
}
const a=device(),b=device(),k=app==='guia'?'lista':'tours',v=app==='guia'?{playa:1}:[{id:'demo'}];
await a.sync.sync(true);a.net(false);await a.sync.guardar(k,v);
assert.equal(a.aviso.hidden,false);
a.net(true);await a.sync.sync(true);
await b.sync.sync(true);
assert.deepEqual(JSON.parse(b.store.get('prueba:'+k)),v);
await a.sync.guardar(k,app==='guia'?{}:[]);
await b.sync.guardar(k,v);
assert.match(b.aviso.textContent,/Resolver/);
console.log('OK cola, reconexión, restauración y conflicto en dos dispositivos',app);
