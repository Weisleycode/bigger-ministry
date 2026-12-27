/* ============ LES DROITS SUIVENT LES NOMINATIONS ============
   Une place donnée, changée, suspendue ou terminée ouvre et ferme les espaces toute seule, sans rouvrir l'application.
   Rien n'est cru sur parole : les places viennent de org/{c}/place, les ministres de pub/{c}/acl/aud, l'accès de events/join_{uid}. */
const dvReel=()=>!!(ME&&ME.real),dvSus=()=>dvReel()&&!!S.account&&S.account.status==='suspendu';
const dvMpL=()=>((S.acl||{}).mp)||[],dvMpDit=()=>accRoles().some(r=>MPK.includes(r));
/* Ministre principal : la liste du serveur d'abord. Sans liste, la personne qui a ouvert l'espace, ou celle que le serveur a inscrite. */
iAmMp=function(){if(!dvReel()||dvSus())return false;const L=dvMpL(),u=myUid();if(L.length)return L.includes(u);return dvMpDit()&&(!!(S.account||{}).creator||quR(u).includes('mp'))};
/* Suspendue, la personne garde ses places en mémoire, sans pouvoir s'en servir */
{const f=mySvc;mySvc=function(){return dvSus()?[]:f()}}
{const f=plA;plA=function(u,k){return dvSus()&&u===myUid()?null:f(u,k)}}
/* Les casquettes d'une vraie personne, recalculées à chaque changement ; ce qui est enregistré dans son compte ne bouge pas */
plEsp=function(){if(!dvReel())return;const me=myUid(),SV=Object.values(SRVMAP),o=ME._or||{role:ME.role,roles:ME.roles};let F=(o.roles||[o.role]).slice();const P=Object.values(S.places||{}).filter(p=>p.u===me);
 if(dvSus())F=['membre'];
 else{if(placeOn()){const veut=P.filter(p=>p.st==='active'&&LRANK[p.l]>=LRANK.adj).map(p=>p.k==='finances'?'tresorier':p.k).filter(k=>SV.includes(k)),fini=P.filter(p=>p.st==='ended').map(p=>p.k==='finances'?'tresorier':p.k);
   F=F.filter(r=>!SV.includes(r)||veut.includes(r)||iAmMp()&&!fini.includes(r));veut.forEach(k=>{if(!F.includes(k))F.push(k)})}
  else (ME.parPlace||[]).forEach(k=>{if(!F.includes(k))F.push(k)});
  /* Inscrit(e) comme assistant(e) par le ministre principal : l'espace vient avec */if(quR(me).includes('as')&&!F.includes('assistant'))F.push('assistant');
  if(S.acl){const m=[...(S.acl.min||[]),...dvMpL()].includes(me);if(m){S.dvMin=1;if(!F.includes('pasteur'))F.unshift('pasteur')}else if(S.dvMin)F=F.filter(r=>r!=='pasteur')}}
 F=[...new Set(F)];if(F.length>1)F=F.filter(r=>r!=='membre');if(!F.length)F=['membre'];
 const A0=ME.roles||[ME.role],def=(k,v)=>Object.defineProperty(ME,k,{value:v,enumerable:false,configurable:true});def('_or',o);def('parPlace',F.filter(r=>SV.includes(r)));
 def('toJSON',function(){const x=Object.assign({},this);x.role=o.role;if(o.roles)x.roles=o.roles;else delete x.roles;return x});
 if(F.length===A0.length&&F.every(r=>A0.includes(r)))return;
 ME.role=F.includes(ME.role)?ME.role:F[0];if(F.length>1)ME.roles=F;else delete ME.roles;dvPlace()};
/* La page ouverte n'est plus à cette personne : retour à l'Accueil */
function dvPlace(){const R=ME.roles||[ME.role],v=ui.view;let hors=false;if(ui.homeR&&!R.includes(ui.homeR[0]))ui.homeR=null;if(!R.includes(ui.role)){ui.role=ME.role;hors=!!(v&&(v.type==='dsEsp'||v.type==='eq'||v.type==='treso'))}
 if(v&&v.type==='dsEsp'&&v.r&&!R.includes(v.r)||v&&v.type==='mdept'&&v.k&&!deptAvail().includes(v.k)||hors){ui.view=null;ui.tab='jour'}
 if(!ui.modal&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))render()}
/* Dire ce qui a changé, une fois, avec des mots simples */
const dvNm=k=>k==='pasteur'?'Mon ministère':k==='admin'?'Administration':k==='assistant'?'Assistance':k==='tresorier'||k==='finances'?'Trésorerie':RSH[k]||DEPTS[k]||k;
function dvEtat(){const o={};(ME.roles||[ME.role]).forEach(r=>{if(r!=='membre'&&!DEPTS[r])o[r]='oui'});if(!dvSus())mySvc().forEach(x=>{if(DEPTS[x.k]&&x.k!=='finances')o[x.k]=x.l||'equipe'});return o}
function dvDire(){if(!dvReel()||!placeOn()&&!dvSus())return;const n=dvEtat(),v=S.dvVu,j=JSON.stringify(n);if(v&&JSON.stringify(v)===j)return;S.dvVu=n;save();if(!v||dvSus())return;const M=[];
 Object.keys(n).forEach(k=>{if(!v[k])M.push('Votre espace «\u00a0'+dvNm(k)+'\u00a0» est ouvert.');else if(v[k]!==n[k])M.push(dvNm(k)+' : vous êtes maintenant '+svLv[n[k]]+'.')});Object.keys(v).forEach(k=>{if(!n[k])M.push('Votre espace «\u00a0'+dvNm(k)+'\u00a0» est fermé.')});if(M.length)toast(M.slice(0,3).join(' '))}
{const f=placesPull;placesPull=async function(){const r=await f.apply(this,arguments);try{plEsp();dvDire()}catch(e){}return r}}
/* Une vérification légère : seulement ce qui concerne cette personne. Le reste n'est relu que si quelque chose a changé. */
let dvB=0,dvT=0;
async function dvSuivi(force){if(!dvReel()||!shareOn()||!chCode()||dvB||!force&&Date.now()-dvT<20000)return;dvB=1;dvT=Date.now();try{
  const s0=(S.account||{}).status;if(s0==='en attente')await joinCheck();else if(!(S.account||{}).creator)await suspCheck();if(s0!==(S.account||{}).status){plEsp();dvPlace()}
  if(!realMember())return;const me=myUid(),a0=JSON.stringify(S.acl||0);await aclLoad();if(a0!==JSON.stringify(S.acl||0)){save();plEsp();dvPlace()}
  if(S.placesOn){const j=await fsReq('POST','org/'+encodeURIComponent(chCode())+':runQuery',{structuredQuery:{from:[{collectionId:'place'}],where:{fieldFilter:{field:{fieldPath:'u'},op:'EQUAL',value:{stringValue:me}}},limit:40}});
   const sg=L=>L.map(p=>[p.k,p.l,p.st,p.src].join()).sort().join('|'),N=(Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>{const o={};Object.entries(x.document.fields||{}).forEach(([k,z])=>o[k]=fsV(z));return o});
   if(sg(N)!==sg(Object.values(S.places||{}).filter(p=>p.u===me)))await placesPull(true)}else await placesPull();
  await dvTient();await dvOuvre();plEsp();dvDire()}catch(e){}finally{dvB=0}}
setInterval(()=>{if(document.visibilityState==='visible')dvSuivi()},45000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')dvSuivi()});addEventListener('online',()=>dvSuivi());setTimeout(()=>dvSuivi(true),6000);
/* Administrateur nommé ou retiré : tout de suite, sans recharger la page */
admApplyMe=function(on){if(!dvReel())return;const o=ME._or||{role:ME.role,roles:ME.roles};let R=(o.roles||[o.role]).slice();if(on===R.includes('admin')||!on&&(S.account||{}).creator)return;
 R=on?[...R,'admin']:R.filter(r=>r!=='admin');if(R.length>1)R=R.filter(r=>r!=='membre');if(!R.length)R=['membre'];const n={role:R[0],roles:R.length>1?R:undefined};Object.defineProperty(ME,'_or',{value:n,enumerable:false,configurable:true});
 try{const P=JSON.parse(localStorage.getItem('bm-real')||'null');if(P){P.role=n.role;if(n.roles)P.roles=n.roles;else delete P.roles;localStorage.setItem('bm-real',JSON.stringify(P))}}catch(e){}plEsp();dvDire();save()};
/* ---------- Tenir la liste : accueillir un ministre l'y inscrit, suspendre ferme aussi l'accès de l'équipe ---------- */
async function dvListe(fn){await aclLoad();const me=myUid(),a=S.acl,o=a?{min:a.min.slice(),mr:a.mr.slice(),mp:a.mp.slice()}:{min:Object.keys(S.qui||{}).filter(u=>quA(u,'mp','ps')),mr:[],mp:Object.keys(S.qui||{}).filter(u=>quR(u).includes('mp'))};
 if(!a){if(isMinistreC()&&!o.min.includes(me))o.min.push(me);if(dvMpDit()&&!o.mp.includes(me))o.mp.push(me)}const av=JSON.stringify(o);fn(o);if(a&&av===JSON.stringify(o))return;const L=v=>({arrayValue:{values:[...new Set(v)].map(s=>({stringValue:s}))}});
 await fsReq('PATCH','pub/'+chCode()+'/acl/aud',{fields:{min:L(o.min),mr:L(o.mr),mp:L(o.mp.slice(0,10)),by:{stringValue:me},at:{integerValue:String(Date.now())}}});S.acl={...o,by:me,at:Date.now()};ui.aclD=null;save()}
{const f=realAccept;realAccept=function(x){const r=f.apply(this,arguments);const t=String((x||{}).role||''),mp=/(^|, )(Ministre principal|Co-ministre principal|Co-fondateur|Fondateur)/.test(t),mi=mp||/(^|, )(Ministre consacré|Ancien berger)/.test(t);
 if(dvReel()&&x&&x.uid&&mi&&((S.account||{}).creator||iAmMp()))dvListe(o=>{if(!o.min.includes(x.uid))o.min.push(x.uid);o.mr=o.mr.filter(u=>u!==x.uid);if(mp&&!o.mp.includes(x.uid))o.mp.push(x.uid)}).then(()=>dvTient(true)).catch(()=>toast(x.name+' est accueilli(e). La liste des ministres n’a pas pu être mise à jour : Gouvernance, puis « Qui reçoit les annonces réservées ».'));return r}}
async function dvEquipe(u,remet){const g=await churchGet();if(!g||g.denied||g.owner!==myUid()||u===g.owner)return;const us=g.staffUids||[],dedans=us.includes(u);if(!remet&&dedans){const m=((S.joinReqs||[]).find(x=>x.uid===u)||{}).email||'';(S.dvStaff||(S.dvStaff={}))[u]=m;save();await churchSave((g.staff||[]).filter(e=>e!==m),false,us.filter(x=>x!==u))}
 else if(remet&&(S.dvStaff||{})[u]!==undefined){const m=S.dvStaff[u];await churchSave(m?[...new Set([...(g.staff||[]),m])]:g.staff||[],false,[...us,u]);delete S.dvStaff[u];save()}}
{const f=A.memSuspOk;A.memSuspOk=function(){const u=(ui.modal||{}).uid;const r=f.apply(this,arguments);if(u&&(S.revoked||{})[u])dvEquipe(u).catch(()=>toast('L’accès d’équipe reste à retirer : réessayez.'));return r}}
{const f=A.memBack;A.memBack=function(el){const u=el.dataset.k;const r=f.apply(this,arguments);dvEquipe(u,1).catch(()=>{});return r}}
/* ---------- Avant l'arrivée du ministre principal ----------
   La personne qui a ouvert l'espace reçoit les services qu'elle a demandés, jamais la trésorerie. À son arrivée, le ministre principal reçoit la charge et confirme. */
const dvMpAbs=()=>!dvMpL().length&&!Object.keys(S.qui||{}).some(u=>quR(u).includes('mp'));
const dvRole=async u=>{const j=await fsReq('GET','org/'+encodeURIComponent(chCode())+'/roles/'+encodeURIComponent(u)).catch(()=>null);const o={};Object.entries((j&&j.fields)||{}).forEach(([k,z])=>o[k]=fsV(z));return o};
const dvRoleW=(u,f,st)=>fsReq('PATCH','org/'+encodeURIComponent(chCode())+'/roles/'+encodeURIComponent(u),fsDoc({f,state:st||'active',by:myUid(),at:Date.now()}));
let dvTs='';
async function dvOuvre(){const a=S.account||{};if(!a.creator||iAmMp()||dvSus()||!placeOn()||!S.acl&&!S.qui||!dvMpAbs())return;const L=myPend().filter(x=>DEPTS[x.k]&&!['finances','tresorier'].includes(x.k)&&!((S.places||{})[x.k+'__'+myUid()]||{}).motif);if(!L.length)return;
 const c=encodeURIComponent(chCode()),me=myUid(),g=await churchGet();if(!g||g.owner!==me)return;let r=await dvRole(me);
 if(!r.f){const o=await fsReq('GET','org/'+c).catch(e=>e.code===403?null:'x');if(o==='x')return;if(!o)await fsReq('PATCH','org/'+c+'?currentDocument.exists=false',fsDoc({owner:me,model:({A:'A',B:'B',C:'C'})[(govS().m||'').toUpperCase()]||'B',name:S.profile.eglise||''})).catch(()=>{});await dvRoleW(me,['mp','admin']);r=await dvRole(me)}
 if(r.state!=='active'||!(r.f||[]).includes('mp'))return;
 for(const x of L){await plWrite({k:x.k,u:me,l:x.l,st:'active',src:'attente',n:meFull()});plHist('place','Ouvert en attendant le ministre principal : '+meFull()+' · '+LVLN[x.l]+' · '+DEPTS[x.k],me,x.k)}await placesPull(true)}
/* La charge sur le serveur suit la liste, si la liste a été tenue par qui en a le droit */
async function dvTient(force){const a=S.account||{};if(!dvReel()||!dvMpL().length||!(a.creator||iAmMp()))return;const me=myUid(),k=JSON.stringify(dvMpL());if(!force&&dvTs===k)return;const moi=await dvRole(me);if(moi.state!=='active'||!(moi.f||[]).includes('mp')){dvTs=k;return}
 const g=a.creator?await churchGet():null,by=S.acl.by;if(!(by===me||g&&g.owner===by||((await dvRole(by)).f||[]).includes('mp')))return;
 for(const u of dvMpL())if(u!==me){const r=await dvRole(u);if(r.state!=='active'||!(r.f||[]).includes('mp'))await dvRoleW(u,[...new Set([...(r.state==='active'?r.f||[]:[]),'mp'])])}
 const T1=await fsReq('GET','org/'+encodeURIComponent(chCode())+'/roles?pageSize=100').catch(()=>null);for(const d of (T1&&T1.documents)||[]){const u=d.name.split('/').pop(),f=fsV(d.fields.f)||[];if(u!==me&&fsV(d.fields.state)==='active'&&f.includes('mp')&&!dvMpL().includes(u)){const n=f.filter(x=>x!=='mp');await dvRoleW(u,n,n.length?'active':'ended')}}
 if(!dvMpL().includes(me)){const n=(moi.f||[]).filter(x=>x!=='mp');await dvRoleW(me,n,n.length?'active':'ended')}dvTs=k}
{const f=A.aclSave;A.aclSave=async function(){const r=await f.apply(this,arguments);try{await dvTient(true);plEsp()}catch(e){}return r}}
DS_TODAY.unshift(['dvConf','Des services ouverts sont à confirmer',1]);
const dvAtt=()=>Object.values(S.places||{}).filter(p=>p.st==='active'&&p.src==='attente');
function dvCard(){if(!dvReel()||!placeOn())return '';const me=myUid(),L=dvAtt();if(iAmMp()){const O=L.filter(p=>p.u!==me);if(!O.length)return '';
  return `<section class="card" id="dvConf" data-noclip="1"><h2>Ouvert avant votre arrivée</h2><div class="small">Ces services ont été ouverts pour que le travail commence. À vous de confirmer.</div>${O.map(p=>`<div class="pn" style="margin-top:10px"><div><b>${esc(p.n||'')}</b></div><div class="small">${esc(LVLN[p.l])} · ${esc(DEPTS[p.k])}</div><div class="row2" style="margin-top:8px"><button data-a="dvOk" data-u="${esc(p.u)}" data-k="${esc(p.k)}">Confirmer</button><button class="btn2" data-a="retOpen" data-k="${esc(p.k)}" data-u="${esc(p.u)}" data-n="${esc(p.n||'')}" data-l="${esc(p.l)}" data-s="place">Mettre fin</button></div></div>`).join('')}</section>`}
 const M=L.filter(p=>p.u===me);return M.length?`<section class="card" id="dvConf" data-noclip="1"><h2>En attendant le ministre principal</h2><div class="small">${esc(mtAnd(M.map(p=>DEPTS[p.k])))} : ouvert pour vous dès maintenant. Le ministre principal confirmera à son arrivée.</div></section>`:''}
A.dvOk=async el=>{const d=el.dataset,p=(S.places||{})[d.k+'__'+d.u];if(!p||!iAmMp())return;try{await plWrite({k:p.k,u:p.u,l:p.l,st:'active',src:'confirmation',n:p.n||''});plHist('place','Place confirmée : '+(p.n||'')+' · '+LVLN[p.l]+' · '+DEPTS[p.k],p.u,p.k);render();toast('Confirmé : '+(p.n||'')+', '+DEPTS[p.k])}catch(e){toast('Le serveur a refusé. Réessayez dans un instant.')}};
{const f=fnInsert;fnInsert=function(){f.apply(this,arguments);const m=document.getElementById('main'),v=ui.view;if(!m||m.querySelector('#dvConf')||!(!v&&ui.tab==='jour'&&iAmMp()||v&&(v.type==='gov'&&iAmMp()||v.type==='hats'&&!v.serv)))return;const h=dvCard();if(!h)return;const p=!v&&m.querySelector('.pins');if(p)p.insertAdjacentHTML('afterend',h);else m.insertAdjacentHTML('afterbegin',h)}}
setTimeout(()=>{try{plEsp()}catch(e){}},0);
