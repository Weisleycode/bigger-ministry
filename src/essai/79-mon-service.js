/* ---------- L'espace d'un service, en quatre lieux ----------
   Il porte le nom du service et la place de la personne, et paraît tout seul dès qu'elle y sert.
   Même rangement que Mon ministère, et la même page pour l'équipier, l'adjoint et le responsable :
   Aujourd'hui (ce qui vient, ce que j'ai à faire), Ensemble (décisions, avis, conversation),
   L'équipe (les personnes, les dates, ma place), Gérer (seulement qui conduit).
   Les droits ne changent pas ici : dCanEdit (responsable, adjoint), dCanTeam et dCanBud (responsable). */
const MST=[['jour','Aujourd’hui'],['ens','Ensemble'],['eq','L’équipe'],['ger','Gérer']];
const MSL={resp:'je suis responsable',adj:'je suis adjoint(e)',equipe:'je suis équipier(ère)'};
const msGer=k=>dCanEdit(k)||dCanBud(k);
/* « Je suis équipier(ère) · Caméra » : la place, et le poste quel que soit son nom */
function msMoi(k){const m=mySvc().find(x=>x.k===k);if(!m)return n2DeptSub(k);const p=(teamOf(k).find(x=>x.uid?x.uid===myUid():norm(x.n)===norm(meFull()))||{}).poste;return [MSL[m.l]||MSL.equipe,p].filter(Boolean).join(' · ')}
/* Les outils propres au métier restent dans Aujourd'hui ; le reste rejoint son lieu */
const MSO=[['',/^(equipe|taches|planning|annonces|budget|objectifs|ecrire a l.equipe|conversation)$/],['eq',/^(mon equipe|anniversaires|ma place|equipe du|prochain culte)/],['ger',/^(plan annuel|budget de mon|proposer une annonce)/],['ens',/^message aux/]];
const msOu=b=>{const n=erN((b.querySelector('b')||b).textContent).trim();const x=MSO.find(x=>x[1].test(n));return x&&!(x[0]===''&&b.dataset.ck&&DS_TODAY.some(y=>y[0]===b.dataset.ck))?x[0]:'jour'};
Object.assign(CSI,{coin:ERI.coin});
/* Les outils du métier ont leur image, comme partout ailleurs */
ERM.unshift([/^nouveaux venus/,'heart','r','les accueillir, les revoir'],[/^appel (nominatif|et remise)/,'who','g','qui est là'],[/^comptage/,'grid','b','combien nous étions'],[/^avant le culte/,'sun','y','tout est prêt ?'],[/^prochain culte/,'cal','b',''],[/^securite/,'lock','v','veiller sur les enfants'],[/^les deux prochaines semaines/,'cal','b','ce qui vient']);
/* Les consignes du culte dans la même case que le reste */
const msCulte=k=>cuServ(k).replace(/<div class="dssec cuse"><b>([\s\S]*?)<\/b><\/div><section class="cs cubx cuse2">/,(m,t)=>`<section class="cs cubx cuse2"><div class="csh"><i class="b">${N2(CSI.cal,20)}</i><b>${t}</b></div>`);
const msTi=(a,i,c,t,s)=>`<button class="ert" ${a}><i class="${c}">${N2(ERI[i],22)}</i><b>${t}</b><small>${s}</small></button>`;
/* Les prochaines fois de l'équipe : son planning et ce qu'elle prépare */
function msDates(k){const L=[];(S.plannings||[]).filter(p=>p.dept===k).forEach(p=>{try{occ(p,3).filter(d=>d>=T()).forEach(d=>L.push({d,t:p.name||p.title||'Planning',h:p.time||p.heure||'',a:`data-a="plOpen" data-id="${esc(p.id)}"`}))}catch(e){}});
 dLive(dptS(k).prods).filter(p=>(p.d||'')>=T()).forEach(p=>L.push({d:p.d,t:p.t||'Service',h:p.h||'',a:`data-a="mdGo" data-k="${esc(k)}" data-t="taches"`}));return L.sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h))}
/* Mes tâches d'abord, puis celles que personne n'a prises */
function msTk(k){const D=dptS(k),moi=x=>x.who&&norm(x.who)===norm(meFull()),fait=x=>{const z=D.ticks[x.id];return z?!!z.done:!!x.done};return dLive(D.prods).filter(p=>(p.d||'')>=T()).sort((a,b)=>a.d.localeCompare(b.d)).flatMap(p=>dLive(p.tasks).map(x=>({x,p,moi:moi(x),fait:fait(x)}))).filter(o=>o.moi||!o.x.who).sort((a,b)=>a.fait-b.fait||b.moi-a.moi)}
const msPolls=k=>{pollSeed();return S.polls.filter(p=>!p.rep&&p.aud==='dept:'+k&&!p.closed&&(p.until||'')>=addD(T(),-14))};
const msAnn=k=>(S.annonces||[]).filter(a=>a.aud==='dept:'+k&&(a.status||'publiée')==='publiée'&&(!a.from||a.from<=T())).slice(-20).reverse();
/* La case qui défile : seulement ce service */
function msFil(k){const L=[],e=msDates(k)[0],d=(()=>{try{const P=new Set((S.plannings||[]).filter(p=>p.dept===k).map(p=>p.id));return svAtt().find(x=>P.has(x.pl))}catch(e){}})(),q=msPolls(k).find(p=>p.my==null&&p.until>=T()),c=msAnn(k).find(a=>a.dec&&(a.from||'')>=addD(T(),-7));
 if(d)L.push(erHero('dawn','On vous demande de servir',svLis(d)||'Une date à confirmer',agUp(svQd(d)),`data-a="svO" data-id="${esc(d.id)}"`,1));
 if(e)L.push(erHero(dsGr('r:'+k,'hall'),erDay(e.d)+(e.h?' · '+hm(e.h):''),e.t,'le prochain service de l’équipe',e.a,e.d===T()));
 if(k==='intercession'&&prInEq())L.push(erHero('dawn','Équipe de prière',prEq().length?'Des sujets à porter':'Aucun sujet confié',prEq().slice(0,2).map(x=>x.sj).join(' · ')||'ils arriveront ici','data-a="pri" data-k="eq"',prEq().length>0));
 if(q)L.push(erHero('sea','On vous demande votre avis',q.q,'un geste suffit','data-a="msL" data-k="ens"',1));
 if(c)L.push(erHero('green','Décidé',c.text.length>70?c.text.slice(0,68)+'…':c.text,c.by||'','data-a="msL" data-k="ens"'));
 if(!L.length)return erHero(dsGr('r:'+k,'hall'),n2DeptN(k),'Rien de prévu pour l’instant','La prochaine date de l’équipe paraîtra ici.');
 return L.length===1?L[0]:`<div class="mifil" tabindex="0" role="group" aria-label="Ce qui compte dans ce service">${L.join('')}</div>`}
const msTu=L=>L.length?`<div class="ergr">${L.map(b=>b.outerHTML).join('')}</div>`:'';
function msLieux(){return ''} /* les panneaux du service, 95 */
function msJour(k,at,L){const K=msTk(k),R=K.filter(o=>!o.fait),V=[...R,...K.filter(o=>o.fait)].slice(0,4);
 return `${msFil(k)}${msLieux(k)}${at}${csC({c:'erg',i:'hand',k:'g',t:'À faire',b:V.map(o=>csCk(o.fait,`data-a="mdTick" data-k="${esc(o.x.id)}" data-dep="${esc(k)}"`,o.x.t,'',(o.moi?'pour vous':'personne ne l’a prise')+' · '+fmtS(o.p.d))).join('')||csNo('Rien à faire pour l’équipe en ce moment.'),f:csL('Toutes les tâches',`data-a="mdGo" data-k="${esc(k)}" data-t="taches"`)})}${msCulte(k)}${L.length?'<div class="dssec"><b>Pour servir</b></div>'+msTu(L):''}`}
function msEns(k,L){const cv=n2Convs().find(c=>c.dep===k),M=cv?(cv.msg||[]).slice(-2):[],A2=msAnn(k),ed=dCanEdit(k),G=dLive(dptS(k).goals).filter(g=>!g.done).slice(0,3);let po='';const P=S.polls;try{S.polls=msPolls(k);if(S.polls.length)po=pollsHtml().replace(/<h3[^>]*>Sondages<\/h3>/,'').replace(/ · pour équipe [^·<]*/g,' ')}finally{S.polls=P}
 return `<div class="ercs">${csC({c:'erg',i:'star',k:'y',t:'Décidé et à savoir',b:A2.slice(0,ui.msA?20:3).map(a=>`<div class="msan">${a.dec?'<em>Décidé</em>':''}<p>${esc(a.text)}</p><small>${esc([a.by,a.day||(a.from?fmtS(a.from):'')].filter(Boolean).join(' · '))}</small></div>`).join('')||csNo('Les décisions et les nouvelles de l’équipe se gardent ici.'),f:(ed?csL('Écrire à l’équipe',`data-a="msDire" data-k="${esc(k)}"`):'')+(A2.length>3&&!ui.msA?csL('Tout relire','data-a="msTout"'):'')})}
 ${csC({c:'erg',i:'msg',k:'b',t:'Conversation',b:M.map(x=>`<div class="msan"><p>${esc(x.t||'un vocal, une photo')}</p><small>${esc(x.me?'vous':x.by||'')}</small></div>`).join('')||csNo('Une question, un retard, une idée : l’équipe se parle ici.'),f:cv?csL('Ouvrir la conversation',`data-a="n2dm" data-k="${esc(cv.id)}"`):csL('Écrire à tous',`data-a="teamMsg" data-k="${esc(k)}"`)})}
 ${csC({c:'erg mspo',i:'who',k:'v',t:'Votre avis',b:po||csNo('Aucune question posée à l’équipe.'),f:ed?csL('Poser une question',`data-a="msAvis" data-k="${esc(k)}"`):''})}
 ${csC({c:'erg',i:'sun',k:'g',t:'Ce que nous visons',b:G.map(g=>csLn(`data-a="mdGo" data-k="${esc(k)}" data-t="objectifs"`,g.t,g.until?'pour le '+fmtS(g.until):'')).join('')||csNo('Aucun objectif écrit.'),f:csL('Objectifs et plan de l’année',`data-a="mdGo" data-k="${esc(k)}" data-t="objectifs"`)})}</div>${msTu(L)}`}
function msEq(k,L){const P=teamOf(k),D=msDates(k).slice(0,4);
 return `<div class="ercs">${csC({c:'erg',i:'who',k:'g',t:P.length>1?P.length+' personnes':'L’équipe',b:P.slice(0,6).map(p=>`<button class="csln erp" data-a="mdGo" data-k="${esc(k)}" data-t="equipe"><i class="era">${esc(miIni(p.n))}</i><span>${esc(p.n)}<small>${esc([DLVL[p.l]||DLVL.equipe,p.poste].filter(Boolean).join(' · '))}</small></span><u>→</u></button>`).join('')||csNo('Personne encore.'),f:csL('Toute l’équipe',`data-a="mdGo" data-k="${esc(k)}" data-t="equipe"`)})}
 ${csC({c:'erg',i:'cal',k:'b',t:'Qui sert, et quand',b:D.map(e=>csLn(e.a,e.t,erDay(e.d)+(e.h?' · '+hm(e.h):''))).join('')||csNo('Aucune date écrite.'),f:csL('Planning de l’équipe',`data-a="mdGo" data-k="${esc(k)}" data-t="planning"`)+(mySvc().some(x=>x.k===k)?csL('Où je sers','data-a="sv"'):'')})}</div><div class="ergr">${L.map(b=>b.outerHTML).join('')}${msTi('data-a="crs"','book','b','Les cours','se former pour mieux servir')}</div>`}
function msGere(k,L,x){const ed=dCanEdit(k),bu=dCanBud(k),B=bu?dBud(k):null,go=(t,i,c,l,s)=>msTi(`data-a="mdGo" data-k="${esc(k)}" data-t="${t}"`,i,c,l,s);
 return `${x}${bu?csC({c:'erg',i:'coin',k:'y',t:'Budget du service',b:B.ok?`<div class="msbu"><b>${evE(Math.abs(B.reste))}</b><small>${B.reste<0?'au-dessus du budget':'restent sur '+evE(B.al)+' cette année'}${B.pend?' · '+evE(B.pend)+' attendent un accord':''}</small></div>`:csNo('Le budget de l’année n’est pas encore fixé.'),f:csL(ed?'Budget et demandes':'Ouvrir le budget',`data-a="mdGo" data-k="${esc(k)}" data-t="budget"`)}):''}
 <div class="ergr">${ed?go('taches','hand','g','Préparer un service','les tâches, et pour qui')+go('planning','cal','b','Le planning','qui sert, et quand'):''}${dCanTeam(k)?go('equipe','who','v','Les places','ajouter, accompagner'):''}${L.map(b=>b.outerHTML).join('')}</div>${k==='conduite'?'<p class="prs">Le responsable et ses adjoints publient pour toute l’église sans demander l’accord à chaque fois. Retirer leur place retire ce droit.</p>':''}${ed&&!dCanTeam(k)&&!bu?'<p class="prs">Le budget et les places de l’équipe restent au responsable.</p>':''}`}
/* La page : les quatre lieux sont dans la page, un seul se voit, pour que « Voir » trouve toujours sa ligne */
function msPage(box,k){const t0=ui.msK===k&&ui.msV||'jour',O=MST.filter(x=>x[0]!=='ger'||msGer(k)),t=O.some(x=>x[0]===t0)?t0:'jour';ui.msK=k;ui.msV=t;msDemo(k);
 const G={jour:[],ens:[],eq:[],ger:[]},at=box.querySelector('.era0'),pr=document.getElementById('propBtn');box.querySelectorAll('.ergr>.ert').forEach(b=>{const o=msOu(b);if(o&&!(/^mon equipe$/.test(erN((b.querySelector('b')||b).textContent).trim())&&!b.dataset.ck))G[o==='ger'&&!msGer(k)?'jour':o].push(b);if(/^Budget de mon/.test((b.querySelector('b')||{}).textContent||'')){b.querySelector('b').textContent='Factures et échanges';b.querySelector('small').textContent='photographier une facture, écrire à la trésorerie'}});
 const x=pr?pr.outerHTML:'';if(pr)pr.remove();const H={jour:msJour(k,at?at.outerHTML:'',G.jour),ens:msEns(k,G.ens),eq:msEq(k,G.eq),ger:msGer(k)?msGere(k,G.ger,x):''};
 box.innerHTML=`<div class="n2tabs mitb mstb" role="group" aria-label="${esc(n2DeptN(k))}">${O.map(([a,b])=>`<button class="${a===t?'on':''}" aria-pressed="${a===t}" data-a="msT" data-k="${a}">${b}</button>`).join('')}</div>${O.map(([a])=>`<div class="mspg" ${a===t?'':'hidden'}>${H[a]}</div>`).join('')}`;
 box.classList.add('erbx','mibx','msbx');const h=document.querySelector('#top .dsvz:not(.dshide)');if(h)h.textContent=msMoi(k).replace(/^./,c=>c.toUpperCase())}
A.msT=el=>{ui.msV=el.dataset.k;ui.msA=0;render();scrollTo(0,0)};
A.msTout=()=>{ui.msA=1;const y=scrollY;render();scrollTo(0,y)};
/* Le responsable, par Mes espaces */
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);const k=v&&v.type==='dsEsp'&&v.k!=='moi'?v.r:'';if(!DEPTS[k]||v.sec||ui.mode==='dim')return;const box=document.querySelector('#main>.n2in1');if(!box||box.classList.contains('msbx'))return;try{msPage(box,k);document.querySelectorAll('#top .seg').forEach(x=>x.classList.add('dshide'))}catch(e){console.warn('service',e)}}}
/* L'équipier, et toute personne qui ouvre la page de l'équipe */
{const f=postRender;postRender=function(){f.apply(this,arguments);const v=ui.view;if(!v||v.type!=='mdept'||!v.k||v.tab||v.show)return;const box=document.querySelector('#main>.n2full');if(!box||box.classList.contains('msbx'))return;try{msPage(box,v.k)}catch(e){console.warn('service',e)}}}
{const f=A.dsGo;A.dsGo=function(){ui.msV='jour';return f.apply(this,arguments)}}
{const f=A.dsEsp;A.dsEsp=function(el){if(el.dataset.r!==ui.msK||!ui.stack.length)ui.msV='jour';return f.apply(this,arguments)}}

/* ---------- Le culte : ce qui est pour tous, ce qui est pour l'équipe ----------
   Les informations de toute l'église restent sur l'Accueil et dans Communauté › Culte ; ici, seulement les consignes de l'équipe.
   Publier pour toute l'église sans accord à chaque fois : le ministre principal, et ceux qu'il place à la conduite du culte
   (responsable ou adjoint). Le serveur tient déjà cette règle (culLead) ; il manquait un endroit pour le voir et le retirer. */
function msConf(){if(!cuMp())return '';const L=teamOf('conduite').filter(p=>p.l!=='equipe'&&(p.uid||norm(p.n))!==(p.uid?myUid():norm(meFull())));return csC({c:'erg',i:'who',k:'g',t:'Qui publie pour toute l’église sans votre accord',b:L.map(p=>csLn('data-a="mdGo" data-k="conduite" data-t="equipe"',p.n,(DLVL[p.l]||'')+' de la conduite du culte')).join('')||csNo('Personne pour l’instant : chaque ligne attend votre accord. Confiez la conduite du culte à une personne, comme responsable ou adjointe, et elle publiera directement. Vous pourrez le retirer à tout moment.'),f:csL('Confier à quelqu’un','data-a="propNew" data-k="conduite" data-l="adj"')+(L.length?csL('Retirer ce droit','data-a="mdGo" data-k="conduite" data-t="equipe"'):'')})}
{const f=cuDerT;cuDerT=function(){return f.apply(this,arguments)+msConf()}}

/* ---------- Écrire à l'équipe : une nouvelle, ou une décision ----------
   C'est une annonce « Mon équipe seulement » : le serveur ne la donne qu'à l'équipe (45-annonces-equipe.js). */
A.msDire=el=>{ui.modal={type:'msDire',k:el.dataset.k,dec:0,tx:''};modal()};
A.msDec=el=>{const M=ui.modal;M.tx=val('ms_t');M.dec=+el.dataset.v;modal();const b=document.querySelector(`#modal [data-a=msDec][data-v="${M.dec}"]`);if(b)b.focus()};
A.msOk=()=>{const M=ui.modal,t=val('ms_t').trim();if(!M||M.type!=='msDire'||!dCanEdit(M.k))return;formClr();if(t.length<3){formErr('Écrivez au moins une phrase.','#ms_t');return}
 const a={id:'a'+uid(),day:'',text:t.slice(0,1500),from:T(),status:'publiée',auto:false,cat:'',avis:false,by:myName(),byRole:roleLbl(),aud:'dept:'+M.k,dir:'',dec:M.dec?1:0};S.annonces=S.annonces||[];S.annonces.push(a);jlog('Annonces',(M.dec?'Décision':'Message')+' pour l’équipe '+DEPTS[M.k]);save();ui.modal=null;render();
 const reel=ME&&ME.real;if(reel){cloud.shareErr='';feedPut('ann',a.id,a).finally(()=>{if(cloud.shareErr)toast('Gardé chez vous. Ce sera envoyé tout seul au retour du réseau.');else toast('Envoyé à l’équipe')})}else toast('Écrit pour l’équipe')};
A.msAvis=el=>{A.pollNew(el);const s=document.getElementById('po_a'),v='dept:'+el.dataset.k;if(!s)return;if(![...s.options].some(o=>o.value===v))s.insertAdjacentHTML('beforeend',`<option value="${esc(v)}">Mon équipe : ${esc(DEPTS[el.dataset.k])}</option>`);s.value=v};
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='msDire')return f.apply(this,arguments);
 document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="Écrire à l’équipe"><span class="n2grip"></span><h2 class="n2t">Écrire à l’équipe</h2><div class="gmrx" role="group" aria-label="De quoi s’agit-il">${[[0,'Une nouvelle'],[1,'Une décision']].map(([v,l])=>`<button data-a="msDec" data-v="${v}" class="${M.dec===v?'on':''}" aria-pressed="${M.dec===v}">${l}</button>`).join('')}</div><label class="n2in2">${M.dec?'Ce qui est décidé':'Ce que l’équipe doit savoir'}<textarea id="ms_t" rows="4" placeholder="${M.dec?'Dès dimanche, arrivée à 8 h pour tous.':'La salle ouvre plus tôt ce dimanche.'}">${esc(M.tx||'')}</textarea></label><button class="n2btn nv" data-a="msOk">Envoyer à l’équipe</button><p class="tkn">Seule l’équipe ${esc(n2DeptN(M.k))} le lit. ${M.dec?'La décision reste marquée « Décidé », pour la retrouver.':''}</p></div></div>`}}

/* Un peu de vie dans l'église d'exemple, jamais dans un vrai espace */
function msDemo(k){if(!n2Demo()||(S.msDx||(S.msDx={}))[k])return;S.msDx[k]=1;const D=dptS(k),d=nextSunday(),au='dept:'+k,b='Frère Éloi';
 if(!dLive(D.prods).length)D.prods.push({id:'mx'+k,t:'Avant le culte',type:'srv',d,h:'10:00',lieu:'',u:1,ub:'',tasks:[['Préparer le matériel',''],['Accueillir une nouvelle personne dans l’équipe',''],['Ranger après le culte','']].map(([t,who],i)=>({id:'mx'+k+i,t,who,u:1}))});
 S.annonces=S.annonces||[];if(!S.annonces.some(a=>a.aud===au))S.annonces.push({id:'mxa'+k,day:'',text:'La salle ouvre à 7 h 45 ce dimanche.',from:addD(T(),-2),status:'publiée',by:b,byRole:'',aud:au},{id:'mxd'+k,day:'',text:'Nous arrivons tous à 8 h, pour prier ensemble avant de servir.',from:addD(T(),-1),status:'publiée',by:b,byRole:'',aud:au,dec:1});
 pollSeed();if(!S.polls.some(p=>p.aud===au))S.polls.push({id:'mxp'+k,q:'Quel soir pour notre prochaine rencontre ?',opts:['Mardi','Jeudi','Samedi matin'],votes:[2,3,1],my:null,aud:au,anon:true,until:addD(T(),6),by:b,at:addD(T(),-1)});save()}
