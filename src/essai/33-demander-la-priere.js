
/* ==========================================================================
   Demander la prière, demander de l'aide (26 déc. 2026).
   La personne choisit qui la lit. Une seule personne : pub/{c}/dem/{à qui}/m/{id}.
   L'équipe de prière : pub/{c}/pri/{id} (le sujet, et le prénom si elle le veut) ; son compte est rangé
   à part (pub/{c}/prio/{id}), lisible par elle seule.
   Les demandes reçues restent en mémoire : elles ne vont ni dans S, ni dans la sauvegarde.
   ========================================================================== */
const PRT=[['priere','Prier pour moi','un sujet à porter','pray','y'],['parler','Parler à quelqu’un','être écouté(e), conseillé(e)','msg','b'],['besoin','Un besoin concret','logement, emploi, démarche','hand','g'],['rdv','Un rendez-vous','se rencontrer, une visite','cal','v']];
const PRC=[['aucun','Pas besoin'],['message','Par message'],['appel','Par un appel'],['enpersonne','En personne']];
var prD={on:null,sv:[],got:[],eq:[],st:{},at:0,busy:0};
const prReal=()=>ppIn();
const prP=x=>'pub/'+chCode()+'/'+x;
const prId=()=>{const a=new Uint8Array(15);crypto.getRandomValues(a);return [...a].map(x=>(x%36).toString(36)).join('')+Date.now().toString(36)};
const prFirst=()=>String((ME&&ME.prenom)||first(meFull())||'').trim().slice(0,38);
/* Le ou les ministres principaux, tels que l'église les a inscrits */
const prMps=()=>prReal()?((S.acl||{}).mp||[]).filter(u=>u!==myUid()&&gmName(u)).slice(0,3).map(u=>({u,n:gmName(u)})):gP()?[]:[{u:'demo-mp',n:'Pasteur Matthias'}];
const prHasEq=()=>prReal()?Object.values(S.places||{}).some(p=>p.k==='intercession'&&p.st==='active')||((S.acl||{}).mp||[]).length>0:true;
const prInEq=()=>prReal()?iAmMp()||((S.acl||{}).mp||[]).includes(myUid())||Object.values(S.places||{}).some(p=>p.k==='intercession'&&p.st==='active'&&p.u===myUid()):gP()||ui.role==='intercession';
/* Exemples : personnes inventées */
function prDemo(){if(!S.prDemo){const n=Date.now();S.prDemo={got:[{id:'dx1',uid:'demo-mina',n:'Sœur Mina',t:'priere',w:'Mon fils passe un concours vendredi. Priez pour qu’il garde la paix.',ct:'aucun',at:n-36e5*5,st:'env'},{id:'dx2',uid:'demo-paul',n:'Frère Paul',t:'parler',w:'J’aimerais vous parler d’une situation à la maison.',ct:'appel',at:n-36e5*28,st:'env'}],eq:[{id:'ex1',pn:'Marie',sj:'un emploi',at:n-864e5*3,st:'on',pr:n-864e5},{id:'ex2',pn:'',sj:'la santé de sa mère',at:n-864e5,st:'on',pr:0},{id:'ex3',pn:'Luc',sj:'une réconciliation en famille',at:n-864e5*9,st:'ok',pr:n-864e5*2}]}}return S.prDemo}
const prGot=()=>prReal()?prD.got:ui.role==='pasteur'?prDemo().got:[];
const prEq=()=>(prReal()?prD.eq:prDemo().eq).filter(x=>x.st==='on').sort((a,b)=>(a.pr||0)-(b.pr||0)||a.at-b.at);
const prWait=()=>prGot().filter(x=>echOu(x)==='att');
const prMine=()=>S.myReqs||(S.myReqs=[]);
const prOf=x=>(prReal()?prD.st[x.id]:x)||x;
/* Ce que l'on sait vraiment, avec des mots simples */
function prEtat(x){const o=prOf(x);if(!x.srv)return prReal()?['Gardée ici','pas encore envoyée']:[x.status==='répondue'?'Réponse reçue':'Envoyée',x.answer||''];if(o.gone)return['Retirée',''];
 if(o.st==='exau'||o.st==='ok')return x.type==='priere'?['Dieu a répondu','Gloire à Dieu.']:['C’est réglé',''];const ec=echEtat(x);if(ec)return ec;
 if(x.to==='eq'){const d=o.pr?dsIso(+o.pr).slice(0,10):'';return o.pr?['On prie pour vous','La dernière fois : '+(d===T()?'aujourd’hui':d===addD(T(),-1)?'hier':'le '+fmtL(d))]:['Confiée','L’équipe de prière la portera.']}
 return o.st==='prie'?['On a prié pour vous',x.toN+' a prié pour vous.'+(o.mot?' « '+o.mot+' »':'')]:o.st==='rep'?['Réponse reçue',(o.mot?'« '+o.mot+' »':x.toN+' vous a répondu.')]:['Envoyée','à '+x.toN]}
const prQui=x=>!x.srv?'':x.to==='eq'?(x.pn?'L’équipe de prière, avec mon prénom':'L’équipe de prière, sans mon nom'):x.toN+', et personne d’autre';
async function prPull(force){if(!dmOn()||prD.busy||!force&&Date.now()-prD.at<90000)return;prD.busy=1;prD.at=Date.now();const me=myUid(),was=JSON.stringify([prD.on,prD.sv,prD.en,prD.got,prD.eq,prD.st]);
 const rd=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json||'{}')}catch(e){}return {id:decodeURIComponent(d.name.split('/').pop()),...o,json:undefined,n:String(j.n||'').slice(0,120),t:PRT.some(y=>y[0]===j.t)?j.t:'priere',w:String(j.w||'').slice(0,4000),ct:PRC.some(y=>y[0]===j.ct)?j.ct:'aucun'}};
 try{const j=await fsReq('GET',prP('dem/'+me+'/m?pageSize=200'));prD.on=1;const D=(j&&j.documents)||[],J=d=>{try{return JSON.parse(gmU(d).json||'{}')}catch(e){return {}}},sv=d=>J(d).sv?1:0,en=d=>J(d).en?1:0;/* une demande de service a sa propre page */prD.sv=D.filter(sv).map(svRd).filter(Boolean);/* un incident, un rapport, une mission aussi */prD.en=msRange(D.filter(en).map(envRd).filter(Boolean));prD.got=D.filter(d=>!sv(d)&&!en(d)).map(rd).map(x=>({...x,n:gmNm(x.uid,x.n)})).filter(x=>x.st!=='exau').sort((a,b)=>b.at-a.at);
  if(prInEq())try{const q=await fsReq('GET',prP('pri?pageSize=300'));prD.eq=((q&&q.documents)||[]).map(d=>({id:decodeURIComponent(d.name.split('/').pop()),...gmU(d)}))}catch(e){prD.eq=[]}else prD.eq=[];
  await Promise.all(prMine().filter(x=>x.srv&&x.code===chCode()).slice(0,20).map(async x=>{try{const d=await fsReq('GET',prP(x.to==='eq'?'pri/'+x.id:'dem/'+x.to+'/m/'+x.id));prD.st[x.id]=d?gmU(d):{gone:1}}catch(e){}}))}
 catch(e){if(dmDenied(e))prD.on=0}finally{prD.busy=0}
 if(was!==JSON.stringify([prD.on,prD.sv,prD.got,prD.eq,prD.st])){const a=document.activeElement;if(!ui.modal&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))render()}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{prPull()}catch(e){}}}
{const f=A.clOut;A.clOut=function(){prD={on:null,sv:[],got:[],eq:[],st:{},at:0,busy:0};ui.prN=null;return f.apply(this,arguments)}}

/* ---------- La page ---------- */
const prN=()=>ui.prN||(ui.prN={t:'priere',to:'',ct:'',w:'',u:'',n:''});
A.pri=el=>{const k=(el&&el.dataset&&el.dataset.k)||'new';ui.modal=null;ui.view={type:'pri',t:['new','mes','recu','eq'].includes(k)?k:'new'};render();scrollTo(0,0);prPull(true)};
A.prTab=el=>{ui.view={type:'pri',t:el.dataset.k};render();prPull()};NAV.push('pri');
A.prT=el=>{const N=prN();N.t=el.dataset.k;if(N.t!=='priere'&&/^eq/.test(N.to))N.to='';render()};
A.prTo=el=>{const N=prN();N.to=el.dataset.k;if(N.to!=='p'){N.u='';N.n=''}render();if(N.to==='p'){const i=document.getElementById('pr_q');if(i)i.focus()}};
A.prU=el=>{const N=prN();N.u=el.dataset.k;N.n=el.dataset.n;render()};
A.prU0=()=>{const N=prN();N.u='';N.n='';render();const i=document.getElementById('pr_q');if(i)i.focus()};
A.prCt=el=>{prN().ct=el.dataset.k;render()};
const prPeople=()=>prReal()?(S.memList||[]).filter(m=>m.uid!==myUid()):(S.people||[]).map(p=>({uid:p.id,name:p.name}));
const prList=q=>q?nmSort(prPeople(),q,m=>m.name).slice(0,6).map(m=>`<button class="csln" data-a="prU" data-k="${esc(m.uid)}" data-n="${esc(m.name)}"><i class="erav" aria-hidden="true">${esc(erIni(m.name))}</i><span>${esc(m.name)}</span><u>→</u></button>`).join('')||csNo(prPeople().length?'Personne ne correspond.':'La liste des membres arrive.'):'';
/* Ce que l'équipe verra, mot pour mot */
const prSee=()=>{const N=prN(),w=N.w.trim()||'votre sujet';return `« ${N.to==='eq'?prFirst()||'Votre prénom':'Une personne de l’église'} · ${w} »`};
document.addEventListener('input',e=>{const i=e.target;if(i.id==='pr_w'){prN().w=i.value;const s=document.getElementById('prSee');if(s)s.textContent=prSee()}else if(i.id==='pr_q'){const b=document.getElementById('prQ');if(b)b.innerHTML=prList(i.value.trim())}});
const prTabs=t=>{const L=[['new','Demander'],['mes','Mes demandes']];if(prGot().length||prReal()&&(iAmMp()||aclMin())||!prReal()&&ui.role==='pasteur')L.push(['recu','On me confie',prWait().length]);if(prInEq())L.push(['eq',innerWidth<1000?'Équipe':'Équipe de prière']);
 return `<div class="n2tabs prtb" role="tablist">${L.map(([k,l,d])=>`<button role="tab" aria-selected="${k===t}" class="${k===t?'on':''}" data-a="prTab" data-k="${k}">${l}${d?'<i class="n2d2"></i>':''}</button>`).join('')}</div>`};
const prPic=(g,eb,t,s)=>`<div class="prpic">${dsPic(g,'',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>${esc(eb)}</span><span class="dstt">${esc(t)}</span>${s?`<span class="dsst">${esc(s)}</span>`:''}</span>`,'prh')}</div>`;
function vPri(){const t=ui.view.t;dsTitle('Prier ensemble',{new:'Demander la prière',mes:'Mes demandes',recu:'On me confie',eq:'Les sujets à porter'}[t],{new:'vous choisissez qui la lit',mes:'elles restent à vous, jusqu’au bout',recu:'des confidences à accueillir',eq:'dans l’équipe de prière'}[t]);
 return `<div class="n2full prw" data-keep="1">${prTabs(t)}${{new:prNew,mes:prMes,recu:prRecu,eq:prEquipe}[t]()}</div>`}
function prNew(){const N=prN(),eq=/^eq/.test(N.to),M=prMps();const ty=PRT.find(x=>x[0]===N.t);if(prReal()&&prD.on===0)return `${prPic('dawn','Bientôt ici','Parlez-en de vive voix','L’envoi de vos demandes s’ouvrira bientôt.')}`;
 const op=(k,t,s,i)=>`<button class="prx ${N.to===k?'on':''}" role="radio" aria-checked="${N.to===k}" data-a="prTo" data-k="${esc(k)}"><i>${N2(ERI[i],21)}</i><span><b>${esc(t)}</b><small>${esc(s)}</small></span><u></u></button>`;
 return `${prPic('dawn',ty[1],N.t==='priere'?'Portons cela ensemble':N.t==='parler'?'Vous n’êtes pas seul(e)':N.t==='besoin'?'Dire ce qui manque, simplement':'Prenons le temps de nous voir','Rien ne part sans vous, et vous pouvez tout retirer.')}
 <div class="prg"><section class="cs prf"><h3>De quoi avez-vous besoin ?</h3><div class="prty" role="group">${PRT.map(([k,l,s,i,c])=>`<button data-a="prT" data-k="${k}" class="${N.t===k?'on':''}" aria-pressed="${N.t===k}"><i class="${c}">${N2(ERI[i],22)}</i><b>${l}</b><small>${s}</small></button>`).join('')}</div>
 <h3>Qui la lit ?</h3><div class="prol" role="radiogroup" aria-label="Qui la lit">${M.map(m=>op('m:'+m.u,m.n,(M.length>1?'ministre principal':'votre ministre principal')+', et personne d’autre','who')).join('')}${op('p','Une personne que je choisis','elle seule','heart')}${N.t==='priere'&&prHasEq()?op('eq','L’équipe de prière, avec mon prénom','seulement le prénom et le sujet','pray')+op('eq0','L’équipe de prière, sans mon nom','personne ne saura que c’est vous','lock'):''}</div>
 ${N.to==='p'?N.u?`<div class="prch"><i class="erav" aria-hidden="true">${esc(erIni(N.n))}</i><b>${esc(N.n)}</b><button class="dslk" data-a="prU0">Changer</button></div>`:`<input id="pr_q" placeholder="Écrire son nom" aria-label="Chercher une personne" autocomplete="off"><div id="prQ"></div>`:''}</section>
 <section class="cs prf"><h3><label for="pr_w">${eq?'Votre sujet, en une phrase':'Votre demande'}</label></h3><textarea id="pr_w" rows="${eq?3:6}" maxlength="${eq?200:3000}" placeholder="${eq?'un emploi, une guérison, un examen…':'Avec vos mots, simplement.'}">${esc(N.w)}</textarea>
 ${eq?`<div class="prsee"><small>Ce que l’équipe de prière et le ministre principal verront</small><p id="prSee">${esc(prSee())}</p></div>`:`<h3>Souhaitez-vous être contacté(e) ?</h3><div class="gmrx" role="group">${PRC.map(([k,l])=>{const on=(N.ct||(N.t==='priere'?'aucun':'message'))===k;return `<button data-a="prCt" data-k="${k}" class="${on?'on':''}" aria-pressed="${on}">${l}</button>`}).join('')}</div>`}
 <button class="n2btn nv" data-a="prSend">${eq?'Confier ce sujet':'Envoyer'}</button><p class="prsos">En danger, ou envie de mourir ? N’attendez pas une réponse ici : en France, le 3114 écoute jour et nuit, le 112 envoie les secours.</p></section></div>`}
A.prSend=async()=>{const N=prN();if(N.busy)return;formClr();const eq=/^eq/.test(N.to);let w=val('pr_w').trim();if(!N.to){formErr('Choisissez qui la lira.','.prol');return}if(N.to==='p'&&!N.u){formErr('Choisissez la personne.','#pr_q');return}if(w.length<3){formErr('Écrivez quelques mots.','#pr_w');return}
 if(eq&&w.length>200){formErr('Pour l’équipe de prière, une phrase suffit.','#pr_w');return}
 const to=eq?'eq':N.to==='p'?N.u:N.to.slice(2),toN=eq?'l’équipe de prière':N.to==='p'?N.n:(prMps().find(m=>m.u===to)||{}).n||'';const id=prId(),at=Date.now(),pn=N.to==='eq'?prFirst():'',ct=N.ct||(N.t==='priere'?'aucun':'message');
 const x={id,srv:1,code:chCode(),to,toN,pn,type:N.t,text:w,at:T(),ms:at,pref:ct,status:'envoyée',st:eq?'on':'env'};
 if(prReal()){if(!dmOn()){toast('Connectez-vous à votre église pour envoyer.');return}N.busy=1;let own=0;
  /* D'abord noter la demande chez soi : si la réponse du serveur se perd, on peut encore la retirer. */
  const L=prMine();L.unshift(x);save();
  try{if(eq){await fsReq('PATCH',prP('prio/'+id)+'?currentDocument.exists=false',gmF({uid:myUid(),at}));own=1;await fsReq('PATCH',prP('pri/'+id)+'?currentDocument.exists=false',gmF({sj:w,pn,at,st:'on',pr:0}))}
   else await fsReq('PATCH',prP('dem/'+encodeURIComponent(to)+'/m/'+id)+'?currentDocument.exists=false',gmF({json:JSON.stringify({t:N.t,w,n:dmMe(),ct}),at,uid:myUid(),st:'env'}))}
  catch(e){N.busy=0;if(e.code){L.splice(L.indexOf(x),1);save();if(own)fsReq('DELETE',prP('prio/'+id)).catch(()=>{});toast(dmDenied(e)?'Le serveur a refusé cet envoi. Rien n’est parti.':'Rien n’est parti. Réessayez dans un instant.')}else toast('La connexion s’est coupée. Regardez « Mes demandes » avant de renvoyer.');return}
  if(N.old)S.myReqs=prMine().filter(y=>y.id!==N.old)}
 else prMine().unshift(x);
 ui.prN=null;ui.view={type:'pri',t:'mes'};save();render();scrollTo(0,0);prPull(true);toast(eq?'C’est confié à l’équipe de prière.':'Envoyé à '+toN+'.')};

/* ---------- Mes demandes ---------- */
function prMes(){const L=prMine();if(!L.length)return `${prPic('green','Mes demandes','Rien à porter pour le moment','Vous pouvez demander la prière quand vous voulez.')}<button class="n2btn nv prgo" data-a="prTab" data-k="new">Demander la prière</button>`;
 const c=x=>{const [e,s]=prEtat(x),T0=PRT.find(y=>y[0]===x.type)||['',REQL(x.type),'','msg','b'],o=prOf(x),fin=['Dieu a répondu','C’est réglé','Retirée'].includes(e),pr=x.type==='priere',ey=fin?null:echAmoi(x);
  return csC({c:'prc',i:'pray',t:e,b:`<p class="prt">${esc(x.text)}</p>${s?`<p class="prs">${esc(s)}</p>`:''}${prQui(x)?`<p class="prq">${N2(ERI.eye,17)}<span>${esc(prQui({...x,pn:o.pn!==undefined&&x.to==='eq'?o.pn:x.pn}))}</span></p>`:''}`,
   f:!x.srv&&prReal()?`<button class="n2pl nv" data-a="prOld" data-id="${esc(x.id)}">Envoyer</button><button class="dslk" data-a="prDel" data-id="${esc(x.id)}">Effacer</button>`:x.srv&&!fin?`${ey?`<button class="n2pl nv" data-a="envO" data-id="${esc(ey.id)}">${ey.v?'Voir le rendez-vous':'Répondre'}</button>`:''}<button class="${ey?'dslk':'n2pl nv'}" data-a="prOk" data-id="${esc(x.id)}">${pr?'Dieu a répondu':'C’est réglé'}</button>${x.to==='eq'&&(o.pn!==undefined?o.pn:x.pn)?`<button class="dslk" data-a="prAno" data-id="${esc(x.id)}">Enlever mon prénom</button>`:''}<button class="dslk" data-a="prDel" data-id="${esc(x.id)}">Retirer</button>`:fin?`<button class="dslk" data-a="prDel" data-id="${esc(x.id)}">Retirer de ma liste</button>`:''}).replace('<div class="csh"><i class="b">',`<div class="csh"><i class="${T0[4]}">`).replace(N2(CSI.pray,20),N2(ERI[T0[3]],20))};
 const n=ui.prAll?L.length:6;return `${prPic('green','Mes demandes','Vous n’êtes pas seul(e)','Dites-le ici quand Dieu a répondu.')}<div class="prgr">${L.slice(0,n).map(c).join('')}</div>${L.length>n?'<button class="dslk n2all" data-a="prAll">Voir les plus anciennes</button>':''}<button class="n2btn ol prgo" data-a="prTab" data-k="new">Une nouvelle demande</button>`}
A.prAll=()=>{ui.prAll=1;const y=scrollY;render();scrollTo(0,y)};
A.prOld=el=>{const x=prMine().find(y=>y.id===el.dataset.id);if(!x)return;ui.prN={t:PRT.some(y=>y[0]===x.type)?x.type:'parler',to:'',ct:'',w:x.text,u:'',n:'',old:x.id};ui.view={type:'pri',t:'new'};render();scrollTo(0,0)};
async function prSet(x,o,ok){if(prReal()){try{await fsReq('PATCH',prP(x.to==='eq'?'pri/'+x.id:'dem/'+x.to+'/m/'+x.id)+gmMask(o)+'&currentDocument.exists=true',gmF(o));prD.st[x.id]={...(prD.st[x.id]||{}),...o}}catch(e){toast(dmDenied(e)?'Le serveur a refusé ce changement.':'Pas enregistré : vérifiez Internet');return}}else Object.assign(x,o);save();render();toast(ok)}
A.prOk=el=>{const x=prMine().find(y=>y.id===el.dataset.id);if(x)prSet(x,x.to==='eq'?{pn:prOf(x).pn||'',st:'ok'}:{st:'exau',rat:Date.now()},x.type==='priere'?'Gloire à Dieu !':'C’est noté.').then(()=>echRends(x))};
A.prAno=el=>{const x=prMine().find(y=>y.id===el.dataset.id);if(x)prSet(x,{pn:''},'Votre prénom est enlevé.')};
A.prDel=el=>{ui.modal={type:'prDel',id:el.dataset.id};modal()};
A.prDelOk=async()=>{const x=prMine().find(y=>y.id===(ui.modal||{}).id);if(!x)return;if(prReal()&&x.srv){try{if(x.to==='eq'){await fsReq('DELETE',prP('pri/'+x.id));await fsReq('DELETE',prP('prio/'+x.id))}else await fsReq('DELETE',prP('dem/'+x.to+'/m/'+x.id))}catch(e){if(e.code!==403||!(prD.st[x.id]||{}).gone){toast('Pas retirée : vérifiez Internet et réessayez');return}}}S.myReqs=prMine().filter(y=>y!==x);delete prD.st[x.id];ui.modal=null;save();render();toast('C’est retiré.');echRends(x)};

/* ---------- On me confie ---------- */
function prRecu(){const W=prWait(),C=prGot().filter(x=>echOu(x)==='cours').sort((a,b)=>echUrg(b)-echUrg(a)),D=prGot().filter(x=>echOu(x)==='fait');if(!W.length&&!C.length&&!D.length)return prPic('green','On me confie','Rien n’attend','Ce qu’on vous confie arrive ici, pour vous seul(e).');
 const c=x=>{const T0=PRT.find(y=>y[0]===x.t)||PRT[0];const ct=(PRC.find(y=>y[0]===x.ct)||PRC[0]);return `<section class="cs prc prin"><div class="prhd"><i class="erav" aria-hidden="true">${esc(erIni(x.n||'?'))}</i><span><b>${esc(x.n||'Un membre')}</b><small>${esc(T0[1])} · ${esc(cpWhen(dsIso(x.at)))}</small></span></div><p class="prt">${esc(x.w)}</p>${ct[0]!=='aucun'&&echOu(x)==='att'?`<p class="prs">Souhaite être contacté(e) ${esc(ct[1].toLowerCase())}.</p>`:''}
  ${echSuite(x)}</section>`};
 return `${W.length?`${prPic('green','On me confie',W.length>1?'Des personnes vous attendent':'Une personne vous attend','Lisez quand vous avez un moment calme.')}<div class="prgr">${W.map(c).join('')}</div>`:C.some(echUrg)?prPic('green','On me confie',(first(C[0].n||'')||'La personne')+(echDe(C[0])&&echAv(echDe(C[0]))?' propose une autre heure':' attend de vos nouvelles'),echDe(C[0])&&echAv(echDe(C[0]))?'Dites oui, ou écrivez-vous.':'Écrivez-vous, puis notez l’heure retenue.'):prPic('green','On me confie','Rien n’attend',C.length?'Ce que vous suivez est juste en dessous.':'Tout ce qu’on vous a confié a été porté.')}${C.length?`${dsH('En cours')}<div class="prgr">${C.map(c).join('')}</div>`:''}<p class="prno">${N2(ERI.lock,18)}<span>Vous seul(e) lisez ces mots dans l’application. Pour associer quelqu’un, demandez d’abord à la personne.</span></p>${D.length?`${dsH('Déjà portées')}<div class="prgr">${D.slice(0,ui.prAll?200:4).map(c).join('')}</div>${D.length>4&&!ui.prAll?'<button class="dslk n2all" data-a="prAll">Voir les plus anciennes</button>':''}`:''}`}
A.prDo=el=>{const x=prGot().find(y=>y.id===el.dataset.id);if(!x)return;ui.modal={type:'prDo',id:x.id,k:el.dataset.k};modal()};
A.prDoOk=async()=>{const M=ui.modal,x=M&&prGot().find(y=>y.id===M.id);if(!x||M.busy)return;const o={st:M.k==='prie'?'prie':'rep',mot:((M.k==='pec'?ECO+' ':'')+val('pr_m').trim()).trim().slice(0,1000),rat:Date.now()};if(prReal()){M.busy=1;try{await fsReq('PATCH',prP('dem/'+myUid()+'/m/'+x.id)+gmMask(o)+'&currentDocument.exists=true',gmF(o))}catch(e){M.busy=0;toast(dmDenied(e)?'La personne a retiré sa demande.':'Pas enregistré : vérifiez Internet');prPull(true);return}}Object.assign(x,o);if(M.k!=='pec')echClos(x);ui.modal=null;save();render();toast(x.n?first(x.n.replace(/^(Sœur|Frère)\s+/,''))+' le verra dans ses demandes.':'C’est noté.')};
A.prWr=el=>{const x=prGot().find(y=>y.id===el.dataset.id);if(!x)return;if(!prReal()){toast('Dans l’exemple, la conversation privée s’ouvrirait ici.');return}pushNav();A.dmWith({dataset:{k:x.uid,n:x.n}})};

/* ---------- L'équipe de prière : le prénom si la personne le veut, le sujet, et rien d'autre ---------- */
function prEquipe(){const L=prEq(),K=(prReal()?prD.eq:prDemo().eq).filter(x=>x.st==='ok').slice(0,4),t=T();const day=x=>x.pr?dsIso(+x.pr).slice(0,10):'';
 return `${L.length?`${prPic('dawn','Équipe de prière','Portons-les devant Dieu','Seulement un prénom et un sujet, comme la personne l’a voulu.')}<div class="prgr">${L.map(x=>`<section class="cs prc"><div class="prhd"><i class="erav" aria-hidden="true">${x.pn?esc(erIni(x.pn)):N2(ERI.heart,19)}</i><span><b>${esc(x.pn||'Une personne de l’église')}</b><small>depuis le ${esc(fmtS(dsIso(x.at).slice(0,10)))}</small></span></div><p class="prt">${esc(x.sj)}</p><div class="csf">${day(x)===t?`<span class="prdn">${N2('<path d="M5 12.5l4.5 4.5L19 7"/>',18)} Porté dans la prière aujourd’hui</span>`:`<button class="n2pl nv" data-a="prAm" data-id="${esc(x.id)}">J’ai prié</button>`}</div></section>`).join('')}</div>`:prPic('dawn','Équipe de prière','Aucun sujet confié','Les sujets de l’église arriveront ici.')}
 ${K.length?`${dsH('Dieu a répondu')}<div class="prgr">${K.map(x=>`<section class="cs prc prok"><p class="prt"><b>${esc(x.pn||'Une personne de l’église')}</b> · ${esc(x.sj)}</p></section>`).join('')}</div>`:''}<p class="prno">${N2(ERI.lock,18)}<span>Ne cherchez pas à savoir qui a demandé sans dire son nom. Ces sujets ne sortent pas de l’équipe.</span></p>`}
A.prAm=async el=>{const x=(prReal()?prD.eq:prDemo().eq).find(y=>y.id===el.dataset.id);if(!x)return;const pr=Date.now(),y=scrollY;if(prReal())try{await fsReq('PATCH',prP('pri/'+x.id)+'?updateMask.fieldPaths=pr&currentDocument.exists=true',gmF({pr}))}catch(e){toast(dmDenied(e)?'Ce sujet n’est plus dans la liste.':'Pas enregistré : vérifiez Internet');prPull(true);return}x.pr=pr;save();render();scrollTo(0,y);toast('La personne saura qu’on prie pour elle.')};

/* ---------- Écrans et fenêtres ---------- */
{const f=modal;modal=function(){const M=ui.modal;if(!M||!/^pr(Del|Do)$/.test(M.type))return f.apply(this,arguments);const el=document.getElementById('modal');const S0=(t,b)=>{el.innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="hd"><b>${esc(t)}</b><button class="btn3" data-a="close">Fermer</button></div>${b}</div></div>`};
 if(M.type==='prDel'){const x=prMine().find(y=>y.id===M.id)||{};return S0('Retirer cette demande ?',`<p class="lead">${x.srv?'Elle disparaît aussi chez '+(x.to==='eq'?'l’équipe de prière':esc(x.toN))+'. Ce qui a déjà été lu ne peut pas être oublié.':'Elle est effacée de vos demandes.'}</p><button class="n2btn nv" data-a="prDelOk">Retirer</button>`)}
 const x=prGot().find(y=>y.id===M.id)||{};const DO=echDire(M.k,x);S0(DO[0],`<label class="n2in2" for="pr_m">Un mot pour ${esc(x.n||'la personne')}, si vous voulez</label><textarea id="pr_m" rows="3" maxlength="1000" placeholder="${DO[2]}"></textarea><button class="n2btn nv" data-a="prDoOk">${DO[1]}</button>`)}}

/* ---------- Les chemins : l'Accueil, Mes demandes, le carnet, « Où trouver » ---------- */
A.reqNew=()=>{pushNav();A.pri({dataset:{k:'new'}})};
reqCard=function(){const L=prMine().slice(0,2);return `<section class="card"><h2>Mes demandes ${qm('demandes')}</h2><div class="muted">Prière, écoute, besoin concret, rendez-vous : vous choisissez qui lit.</div>${L.map(x=>`<div class="rrow"><span class="grow">${esc(x.text)}<span class="small" style="display:block">${esc(prEtat(x).filter(Boolean).join(' · '))}</span></span></div>`).join('')}<div class="row2" style="margin-top:10px"><button data-a="pri" data-k="new">Demander la prière</button>${L.length?'<button class="btn2" data-a="pri" data-k="mes">Toutes mes demandes</button>':''}</div></section>`};
const prNames=()=>{const N=[...new Set(prWait().map(x=>x.n).filter(Boolean))];return N.length>2?N.slice(0,2).join(', ')+' et d’autres':N.join(' et ')};
{const f=inboxCard;inboxCard=function(){const W=prWait();return (W.length?`<div class="ertop er1">${erHero('dawn','On vous confie',W.length===1?echQuoi(W[0]):prNames()||'Une demande','à lire quand vous avez un moment calme','data-a="pri" data-k="recu"',1)}</div>`:'')+f()}}
{const f=dsAtt;dsAtt=function(R){const W=prWait();return [...(W.length?[{t:W.length>1?'Des demandes vous sont confiées':echQuoi(W[0]),a:'data-a="pri" data-k="recu"',l:'Lire'}]:[]),...f(R)]}}
const prBt=()=>`<button class="pracc" data-a="pri" data-k="new"><i>${N2(ERI.pray,24)}</i><span><b>Demander la prière</b><small>vous choisissez qui la lit</small></span><u>→</u></button>`;
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const m=document.getElementById('main');if(!m||ui.view||ui.tab!=='jour'||ui.inEsp||m.querySelector('.pracc'))return;const c=m.querySelector('[data-cs=prier]');if(c)c.insertAdjacentHTML('beforeend',prBt());else{const t=m.querySelector('#dsJr .n2a');if(t)t.insertAdjacentHTML('beforeend',prBt())}}catch(e){console.warn('pr',e)}}}
{const f=srchMods;srchMods=function(){const L=f();L.push(['Demander la prière','priere sujet aide besoin parler pasteur ecoute rendez-vous confier intercession','pri','new',1],['Mes demandes','priere aide envoyee reponse exaucee','pri','mes',1]);if(prInEq())L.push(['Équipe de prière','sujets intercession prier','pri','eq',1]);if(prGot().length)L.push(['On me confie','demandes recues confidences','pri','recu',1]);return L}}
{const f=vMyDept;vMyDept=function(){const h=f();const v=ui.view;return v&&v.k==='intercession'&&!v.tab&&prInEq()?h.replace(/(<div class="n2full n2in1">)/,`$1<div class="ertop er1">${erHero('dawn','Équipe de prière',prEq().length?'Des sujets à porter':'Aucun sujet confié',prEq().slice(0,2).map(x=>x.sj).join(' · ')||'ils arriveront ici','data-a="pri" data-k="eq"',prEq().length>0)}</div>`):h}}
{const f=ntGo;ntGo=function(g){if(String(g)!=='demandes'||!dmOn())return f(g);A.pri({dataset:{k:'recu'}})}}
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='pri'){tabs();document.getElementById('main').innerHTML=vPri();modal();return}return f.apply(this,arguments)}}
