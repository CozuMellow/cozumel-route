// Caminos ilustrados. Nunca se usan para calcular distancia ni tiempos.
function sendero8(path,pueblo,jade,entrada){
 const igual=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.01;
 const out=[path[0]];
 for(let i=1;i<path.length;i++){
  let a=path[i-1],b=path[i],rev=igual(a,jade)||igual(b,entrada);
  if(rev)[a,b]=[b,a];
  const monte=igual(a,pueblo)&&igual(b,jade);
  const acceso=igual(a,entrada)&&igual(b,pueblo);
  const curva=acceso?[[.30,-.048],[.53,-.078],[.62,-.08],[.69,-.073],[.81,-.05],[.91,-.025]]:
    monte?[[.10,-.025],[.18,-.04],[.26,-.037],[.4,.01],[.48,.015],[.57,-.01],[.64,-.01],[.77,.036],[.88,.04]]:
    [];
  const x=b[0]-a[0],y=b[1]-a[1];
  for(const [u,v] of rev?curva.reverse():curva)out.push([a[0]+x*u-y*v,a[1]+y*u+x*v]);
  out.push(path[i])
 }
 return out
}
function faros8(k){
 function torre(x,y,nombre){
  return `<g transform="translate(${x} ${y}) scale(${.25+.64*k})"><g class="recto41"><title>${nombre}</title>
   <ellipse rx="6" ry="1.6" fill="#133b39" opacity=".55"/>
   <path d="M-4 0L-2.5-12H2.5L4 0Z" fill="#fff2cf" stroke="#49322b" stroke-width=".7"/>
   <path d="M-3-9H3L3.4-6H-3.4Z M-4-13H4V-11H-4Z M-3.8-16L0-19L3.8-16Z" fill="#b63722"/>
   <path d="M-1 0V-3H1V0M-2-13V-16H2V-13" fill="#ffd963" stroke="#583626"/>
   <circle class="luz8" cy="-14.6" r="3.5" fill="#fff6a3" opacity=".5"/>
  </g></g>`
 }
 return `<g pointer-events="none">${torre(313.3,49.5,'Faro Norte · Punta Molas')}${torre(69.9,359.1,'Faro Punta Celarain')}</g>`
}
