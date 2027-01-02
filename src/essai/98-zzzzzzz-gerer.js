/* ============ « GÉRER L'ÉGLISE » : SEULEMENT CE QUI CONCERNE L'ÉGLISE (2 janvier 2027) ============
   Trois onglets : L'église, Les personnes, L'argent. Ce qui attend une réponse est tout en haut, et se nomme.
   Communauté montre, « Gérer l'église » règle. Chaque chose garde une seule page : une tuile y mène, elle ne la refait pas.
   - les droits dans l'application passent côté Administration ;
   - « Dépenses et dons » se fond dans la Trésorerie ;
   - conseils et gouvernance deviennent « Qui décide quoi » ;
   - les ministres ont une seule liste. Aucun droit ne change. */
const GET=[['egl','L’église'],['per','Les personnes'],['arg','L’argent']];
const geAdm=()=>afA(),geN=(n,u,p)=>n>1?n+' '+p:u;

/* ---------- Ce qui attend : une ligne par chose, avec son nom ---------- */
function geAtt(){const L=[],E=f=>{try{f()}catch(e){console.warn('gérer',e)}},A0=(a,t,s,tr)=>L.push({a,t,s,tr});
 E(()=>{const n=ppJoin();if(n)A0('data-a="eqGo" data-k="mem"',geN(n,'Une personne demande à entrer','personnes demandent à entrer'),'dans l’application de l’église')});
 E(()=>{const n=((S.org&&S.org.attReqs)||[]).length;if(n)A0('data-a="eqGo" data-k="mem"',geN(n,'Une église demande à rejoindre le réseau','églises demandent à rejoindre le réseau'),'votre accord')});
 E(()=>{const n=ppIn()?fnReqs().filter(r=>canAcc(r.k,r.l)).length:0;if(n)A0('data-a="dsGo" data-k="fnReqs"',geN(n,'Une personne demande une place','personnes demandent une place'),'dans un service')});
 E(()=>siDem().filter(x=>x.moi||x.mp).forEach(x=>A0(x.a,x.t+' · '+evE(x.m),x.de+', votre accord',x.mp?0:1)));
 E(()=>finMonth(T().slice(0,7)).pend.forEach(e=>A0('data-a="n2fin"',(e.label||e.cat||'Une dépense')+' · '+evE(e.amount),'votre accord')));
 E(()=>S.annonces.filter(a=>a.status==='en attente'||a.status==='du siège').forEach(a=>A0('data-a="eqGo" data-k="ann"','Une annonce à relire',lsT(a.text||'',60)+((a.text||'').length>60?'…':''))));
 E(()=>{if(estOuvert('plans'))Object.entries(S.plans||{}).filter(([,p])=>p.status==='soumis').forEach(([k])=>A0('data-a="eqGo" data-k="depts"','Plan de l’année : '+(DEPTS[k]||deptLbl(k)),'à valider'))});
 E(()=>{if(celOuv()&&cellAdmin())cellsS().filter(c=>c.status==='proposee'&&!cellIsLead(c)).forEach(c=>A0(`data-a="cellOpen" data-id="${esc(c.id)}"`,c.name,'cellule proposée par '+c.resp))});
 E(()=>(S.noms||[]).filter(n=>n.status==='prepa'&&n.steps.some(s=>!s.done&&s.date<=T())).forEach(n=>A0(`data-a="nomOpen" data-id="${esc(n.id)}"`,nomWhat(n),'une annonce est à faire')));
 return L}
/* Une dépense que la trésorerie peut accorder elle-même se lit ici, sans allumer le point */
PPQ.gere=()=>geAtt().some(x=>!x.tr);

/* ---------- La page ---------- */
const geBar=on=>`<div class="n2tabs mitb mstb geb" role="group" aria-label="Gérer l’église">${GET.filter(([k])=>k!=='arg'||canTreso()).map(([k,l])=>`<button class="${k===on?'on':''}" aria-pressed="${k===on}" data-a="geT" data-k="${k}">${l}</button>`).join('')}</div>`;
const geTu=(a,i,c,t,s)=>`<button class="ert" ${a}><i class="${c}">${N2(ERI[i],22)}</i><b>${esc(t)}</b><small>${esc(s)}</small></button>`;
function gePage(k){const o=estOuvert,np=(S.noms||[]).filter(n=>n.status==='prepa').length,nj=ppJoin(),nc=cellsS().filter(c=>c.status==='active').length,na=annPub().length,nm=rePeople().length;
 if(k==='per')return [
  geTu('data-a="eqGo" data-k="mem"','who','g','Les membres',nj?geN(nj,'une personne demande à entrer','demandes d’accès'):nm>1?nm+' personnes, et comment entrer':'qui est là, et comment entrer'),
  geTu('data-a="mins"','star','y','Les ministres','la direction, et qui est consacré'),
  geTu('data-a="eqGo" data-k="org"','grid','b','Les services',np?geN(np,'une nomination en préparation','nominations en préparation'):'les responsables, les équipes'+(o('plans')?', leurs plans':'')),
  o('gouvernance')||o('conseils')?geTu(o('gouvernance')?'data-a="menuGo" data-k="gov"':'data-a="eqGo" data-k="conseils"','file','n','Qui décide quoi',(o('gouvernance')?'les décisions':'')+(o('gouvernance')&&o('conseils')?', ':'')+(o('conseils')?'le conseil':'')):'',
  geAdm()?'':geTu('data-a="eqGo" data-k="admin"','lock','n','Droits et administrateurs','qui peut voir et faire quoi')];
 return [
  geTu('data-a="cpOpen" data-k=""','home','b','La page de l’église','identité, adresse, ce qui est public ou privé'),
  geTu('data-a="menuGo" data-k="prog"','cal','r','Programme et événements','les cultes, un jour spécial, ce qui arrive'),
  geTu('data-a="eqGo" data-k="ann"','msg','b','Annonces de l’église',na?geN(na,'une annonce en ligne','annonces en ligne'):'écrire, et choisir qui les lit'),
  o('cellules')?geTu('data-a="eqGo" data-k="groups"','home','v','Les cellules',nc?geN(nc,'une cellule ouverte','cellules ouvertes'):'ouvrir la première'):'',
  o('vue')?geTu('data-a="eqGo" data-k="dash"','eye','b','Vue d’ensemble','quelques repères, à lire dans la prière'):'',
  triPeut()?geTu('data-a="tri"','star','y','Ouvrir un outil',triP()):'']}
{const f=vEqHub;vEqHub=function(){if(isAsst()||!gereE())return f.apply(this,arguments);header('Gérer l’église',S.profile.eglise||'');const k=ui.geT==='per'?'per':'egl',W=k==='egl'?geAtt():[],n=ui.open.geatt?99:5;
 return `<div class="n2full n2in1 erbx mibx msbx gebx" data-keep="1">${geBar(k)}${W.length?csC({c:'era0',i:'sun',k:'y',t:'Ce qui attend',b:W.slice(0,n).map(x=>csLn(x.a,x.t,x.s)).join(''),f:W.length>n?'<button class="dslk" data-a="geTout">Voir les '+W.length+'</button>':''}):''}<div class="ergr">${gePage(k).join('')}</div></div>`}}
A.geTout=()=>{ui.open.geatt=1;render()};
/* L'argent, c'est la Trésorerie elle-même, sous les mêmes onglets */
A.geT=el=>{const k=el.dataset.k;ui.modal=null;if(k==='arg'){if(!canTreso())return;rgJour('tresorier');ui.tab='equipe';ui.view={type:'treso',ge:1}}else{ui.geT=k;ui.tab='equipe';ui.view=null}render();scrollTo(0,0)};
{const f=A.gere;A.gere=function(){ui.geT='egl';return f.apply(this,arguments)}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const v=ui.view,m=document.getElementById('main');if(m&&m.querySelector('.gebx'))m.querySelectorAll('.ouba').forEach(x=>x.remove());if(!v||v.type!=='treso'||v.sec||!v.ge||!m||m.querySelector('.geb')||!gP())return;const h=document.querySelector('#top h1'),b=m.querySelector(':scope>.n2in1');if(!b)return;if(h)h.textContent='Gérer l’église';document.querySelectorAll('#top .hb,#top .dsvz').forEach(x=>x.remove());b.insertAdjacentHTML('afterbegin',geBar('arg'))}catch(e){console.warn('gérer',e)}}}

/* ---------- Les membres : qui est là, qui demande à entrer ---------- */
const GEM=[['all','Tous'],['min','Ministres'],['resp','Responsables'],['sert','Servent'],['mem','Membres']];
const geEst=u=>{const L=reSv(u);return L.some(x=>/^ministre|^pasteur|^ap[oô]tre|^proph|^docteur|^[ée]vang[ée]liste|^bishop/i.test(x))||geMinU().has(u)?'min':L.some(x=>/^(responsable|adjoint)/i.test(x))?'resp':L.length&&!/^membre/i.test(L[0])?'sert':'mem'};
EQTITLE.mem='Les membres';
function vGeMem(){header('Les membres','Gérer l’église');const L=rePeople().map(m=>({...m,e:geEst(m.uid)})),k=GEM.some(x=>x[0]===ui.geM)?ui.geM:'all',q=ui.q.gem||'',V0=L.filter(m=>k==='all'||m.e===k),V=q?nmSort(V0,q,m=>m.name):V0,max=ui.open.gemall||q?500:40;
 const o0=ui.open.o_join;ui.open.o_join=1;let J=joinCard();ui.open.o_join=o0;J=J.replace('<section class="card"','<section class="card" data-noclip="1"').replace(/<button class="foldh"[\s\S]*?<\/button>/,`<h2>${ppJoin()?'Demandes d’accès ('+ppJoin()+')':'Faire entrer quelqu’un'}</h2>`);if(!ppJoin())J=J.replace('<div class="muted" style="margin-top:6px">Aucune demande en attente.</div>','').replace(/<div class="small" style="margin-top:8px">Ne validez que[\s\S]*?<\/div>/,'');
 const li=`<label class="n2find">${N2(N2TOOL['search|'],20)}<input data-q="gem" value="${esc(q)}" placeholder="Chercher une personne" aria-label="Chercher une personne"></label><div class="dschips" role="group" aria-label="Qui montrer">${GEM.filter(([x])=>x==='all'||x===k||L.some(m=>m.e===x)).map(([x,t])=>`<button data-a="geM" data-k="${x}" class="${x===k?'on':''}" aria-pressed="${x===k}">${t}${x==='all'?'':' '+L.filter(m=>m.e===x).length}</button>`).join('')}</div>
 ${V.length?`<section class="cs rel">${V.slice(0,max).map(m=>`<button class="csln" data-a="repU" data-u="${esc(m.uid)}">${phF(m.uid,m.name)}<span>${esc(m.name)}<small>${esc(geDit(m))}</small></span><u>→</u></button>`).join('')}</section>${V.length>max?'<button class="n2btn ol" data-a="geMAll">Voir tout le monde</button>':''}`:csNo(q?'Personne ne correspond.':'Chaque personne accueillie dans l’église paraît ici.')}`;
 return `<div class="cuw prw gemw" data-keep="1">${ppJoin()?J+li:li+J}</div>`}
const geDit=m=>{const L=reSv(m.uid).slice(0,3);if(m.e==='min'&&!L.some(x=>/minist/i.test(x))&&geMinU().get(m.uid))L.unshift(geMinU().get(m.uid));return L.slice(0,3).join(' · ')||'Membre'};
A.geM=el=>{ui.geM=el.dataset.k;const y=scrollY;render();scrollTo(0,y)};
A.geMAll=()=>{ui.open.gemall=1;render()};
{const f=vEqView;vEqView=function(){return ui.view&&ui.view.k==='mem'?vGeMem():f.apply(this,arguments)}}

/* ---------- Les ministres : une seule liste ----------
   La page réunit les consécrations écrites et les personnes que l'église connaît déjà comme ministres. */
function geMins(){const D=apCons(),vu=x=>D.some(y=>x.u&&y.u===x.u||nmN(y.n)===nmN(x.n)||nmN(apNm(y))===nmN(x.n));let L=[];
 if(apReal()){const a=S.acl||{},U=[...new Set([...(a.mp||[]),...(a.min||[])])];L=U.map(u=>({u,n:reNom(u)||(u===myUid()?[(S.account||{}).prenom,(S.account||{}).nom].filter(Boolean).join(' ')||meFull():''),s:(a.mp||[]).includes(u)?'Ministre principal':'Ministre'}))}
 else L=(S.people||[]).filter(p=>p.titre).map(p=>({u:p.id,n:p.name,s:p.titre}));
 const V=new Set();return L.filter(x=>x.n&&!vu(x)&&!V.has(nmN(x.n))&&V.add(nmN(x.n))).sort((a,b)=>a.n.localeCompare(b.n,'fr'))}
function geMinU(){const M=new Map();rePeople().forEach(m=>{const c=apCons().find(y=>y.u&&y.u===m.uid||nmN(y.n)===nmN(m.name)||nmN(apNm(y))===nmN(m.name));if(c)M.set(m.uid,APM[c.m]?'Ministère '+APM[c.m][1]:'Ministre');else{const x=geMins().find(y=>y.u===m.uid||nmN(y.n)===nmN(m.name)),t=!ppIn()&&/^(Apôtre|Prophète|Prophétesse|Évangéliste|Pasteur|Docteur|Bishop) /.exec(m.name);if(x||t)M.set(m.uid,x?x.s:t[1])}});return M}
/* Le ministre principal que l'église a déjà donné se lit aussi en tête : « à pourvoir » ne se dit que si c'est vrai */
const geDir=h=>{const u=apReal()&&!govS().mp&&!apMpD()&&((S.acl||{}).mp||[])[0],x=u&&geMins().find(y=>y.u===u)||u&&apCons().find(y=>y.u===u),n=x&&(x.m?apNm(x):x.n);return n?h.replace('Direction à pourvoir',esc(n)).replace('Le Père ou le ministre principal l’indiquera','Ministre principal'):h};
{const f=vMins;vMins=function(){const h=geDir(f.apply(this,arguments)),L=geMins();if(!L.length)return h;const can=apPere()||iMpX()&&govModel()!=='A',d=document.createElement('div');d.innerHTML=h;const b=d.firstElementChild;
 const R=L.map(x=>n2Row(can?`data-a="geMin" data-u="${esc(x.u)}"`:`data-a="repU" data-u="${esc(x.u)}"`,x.n,x.s+(can?', consécration à écrire':''))).join('');
 const no=[...b.querySelectorAll('.n2box')].find(x=>/Aucun ministre n’est encore inscrit/.test(x.textContent)),T0=[...b.querySelectorAll('.dssec')].find(x=>/Dans notre église/.test(x.textContent)),g=T0&&T0.nextElementSibling;
 if(g&&g.classList.contains('n2grp'))g.insertAdjacentHTML('beforeend',R);else{const z=dsH('Dans notre église')+`<div class="n2grp">${R}</div>`;if(no)no.outerHTML=z;else{const a=b.querySelector('[data-a=apNew],[data-a=appel]');a?a.insertAdjacentHTML('beforebegin',z):b.insertAdjacentHTML('beforeend',z)}}
 return d.innerHTML}}
A.geMin=el=>{const x=geMins().find(y=>y.u===el.dataset.u);if(!x)return;A.apNew({dataset:{}});const M=ui.modal;if(!M||M.type!=='apCons')return;M.n=x.n;if(apReal())M.u=x.u;modal()};

/* ---------- Les services : ce qui parle des membres, des ministres et de la gouvernance a sa page ---------- */
{const f=vOrg;vOrg=function(){const h=f.apply(this,arguments);header('Les services','Gérer l’église');const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('[data-k="o_join"],[data-k="o_gov"],[data-k="o_min"]').forEach(b=>{const c=b.closest('section');if(c)c.remove()});
 const ps=Object.values(S.plans||{}).filter(p=>p.status==='soumis').length;if(estOuvert('plans')){const z=document.createElement('section');z.className='cs cubx';z.innerHTML=`<div class="csb">${csLn('data-a="eqGo" data-k="depts"','Les plans des services',ps?geN(ps,'un plan à valider','plans à valider'):'ce que chacun vise cette année')}</div>`;const r=d.querySelector(':scope>.row2');r?r.after(z):d.prepend(z)}return d.innerHTML}}
EQTITLE.depts='Les plans des services';

/* ---------- Qui décide quoi : la gouvernance, et le conseil ---------- */
{const f=vGov;vGov=function(){const h=f.apply(this,arguments);if(ui.view&&ui.view.s){const k=document.querySelector('#top .sub,#top .kick');if(k&&/Gouvernance/.test(k.textContent))k.textContent='Qui décide quoi';return h}
 const t=document.querySelector('#top h1');if(t)t.textContent='Qui décide quoi';document.querySelectorAll('#top .dsvz').forEach(x=>x.textContent='chaque décision, et qui l’a prise');
 if(!estOuvert('conseils')||!gP()||isAsst())return h;const d=document.createElement('div');d.innerHTML=h;const g=d.querySelector('.n2grp');if(g)(g.querySelector('[data-a=regles]')||g.lastElementChild).insertAdjacentHTML('beforebegin',n2Row('data-a="eqGo" data-k="conseils"','Le conseil','se réunir, décider, garder une trace'));return d.innerHTML}}

/* ---------- L'argent : valider une dépense, et les dons en ligne dans « Les dons » ---------- */
EQTITLE.fin='Dépenses à valider';
{const f=vEqView;vEqView=function(){const h=f.apply(this,arguments),k=ui.view&&ui.view.k;if(k!=='fin'&&k!=='ann')return h;const d=document.createElement('div');d.innerHTML=h;
 if(k==='fin'&&canTreso())[...d.querySelectorAll('section.card')].filter(c=>/^Dons en ligne/.test(((c.querySelector('h2')||{}).textContent||'').trim())).forEach(c=>c.remove());
 if(k==='ann'&&aclCan())d.insertAdjacentHTML('beforeend',`<section class="cs cubx"><div class="csb">${csLn('data-a="annR"','Les annonces réservées','ministres, responsables : qui les lit')}</div></section>`);return d.innerHTML}}
{const f=vTreso;vTreso=function(){const h=f.apply(this,arguments);return gP()&&estOuvert('dons')?h+giveAdminCard():h}}

/* ---------- Le programme : le même écran que Planning › Événements, avec l'heure des cultes ---------- */
{const f=vProg;vProg=function(){const h=f.apply(this,arguments),t=document.querySelector('#top h1');if(t)t.textContent='Programme et événements';return h}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const v=ui.view,m=document.getElementById('main'),l=m&&m.querySelector('#dsEvL');if(!v||v.type!=='prog'||v.id||!l||m.querySelector('.gecu'))return;if(!cuHPeut()&&!cuDroit())return;const n=cuNext();if(!n)return;const z=document.createElement('div');z.className='gecu';z.innerHTML=cuHDeux(n.d);const cb=z.querySelector('.csb');if(cb&&gP())cb.insertAdjacentHTML('beforeend',csLn('data-a="cpOpen"','Ce que le public voit','les cultes et les événements, sur la page de l’église'));const a=l.querySelector('.dsital');a?a.after(z):l.prepend(z)}catch(e){console.warn('programme',e)}}}

/* ---------- Les droits : côté Administration ---------- */
const geDr=()=>{ui.modal=null;const r=chDir();if(r&&afOn()){ui.homeR=ui.homeR||[ui.role,ui.space];ui.role=r;ui.space='service'}ui.view={type:'eq',k:'admin',adm:afOn()?1:0};ui.tab='equipe';render();scrollTo(0,0)};
{const f=A.eqGo;A.eqGo=function(el){if(el.dataset.k!=='admin'||!geAdm()||!gereE())return f.apply(this,arguments);if(afOn())return geDr();afSuite=()=>{pushNav();geDr()};afAsk()}}
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);try{if(!afV(v)||v.sec||!gereE())return;const p=document.querySelector('#main .mspg[data-rg=pers]'),g=p&&p.querySelector('.ergr');if(g&&!g.querySelector('[data-k=admin]'))g.insertAdjacentHTML('beforeend',geTu('data-a="eqGo" data-k="admin"','lock','n','Droits et administrateurs','qui peut voir et faire quoi'))}catch(e){console.warn('droits',e)}}}

/* ---------- Un seul nom partout : la recherche, « Où trouver… ? », les phrases d'aide ---------- */
const GENOM={org:'Les services',admin:'Droits et administrateurs',fin:'Dépenses à valider',gov:'Qui décide quoi',conseils:'Les conseils'};
{const f=srchMods;srchMods=function(){const L=f.apply(this,arguments).filter(x=>!(x[2]==='eqGo'&&x[3]==='admin'&&!gereE()));L.forEach((x,i)=>{const k=x[2]==='eqGo'?x[3]:x[2];if(GENOM[k]&&(x[2]==='eqGo'||k==='gov'))L[i]=[GENOM[k],x[1]+' '+erN(x[0])+(k==='org'?' services':''),...x.slice(2)]});
 if(gereE()&&chDir()&&!isAsst())L.push(['Les membres','membres personnes demandes acces entrer code eglise qui','eqGo','mem',1]);return L}}
{const f=e5Where;e5Where=function(a,k){if(gereE()&&chDir()&&rgGere()){const q=a==='eqGo'||a==='menuGo'?k:a,W={treso:'L’argent',fin:'L’argent',gov:'Les personnes',org:'Les personnes',mins:'Les personnes',mem:'Les personnes',conseils:'Les personnes › Qui décide quoi',ann:'L’église',dash:'L’église',depts:'Les personnes › Les services'};if(q==='admin'&&geAdm())return 'Administration › Personnes';if(W[q]&&!(a==='prog'))return 'Gérer l’église › '+W[q]}return f.apply(this,arguments)}}
/* La fiche « comment et pourquoi » */
{const i=REGLES.findIndex(x=>x[0]==='espaces');REGLES.splice(i+1,0,['gerer','Gérer l’église','Seulement ce qui concerne l’église, en trois onglets.',[
 ['Ce qui attend','Tout en haut : les demandes d’accès, une dépense, une annonce, un plan, une cellule. Chaque ligne se nomme et ouvre la bonne page.','On répond, puis on va servir.'],
 ['L’église','La page de l’église, le programme, les annonces, et plus tard les cellules et la vue d’ensemble.','Communauté montre. Ici, on règle.'],
 ['Programme et événements','C’est la même page que Planning › Événements. L’heure des cultes et un jour spécial s’y règlent aussi.','Une seule page : ce que l’on change ici change partout.'],
 ['Les personnes','Les membres, les ministres, les services, et qui décide quoi.','On sait tout de suite qui est ministre, qui est responsable, et qui vient d’arriver.'],
 ['L’argent','C’est la Trésorerie elle-même.','Une dépense ne se cherche plus à deux endroits.'],
 ['Les droits dans l’application','Ils sont côté Administration, dans « Personnes ».','Servir et administrer ne se mélangent pas.']]])}
