/* ============ SE DÉCONNECTER NE LAISSE RIEN DERRIÈRE SOI ============
   Messages de groupe, agenda privé, photos, sons, clés et enregistrements quittent l'appareil avec la personne.
   Seuls restent les choix de l'appareil lui-même : apparence, taille de la Bible, exemples. */
const reGarde=k=>/^bm-(look|bible|emo|proto-banner|seenv|vue|who)$/.test(k)||/^bm-proto-v2(?!-reel)/.test(k);
async function reVide(){Object.keys(localStorage).filter(k=>/^bm-/.test(k)&&!reGarde(k)).forEach(k=>localStorage.removeItem(k));localStorage.removeItem(K);
 try{reStop();await caches.delete(REC)}catch(e){}
 /* Vidés plutôt que supprimés : cela marche même si un autre onglet les tient ouverts */
 const vide=async(o,n)=>{const d=await o();await new Promise(ok=>{const t=d.transaction(n,'readwrite');n.forEach(x=>t.objectStore(x).clear());t.oncomplete=t.onerror=t.onabort=()=>ok()})};
 try{await vide(dgO,['m','c'])}catch(e){}try{await vide(cfDb,['c'])}catch(e){}
 /* Les images sont rangées au même endroit que celles de l'application en service : on ne retire jamais les siennes */
 try{const d=await idb(),I=await new Promise((ok,non)=>{const r=d.transaction('img').objectStore('img').getAllKeys();r.onsuccess=()=>ok(r.result);r.onerror=()=>non(r.error)});
  const x=I.filter(i=>!window.__bmService||!window.__bmService(String(i)));await new Promise(ok=>{const t=d.transaction('img','readwrite');x.forEach(i=>t.objectStore('img').delete(i));t.oncomplete=t.onerror=t.onabort=()=>ok()})}catch(e){}}
/* Ce qui n'existe que sur cet appareil : on le dit avant */
async function reSeul(){const L=[];try{await dgLire();const n=dgL.filter(m=>!m.ok).length;if(n)L.push(n>1?n+' passages de direct':'un passage de direct')}catch(e){}
 try{const I=[...new Set([...(S.notes||[]),...(S.sermons||[])].flatMap(x=>x.imgs||[]).filter(i=>i!=='demo-berger'))];let n=0;for(const i of I)if(await imgGet(i))n++;if(n)L.push(n>1?n+' images de vos notes':'une image de vos notes')}catch(e){}return L}
{const f=A.outReal;A.outReal=async function(){if(dirC){toast('Quittez d’abord '+dirLe()+'.');return}ui.outL=await reSeul();return f.apply(this,arguments)}}
{const f=modal0;modal0=function(){const r=f.apply(this,arguments);if(ui.modal&&ui.modal.type==='outReal'&&(ui.outL||[]).length){const b=document.querySelector('#modal [data-a=outRealOk]');if(b){b.textContent='Se déconnecter et les effacer';b.parentElement.insertAdjacentHTML('beforebegin',`<p class="reseul" role="alert">Gardé seulement ici : ${esc(ui.outL.join(' et '))}. ${ui.outL.length>1||/^\d/.test(ui.outL[0])?'Ils seront effacés.':'Cela sera effacé.'}</p>`)}}return r}}
/* La sortie se fait d'abord proprement : l'espace est enregistré, puis tout part */
A.outRealOk=async el=>{const force=el&&el.dataset&&el.dataset.k==='force';if(!force){toast('Enregistrement de vos données…');await cloudPush();if(cloud.state!=='ok'){const b=document.querySelector('#modal [data-a=outRealOk]');
   if(b&&!document.querySelector('#modal .reforce')){b.textContent='Réessayer';b.parentElement.insertAdjacentHTML('beforebegin',`<p class="reseul reforce" role="alert">${/trop rempli/.test(cloud.err)?esc(cloud.err)+'. Téléchargez d’abord une copie dans Mon compte.':'Vos derniers changements ne sont pas encore enregistrés en ligne. Vérifiez Internet, puis réessayez.'}</p>`);b.insertAdjacentHTML('afterend','<button class="btn2" data-a="outRealOk" data-k="force">Partir quand même, sans ces changements</button>')}else toast('Toujours pas enregistré.');return}}
 await ntStop();clearTimeout(saveT);clearTimeout(cloudT);rePart=1;await reVide();location.href=location.pathname+'?bienvenue'};
/* Pendant le départ, plus rien ne s'écrit sur l'appareil */
let rePart=0;addEventListener('pagehide',()=>{if(rePart)Object.keys(localStorage).filter(k=>/^bm-/.test(k)&&!reGarde(k)).forEach(k=>localStorage.removeItem(k))})
{const f=accDelete;accDelete=async function(){const r=await f.apply(this,arguments);rePart=1;await reVide().catch(()=>{});return r}}
