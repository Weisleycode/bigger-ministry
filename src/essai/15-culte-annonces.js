/* ---------- v112 : le conducteur du culte — partagé, préparé par l’équipe, validé par le ministre principal ---------- */
DEPTS.conduite='Conduite du culte';SVCK.srv_conduite='conduite';
function condLead(){try{return mySvc().some(x=>x.k==='conduite'&&(x.l==='resp'||x.l==='adj'))}catch(e){return false}}
function condCrew(){try{return mySvc().some(x=>x.k==='conduite')}catch(e){return false}}
function condMp(){return (ME&&ME.real?iAmMp():gP())||condLead()}
function condOk(d){return (S.condOk||{})[d]||null}
function condEdItem(x){return !isChant()||/louange/i.test(x.title||'')}
function condFindD(id){const C=S.conducteurs||{};return Object.keys(C).find(d=>(C[d]||[]).some(x=>x.id===id))}
function condTouch(d){if(!d)return;const n=Date.now();S.condTouched=S.condTouched||{};S.condTouched[d]=n;S.condU=S.condU||{};S.condU[d]=n}
document.addEventListener('change',e=>{const t=e.target;const f=t&&t.dataset&&t.dataset.f;if(f&&f.startsWith('cnd:')){condTouch(condFindD(f.split(':')[1]))}},true);
{const w=k=>{const f=A[k];A[k]=function(el,ev){const d=el&&el.dataset&&el.dataset.k;const ok=condOk(d);if(ok&&!condMp()){toast('Le conducteur est validé par le ministre principal : lui seul le modifie.');return}const r=f(el,ev);condTouch(d);return r}};['cMv','cDel','cAdd'].forEach(w)}
/* Partage (vraie église) : chaque version porte l’heure ; la validation vient du ministre principal */
function condTrust(u,lock){if(u===myUid())return true;const p=(S.svcDir||[]).find(x=>x.uid===u);if(!p)return false;const lead=(p.d||[]).some(x=>x.k==='conduite'&&(x.l==='resp'||x.l==='adj'));const mpOk=(p.ps&&(p.mp||!(S.svcDir||[]).some(x=>x.mp)))||lead;if(lock)return !!mpOk;return !!(mpOk||p.ps||p.as||(p.d||[]).some(x=>(x.k==='chant'&&x.l!=='equipe')||x.k==='conduite'))}
{const p=feedPut;feedPut=function(kind,id,obj){if(kind==='svc'&&obj&&typeof obj==='object'){try{obj.as=((ME&&ME.roles)||[ui.role]).includes('assistant')?1:0}catch(e){}}return p(kind,id,obj)}}
function condShare(){if(!(ME&&ME.real)||!shareOn()||!realMember()||!canCond())return;const T0=addD(T(),-1);
 Object.keys(S.condTouched||{}).forEach(d=>{if(d<T0)return;const o={d,L:S.conducteurs[d]||[],sl:(S.setlists[d]||[]).map(x=>(S.songs.find(y=>y.id===x.songId)||{}).title).filter(Boolean),ok:condOk(d),u:S.condTouched[d],by:meFull()};
  const js=JSON.stringify([o.L,o.sl,o.ok]);const key='bm-cond-'+d+'-'+myUid();if(localStorage.getItem(key)===js)return;feedPut('cond','cond_'+d+'_'+myUid(),o).then(()=>{if(!cloud.shareErr)try{localStorage.setItem(key,js)}catch(e){}})})}
{const f=svcApply;svcApply=function(L){f(L);try{const by={};(L||[]).filter(x=>x.kind==='cond').forEach(x=>{const o=x.o||{};if(!o.d||!Array.isArray(o.L))return;(by[o.d]=by[o.d]||[]).push({...o,w:x.uid})});
 S.condU=S.condU||{};S.condOk=S.condOk||{};S.condSL=S.condSL||{};
 Object.entries(by).forEach(([d,V])=>{
  // la validation la plus récente du ministre principal (ou sa réouverture)
  const locks=V.filter(v=>condTrust(v.w,true)||condDayU(d,v.w)).sort((a,b)=>(+b.u||0)-(+a.u||0));const lockV=locks[0];
  /* >= : le même déroulé, d'abord reçu comme celui d'un équipier, peut se révéler validé par la personne qui conduit ce jour-là */if(lockV&&(+lockV.u||0)>=(+S.condU[d]||0)){S.condOk[d]=lockV.ok||null}
  const ok=S.condOk[d];
  const cand=V.filter(v=>ok?(condTrust(v.w,true)||condDayU(d,v.w)):condTrust(v.w,false)||condDayU(d,v.w)).sort((a,b)=>(+b.u||0)-(+a.u||0))[0];
  if(cand&&(+cand.u||0)>(+S.condU[d]||0)&&cand.w!==myUid()){const had=!!(S.conducteurs[d]);S.conducteurs[d]=cand.L;S.condSL[d]=cand.sl||[];S.condU[d]=+cand.u;
   if(ok&&had&&(+cand.u||0)>(+ok.at||0)+60000){S.condChg=S.condChg||{};S.condChg[d]={by:cand.by,at:+cand.u};try{toast('Le conducteur du '+fmtS(d)+' a été modifié par '+(cand.by||'le ministre principal')+'.')}catch(e){}}
   save()}
 })}catch(e){}}}
function condLockCard(d){const ok=condOk(d);const chg=(S.condChg||{})[d];
 if(ok)return `<section class="card" id="condLock" style="border-left:4px solid var(--blue)"><h2>✓ Conducteur validé</h2><div class="small">Validé par ${esc(ok.by||'le ministre principal')} (${esc(fmtS(ok.d||T()))}). Maintenant, seuls le ministre principal et la conduite du culte qu’il a nommée le modifient ; chaque changement prévient l’équipe.</div>${chg&&chg.at>(ok.at||0)?`<div class="small" style="margin-top:4px"><b>Modifié après validation</b> par ${esc(chg.by||'')} (${new Date(chg.at).toLocaleString('fr-FR',{weekday:'short',hour:'2-digit',minute:'2-digit'})}).</div>`:''}${condMp()?`<button class="btn3 mini" data-a="condReopen" data-k="${d}" style="margin-top:8px">Rouvrir pour l’équipe</button>`:''}</section>`;
 return `<section class="card" id="condLock"><h2>En préparation</h2><div class="small">L’assistant(e) et la louange préparent le déroulé (la louange remplit son moment et ses chants). ${condMp()?(condDayMe(d)&&!condMpOnly()?'Vous conduisez ce culte (désigné(e) pour cette date) : quand il vous convient, validez-le.':condLead()&&!(ME&&ME.real?iAmMp():gP())?'Vous conduisez le culte par délégation du ministre principal : quand il vous convient, validez-le.':'Quand il vous convient, validez-le : ensuite, seuls vous et la conduite du culte que vous avez nommée le modifiez.'):'Le ministre principal le validera, ou le responsable de la conduite du culte qu’il a nommé (et ses remplaçants formés) : c’est lui qui a autorité sur le déroulement du culte.'}</div>${condMp()?`<button class="mini" data-a="condValid" data-k="${d}" style="margin-top:8px">Valider le conducteur</button>`:''}</section>`}
Object.assign(A,{
 condValid:el=>{const d=el.dataset.k;if(!condMp())return;S.condOk=S.condOk||{};S.condOk[d]={by:actorName(),d:T(),at:Date.now(),uid:myUid()};condTouch(d);ui.condEdit=false;jlog('Culte','Conducteur du '+fmtS(d)+' validé');save();render();toast('Conducteur validé. L’équipe le voit tel quel ; vous seul pouvez encore le modifier.')},
 condReopen:el=>{const d=el.dataset.k;if(!condMp())return;S.condOk[d]=null;condTouch(d);jlog('Culte','Conducteur du '+fmtS(d)+' rouvert à l’équipe');save();render();toast('Rouvert : l’assistant(e) et la louange peuvent de nouveau le préparer.')}
});
{const f=postRender;postRender=function(){f();try{condShare()}catch(e){}}}

/* Notre manière de conduire le culte : écrite par le ministre principal ou le responsable de la conduite ; sert à former les remplaçants */
function condGuideCard(){const g=S.condGuide||{};const can=condMp();const e=ui.condGEd&&can;
 return fold('condg','Notre manière de conduire le culte',g.t?'Écrit par '+esc(g.by||'')+' · pour former les remplaçants':'Les préceptes du Père, le style de l’église, la formation',
 `<div class="small">Le responsable de la conduite du culte forme lui-même ses remplaçants : selon les préceptes donnés par le Père, le style de l’église, une formation, et surtout selon la révélation de Dieu. L’application garde les repères écrits ; elle ne remplace pas la conduite de l’Esprit.</div>`+
 (e?`<textarea id="cg_t" rows="8" style="margin-top:8px" placeholder="Préceptes donnés par le Père, style de notre église, ce qu’un remplaçant doit savoir…">${esc(g.t||'')}</textarea><button class="mini" data-a="condGSave" style="margin-top:6px">Enregistrer</button>`:
 `${g.t?`<div style="white-space:pre-wrap;margin-top:8px">${esc(g.t)}</div>`:'<div class="muted" style="margin-top:8px">Pas encore écrit.</div>'}${can?`<button class="btn3 mini" data-a="condGEd" style="margin-top:6px">${g.t?'Modifier':'Écrire nos repères'}</button>`:''}`)+
 `<h3 style="margin-top:10px">Former un remplaçant</h3><div class="small">Le responsable de la conduite du culte l’ajoute dans son équipe (Mon service › Conduite du culte › Équipe) comme <b>adjoint(e)</b> : c’est un remplaçant formé, qui peut valider le conducteur quand le responsable n’est pas là. Le ministre principal le voit et peut revenir dessus.</div>`)}
Object.assign(A,{condGEd:()=>{ui.condGEd=1;render()},condGSave:()=>{if(!condMp())return;S.condGuide={t:val('cg_t'),by:actorName(),at:Date.now()};ui.condGEd=0;jlog('Culte','Repères de la conduite du culte mis à jour');save();try{if(ME&&ME.real&&shareOn())feedPut('condg','condg_'+myUid(),S.condGuide)}catch(e){}render();toast('Enregistré. Toute l’équipe du culte le voit.')}});
{const f=svcApply;svcApply=function(L){f(L);try{(L||[]).filter(x=>x.kind==='condg'&&condTrust(x.uid,true)).forEach(x=>{const o=x.o||{};if((+o.at||0)>(+(S.condGuide||{}).at||0))S.condGuide=o})}catch(e){}}}

/* ---------- v113 : le conducteur du jour — désigné pour un seul culte ---------- */
function condMpOnly(){let f=false;try{f=isFond()}catch(e){}return (ME&&ME.real?iAmMp():gP())||f}
/* Une seule réponse à « qui conduit ce culte » : la personne désignée pour ce jour, sinon le tour de rôle */
function condDay(d){const c=(S.condDay||{})[d];if(c&&c.n)return c;if(c&&c.off)return null;const L=moderTour(d);return L.length?{n:L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:L[0],L,U:ME&&ME.real?L.map(svUid).filter(Boolean):[],by:S.moder.by||S.profile.pasteur,tour:1,at:+S.moder.at||0}:null}
function condDayMe(d){const c=condDay(d);if(!c)return false;const u=c.uid?[c.uid]:c.U||[];return u.includes(myUid())||(u.length<(c.L||[c.n]).length&&(c.L||[c.n]).some(cestMoi))}
{const f=condMp;condMp=function(d){d=d||ui.condD;return f()||(!!d&&condDayMe(d))}}
const CWHO={mp:'Moi seulement (ministre principal)',chant:'Le responsable de la louange',conduite:'Le responsable de la conduite du culte'};
function condWho(){return (S.condWho||{}).w||'mp'}
function svcLvlOf(k){try{return (mySvc().find(x=>x.k===k)||{}).l||''}catch(e){return ''}}
function canDesig(){const w=condWho();return condMpOnly()||(w==='chant'&&svcLvlOf('chant')==='resp')||(w==='conduite'&&svcLvlOf('conduite')==='resp')}
{const p=feedPut;feedPut=function(kind,id,obj){if(kind==='svc'&&obj&&typeof obj==='object'){try{obj.ad=((ME&&ME.roles)||[ui.role]).includes('admin')?1:0}catch(e){}}return p(kind,id,obj)}}
function condNames(){const s=new Set();(S.svcDir||[]).forEach(p=>p.n&&s.add(p.n));(S.people||[]).forEach(p=>p.name&&s.add(p.name));try{s.add(meFull())}catch(e){}return [...s].sort((a,b)=>a.localeCompare(b))}
function condDayCard(d){const c=condDay(d);const can=canDesig();const mp=condMpOnly();const adm=!mp&&isAdm();const w=condWho();
 let h=`<section class="card" id="condDay"><h2>Qui conduit ce culte ?</h2>`;
 h+=c?`<div><b>${esc(c.n)}</b> <span class="small">· ${c.tour?S.moder.mode==='fixe'?'toujours':'à son tour':'désigné(e) par '+esc(c.by||'')}${c.instr?' sur instruction de '+esc(c.instr):''}</span></div><div class="small" style="margin-top:4px">Pour ce culte seulement : ${esc(c.n)} prépare et valide le déroulé au nom du ministre principal, qui garde toujours la main. La désignation s’arrête d’elle-même après le culte.</div>${siNonT(d)}`:`<div class="muted">Pas encore désigné pour ce culte.</div>`;
 if(can||adm){h+=`<div class="row2" style="margin-top:8px;flex-wrap:wrap"><input id="cd_n" list="cd_names" placeholder="Nom de la personne" style="flex:1;min-width:160px"><datalist id="cd_names">${condNames().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>${adm?`<input id="cd_i" placeholder="Sur instruction de (obligatoire)" style="flex:1;min-width:160px">`:''}<button class="mini" data-a="condDesig" data-k="${d}">Désigner</button>${c?`<button class="btn3 mini" data-a="condUndesig" data-k="${d}">Retirer</button>`:''}</div>`}
 h+=`<div class="small" style="margin-top:8px">Qui choisit la personne : le Père de la vision et le ministre principal, toujours ; et <b>${esc(CWHO[w]===CWHO.mp?'personne d’autre':CWHO[w].toLowerCase())}</b>.</div>`;
 if(mp||adm)h+=`<div class="row2" style="margin-top:6px;flex-wrap:wrap"><select id="cw_w" aria-label="Qui prépare le conducteur" style="flex:1;min-width:160px">${Object.entries(CWHO).map(([k,l])=>`<option value="${k}" ${k===w?'selected':''}>${esc(l)}</option>`).join('')}</select>${adm?`<input id="cw_i" placeholder="Sur instruction de (obligatoire)" style="flex:1;min-width:160px">`:''}<button class="btn3 mini" data-a="condWhoSet">Enregistrer</button></div>${adm?'<div class="small">L’administrateur ne décide pas qui a autorité : il applique seulement une instruction du Père ou du ministre principal. C’est écrit dans l’historique, et le ministre principal peut revenir dessus.</div>':''}`;
 if(canMod())h+=`<div class="row2" style="margin-top:8px"><button class="btn3" data-a="modPlan" data-k="${d.slice(0,7)}">Préparer tout le mois</button></div>`;
 return h+`</section>`}
function condHist(txt,instr){try{const d={id:'gd'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:'Délégation',p:'',o:instr?'delegue':'eglise',dn:instr||'',org:'Conduite du culte',dd:T(),de:T(),cq:txt,by:actorName()};govS().dec.push(d);if(ME&&ME.real&&shareOn())feedPut('gdec','gdec_'+d.id,d)}catch(e){}}
Object.assign(A,{
 condDesig:el=>{const d=el.dataset.k;const n=val('cd_n').trim();const adm=!canDesig()&&isAdm();const instr=adm?val('cd_i').trim():'';if(!n){toast('Indiquez le nom de la personne');return}if(!canDesig()&&!adm)return;if(adm&&!instr){toast('Indiquez sur instruction de qui vous le faites (le Père ou le ministre principal).');return}
  const p=(S.svcDir||[]).find(x=>norm(x.n)===norm(n)),u=(p&&p.uid)||(ppIn()?cestMoi(n)?myUid():svUid(n):'');S.condDay=S.condDay||{};S.condDay[d]={n,uid:u,by:actorName(),instr,at:Date.now()};
  if(instr)condHist('Conducteur du '+fmtS(d)+' désigné (appliqué par l’administrateur).',instr);jlog('Culte','Conducteur du '+fmtS(d)+' : '+n);save();condDShare(d);render();toast(n+' conduit le culte du '+fmtP(d)+' Pour ce culte seulement.')},
 condUndesig:el=>{const d=el.dataset.k;if(!canDesig()&&!isAdm())return;S.condDay=S.condDay||{};S.condDay[d]={n:'',uid:'',by:actorName(),at:Date.now(),off:1};save();condDShare(d);render();toast('Désignation retirée.')},
 condWhoSet:()=>{const w=val('cw_w');const mp=condMpOnly();const instr=mp?'':val('cw_i').trim();if(!mp&&!isAdm())return;if(!mp&&!instr){toast('Indiquez sur instruction de qui vous le faites (le Père ou le ministre principal).');return}
  S.condWho={w,by:actorName(),instr,at:Date.now()};condHist('Qui désigne le conducteur du jour : '+CWHO[w]+'.',instr);jlog('Culte','Désignation du conducteur du jour : '+CWHO[w]);save();try{if(ME&&ME.real&&shareOn())feedPut('condw','condw_'+myUid(),S.condWho)}catch(e){}render();toast('Enregistré et écrit dans l’historique de l’église.')}
});
/* Le nom part dans un coin protégé, jamais dans le fil commun : 98-zzzz-moderation-serveur.js */
function condDShare(d){}
function condDesigTrust(u,w){const p=(S.svcDir||[]).find(x=>x.uid===u);if(!p)return u===myUid();const mpOk=p.ps&&(p.mp||!(S.svcDir||[]).some(x=>x.mp));if(mpOk||p.ad)return true;return (p.d||[]).some(x=>x.k===w&&x.l==='resp')}
{const f=svcApply;svcApply=function(L){f(L);try{
 (L||[]).filter(x=>x.kind==='condw').forEach(x=>{const o=x.o||{};const p=(S.svcDir||[]).find(y=>y.uid===x.uid);const ok=x.uid===myUid()||(p&&((p.ps&&(p.mp||!(S.svcDir||[]).some(y=>y.mp)))||(p.ad&&o.instr)));if(ok&&(+o.at||0)>(+(S.condWho||{}).at||0))S.condWho=o});
 /* Avant la version 230, les noms passaient par le fil : ceux qui choisissent les reprennent, les autres ne les lisent plus */
 if(canDesig()||isAdm())(L||[]).filter(x=>x.kind==='condd').forEach(x=>{const o=x.o||{};if(!o.d||!o.cd)return;if(!condDesigTrust(x.uid,condWho()))return;S.condDay=S.condDay||{};const c=S.condDay[o.d];if(!c||(+o.cd.at||0)>(+c.at||0))S.condDay[o.d]=o.cd})}catch(e){}}}
{const f=condCrew;condCrew=function(){return f()||(!!ui.condD&&condDayMe(ui.condD))}}
function condDayU(d,u){const c=condDay(d);return !!(u&&(c&&(c.uid===u||(c.U||[]).includes(u))||mdV.has(d+'_'+u)))}
/* Le conducteur du jour voit sa mission sur son accueil */
function condDayHome(){const t=T();const D=[...new Set([...Object.keys(S.condDay||{}),...[0,7,14,21].map(n=>addD(nextSunday(),n))])].filter(d=>d>=t&&d<=addD(t,28)&&condDayMe(d)&&!siNon(d)).sort();if(!D.length)return '';const d=D[0];const c=condDay(d);
 return `<section class="card" id="condDayHome" style="border-left:4px solid var(--blue)"><h2>Vous conduisez le culte</h2><div class="small">${esc(fmtL(d))} · ${c.tour?'c’est votre tour':'désigné(e) par '+esc(c.by||'')}. Pour ce culte seulement : vous préparez et validez le déroulé au nom du ministre principal.</div><button class="mini" data-a="condGo2" data-k="${d}" style="margin-top:8px">Ouvrir le conducteur</button> <button class="btn3 mini" data-a="siNonO" data-k="${d}" style="margin-top:8px">Je ne peux pas ce jour-là</button></section>`}
{const f=postRender;postRender=function(){f();try{const m=document.getElementById('main');if(m&&!FICHE&&!INSCR&&!ui.view&&ui.tab==='jour'&&!m.querySelector('#condDayHome')){const h=condDayHome();if(h){const p=m.querySelector('#fnReqs,#fnMine,.pins');if(p)p.insertAdjacentHTML('afterend',h);else m.insertAdjacentHTML('afterbegin',h)}}}catch(e){}}}
/* « Ministres seulement » : les ministres consacrés (pas les responsables de service) */
const MINK=['principal','copasteur','fondateur','cofondateur','ministre'];
function isMinistreC(){if(ME&&ME.real)return accRoles().some(r=>MINK.includes(r));return ui.role==='pasteur'}
{const f=seesAud;seesAud=function(aud){if(aud==='minonly')return isMinistreC();return f(aud)}}
AUDL.minonly='Les ministres seulement';

/* ---------- v114 : annonces réservées protégées par le serveur ----------
   « Ministres seulement » → pub/{c}/annmin ; « Ministres et responsables » → pub/{c}/annmr.
   Le serveur ne les donne qu’aux personnes de la liste pub/{c}/acl/aud (min, mr), tenue par le
   ministre principal (ou l’administrateur sur son instruction). Plus de copie dans le fil ouvert. */
const PROTZ={minonly:'annmin',ministres:'annmr'};
function protZone(kind,o){if(!o||typeof o!=='object')return null;let aud=null;
 if(kind==='news'||kind==='poll'||kind==='ann')aud=o.aud;
 else if(kind==='annst'){const a=(S.annonces||[]).find(y=>y.id===o.ann);aud=a&&a.aud}
 else if(kind==='vote'){const p=(S.polls||[]).find(y=>y.id===o.poll);aud=p&&p.aud}
 else if(kind==='react'||kind==='word'){const n=(S.news||[]).find(y=>y.id===o.news);aud=n&&n.aud}
 return PROTZ[aud]||null}
function aclHas(f,u){const a=S.acl;return !!(a&&(a[f]||[]).includes(u||myUid()))}
function aclMin(){return aclHas('min')}
function aclMr(){return aclHas('min')||aclHas('mr')}
let protWarned=0;
{const p=feedPut;feedPut=async function(kind,id,obj){const z=protZone(kind,obj);if(!z)return p(kind,id,obj);
 if(!shareOn()||!realMember())return;
 const okList=z==='annmin'?aclMin():aclMr();
 if(!okList){if(Date.now()-protWarned>4000){protWarned=Date.now();toast(S.acl?'Gardé sur votre téléphone : vous n’êtes pas dans la liste de ce public. Le ministre principal tient cette liste (Gouvernance).':'Gardé sur votre téléphone : la liste des ministres n’est pas encore faite. Le ministre principal la fait dans Plus › Organiser › Gouvernance.')}return}
 try{await feedJoin();await fsReq('PATCH','pub/'+chCode()+'/'+z+'/'+encodeURIComponent(id),{fields:{json:{stringValue:JSON.stringify(obj)},at:{integerValue:String(Date.now())},uid:{stringValue:myUid()},kind:{stringValue:kind}}})}catch(e){cloud.shareErr=e.message}}}
async function protList(z){const c=chCode(),out=[];let tok='';
 for(let i=0;i<3;i++){let j;try{j=await fsReq('GET','pub/'+c+'/'+z+'?pageSize=300'+(tok?'&pageToken='+encodeURIComponent(tok):''))}catch(e){return out}
  ((j&&j.documents)||[]).forEach(d=>{const f=d.fields||{};try{out.push({id:decodeURIComponent(d.name.split('/').pop()),kind:f.kind.stringValue,uid:f.uid.stringValue,at:+f.at.integerValue,o:JSON.parse(f.json.stringValue),prot:z})}catch(e){}});
  tok=j&&j.nextPageToken;if(!tok)break}return out}
async function aclLoad(){try{const d=await fsReq('GET','pub/'+chCode()+'/acl/aud');if(!d||!d.fields){S.acl=null;return}const f=d.fields;const arr=k=>((f[k]&&f[k].arrayValue&&f[k].arrayValue.values)||[]).map(v=>v.stringValue);
 S.acl={min:arr('min'),mr:arr('mr'),mp:arr('mp'),by:(f.by||{}).stringValue||'',at:+((f.at||{}).integerValue||0)}}catch(e){}}
/* Ce qui était déjà parti dans le fil ouvert : l’auteur le déplace dans la case protégée puis l’efface du fil */
async function protMigrate(L){const me=myUid();const mine=L.filter(x=>x.uid===me&&!x.prot&&protZone(x.kind,x.o));
 for(const x of mine){const z=protZone(x.kind,x.o);if(!(z==='annmin'?aclMin():aclMr()))continue;
  try{await fsReq('PATCH','pub/'+chCode()+'/'+z+'/'+encodeURIComponent(x.id),{fields:{json:{stringValue:JSON.stringify(x.o)},at:{integerValue:String(Date.now())},uid:{stringValue:me},kind:{stringValue:x.kind}}});
   await fsReq('DELETE','pub/'+chCode()+'/feed/'+encodeURIComponent(x.id))}catch(e){}}}
{const f=feedList;feedList=async function(){const L=await f();if(!(ME&&ME.real))return L;await aclLoad();
 const extra=[];if(aclMin())extra.push(...await protList('annmin'));if(aclMr())extra.push(...await protList('annmr'));
 try{protMigrate(L)}catch(e){}
 /* Dans le fil ouvert, on ignore toute annonce réservée venue d’un autre (anciennes copies) */
 const me=myUid();const L2=L.filter(x=>x.uid===me||!protZone(x.kind,x.o)||(protZone(x.kind,x.o)==='annmin'?aclMin():aclMr()));
 return L2.concat(extra)}}
/* À l’écran aussi, en vrai : la liste fait foi */
{const f=seesAud;seesAud=function(aud){if(ME&&ME.real&&S.acl&&PROTZ[aud])return aud==='minonly'?aclMin():aclMr();return f(aud)}}
/* ---------- La carte « Qui reçoit les annonces réservées » (Gouvernance) ---------- */
function aclAdm(){return isAdm()||((ME&&ME.roles)||[]).includes('admin')||(ME&&ME.role)==='admin'}
function aclCan(){return !!(ME&&ME.real)&&(iAmMp()||aclAdm())}
async function aclPeople(){if(S._aclPpl&&Date.now()-S._aclPpl.t<120000)return;const c=chCode(),P={};
 (S.svcDir||[]).forEach(x=>{if(x.uid)P[x.uid]={uid:x.uid,n:x.n||'',ps:x.ps,mp:x.mp,lv:(x.d||[]).some(d=>d.l==='resp'||d.l==='adj')}});
 try{let tok='';for(let i=0;i<3;i++){const j=await fsReq('GET','pub/'+c+'/members?pageSize=300'+(tok?'&pageToken='+encodeURIComponent(tok):''));((j&&j.documents)||[]).forEach(d=>{const u=decodeURIComponent(d.name.split('/').pop());const n=((d.fields||{}).name||{}).stringValue||'';if(!P[u])P[u]={uid:u,n};else if(!P[u].n)P[u].n=n});tok=j&&j.nextPageToken;if(!tok)break}}catch(e){}
 S._aclPpl={t:Date.now(),L:Object.values(P).filter(p=>p.n).sort((a,b)=>a.n.localeCompare(b.n))}}
function aclDraft(){if(!ui.aclD){const a=S.acl||{min:[],mr:[],mp:[]};const D={};(a.min||[]).forEach(u=>D[u]='min');(a.mr||[]).forEach(u=>{if(!D[u])D[u]='mr'});
 if(!S.acl)((S._aclPpl||{}).L||[]).forEach(p=>{if(p.mp||p.ps)D[p.uid]='min';else if(p.lv)D[p.uid]='mr'});
 if(iAmMp())D[myUid()]='min';ui.aclD=D}return ui.aclD}
function aclCard(){if(!aclCan())return '';const P=(S._aclPpl||{}).L;
 const head=`<h2>Qui reçoit les annonces réservées</h2><p class="small">Une annonce « Ministres seulement » ou « Ministres et responsables » n’arrive que sur le téléphone des personnes de cette liste. Le serveur refuse les autres, même s’ils se sont déclarés ministres. Le ministre principal tient la liste${aclAdm()&&!iAmMp()?' ; l’administrateur la met à jour sur son instruction':''}.</p>`;
 if(!P)return `<section class="card" id="aclCard">${head}<p class="small">Chargement des membres…</p></section>`;
 const D=aclDraft();const a=S.acl;
 const lbl={'':'Église',mr:'Resp.',min:'Ministre'};
 const rows=P.map(p=>{const v=D[p.uid]||'';return `<div class="sl" style="flex-wrap:wrap;align-items:center;gap:6px"><span style="flex:1 1 160px;min-width:0"><b>${esc(p.n)}</b>${p.mp?' <span class="tag">ministre principal</span>':p.ps?' <span class="tag">se déclare ministre</span>':p.lv?' <span class="tag">place de responsable</span>':''}</span><span class="seg light" role="group" aria-label="Public de ${esc(p.n)}">${['','mr','min'].map(k=>`<button class="${v===k?'on':''}" data-a="aclSet" data-u="${esc(p.uid)}" data-k="${k}">${lbl[k]}</button>`).join('')}</span></div>`}).join('');
 const nMin=Object.values(D).filter(v=>v==='min').length,nMr=Object.values(D).filter(v=>v==='mr').length;
 return `<section class="card" id="aclCard">${head}<div class="small" style="margin:6px 0">${a?'Liste en service · mise à jour le '+new Date(a.at).toLocaleDateString('fr-FR'):'<b>Liste pas encore faite</b> : on a pré-coché les ministres et responsables déclarés. Vérifiez avant d’enregistrer.'}</div>${rows}<div class="small" style="margin-top:8px">${nMin} ministre(s) · ${nMr} responsable(s). « Ministre » reçoit les deux types d’annonces ; « Resp. » reçoit seulement « Ministres et responsables ».</div>${aclAdm()&&!iAmMp()?`<label class="f">Sur instruction de</label><input id="aclInstr" value="${esc(ui.aclInstr||'')}" placeholder="Nom du ministre principal">`:''}<div class="row2" style="margin-top:8px"><button data-a="aclSave">Enregistrer la liste</button></div><p class="small" style="margin-top:6px">Pour une seule personne, utilisez plutôt les messages privés.</p></section>`}
Object.assign(A,{
 aclSet:el=>{{const i=document.getElementById('aclInstr');if(i)ui.aclInstr=i.value}const D=aclDraft();D[el.dataset.u]=el.dataset.k;render()},
 aclSave:async()=>{if(!aclCan())return;{const i=document.getElementById('aclInstr');if(i)ui.aclInstr=i.value}const D=aclDraft();const me=myUid();
  if(aclAdm()&&!iAmMp()&&!String(ui.aclInstr||'').trim()){toast('Indiquez sur instruction de qui vous faites ce changement.');return}
  const min=Object.keys(D).filter(u=>D[u]==='min'),mr=Object.keys(D).filter(u=>D[u]==='mr');
  let mp=((S.acl||{}).mp||[]).slice();((S._aclPpl||{}).L||[]).forEach(p=>{if(p.mp&&min.includes(p.uid)&&!mp.includes(p.uid))mp.push(p.uid)});if(iAmMp()&&!mp.includes(me))mp.push(me);mp=mp.filter(u=>min.includes(u)).slice(0,10);
  /* Qui est ministre principal : seuls le créateur de l'espace et un ministre principal le changent */
  if(!iAmMp()&&!((S.acl||{}).mp||[]).includes(me)){let own=false;try{own=((await churchGet())||{}).owner===me}catch(e){}if(!own){mp=((S.acl||{}).mp||[]).slice();mp.forEach(u=>{if(!min.includes(u))min.push(u);const i=mr.indexOf(u);if(i>=0)mr.splice(i,1)})}}
  const L=v=>({arrayValue:{values:v.map(s=>({stringValue:s}))}});
  try{await fsReq('PATCH','pub/'+chCode()+'/acl/aud',{fields:{min:L(min),mr:L(mr),mp:L(mp),by:{stringValue:me},at:{integerValue:String(Date.now())}}});
   S.acl={min,mr,mp,by:me,at:Date.now()};ui.aclD=null;
   try{const d={id:'gd'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:aclAdm()&&!iAmMp()?'Délégation':'Organisation',p:'',o:'eglise',dn:'',org:'Annonces réservées',dd:T(),de:T(),cq:'Liste mise à jour : '+min.length+' ministre(s), '+mr.length+' responsable(s).'+(ui.aclInstr?' Sur instruction de '+ui.aclInstr+'.':''),by:actorName()};govS().dec.push(d);if(shareOn())feedPut('gdec','gdec_'+d.id,d)}catch(e){}
   save();render();toast('Liste enregistrée. Les annonces réservées n’arrivent plus que chez ces personnes.')}
  catch(e){toast('Pas enregistré : '+fbMsg(e.message)+(String(e.message).match(/permission|PERMISSION/i)?' (les nouvelles règles du serveur ne sont peut-être pas encore publiées, ou seul le ministre principal inscrit peut modifier)':''))}}
});
function aclInsert(){const m=document.getElementById('main');if(!m||FICHE||INSCR)return;
 if(ui.view&&ui.view.type==='gov'&&aclCan()&&!m.querySelector('#aclCard')){m.insertAdjacentHTML('beforeend',aclCard());if(!S._aclPpl||Date.now()-S._aclPpl.t>120000){const t0=(S._aclPpl||{}).t||0;aclLoad().then(aclPeople).then(()=>{if(((S._aclPpl||{}).t||0)!==t0&&ui.view&&ui.view.type==='gov'&&!ui.modal)render()})}}}
{const f=postRender;postRender=function(){f();try{aclInsert()}catch(e){}}}
setTimeout(()=>{try{window.__bm.prot={put:(k,id,o)=>feedPut(k,id,o),pull:()=>feedPull(true),acl:()=>S.acl,zone:(k,o)=>protZone(k,o),dbg:()=>({on:shareOn(),rm:realMember(),busy:feedBusy,err:cloud.shareErr,real:!!(ME&&ME.real)})}}catch(e){}},0);

try{applyDepts()}catch(e){}
try{applyTheme()}catch(e){}
window.__bm={dm:{req:c=>dmReq(c),acc:c=>dmAccepted(c),pull:()=>dmPull(true),load:c=>dmLoad(c),unread:()=>dmUnread(),uid:()=>myUid(),on:()=>dmOn(),err:()=>dmErr},adm:{pull:()=>admPull(),auto:()=>admAuto(),staff:()=>admStaff()},get S(){return S},A,pv,planApply,realProf:(a,c)=>realProf(a,c),dbg:()=>({f:isFond(),s:isSiege(),nc:netCard().length}),sync:{mem:()=>{memAt=0;return memberSync()},jr:()=>{jrsAt=0;return joinReqSync()},rm:()=>realMember(),si:()=>signedIn(),real:()=>!!(ME&&ME.real)},acc:{signup:(e,p)=>pwAuth('signup',e,p),login:(e,p)=>pwAuth('login',e,p),del:pw=>accDelete(pw),push:()=>cloudPush(),get:p=>fsReq('GET',p)},bib:{BIBLE,VB,verVerses:(k,l)=>verVerses(k,l),lookup:q=>lookup(q),searchWord:q=>searchWord(q),verseOfDay:()=>verseOfDay(),get full(){return BFULL},get ui(){return ui}}};
A.shareSync=()=>{toast('Actualisation…');cloud.shareAt=Date.now();feedPull()};
A.shareLogin=()=>{A.settings();setTimeout(()=>{const c=document.getElementById('cloud');if(c)c.scrollIntoView({block:'start'})},150)};

