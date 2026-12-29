
/* ---------- Le point doré pour la trésorerie, l'assistanat et les ministres (29 déc. 2026) ----------
   La même règle que dans les services : un point quand mon geste est attendu. Ce qui attend quelqu'un d'autre se lit, sans point.
   Rien n'est envoyé ni gardé, et aucun droit ne change. */
const ppDim=()=>addD(wkStart(T()),pd(T()).getDay()===0?6:-1);
/* La collecte du dernier dimanche, quand l'église a l'habitude de la noter ici */
const ppCol=()=>{const L=S.fin.entries.filter(e=>e.type==='recette'&&e.label==='Collecte du culte'&&e.status!=='annulé');return L.length>0&&!L.some(e=>e.date===ppDim())};
const ppRep=()=>S.sermons.some(s=>s.responses.some(r=>r.type!=='touche'&&!r.handled));
const PPQ={tresorier:()=>((ME&&ME.roles)||[ui.role]).includes('tresorier')&&(ppCol()||siDem().some(x=>x.moi)),
 assistant:()=>S.tasks.some(t=>t.status==='todo')||ppRep(),
 admin:()=>ppConf()||ppJoin()>0,
 gere:()=>finMonth(T().slice(0,7)).pend.length>0||siDem().some(x=>x.mp)||S.annonces.some(a=>a.status==='en attente'||a.status==='du siège')||Object.values(S.plans||{}).some(p=>p.status==='soumis'),
 /* Dans le ministère, il y a toujours à faire : seule une personne qui a demandé à parler, ou un appel confié, allume le point */
 pasteur:()=>{const {wk,list}=weekly();return list.some(i=>/^A demandé à être contacté/.test(i.why[0]||'')&&stateOf(i,wk)==='à faire')||apCalls().some(x=>x.st==='dit')}};
/* Administration : une décision à confirmer à deux, ou des personnes qui demandent à entrer */
function ppConf(){admSeed();return S.admPend.some(p=>p.status==='attente'&&p.by!==actorName())}
function ppJoin(){return (S.joinReqs||[]).filter(x=>!x.done).length}
const ppQ=k=>{try{return !!(PPQ[k]&&PPQ[k]())}catch(e){return false}};
{const f=dsEspaces;dsEspaces=function(){const L=f.apply(this,arguments);L.forEach(x=>{const k=x.id==='gere'?'gere':x.id==='treso'?'tresorier':/^r:/.test(x.id)?x.id.slice(2):'';if(k&&ppQ(k)){x.n=true;x.w=1}});return L}}
/* Dans l'espace : l'outil attendu porte le point et passe devant ; ce que l'on utilise le plus vient ensuite */
const PPO={tresorier:[/^collecte/,/^nouvelle operation/,/^dernieres/],assistant:[/^reponses/,/^agenda/,/^dates/,/^annonces/]};
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);try{const q=v&&!v.sec&&(v.type==='treso'?'tresorier':v.type==='dsEsp'&&v.k!=='moi'?v.r:'');if(q==='admin'&&ppJoin()){const n=ppJoin(),b=[...document.querySelectorAll('#main .ert')].find(b=>/^acces/.test(erN((b.querySelector('b')||b).textContent).trim())),pg=b&&b.closest('.mspg'),tb=pg&&document.querySelector('#main .rgtb [data-k="'+pg.dataset.rg+'"]');if(b){if(!b.querySelector('.ptd'))b.insertAdjacentHTML('beforeend','<em class="ptd" aria-hidden="true"></em>');const s=b.querySelector('small');if(s)s.textContent=n===1?'une personne demande à entrer':n+' personnes demandent à entrer'}if(tb&&!tb.querySelector('.ptd'))tb.insertAdjacentHTML('beforeend','<em class="ptd" aria-hidden="true"></em>')}
 if(q==='admin'&&!ppConf())document.querySelectorAll('#main .erh').forEach(h=>{const b=h.querySelector('.dspill');if(b&&/^À confirmer par un deuxième/.test((h.querySelector('.dstt')||{}).textContent||''))b.textContent='Chez un autre administrateur'});if(!PPO[q])return;
 const m=document.getElementById('main'),nm=b=>erN((b.querySelector('b')||b).textContent).trim(),at=q==='tresorier'?ppCol():ppRep();
 m.querySelectorAll('.ergr').forEach(g=>{const B=[...g.querySelectorAll(':scope>.ert')],r=b=>{const i=PPO[q].findIndex(x=>x.test(nm(b)));return i<0?99:i};if(!B.some(b=>r(b)<99))return;
  const O=B.map((b,i)=>[b,i]).sort((a,b)=>r(a[0])-r(b[0])||a[1]-b[1]).map(x=>x[0]);
  /* La collecte est notée : la nouvelle opération repasse devant */
  if(q==='tresorier'&&!at&&O.length>1&&/^collecte/.test(nm(O[0])))O.splice(1,0,O.shift());
  O.forEach(b=>g.append(b));if(at)O.filter(b=>PPO[q][0].test(nm(b))&&!b.querySelector('.ptd')).forEach(b=>b.insertAdjacentHTML('beforeend','<em class="ptd" aria-hidden="true"></em>'))});
 /* Une dépense chez le ministre principal n'attend pas la trésorerie */
 if(q==='tresorier')m.querySelectorAll('.era0').forEach(c=>{const L=[...c.querySelectorAll('.csln')],A0=L.filter(l=>/attend le ministre principal/.test(l.textContent));A0.forEach(l=>{const d=l.querySelector('.dot');if(d)d.remove()});const t=c.querySelector('.csh b');if(t&&L.length&&A0.length===L.length)t.textContent='Chez le ministre principal'})}catch(e){console.warn('point',e)}}}
/* La fiche du point doré dit aussi ce qu'il montre ici */
{const r=REGLES.find(x=>x[0]==='pointdore');if(r)r[3].push(['Trésorerie, assistance, direction','La collecte de dimanche à noter. Une mission ou une réponse à traiter. Un accès à confirmer. Une dépense, une annonce ou un plan à valider. Dans Mon ministère : une personne qui demande à parler, ou un appel confié.','Une dépense déjà envoyée attend le ministre principal : la trésorerie la lit, sans point.'])}
