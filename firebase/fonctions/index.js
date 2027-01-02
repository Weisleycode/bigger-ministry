/* BIGGER MINISTRY : envoi des notifications (deux points d'entrée, un seul fichier).
   - message : à chaque message créé dans pub/{c}/{genre}/{conv}/m/{mid} (dm, gm, grp),
     à chaque demande confiée à une personne (dem),
     quand une information du culte change (cula : toute l'église),
     quand un cours à heure fixe change, commence en direct, ou qu'une info est écrite aux inscrits (crv : les inscrits et la personne qui le donne),
     quand un direct commence (dir : toute l'église), et quand une réunion s'ouvre (reu : les personnes choisies) ;
     même code pour pub/{c}/cel/{id}/p/{personne}, une demande pour venir dans une cellule (fonction « message-cellule ») ;
     même code pour rg/{id}/m/{mid}, les groupes entre églises (fonction « message-reseau ») ;
   - resume  : appelé toutes les 15 minutes, envoie ce qui attendait (heures calmes, culte, résumé du soir),
     le rappel à qui doit conduire un culte, et l'avis quand sa réponse est acceptée automatiquement,
     et prévient de l'heure de partir au culte (departs).
   - resume?rappels=1 : appelé toutes les 5 minutes, fait sonner les rappels de tâches (rappels).
   Rien de privé dans l'avis : ni le texte, ni le nom de la personne, ni celui du groupe.
   Aucun secret à copier : la clé d'envoi est créée ici au premier appel, dans notif/_cle, fermé à tous par les règles. */
const { Firestore, FieldValue } = require('@google-cloud/firestore');
const crypto = require('crypto');
const ff = require('@google-cloud/functions-framework');
const webpush = require('web-push');

const SITE = 'https://weisleycode.github.io/bigger-ministry/';
const JOUR = 86400000;
const db = new Firestore({ ignoreUndefinedProperties: true });

/* Seulement les services de notification des navigateurs : l'adresse vient du téléphone, on ne la croit pas sur parole. */
const HOTES = [/^fcm\.googleapis\.com$/, /^[a-z0-9.-]+\.push\.apple\.com$/, /^[a-z0-9.-]+\.push\.services\.mozilla\.com$/, /^[a-z0-9.-]+\.notify\.windows\.com$/];
function adresseOk(u) {
  try { const x = new URL(u); return x.protocol === 'https:' && !x.port && !x.username && HOTES.some(h => h.test(x.hostname)); } catch (e) { return false; }
}
const lire = s => { try { return JSON.parse(s || '{}') || {}; } catch (e) { return {}; } };

/* ---------- La clé d'envoi ---------- */
let cleP = null;
function cle() {
  if (!cleP) cleP = db.runTransaction(async t => {
    const r = db.doc('notif/_cle'), d = await t.get(r);
    if (d.exists) return d.data();
    const k = webpush.generateVAPIDKeys(), at = Date.now();
    /* L'église « _app » est réservée au serveur : personne d'autre ne peut remplacer la clé publique. */
    t.set(db.doc('churches/_app'), { owner: '_serveur', staff: [], staffUids: [] });
    t.set(db.doc('pub/_app/events/cle'), { json: JSON.stringify({ k: k.publicKey }), at });
    t.set(r, { pub: k.publicKey, priv: k.privateKey, at });
    return { pub: k.publicKey, priv: k.privateKey };
  }).catch(e => { cleP = null; throw e; });
  return cleP;
}

/* ---------- Qui est encore dans l'église, et dans la conversation ---------- */
async function membre(c, u) {
  const [m, j, ch] = await db.getAll(db.doc(`pub/${c}/members/${u}`), db.doc(`pub/${c}/events/join_${u}`), db.doc(`churches/${c}`));
  if (!m.exists) return false;
  const e = ch.exists ? ch.data() : {};
  return lire(j.exists && j.data().json).ok === 1 || e.owner === u || (e.staffUids || []).includes(u);
}
async function personnes(c, genre, conv) {
  /* Une demande confiée : seulement la personne choisie. */
  if (genre === 'dem') return [{ u: conv, d: 'toujours' }];
  /* Le culte, un direct : toute l'église, sauf qui l'a coupé dans ses réglages. */
  if (genre === 'cula' || genre === 'dir') { const q = await db.collection(`pub/${c}/members`).select().limit(3000).get(); return q.docs.map(d => ({ u: d.id, d: 'toujours' })); }
  /* Un cours : les inscrits, et la personne qui le donne. Leur liste ne quitte jamais le serveur. */
  if (genre === 'crv') {
    const [d, q] = await Promise.all([db.doc(`pub/${c}/crv/${conv}`).get(), db.collection(`pub/${c}/crv/${conv}/p`).select().limit(3000).get()]); if (!d.exists) return [];
    /* Réservé à un groupe ou à des personnes : elles n'ont rien eu à toucher. */
    if (d.data().pq === 'res') return [...new Set([d.data().uid, ...(d.data().mem || [])])].filter(u => typeof u === 'string' && u).slice(0, 300).map(u => ({ u, d: 'toujours' }));
    return [...new Set([d.data().uid, ...q.docs.map(x => x.id)])].filter(Boolean).map(u => ({ u, d: 'toujours' }));
  }
  if (genre === 'dm') { const L = conv.split('_'); return L.length === 2 ? L.map(u => ({ u, d: 'toujours' })) : []; }
  if (genre === 'gm' && conv === 'min') {
    const a = await db.doc(`pub/${c}/acl/aud`).get();
    return ((a.exists && a.data().min) || []).map(u => ({ u, d: 'toujours' }));
  }
  if (genre === 'gm' && conv.startsWith('s_')) {
    const q = await db.collection(`org/${c}/place`).where('k', '==', conv.slice(2)).get();
    return q.docs.map(d => d.data()).filter(p => p.st === 'active').map(p => ({ u: p.u, resp: p.l === 'resp', d: p.l === 'resp' ? 'toujours' : 'soir' }));
  }
  if (genre === 'grp') {
    const g = await db.doc(`pub/${c}/grp/${conv}`).get(); if (!g.exists) return [];
    const x = g.data(); return (x.mem || []).map(u => ({ u, resp: x.by === u, d: x.k === 'cell' ? (x.by === u ? 'toujours' : 'soir') : 'muet' }));
  }
  /* Un groupe entre églises : chacun est vérifié dans la sienne, et seulement s'il y est encore ministre. */
  if (genre === 'rg') {
    const q = await db.collection(`rg/${conv}/p`).limit(300).get(), P = q.docs.map(d => ({ u: d.id, c: String(d.data().c || ''), resp: d.data().a === 1, d: 'soir' })).filter(p => /^[A-Z0-9-]{3,40}$/.test(p.c));
    const M = {}; await Promise.all([...new Set(P.map(p => p.c))].map(async e => { const a = await db.doc(`pub/${e}/acl/aud`).get(), x = a.exists ? a.data() : {}; M[e] = [...(x.min || []), ...(x.mp || [])]; }));
    return P.filter(p => M[p.c].includes(p.u));
  }
  return [];
}

/* ---------- Le bon moment, à l'heure de la personne ---------- */
const RE_H = /^([01]\d|2[0-3]):[0-5]\d$/;
const min = h => +h.slice(0, 2) * 60 + +h.slice(3);
function heure(t, tz) {
  let p; try { p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t); }
  catch (e) { return heure(t, 'Europe/Paris'); }
  const g = k => p.find(x => x.type === k).value;
  return { j: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), m: +g('hour') * 60 + +g('minute') };
}
function reglages(o) {
  const r = { tz: typeof o.tz === 'string' && o.tz.length < 60 ? o.tz : 'Europe/Paris', calme: null, culte: [], soir: 19 * 60, c: o.c && typeof o.c === 'object' ? o.c : {} };
  if (o.calme !== 0) { const [a, b] = Array.isArray(o.calme) ? o.calme : ['22:00', '07:00']; if (RE_H.test(a) && RE_H.test(b)) r.calme = [min(a), min(b)]; }
  if (Array.isArray(o.culte)) r.culte = o.culte.slice(0, 10).filter(x => x && Number.isInteger(x.j) && RE_H.test(x.a) && RE_H.test(x.b)).map(x => [x.j, min(x.a), min(x.b)]);
  return r;
}
function calme(R, t) {
  const h = heure(t, R.tz), c = R.calme;
  if (c && (c[0] < c[1] ? h.m >= c[0] && h.m < c[1] : c[0] !== c[1] && (h.m >= c[0] || h.m < c[1]))) return true;
  return R.culte.some(([j, a, b]) => h.j === j && h.m >= a && h.m < b);
}
/* Premier quart d'heure permis à partir de t */
function apres(R, t, soir) {
  let x = Math.ceil(t / 900000) * 900000;
  for (let i = 0; i < 200; i++, x += 900000) { if (calme(R, x)) continue; if (soir) { const h = heure(x, R.tz); if (h.m < R.soir || h.m >= R.soir + 15) continue; } return x; }
  return t + JOUR;
}

/* ---------- Envoyer ---------- */
let poster = (sub, corps, opt) => webpush.sendNotification(sub, corps, opt);
async function envoyer(u, appareils, o, duree = 86400) {
  const k = await cle(); let n = 0;
  await Promise.all(appareils.map(async d => {
    const s = lire(d.data().json).sub;
    if (!s || !s.keys || !adresseOk(s.endpoint)) return;
    try {
      await poster({ endpoint: s.endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } }, JSON.stringify(o), {
        TTL: duree, urgency: o.s ? 'normal' : 'high', timeout: 10000,
        topic: crypto.createHash('sha256').update(u + o.g).digest('base64url').slice(0, 32),
        vapidDetails: { subject: SITE, publicKey: k.pub, privateKey: k.priv } });
      n++;
    } catch (e) {
      /* Téléphone changé ou accord retiré : on oublie cet appareil. */
      if (e.statusCode === 404 || e.statusCode === 410) await d.ref.delete().catch(() => {});
      else console.warn('envoi refusé', e.statusCode || e.code || 'réseau');
    }
  }));
  return n;
}
async function boite(u) {
  const q = await db.collection(`users/${u}/push`).limit(14).get(), S = q.docs;
  const x = id => { const d = S.find(y => y.id === id); return lire(d && d.data().json); };
  return { ap: S.filter(d => !d.id.startsWith('_')).slice(0, 10), reg: x('_reg'), vu: +x('_vu').at || 0 };
}
const attente = u => db.doc('notif/u_' + u);
async function garder(u, due, at, muet, cu, ce, co) {
  await db.runTransaction(async t => {
    const r = attente(u), d = await t.get(r), x = d.exists ? d.data() : {};
    t.set(r, { due: Math.min(due, x.due || Infinity), at: Math.max(at, x.at || 0), muet: !!muet && x.muet !== false, cu: !!cu || !!x.cu, ce: !!ce || !!x.ce, co: !!co || !!x.co, msg: !(cu || ce || co) || !!x.msg || (d.exists && !x.cu && !x.ce && !x.co) });
  });
}

/* Un direct commence : la personne qui l'ouvre pose une marque à son nom dans dir/{id}/m. Les autres marques sont des mains levées.
   Un avis par direct, et un seul par église toutes les dix minutes. Un direct ne s'annonce pas après coup : la nuit, rien ne part ;
   aux heures du culte, l'avis arrive sans bruit. */
async function direct(c, id, u, maintenant) {
  const R0 = db.doc(`pub/${c}/dir/${id}`), d = await R0.get(), x = d.exists ? d.data() : null;
  if (!x || x.uid !== u || x.fin !== 0 || Date.now() - d.createTime.toMillis() > 600000 || !(await membre(c, u))) return 0;
  const neuf = await db.runTransaction(async t => {
    const r = db.doc('notif/dir_' + c), y = (await t.get(r)).data() || {};
    if (y.id === id || maintenant - (y.at || 0) < 600000) return false;
    t.set(r, { id, at: maintenant }); return true;
  });
  if (!neuf) return 0;
  let n = 0; const L = (await personnes(c, 'dir', id)).filter(p => p.u !== u);
  for (let i = 0; i < L.length; i += 40) await Promise.all(L.slice(i, i + 40).map(async p => {
    const b = await boite(p.u); if (!b.ap.length) return;
    const R = reglages(b.reg), choix = R.c.direct;
    if (choix === 'jamais' || calme({ ...R, culte: [] }, maintenant) || !(await membre(c, p.u))) return;
    n += await envoyer(p.u, b.ap, { b: 'Un direct commence dans votre église.', g: 'direct', k: 'dir', c, s: choix === 'muet' || calme(R, maintenant) ? 1 : 0 }, 1800);
  }));
  return n;
}

/* Une réunion s'ouvre : l'avis part vers les personnes choisies, une seule fois chacune, et seulement si elles sont encore dans l'église
   (ou, pour un groupe entre églises, dans ce groupe et dans la leur). La nuit, rien ne part : elles la voient en ouvrant l'application. */
async function reunion(c, id, m, maintenant) {
  const d = await db.doc(`reu/${id}`).get(), x = d.exists ? d.data() : null, u = m.uid;
  if (!x || x.uid !== u || x.c !== c || x.fin !== 0 || Date.now() - d.createTime.toMillis() > 43200000 || !(await membre(c, u))) return 0;
  const voulus = (Array.isArray(m.u) ? m.u : []).filter(v => v !== u && typeof v === 'string' && (x.mem || []).includes(v)).slice(0, 100);
  const L = await db.runTransaction(async t => {
    const r = db.doc('notif/reu_' + u), y = (await t.get(r)).data() || {}, deja = y.id === id ? y.u || [] : [];
    /* Personne ne fait sonner l'église à répétition : cinq réunions par heure au plus. */
    const h = (y.h || []).filter(a => maintenant - a < 3600000); if (y.id !== id) { if (h.length >= 5) return []; h.push(maintenant); }
    const N = voulus.filter(v => !deja.includes(v)); if (N.length) t.set(r, { id, u: [...deja, ...N].slice(-300), h }); return N;
  });
  const G = String(x.g || '').startsWith('r_') ? await personnes(c, 'rg', x.g.slice(2)) : [];
  let n = 0;
  for (let i = 0; i < L.length; i += 40) await Promise.all(L.slice(i, i + 40).map(async v => {
    const b = await boite(v); if (!b.ap.length) return;
    const R = reglages(b.reg), choix = R.c.reunion, autre = G.find(p => p.u === v), chez = autre ? autre.c : c;
    if (choix === 'jamais' || calme({ ...R, culte: [] }, maintenant) || !(await membre(chez, v))) return;
    n += await envoyer(v, b.ap, { b: 'Une réunion vous attend.', g: 'reunion', k: 'reu', c: chez, s: choix === 'muet' || calme(R, maintenant) ? 1 : 0 }, 1800);
  }));
  return n;
}

/* Une personne demande à venir dans une cellule : le responsable de la cellule, et lui seul, est prévenu. Ni le nom, ni le mot, ni la cellule.
   Un lien peut servir à tous : au plus un avis toutes les dix minutes par cellule, les suivants attendent ensemble. */
async function cellule(c, id, u, chemin, maintenant) {
  const [d, k] = await db.getAll(db.doc(chemin), db.doc(`pub/${c}/cel/${id}`)); if (!d.exists || !k.exists) return 0;
  const x = k.data(), r = x.ru;
  if (d.data().st !== 'dem' || x.st !== 'act' || typeof r !== 'string' || !r || r === u || Date.now() - d.createTime.toMillis() > JOUR || !(await membre(c, r))) return 0;
  const b = await boite(r); if (!b.ap.length) return 0;
  const R = reglages(b.reg), choix = R.c.cellule; if (choix === 'jamais') return 0;
  if (choix === 'soir' || calme(R, maintenant)) { await garder(r, apres(R, maintenant, choix === 'soir'), d.createTime.toMillis(), choix === 'muet', 0, 1); return 0; }
  const libre = await db.runTransaction(async t => {
    const m = db.doc(`notif/cel_${c}_${id}`), y = (await t.get(m)).data() || {};
    if (maintenant - (y.at || 0) < 600000) return false;
    t.set(m, { at: maintenant }); return true;
  });
  if (!libre) { await garder(r, apres(R, maintenant + 600000), d.createTime.toMillis(), choix === 'muet', 0, 1); return 0; }
  return envoyer(r, b.ap, { ...AVIS_CEL, c, s: choix === 'muet' ? 1 : 0 });
}
const AVIS_COURS = 'Un de vos cours a changé.';
const AVIS_CEL = { b: 'Quelqu’un voudrait venir dans votre cellule.', g: 'cellules', k: 'cel' };

/* rg/{id}/m/{mid} se lit comme les autres chemins, sans église : chaque personne a la sienne */
const groupeReseau = chemin => { const m = /^rg\/([^/]+)\/m\/([^/]+)$/.exec(chemin); return m && [chemin, '', 'rg', m[1], m[2]]; };

/* L'identifiant d'une mission, écrit par l'application de quelqu'un : rien d'autre qu'un identifiant */
const idDe = x => /^[\w-]{1,60}$/.test(x || '') ? x : '';
async function message(chemin, maintenant = Date.now()) {
  const q = /^pub\/([^/]+)\/cel\/([^/]+)\/p\/([^/]+)$/.exec(chemin); if (q) { await cle(); return cellule(q[1], q[2], q[3], chemin, maintenant); }
  const m = /^pub\/([^/]+)\/(dm|gm|grp|dem|cula|crv|dir|reu)\/([^/]+)\/m\/([^/]+)$/.exec(chemin) || groupeReseau(chemin); if (!m) return 0;
  await cle();
  const [, c, genre, conv] = m, d = await db.doc(chemin).get(); if (!d.exists) return 0;
  if (genre === 'dir') return direct(c, conv, m[4], maintenant);
  if (genre === 'reu') return reunion(c, conv, d.data(), maintenant);
  const x = d.data(), o = lire(x.json);
  /* Une réaction, une réponse à un moment ou un choix ne dérange personne. */
  if (o.rs || o.rx || o.vt || !(o.t || o.po || o.mo || o.pin || (genre === 'dem' && (o.w || (o.en === 'mis' && o.ti))))) return 0;
  /* Un avis très en retard n'a plus de sens. */
  if (Date.now() - d.createTime.toMillis() > JOUR) return 0;
  const cu = genre === 'cula', co = genre === 'crv', nom = cu ? 'culte' : co ? 'cours' : genre === 'rg' ? 'r_' + conv : conv;
  /* Le direct d'un cours : il ne s'annonce pas après coup. La nuit, rien ne part et rien n'attend. */
  const vif = co && o.t === 'direct'; if (vif && Date.now() - d.createTime.toMillis() > 600000) return 0;
  const P = await personnes(c, genre, conv), chef = P.some(p => p.u === x.uid && p.resp), cite = genre !== 'dem' && !cu && !co && typeof o.w === 'string' ? o.w.split(',') : [];
  let n = 0;
  /* Par groupes, pour qu'une grande église ne surcharge pas l'envoi. */
  if (genre === 'dem' && o.en === 'mod') await moderNote(c, conv, m[4], o.w, maintenant, x.uid);
  if (genre === 'dem' && attendRep(o)) await demNote(c, conv, m[4], maintenant);
  const L = P.filter(p => p.u !== x.uid);
  for (let i = 0; i < L.length; i += 40) await Promise.all(L.slice(i, i + 40).map(async p => {
    const b = await boite(p.u); if (!b.ap.length) return;
    const R = reglages(b.reg), choix = genre === 'dem' ? 0 : R.c[nom];
    let v = ['toujours', 'soir', 'muet', 'jamais'].includes(choix) ? choix : p.d;
    if (v === 'jamais' || !(await membre(p.c || c, p.u))) return;
    /* On me nomme, ou la personne responsable épingle une consigne : je suis prévenu(e) tout de suite. */
    if (cite.includes(p.u) || (chef && (cite.includes('*') || o.pin))) v = 'toujours';
    if (vif) { if (v === 'soir' || R.c.direct === 'jamais' || calme({ ...R, culte: [] }, maintenant)) return; n += await envoyer(p.u, b.ap, { b: 'Un de vos cours commence.', g: 'cours', k: 'crv', c, s: v === 'muet' || R.c.direct === 'muet' || calme(R, maintenant) ? 1 : 0 }, 1800); return; }
    if (v === 'soir' || calme(R, maintenant)) { await garder(p.u, apres(R, maintenant, v === 'soir'), d.createTime.toMillis(), v === 'muet', cu, 0, co); return; }
    n += await envoyer(p.u, b.ap, { b: cu ? 'Une information du culte a changé.' : co ? (o.t === 'info' ? 'Une info pour un de vos cours.' : AVIS_COURS) : genre === 'dem' ? (o.en === 'mor' ? 'Une réponse est arrivée pour conduire le culte.' : o.en === 'nou' ? (o.r === 'bl' ? 'Une mission confiée n’a pas pu se faire cette fois. On vous explique pourquoi.' : 'Des nouvelles d’une mission confiée.') : o.en === 'rel' ? (o.rp === 'ok' ? 'Votre nouvelle date est acceptée.' : o.rp === 'vu' ? 'Votre message a été lu. C’est d’accord.' : o.rp === 'date' ? 'Une autre date vous est proposée pour une mission.' : 'On attend de vos nouvelles.') : 'Quelqu’un vous confie une demande.') : genre === 'dm' ? 'Un nouveau message vous attend.' : 'Du nouveau dans une de vos conversations.', g: genre === 'dem' ? (o.en === 'mor' ? 'moderep' : o.en === 'nou' ? 'envoi:' + idDe(o.re) : o.en === 'rel' && o.rp ? 'demandes:' + idDe(o.re) : 'demandes') : nom, k: genre, c: p.c || c, s: v === 'muet' ? 1 : 0 });
  }));
  return n;
}

async function resume(maintenant = Date.now()) {
  await cle();
  const q = await db.collection('notif').where('due', '<=', maintenant).orderBy('due').limit(300).get(); let n = 0;
  for (const d of q.docs) {
    const u = d.id.slice(2), x = d.data(), b = await boite(u), R = reglages(b.reg);
    if (b.ap.length && (x.cu || x.ce || x.co || b.vu < x.at) && calme(R, maintenant)) { await d.ref.update({ due: apres(R, maintenant) }); continue; }
    try { await d.ref.delete({ lastUpdateTime: d.updateTime }); } catch (e) { continue; }
    /* Déjà venu(e) voir ses messages entre-temps : rien à dire. */
    if (!b.ap.length) continue;
    if (x.cu) n += await envoyer(u, b.ap, { b: 'Une information du culte a changé.', g: 'culte', s: x.muet ? 1 : 0 });
    if (x.ce) n += await envoyer(u, b.ap, { ...AVIS_CEL, s: x.muet ? 1 : 0 });
    if (x.co) n += await envoyer(u, b.ap, { b: 'Du nouveau dans un de vos cours.', g: 'cours', s: x.muet ? 1 : 0 });
    if (b.vu >= x.at || x.msg === false) continue;
    n += await envoyer(u, b.ap, { b: 'Des messages vous attendent.', g: 'resume', s: x.muet ? 1 : 0 });
  }
  return n;
}

/* ---------- L'heure de partir au culte ----------
   Qui a donné son temps de trajet reçoit un seul avis par culte, 10 à 25 minutes avant son départ, pour arriver un quart d'heure avant.
   L'heure est relue à chaque passage, comme dans l'application (49-culte-pour-tous.js) : un culte spécial remplace l'habitude, « pas de culte » n'envoie rien.
   Le temps de trajet vient des réglages de la personne (push/_reg, champ tr), qu'elle seule peut lire. Aucune position. */
const JRS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'], AVANCE = 15, TOT = 25, TRMAX = 120;
const jourDe = (t, tz) => { try { return new Date(t).toLocaleDateString('sv-SE', { timeZone: tz }); } catch (e) { return jourDe(t, 'Europe/Paris'); } };
const plusJ = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * JOUR).toISOString().slice(0, 10);
const hTx = m => `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
function heuresDuCulte(page, i, d) {
  if (i && i.non) return []; if (i && RE_H.test(i.h)) return [i.h];
  const j = JRS[new Date(d + 'T12:00:00Z').getUTCDay()];
  return [...new Set((Array.isArray(page.cultes) ? page.cultes : []).filter(x => x && x.j === j && RE_H.test(x.h) && (j === 'Dimanche' || /culte|messe|c[ée]l[ée]bration/i.test(x.n || ''))).map(x => x.h))].sort();
}
/* Les cultes vus depuis un fuseau : le jour, l'heure, et dans combien de minutes. Après 21 h, on regarde aussi le lendemain */
function aVenir(maintenant, tz, culte) {
  const { m } = heure(maintenant, tz), d = jourDe(maintenant, tz);
  return [[d, 0], ...(m > 1260 ? [[plusJ(d, 1), 1440]] : [])].map(([x, p]) => culte(x).then(c => ({ d: x, ad: c.ad, H: c.H.map(h => ({ h, dans: min(h) + p - m })) })));
}
async function departsEglise(c, maintenant) {
  const P = await db.doc(`pub/${c}/events/_page`).get(); if (!P.exists) return 0;
  const page = lire(P.data().json), vus = {}, marque = db.doc('notif/dep_' + c), M = (await marque.get()).data() || {};
  const culte = d => vus[d] = vus[d] || db.collection(`pub/${c}/cul`).where('d', '==', d).get().then(q => {
    const L = q.docs.map(x => x.data()).filter(x => x.z === 'all').map(x => ({ at: +x.at || 0, o: lire(x.json) })).filter(x => x.o.ty === 'info').sort((a, b) => b.at - a.at), i = (L[0] && L[0].o.i) || null;
    return { H: heuresDuCulte(page, i, d), ad: !!(i && i.ad && i.ad !== page.adresse) };
  });
  const proche = async tz => (await Promise.all(aVenir(maintenant, tz, culte))).some(x => x.H.some(h => h.dans > 0 && h.dans <= TRMAX + AVANCE + TOT));
  /* On ne relit les personnes que si un culte approche quelque part, ou tous les trois jours pour connaître leurs fuseaux */
  const Z = [...new Set(['Europe/Paris', ...(Array.isArray(M.z) ? M.z : [])])]; let va = maintenant - (M.at || 0) > 3 * JOUR;
  for (const z of Z) va = va || await proche(z);
  if (!va) return 0;
  const U = (await db.collection(`pub/${c}/members`).select().limit(3000).get()).docs.map(d => d.id), L = [];
  for (let i = 0; i < U.length; i += 200) (await db.getAll(...U.slice(i, i + 200).map(u => db.doc(`users/${u}/push/_reg`)))).forEach((d, k) => {
    const o = lire(d.exists && d.data().json), t = o.tr; if (t && t.c === c && Number.isInteger(t.m) && t.m > 0 && t.m <= TRMAX) L.push({ u: U[i + k], t, R: reglages(o) });
  });
  const z2 = [...new Set(L.map(x => x.R.tz))].slice(0, 40);
  if (maintenant - (M.at || 0) > JOUR || z2.some(z => !Z.includes(z))) await marque.set({ z: z2, at: maintenant });
  let n = 0;
  for (let i = 0; i < L.length; i += 40) await Promise.all(L.slice(i, i + 40).map(async ({ u, t, R }) => {
    const choix = R.c.depart; if (choix === 'jamais') return;
    for (const x of await Promise.all(aVenir(maintenant, R.tz, culte))) {
      const H = x.H.find(y => y.h === t.h) || x.H[0]; if (!H || H.dans <= 0) continue;
      /* L'heure de départ tombe sur un nombre rond, comme dans l'application */
      const part = Math.floor((min(H.h) - t.m - AVANCE) / 5) * 5, reste = part - min(H.h) + H.dans;
      if (reste > TOT || reste < -AVANCE) continue;
      const repos = calme(R, maintenant), nuit = calme({ ...R, culte: [] }, maintenant);
      /* La nuit : on attend le dernier passage utile, et il arrive sans bruit */
      if (nuit && reste >= 15) continue;
      const b = await boite(u); if (!b.ap.length || !(await membre(c, u))) continue;
      const k = [c, x.d, H.h].join(' '), neuf = await db.runTransaction(async q => { const r = db.doc('notif/dp_' + u), y = (await q.get(r)).data() || {}; if (y.k === k) return false; q.set(r, { k, at: maintenant }); return true; });
      if (!neuf) continue;
      const debut = `Le culte est à ${hTx(min(H.h))}${x.ad ? ', à une autre adresse que d’habitude' : ''}.`;
      const suite = reste > 0 ? `Partez à ${hTx((part + 1440) % 1440)} : vous arriverez 15 minutes avant${x.ad ? '' : t.v ? ', le temps de vous garer' : ', le temps de vous installer'}.` : 'C’est le moment de partir.';
      n += await envoyer(u, b.ap, { b: debut + ' ' + (x.ad ? 'Vérifiez le trajet ici. ' : '') + suite, g: 'depart', k: 'dep', c, s: choix === 'muet' || repos ? 1 : 0 }, H.dans * 60);
    }
  }));
  return n;
}
async function departs(maintenant = Date.now()) {
  const E = (await db.collection('churches').select().limit(2000).get()).docs.map(d => d.id).filter(x => x !== '_app'); let n = 0;
  /* Une église en panne n'empêche pas les autres */
  for (let i = 0; i < E.length; i += 20) (await Promise.all(E.slice(i, i + 20).map(c => departsEglise(c, maintenant).catch(e => { console.warn('départ', e.code || e.message); return 0; })))).forEach(x => { n += x; });
  return n;
}

/* ---------- Un outil peut s'ouvrir (98-z-tri.js) ----------
   Le jour prévu, à partir de 9 h à Paris, le ministre principal et l'administrateur de chaque église l'apprennent, une seule fois.
   Rien ne s'ouvre ici : eux seuls ouvrent, dans l'application. Une église qui a déjà ouvert ou refermé l'outil n'est pas dérangée. */
const OUVRABLES = [{ k: 'cellules', des: '2027-01-11', b: 'Les cellules peuvent s’ouvrir dans votre église.' }];
async function ouvrables(maintenant = Date.now()) {
  let n = 0; const jour = new Date(maintenant).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }), h = heure(maintenant, 'Europe/Paris').m;
  for (const o of OUVRABLES.filter(x => x.des === jour)) {
    if (h < 540 || h >= 1260) continue;
    const E = await db.collection('churches').select().limit(2000).get();
    for (const c of E.docs.map(d => d.id).filter(x => x !== '_app')) {
      const [R, V] = await Promise.all([db.collection(`org/${c}/roles`).where('state', '==', 'active').get(), db.collection(`pub/${c}/feed`).where('__name__', '>=', db.doc(`pub/${c}/feed/ouv_`)).where('__name__', '<', db.doc(`pub/${c}/feed/ouv\u0060`)).get()]);
      const Q = R.docs.filter(d => (d.data().f || []).some(x => x === 'mp' || x === 'admin')).map(d => d.id);
      if (!Q.length || V.docs.some(d => Q.includes(d.data().uid) && ((lire(d.data().json).L || {})[o.k] || {}).at)) continue;
      const neuf = await db.runTransaction(async t => { const r = db.doc(`notif/ouv_${o.k}_${c}`); if ((await t.get(r)).exists) return false; t.set(r, { at: maintenant }); return true; });
      if (!neuf) continue;
      for (const u of Q) { const b = await boite(u); if (b.ap.length && await membre(c, u)) n += await envoyer(u, b.ap, { b: o.b, g: 'ouvrir', k: 'ouv', c, s: calme(reglages(b.reg), maintenant) ? 1 : 0 }); }
    }
  }
  return n;
}

/* ---------- La modération du mois : le rappel, puis l'accord automatique (98-zzzz-moderation-delais.js) ----------
   Les heures sont déjà dans pub/{c}/moder/{mois} (ra, fi), posées par qui a choisi. Ici on ne décide rien et on n'écrit rien dans l'église : on prévient, une fois chacun.
   Seule exception voulue à « rien de privé dans l'avis » : la personne lit son propre rôle, le jour et l'heure. Ni nom, ni église. */
const RE_D = /^\d{4}-(0[1-9]|1[0-2])-\d\d$/;
async function moderNote(c, u, id, w, maintenant, par) {
  const D = [...new Set(String(w || '').split('\n').filter(x => RE_D.test(x)))].slice(0, 12);
  if (D.length) await db.doc(`notif/mod_${c}_${u}_${id}`).set({ c, u, D, ra: [], fi: [], md: maintenant });
  /* Qui a choisi l'apprend aussi, si rien ne vient. v : la personne dont on attend la réponse. */
  if (D.length && par && par !== u) await db.doc(`notif/mod_${c}_${u}_${id}_q`).set({ c, u: par, v: u, D, ra: [], fi: [], md: maintenant });
}
const jourL = d => new Date(d + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const cultesDe = L => { const [x, ...r] = L, h = RE_H.test(x.c.h || '') ? ' à ' + +x.c.h.slice(0, 2) + ' h' + (x.c.h.slice(3) === '00' ? '' : ' ' + x.c.h.slice(3)) : ''; return `le culte du ${jourL(x.d)}${h}` + (r.length === 1 ? `, et celui du ${jourL(r[0].d)}` : r.length ? `, et ${r.length} autres cultes` : ''); };
async function moderations(maintenant = Date.now()) {
  const q = await db.collection('notif').where('md', '<=', maintenant).orderBy('md').limit(200).get(); let n = 0;
  for (const s of q.docs) {
    const x = s.data(), { c, u } = x, v = x.v || u, b = await boite(u), R = reglages(b.reg), M = {};
    for (const m of [...new Set(x.D.map(d => d.slice(0, 7)))]) { const e = await db.doc(`pub/${c}/moder/${m}`).get(); M[m] = (e.exists && lire(e.data().json).D) || {}; }
    const L = [];
    for (const d of x.D) {
      const k = M[d.slice(0, 7)][d];
      /* Une autre personne a été choisie, la réponse est donnée, ou le jour est passé : plus rien à dire. */
      if (!k || !k.pv || !k.fi || k.rp || !(k.uid === v || (k.U || []).includes(v)) || d < new Date(maintenant).toISOString().slice(0, 10)) continue;
      const r = await db.doc(`pub/${c}/moder/${d.slice(0, 7)}/r/${d}_${v}`).get(), y = r.exists ? r.data() : null;
      if (y && y.v !== 'vu' && y.at >= (k.at || 0)) continue;
      L.push({ d, c: k });
    }
    const fin = L.filter(y => y.c.fi <= maintenant && !x.fi.includes(y.d)), rap = L.filter(y => y.c.ra && y.c.ra <= maintenant && y.c.fi > maintenant && !x.ra.includes(y.d));
    /* La nuit de la personne, ou ses heures calmes : on attend, sans rien perdre. */
    if ((fin.length || rap.length) && b.ap.length && calme(R, maintenant)) { await s.ref.update({ md: apres(R, maintenant) }); continue; }
    const F2 = [...x.fi, ...fin.map(y => y.d)], R2 = [...x.ra, ...rap.map(y => y.d)];
    const suite = L.flatMap(y => [F2.includes(y.d) ? 0 : y.c.fi, R2.includes(y.d) ? 0 : y.c.ra || 0]).filter(t => t > maintenant);
    /* On note d'abord, on envoie ensuite : deux passages en même temps ne sonnent pas deux fois. */
    try { if (suite.length) await s.ref.update({ fi: F2, ra: R2, md: Math.min(...suite) }, { lastUpdateTime: s.updateTime }); else await s.ref.delete({ lastUpdateTime: s.updateTime }); } catch (e) { continue; }
    if (!(fin.length || rap.length) || !b.ap.length || !(await membre(c, u))) continue;
    if (x.v) {
      if (fin.length) n += await envoyer(u, b.ap, { b: `Pas de réponse pour ${cultesDe(fin)}. C’est accepté automatiquement.`, g: 'moderep', k: 'dem', c, s: 0 });
      else if (rap.length) n += await envoyer(u, b.ap, { b: `Pas encore de réponse pour ${cultesDe(rap)}. Vous pouvez relancer.`, g: 'moderep', k: 'dem', c, s: 0 });
      continue;
    }
    if (fin.length) n += await envoyer(u, b.ap, { b: `Votre réponse est acceptée automatiquement. Vous conduisez ${cultesDe(fin)}. Soyez à l’heure, car notre Dieu est un Dieu d’ordre.`, g: 'moderation', k: 'mod', c, s: 0 });
    if (rap.length) n += await envoyer(u, b.ap, { b: `Votre réponse est attendue : pouvez-vous conduire ${cultesDe(rap)} ?`, g: 'moderation', k: 'dem', c, s: 0 });
  }
  return n;
}

/* ---------- Une demande restée sans réponse : un seul rappel ----------
   Une mission ou une demande de service. Le rappel part 48 heures après ; 8 heures après si c'est urgent ou dans moins de quatre jours ;
   et toujours avant la moitié du temps qui reste. Jamais une fois la date passée, ni moins de 24 heures après une relance faite à la main.
   La note notif/rep_… ne garde que le chemin et l'heure du prochain regard (rq) : la demande est relue au moment d'envoyer. */
const attendRep = o => (o.en === 'mis' || !!o.sv) && !o.oui;
const noteRep = (c, u, id) => db.doc(`notif/rep_${c}_${u}_${id}`);
const demNote = (c, u, id, maintenant) => noteRep(c, u, id).set({ c, u, id, rq: maintenant });
/* Un jour et une heure, là où vit la personne */
function instant(d, h, tz) { const t = Date.parse(`${d}T${h}:00Z`), e = x => { const j = jourDe(x, tz), y = heure(x, tz).m; return Date.parse(j + 'T00:00:00Z') + y * 60000 - x; }; return t - e(t - e(t)); }
/* Quand la demande n'a plus de sens. Une mission sans heure datée du jour même n'a pas de limite : c'est la date proposée d'office. */
function limite(o, cree, tz) {
  const s = !!o.sv, d = s ? (o.d === 'tous' ? o.de : o.d) : o.d, h = s ? o.h1 : o.h; if (!RE_D.test(d || '')) return 0;
  /* Un service de chaque semaine continue après sa première date */
  if (s && o.d === 'tous' && o.dow >= 0) return d < jourDe(cree, tz) ? 0 : instant(d, RE_H.test(h || '') ? h : '21:00', tz);
  if (!s && !RE_H.test(h || '') && d <= jourDe(cree, tz)) return 0;
  return instant(d, RE_H.test(h || '') ? h : '21:00', tz);
}
function quandRappeler(o, pr, cree, fin) {
  let a = pr === 'Urgent' || (fin && fin - cree < 4 * JOUR) ? 8 * 3600000 : 2 * JOUR;
  if (fin) a = Math.min(a, Math.max(0, fin - cree) / 2); return cree + a;
}
async function sansReponse(maintenant = Date.now()) {
  await cle();
  const q = await db.collection('notif').where('rq', '<=', maintenant).orderBy('rq').limit(200).get(); let n = 0;
  for (const s of q.docs) try {
    const { c, u, id } = s.data(), d = await db.doc(`pub/${c}/dem/${u}/m/${id}`).get(), x = d.exists ? d.data() : null, o = lire(x && x.json), vu = { lastUpdateTime: s.updateTime };
    /* Retirée, répondue ou terminée : plus rien à dire. */
    if (!x || x.st !== 'env' || !attendRep(o)) { await s.ref.delete(vu); continue; }
    const b = await boite(u), R = reglages(b.reg), cree = d.createTime.toMillis() > maintenant ? +x.at || 0 : d.createTime.toMillis(), fin = limite(o, cree, R.tz);
    /* Les relances et l'importance, telles qu'elles sont maintenant */
    const F = (await db.collection(`pub/${c}/dem/${u}/m`).where('uid', '==', x.uid).limit(300).get()).docs.map(e => ({ at: +e.data().at || 0, o: lire(e.data().json) })).filter(e => e.o.en === 'rel' && e.o.re === id).sort((y, z) => z.at - y.at);
    const pr = F[0] && typeof F[0].o.pr === 'string' ? F[0].o.pr : o.pr, rl = F.find(e => e.o.w && e.at <= maintenant);
    const a = Math.max(quandRappeler(o, pr, cree, fin), rl ? rl.at + JOUR : 0);
    if (fin && Math.max(a, maintenant) >= fin) { await s.ref.delete(vu); continue; }
    /* On regarde de nouveau toutes les six heures : entre-temps, la demande a pu devenir urgente. */
    if (a > maintenant) { await s.ref.update({ rq: Math.min(a, maintenant + JOUR / 4) }, vu); continue; }
    if (b.ap.length && calme(R, maintenant)) { await s.ref.update({ rq: apres(R, maintenant) }, vu); continue; }
    /* On note d'abord, on envoie ensuite : deux passages en même temps ne sonnent pas deux fois. */
    await s.ref.delete(vu);
    if (!b.ap.length || !(await membre(c, u))) continue;
    n += await envoyer(u, b.ap, { b: o.sv ? 'Une demande de service attend encore votre réponse.' : 'Une mission confiée attend encore votre réponse.', g: 'demandes:' + id, k: 'dem', c, s: 0 });
  } catch (e) { if (e.code !== 9 && e.code !== 5) console.warn('sans réponse', e.code || e.message); }
  return n;
}

/* ---------- Le rappel d'une tâche ----------
   La personne range elle-même, dans users/{u}/rapt/n, les heures de ses prochains rappels : at (la prochaine) et L (les suivantes). Jamais le nom de la tâche.
   Passage toutes les 5 minutes ; on part jusqu'à 2 min 30 avant l'heure. La nuit et pendant le culte, le rappel attend la fin du calme.
   f : les derniers rappels déjà dits, pour ne pas les redire si l'application réécrit sa liste entre-temps. g : ceux qui attendent la fin du calme (at = p), toujours à leur vraie heure.
   Un rappel vieux de plus de douze heures n'a plus de sens. Le signe r:1, à côté de la clé publique, dit à l'application que le téléphone sonne. */
const RETARD = 43200000;
async function rappels(maintenant = Date.now()) {
  await cle();
  const C = db.doc('pub/_app/events/cle'), pc = await C.get(), k = lire(pc.exists && pc.data().json);
  if (k.k && !k.r) await C.update({ json: JSON.stringify({ ...k, r: 1 }) });
  const q = await db.collectionGroup('rapt').where('at', '<=', maintenant + 150000).orderBy('at').limit(300).get();
  const un = async d => {
    const m = /^users\/([^/]+)\/rapt\/n$/.exec(d.ref.path); if (!m) { await d.ref.delete(); return 0; }
    const u = m[1], x = d.data(), dit = (Array.isArray(x.f) ? x.f : []).slice(-60), G = Array.isArray(x.g) ? x.g : [], T = [...new Set([x.at === x.p ? 0 : x.at, ...G, ...(Array.isArray(x.L) ? x.L : [])])].filter(t => Number.isFinite(t) && t > 0 && !dit.includes(t)).sort((a, b) => a - b).slice(0, 61);
    const D = T.filter(t => t <= maintenant + 150000), du = D.filter(t => G.includes(t) || t > maintenant - RETARD).length, f = [...dit, ...D].slice(-60), L = T.filter(t => t > maintenant + 150000), b = du ? await boite(u) : { ap: [] }, R = reglages(b.reg || {}), choix = R.c.tache;
    if (du && b.ap.length && choix !== 'jamais' && calme(R, maintenant)) { const a = apres(R, maintenant); await d.ref.update({ at: a, p: a, g: D, L }, { lastUpdateTime: d.updateTime }).catch(() => {}); return 0; }
    /* On note d'abord, on envoie ensuite : deux passages en même temps ne sonnent pas deux fois. */
    try { await d.ref.update({ at: L.length ? L[0] : FieldValue.delete(), L: L.slice(1), f, g: FieldValue.delete(), p: FieldValue.delete() }, { lastUpdateTime: d.updateTime }); } catch (e) { return 0; }
    if (!du || !b.ap.length || choix === 'jamais') return 0;
    return envoyer(u, b.ap, { b: du > 1 ? du + ' tâches vous attendent.' : 'Une de vos tâches vous attend.', g: 'taches', k: 'tk', s: choix === 'muet' ? 1 : 0 }, 7200);
  };
  let n = 0;
  for (let i = 0; i < q.docs.length; i += 20) (await Promise.all(q.docs.slice(i, i + 20).map(d => un(d).catch(e => { console.warn('rappel', e.code || e.message); return 0; })))).forEach(x => { n += x; });
  return n;
}

ff.cloudEvent('message', e => message(String(e.document || e.subject || '').replace(/^documents\//, '')));
ff.http('resume', async (q, r) => { if ((q.query || {}).rappels) { await rappels(); return r.status(204).end(); } await resume(); await departs().catch(e => console.warn('départs', e.code || e.message)); await ouvrables().catch(e => console.warn('ouvrables', e.code || e.message)); await moderations().catch(e => console.warn('moderations', e.code || e.message)); await sansReponse().catch(e => console.warn('sans réponse', e.code || e.message)); r.status(204).end(); });

module.exports = { message, resume, departs, ouvrables, moderations, rappels, sansReponse, cle, adresseOk, reglages, calme, apres, db, _poster: f => { poster = f; } };
