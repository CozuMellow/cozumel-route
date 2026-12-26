import {crearAvisosCliente} from './cliente.mjs';
// CozuMellow: enviador de avisos (Cloudflare Worker).
// Cada minuto revisa Firestore y manda notificaciones push al celular de Fernando.
// Secreto necesario: FIREBASE_KEY (el JSON de la cuenta de servicio). Aquí no hay claves.
// Cron: * * * * *

const APP = 'https://cozumellow.github.io/cozumel-route/';
const enc = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.byteLength, 0)); let i = 0; for (const x of a) { r.set(new Uint8Array(x), i); i += x.byteLength; } return r; };
const jwtPart = o => b64u(enc.encode(JSON.stringify(o)));

/* ---------- Firestore por REST ---------- */
let TOKEN = null;
async function token(env) {
  const k = JSON.parse(env.FIREBASE_KEY), now = Math.floor(Date.now() / 1000);
  if (TOKEN && TOKEN.exp > now + 60) return TOKEN;
  const pem = k.private_key.replace(/-----[^-]+-----|\s/g, '');
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const body = jwtPart({ alg: 'RS256', typ: 'JWT' }) + '.' + jwtPart({ iss: k.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(body));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + body + '.' + b64u(sig) });
  if (!r.ok) throw new Error('Google no aceptó la clave (' + r.status + ')');
  const j = await r.json();
  return TOKEN = { v: j.access_token, exp: now + j.expires_in, root: `projects/${k.project_id}/databases/(default)/documents` };
}
const dec = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'timestampValue' in v ? Date.parse(v.timestampValue) : 'mapValue' in v ? obj(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(dec) : null;
const obj = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, dec(v)]));
const val = x => x === null || x === undefined ? { nullValue: null } : typeof x === 'string' ? { stringValue: x } : typeof x === 'boolean' ? { booleanValue: x } : typeof x === 'number' ? (Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x }) : Array.isArray(x) ? { arrayValue: { values: x.map(val) } } : { mapValue: { fields: fields(x) } };
const fields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)]));
const doc = d => ({ id: d.name.split('/').pop(), ...obj(d.fields) });

async function fsReq(env, path, init) {
  const t = await token(env);
  return fetch('https://firestore.googleapis.com/v1/' + t.root + path, { ...init, headers: { authorization: 'Bearer ' + t.v, 'content-type': 'application/json' } });
}
async function getDoc(env, path) {
  const r = await fsReq(env, '/' + path);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Leer ' + path + ': ' + r.status);
  return doc(await r.json());
}
async function setDoc(env, path, o, only) {
  const mask = only ? '?' + only.map(f => 'updateMask.fieldPaths=' + f).join('&') : '';
  const r = await fsReq(env, '/' + path + mask, { method: 'PATCH', body: JSON.stringify({ fields: fields(o) }) });
  if (!r.ok) throw new Error('Guardar ' + path + ': ' + r.status);
}
async function query(env, parent, structuredQuery) {
  const r = await fsReq(env, parent + ':runQuery', { method: 'POST', body: JSON.stringify({ structuredQuery }) });
  if (!r.ok) throw new Error('Consulta: ' + r.status);
  return (await r.json()).filter(x => x.document).map(x => doc(x.document));
}
const where = (f, op, v) => ({ fieldFilter: { field: { fieldPath: f }, op, value: v } });

/* ---------- Web Push (RFC 8291 y 8292) ---------- */
async function vapid(env) {
  let v = await getDoc(env, 'push_srv/vapid');
  if (v) return v;
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  v = { pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey)), priv: JSON.stringify(await crypto.subtle.exportKey('jwk', k.privateKey)) };
  await setDoc(env, 'push_srv/vapid', v);
  return v;
}
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
export async function cifrar(sub, texto) {
  const ua = unb64(sub.p256dh), auth = unb64(sub.auth);
  const mine = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', mine.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, mine.privateKey, 256);
  const ikm = await hkdf(auth, shared, join(enc.encode('WebPush: info\0'), ua, pub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, join(enc.encode(texto), Uint8Array.of(2)));
  return join(salt, Uint8Array.of(0, 0, 16, 0), Uint8Array.of(pub.length), pub, data);
}
export async function enviar(v, sub, aviso, cliente = false) {
  const key = await crypto.subtle.importKey('jwk', JSON.parse(v.priv), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const body = jwtPart({ typ: 'JWT', alg: 'ES256' }) + '.' + jwtPart({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: APP });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(body));
  const r = await fetch(sub.endpoint, { method: 'POST', ...(cliente?{redirect:'error',signal:AbortSignal.timeout(8000)}:{}), headers: { authorization: `vapid t=${body}.${b64u(sig)}, k=${v.pub}`, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: cliente?String(Math.max(0,Math.min(300,Math.floor((aviso.vence-Date.now())/1000)))):'1800', urgency: 'high', ...(cliente&&typeof aviso.tag==='string'&&/^cm-cli:[a-f0-9]{64}$/.test(aviso.tag)?{topic:aviso.tag.slice(7,39)}:{}) }, body: await cifrar(sub, JSON.stringify(aviso)) });
  return r.status;
}

/* ---------- Reglas de los avisos ---------- */
const MIN = 60000, TZ = 5 * 60 * MIN; // Cozumel: UTC-5 todo el año
const hoyDe = now => new Date(now - TZ).toISOString().slice(0, 10);
const toMin = s => /^\d{1,2}:\d{2}$/.test(s || '') ? +s.split(':')[0] * 60 + +s.split(':')[1] : null;
const hhmm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const ts = (date, m) => Date.parse(date + 'T00:00:00Z') + TZ + m * MIN;
const startMin = t => toMin(t.hora) ?? (t.p === 'cru' && toMin(t.arr) != null ? toMin(t.arr) + 30 : null);
const limitMin = t => t.p === 'cru' && t.auto ? (toMin(t.dep) == null ? null : toMin(t.dep) - 60) : toMin(t.limit);
const cerrado = t => !!(t.cerrada || (t.run && t.run.end) || t.estado === 'terminado' || t.estado === 'cancelado');
const nombre = t => (t && t.client || 'Tu cliente').split(' ')[0];

export function horarios(t, now) {
  const out = [];
  if (t.quien === 'jrc' || t.estado === 'cancelado' || t.estado === 'terminado' || (t.run && t.run.end)) return out;
  const m = startMin(t);
  if (!t.run && m != null) {
    const falta = ts(t.date, m) - now;
    if (falta > 0 && falta <= 60 * MIN) out.push({ tipo: 'tour', id: `t:${t.id}:${t.date}:${m}`, t: `⏰ Tour en ${Math.ceil(falta / MIN)} min`, b: [nombre(t), hhmm(m), t.meet && (t.meet.es || t.meet.en)].filter(Boolean).join(' · ') });
  }
  if (t.run) {
    const s = t.run.segs[t.run.cur];
    if (s && s.k === 's' && !s.pausedAt && s.lim) {
      const queda = s.lim * MIN - (now - s.s - (s.p || 0));
      if (queda <= 5 * MIN && queda > -2 * MIN) out.push({ tipo: 'salir', id: `s:${t.id}:${t.run.cur}:${s.lim}`, t: queda > 0 ? `🚙 Salgan en ${Math.ceil(queda / MIN)} min` : '🚙 Hora de salir', b: `${s.n} · ${nombre(t)}` });
    }
    const L = limitMin(t);
    if (L != null) {
      const falta = ts(t.date, L) - now;
      if (falta > 0 && falta <= 30 * MIN) out.push({ tipo: 'barco', id: `b:${t.id}:${L}`, t: '🚢 Hora de regresar', b: `${t.ship || nombre(t)}: quedan ${Math.ceil(falta / MIN)} min` });
    }
  }
  return out;
}

export async function revisar(env, now = Date.now()) {
  const cfg = await getDoc(env, 'ajustes/push');
  const subs = cfg && cfg.subs || [];
  const prev = await getDoc(env, 'push_srv/estado');
  if (!subs.length) return { sinCelular: true };
  const hoy = hoyDe(now);
  const est = prev || {};
  const sent = est.sent || {};
  const primera = !est.last;
  const since = est.last || now;
  const avisos = [];

  const deHoy = await query(env, '', { from: [{ collectionId: 'tours' }], where: where('date', 'EQUAL', { stringValue: hoy }) });
  let prox = est.prox || [];
  if (!est.proxT || now - est.proxT > 10 * MIN) {
    const l = await query(env, '', { from: [{ collectionId: 'tours' }], where: where('date', 'GREATER_THAN', { stringValue: hoy }), orderBy: [{ field: { fieldPath: 'date' } }], limit: 10 });
    prox = l.filter(t => !cerrado(t) && t.clave).map(t => ({ clave: t.clave, client: t.client || '' }));
    est.proxT = now;
  }
  for (const t of deHoy) avisos.push(...horarios(t, now));

  const activos = [...deHoy.filter(t => !cerrado(t) && t.clave), ...prox].slice(0, 15);
  for (const t of activos) {
    const msgs = await query(env, '/chats/' + encodeURIComponent(t.clave), { from: [{ collectionId: 'msgs' }], where: where('t', 'GREATER_THAN', { timestampValue: new Date(since - 15000).toISOString() }) });
    for (const x of msgs) if (x.de === 'c') avisos.push({ tipo: 'chat', id: 'm:' + x.id, t: '💬 ' + nombre(t), b: String(x.txt).slice(0, 140) });
  }

  const peds = await query(env, '', { from: [{ collectionId: 'pedidos' }], limit: 30 });
  const nuevos = peds.filter(p => !sent['p:' + p.id]);
  if (nuevos.length) {
    const lug = await getDoc(env, 'ajustes/lugares');
    for (const p of nuevos) {
      const t = activos.find(x => x.clave === p.clave);
      const c = lug && (lug.items || []).find(x => x.id === p.id);
      avisos.push({ tipo: 'parada', id: 'p:' + p.id, t: `🗺️ ${nombre(t)} pide una parada`, b: (c ? c.n + '. ' : '') + 'Toca para responder' });
    }
  }

  const off = cfg.off || [];
  const mandar = avisos.filter(a => !sent[a.id] && !off.includes(a.tipo) && !(primera && (a.tipo === 'chat' || a.tipo === 'parada')));
  if (cfg.prueba && cfg.prueba !== est.prueba) {
    mandar.push({ tipo: 'prueba', id: 'x:' + cfg.prueba, t: '🔔 Avisos activados', b: 'Así te van a llegar.' });
    est.prueba = cfg.prueba;
  }

  let vivos = subs, v = null;
  const estados = [];
  for (const a of mandar.slice(0, 8)) {
    v = v || await vapid(env);
    for (const sub of vivos) {
      const code = await enviar(v, sub, { t: a.t, b: a.b, tag: a.id });
      estados.push(code);
      if (code === 404 || code === 410) vivos = vivos.filter(x => x !== sub);
    }
    sent[a.id] = now;
  }
  for (const a of avisos) if (primera) sent[a.id] = sent[a.id] || now;
  for (const p of peds) if (sent['p:' + p.id]) sent['p:' + p.id] = now;
  for (const k in sent) if (now - sent[k] > 2 * 24 * 60 * MIN) delete sent[k];
  if (vivos.length !== subs.length) await setDoc(env, 'ajustes/push', { subs: vivos }, ['subs']);
  await setDoc(env, 'push_srv/estado', { last: now, sent, prox, proxT: est.proxT, prueba: est.prueba || 0 });
  return { avisos: mandar.length, estados };
}

// Adaptador REST con precondiciones atomicas. No usa documentos del guia para suscripciones cliente.
export function serviciosCliente(env, overrides={}) {
 const request=overrides.fsReq||((path,init)=>fsReq(env,path,init));
 const read=async path=>{const r=await request('/'+path);if(r.status===404)return null;if(!r.ok)throw Error('read');const j=await r.json();return {value:obj(j.fields),version:j.updateTime}};
 const conflicto=async r=>r.status===409||r.status===412||r.status===400&&['FAILED_PRECONDITION','ALREADY_EXISTS','ABORTED'].includes((await r.clone().json().catch(()=>null))?.error?.status);
 const name=path=>'projects/'+(overrides.projectId||JSON.parse(env.FIREBASE_KEY).project_id)+'/databases/(default)/documents/'+path;
 const cas=async(path,version,value)=>{const empty=!Object.keys(value.devices||{}).length;if(empty&&!version)return true;const currentDocument=version?{updateTime:version}:{exists:false};const write=empty?{delete:name(path),currentDocument}:{update:{name:name(path),fields:fields(value)},currentDocument};const r=await request(':commit',{method:'POST',body:JSON.stringify({writes:[write]})});if(await conflicto(r)||r.status===404)return false;if(!r.ok)throw Error('write');return true};
 const q=async(parent,structuredQuery)=>{const r=await request(parent+':runQuery',{method:'POST',body:JSON.stringify({structuredQuery})});if(!r.ok)throw Error('query');return (await r.json()).filter(x=>x.document).map(x=>doc(x.document))};
 const due=async(collection,now,n)=>q('',{from:[{collectionId:collection}],where:where('next','LESS_THAN_OR_EQUAL',{integerValue:String(now)}),orderBy:[{field:{fieldPath:'next'},direction:'ASCENDING'}],limit:n});
 return crearAvisosCliente({store:{read,cas,due},publico:async k=>(await read('publico/'+k))?.value, mensajes:(k,from)=>q('/chats/'+k,{from:[{collectionId:'msgs'}],where:where('t','GREATER_THAN_OR_EQUAL',{timestampValue:new Date(from).toISOString()}),orderBy:[{field:{fieldPath:'t'},direction:'ASCENDING'}],limit:100}),clavePublica:overrides.clavePublica||(async()=> (await vapid(env)).pub),enviar:overrides.enviar||(async(sub,notice)=>enviar(await vapid(env),sub,notice,true)),clock:overrides.clock});
}
export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(revisar(env).then(r => console.log(JSON.stringify(r)), e => console.error(e.message)));
    if(env.CLIENT_PUSH_ENABLED==='1')ctx.waitUntil(serviciosCliente(env).revisar().then(r=>console.log('Cliente',JSON.stringify(r)),()=>console.error('Cliente: revision no confirmada')));
  },
  // GET /clave: llave pública que usa la app para suscribirse (no es secreta)
  async fetch(req, env) {
    if(new URL(req.url).pathname==='/cliente/v1'){if(env.CLIENT_PUSH_ENABLED!=='1')return new Response(JSON.stringify({ok:false,error:'servicio'}),{status:503,headers:{'access-control-allow-origin':'https://cozumellow.github.io','cache-control':'no-store','content-type':'application/json'}});return serviciosCliente(env).fetch(req)}
    const h = { 'access-control-allow-origin': 'https://cozumellow.github.io', 'content-type': 'application/json' };
    if (new URL(req.url).pathname !== '/clave') return new Response(JSON.stringify({ ok: true, app: 'cozumellow-avisos' }), { headers: h });
    try { return new Response(JSON.stringify({ key: (await vapid(env)).pub }), { headers: h }); }
    catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: h }); }
  }
};
