
/* ==========================================================================
   Places dans un service, la suite (26 déc. 2026)
   1. Une page par service, ouverte à tous : ce que fait l'équipe, avec qui, « Je veux servir ici ».
   2. Quitter un service soi-même : aucune justification demandée. Les places sont lisibles par les
      membres : on n'y écrit donc jamais un mot personnel, il passe par un message privé.
   3. Date passée (accompagnement ou engagement) : jamais de sanction automatique, on décide ensemble.
   ========================================================================== */
const SVD={chant:'Conduire l’église dans la louange : voix, musiciens, répétitions.',ecodim:'Accueillir les enfants et leur faire découvrir la Bible.',accueil:'Accueillir chaque personne et veiller au bon déroulement du culte.',comm:'Faire connaître la vie de l’église : affiches, annonces, réseaux.',logistique:'Préparer la salle, le matériel et les déplacements.',restauration:'Préparer et servir les repas de l’église.',entretien:'Garder la maison de Dieu propre et agréable.',evenementiel:'Préparer les événements, du premier plan au rangement.',intercession:'Porter l’église et les personnes dans la prière.',media:'Son, image, enregistrement et diffusion.',evang:'Aller vers ceux qui ne connaissent pas encore Jésus.',conduite:'Conduire le déroulement du culte.'};
const svLv={resp:'responsable',adj:'adjoint(e)',equipe:'équipier(ère)'};
const svMe=k=>mySvc().find(x=>x.k===k&&DEPTS[k]);
const svPd=k=>myPend().find(x=>x.k===k);
const svTm=k=>{const me=myUid();return teamOf(k).filter(p=>!(me&&p.uid===me)&&norm(p.n)!==norm(meFull()))};
/* Parti(e) après avoir été accepté(e) : l'ancien accord ne compte plus, la personne peut redemander */
{const f=faccA;faccA=function(u,k){const a=f(u,k);if(a&&fnIsOk(a.st)&&placeOn()){const p=(S.places||{})[k+'__'+u];if(p&&p.st==='ended'&&(+p.at||0)>=(+a.at||0))return null}return a}}

/* Une place ouverte par le serveur (proposition acceptée, confirmation) compte, même si rien n'a été coché ici */
{const f=mySvc;mySvc=function(){const L=f();if(placeOn()){const me=myUid();Object.values(S.places||{}).forEach(p=>{if(p.u!==me||p.st!=='active'||!DEPTS[p.k])return;const x=L.find(y=>y.k===p.k);if(x)x.l=p.l;else L.push({k:p.k,l:p.l})})}return L}}

/* ---------- 1. Servir dans un service ---------- */
function svRow(k){const m=svMe(k),p=svPd(k),pr=propsForMe().some(x=>x.k===k);const r=svTm(k).filter(x=>x.l==='resp').map(x=>x.n);return n2Row(`data-a="svOpen" data-k="${k}"`,n2DeptN(k),m?'J’y sers comme '+svLv[m.l||'equipe']:p?'Ma demande est envoyée':pr?'Une proposition m’attend':r.length?'Avec '+r.join(' et '):SVD[k]||'',{dot:!!p||pr})}
function vServ(k){
 if(!DEPTS[k]){dsTitle('','Servir dans un service','là où mon cœur me porte');const K=Object.keys(DEPTS),A1=K.filter(x=>svMe(x)||svPd(x)||propsForMe().some(y=>y.k===x)),B=K.filter(x=>!A1.includes(x));
  return `<div class="n2full n2in1 svp">${A1.length?`${dsH('Mes équipes et mes demandes')}<div class="n2grp">${A1.map(svRow).join('')}</div>${dsH('Les autres services')}`:''}<div class="n2grp">${B.map(svRow).join('')}</div></div>`}
 const m=svMe(k),p=svPd(k),T1=svTm(k),R=T1.filter(x=>x.l==='resp'),O=T1.filter(x=>x.l!=='resp');dsTitle('Servir dans un service',n2DeptN(k),'');const l=m&&(m.l||'equipe');
 const a=p&&p.a&&!fnIsOk(p.a.st)&&p.a.l===p.l?p.a:null;const du=m&&dueMe().find(x=>x.k===k);
 return `<div class="n2full n2in1 svp svd">${dsPic('hall','',`<span class="dsin">${m||p?`<span class="dspill n2in"><span class="dot"></span>${m?'Je sers ici':a?esc(FNST[a.st]):'Demande envoyée'}</span>`:''}<span class="dstt">${esc(SVD[k]||n2DeptN(k))}</span></span>`,'n2dep')}
 ${du?dueMine(du):''}
 ${p&&p.l!==l?`<div class="n2box"><b>Ma demande : ${svLv[p.l]}</b><br>${a?(a.miss?'Ce qui manque : « '+esc(a.miss)+' »':'Parlez-en avec '+fnWho(p.l)+'.')+(a.mot?'<br>« '+esc(a.mot)+' »':''):'Envoyée '+fnAu(p.l)+'. Votre place s’ouvrira dès son accord.'}<br><button class="dslk" data-a="fnWithdraw" data-k="${k}">Retirer ma demande</button></div>`:''}
 ${R.length||O.length?`${dsH('Avec qui')}<div class="n2box">${[R.length?`<b>${R.length>1?'Responsables':'Responsable'}</b> : ${esc(mtAnd(R.map(x=>x.n)))}`:'',O.length?`<b>Dans l’équipe</b> : ${esc(O.length>6?O.slice(0,6).map(x=>x.n).join(', ')+' et d’autres':mtAnd(O.map(x=>x.n)))}`:''].filter(Boolean).join('<br>')}</div>`:'<div class="n2box">Personne n’est encore inscrit dans cette équipe. Vous pouvez être le premier ou la première.</div>'}
 ${m?`<button class="n2btn nv" data-a="mdept" data-k="${k}">Ouvrir mon service</button>${l!=='resp'&&!p?`<button class="n2btn ol" data-a="svAsk" data-k="${k}">${fnMpSelf()?'Prendre':'Demander'} une autre place</button>`:''}<button class="dslk n2all" data-a="svQuit" data-k="${k}">Quitter ce service</button>`:p?'':`<button class="n2btn nv" data-a="svAsk" data-k="${k}">${fnMpSelf()?'Prendre une place ici':'Je veux servir ici'}</button>`}
 ${fnMpSelf()?`<button class="dslk n2all" data-a="propNew" data-k="${k}">Proposer quelqu’un pour ce service</button>`:''}</div>`}
{const f=vHats;vHats=function(){return ui.view&&ui.view.serv?vServ(ui.view.k||''):f()}}
/* Sur ces pages, la demande et la proposition sont déjà dites avec les mots de la page */
{const f=postRender;postRender=function(){f.apply(this,arguments);if(ui.view&&ui.view.type==='hats'&&ui.view.serv){const me=ui.view.k&&propsForMe().some(p=>p.k===ui.view.k);document.querySelectorAll('#main>section.card').forEach(c=>{if(!(me&&c.id==='propMe'))c.remove()});const g=document.querySelector('#main .gfoot');if(g)g.remove()}}}
A.n2serve=()=>{ui.modal=null;ui.view={type:'hats',serv:1};render();scrollTo(0,0)};
A.svOpen=el=>{ui.modal=null;ui.view={type:'hats',serv:1,k:el.dataset.k};render();scrollTo(0,0)};
NAV.push('n2serve','svOpen');
A.svAsk=el=>{const k=el.dataset.k;const m=svMe(k);ui.modal={type:'fnForm',k,l:m&&m.l==='equipe'?'adj':m?'resp':'equipe'};modal()};
A.svL=el=>{const M=ui.modal;if(!M)return;M.why=val('fn_w');M.l=el.dataset.k;modal();const b=document.querySelector(`#modal [data-a="svL"][data-k="${esc(M.l)}"]`);if(b)b.focus()};
/* Le ministre principal ne se demande rien à lui-même : même chemin qu'avant, avec trace dans l'historique */
A.svTake=()=>{const M=ui.modal;if(!M)return;ui.modal=null;const s=document.createElement('select');s.dataset.a2='hatLvl';s.dataset.k=M.k;s.innerHTML=`<option value="${esc(M.l)}" selected></option>`;s.hidden=true;document.body.append(s);s.dispatchEvent(new Event('change',{bubbles:true}));s.remove();modal()};
{const f=A.fnSend;A.fnSend=function(){const c=document.getElementById('fn_ok');if(c&&!c.checked){formClr();formErr('Cochez la case pour envoyer.','#fn_ok');return}return f.apply(this,arguments)}}
function svAskH(M){const k=M.k,l=M.l,m=svMe(k),mp=fnMpSelf();const L=['equipe','adj','resp'].filter(x=>!m||LRANK[x]>LRANK[m.l||'equipe']);
 return `<div class="gmt" id="svT">Ma place</div><div class="gmrx" role="group" aria-labelledby="svT">${L.map(x=>`<button data-a="svL" data-k="${x}" class="${x===l?'on':''}" aria-pressed="${x===l}">${LVLN[x]}</button>`).join('')}</div><input type="hidden" id="fn_l" value="${l}">
 ${mp?'':`<label class="n2in2">Un mot, si vous voulez<textarea id="fn_w" rows="2" placeholder="J’aime chanter et je veux aider l’équipe.">${esc(M.why||'')}</textarea></label>
 ${l==='equipe'?'':'<label class="svck"><input type="checkbox" id="fn_ok"><span>J’accepte que mon parcours lié à ce service soit transmis avec ma demande. Le reste de mon carnet reste privé.</span></label>'}`}
 <button class="n2btn nv" data-a="${mp?'svTake':'fnSend'}">${mp?'Prendre cette place':'Envoyer ma demande'}</button><p class="tkn">${mp?'C’est inscrit à l’historique de l’église.':(l==='resp'||!svcHasResp(k)?'Le ministre principal':'La personne responsable du service')+' vous répondra.'}${!(ME&&ME.real)&&!mp?' Démonstration : la demande est acceptée tout de suite.':''}</p>`}

/* ---------- 2. Quitter un service soi-même ---------- */
A.svQuit=el=>{ui.modal={type:'svQuit',k:el.dataset.k,mo:'depart'};modal()};
A.svMo=el=>{if(ui.modal){ui.modal.mo=el.dataset.k;modal();const b=document.querySelector(`#modal [data-k="${esc(ui.modal.mo)}"]`);if(b)b.focus()}};
function svQuitH(M){const k=M.k,m=svMe(k)||{};const autre=svTm(k).some(p=>p.l==='resp');
 return `<div class="dsital">Aucune justification n’est demandée. Merci pour ce que vous avez donné.</div><div class="gmrx" role="group" aria-label="Pourquoi">${[['depart','Je m’arrête de servir ici'],['changement','Je change d’équipe']].map(([v,t])=>`<button data-a="svMo" data-k="${v}" class="${M.mo===v?'on':''}" aria-pressed="${M.mo===v}">${t}</button>`).join('')}</div>
 <p class="svp1">${m.l==='resp'&&!autre?'Vous êtes responsable de cette équipe. Le ministre principal répondra à votre place jusqu’à ce que quelqu’un soit nommé. Parlez-lui avant, si vous le pouvez.':'Si vous êtes prévu(e) au planning, prévenez l’équipe pour que quelqu’un prenne le relais.'}</p>
 <button class="n2btn nv" data-a="svQuitOk">Quitter l’équipe</button><button class="n2btn ol" data-a="close">Rester dans l’équipe</button><p class="tkn">Votre accès à cette équipe se ferme aussitôt. Vous pourrez redemander une place quand vous voulez.</p>`}
const SVWHY={depart:'La personne a choisi de s’arrêter de servir ici.',changement:'La personne a choisi de changer d’équipe.'};
A.svQuitOk=async()=>{const M=ui.modal;if(!M||M.busy)return;const k=M.k,m=svMe(k);if(!m)return;M.busy=1;const me=myUid(),l=m.l||'equipe',mo=M.mo;const n2=n2DeptN(k);
 if(placeOn()&&plA(me,k)){const o=plA(me,k);try{const d=await plWrite({k,u:me,l:o.l,st:'ended',motif:mo,why:SVWHY[mo],src:o.src||'demande',n:meFull()});S.retVu=S.retVu||{};S.retVu[k+'|'+d.at]=1;plHist('retrait',meFull()+' · '+(LVLN[o.l]||'')+' · '+(DEPTS[k]||k)+' : '+SVWHY[mo],me)}catch(e){M.busy=0;toast('Votre départ n’a pas pu être enregistré. Vérifiez la connexion et réessayez.');return}}
 S.svcLvl=S.svcLvl||{};S.svcLvl[k]='non';if(S.fnQ)delete S.fnQ[k];dLive(dptS(k).team).forEach(t=>{if((me&&t.uid===me)||norm(t.n)===norm(meFull())){t.del=1;t.u=dNow();t.ub=me}});
 jlog('Équipe','J’ai quitté l’équipe '+(DEPTS[k]||k));ui.modal=null;ui.view={type:'hats',serv:1};save();try{svcShare()}catch(e){}render();scrollTo(0,0);toast('Vous avez quitté l’équipe '+n2+'. Merci pour votre service.');
 if(ME&&ME.real&&l!=='equipe')setTimeout(()=>location.reload(),1800)};
/* Les personnes qui conduisent l'équipe l'apprennent simplement */
function svGone(){if(!placeOn())return [];const me=myUid();return Object.values(S.places||{}).filter(p=>p.st==='ended'&&p.by===p.u&&p.u!==me&&DEPTS[p.k]&&canAcc(p.k,p.l)&&Date.now()-(+p.at||0)<30*864e5&&!(S.retVu||{})[p.k+'|'+p.u+'|'+p.at])}
A.svGoneOk=el=>{S.retVu=S.retVu||{};S.retVu[el.dataset.k]=1;save();render()};

/* ---------- 3. Quand la date est passée ---------- */
const dueD=a=>a&&(a.st==='eng'?a.engTo:a.st==='acc'?a.accTo:'')||'';
const dueW=a=>a.st==='eng'?a.engW||'Engagement':'Accompagnement';
function dueAll(){const o={...(S.facc||{})};if(!(ME&&ME.real)){const D=(u,n,k,l,x)=>{if(k&&DEPTS[k]&&!o[u+'|'+k])o[u+'|'+k]={l,n,at:0,demo:1,...x}};
  if(ui.role==='pasteur')D('demo-noe','Frère Noé','logistique','resp',{st:'eng',engW:'Terminer la formation des responsables',engTo:addD(T(),-3),accBy:'Sœur Ruth'});
  else{const r=mySvc().find(x=>x.l==='resp'&&DEPTS[x.k]);if(r)D('demo-esther','Sœur Esther',r.k,'adj',{st:'acc',accBy:'Frère Éli',accTo:addD(T(),-2)})}}
 return Object.entries(o).map(([key,a])=>{const [u,k]=key.split('|');return {key,u,k,a,d:dueD(a)}}).filter(x=>DEPTS[x.k]&&x.a&&faccOk2(x))}
const faccOk2=x=>{if(!fnIsOk(x.a.st))return false;if(placeOn())return !!(faccA(x.u,x.k)&&plA(x.u,x.k));return true};
function dueL(){const me=myUid();return dueAll().filter(x=>x.d&&x.d<T()&&x.u!==me&&canAcc(x.k,x.a.l)).sort((a,b)=>a.d.localeCompare(b.d))}
function dueMe(){const me=myUid();return dueAll().filter(x=>me&&x.u===me&&(x.d||x.a.tn)&&svMe(x.k)&&!(S.tnVu||{})[x.key+x.a.at])}
function dueMine(x){const a=x.a;if(a.tn&&!x.d)return `<div class="n2box"><b>Votre engagement est tenu.</b>${a.mot?'<br>« '+esc(a.mot)+' »':''}<br><button class="dslk" data-a="dueSeen" data-k="${esc(x.key+a.at)}">J’ai lu</button></div>`;
 const p=x.d<T();return `<div class="n2box"><b>${esc(a.st==='eng'?a.engW||'Mon engagement':'Je suis accompagné(e)')}</b><br>${p?'La date du '+fmtL(x.d)+' est passée. Votre place reste ouverte : parlez-en avec '+fnWho(a.l)+'.':'Jusqu’au '+fmtL(x.d)+(a.accBy?', avec '+esc(a.accBy):'')+'.'}</div>`}
A.dueSeen=el=>{S.tnVu=S.tnVu||{};S.tnVu[el.dataset.k]=1;save();render()};
function dueCards(){let h='';const D=dueL(),G=svGone(),M=dueMe().filter(x=>x.a.tn&&!x.d||x.d&&x.d<=addD(T(),7));
 if(D.length)h+=`<section class="card todo" id="fnDue"><h2>Une date à revoir ensemble</h2><div class="small">Rien ne change tout seul. Vous décidez avec la personne.</div><div class="n2grp">${D.map(x=>n2Row(`data-a="dueOpen" data-k="${esc(x.key)}"`,x.a.n||'…',n2DeptN(x.k)+' · '+dueW(x.a)+', '+fmtL(x.d))).join('')}</div></section>`;
 if(G.length)h+=`<section class="card todo" id="fnGone"><h2>Un départ dans l’équipe</h2>${G.map(p=>`<div class="n2box"><b>${esc(p.n||'')}</b> ${p.motif==='changement'?'a choisi de changer d’équipe':'s’arrête de servir'} (${esc(n2DeptN(p.k))}).<br>${dmOn()?`<button class="dslk" data-a="dmWith" data-k="${esc(p.u)}" data-n="${esc(p.n||'')}">Lui dire merci →</button> `:''}<button class="dslk" data-a="svGoneOk" data-k="${esc(p.k+'|'+p.u+'|'+p.at)}">J’ai lu</button></div>`).join('')}</section>`;
 if(M.length)h+=`<section class="card todo" id="fnMyDue"><h2>Mon engagement dans un service</h2>${M.map(dueMine).join('')}</section>`;return h}
DS_TODAY.push(['fnDue','Une date est à revoir ensemble',1],['fnGone','Un départ dans une équipe',0],['fnMyDue','Votre engagement dans un service',0]);
{const f=fnInsert;fnInsert=function(){f();try{const m=document.getElementById('main'),v=ui.view;if(!m||FICHE||INSCR||m.querySelector('#fnDue,#fnGone,#fnMyDue'))return;if(!v&&ui.tab==='jour'||v&&v.type==='mdept'){const h=dueCards();if(h){const p=m.querySelector('.pins');if(p)p.insertAdjacentHTML('afterend',h);else m.insertAdjacentHTML('afterbegin',h)}}}catch(e){console.warn('due',e)}}}
A.dueOpen=el=>{ui.modal={type:'due',key:el.dataset.k,v:'tenu'};modal()};
A.dueV=el=>{const M=ui.modal;if(!M)return;M.mot=val('du_m');M.v=el.dataset.k;modal();const b=document.querySelector(`#modal [data-a="dueV"][data-k="${esc(M.v)}"]`);if(b)b.focus()};
function dueH(M,x){const a=x.a,v=M.v;return `<div class="n2kvs gmwh mtk">${n2Kv('Place',LVLN[a.l]+' · '+n2DeptN(x.k))}${a.st==='eng'?n2Kv('Engagement',a.engW||''):''}${a.accBy?n2Kv('Accompagné(e) par',a.accBy):''}${n2Kv('Date prévue',fmtL(x.d))}</div>
 <div class="gmt">Où en est-on ?</div><div class="gmrx" role="group" aria-label="Décision">${[['tenu',a.st==='eng'?'C’est tenu':'C’est terminé, tout va bien'],['temps','Donner plus de temps'],['place','Revoir sa place']].map(([k,t])=>`<button data-a="dueV" data-k="${k}" class="${v===k?'on':''}" aria-pressed="${v===k}">${t}</button>`).join('')}</div>
 ${v==='temps'?`<label class="n2in2">Jusqu’au<input id="du_d" type="date" min="${addD(T(),1)}" value="${addD(T(),30)}"></label>`:''}
 ${v==='place'?'<p class="svp1">Parlez-lui d’abord. Mettre fin à une place demande un motif et une justification, que la personne reçoit.</p>':`<label class="n2in2">Un mot, si vous voulez<textarea id="du_m" rows="2" placeholder="${v==='tenu'?'Merci pour ta fidélité.':'Prends le temps qu’il faut, je suis là.'}">${esc(M.mot||'')}</textarea></label>`}
 ${dmOn()&&ME&&ME.real?`<button class="n2btn ol" data-a="dmWith" data-k="${esc(x.u)}" data-n="${esc(a.n||'')}">Lui écrire</button>`:''}<button class="n2btn nv" data-a="dueSave">${v==='place'?'Mettre fin à cette place':'Enregistrer'}</button>`}
A.dueSave=()=>{const M=ui.modal;const x=M&&dueAll().find(y=>y.key===M.key);if(!x)return;const a=x.a,n=a.n||'';
 if(M.v==='place'){ui.modal={type:'retForm',k:x.k,u:x.u,i:'',n,l:a.l,s:'place'};modal();return}
 const mot=val('du_m').trim();const o={...a,at:Date.now(),by:meFull(),w:myUid(),byU:myUid(),mot};delete o.demo;let t;
 if(M.v==='tenu'){t=a.st==='eng'?'engagement tenu':'accompagnement terminé';Object.assign(o,{st:'ok',tn:1,engTo:'',accTo:''})}
 else{const d=val('du_d');formClr();if(!d||d<=T()){formErr('Choisissez une date à venir.','#du_d');return}t='nouvelle date, '+fmtL(d);if(a.st==='eng')o.engTo=d;else o.accTo=d;o.tn=0}
 S.facc=S.facc||{};S.facc[x.key]=o;jlog('Équipe',n+' · '+(DEPTS[x.k]||x.k)+' : '+t);if(placeOn())plHist('place',n+' · '+(LVLN[a.l]||'')+' · '+(DEPTS[x.k]||x.k)+' : '+t,x.u,x.k);
 ui.modal=null;save();try{faccShare()}catch(e){}render();toast(n+' : '+t+'.')};

/* ---------- Les feuilles ---------- */
{const f=modal0;modal0=function(){const M=ui.modal,ty=M&&M.type;const box=(l,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${l}"><span class="n2grip"></span><h2 class="n2t">${l}</h2>${h}</div></div>`};
 if(ty==='fnForm'){box('Servir : '+esc(n2DeptN(M.k)),svAskH(M));return}
 if(ty==='svQuit'){box('Quitter : '+esc(n2DeptN(M.k)),svQuitH(M));return}
 if(ty==='due'){const x=dueAll().find(y=>y.key===M.key);if(!x){ui.modal=null;return f()}box(esc(x.a.n||'Une date à revoir'),dueH(M,x));return}
 f()}}
/* Dans « Mon service » : ma place, et le chemin pour en changer ou la quitter */
{const f=n2DeptRows;n2DeptRows=function(k){const m=svMe(k);return f(k)+(m?n2Row(`data-a="svOpen" data-k="${k}"`,'Ma place dans cette équipe',svLv[m.l||'equipe']+', changer ou quitter'):'')}}
{const f=roleHereCard;roleHereCard=function(k){return f(k).replace(/<button class="btn3 mini" data-a="hats">Mes espaces<\/button>/,`<button class="btn3 mini" data-a="svOpen" data-k="${k}">Ma place dans cette équipe</button>`)}}
