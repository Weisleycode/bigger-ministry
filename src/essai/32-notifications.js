
/* ==========================================================================
   Notifications (26 déc. 2026) : « Quand me déranger ? », l'accord de l'appareil,
   et l'ouverture de la bonne conversation quand on touche l'avis.
   Côté serveur : firebase/fonctions. Rangé dans users/{uid}/push, que la personne seule peut lire :
   {appareil} l'adresse d'envoi, _reg les réglages, _vu la dernière visite.
   Tant que le serveur n'a pas publié sa clé (pub/_app/events/cle), un vrai compte ne voit rien de tout cela.
   ========================================================================== */
const NTM=[['toujours','Tout de suite','Un avis à chaque message.'],['soir','Le soir','Un seul avis vers 19 h, pour toute la journée.'],['muet','Sans son','L’avis arrive sans bruit.'],['jamais','Jamais','Aucun avis. Les messages vous attendent ici.']];
const ntL=k=>(NTM.find(x=>x[0]===k)||NTM[0])[1];
const ntJ=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
let ntKey=(ntJ('bm-nt-key')||''),ntBusy=0,ntRegT=0,ntVuAt=0;
/* L'appareil tel qu'il a été inscrit : {id, uid, ep, k, at} */
const ntDev=()=>{const d=ntJ('bm-nt');return d&&d.uid===myUid()?d:null};
const ntSet=d=>{if(d)localStorage.setItem('bm-nt',JSON.stringify(d));else localStorage.removeItem('bm-nt')};
const ntS=()=>{const s=S.nt||(S.nt={});if(!s.c)s.c={};if(s.calme===undefined)s.calme=['22:00','07:00'];if(s.culte===undefined)s.culte=1;/* Deux appareils ont changé les heures en même temps : on garde un début et une fin */if(s.calme&&s.calme.length>2)s.calme=[s.calme[0],s.calme[s.calme.length-1]];return s};
/* La personne a dit oui sur cet appareil : son choix revient tout seul après une déconnexion ou un nettoyage du navigateur */
const ntVeut=v=>{const L=ntJ('bm-nt-oui')||[],u=myUid();if(v===undefined)return L.includes(u);localStorage.setItem('bm-nt-oui',JSON.stringify([...L.filter(x=>x!==u),...(v&&u?[u]:[])].slice(-5)))};
const ntReal=()=>!!(ntKey&&dmOn());
const ntOn=()=>n2Demo()||ntReal();
const ntOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const ntIos=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1;
const ntTel=()=>/Android|iPhone|iPod/.test(navigator.userAgent)?'ce téléphone':ntIos()?'cette tablette':'cet appareil';
const ntB64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4)),c=>c.charCodeAt(0));

/* ---------- Les réglages : les mêmes valeurs de départ que le serveur ---------- */
let ntDef=c=>c.id==='min'?'toujours':/^s_/.test(c.id)||c.grp&&c.grp.k==='cell'?(c.lv==='resp'?'toujours':'soir'):c.f==='grp'?'muet':c.lv==='resp'||c.lk||c.f==='per'?'toujours':'soir';
function ntConvs(){const L=n2Convs().map(c=>({id:c.id,ti:c.ti,f:c.f,g:c.g,c:c.c,d:ntDef(c)}));
 if(ntReal())Object.entries(dmS().convs).filter(([k])=>!dmReq(k)&&!dmNo(k)).sort((a,b)=>(b[1].at||0)-(a[1].at||0)).forEach(([k,c])=>L.push({id:k,ti:c.name||'Conversation',f:'per',g:(pfirst(c.name||'')||c.name||'?')[0],c:'bl',d:'toujours'}));return L}
/* « Pour tous mes messages » : un seul choix (s.tous) pour les conversations, qui laisse de côté le culte, les tâches et les départs. Une conversation réglée à part garde son réglage. */
const ntBase=c=>c.f!=='cul'&&ntS().tous||c.d,ntVal=c=>ntS().c[c.id]||ntBase(c);
/* Un culte est protégé deux heures et demie à partir de son heure */
const ntCultes=()=>cuEgl().cultes.filter(x=>JOURS.includes(x.j)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.h)).slice(0,10).map(x=>{const m=Math.min(1439,+x.h.slice(0,2)*60+ +x.h.slice(3)+150);return {j:JOURS.indexOf(x.j),a:x.h,b:String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}});
function ntReg(){/* Le serveur ne connaît que le réglage de chaque conversation : on les lui nomme une à une, et on garde celles qui ne sont pas encore chargées */const s=ntS();if(s.tous){const F=s.cf||(s.cf={});ntConvs().forEach(c=>{if(c.f!=='cul')F[c.id]=s.tous})}const c={...(s.tous?s.cf:{}),...s.c};if(dmOn())Object.keys(dmS().no||{}).forEach(k=>{c[k]='jamais'});
 let tz='Europe/Paris';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz}catch(e){}
 return JSON.stringify({tz,calme:s.calme||0,culte:s.culte?ntCultes():[],c})}
/* Envoyer les réglages seulement s'ils ont changé */
async function ntPush(){if(!ntReal()||!S.nt||!S.nt.on)return;const j=ntReg(),k=myUid()+' '+j;if(localStorage.getItem('bm-nt-reg')===k)return;try{await fsReq('PATCH','users/'+myUid()+'/push/_reg',fsJson(j));localStorage.setItem('bm-nt-reg',k)}catch(e){}}
/* Toute réponse compte (oui, pas maintenant, un réglage choisi) : l'invitation ne revient plus sur cet appareil. Mémoire de l'appareil pleine : la réponse est gardée avec le compte. */
const ntRep=()=>{try{localStorage.setItem('bm-nt-rep','1')}catch(e){ntS().tard=T();save()}};
const ntSave=seul=>{if(!seul){ntRep();if(ui.view&&ui.view.type==='n2quiet')toast('C’est gardé.')}save();clearTimeout(ntRegT);ntRegT=setTimeout(ntPush,700)};

/* ---------- Cet appareil ---------- */
const ntWait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('lent')),ms))]);
async function ntInscrire(){const reg=await ntWait(navigator.serviceWorker.ready,10000);let s=await reg.pushManager.getSubscription();const d=ntDev();
 if(s&&(!d||d.k!==ntKey)){await s.unsubscribe().catch(()=>{});s=null}
 if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ntB64(ntKey)});
 const j=s.toJSON(),id=d?d.id:'a'+Date.now().toString(36)+uid();
 if(!d||d.ep!==j.endpoint||Date.now()-d.at>7*864e5){await fsReq('PATCH','users/'+myUid()+'/push/'+id,fsJson(JSON.stringify({sub:{endpoint:j.endpoint,keys:j.keys}})));ntSet({id,uid:myUid(),ep:j.endpoint,k:ntKey,at:Date.now()})}
 if(!ntS().on){S.nt.on=1;save()}await ntPush()}
/* Se désinscrire suffit : le serveur oublie l'adresse au prochain envoi. On l'efface aussi tout de suite quand c'est possible. */
async function ntStop(){const d=ntJ('bm-nt'),a=authGet();ntSet(null);localStorage.removeItem('bm-nt-reg');if(!d)return;const P=[];
 if(a&&a.uid===d.uid&&a.exp>Date.now()+90000)P.push(fsReq('DELETE','users/'+d.uid+'/push/'+d.id));
 if(ntOk())P.push(navigator.serviceWorker.getRegistration().then(r=>r&&r.pushManager.getSubscription()).then(s=>s&&s.unsubscribe()));
 try{await ntWait(Promise.allSettled(P),4000)}catch(e){}}
/* À chaque ouverture : la clé du serveur, puis l'inscription, qui peut avoir expiré */
async function ntCheck(){if(!dmOn()||ntBusy)return;ntBusy=1;try{const o=ntJ('bm-nt');if(o&&o.uid!==myUid())await ntStop();
  const r=fsRead(await fsReq('GET','pub/_app/events/cle',null,true));let k='';try{k=JSON.parse(r.json).k}catch(e){}if(!/^[\w-]{80,100}$/.test(k))k='';try{const o=k&&JSON.parse(r.json).r?1:0;if(o!==+(localStorage.getItem('bm-nt-r')||0))localStorage.setItem('bm-nt-r',o)}catch(e){}
  if(k!==ntKey){ntKey=k;if(k)localStorage.setItem('bm-nt-key',JSON.stringify(k));else localStorage.removeItem('bm-nt-key');if(!ui.modal&&ui.view&&/^(dm|dm0|n2quiet)$/.test(ui.view.type))gmDraw()}
  if(ntKey&&(ntDev()||ntVeut())&&ntOk()&&Notification.permission==='granted'){ntVeut(1);await ntInscrire()}}catch(e){}finally{ntBusy=0}}
/* Je viens de tout lire : le résumé du soir n'a plus rien à dire */
function ntVu(){if(!ntReal()||!(S.nt&&S.nt.on)||document.visibilityState!=='visible')return;let n=0;Object.values(gmS().m).forEach(M=>M.forEach(m=>{if(m.at>n)n=m.at}));Object.values(dmS().convs).forEach(c=>{if((c.at||0)>n)n=c.at});
 if(!n||n<=ntVuAt||dmUnread())return;ntVuAt=n;fsReq('PATCH','users/'+myUid()+'/push/_vu',fsJson(JSON.stringify({at:Date.now()}))).catch(()=>{ntVuAt=0})}
setTimeout(ntCheck,4500);setInterval(()=>{try{ntVu()}catch(e){}},8000);
/* Une nouvelle conversation suit le choix « Pour tous mes messages » */
setInterval(()=>{try{if(S.nt&&S.nt.tous)ntPush()}catch(e){}},60000);

/* ---------- L'écran ---------- */
const NTLUNE='<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>';
const ntH=h=>hm(h).replace(/\s?h\s?00$/,' h');
function ntCarte(){const t=ntTel(),P='Notification' in window?Notification.permission:'';let k='',ti='',s='',b='';
 if(n2Demo()){ti='Être prévenu(e) avec douceur';s='Dans votre vrai espace, l’accord se donne ici, en un geste.'}
 else if(!ntOk()&&ntIos()&&!matchMedia('(display-mode: standalone)').matches){k='Une étape avant';ti='Ici, BIGGER est ouvert comme une page internet';s='Pour être prévenu(e), il faut son icône. Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ». Si « Ouvrir comme app web » paraît, laissez-le activé. Ouvrez BIGGER depuis cette nouvelle icône, puis revenez ici.'}
 else if(!ntOk()){ti='Pas d’avis possible ici';s='Ce navigateur ne sait pas prévenir. Vos réglages restent valables sur vos autres appareils.'}
 else if(P==='denied'){ti='Les avis sont bloqués sur '+t;s='Pour les permettre, ouvrez les réglages du navigateur ou du téléphone, puis Notifications.'}
 else if(ntDev()&&P==='granted'){k='C’est en place';ti=(t==='ce téléphone'?'Ce téléphone':t==='cette tablette'?'Cette tablette':'Cet appareil')+' vous prévient';s='Vous choisissez le rythme, conversation par conversation.';b='<button data-a="ntOff">Arrêter ici</button>'}
 else if(P==='granted'&&ntVeut()){k='Presque';ti='L’accord est donné, il reste à relier '+t;s='La liaison n’a pas abouti. Vérifiez internet, puis réessayez.';b='<button class="on" data-a="ntOui">Réessayer</button>'}
 else if(localStorage.getItem('bm-nt-rep')){k='Pas encore en place';ti=t[0].toUpperCase()+t.slice(1)+' ne vous prévient pas';s='Vos choix sont gardés. Il manque seulement votre accord.';b='<button class="on" data-a="ntOui">Oui, me prévenir</button>'}
 else{ti='Être prévenu(e) sur '+t;s='Un avis quand un message vous attend. Rien de plus.';b='<button class="on" data-a="ntOui">Oui, me prévenir</button>'}
 return `<div class="n2pic dsimg sea ntca">${DSHILLS}<span class="dsov"></span><span class="dsin"><span class="n2k">${k||'Messages'}</span><span class="dstt">${esc(ti)}</span><span class="dsst">${esc(s)}</span>${b?`<span class="n2yn">${b}</span>`:''}</span></div>`}
vN2Quiet=function(){if(!ntOn()){ui.view={type:'dm0'};return vN2Msgs()}dsTitle('Messages','Quand me déranger ?','chaque choix est gardé aussitôt');const s=ntS(),L=ntConvs(),C=ntCultes();
 const G=[['srv','Mes équipes'],['grp','Mes groupes'],['per','Les personnes'],['cul','Le culte']].map(([f,t])=>[t,L.filter(c=>c.f===f)]).filter(([,l])=>l.length);
 const sw=(a,on,t,d)=>`<button class="ntsw" data-a="${a}" role="switch" aria-checked="${!!on}"><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true"></i></button>`;
 const TS=[['','Selon la conversation','Une personne : tout de suite. Une équipe : le soir, ou tout de suite si vous en êtes responsable. Un groupe : sans bruit.'],['toujours','Tout de suite','Un avis à chaque message, partout.'],['soir','Une fois par jour','Un seul avis vers 19 h, pour tout.']];
 return `<div class="n2full ntpg">${ntCarte()}
 <div class="dseb" id="nt_q">Pour tous mes messages</div><div class="n2box"><div class="ntm ntts" role="radiogroup" aria-labelledby="nt_q">${TS.map(([k,t,d])=>{const o=(s.tous||'')===k;return `<button role="radio" aria-checked="${o}" data-a="ntTous" data-k="${k}"><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true">${o?'✓':''}</i></button>`}).join('')}</div></div>
 <div class="ntg"><div class="n2box ntav" aria-label="Exemple d’avis"><span class="ntk">Ce que l’on voit sur l’écran</span><div class="ntex"><img src="icones/icon-192.png" alt=""><span><b>BIGGER MINISTRY</b><small>Un nouveau message vous attend.</small></span></div><p>Ni le message, ni le nom de la personne : rien de privé sur un écran verrouillé.</p></div>
 <div class="n2box ntre"><span class="ntk">Mes temps de repos</span>${sw('ntNuit',s.calme,'La nuit',s.calme?'Tout attend le matin.':'Les avis arrivent à toute heure.')}${s.calme?`<div class="nthe"><label>De<input type="time" id="nt_a" value="${esc(s.calme[0])}"></label><label>à<input type="time" id="nt_b" value="${esc(s.calme[1])}"></label></div>`:''}${sw('ntCul',s.culte,'Pendant le culte',C.length?esc(C.slice(0,3).map(x=>JOURS[x.j]+' '+ntH(x.a)).join(', ')):'Dès que l’église aura noté ses horaires.')}</div></div>
 ${G.length?'<p class="ntpa">Un autre rythme pour une seule ligne ? Touchez-la.</p>':''}${G.map(([t,l])=>`<div class="dseb">${t}</div><div class="n2box n2kvs ntcv">${l.map(c=>`<button class="n2kv" data-a="ntCh" data-k="${esc(c.id)}"><span class="av ${esc(c.c)}">${esc(c.g||c.ti[0])}</span><span>${esc(c.ti)}</span><b>${ntL(ntVal(c))} <em aria-hidden="true">›</em></b></button>`).join('')}</div>`).join('')||'<div class="dsital n2pad">Vos conversations apparaîtront ici dès le premier message.</div>'}
 <div class="n2note">Dans une équipe ou un groupe, si quelqu’un vous appelle avec @, vous êtes prévenu(e) tout de suite, sauf avec « Jamais » et pendant vos temps de repos.</div></div>`};
{const f=modal0;modal0=function(){const M=ui.modal;if(!(M&&M.type==='ntCh'))return f();const c=ntConvs().find(x=>x.id===M.k);if(!c){ui.modal=null;return f()}const v=ntVal(c);
 document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${esc(c.ti)}"><span class="n2grip"></span><h2 class="n2t">${esc(c.ti)}</h2><div class="ntm" role="radiogroup" aria-label="Quand me prévenir">${NTM.map(([k,t,d])=>`<button role="radio" aria-checked="${v===k}" data-a="ntPut" data-k="${k}"><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true">${v===k?'✓':''}</i></button>`).join('')}</div></div></div>`}}
Object.assign(A,{
 ntCh:el=>{ui.modal={type:'ntCh',k:el.dataset.k};modal()},
 ntPut:el=>{const c=ui.modal&&ntConvs().find(x=>x.id===ui.modal.k);if(!c)return;if(el.dataset.k===ntBase(c))delete ntS().c[c.id];else ntS().c[c.id]=el.dataset.k;ui.modal=null;ntSave();render()},
 /* Choisir pour tous efface les réglages à part des conversations, sauf « Jamais », et ne touche pas à ceux du culte */
 ntTous:el=>{const s=ntS(),k=el.dataset.k,F=new Set(ntConvs().filter(c=>c.f==='cul').map(c=>c.id));if(k)s.tous=k;else delete s.tous;s.cf={};Object.keys(s.c).forEach(x=>{if(!F.has(x)&&s.c[x]!=='jamais')delete s.c[x]});ntSave();const y=scrollY;render();scrollTo(0,y);const b=document.querySelector(`#main [data-a=ntTous][data-k="${k}"]`);if(b)b.focus({preventScroll:true})},
 ntNuit:()=>{const s=ntS();s.calme=s.calme?0:['22:00','07:00'];ntSave();render()},ntCul:()=>{const s=ntS();s.culte=s.culte?0:1;ntSave();render()},
 /* L'accord se demande dans le geste lui-même : les navigateurs l'exigent */
 ntOui:async()=>{ntRep();let p;try{p=await Notification.requestPermission()}catch(e){p='denied'}/* L'ouverture de l'application vérifie déjà l'inscription : on attend son tour au lieu de ne rien faire */
  for(let i=0;ntBusy&&i<50;i++)await new Promise(r=>setTimeout(r,200));if(p!=='granted'){render();if(p==='default')toast('Rien n’est changé. Vous pourrez le faire plus tard.');return}
  ntBusy=1;ntVeut(1);toast('Un instant…');try{await ntInscrire();toast('C’est fait. Vous serez prévenu(e) ici.')}catch(e){toast('L’accord est donné, mais l’inscription n’a pas abouti. Vérifiez internet, puis réessayez.')}finally{ntBusy=0}render()},
 ntOff:async()=>{ntVeut(0);await ntStop();render();toast('Plus aucun avis sur '+ntTel()+'.')},
 ntTard:()=>{ntRep();render();toast('D’accord. La lune, en haut de Messages, vous le proposera quand vous voudrez.')},
 /* « Oui » dans l'invitation : la page s'ouvre, et l'accord se demande dans le même geste */
 ntInv:()=>{ntRep();A.n2quiet();if(ntOk()&&Notification.permission!=='denied')return A.ntOui()},
 n2quiet:()=>{ui.modal=null;ui.view={type:'n2quiet'};render();scrollTo(0,0)}});
document.addEventListener('change',e=>{if(!/^nt_[ab]$/.test(e.target.id))return;const a=val('nt_a'),b=val('nt_b'),s=ntS();if(!a||!b||!s.calme)return;if(a===b){toast('Choisissez deux heures différentes');return}s.calme=[a,b];ntSave()});
/* Une demande refusée, puis acceptée : les avis suivent */
['dmRef','dmAcc'].forEach(k=>{const f=A[k];A[k]=function(){const r=f.apply(this,arguments);ntSave(1);return r}});

/* ---------- Le chemin : la lune dans Messages, une invitation, « Où trouver » ---------- */
{const f=vN2Msgs;vN2Msgs=function(){const h=f();if(!ntReal())return h;const q=document.querySelector('#top .bell[data-k="messagerie"]');if(q&&!document.querySelector('#top [data-a="n2quiet"]'))q.insertAdjacentHTML('beforebegin',`<button class="btn bell" data-a="n2quiet" aria-label="Quand me déranger ?">${N2(NTLUNE,20)}</button>`);/* « Comment ça marche ? » est déjà au bas de la page, au téléphone comme à l'ordinateur */if(q)q.remove();
 const P='Notification' in window?Notification.permission:'';if(ntDev()||(S.nt||{}).tard||localStorage.getItem('bm-nt-rep')||P==='denied'||!ntOk()&&!ntIos())return h;
 return h.replace(/<div class="n2full"[^>]*>/,x=>x+`<div class="n2box n2gold ntin"><b>Être prévenu(e) quand on vous écrit ?</b><br>Un avis quand un message vous attend. Vous réglez ensuite quand, et la nuit reste calme.<div class="n2two" style="margin:12px 0 0"><button class="n2btn nv" data-a="ntInv">Oui, me prévenir</button><button class="n2btn ol" data-a="ntTard">Pas maintenant</button></div></div>`)};vDm=vN2Msgs;vDm0=vN2Msgs}
{const f=srchMods;srchMods=function(){const L=f();if(ntOn())L.push(['Quand me déranger ?','notification avis alerte son sonnerie silence nuit repos déranger prévenir rappel','n2quiet','',1]);return L}}

/* ---------- Toucher un avis ouvre la conversation, seulement si elle est à moi ---------- */
let ntGoN=0;
function ntGo(g){g=String(g||'');ntGoN++;const me=ntGoN,fin=Date.now()+15000;const ty=()=>(ui.view||{}).type;
 /* Le retour depuis la conversation mène à la liste des messages, puis à la page où l'on était */
 const liste=()=>{ui.modal=null;if(!/^dm0?$/.test(ty())){if(ui.view||ui.tab!=='jour'||ui.stack.length)pushNav();ui.view={type:'dm0'}}render();scrollTo(0,0)};
 const avant=()=>{ui.modal=null;if(ty()==='dmc'&&ui.view.cid===g||ty()==='n2dm'&&ui.view.id===g)return;if(!/^(dm0?|dmc|n2dm)$/.test(ty()))liste()};
 const essai=()=>{if(me!==ntGoN)return true;if(dmOn()&&dmS().convs[g]&&!dmNo(g)&&!dmReq(g)){avant();A.dmOpen({dataset:{k:g}});return true}if(gmIds().some(c=>c.id===g)){avant();A.n2dm({dataset:{k:g}});return true}return false};
 if(dmOn()){dmPull(true);gmPull(true)}if(!g||g==='resume'||!dmOn()){liste();return}if(essai())return;liste();
 /* La conversation peut être toute neuve : on la laisse arriver, sauf si la personne est partie ailleurs */
 const t=setInterval(()=>{if(!(ui.view&&/^dm0?$/.test(ui.view.type))||ui.modal||Date.now()>fin||essai())clearInterval(t)},700)}
try{if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const m=e.data||{};if(m.nt==='go')ntGo(m.g);else if(m.nt==='new'&&dmOn()){dmPull(true);gmPull(true);if(ui.view&&ui.view.type==='dmc')dmLoad(ui.view.cid)}})}catch(e){}
{const u=new URL(location.href),g=u.searchParams.get('nt');if(g!==null){u.searchParams.delete('nt');history.replaceState(history.state,'',u.pathname+u.search+u.hash);/* L'application fermée : le compte peut mettre un moment à revenir */const fin=Date.now()+15000,va=()=>{if(dmOn())ntGo(g);else if(Date.now()<fin&&!ui.view&&!ui.modal)setTimeout(va,300)};setTimeout(va,300)}}
