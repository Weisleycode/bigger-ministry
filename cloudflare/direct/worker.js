/* BIGGER MINISTRY : le passeur du direct audio (Cloudflare Worker).
   Il garde la clé du service de son et ne laisse passer que les bonnes personnes :
   - écouter : toute personne à qui la base laisse lire ce direct ;
   - parler  : la personne qui l'a ouvert, et celles à qui elle a donné la parole.
   Trois portes (o.k) :
   - rien ou « dir » : le direct d'une église, pub/{c}/dir/{d} ;
   - « reu » : une réunion, reu/{d}, où chaque personne admise parle ;
   - « ouv » : un culte ouvert à tous, pub/{c}/ouv/{d}, une seule voix, écoutée par qui a donné son nom.
   Il ne garde rien, n'enregistre rien et ne note pas qui écoute.
   Il lit la fiche du direct avec le jeton de la personne elle-même : ce sont les règles de Firestore qui décident.
   À remplir dans Cloudflare, jamais ici : SON_ID (l'application Realtime) et SON_CLE (sa clé, en secret). */
const BASE = 'https://firestore.googleapis.com/v1/projects/bigger-ministry/databases/(default)/documents/';
const SON = 'https://rtc.live.cloudflare.com/v1/apps/';
const SITES = ['https://weisleycode.github.io'];

class Refus extends Error { constructor(code, mot) { super(mot); this.code = code; } }
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const texte = (v, n) => (typeof v === 'string' && v.length > 0 && v.length <= n ? v : null);

/* Une session de son n'est modifiable que par la personne qui l'a créée. */
async function signe(env, s, u) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SON_CLE), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(s + '|' + u)));
}
const pareil = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

async function fiche(chemin, jeton) {
  const r = await fetch(BASE + chemin, { headers: { authorization: 'Bearer ' + jeton } });
  if (r.status === 404) throw new Refus(404, 'absent');
  if (r.status === 401 || r.status === 403) throw new Refus(403, 'refusé');
  if (!r.ok) throw new Refus(502, 'base');
  return (await r.json()).fields || {};
}
/* Lu seulement après que Firestore a accepté le jeton : la signature a donc été vérifiée. */
function uidDe(jeton) {
  try {
    const p = jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const o = JSON.parse(atob(p + '='.repeat((4 - (p.length % 4)) % 4)));
    if (o.aud === 'bigger-ministry' && typeof o.sub === 'string' && o.sub) return o.sub;
  } catch (e) { /* jeton illisible */ }
  throw new Refus(401, 'jeton');
}
async function son(env, methode, chemin, corps) {
  const r = await fetch(SON + env.SON_ID + chemin, {
    method: methode,
    headers: { authorization: 'Bearer ' + env.SON_CLE, 'content-type': 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  const e = j.errorCode || (j.tracks || []).map(t => t.errorCode).find(Boolean);
  if (!r.ok || e) throw new Refus(502, 'son');
  return j;
}

async function traite(q, env) {
  const jeton = (q.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!jeton || jeton.length > 6000) throw new Refus(401, 'jeton');
  const brut = await q.text();
  if (brut.length > 60000) throw new Refus(413, 'trop long');
  let o; try { o = JSON.parse(brut); } catch (e) { throw new Refus(400, 'forme'); }
  const c = texte(o.c, 40), d = texte(o.d, 40);
  if (!c || !d || !/^[A-Z0-9-]+$/.test(c) || !/^[a-z0-9]+$/.test(d)) throw new Refus(400, 'forme');
  const k = o.k === undefined ? 'dir' : o.k;
  if (!['dir', 'reu', 'ouv'].includes(k)) throw new Refus(400, 'forme');
  const lieu = k === 'reu' ? `reu/${d}` : `pub/${c}/${k}/${d}`;
  const f = await fiche(lieu, jeton), u = uidDe(jeton);
  if (o.a !== 'ferme' && (f.fin || {}).integerValue !== '0') throw new Refus(410, 'fini');
  const liste = x => (((x || {}).arrayValue || {}).values || []).map(y => y.stringValue);
  /* Réunion, micros fermés : seules la personne qui anime et celles à qui elle donne la parole se font entendre. */
  const ferme = k === 'reu' && (f.mm || {}).integerValue === '1';
  const par = ferme ? [(f.uid || {}).stringValue, ...liste(f.pa).filter(x => liste(f.mem).includes(x))] : k === 'reu' ? liste(f.mem) : k === 'ouv' ? [(f.uid || {}).stringValue] : liste(f.par);

  /* Direct, micros rendus à tous : toute personne à qui la base laisse lire ce direct peut parler. */
  const libre = k === 'dir' && (f.lib || {}).integerValue === '1';

  if (o.a === 'parle') {
    if (!libre && !par.includes(u)) throw new Refus(403, 'parole');
    const sdp = texte(o.sdp, 50000), mid = texte(o.mid, 16);
    if (!sdp || !mid) throw new Refus(400, 'forme');
    const s = (await son(env, 'POST', '/sessions/new')).sessionId;
    const j = await son(env, 'POST', `/sessions/${s}/tracks/new`, { sessionDescription: { type: 'offer', sdp }, tracks: [{ location: 'local', mid, trackName: 'voix' }] });
    return { s, g: await signe(env, s, u), sdp: j.sessionDescription.sdp };
  }
  if (o.a === 'ecoute') {
    const v = texte(o.v, 128);
    if (!v || v.includes('/') || (!libre && !par.includes(v))) throw new Refus(403, 'parole');
    /* Un culte ouvert : on écoute seulement après avoir donné son nom. La fiche porte elle-même l'adresse de la voix. */
    if (k === 'ouv') { if ((f.ok || {}).integerValue !== '1' || liste(f.rm).includes(u)) throw new Refus(403, 'refusé'); await fiche(`${lieu}/p/${encodeURIComponent(u)}`, jeton); }
    const w = k === 'ouv' ? f : await fiche(`${lieu}/v/${encodeURIComponent(v)}`, jeton), de = (w.s || {}).stringValue;
    if (!de) throw new Refus(404, 'absent');
    const s = (await son(env, 'POST', '/sessions/new')).sessionId;
    const j = await son(env, 'POST', `/sessions/${s}/tracks/new`, { tracks: [{ location: 'remote', sessionId: de, trackName: 'voix' }] });
    return { s, g: await signe(env, s, u), de, sdp: j.sessionDescription.sdp };
  }
  /* Les deux gestes suivants touchent une session : seulement la sienne. */
  const s = texte(o.s, 100), g = texte(o.g, 100);
  if (!s || !g || !/^[A-Za-z0-9_-]+$/.test(s) || !pareil(g, await signe(env, s, u))) throw new Refus(403, 'session');
  if (o.a === 'repond') {
    const sdp = texte(o.sdp, 50000); if (!sdp) throw new Refus(400, 'forme');
    await son(env, 'PUT', `/sessions/${s}/renegotiate`, { sessionDescription: { type: 'answer', sdp } });
    return { ok: 1 };
  }
  if (o.a === 'ferme') {
    const mid = texte(o.mid, 16); if (!mid) throw new Refus(400, 'forme');
    await son(env, 'PUT', `/sessions/${s}/tracks/close`, { tracks: [{ mid }], force: true });
    return { ok: 1 };
  }
  throw new Refus(400, 'geste');
}

export default {
  async fetch(q, env) {
    const site = q.headers.get('origin') || '', ok = SITES.includes(site);
    const h = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'origin', ...(ok ? { 'access-control-allow-origin': site, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400' } : {}) };
    if (!ok) return new Response('{"e":"site"}', { status: 403, headers: h });
    if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (q.method !== 'POST') return new Response('{"e":"geste"}', { status: 405, headers: h });
    try { return new Response(JSON.stringify(await traite(q, env)), { headers: h }); }
    catch (e) { return new Response(JSON.stringify({ e: e instanceof Refus ? e.message : 'panne' }), { status: e instanceof Refus ? e.code : 500, headers: h }); }
  },
};
