// Punto de entrada. Los módulos se cargan en el orden definido en index.html.
// Las extensiones que se cargan después pueden añadir acciones y vistas.
let armed = 0;
const A = {
  ...accionesPanel,
  ...accionesReservas,
  ...accionesLugares,
  ...accionesRecorrido,
  ...accionesCliente,
};

window.__tc = ({api, mode, clave}) => {
  API = api;
  if (mode === 'client') cliente(clave);
  else panel();
};

setInterval(() => {
  if (S && !document.hidden) {
    if (CLIENTE && memories?.url && memories.vence <= Date.now()) {
      memories = {...memories, url:'', estado:'expired'};
      render();
    }
    relojCM();
    if (CLIENTE ? S.tours.length : ready) tick();
  }
  const t = CLIENTE && !personal38 && S && S.tours[0];
  if (t && t.vence && Date.now() > t.vence) location.reload();
}, 1000);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', e => {
    if(e.data?.gpsPendiente)gpsRecuperar();
  });
  window.addEventListener('focus',gpsRecuperar);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)gpsRecuperar()});
}
if ("serviceWorker" in navigator && window.isSecureContext) addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).catch(()=>{}));
