// CozuMellow Tours: conexión con Firebase (acceso y base de datos).
// Fernando entra con Google y ve todo. El cliente abre su liga (?t=clave) sin cuenta
// y solo puede leer el documento publico/{clave} de su tour.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, doc, collection, collectionGroup, setDoc, getDoc, addDoc, deleteDoc, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { firebaseConfig, OWNER_UID } from './config.js?v=19f27de';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const card = html => { const s = $('status'); s.hidden = false; s.innerHTML = html; };

if (!firebaseConfig || !firebaseConfig.apiKey) {
  card('<h2>Falta configurar Firebase</h2><p class="note">Pega la configuración de tu proyecto en <code>config.js</code>.</p>');
  throw new Error('Sin configuración de Firebase');
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let fs;
try { fs = initializeFirestore(app, { localCache: persistentLocalCache() }); } // sigue funcionando sin señal
catch { fs = initializeFirestore(app, {}); }

const msgsOf = q => q.docs.map(d => { const x = d.data({ serverTimestamps: 'estimate' }); return { id: d.id, clave: d.ref.parent.parent.id, de: x.de, txt: x.txt, t: x.t && x.t.toMillis ? x.t.toMillis() : Date.now() }; }).sort((a, b) => a.t - b.t);
const api = {
  watchTours: (cb, err) => onSnapshot(collection(fs, 'tours'), { includeMetadataChanges: true },
    q => cb(q.docs.map(d => ({ ...d.data(), id: d.id })), q.metadata.fromCache, q.metadata.hasPendingWrites), err),
  saveTour: t => { const { id, ...o } = t; return setDoc(doc(fs, 'tours', id), o); },
  delTour: id => deleteDoc(doc(fs, 'tours', id)),
  savePub: (k, o) => setDoc(doc(fs, 'publico', k), o),
  delPub: k => deleteDoc(doc(fs, 'publico', k)),
  watchPub: (k, cb, err) => onSnapshot(doc(fs, 'publico', k), s => cb(s.exists() ? s.data() : null), err),
  // Mis lugares (catálogo con las fichas que ve el cliente)
  watchCat: (cb, err) => onSnapshot(doc(fs, 'ajustes', 'lugares'), s => cb(s.exists() ? s.data().items : null, s.exists() ? s.data().v : 0), err),
  saveCat: items => setDoc(doc(fs, 'ajustes', 'lugares'), { items, v: 2 }),
  // Fotos subidas desde el celular
  saveFoto: (id, d) => setDoc(doc(fs, 'fotos', id), { d }),
  getFoto: id => getDoc(doc(fs, 'fotos', id)).then(s => s.exists() ? s.data().d : ''),
  delFoto: id => deleteDoc(doc(fs, 'fotos', id)),
  // Paradas que pide el cliente desde su liga
  pedir: (clave, id) => setDoc(doc(fs, 'pedidos', clave + '_' + id), { clave, id, t: serverTimestamp() }),
  watchPedidos: (cb, err) => onSnapshot(collection(fs, 'pedidos'), q => cb(q.docs.map(d => ({ ...d.data(), pid: d.id }))), err),
  delPedido: pid => deleteDoc(doc(fs, 'pedidos', pid)),
  // Mensajes entre el cliente y Fernando: chats/{clave}/msgs (de: 'c' cliente, 'f' Fernando)
  watchChat: (k, cb, err) => onSnapshot(collection(fs, 'chats', k, 'msgs'), q => cb(msgsOf(q)), err),
  watchAllChats: (cb, err) => onSnapshot(collectionGroup(fs, 'msgs'), q => cb(msgsOf(q)), err),
  sendMsg: (k, de, txt) => addDoc(collection(fs, 'chats', k, 'msgs'), { de, txt, t: serverTimestamp() }),
  // Datos de contacto de Fernando que ve el cliente (WhatsApp, correo)
  watchPerfil: (cb, err) => onSnapshot(doc(fs, 'ajustes', 'perfil'), s => cb(s.exists() ? s.data() : null), err),
  savePerfil: o => setDoc(doc(fs, 'ajustes', 'perfil'), o),
  // Precios, Mis datos y reseñas del panel
  watchExtra: (cb, err) => onSnapshot(doc(fs, 'ajustes', 'extra'), s => cb(s.exists() ? s.data() : null), err),
  saveExtra: o => setDoc(doc(fs, 'ajustes', 'extra'), o),
  // Capturas de reseñas: solo Fernando
  saveCap: (id, d) => setDoc(doc(fs, 'resenas', id), { d }),
  getCap: id => getDoc(doc(fs, 'resenas', id)).then(s => s.exists() ? s.data().d : ''),
  delCap: id => deleteDoc(doc(fs, 'resenas', id)),
  // Mis lugares (mismo documento que usaba el panel anterior)
  watchLug: (cb, err) => onSnapshot(doc(fs, 'ajustes', 'lugares'), s => cb(s.exists() ? s.data().items : null), err),
  saveLug: items => setDoc(doc(fs, 'ajustes', 'lugares'), { items, v: 2 }),
  // Avisos push: celulares suscritos y cuáles avisos están apagados (lo lee el enviador de Cloudflare)
  watchPush: (cb, err) => onSnapshot(doc(fs, 'ajustes', 'push'), s => cb(s.exists() ? s.data() : null), err),
  savePush: o => setDoc(doc(fs, 'ajustes', 'push'), o, { merge: true }),
  signOut: () => signOut(auth).then(() => location.reload())
};

const clave = new URLSearchParams(location.search).get('t');
if (clave) {
  // Vista del cliente: no necesita cuenta.
  window.__tc({ mode: 'client', api, clave });
} else {
  const login = msg => {
    card(`<h2>Entrar</h2>${msg ? `<p class="warn">${esc(msg)}</p>` : ''}
      <p>Entra con tu cuenta de Google para ver tu panel de tours.</p>
      <button class="go" id="gIn" type="button">Entrar con Google</button>`);
    $('gIn').onclick = async () => {
      const p = new GoogleAuthProvider();
      try { await signInWithPopup(auth, p); }
      catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e?.code)) await signInWithRedirect(auth, p);
        else if (e?.code !== 'auth/popup-closed-by-user') login('No se pudo entrar: ' + (e?.code || 'error'));
      }
    };
  };
  getRedirectResult(auth).catch(() => {});
  let started = false;
  onAuthStateChanged(auth, u => {
    if (started) return;
    if (!u) return login();
    if (!OWNER_UID) {
      card(`<h2>Casi listo</h2><p>Entraste con Google. Este es tu <strong>ID</strong>; cópialo y pégaselo a Claude para terminar la configuración:</p>
        <p class="uid">${esc(u.uid)}</p>
        <button id="cpUid" type="button">Copiar ID</button> <button id="gOut" type="button">Cerrar sesión</button>`);
      $('cpUid').onclick = () => navigator.clipboard.writeText(u.uid).then(() => $('cpUid').textContent = 'Copiado ✓', () => {});
      $('gOut').onclick = api.signOut;
      return;
    }
    if (u.uid !== OWNER_UID) {
      card('<h2>Esta cuenta no es la de Fernando</h2><p class="note">Entra con tu cuenta de Google de CozuMellow.</p><button id="gOut" type="button">Cerrar sesión</button>');
      $('gOut').onclick = api.signOut;
      return;
    }
    started = true;
    $('status').hidden = true;
    window.__tc({ mode: 'owner', api });
  });
}
