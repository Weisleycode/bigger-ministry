/* ---------- v107 : gouvernance simple — 3 modèles, « qui a décidé », affiliation, type à côté du code ---------- */
const GOVM={A:{t:'Réseau apostolique',d:'Le Père spirituel (fondateur) établit, nomme et retire les ministres des églises du réseau. Il peut consulter qui il veut ; la consultation n’est pas un veto.'},B:{t:'Réseau fraternel',d:'Chaque église nomme ses responsables. Le réseau accompagne, coordonne et exerce les responsabilités communes acceptées.'},C:{t:'Église indépendante',d:'L’église fonctionne sans rattachement à un réseau.'}};
const GOVO={fondateur:'Décision du fondateur',reseau:'Décision du réseau',eglise:'Décision de l’église',delegue:'Décision par délégation'};
const GOVN=['Nomination','Retrait de fonction','Établissement d’une église ou d’un site','Ouverture ou envoi pour une cellule','Réorganisation de la direction','Délégation d’un pouvoir','Autre décision'];
const GOV_PHRASE='L’église reconnaît l’autorité spirituelle du fondateur du réseau pour établir, nommer et retirer les ministres de l’église. Les décisions prises dans ce cadre s’appliquent ; l’église peut quitter le réseau selon les conditions prévues par ses statuts.';
function govS(){S.gov=S.gov||{};S.gov.dec=S.gov.dec||[];return S.gov}
function govCan(){try{return ui.role==='pasteur'||isFond()||isAdm()}catch(e){return false}}
function govType(){const r=regOf()||{};return r.kind==='cellule'?'Cellule':'Église'}
function govCode(){try{return (regOf()||{}).code||S.churchCode||chCode()}catch(e){return ''}}
function govModel(){const G=govS();if(G.m)return G.m;const r=regOf()||{};return (r.siege||(S.org&&S.org.eglises&&S.org.eglises.length>1))?'':'C'}
function govOrigin(){try{if(isFond())return 'fondateur';return 'eglise'}catch(e){return 'eglise'}}
function govShare(){if(!(typeof shareOn==='function'&&shareOn()))return;const G=govS();try{feedPut('gov','gov',{m:G.m||'',acc:G.acc||null,mp:G.mp||null,net:G.net||'',u:G.u||0,by:actorName()})}catch(e){}}
function govApply(L){const G=govS();L.filter(x=>x.kind==='gov'&&x.uid!==myUid()).forEach(x=>{const o=x.o||{};if((+o.u||0)>(+G.u||0)){G.m=o.m;G.acc=o.acc;G.mp=o.mp||G.mp;G.net=o.net;G.u=o.u;G.by=o.by}});
 L.filter(x=>x.kind==='gdec'&&x.uid!==myUid()).forEach(x=>{const o=x.o||{};if(o.id){const e=G.dec.find(d=>d.id===o.id);if(!e)G.dec.push({...o,_sh:1});else if(o.fok&&!e.fok){e.fok=true;e.fokD=o.fokD}}})}
function vGov(){header('Gouvernance','Qui décide quoi, simplement');const G=govS(),m=govModel(),c=govCan();const r=regOf()||{};
 const id=`<section class="card" data-keep="1"><h2>Notre identité</h2><div class="rrow" style="padding:4px 0"><span class="grow"><b style="font-weight:600">${esc(S.profile.eglise||r.name||'')}</b><div class="small">${govType()} · code <b>${esc(govCode())}</b> (le code ne change jamais)</div></span></div>${r.siege?`<div class="small" style="margin-top:6px">Rattachée au siège du réseau : <b>${esc(r.siege)}</b>${r.siegeOk?' · rattachement accepté':' · en attente d’acceptation'}</div>`:''}</section>`;
 const mod=`<section class="card" data-keep="1" data-noclip="1"><h2>Notre modèle de gouvernance</h2>${['A','B','C'].map(k=>`<div class="pn" style="margin-top:8px;${m===k?'border:1.5px solid var(--navy)':''}"><b>${m===k?'✓ ':''}${GOVM[k].t}</b><div class="small" style="margin-top:3px">${GOVM[k].d}</div>${c&&m!==k?`<button class="btn3 mini" data-a="govSet" data-k="${k}" style="margin-top:6px">Choisir ce modèle</button>`:''}</div>`).join('')}${m?'':`<div class="small" style="margin-top:8px">${c?'Choisissez le modèle qui correspond à votre organisation. Rien d’autre à régler.':'Le modèle n’a pas encore été choisi par le ministre principal ou l’administrateur.'}</div>`}${G.by?`<div class="small" style="margin-top:6px">Choisi par ${esc(G.by)}</div>`:''}</section>`;
 const aff=m==='A'?`<section class="card" data-keep="1" data-noclip="1"><h2>Notre engagement dans le réseau</h2><p class="muted" style="font-style:italic">« ${GOV_PHRASE} »</p>${G.acc?`<div class="small">✓ Accepté par ${esc(G.acc.by)} le ${fmtS(G.acc.d)}</div>`:(ui.role==='pasteur'?`<button class="mini" data-a="govAcc">J’accepte ce cadre au nom de l’église</button>`:`<div class="small">À accepter par le ministre principal.</div>`)}<div class="small" style="margin-top:8px">BIGGER MINISTRY enregistre cette autorité, il ne la crée pas : elle doit aussi être écrite dans les statuts de l’église. Une église peut quitter le réseau selon ses statuts ; son histoire est conservée.</div></section>`:'';
 const L=G.dec.slice().sort((a,b)=>(b.dd||'').localeCompare(a.dd||''));
 const reg=`<section class="card" data-keep="1" data-noclip="1"><h2>Historique des décisions</h2><div class="small" style="margin-bottom:6px">Chaque décision dit simplement qui l’a prise. Pas de vote ni de validation en plus.</div>${c?`<button class="mini" data-a="govNew" style="margin-bottom:8px">+ Enregistrer une décision</button>`:''}${L.length?L.slice(0,ui.govAll?200:8).map(d=>`<div class="pn" style="margin-top:6px"><span class="tag">${esc(GOVO[d.o]||'')}${d.o==='delegue'&&d.dn?' ('+esc(d.dn)+')':''}</span><div style="margin-top:4px"><b>${esc(d.n)}</b>${d.p?' · '+esc(d.p):''}</div><div class="small">${d.org?esc(d.org)+' · ':''}décidé le ${fmtS(d.dd)}${d.de&&d.de!==d.dd?' · effet le '+fmtS(d.de):''}${d.by?' · enregistré par '+esc(d.by):''}</div>${d.cq?`<div class="small">Conséquence : ${esc(d.cq)}</div>`:''}${govFokTag(d)}</div>`).join(''):'<div class="small">Aucune décision enregistrée pour l’instant.</div>'}${L.length>8&&!ui.govAll?`<button class="btn3 mini" data-a="govAll" style="margin-top:6px">Voir les ${L.length}</button>`:''}<div class="small" style="margin-top:8px">Quand une fonction prend fin, les accès liés à cette fonction doivent être retirés dans Droits et administrateurs ; les autres accès de la personne restent.</div></section>`;
 const st=c&&m==='A'?`<section class="card" data-keep="1"><h2>Pour les statuts de l’église</h2><div class="small">Phrase type à faire ajouter dans les statuts (à faire relire par un juriste) :</div><p class="muted" style="font-style:italic">« ${GOV_PHRASE} »</p><button class="btn3 mini" data-a="govCopy">Copier la phrase</button></section>`:'';
 return `<p class="reminder">L’application dit <b>qui a décidé</b>. Elle n’organise pas de débat. <button class="btn3 mini" data-a="regles" data-k="gouvernance">Comment ça marche ?</button></p>`+id+govMpCard()+(m==='C'&&!ui.govMod?govModC(c):mod)+aff+reg+st}
Object.assign(A,{
 gov:()=>{ui.view={type:'gov'};render();scrollTo(0,0)},
 govSet:el=>{if(!govCan())return;const G=govS();G.m=el.dataset.k;G.u=Date.now();G.by=actorName();if(G.m!=='A')G.acc=null;S.adminLog=S.adminLog||[];S.adminLog.unshift({d:T(),t:'Modèle de gouvernance : '+GOVM[G.m].t+' (choisi par '+actorName()+')',o:govOrigin()});jlog('Gouvernance','Modèle : '+GOVM[G.m].t);save();govShare();render();toast('Modèle enregistré : '+GOVM[G.m].t)},
 govAcc:()=>{const G=govS();G.acc={by:actorName(),d:T()};G.u=Date.now();S.adminLog=S.adminLog||[];S.adminLog.unshift({d:T(),t:'Cadre du réseau apostolique accepté par '+actorName(),o:'eglise'});save();govShare();render();toast('Engagement enregistré')},
 govCopy:()=>{try{navigator.clipboard.writeText(GOV_PHRASE);toast('Phrase copiée')}catch(e){toast('Copie impossible : sélectionnez le texte')}},
 govAll:()=>{ui.govAll=1;render()},
 govNew:()=>{ui.modal={type:'govNew'};modal()},
 govSave:()=>{const n=val('gd_n'),p=val('gd_p').trim(),o=val('gd_o'),dn=val('gd_dn').trim(),org=val('gd_org').trim(),dd=val('gd_dd')||T(),de=val('gd_de')||dd,cq=val('gd_cq').trim();if(!p&&n!=='Autre décision'){formErr&&formErr('gd_p','Qui est concerné ?');toast('Indiquez la personne concernée');return}if(o==='delegue'&&!dn){toast('Indiquez qui a reçu la délégation');return}
  const d={id:'gd'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n,p,o,dn,org,dd,de,cq,by:actorName()};govS().dec.push(d);S.adminLog=S.adminLog||[];S.adminLog.unshift({d:T(),t:GOVO[o]+' : '+n+(p?' · '+p:'')+(org?' · '+org:''),o});jlog('Gouvernance',GOVO[o]+' : '+n+(p?' · '+p:''));save();
  try{if(typeof shareOn==='function'&&shareOn())feedPut('gdec','gdec_'+d.id,d)}catch(e){}ui.modal=null;modal();render();toast('Décision enregistrée')}
});
NAV.push('gov');
function govNewM(){return `<div class="hd"><b>Enregistrer une décision</b><button class="btn3" data-a="close">Fermer</button></div>
 <label class="f" for="gd_n">Nature</label><select id="gd_n">${GOVN.map(x=>`<option>${x}</option>`).join('')}</select>
 <label class="f" for="gd_o">Qui a décidé ?</label><select id="gd_o">${Object.entries(GOVO).map(([k,l])=>`<option value="${k}" ${k===govOrigin()?'selected':''}>${l}</option>`).join('')}</select>
 <label class="f" for="gd_dn">Si délégation : à qui le pouvoir a été confié</label><input id="gd_dn" placeholder="Nom de la personne ou de l’instance">
 <label class="f" for="gd_p">Personne concernée</label><input id="gd_p" placeholder="Par exemple : Pasteur Thierry">
 <label class="f" for="gd_org">Église, site ou cellule concernée</label><input id="gd_org" value="${esc(S.profile.eglise||'')}">
 <div class="grid2"><div><label class="f" for="gd_dd">Date de la décision</label><input id="gd_dd" type="date" value="${T()}"></div><div><label class="f" for="gd_de">Date d’effet</label><input id="gd_de" type="date" value="${T()}"></div></div>
 <label class="f" for="gd_cq">Conséquence (facultatif)</label><input id="gd_cq" placeholder="Nouvelle responsabilité, accès à donner ou à retirer…">
 <div class="small" style="margin-top:8px">La décision est ajoutée au registre de l’église, avec votre nom. Elle n’est soumise à aucun vote.</div>
 <div class="row2" style="margin-top:10px"><button data-a="govSave">Enregistrer</button></div>`}
{const fM=srchMods;srchMods=function(){const L=fM();if(!L.some(x=>x[2]==='gov'))L.push(['Gouvernance et décisions','gouvernance décision registre fondateur père spirituel réseau modèle apostolique fraternel indépendante affiliation statuts nomination retrait','gov','',1]);return L}}
{const fA=A.admAdd;if(fA)A.admAdd=function(el,e){const n0=(S.adminLog||[]).length;fA(el,e);try{if((S.adminLog||[]).length>n0&&S.adminLog[0]&&!S.adminLog[0].o)S.adminLog[0].o=govOrigin()}catch(x){}}}
GTXT.gov=['Gouvernance','Le modèle de l’église (apostolique, fraternel, indépendante) et le registre des décisions : chacune dit qui l’a prise.'];
try{E5.find(x=>x.k==='plus').fam.push('gov')}catch(e){}

function pastLbl(){const f=((ME&&ME.fonction)||'').toLowerCase(),t=((ME&&ME.titre)||'').toLowerCase();
 if(/co-?fondat/.test(f))return 'Co-fondateur';if(/fondat/.test(f))return 'Fondateur';
 if(/co-?(ministre|pasteur)/.test(f))return 'Co-ministre principal';if(/principal/.test(f))return 'Ministre principal';
 if(/ancien/.test(f))return 'Ancien';
 const M=[['apôtre','d’apôtre'],['prophète','de prophète'],['prophétesse','de prophète'],['évangéliste','d’évangéliste'],['pasteur','de pasteur'],['docteur','de docteur']];
 const m=M.find(x=>t.startsWith(x[0]));return m?'Ministère '+m[1]:'Ministre'}

/* ---------- v109 : direction déclarée puis confirmée ; décisions écrites au nom du fondateur ---------- */
function govMpCan(){try{return ui.role==='pasteur'||isAdm()}catch(e){return false}}
function govMpCard(){const G=govS(),m=govModel(),mp=G.mp||null;const net=m!=='C';
 const st=!mp?'':mp.ok?(!mp.okBy?`<div class="small" style="margin-top:4px">✓ Consécration indiquée (église indépendante)</div>`:`<div class="small" style="margin-top:4px">✓ Confirmé${mp.okBy?' par '+esc(mp.okBy):''}${mp.okD?' le '+fmtS(mp.okD):''}${mp.okFor?' (sur instruction de '+esc(mp.okFor)+')':''}</div>`):`<div style="margin-top:4px"><span class="tag t-imp">À confirmer</span> <span class="small">${net?'par le Père spirituel (fondateur) ou son délégué':'en indiquant qui a consacré le ministre principal'}</span></div>`;
 let act='';if(mp&&!mp.ok&&net){try{if(isFond())act=`<button class="mini" data-a="govMpOk" style="margin-top:8px">Je confirme ce ministre principal</button>`;else if(isAdm())act=`<button class="btn3 mini" data-a="govMpOk" data-k="instr" style="margin-top:8px">Confirmer sur instruction du fondateur</button>`}catch(e){}}
 const form=govMpCan()&&(!mp||ui.govMpEd)?`<label class="f" for="mp_n">Ministre principal</label><input id="mp_n" value="${esc(mp?mp.n:(/principal/i.test((ME&&ME.fonction)||'')?meFull():''))}" placeholder="Par exemple : Pasteur Thierry"><label class="f" for="mp_cp">Consacré(e) par</label><input id="mp_cp" value="${esc(mp?mp.cp||'':'')}" placeholder="Nom du père spirituel"><label class="f" for="mp_cd">Date de la consécration</label><input id="mp_cd" type="date" value="${esc(mp?mp.cd||'':'')}"><button class="mini" data-a="govMpSave" style="margin-top:8px">Enregistrer</button>`:(govMpCan()&&mp?`<button class="btn3 mini" data-a="govMpEd" style="margin-top:8px;margin-left:6px">Modifier</button>`:'');
 return `<section class="card" data-keep="1" data-noclip="1"><h2>La direction de l’église</h2><div class="small" style="margin-bottom:6px">Seul un ministre consacré prend la tête d’une église. À l’inscription, on fait confiance ; ensuite, l’autorité confirme.</div>${mp?`<div class="pn"><b>${esc(mp.n)}</b> · Ministre principal<div class="small">${mp.cp?'Consacré(e) par '+esc(mp.cp):'Consécration non indiquée'}${mp.cd?' le '+new Date(mp.cd+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):''} · déclaré par ${esc(mp.by||'')}</div>${st}</div>`:'<div class="small">Pas encore indiqué.</div>'}${act}${form}</section>`}
Object.assign(A,{
 govMpEd:()=>{ui.govMpEd=1;render()},
 govMpSave:()=>{const n=val('mp_n').trim(),cp=val('mp_cp').trim(),cd=val('mp_cd');if(!n){toast('Indiquez le nom du ministre principal');return}const G=govS(),m=govModel();const net=m!=='C';
  G.mp={n,cp,cd,by:actorName(),d:T(),ok:!net&&!!cp,okBy:'',okD:!net&&cp?T():''};G.u=Date.now();ui.govMpEd=0;S.adminLog=S.adminLog||[];S.adminLog.unshift({d:T(),t:'Ministre principal déclaré : '+n+(cp?' (consacré par '+cp+')':''),o:'eglise'});jlog('Gouvernance','Ministre principal déclaré : '+n);save();govShare();render();toast(net?'Enregistré : à confirmer par le fondateur':'Enregistré')},
 govMpOk:el=>{const G=govS();if(!G.mp)return;const instr=el&&el.dataset.k==='instr';G.mp.ok=true;G.mp.okBy=actorName();G.mp.okD=T();if(instr)G.mp.okFor='le fondateur';G.u=Date.now();
  const d={id:'gd'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:'Confirmation du ministre principal',p:G.mp.n,o:'fondateur',dn:'',org:S.profile.eglise||'',dd:T(),de:T(),cq:'Ministre principal confirmé'+(instr?' (enregistré sur instruction)':''),by:actorName(),fok:!instr};G.dec.push(d);
  S.adminLog=S.adminLog||[];S.adminLog.unshift({d:T(),t:'Ministre principal confirmé : '+G.mp.n+' (par '+actorName()+(instr?', sur instruction du fondateur':'')+')',o:'fondateur'});save();govShare();try{if(typeof shareOn==='function'&&shareOn())feedPut('gdec','gdec_'+d.id,d)}catch(e){}render();toast('Ministre principal confirmé')},
 govFok:el=>{const G=govS(),d=G.dec.find(x=>x.id===el.dataset.id);if(!d)return;d.fok=true;d.fokD=T();save();try{if(typeof shareOn==='function'&&shareOn())feedPut('gdec','gdec_'+d.id,d)}catch(e){}render();toast('Merci : décision confirmée')}
});
function govFokTag(d){if(d.o!=='fondateur'||d.fok)return '';let me=false;try{me=isFond()}catch(e){}if(me&&d.by===actorName())return '';return me?`<div style="margin-top:6px"><span class="tag t-imp">Écrite à votre nom par ${esc(d.by||'un autre')}</span> <button class="btn3 mini" data-a="govFok" data-id="${esc(d.id)}">C’est bien ma décision</button></div>`:`<div class="small" style="margin-top:4px">Le fondateur n’a pas encore vu cette décision écrite à son nom.</div>`}

/* ---------- v110 : mots de tous les jours, gouvernance simple pour une église indépendante, dépenses protégées ---------- */
function govModC(c){return `<section class="card" data-keep="1"><h2>Notre modèle</h2><div><b>✓ ${GOVM.C.t}</b></div><div class="small" style="margin-top:4px">Ici, tout reste simple : la direction de l’église et l’historique de ses décisions. Les outils d’un réseau n’apparaissent que si l’église en rejoint un.</div>${c?`<button class="btn3 mini" data-a="govMod" style="margin-top:8px">Changer de modèle</button>`:''}</section>`}
function selfReq(by,ub){try{return (ub&&ub===myUid())||(by&&norm(by)===norm(meFull()))}catch(e){return false}}
Object.assign(A,{
 govMod:()=>{ui.govMod=1;render()},
 finMpTog:el=>{ui.finMp=!!el.checked;const d=document.getElementById('f_mpbox');if(d)d.style.display=ui.finMp?'':'none'}
});

/* ---------- v111 : on ne devient pas responsable juste parce qu’on en a envie (Jessy, 15 déc.) ---------- */
const MPK=['principal','copasteur','fondateur','cofondateur'];
const LRANK={equipe:0,adj:1,resp:2};
const fkOf=r=>SVCK[r]||SRVMAP[r]||r;
const accRoles=()=>((S.account||{}).roles)||[];
function iAmMp(){return !!(ME&&ME.real)&&accRoles().some(r=>MPK.includes(r))}
function fnGateOn(){return !!(ME&&ME.real&&S.account)&&!iAmMp()}
function faccA(u,k){return (S.facc||{})[u+'|'+k]||null}
function fnIsOk(st){return st==='ok'||st==='acc'||st==='eng'}
function faccOk(u,k,l){const a=faccA(u,k);return !!(a&&fnIsOk(a.st)&&LRANK[a.l]>=LRANK[l])}
function teamLvl(k){const me=myUid();let best='';dLive(dptS(k).team).forEach(t=>{if(me&&t.uid===me&&LRANK[t.l||'equipe']>(LRANK[best]??-1))best=t.l||'equipe'});return best}
/* Niveau effectif : une place de responsable ou d’adjoint déclarée par soi-même attend l’accord */
/* Étape 2 (19 déc.) : être équipier(ère) se demande aussi ; c'est le responsable du service qui accepte */
var svcGated;
{const f=mySvc;svcGated=function(){const L=f();if(!fnGateOn())return L;const me=myUid();
 L.forEach(x=>{const w=x.l||'equipe';if(faccOk(me,x.k,w))return;const t=teamLvl(x.k);if(t&&LRANK[t]>=LRANK[w])return;x.req=w;if(t)x.l=t;else{x.l='';x.pend=1}});return L};
 mySvc=function(){return svcGated().filter(x=>!x.pend)}}
function myPend(){if(!fnGateOn())return [];return svcGated().filter(x=>x.req).map(x=>({k:x.k,l:x.req,a:faccA(myUid(),x.k)}))}
/* Les espaces (louange, trésorerie…) d’une place en attente ne s’ouvrent pas ; ce qui est enregistré ne change pas */
/* Étape 2B (23 déc.) : quand les règles du serveur sont publiées, la place vient seulement du serveur */
const placeOn=()=>!!(ME&&ME.real&&S.placesOn);
function plA(u,k){const p=(S.places||{})[k+'__'+u];return p&&p.st==='active'?p:null}
{const f=faccOk;faccOk=function(u,k,l){if(placeOn()){const p=plA(u,k);return !!(p&&LRANK[p.l]>=LRANK[l])}return f(u,k,l)}}
{const f=teamLvl;teamLvl=function(k){if(placeOn()){const p=plA(myUid(),k);return p?p.l:''}return f(k)}}
(function fnApplyME(){try{if(!fnGateOn())return;const R=accRoles();const lv=R.includes('resp')?'resp':R.includes('adj')?'adj':'';if(!lv)return;const me=myUid();
 const pend=R.filter(r=>SRVMAP[r]&&!faccOk(me,fkOf(r),lv)&&!(LRANK[teamLvl(fkOf(r))]>=LRANK[lv])).map(r=>SRVMAP[r]);if(!pend.length)return;
 const orig={role:ME.role,roles:ME.roles};const base=(ME.roles||[ME.role]).slice();let nr=base.filter(x=>!pend.includes(x));if(!nr.length)nr=['membre'];
 Object.defineProperty(ME,'toJSON',{value:function(){const o=Object.assign({},this);o.role=orig.role;if(orig.roles)o.roles=orig.roles;else delete o.roles;return o},enumerable:false,configurable:true});
 ME.role=nr[0];if(nr.length>1)ME.roles=nr;else delete ME.roles;ME.fnPend=pend;if(!nr.includes(ui.role))ui.role=nr[0]}catch(e){}})();
/* Ce que la personne publie : sa place effective + ce qu’elle demande */
{const f=svcShare;svcShare=function(){try{if(ME&&ME.real&&shareOn()&&realMember()){const q=myPend().map(fnQItem);const key='bm-svcq-'+myUid();const js=JSON.stringify(q);if(localStorage.getItem(key)!==js){localStorage.removeItem('bm-svc-'+myUid());localStorage.setItem(key,js)}}}catch(e){}return f()}}
{const p=feedPut;feedPut=function(kind,id,obj){if(kind==='svc'&&obj&&typeof obj==='object'){try{obj.q=myPend().map(fnQItem)}catch(e){}}return p(kind,id,obj)}}
/* Les accords publiés par le ministre principal (ou le responsable du service pour un adjoint) */
function faccTrust(w,k,l){if(w===myUid()&&iAmMp())return true;const p=(S.svcDir||[]).find(x=>x.uid===w);if(!p)return false;if(p.ps&&p.mp)return true;if(p.ps&&!(S.svcDir||[]).some(x=>x.mp))return true;return (l==='adj'||l==='equipe')&&(p.d||[]).some(d=>d.k===k&&d.l==='resp')}
{const f=svcApply;svcApply=function(L){f(L);try{(L||[]).filter(x=>x.kind==='svc').forEach(x=>{const p=(S.svcDir||[]).find(y=>y.uid===x.uid);if(p){p.q=(x.o||{}).q||[];p.mp=(x.o||{}).mp||0}});
 S.facc=S.facc||{};const me=myUid();const sig=()=>JSON.stringify(Object.keys(S.facc).filter(k=>k.startsWith(me+'|')).sort().map(k=>k+S.facc[k].st+S.facc[k].l));const before=sig();
 (L||[]).filter(x=>x.kind==='facc').forEach(x=>{const a=((x.o||{}).a)||{};Object.entries(a).forEach(([key,v])=>{const k=key.split('|')[1];if(!v||!faccTrust(x.uid,k,v.l))return;const c=S.facc[key];if(!c||(+v.at||0)>(+c.at||0))S.facc[key]=Object.assign({},v,{w:x.uid})})});
 if(before!==sig()&&fnGateOn()){save();const ok=(ME.fnPend||[]).length&&Object.keys(S.facc).some(k=>k.startsWith(me+'|')&&fnIsOk(S.facc[k].st));
  if(ok&&!sessionStorage.getItem('bm-faccrl')){sessionStorage.setItem('bm-faccrl','1');toast('Votre demande a été acceptée. Votre place s’ouvre.');setTimeout(()=>location.reload(),1800)}}}catch(e){}}}
{const p=feedPut;feedPut=function(kind,id,obj){if(kind==='svc'&&obj&&typeof obj==='object'&&iAmMp())obj.mp=1;return p(kind,id,obj)}}
function faccShare(){if(!(ME&&ME.real)||!shareOn()||!realMember())return;const me=myUid();const mine={};Object.entries(S.facc||{}).forEach(([k,v])=>{if(v.w===me||v.byU===me)mine[k]={l:v.l,st:v.st,at:v.at,n:v.n,by:v.by,accBy:v.accBy||'',accTo:v.accTo||'',engW:v.engW||'',engTo:v.engTo||'',miss:v.miss||'',mot:v.mot||'',tn:v.tn?1:0}});if(!Object.keys(mine).length)return;
 const js=JSON.stringify(mine);const key='bm-facc-'+me;if(localStorage.getItem(key)===js)return;feedPut('facc','facc_'+me,{a:mine}).then(()=>{if(!cloud.shareErr)try{localStorage.setItem(key,js)}catch(e){}})}
/* Qui peut accepter : le ministre principal (ou fondateur) ; pour un adjoint, aussi le responsable du service */
function canAcc(k,l){if(!(ME&&ME.real))return ui.role==='pasteur';if(iAmMp())return true;return (l==='adj'||l==='equipe')&&mySvc().some(x=>x.k===k&&x.l==='resp')}
const LVLN={resp:'Responsable',adj:'Adjoint(e)',equipe:'Équipier(ère)'};
const fnWho=l=>l!=='resp'?'le responsable du service':'le ministre principal';const fnAu=l=>'au '+fnWho(l).replace(/^le /,'');const fnDe=l=>({equipe:'d’équipier(ère)',adj:'d’adjoint(e)',resp:'de responsable'})[l]||'';
function fnReqs(){if(!(ME&&ME.real))return fnDemoReqs();const out=[];(S.svcDir||[]).forEach(p=>{if(p.uid===myUid())return;(p.q||[]).forEach(q=>{if(!DEPTS[q.k])return;const a=faccA(p.uid,q.k);if(a&&fnIsOk(a.st)&&LRANK[a.l]>=LRANK[q.l])return;if(a&&a.st==='non'&&(+q.at||0)<=(+a.at||0)&&a.l===q.l)return;out.push({uid:p.uid,n:p.n,k:q.k,l:q.l,a,why:q.why||'',at:q.at||0})})});return out}
function fnReqCard(full){const R=fnReqs().filter(r=>canAcc(r.k,r.l));const adm=!R.length&&isAdm()&&fnReqs().length;
 if(!R.length&&!adm)return full?`<section class="card"><h2>Demandes de place</h2><div class="muted">Aucune demande en attente.</div></section>`:'';
 if(adm)return `<section class="card"><h2>Demandes de place <span class="small">${fnReqs().length}</span></h2><div class="small">Le responsable du service accepte les équipiers et les adjoints ; le ministre principal accepte les responsables. Parlez-en avec eux : ${fnReqs().map(r=>esc(r.n)+' ('+LVLN[r.l]+' · '+DEPTS[r.k]+')').join(', ')}.</div></section>`;
 return `<section class="card" data-keep="1" id="fnReqs"><h2>Demandes de place <span class="small">${R.length}</span></h2><div class="small">Ces personnes demandent une place dans un service. Rien ne s’ouvre pour elles avant votre accord.</div>${R.map(r=>`<div class="rrow" style="padding:8px 0;align-items:flex-start"><span class="grow"><b style="font-weight:600">${esc(r.n)}</b><div class="small">${LVLN[r.l]} · ${esc(DEPTS[r.k])}${r.at?' · demande du '+new Date(+r.at).toLocaleDateString('fr-FR'):''}${r.a&&!fnIsOk(r.a.st)?' · <i>déjà répondu : '+esc((FNST[r.a.st]||'').toLowerCase())+'</i>':''}</div>${r.why?`<div class="small"><i>« ${esc(String(r.why).slice(0,90))} »</i></div>`:''}</span><span class="row2"><button class="mini" data-a="fnDos" data-u="${esc(r.uid)}" data-k="${esc(r.k)}" data-l="${esc(r.l)}" data-n="${esc(r.n)}">Ouvrir le dossier</button></span></div>`).join('')}${fnSameNote(R)}<div class="small" style="margin-top:6px">Votre réponse est écrite dans l’historique de l’église.</div></section>`}
function fnMyCard(){const P=myPend();if(!P.length)return '';return `<section class="card" id="fnMine"><h2>Ma demande de place</h2>${P.map(x=>`<div class="pn" style="margin-top:8px"><div><b>${LVLN[x.l]} · ${esc(DEPTS[x.k]||x.k)}</b> <span class="tag t-imp">${x.a&&!fnIsOk(x.a.st)&&x.a.l===x.l?esc(FNST[x.a.st]):'En attente'}</span></div><div class="small" style="margin-top:4px">${x.a&&!fnIsOk(x.a.st)&&x.a.l===x.l?(x.a.miss?'Ce qui manque : « '+esc(x.a.miss)+' »':'Vous pouvez en parler avec '+fnWho(x.l)+'.')+(x.a.mot?'<br>Son mot : « '+esc(x.a.mot)+' »':''):'Envoyée '+fnAu(x.l)+'. En attente de son accord.'}</div><div class="row2" style="margin-top:6px"><button class="btn3 mini" data-a="fnWithdraw" data-k="${esc(x.k)}">Retirer ma demande</button></div></div>`).join('')}<div class="small" style="margin-top:6px">Rien ne change pour vous en attendant. Votre place s’ouvrira dès l’accord.</div></section>`}
function fnDecide(u,k,l,n,st,X){X=X||{};S.facc=S.facc||{};const at=Date.now();S.facc[u+'|'+k]=Object.assign({l,st,at,n,by:meFull(),w:myUid(),byU:myUid()},X);
 try{if(st==='ok'&&l==='equipe'){const D=dptS(k);if(!dLive(D.team).some(t=>t.uid===u)){D.team.push({id:'dt'+uid(),uid:u,n,l:'equipe',poste:'',u:dNow(),ub:myUid()});try{dSave(k)}catch(e){}}}if(fnIsOk(st)&&l!=='equipe'){const d={id:'gd'+at.toString(36)+Math.random().toString(36).slice(2,5),n:'Nomination',p:n,o:'eglise',dn:'',org:(DEPTS[k]||k),dd:T(),de:T(),cq:(LVLN[l]||l)+' · '+(DEPTS[k]||k)+' : demande de la personne, '+fnLc(fnStTxt(st,X))+'.',by:actorName()};govS().dec.push(d);if(shareOn())feedPut('gdec','gdec_'+d.id,d)}}catch(e){}
 jlog('Équipe',(FNST[st]||st)+' : '+n+' · '+(LVLN[l]||l)+' · '+(DEPTS[k]||k));save();try{faccShare()}catch(e){}}
Object.assign(A,{
 fnAcc:el=>{const d=el.dataset;fnDecide(d.u,d.k,d.l,d.n,'ok');render();toast(d.n+' est maintenant '+(LVLN[d.l]||'').toLowerCase()+' · '+DEPTS[d.k]+'. Son espace s’ouvre à sa prochaine ouverture de l’application.')},
 fnNo:el=>{const d=el.dataset;fnDecide(d.u,d.k,d.l,d.n,'non');render();toast('Noté. La personne voit « pas pour l’instant » et peut en parler avec vous.')},
 fnAccAll:()=>{const R=fnReqs().filter(r=>canAcc(r.k,r.l));R.forEach(r=>fnDecide(r.uid,r.k,r.l,r.n,'ok'));render();toast(R.length+' demandes acceptées.')}
});
function fnInsert(){const m=document.getElementById('main');if(!m||FICHE||INSCR)return;
 if(!ui.view&&ui.tab==='jour'&&!m.querySelector('#fnReqs,#fnMine')){const h=fnReqCard(false)||fnMyCard();if(h){const p=m.querySelector('.pins');if(p)p.insertAdjacentHTML('afterend',h);else m.insertAdjacentHTML('afterbegin',h)}}
 if(ui.view&&(ui.view.type==='mdept'||ui.view.type==='hats')&&!m.querySelector('#fnReqs')){const h=fnReqCard(false);if(h)m.insertAdjacentHTML('afterbegin',h)}
 if(ui.view&&(ui.view.type==='hats'||ui.view.type==='mdept')&&!m.querySelector('#fnMine')){const h=fnMyCard();if(h)m.insertAdjacentHTML('afterbegin',h)}
 if(ui.view&&ui.view.type==='gov'&&!m.querySelector('#fnReqs')&&(iAmMp()||isAdm())){const h=fnReqCard(true);if(h)m.insertAdjacentHTML('beforeend',h)}}
{const f=postRender;postRender=function(){f();try{fnInsert()}catch(e){}try{faccShare()}catch(e){}}}
function fnLvlMsg(k,v){if(v==='non')return 'Enregistré.';if(fnGateOn()&&!canAccSelf(k,v)&&!(LRANK[teamLvl(k)]>=LRANK[v]))return 'Demande envoyée '+fnAu(v)+'. Votre place '+fnDe(v)+' s’ouvrira dès son accord.';if(!(ME&&ME.real)&&ui.role!=='pasteur')return 'Enregistré. Démonstration : dans la vraie application, c’est une demande que '+fnWho(v)+' accepte.';return 'Enregistré. Votre équipe le verra dans quelques minutes.'}
function canAccSelf(k,v){return faccOk(myUid(),k,v)}

