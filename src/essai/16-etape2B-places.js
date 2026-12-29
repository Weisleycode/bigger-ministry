// ===== v32 : lisibilité — taille du téléphone, proposition unique si la personne a du mal =====
(function(){try{if(S.profile.tx)return;const sp=document.createElement('span');sp.style.font='-apple-system-body';sp.style.position='absolute';sp.style.visibility='hidden';document.body.appendChild(sp);const f=parseFloat(getComputedStyle(sp).fontSize)||0;sp.remove();const ios=/-apple-system-body/.test(sp.style.font||'');if(ios&&f>=23){S.profile.tx='tg'}else if(ios&&f>=20){S.profile.tx='g'}if(S.profile.tx){S.profile.txAsked=1;save();applyTheme()}}catch(e){}})();
var txMiss=[];
function txStruggle(w){if(S.profile.txAsked||['g','tg'].includes(S.profile.tx)||ui.modal||FICHE||INSCR)return;const now=Date.now();txMiss.push(now);txMiss=txMiss.filter(t=>now-t<120000);if(w==='zoom'||txMiss.length>=3){S.profile.txAsked=1;save();setTimeout(()=>{if(!ui.modal){ui.modal={type:'txOffer'};modal()}},400)}}
document.addEventListener('click',e=>{const t=e.target;if(!t||t.closest('button,a,input,select,textarea,label,[data-a],#modal'))return;const x=e.clientX,y=e.clientY;const near=[...document.querySelectorAll('#main button,#main a,#top button,nav.tabs button')].some(b=>{const r=b.getBoundingClientRect();if(!r.width)return false;const dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom);return dx+dy>0&&dx<16&&dy<16});if(near)txStruggle('miss')},true);
document.addEventListener('touchstart',e=>{if(e.touches&&e.touches.length===2)txStruggle('zoom')},{passive:true});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(visualViewport.scale>1.15)txStruggle('zoom')});
try{if(CLOUD_OK){if(new URLSearchParams(location.search).get('oobCode'))setTimeout(handleEmailLink,300);else if(signedIn()&&!FICHE&&!INSCR&&!cpageParam()){setTimeout(()=>{cloudPull().then(refreshChurch).then(()=>feedPull(true))},300)}document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&signedIn()){cloudPullPub();try{feedMaybe()}catch(e){}}});setInterval(()=>{if(document.visibilityState==='visible'&&signedIn()){cloudPullPub();try{feedMaybe();memberSync()}catch(e){}}},120000)}}catch(e){}
{const n=importInbox();const nr=INSCR||FICHE?0:importRegs();if(!INSCR&&!FICHE)pubEvents();render();if(!FICHE&&!INSCR&&!cpageParam())maybeTour();if(nr)setTimeout(()=>toast(nr+' nouvelle(s) inscription(s) à vos événements'),1200);if(n)setTimeout(()=>toast(n+' nouvelle(s) fiche(s) de bienvenue : le suivi est lancé'),600)}
document.addEventListener('submit',e=>{if(e.target.classList&&e.target.classList.contains('nosub'))e.preventDefault()},true);
document.addEventListener('change',e=>{if(e.target.id==='ec_p'){const i=document.getElementById('ec_i');if(i&&PAYSIND[e.target.value])i.value=PAYSIND[e.target.value]}if(e.target.id==='cl_show'){const x=document.getElementById('cl_pw');if(x)x.type=e.target.checked?'text':'password'}});
document.getElementById('main').addEventListener('click',e=>{const h=e.target.closest('section.card[data-fz]>h2');if(!h||e.target.closest('button,a,input,select'))return;const c=h.parentElement;const fo=ui.fo||(ui.fo={});const k=c.dataset.fz;fo[k]=c.classList.contains('cz');c.classList.toggle('cz');e.stopPropagation()},true);
(function(){const b=document.getElementById('proto');if(!b)return;if(localStorage.getItem('bm-proto-banner')==='ok')b.classList.add('gone');document.getElementById('protoX').addEventListener('click',()=>{localStorage.setItem('bm-proto-banner','ok');b.classList.add('gone')})})();

Object.assign(A,{photoRm:()=>{delete S.profile.photo;jlog('Moi','Photo de profil retirée');save();render();toast('Photo retirée')}});

/* ---------- Étape 2B (19 déc.) : la demande de place pas à pas (module 11.4) ---------- */
function fnStTxt(st,X){X=X||{};return (FNST[st]||st)+(st==='acc'&&X.accBy?', par '+X.accBy+(X.accTo?' jusqu’au '+fnDt(X.accTo):''):'')+(st==='eng'&&X.engW?' : '+X.engW+(X.engTo?' d’ici le '+fnDt(X.engTo):''):'')}
function fnLc(t){t=String(t||'');return t.charAt(0).toLowerCase()+t.slice(1)}
function fnDt(d){try{const [y,m,j]=String(d).split('-');return j+'/'+m+'/'+y}catch(e){return d}}
var FNST={ok:'Accepté',acc:'Accepté avec un accompagnement',eng:'Nommé avec un engagement',later:'Plus tard',non:'Pas retenu pour l’instant'};
function fnQItem(x){const q=(S.fnQ||{})[x.k]||{};return {k:x.k,l:x.l,why:q.l===x.l?(q.why||''):'',at:q.l===x.l?(q.at||0):0}}
function fnSameNote(R){const g={};R.forEach(r=>{const k=r.k+'|'+r.l;g[k]=(g[k]||0)+1});return Object.values(g).some(n=>n>1)?'<div class="small" style="margin-top:6px">Plusieurs demandes pour la même place : la date est affichée, mais demander en premier ne donne aucune priorité. Vous décidez librement, dans la prière.</div>':''}
function fnDemoReqs(){if(!gP())return [];const D=[{uid:'demo-marie',n:'Sœur Marie',k:'chant',l:'adj',why:'J’aime l’ordre et je voudrais aider pour les répétitions.',at:Date.now()-86400000},{uid:'demo-ada',n:'Sœur Ada',k:'chant',l:'adj',why:'Je sens que Dieu m’appelle à servir là.',at:Date.now()-3600000},{uid:'demo-jonas',n:'Frère Jonas',k:'accueil',l:'equipe',why:'',at:Date.now()-7200000}];
 return D.filter(r=>DEPTS[r.k]&&!faccA(r.uid,r.k)).map(r=>Object.assign({a:null},r))}
function fnNeedForm(k,v){if(v==='non'||!LRANK.hasOwnProperty(v))return false;const cur=(mySvc().find(x=>x.k===k)||{}).l;if(cur&&LRANK[cur]>=LRANK[v])return false;
 if(ME&&ME.real)return fnGateOn()&&!faccOk(myUid(),k,v)&&!(LRANK[teamLvl(k)]>=LRANK[v]);return !gP()}
function fnMpSelf(){return (ME&&ME.real)?iAmMp():gP()}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.a2!=='hatLvl')return;const k=t.dataset.k,v=t.value;
 const prev=(mySvc().find(x=>x.k===k)||{}).l||'';
 if(fnNeedForm(k,v)){e.stopImmediatePropagation();ui.modal={type:'fnForm',k,l:v};render();modal();return}
 if(fnMpSelf()&&(v==='resp'||v==='adj')&&!(prev&&LRANK[prev]>=LRANK[v])){setTimeout(()=>{try{const G=govS();const d={id:'gd'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:'Nomination',p:meFull()||actorName(),o:'eglise',dn:'',org:DEPTS[k]||k,dd:T(),de:T(),cq:(LVLN[v]||v)+' · '+(DEPTS[k]||k)+' : le ministre principal s’est nommé lui-même. Le Père (ou le fondateur) en est informé par cet historique et peut revenir dessus.',by:actorName(),self:1};G.dec.push(d);if(typeof shareOn==='function'&&shareOn())feedPut('gdec','gdec_'+d.id,d);jlog('Gouvernance','Le ministre principal s’est nommé '+(LVLN[v]||v).toLowerCase()+' · '+(DEPTS[k]||k)+' (inscrit à l’historique, Père informé)');save();toast('C’est fait. Inscrit à l’historique des décisions : le Père en est informé.')}catch(x){}},50)}
},true);
{const f=modal0;modal0=function(){const m=ui.modal,el=document.getElementById('modal');if(!m||(m.type!=='fnForm'&&m.type!=='fnDos'))return f();let h='';
 if(m.type==='fnForm'){const k=m.k,l=m.l;const ev=l!=='equipe';
  h=`<div class="hd"><b>Demander cette place</b><button class="btn3" data-a="close">Annuler</button></div><div class="small">${esc(DEPTS[k]||k)}</div>
  <label class="f" for="fn_l">Place demandée</label><select id="fn_l">${['equipe','adj','resp'].map(x=>`<option value="${x}" ${x===l?'selected':''}>${LVLN[x]}</option>`).join('')}</select>
  <label class="f" for="fn_w">Pourquoi je demande (facultatif)</label><textarea id="fn_w" rows="2" placeholder="Ex. : j’aime l’ordre et je veux soulager l’équipe.">${esc(m.why||'')}</textarea>
  <div class="pn" style="margin-top:10px"><div><b>Sera transmis ${esc(fnAu(l))}</b></div><div class="small" style="margin-top:4px">${ev?'Automatiquement, parce que vous demandez cette place : votre parcours lié à ce service (formations, remarques des formateurs, mises en pratique, attestations). Pour l’instant : aucune formation suivie, ce n’est pas obligatoire pour demander.':'Votre nom et votre message.'}</div><div class="small" style="margin-top:4px">🔒 Le reste de votre carnet reste privé.</div></div>
  ${ev?`<label class="ck" style="display:flex;gap:10px;align-items:flex-start;margin-top:10px"><input type="checkbox" id="fn_ok" style="width:22px;height:22px;flex:none"><span>J’ai compris : en demandant cette place, j’accepte que mon parcours pour ce service soit transmis et évalué.</span></label>`:''}
  <div class="row2" style="margin-top:12px"><button data-a="fnSend">Envoyer ma demande</button></div>${!(ME&&ME.real)?'<div class="small" style="margin-top:8px">Démonstration : la demande est acceptée tout de suite sur ce téléphone. Avec un vrai compte, elle part vraiment.</div>':''}`}
 if(m.type==='fnDos'){const r=(fnReqs().find(x=>x.uid===m.u&&x.k===m.k))||{n:m.n,k:m.k,l:m.l,why:''};const others=fnReqs().filter(x=>x.k===m.k&&x.l===m.l&&x.uid!==m.u);const eq=m.l==='equipe';const st=m.st||'ok';
  const opts=eq?[['ok','Accepter','Sa place s’ouvre tout de suite.'],['later','Plus tard','La demande reste ouverte ; dites ce qui manque.'],['non','Ne pas retenir pour l’instant','Avec respect.']]:[['ok','Accepter','Les accès s’ouvrent tout de suite.'],['acc','Accepter avec un accompagnement','Nommé(e) ; quelqu’un l’accompagne jusqu’à une date.'],['eng','Nommer avec un engagement','Nommé(e) tout de suite, à condition de terminer une formation d’ici une date.'],['later','Plus tard','La demande reste ouverte ; dites ce qui manque.'],['non','Ne pas retenir pour l’instant','Avec respect.']];
  const names=[...new Set([...(S.memList||[]).map(x=>x.name),...((S.people||[]).map(x=>x.name))])].filter(Boolean).slice(0,200);
  h=`<div class="hd"><b>${esc(r.n)}</b><button class="btn3" data-a="close">Fermer</button></div><div class="small">Demande : ${esc(LVLN[m.l])} · ${esc(DEPTS[m.k]||m.k)}${r.at?' · le '+new Date(+r.at).toLocaleDateString('fr-FR'):''}</div>
  <div class="pn" style="margin-top:10px"><div><b>Son message</b></div><div class="small">${r.why?'« '+esc(r.why)+' »':'Pas de message.'}</div></div>
  ${eq?'':`<div class="pn" style="margin-top:8px"><div><b>Parcours lié à cette place</b></div><div class="small">Aucune formation suivie pour cette place. Ce n’est pas obligatoire : vous décidez librement.</div><div class="small" style="margin-top:4px">🔒 Le reste de son carnet est privé : non transmis.</div></div>`}
  ${others.length?`<div class="small" style="margin-top:8px">Autre(s) demande(s) pour la même place : ${others.map(o=>esc(o.n)).join(', ')}. Demander en premier ne donne aucune priorité.</div>`:''}
  <h3 style="margin:12px 0 4px">Ma décision</h3>${opts.map(([v,t,d])=>`<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:12px;margin-top:6px;cursor:pointer"><input type="radio" name="fn_d" value="${v}" ${v===st?'checked':''} data-a2="fnD" style="width:20px;height:20px;flex:none"><span><b>${t}</b><span class="small" style="display:block">${d}</span></span></label>`).join('')}
  <div id="fn_acc" style="display:${st==='acc'?'':'none'}"><label class="f" for="fn_ab">Accompagné(e) par</label><input id="fn_ab" list="fn_names" placeholder="Nom de la personne"><label class="f" for="fn_at">Jusqu’au</label><input id="fn_at" type="date"></div>
  <div id="fn_eng" style="display:${st==='eng'?'':'none'}"><label class="f" for="fn_ew">Formation ou engagement à terminer</label><input id="fn_ew" placeholder="Ex. : terminer la formation de la trésorerie"><label class="f" for="fn_et">D’ici le</label><input id="fn_et" type="date"><div class="small">Des rappels iront à la personne ; vous verrez seulement « engagement tenu / en cours ».</div></div>
  <div id="fn_mis" style="display:${st==='later'?'':'none'}"><label class="f" for="fn_mi">Ce qui manque (envoyé avec respect)</label><textarea id="fn_mi" rows="2" placeholder="Ex. : terminer la formation, puis on en reparle."></textarea></div>
  <label class="f" for="fn_mo">Mot pour ${esc(r.n)} (facultatif)</label><textarea id="fn_mo" rows="2" placeholder="Ex. : merci pour ton cœur de servir."></textarea>
  ${others.length?`<label style="display:flex;gap:10px;align-items:flex-start;margin-top:8px"><input type="checkbox" id="fn_oth" checked style="width:22px;height:22px;flex:none"><span class="small">Si j’accepte : répondre aussi, avec respect, aux autres demandes pour cette place (« pas retenu pour l’instant »).</span></label>`:''}
  <datalist id="fn_names">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <div class="row2" style="margin-top:12px"><button data-a="fnDecSave">Enregistrer ma décision</button></div><div class="small" style="margin-top:6px">Votre décision est écrite dans l’historique de l’église.${!(ME&&ME.real)?' Démonstration : les demandes sont des exemples, rien n’est envoyé.':''}</div>`}
 setTimeout(hydrate,0);el.innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet" role="dialog" aria-modal="true">${h}</div></div>`}}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='fn_l'&&ui.modal&&ui.modal.type==='fnForm'){ui.modal.l=t.value;ui.modal.why=val('fn_w');modal();return}});
document.addEventListener('change',e=>{const t=e.target;if(!t||t.name!=='fn_d')return;const v=t.value;[['fn_acc','acc'],['fn_eng','eng'],['fn_mis','later']].forEach(([id,k])=>{const d=document.getElementById(id);if(d)d.style.display=v===k?'':'none'});if(ui.modal)ui.modal.st=v});
Object.assign(A,{
 fnSend:()=>{const m=ui.modal;if(!m)return;formClr();const l=val('fn_l')||m.l;const k=m.k;const ok=document.getElementById('fn_ok');if(l!=='equipe'&&ok&&!ok.checked){formErr('Cochez « J’ai compris » pour envoyer.','#fn_ok');return}if(l!=='equipe'&&!ok){ui.modal.l=l;modal();return}
  S.fnQ=S.fnQ||{};S.fnQ[k]={l,why:val('fn_w').trim(),at:Date.now()};S.svcLvl=S.svcLvl||{};S.svcLvl[k]=l;jlog('Équipe','Demande envoyée : '+(LVLN[l]||l)+' · '+(DEPTS[k]||k));ui.modal=null;save();try{svcShare()}catch(x){}render();toast(fnLvlMsg(k,l))},
 fnDos:el=>{const d=el.dataset;ui.modal={type:'fnDos',u:d.u,k:d.k,l:d.l,n:d.n};modal()},
 fnDecSave:()=>{const m=ui.modal;if(!m)return;formClr();const st=(document.querySelector('input[name=fn_d]:checked')||{}).value||'ok';const X={mot:val('fn_mo').trim()};
  if(st==='acc'){X.accBy=val('fn_ab').trim();X.accTo=val('fn_at');if(!X.accBy){formErr('Indiquez qui accompagne.','#fn_ab');return}}
  if(st==='eng'){X.engW=val('fn_ew').trim();X.engTo=val('fn_et');if(!X.engW){formErr('Indiquez l’engagement à terminer.','#fn_ew');return}if(!X.engTo){formErr('Indiquez une date.','#fn_et');return}}
  if(st==='later'){X.miss=val('fn_mi').trim()}
  fnDecide(m.u,m.k,m.l,m.n,st,X);
  const oth=document.getElementById('fn_oth');if(fnIsOk(st)&&oth&&oth.checked)fnReqs().filter(x=>x.k===m.k&&x.l===m.l&&x.uid!==m.u).forEach(o=>fnDecide(o.uid,o.k,o.l,o.n,'non',{mot:'Merci pour votre cœur de servir. Une autre personne a été retenue pour cette place ; parlons ensemble d’une autre façon de servir.'}));
  ui.modal=null;render();toast(fnIsOk(st)?m.n+' : '+fnLc(fnStTxt(st,X))+'. Inscrit à l’historique.':'Réponse enregistrée : '+FNST[st].toLowerCase()+'.')},
 fnWithdraw:el=>{const k=el.dataset.k;const t=teamLvl(k);S.svcLvl=S.svcLvl||{};S.svcLvl[k]=t||'non';if(S.fnQ)delete S.fnQ[k];jlog('Équipe','Demande retirée : '+(DEPTS[k]||k));save();try{svcShare()}catch(x){}render();toast('Demande retirée.')}
});
/* ---------- Étape 2B, 2e passage (23 déc.) : places dans un service protégées par le serveur, proposition, retrait justifié ---------- */
/* Décidé : équipier et adjoint = le responsable du service ; responsable = le ministre principal ; rappel bienveillant d'informer le
   ministre principal ; mot par défaut ; le ministre principal propose une place (accord du responsable, puis oui de la personne) ;
   on ne retire personne par-dessus le responsable ; tout retrait avec motif et justification écrite. */
var FNMOT={ok:'Votre demande a été acceptée. Bienvenue dans l’équipe !',acc:'Votre demande est acceptée, avec un accompagnement. Bienvenue dans l’équipe !',eng:'Vous êtes nommé(e), avec un engagement à tenir. Bienvenue dans l’équipe !',later:'Merci pour votre demande. Ce n’est pas encore le moment ; parlons-en ensemble.',non:'Merci pour votre cœur de servir. Votre demande n’est pas retenue pour l’instant ; parlons-en ensemble.'};
var RETM={faute:'Une faute, jugée',nom:'Équipier seulement de nom (on ne peut jamais compter sur lui)',depart:'Départ de la personne',changement:'Changement d’équipe, avec son accord',fin:'Fin du temps de service'};
const fnDefWhy=(k,l)=>(meFull()||'Je')+' aimerait servir dans l’équipe '+(DEPTS[k]||k)+' comme '+fnLc(LVLN[l]||l)+'.';
/* --- Lecture des places sur le serveur (quand les règles de l'étape 2B sont publiées) --- */
function fsV(v){if(!v)return null;if('stringValue' in v)return v.stringValue;if('integerValue' in v)return +v.integerValue;if('booleanValue' in v)return v.booleanValue;if('nullValue' in v)return null;if('mapValue' in v){const o={};Object.entries(v.mapValue.fields||{}).forEach(([k,x])=>o[k]=fsV(x));return o}if('arrayValue' in v)return (v.arrayValue.values||[]).map(fsV);return null}
function fsT(v){if(v===null||v===undefined)return {nullValue:null};if(Array.isArray(v))return {arrayValue:{values:v.map(fsT)}};if(typeof v==='number')return {integerValue:String(Math.round(v))};if(typeof v==='boolean')return {booleanValue:v};if(typeof v==='object')return {mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fsT(x)]))}};return {stringValue:String(v)}}
const fsDoc=o=>({fields:Object.fromEntries(Object.entries(o).filter(([k,v])=>v!==undefined).map(([k,v])=>[k,fsT(v)]))});
function plResp(k){return Object.values(S.places||{}).filter(p=>p.k===k&&p.st==='active'&&p.l==='resp')}
var plBusy=0,plLast=0;
async function placesPull(force){if(!(ME&&ME.real)||!shareOn()||!realMember()||!chCode()||plBusy)return;if(!force&&Date.now()-plLast<60000)return;plBusy=1;plLast=Date.now();
 try{const M={},me=myUid(),pose=o=>{if(o.k&&o.u)M[o.k+'__'+o.u]=o};
  /* Les places ouvertes, pour toute l'église ; une place terminée porte un motif : le serveur ne la donne qu'aux personnes concernées */
  const q=async(f,v)=>{for(let i=0;i<5;i++){const j=await fsReq('POST','org/'+encodeURIComponent(chCode())+':runQuery',{structuredQuery:{from:[{collectionId:'place'}],where:{fieldFilter:{field:{fieldPath:f},op:'EQUAL',value:{stringValue:v}}},limit:300,offset:i*300}});const D=(Array.isArray(j)?j:[]).filter(x=>x.document);D.forEach(x=>{const o={};Object.entries(x.document.fields||{}).forEach(([k,z])=>o[k]=fsV(z));pose(o)});if(D.length<300)break}};
  const a=await Promise.allSettled([q('st','active'),q('u',me)]);if(a[0].status==='rejected')throw a[0].reason;
  if(iAmMp())await q('st','ended').catch(()=>{});else await Promise.all(Object.values(M).filter(p=>p.u===me&&p.st==='active'&&p.l==='resp').map(p=>q('k',p.k).catch(()=>{})));
  const was=JSON.stringify(S.places||{})+!!S.placesOn;S.places=M;S.placesOn=true;if(was!==JSON.stringify(M)+true){save();try{rendreDoux()}catch(e){}}
  try{await propPull()}catch(e){}
 }catch(e){if(S.placesOn){S.placesOn=false;save()}}finally{plBusy=0}}
async function plWrite(o){const c=chCode();const d=Object.assign({},o,{by:myUid(),at:Date.now()});await fsReq('PATCH','org/'+encodeURIComponent(c)+'/place/'+encodeURIComponent(o.k+'__'+o.u),fsDoc(d));S.places=S.places||{};S.places[o.k+'__'+o.u]=d;save();return d}
async function plHist(nature,txt,who,k){try{const c=chCode();const id='h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await fsReq('PATCH','org/'+encodeURIComponent(c)+'/hist/'+id+'?currentDocument.exists=false',fsDoc({nature,txt:String(txt||'').slice(0,590),who:who||'',k:k||'',by:myUid(),at:Date.now(),...(who&&who===myUid()?{src:'moi'}:{})}))}catch(e){}}
/* Avec le serveur : la place vient seulement du document « place », pas de ce que chacun déclare */
/* Qui répond : équipier et adjoint = le responsable du service ; responsable = le ministre principal.
   Si le service n'a pas encore de responsable, le ministre principal répond à sa place. */
function svcHasResp(k){if(placeOn())return plResp(k).length>0;if(!(ME&&ME.real))return true;return (S.svcDir||[]).some(p=>(p.d||[]).some(d=>d.k===k&&d.l==='resp'))}
function iRespOf(k){if(placeOn()){const p=plA(myUid(),k);return !!(p&&p.l==='resp')}return mySvc().some(x=>x.k===k&&x.l==='resp')}
const iMpX=()=>(ME&&ME.real)?iAmMp():gP();
canAcc=function(k,l){if(l==='resp')return iMpX();if(iRespOf(k))return true;return iMpX()&&!svcHasResp(k)};
/* Démonstration : chacun voit les demandes qui lui reviennent */
fnDemoReqs=function(){const now=Date.now();let D=[];
 if(gP())D=[{uid:'demo-jonas',n:'Frère Jonas',k:'media',l:'resp',why:'Je sers au média depuis deux ans, je voudrais porter l’équipe.',at:now-86400000},{uid:'demo-eli',n:'Frère Éli',k:'media',l:'resp',why:'',auto:1,at:now-3600000}];
 else{const r=mySvc().find(x=>x.l==='resp'&&DEPTS[x.k]);if(r)D=[{uid:'demo-marie',n:'Sœur Marie',k:r.k,l:'equipe',why:'',auto:1,at:now-7200000},{uid:'demo-ada',n:'Sœur Ada',k:r.k,l:'adj',why:'Je sens que Dieu m’appelle à servir là.',at:now-3600000}]}
 return D.filter(r=>DEPTS[r.k]&&!faccA(r.uid,r.k)).map(r=>Object.assign({a:null},r))};
/* Mot par défaut quand la personne n'écrit rien */
{const f=fnQItem;fnQItem=function(x){const o=f(x);const q=(S.fnQ||{})[x.k]||{};if(q.l===x.l&&q.auto)o.auto=1;return o}}
{const f=A.fnSend;A.fnSend=function(){const m=ui.modal;if(m){const w=document.getElementById('fn_w');const l=val('fn_l')||m.l;if(w&&!w.value.trim()){w.value=fnDefWhy(m.k,l);ui.fnAuto=1}else ui.fnAuto=0}const k=m&&m.k;const r=f.apply(this,arguments);try{if(k&&S.fnQ&&S.fnQ[k]&&ui.fnAuto){S.fnQ[k].auto=1;save()}}catch(e){}return r}}
{const f=fnDecide;fnDecide=function(u,k,l,n,st,X){X=X||{};if(!X.mot){X.mot=FNMOT[st]||'';X.motAuto=1}const r=f(u,k,l,n,st,X);
 if(placeOn()&&fnIsOk(st)){plWrite({k,u,l,st:'active',src:'demande',n}).then(()=>{plHist('place',(LVLN[l]||l)+' · '+(DEPTS[k]||k)+' : '+n+', '+fnLc(fnStTxt(st,X)),u,k)}).catch(e=>{try{delete S.facc[u+'|'+k];save();render()}catch(x){}toast('Le serveur a refusé : '+(l==='resp'?'seul le ministre principal nomme un responsable.':'seul le responsable de ce service accueille dans son équipe.'))})}
 return r}}
/* Après l'accueil d'un équipier ou d'un adjoint par le responsable : rappel bienveillant d'informer le ministre principal */
{const f=A.fnDecSave;A.fnDecSave=function(){const m=ui.modal;const st=(document.querySelector('input[name=fn_d]:checked')||{}).value||'ok';const r=f.apply(this,arguments);
 try{if(m&&!ui.modal&&fnIsOk(st)&&m.l!=='resp'&&!iMpX()){ui.modal={type:'fnInfo',u:m.u,k:m.k,l:m.l,n:m.n};modal()}}catch(e){}return r}}
function mpName(){try{const g=govS();if(g.mp&&g.mp.n)return g.mp.n}catch(e){}return (S.profile&&S.profile.pasteur)||'le ministre principal'}
function finfoSend(o){S.finfoOut=(S.finfoOut||[]);S.finfoOut.unshift(o);S.finfoOut=S.finfoOut.slice(0,30);save();
 if(ME&&ME.real&&shareOn())feedPut('finfo','finfo_'+myUid(),{L:S.finfoOut})}
{const f=svcApply;svcApply=function(L){f(L);try{const me=myUid();S.finfoIn=S.finfoIn||[];const seen=new Set(S.finfoIn.map(x=>x.id));
 (L||[]).filter(x=>x.kind==='finfo'&&x.uid!==me).forEach(x=>{((x.o||{}).L||[]).forEach(o=>{if(!o||!o.id||seen.has(o.id)||!DEPTS[o.k])return;
  const ok=placeOn()?!!(S.places||{})[o.k+'__'+x.uid]&&S.places[o.k+'__'+x.uid].l==='resp':(S.svcDir||[]).some(p=>p.uid===x.uid&&(p.d||[]).some(d=>d.k===o.k&&d.l==='resp'));if(!ok)return;
  S.finfoIn.unshift(Object.assign({},o,{w:x.uid}));seen.add(o.id)})});S.finfoIn=S.finfoIn.slice(0,60)}catch(e){}
 try{placesPull()}catch(e){}}}
function finfoCard(){if(!iMpX())return '';let L=(S.finfoIn||[]).filter(x=>!x.vu);if(!(ME&&ME.real)&&!(S.finfoDemoVu))L=[{id:'demo-i1',by:'Frère Samuel',n:'Frère Jonas',k:'accueil',l:'equipe',mot:'Il a suivi la formation de l’accueil, il est fidèle à sa cellule.',at:Date.now()-5400000,demo:1}].concat(L);
 if(!L.length)return '';return `<section class="card" id="finfo" style="border-left:4px solid var(--blue)"><h2>Nouvelles de vos équipes <span class="small">${L.length}</span></h2><div class="small">Les responsables composent leurs équipes et vous tiennent informé(e). Voir n’est pas corriger : si vous avez une réserve, parlez-en avec le responsable.</div>${L.slice(0,6).map(x=>`<div class="pn" style="margin-top:8px"><div><b>${esc(x.by||'')}</b> a accueilli <b>${esc(x.n)}</b> · ${esc(LVLN[x.l]||'')} · ${esc(DEPTS[x.k]||x.k)}</div>${x.mot?`<div class="small"><i>« ${esc(x.mot)} »</i></div>`:''}<div class="row2" style="margin-top:6px"><button class="btn3 mini" data-a="finfoVu" data-k="${esc(x.id)}">Vu</button>${x.w&&dmOn()?`<button class="btn3 mini" data-a="dmWith" data-k="${esc(x.w)}" data-n="${esc(x.by||'')}">Écrire au responsable</button>`:''}</div></div>`).join('')}</section>`}
/* --- La proposition d'une place par le ministre principal --- */
var propBusy=0;
async function propPull(){if(!placeOn()||propBusy)return;propBusy=1;try{const c=chCode(),me=myUid();const q=async(where)=>{const j=await fsReq('POST','org/'+encodeURIComponent(c)+':runQuery',{structuredQuery:{from:[{collectionId:'prop'}],where:where||undefined,limit:100}});return (Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>{const o={id:x.document.name.split('/').pop()};Object.entries(x.document.fields||{}).forEach(([k,v])=>o[k]=fsV(v));return o})};
 let L=[];if(iAmMp())L=await q();else{L=await q({fieldFilter:{field:{fieldPath:'u'},op:'EQUAL',value:{stringValue:me}}});const R=Object.values(S.places||{}).filter(p=>p.u===me&&p.st==='active'&&p.l==='resp').map(p=>p.k);if(R.length){const L2=await q({fieldFilter:{field:{fieldPath:'k'},op:'IN',value:{arrayValue:{values:R.map(k=>({stringValue:k}))}}}});L=L.concat(L2)}}
 const m={};L.forEach(x=>m[x.id]=x);const was=JSON.stringify(S.props||{});S.props=m;if(was!==JSON.stringify(m)){save();try{render()}catch(e){}}}catch(e){}finally{propBusy=0}}
function propsDemo(){S.propD=S.propD||{};if(!S.propD.seed){S.propD={seed:1,L:{}};S.propD.L['dp1']={id:'dp1',u:'demo-ruth',n:'Sœur Ruth',k:'intercession',l:'adj',mot:'Ruth, je vois ta fidélité dans la prière. Je pense à toi pour seconder la responsable de l’intercession. Prends le temps d’y réfléchir.',by:'Pasteur Matthias',at:Date.now()-86400000};
 S.propD.L['dp2']={id:'dp2',u:'demo-me',n:'Sœur Marie',k:'accueil',l:'equipe',mot:'Marie, ton sourire met les gens à l’aise. Je pense à toi pour l’équipe de l’accueil. Prends le temps d’y réfléchir.',by:'Pasteur Matthias',at:Date.now()-7200000,ok:{by:'Frère Samuel',st:'oui',at:Date.now()-3600000}}}return S.propD.L}
function propsAll(){return Object.values((ME&&ME.real)?(S.props||{}):propsDemo())}
function propsForResp(){const me=myUid();return propsAll().filter(p=>p.l!=='resp'&&!p.ok&&iRespOf(p.k)&&p.u!==me)}
function propsForMe(){if(ME&&ME.real){const me=myUid();return propsAll().filter(p=>p.u===me&&(p.l==='resp'||(p.ok&&p.ok.st==='oui'))&&p.rep!=='oui'&&p.rep!=='non')}
 return ui.role==='membre'&&(!ME||WHOK==='membre')?propsAll().filter(p=>p.u==='demo-me'&&(p.ok&&p.ok.st==='oui'||p.l==='resp')&&p.rep!=='oui'&&p.rep!=='non'):[]}
function propCards(){let h='';const R=propsForResp();
 if(R.length)h+=`<section class="card" id="propResp" style="border-left:4px solid var(--blue)"><h2>Propositions du ministre principal <span class="small">${R.length}</span></h2><div class="small">Le ministre principal propose quelqu’un pour votre équipe. Rien ne part chez la personne sans votre accord.</div>${R.map(p=>`<div class="pn" style="margin-top:8px"><div><b>${esc(p.n)}</b> · ${esc(LVLN[p.l])} · ${esc(DEPTS[p.k]||p.k)}</div><div class="small"><i>« ${esc(p.mot||'')} »</i></div><div class="row2" style="margin-top:6px"><button class="mini" data-a="propOk" data-k="${esc(p.id)}" data-v="oui">Je suis d’accord</button><button class="btn3 mini" data-a="propOk" data-k="${esc(p.id)}" data-v="non">J’en parle d’abord avec lui</button></div></div>`).join('')}</section>`;
 const M=propsForMe();
 if(M.length)h+=`<section class="card" id="propMe" style="border-left:4px solid var(--gold,#C9A227)"><h2>Une proposition pour vous</h2>${M.map(p=>`<div class="pn" style="margin-top:8px"><div><b>${esc(p.by||'Le ministre principal')}</b> vous propose une place : <b>${esc(LVLN[p.l])} · ${esc(DEPTS[p.k]||p.k)}</b></div><div class="small" style="margin-top:4px"><i>« ${esc(p.mot||'')} »</i></div>${p.rep==='prier'?'<div class="small" style="margin-top:4px">Vous avez pris le temps de prier. Répondez quand vous êtes prêt(e).</div>':''}<div class="row2" style="margin-top:8px"><button class="mini" data-a="propRep" data-k="${esc(p.id)}" data-v="oui">Oui, j’accepte</button>${p.rep==='prier'?'':`<button class="btn3 mini" data-a="propRep" data-k="${esc(p.id)}" data-v="prier">Je prends le temps de prier</button>`}<button class="btn3 mini" data-a="propRep" data-k="${esc(p.id)}" data-v="non">Pas maintenant</button></div></div>`).join('')}<div class="small" style="margin-top:6px">Aucune justification n’est demandée. Rien n’est nommé avant votre oui.</div></section>`;
 if(iMpX()){const W=propsAll().filter(p=>p.rep!=='oui'&&!(p.ok&&p.ok.st==='non')&&p.rep!=='non');const Dn=propsAll().filter(p=>(p.rep==='oui'||p.rep==='non'||(p.ok&&p.ok.st==='non'))&&!p.vu);
  if(W.length||Dn.length)h+=`<section class="card" id="propMp"><h2>Mes propositions</h2>${W.map(p=>`<div class="small" style="margin-top:4px">${esc(p.n)} · ${esc(LVLN[p.l])} · ${esc(DEPTS[p.k]||p.k)} : <i>${p.l!=='resp'&&!p.ok?'en attente de l’accord du responsable':p.rep==='prier'?'prend le temps de prier':'en attente de sa réponse'}</i></div>`).join('')}${Dn.map(p=>`<div class="pn" style="margin-top:6px"><div class="small">${esc(p.n)} · ${esc(LVLN[p.l])} · ${esc(DEPTS[p.k]||p.k)} : <b>${p.ok&&p.ok.st==='non'?'le responsable souhaite en parler avec vous':p.rep==='oui'?'a dit oui':'pas maintenant (« Merci de penser à moi. Ce n’est pas le moment pour moi. »)'}</b></div><button class="btn3 mini" data-a="propVu" data-k="${esc(p.id)}" style="margin-top:4px">Vu</button></div>`).join('')}</section>`}
 return h}
function propForm(m){const real=ME&&ME.real;const P=real?(S.memList||[]):[{uid:'demo-ruth',name:'Sœur Ruth'},{uid:'demo-paul',name:'Frère Paul'},{uid:'demo-lea',name:'Sœur Léa'}];
 return `<div class="hd"><b>Proposer une place</b><button class="btn3" data-a="close">Annuler</button></div><div class="small">Vous avez décelé quelque chose chez cette personne, ou l’Esprit vous y conduit. On propose, on n’impose pas.</div>
 <label class="f" for="pp_u">Personne</label><select id="pp_u"><option value="">Choisir…</option>${P.map(x=>`<option value="${esc(x.uid)}" ${x.uid===m.u?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
 <label class="f" for="pp_k">Service</label><select id="pp_k">${Object.keys(DEPTS).map(k=>`<option value="${k}" ${k===m.k?'selected':''}>${esc(DEPTS[k])}</option>`).join('')}</select>
 <label class="f" for="pp_l">Place</label><select id="pp_l">${['equipe','adj','resp'].map(x=>`<option value="${x}" ${x===(m.l||'equipe')?'selected':''}>${LVLN[x]}</option>`).join('')}</select>
 <label class="f" for="pp_m">Votre mot (facultatif)</label><textarea id="pp_m" rows="3" placeholder="Ex. : je vois ta fidélité, je pense à toi pour ce service. Prends le temps d’y réfléchir."></textarea>
 <div class="pn" style="margin-top:10px"><div class="small">Équipier ou adjoint : la proposition passe d’abord par <b>l’accord du responsable du service</b>, puis part chez la personne. Elle répond « Oui », « Je prends le temps de prier » ou « Pas maintenant ». Rien n’est nommé avant son oui.</div></div>
 <div class="row2" style="margin-top:12px"><button data-a="propSend">Envoyer la proposition</button></div>`}
/* --- Le retrait : jamais par-dessus le responsable, toujours justifié --- */
function canRet(k,p){if(!p||(p.uid&&p.uid===myUid()))return false;if(p.l==='resp')return iMpX();return iRespOf(k)}
function retBtn(k,p){if(p.uid&&p.uid===myUid())return '';const mp=iMpX()&&p.l!=='resp'&&!iRespOf(k);if(!canRet(k,p)&&!mp)return '';if(!(p.src==='ajout'||p.src==='place'||p.src==='demo'||p.src==='decl'))return '';
 return `<button class="btn3 danger mini" data-a="retOpen" data-k="${esc(k)}" data-u="${esc(p.uid||'')}" data-i="${esc(p.id||'')}" data-n="${esc(p.n)}" data-l="${esc(p.l||'equipe')}" data-s="${esc(p.src||'')}" aria-label="Retirer ${esc(p.n)}">Retirer</button>`}
function retForm(m){if(iMpX()&&m.l!=='resp'&&!iRespOf(m.k))return `<div class="hd"><b>${esc(m.n)}</b><button class="btn3" data-a="close">Fermer</button></div><div class="pn" style="margin-top:8px"><div><b>Parlez-en avec le responsable du service</b></div><div class="small" style="margin-top:4px">C’est le responsable qui compose son équipe et qui retire, s’il le faut, un équipier ou un adjoint. Le ministre principal ne retire personne par-dessus lui : cela créerait un problème d’autorité.</div></div>`;
 const mot=m.l==='resp'?['faute','nom','depart','fin']:['faute','nom','depart','changement'];
 return `<div class="hd"><b>Retirer ${esc(m.n)}</b><button class="btn3" data-a="close">Annuler</button></div><div class="small">${esc(LVLN[m.l]||'')} · ${esc(DEPTS[m.k]||m.k)}</div>
 <h3 style="margin:10px 0 4px">Pourquoi ?</h3>${mot.map((v,i)=>`<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:12px;margin-top:6px;cursor:pointer"><input type="radio" name="rt_m" value="${v}" ${i===0?'':''} style="width:20px;height:20px;flex:none"><span>${esc(RETM[v])}</span></label>`).join('')}
 <div id="rt_ch" class="small" style="display:none;margin-top:6px">Un changement d’équipe se fait <b>avec son accord</b> : proposez-lui la nouvelle équipe. Elle a le droit de refuser. C’est elle qui quitte celle-ci, si elle accepte.</div>
 <label class="f" for="rt_w">Justification écrite (obligatoire)</label><textarea id="rt_w" rows="3" placeholder="Ex. : absent(e) sans prévenir aux six derniers services, malgré deux échanges."></textarea>
 <div class="small" style="margin-top:6px">La personne reçoit cette justification. Elle est inscrite à l’historique de l’église. Cela évite les abus des deux côtés.</div>
 <div class="row2" style="margin-top:12px"><button class="danger" data-a="retSave">Retirer de l’équipe</button></div>`}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.name==='rt_m'){const d=document.getElementById('rt_ch');if(d)d.style.display=t.value==='changement'?'':'none'}});
{const f=modal0;modal0=function(){const m=ui.modal,el=document.getElementById('modal');if(!m||!['fnInfo','propForm','retForm'].includes(m.type))return f();let h='';
 if(m.type==='fnInfo')h=`<div class="hd"><b>C’est fait</b><button class="btn3" data-a="close">Plus tard</button></div><div style="font-size:1.1em;margin-top:6px"><b>${esc(m.n)}</b> fait partie de l’équipe ${esc(DEPTS[m.k]||m.k)}, comme ${esc(fnLc(LVLN[m.l]||''))}.</div>
  <div class="pn" style="margin-top:10px"><div><b>Pensez à informer ${esc(mpName())}</b></div><div class="small">C’est bien qu’il sache qui sert où dans son église. Une information, pas une autorisation : l’équipe est déjà composée.</div></div>
  <label class="f" for="fi_m">Un mot pour lui (facultatif)</label><textarea id="fi_m" rows="2" placeholder="Ex. : elle a suivi la formation, elle est fidèle à sa cellule."></textarea>
  <div class="row2" style="margin-top:12px"><button data-a="finfoSend">Informer ${esc(mpName())}</button><button class="btn3" data-a="close">Plus tard</button></div>`;
 if(m.type==='propForm')h=propForm(m);
 if(m.type==='retForm')h=retForm(m);
 setTimeout(hydrate,0);el.innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet" role="dialog" aria-modal="true">${h}</div></div>`}}
Object.assign(A,{
 finfoSend:()=>{const m=ui.modal;if(!m)return;const o={id:'fi'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),by:meFull(),n:m.n,u:m.u,k:m.k,l:m.l,mot:val('fi_m').trim(),at:Date.now()};finfoSend(o);jlog('Équipe',mpName()+' informé(e) : '+m.n+' · '+(LVLN[m.l]||'')+' · '+(DEPTS[m.k]||m.k));ui.modal=null;save();render();toast(mpName()+' est informé(e). Merci !')},
 finfoVu:el=>{const id=el.dataset.k;if(id==='demo-i1'){S.finfoDemoVu=1}else{const x=(S.finfoIn||[]).find(y=>y.id===id);if(x)x.vu=1}save();render()},
 propNew:el=>{const d=(el&&el.dataset)||{};ui.modal={type:'propForm',u:d.u||'',k:d.k||(ui.view&&ui.view.k)||'',l:d.l||'equipe'};modal()},
 propSend:async()=>{formClr();const u=val('pp_u'),k=val('pp_k'),l=val('pp_l')||'equipe';if(!u){formErr('Choisissez une personne.','#pp_u');return}if(!DEPTS[k])return;
  const real=ME&&ME.real;const n=((real?(S.memList||[]):[{uid:'demo-ruth',name:'Sœur Ruth'},{uid:'demo-paul',name:'Frère Paul'},{uid:'demo-lea',name:'Sœur Léa'}]).find(x=>x.uid===u)||{}).name||'';
  const mot=val('pp_m').trim()||(n+', je pense à vous pour servir dans l’équipe '+DEPTS[k]+' comme '+fnLc(LVLN[l])+'. Prenez le temps d’y réfléchir.');
  const o={u,n,k,l,mot,by:meFull()||mpName(),at:Date.now()};if(l!=='resp'&&iRespOf(k))o.ok={by:myUid()||'moi',st:'oui',at:Date.now()};
  if(placeOn()){try{const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);const d=Object.assign({},o,{by:myUid()});if(d.ok)d.ok.by=myUid();await fsReq('PATCH','org/'+encodeURIComponent(chCode())+'/prop/'+id+'?currentDocument.exists=false',fsDoc(d));S.props=S.props||{};S.props[id]=Object.assign({id},d,{byN:o.by});plHist('proposition','Proposition : '+n+' · '+LVLN[l]+' · '+DEPTS[k],u)}catch(e){toast('Le serveur a refusé : seul le ministre principal propose une place.');return}}
  else{const P=propsDemo();const id='dp'+Date.now().toString(36);P[id]=Object.assign({id},o);if(!(ME&&ME.real)&&l!=='resp'&&!o.ok){}}
  jlog('Équipe','Proposition envoyée : '+n+' · '+LVLN[l]+' · '+DEPTS[k]);ui.modal=null;save();render();toast(l!=='resp'&&!o.ok?'Proposition envoyée au responsable du service pour son accord, puis à '+n+'.':'Proposition envoyée à '+n+'.')},
 propOk:async el=>{const id=el.dataset.k,v=el.dataset.v;const p=propsAll().find(x=>x.id===id);if(!p)return;const ok={by:myUid()||'moi',st:v,at:Date.now()};
  if(placeOn()){try{await fsReq('PATCH','org/'+encodeURIComponent(chCode())+'/prop/'+encodeURIComponent(id)+'?updateMask.fieldPaths=ok',fsDoc({ok}))}catch(e){toast('Le serveur a refusé : seul le responsable de ce service donne son accord.');return}}
  p.ok=ok;jlog('Équipe',(v==='oui'?'Accord donné':'Souhaite en parler')+' : proposition '+p.n+' · '+DEPTS[p.k]);save();render();toast(v==='oui'?'Merci. La proposition part chez '+p.n+'.':'Noté. Le ministre principal sait que vous voulez en parler avec lui.')},
 propRep:async el=>{const id=el.dataset.k,v=el.dataset.v;const p=propsAll().find(x=>x.id===id);if(!p)return;
  if(placeOn()){try{await fsReq('PATCH','org/'+encodeURIComponent(chCode())+'/prop/'+encodeURIComponent(id)+'?updateMask.fieldPaths=rep&updateMask.fieldPaths=repAt',fsDoc({rep:v,repAt:Date.now()}));
   if(v==='oui'){await plWrite({k:p.k,u:myUid(),l:p.l,st:'active',src:'proposition',prop:id,n:meFull()});plHist('place','Proposition acceptée : '+meFull()+' · '+LVLN[p.l]+' · '+DEPTS[p.k],myUid())}}catch(e){toast('Le serveur a refusé cette réponse.');return}}
  else if(v==='oui'){dptS(p.k).team.push({id:'dt'+uid(),uid:myUid()||'',n:meFull(),l:p.l,poste:'',u:dNow(),ub:''})}
  p.rep=v;p.repAt=Date.now();jlog('Équipe','Réponse à une proposition : '+({oui:'oui',prier:'je prends le temps de prier',non:'pas maintenant'})[v]+' · '+DEPTS[p.k]);save();render();
  toast(v==='oui'?'Bienvenue dans l’équipe '+DEPTS[p.k]+' !':v==='prier'?'Prenez votre temps. La proposition reste sur votre accueil.':'Noté, avec respect. Aucune justification n’est demandée.');if(v==='oui'&&placeOn())setTimeout(()=>location.reload(),1500)},
 propVu:el=>{const p=propsAll().find(x=>x.id===el.dataset.k);if(p){p.vu=1;save();render()}},
 retOpen:el=>{const d=el.dataset;ui.modal={type:'retForm',k:d.k,u:d.u,i:d.i,n:d.n,l:d.l,s:d.s};modal()},
 retSave:async()=>{const m=ui.modal;if(!m)return;formClr();const mo=(document.querySelector('input[name=rt_m]:checked')||{}).value;const why=val('rt_w').trim();
  if(!mo){formErr('Choisissez le motif.','[name=rt_m]');return}if(mo==='changement'){formErr('Un changement d’équipe se fait avec son accord : proposez-lui la nouvelle équipe.','#rt_w');return}if(why.length<10){formErr('Écrivez une justification (au moins quelques mots).','#rt_w');return}
  if(!canRet(m.k,{uid:m.u,l:m.l}))return;
  if(placeOn()&&m.u&&(S.places||{})[m.k+'__'+m.u]){try{await plWrite({k:m.k,u:m.u,l:m.l,st:'ended',motif:mo,why,src:(S.places[m.k+'__'+m.u]||{}).src||'demande',n:m.n});plHist('retrait',m.n+' · '+(LVLN[m.l]||'')+' · '+(DEPTS[m.k]||m.k)+' : '+RETM[mo]+'. '+why,m.u,m.k)}catch(e){toast('Le serveur a refusé : '+(m.l==='resp'?'seul le ministre principal met fin à une place de responsable.':'seul le responsable de ce service retire un membre de son équipe.'));return}}
  const D=dptS(m.k);D.team.filter(t=>(m.i&&t.id===m.i)||(m.u&&t.uid===m.u)||(!m.u&&!m.i&&norm(t.n)===norm(m.n))).forEach(t=>{t.del=1;t.u=dNow();t.ub=myUid()});
  if(m.s==='demo'){S.demoRet=S.demoRet||{};S.demoRet[m.k+'|'+norm(m.n)]=1}
  if(m.u){S.facc=S.facc||{};S.facc[m.u+'|'+m.k]={l:m.l,st:'ret',at:Date.now(),n:m.n,by:meFull(),w:myUid(),byU:myUid(),motif:mo,why}}
  try{const G=govS();const d={id:'gd'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:'Retrait',p:m.n,o:'eglise',dn:'',org:DEPTS[m.k]||m.k,dd:T(),de:T(),cq:(LVLN[m.l]||'')+' · '+(DEPTS[m.k]||m.k)+' : '+RETM[mo]+'. Justification : « '+why+' »',by:actorName()};G.dec.push(d);if(ME&&ME.real&&shareOn())feedPut('gdec','gdec_'+d.id,d)}catch(e){}
  jlog('Équipe','Retrait : '+m.n+' · '+(DEPTS[m.k]||m.k)+' ('+RETM[mo]+')');ui.modal=null;try{dSave(m.k)}catch(e){}save();try{faccShare()}catch(e){}render();toast(m.n+' ne fait plus partie de l’équipe. La justification lui est transmise et inscrite à l’historique.')}
});
FNST.ret='Retiré(e) de l’équipe';
/* L'équipe : avec le serveur, elle vient des places ; on retire avec « Retirer » (jamais une croix sans motif) */
{const f=teamOf;teamOf=function(k){let L=f(k);if(placeOn()){const P=Object.values(S.places||{}).filter(p=>p.k===k&&p.st==='active');L=L.filter(x=>!x.uid||x.uid===myUid()&&false);P.forEach(p=>L.push({uid:p.u,n:p.n||'…',l:p.l,src:'place'}));const mine=plA(myUid(),k);if(mine&&!P.some(p=>p.u===myUid()))L.push({uid:myUid(),n:meFull(),l:mine.l,src:'place'})}
 const R=S.demoRet||{};L=L.filter(x=>!(x.src==='demo'&&R[k+'|'+norm(x.n)]));const o={resp:0,adj:1,equipe:2};return L.sort((a,b)=>(o[a.l]-o[b.l])||String(a.n).localeCompare(String(b.n)))}}
/* La personne retirée voit le motif et la justification */
{const f=fnMyCard;fnMyCard=function(){let h=f()||'';const me=myUid()||'';const R=Object.entries(S.facc||{}).filter(([key,v])=>key.startsWith(me+'|')&&v.st==='ret'&&!v.vu);
 const P=placeOn()?Object.values(S.places||{}).filter(p=>p.u===me&&p.st==='ended'&&p.why&&!(S.retVu||{})[p.k+'|'+p.at]):[];
 if(R.length||P.length)h+=`<section class="card" id="fnRet"><h2>Votre place dans un service</h2>${P.map(p=>`<div class="pn" style="margin-top:8px"><div><b>Vous ne faites plus partie de l’équipe ${esc(DEPTS[p.k]||p.k)}</b></div><div class="small">Motif : ${esc(RETM[p.motif]||'')}<br>Justification : « ${esc(p.why)} »</div><div class="small" style="margin-top:4px">Vous pouvez en parler avec le responsable du service ou avec le ministre principal.</div><button class="btn3 mini" data-a="retVu" data-k="${esc(p.k+'|'+p.at)}" style="margin-top:6px">J’ai lu</button></div>`).join('')}${R.filter(([key])=>!P.length).map(([key,v])=>`<div class="pn" style="margin-top:8px"><div><b>Vous ne faites plus partie de l’équipe ${esc(DEPTS[key.split('|')[1]]||'')}</b></div><div class="small">Motif : ${esc(RETM[v.motif]||'')}<br>Justification : « ${esc(v.why||'')} »</div><button class="btn3 mini" data-a="retVu" data-k="${esc(key)}" style="margin-top:6px">J’ai lu</button></div>`).join('')}</section>`;
 return h}}
A.retVu=el=>{const k=el.dataset.k;if(S.facc&&S.facc[k])S.facc[k].vu=1;S.retVu=S.retVu||{};S.retVu[k]=1;save();render()};
/* Affichage : cartes au bon endroit */
{const f=postRender;postRender=function(){f();try{const m=document.getElementById('main');if(!m||FICHE||INSCR)return;
 const atHome=!ui.view&&ui.tab==='jour';const atSvc=ui.view&&(ui.view.type==='mdept'||ui.view.type==='hats');
 if((atHome||atSvc)&&!m.querySelector('#propResp,#propMe,#propMp')){const h=propCards();if(h){const p=m.querySelector('#fnReqs,#fnMine,.pins');if(p)p.insertAdjacentHTML('afterend',h);else m.insertAdjacentHTML('afterbegin',h)}}
 if(atHome&&!m.querySelector('#finfo')){const h=finfoCard();if(h){const p=m.querySelector('#fnReqs,.pins');if(p)p.insertAdjacentHTML('afterend',h);else m.insertAdjacentHTML('afterbegin',h)}}
 if(atHome&&!m.querySelector('#fnRet')&&!m.querySelector('#fnMine')){const h=(function(){const x=fnMyCard();return x&&x.includes('id="fnRet"')?x.slice(x.indexOf('<section class="card" id="fnRet"')):''})();if(h)m.insertAdjacentHTML('afterbegin',h)}
 if(ui.view&&ui.view.type==='mdept'&&iMpX()&&!m.querySelector('#propBtn')){const c=m.querySelector('.card');if(c)c.insertAdjacentHTML('beforebegin',`<div class="row2" id="propBtn" style="margin-bottom:8px"><button class="btn2" data-a="propNew" data-k="${esc(ui.view.k)}">Proposer quelqu’un pour ce service</button></div>`)}
 if(ui.view&&ui.view.type==='person'&&iMpX()&&!m.querySelector('#propBtn')){const c=m.querySelector('.card');if(c)c.insertAdjacentHTML('beforebegin',`<div class="row2" id="propBtn" style="margin-bottom:8px"><button class="btn2" data-a="propNew">Proposer une place</button></div>`)}
 }catch(e){}try{placesPull()}catch(e){}}}
/* Engagement : avec un accompagnateur (référence 11.4) */
{const f=modal0;modal0=function(){f();try{const m=ui.modal;if(m&&m.type==='fnDos'){const e=document.getElementById('fn_eng');if(e&&!document.getElementById('fn_eb'))e.insertAdjacentHTML('afterbegin','<label class="f" for="fn_eb">Accompagné(e) par</label><input id="fn_eb" list="fn_names" placeholder="Nom de la personne">');
  const r=(fnReqs().find(x=>x.uid===m.u&&x.k===m.k))||{};const sm=document.querySelector('#modal .pn .small');
  if(sm&&!sm.dataset.auto&&(r.auto||!r.why)){sm.dataset.auto=1;if(!r.why)sm.textContent='« '+(r.n||m.n)+' aimerait servir dans l’équipe '+(DEPTS[m.k]||m.k)+' comme '+fnLc(LVLN[m.l]||'')+'. »';sm.insertAdjacentHTML('beforeend','<span style="display:block;font-style:italic">Mot ajouté automatiquement</span>')}}}catch(e){}}}
{const f=A.fnDecSave;A.fnDecSave=function(){const st=(document.querySelector('input[name=fn_d]:checked')||{}).value;if(st==='eng'){const b=document.getElementById('fn_eb');if(b&&!b.value.trim()){formClr();formErr('Indiquez qui accompagne l’engagement.','#fn_eb');return}if(b){ui.fnEngBy=b.value.trim()}}return f.apply(this,arguments)}}
{const f=fnDecide;fnDecide=function(u,k,l,n,st,X){X=X||{};if(st==='eng'&&ui.fnEngBy){X.accBy=ui.fnEngBy;ui.fnEngBy=''}return f(u,k,l,n,st,X)}}
/* Le ministre principal qui se nomme lui-même : aussi inscrit sur le serveur */
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.a2!=='hatLvl'||!placeOn()||!iAmMp())return;const k=t.dataset.k,v=t.value;if(!LRANK.hasOwnProperty(v))return;setTimeout(()=>{plWrite({k,u:myUid(),l:v,st:'active',src:'self',n:meFull()}).then(()=>plHist('place','Le ministre principal s’est nommé '+fnLc(LVLN[v])+' · '+(DEPTS[k]||k)+' (Père informé)',myUid())).catch(()=>{})},80)});
/* Démarrage de la structure sur le serveur : par le propriétaire de l'église, une seule fois */
async function orgBoot(){if(!(ME&&ME.real)||!shareOn()||!iAmMp())return;if(orgBoot.t&&Date.now()-orgBoot.t<300000)return;orgBoot.t=Date.now();if(localStorage.getItem('bm-orgboot-'+chCode()))return;
 try{const c=encodeURIComponent(chCode());/* Une structure qui n'existe pas encore répond « refusé » (403), pas « absente » : le propriétaire peut alors la créer. */const o=await fsReq('GET','org/'+c).catch(e=>e.code===403?null:'x');if(o==='x')return;if(o){localStorage.setItem('bm-orgboot-'+chCode(),'1');return}
  const ch=await fsReq('GET','churches/'+c).catch(()=>null);const own=ch&&ch.fields&&ch.fields.owner&&ch.fields.owner.stringValue===myUid();if(!own)return;
  const G=govS();const model=({A:'A',B:'B',C:'C'})[(G.model||'').toUpperCase()]||'B';
  await fsReq('PATCH','org/'+c+'?currentDocument.exists=false',fsDoc({owner:myUid(),model,name:S.profile.eglise||''}));
  await fsReq('PATCH','org/'+c+'/roles/'+encodeURIComponent(myUid()),fsDoc({f:iAmMp()?['mp']:['admin'],state:'active',at:Date.now(),by:myUid()}));
  localStorage.setItem('bm-orgboot-'+chCode(),'1');plLast=0;placesPull(true)}catch(e){}}
{const f=postRender;postRender=function(){f();try{orgBoot()}catch(e){}}}
/* Mise en place : les places déjà accordées passent sur le serveur, confirmées par le ministre principal (« Tout confirmer ») */
function plMigCard(){if(!placeOn()||!iAmMp())return '';const L=[];(S.svcDir||[]).forEach(p=>(p.d||[]).forEach(d=>{if(!DEPTS[d.k]||!p.uid||p.uid===myUid())return;const cur=plA(p.uid,d.k);if(cur&&LRANK[cur.l]>=LRANK[d.l||'equipe'])return;const pl=(S.places||{})[d.k+'__'+p.uid];if(pl&&pl.st==='ended')return;L.push({u:p.uid,n:p.n,k:d.k,l:d.l||'equipe'})}));
 if(!L.length)return '';return `<section class="card" id="plMig" style="border-left:4px solid var(--blue)"><h2>Places à confirmer <span class="small">${L.length}</span></h2><div class="small">Ces personnes se sont inscrites dans un service avant la protection par le serveur. Tant que vous ne confirmez pas, leurs accès de responsable ou d’adjoint restent fermés.</div>${L.slice(0,40).map(x=>`<div class="sl"><span style="flex:1"><b>${esc(x.n)}</b><span class="small" style="display:block">${esc(LVLN[x.l])} · ${esc(DEPTS[x.k])}</span></span><button class="btn3 mini" data-a="plMig1" data-u="${esc(x.u)}" data-k="${esc(x.k)}" data-l="${esc(x.l)}" data-n="${esc(x.n)}">Confirmer</button></div>`).join('')}<div class="row2" style="margin-top:8px"><button data-a="plMigAll">Tout confirmer</button></div></section>`}
Object.assign(A,{
 plMig1:async el=>{const d=el.dataset;try{await plWrite({k:d.k,u:d.u,l:d.l,st:'active',src:'confirmation',n:d.n});plHist('place','Place confirmée : '+d.n+' · '+LVLN[d.l]+' · '+DEPTS[d.k],d.u);render()}catch(e){toast('Le serveur a refusé.')}},
 plMigAll:async()=>{const B=[...document.querySelectorAll('#plMig [data-a=plMig1]')];for(const b of B){try{await A.plMig1(b)}catch(e){}}toast(B.length+' places confirmées.')}
});
{const f=fnInsert;fnInsert=function(){f();try{const m=document.getElementById('main');if(m&&ui.view&&ui.view.type==='gov'&&!m.querySelector('#plMig')){const h=plMigCard();if(h)m.insertAdjacentHTML('afterbegin',h)}if(m&&!ui.view&&ui.tab==='jour'&&!m.querySelector('#plMig')){const h=plMigCard();if(h)m.insertAdjacentHTML('afterbegin',h)}}catch(e){}}}


/* Une place donnée ouvre le même espace qu'une place choisie à l'inscription ; une place terminée le referme */
function plEsp(){if(!placeOn()||!ME)return;const me=myUid(),R=(ME.roles||[ME.role]).slice(),mis=ME.parPlace||[],veut=Object.values(S.places||{}).filter(p=>p.u===me&&p.st==='active'&&LRANK[p.l]>=LRANK.adj).map(p=>p.k==='finances'?'tresorier':p.k).filter(k=>Object.values(SRVMAP).includes(k));
 const N=R.filter(r=>!mis.includes(r)||veut.includes(r)),plus=veut.filter(k=>!N.includes(k));if(!plus.length&&N.length===R.length)return;let F=[...N,...plus];const par=[...mis.filter(k=>veut.includes(k)),...plus];if(F.length>1)F=F.filter(r=>r!=='membre');if(!F.length)F=['membre'];
 const orig=ME._or||{role:ME.role,roles:ME.roles};/* rien n'est écrit dans le compte : la place vient du serveur à chaque ouverture */Object.defineProperty(ME,'_or',{value:orig,enumerable:false,configurable:true});Object.defineProperty(ME,'parPlace',{value:par,enumerable:false,configurable:true});
 Object.defineProperty(ME,'toJSON',{value:function(){const o=Object.assign({},this);o.role=orig.role;if(orig.roles)o.roles=orig.roles;else delete o.roles;return o},enumerable:false,configurable:true});
 ME.role=F[0];if(F.length>1)ME.roles=F;else delete ME.roles;if(!F.includes(ui.role))ui.role=F[0];if(!ui.modal&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))render()}
{const f=placesPull;placesPull=async function(){const r=await f.apply(this,arguments);try{plEsp()}catch(e){console.warn('espace',e)}return r}}
setTimeout(()=>{try{plEsp()}catch(e){}},0);
