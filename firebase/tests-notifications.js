/* Essai de l'envoi des notifications, sur l'émulateur Firestore (port 8085), sans rien envoyer pour de vrai.
   Lancer : NODE_PATH=<dossier où les dépendances de firebase/fonctions sont installées>/node_modules node firebase/tests-notifications.js */
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8085';
process.env.GOOGLE_CLOUD_PROJECT = 'bigger-ministry';
const F = require('./fonctions/index.js'), { db } = F;
let n = 0, bad = 0; const t = (k, a, b) => { n++; const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) bad++; console.log(ok ? '✓' : '✗', k, ok ? '' : JSON.stringify(b)); };
const J = o => ({ json: JSON.stringify(o), at: 1 }), C = 'TEST-1';
let L = []; F._poster(async (s, corps) => { if (/perdu/.test(s.endpoint)) throw Object.assign(new Error('x'), { statusCode: 410 }); L.push({ e: s.endpoint.split('/').pop(), ...JSON.parse(corps) }); });
const tel = (u, id, ep) => db.doc(`users/${u}/push/${id}`).set(J({ sub: { endpoint: ep || 'https://fcm.googleapis.com/fcm/send/' + u + '-' + id, keys: { p256dh: 'a', auth: 'b' } } }));
const reg = (u, o) => db.doc(`users/${u}/push/_reg`).set(J({ tz: 'Europe/Paris', ...o }));
let q = 0; const MIDI = Date.parse('2026-12-28T11:00:00Z'), NUIT = Date.parse('2026-12-28T22:30:00Z'); /* lundi, 12 h et 23 h 30 à Paris */
const ecrire = async (p, uid, o, quand = MIDI) => { L = []; const c = `pub/${C}/${p}/m/m${++q}`; await db.doc(c).set({ json: JSON.stringify(o), at: quand, uid }); await F.message(c, quand); return L.map(x => x.e).sort(); };
(async () => {
  for (const u of ['a', 'b', 'c', 'x']) { await db.doc(`pub/${C}/members/${u}`).set({ name: u, at: 1 }); await db.doc(`pub/${C}/events/join_${u}`).set(J({ ok: 1 })); await tel(u, 't1'); }
  await db.doc(`pub/${C}/events/join_x`).set(J({ ok: 0 })); await db.doc(`churches/${C}`).set({ owner: 'chef', staff: [], staffUids: [] });
  t('un message à deux prévient seulement l’autre', ['b-t1'], await ecrire('dm/a_b', 'a', { t: 'SECRET', n: 'Alice' }));
  t('ni texte, ni nom dans l’avis', false, /SECRET|Alice/.test(JSON.stringify(L))); t('l’avis mène à la conversation', 'a_b', L[0].g);
  t('une réaction ne dérange pas', [], await ecrire('dm/a_b', 'a', { rx: 'm1', r: 'Amen' }));
  t('une personne suspendue ne reçoit rien', [], await ecrire('dm/a_x', 'a', { t: 'x' }));
  t('un chemin inconnu ne fait rien', 0, await F.message('pub/' + C + '/feed/1', MIDI));
  await tel('b', 't2'); await tel('b', 't3', 'https://fcm.googleapis.com/fcm/send/perdu'); await tel('b', 't4', 'https://exemple.com/vol');
  t('tous les appareils, jamais une adresse étrangère', ['b-t1', 'b-t2'], await ecrire('dm/a_b', 'a', { t: 'x' }));
  t('un appareil perdu est oublié', false, (await db.doc('users/b/push/t3').get()).exists);
  for (const [e, r] of [['https://web.push.apple.com/x', true], ['https://updates.push.services.mozilla.com/x', true], ['https://db5p.notify.windows.com/x', true], ['http://fcm.googleapis.com/x', false], ['https://fcm.googleapis.com.vol.fr/x', false], ['https://169.254.169.254/', false], ['https://fcm.googleapis.com:8443/x', false]]) t('adresse ' + e, r, F.adresseOk(e));
  /* Conversations */
  await db.doc(`pub/${C}/acl/aud`).set({ min: ['a', 'b'], mr: [], mp: [], by: 'a', at: 1 });
  t('ministres : prévenus tout de suite', ['b-t1', 'b-t2'], await ecrire('gm/min', 'a', { t: 'x' }));
  const pl = (u, l, st = 'active') => db.doc(`org/${C}/place/accueil__${u}`).set({ k: 'accueil', u, l, st }); await pl('a', 'resp'); await pl('b', 'equipe'); await pl('c', 'equipe', 'ended');
  t('équipe : résumé du soir par défaut', [], await ecrire('gm/s_accueil', 'a', { t: 'x' }));
  t('gardé jusqu’à 19 h', '2026-12-28T18:00:00.000Z', new Date((await db.doc('notif/u_b').get()).data().due).toISOString());
  t('place terminée : rien de gardé', false, (await db.doc('notif/u_c').get()).exists);
  t('équipe : la personne responsable est prévenue', ['a-t1'], await ecrire('gm/s_accueil', 'b', { t: 'x' }));
  t('« @ prénom » prévient tout de suite', ['b-t1', 'b-t2'], await ecrire('gm/s_accueil', 'a', { t: 'x', w: 'b' }));
  t('« @ tous » par la personne responsable', ['b-t1', 'b-t2'], await ecrire('gm/s_accueil', 'a', { t: 'x', w: '*' }));
  t('« @ tous » par une autre personne : sans effet spécial', ['a-t1'], await ecrire('gm/s_accueil', 'b', { t: 'x', w: '*' }));
  t('la consigne épinglée prévient', ['b-t1', 'b-t2'], await ecrire('gm/s_accueil', 'a', { pin: 'Tenue sombre' }));
  await db.doc(`pub/${C}/grp/g_1`).set({ ti: 'G', k: 'grp', by: 'a', mem: ['a', 'b'], inv: ['c'], at: 1 });
  t('groupe : sans son par défaut, pas les invités', ['b-t1', 'b-t2'], await ecrire('grp/g_1', 'a', { t: 'x' })); t('et sans son', [1, 1], L.map(x => x.s));
  await reg('b', { c: { g_1: 'jamais', 'a_b': 'jamais' } });
  t('« jamais » est respecté', [], await ecrire('grp/g_1', 'a', { t: 'x', w: 'b' })); t('une demande refusée ne prévient plus', [], await ecrire('dm/a_b', 'a', { t: 'x' }));
  /* Heures calmes et résumé */
  await db.doc('notif/u_b').delete(); await reg('b', {});
  t('la nuit, tout attend', [], await ecrire('dm/a_b', 'a', { t: 'x' }, NUIT)); L = [];
  await db.doc('notif/u_b').update({ at: NUIT });
  await F.resume(NUIT + 3600000); t('toujours rien à 0 h 30', 0, L.length);
  await F.resume(Date.parse('2026-12-29T06:00:00Z')); t('un seul avis à 7 h', 2, L.length); t('texte du matin', 'Des messages vous attendent.', L[0].b);
  L = []; await F.resume(Date.parse('2026-12-29T06:15:00Z')); t('jamais deux fois', 0, L.length);
  await ecrire('dm/a_b', 'a', { t: 'x' }, NUIT); await db.doc('notif/u_b').update({ at: NUIT }); await db.doc('users/b/push/_vu').set(J({ at: NUIT + 1000 })); L = [];
  await F.resume(Date.parse('2026-12-29T06:00:00Z')); t('déjà lu : aucun avis', 0, L.length);
  await reg('b', { calme: 0, culte: [{ j: 0, a: '10:00', b: '12:30' }] });
  t('pendant le culte, tout attend', [], await ecrire('dm/a_b', 'a', { t: 'x' }, Date.parse('2026-12-27T09:30:00Z')));
  t('après le culte', '2026-12-27T11:30:00.000Z', new Date((await db.doc('notif/u_b').get()).data().due).toISOString());
  t('sans heures calmes, la nuit passe', 2, (await ecrire('dm/a_b', 'a', { t: 'x' }, NUIT)).length);
  await reg('b', { tz: 'America/Cayenne', calme: ['22:00', '07:00'] }); t('l’heure est celle de la personne', 2, (await ecrire('dm/a_b', 'a', { t: 'x' }, NUIT)).length);
  await reg('b', { tz: 'n’importe/quoi', calme: 'x', culte: 'y', c: 'z' }); t('un réglage abîmé ne bloque pas', 2, (await ecrire('dm/a_b', 'a', { t: 'x' })).length);
  /* Une information du culte change : toute l'église */
  for (const u of ['a', 'b', 'c']) await db.doc('notif/u_' + u).delete(); await reg('b', {});
  t('le culte change : toute l’église, sauf l’auteur et les suspendus', ['b-t1', 'b-t2', 'c-t1'], await ecrire('cula/2026-12-27', 'a', { t: 'culte' }));
  t('l’avis dit ce que c’est', ['Une information du culte a changé.', 'culte'], [L[0].b, L[0].g]);
  await reg('b', { c: { culte: 'jamais' } }); t('on peut le couper', ['c-t1'], await ecrire('cula/2026-12-27', 'a', { t: 'culte' })); await reg('b', {});
  t('la nuit, il attend', [], await ecrire('cula/2026-12-27', 'a', { t: 'culte' }, NUIT)); await db.doc('notif/u_b').update({ at: NUIT }); await db.doc('notif/u_c').delete(); await db.doc('users/b/push/_vu').set(J({ at: NUIT + 1000 })); L = [];
  await F.resume(Date.parse('2026-12-29T06:00:00Z')); t('à 7 h, l’avis du culte arrive, une fois', ['Une information du culte a changé.', 'Une information du culte a changé.'], L.map(x => x.b));
  /* Un cours à heure fixe : ceux qui le suivent, et la personne qui le donne */
  await db.doc(`pub/${C}/crv/cours1`).set({ json: JSON.stringify({ t: 'SECRET' }), uid: 'a', at: 1 }); for (const u of ['b', 'x']) await db.doc(`pub/${C}/crv/cours1/p/${u}`).set({ at: 1 }); await db.doc('notif/u_b').delete(); await db.doc('notif/u_c').delete(); await reg('b', {});
  t('un cours change : ceux qui le suivent, ni les autres ni les suspendus', ['b-t1', 'b-t2'], await ecrire('crv/cours1', 'a', { t: 'cours' })); t('l’avis ne dit ni le cours, ni qui', ['Un de vos cours a changé.', 'cours', false], [L[0].b, L[0].g, /SECRET|cours1/.test(JSON.stringify(L))]);
  t('le ministre principal le change : la personne qui le donne aussi', ['a-t1', 'b-t1', 'b-t2'], await ecrire('crv/cours1', 'c', { t: 'cours' })); t('un cours effacé : personne', [], await ecrire('crv/inconnu', 'a', { t: 'cours' }));
  await ecrire('crv/cours1', 'a', { t: 'info' }); t('une info aux inscrits : ni son texte, ni le cours', 'Une info pour un de vos cours.', L[0].b);
  await db.doc(`pub/${C}/crv/cours2`).set({ json: '{}', uid: 'a', at: 1, pq: 'res', mem: ['a', 'c', 'x'] }); t('un cours réservé : les personnes choisies, sans inscription', ['c-t1'], await ecrire('crv/cours2', 'a', { t: 'info' }));
  await reg('b', {}); t('un cours commence en direct : ceux qui le suivent, sans attendre', [['b-t1', 'b-t2'], 'Un de vos cours commence.'], [await ecrire('crv/cours1', 'a', { t: 'direct' }), L[0] && L[0].b]); await db.doc('notif/u_b').delete(); t('la nuit, rien ne part et rien n’attend', [0, false], [(await ecrire('crv/cours1', 'a', { t: 'direct' }, NUIT)).length, (await db.doc('notif/u_b').get()).exists]); await reg('b', { c: { direct: 'jamais' } }); t('qui a coupé les directs n’est pas dérangé', [], await ecrire('crv/cours1', 'a', { t: 'direct' }));
  await reg('b', { c: { cours: 'jamais' } }); t('on peut couper les cours', [], await ecrire('crv/cours1', 'a', { t: 'cours' })); await reg('b', {});
  t('un cours changé la nuit attend', [], await ecrire('crv/cours1', 'a', { t: 'cours' }, NUIT)); await db.doc('notif/u_b').update({ at: NUIT }); await db.doc('users/b/push/_vu').set(J({ at: NUIT + 1000 })); L = []; await F.resume(Date.parse('2026-12-29T06:00:00Z'));
  t('et arrive à 7 h, un seul avis, même si l’application a été ouverte', ['Du nouveau dans un de vos cours.', 'Du nouveau dans un de vos cours.'], L.map(x => x.b)); await db.doc('users/b/push/_vu').delete();
  /* Une réunion s'ouvre */
  await reg('b', {}); await reg('c', {}); let nr = 0; const reunit = async (U, quand = MIDI, o = {}, C2 = C) => { L = []; const id = o.id || 'reunion' + (++nr); if (!o.id) await db.doc('reu/' + id).set({ json: '{"t":"SECRET","by":"Alice"}', at: quand, uid: 'a', bt: quand, fin: 0, mem: ['a', 'b', 'c', 'x', 'z'], c: C2, g: '', ln: 0, ...o }); const p = `pub/${C}/reu/${id}/m/k${++q}`; await db.doc(p).set({ at: quand, uid: 'a', u: U }); await F.message(p, quand); return L.map(x => x.e).sort(); };
  t('une réunion prévient les personnes choisies, pas les suspendus', ['b-t1', 'b-t2'], await reunit(['b', 'x'])); t('l’avis ne dit ni le sujet, ni le nom', ['Une réunion vous attend.', 'reunion', false], [L[0].b, L[0].g, /SECRET|Alice/.test(JSON.stringify(L))]);
  t('la personne ajoutée est prévenue, les autres pas une deuxième fois', ['c-t1'], await reunit(['b', 'c'], MIDI, { id: 'reunion1' })); t('une personne hors de la réunion : rien', [], await reunit(['inconnu'])); t('la nuit, rien', [], await reunit(['b'], NUIT)); t('réunion finie : rien', [], await reunit(['b'], MIDI, { fin: 5 }));
  await db.doc('notif/reu_a').set({ id: 'r0', u: [], h: [1, 2, 3, 4].map(i => MIDI - i * 6e4) }); t('la cinquième réunion de l’heure prévient encore', ['b-t1', 'b-t2'], await reunit(['b'])); t('la sixième ne dérange plus personne', [], await reunit(['b'])); t('une heure plus tard, de nouveau', ['b-t1', 'b-t2'], await reunit(['b'], MIDI + 37e5));
  await reg('b', { c: { reunion: 'jamais' } }); t('on peut couper les avis de réunion', [], await reunit(['b'])); await reg('b', {});
  /* Un groupe entre églises */
  const C3 = 'AUTRE-3'; await db.doc(`pub/${C3}/members/z`).set({ name: 'z', at: 1 }); await db.doc(`pub/${C3}/events/join_z`).set(J({ ok: 1 })); await db.doc(`churches/${C3}`).set({ owner: 'chef', staff: [], staffUids: [] }); await db.doc(`pub/${C3}/acl/aud`).set({ min: ['z'], mr: [], mp: [], by: 'z', at: 1 }); await tel('z', 't1');
  await db.doc('rg/groupe1').set({ ti: 'SECRET', by: 'a', c: C, at: 1 }); await db.doc('rg/groupe1/p/a').set({ n: 'Alice', c: C, e: 'E', a: 1, k: '', at: 1 }); await db.doc('rg/groupe1/p/z').set({ n: 'Zoé', c: C3, e: 'F', a: 0, k: '', at: 1 });
  const reseau = async (o, quand = MIDI) => { L = []; const p = `rg/groupe1/m/m${++q}`; await db.doc(p).set({ json: JSON.stringify(o), at: quand, uid: 'a' }); await F.message(p, quand); return L.map(x => x.e).sort(); };
  t('groupe entre églises : résumé du soir', [[], true], [await reseau({ t: 'x' }), (await db.doc('notif/u_z').get()).exists]); t('mon prénom me prévient tout de suite, dans mon église', [['z-t1'], C3, 'r_groupe1'], [await reseau({ t: 'x', w: 'z' }), L[0] && L[0].c, L[0] && L[0].g]);
  t('une réunion du groupe prévient l’autre église', ['z-t1'], await reunit(['z'], MIDI, { g: 'r_groupe1' })); await db.doc(`pub/${C3}/acl/aud`).set({ min: [], mr: [], mp: [], by: 'z', at: 1 }); t('plus ministre : plus aucun avis du groupe', [], await reseau({ t: 'x', w: 'z' }));
  /* Un direct commence */
  await reg('b', {}); await reg('c', {}); let nd = 0; const ouvre = async (quand = MIDI, o = {}, qui = 'a') => { L = []; const id = 'direct' + (++nd), p = `pub/${C}/dir/${id}`; await db.doc(p).set({ json: '{"t":"SECRET","by":"Alice"}', at: quand, uid: 'a', bt: quand, fin: 0, par: ['a'], ...o }); await db.doc(`${p}/m/${qui}`).set({ n: 'Alice', at: quand }); await F.message(`${p}/m/${qui}`, quand); return L.map(x => x.e).sort(); }, vide = () => db.doc('notif/dir_' + C).delete();
  t('un direct commence : toute l’église, sauf qui l’ouvre et les suspendus', ['b-t1', 'b-t2', 'c-t1'], await ouvre()); t('l’avis ne dit ni le titre, ni le nom', ['Un direct commence dans votre église.', 'direct', 0, false], [L[0].b, L[0].g, L[0].s, /SECRET|Alice/.test(JSON.stringify(L))]);
  L = []; await F.message(`pub/${C}/dir/direct1/m/a`, MIDI + 9e6); t('un seul avis par direct', 0, L.length); t('pas deux avis en dix minutes', [], await ouvre(MIDI + 60000)); t('un autre, plus tard, prévient', 3, (await ouvre(MIDI + 9e6)).length);
  await vide(); t('une main levée ne prévient personne', [], await ouvre(MIDI, {}, 'b')); t('un direct déjà terminé non plus', [], await ouvre(MIDI, { fin: 5 })); t('la nuit, rien ne part et rien n’attend', [0, false], [(await ouvre(NUIT)).length, (await db.doc('notif/u_c').get()).exists]);
  await vide(); await reg('b', { c: { direct: 'jamais' } }); await reg('c', { c: { direct: 'muet' } }); t('on peut le couper, ou l’avoir sans son', ['c-t1', 1], [...await ouvre(), L[0].s]);
  await vide(); await reg('b', {}); await reg('c', { culte: [{ j: 1, a: '11:00', b: '13:00' }] }); await ouvre(); t('à l’heure du culte, sans bruit', [1, 0], [L.find(x => x.e === 'c-t1').s, L.find(x => x.e === 'b-t1').s]); await reg('c', {});
  /* Une demande pour venir dans une cellule */
  { const demande = async (u, quand = MIDI, st = 'dem') => { L = []; const c = `pub/${C}/cel/k1/p/${u}`; await db.doc(c).delete(); await db.doc(c).set({ n: 'NOMSECRET', g: 1, st, at: quand }); await F.message(c, quand); return L.map(x => x.e).sort(); };
    const vide1 = async () => { await db.doc(`notif/cel_${C}_k1`).delete(); await db.doc('notif/u_c').delete(); await db.doc('notif/u_a').delete(); };
    await db.doc(`pub/${C}/cel/k1`).set({ n: 'Nord', st: 'act', ru: 'c', r: 'Cé' }); await reg('c', {}); await db.doc('users/c/push/_vu').delete(); await vide1();
    t('demande de cellule : le responsable seul', ['c-t1'], await demande('inv1')); t('ni nom ni cellule dans l’avis', false, /NOMSECRET|Nord|inv1/.test(JSON.stringify(L))); t('l’avis mène à la cellule', 'cellules', L[0].g);
    t('une deuxième demande aussitôt ne sonne pas deux fois', [], await demande('inv2', MIDI + 60000)); L = []; await F.resume(MIDI + 1500000); t('elle arrive ensuite, comme une demande', [['c-t1', 'cellules']], L.map(x => [x.e, x.g]));
    await vide1(); t('la nuit, rien ne sonne', [], await demande('inv3', NUIT)); L = []; const chez = () => L.filter(x => /^c-/.test(x.e)).map(x => x.g); await F.resume(Date.parse('2026-12-29T05:45:00Z')); t('toujours rien avant 7 h', [], chez()); await F.resume(Date.parse('2026-12-29T06:00:00Z')); t('à 7 h, la demande est là', ['cellules'], chez());
    await vide1(); await reg('c', { c: { cellule: 'soir' } }); t('« le soir » : rien tout de suite', [], await demande('inv8')); L = []; await F.resume(Date.parse('2026-12-28T18:00:00Z')); t('puis à 19 h', ['cellules'], chez()); await reg('c', {});
    await vide1(); t('une réponse déjà donnée ne sonne pas', [], await demande('inv4', MIDI, 'ok')); await db.doc(`pub/${C}/cel/k1`).update({ st: 'pause' }); t('cellule en pause : rien', [], await demande('inv5')); await db.doc(`pub/${C}/cel/k1`).update({ st: 'act', ru: 'x' }); t('un responsable suspendu ne reçoit rien', [], await demande('inv6'));
    await db.doc(`pub/${C}/cel/k1`).update({ ru: 'c' }); await reg('c', { c: { cellule: 'jamais' } }); t('on peut couper cet avis', [], await demande('inv7')); await reg('c', {}); await vide1(); }
  /* Un outil peut s'ouvrir : le jour dit, une fois, au ministre principal et à l'administrateur */
  { const role = (u, f, state = 'active') => db.doc(`org/${C}/roles/${u}`).set({ f, state, by: 'a', at: 1 }), Z = async () => { for (const d of (await db.collection('notif').where('__name__', '>=', db.doc('notif/ouv_')).where('__name__', '<', db.doc('notif/ouv`')).get()).docs) await d.ref.delete(); }, J11 = Date.parse('2027-01-11T09:00:00Z'), va = async q => { L = []; await F.ouvrables(q); return L.filter(x => /^[abcx]-/.test(x.e)).map(x => x.e).sort(); };
    await vide(); await Z(); await reg('a', {}); await reg('b', {}); await reg('c', {}); await tel('a', 't1'); await role('a', ['mp']); await role('b', ['ass']); await role('c', ['admin']); await role('x', ['admin'], 'ended');
    await db.doc(`pub/${C}/feed/ouv_b`).set({ json: JSON.stringify({ L: { cellules: { on: 1, at: 5 } } }), uid: 'b', at: 1 });
    t('la veille : rien', [], await va(J11 - 864e5)); t('le jour même, avant 9 h : rien', [], await va(Date.parse('2027-01-11T06:30:00Z')));
    t('le 11 janvier : le ministre principal et l’administrateur', ['a-t1', 'c-t1'], await va(J11)); t('l’avis mène à la bonne page', 'ouvrir', L[0] && L[0].g); t('jamais deux fois', [], await va(J11 + 9e5)); await Z(); t('le lendemain : rien', [], await va(J11 + 864e5));
    await db.doc(`pub/${C}/feed/ouv_a`).set({ json: JSON.stringify({ L: { cellules: { on: 1, at: 5 } } }), uid: 'a', at: 1 }); t('déjà ouvert : personne n’est dérangé', [], await va(J11)); await db.doc(`pub/${C}/feed/ouv_a`).delete(); await db.doc(`pub/${C}/feed/ouv_b`).delete(); }
  /* La modération : rappel, accord automatique, une fois chacun, jamais la nuit, et rien si la réponse est donnée */
  { const H = 36e5, D0 = '2027-01-17', mo = o => db.doc(`pub/${C}/moder/2027-01`).set({ json: JSON.stringify({ D: o }), us: ['b'], du: [], uid: 'a', at: 1 }), rep = v => db.doc(`pub/${C}/moder/2027-01/r/${D0}_b`).set({ d: D0, uid: 'b', at: MIDI + 1, v }), N0 = db.doc(`notif/mod_${C}_b_mm`);
    const cd = o => ({ n: 'NOMSECRET', uid: 'b', at: MIDI, pv: 1, h: '10:00', ra: MIDI + 24 * H, fi: MIDI + 48 * H, ...o }), va = async q => { L = []; await F.moderations(q); return (L = L.filter(x => x.e === 'b-t1')).map(x => x.g); };
    const pose = async (o, w = D0) => { await vide(); await db.doc(`pub/${C}/moder/2027-01/r/${D0}_b`).delete(); await mo(o); await db.doc(`pub/${C}/dem/b/m/mm`).set({ json: JSON.stringify({ en: 'mod', w, ti: 'x', d: D0 }), at: MIDI, uid: 'a', st: 'env' }); L = []; await F.message(`pub/${C}/dem/b/m/mm`, MIDI); };
    await reg('b', {}); await tel('b', 't1'); await pose({ [D0]: cd() }); t('modération : rien avant le rappel', [], await va(MIDI + 9e5)); t('le rappel à l’heure dite', ['moderation'], await va(MIDI + 24 * H)); t('le rappel, mot pour mot', 'Votre réponse est attendue : pouvez-vous conduire le culte du dimanche 17 janvier à 10 h ?', L[0].b); t('un seul rappel', [], await va(MIDI + 25 * H));
    t('puis l’accord automatique', ['moderation'], await va(MIDI + 48 * H)); t('l’avis, mot pour mot', 'Votre réponse est acceptée automatiquement. Vous conduisez le culte du dimanche 17 janvier à 10 h. Soyez à l’heure, car notre Dieu est un Dieu d’ordre.', L[0].b); t('aucun nom', false, /NOMSECRET/.test(JSON.stringify(L))); t('une seule fois, et rien ne reste', [[], false], [await va(MIDI + 49 * H), (await N0.get()).exists]);
    for (const v of ['oui', 'non']) { await pose({ [D0]: cd() }); await rep(v); t('réponse « ' + v + ' » : plus rien', [], await va(MIDI + 48 * H)); } await pose({ [D0]: cd() }); await rep('vu'); t('seulement ouvert : l’accord automatique vient', ['moderation'], await va(MIDI + 48 * H));
    await pose({ [D0]: cd({ uid: 'c' }) }); t('une autre personne choisie : rien', [], await va(MIDI + 48 * H)); await pose({ [D0]: cd({ ra: 0, fi: 0 }) }); t('moins de 24 h : aucun accord automatique', [], await va(MIDI + 48 * H)); await pose({}); t('une fausse demande ne fait rien dire', [], await va(MIDI + 48 * H));
    await pose({ [D0]: cd({ fi: NUIT + 24 * H, ra: 0 }) }); t('la nuit, on attend', [], await va(NUIT + 24 * H)); t('le matin, l’avis part', ['moderation'], await va(Date.parse('2026-12-30T06:00:00Z')));
    await pose({ [D0]: cd({ ra: 0 }), '2027-01-31': cd({ ra: 0 }) }, D0 + '\n2027-01-31\n-2027-01-24'); await va(MIDI + 48 * H); t('deux dates, un seul avis', [1, true], [L.length, /17 janvier à 10 h, et celui du dimanche 31 janvier\./.test((L[0] || {}).b)]); 
    /* Qui a choisi : une réponse arrive, ou rien ne vient */
    await reg('a', {}); await tel('a', 'ta'); const qa = async q => { L = []; await F.moderations(q); return L.filter(x => x.e === 'a-ta').map(x => x.b); };
    await pose({ [D0]: cd() }); t('qui a choisi : rien avant le rappel', [], await qa(MIDI + 9e5)); t('24 h sans réponse : il le sait', ['Pas encore de réponse pour le culte du dimanche 17 janvier à 10 h. Vous pouvez relancer.'], await qa(MIDI + 24 * H)); t('une seule fois', [], await qa(MIDI + 25 * H)); t('puis l’accord automatique', ['Pas de réponse pour le culte du dimanche 17 janvier à 10 h. C’est accepté automatiquement.'], await qa(MIDI + 48 * H)); t('et plus rien', [], await qa(MIDI + 49 * H));
    await pose({ [D0]: cd() }); await rep('oui'); t('réponse donnée : aucun « pas de réponse »', [], await qa(MIDI + 48 * H));
    await db.doc(`pub/${C}/dem/a/m/rr`).set({ json: JSON.stringify({ en: 'mor', w: 'Une réponse' }), at: MIDI, uid: 'b', st: 'env' }); L = []; await F.message(`pub/${C}/dem/a/m/rr`, MIDI); t('une réponse arrive : son téléphone le dit', [['a-ta', 'Une réponse est arrivée pour conduire le culte.', 'moderep']], L.filter(x => x.e === 'a-ta').map(x => [x.e, x.b, x.g]));
    await db.doc(`pub/${C}/dem/b/m/rl`).set({ json: JSON.stringify({ en: 'rel', w: 'Des nouvelles ?', re: 'mm', ra: 1 }), at: MIDI, uid: 'a', st: 'env' }); L = []; await F.message(`pub/${C}/dem/b/m/rl`, MIDI); t('une relance va à une seule personne', [true], [L.length > 0 && L.every(x => x.e.startsWith('b-'))]); t('une relance le dit aussi, une fois par appareil', [...new Set(L.map(x => x.e))].map(() => 'On attend de vos nouvelles.'), L.map(x => x.b));
    await vide(); }
  /* Une mission ou un service sans réponse : un seul rappel, au bon moment */
  { const H = 36e5, d = id => db.doc(`pub/${C}/dem/b/m/${id}`), note = id => db.doc(`notif/rep_${C}_b_${id}`), va = async q => { L = []; await F.sansReponse(q); return L.map(x => x.e + ' ' + x.g); };
    const net = async () => { for (const x of (await db.collection('notif').get()).docs) if (x.id.startsWith('rep_')) await x.ref.delete(); for (const x of (await db.collection(`pub/${C}/dem/b/m`).get()).docs) await x.ref.delete(); };
    const pose = async (o, at = MIDI, id = 'q1') => { await net(); await d(id).set({ json: JSON.stringify({ n: 'NOMSECRET', ...o }), at, uid: 'a', st: 'env' }); L = []; await F.message(`pub/${C}/dem/b/m/${id}`, at); }, mis = { en: 'mis', ti: 'TITRESECRET', w: 'TEXTESECRET' }, sv = { sv: 1, t: 'service', w: 'Un service vous est proposé.' }, R1 = ['b-t1 demandes:q1'];
    await vide(); await reg('b', {}); await tel('b', 't1'); await db.doc('users/b/push/t2').delete(); await db.doc('users/b/push/t4').delete();
    await pose(mis); t('mission : l’avis d’arrivée', 1, L.length); t('rien avant 48 h', [[], []], [await va(MIDI), await va(MIDI + 47.5 * H)]); t('48 h après : un rappel, qui ouvre cette demande', R1, await va(MIDI + 48 * H)); t('le rappel, mot pour mot, rien de privé', ['Une mission confiée attend encore votre réponse.', false], [(L[0] || {}).b, /SECRET/.test(JSON.stringify(L))]); t('un seul, et rien ne reste', [[], false], [await va(MIDI + 96 * H), (await note('q1').get()).exists]);
    await pose({ ...mis, w: '' }); t('une mission sans détail est annoncée aussi', 1, L.length);
    await pose(mis); await Promise.all([F.sansReponse(MIDI + 48 * H), F.sansReponse(MIDI + 48 * H)]); t('deux passages ensemble : un seul avis', 1, L.filter(x => /^demandes:/.test(x.g)).length);
    for (const st of ['rep', 'exau']) { await pose(mis); await d('q1').update({ st }); t('réponse « ' + st + ' » : plus rien', [], await va(MIDI + 48 * H)); } await pose(mis); await d('q1').delete(); t('demande retirée : plus rien', [], await va(MIDI + 48 * H));
    await pose({ ...mis, pr: 'Urgent' }); t('urgente : 8 heures après', [[], R1], [await va(MIDI + 7 * H), await va(MIDI + 8 * H)]);
    await pose(mis); await va(MIDI); await d('r1').set({ json: JSON.stringify({ en: 'rel', re: 'q1', ra: 0, pr: 'Urgent' }), at: MIDI + H, uid: 'a', st: 'env' }); t('devenue urgente entre-temps', R1, await va(MIDI + 9 * H));
    await pose(mis); await d('r1').set({ json: JSON.stringify({ en: 'rel', re: 'q1', ra: 1, w: 'Des nouvelles ?' }), at: MIDI + 40 * H, uid: 'a', st: 'env' }); t('relance à la main : on attend 24 h de plus', [[], R1], [await va(MIDI + 48 * H), await va(MIDI + 69 * H)]);
    await pose({ ...mis, d: '2026-12-28' }); t('mission datée du jour même, sans heure : 48 h', R1, await va(MIDI + 48 * H));
    await pose({ ...mis, d: '2026-12-28', h: '18:00' }); t('mission à 18 h le jour même : à mi-chemin', [[], R1], [await va(MIDI + 2 * H), await va(MIDI + 3 * H)]);
    await pose({ ...mis, d: '2026-12-30', h: '10:00' }); t('dans deux jours : 8 h après', R1, await va(MIDI + 8 * H)); await pose({ ...mis, d: '2026-12-30', h: '10:00' }); t('la date est passée : rien', [[], false], [await va(Date.parse('2026-12-30T09:00:00Z')), (await note('q1').get()).exists]);
    await pose(sv); t('service sans date : 48 h', R1, await va(MIDI + 48 * H)); t('le rappel d’un service', 'Une demande de service attend encore votre réponse.', (L[0] || {}).b);
    await pose({ ...sv, d: '2026-12-30', h1: '09:00' }); t('service dans deux jours : 8 h après', R1, await va(MIDI + 8 * H)); await pose({ ...sv, d: 'tous', dow: 0, de: '2026-11-01', h1: '09:00' }); t('service de chaque semaine, déjà commencé : 48 h', R1, await va(MIDI + 48 * H));
    await pose(mis, NUIT); t('la nuit, on attend le matin', [[], [], R1], [await va(NUIT + 48 * H), await va(Date.parse('2026-12-31T05:45:00Z')), await va(Date.parse('2026-12-31T06:00:00Z'))]);
    await reg('b', { culte: [{ j: 3, a: '11:00', b: '13:30' }] }); await pose(mis); t('pendant le culte, on attend la fin', [[], R1], [await va(MIDI + 48 * H), await va(MIDI + 49.5 * H)]); await reg('b', {});
    for (const o of [{ en: 'rap', w: 'x', ti: 'x' }, { en: 'mor', w: 'x' }, { en: 'rel', w: 'x', re: 'zz' }, { t: 'priere', w: 'x' }, { en: 'mod', w: '2027-01-17', ti: 'x' }]) { await pose(o); t('pas de note pour « ' + (o.en || o.t) + ' »', false, (await note('q1').get()).exists); }
    /* La suite d'une mission : pas pu cette fois, d'accord, autre date */
    for (const [o, b, g] of [[{ en: 'nou', r: 'bl', re: 'q1', w: 'SECRET' }, 'Une mission confiée n’a pas pu se faire cette fois. On vous explique pourquoi.', 'envoi:q1'], [{ en: 'nou', re: 'q/1 <x>', w: 'x' }, 'Des nouvelles d’une mission confiée.', 'envoi:'], [{ en: 'rel', rp: 'ok', re: 'q1', w: 'SECRET' }, 'Votre nouvelle date est acceptée.', 'demandes:q1'], [{ en: 'rel', rp: 'vu', re: 'q1', w: 'x' }, 'Votre message a été lu. C’est d’accord.', 'demandes:q1'], [{ en: 'rel', rp: 'date', re: 'q1', w: 'x' }, 'Une autre date vous est proposée pour une mission.', 'demandes:q1'], [{ en: 'rel', re: 'q1', w: 'x' }, 'On attend de vos nouvelles.', 'demandes']]) { await pose(o); t('avis « ' + b + ' »', [[b, g], false], [L[0] && [L[0].b, L[0].g], /SECRET/.test(JSON.stringify(L))]); }
    await net(); await vide(); }
  /* L'heure de partir au culte. Dimanche 3 janvier 2027, culte à 9 h ; 25 minutes de trajet, donc départ à 8 h 20 */
  { const Q = h => Date.parse(`2027-01-03T${h}:00+01:00`), va = async q => { L = []; await F.departs(typeof q === 'string' ? Q(q) : q); return L.filter(x => x.g === 'depart' && /^[abcx]-t1/.test(x.e)).map(x => x.e).sort(); }, net = async () => { for (const u of ['a', 'b', 'c', 'x']) await db.doc('notif/dp_' + u).delete(); };
    const page = (o = {}) => db.doc(`pub/${C}/events/_page`).set(J({ cultes: [{ j: 'Dimanche', h: '09:00', n: 'Culte' }, { j: 'Mercredi', h: '19:00', n: 'Étude' }], adresse: '12 rue des Tilleuls', ...o })), info = (i, z = 'all', id = 'info20270103_a', at = 5) => db.doc(`pub/${C}/cul/${id}`).set({ json: JSON.stringify({ ty: 'info', i }), d: '2027-01-03', z, at, uid: 'a' }), tr = (o = {}) => ({ tr: { c: C, m: 25, h: '', v: 1, ...o } });
    for (const u of ['a', 'b', 'c', 'x']) await tel(u, 't1'); await net(); await db.doc('notif/dep_' + C).delete(); await page(); await reg('a', {}); await reg('b', tr()); await reg('c', tr({ c: 'AUTRE-1' })); await reg('x', tr());
    t('trop tôt : rien', [], await va('07:45')); t('à 8 h : la personne qui a donné son trajet, et elle seule', ['b-t1'], await va('08:00'));
    t('la phrase', 'Le culte est à 9 h. Partez à 8 h 20 : vous arriverez 15 minutes avant, le temps de vous garer.', L[0] && L[0].b); t('ni adresse ni nom', false, /Tilleuls|TEST/.test(JSON.stringify(L.map(x => x.b)))); t('une seule fois', [], await va('08:15'));
    await net(); t('passage manqué : c’est le moment de partir', [['b-t1'], 'Le culte est à 9 h. C’est le moment de partir.'], [await va('08:30'), L[0] && L[0].b]); await net(); t('trop tard : rien', [], await va('08:45')); t('pendant le culte : rien', [], await va('09:15')); t('un lundi : rien', [], await va(Q('08:00') + 864e5)); t('une étude le mercredi n’est pas un culte', [], await va(Date.parse('2027-01-06T18:00:00+01:00')));
    await info({ non: 1 }); t('pas de culte ce jour-là : rien', [], await va('08:00')); await info({ h: '11:00', ad: 'Salle Bleue' }); t('culte spécial à 11 h : rien à 8 h', [], await va('08:00')); t('mais à 10 h, avec l’autre adresse', [['b-t1'], 'Le culte est à 11 h, à une autre adresse que d’habitude. Vérifiez le trajet ici. Partez à 10 h 20 : vous arriverez 15 minutes avant.'], [await va('10:00'), L[0] && L[0].b]);
    await net(); await info({ non: 1 }, 'att', 'info20270103_c_p', 9); t('une proposition pas encore acceptée ne compte pas', ['b-t1'], await va('10:00')); await net(); await info({}, 'all', 'info20270103_c', 9); t('retour au culte habituel : 9 h', ['b-t1'], await va('08:00')); await db.doc(`pub/${C}/cul/info20270103_c_p`).delete(); await db.doc(`pub/${C}/cul/info20270103_c`).delete(); await db.doc(`pub/${C}/cul/info20270103_a`).delete();
    await net(); await va('08:00'); await info({ h: '10:00' }); t('l’heure change après l’avis : un nouvel avis', ['b-t1'], await va('09:00')); await db.doc(`pub/${C}/cul/info20270103_a`).delete();
    await net(); await reg('b', { ...tr(), c: { depart: 'jamais' } }); t('on peut le couper', [], await va('08:00')); await reg('b', { ...tr({ v: 0 }), c: { depart: 'muet' } }); t('sans son, et sans parler de se garer', [['b-t1'], 1, 'Le culte est à 9 h. Partez à 8 h 20 : vous arriverez 15 minutes avant, le temps de vous installer.'], [await va('08:00'), L[0] && L[0].s, L[0] && L[0].b]);
    await page({ cultes: [{ j: 'Dimanche', h: '09:00', n: 'Culte' }, { j: 'Dimanche', h: '11:00', n: 'Culte' }] }); await net(); await reg('b', { ...tr({ h: '11:00' }), culte: [{ j: 0, a: '09:00', b: '11:30' }] }); t('deux cultes : celui où je viens, sans bruit pendant l’autre', [[], ['b-t1'], 1], [await va('08:00'), await va('10:00'), L[0] && L[0].s]);
    await page({ cultes: [{ j: 'Dimanche', h: '07:30', n: 'Culte' }] }); await net(); await reg('b', tr({ m: 30 })); t('la nuit, rien avant le dernier passage, puis sans bruit', [[], ['b-t1'], 1], [await va('06:30'), await va('06:45'), L[0] && L[0].s]);
    await page(); await net(); await db.doc('notif/dep_' + C).delete(); await reg('b', { ...tr(), tz: 'Indian/Reunion' }); await va(Q('08:00') - 864e5); t('à La Réunion : 8 h là-bas', ['b-t1'], await va(Date.parse('2027-01-03T08:00:00+04:00'))); await net(); t('et pas 8 h à Paris', [], await va('08:00'));
    await reg('b', {}); await reg('c', {}); await reg('x', {}); await db.doc(`pub/${C}/events/_page`).delete(); await net(); }
  /* La clé */
  const pub = JSON.parse((await db.doc('pub/_app/events/cle').get()).data().json).k; t('clé publique lisible', true, /^[\w-]{80,}$/.test(pub));
  const E = 'http://' + process.env.FIRESTORE_EMULATOR_HOST + '/v1/projects/bigger-ministry/databases/(default)/documents/';
  const jw = u => { const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'); return b({ alg: 'none' }) + '.' + b({ sub: u, user_id: u, iss: 'https://securetoken.google.com/bigger-ministry', aud: 'bigger-ministry', iat: 1, exp: 9999999999 }) + '.' };
  const h = u => ({ headers: { 'content-type': 'application/json', authorization: 'Bearer ' + jw(u) } }), st = async (p, o) => (await fetch(E + p, o)).status;
  t('la clé publique : tout le monde la lit', 200, await st('pub/_app/events/cle')); t('la clé d’envoi : fermée', 403, await st('notif/_cle', h('b'))); t('ce qui attend : fermé', 403, await st('notif/u_b', h('b')));
  const corps = { body: JSON.stringify({ fields: { json: { stringValue: '{}' }, at: { integerValue: '1' } } }), method: 'PATCH' };
  t('personne ne remplace la clé', 403, await st('pub/_app/events/cle', { ...h('b'), ...corps })); t('les appareils des autres : fermés', 403, await st('users/a/push/t1', h('b'))); t('je range le mien', 200, await st('users/b/push/t9', { ...h('b'), ...corps }));
  console.log(bad ? `ÉCHECS ${bad}/${n}` : `TOUT OK ${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
