/* ============ À CHAQUE DEMANDE SES RÉPONSES ============ (2 janvier 2027)
   « J'aimerais vous parler de mon travail » recevait les réponses d'une prière : J'ai prié, Lui écrire, C'est fait.
   La réponse suit maintenant la demande : prière = J'ai prié ; parler, rendez-vous = Proposer un moment ; besoin concret = Je m'en occupe.
   Le moment proposé passe par les rendez-vous qui existent déjà (en:'rdv', 61 et 98-rendez-vous), dans l'autre sens : le ministre propose, la personne répond.
   pp = appel ou enpersonne ; re = la demande d'origine. Une ancienne version lit un rendez-vous ordinaire et peut y répondre.
   Des fonctions, pas des const, là où le premier affichage peut passer avant ce fichier. */
var ECM={appel:'par un appel',enpersonne:'en personne'},ECO='Je m’en occupe.',ECP='Je vous propose un moment : ',ECA='Moment annulé : ',ECY='C’est d’accord : ';
/* L'heure que la personne propose à la place : jour et heure, ou rien */
function echCt(r){return r&&/^\d{4}-\d\d-\d\d$/.test(r.d||'')&&/^\d\d:\d\d$/.test(r.h||'')?{d:r.d,h:r.h}:null}
function echAv(e){const c=(e.to[0]||{}).ct;return echEt(e)==='non'&&c&&!echPasse(c)?c:null}
function echDe(x){return envOut().find(e=>e.pp&&e.re===x.id&&!e.fin)}
function echEt(e){const t=e.to[0]||{};return t.rep==='ok'?'ok':t.rep==='non'?'non':t.ok===-1?'ref':'att'}
function echPasse(e){return e.d<T()||e.d===T()&&e.h<nowHM()}
function echJour(e){return fmtL(e.d)+' à '+hm(e.h)}
/* Où ranger la demande : att = elle attend mon premier geste ; cours = je la suis ; fait */
function echOu(x){const m=String(x.mot||'');if(echDe(x))return 'cours';if(x.st==='env'||x.st==='rep'&&m.startsWith(ECA))return 'att';return x.st==='rep'&&(m.startsWith(ECO)||m.startsWith(ECP)||m.startsWith(ECY))?'cours':'fait'}
function echUrg(x){const e=echDe(x);return e&&(echAv(e)||echEt(e)==='non'||echPasse(e)&&echEt(e)!=='ok')?1:0}
function echQuoi(x){const n=x.n||'Quelqu’un';return n+({parler:' aimerait vous parler',rdv:' demande un rendez-vous',besoin:' vous confie un besoin',priere:' vous demande de prier'}[x.t]||' vous confie une demande')}
function echTitre(x,s){return x.pp&&!s&&ui.modal&&ui.modal.plus?'Une autre heure':x.pp?s?'Moment proposé':'Un moment vous est proposé':ENK[x.k][0]}
function echDire(k,x){return k==='prie'?['Vous avez prié','Lui dire que j’ai prié','Je porte cela avec vous.']:k==='pec'?['Je m’en occupe','Lui dire que je m’en occupe','Je me renseigne et je reviens vers vous.']:k==='vu'?['Nous nous sommes parlé','Terminer','Merci pour votre confiance.']:['C’est réglé','Lui dire que c’est réglé','']}

/* ---------- Chez qui reçoit : les gestes sous la demande ---------- */
function echSuite(x){const id=esc(x.id),e=echDe(x),o=echOu(x),m=String(x.mot||''),par=x.t==='parler'||x.t==='rdv',B=(c,a,l,k='')=>`<button class="${c}" data-a="${a}"${k?` data-k="${k}"`:''} data-id="${id}">${l}</button>`,G='n2pl nv',N='n2pl',L='dslk',
  ecr=c=>B(c,'prWr','Lui écrire'),vu=c=>par?B(c,'prDo','Nous nous sommes parlé','vu'):'',pro=(c,l='Proposer un moment')=>B(c,'echNew',l),F=(t,...b)=>`${t?`<p class="prs">${t}</p>`:''}<div class="csf">${b.join('')}</div>`;
 if(e){const s=echEt(e),q=`<b>${esc(echJour(e))}</b>, ${ECM[e.pp]}`,t=e.to[0]||{},an='Proposer un autre moment',no=c=>B(c,'echNote','Noter l’heure retenue');/* Un aller-retour au plus : on propose, l'autre accepte ou donne son heure, puis on dit oui ou on s'écrit */
  if(s==='non'&&echAv(e))return F(`${esc(first(x.n||'La personne'))} ne peut pas ${esc(echJour(e))} et propose <b>${esc(echJour(t.ct))}</b>.${t.m?' « '+esc(t.m)+' »':''}`,B(G,'echOui','C’est d’accord'),B(N,'prWr','S’écrire'),no(L));
  if(s==='non')return F(`Pas possible ${esc(echJour(e))}.${t.m?' « '+esc(t.m)+' »':''}`,B(G,'prWr','S’écrire'),no(N),vu(L));
  if(s==='ref')return F('Le serveur a refusé l’envoi de ce moment.',pro(G,an),ecr(N));
  if(s==='ok')return echPasse(e)?F(`Vous aviez rendez-vous ${q}.`,par?vu(G):B(G,'prDo','C’est fait','rep'),pro(L,an)):F(`C’est d’accord : ${q}.`,ecr(N),B(L,'echRet','Annuler ce moment'));
  return echPasse(e)?F(`Pas de réponse pour ${esc(echJour(e))}, et l’heure est passée.`,pro(G,an),ecr(N),vu(L)):F(`Vous proposez ${q}. ${t.ok===1?'On attend sa réponse.':'La proposition partira dès que le réseau revient.'}`,ecr(N),pro(L,an),B(L,'echRet','Retirer'))}
 if(o==='cours')return m.startsWith(ECO)?F('Vous vous en occupez.',B(G,'prDo','C’est réglé','rep'),ecr(N),B(L,'echTk','L’ajouter à mes tâches')):F(esc(m),pro(G,'Proposer un autre moment'),ecr(N),vu(L));
 if(o==='fait')return `<div class="csf"><small>${x.st==='prie'?'Vous avez prié.':par?'Vous vous êtes parlé.':'C’est fait.'}</small>${ecr(L)}</div>`;
 if(par)return x.t==='parler'&&x.ct==='message'?F('',ecr(G),pro(N),vu(L)):F('',pro(G),ecr(N),vu(L));
 if(x.t==='besoin')return F('',B(G,'prDo','Je m’en occupe','pec'),ecr(N),B(L,'prDo','C’est réglé','rep'));
 return F('',B(G,'prDo','J’ai prié','prie'),ecr(N),x.ct==='appel'||x.ct==='enpersonne'?pro(L):B(L,'prDo','C’est fait','rep'))}
A.echTk=el=>{const x=prGot().find(y=>y.id===el.dataset.id);if(x)tkM(0,{id:'',t:'Aider '+(x.n||'la personne'),d:T(),d0:'',h:'',rem:[],who:[],prio:'Normal'})};

/* ---------- Proposer un moment ---------- */
const echLib=()=>rvMin()||!prReal()?(slotsGet()||[]).filter(s=>!s._u&&!s.taken&&(s.date>T()||s.date===T()&&s.time>nowHM())).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,4):[];
const echJr=f=>{if(!/^\d{4}-\d\d-\d\d$/.test(f.d||''))return '';const L=calItems(f.d,f.d).filter(x=>x.time);return L.length?'Ce jour-là, vous avez déjà : '+L.slice(0,4).map(x=>hm(x.time)+', '+x.title).join(' ; ')+'.':'Rien d’autre à heure fixe ce jour-là dans votre agenda.'};
A.echNew=el=>{const x=prGot().find(y=>y.id===el.dataset.id);if(!x)return;const e=echDe(x);ui.modal={type:'ech',id:x.id,m:e?e.pp:x.ct==='enpersonne'||x.t==='rdv'&&x.ct!=='appel'?'enpersonne':'appel',f:{d:'',h:'',l:'',w:''},sl:''};modal()};
/* Entendus par écrit ou de vive voix : l'heure retenue va droit dans les deux agendas */
A.echNote=el=>{A.echNew(el);if(ui.modal&&ui.modal.type==='ech'){ui.modal.n=1;modal()}};
const echRe=f=>{fmGarde();f(ui.modal);const s=document.querySelector('#modal .sheet'),y=s?s.scrollTop:0;modal();const z=document.querySelector('#modal .sheet');if(z)z.scrollTop=y};
A.echMo=el=>echRe(M=>{M.m=el.dataset.k});
A.echSl=el=>echRe(M=>{const s=echLib().find(y=>y.id===el.dataset.id);if(!s)return;M.sl=s.id;M.f.d=s.date;M.f.h=s.time;if(/t[ée]l[ée]phone|appel/i.test(s.lieu||''))M.m='appel';else if(s.lieu){M.m='enpersonne';M.f.l=s.lieu}});
document.addEventListener('input',e=>{const M=ui.modal;if(!M||M.type!=='ech'||!/^fm_[dh]$/.test(e.target.id))return;fmGarde();M.sl='';document.querySelectorAll('#modal [data-a=echSl]').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed','false')});const j=document.getElementById('echJ');if(j)j.textContent=echJr(M.f)});
/* Écrire dans la demande d'origine : la personne le lit aussi dans « Mes demandes » */
async function echMot(x,mot){const o={st:'rep',mot:mot.slice(0,1000),rat:Date.now()};if(prReal())try{await fsReq('PATCH',prP('dem/'+myUid()+'/m/'+x.id)+gmMask(o)+'&currentDocument.exists=true',gmF(o))}catch(e){toast(dmDenied(e)||e.code===404?'La personne a retiré sa demande.':'Pas envoyé : vérifiez Internet.');prPull(true);return false}Object.assign(x,o);return true}
/* Une heure ouverte à tous, proposée puis libérée, redevient libre */
const echLibere=e=>{if(!e.sl)return;const s=e.sl;delete e.sl;if(s.date>=T()&&!(slotsGet()||[]).some(y=>y.id===s.id))slotsSet([...((prReal()?rvLoc():slotsGet())||[]),s])};
async function echOte(e){if(prReal()&&(e.to[0]||{}).ok===1)try{await fsReq('DELETE',svPath(e.to[0].u,e.id))}catch(x){if(x.code!==404)return false}e.fin=1;e.nv=0;echLibere(e);save();return true}
/* La demande est close : une proposition restée sans réponse part avec elle */
function echClos(x){const e=echDe(x);if(!e)return;if(echEt(e)==='att')echOte(e);e.fin=1;e.nv=0}
A.echOk=async()=>{fmGarde();formClr();const M=ui.modal,x=M&&prGot().find(y=>y.id===M.id),f=M&&M.f;if(!x||M.busy)return;
 if(!/^\d{4}-\d\d-\d\d$/.test(f.d)||f.d<T())return formErr('Choisissez un jour à venir.','fm_d');if(!/^\d\d:\d\d$/.test(f.h))return formErr('Choisissez une heure.','fm_h');if(echPasse(f))return formErr('Cette heure est déjà passée.','fm_h');
 const l=M.m==='enpersonne'?f.l.trim():'',w=f.w.trim(),av=echDe(x),s=M.sl&&echLib().find(y=>y.id===M.sl);M.busy=1;
 if(!await echMot(x,(M.n?ECY:ECP)+echJour(f)+', '+ECM[M.m]+(l?', '+l:'')+'.'+(w?' '+w:''))){M.busy=0;return}
 if(av&&!await echOte(av)){M.busy=0;toast('L’ancien moment n’a pas pu être retiré : vérifiez Internet.');return}
 const o={ti:'Un moment pour parler',w:[agUp(ECM[M.m]),l?'Lieu : '+l:'',w].filter(Boolean).join('\n'),d:f.d,h:f.h,ref:'pp:'+x.id,pp:M.m,re:x.id,...(M.n?{oui:1}:{})};let p=1;
 if(prReal())p=await envEnv('rdv',[x.uid],o);else S.envSor=[{id:'en'+envNow(),k:'rdv',...o,pr:'',at:Date.now(),c:chCode(),to:[{u:x.uid,n:x.n,ok:1}]},...envOut()];
 if(s&&p!==-1){const e=echDe(x);if(e){e.sl=s;slotsSet(((prReal()?rvLoc():slotsGet())||[]).filter(y=>y.id!==s.id))}}
 if(M.n&&p!==-1){const e=echDe(x);if(e)e.to[0].rep='ok'}ui.modal=null;save();modal();render();toast(p===1&&M.n?'C’est dans vos deux agendas : '+echJour(f)+'.':p===1?'Proposé à '+(x.n||'la personne')+'. Sa réponse arrivera sur votre Accueil.':p===0?'Pas encore parti : cela partira dès que le réseau revient.':'Le serveur a refusé cet envoi.')};
/* L'heure de la personne me va : elle l'a déjà choisie, elle n'a donc plus rien à confirmer (oui:1) */
A.echOui=async el=>{const x=prGot().find(y=>y.id===el.dataset.id),e=x&&echDe(x),c=e&&echAv(e);if(!c||el.disabled)return;el.disabled=true;
 if(!await echMot(x,ECY+echJour(c)+', '+ECM[e.pp]+'.')){el.disabled=false;return}if(!await echOte(e)){el.disabled=false;toast('Pas enregistré : vérifiez Internet.');return}
 const o={ti:e.ti,w:e.w,d:c.d,h:c.h,ref:e.ref,pp:e.pp,re:x.id,oui:1};let p=1;if(prReal())p=await envEnv('rdv',[x.uid],o);else S.envSor=[{id:'en'+envNow(),k:'rdv',...o,pr:'',at:Date.now(),c:chCode(),to:[{u:x.uid,n:x.n,ok:1}]},...envOut()];
 const z=echDe(x);if(z&&p!==-1)z.to[0].rep='ok';save();render();toast(p===-1?'Le serveur a refusé cet envoi.':'C’est d’accord : '+echJour(c)+'. C’est dans vos deux agendas.')};
A.echRet=el=>{ui.modal={type:'echRet',id:el.dataset.id,f:{w:''}};modal()};
A.echRetOk=async()=>{fmGarde();const M=ui.modal,x=M&&prGot().find(y=>y.id===M.id),e=x&&echDe(x);if(!e||M.busy)return;M.busy=1;if(!await echMot(x,ECA+echJour(e)+'.'+(M.f.w.trim()?' '+M.f.w.trim():''))||!await echOte(e)){M.busy=0;return}ui.modal=null;modal();render();toast((x.n||'La personne')+' le lira sur son Accueil.')};
{const f=modal0;modal0=function(){const M=ui.modal,ty=M&&M.type;if(ty!=='ech'&&ty!=='echRet')return f.apply(this,arguments);const x=prGot().find(y=>y.id===M.id);if(!x){ui.modal=null;return f.apply(this,arguments)}const n=esc(x.n||'la personne');
 if(ty==='echRet'){const e=echDe(x);if(!e){ui.modal=null;return f.apply(this,arguments)}return fenN(echEt(e)==='ok'?'Annuler ce moment':'Retirer ce moment',`<p class="prs">${esc(agUp(echJour(e)))}, avec ${n}. Sa demande vous attendra de nouveau.</p>${fmTx('w','Un mot pour '+n+', si vous le souhaitez','')}<button class="n2btn nv" data-a="echRetOk">${echEt(e)==='ok'?'Annuler et prévenir':'Retirer et prévenir'}</button><button class="dslk n2all" data-a="close">Le garder</button>`)}
 const F=M.f,S0=echLib();return fenN(M.n?'L’heure retenue':'Proposer un moment',`<p class="prs">${M.n?'Vous vous êtes entendus avec '+n+'. Notez l’heure : elle ira dans vos deux agendas.':'À '+n+', qui choisira de dire oui ou non.'}</p>${S0.length?`<h3>Vos heures ouvertes</h3><div class="gmrx" role="group" aria-label="Vos heures ouvertes">${S0.map(s=>`<button class="${M.sl===s.id?'on':''}" aria-pressed="${M.sl===s.id}" data-a="echSl" data-id="${esc(s.id)}">${esc(agUp(fmtS(s.date)))}, ${hm(s.time)}</button>`).join('')}</div><h3>Ou un autre moment</h3>`:''}
 <div class="ecdh"><div>${fmIn('d','Le jour',F.d,`type="date" min="${T()}"`)}</div><div>${fmIn('h','L’heure',F.h,'type="time"')}</div></div><p class="prs" id="echJ" role="status">${esc(echJr(F))}</p>
 <h3>Comment ?</h3><div class="gmrx" role="group" aria-label="Comment">${Object.entries(ECM).map(([k,l])=>`<button class="${M.m===k?'on':''}" aria-pressed="${M.m===k}" data-a="echMo" data-k="${k}">${agUp(l)}</button>`).join('')}</div>${M.m==='enpersonne'?fmIn('l','Où ? (facultatif)',F.l,'placeholder="Au bureau, chez vous, un café…"'):''}${fmTx('w','Un mot, si vous le souhaitez',F.w)}<button class="n2btn nv" data-a="echOk">${M.n?'Noter dans nos deux agendas':'Envoyer la proposition'}</button>`)}}

/* ---------- Chez qui a demandé ---------- */
function echAmoi(x){return prReal()?envL().filter(y=>y.pp&&y.re===x.id&&!echPasse(y)).sort((a,b)=>b.at-a.at)[0]:null}
function echEtat(x){if(x.type==='priere'&&!echAmoi(x))return null;const y=echAmoi(x);if(y)return y.v==='ok'?['C’est d’accord',agUp(echJour(y))+', '+ECM[y.pp]+', avec '+x.toN+'.']:y.v==='non'?['Vous avez répondu',y.ct?'Vous proposez '+echJour(y.ct)+'. On attend la réponse de '+x.toN+'.':'Pas à cette heure. '+x.toN+' vous écrira.']:['Un moment vous est proposé',agUp(echJour(y))+', '+ECM[y.pp]+', avec '+x.toN+'.'];
 const o=prOf(x),m=String(o.mot||'');return o.st==='rep'&&m.startsWith(ECO)?[x.toN+' s’en occupe',m.slice(ECO.length).trim()?'« '+m.slice(ECO.length).trim()+' »':'']:null}
/* Ma demande est réglée ou retirée : le moment proposé ne reste pas dans l'agenda de l'autre */
function echRends(x){const y=echAmoi(x);if(y&&y.v!=='non'&&(prOf(x).st==='exau'||!prMine().includes(x)))envRep(y.id,'non','Ma demande est réglée.').then(()=>envRe())}
function echPlusH(M){const x=M.x;return !x.pp||x.v!=='ok'||echPasse(x)?'':'<button class="dslk" data-a="echPlus">Je ne peux plus</button>'}
A.echPlus=()=>{const M=ui.modal,i=document.getElementById('en_m');M.mot=i?i.value:'';M.plus=1;M.f={d:'',h:''};modal()};
A.echMoins=()=>{const M=ui.modal;M.plus=0;delete M.f;modal()};
/* « Pas à cette heure » : un autre jour, une autre heure, ou seulement un mot */
function echAutre(M){const x=M.x;if(x.oui)return `<div class="dsital">${esc(agUp(echJour(x)))} ne va plus</div><label class="f" for="en_m">Un mot pour ${esc(x.n)}</label><textarea id="en_m" rows="3" maxlength="900">${esc(M.mot||'')}</textarea><button class="n2btn nv" data-a="envOk" data-k="non">Prévenir ${esc(x.n)}</button><button class="dslk n2all" data-a="echMoins">Revenir</button>`;return `<div class="dsital">${esc(agUp(echJour(x)))} ne va pas</div><h3>Un autre moment vous irait ?</h3><div class="ecdh"><div>${fmIn('d','Le jour',M.f.d,`type="date" min="${T()}"`)}</div><div>${fmIn('h','L’heure',M.f.h,'type="time"')}</div></div><p class="prs">${esc(x.n)} n’aura plus qu’à dire oui.</p><label class="f" for="en_m">Ou dites quand vous êtes libre</label><textarea id="en_m" rows="2" maxlength="900" placeholder="Plutôt en fin de semaine, après 18 h">${esc(M.mot||'')}</textarea><button class="n2btn nv" data-a="envOk" data-k="non">Envoyer à ${esc(x.n)}</button><button class="dslk n2all" data-a="echMoins">Revenir</button>`}
/* false : à compléter ; null : pas d'heure, seulement un mot */
function echLit(M,m){fmGarde();formClr();const f=M.f||{};if(!f.d&&!f.h){if(!m)M.x.oui?formErr('Écrivez quelques mots.','en_m'):formErr('Choisissez un jour et une heure, ou écrivez un mot.','fm_d');return m?null:false}if(!/^\d{4}-\d\d-\d\d$/.test(f.d||'')||f.d<T()){formErr('Choisissez un jour à venir.','fm_d');return false}if(!/^\d\d:\d\d$/.test(f.h||'')){formErr('Choisissez aussi l’heure.','fm_h');return false}if(echPasse(f)){formErr('Cette heure est déjà passée.','fm_h');return false}return {d:f.d,h:f.h}}
/* Le moment accepté est dans mon agenda */
{const f=calItems;calItems=function(a,b){const L=f.apply(this,arguments);if(!prReal())return L;const X=envL().filter(x=>x.pp&&x.v==='ok'&&x.d>=a&&x.d<=b).map(x=>({d:x.d,time:x.h,title:'Rendez-vous avec '+x.n,kind:'rdv',id:x.id,src:'en'}));return X.length?[...L,...X].sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||''))):L}}
{const f=dsAct;dsAct=function(x){return x&&x.src==='ec'?'data-a="pri" data-k="recu"':f.apply(this,arguments)}}

/* ---------- L'Accueil : la réponse revient, des deux côtés ---------- */
const echRepo=()=>prMine().filter(x=>{const o=prD.st[x.id];return x.srv&&x.to!=='eq'&&x.code===chCode()&&o&&(o.st==='prie'||o.st==='rep')&&Date.now()-(+o.rat||0)<14*RPJ&&!String(o.mot||'').startsWith(ECP)&&!String(o.mot||'').startsWith(ECY)&&rpVu()['q'+x.id]!==+o.rat});
{const f=dsAtt;dsAtt=function(R){const L=[];try{if(ppIn()){
 envOut().filter(e=>e.pp&&(e.nv||echAv(e))&&!e.fin&&e.c===chCode()).slice(0,2).forEach(e=>{const t=e.to[0]||{},k=echEt(e),c=echAv(e);if(c)return L.push({t:t.n+' propose plutôt '+echJour(c),a:`data-a="echLu" data-id="${esc(e.id)}"`,l:'Répondre'});L.push({t:k==='ok'?t.n+' est d’accord : '+echJour(e):t.n+' ne peut pas '+echJour(e),a:`data-a="echLu" data-id="${esc(e.id)}"`,l:'Voir'})});
 envL().filter(y=>y.oui&&y.v==='ok'&&!echPasse(y)&&rpVu()['o'+y.id]!==1).slice(0,1).forEach(y=>L.push({t:y.n+' est d’accord : '+echJour(y),a:'data-a="pri" data-k="mes"',l:'Voir'}));
 echRepo().slice(0,2).forEach(x=>{const o=prD.st[x.id],m=String(o.mot||'');L.push({t:x.toN+(o.st==='prie'?' a prié pour vous':m.startsWith(ECO)?' s’occupe de votre demande':m.startsWith(ECA)?' a annulé votre rendez-vous':' vous a répondu'),a:'data-a="pri" data-k="mes"',l:'Lire'})})}}catch(e){console.warn('échange',e)}return [...L,...f(R)]}}
A.echLu=el=>{const e=envOut().find(y=>y.id===el.dataset.id);if(e)e.nv=0;save();A.pri({dataset:{k:'recu'}})};NAV.push('echLu');
const echVu=k=>{if(k==='mes'&&ppIn())envL().forEach(y=>{if(y.oui)rpLu('o'+y.id,1)});if(k==='mes')echRepo().forEach(x=>rpLu('q'+x.id,+prD.st[x.id].rat));if(k==='recu'&&envOut().some(e=>e.pp&&e.nv)){envOut().forEach(e=>{if(e.pp)e.nv=0});save()}};
['pri','prTab'].forEach(k=>{const f=A[k];A[k]=function(el){echVu(el&&el.dataset&&el.dataset.k);return f.apply(this,arguments)}});
/* Une heure refusée redevient libre pour les autres */
{const f=prPull;prPull=async function(){const r=await f.apply(this,arguments);if(prReal())try{envOut().filter(e=>e.sl&&echEt(e)==='non').forEach(echLibere)}catch(e){}return r}}
/* Trois jours sans réponse : « Relancer », comme pour les autres demandes */
{const f=rpDort;rpDort=function(){const L=f.apply(this,arguments),t=Date.now(),P=(id,at,u,q,w)=>{if(+at>0&&t-at>3*RPJ&&u&&!(t-(+rpVu()['r'+id]||0)<3*RPJ))L.push({id,u,q,w})};
 envOut().filter(e=>e.pp&&!e.fin&&e.c===chCode()&&echEt(e)==='att'&&(e.to[0]||{}).ok===1&&!echPasse(e)).forEach(e=>P('m'+e.id,e.at,e.to[0].u,'le moment proposé à '+e.to[0].n,'Bonjour, avez-vous pu regarder le moment que je vous propose : '+echJour(e)+' ?'));
 envL().filter(y=>y.pp&&y.v==='non'&&y.ct&&!echPasse(y.ct)).forEach(y=>P('c'+y.id,y.up,y.uid,'l’heure proposée à '+y.n,'Bonjour, est-ce que '+echJour(y.ct)+' vous irait ?'));
 prMine().filter(x=>x.srv&&x.to!=='eq'&&x.type!=='priere'&&x.code===chCode()&&(prD.st[x.id]||{}).st==='env').forEach(x=>P('q'+x.id,x.ms,x.to,'votre demande à '+x.toN,'Bonjour, je reviens vers vous au sujet de ma demande. Avez-vous pu la lire ?'));return L}}
/* L'heure proposée par la personne attend mon oui : le point doré mène à l'Accueil */
{const f=gdAtt;gdAtt=function(){const L=f.apply(this,arguments);try{if(ppIn())envOut().filter(e=>e.pp&&!e.fin&&e.c===chCode()&&echAv(e)).forEach(()=>L.push({d:''}))}catch(e){}return L}}
{const i=REGLES.findIndex(x=>x[0]==='missions');REGLES.splice(i<0?1:i+1,0,['echange','Répondre à une demande','Une prière, un échange et un besoin concret n’appellent pas la même réponse.',[
 ['Une prière','« J’ai prié ». La personne le lit.','Savoir qu’on est porté encourage.'],
 ['Parler, un rendez-vous','« Proposer un moment » : le jour, l’heure, par un appel ou en personne. La personne dit oui, ou propose un autre jour et une autre heure, une seule fois. Vous dites « C’est d’accord », ou vous vous écrivez, puis « Noter l’heure retenue » la met dans les deux agendas. Une fois d’accord, c’est dans les deux agendas.','Quelqu’un qui veut parler attend un moment, pas seulement un mot.'],
 ['Un besoin concret','« Je m’en occupe », puis « C’est réglé ».','La personne sait que sa demande est entre de bonnes mains.'],
 ['Suivre','Tout reste dans « On me confie », sous « En cours », jusqu’au bout.','Rien ne se perd entre la demande et la rencontre.']]])}
