/* ---------- Veiller sur mon équipe, et les panneaux de chaque service ----------
   Un responsable porte d'abord des personnes, puis une tâche. Une seule page, pour qui conduit le service (dCanEdit) :
   qui sert depuis plusieurs semaines de suite, à qui l'on n'a pas parlé, qui l'on prépare, et un compte rendu au ministre.
   Tout est privé (S.vm, dans le compte de la personne) : ni l'équipe ni le serveur de l'église ne le reçoivent.
   Aucune note, aucun classement, aucun pourcentage. Le planning dit « inscrit », jamais « a servi » : il ne sait pas qui est venu. */
const vmS=k=>{const a=S.vm||(S.vm={}),o=a[k]||(a[k]={});o.vu=o.vu||{};o.p=o.p||[];return o};
const vmCle=p=>p.uid||nmN(p.n),vmMoi=p=>p.uid?p.uid===myUid():norm(p.n)===norm(meFull());
/* Un nom du planning et une personne de l'équipe : le nom entier, ou le prénom s'il est seul à le porter */
const vmMots=n=>String(n||'').trim().replace(/^((fr[eè]re|s(œ|oe|o)e?ur|pasteure?|ap[ôo]tre|proph[eè]te|proph[eé]tesse|[ée]vang[ée]liste|docteur|diacre|diaconesse|bishop|ancien|maman|papa)\.? )+/i,'').split(/\s+/),vmPre=n=>norm(vmMots(n)[0]),vmSeul=n=>vmMots(n).length<2;
/* Les plannings de ce service ; ceux de l'exemple n'entrent jamais dans un vrai espace */
const vmPl=k=>(S.plannings||[]).filter(p=>p.dept===k&&!(ME&&ME.real&&PL_DEMO.includes(p.id)));
function vmDans(E,w){const a=E.find(p=>nmN(p.n)===nmN(w)||svNu(p.n)===svNu(w));if(a)return a;if(!vmSeul(w))return null;const L=E.filter(p=>vmPre(p.n)===vmPre(w));return L.length===1?L[0]:null}
/* L'équipe, sans moi, et ceux que le planning inscrit sans qu'ils aient encore rejoint l'équipe. Un prénom que deux personnes portent n'est pas ajouté : on ne saurait pas de qui il s'agit */
function vmEq(k){const E0=teamOf(k).filter(p=>p.n&&p.n!=='…'),E=[...E0];vmPl(k).filter(p=>(p.type!=='ponctuel'||(p.dates||[p.from]).some(d=>d&&d>=addD(T(),-70)))&&(!p.until||p.until>=addD(T(),-70))).forEach(pl=>(pl.postes||[]).forEach(x=>(x.who||[]).forEach(w=>{if(w&&!vmDans(E,w)&&!svMoi(w)&&!E0.some(p=>vmSeul(w)&&vmPre(p.n)===vmPre(w)))E.push({uid:'',n:w,l:'equipe',src:'plan'})})));return E.filter(p=>!vmMoi(p))}
const vmQui=(k,w)=>vmDans(vmEq(k),w);
/* Les semaines passées où une personne était inscrite, sans refus. Une semaine sans date pour l'équipe ne coupe pas la suite */
function vmSuite(k){const W={},t=T(),w0=wkStart(t),noter=(d,pl)=>{const s=wkStart(d),o=W[s]||(W[s]={});(pl.postes||[]).forEach(x=>(x.who||[]).forEach(w=>{if(plSt(pl,d,w)!=='ok')return;const p=vmQui(k,w);if(p)o[vmCle(p)]=1}))};
 vmPl(k).forEach(pl=>{if(pl.type==='ponctuel')(pl.dates||[pl.from]).filter(d=>d&&d<=t&&d>=addD(t,-70)).forEach(d=>noter(d,pl));else{let d=t;const j=(+pl.dow||0)%7;while(pd(d).getDay()!==j)d=addD(d,-1);for(let i=0;i<10;i++,d=addD(d,-7))if((!pl.from||d>=pl.from)&&(!pl.until||d<=pl.until))noter(d,pl)}});
 const S0=Object.keys(W).filter(s=>s<=w0).sort().reverse(),R={};vmEq(k).forEach(p=>{const c=vmCle(p);let n=0;for(const s of S0){if(!W[s][c])break;n++}if(n)R[c]=n});return R}
const VMN=4; /* à partir de quatre semaines de suite, on y pense */
const vmLas=k=>{const R=vmSuite(k);return vmEq(k).filter(p=>R[vmCle(p)]>=VMN).map(p=>({p,n:R[vmCle(p)]}))};
/* À qui parler : d'abord ceux dont rien n'est noté, puis les plus anciens. Trente jours, sans jamais dire « en retard » */
const vmParler=k=>{const V=vmS(k).vu;return vmEq(k).filter(p=>{const d=V[vmCle(p)];return !d||dsDays(d,T())>30}).sort((a,b)=>String(V[vmCle(a)]||'').localeCompare(String(V[vmCle(b)]||'')))};
const vmDit=(k,p)=>{const d=vmS(k).vu[vmCle(p)];return d?d===T()?'vous vous êtes parlé aujourd’hui':'vous vous êtes parlé le '+fmtS(d):'rien de noté encore'};
A.vm=el=>miOuvre('vm',{k:el.dataset.k});NAV.push('vm');
A.vmVu=el=>{const k=el.dataset.k;if(!dCanEdit(k))return;const V=vmS(k).vu,i=el.dataset.id;if(V[i]===T())delete V[i];else V[i]=T();save();const y=scrollY;render();scrollTo(0,y)};
/* Quelqu'un que je prépare à servir davantage */
A.vmP=el=>{const k=el.dataset.k,x=vmS(k).p.find(y=>y.id===el.dataset.id);if(!dCanEdit(k))return;ui.modal={type:'vmP',k,id:x?x.id:'',f:x?{c:x.c,ap:x.ap,pas:x.pas}:{c:'',ap:'',pas:''}};modal()};
A.vmPOk=()=>{fmGarde();formClr();const M=ui.modal,F=M.f,o=vmS(M.k);if(!dCanEdit(M.k))return;const p=vmEq(M.k).find(x=>vmCle(x)===F.c),x=M.id&&o.p.find(y=>y.id===M.id);if(!p&&!x){formErr('Choisissez une personne de l’équipe.','fm_c');return}if(!x&&o.p.some(y=>y.c===F.c)){formErr('Cette personne est déjà dans votre liste.','fm_c');return}
 const v={c:p?F.c:x.c,n:p?p.n:x.n,ap:String(F.ap||'').trim(),pas:String(F.pas||'').trim()};if(x)Object.assign(x,v);else o.p.push({id:'v'+uid(),...v});save();ui.modal=null;modal();render()};
A.vmPx=()=>{const M=ui.modal,o=vmS(M.k);if(!confirm('Retirer cette personne de votre liste ?'))return;o.p=o.p.filter(x=>x.id!==M.id);save();ui.modal=null;modal();render()};
/* Le compte rendu : ce que l'application sait est déjà écrit, le responsable ajoute ses mots */
const vmTx=k=>{const D=msDates(k).slice(0,2),L=msTk(k).filter(o=>!o.fait&&!o.x.who).slice(0,3),B=dCanBud(k)?dBud(k):null;return ['Service : '+n2DeptN(k)+', le '+fmtL(T()),'',D.length?'Ce qui vient : '+D.map(e=>e.t+', '+fmtS(e.d)).join(' ; '):null,L.length?'Personne ne s’en charge encore : '+L.map(o=>o.x.t).join(' ; '):null,B&&B.ok?'Budget : il reste '+evE(B.reste)+' sur '+evE(B.al):null,'','Ce qui a porté du fruit : ','Ce qui est difficile : ','Ce qu’il nous faut : '].filter(x=>x!==null).join('\n')};
const vmMp=()=>((S.acl||{}).mp||[]).find(u=>u!==myUid()&&reNom(u))||'';
A.vmCr=el=>{const k=el.dataset.k;if(!dCanEdit(k))return;ui.modal={type:'vmCr',k,f:{t:vmTx(k)}};modal()};
A.vmCrG=()=>{fmGarde();const M=ui.modal;bxCree('svc',M.k,'Compte rendu, '+fmtL(T()),String(M.f.t||'').trim());toast('Gardé dans vos notes du service')};NAV.push('vmCrG');
A.vmCrE=()=>{fmGarde();const M=ui.modal,t=String(M.f.t||'').trim(),u=vmMp();if(!dmOn()){toast('Dans l’exemple, le message s’ouvrirait ici.');return}if(!u)return;A.reMsg({dataset:{u}});setTimeout(()=>{const a=document.getElementById('dm_t');if(!a)return;if(a.value){toast('Un message est déjà commencé : envoyez-le d’abord.');return}a.value=t;a.dispatchEvent(new Event('input',{bubbles:true}));toast('Relisez, puis envoyez.')},250)};
const vmLg=(k,p,s)=>{const c=vmCle(p),j=vmS(k).vu[c]===T();return `<div class="vmr"><i class="era">${esc(miIni(p.n))}</i><div><b>${esc(p.n)}</b><small>${esc(s)}</small><div class="vmb">${p.uid&&ppIn()?`<button class="dslk" data-a="reMsg" data-u="${esc(p.uid)}">Lui écrire</button>`:''}<button class="dslk" data-a="vmVu" data-k="${esc(k)}" data-id="${esc(c)}" aria-pressed="${j}">${j?'Annuler':'Nous nous sommes parlé'}</button></div></div></div>`};
miPage('vm',()=>{const k=ui.view.k;if(!DEPTS[k]||!dCanEdit(k)){ui.view=null;dsTitle('','Veiller sur mon équipe','');return csNo('Cette page est pour la personne qui conduit le service.')}dsTitle(n2DeptN(k),'Veiller sur mon équipe','des personnes avant une tâche');
 const E=vmEq(k),L=vmLas(k),lc=new Set(L.map(x=>vmCle(x.p))),J=E.filter(p=>vmS(k).vu[vmCle(p)]===T()&&!lc.has(vmCle(p))),P=[...J,...vmParler(k).filter(p=>!lc.has(vmCle(p)))],F=vmS(k).p,ke=esc(k);
 return `<div class="cuw prw mbw">${E.length?'':csC({c:'cubx',i:'who',k:'g',t:'Mon équipe',b:csNo('Personne encore dans l’équipe. Quand quelqu’un vous rejoint, il paraît ici.'),f:dCanTeam(k)?csL('Ajouter une personne',`data-a="mdGo" data-k="${ke}" data-t="equipe"`):''})}
 <div class="cug">${L.length?csC({c:'cubx',i:'sun',k:'g',t:'À remercier, à laisser souffler',b:L.slice(0,ui.vmB===k?60:3).map(({p,n})=>vmLg(k,p,(n>=10?'au planning depuis dix semaines ou plus':'au planning '+n+' semaines de suite')+', '+vmDit(k,p))).join('')+'<p class="prs">Le planning dit qui était inscrit, pas qui est venu.</p>',f:(L.length>3&&ui.vmB!==k?csL('Voir les '+L.length+' personnes',`data-a="vmTout" data-k="${ke}" data-w="B"`):'')+csL('Ouvrir le planning',`data-a="mdGo" data-k="${ke}" data-t="planning"`)}):''}
 ${E.length?csC({c:'cubx',i:'heart',k:'r',t:'À qui parler',b:P.slice(0,ui.vmA===k?60:4).map(p=>vmLg(k,p,vmDit(k,p))).join('')||csNo(L.some(x=>vmParler(k).includes(x.p))||L.some(x=>!vmS(k).vu[vmCle(x.p)])?'Commencez par les personnes à remercier.':'Vous avez parlé à chacun ces dernières semaines.'),f:P.length>4&&ui.vmA!==k?csL('Toute l’équipe',`data-a="vmTout" data-k="${ke}"`):''}):''}
 ${csC({c:'cubx',i:'star',k:'y',t:'Ceux que je prépare',b:F.map(x=>csLn(`data-a="vmP" data-k="${ke}" data-id="${esc(x.id)}"`,x.n,x.pas||x.ap||'écrire la prochaine étape')).join('')||csNo('Une personne qui pourrait porter davantage, et sa prochaine étape.'),f:E.length?csL('Ajouter une personne',`data-a="vmP" data-k="${ke}"`):''})}
 ${csC({c:'cubx',i:'pen',k:'v',t:'Mon compte rendu',b:'<p class="cusa">Quelques lignes pour le ministre : ce qui porte du fruit, ce qui est difficile, ce qu’il vous faut.</p>',f:csL('Écrire mon compte rendu',`data-a="vmCr" data-k="${ke}"`)})}</div>
 <p class="prs">Vous seul lisez cette page. Aucune note, aucun classement. Une fatigue ou une peine se confie de vive voix, pas ici.</p></div>`});
A.vmTout=el=>{ui[el.dataset.w==='B'?'vmB':'vmA']=el.dataset.k;const y=scrollY;render();scrollTo(0,y)};
{const f=modal0;modal0=function(){const M=ui.modal,F=M&&M.f;if(M&&M.type==='vmP'){const x=vmS(M.k).p.find(y=>y.id===M.id);
  return fenN(x?x.n:'Quelqu’un que je prépare',(x?'':`<label class="f" for="fm_c">Qui ?</label><select id="fm_c" data-f1="c"><option value="">Choisir dans l’équipe</option>${vmEq(M.k).map(p=>`<option value="${esc(vmCle(p))}" ${F.c===vmCle(p)?'selected':''}>${esc(p.n)}</option>`).join('')}</select>`)+fmIn('ap','Ce que cette personne apprend',F.ap,'placeholder="Conduire une répétition"')+fmIn('pas','La prochaine étape',F.pas,'placeholder="Ouvrir la rencontre de samedi"')+'<button class="n2btn nv" data-a="vmPOk">Enregistrer</button>'+(x?'<div class="evannb"><button class="dslk" data-a="vmPx">Retirer de ma liste</button></div>':''))}
 if(M&&M.type==='vmCr'){const u=vmMp();return fenN('Mon compte rendu',`<label class="n2in2">Complétez avec vos mots<textarea id="fm_t" data-f1="t" rows="11" maxlength="1500">${esc(F.t||'')}</textarea></label>${u||!ppIn()?`<button class="n2btn nv" data-a="vmCrE">${u?'Ouvrir un message à '+esc(reNom(u)):'Ouvrir un message au ministre'}</button><button class="n2btn ol" data-a="vmCrG">Garder dans mes notes</button>`:'<button class="n2btn nv" data-a="vmCrG">Garder dans mes notes</button>'}<p class="tkn">Rien ne part tout seul : vous relisez avant d’envoyer. N’écrivez pas ce qu’une personne vous a confié.</p>`)}
 return f.apply(this,arguments)}}

/* ---------- Les panneaux d'un service ---------- */
function vmLieux(k){const ke=esc(k),ed=dCanEdit(k),bu=dCanBud(k),d=msDates(k)[0],B=bu?dBud(k):null,n=ed?vmLas(k)[0]||null:null,q=ed?vmParler(k)[0]:null,go=t=>`data-a="msT" data-k="${t}"`;
 const L=[ed?['heart','r',`data-a="vm" data-k="${ke}"`,'Veiller sur mon équipe',n?'remercier '+n.p.n:q?'des nouvelles de '+q.n:'les personnes d’abord']:null,
  ['msg','v',go('ens'),'Ensemble',ed?'mes mots, les réponses':'décisions, conversation'],['who','g',go('eq'),'L’équipe',d?'le prochain : '+fmtS(d.d):'qui sert, et quand'],
  ed?['cal','b',go('ger'),'Préparer','tâches, planning, places']:null,
  bu?['coin','y',`data-a="mdGo" data-k="${ke}" data-t="budget"`,'Budget du service',B.ok?B.reste<0?evE(-B.reste)+' au-dessus':'il reste '+evE(B.reste):'montant pas encore fixé']:null,
  ed?null:['star','b','data-a="crs"','Me former','les cours'],['who','n',`data-a="bes" data-k="${ke}"`,'J’ai besoin de quelqu’un','on vous conduit au bon endroit']].filter(Boolean);
 return `<nav class="viq" aria-label="Où aller dans ce service"><h2>Où voulez-vous aller ?</h2><div class="vig">${L.map(x=>viP(...x)).join('')}</div></nav>`}
msLieux=k=>{try{return vmLieux(k)}catch(e){console.warn('service',e);return ''}};
/* « J'ai besoin de quelqu'un », vu d'un service : les portes de ce service, sans celles d'un ministre */
{const f=A.bes;A.bes=el=>{const k=el&&el.dataset&&el.dataset.k;if(k&&DEPTS[k])miOuvre('bes',{k});else f()}}
{const f=miPages.bes;miPages.bes=function(){const k=ui.view&&ui.view.k;if(!k)return f.apply(this,arguments);const ke=esc(k),ed=dCanEdit(k),L=(t,i,c,X)=>csC({c:'cubx',i,k:c,t,b:X.filter(Boolean).map(x=>csLn(...x)).join('')}),cv=n2Convs().find(c=>c.dep===k);dsTitle(n2DeptN(k),'J’ai besoin de quelqu’un','pour quoi ?');
 return `<div class="cuw prw mbw"><div class="cug">${L('Pour moi','heart','r',[['data-a="pri" data-k="new"','Que l’on prie pour moi','vous choisissez qui lit votre demande'],['data-a="pri" data-k="new"','Parler à un ministre','dites ce que vous attendez, il vous répond']])}
 ${L('Pour servir','hand','g',[ed?[`data-a="msAvis" data-k="${ke}"`,'Demander à mon équipe','une question, une réponse d’un geste']:[cv?`data-a="n2dm" data-k="${esc(cv.id)}"`:`data-a="teamMsg" data-k="${ke}"`,'Écrire à l’équipe','un retard, une question'],ed?[`data-a="mdGo" data-k="${ke}" data-t="planning"`,'Trouver qui peut servir','le planning, et une demande à chacun']:null,dCanTeam(k)?[`data-a="propNew" data-k="${ke}" data-l="equipe"`,'Inviter une personne dans l’équipe','elle choisit d’accepter']:null,['data-a="rep"','Trouver une personne de l’église','son service, et comment la joindre']])}
 ${dCanBud(k)?L('Pour une dépense','coin','y',[[`data-a="mdGo" data-k="${ke}" data-t="budget"`,'Demander à la trésorerie','dans le budget du service']]):''}</div><p class="prs">Cette page ne garde rien et n’envoie rien. Devant un danger pour quelqu’un, appelez le 112 sans attendre.</p></div>`}}
{const f=srchMods;srchMods=function(){const L=f();mySvc().filter(x=>DEPTS[x.k]&&x.l!=='equipe').forEach(x=>L.push(['Veiller sur mon équipe, '+n2DeptN(x.k),'equipe veiller remercier fatigue souffler nouvelles preparer compte rendu ministre','vm',x.k,1]));return L}}
OU.unshift([/^veiller sur mon equipe$/,'heart','green','Un mot, un merci, une pause']);
/* L'exemple a un peu de passé, jamais un vrai espace */
{const f=msDemo;msDemo=function(k){f.apply(this,arguments);if(!n2Demo()||(S.vmDx||(S.vmDx={}))[k])return;S.vmDx[k]=1;(S.plannings||[]).filter(p=>p.dept===k&&p.type!=='ponctuel'&&PL_DEMO.includes(p.id)&&p.from===T()).forEach(p=>{p.from=addD(T(),-36)});const E=vmEq(k);if(E[1])vmS(k).vu[vmCle(E[1])]=addD(T(),-6);save()}}
{const i=REGLES.findIndex(x=>x[0]==='mots');REGLES.splice(i<0?1:i,0,['veiller','Veiller sur mon équipe','Des personnes avant une tâche.',[
 ['Les panneaux du service','Dans l’espace du service, « Aujourd’hui ». Chaque panneau mène à un lieu : veiller, se parler, l’équipe, préparer, le budget. Chacun voit seulement les siens.','Les mêmes repères que dans Mon ministère, pour ne perdre personne.'],
 ['À remercier, à laisser souffler','Une personne inscrite au planning au moins quatre semaines de suite paraît ici. On la remercie, et on lui propose une pause.','Celui qui sert toujours finit parfois par s’épuiser en silence.'],
 ['À qui parler','Ceux avec qui rien n’est noté depuis un mois. Vous touchez « Nous nous sommes parlé ».','Personne ne doit devenir seulement un nom dans un planning.'],
 ['Ceux que je prépare','Une personne, ce qu’elle apprend, et une seule prochaine étape.','Un bon responsable prépare ceux qui serviront après lui.'],
 ['Mon compte rendu','Les dates, les tâches libres et le budget sont déjà écrits. Vous ajoutez vos mots, puis vous choisissez : l’envoyer au ministre ou le garder.','Le ministre sait où en est l’équipe, sans réunion de plus.'],
 ['Qui voit quoi ?','Vous seul. Aucune note, aucun classement, rien n’est montré à l’équipe.','On veille sur une personne, on ne la surveille pas.']]])}
