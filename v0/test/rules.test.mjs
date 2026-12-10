import { test, before, after } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';

let env; const C = 'churches/eglise1';
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'bigger-ministry-test', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } });
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, C), { name: 'Église La Source', createdBy: 'franck', seuil: 500 });
    const m = (uid, role, extra = {}) => setDoc(doc(db, `${C}/members/${uid}`), { role, ...extra });
    await m('franck', 'pasteur', { fondateur: true }); await m('thierry', 'pasteur'); await m('berthy', 'assistant', { roles: ['assistant', 'pasteur-ministere'] });
    await m('rachel', 'tresorier'); await m('daniel', 'chant'); await m('marie', 'membre');
    await setDoc(doc(db, `${C}/people/p1`), { name: 'Famille Moreau' });
    await setDoc(doc(db, `${C}/people/p1/confidential/n1`), { cipher: 'xxx' });
    await setDoc(doc(db, `${C}/sermons/s1`), { title: 'Le bon berger', shared: true });
    await setDoc(doc(db, `${C}/sermons/s2`), { title: 'En préparation', shared: false });
    await setDoc(doc(db, `${C}/sermons/s1/private/plan`), { dev: '...' });
    await setDoc(doc(db, `${C}/fin/f1`), { type: 'depense', amount: 620, status: 'en attente', by: 'rachel' });
    await setDoc(doc(db, `${C}/fin/f2`), { type: 'depense', amount: 100, status: 'validé', by: 'rachel' });
    await setDoc(doc(db, `${C}/tasks/t1`), { title: 'Visite', status: 'todo' });
    await setDoc(doc(db, `${C}/invites/INV1`), { role: 'membre' });
    await setDoc(doc(db, `${C}/events/e1`), { title: 'Culte', kind: 'culte' });
  });
});
after(async () => { await env.cleanup(); });
const as = (uid) => env.authenticatedContext(uid).firestore();
const anon = () => env.unauthenticatedContext().firestore();

test('carnet : pasteur et assistante oui, trésorière, louange et membre non', async () => {
  await assertSucceeds(getDoc(doc(as('franck'), `${C}/people/p1`)));
  await assertSucceeds(getDoc(doc(as('berthy'), `${C}/people/p1`)));
  for (const u of ['rachel', 'daniel', 'marie']) await assertFails(getDoc(doc(as(u), `${C}/people/p1`)));
});
test('notes confidentielles : pasteur seul', async () => {
  await assertSucceeds(getDoc(doc(as('franck'), `${C}/people/p1/confidential/n1`)));
  await assertFails(getDoc(doc(as('berthy'), `${C}/people/p1/confidential/n1`)));
});
test('sermons : le membre lit un sermon partagé, pas le plan ni un sermon non partagé', async () => {
  await assertSucceeds(getDoc(doc(as('marie'), `${C}/sermons/s1`)));
  await assertFails(getDoc(doc(as('marie'), `${C}/sermons/s2`)));
  await assertFails(getDoc(doc(as('marie'), `${C}/sermons/s1/private/plan`)));
  await assertSucceeds(getDoc(doc(as('daniel'), `${C}/sermons/s2`)));
  await assertFails(getDoc(doc(as('daniel'), `${C}/sermons/s1/private/plan`)));
});
test('Dimanche partagé : un fidèle sans compte répond, mais ne lit pas les réponses', async () => {
  await assertSucceeds(setDoc(doc(anon(), `${C}/sermons/s1/responses/r1`), { type: 'priere', name: 'Agnès', msg: 'Pour ma mère', at: '2026-12-10' }));
  await assertFails(setDoc(doc(anon(), `${C}/sermons/s2/responses/r2`), { type: 'priere', at: 'x' }));
  await assertFails(getDoc(doc(anon(), `${C}/sermons/s1/responses/r1`)));
  await assertSucceeds(getDoc(doc(as('berthy'), `${C}/sermons/s1/responses/r1`)));
});
test('finances : la trésorière saisit, une grosse dépense part en attente, le pasteur valide, rien ne s’efface', async () => {
  const r = as('rachel');
  await assertSucceeds(setDoc(doc(r, `${C}/fin/n1`), { type: 'depense', cat: 'Matériel', amount: 700, status: 'en attente', by: 'rachel' }));
  await assertFails(setDoc(doc(r, `${C}/fin/n2`), { type: 'depense', cat: 'Matériel', amount: 700, status: 'validé', by: 'rachel' }));
  await assertFails(setDoc(doc(r, `${C}/fin/n3`), { type: 'recette', cat: 'Offrandes', amount: 400, status: 'validé', by: 'rachel', witness: '' }));
  await assertSucceeds(setDoc(doc(r, `${C}/fin/n4`), { type: 'recette', cat: 'Offrandes', amount: 400, status: 'validé', by: 'rachel', witness: 'Frère Paul' }));
  await assertFails(updateDoc(doc(r, `${C}/fin/f1`), { status: 'validé' }));
  await assertSucceeds(updateDoc(doc(as('franck'), `${C}/fin/f1`), { status: 'validé', validBy: 'franck', validAt: 'now' }));
  await assertFails(updateDoc(doc(r, `${C}/fin/f2`), { status: 'annulé', motif: '' }));
  await assertSucceeds(updateDoc(doc(r, `${C}/fin/f2`), { status: 'annulé', motif: 'Doublon', cancelBy: 'rachel', cancelAt: 'now' }));
  await assertFails(deleteDoc(doc(r, `${C}/fin/f2`)));
  await assertFails(deleteDoc(doc(as('franck'), `${C}/fin/f2`)));
  await assertFails(getDoc(doc(as('berthy'), `${C}/fin/f2`)));
  await assertFails(getDoc(doc(as('marie'), `${C}/fin/f2`)));
});
test('missions : l’assistante change seulement le statut et le retour', async () => {
  await assertSucceeds(updateDoc(doc(as('berthy'), `${C}/tasks/t1`), { status: 'done', retour: 'Visite faite' }));
  await assertFails(updateDoc(doc(as('berthy'), `${C}/tasks/t1`), { title: 'Autre' }));
});
test('calendrier : tout membre lit, la louange n’ajoute que des répétitions', async () => {
  await assertSucceeds(getDoc(doc(as('marie'), `${C}/events/e1`)));
  await assertFails(setDoc(doc(as('marie'), `${C}/events/e2`), { title: 'x', kind: 'culte' }));
  await assertSucceeds(setDoc(doc(as('daniel'), `${C}/events/e3`), { title: 'Répétition', kind: 'repet' }));
  await assertFails(setDoc(doc(as('daniel'), `${C}/events/e4`), { title: 'Culte', kind: 'culte' }));
});
test('rejoindre une église : seulement avec une invitation, au rôle prévu', async () => {
  await assertSucceeds(setDoc(doc(as('nouveau'), `${C}/members/nouveau`), { role: 'membre', invite: 'INV1' }));
  await assertFails(setDoc(doc(as('pirate'), `${C}/members/pirate`), { role: 'pasteur', invite: 'INV1' }));
  await assertFails(setDoc(doc(as('pirate2'), `${C}/members/pirate2`), { role: 'membre', invite: 'FAUX' }));
});
test('journal : on ajoute, on ne modifie jamais', async () => {
  await assertSucceeds(setDoc(doc(as('rachel'), `${C}/journal/j1`), { by: 'rachel', text: 'Collecte' }));
  await assertFails(updateDoc(doc(as('franck'), `${C}/journal/j1`), { text: 'changé' }));
});
test('fondateur : seul lui modifie l’église et nomme les rôles', async () => {
  await assertSucceeds(updateDoc(doc(as('franck'), C), { name: 'Église La Source Paris' }));
  await assertFails(updateDoc(doc(as('thierry'), C), { name: 'x' }));
  await assertFails(updateDoc(doc(as('marie'), `${C}/members/marie`), { role: 'pasteur' }));
});
