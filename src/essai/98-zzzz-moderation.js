/* ---------- La modération du mois (1er janvier 2027) ----------
   « Modération » : conduire le culte. Un nom par dimanche, sur une seule page, puis un seul envoi.
   Rien de nouveau à côté du conducteur : chaque nom devient la désignation du jour (S.condDay, 15-culte-annonces.js).
   La personne reçoit sa date par le chemin privé des demandes (61-envois-vrais.js) et peut dire qu'elle n'est pas libre.
   La liste ne se lit que par ceux qui conduisent, ceux qui choisissent et le ministre principal : le serveur y veille (98-zzzz-moderation-serveur.js).
   cd.pv = 1 : la personne a été prévenue. S.moBr : les noms choisis, pas encore envoyés. */
const MOISF=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const moM=m=>MOISF[+m.slice(5)-1],moDe=m=>(/^[ao]/.test(moM(m))?'d’':'de ')+moM(m),moAdd=(m,n)=>{const d=pd(m+'-01');d.setMonth(d.getMonth()+n);return ds(d).slice(0,7)};
const moOk=m=>/^\d{4}-(0[1-9]|1[0-2])$/.test(m||''),moBr=()=>S.moBr||(S.moBr={});
/* Les cultes d'un mois : les dimanches (ou le jour habituel, si ce n'est pas le dimanche), les cultes spéciaux, et les jours où quelqu'un est déjà choisi */
function moDates(m){const E=cuEgl().cultes,dim=!E.length||E.some(x=>x.j==='Dimanche'),sp=new Set(cuList().filter(x=>cuSpec(x)).map(x=>x.d)),L=[];
 for(let d=m+'-01';d.slice(0,7)===m;d=addD(d,1)){const i=cuInfK(d),c=(S.condDay||{})[d];if((dim?pd(d).getDay()===0:egHs(d).length)||sp.has(d)||i&&i.spe||c&&c.n)L.push(d)}return L}
const moPas=d=>!!(cuInfK(d)||{}).non;
const moSpe=d=>(cuInfK(d)||{}).spe||(x=>x?x.t:'')(cuList().find(x=>x.d===d&&cuSpec(x)))||'';
/* Le nom affiché : celui que l'on vient de choisir, sinon celui qui est déjà désigné */
const moCh=d=>{const b=moBr()[d];return b?b.n?{n:b.n,uid:b.u,br:1}:null:condDay(d)};
const moUs=c=>!c?[]:c.uid?[c.uid]:(c.U||[]);
const moMois=()=>{const m=T().slice(0,7);return moDates(m).some(d=>d>=T())?m:moAdd(m,1)};
/* Qui lit la liste */
function moVoit(){if(canMod()||cuMp()||cuSv().some(x=>x.k==='conduite'))return true;if(((S.moder||{}).list||[]).some(cestMoi)&&S.moder.mode==='tour')return true;const a=addD(T(),-31);return Object.keys(S.condDay||{}).some(d=>d>=a&&condDayMe(d))}
/* Les personnes qui conduisent déjà, d'abord ; puis l'équipe de conduite et les ministres */
function moGens(){const M=new Map(),add=(n,u)=>{n=String(n||'').trim();if(!n)return;const k=u||svNu(n);if(!M.has(k)&&![...M.values()].some(x=>u&&x.u===u||svNu(x.n)===svNu(n)))M.set(k,{n,u:u||''})};
 [...Object.entries(S.condDay||{}),...Object.entries(moBr()).map(([d,b])=>[d,{n:b.n,uid:b.u}])].sort((a,b)=>b[0].localeCompare(a[0])).forEach(([,c])=>c&&c.n&&!c.L&&add(c.n,c.uid));
 ((S.moder||{}).list||[]).forEach(n=>add(n,moUid(n)));
 if(ppIn()){Object.values(S.places||{}).filter(p=>p.k==='conduite'&&p.st==='active').forEach(p=>add(envNm(p.u),p.u));Object.keys(S.qui||{}).filter(u=>quA(u,'mp','ps')).forEach(u=>add(envNm(u),u))}return [...M.values()].slice(0,14)}
function moUid(n){const p=(S.svcDir||[]).find(x=>norm(x.n)===norm(n));return (p&&p.uid)||(ppIn()?cestMoi(n)?myUid():svUid(n):'')}
/* Ce qui reste à envoyer : un nom changé, retiré, ou jamais annoncé à la personne */
const moEnvD=m=>moDates(m).filter(d=>d>=T()&&!moPas(d)).filter(d=>{const b=moBr()[d],c=condDay(d);return b?true:!!(c&&c.n&&!c.pv)});
const moQuiN=(m,D)=>{const s=new Set();D.forEach(d=>{const c=moCh(d),a=moUs((S.condDay||{})[d]);moUs(c).forEach(u=>s.add(u));if(((S.condDay||{})[d]||{}).pv)a.forEach(u=>{if(!moUs(c).includes(u))s.add(u)})});s.delete(myUid());return s.size};
/* Ce que la demande porte : une date par ligne ; un tiret devant une date que la personne n'a plus */
const moLg=w=>String(w||'').split('\n').map(l=>/^(-?)(\d{4}-\d\d-\d\d)$/.exec(l.trim())).filter(Boolean).map(x=>({d:x[2],moins:!!x[1]}));
ENK.mod=['Conduire le culte','star','y','J’accepte'];
const moRec=(d,u)=>{const x=envOut().find(x=>x.k==='mod'&&x.to.some(t=>t.u===u)&&moLg(x.w).some(l=>l.d===d&&!l.moins));return x&&x.to.find(t=>t.u===u)};
function moEtat(d){const c=moCh(d);if(moPas(d))return '';if(!c)return d<T()?'':'Choisir un nom';if(c.br)return 'pas encore envoyé';const no=siNon(d);if(no){const r=rfRep(d);return 'ne peut pas ce jour-là'+(r&&r.pd?', propose le '+fmtL(r.pd):'')}if(d<T())return '';
 const U=moUs(c);if(!c.pv)return (c.tour?S.moder.mode==='fixe'?'comme d’habitude':'à son tour':'désigné(e)')+', pas encore prévenu(e)';if(U.includes(myUid()))return 'c’est vous';if(c.rp==='oui')return 'vous a dit oui';if(ppIn()&&!U.length)return 'pas de compte ici';
 const t=U.length===1&&moRec(d,U[0]),s=U.length===1?moSt(d,U[0]):'';return s==='oui'?'a dit oui':t&&t.ok===-1?'le serveur a refusé l’envoi : prévenez de vive voix':t&&!t.ok?'l’envoi partira dès que le réseau revient':s?moStT(d,U[0],s):'prévenu(e)'}
const moN=(d)=>{const c=moCh(d);return c?c.n:''};

/* ---------- La page ---------- */
/* Un seul endroit, Planning › Conducteur, et deux vues : « Ce dimanche » (le déroulé et qui conduit) et « Le mois » (un nom par dimanche). Toucher un dimanche du mois ouvre sa vue. */
const moMc=()=>{const v=ui.view||{};return v.type==='cond'&&moOk((v.d||'').slice(0,7))?v.d.slice(0,7):moMois()};
const moPrem=m=>{const L=moDates(m);return L.find(d=>d>=T()&&!moPas(d))||L[0]||m+'-01'};
const moMv=()=>(ui.view||{}).v==='mois'&&moVoit();
A.modPlan=el=>{const k=((el&&el.dataset&&el.dataset.k)||'').slice(0,7);A.cond({dataset:{k:moPrem(moOk(k)&&k>=T().slice(0,7)?k:moMois())}});ui.view.v='mois';render();if(ppIn()&&dmOn()){cuFPull(1);mdPull(1)}};
A.moGo=el=>{const d=moPrem(moAdd(moMc(),+el.dataset.k));ui.view={...ui.view,d};render();cuPull(d,true)};
A.moJd=el=>{const d=el.dataset.k;ui.view={type:'cond',d,t:'der'};render();scrollTo(0,0);cuPull(d,true)};
/* Qui est seulement choisi pour un jour lit les mois où il conduit, et rien d'autre : ne pas dire « Personne encore » pour un mois qu'on ne lit pas */
const moFerme=m=>ppIn()&&!canMod()&&!!mdS.lus&&!mdS.lus.has(m);
A.moVu=el=>{const v=ui.view,l=v.d&&moFerme(v.d.slice(0,7))&&moMiens()[0];ui.view=el.dataset.k==='mois'?{...v,v:'mois',t:'der',...(l?{d:l}:{})}:{type:'cond',d:v.d,t:'der'};render();scrollTo(0,0);if(ppIn()&&dmOn())mdPull(1)};
const moTog=()=>`<div class="seg light mosg" role="group" aria-label="Ce que l’on regarde">${[['','Ce dimanche'],['mois','Le mois']].map(([k,l])=>`<button data-a="moVu" data-k="${k}" class="${moMv()===!!k?'on':''}" aria-pressed="${moMv()===!!k}">${l}</button>`).join('')}</div>`;
/* Relancer : le même geste que pour une mission (msRel), une fois par jour, tant que la personne n'a pas répondu */
const moEnvDe=(d,u)=>envOut().find(x=>x.k==='mod'&&x.to.some(t=>t.u===u)&&moLg(x.w).some(l=>l.d===d&&!l.moins));
const moSeul=d=>{const U=moUs((S.condDay||{})[d]);return ppIn()&&canMod()&&!moBr()[d]&&U.length===1&&U[0]!==myUid()?U[0]:''};
function moRlB(d){const u=moSeul(d);if(!u||!['att','appel'].includes(moSt(d,u)))return '';const z=moEnvDe(d,u),t=z&&z.to.find(t=>t.u===u);return t&&msRlOk(t)&&!msRlJ(t)?`<button class="dslk" data-a="msRel" data-id="${esc(z.id)}" data-u="${esc(u)}" aria-label="${esc('Relancer '+moN(d))}">Relancer</button>`:''}
/* Chez qui a choisi : une réponse, ou un silence qui dure, tient en une ligne sur l'Accueil ; elle s'en va quand on a regardé le Conducteur */
const moEtR=d=>{const u=moSeul(d);if(!u||!moEnvDe(d,u))return '';const c=S.condDay[d],s=moSt(d,u),r=moR(d,u),k=s==='oui'&&r&&r.v==='oui'?'oui':s==='auto'?'auto':s==='att'&&c.ra&&c.ra<=Date.now()?'tard':'';return k?k+'_'+d+'_'+u+'_'+(+c.at||0):''};
const moNeufs=()=>Object.keys(S.condDay||{}).filter(d=>d>=T()&&!moPas(d)).sort().map(d=>[d,moEtR(d)]).filter(([,k])=>k&&!(S.moVuR||{})[k]);
function moNouv(){const N=moNeufs(),a=L=>`data-a="modPlan" data-k="${L[0][0].slice(0,7)}"`,q=(k,un,pl,l)=>{const L=N.filter(([,x])=>x.startsWith(k));return L.length?[{t:L.length===1?un(moN(L[0][0]),moDu([L[0][0]])):pl(L.length),a:a(L),l}]:[]};
 return [...q('tard_',(n,d)=>n+' n’a pas encore répondu pour le culte '+d,n=>n+' personnes n’ont pas encore répondu pour conduire le culte','Relancer'),...q('oui_',(n,d)=>n+' a dit oui pour le culte '+d,n=>n+' réponses : oui pour conduire le culte','Voir'),...q('auto_',(n,d)=>n+' n’a pas répondu pour le culte '+d+' : accepté automatiquement',n=>n+' cultes acceptés automatiquement, sans réponse','Voir')]}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const v=ui.view;if(v&&v.type==='cond'&&!ui.modal&&ppIn()&&canMod()&&document.visibilityState==='visible'){const m=moMc(),W=moNeufs().filter(([d])=>moMv()?d.slice(0,7)===m:d===v.d);if(W.length){const V=S.moVuR=S.moVuR||{};W.forEach(([,k])=>V[k]=1);Object.keys(V).forEach(k=>{if(k.split('_')[1]<T())delete V[k]});save()}}}catch(e){console.warn('modération',e)}}}
/* Sans compte, et pas encore de réponse notée : le bouton mène au message privé */
const moSans1=d=>{const c=condDay(d);return ppIn()&&!moBr()[d]&&c&&!c.tour&&!moUs(c).length&&!c.rp};
/* Une date, la même ligne dans les deux vues : le nom, sa réponse, et « Changer » */
function moLi(d,jour){const ed=canMod()&&d>=T()&&!moPas(d),n=moPas(d)?'Pas de culte':moN(d),e=moPas(d)?'':canMod()?moEtat(d):moUs(moCh(d)).includes(myUid())?'c’est vous':siNon(d)?'à remplacer':'',s=[moPas(d)?'':moSpe(d),e==='Choisir un nom'?'':e].filter(Boolean).join(', '),h=agUp(pd(d).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})),x=`<span>${esc(n||'Personne encore')}${s?`<small>${esc(s)}</small>`:''}</span>`;
 return `<div class="csln molg${siNon(d)&&!moBr()[d]?' att':''}">${jour?`<div class="moja">${x}</div>`:`<button class="moja" data-a="moJd" data-k="${d}" aria-label="${esc('Ouvrir le déroulé du '+fmtL(d)+(n?', '+n:''))}"><em>${esc(h)}</em>${x}</button>`}${ed?'<div class="mobt">':''}${ed?moRlB(d):''}${ed?`<button class="dslk" data-a="moQ" data-k="${d}"${ui.moB?' disabled':''} aria-label="${esc((n?'Changer la personne du ':'Choisir la personne du ')+fmtL(d))}">${!n?'Choisir':moSans1(d)?'Écrire':'Changer'}</button>`:''}${ed?'</div>':''}</div>`}
/* Ce qui part : tout le mois depuis « Le mois », ce jour-là depuis « Ce dimanche » */
const moPart=()=>{const D=moEnvD(moMc());if(moMv())return D;const d=(ui.view||{}).d;return D.filter(x=>x===d&&(moBr()[d]||!(condDay(d)||{}).tour))};
function moEnvH(){if(!canMod())return '';const D=moPart();if(!D.length)return '';const nb=moQuiN(moMc(),D),adm=ppIn()&&!canDesig()&&isAdm();
 return `${adm?'<label class="f" for="mo_i">Sur instruction de (le Père ou le ministre principal)</label><input id="mo_i" maxlength="80" autocomplete="off">':''}<button class="n2btn nv cuwr" data-a="moEnv"${ui.moB?' disabled':''}>${ui.moB?'Un instant…':nb?`Enregistrer et prévenir ${nb===1?'une personne':nb+' personnes'}`:'Enregistrer'}</button><p class="prs">Chaque personne reçoit sa date en privé, et répond. Sans réponse après 48 h (16 h si le culte est proche), c’est accepté automatiquement.</p>`}
function moMoisV(){const m=moMc(),now=T().slice(0,7),ed=canMod(),tous=moDates(m),L=tous.filter(d=>d>=T()||m<now),vide=L.filter(d=>d>=T()&&!moPas(d)&&!moCh(d)).length;dsTitle(S.profile.eglise,'Conducteur','');
 const nv=`<div class="agn cunv"><button class="agb" data-a="moGo" data-k="-1" aria-label="Mois d’avant" ${m<=moAdd(now,-2)?'disabled':''}>${N2('<path d="M15 5l-7 7 7 7"/>',20)}</button><b aria-live="polite">${esc(agUp(moM(m))+' '+m.slice(0,4))}</b><button class="agb" data-a="moGo" data-k="1" aria-label="Mois d’après" ${m>=moAdd(now,6)?'disabled':''}>${N2('<path d="M9 5l7 7-7 7"/>',20)}</button></div>`;
 return `<div class="n2full prw cuw" data-keep="1">${moTog()}<p class="prs mosx">Qui conduit le culte, dimanche après dimanche.</p>${nv}${csC({c:'cubx mocd',t:vide&&ed?`${vide} ${vide>1?'dates attendent':'date attend'} un nom`:'Les cultes du mois',i:'star',k:'y',b:moFerme(m)?csNo('Vous lisez seulement les mois où vous conduisez un culte.'):L.map(d=>moLi(d)).join('')||csNo('Aucun culte à venir ce mois-ci.')})}${moEnvH()}${ed&&tous.length?'<button class="n2btn ol cuwr" data-a="moWa">Le message pour WhatsApp</button>':''}${ed?`<div class="moreg">${fold('moreg','Réglages',(({fixe:'toujours la même personne',tour:'à tour de rôle',manuel:'au cas par cas'})[S.moder.mode]||'au cas par cas')+', qui peut choisir',moRegl()+condDayCard())}</div>`:'<p class="prs">Cette liste se lit seulement entre ceux qui conduisent le culte et le ministre principal.</p>'}</div>`}
{const f=vCond;vCond=function(d){if(moMv()){ui.condD=d;return moMoisV()}const h=f.apply(this,arguments);if(!moVoit())return h;const q=canMod()&&d>=T()?csC({c:'cubx mocd',t:'Qui conduit ce culte',i:'star',k:'y',b:moLi(d,1)})+moEnvH():'';return h.replace(/^<div class="(n2full prw cuw|cuhd)"[^>]*>/,a=>a+moTog()).replace('<div class="cuts"',a=>q+a)}}
/* Les deux mots mènent au même endroit */

/* ---------- Choisir un nom ---------- */
A.moQ=el=>{const d=el.dataset.k;if(!canMod()||ui.moB||!(d>=T()))return;ui.modal={type:'moQ',d};modal()};
function moPose(d,n,u){const c=(S.condDay||{})[d],e=condDay(d);if(n&&e&&!e.tour&&!siNon(d)&&norm(e.n)===norm(n)&&(e.uid||'')===(u||''))delete moBr()[d];else if(!n&&!e)delete moBr()[d];else moBr()[d]={n,u:u||''};Object.keys(moBr()).forEach(x=>{if(x<T())delete moBr()[x]});save();ui.modal=null;const y=scrollY;render();scrollTo(0,y)}
A.moP=el=>{const M=ui.modal,g=M&&M.type==='moQ'&&moGens()[+el.dataset.k];if(g)moPose(M.d,g.n,g.u||moUid(g.n))};
A.moPx=()=>{const M=ui.modal;if(!M||M.type!=='moQ')return;const n=val('mo_n').trim().slice(0,80);formClr();if(!n){formErr('Écrivez le nom de la personne.','#mo_n');return}moPose(M.d,n,moUid(n))};
A.moRm=()=>{const M=ui.modal;if(M&&M.type==='moQ')moPose(M.d,'','')};
function moQH(M){const d=M.d,c=moCh(d),G=moGens(),m=d.slice(0,7),no=!moBr()[d]&&siNon(d);
 return `<p class="dsital">${esc(agUp(fmtL(d)))}${moSpe(d)?', '+esc(moSpe(d)):''}</p>${no?`<p class="prs"><b>${esc(no.n)} ne peut pas ce jour-là.</b></p>${rfBloc(d)}${rfRep(d)?'<h3>Choisir une autre personne</h3>':''}`:''}${no&&rfRep(d)?'':moVoix(d,c)}
 <div class="mogl">${G.map((g,i)=>{if(no&&rfRep(d)&&norm(no.n)===norm(g.n))return '';const on=c&&norm(c.n)===norm(g.n),X=moDates(m).filter(x=>x!==d&&norm(moN(x))===norm(g.n)).map(x=>+x.slice(8));return `<button class="csln" data-a="moP" data-k="${i}" aria-pressed="${!!on}"><span>${esc(g.n)}${X.length?`<small>déjà le ${X.join(' et le ')}</small>`:''}</span>${on?`<i class="mook">${N2('<path d="M5 12.5l4.5 4.5L19 7"/>',18)}</i>`:''}</button>`}).join('')}</div>
 <h3><label for="mo_n">${G.length?'Une autre personne':'Le nom de la personne'}</label></h3><input id="mo_n" list="mo_l" maxlength="80" autocomplete="off" placeholder="Prénom et nom"><datalist id="mo_l">${condNames().map(n=>`<option value="${esc(n)}">`).join('')}</datalist><button class="n2btn nv" data-a="moPx">Choisir ce nom</button>${c?'<button class="dslk n2all" data-a="moRm">Retirer le nom</button>':''}`}

/* ---------- Un seul envoi ---------- */
A.moEnv=()=>dpCall(async()=>{const m=moMc();if(ui.moB||!canMod()||!moOk(m))return;const D=moPart();if(!D.length)return;
 const adm=ppIn()&&!canDesig()&&isAdm(),instr=adm?val('mo_i').trim():'';if(adm&&!instr){formClr();formErr('Indiquez sur instruction de qui vous le faites.','#mo_i');return}
 if(ppIn()&&(!shareOn()||!realMember())){toast('Connectez-vous à votre compte pour enregistrer et prévenir.');return}
 ui.moB=1;render();let rate=0;const P={},ajoute=(u,l)=>{if(u&&u!==myUid())(P[u]=P[u]||[]).push(l)},sans=[];
 try{const N={},av={...(S.condDay||{})};for(const d of D){const c=moCh(d);N[d]=c?{n:c.n,uid:c.uid||'',...(c.L?{L:c.L,U:c.U||[]}:{}),by:actorName(),instr,at:Date.now(),pv:1,...moLim(d,c)}:{n:'',uid:'',by:actorName(),at:Date.now(),off:1}}
  /* Un nom n'est « enregistré » que si le serveur l'a pris : tout le mois, ou rien */
  if(ppIn()&&!await mdEcrit(m,N))rate=D.length;else for(const d of D){const c=N[d].n?N[d]:null,U=moUs(c),o=av[d];(S.condDay=S.condDay||{})[d]={...N[d],...(ppIn()?{sv:1}:{})};delete moBr()[d];U.forEach(u=>ajoute(u,d));if(c&&!U.length)sans.push(c.n);if(o&&o.pv)moUs(o).forEach(u=>{if(!U.includes(u))ajoute(u,'-'+d)});
   if(instr)condHist('Conducteur du '+fmtS(d)+' désigné (appliqué par l’administrateur).',instr)}
 if(rate<D.length){S.moEnvM=m;jlog('Culte','Qui conduit le culte, mois '+moDe(m)+' : enregistré')}save();
 let att=0,ref=[],ok=0;if(ppIn())for(const u of Object.keys(P)){const W=P[u].sort((a,b)=>a.replace('-','').localeCompare(b.replace('-',''))),G=W.filter(x=>x[0]!=='-'),r=await envEnv('mod',[u],{ti:G.length?moTi(G):'Un changement de date',w:W.join('\n'),d:(G[0]||W[0]).replace(/^-/,''),ref:'mo:'+m,li:rfLibres()});if(r===1)ok++;else if(r===0)att++;else ref.push(envNm(u))}
 toast(rate?mdS.ref?'Rien n’est enregistré : le serveur n’accepte pas ce compte pour choisir qui conduit.':'Rien n’est encore enregistré : vérifiez Internet, puis recommencez.':!ppIn()?'C’est enregistré. Dans une vraie église, chaque personne reçoit sa date.':'C’est enregistré.'+(ok?ok>1?` ${ok} personnes sont prévenues.`:' Une personne est prévenue.':'')+(att?' Le reste partira dès que le réseau revient.':'')+(ref.length?' À prévenir de vive voix : '+ref.join(', ')+'.':'')+(sans.length?` Sans compte ici : ${[...new Set(sans)].join(', ')}. Touchez « Écrire ».`:''))}
 finally{ui.moB=0;if(ui.view&&ui.view.type==='cond'){const y=scrollY;render();scrollTo(0,y)}}});
const moDu=G=>G.length===1?'du '+fmtL(G[0]):'des '+G.slice(0,-1).map(d=>+d.slice(8)).join(', ')+' et '+fmtL(G[G.length-1]).replace(/^\S+ /,'');
const moTi=G=>agUp(G.length===1?fmtL(G[0]):'les '+G.slice(0,-1).map(d=>+d.slice(8)).join(', ')+' et '+fmtL(G[G.length-1]).replace(/^\S+ /,''));
/* Une réponse « c'est noté » se lit sur la page du mois : elle n'encombre pas l'Accueil */
const moRang=()=>{envOut().forEach(x=>{if(x.k==='mod')x.nv=0});if(prD.en){const G=x=>x.k!=='mod'||x.v||moVif(x).some(l=>l.moins||moAttend(l.d)),R=prD.en.filter(x=>!G(x));/* acceptée automatiquement, elle quitte l'Accueil, mais « Je ne peux plus » doit encore pouvoir y répondre */if(R.length){prD.moA=[...R,...(prD.moA||[]).filter(x=>!R.some(y=>y.id===x.id))].slice(0,20);prD.en=prD.en.filter(G)}}};
/* Une demande ne garde que les dates encore vraies : à venir, et toujours confiées à cette personne */
const moVif=x=>moLg(x.w).filter(l=>{if(l.d<T())return false;const c=(S.condDay||{})[l.d];return l.moins?!condDayMe(l.d):!(c&&+c.at>x.at&&!condDayMe(l.d))});
{const f=dsAtt;dsAtt=function(){try{moRang()}catch(e){}/* On attend ma réponse pour conduire : une seule ligne, la première, jamais repliée sous « Et aussi » */
 const en=prD.en,D=ppIn()&&en?en.filter(x=>x.k==='mod'&&!x.v):[];let L;if(D.length)prD.en=en.filter(x=>!D.includes(x));try{L=f.apply(this,arguments)}finally{if(D.length)prD.en=en}
 L.unshift(...moNouv(),...D.map(x=>{const G=moVif(x).filter(l=>!l.moins&&moAttend(l.d)).map(l=>l.d);return {t:G.length?x.n+(x.rl?' attend votre réponse : conduire le culte ':' vous demande de conduire le culte ')+moDu(G):'Vous n’êtes plus attendu(e) pour conduire le culte',a:`data-a="envO" data-id="${esc(x.id)}"`,l:G.length?'Répondre':'Lire'}}));try{/* Chaque mois revient : si l'église prépare ainsi, le mois suivant se rappelle dans la dernière semaine */
 const n=moAdd(T().slice(0,7),1);if(S.moEnvM&&S.moEnvM<n&&canDesig()&&addD(T(),7).slice(0,7)===n&&!moDates(n).some(d=>moCh(d)))L.push({t:'Personne n’est encore choisi pour conduire les cultes '+moDe(n),a:`data-a="modPlan" data-k="${n}"`,l:'Choisir'})}catch(e){}return L}}

/* ---------- Celui ou celle qui conduit ---------- */
A.moJ=el=>{const M=ui.modal;if(!M||M.type!=='en'||M.busy)return;M.mm=val('en_m');if(M.mm===M.auto)M.mm='';M.non=M.non||[];const d=el.dataset.k,i=M.non.indexOf(d);if(i>=0)M.non.splice(i,1);else M.non.push(d);modal();const e=document.getElementById('en_m');if(e&&M.mm&&!M.non.length)e.value=M.mm};
/* Le téléphone de qui a choisi l'apprend aussitôt : une petite fiche (en:'mor') que seul le serveur d'avis lit. Une seule à la fois. */
async function moPrev(u){if(!u||u===myUid()||!prReal())return;const V=S.morId=S.morId||{},av=V[u],id='en'+envNow();try{await fsReq('PATCH',svPath(u,id)+'?currentDocument.exists=false',gmF({json:JSON.stringify({en:'mor',w:'Une réponse'}),at:Date.now(),uid:myUid(),st:'env'}));V[u]=id;save();if(av)fsReq('DELETE',svPath(u,av)).catch(()=>{})}catch(e){}}
/* Une date refusée prend le même chemin que « Je ne peux pas ce jour-là » : celui qui choisit le lit aussitôt */
A.moRep=()=>dpCall(async()=>{const M=ui.modal;if(!M||M.type!=='en'||M.busy)return;const x=M.x,N=(M.non||[]).slice(),m=val('en_m').trim(),pr=N.length&&M.pd||'';if(N.length&&rfVide('en_m',rfCulte(N,pr,x.uid)))return;M.busy=1;const b=document.querySelector('#modal [data-a=moRep]');if(b){b.disabled=true;b.textContent='Un instant…'}let ok=true;
 for(const d of N){if(!await mdNon(d)){ok=false;break}(S.condNon=S.condNon||{})[d]={u:myUid(),n:lsMoi(),at:Date.now()}}save();
 const tous=moVif(x).filter(l=>!l.moins);if(ok)for(const l of tous)if(!N.includes(l.d)&&!siNon(l.d)&&(moR(l.d,myUid())||{}).v!=='oui'&&!await mdRep(l.d,'oui')){ok=false;break}if(ok){const no=[...new Set([...(x.no||[]),...N])];ok=await envRep(x.id,no.length&&tous.every(l=>no.includes(l.d))?'non':'ok',m,no.length?{no,...(pr?{pd:pr}:{})}:null);if(ok){x.no=no;x.dpd=pr}}else toast('Pas envoyé : vérifiez Internet.');M.busy=0;if(!ok){if(ui.modal===M)modal();return}moPrev(x.uid);if(ui.modal===M)ui.modal=null;render();toast(pr?'Votre mot est parti. '+x.n+' vous dira si le '+fmtL(pr)+' convient.':N.length?'Votre mot est parti chez '+x.n+'.':'C’est noté. '+x.n+' le sait.'+(tous.some(l=>!cuJeu(l.d))?' C’est dans votre agenda, et l’Accueil le montrera trois jours avant.':''))});
{const f=envSh;envSh=function(M){const x=M.x;if(x.k!=='mod')return f.apply(this,arguments);const J=(L,a)=>L.map(l=>`<div class="csln"><em>${+l.d.slice(8)}</em><span>${esc(agUp(fmtL(l.d)))}${a?`<small>${a}</small>`:''}</span></div>`).join('');
 if(M.s){const W=moLg(x.w);return J(W.filter(l=>!l.moins))+J(W.filter(l=>l.moins),'date retirée')+x.to.map(t=>`<p class="prs">${t.rep?`<b>${esc(t.n)}</b> a répondu${t.m?' : « '+esc(t.m)+' »':'.'}`:t.ok===1?'Envoyé à '+esc(t.n)+'.':t.ok===-1?'Le serveur a refusé l’envoi à '+esc(t.n)+'.':'Pas encore parti chez '+esc(t.n)+' : cela partira dès que le réseau revient.'}</p>`).join('')}
 const V=moVif(x),O=V.filter(l=>!l.moins),R=V.filter(l=>l.moins),non=M.non||[];if(x.v&&!M.re)return `<div class="dsital">De la part de ${esc(x.n)}</div>${O.map(l=>`<div class="csln"><em>${+l.d.slice(8)}</em><span>${esc(agUp(fmtL(l.d)))}${siNon(l.d)?'<small>vous n’êtes pas libre</small>':''}</span></div>`).join('')}<p class="prs">${x.oui?esc(x.n)+' est d’accord avec le jour que vous avez proposé. '+MOPH:'Vous avez répondu'+(x.m?' : « '+esc(x.m)+' »':'.')}</p>`;
 return `<div class="dsital">De la part de ${esc(x.n)}</div>${O.length?`<p class="prt">${non.length===O.length?'Votre réponse :':'Vous conduisez le culte :'}</p>${O.map(l=>{const n=non.includes(l.d);return `<div class="csln mojr${n?' mono':''}"><span>${esc(agUp(fmtL(l.d)))}<small>${n?'vous n’êtes pas libre':esc([moSpe(l.d),moHr(l.d)&&'à '+moHr(l.d),moAv(l.d)].filter(Boolean).join(', '))}</small></span><button class="dslk" data-a="moJ" data-k="${l.d}" aria-pressed="${n}">${n?'Finalement, je peux':'Je ne peux pas'}</button></div>`}).join('')}${non.length===O.length?'':moSans(O)}`:''}${R.length?`<p class="prs">Vous n’êtes plus attendu(e) pour conduire ${R.map(l=>'le '+esc(fmtL(l.d))).join(', ni ')}.</p>`:''}
 ${non.length?rfCulteH(M):`<h3><label for="en_m">Un mot pour ${esc(x.n)}, si vous le souhaitez</label></h3><textarea id="en_m" rows="2" maxlength="900"></textarea>`}<button class="n2btn nv" data-a="moRep">${non.length?'Envoyer ma réponse':O.length?'J’accepte':'C’est noté'}</button>`}}
/* Sur l'Accueil : ce qui attend sa réponse, puis sa date à partir du jeudi (moMontre) ; rien pour un jour sans culte */
condDayHome=function(){const W=new Set((ppIn()?envL():[]).filter(x=>x.k==='mod'&&!x.v).flatMap(x=>moLg(x.w).filter(l=>!l.moins).map(l=>l.d))),D=moMontre();if(!D.length||W.has(D[0]))return '';const d=D[0],c=condDay(d),R=D.slice(1,4);
 return `<section class="card" id="condDayHome" style="border-left:4px solid var(--blue)"><h2>Vous conduisez le culte</h2><div class="small">${esc(fmtL(d))} · ${c.tour?'c’est votre tour':'désigné(e) par '+esc(c.by||'')}.${moSt(d,myUid())==='auto'?' <b>Votre réponse a été acceptée automatiquement.</b>':''} ${MOPH} Pour ce culte seulement : vous préparez et validez le déroulé au nom du ministre principal.${R.length?' Ensuite : '+R.map(x=>'le '+esc(fmtL(x))).join(', ')+'.':''}</div><button class="mini" data-a="condGo2" data-k="${d}" style="margin-top:8px">Ouvrir le conducteur</button> <button class="btn3 mini" data-a="modPlan" data-k="${d.slice(0,7)}" style="margin-top:8px">Voir le mois</button> <button class="btn3 mini" data-a="siNonO" data-k="${d}" style="margin-top:8px">${['auto','oui'].includes(moSt(d,myUid()))?'Je ne peux plus':'Je ne peux pas ce jour-là'}</button></section>`};

/* ---------- Le message pour le groupe WhatsApp ----------
   WhatsApp s'ouvre avec le texte ; c'est la personne qui choisit le groupe et envoie. */
const moTx=()=>{const c=churchCfg(),t=S.moTx||(S.moTx={});return {de:t.de==null?c.devise||'':t.de,vi:t.vi==null?((((S.org||{}).eglises||[]).find(e=>e.code===chCode()||e.id===(S.org||{}).me)||{}).ville||(c.reg||{}).ville||''):t.vi,mot:t.mm===moMc()?t.mot||'':'',ve:t.ve||''}};
const moD2=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(2,4);
function moTexte(m,t){const j=pd(T());return [String(S.profile.eglise||'').toUpperCase()+'.',t.de.trim(),'',('Planning de la modération pour le mois '+moDe(m)+' '+m.slice(0,4)).toUpperCase()+'.','','DATES MODÉRATION',
 ...moDates(m).map(d=>moD2(d)+' '+(moPas(d)?'Pas de culte':(siNon(d)&&!moBr()[d]?'':moN(d))||'à désigner')+(!moPas(d)&&moSpe(d)?' ('+moSpe(d)+')':'')),'',
 `Fait ${t.vi.trim()?'à '+t.vi.trim()+', ':''}le ${pad(j.getDate())} ${agUp(MOISF[j.getMonth()])} ${j.getFullYear()}`,t.mot.trim(),...(t.ve.trim()?['',t.ve.trim()]:[])].filter((l,i,a)=>l||i===2||i>3&&a[i-1]).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
const moWaU=()=>'https://wa.me/?text='+encodeURIComponent(moTexte(moMc(),moTx()));
A.moWa=()=>{if(!canMod())return;ui.modal={type:'moW'};modal()};
A.moCop=async()=>{try{await navigator.clipboard.writeText(moTexte(moMc(),moTx()));toast('Message copié')}catch(e){toast('Appuyez longtemps sur le message pour le copier')}};
const moWH=()=>{const t=moTx(),m=moMc(),n=Object.keys(moBr()).some(d=>d.slice(0,7)===m),F=(k,l,p,x)=>`<label class="f" for="mw_${k}">${l}</label><input id="mw_${k}" maxlength="${x||120}" value="${esc(t[k])}" placeholder="${p}" autocomplete="off">`;
 return `${n?'<p class="prs"><b>Des noms ne sont pas encore enregistrés.</b> Enregistrez-les d’abord, pour que chacun lise la même chose.</p>':''}<div class="motx" id="mo_tx">${esc(moTexte(m,t))}</div><div class="dpwa"><a class="n2pl nv dpgo" id="mo_go" target="_blank" rel="noopener" href="${esc(moWaU())}">Ouvrir WhatsApp</a><button class="n2pl" data-a="moCop">Copier le message</button></div><p class="prs">WhatsApp s’ouvre avec ce message. Vous choisissez le groupe, puis vous envoyez.</p>
 ${F('mot','Un mot pour finir, si vous voulez','Bon mois à tous')}${F('ve','Un verset, si vous voulez','Jean 10:16')}${F('de','La phrase sous le nom de l’église','La devise de l’église')}${F('vi','Fait à','La ville')}`};
document.addEventListener('input',e=>{const k=(/^mw_(mot|ve|de|vi)$/.exec(e.target&&e.target.id||'')||[])[1];if(!k||!ui.modal||ui.modal.type!=='moW')return;const t=S.moTx||(S.moTx={});t[k]=e.target.value;if(k==='mot')t.mm=moMc();save();const a=document.getElementById('mo_tx'),b=document.getElementById('mo_go');if(a)a.textContent=moTexte(moMc(),moTx());if(b)b.href=moWaU()});
{const f=modal0;modal0=function(){const M=ui.modal;if(M&&M.type==='moQ')return fenN('Qui conduit ce culte ?',moQH(M)+'<button class="dslk n2all" data-a="close">Fermer</button>');if(M&&M.type==='moW')return fenN('Le message pour WhatsApp',moWH()+'<button class="dslk n2all" data-a="close">Fermer</button>');return f.apply(this,arguments)}}

/* ---------- Les portes ---------- */
{const f=srchMods;srchMods=function(){const L=f.apply(this,arguments);if(moVoit())L.push(['Conducteur : qui conduit le culte','moderation moderateur conduire conduite culte dimanche planning mois tour de role designer whatsapp','modPlan','',1]);return L}}
