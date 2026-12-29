/* ---------- Ce qui est « envoyé » l'est vraiment ----------
   Un incident, un rapport, un plan, une dépense à valider, une mission : chacun part vers une seule personne, par le chemin
   privé pub/{c}/dem/{à qui}/m/{id} (lu par elle et par l'auteur, par personne d'autre). La réponse revient par le même chemin.
   Ce qui ne part pas encore le dit simplement : « gardé pour vous ». */
const ENK={inc:['Incident signalé','eye','r','Je m’en occupe'],rap:['Rapport de service','cal','g','Bien reçu, merci'],plan:['Plan de l’année','cal','b','D’accord'],dep:['Dépense à valider','eye','y','D’accord'],mis:['Mission confiée','hand','b','C’est fait']};
const envNon={plan:'À revoir',dep:'Refuser'};
const envRl=(k,v)=>v==='pr'?'Je m’en occupe':v==='ok'?ENK[k][3]:envNon[k]||'Non';
const envS=(v,n)=>String(v==null?'':v).slice(0,n);
const envOut=()=>S.envSor||(S.envSor=[]);
const envNow=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const envRe=()=>{if(!ui.modal&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))render()};
/* Les comptes à qui l'on s'adresse : la charge vient du serveur, jamais d'un nom écrit à la main */
const envCpt=f=>[...new Set([...Object.keys(S.qui||{}),...((S.acl||{}).mp||[]),...Object.values(S.places||{}).filter(p=>p.st==='active').map(p=>p.u),...(S.memList||[]).map(m=>m.uid)])].filter(u=>u&&u!==myUid()&&(S.memList||[]).some(m=>m.uid===u)&&f(u));
const envMp=()=>envCpt(u=>quA(u,'mp')),envAs=()=>envCpt(u=>quA(u,'as')),envTr=()=>envCpt(u=>quPl(u,'finances','equipe')||quPl(u,'tresorier','equipe'));
const envNm=u=>quNom(u,((S.qui||{})[u]||{}).n||gmName(u)||'');
const envNms=L=>L.map(envNm).join(' et ');
/* Une personne du carnet : son compte relié, sinon un seul membre qui porte exactement ce nom */
function envQui(t){const p=t.pid?person(t.pid):null,M=(S.memList||[]);if(p&&p.uid)return M.some(m=>m.uid===p.uid)?p.uid:'';const n=norm(t.name||''),L=M.filter(m=>m.name&&norm(m.name)===n);return L.length===1?L[0].uid:''}
let envBusy=0;
/* Rien n'est perdu sans réseau : l'envoi reste en attente et repart à la prochaine lecture */
async function envPart(){if(envBusy||!prReal()||!dmOn())return;envBusy=1;let ch=0;try{for(const x of envOut())for(const t of x.to){if(t.ok||x.c!==chCode())continue;
  try{await feedJoin();await fsReq('PATCH',svPath(t.u,x.id)+'?currentDocument.exists=false',gmF({json:JSON.stringify({en:x.k,w:x.w,ti:x.ti,d:x.d||'',h:x.h||'',n:dmMe()}),at:Date.now(),uid:myUid(),st:'env'}));t.ok=1;ch=1}
  catch(e){if(e.code===409||/ALREADY_EXISTS/.test(String(e&&e.message))){t.ok=1;ch=1}else if(dmDenied(e)){t.ok=-1;ch=1}}}}finally{envBusy=0}if(ch)save()}
async function envEnv(k,L,o){const x={id:'en'+envNow(),k,ti:envS(o.ti,160),w:envS(o.w,3500),d:o.d||'',h:o.h||'',ref:o.ref||'',at:Date.now(),c:chCode(),to:L.map(u=>({u,n:envNm(u),ok:0}))};S.envSor=[x,...envOut()].slice(0,80);save();await envPart();envRe();return x.to.some(t=>t.ok===1)?1:x.to.every(t=>t.ok===-1)?-1:0}
/* On ne nomme que ceux qui ont vraiment reçu ; les autres sont nommés aussi, avec ce qui les attend */
function envDit(L,p,non){const x=envOut().find(y=>y.to.length===L.length&&y.to.every((t,i)=>t.u===L[i])),N=k=>x?x.to.filter(t=>t.ok===k).map(t=>t.u):[],at=N(0),re=N(-1);
 if(p===1)return toast('Envoyé à '+envNms(N(1))+'.'+(at.length?' Pas encore parti chez '+envNms(at)+' : cela partira dès que le réseau revient.':'')+(re.length?' Le serveur a refusé l’envoi à '+envNms(re)+' : prévenez de vive voix.':''));
 toast(p===0?'Pas encore parti : cela partira dès que le réseau revient.':non||'Le serveur a refusé cet envoi. C’est gardé sur votre appareil.')}
/* Remplace un ancien message « envoyé » : l'action se fait, puis le vrai résultat est dit */
function envSur(k,re,f){const g=A[k];if(!g)return;A[k]=function(){if(!prReal())return g.apply(this,arguments);const t0=toast;let L=[],r;toast=m=>{L.push(m)};try{r=g.apply(this,arguments)}finally{toast=t0}
 L.forEach(m=>{if(!re.test(m))return toast(m);const t=typeof f==='function'?f(m,arguments[0]):f;if(t&&t.then)t.catch(()=>toast('Gardé sur votre appareil. Pas encore envoyé.'));else if(t)toast(t)});return r}}
const envPersonne='Gardé pour vous seulement : le compte du ministre principal n’est pas encore inscrit. Prévenez-le de vive voix.';
/* L'incident d'un enfant : tous les ministres principaux, tout de suite */
envSur('incOk',/signalé/,()=>{const i=S.incidents[0],L=envMp();if(iAmMp()&&!L.length)return 'Incident enregistré';if(!L.length)return envPersonne;
 return envEnv('inc',L,{ti:i.kid?'À propos de '+i.kid:'École du dimanche',w:i.text+(i.parents?'\nLes parents ont été prévenus.':'\nLes parents n’ont pas encore été prévenus.'),d:i.at,h:i.time}).then(p=>envDit(L,p))});
envSur('repSend',/envoyé/,()=>{const r=S.reports[0],L=envMp();if(iAmMp()&&!L.length)return 'Rapport enregistré';if(!L.length)return envPersonne;return envEnv('rap',L,{ti:DEPTS[r.dept]||r.dept,w:r.text,d:r.at}).then(p=>envDit(L,p))});
envSur('planSubmit',/envoyé/,()=>{const k=ui.role,P=S.plans[k],L=envMp();if(iAmMp()&&!L.length)return 'Plan enregistré';if(!L.length){P.status='brouillon';save();render();return envPersonne}
 const tot=P.items.reduce((a,x)=>a+(+x.budget||0),0);return envEnv('plan',L,{ti:DEPTS[k]||k,w:P.items.map(x=>fmtS(x.date)+' : '+x.title+(x.budget?', '+eur(x.budget):'')).join('\n')+(tot?'\nBudget total : '+eur(tot):''),d:T(),ref:k}).then(p=>envDit(L,p))});
const envDep=(L,e)=>envEnv('dep',L,{ti:e.label+', '+eur(e.amount),w:[e.cat,DEPTS[e.dept]||'','le '+fmtL(e.date),e.img?'La photo de la facture est sur l’appareil de '+dmMe()+'.':''].filter(Boolean).join('\n'),d:e.date,ref:e.id}).then(p=>envDit(L,p));
envSur('finAdd',/pour validation/,()=>{const e=S.fin.entries[S.fin.entries.length-1],L=envMp();if(!L.length)return iAmMp()?'Opération enregistrée : un autre ministre principal ou un témoin la vise':envPersonne;return envDep(L,e)});
envSur('invSave',/trésorerie/,()=>{const e=S.fin.entries[S.fin.entries.length-1],L=envTr();if(!L.length)return 'Gardée pour vous seulement : personne n’est encore inscrit à la trésorerie.';return envDep(L,e)});
/* Une mission pour l'assistant ou l'assistante */
const envAsH=()=>{if(!prReal())return '';const L=envAs();return L.length>1?`<label class="f">À qui ?</label>${L.map((u,i)=>`<label class="enra"><input type="radio" name="en_as" value="${esc(u)}" ${i?'':'checked'}> ${esc(envNm(u))}</label>`).join('')}`:`<p class="prs">${L.length?'La mission arrivera chez '+esc(envNm(L[0]))+', et chez personne d’autre.':'Aucun assistant n’a encore de compte ici : la mission restera dans votre liste, à dire de vive voix.'}</p>`};
{const g=A.saveDelegate;A.saveDelegate=function(el){if(!prReal())return g.apply(this,arguments);const L=envAs(),c=document.querySelector('#modal input[name=en_as]:checked'),u=c?c.value:L[0],t0=toast;toast=()=>{};try{g.apply(this,arguments)}finally{toast=t0}const t=S.tasks[S.tasks.length-1];if(!u)return toast('Gardée dans votre liste. Dites-la de vive voix : aucun assistant n’a encore de compte ici.');t.qui=envNm(u);envEnv('mis',[u],{ti:t.title,w:t.note||'',d:t.created,ref:'t:'+t.id}).then(p=>envDit([u],p))}}
/* Une mission pour quelqu'un du carnet : la personne qui confie choisit de l'envoyer */
function envMisH(x){if(!prReal())return '';const L=x.to.map(t=>({t,u:envQui(t)})).filter(y=>y.u&&y.u!==myUid());return L.map(y=>{const s=envOut().find(z=>z.ref==='m:'+x.id&&z.to.some(q=>q.u===y.u));return s?`<p class="prs">${s.to[0].rep?esc(s.to[0].n)+(s.to[0].rep==='pr'?' s’en occupe.':' a répondu.'):s.to[0].ok===1?'Envoyée à '+esc(s.to[0].n)+' dans BIGGER.':'Pas encore partie : elle partira dès que le réseau revient.'}</p>`:x.status==='faite'?'':`<div class="row2" style="margin:8px 0 14px"><button data-a="envMis" data-id="${esc(x.id)}" data-k="${esc(y.u)}">Envoyer à ${esc(envNm(y.u))} dans BIGGER</button></div>`}).join('')}
A.envMis=el=>{const x=(S.missions||[]).find(y=>y.id===el.dataset.id),u=el.dataset.k;if(!x||el.disabled)return;el.disabled=true;envEnv('mis',[u],{ti:x.title,w:x.msg||'',d:x.date,h:x.time||'',ref:'m:'+x.id}).then(p=>{if(p===1){x.sent=T();save()}envDit([u],p);if(ui.modal&&ui.modal.type==='misView')modal()})};
envSur('taskDone',/Retour envoyé/,(m,el)=>{const t=S.tasks.find(x=>x.id===el.dataset.id);if(!t||!t.srv)return 'Noté dans votre liste.';const x=envL().find(y=>y.id===t.srv);return envRep(t.srv,'ok',t.retour||'').then(ok=>{if(!ok){t.status='todo';save();render();return}toast('Retour envoyé à '+(x?x.n:'la personne')+'.')})});
envSur('misDone',/./,m=>m);

/* ---------- Celui ou celle qui reçoit ---------- */
function envRd(d){const o=gmU(d);let j={},r={};try{j=JSON.parse(o.json||'{}')}catch(e){}try{r=JSON.parse(o.mot||'{}')||{}}catch(e){r={m:o.mot}}if(!ENK[j.en])return null;
 return {id:decodeURIComponent(d.name.split('/').pop()),uid:o.uid,at:+o.at||0,n:envNm(o.uid)||gmNm(o.uid,envS(j.n,120))||'Un membre',k:j.en,ti:envS(j.ti,160),w:envS(j.w,4000),d:/^\d{4}-\d\d-\d\d$/.test(j.d||'')?j.d:'',h:/^\d\d:\d\d$/.test(j.h||'')?j.h:'',v:o.st==='rep'?(r.v==='non'?'non':r.v==='pr'&&j.en==='mis'?'pr':'ok'):'',m:envS(r.m,900)}}
function envDemo(){if(!S.envDx)S.envDx=ui.role==='pasteur'?[{id:'ex1',k:'inc',n:'Sœur Ruth',ti:'À propos de Noah',w:'Noah s’est cogné le genou en jouant. Nous l’avons soigné sur place.\nLes parents ont été prévenus.',d:T(),h:'10:40',at:Date.now()-36e5,v:'',m:''},{id:'ex2',k:'rap',n:'Sœur Esther',ti:'Accueil',w:'Quatre nouveaux venus ce mois, tous recontactés. Il manque deux personnes au parking.',d:T(),h:'',at:Date.now()-864e5,v:'',m:''}]:isAsst()?[{id:'ex3',k:'mis',n:S.profile.pasteur,ti:'Prendre des nouvelles de la famille Kouassi',w:'Leur petite fille vient de naître.',d:T(),h:'',at:Date.now()-72e5,v:'',m:''}]:[];return S.envDx}
const envL=()=>prReal()?prD.en||[]:envDemo();
const envAtt=()=>envL().filter(x=>!x.v);
/* Une réponse : la même fiche, que seule la personne qui a confié peut lire */
async function envRep(id,v,m){if(prReal()){const o={st:'rep',mot:JSON.stringify({v,m:envS(m,900)}),rat:Date.now()};try{await fsReq('PATCH',svPath(myUid(),id)+gmMask(o)+'&currentDocument.exists=true',gmF(o))}catch(e){toast(dmDenied(e)||e.code===404?'Cet envoi a été retiré.':'Pas envoyé : vérifiez Internet.');prPull(true);return false}}
 const x=envL().find(y=>y.id===id);if(x){x.v=v;x.m=envS(m,900)}const t=(S.tasks||[]).find(y=>y.srv===id);if(t&&v!=='pr'&&t.status!=='done'){t.status='done';t.retour=m;t.doneAt=T()}save();return true}
/* Ce qui arrive rejoint aussi les pages où l'on a l'habitude de le chercher */
function envRange(){let ch=0;for(const x of prD.en||[]){if(x.k==='inc'&&!(S.incidents=S.incidents||[]).some(y=>y.srv===x.id)){S.incidents.unshift({at:x.d||dsIso(x.at).slice(0,10),time:x.h||'',kid:x.ti.replace(/^À propos de /,''),text:x.w,by:x.n,srv:x.id});ch=1}
  if(x.k==='rap'&&!(S.reports=S.reports||[]).some(y=>y.srv===x.id)){S.reports.unshift({id:x.id,srv:x.id,dept:Object.keys(DEPTS).find(k=>DEPTS[k]===x.ti)||x.ti,month:x.d.slice(0,7),text:x.w,at:x.d||T(),by:x.n});ch=1}
  if(x.k==='mis'&&isAsst()&&!(S.tasks=S.tasks||[]).some(y=>y.srv===x.id)){S.tasks.push({id:x.id,srv:x.id,personId:'',title:x.ti,note:x.w,to:'assistant',created:x.d||T(),status:x.v&&x.v!=='pr'?'done':'todo',retour:x.m,doneAt:x.v&&x.v!=='pr'?T():''});ch=1}}if(ch)save()}
/* Chez l'auteur : la réponse retrouve sa mission, son plan ou sa dépense */
async function envSuivi(){await envPart();let ch=0;const L=envOut().filter(x=>x.c===chCode()).flatMap(x=>x.to.filter(t=>t.ok===1&&(!t.rep||t.rep==='pr')).map(t=>[x,t])).slice(0,20);
 await Promise.all(L.map(async([x,t])=>{let d;try{d=await fsReq('GET',svPath(t.u,x.id))}catch(e){return}const y=d&&envRd(d);if(!y||!y.v||y.v===t.rep)return;t.rep=y.v;t.m=y.m;x.nv=1;ch=1;const s=x.ref||'';
  if(s.startsWith('t:')){const z=(S.tasks||[]).find(q=>q.id===s.slice(2));if(z&&y.v!=='pr'){z.status='done';z.retour=y.m;z.doneAt=T();const p=person(z.personId);if(p){p.log.push({date:T(),kind:'Mission',by:'assistant',note:z.title+(y.m?' : '+y.m:'')});p.lastContact=T()}}}
  else if(s.startsWith('m:')){const z=(S.missions||[]).find(q=>q.id===s.slice(2));if(z){const c=q=>q.pid||q.name;(z.ret=z.ret||{})[c(z.to.find(q=>envQui(q)===t.u)||{name:t.n})]=y.v==='pr'?'s’en occupe'+(y.m?'. '+y.m:''):y.m||'C’est fait';/* faite quand chacun l'a dit */(z.fait=z.fait||{})[t.u]=y.v!=='pr';if(z.status!=='faite'&&z.to.every(q=>z.fait[envQui(q)])){z.status='faite';z.doneAt=T();z.retour=z.retour||y.m||''}}}
  else if(x.k==='plan'&&S.plans&&S.plans[s]){if(S.plans[s].status==='soumis'){S.plans[s].status=y.v==='ok'?'validé':'à revoir';S.plans[s].note=y.m}}
  else if(x.k==='dep'&&S.fin){const z=(S.fin.entries||[]).find(q=>q.id===s);if(z&&z.status==='en attente'){z.status=y.v==='ok'?'validé':'annulé';z.motif=(y.v==='ok'?'d’accord : ':'refusée par ')+t.n+(y.m?' ('+y.m+')':'')}}}));if(ch){save();envRe()}}
{const f=prPull;prPull=async function(){const a=prD.at,r=await f.apply(this,arguments);if(prReal()&&prD.at!==a)try{envRange();await envSuivi()}catch(e){console.warn('envois',e)}return r}}

/* ---------- La page « Ce que l'on me confie » et sa fenêtre ---------- */
A.en=()=>{ui.modal=null;ui.view={type:'en'};envOut().forEach(x=>{x.nv=0});save();render();scrollTo(0,0);if(prReal())prPull(true)};NAV.push('en');
A.envO=el=>{const s=el.dataset.k==='s',x=(s?envOut():envL()).find(y=>y.id===el.dataset.id);if(x){ui.modal={type:'en',x,s};modal()}};
A.envOk=async el=>{const M=ui.modal;if(!M||M.busy)return;const m=val('en_m').trim(),v=el.dataset.k;if(v==='non'&&!m){toast('Écrivez en quelques mots pourquoi.');return}M.busy=1;const ok=await envRep(M.x.id,v,m);M.busy=0;if(!ok)return;if(ui.modal===M)ui.modal=null;render();toast('Votre réponse est partie chez '+M.x.n+'.')};
const envQd=x=>[x.d?fmtL(x.d):'',x.h?hm(x.h):''].filter(Boolean).join(', ');
const envTx=w=>String(w||'').split('\n').filter(Boolean).map(l=>`<p class="prt">${esc(l)}</p>`).join('');
function envSh(M){const x=M.x,K=ENK[x.k];if(M.s)return `<div class="svt"><b>${esc(x.ti)}</b><span>${esc(agUp(envQd(x)))}</span></div>${envTx(x.w)}${x.to.map(t=>`<p class="prs">${t.rep?`<b>${esc(t.n)}</b> : ${esc(envRl(x.k,t.rep))}${t.m?'. « '+esc(t.m)+' »':''}`:t.ok===1?'Envoyé à '+esc(t.n)+'.':t.ok===-1?'Le serveur a refusé l’envoi à '+esc(t.n)+'.':'Pas encore parti chez '+esc(t.n)+' : cela partira dès que le réseau revient.'}</p>`).join('')}`;
 return `<div class="dsital">De la part de ${esc(x.n)}</div><div class="svt"><b>${esc(x.ti)}</b><span>${esc(agUp(envQd(x)))}</span></div>${envTx(x.w)}${x.v&&x.v!=='pr'?`<p class="prs">Votre réponse : ${esc(envRl(x.k,x.v))}${x.m?'. « '+esc(x.m)+' »':''}</p>`:`${x.v==='pr'?'<p class="prs">Vous vous en occupez. Dites quand c’est fait.</p>':''}<h3><label for="en_m">Un mot pour ${esc(x.n)}${envNon[x.k]?'':', si vous le souhaitez'}</label></h3><textarea id="en_m" rows="3" maxlength="900" placeholder="${x.k==='mis'?'Ce qui s’est passé, ce qu’il faut savoir':'Écrivez ici'}"></textarea><div class="svc"><button class="n2btn nv" data-a="envOk" data-k="ok">${K[3]}</button>${x.k==='mis'&&!x.v?'<button class="n2btn ol" data-a="envOk" data-k="pr">Je m’en occupe</button>':''}${envNon[x.k]?`<button class="n2btn ol" data-a="envOk" data-k="non">${envNon[x.k]}</button>`:''}</div>`}`}
{const f=modal0;modal0=function(){const M=ui.modal;if(M&&M.type==='en'){const t=ENK[M.x.k][0];document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet ocsh" role="dialog" aria-modal="true" aria-label="${esc(t)}"><span class="n2grip"></span><h2 class="n2t">${esc(t)}</h2>${envSh(M)}<button class="dslk n2all" data-a="close">Fermer</button></div></div>`;return}return f.apply(this,arguments)}}
function vEn(){dsTitle('Planning','Ce que l’on me confie','et ce que j’ai envoyé');const W=envL().slice().sort((a,b)=>b.at-a.at),L1=(L,s)=>L.slice(0,ui.envAll?200:6).map(x=>csLn(`data-a="envO" data-id="${esc(x.id)}" data-k="${s}"`,x.ti,ENK[x.k][0]+', '+(s?envNms2(x)+(x.to.some(t=>t.rep)?', une réponse est là':''):'de la part de '+x.n))).join('')+(L.length>6&&!ui.envAll?'<button class="dslk n2all" data-a="envAll">Voir les plus anciens</button>':'');
 const B=[['On attend votre réponse','eye','y',W.filter(x=>!x.v),''],['Vous vous en occupez','hand','b',W.filter(x=>x.v==='pr'),''],['Déjà vus ensemble','leaf','g',W.filter(x=>x.v&&x.v!=='pr'),''],['Ce que j’ai envoyé','hand','b',envOut().filter(x=>x.c===chCode()||!prReal()),'s']].filter(b=>b[3].length);
 return `<div class="n2full prw" data-keep="1">${B.length?`<div class="cug">${B.map(([t,i,k,X,s])=>csC({c:'cubx',t,i,k,b:L1(X,s)})).join('')}</div>`:prPic('hall','On me confie','Rien n’attend','Un rapport, une mission ou une dépense à valider arrivera ici, pour vous seul(e).')}</div>`}
const envNms2=x=>'à '+x.to.map(t=>t.n).join(' et ');
A.envAll=()=>{ui.envAll=1;const y=scrollY;render();scrollTo(0,y)};
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='en'&&!cpageParam()){tabs();document.getElementById('main').innerHTML=vEn();modal();return}return f.apply(this,arguments)}}
OU.unshift([/^ce que l'on me confie/,'hand','dawn','Porter ensemble, sans rien oublier']);
/* Sur l'Accueil : l'incident d'abord */
{const f=dsAtt;dsAtt=function(R){const L=[];try{const W=envAtt().slice().sort((a,b)=>(b.k==='inc')-(a.k==='inc')||b.at-a.at);W.slice(0,2).forEach(x=>L.push({u:x.k==='inc'?1:0,t:x.k==='inc'?'Incident signalé par '+x.n:x.k==='mis'?x.n+' vous confie : '+x.ti:ENK[x.k][0]+' : '+x.ti,a:`data-a="envO" data-id="${esc(x.id)}"`,l:'Lire'}));if(W.length>2)L.push({t:'D’autres choses vous sont confiées',a:'data-a="en"',l:'Voir'});const o=prReal()&&envOut().find(x=>x.nv);if(o)L.push({t:(o.to.find(t=>t.rep)||o.to[0]).n+' vous a répondu : '+o.ti,a:'data-a="en"',l:'Lire'})}catch(e){}return [...L,...f(R)]}}
{const f=ntGo;ntGo=function(g){if(String(g)!=='demandes'||!dmOn())return f(g);const vers=()=>envAtt().length&&!prWait().length&&!svAtt().length?(A.en(),1):0;if(vers())return;f(g);prPull(true).then(()=>{if(ui.view&&(ui.view.type==='pri'||ui.view.type==='sv'))vers()})}}
{const f=srchMods;srchMods=function(){return [...f(),['Ce que l’on me confie','rapport incident mission depense valider retour reponse envoye','en','',1]]}}

/* ---------- Le nom de l'église et son verset : pour tous ---------- */
/* Le nom vient de la fiche de l'église, que chaque appareil relit */
{const g=A.chSave;A.chSave=function(){if(!prReal())return g.apply(this,arguments);const n0=S.profile.eglise,j0=jlog;jlog=function(a,b){const r=j0.apply(this,arguments);if(a==='Église'&&/^Nom changé/.test(b))setTimeout(()=>envNomEgl(S.profile.eglise,n0),0);return r};setTimeout(()=>{jlog=j0},4000);const r=g.apply(this,arguments);return r}}
async function envNomEgl(n){try{const r=await regGet(chCode());if(!r)throw 0;r.name=n;await regPush(r);const c=churchCfg();if(c.reg)c.reg.name=n;try{const p=fsRead(await fsReq('GET','pub/'+chCode()+'/events/_page',null,true));if(p&&p.json){const o=JSON.parse(p.json);o.name=n;await fsReq('PATCH','pub/'+chCode()+'/events/_page',fsJson(JSON.stringify(o)))}}catch(e){}save();toast('Le nouveau nom est celui de toute l’église.')}catch(e){toast('Le nom est changé chez vous, pas encore pour les autres : il faut le réseau et un compte administrateur.')}}
/* Le verset donné à l'église passe par le fil commun ; seule une charge de ministre est crue */
envSur('cvSave',/fidèles/,()=>{if(!quA(myUid(),'mp','ps')&&!iAmMp())return 'Gardé pour vous : le verset de l’église est choisi par un ministre.';cloud.shareErr='';const c=S.cverse;return feedPut('cvers','cv_'+myUid(),{ref:c.ref,text:c.text,mot:c.mot||'',from:c.from,until:c.until}).then(()=>toast(cloud.shareErr||!shareOn()?'Gardé chez vous. Ce sera envoyé tout seul au retour du réseau.':'Verset envoyé à toute l’église.'))});
{const g=A.cvStop;A.cvStop=function(){const r=g.apply(this,arguments);if(prReal())feedPut('cvers','cv_'+myUid(),{stop:1});return r}}
{const f=feedList;feedList=async function(){const L=await f();try{if(prReal()){const V=L.filter(x=>x&&x.kind==='cvers'&&x.o&&(x.uid===myUid()?iAmMp()||quA(x.uid,'mp','ps'):quA(x.uid,'mp','ps'))).sort((a,b)=>b.at-a.at)[0],D=v=>/^\d{4}-\d\d-\d\d$/.test(v||'');
 if(V){const o=V.o,c=o.stop||!D(o.from)||!D(o.until)?null:{ref:envS(o.ref,80),text:envS(o.text,1500),mot:envS(o.mot,600),by:envNm(V.uid),from:o.from,until:o.until};if(JSON.stringify(c)!==JSON.stringify(S.cverse||null)){S.cverse=c;save();envRe()}}}}catch(e){}return L}}

/* ---------- Ce qui ne part pas encore : le dire ---------- */
[['invSend',/Invitation envoyée/,'Invitation gardée pour vous. Prévenez la personne vous-même.'],['invAns',/./,'Votre réponse est gardée pour vous. Dites-la aussi à l’organisateur.'],['invAskOk',/envoyée/,'Votre question est gardée pour vous. Posez-la aussi de vive voix.'],
 ['kidAdd',/ajouté/,'Enfant ajouté chez vous. Les autres moniteurs ne le voient pas encore.'],['cotSave',/créée/,'Cotisation gardée pour vous. Les fidèles ne la voient pas encore.'],['budMsg',/envoyé/,'Gardé pour vous. Ce message ne part pas encore : écrivez dans Messages.'],
 ['eglAnnOk',/envoyé/,'Gardé pour vous. L’autre église ne le reçoit pas encore.'],['giveOk',/./,'Aucun paiement n’a été fait : les dons en ligne ne sont pas encore ouverts.'],['mprSend',/envoyée/,'Gardée pour vous. Pour la confier vraiment : Prière, puis « Demander la prière ».'],
 ['accStep',/Lien envoyé/,'Étape notée. Envoyez le lien à la personne vous-même.']].forEach(([k,re,t])=>envSur(k,re,(m)=>k==='giveOk'&&/Indiquez/.test(m)?m:t));
{const g=A.recusSend;A.recusSend=function(){if(!prReal())return g.apply(this,arguments);toast('Les reçus ne partent pas encore par e-mail. Rien n’a été envoyé.')}}
{const g=A.groupAdd;A.groupAdd=function(){const n=(S.groups||[]).length,r=g.apply(this,arguments);if(prReal()&&(S.groups||[]).length>n)toast('Groupe gardé pour vous. Pour écrire à plusieurs : Messages, puis « Nouveau groupe ».');return r}}
/* Une nomination : l'église et les ministres la reçoivent par les annonces ; la personne et le réseau, pas encore */
{const g=A.nomStep;A.nomStep=function(el){if(!prReal())return g.apply(this,arguments);const n=(S.noms||[]).find(x=>x.id===el.dataset.id),s=n&&n.steps[+el.dataset.k],t0=toast;toast=()=>{};let r;try{r=g.apply(this,arguments)}finally{toast=t0}if(!s)return r;
 if(s.aud==='personne'){toast('Noté. Dites-le vous-même à la personne : rien ne lui a été envoyé.');return r}if(s.aud==='reseau'){toast('Noté. Les autres églises ne le reçoivent pas encore.');return r}
 const a=S.annonces[S.annonces.length-1];cloud.shareErr='';let dit='';toast=m=>{dit=m};feedPut('ann',a.id,a).finally(()=>{toast=t0;toast(dit||(cloud.shareErr?'Gardé chez vous. Ce sera envoyé tout seul au retour du réseau.':s.aud==='ministres'?'Annoncé aux ministres et aux responsables.':'Annoncé à toute l’église.'))});return r}}
