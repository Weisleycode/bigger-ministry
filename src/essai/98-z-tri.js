/* ---------- L'essentiel d'abord (30 déc. 2026) ----------
   Une vraie église commence avec ce qui sert à préparer et à vivre un dimanche. Le reste est absent, jamais grisé, et s'ouvre église par église.
   Rien n'est effacé : fermer un outil garde ce qui y est écrit. Les exemples montrent tout.
   Une seule question partout : estOuvert(clé). Une clé inconnue est ouverte. */
const triMin=()=>((ME&&ME.roles)||[]).some(r=>['pasteur','fondateur'].includes(r)),triSert=k=>{try{return mySvc().some(x=>x.k===k)}catch(e){return false}};
/* n nom · s utilité · e étape (2, 3, 4 = quand on en a besoin, 0 = pas encore prêt : jamais proposé) · p portes (geste|clé|onglet) · v pages · c sections (leur titre) · va où aller · q qui est concerné */
const TRI={
 cours:{n:'Les cours',s:'Écrire un cours, le suivre à son rythme, garder ses notes.',e:2,p:/^cr(s|[A-Z]\w*)\|/,v:v=>/^cr[sELP]$/.test(v.type),c:/^(Je me forme|Les cours que je donne)/,r:['cours'],va:()=>A.crs(E0)},
 cellules:{des:'2027-01-11',n:'Les cellules',s:'Les rencontres dans les maisons : qui vient, où, et la suite.',e:2,p:/^(cell\w*\||(menuGo|riverGo|memGo)\|(cells|group)\b|eqGo\|groups|openGroup\|)/,v:v=>/^(cells|cell|cellEdit|group)$/.test(v.type)||v.type==='eq'&&v.k==='groups'||v.type==='mem'&&v.k==='group',c:/^Groupes et cellules/,r:['cellules','cells','cellsans'],va:()=>A.cells(E0)},
 evang:{n:'L’évangélisation',s:'Préparer une sortie, noter les personnes rencontrées, ne perdre personne.',e:2,p:/^(evg\w*\||(menuGo|riverGo)\|evg\b)/,v:v=>v.type==='evg',c:/^Évangélisation/,r:['evangelisation','guide'],sauf:()=>triSert('evang'),va:()=>A.evg(E0)},
 plans:{n:'Objectifs et plans de l’année',s:'Chaque service écrit ce qu’il vise ; le ministre principal lit les plans.',e:2,p:/^(eqGo\|depts\b|mdGo\|\w*\|objectifs)/,v:v=>v.type==='eq'&&v.k==='depts'||v.type==='mdept'&&v.t==='objectifs',c:/^Ce que nous visons/,r:['plans','objectifs'],q:()=>iAmMp()||mySvc().some(x=>x.l!=='equipe'),va:()=>{const s=mySvc().find(x=>x.l!=='equipe');iAmMp()?A.eqGo({dataset:{k:'depts'}}):A.mdGo({dataset:{k:s.k,t:'objectifs'}})}},
 vue:{n:'La vue d’ensemble',s:'Quelques repères sur la vie de l’église, à lire dans la prière.',e:2,p:/^(eqGo\|dash\b|dashNet\|)/,v:v=>v.type==='eq'&&v.k==='dash',c:/^Mon église cette semaine/,q:()=>iAmMp(),va:()=>A.eqGo({dataset:{k:'dash'}})},
 partage:{n:'Mes prédications partagées',s:'Après le culte, envoyer l’essentiel du message et lire les réponses.',e:2,p:/^(dp(Open|Go|GoTab|To|Tab|All)\||stab\|partage)/,v:v=>v.type==='dpart',c:/^Mes prédications partagées/,r:['partage','dimanchepartage'],q:triMin,va:()=>{ui.view=null;ui.tab='sermons';ui.stab='partage';render()}},
 deplacements:{n:'Mes déplacements',s:'Une invitation, un voyage : les dates, le trajet, le repos.',e:2,p:/^dp(Voir|New)?\|/,v:v=>/^dp1?$/.test(v.type),c:/^Mes déplacements/,q:triMin,va:()=>A.dp(E0)},
 entreeglises:{n:'Préparer entre églises',s:'Deux églises préparent une journée ensemble, chacune avec sa part.',e:2,p:/^(rgNew|rgOuvre|rel)\|/,v:v=>/^(rg[finpx]|rel)$/.test(v.type),r:['groupeeglises'],q:triMin,va:()=>A.rgNew(E0)},
 direct:{n:'Le direct et les réunions audio',s:'Parler à toute l’église ou à un groupe, avec sa voix.',e:3,p:/^((dir|reu)([A-Z]\w*)?|ouvN|ouvAc)\|/,v:v=>/^(dir|reu|ouvN|ouvAc)$/.test(v.type),c:/^(Le direct|En direct|Une réunion)/,r:['direct','reunions'],va:()=>A.dir(E0)},
 gouvernance:{n:'La gouvernance',s:'Écrire qui décide quoi, et garder la trace des décisions.',e:4,p:/^((menuGo|eqGo|riverGo)\|gov\b|gov\w*\|)/,v:v=>v.type==='gov',c:/^Gouvernance/,r:['gouvernance','gov'],q:()=>iAmMp()||isFond(),va:()=>A.menuGo({dataset:{k:'gov'}})},
 publications:{n:'Les publications et les autres églises',s:'Lire les messages d’autres églises, et suivre celles de son réseau.',e:4,p:/^((menuGo|riverGo)\|disc\b|disc\w*\||sui\w*\|)/,v:v=>/^(disc|sui|suiL)$/.test(v.type),r:['publications','suivre'],va:()=>A.menuGo({dataset:{k:'disc'}})},
 niveaux:{n:'Les trois niveaux de trésorier',s:'Quand plusieurs églises rendent compte ensemble.',e:4,p:/^n2sec\|lestroisniveaux/,v:v=>/^lestroisniveaux/.test(v.sec||''),c:/^Les trois niveaux/,q:()=>isTres(),va:()=>A.treso(E0)},
 radio:{n:'La radio de l’église',e:0,p:/^rad\w*\|/,v:v=>/^rad/.test(v.type),r:['radio']},
 conseils:{n:'Les conseils',e:0,p:/^(eqGo\|conseils\b|cn[A-Z]\w*\|)/,v:v=>v.type==='eq'&&v.k==='conseils',c:/^(Conseils|Conseil de l)/,r:['conseils']},
 abonnement:{n:'Mon abonnement',e:0,p:/^(eqGo\|abo\b|plan(Pick|Pay)\|)/,v:v=>v.type==='eq'&&v.k==='abo',c:/^Mon abonnement/},
 prix:{n:'Le prix des billets',e:0},
 dons:{n:'Les dons en ligne',e:0,p:/^(give\||n2sec\|donsenligne)/,v:v=>/^donsenligne/.test(v.sec||''),c:/^Dons en ligne/},
 cotisations:{n:'Les cotisations',e:0,p:/^n2sec\|cotisations/,v:v=>/^cotisations/.test(v.sec||''),c:/^(Cotisations|Mes cotisations)/},
 recus:{n:'Les reçus fiscaux',e:0,p:/^(n2sec\|recusfiscaux|myRecu\|)/,v:v=>/^recusfiscaux/.test(v.sec||''),c:/^Reçus fiscaux/}};
const E0={dataset:{}},TRIK=Object.keys(TRI);
/* Les choix de l'église : { clé : {on, at, n} }. Ils suivent le code de l'église, jamais l'appareil. */
const triS=()=>{const c=chCode()||'';if(!S.ouv||S.ouv.c!==c)S.ouv={c,L:{}};return S.ouv.L};
function estOuvert(k){const x=TRI[k];if(!x||!(ME&&ME.real)||window.__toutOuvert)return true;if(x.e&&(triS()[k]||{}).on)return true;return !!(x.e&&x.sauf&&x.sauf())}
const triFermes=()=>TRIK.filter(k=>!estOuvert(k));
/* des : la date à partir de laquelle l'église peut ouvrir l'outil. Ce jour-là, qui peut ouvrir est prévenu ; rien ne s'ouvre tout seul. */
const triTot=k=>!TRI[k].des||T()>=TRI[k].des,triPret=()=>triPeut()?TRIK.filter(k=>TRI[k].des&&triTot(k)&&!(triS()[k]||{}).on&&!triS()[k]&&!(S.ouvPret||{})[k]):[];
/* Un administrateur qui n'est pas ministre principal passe par la porte de l'Administration */
A.triPret=()=>{const va=()=>{ui.triP=triPret();A.tri()};if(iAmMp()||afOn())return va();afSuite=va;afAsk()};
/* Ouvrir et refermer : le ministre principal ou un administrateur, et le téléphone des autres ne croit qu'eux */
const triPeut=()=>!!(ME&&ME.real)&&(iAmMp()||(ME.roles||[]).includes('admin'));
const triCroit=u=>{const p=(S.svcDir||[]).find(x=>x.uid===u);return !!p&&!!(p.mp||p.ad)};
{const f=svcApply;svcApply=function(L){f.apply(this,arguments);try{let ch=0;const M=triS();(L||[]).filter(x=>x.kind==='ouv'&&x.o&&x.o.L&&(triCroit(x.uid)||x.uid===myUid()&&triPeut())).forEach(x=>TRIK.forEach(k=>{const y=x.o.L[k];if(!y||!TRI[k].e)return;const at=+y.at||0;if(at>Date.now()+3e5||at<=(+(M[k]||{}).at||0))return;M[k]={on:y.on?1:0,at,n:lsT(y.n,80)};ch=1}));if(ch)save()}catch(e){console.warn('tri',e)}}}
let triB=0;async function triMet(k,on){if(triB||!triPeut()||!TRI[k]||!TRI[k].e||on&&!triTot(k))return;triB=1;const M=triS(),av=M[k];try{M[k]={on:on?1:0,at:Math.max(Date.now(),(+(av||{}).at||0)+1),n:actorName()};cloud.shareErr='';await feedPut('ouv','ouv_'+myUid(),{L:M});
  if(!shareOn()||cloud.shareErr){if(av)M[k]=av;else delete M[k];toast('Cela n’est pas parti. Vérifiez votre connexion, puis touchez de nouveau.')}
  else{jlog('Administration',(on?'Outil ouvert : ':'Outil refermé : ')+TRI[k].n);if(on)(S.ouvVu=S.ouvVu||{})[k]=M[k].at;toast(on?TRI[k].n+' : c’est ouvert pour votre église.':TRI[k].n+' : c’est refermé. Ce qui est écrit est gardé.')}}finally{triB=0;save();render()}}
A.triOn=el=>triMet(el.dataset.k,1);
A.triOff=el=>{ui.modal={type:'triOff',k:el.dataset.k};modal()};
A.triOffOk=()=>{const k=(ui.modal||{}).k;ui.modal=null;modal();return triMet(k,0)};
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='triOff'||!TRI[M.k])return f.apply(this,arguments);return fenN('Refermer cet outil ?',`<p>« ${esc(TRI[M.k].n)} » ne paraîtra plus dans votre église. Ce qui y est écrit est gardé, et revient si vous l’ouvrez de nouveau.</p><button class="n2btn nv" data-a="triOffOk">Refermer</button><button class="n2btn ol" data-a="close">Garder ouvert</button>`)}}
/* La page */
A.tri=()=>miOuvre('tri');
{const f=render0;render0=function(){if(!ui.view||ui.view.type!=='tri')return f.apply(this,arguments);if(!triPeut()){ui.view=null;return f.apply(this,arguments)}tabs();document.getElementById('main').innerHTML=vTri();modal();postRender()}}NAV.push('tri','triVa');
function vTri(){dsTitle('Mon église','Ouvrir un outil','On ouvre une chose à la fois, quand on en a besoin.');const M=triS();
 if(triPret().length){S.ouvPret=S.ouvPret||{};ui.triP=triPret();ui.triP.forEach(k=>S.ouvPret[k]=1);save()}const N=(ui.triP||[]).filter(k=>!(M[k]||{}).on);
 const li=k=>{const x=TRI[k],o=(M[k]||{}).on;return `<div class="trl"><div><b>${esc(x.n)}</b><p>${esc(x.s)}</p>${o?`<small>Ouvert par ${esc(M[k].n||'l’équipe')}, ${esc(fmtS(ds(new Date(M[k].at))))}</small>`:''}</div>${!o&&!triTot(k)?`<span class="trd">dès le ${esc(fmtS(x.des))}</span></div>`:`<button class="trb${o?' f':''}" data-a="${o?'triOff':'triOn'}" data-k="${k}" aria-label="${o?'Refermer':'Ouvrir'} : ${esc(x.n)}">${o?'Refermer':'Ouvrir'}</button></div>`}`},gr=(t,s,i,c,L)=>L.length?csC({c:'trc',i,k:c,t,b:(s?`<p class="prs">${s}</p>`:'')+L.map(li).join('')}):'';
 const O=TRIK.filter(k=>TRI[k].e&&(M[k]||{}).on),F=e=>TRIK.filter(k=>TRI[k].e===e&&!(M[k]||{}).on&&!N.includes(k));
 return `<div class="n2full trw" data-keep="1"><p class="prs">Votre église commence avec l’essentiel. Un outil ouvert paraît chez les personnes qu’il concerne, et chacune le voit sur son Accueil.</p><div class="ercs">${gr('Prêt à s’ouvrir','C’est le moment prévu. Rien ne s’ouvre sans vous.','star','y',N)}${gr('Ouvert dans votre église','','home','v',O)}${gr('Pour la suite','Quand chacun trouve son chemin seul.','sun','y',F(2))}${gr('À essayer d’abord entre deux téléphones','Un iPhone et un Android, avant un vrai culte.','eye','b',F(3))}${gr('Quand vous en aurez besoin','','star','g',F(4))}</div></div>`}
/* Ses deux portes : l'Administration, et « Gérer l'église » pour un ministre principal */
const triN=()=>TRIK.filter(k=>TRI[k].e&&!(triS()[k]||{}).on).length,triP=()=>{const n=triN();return n?n+(n>1?' outils en réserve':' outil en réserve'):'tout est ouvert'};
const triTuile=(a,i,t,p)=>{const d=document.createElement('button');d.className='ert';d.dataset.a=a;d.innerHTML=`<i class="y">${N2(ERI[i],22)}</i><b>${t}</b><small>${p}</small>`;return d};
/* Gouvernance fermée, la liste de qui reçoit les annonces réservées garde sa page : sans elle, ces annonces n'arrivent pas */
A.annR=()=>miOuvre('annR');
{const f=render0;render0=function(){if(!ui.view||ui.view.type!=='annR')return f.apply(this,arguments);if(!aclCan()){ui.view=null;return f.apply(this,arguments)}tabs();dsTitle('Mon église','Les annonces réservées','');document.getElementById('main').innerHTML=aclCard();modal();postRender();
 const t0=(S._aclPpl||{}).t||0;if(Date.now()-t0>120000)aclLoad().then(aclPeople).then(()=>{if(((S._aclPpl||{}).t||0)!==t0&&ui.view&&ui.view.type==='annR'&&!ui.modal)render()})}}NAV.push('annR');
{const f=toast;toast=function(m){return f.call(this,estOuvert('gouvernance')?m:String(m).replace(/(Plus › )?(Organiser › )?Gouvernance, puis « Qui reçoit les annonces réservées »/g,'Gérer l’église › Annonces de l’église › Les annonces réservées').replace(/(Plus › )?(Organiser › )?Gouvernance/g,'Gérer l’église › Les personnes'))}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(!triPeut())return;const q=document.querySelector('#main .rgtb');if(!q||!['admin','gere'].includes(ui.rgK)||document.querySelector('#main [data-a=tri]'))return;const pose=(r,b)=>{const p=document.querySelector(`#main .mspg[data-rg=${r}]`);if(p)(p.querySelector('.ergr')||p).append(b)};pose('egl',triTuile('tri','star','Ouvrir un outil',triP()));if(aclCan()&&!estOuvert('gouvernance'))pose(ui.rgK==='admin'?'pers':'dec',triTuile('annR','msg','Les annonces réservées','Ministres, responsables : qui les lit'))}catch(e){console.warn('tri',e)}}}
/* Sur l'Accueil, une seule fois, pour les personnes concernées */
A.triVa=el=>{const k=el.dataset.k,x=TRI[k];if(!x||!x.va)return;(S.ouvVu=S.ouvVu||{})[k]=(triS()[k]||{}).at||1;save();ui.modal=null;if(estOuvert(k))x.va()};
{const f=dsAtt;dsAtt=function(R){let L=[];try{if(ME&&ME.real)L=TRIK.filter(k=>{const m=triS()[k];return m&&m.on&&(+(S.ouvVu||{})[k]||0)<m.at&&(!TRI[k].q||TRI[k].q())}).slice(0,1).map(k=>({t:'Nouveau dans votre église : '+TRI[k].n,a:`data-a="triVa" data-k="${k}"`,l:'Voir'}))}catch(e){}let P=[];try{P=triPret().slice(0,1).map(k=>({t:TRI[k].n+' peuvent s’ouvrir dans votre église',a:'data-a="triPret"',l:'Voir'}))}catch(e){}return [...f(R),...P,...L]}}
/* Le téléphone a sonné : l'avis mène ici */
{const f=ntGo;ntGo=function(g){if(String(g)!=='ouvrir'||!dmOn())return f(g);if(triPeut())A.triPret();else{ui.modal=null;ui.view=null;ui.tab='jour';render()}}}
{const f=srchMods;srchMods=function(){const L=f.apply(this,arguments);if(triPeut()&&iAmMp())L.push(['Ouvrir un outil','ouvrir refermer activer outil réserve cacher montrer nouveau module','tri','',1]);return L}}

/* ---------- Fermé veut dire absent ----------
   1. Les listes d'où partent la recherche, « Où trouver… ? », les raccourcis, la barre du bas et la visite. */
const triPorte=(a,k,t)=>{const s=(a||'')+'|'+(k||'')+(t?'|'+t:'');return triFermes().find(x=>TRI[x].p&&TRI[x].p.test(s))};
{const f=srchMods;srchMods=function(){return f.apply(this,arguments).filter(x=>!triPorte(x[2],x[3]))}}
{const f=barPool;barPool=function(){return f.apply(this,arguments).filter(x=>!triPorte(x.a||x.k,x.a?x.k:'')&&!triPorte('menuGo',x.k))}}
{const f=guideSteps;guideSteps=function(){return f.apply(this,arguments).filter(x=>!triPorte(x.a,'')&&!triPorte('menuGo',x.k))}}
/* Une phrase d'aide qui parle d'un outil fermé ne se montre pas */
const TRIMOT=[['direct',/en direct|le direct|réunions? (audio|vocale)|se parler à plusieurs|on la fait entrer|ouvrir un culte/i],['cours',/\b(un|les|des|mes|vos) cours\b/i],['publications',/suivre les cours|autre église/i],['entreeglises',/entre églises/i],['partage',/prédications partagées/i],['cellules',/cellules?\b/i],['evang',/évangélisation/i],['deplacements',/déplacement/i],['gouvernance',/gouvernance/i],['dons',/dons? en ligne/i],['cotisations',/cotisation/i],['conseils',/conseil de l/i]],triMot=t=>TRIMOT.some(([k,r])=>!estOuvert(k)&&r.test(t));
const TRICOUPE=[['cellules',/, ma cellule|, les cellules(?= et)|, cellules/gi],['cellules',/, puis Cellules|, responsable de cellule/gi],['publications',/, publi(cations|és)/gi],['cours',/, les cours/gi],['evang',/Évangélisation et (?=conduite du culte)/gi],['deplacements',/, déplacements(?=, repos)/gi],['deplacements',/ Un déplacement garde les siennes\.|, mes déplacements/gi],['partage',/ et vos prédications partagées/gi],['evang',/, évangélisation(?=,)/gi],['gouvernance',/ ou depuis Gouvernance/gi]],
 triNet1=y=>Array.isArray(y)?y.map(triNet1):typeof y!=='string'?y:TRICOUPE.reduce((a,[k,r])=>estOuvert(k)?a:a.replace(r,''),y).replace(/Plus › Organiser › Gouvernance › Qui reçoit les annonces réservées/g,m=>estOuvert('gouvernance')?m:'Gérer l’église › Annonces de l’église › Les annonces réservées').replace(/, et deux pages à part : Mes déplacements et Budget/,m=>estOuvert('deplacements')?m:', et Budget à part');
{const f=vRegles;vRegles=function(){const F=triFermes(),R=REGLES.slice();if(!F.length)return f.apply(this,arguments);REGLES.splice(0,R.length,...R.filter(x=>!F.some(k=>(TRI[k].r||[]).includes(x[0]))).map(x=>x[0]==='essentiel'||!Array.isArray(x[3])?x:[x[0],triNet1(x[1]).replace(/^./,c=>c.toUpperCase()),triNet1(x[2]),x[3].filter(y=>!triMot(String([].concat(y)[0]))&&!(!estOuvert('deplacements')&&/^Déclarer un voyage/.test([].concat(y)[0]))&&!(!estOuvert('niveaux')&&/^Trois niveaux/.test([].concat(y)[0]))).map(triNet1),...x.slice(4)]).filter(x=>!Array.isArray(x[3])||x[3].length));try{return f.apply(this,arguments).replace(/<section class="card" data-keep="1"><h2>Ce qui vient ensuite[^]*$/,'')}finally{REGLES.splice(0,REGLES.length,...R)}}}
/* 2. Une page fermée ne s'ouvre pas, même par un ancien lien ou une notification */
{const f=render;render=function(){const v=ui.view;if(v){const k=triFermes().find(x=>TRI[x].v&&TRI[x].v(v));if(k){if(v.sec){ui.view={...v};delete ui.view.sec}else{ui.view=null;if(!['jour','sermons','bible'].includes(ui.tab))ui.tab='jour'}toast('« '+TRI[k].n+' » n’est pas ouvert dans votre église.')}}if(ui.stab==='partage'&&!estOuvert('partage'))ui.stab='sermons';return f.apply(this,arguments)}}
/* 3. Aucun argent simulé dans une vraie église : un événement payant se règle sur place */
{const f=giveAdminCard;giveAdminCard=function(){return estOuvert('dons')?f.apply(this,arguments):''}}
{const f=A.evRegOk;A.evRegOk=function(){if(estOuvert('prix'))return f.apply(this,arguments);const e=S.progs.find(x=>x.id===(ui.modal||{}).id),n=(S.myGifts||[]).length;const r=f.apply(this,arguments);if(e&&e.prix){if((S.myGifts||[]).length>n)S.myGifts.shift();const m=(S.myRegs||[])[(S.myRegs||[]).length-1],x=m&&e.regs.find(y=>y.id===m.id);if(x)x.paid=false;save();try{pubEvents()}catch(z){}render()}return r}}
/* 4. Tout ce qui reste à l'écran : une porte vers un outil fermé est retirée avant d'être vue */
const triTit=e=>{const h=e.querySelector(':scope>.csh>b,:scope>h2,:scope>h3,:scope>.foldh,:scope>button.foldh');return h?h.textContent.trim():''};
let triObs=null;function triNet(){if(!(ME&&ME.real)||window.__toutOuvert)return;const F=triFermes().map(k=>TRI[k]);if(!F.length)return;const z=[...document.querySelectorAll('#main,#top,#modal,nav')];
 z.forEach(m=>{m.querySelectorAll('.cs,.card').forEach(c=>{const t=triTit(c);if(t&&F.some(x=>x.c&&x.c.test(t)))c.remove()});
  m.querySelectorAll('[data-a]').forEach(e=>{const d=e.dataset,s=(d.k2||d.a)+'|'+(d.k||'')+(d.t?'|'+d.t:'');if(F.some(x=>x.p&&x.p.test(s)))e.remove()});
  m.querySelectorAll('.mgrid,.ergr,.vilg,.rivers').forEach(g=>{if(g.children.length>(g.matches('.rivers')?1:0))return;const p=g.previousElementSibling;if(p&&p.matches('.mgrp2'))p.remove();g.remove()})});
 const M=document.getElementById('modal'),mt=ui.modal&&ui.modal.type;
 if(!estOuvert('prix')&&M){const p=M.querySelector('#en_p');if(p&&!p.closest('div').hidden)p.closest('div').hidden=true;
  const s=M.querySelector('#er_m');if(s){const l=s.previousElementSibling,n=s.nextElementSibling,e=S.progs.find(x=>x.id===ui.modal.id);if(l)l.remove();if(n&&n.matches('.small'))n.textContent=(e?eur(e.prix)+' par place, ':'')+'à régler sur place.';s.remove();const b=M.querySelector('[data-a=evRegOk]');if(b)b.textContent='M’inscrire'}}
 if(mt==='wn'&&M)M.querySelectorAll('li').forEach(l=>{if(triMot(l.textContent))l.remove()});
 if(!estOuvert('conseils'))document.querySelectorAll('#main [data-a=eqGo][data-k=admin] small,#main [data-a=eqGo][data-k=admin] .ts').forEach(e=>{if(/, conseil,/.test(e.textContent))e.textContent=e.textContent.replace(', conseil,',',')});
 if(!estOuvert('dons'))document.querySelectorAll('#main [data-a=eqGo][data-k=fin] small,#main [data-a=eqGo][data-k=fin] .ts').forEach(e=>{const t=e.textContent,u=t.replace(/, et les dons en ligne$/,'').replace(/^Les dons en ligne$/,'les dépenses qui attendent un accord');if(u!==t)e.textContent=u});
}
{const go=()=>{if(triObs)return;triObs=new MutationObserver(()=>{try{triNet()}catch(e){console.warn('tri',e)}});triObs.observe(document.body,{childList:true,subtree:true})};document.body?go():addEventListener('DOMContentLoaded',go)}
{const i=REGLES.findIndex(x=>x[0]==='deuxfaces');REGLES.splice(i<0?1:i+1,0,['essentiel','L’essentiel d’abord','Votre église commence petit, et élargit ses limites un outil à la fois.',[
 ['Ce que chacun trouve au début','L’agenda, le planning, les messages, la Bible, la prière, et tout ce qui sert à préparer un dimanche.','Trop d’outils le premier jour, et l’on n’en utilise aucun.'],
 ['Ouvrir un outil','Le ministre principal ou un administrateur : Administration › Église › Ouvrir un outil. Chaque personne concernée le voit sur son Accueil.','On ouvre quand l’église en a besoin, pas avant.'],
 ['Refermer un outil','Au même endroit. Ce qui est écrit est gardé, et revient quand on l’ouvre de nouveau.','Essayer ne doit rien faire perdre.']]])}
