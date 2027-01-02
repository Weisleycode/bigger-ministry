/* ---------- Trésorerie, Administration, Gérer l'église : le même rangement que Mon ministère ----------
   Des lieux en haut, ce qui attend toujours dans le premier, jamais plus de quelques outils à la fois. Rien n'est retiré, aucun droit ne change.
   Assistance et Maison tiennent sur un écran : elles restent d'un seul tenant.
   Un outil qui n'est nommé nulle part reste dans le premier lieu : on ne perd rien quand on en ajoute un. */
function rgPlan(q){return {
 tresorier:{n:'Trésorerie',o:[['jour','Aujourd’hui',/^(nouvelle operation|collecte|dernieres operations)/],['dons','Les dons',/^(tableau des dons|cotisations|recus|dons en ligne)/],['bud','Budgets',/^(budget|ou est l.argent|tresorerie des evenements)/],['cpt','Comptes',/^(solde et|cloturer|rapport de|qui voit|les trois niveaux)/]]},
 admin:{n:'Administration',o:[['jour','Aujourd’hui',/^(veille|journal)/],['pers','Personnes',/^(acces|accompagner)/],['egl','Église',/^(notre eglise|departements|donnees)/],['cad','Cadre',/^(un service, pas|ce que l.administrateur)/]]},
 gere:{n:'Gérer l’église',o:[['jour','Cette semaine'],['dec','Décider'],['arg','L’argent'],['egl','L’église']]}}[q]}
/* La trésorerie s'ouvre aussi depuis Gérer l'église : c'est la même page */
const rgIci=v=>{if(ui.mode==='dim')return '';if(v&&v.type==='treso'&&!v.sec)return 'tresorier';if(v&&v.type==='dsEsp'&&!v.sec&&v.k!=='moi'&&rgPlan(v.r)&&v.r!=='gere')return v.r;return ''};
/* Chaque espace retient son lieu : revenir de la Trésorerie ramène à « L'argent » dans Gérer l'église */
function rgJour(q){ui.rgM=ui.rgM||{};ui.rgM[q]='jour'}
function rgPose(box,q,H){const P=rgPlan(q).o.filter(([a])=>H[a]),M=ui.rgM=ui.rgM||{},t0=M[q]||'jour',t=P.some(x=>x[0]===t0)?t0:P[0][0];ui.rgK=q;M[q]=t;
 const n=document.createElement('div');n.className='n2tabs mitb mstb rgtb';n.setAttribute('role','group');n.setAttribute('aria-label',rgPlan(q).n);n.innerHTML=P.map(([a,b])=>`<button class="${a===t?'on':''}" aria-pressed="${a===t}" data-a="rgT" data-k="${a}">${b}</button>`).join('');
 box.prepend(n);let z=n;P.forEach(([a])=>{const d=document.createElement('div');d.className='mspg';d.dataset.rg=a;d.hidden=a!==t;H[a].forEach(x=>d.append(x));z.after(d);z=d});box.classList.add('erbx','mibx','msbx')}
const rgGr=L=>{const d=document.createElement('div');d.className='ergr';L.forEach(x=>d.append(x));return d};
/* Trésorerie et Administration */
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);const q=rgIci(v);if(!q)return;const box=document.querySelector('#main>.n2in1');if(!box||box.classList.contains('msbx'))return;
 try{const g=box.querySelector(':scope>.ergr');if(!g)return;const O=rgPlan(q).o,B=Object.fromEntries(O.map(x=>[x[0],[]]));
  [...g.querySelectorAll(':scope>.ert')].forEach(b=>{const n=erN((b.querySelector('b')||b).textContent).trim();B[(O.find(x=>x[2].test(n))||O[0])[0]].push(b)});
  /* Dans l'ordre où on s'en sert */
  if(q==='tresorier')B.jour.sort((a,b)=>/^nouvelle/.test(erN(b.querySelector('b').textContent))-/^nouvelle/.test(erN(a.querySelector('b').textContent)));
  g.remove();box.querySelectorAll(':scope>.dssec').forEach(x=>x.remove());const T0=[...box.children].filter(x=>!x.matches('.gfoot')),H={};O.forEach(([a])=>{if(B[a].length)H[a]=[rgGr(B[a])]});H.jour=[...T0,...(H.jour||[])];rgPose(box,q,H)}catch(e){console.warn('rangement',e)}}}
/* Gérer l'église : les quatre chapitres deviennent les quatre lieux */
{const f=postRender;postRender=function(){f.apply(this,arguments);const m=document.getElementById('main'),S4=m?[...m.querySelectorAll(':scope>.rgc')]:[];if(!S4.length||ui.view||m.querySelector('.rgtb'))return;
 try{const O=rgPlan('gere').o,H={},W=[];RGC.forEach(([t],i)=>{const s=S4.find(x=>(x.querySelector('h3')||{}).textContent===t);if(!s)return;const L=[...s.querySelectorAll('.tile')].map(b=>{const n=b.querySelector('span:not(.bar):not(.tb):not(.ts)'),p=b.querySelector('.ts'),ic=b.querySelector('.ouic'),d=document.createElement('button');d.className='ert';d.dataset.a=b.dataset.a;d.dataset.k=b.dataset.k||'';
    d.innerHTML=`<i class="${ic?ic.className.replace('ouic','').trim():'b'}">${ic?ic.innerHTML:''}</i><b>${esc(n?n.textContent:'')}</b><small>${esc(p?p.textContent:'')}</small>`;
    if(b.querySelector('.tb'))W.push(csLn(`data-a="${esc(b.dataset.a)}" data-k="${esc(b.dataset.k||'')}"`,n.textContent,p?p.textContent:''));return d});if(L.length)H[O[i][0]]=[rgGr(L)];s.remove()});
  const box=document.createElement('div'),top=m.querySelector(':scope>.ouba'),A0=[];if(top)A0.push(top);if(W.length){const d=document.createElement('div');d.innerHTML=csC({c:'era0',i:'sun',k:'y',t:'Ce qui attend',b:W.join('')});A0.push(d.firstElementChild)}
  H.jour=[...A0,...(H.jour||[])];box.className='n2full n2in1';const g=m.querySelector(':scope>.glance');if(g)g.after(box);else m.prepend(box);rgPose(box,'gere',H)}catch(e){console.warn('rangement',e)}}}
A.rgT=el=>{ui.rgM[ui.rgK]=el.dataset.k;render();scrollTo(0,0)};
{const f=A.gere;A.gere=function(){rgJour('gere');return f.apply(this,arguments)}}
{const f=A.menuGo;A.menuGo=function(el){if(el.dataset.k==='treso')rgJour('tresorier');return f.apply(this,arguments)}}
{const f=A.dsGo;A.dsGo=function(){ui.rgM={};return f.apply(this,arguments)}}
{const f=A.dsEsp;A.dsEsp=function(el){rgJour(el.dataset.r);return f.apply(this,arguments)}}
/* La fiche « comment et pourquoi » */
REGLES.splice(1,0,['espaces','Un espace pour chaque chose','L’Accueil rassemble tout. Chaque espace, lui, ne garde que ce qui le concerne.',[
 ['Un espace par casquette','Plus › Mes espaces, ou les cases de l’Accueil. Mon ministère, Mon parcours, l’espace de chaque service, Trésorerie, Administration, Gérer l’église : on ne voit que les siens.','On sait où l’on est, et rien d’inutile n’encombre.'],
 ['Les mêmes onglets partout','En haut, trois ou quatre onglets. Le premier montre ce qui vient et ce qui attend. Quand vous revenez en arrière, vous retrouvez le même onglet.','Qui connaît un espace les connaît tous.'],
 ['Mon ministère','Aujourd’hui, Mes révélations, Former, Prendre soin, et deux pages à part : Mes déplacements et Budget. Les prédications, les cours, les rendez-vous et les personnes confiées : seulement le ministère.','Celui qui sert reçoit aussi, avant de transmettre.'],
 ['Mon parcours','Aujourd’hui, Avec Dieu, Dans l’église. Votre vie personnelle : la Bible, la prière, vos notes, votre chemin. Il est le même pour un ministre et pour un membre.','Le ministère ne prend pas la place de la vie avec Dieu.'],
 ['Ministère ou vie personnelle ?','En écrivant une note, une tâche ou un rendez-vous, on choisit « Mon ministère », « Ma vie » ou « Je ne sais pas encore ». Sans choix, une tâche attend dans Mon ministère, sous « À ranger ».','Les deux vivent côte à côte, sans se mélanger.'],
 ['Rendre grâce chaque jour','Un mot suffit, chaque jour. On relit ses mercis de la semaine, du mois et de l’année.','Attendre la fin de la semaine fait oublier. La reconnaissance se garde chaque jour.'],
 ['L’espace de mon service','Il porte le nom du service et votre place, par exemple « Protocole, je suis responsable ». Il paraît tout seul quand on vous accueille dans l’équipe. Aujourd’hui : ce qui vient et ce qu’il y a à faire. Ensemble : décisions, avis, conversation. L’équipe : qui sert, et quand.','L’équipe trouve tout au même endroit, sans chercher dans les messages.'],
 ['Dans un service, qui voit quoi','L’équipier voit la vie de l’équipe. L’adjoint a en plus « Gérer », pour préparer et planifier. Le responsable a aussi les places et le budget de son service, jamais celui d’un autre.','Chacun a ce qu’il lui faut pour servir, et l’argent reste chez ceux qui en répondent.'],
 ['Parler à l’équipe, parler à toute l’église','Le responsable écrit à son équipe dans son espace. Pour toute l’église, le ministre principal ou la conduite du culte publie, et les autres proposent. Le ministre principal confie ce droit et le retire dans Conducteur, tout en bas.','Chaque mot arrive à ceux qu’il concerne, et la maison garde l’ordre.'],
 ['Fermer une note à clé','Dans une note de ministère, touchez « Fermer à clé ». Vous choisissez note par note.','Ce qui est confié dans le secret le reste.']]]);
