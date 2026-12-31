/* ---------- Une lecture commencée avant un enregistrement ne ramène plus l'ancienne valeur (31 déc. 2026) ----------
   Sur une connexion lente, une page demandée au serveur juste avant « Enregistrer » arrivait après, avec l'ancien contenu, et l'écran revenait en arrière.
   Ici, au plus près du réseau et pour toute l'application : si un enregistrement qui la concerne est passé pendant une lecture, elle est refaite. */
const ecEC=[];let ecN=0;
{const F0=window.fetch,EC=ecEC;const BA=/\/databases\/\(default\)\/documents\/?([^?:]*)(?::(\w+))?/;
 const quoi=(u,o)=>{const m=BA.exec(decodeURIComponent(u));if(!m)return null;const me=(o&&o.method||'GET').toUpperCase(),p=m[1].replace(/\/$/,''),v=m[2]||'';
  if(me==='GET')return {l:1,p:[p]};
  if(me==='POST'&&v==='runQuery'){let c='';try{c=JSON.parse(o.body).structuredQuery.from[0].collectionId||''}catch(e){}return {l:1,p:[p?p+(c?'/'+c:''):'']}}
  if(me==='POST'&&/^(runAggregationQuery|batchGet)$/.test(v))return null;
  if(v==='commit'){let P=[];try{P=JSON.parse(o.body).writes.map(w=>((w.update||{}).name||w.delete||(w.transform||{}).document||'').split('/documents/')[1]||'')}catch(e){P=['']}return {e:1,p:P}}
  return {e:1,p:[p]}};
 const touche=(L,E)=>L.p.some(a=>E.p.some(b=>!a||!b||b===a||b.startsWith(a+'/')||a.startsWith(b+'/')));
 window.fetch=async function(u,o){let q=null;try{q=typeof u==='string'?quoi(u,o):null}catch(e){}if(!q)return F0.apply(this,arguments);
  if(q.e){const x={p:q.p,d:++ecN,f:0};x.fin=new Promise(r=>x.ok=r);EC.push(x);if(EC.length>300){const i=EC.findIndex(y=>y.f);if(i>=0)EC.splice(i,1)}try{return await F0.apply(this,arguments)}finally{x.f=++ecN;x.ok()}}
  for(let i=0;;i++){const d=++ecN,r=await F0.apply(this,arguments),G=EC.filter(x=>(!x.f||x.f>d)&&touche(q,x));if(!r.ok&&r.status!==404||!G.length||i>1)return r;await Promise.race([Promise.all(G.map(x=>x.fin)),new Promise(k=>setTimeout(k,8000))])}}}
/* Une page se lit souvent en plusieurs fois : si un enregistrement est passé entre deux morceaux, on relit le tout, une fois */
const ecPasse=(d,re)=>ecEC.some(x=>(!x.f||x.f>d)&&x.p.some(p=>re.test(p)));
{const R=(f,re)=>async function(){const d=ecN,r=await f.apply(this,arguments);if(ecPasse(d,re)){await new Promise(k=>setTimeout(k,60));await f.call(this,true)}return r};
 placesPull=R(placesPull,/^org\/[^/]+\/place\//);propPull=R(propPull,/^org\/[^/]+\/prop\//);apPull=R(apPull,/^org\/[^/]+\/(call|consec)\//);sdPull=R(sdPull,/\/sdem\//);prPull=R(prPull,/\/(dem|pri)\//)}
