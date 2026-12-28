/* ==========================================================================
   Mon ministère, en quatre lieux (28 déc. 2026).
   Aujourd'hui (ce qui compte ce jour), Recevoir (notes, révélations, cours suivis),
   Transmettre (prédications, cours que je donne), Prendre soin (personnes, rencontres, carnet).
   Un espace ne montre que ce qui le concerne ; l'Accueil rassemble. Le carnet et les prédications
   ouverts d'ici gardent une flèche qui ramène au même onglet.
   ========================================================================== */
const MIT=[['jour','Aujourd’hui'],['recevoir','Recevoir'],['transmettre','Transmettre'],['soin','Prendre soin']];
const miIci=v=>!!v&&v.type==='dsEsp'&&v.k!=='moi'&&v.r==='pasteur'&&!v.sec&&ui.role==='pasteur';
const miIni=n=>String(n).split(/\s+/).map(x=>x[0]||'').join('').slice(0,2).toUpperCase();
const miSer=()=>(S.sermons||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));
const miNext=()=>miSer().filter(s=>!s.preached&&s.date>=T()).pop()||null;
/* Les rendez-vous à venir. Ce qui touche à ma santé n'est pas du ministère : il reste dans mon agenda */
function miRdv(){const t=T(),now=mzT();return (S.rdv||[]).filter(r=>r.cat!=='san'&&!/annul|fait|refus|eu lieu/.test(r.status||'')&&(r.date>t||r.date===t&&(!r.time||r.time>=now))).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))}
function miGens(){try{const {wk,list}=weekly();return list.map(it=>({it,p:person(it.id),st:stateOf(it,wk)})).filter(x=>x.p&&x.st==='à faire')}catch(e){return []}}
const miWhy=x=>x.it.why[0]||'à appeler';
/* La case qui défile : une rencontre, un message, une personne. Jamais autre chose que le ministère */
function miFil(){const g=dsGr('r:pasteur','sea'),r=miRdv()[0],s=miNext(),p=miGens()[0],L=[];
 if(r)L.push(erHero(g,erDay(r.date)+(r.time?' · '+hm(r.time):''),r.title||r.name||'Rendez-vous',[r.lieu,r.avec].filter(Boolean).join(' · '),`data-a="openRdv" data-id="${esc(r.id)}"`,r.date===T()));
 if(s)L.push(erHero('dawn','Mon prochain message',s.title||'Titre à trouver',fmtL(s.date),`data-a="openSermon" data-id="${esc(s.id)}"`));
 if(p)L.push(erHero('green','Prendre des nouvelles',p.p.name,miWhy(p),`data-a="oubli" data-id="${esc(p.p.id)}"`));
 if(!L.length)return erHero(g,'Mon ministère','Rien ne presse','Un temps pour prier, préparer, ou prendre des nouvelles de quelqu’un.');
 return L.length===1?L[0]:`<div class="mifil" tabindex="0" role="group" aria-label="Ce qui compte dans mon ministère">${L.join('')}</div>`}
function miJour(at){const K=tkOn(T()),D=day();
 return `${miFil()}${at}<div class="ercs">${csC({c:'erg',i:'hand',k:'g',t:'À faire',b:K.slice(0,3).map(tkRow).join('')||csNo('Rien à faire aujourd’hui.'),f:csL(K.length>3?'Tout voir':'Ma liste','data-a="openMod" data-k="actions"')})}
 ${csC({c:'erg',i:'sun',k:'y',t:'Rendre grâce aujourd’hui',b:`<label class="milb" for="mi_gr">Ce que le Seigneur a fait, même petit.</label><textarea id="mi_gr" class="migr" data-f="day:victory" rows="2" placeholder="Merci Seigneur pour…">${esc(D.victory)}</textarea><p class="prs">Visible de vous seul. Vous le retrouvez dans votre bilan de la semaine.</p>`,f:csL('Ma semaine','data-a="mode" data-k="dim"')})}</div>`}
function miRecevoir(){const N=(S.notes||[]).slice().sort((a,b)=>String(b.updated).localeCompare(String(a.updated))).slice(0,3),R=(S.revel||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2);let c=null;try{c=crReprend()}catch(e){}
 return `<button class="n2btn nv prgo" data-a="newNote">Écrire ce que je reçois</button><div class="ercs">${csC({c:'erg',i:'pen',k:'v',t:'Mes notes',b:N.map(n=>csLn(`data-a="openNote" data-id="${esc(n.id)}"`,n.title||'Sans titre',firstLine(n)||dayLbl(n.updated))).join('')||csNo('Une parole, une pensée, une idée de message : écrivez-la avant qu’elle ne s’envole.'),f:csL('Toutes mes notes','data-a="miVa" data-k="notes"')})}
 ${csC({c:'erg',i:'star',k:'y',t:'Ce que le Seigneur m’a montré',b:R.map(v=>csLn(`data-a="goRef" data-k="${esc(v.ref)}"`,v.text.length>90?v.text.slice(0,88)+'…':v.text,v.ref)).join('')||csNo('Dans la Bible, touchez « + Ma révélation » sous un passage.'),f:csL('Ouvrir la Bible','data-a="tab" data-k="bible"')})}
 ${csC({c:'erg',i:'sun',k:'b',t:'Je me forme',b:c?csLn(`data-a="crL" data-id="${esc(c.id)}" data-l="${esc(crSuite(c).i)}"`,c.t,'la suite : '+crSuite(c).t):csNo('Aucun cours commencé.'),f:csL('Tous les cours','data-a="crs"')})}</div>`}
function miTransmettre(){const s=miNext(),L=miSer().filter(x=>x!==s).slice(0,3);let B=[],R=[];try{B=crBr().slice().sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,3);R=crARelire().slice(0,2)}catch(e){}
 const et=x=>x.share&&x.share.on&&x.share.aud?dpEtat(x):x.preached?'prêché, gardé pour moi':'en préparation';
 return `${s?erHero('dawn','Mon prochain message',s.title||'Titre à trouver',fmtL(s.date)+(s.refs?' · '+s.refs:''),`data-a="openSermon" data-id="${esc(s.id)}"`):erHero('dawn','Mon prochain message','Commencer un message','Un titre, un passage : le reste viendra dans la prière.','data-a="newSermon"')}<div class="ercs">${csC({c:'erg',i:'pen',k:'v',t:'Mes prédications',r:'<button class="n2pl" data-a="newSermon">Nouvelle</button>',b:L.map(x=>csLn(`data-a="openSermon" data-id="${esc(x.id)}"`,x.title||'Sans titre',fmtS(x.date)+' · '+et(x))).join('')||csNo('Vos messages se rangeront ici.'),f:csL('Toutes mes prédications','data-a="miVa" data-k="sermons"')})}
 ${csC({c:'erg',i:'star',k:'b',t:'Les cours que je donne',r:'<button class="n2pl" data-a="crNew">Nouveau</button>',b:R.map(p=>csLn(`data-a="crP" data-id="${esc(p.id)}" data-rl="1"`,p.t||'Un cours','à relire, de '+p.by)).join('')+B.map(b=>csLn(`data-a="crE" data-id="${esc(b.id)}"`,b.t||'Sans titre',crEtat(b))).join('')||csNo('Un titre, une leçon, un son : on peut commencer petit.'),f:csL('Tous les cours','data-a="crs"')})}
 ${csC({c:'erg',i:'msg',k:'r',t:'Dimanche partagé',b:csNo('Ce que vous avez partagé, et les réponses reçues.'),f:csL('Voir mes partages','data-a="miVa" data-k="partage"')})}</div>`}
function miSoin(tx){const P=miGens().slice(0,5),V=miRdv().slice(0,3),n=(S.people||[]).length;
 return `<div class="ercs">${csC({c:'erg',i:'heart',k:'r',t:'Ceux qui ont besoin de moi',b:P.map(x=>`<button class="csln erp" data-a="oubli" data-id="${esc(x.p.id)}"><i class="era">${esc(miIni(x.p.name))}</i><span>${esc(x.p.name)}<small>${esc(miWhy(x))}</small></span><u>→</u></button>`).join('')||csNo(n?'Tout le monde a eu de vos nouvelles cette semaine.':'Votre carnet est encore vide. Ajoutez la première personne qui vous est confiée : l’application vous rappellera de prendre de ses nouvelles.'),f:n?'':csL('Ajouter une personne','data-a="miVa" data-k="carnet"')})}
 ${csC({c:'erg',i:'cal',k:'b',t:'Mes rencontres',b:V.map(r=>csLn(`data-a="openRdv" data-id="${esc(r.id)}"`,r.title||r.name||'Rendez-vous',[erDay(r.date),r.lieu].filter(Boolean).join(' · '),r.time?hm(r.time):'')).join('')||csNo('Aucune rencontre prévue.'),f:csL('Tous mes rendez-vous','data-a="openMod" data-k="rdv"')})}
 ${csC({c:'erg',i:'who',k:'g',t:'Carnet du berger',b:csLn('data-a="miVa" data-k="carnet"',n>1?'Les '+n+' personnes qui me sont confiées':n?'La personne qui m’est confiée':'Ouvrir mon carnet','leur histoire, leurs demandes, mes visites')+csLn('data-a="openMod" data-k="dates"','Dates à ne pas manquer',tx||'anniversaires et dates qui comptent')})}</div>`}
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);if(!miIci(v)||ui.mode==='sem'||ui.mode==='dim')return;try{const box=document.querySelector('#main>.n2in1');if(!box)return;
 const at=box.querySelector('.era0'),d=box.querySelector('.ert[data-k="dates"] small'),k=MIT.some(x=>x[0]===ui.minT)?ui.minT:'jour';ui.minT=k;const w=at?at.outerHTML:'',tx=d?d.textContent:'';
 box.innerHTML=`<div class="n2tabs mitb" role="group" aria-label="Mon ministère">${MIT.map(([a,b])=>`<button class="${a===k?'on':''}" aria-pressed="${a===k}" data-a="miT" data-k="${a}">${b}</button>`).join('')}</div>${k==='jour'?miJour(w):k==='recevoir'?miRecevoir():k==='transmettre'?miTransmettre():miSoin(tx)}`;
 box.classList.add('erbx','mibx');document.querySelectorAll('#top .seg').forEach(x=>x.classList.add('dshide'))}catch(e){console.warn('ministère',e)}}}
A.miT=el=>{ui.minT=el.dataset.k;render();scrollTo(0,0)};
/* Le carnet, les prédications et les notes s'ouvrent dans l'espace : la flèche y ramène */
A.miVa=el=>{const k=el.dataset.k;pushNav();ui.minB=1;ui.modal=null;ui.view=null;if(k==='carnet')ui.tab='carnet';else{ui.tab='sermons';ui.stab=k}render();scrollTo(0,0)};
{const f=go;go=function(){ui.minB=0;return f.apply(this,arguments)}}
{const f=postRender;postRender=function(){f.apply(this,arguments);if(!ui.minB||ui.view||!['carnet','sermons'].includes(ui.tab)||!ui.stack.length)return;const top=document.getElementById('top'),s=top.querySelector('.sub');if(s)s.textContent='Mon ministère';if(!top.querySelector('.hb'))top.insertAdjacentHTML('afterbegin','<button class="hb" data-a="back" aria-label="Revenir à mon ministère">‹ Retour</button>')}}
