import {test} from 'node:test';
import assert from 'node:assert/strict';
import {montarMapa,cozumel} from './lugares.mjs';

class Elemento extends EventTarget {
  children=[];
  attrs={};
  style={};
  viewBox={baseVal:{x:4,y:34,width:332,height:344}};
  append(el){this.children.push(el);el.parent=this}
  replaceChildren(){this.children=[]}
  setAttribute(k,v){
    this.attrs[k]=v;
    if (k==='viewBox'){
      const [x,y,width,height]=v.split(' ').map(Number);
      this.viewBox.baseVal={x,y,width,height};
    }
  }
  closest(){return null}
  contains(){return false}
  getScreenCTM(){return {inverse:()=>null}}
  remove(){this.parent.children=this.parent.children.filter(c=>c!==this)}
}
globalThis.document={createElementNS:()=>new Elemento()};
globalThis.MutationObserver=class {observe(){} disconnect(){}};
globalThis.DOMPoint=class {constructor(x,y){this.x=x;this.y=y} matrixTransform(){return this}};
const g=cozumel.invertir(170,206);
const lugares=[{id:'a',g},{id:'b',g}];
test('GPS de ida y vuelta',()=>{
  const p=[20.50166,-86.8476];
  assert.deepEqual(cozumel.invertir(...cozumel.proyectar(...p)),p);
});
test('selección, separación y solo lectura',()=>{
  const svg=new Elemento();
  const m=montarMapa(svg,{lugares,seleccion:['b']});
  const pins=()=>svg.children[0].children.slice(1).map(p=>p.attrs);
  assert.deepEqual(pins().map(p=>p['data-lugar']),['b']);
  m.mostrar([]);
  assert.equal(pins().length,0);
  m.mostrar(null);
  assert.equal(pins().length,2);
  assert.notEqual(pins()[0].transform,pins()[1].transform);
  for(const op of ['agregar','editar','quitar','mover'])
    assert.throws(()=>m[op](lugares[0]),/Solo lectura/);
  m.destruir();
  assert.equal(svg.children.length,0);
});
test('edición, validación, eventos y limpieza',()=>{
  const svg=new Elemento(), cambios=[];
  const m=montarMapa(svg,{editable:true,navegar:true,
    alCambiar:(_,tipo)=>cambios.push(tipo),alTocar:g=>m.agregar({id:'c',g})});
  const tocar=()=>svg.dispatchEvent(Object.assign(new Event('click'),{clientX:170,clientY:206}));
  tocar();
  assert.deepEqual(m.listar()[0].g,g);
  assert.throws(()=>m.agregar({id:'c',g}));
  assert.throws(()=>m.mover('c',[100,0]));
  m.editar('c',{n:'Lugar'});
  m.mover('c',[20,-87]);
  assert.deepEqual(m.listar()[0],{id:'c',g:[20,-87],n:'Lugar',e:'📍'});
  m.quitar('c');
  m.zoom(2);
  assert.equal(svg.viewBox.baseVal.width,166);
  m.destruir();
  tocar();
  assert.equal(svg.viewBox.baseVal.width,332);
  assert.deepEqual(cambios,['agregar','editar','mover','quitar']);
});
test('otra cartografía',()=>{
  const svg=new Elemento();
  montarMapa(svg,{proyeccion:{proyectar:(lat,lon)=>[lon,lat+40]},lugares:[{id:'x',g:[10,50]}]});
  assert.equal(svg.children[0].children[1].attrs['data-lugar'],'x');
});
