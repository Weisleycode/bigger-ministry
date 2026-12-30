/* ==========================================================================
   Mon ministère, en quatre lieux (28 déc. 2026).
   Comme dans une ville : Aujourd'hui (la mairie : ce qui compte, et les panneaux vers chaque lieu, 94), Mes révélations (là où j'écris :
   notes, révélations, prédications), Former (cours, ceux que je forme, ce que je confie), Prendre soin (personnes, rencontres, carnet).
   Les déplacements et le budget ont leur propre page. Les clés « recevoir » et « transmettre » restent celles d'avant.
   Un espace ne montre que ce qui le concerne ; l'Accueil rassemble. Le carnet et les prédications
   ouverts d'ici gardent une flèche qui ramène au même onglet.
   ========================================================================== */
const MIT=[['jour','Aujourd’hui'],['recevoir','Mes révélations'],['transmettre','Former'],['soin','Prendre soin']];
function miIci(v){return !!v&&v.type==='dsEsp'&&v.k!=='moi'&&v.r==='pasteur'&&!v.sec&&ui.role==='pasteur'} /* déclarée ainsi : le premier affichage a lieu avant la lecture de ce fichier */
const miIni=n=>String(n).split(/\s+/).map(x=>x[0]||'').join('').slice(0,2).toUpperCase();
const miSer=()=>(S.sermons||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));
const miNext=()=>miSer().filter(s=>!s.preached&&s.date>=T()).pop()||null;
/* Les rendez-vous à venir. Ce qui touche à ma santé n'est pas du ministère : il reste dans mon agenda */
function miRdv(){const t=T(),now=mzT();return (S.rdv||[]).filter(r=>r.cat!=='san'&&r.w!=='vie'&&!/annul|fait|refus|eu lieu/.test(r.status||'')&&(r.date>t||r.date===t&&(!r.time||r.time>=now))).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))}
function miGens(){try{const {wk,list}=weekly();return list.map(it=>({it,p:person(it.id),st:stateOf(it,wk)})).filter(x=>x.p&&x.st==='à faire')}catch(e){return []}}
const miWhy=x=>x.it.why[0]||'à appeler';
/* La case qui défile : une rencontre, un message, une personne. Jamais autre chose que le ministère */
function miFil(){const g=dsGr('r:pasteur','sea'),r=miRdv()[0],s=miNext(),p=miGens()[0],L=[];
 if(r)L.push(erHero(g,erDay(r.date)+(r.time?' · '+hm(r.time):''),r.title||r.name||'Rendez-vous',[r.lieu,r.avec].filter(Boolean).join(' · '),`data-a="openRdv" data-id="${esc(r.id)}"`,r.date===T()));
 if(s)L.push(erHero('dawn','Mon prochain message',s.title||'Titre à trouver',fmtL(s.date),`data-a="openSermon" data-id="${esc(s.id)}"`));
 if(p)L.push(erHero('green','Prendre des nouvelles',p.p.name,miWhy(p),`data-a="oubli" data-id="${esc(p.p.id)}"`));
 if(!L.length)return erHero(g,'Mon ministère','Rien ne presse','Un temps pour prier, préparer, ou prendre des nouvelles de quelqu’un.');
 return L.length===1?L[0]:`<div class="mifil" tabindex="0" role="group" aria-label="Ce qui compte dans mon ministère">${L.join('')}</div>`}
function miLieux(){return ''} /* les panneaux, 94 */
function miJour(at){const K=tkOn(T()).filter(miDans),D=day();
 return `${miFil()}${miLieux()}${at}<div class="ercs">${csC({c:'erg',i:'hand',k:'g',t:'À faire',b:K.slice(0,3).map(tkRow).join('')||csNo('Rien à faire aujourd’hui.'),f:csL(K.length>3?'Tout voir':'Ma liste','data-a="openMod" data-k="actions"')})}
 ${csC({c:'erg',i:'sun',k:'y',t:'Rendre grâce aujourd’hui',b:`<label class="milb" for="mi_gr">Ce que le Seigneur a fait, même petit.</label><textarea id="mi_gr" class="migr" data-f="day:victory" rows="2" placeholder="Merci Seigneur pour…">${esc(D.victory)}</textarea><p class="prs">Visible de vous seul. Vous le retrouvez dans votre bilan de la semaine.</p>`,f:csL('Ma semaine','data-a="mode" data-k="dim"')})}</div>`}
/* Ce qui attend une réponse, puis le dernier message partagé : on le lit ici, sans changer de page */
function miPart(){try{const M=dpMine(),R=M.flatMap(s=>dpTodo(s).map(r=>({s,r}))).sort((a,b)=>b.r.at-a.r.at).slice(0,2),d=M[0];return R.map(({s,r})=>csLn(`data-a="dpOpen" data-id="${esc(s.id)}" data-t="rep"`,dpNm(r),((DPR.find(x=>x[0]===r.k)||[])[1]||'une réponse')+', à accueillir')).join('')+(d?csLn(`data-a="dpOpen" data-id="${esc(d.id)}"`,d.title||'Sans titre',dpEtat(d)):'')}catch(e){return ''}}
function miRecevoir(){const pt=miPart(),NN=(S.notes||[]),rg=NN.filter(n=>!nwOf(n)).length,N=NN.filter(n=>nwOf(n)==='min').slice().sort((a,b)=>String(b.updated).localeCompare(String(a.updated))).slice(0,3),R=(S.revel||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2);
 const s=miNext(),L=[...(s?[s]:[]),...miSer().filter(x=>x!==s)].slice(0,3),et=x=>x.share&&x.share.on&&x.share.aud?dpEtat(x):x.preached?'prêché, gardé pour moi':'en préparation';
 return `<button class="n2btn nv prgo" data-a="newNote">Écrire ce que je reçois</button><div class="ercs">${csC({c:'erg',i:'pen',k:'v',t:'Mes notes de ministère',b:N.map(nzV).map(n=>csLn(`data-a="openNote" data-id="${esc(n.id)}"`,n.title||'Sans titre',firstLine(n)||dayLbl(n.updated))).join('')||csNo('Une parole, une pensée, une idée de message : écrivez-la avant qu’elle ne s’envole.'),f:csL('Toutes mes notes de ministère','data-a="miVa" data-k="notes" data-w="min"')+(rg?csL(rg>1?rg+' notes à ranger':'Une note à ranger','data-a="miVa" data-k="notes" data-w="sais"'):'')})}
 ${csC({c:'erg',i:'star',k:'y',t:'Ce que le Seigneur m’a montré',b:R.map(v=>v.x?csLn(`data-a="nzRev" data-id="${esc(v.id)}"`,'Fermé à clé',v.ref):csLn(`data-a="goRef" data-k="${esc(v.ref)}"`,v.text.length>90?v.text.slice(0,88)+'…':v.text,v.ref)).join('')||csNo('Dans la Bible, touchez un verset, puis « Noter ».'),f:csL('Ce que j’ai gardé dans la Bible','data-a="bbGd"')+csL('Ouvrir la Bible','data-a="miBi"')})}
 ${csC({c:'erg',i:'pen',k:'b',t:'Mes prédications',r:'<button class="n2pl" data-a="newSermon">Nouvelle</button>',b:L.map(x=>csLn(`data-a="openSermon" data-id="${esc(x.id)}"`,x.title||'Sans titre',fmtS(x.date)+' · '+et(x))).join('')||csNo('Vos messages se rangeront ici.'),f:csL('Toutes mes prédications','data-a="miVa" data-k="sermons"')+csL('Les messages prêchés à l’église','data-a="miVa" data-k="eglise"')})}
 ${csC({c:'erg',i:'msg',k:'r',t:'Mes messages partagés',b:pt||csNo('Un résumé de votre message, envoyé par un lien après le culte. Les réponses reviennent ici.'),f:csL('Voir mes partages','data-a="miVa" data-k="partage"')})}</div>`}
function miTransmettre(){let B=[],R=[],c=null;try{B=crBr().slice().sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,3);R=crARelire().slice(0,2);c=crReprend()}catch(e){}
 return `<div class="ercs">${csC({c:'erg',i:'sun',k:'b',t:'Je me forme',b:c?csLn(`data-a="crL" data-id="${esc(c.id)}" data-l="${esc(crSuite(c).i)}"`,c.t,'la suite : '+crSuite(c).t):csNo('Aucun cours commencé.'),f:csL('Choisir un cours','data-a="crs"')})}
 ${csC({c:'erg',i:'star',k:'b',t:'Les cours que je donne',r:'<button class="n2pl" data-a="crNew">Nouveau</button>',b:R.map(p=>csLn(`data-a="crP" data-id="${esc(p.id)}" data-rl="1"`,p.t||'Un cours','à relire, de '+p.by)).join('')+B.map(b=>csLn(`data-a="crE" data-id="${esc(b.id)}"`,b.t||'Sans titre',crEtat(b))).join('')||csNo('Un titre, une leçon, un son : on peut commencer petit.'),f:crBr().length>3?csL('Mes autres cours','data-a="crs"'):''})}</div>`}
function miSoin(tx){const P=miGens().slice(0,5),V=miRdv().slice(0,3),n=(S.people||[]).length;
 return `<div class="ercs">${csC({c:'erg',i:'heart',k:'r',t:'Ceux qui ont besoin de moi',b:P.map(x=>`<button class="csln erp" data-a="oubli" data-id="${esc(x.p.id)}"><i class="era">${esc(miIni(x.p.name))}</i><span>${esc(x.p.name)}<small>${esc(miWhy(x))}</small></span><u>→</u></button>`).join('')||csNo(n?'Tout le monde a eu de vos nouvelles cette semaine.':'Votre carnet est encore vide. Ajoutez la première personne qui vous est confiée : l’application vous rappellera de prendre de ses nouvelles.'),f:n?'':csL('Ajouter une personne','data-a="miVa" data-k="carnet"')})}
 ${csC({c:'erg',i:'cal',k:'b',t:'Mes rencontres',b:V.map(r=>csLn(`data-a="openRdv" data-id="${esc(r.id)}"`,r.title||r.name||'Rendez-vous',[erDay(r.date),r.lieu].filter(Boolean).join(' · '),r.time?hm(r.time):'')).join('')||csNo('Aucune rencontre prévue.'),f:csL('Tous mes rendez-vous','data-a="openMod" data-k="rdv"')})}
 ${csC({c:'erg',i:'who',k:'g',t:'Carnet du berger',b:csLn('data-a="miVa" data-k="carnet"',n>1?'Les '+n+' personnes qui me sont confiées':n?'La personne qui m’est confiée':'Ouvrir mon carnet','leur histoire, leurs demandes, mes visites')+csLn('data-a="openMod" data-k="dates"','Dates à ne pas manquer',tx||'anniversaires et dates qui comptent')})}</div>`}
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);if(!miIci(v)||ui.mode==='sem'||ui.mode==='dim')return;try{const box=document.querySelector('#main>.n2in1');if(!box)return;
 let at=box.querySelector('.era0');
 /* Ce que l'Accueil annonce (« Voir ») garde toujours sa ligne ici, même quand l'ancien écran en faisait une simple tuile */
 {const pl=[...box.querySelectorAll('[data-ck]')].filter(b=>!b.closest('.era0')&&DS_TODAY.some(x=>x[0]===b.dataset.ck)).map(b=>csLn(Object.entries(b.dataset).map(([k,x])=>`data-${k}="${esc(x)}"`).join(' '),DS_TODAY.find(x=>x[0]===b.dataset.ck)[1])).join('');
  if(pl&&at)at.querySelector('.csb').insertAdjacentHTML('afterbegin',pl);else if(pl){const t=document.createElement('div');t.innerHTML=csC({c:'era0',i:'sun',k:'y',t:'Ce qui attend',b:pl});at=t.firstElementChild}}
 const d=box.querySelector('.ert[data-k="dates"] small'),k=MIT.some(x=>x[0]===ui.minT)?ui.minT:'jour';ui.minT=k;const w=at?at.outerHTML:'',tx=d?d.textContent:'';
 box.innerHTML=`<div class="n2tabs mitb" role="group" aria-label="Mon ministère">${MIT.map(([a,b])=>`<button class="${a===k?'on':''}" aria-pressed="${a===k}" data-a="miT" data-k="${a}">${b}</button>`).join('')}</div>${k==='jour'?miJour(w):k==='recevoir'?miRecevoir():k==='transmettre'?miTransmettre():miSoin(tx)}`;
 box.classList.add('erbx','mibx');document.querySelectorAll('#top .seg').forEach(x=>x.classList.add('dshide'))}catch(e){console.warn('ministère',e)}}}
/* « Voir » depuis l'Accueil : la ligne cherchée est dans Aujourd'hui, dépliée */
{const f=A.dsGo;A.dsGo=function(){ui.minT='jour';ui.erM=1;return f.apply(this,arguments)}}
A.miT=el=>{ui.minT=el.dataset.k;render();scrollTo(0,0)};
/* Le carnet, les prédications et les notes s'ouvrent dans l'espace : la flèche y ramène */
A.miVa=el=>{const k=el.dataset.k,moi=ui.space==='moi';pushNav();ui.minB=moi?'Mon parcours':'Mon ministère';if(miMin()){ui.role='pasteur';ui.space='service'}ui.nw=el.dataset.w||'';ui.modal=null;ui.view=null;if(k==='carnet')ui.tab='carnet';else{ui.tab='sermons';ui.stab=k}render();scrollTo(0,0)};
{const f=go;go=function(){ui.minB=0;ui.nw='';return f.apply(this,arguments)}}
{const f=postRender;postRender=function(){f.apply(this,arguments);if(!ui.minB||ui.view||!['carnet','sermons'].includes(ui.tab)||!ui.stack.length)return;const top=document.getElementById('top'),s=top.querySelector('.sub');if(s)s.textContent=ui.minB;if(!top.querySelector('.hb'))top.insertAdjacentHTML('afterbegin','<button class="hb" data-a="back" aria-label="Revenir à l’espace">‹ Retour</button>')}}

/* ---------- Mon ministère ou ma vie ----------
   w = 'min' ou 'vie' sur une note, une tâche, un rendez-vous. Sans choix : une note attend d'être rangée et ne paraît pas
   dans le ministère ; une tâche ou un rendez-vous paraît sur l'Accueil et dans le ministère, et Mon parcours invite à le ranger :
   la vie personnelle ne montre que ce qu'on y a mis.
   Ce choix ne sert qu'à la personne : il ne part ni à l'église, ni à un assistant. */
function miMin(){return !isAsst()&&(ui.role==='pasteur'||!!(ME&&ME.roles&&ME.roles.includes('pasteur')))}
function miCtx(){if(!miMin())return '';if(ui.space==='moi')return 'vie';return ui.role==='pasteur'&&(miIci(ui.inEsp)||ui.view&&(miIci(ui.view)||ui.view.type==='mod'))?'min':''}
function miDans(a){const c=miCtx();return !c||(c==='vie'?a.w==='vie':a.w!=='vie')}
const nwOf=n=>n.w||(n.sermonId?'min':'');
const MIW=[['min','Mon ministère'],['vie','Ma vie'],['','Je ne sais pas encore']];
/* Ranger n'est pas partager : le texte ne promet « vous seul » que pour une note */
const miTx=(t,w)=>w==='min'?'Rangé dans Mon ministère.':w==='vie'?'Rangé dans Mon parcours. Rien n’en paraît dans l’espace Ministère.':t==='note'?'Pas encore rangé.':'Pas encore rangé : visible sur l’Accueil et dans Mon ministère.';
const miCh=(t,id,w,L)=>`<div class="miw" role="group" aria-label="C’est pour"><b>C’est pour…</b><div class="gmrx">${L.map(([k,l])=>`<button class="${w===k?'on':''}" aria-pressed="${w===k}" data-a="miW" data-t="${t}" data-id="${esc(id)}" data-k="${k}">${l}</button>`).join('')}</div><p class="prs">${miTx(t,w)}${t==='note'?' Vous seul lisez cette note.':t==='rdv'?' Cela ne change pas qui le voit.':''}</p></div>`;
A.miW=el=>{const {t,id,k}=el.dataset;if(t==='tk'){tkKeep(M=>{M.w=k});return}const o=(t==='note'?S.notes:S.rdv).find(x=>x.id===id);if(!o)return;if(k)o.w=k;else o.w='';save();if(t==='rdv'){render();modal();return}const y=scrollY;render();scrollTo(0,y)};
/* Une note liée à un sermon est du ministère tant qu'on ne dit pas autre chose */
{const f=vNote;vNote=function(n){const h=f(n);if(!miMin())return h;const i=h.indexOf('<section class="card"><label class="f" style="margin-top:0">Dossier');return i<0?h:h.slice(0,i)+`<section class="card">${miCh('note',n.id,nwOf(n),MIW)}</section>`+h.slice(i)}}
{const f=A.newNote;A.newNote=function(el){const I=new Set(S.notes.map(n=>n.id)),w=ui.nw;const r=f.apply(this,arguments);const n=S.notes.find(x=>!I.has(x.id));if(n&&(w==='vie'||w==='min')){n.w=w;save();render()}return r}}
/* La liste des notes, par lieu : les dossiers restent dans « Toutes » */
const NWF=[['','Toutes'],['min','Ministère'],['vie','Ma vie'],['sais','À ranger']];
A.nwF=el=>{ui.nw=el.dataset.k;ui.folder='';render()};
{const f=vNotes;vNotes=function(){let h=f();if(!miMin())return h;const w=ui.nw||'',c=`<div class="gmrx minw" role="group" aria-label="Quelles notes">${NWF.map(([k,l])=>`<button class="${w===k?'on':''}" aria-pressed="${w===k}" data-a="nwF" data-k="${k}">${l}</button>`).join('')}</div>`;
 if(!w||ui.q.notes)return c+h;const L=S.notes.filter(n=>(nwOf(n)||'sais')===w).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
 const vide={min:'Aucune note de ministère pour le moment.',vie:'Aucune note personnelle. Un projet, une formation, un travail, une personne à aider : écrivez ce que vous recevez.',sais:'Tout est rangé.'}[w];
 return c+`<section class="card" data-noclip="1">${L.map(n=>nRow(n)).join('')||`<div class="muted">${vide}</div>`}<button style="width:100%;margin-top:12px" data-a="newNote">+ Note</button></section>`}}
/* Une tâche : le choix est dans sa fenêtre, déjà fait quand on vient d'un espace */
/* Choisi avant le premier affichage : redessiner la fenêtre ensuite effacerait le brouillon retrouvé */
{const f=tkM;tkM=function(a,m){if(m&&m.w===undefined)m.w=a?a.w||'':miCtx();return f.apply(this,arguments)}}
{const f=tkSheet;tkSheet=function(M){const h=f(M);return miMin()?h.replace('<div class="gmt">Importance</div>',miCh('tk','',M.w||'',MIW)+'<div class="gmt">Importance</div>'):h}}
{const f=A.tkOk;A.tkOk=function(){const M=ui.modal,w=M&&M.w,I=new Set((S.actions||[]).map(a=>a.id));const r=f.apply(this,arguments);if(ui.modal||!M||!miMin())return r;const a=S.actions.find(x=>M.id?x.id===M.id:!I.has(x.id));if(a&&(a.w||'')!==(w||'')){a.w=w||'';save();const y=scrollY;render();scrollTo(0,y)}return r}}
/* Un rendez-vous */
{const f=modal0;modal0=function(){f.apply(this,arguments);const M=ui.modal;if(!M||M.type!=='rdv'||!miMin())return;const s=document.querySelector('#modal .sheet'),r=S.rdv.find(x=>x.id===M.id);if(!s||!r||s.querySelector('.miw'))return;const b=s.querySelector('.ocln')||[...s.querySelectorAll('.row2')].pop();if(b)b.insertAdjacentHTML('beforebegin',miCh('rdv',r.id,r.w||'',MIW))}}
/* Mon parcours : la partie personnelle a sa porte */
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);if(!v||v.type!=='dsEsp'||v.k!=='moi'||v.sec||!miMin())return;const g=document.querySelector('#main .ergr');if(!g||g.querySelector('[data-a=miVa]'))return;const n=S.notes.filter(x=>nwOf(x)==='vie').length;g.insertAdjacentHTML('afterbegin',erTile('data-a="miVa" data-k="notes" data-w="vie"','Mes notes personnelles',n?(n>1?n+' notes':'une note')+', pour vous seul':'projets, formation, travail'))}}
/* Depuis Mon parcours, les notes viennent seules : ni prédications, ni messages de l'église au-dessus */
{const f=segS;segS=function(){return ui.minB==='Mon parcours'||miMin()&&!isAsst()?'':f()}}
