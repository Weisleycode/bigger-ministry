/* ---------- Mon parcours, en trois lieux ----------
   Le même espace pour chacun, ministre ou non : ma journée, ce que je vis avec Dieu, ma vie dans l'église.
   Rien n'est retiré : les tuiles d'avant sont rangées par lieu, et restent dans la page pour que « Voir » les trouve. */
const MPT=[['jour','Aujourd’hui'],['dieu','Avec Dieu'],['eglise','Dans l’église']];
const MPD=['mpVie','vie','lecture','lect','bible','prier','msg','notes','crs','objectifs','predic','appel'];
/* La Bible, la prière de l'église, mon appel : ils étaient dans « Mon quotidien » */
const mpDieu=()=>erTile('data-a="tab" data-k="bible"','La Bible','lire, chercher, surligner')+erTile('data-a="alerts"','Prier','les sujets de l’église')+erTile('data-a="appel"','Mon appel',apMyC()?'ma consécration':'le confier, en privé');
const mpVerset=()=>{const v=verseOfDay();return erHero('dawn','Verset du jour','«\u00a0'+dsShort(v[1])+'\u00a0»',v[0],'data-a="tab" data-k="bible"')};
const mpCle=b=>b.dataset.a==='alerts'?'prier':b.dataset.a==='appel'?'appel':b.dataset.a==='mpSer'?'msg':['crs','mpVie'].includes(b.dataset.a)?b.dataset.a:b.dataset.a==='mpNotes'?'notes':b.dataset.k||'';
const mpOu=b=>{const k=mpCle(b);return b.dataset.a==='modsAll'?'jour':k==='victoire'?'':MPD.includes(k)?'dieu':'eglise'};
/* Les mercis des jours passés : on les relit sans attendre le bilan */
function mpMerci(){const L=Object.entries(S.days||{}).filter(([d,v])=>d<T()&&v&&String(v.victory||'').trim()).sort((a,b)=>b[0].localeCompare(a[0]));if(!L.length)return '';const V=ui.mpM?L.slice(0,60):L.slice(0,2);
 return `<ul class="mpm" aria-label="Mes mercis passés">${V.map(([d,v])=>`<li><small>${esc(dayLbl(d))}</small>${esc(v.victory)}</li>`).join('')}</ul>${L.length>V.length&&!ui.mpM?'<button class="dslk" data-a="mpM">Relire tous mes mercis</button>':''}`}
A.mpM=()=>{ui.mpM=1;const y=scrollY;render();scrollTo(0,y)};
A.mpT=el=>{ui.mpT=el.dataset.k;ui.mpM=0;render();scrollTo(0,0)};
/* Un ministre ne trouve ici que sa vie : ce qui n'est pas encore rangé reste dans le ministère, et une ligne invite à choisir */
function mpSien(x){if(!miMin())return true;if(['ser','p','slot','mis'].includes(x.src))return false;const o=x.src==='tk'?(S.actions||[]).find(a=>a.id===x.id):(S.rdv||[]).find(r=>r.id===x.id);return !o||o.w==='vie'||!o.w&&o.cat==='san'}
/* Ce qui vient dans ma semaine, sans ce qui est déjà passé */
function mpAg(){const t=T(),n=mzT();return dsAgenda(t,addD(t,7)).filter(x=>mpSien(x)&&(x.d>t||!x.time||x.time>=n))}
function mpReste(){if(!miMin())return [];return [...(S.actions||[]).filter(a=>!a.done&&!a.w).map(a=>['tk',a,a.d?erDay(a.d):'à faire']),...miRdv().filter(r=>!r.w).map(r=>['rdv',r,erDay(r.date)+(r.time?' · '+hm(r.time):'')])]}
function mpJour(liste,sem,une){const V=mpAg().filter(x=>x.src!=='tk'&&!msDouble(x,T())).slice(une?1:0,une?4:3);const K=tkOn(T()).filter(miDans),n=mpReste().length;
 return `<div class="ercs">${csC({c:'erg',i:'hand',k:'g',t:'À faire',b:(K.slice(0,3).map(tkRow).join('')||csNo('Rien à faire aujourd’hui.'))+(n?csLn('data-a="mpRg"',n>1?n+' à ranger':'Une chose à ranger','ministère, ou votre vie ?'):''),f:csL('Ajouter','data-a="tkNew"')+(liste?csL(K.length>3?'Tout voir':'Ma liste','data-a="openMod" data-k="actions"'):'')})}
 ${csC({c:'erg',i:'cal',k:'b',t:'Ma semaine à venir',b:V.map(x=>csLn(dsAct(x),x.title,erDay(x.d)+(x.time?' · '+hm(x.time):''))).join('')||csNo(une?'Rien d’autre de prévu.':'Rien de prévu pour l’instant.'),f:csL('Tout mon agenda','data-a="p5plan"')})}
 ${csC({c:'erg',i:'sun',k:'y',t:'Rendre grâce aujourd’hui',b:`<label class="milb" for="mp_gr">Ce que le Seigneur a fait, même petit.</label><textarea id="mp_gr" class="migr" data-f="day:victory" rows="2" placeholder="Merci Seigneur pour…">${esc(day().victory)}</textarea><p class="prs">Visible de vous seul.</p>${mpMerci()}`,f:sem?csL('Ma semaine','data-a="mode" data-k="dim"'):''})}</div>`}
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);if(!v||v.type!=='dsEsp'||v.k!=='moi'||v.sec||ui.mode==='dim')return;try{const box=document.querySelector('#main>.n2in1'),g=box&&box.querySelector('.ergr');if(!g)return;
 const k=MPT.some(x=>x[0]===ui.mpT)?ui.mpT:'jour',G={};ui.mpT=k;const B=[...g.children],liste=B.some(b=>b.dataset.k==='actions'),sem=!!document.querySelector('#top .seg [data-a=mode][data-k=dim]');
 for(const [x] of MPT){G[x]=document.createElement('div');G[x].className='ergr mpg';G[x].hidden=x!==k}
 B.sort((a,b)=>MPD.indexOf(mpCle(a))-MPD.indexOf(mpCle(b)));B.forEach(b=>{if(b.dataset.k==='actions')return b.remove();const o=mpOu(b);if(o)G[o].append(b);else b.remove()});
 if(!miMin()&&!isAsst()){const D=day(),q=mpN().length;if(!G.dieu.querySelector('[data-k=vie]'))G.dieu.insertAdjacentHTML('afterbegin',erTile('data-a="mpVie"','Ma vie avec Dieu',D.prayer?'Prière notée aujourd’hui':'prier, jeûner, méditer un verset'));
  const c=G.dieu.querySelector('[data-a=crs]'),h=erTile('data-a="mpNotes"','Mes notes personnelles',q?(q>1?q+' notes':'une note')+', pour vous seul':'ce que je reçois, mes projets');if(c)c.insertAdjacentHTML('beforebegin',h);else G.dieu.insertAdjacentHTML('beforeend',h)}
 {const m=G.dieu.querySelector('[data-k=msg]'),v=G.eglise.querySelector('[data-k=versetdujour]');if(v&&!v.dataset.ck)v.remove();
  if(m){m.dataset.a='mpSer';delete m.dataset.k;m.querySelector('b').textContent='Les prédications'}else if(!miMin()&&!isAsst())G.dieu.insertAdjacentHTML('beforeend',erTile('data-a="mpSer"','Les prédications','réécouter, relire'));
  G.dieu.insertAdjacentHTML('beforeend',mpDieu());[...G.dieu.children].sort((a,b)=>MPD.indexOf(mpCle(a))-MPD.indexOf(mpCle(b))).forEach(x=>G.dieu.append(x))}
 if(!isAsst()&&![...G.eglise.children].some(b=>/^Mes demandes/.test(b.textContent.trim())))G.eglise.insertAdjacentHTML('beforeend',erTile('data-a="pri" data-k="mes"','Mes demandes','prière, aide, rendez-vous'));
 const top=[...box.querySelectorAll('.ertop')],t=box.querySelector('.erst');if(t)t.remove();top.forEach(x=>{x.hidden=k!=='jour'});
 box.insertAdjacentHTML('afterbegin',`<div class="n2tabs mitb mptb" role="group" aria-label="Mon parcours">${MPT.map(([a,b])=>`<button class="${a===k?'on':''}" aria-pressed="${a===k}" data-a="mpT" data-k="${a}">${b}</button>`).join('')}</div>`);
 if(k==='jour')box.insertAdjacentHTML('beforeend',mpJour(liste,sem,/dans mon agenda/.test((top[0]||{}).textContent||'')));g.replaceWith(...MPT.map(([x])=>G[x]));if(k==='jour')box.append(G.jour);if(k==='dieu')G.dieu.insertAdjacentHTML('beforebegin',`<div class="ertop er1">${mpVerset()}</div>`);
 box.classList.add('erbx','mibx');document.querySelectorAll('#top .seg').forEach(x=>x.classList.add('dshide'))}catch(e){console.warn('parcours',e)}}}
{const f=A.dsGo;A.dsGo=function(){ui.mpT='jour';return f.apply(this,arguments)}}

/* ---------- À ranger : une chose, deux boutons ---------- */
A.mpRg=()=>{pushNav();ui.modal=null;ui.view={type:'mpRg'};render();scrollTo(0,0)};
A.mpW=el=>{const {t,id,k}=el.dataset,o=(t==='tk'?S.actions:S.rdv).find(x=>x.id===id);if(!o)return;o.w=k;save();const y=scrollY;render();scrollTo(0,y);toast(k==='vie'?'Rangé dans Mon parcours':'Rangé dans Mon ministère')};
function vMpRg(){dsTitle('Mon parcours','À ranger','');const L=mpReste();
 return `<div class="cuw"><p class="prs">Ministère, ou votre vie ? Sans réponse, cela reste sur l’Accueil et dans Mon ministère. Ce choix ne sert qu’à vous.</p>${L.map(([t,o,s])=>`<section class="card"><b>${esc(o.title||o.name||'Rendez-vous')}</b><p class="prs">${esc(s)}</p><div class="gmrx" role="group" aria-label="${esc(o.title||'Rendez-vous')}, c’est pour"><button data-a="mpW" data-t="${t}" data-id="${esc(o.id)}" data-k="min">Mon ministère</button><button data-a="mpW" data-t="${t}" data-id="${esc(o.id)}" data-k="vie">Ma vie</button></div></section>`).join('')||'<section class="card"><p class="prs">Tout est rangé.</p></section>'}</div>`}

/* ---------- Pour celui qui n'est pas ministre : sa vie avec Dieu et ses notes ----------
   Même contenu que chez un ministre. Gardé dans son propre espace (users/{lui}), que personne d'autre ne lit.
   Seules les notes écrites ici paraissent : jamais celles de l'église d'exemple. */
const mpN=()=>(S.notes||[]).filter(n=>n.w==='vie'||n.bx&&!miMin()).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
const mpVa=v=>{pushNav();ui.modal=null;ui.view=v;render();scrollTo(0,0)};
A.mpVie=()=>mpVa({type:'mpVie'});A.mpNotes=()=>mpVa({type:'mpNotes'});A.mpSer=()=>mpVa({type:'mpSer'});A.mpNote=el=>mpVa({type:'mpNote',id:el.dataset.id});
A.mpNew=()=>{const n={id:uid(),title:'',body:'',folder:'',imgs:[],sermonId:'',created:T(),updated:T(),w:'vie'};S.notes.push(n);save();mpVa({type:'mpNote',id:n.id})};
function vMpVie(){dsTitle('Mon parcours','Ma vie avec Dieu','');const D=day(),ws=wkStart(T()),J=[...Array(7)].map((_,i)=>addD(ws,i)),vr=D.verse?lookup(D.verse):null;
 return `<div class="cuw"><section class="card"><h2>Aujourd’hui</h2><div class="row2"><button class="chip ${D.prayer?'on':''}" data-a="togDay" data-k="prayer" aria-pressed="${!!D.prayer}">${D.prayer?'✓ ':''}J’ai prié</button><button class="chip ${D.fast?'on':''}" data-a="togDay" data-k="fast" aria-pressed="${!!D.fast}">${D.fast?'✓ ':''}Je jeûne</button></div>
 <label class="f" for="mp_vs">Le verset que je médite</label><input id="mp_vs" data-f="day:verse" value="${esc(D.verse||'')}" placeholder="Ex. Psaume 23">${vr&&!vr.missing?`<button class="frow" style="border:0;padding:10px 0 0" data-a="goRef" data-k="${esc(vr.label)}"><span class="grow"><div class="scripture clamp" style="font-size:16px">${esc(vtext(vr.label))}</div><div class="ref">${esc(vr.label)} · ouvrir dans la Bible ›</div></span></button>`:''}
 </section><section class="card"><h2>Ce que le Seigneur m’a montré</h2>${rvL().slice(0,2).map(v=>revItem(v)).join('')||'<p class="prs">Une parole, une pensée reçue : écrivez-la ici, avec ou sans verset.</p>'}<button class="n2btn nv prgo" data-a="rvNew">Écrire ce que je reçois</button>${rvL().length?csL('Tout retrouver','data-a="rvs"'):''}</section>
 <section class="card"><h2>Ma semaine</h2><div class="wk" aria-label="Prière cette semaine">${J.map(d=>`<div>${['L','M','M','J','V','S','D'][(pd(d).getDay()+6)%7]}<i class="${S.days[d]?.prayer?'p':''} ${d===T()?'t':''}" title="${fmtS(d)}">${S.days[d]?.fast?'J':''}</i></div>`).join('')}</div><p class="prs">Rond plein : jour de prière. J : jeûne. Ce n’est pas un compte à rendre, seulement un repère pour vous. Visible de vous seul.</p></section></div>`}
function vMpSer(){const h=vMemSermons();dsTitle('Mon parcours','Les prédications','');return `<div class="cuw">${h}</div>`}
function vMpNotes(){dsTitle('Mon parcours','Mes notes personnelles','');const L=mpN();
 return `<div class="cuw"><button class="n2btn nv prgo" data-a="mpNew">Écrire une note</button><section class="card" data-noclip="1">${L.map(n=>nRow(n,!!n.bx).replace('data-a="openNote"','data-a="mpNote"')).join('')||'<p class="prs">Une parole reçue, un projet, une formation, une personne à porter dans la prière : écrivez-le ici.</p>'}</section><p class="prs">Visibles de vous seul.</p></div>`}
/* La même feuille qu'un ministre, sans dossier ni sermon */
function vMpNote(n){const h=vNote(n),i=h.indexOf('<section class="card"><label class="f" style="margin-top:0">Dossier'),j=h.lastIndexOf('<div class="row2"><button class="danger"');dsTitle(n.bx&&n.bx.k==='svc'&&DEPTS[n.bx.r]?n2DeptN(n.bx.r):ecPg(n),n.title||'Nouvelle note','');return `<div class="cuw">${i<0||j<0?h:h.slice(0,i)+h.slice(j)}</div>`}
const MPV={mpRg:()=>miMin()&&vMpRg(),mpVie:()=>!miMin()&&!isAsst()&&vMpVie(),mpSer:()=>!miMin()&&!isAsst()&&vMpSer(),mpNotes:()=>!miMin()&&!isAsst()&&vMpNotes(),mpNote:w=>{const n=!miMin()&&!isAsst()&&mpN().find(x=>x.id===w.id);return n&&vMpNote(n)}};
{const f=render0;render0=function(){const w=ui.view,g=w&&MPV[w.type];if(!g)return f.apply(this,arguments);tabs();const h=g(w);if(h){document.getElementById('main').innerHTML=h;modal();hydrate();postRender();return}ui.view=null;return f.apply(this,arguments)}}
/* « Où trouver » : ce qui n'avait sa porte que dans Mon quotidien */
{const f=srchMods;srchMods=function(){const L=f(),a=(k,x)=>{if(!L.some(y=>y[2]===k))L.push(x)};a('mtPick',['La météo','meteo temps pluie soleil froid habiller ville','mtPick','',1]);a('appel',['Mon appel','consecration vocation ministere servir','appel','',1]);a('alerts',['Prier','priere sujets eglise alerte','alerts','',1]);return L}}
OU.unshift([/^a ranger$/,'grid','night','Le ministère, ou votre vie'],[/^ma vie avec dieu$/,'star','dawn','Prier, jeûner, méditer un verset'],[/^mes notes personnelles$/,'pen','green','Visibles de vous seul']);
