/* ============ BIEN VISIBLE ============ (2 janvier 2027)
   1. « C'est fait » et « Pas pu cette fois », côte à côte, en haut de la mission acceptée et en haut de la tâche qui en vient.
   2. Ce qui vient d'arriver se dit dans un bandeau en haut quand l'application s'ouvre, et pas seulement par un point doré.
   3. Le téléphone sonne même si BIGGER était resté à l'écran : sw.js demande à la page si quelqu'un la regarde vraiment (téléphone verrouillé, page endormie : pas de réponse, donc il sonne). */
function bvDeux(f,p,ti){return `<div class="bvdx"><p class="prs"><b>${ti}</b></p><div class="n2two"><button class="n2btn nv" ${f}>C’est fait</button><button class="n2btn ol" ${p}>Pas pu cette fois</button></div></div>`}
/* La mission ou le coup de main que j'ai accepté */
{const f=envSh;envSh=function(M){const x=M.x,h=f.apply(this,arguments);if(!x||x.k!=='mis'||x.cl||x.v!=='pr'||M.s||M.rf||M.bl||M.dt)return h;
 const s=h.replace(/<button class="n2btn \w+" data-a="envOk" data-k="ok">[^<]*<\/button>/,'').replace(/<button class="n2btn ol" data-a="msBl">[^<]*<\/button>/,'').replace('<p class="prs">Vous vous en occupez. Dites quand c’est fait.</p>','');
 return s.replace(/<div class="svt">[^]*?<\/div>/,z=>z+bvDeux('data-a="envOk" data-k="ok"','data-a="msBl"','Vous vous en occupez. <span>Où en est-ce ?</span>'))}}
/* Un accord clôt l'échange : l'avis ouvre la mission avec sa nouvelle date, sans rien redemander. Une autre date proposée n'appelle qu'un oui ou un mot.
   Le reste (c'est déjà fait, un empêchement) est derrière une seule ligne, et revient en haut le jour venu. */
function bvClos(x){const r=x.rp,d=(x.pd||{}).d||'',n=esc(x.n),a=msTache(x.id),dit=(t,s)=>`<div class="bvok" role="status"><b>${t}</b><span>${s}</span></div>`;
 if(r.v==='date')return dit(n+' propose le '+esc(msQd(r))+'.',r.w?'« '+esc(r.w)+' »':'Cela vous convient ?')+`<div class="svc"><button class="n2btn nv" data-a="msDOk">D’accord pour cette date</button><button class="n2btn ol" data-a="reMsg" data-u="${esc(x.uid)}">Écrire à ${n}</button></div>`;
 if(d>T())return dit('C’est d’accord pour le '+esc(msQd(x.pd))+'.',n+' le sait. Vous n’avez rien à répondre.'+(a?' C’est dans vos tâches'+((a.rem||[]).length?', avec un rappel':'')+'.':''))+'<div class="svc"><button class="n2btn nv" data-a="close">C’est noté</button></div>';
 if(!d)return dit(n+' a lu votre message.','La mission reste ouverte. Choisissez le jour quand vous le saurez.')+`<div class="svc">${a?`<button class="n2btn nv" data-a="tkOpen" data-id="${esc(a.id)}">Choisir le jour</button>`:''}<button class="n2btn ol" data-a="close">Plus tard</button></div>`;
 return ''}
{const f=envSh;envSh=function(M){const x=M.x,c=x&&x.k==='mis'&&!x.cl&&x.v==='pr'&&x.rp&&!M.s&&!M.rf&&!M.bl&&!M.dt&&!M.ch?bvClos(x):'';if(!c)return f.apply(this,arguments);
 return `<div class="dsital">De la part de ${esc(x.n)}</div><div class="svt"><b>${esc(x.ti)}</b></div>${c}${msHist(x.bl)}<button class="dslk n2all" data-a="bvCh">C’est déjà fait, ou un empêchement ?</button>`}}
A.bvCh=()=>{const M=ui.modal;if(M&&M.type==='en'){M.ch=1;modal()}};
/* Un refus prévient aussi qui a confié : il peut se tourner vers quelqu'un d'autre */
{const f=envRep;envRep=async function(id,v){const ok=await f.apply(this,arguments),x=ok&&v==='non'&&envL().find(y=>y.id===id);if(x&&x.k==='mis')msNou(x,1,'non');return ok}}
/* Chez qui a confié : toucher l'avis ou la ligne de l'Accueil ouvre la fenêtre complète, avec une suite pour chaque réponse (d'accord, autre date, confier à une autre personne) */
{const f=A.envO;A.envO=function(el){const r=f.apply(this,arguments),M=ui.modal;if(!M||M.type!=='en'||!M.s||M.x.k!=='mis')return r;const m=(S.missions||[]).find(q=>'m:'+q.id===M.x.ref);if(m)A.misOpen({dataset:{id:m.id}});return r}}
/* La tâche qui vient d'une mission */
function bvTa(M){const a=M&&M.type==='tk'&&M.id&&(S.actions||[]).find(y=>y.id===M.id),x=a&&a.srv&&!a.rp&&!a.done&&msSrv(a.srv);return x&&!x.cl&&(!x.v||x.v==='pr')?x:null}
{const f=tkSheet;tkSheet=function(M){const h=f.apply(this,arguments),x=bvTa(M);if(!x)return h;return bvDeux('data-a="tkFait"','data-a="bvPas"','Confiée par '+esc(x.n)+'. <span>Où en est-ce ?</span>')+h.replace(/<button class="n2btn ol tkfa" data-a="tkFait">[^<]*<\/button>/,'')}}
/* Un seul geste : la personne qui l'a confiée le sait, la tâche est cochée */
{const f=A.tkFait;A.tkFait=async function(){const M=ui.modal,x=bvTa(M);if(!x)return f.apply(this,arguments);if(M.busy)return;M.busy=1;const ok=await envRep(x.id,'ok','');M.busy=0;if(!ok)return;if(ui.modal===M)ui.modal=null;modal();const y=scrollY;render();scrollTo(0,y);toast('C’est fait, et '+x.n+' le sait.')}}
A.bvPas=()=>{const x=bvTa(ui.modal);if(!x)return;ui.modal={type:'en',x,bl:{m:'',d:'',h:''}};modal()};
/* Juste après le oui, dire où revenir */
{const f=msTkV;msTkV=function(x,neuf){f.apply(this,arguments);const M=ui.modal;if(M&&M.type==='tk'&&M.court){M.dit=(neuf?'C’est dit à '+x.n+' : vous vous en occupez. ':'')+'Ensuite, touchez-la dans « À faire » pour dire « C’est fait » ou « Pas pu cette fois ».';modal()}}}

/* ---------- Ce qui vient d'arriver ---------- */
let bvT=Date.now();['pointerdown','keydown','scroll'].forEach(e=>addEventListener(e,()=>{bvT=Date.now()},{passive:true,capture:true}));
const bvVus=()=>{const L=ntJ('bm-arr');return Array.isArray(L)?L:[]},bvNote=L=>{try{localStorage.setItem('bm-arr',JSON.stringify([...new Set([...bvVus(),...L])].slice(-120)))}catch(e){}};
const bvId=x=>x.id+(x.rl?'|'+x.rl:'');
/* Des dernières vingt-quatre heures, sans réponse, pas encore montré sur cet appareil. Le culte a son propre bandeau. */
function bvNeufs(){if(!prReal())return [];const v=bvVus(),t=Date.now()-864e5;return envAtt().filter(x=>x.k!=='mod'&&!x.cl&&Math.max(+x.at||0,+x.rl||0)>t&&!v.includes(bvId(x))).sort((a,b)=>Math.max(+b.at||0,+b.rl||0)-Math.max(+a.at||0,+a.rl||0))}
function bvDit(x){return x.rl?x.n+' vous demande des nouvelles':x.k==='mis'?x.n+(cmDem(x)?' vous adresse une demande':x.cm?' vous demande un coup de main':' vous confie une mission'):x.pp?x.n+' vous propose un moment':x.k==='inc'?'Signalé par '+x.n:'De la part de '+x.n}
/* Jamais par-dessus une fenêtre ouverte : il attend qu'elle se ferme */
function bvVoit(){try{if(document.visibilityState!=='visible'||ui.modal||document.getElementById('rapb'))return;const L=bvNeufs(),x=L[0];if(!x)return;bvNote(L.map(bvId));const n=L.length-1,e=document.createElement('section');e.id='rapb';e.className='arr';e.setAttribute('aria-label','Ce qui vient d’arriver');e.setAttribute('aria-live','polite');document.body.appendChild(e);rbIl=[];
 const at=`data-a="bvOuvre" data-id="${esc(x.id)}"`;e.innerHTML=`<div class="rbh"><button class="rbc" ${at}><span class="rbk">${x.pr==='Urgent'?'Urgent':'Pour vous'}</span><b>${esc(x.ti)}</b><small>${esc(bvDit(x)+(n?' · et '+n+(n>1?' autres':' autre'):''))}</small></button><button class="rbx" data-a="rbNon" aria-label="Fermer">${N2('<path d="M6 6l12 12M18 6L6 18"/>',20)}</button></div><div class="rbb"><button class="rbo" ${at}>Répondre</button><button data-a="rbNon">Plus tard</button></div>`;rbTemps(20000)}catch(e){console.warn('arrivée',e)}}
A.bvOuvre=el=>{const id=el.dataset.id;rbFerme();A.envO({dataset:{id,k:''}})};
/* Déjà ouverte par la personne : inutile de la lui annoncer */
{const f=A.envO;A.envO=function(el){const r=f.apply(this,arguments),M=ui.modal;if(M&&M.type==='en'&&!M.s&&M.x)bvNote([bvId(M.x)]);return r}}
{const f=prPull;prPull=async function(){const r=await f.apply(this,arguments);bvVoit();return r}}
setInterval(bvVoit,5000);
/* Une fenêtre s'ouvre : le bandeau ne reste pas devant */
{const f=modal0;modal0=function(){const r=f.apply(this,arguments);if(ui.modal&&document.querySelector('#rapb.arr'))rbFerme();return r}}
/* On revient dans l'application : on lit tout de suite, sans attendre la minute et demie habituelle */
const bvLit=()=>{if(document.visibilityState==='visible'&&prReal()&&Date.now()-prD.at>10000)prPull(true).catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')bvT=Date.now();bvLit()});
try{if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const m=e.data||{};if(m.nt==='la'&&e.ports&&e.ports[0])e.ports[0].postMessage(document.visibilityState==='visible'&&Date.now()-bvT<60000?1:0);else if(m.nt==='new'&&prReal())prPull(true).catch(()=>{})})}catch(e){}
{const r=REGLES.find(x=>x[0]==='missions');if(r&&Array.isArray(r[4]))r[4].push(['Où dire « C’est fait » ou « Pas pu cette fois »','Touchez la mission ou la tâche : les deux boutons sont en haut, côte à côte.','On le trouve sans chercher.'])}
