
/* ==========================================================================
   Se repérer (26 déc. 2026).
   1. Le Planning : les mêmes noms et les mêmes places partout. En haut le nom de l'église,
      puis le titre, puis la barre (Mon agenda, Événements, Équipes…). Dans Mon agenda,
      Semaine, Mois et Année se suivent sans que rien ne change de place.
   2. En bas, l'entrée allumée est celle d'où l'on vient, jamais « Plus » par défaut.
   3. Sur une page intérieure, le nom du lieu est centré sur la ligne de la flèche.
   4. Mon Accueil se range aussi au téléphone, et ma Maison y garde sa place.
   ========================================================================== */
const AGM=[['ma','Semaine'],['mois','Mois'],['annee','Année']];
const agC=()=>{const c=ui.cal||(ui.cal={mode:'ma',d:T()});if(!AGM.some(x=>x[0]===c.mode))c.mode='ma';return c};
function agUp(s){return String(s).replace(/^./,c=>c.toUpperCase())}
const agMF=d=>d.slice(0,8)+'01';
function agLbl(){const c=agC(),d=c.d;if(c.mode==='mois')return agUp(monLbl(d));if(c.mode==='annee')return d.slice(0,4);const a=wkStart(d),b=addD(a,6);const m=x=>pd(x).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});return 'Du '+(a.slice(0,7)===b.slice(0,7)?+a.slice(8):m(a))+' au '+m(b)}
const agNow=()=>{const c=agC(),t=T();return c.mode==='mois'?c.d.slice(0,7)===t.slice(0,7):c.mode==='annee'?c.d.slice(0,4)===t.slice(0,4):wkStart(c.d)===wkStart(t)};
const agSeg=()=>{const c=agC();return `<div class="ags" role="group" aria-label="Voir par">${AGM.map(([k,l])=>`<button data-a="calMode" data-k="${k}" class="${c.mode===k?'on':''}" aria-pressed="${c.mode===k}">${l}</button>`).join('')}</div>`};
function agNav(){const c=agC(),w={ma:['Semaine d’avant','Semaine d’après'],mois:['Mois d’avant','Mois d’après'],annee:['Année d’avant','Année d’après']}[c.mode];const n=agNow();
 return `<div class="agn"><button class="agb" data-a="calStep" data-k="-1" aria-label="${w[0]}">${N2('<path d="M15 5l-7 7 7 7"/>',20)}</button><b aria-live="polite">${esc(agLbl())}</b><button class="agb" data-a="calStep" data-k="1" aria-label="${w[1]}">${N2('<path d="M9 5l7 7-7 7"/>',20)}</button><button class="agt" data-a="calToday" ${n?'disabled aria-hidden="true"':''}>Aujourd’hui</button></div>`}
const agDot=x=>`<i class="agd ${csCol(x)}"></i>`;
const agLeg=()=>`<div class="agl">${[['b','L’église et mes rendez-vous'],['y','Quand je sers'],['v','En famille'],['g','Pour moi']].map(([k,l])=>`<span><i class="agd ${k}"></i>${l}</span>`).join('')}</div>`;
const agMis=d=>cmDroit()?`<button class="n2btn ol agmi" data-a="misNew" data-k="${d}">${cmBt()}</button>`:'';

/* Le mois : des points au téléphone, les titres à l'ordinateur */
function agMois(big){const c=agC(),d=c.d,t=T(),f=agMF(d);const n=pd(f);n.setMonth(n.getMonth()+1);const a=wkStart(f),b=addD(wkStart(addD(ds(n),-1)),6);const L=dsAgenda(a,b);const D=[];for(let x=a;x<=b;x=addD(x,1))D.push(x);
 return `<div class="agm${big?' big':''}">${(big?['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']:['Lun','Mar','Mer','Jeu','Ven','Sam','Dim']).map(x=>`<span class="h">${x}</span>`).join('')}${D.map(x=>{const I=L.filter(y=>y.d===x);const w=I.length?', '+I.map(y=>y.title).join(', '):', rien de prévu';
  return `<button class="${x.slice(0,7)!==f.slice(0,7)?'o ':''}${x===t?'td ':''}${x===d?'on':''}" data-a="calSel" data-k="${x}" aria-pressed="${x===d}" aria-label="${esc(fmtL(x)+w)}"><b>${+x.slice(8)}</b>${big?`${I.slice(0,I.length>3?2:3).map(y=>`<span class="agc ${csCol(y)}">${esc(y.title)}</span>`).join('')}${I.length>3?'<small>et la suite</small>':''}`:`<span class="ds">${[...new Set(I.map(csCol))].map(k=>`<i class="agd ${k}"></i>`).join('')}</span>`}</button>`}).join('')}</div>`}
/* L'année : douze cases, avec les temps forts seulement */
function agAn(){const y=agC().d.slice(0,4),t=T();const L=dsAgenda(y+'-01-01',y+'-12-31').filter(i=>{if(!['culte','reunion','repet'].includes(i.kind))return true;if(i.src==='cu')return !!i.sp;const e=(S.events||[]).find(e=>e.id===i.id)||{};return !e.rec||e.rec==='none'||e.rec==='year'});
 return `<div class="aga">${[...Array(12)].map((_,i)=>{const m=y+'-'+pad(i+1);const I=L.filter(x=>x.d.startsWith(m));const F=[...I.filter(x=>['evt','culte'].includes(x.kind)),...I.filter(x=>!['evt','culte'].includes(x.kind))].slice(0,3).sort((p,q)=>p.d.localeCompare(q.d));
  return `<button class="${t.startsWith(m)?'td':m<t.slice(0,7)?'ps':''}" data-a="calGo" data-k="${t.startsWith(m)?t:m+'-01'}" data-m="mois"><b>${agUp(pd(m+'-01').toLocaleDateString('fr-FR',{month:'long'}))}</b>${F.map(x=>`<span>${agDot(x)}<em>${+x.d.slice(8)}</em><u>${esc(x.title)}</u></span>`).join('')||'<small>Rien de noté</small>'}</button>`}).join('')}</div>`}
const agDay=(d,L)=>`<div class="dsdayh">${d===T()?'Aujourd’hui':esc(agUp(fmtL(d)))}</div><div class="dsslots">${L.map(dsSlotRow).join('')||'<div class="dsital n2pad">Rien de prévu. Un temps libre est aussi un don.</div>'}</div>${aqLien(d)}`;

function vCal(){const c=agC();header('Mon agenda',S.profile.eglise);const add=`<button class="dsfab" data-a="calAdd" data-k="${c.d<T()?T():c.d}" aria-label="Ajouter à mon agenda">+</button>`;const bar=`<div class="agh">${agSeg()}${agNav()}</div>`;
 if(c.mode==='mois')return bar+`<div class="cs agcm">${agMois(0)}${agLeg()}</div>`+agDay(c.d,dsAgenda(c.d,c.d))+agMis(c.d)+add;
 if(c.mode==='annee')return bar+agAn()+add;
 return bar+dsMaSemaine().replace(/<button class="dsfab"[\s\S]*$/,'')+agMis(c.d)+add}
/* À l'ordinateur : même titre, mêmes boutons, même ligne de dates ; seule la grande case change */
function agDesk(m){const c=agC(),t=T(),d=c.d;const h=document.querySelector('#top h1'),s=document.querySelector('#top .sub');if(s)s.textContent='';if(h&&!document.querySelector('#top .dsvz'))h.insertAdjacentHTML('afterend','<div class="dsvz">Ma semaine, mon mois, mon année.</div>');
 csHead(agSeg()+`<button class="n2btn gd" data-a="calAdd" data-k="${d<t?t:d}">+ Ajouter</button>`+(cmDroit()?`<button class="n2btn ol" data-a="misNew" data-k="${d<t?t:d}">${cmBt()}</button>`:''));
 if(c.mode==='ma')return csPlan(m);
 if(c.mode==='annee'){m.innerHTML=agNav()+agAn();return}
 const L=dsAgenda(d,d);m.innerHTML=agNav()+`<div class="csg csplan"><section class="cs agcm">${agMois(1)}${agLeg()}</section><div class="csside">${csC({i:'cal',t:d===t?'Aujourd’hui':agUp(fmtL(d)),b:L.map(x=>csLn(dsAct(x),x.title,csKi(x),x.time?hm(x.time):'jour')).join('')||csNo('Rien de prévu. Un temps libre est aussi un don.'),f:aqLien(d)})}</div></div>`}
dsSlotRow=function(x){return `<button class="dsslot ${{b:'n',y:'g',v:'f',g:'r'}[csCol(x)]}" ${dsAct(x)}><b>${esc(x.title)}</b><small>${x.time?`<time>${hm(x.time)}</time> · `:''}${esc(agUp(csKd(x)))}${aqIm(x)?' · '+aqImW(x):''}</small></button>`};
/* On revient toujours sur aujourd'hui quand la période d'aujourd'hui repasse à l'écran */
{const f=A.calStep;A.calStep=function(el){const c=agC();const r=render;f.call(this,el);if(agNow()&&c.d!==T()){c.d=T();render()}}}
A.calGo=el=>{ui.cal={mode:el.dataset.m||'ma',d:el.dataset.k};agC();ui.view={type:'cal'};render();scrollTo(0,0)};
A.p5plan=()=>{ui.cal={mode:'ma',d:T()};e5Go(()=>A.cal())};

/* ---------- La barre du bas : l'entrée d'où l'on vient reste allumée ---------- */
/* « Mon agenda » et « Planning » ouvraient le même endroit : une seule entrée, un seul nom */
{const f=barPool;barPool=function(){const b=S.profile.bar;if(b&&b.L&&b.L.some(k=>k==='agenda'))b.L=b.L.map(k=>k==='agenda'?'planning5':k).filter((k,i,a)=>a.indexOf(k)===i);return f().filter(x=>x.k!=='agenda')}}
function barLit(L){const v=ui.view,t=v&&v.type;if(!t){const x=L.find(x=>x.tab&&x.k===ui.tab);if(x)return x.k}else{
  if(t==='plus')return 'plus';if(['dsRang','dsProfil'].includes(t)&&!v.bk&&!ui.barK)return 'jour';
  const own=L.find(x=>!x.tab&&!['plus','planning5','communaute','messages','jour'].includes(x.k)&&(x.a===t||x.fam&&x.fam.includes(t)))||L.find(x=>x.k!=='plus'&&(x.fam?x.fam.includes(t):!x.tab&&x.a===t))||(t==='n2dm'&&L.find(x=>x.k==='messages'));if(own)return own.k}
 const k=v&&v.bk||ui.barK||'jour';return L.some(x=>x.k===k)?k:'jour'}
{const f=tabs;tabs=function(){f.apply(this,arguments);try{if(!['cinq','perso'].includes(e5Mode()))return;const B=document.getElementById('tabs');const k=barLit(barItems());ui.barK=k;if(ui.view)ui.view.bk=k;B.querySelectorAll(':scope>button').forEach(b=>{const o=b.dataset.k===k;b.classList.toggle('on',o);if(o)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}catch(e){console.warn('barre',e)}}}

/* ---------- Le haut des pages ---------- */
const AGR=()=>{const v=ui.view;if(!v||v.id||v.sec||v.show)return null;return RIVERS.find(r=>r.L.some(x=>x[0]===v.type))};
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const v=ui.view,top=document.getElementById('top'),m=document.getElementById('main');if(!top||!m||FICHE||INSCR||cpageParam())return;const R=AGR();const pl=R===RIVERS[1]&&(v.type!=='mdept'||ui.barK==='planning5');
  /* Dans le Planning, « Mon service » garde la barre des autres pages */
  if(pl&&v.type==='mdept'&&!m.querySelector('.rivers'))riverBar();
  /* Les pages de la barre n'ont pas de flèche quand on y arrive par la barre */
  if(R&&!ui.stack.length&&(pl||R===RIVERS[0])&&(v.type!=='mdept'||!v.k))top.querySelectorAll(':scope>.hb').forEach(x=>x.remove());
  if(v&&v.type==='cond'){const n=top.querySelector('.calnav');if(n){const w=n.parentElement;const r=m.querySelector(':scope>.rivers');n.classList.add('agcn');const d=n.querySelectorAll('button')[1],b=n.querySelector('b');if(d&&b&&d.dataset.k)b.textContent=agUp(fmtL(addD(d.dataset.k,-7)));if(r)r.after(n);else m.prepend(n);if(!w.children.length)w.remove()}}
 }catch(e){console.warn('haut',e)}}}

/* Une seule tête de page : la flèche, le nom du lieu au centre, ma photo ; dessous le titre, toujours à la même hauteur ;
   puis une phrase s'il y en a une. Une phrase n'est jamais mise à la place du nom du lieu. */
function agTop(){const v=ui.view,top=document.getElementById('top');if(!top)return;const h=top.querySelector('h1'),s=top.querySelector('.sub');
 if(!h||!s||FICHE||INSCR||cpageParam()||ui.mode==='dim'||!v&&ui.tab==='jour'||top.matches('.dsevtop,.n2mt')){top.classList.remove('aghd');return}
 let t=s.textContent.trim();if(t&&norm(t)!==norm(S.profile.eglise||'')&&(!v||t.length>26||/ · /.test(t))){if(![...top.querySelectorAll('.dsvz')].some(x=>!x.classList.contains('dshide')))h.insertAdjacentHTML('afterend',`<div class="dsvz">${esc(agUp(t))}</div>`);t=''}
 if(!t||norm(t)===norm(h.textContent))t=S.profile.eglise||'';s.textContent=t;top.classList.add('aghd');
 /* Le nom reste au centre et ne passe jamais sous un bouton : sans flèche, le premier bouton propre à la page prend la place de la flèche */
 s.style.left=s.style.right=s.style.marginRight='';s.classList.remove('aglf');
 if(innerWidth<1000){const vis=()=>[...top.querySelectorAll('.row>.row2>button')].filter(x=>x.offsetParent&&!x.matches('.agl')),R=vis();if(!top.querySelector('.hb,.agl')&&R.length>1&&R[0].matches('.bell:not([data-lb])')){R[0].classList.add('agl');top.append(R[0])}const w=top.getBoundingClientRect(),B=vis();if(B.length){const r=Math.max(72,Math.round(w.right-Math.min(...B.map(x=>x.getBoundingClientRect().left))+8));if(r>72){s.style.right=r+'px';/* Sans flèche, le nom suit la page : c'est sa marge qui le retient avant les boutons */if(!top.querySelector(':scope>.hb'))s.style.marginRight=Math.max(0,r-Math.round(parseFloat(getComputedStyle(top).paddingRight)||0))+'px';s.classList.add('aglf')}}}
 /* Avec une barre d'onglets juste dessous, pas de phrase : les onglets restent à la même hauteur */
 if(innerWidth<1000&&document.querySelector('#main>.rivers:not(.n2off)')){top.querySelectorAll('.dsvz').forEach(x=>x.classList.add('dshide'));const q=v&&v.type==='prog'&&document.querySelector('#dsEvL>.dsital');if(q)q.remove()}
 agNet(v);
 if(v&&v.type==='dsRang'){const b=document.querySelector('#main>.ouba'),n=document.querySelector('#main .dspwrap>.n2tabs');if(b&&n)n.after(b)}}
/* Les mêmes soins partout : pas de « 0 » affiché, les outils de réglage après ce qu'on vient lire */
function agNet(v){const m=document.getElementById('main');if(!m)return;m.querySelectorAll('h2>.small').forEach(x=>{if(x.textContent.trim()==='0')x.remove()});
 if(v&&v.type==='cpage'&&!v.edit){const t=m.querySelector('[data-a=cpAs]'),c=t&&t.closest('section.card'),n=c&&c.nextElementSibling;if(n&&n.matches('section')){c.classList.add('agvc');n.after(c)}}
 const on=m.querySelector('.seg>.on');if(on&&innerWidth<1000&&on.parentElement.scrollWidth>on.parentElement.clientWidth)on.parentElement.scrollLeft=Math.max(0,on.offsetLeft-40)}
{const f=render;render=function(){const r=f.apply(this,arguments);try{agTop()}catch(e){console.warn('tête',e)}return r}}

/* ---------- Ranger mon Accueil, aussi au téléphone ---------- */
const AHS=[['ecr','Écrire et mes notes',''],['une','Pour vous aujourd’hui','ce qui attend une réponse'],['pri','Demander la prière',''],['jour','Ma journée','la semaine et les rendez-vous'],['bas','Mes espaces et raccourcis','']];
const ahP=()=>S.profile.ah||(S.profile.ah={});
const ahL=()=>{const O=(S.profile.ah||{}).ord||[];const i=x=>{const n=O.indexOf(x[0]);return n<0?x[0]==='ecr'?-1:50:n};return AHS.map((x,n)=>[x,n]).sort((a,b)=>i(a[0])-i(b[0])||a[1]-b[1]).map(x=>x[0])};
function ahPut(){const j=document.querySelector('#dsJr.n2j');if(!j||innerWidth>=1000)return;const E=S.profile.ah||{};if(!E.ord&&!(E.off||[]).length)return;const N={ecr:j.querySelector('.ecrw'),une:j.querySelector('#dsToday'),pri:j.querySelector('.pracc'),jour:j.querySelector('.n2b'),bas:j.querySelector('.n2bas')};
 ahL().forEach(([k])=>{const n=N[k];if(!n)return;if((E.off||[]).includes(k))n.remove();else j.append(n)});const a=j.querySelector('.n2a');if(a&&!a.children.length)a.remove()}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(ui.view||ui.tab!=='jour')return;ahPut();const j=document.querySelector('#dsJr.n2j');if(j&&innerWidth<1000&&!j.querySelector('.ahrg'))j.insertAdjacentHTML('beforeend','<button class="dslk ahrg" data-a="dsRang" data-k="acc">Ranger mon Accueil</button>')}catch(e){console.warn('ah',e)}}}
{const f=dsRang;dsRang=function(){const a=ui.view.k==='acc';if(!a){const h=f();return innerWidth>=1000?h:h.replace('<div class="n2tabs">','<div class="n2tabs ah3"><button data-a="dsRangT" data-k="acc">Mon Accueil</button>')}
 dsTitle('Accueil','Mon Accueil','ce que je vois, et dans quel ordre');const E=S.profile.ah||{},off=E.off||[],L=ahL();
 return `<div class="dspwrap"><div class="n2tabs ah3"><button class="on" data-a="dsRangT" data-k="acc">Mon Accueil</button><button data-a="dsRangT" data-k="esp">Mes espaces</button><button data-a="dsRangT" data-k="rac">Mes raccourcis</button></div>${L.map(([k,l,s],i)=>{const on=!off.includes(k);return `<div class="n2opt"><button class="n2ck ${on?'on':''}" aria-pressed="${on}" data-a="ahTg" data-k="${k}"><i>${on?N2('<path d="M5 12.5l4.5 4.5L19 7"/>',15):''}</i><span>${l}${s?` <small>${s}</small>`:''}</span></button>${i?`<button class="n2ib" data-a="ahUp" data-k="${k}" aria-label="Monter ${l}">${N2(N2I.up,20)}</button>`:'<span class="n2ib"></span>'}${i<L.length-1?`<button class="n2ib" data-a="ahUp" data-d="1" data-k="${k}" aria-label="Descendre ${l}">${N2(CRI.bas,20)}</button>`:'<span class="n2ib"></span>'}</div>`}).join('')}</div>`}}
A.ahTg=el=>{const E=ahP(),L=E.off||(E.off=[]),i=L.indexOf(el.dataset.k);if(i>=0)L.splice(i,1);else L.push(el.dataset.k);save();render()};
A.ahUp=el=>{const L=ahL().map(x=>x[0]),i=L.indexOf(el.dataset.k),j=i+(el.dataset.d?1:-1);if(i>=0&&L[j]){[L[j],L[i]]=[L[i],L[j]];ahP().ord=L;save();const y=scrollY;render();scrollTo(0,y);const q=`[data-a=ahUp][data-k="${el.dataset.k}"]`,b=document.querySelector(q+(el.dataset.d?'[data-d]':':not([data-d])'))||document.querySelector(q);if(b)b.focus({preventScroll:true})}};

/* ---------- Un seul menu, quel que soit l'espace ouvert ---------- */
/* Les entrées choisies dépendaient de la casquette de l'espace : dans Administration, « Sermons » ou « Carnet » disparaissaient.
   Le menu se lit toujours avec la casquette de la personne, et ses entrées y ramènent. */
const barMe=f=>{const h=ui.homeR&&ui.homeR[0];if(!h||h===ui.role)return f();const r=ui.role,s=ui.space;ui.role=h;ui.space=ui.homeR[1];try{return f()}finally{ui.role=r;ui.space=s}};
{const f=barItems;barItems=function(){return barMe(f)}}
{const f=pinList;pinList=function(){return barMe(f)}}
{const f=A.tab;A.tab=function(el){if(ui.homeR&&el&&el.closest&&el.closest('nav.tabs')){[ui.role,ui.space]=ui.homeR;ui.homeR=null;ui.mode=null}return f.apply(this,arguments)}}
