/* ============ UNE MISSION CONFIÉE, SANS DÉTOUR ============ (2 janvier 2027)
   Qui confie : « Confier » envoie tout de suite dans BIGGER, la fenêtre se ferme, la mission est dans « Missions confiées ». WhatsApp ne sert plus que pour qui n'a pas de compte.
   Pas de nouvelles : « Relancer », une fois par jour. La relance est une petite fiche à côté de la mission (en:'rel'), que le serveur accepte comme les autres ; l'heure comparée est celle du serveur.
   Qui reçoit : une seule ligne sur l'Accueil. Sans réponse, elle est dans « Pour vous aujourd'hui » ; prise en charge, dans « Ma journée ».
   « Je m'en occupe » propose d'en faire une tâche (S.actions.srv = la mission). Cocher la tâche, c'est répondre ; finir ou rendre la mission règle aussi la tâche. */
const msChips=(a,v,id='')=>`<div class="gmrx msch" role="group" aria-label="Importance">${[['','Normale'],['Important','Importante'],['Urgent','Urgente']].map(([k,l])=>`<button class="${v===k?'on':''}" aria-pressed="${v===k}" data-a="${a}" data-k="${k}" data-id="${esc(id)}">${l}</button>`).join('')}</div>`;
const msImp=k=>k==='Urgent'||k==='Important'?`<em class="msim${k==='Urgent'?' u':''}">${k==='Urgent'?'Urgente':'Importante'}</em>`:'';
const misTri=()=>{const r=x=>x.imp==='Urgent'?0:x.imp==='Important'?1:2,f=x=>x.status==='faite';return (S.missions||[]).slice().sort((a,b)=>f(a)-f(b)||(f(a)?String(b.date).localeCompare(a.date):r(a)-r(b)||String(a.date).localeCompare(b.date)))};
/* L'envoi qui correspond à cette personne */
const msDe=(x,t)=>{const u=envQui(t);for(const z of msEnv(x))for(const q of z.to)if(u?q.u===u:nmN(q.n)===nmN(t.name))return {z,q};return null};
const msCpt=t=>{const u=prReal()?envQui(t):'';return u&&u!==myUid()?u:''};

/* ---------- Relancer ---------- */
const msRlOk=t=>t.ok===1&&(!t.rep||t.rep==='pr'),msRlJ=t=>t.rl&&dsIso(t.rl).slice(0,10)===T();
const msRlL=x=>!x||x.status==='faite'?[]:prReal()?(x.to||[]).map(t=>({t,e:msDe(x,t)})).filter(y=>y.e&&msRlOk(y.e.q)):x.sent?(x.to||[]).map(t=>({t,e:{z:{id:x.id},q:{u:t.name,n:t.name,rl:(x.rl||{})[t.name]||0}}})):[];
const msRlDit=q=>q.rl?'Relance envoyée '+(msRlJ(q)?'aujourd’hui à '+hm(new Date(q.rl).toTimeString().slice(0,5)):'le '+fmtS(dsIso(q.rl).slice(0,10)))+'.':'';
function msRlB(x){const L=msRlL(x);return L.length&&L.some(y=>!msRlJ(y.e.q))?`<button class="mini" data-a="${L.length>1?'misOpen':'msRel'}" data-id="${esc(L.length>1?x.id:L[0].e.z.id)}" data-u="${esc(L[0].e.q.u)}">Relancer</button>`:''}
A.msRel=async el=>{if(el.disabled)return;const {id,u}=el.dataset,redit=()=>{if(ui.modal)modal();const y=scrollY;render();scrollTo(0,y)};
 if(!prReal()){const x=(S.missions||[]).find(y=>y.id===id);if(x){(x.rl=x.rl||{})[u]=Date.now();save();redit();toast('Relance envoyée à '+u+'.')}return}
 const z=envOut().find(y=>y.id===id),t=z&&z.to.find(y=>y.u===u);if(!t||!msRlOk(t))return;if(msRlJ(t)){toast('Déjà relancé aujourd’hui. Vous pourrez relancer demain.');return}el.disabled=true;
 try{await msFiche(z,t,1,msImpDe(z));t.rl=Date.now();save();redit();toast('Relance envoyée à '+envQn(t)+'.')}
 catch(e){el.disabled=false;toast(dmDenied(e)?'Le serveur a refusé cette relance.':'Relance pas envoyée : vérifiez Internet, puis touchez de nouveau.')}};
/* La petite fiche à côté d'une mission : une seule à la fois. ra : des nouvelles sont attendues ; pr : l'importance, telle qu'elle est maintenant.
   Sans « w », le serveur n'envoie pas d'avis : changer l'importance ne fait sonner personne, sauf si elle devient urgente. */
const msImpDe=z=>{const x=(S.missions||[]).find(y=>'m:'+y.id===z.ref);return x?x.imp||'':z.pr||''};
async function msFiche(z,t,ra,pr,w='Des nouvelles ?',dd){if(dd)t.dd=dd.rp==='date'?dd:null;const rid='en'+envNow(),d=await fsReq('PATCH',svPath(t.u,rid)+'?currentDocument.exists=false',gmF({json:JSON.stringify({en:'rel',re:z.id,ra,pr,w,n:dmMe(),...(dd||ra&&t.dd||{})}),at:Date.now(),uid:myUid(),st:'env'})),av=t.rid;
 t.rid=rid;t.rlc=ra?Date.parse(d&&d.createTime)||Date.now():0;save();if(av)fsReq('DELETE',svPath(t.u,av)).catch(()=>{})}
A.msImpX=async el=>{const x=(S.missions||[]).find(y=>y.id===el.dataset.id),k=el.dataset.k;if(!x||(x.imp||'')===k||x.occ)return;const av=x.imp||'',L=msEnv(x).flatMap(z=>z.to.filter(msRlOk).map(t=>[z,t]));x.occ=1;x.imp=k;modal();
 try{for(const [z,t] of L)await msFiche(z,t,t.rlc?1:0,k,k==='Urgent'?'C’est devenu urgent.':'');toast(L.length?'C’est changé, aussi chez '+[...new Set(L.map(y=>envQn(y[1])))].join(' et ')+'.':'C’est changé.')}catch(e){x.imp=av;toast('Pas changé : vérifiez Internet.')}
 delete x.occ;msEnv(x).forEach(z=>{z.pr=x.imp});save();if(ui.modal&&ui.modal.type==='misView')modal();render()};
/* Mission retirée ou close : sa relance part avec elle */
{const f=msFerme;msFerme=async function(x){for(const t of msT(x))if(t.rid){const r=t.rid;t.rid='';fsReq('DELETE',svPath(t.u,r)).catch(()=>{})}return f.apply(this,arguments)}}
/* Chez qui reçoit : la relance rejoint sa mission, tant que la personne n'a pas répondu depuis */
function msRange(L){const R=L.filter(x=>x.k==='rel');return L.filter(x=>x.k!=='rel').map(x=>{const r=R.filter(r=>r.re===x.id&&r.uid===x.uid).sort((a,b)=>b.cr-a.cr)[0];if(!r)return x;if(r.pr!==null)x.pr=r.pr;if(r.ra&&!x.cl&&(!x.v||x.v==='pr')&&(!x.v||r.cr>x.up))x.rl=r.cr;return x})}

/* ---------- Confier : un seul geste ---------- */
A.msImpK=el=>{A.misKeep();ui.modal.imp=el.dataset.k;const s=document.querySelector('#modal .sheet'),y=s?s.scrollTop:0;modal();const z=document.querySelector('#modal .sheet');if(z)z.scrollTop=y};
/* Dire que c'est parti, avec la porte vers la liste */
function msDit(m){toast(m);const t=[...document.querySelectorAll('.toast')].pop();if(t){t.classList.add('mstt');t.insertAdjacentHTML('beforeend','<button data-a="msVoir">Voir</button>')}}
A.msVoir=()=>{document.querySelectorAll('.mstt').forEach(t=>t.remove());pushNav();ui.modal=null;if(gP()&&!isAsst())return A.eqGo({dataset:{k:'missions'}});if(cmDroit()===1)return A.en({dataset:{k:'s'}});ui.view={type:'fo'};render();scrollTo(0,0)};
async function msEnvoie(x){for(const t of x.to){const u=msCpt(t);if(u&&!msDe(x,t))await envEnv('mis',[u],{ti:x.title,w:cmMsg(x,t),d:x.date,h:x.time||'',ref:'m:'+x.id,pr:x.imp||''})}
 if(msT(x).some(t=>!t.ok)){await new Promise(r=>setTimeout(r,500));await envPart()}if(msT(x).some(t=>t.ok===1))x.sent=T();save()}
{const f=A.misOk;A.misOk=async function(){const n=new Set((S.missions||[]).map(x=>x.id)),t0=toast;let dit='';toast=m=>{dit=m};try{f.apply(this,arguments)}finally{toast=t0}
 const x=(S.missions||[]).find(y=>!n.has(y.id));if(!x){if(dit)toast(dit);return}const N=x.to.map(t=>t.name).join(' et ');
 if(!prReal()){x.sent=T();save();ui.modal=null;modal();render();msDit(cmEnvoi(x)+(x.cm?' envoyée à ':' confiée à ')+N+'.');return}
 if(!x.to.some(msCpt)){modal();return}
 const M=ui.modal={type:'msGo',n:N};modal();await msEnvoie(x);if(ui.modal!==M)return;
 const Q=msT(x),ok=Q.filter(t=>t.ok===1).map(envQn),at=Q.filter(t=>!t.ok),no=Q.filter(t=>t.ok===-1);
 if(no.length||x.to.some(t=>!msCpt(t))){ui.modal={type:'misView',id:x.id};modal();render();if(ok.length)toast(cmEnvoi(x)+' envoyée à '+ok.join(' et ')+'.');return}
 ui.modal=null;modal();render();msDit(at.length?cmEnvoi(x)+' gardée. Elle partira chez '+at.map(envQn).join(' et ')+' dès que le réseau revient.':cmEnvoi(x)+' envoyée à '+ok.join(' et ')+'.')}}
/* WhatsApp, pour qui n'a pas de compte : toucher le bouton suffit, la mission est notée comme envoyée */
const msParti=(x,t)=>{const e=msDe(x,t);return e?e.q.ok!==-1:!!(x.wa||{})[t.name]};
A.misWa=el=>{const x=(S.missions||[]).find(y=>y.id===el.dataset.id);if(!x)return;(x.wa=x.wa||{})[el.dataset.n]=T();x.sent=T();save();setTimeout(()=>{if(x.to.every(t=>msParti(x,t))){ui.modal=null;modal();render();msDit('C’est noté dans vos missions confiées.')}else{modal();render()}},0)};
A.misSent=el=>{const x=(S.missions||[]).find(y=>y.id===el.dataset.id);if(!x)return;x.wa=x.wa||{};x.to.forEach(t=>{if(!msDe(x,t))x.wa[t.name]=T()});x.sent=T();save();setTimeout(()=>{ui.modal=null;modal();render();msDit('C’est noté dans vos missions confiées.')},0)};
{const f=A.msAutre;A.msAutre=function(el){const x=(S.missions||[]).find(y=>y.id===el.dataset.id),r=f.apply(this,arguments);if(x&&ui.modal){ui.modal.imp=x.imp||'';ui.modal.mot=x.mot||'';modal()}return r}}

/* La fenêtre d'une mission : où elle en est, puis ce qu'on peut faire */
function msVue(x){const ab=x.about?person(x.about):null,fin=x.status==='faite',id=esc(x.id),RL=msRlL(x),real=prReal();
 const P=x.to.map(t=>{const e=real?msDe(x,t):null,q=e&&e.q,u=msCpt(t),r=RL.find(y=>y.t===t),wa=(x.wa||{})[t.name],ret=(x.ret||{})[t.pid||t.name];
  const et=q?q.rep?(q.rep==='pr'?msBlMot(q)||'s’en occupe':q.rep==='non'?'ne peut pas':'c’est fait'):q.ok===1?'Envoyée à '+envQn(q)+' dans BIGGER, pas encore de réponse':q.ok===-1?'Le serveur a refusé l’envoi : prévenez de vive voix':'Pas encore partie : elle partira dès que le réseau revient':wa?'envoyée par WhatsApp':!real&&x.sent?'envoyée, pas encore de réponse':u?'pas encore envoyée':'n’a pas de compte ici : envoyez-la par WhatsApp';
  const mot=q?q.bl&&q.bl.length&&q.rep==='pr'?'':q.m:ret,b=fin?'':r?(msRlJ(r.e.q)?'':`<button data-a="msRel" data-id="${esc(r.e.z.id)}" data-u="${esc(r.e.q.u)}">Relancer</button>`):real&&u&&!q?`<button data-a="envMis" data-id="${id}" data-k="${esc(u)}">Envoyer</button>`:real&&!u&&!q?waTo(t.name,'',x.msg,wa?'Renvoyer par WhatsApp':'WhatsApp').replace('<a ',`<a data-a="misWa" data-id="${id}" data-n="${esc(t.name)}" `):'';
  return `<div class="mspe"><div><b>${esc(t.name)}</b><span>${esc(agUp(et))}${mot?' · « '+esc(mot)+' »':''}</span>${r&&r.e.q.rl?`<span>${esc(msRlDit(r.e.q))}${msRlJ(r.e.q)?' Vous pourrez relancer demain.':''}</span>`:''}</div>${b}</div>${q&&q.bl&&q.bl.length?msSuiteH(e.z,q):''}`}).join('');
 const sans=!fin&&real&&x.to.some(t=>!msCpt(t)&&!msDe(x,t));
 return `<div class="hd"><b>${x.cm?'Coup de main demandé':'Mission confiée'}</b><button class="btn3" data-a="close">Fermer</button></div><div class="msti">${fin?msImp(x.imp):''}<b>${esc(x.title)}</b><span>${esc([agUp(fmtL(x.date)),x.time?hm(x.time):'',ab?'pour prendre soin de '+ab.name:''].filter(Boolean).join(' · '))}</span></div>${fin?'':msChips('msImpX',x.imp||'',x.id)}${fin?`<p class="prs">Faite le ${fmtL(x.doneAt||T())}.${x.retour?' « '+esc(x.retour)+' »':''}</p>`:''}${x.note?`<div class="pn" style="margin-top:8px"><div class="small">Pour vous seul</div>${esc(x.note)}</div>`:''}
  ${P}${!fin&&msNon(x).length?`<div class="row2" style="margin-top:10px"><button data-a="msAutre" data-id="${id}">Confier à une autre personne</button></div>`:''}
  ${sans?`<label class="f">Le message pour WhatsApp</label><textarea data-f="mis:${id}:msg" rows="5">${esc(x.msg)}</textarea><div class="row2" style="margin-top:8px"><a class="btn btn2" data-a="misSent" data-id="${id}" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(x.msg)}">Envoyer dans un groupe WhatsApp</a></div>`:''}
  ${fin?'':`<label class="f">Vous savez que c’est fait ? Leur retour (facultatif)</label><textarea id="mi_r" rows="2" placeholder="Ex. Grace l’a appelée : elle sort de l’hôpital samedi"></textarea><div class="row2" style="margin-top:10px"><button class="btn2" data-a="misDone" data-id="${id}">${x.cm?'C’est fait':'Mission faite'}</button><button class="btn3 danger" data-a="misDel" data-id="${id}">${x.cm?'Retirer la demande':'Retirer la mission'}</button></div>`}`}
/* ---------- Recevoir : une seule ligne sur l'Accueil ---------- */
const msSrv=id=>envL().find(x=>x.id===id&&x.k==='mis');
const msTache=id=>(S.actions||[]).find(a=>a.srv===id&&!a.done&&!(a.fin&&a.fin<T()));
/* Sans réponse (ou relancée), elle est déjà dans « Pour vous aujourd'hui » */
const msAttend=x=>{if(x.src!=='en')return false;const y=envL().find(z=>z.id===x.id);return !!y&&(!y.v||!!y.rl)};
/* Prise en charge, a-t-elle déjà sa ligne dans « Ma journée » ? */
function msVuJ(x){if(!x||x.k!=='mis'||!aqLa('jour'))return false;const t=T(),m=addD(t,1),a=msTache(x.id);if(a)return tkOn(t).some(y=>y.id===a.id)||tkOn(m).some(y=>y.id===a.id&&y.rp!=='day');return x.d===t&&!(x.h&&x.h<mzT())||x.d===m}
/* Devenue une tâche, c'est la tâche que montre l'agenda */
{const f=calItems;calItems=function(){return f.apply(this,arguments).filter(x=>!(x.src==='en'&&msTache(x.id)))}}

/* ---------- « Je m'en occupe » : l'ajouter à mes tâches ? ---------- */
/* Le jour n'est jamais décidé à la place de la personne. Celui de la mission est proposé s'il est plus tard ; aujourd'hui, non : c'est la date que le formulaire met tout seul quand on confie */
function msTkV(x,neuf){const t=T(),d=x.d&&x.d>t?x.d:'';tkM(0,{court:1,id:'',t:x.ti,d,d0:'',h:d?x.h||'':'',rem:[],who:[],prio:x.pr||'Normal',dem:x.d===t?'Demandée pour aujourd’hui'+(x.h?', '+hm(x.h):''):d?'Demandée pour '+fmtL(d)+(x.h?', '+hm(x.h):''):'',srv:{srv:x.id,de:x.n,sc:chCode()},dit:(neuf?'C’est dit à '+x.n+' : vous vous en occupez. ':'')+'Quand vous la cocherez, '+x.n+' le saura.'})}
function msTkL(x){if(x.k!=='mis'||x.v!=='pr')return '';const a=msTache(x.id);return a?`<p class="prs">Dans vos tâches${a.d?', '+esc(fmtL(a.d)):''}${a.h?' à '+hm(a.h):''}. <button class="dslk" data-a="tkOpen" data-id="${esc(a.id)}">Modifier</button></p>`:`<button class="dslk" data-a="msTk" data-id="${esc(x.id)}">L’ajouter à mes tâches</button>`}
A.msTk=el=>{const x=msSrv(el.dataset.id);if(x)msTkV(x)};
{const f=A.envOk;A.envOk=async function(el){const M=ui.modal,x=M&&M.x,pr=el.dataset.k==='pr'&&x&&x.k==='mis'&&!msTache(x.id);if(!pr)return f.apply(this,arguments);const t0=toast,L=[],g=m=>{L.push(m)};toast=g;try{await f.apply(this,arguments)}finally{if(toast===g)toast=t0}
 const y=msSrv(x.id);if(y&&y.v==='pr'&&!ui.modal)msTkV(y,1);else L.forEach(m=>toast(m))}}
/* Répondre règle aussi la tâche ; cocher la tâche, c'est répondre */
const msRegle=(id,v)=>{const a=msTache(id);if(!a)return 0;if(v==='non')S.actions=S.actions.filter(y=>y!==a);else if(a.rp)a.fin=addD(T(),-1);else{a.done=true;a.doneAt=T();if(!ui.view&&ui.tab==='jour')(ui.aqF=ui.aqF||{})[a.id]=1}return 1};
{const f=envRep;envRep=async function(id,v){const ok=await f.apply(this,arguments);if(ok){const x=envL().find(y=>y.id===id);if(x)x.rl=0;if(v!=='pr')msRegle(id,v);save()}return ok}}
{const f=A.togAct;A.togAct=function(el){const a=(S.actions||[]).find(x=>x.id===el.dataset.id),x=a&&a.srv&&!a.done&&!a.rp&&msSrv(a.srv);if(x&&!x.cl&&(!x.v||x.v==='pr')){ui.modal={type:'en',x};modal();return}return f.apply(this,arguments)}}
/* La personne qui l'a confiée l'a retirée ou close : la tâche suit, sauf si la liste n'a pas pu être lue en entier */
{const f=envRange;envRange=function(){const r=f.apply(this,arguments);if(!prReal()||prD.on!==1)return r;let ch=0;for(const a of (S.actions||[]).filter(a=>a.srv&&!a.done&&a.sc===chCode())){const x=msSrv(a.srv);if(x?x.cl||x.v==='ok':0)ch+=msRegle(a.srv,'ok');else if(x?x.v==='non':(prD.en||[]).length<150)ch+=msRegle(a.srv,'non')}if(ch){save();envRe()}return r}}

/* ---------- Les deux petites fenêtres ---------- */
{const f=modal0;modal0=function(){const M=ui.modal,ty=M&&M.type,box=(l,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${l}"><span class="n2grip"></span><h2 class="n2t">${l}</h2>${h}</div></div>`};
 if(ty==='msGo'){box('Envoi en cours',`<p class="prs" role="status">Votre demande part chez ${esc(M.n)}.</p>`);return}
 return f.apply(this,arguments)}}
{const i=REGLES.findIndex(x=>x[0]==='agenda');REGLES.splice(i<0?1:i+1,0,['missions','Confier une mission','On confie en un geste, on sait où ça en est, on relance si besoin.',[
 ['Confier','Écrivez la mission, choisissez la personne, puis « Confier ». Elle part aussitôt dans BIGGER et la fenêtre se ferme. L’importance est facultative, et se change ensuite : la personne le voit.','Un seul geste. WhatsApp ne sert que pour une personne sans compte.'],
 ['Suivre','« Missions confiées » dit où en est chacune : pas encore de réponse, s’en occupe, ne peut pas, faite.','On n’a pas à demander pour savoir.'],
 ['Relancer','Sans nouvelles, touchez « Relancer ». C’est possible une fois par jour, même si la personne a déjà dit « Je m’en occupe ».','Une relance aide. Dix relances fatiguent.'],
 ['Recevoir','La mission est une seule fois sur l’Accueil : en haut tant qu’elle attend votre réponse, puis dans votre journée.','Une chose, une ligne.'],
 ['« Je m’en occupe »','BIGGER propose de l’ajouter à vos tâches, avec le jour, l’heure, le rappel et l’importance que vous choisissez. Tout se change ensuite : touchez la tâche. Une fois cochée, la personne qui vous l’a confiée le sait.','Rien à recopier, rien à redire.']]])}
/* L'application ouverte, sans que personne n'y touche : ce qu'on me confie arrive quand même (au plus une lecture toutes les 90 secondes, comme le reste), et dès que l'on revient dessus */
{const g=()=>{if(document.visibilityState==='visible'&&prReal())try{prPull()}catch(e){}};setInterval(g,20000);document.addEventListener('visibilitychange',g)}

/* ---------- Une mission faite est barrée partout, comme une tâche ----------
   Accueil, agenda, « Ce que l'on me confie », missions envoyées, Mon ministère : une seule règle, posée après chaque affichage. */
function msFini(b){const id=b.dataset.id,M=(S.missions||[]).find(x=>x.id===id);if(b.dataset.a==='misOpen')return !!M&&M.status==='faite';
 if(b.dataset.k!=='s'){const x=envL().find(y=>y.id===id);return !!x&&x.k==='mis'&&x.v==='ok'}const z=envOut().find(y=>y.id===id);return !!z&&z.k==='mis'&&z.to.length>0&&z.to.every(t=>t.rep==='ok')}
function msBarre(){document.querySelectorAll('#main button[data-a=envO][data-id],#main button[data-a=misOpen][data-id]').forEach(b=>{if(b.closest('.msli')||!msFini(b))return;(b.querySelector(':scope>span,:scope>b')||b).classList.add('done')});
 /* Les vues de l'agenda ne portent que le titre */
 document.querySelectorAll('#main button>span,#main button>b,#main button u,#main .item .t').forEach(e=>{if(/^✓ (Mission|Coup de main|Demande) : /.test(e.textContent))e.classList.add('done')})}
{const f=postRender;postRender=function(){const r=f.apply(this,arguments);try{msBarre()}catch(e){console.warn('barre',e)}return r}}
