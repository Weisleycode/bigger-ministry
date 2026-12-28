/* ---------- Lire la note d'entretien d'un autre ministre, avec deux accords ----------
   Un ministre demande à la personne suivie, sans savoir si une note existe. Elle dit oui et nomme celui ou celle à qui elle s'est confiée ;
   l'auteur choisit alors une note et une durée. L'un comme l'autre peut refuser, ou reprendre son accord à tout moment.
   L'administrateur n'intervient pas. Le serveur tient la règle (pub/{église}/nlec) : dem, puis oui, puis ok, ou « non ».
   Le texte part fermé pour le demandeur seul : chaque demande a sa propre clé, gardée dans son espace et fermée par la clé de ses notes. */
if(!CSI.lock)CSI.lock=N2I.lock;
let nlD={L:[],on:null,at:0,busy:0,T:{}};
const nlMe=()=>ppIn()?myUid():'moi',nlP=x=>'pub/'+chCode()+'/nlec'+(x?'/'+x:'');
const nlL=()=>ppIn()?nlD.L:(S.nlEx||[]);
const nlNom=u=>u===nlMe()?'Vous':(ppIn()?gmName(u):reNom(u))||'Une personne';
const nlMinL=()=>ppIn()?[...new Set([...((S.acl||{}).mp||[]),...((S.acl||{}).min||[])])]:Object.entries(WHO).filter(([k,w])=>w.eglise===S.profile.eglise&&(w.roles||[]).includes('pasteur')).map(x=>x[0]);
/* Qui peut demander : un ministre, jamais un assistant. Si le serveur ne connaît pas encore ces demandes, on ne les propose pas */
const nlPeut=()=>!isAsst()&&(ppIn()?dmOn()&&nlD.on!==0&&(aclMin()||iAmMp()):miMin());
const nlFini=x=>x.st==='ok'&&x.fin<=Date.now(),nlVif=x=>x.st!=='non'&&!nlFini(x);
async function nlPull(force){if(!dmOn()||nlD.busy||!force&&Date.now()-nlD.at<6e5)return;nlD.busy=1;nlD.at=Date.now();const D=nlD,was=JSON.stringify(D.L);
 try{const me=myUid(),B=await Promise.all(['b','p','a'].map(f=>gmQ('pub/'+chCode(),'nlec',f,'EQUAL',me)));if(D!==nlD)return;const M=new Map();B.flat().forEach(x=>M.set(x.id,x));D.on=1;D.L=[...M.values()].filter(x=>['dem','oui','ok','non'].includes(x.st)).sort((a,b)=>b.at-a.at);nlRange()}
 catch(e){if(dmDenied(e))D.on=0;else D.at=Date.now()-54e4}finally{D.busy=0}
 if(D===nlD&&was!==JSON.stringify(D.L)&&!ui.modal&&!daOccupe())render()}
/* Ce qui est fini s'efface : le texte tout de suite, la trace un mois après, et la clé de la demande */
function nlRange(){for(const x of nlD.L)if((x.st==='non'||nlFini(x))&&!nlD.T['f'+x.id]){nlD.T['f'+x.id]=1;delete nlD.T[x.id];const vieux=Math.max(x.fin||0,x.rat||0,x.at)<Date.now()-2592e6;fsReq('DELETE',nlP(x.id)+'/c/t').catch(()=>{}).then(()=>vieux&&fsReq('DELETE',nlP(x.id))).catch(()=>{})}
 const K=S.nlK||[],G=K.filter(k=>k.at>Date.now()-6e5||nlD.L.some(x=>x.id===k.id&&x.b===myUid()&&nlVif(x)));if(G.length!==K.length){S.nlK=G;save()}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{nlPull()}catch(e){}}}
{const f=A.clOut;A.clOut=function(){nlD={L:[],on:null,at:0,busy:0,T:{}};return f.apply(this,arguments)}}
/* Notes verrouillées : ce qui était ouvert se referme aussi */
{const f=cfRange;cfRange=function(){nlD.T={};return f.apply(this,arguments)}}
{const f=accVide;accVide=async function(c,u){for(const k of ['b','p','a'])try{for(const x of await gmQ('pub/'+c,'nlec',k,'EQUAL',u)){await fsReq('DELETE','pub/'+c+'/nlec/'+x.id+'/c/t').catch(()=>{});await fsReq('DELETE','pub/'+c+'/nlec/'+x.id).catch(()=>{})}}catch(e){}return f.apply(this,arguments)}}
const nlMaj=async(x,o)=>{o={...o,rat:Date.now()};if(ppIn())await fsReq('PATCH',nlP(x.id)+'?'+Object.keys(o).map(k=>'updateMask.fieldPaths='+k).join('&'),gmF(o));Object.assign(x,o);if(!ppIn())save()};

/* ---------- Demander ---------- */
A.nlPage=()=>{ui.modal=null;ui.view={type:'nl'};render();scrollTo(0,0);nlPull(1)};NAV.push('nlPage');
A.nlNew=el=>{const u=el.dataset.u;ui.modal=null;ui.view={type:'nl',u};ui.nlM='';render();scrollTo(0,0)};NAV.push('nlNew');
document.addEventListener('input',e=>{if(e.target.id==='nl_m')ui.nlM=e.target.value});
const nlOuvert=()=>!nzPorte()&&!!nzCle();
function nlDem(u){const n=esc(reNom(u)),deja=nlL().some(x=>x.b===nlMe()&&x.p===u&&nlVif(x));if(deja)return `<section class="cs"><div class="csb">${csNo('Vous avez déjà une demande en cours pour '+n+'.')}${csLn('data-a="nlPage"','Voir mes demandes')}</div></section>`;
 return `<section class="cs"><div class="csb"><p class="cusa"><b>${n}</b> reçoit votre demande et décide. Si c’est oui, la personne qui a écrit la note doit aussi dire oui : elle choisit la note, et pour combien de temps.</p>
 <label class="f" for="nl_m">Pourquoi souhaitez-vous la lire ? (facultatif)</label><textarea id="nl_m" rows="3" maxlength="300" placeholder="Par exemple : pour mieux vous accompagner après notre rencontre.">${esc(ui.nlM||'')}</textarea><p class="prs">N’écrivez rien de confidentiel ici. L’application ne dit pas s’il existe une note.</p></div></section>${nlOuvert()?`<button class="n2btn nv" data-a="nlSend" data-u="${esc(u)}">Lui demander son accord</button>`:`<p class="cusa">Ouvrez d’abord vos notes confidentielles : ce que vous lirez sera fermé avec votre clé, pour vous seul.</p>${nzClos({})}`}`}
A.nlSend=cfUn(async el=>{const p=el.dataset.u,c=nzCle(),mot=(val('nl_m')||'').trim().slice(0,300);if(!c||!p)return;const id=prId();
 if(ppIn()){const kp=await crypto.subtle.generateKey(CGC,true,['deriveBits']),j=await crypto.subtle.exportKey('jwk',kp.privateKey),x=await cfFerme(c.key,cfTe(JSON.stringify(j)),c.k);
  /* La clé d'abord chez soi : une demande acceptée doit toujours pouvoir se lire */
  (S.nlK=S.nlK||[]).push({id,k:c.k,x,at:Date.now()});await nzSync();
  try{const o={b:myUid(),p,a:'',pk:JSON.stringify(await cgJ(kp.publicKey)),mot,st:'dem',at:Date.now(),rat:0,d:'',fin:0};await fsReq('PATCH',nlP(id)+'?currentDocument.exists=false',gmF(o));nlD.L.unshift({id,...o})}
  catch(e){S.nlK=S.nlK.filter(k=>k.id!==id);save();toast(dmDenied(e)?'Le serveur n’a pas accepté cette demande. Rien n’est parti.':'Rien n’est parti. Réessayez dans un moment.');return}}
 else{(S.nlEx=S.nlEx||[]).unshift({id,b:'moi',p,a:'',mot,st:'dem',at:Date.now(),rat:0,d:'',fin:0});save()}
 ui.nlM='';ui.view={type:'nl'};render();scrollTo(0,0);toast('Votre demande est partie')});

/* ---------- La personne suivie répond ---------- */
A.nlA=el=>{ui.nlA=ui.nlA||{};ui.nlA[el.dataset.id]=el.dataset.u;const y=scrollY;render();scrollTo(0,y)};
A.nlPar=el=>{ui.nlPa=ui.nlPa===el.dataset.id?'':el.dataset.id;const y=scrollY;render();scrollTo(0,y)};
A.nlOui=cfUn(async el=>{const x=nlL().find(y=>y.id===el.dataset.id),a=(ui.nlA||{})[el.dataset.id];if(!x)return;if(!a){toast('Choisissez à qui vous vous êtes confié.');return}if(nuMin()&&ui.nlPa!==x.id){toast('Décidez avec un parent, puis cochez la case.');return}await nlMaj(x,{st:'oui',a});render();toast(nlNom(a)+' doit encore dire oui')});
A.nlNon=cfUn(async el=>{const x=nlL().find(y=>y.id===el.dataset.id);if(!x)return;await nlMaj(x,{st:'non'});if(ppIn())nlRange();render();toast('C’est noté. Rien ne sera lu.')});
A.nlOte=cfUn(async el=>{const x=nlL().find(y=>y.id===el.dataset.id);if(!x)return;if(ppIn()){await fsReq('DELETE',nlP(x.id)+'/c/t').catch(()=>{});await fsReq('DELETE',nlP(x.id));nlD.L=nlD.L.filter(y=>y!==x);nlRange()}else{S.nlEx=S.nlEx.filter(y=>y!==x);save()}render();toast('Demande retirée')});

/* ---------- L'auteur choisit la note et la durée ---------- */
const nlNotes=p=>{const n=nmN(nlNom(p));return (S.people||[]).filter(q=>q.uid===p||q.id===p||!q.uid&&nmN(q.name)===n).flatMap(q=>q.conf||[]).filter(c=>c.x||c.text).sort((a,b)=>String(b.date).localeCompare(String(a.date)))};
const NLJ=[[1,'Un jour'],[7,'Une semaine'],[30,'Un mois']];
A.nlC=el=>{ui.nlC={...(ui.nlC||{}),[el.dataset.k]:el.dataset.v};const y=scrollY;render();scrollTo(0,y)};
A.nlOk=cfUn(async el=>{const x=nlL().find(y=>y.id===el.dataset.id),C=ui.nlC||{},n=x&&nlNotes(x.p).find(c=>c.id===C['n'+x.id]),j=+(C['j'+(x||{}).id]||7);if(!x)return;if(!n){toast('Choisissez la note.');return}const t=n.x?cfClair.get(n.x):n.text;if(!t){toast('Cette note ne s’ouvre pas ici.');return}
 if(ppIn()){await fsReq('PATCH',nlP(x.id)+'/c/t',gmF({x:await cgPour(JSON.parse(x.pk),cfTe(JSON.stringify({d:n.date||'',t})),'nlec|'+x.id),at:Date.now()}))}await nlMaj(x,{st:'ok',d:String(n.date||'').slice(0,10),fin:Date.now()+j*864e5});render();toast('Votre accord est donné, pour cette note seulement')});

/* ---------- Le demandeur lit : le texte reste en mémoire, le temps de lire ---------- */
A.nlLit=cfUn(async el=>{const x=nlL().find(y=>y.id===el.dataset.id);if(!x)return;if(!nlOuvert()){ui.nlO=x.id;render();scrollTo(0,0);return}
 if(!ppIn()){nlD.T[x.id]={d:x.d,t:'Le texte de la note paraîtrait ici.'};render();return}
 const k=(S.nlK||[]).find(y=>y.id===x.id),v=k&&cfO.get(k.k);if(!v){toast('La clé de cette demande n’est pas sur cet appareil. Refaites la demande.');return}
 let r;try{r=await fsReq('GET',nlP(x.id)+'/c/t')}catch(e){if(dmDenied(e)){nlPull(1);toast('Cette note n’est plus ouverte.');return}throw e}
 if(!r){toast('La note n’est pas encore arrivée.');return}
 const j=JSON.parse(new TextDecoder().decode(await cfOuvre(v.key,k.x,k.k))),pr=await crypto.subtle.importKey('jwk',j,CGC,false,['deriveBits']);nlD.T[x.id]=JSON.parse(new TextDecoder().decode(await cgDe({privateKey:pr},gmU(r).x,'nlec|'+x.id)));ui.nlO='';render()});
A.nlRef=el=>{delete nlD.T[el.dataset.id];render()};

/* ---------- La page ---------- */
const nlQd=t=>fmtL(dsIso(t).slice(0,10)),nlBt=(a,x,t,c)=>`<button class="${c||''}" data-a="${a}" data-id="${esc(x.id)}">${t}</button>`;
function nlBox(x){const me=nlMe(),b=esc(nlNom(x.b)),p=esc(nlNom(x.p)),a=x.a?esc(nlNom(x.a)):'',mot=x.mot?`<p class="prt">« ${esc(x.mot)} »</p>`:'',fin=nlFini(x),jq=x.fin?'jusqu’au '+nlQd(x.fin):'';
 if(x.b===me){const T0=nlD.T[x.id];return cuBox('J’ai demandé, pour '+nlNom(x.p),'pen',x.st==='ok'&&!fin?'g':'b',(x.st==='ok'&&!fin?(T0?`<p class="prs">Note du ${esc(T0.d?fmtL(T0.d):'')}, écrite par ${a}</p><div class="nltx">${esc(T0.t)}</div><p class="prs">Vous pouvez la relire ${jq}. Gardez pour vous ce que vous lisez.</p>${cfRow(nlBt('nlRef',x,'Refermer','btn2'))}`:`<p class="cusa">${p} et ${a} ont dit oui. Vous pouvez lire une note, ${jq}.</p>${cfRow(nlBt('nlLit',x,'Lire la note'))}`)
   :x.st==='non'?'<p class="cusa">La demande n’a pas abouti. Parlez-en de vive voix si c’est nécessaire.</p>':fin?'<p class="cusa">Le temps de lecture est passé. La note est refermée.</p>':`<p class="cusa">En attente de réponse, depuis le ${nlQd(x.at)}.</p>${mot}`)+`<div class="nlf">${nlBt('nlOte',x,nlVif(x)?'Retirer ma demande':'Effacer cette ligne','btn3')}</div>`)}
 if(x.p===me){const ch=(ui.nlA||{})[x.id],M=nlMinL().filter(u=>u!==x.b&&u!==me&&nlNom(u)!=='Une personne');return cuBox(nlNom(x.b)+(x.st==='dem'?' vous demande votre accord':', une note sur moi'),'lock',x.st==='dem'?'r':'v',x.st==='dem'?`<p class="cusa">${b} aimerait lire une note prise pendant un entretien avec vous. Cette personne ne sait pas si une note existe.</p>${mot}<h3>À qui vous êtes-vous confié ?</h3><div class="gmrx" role="group" aria-label="À qui vous êtes-vous confié ?">${M.map(u=>`<button data-a="nlA" data-id="${esc(x.id)}" data-u="${esc(u)}" class="${ch===u?'on':''}" aria-pressed="${ch===u}">${esc(nlNom(u))}</button>`).join('')||csNo('Aucun autre ministre n’est inscrit dans l’église.')}</div><p class="prs">${ch?esc(nlNom(ch))+' devra dire oui aussi, et choisira une seule note. ':''}Vous pouvez refuser sans donner de raison, et changer d’avis plus tard.</p>${nuMin()?`<label class="row2 nlpa"><input type="checkbox" class="chk" data-a="nlPar" data-id="${esc(x.id)}" ${ui.nlPa===x.id?'checked':''}> J’en ai parlé avec un de mes parents, qui est d’accord</label>`:''}${cfRow(nlBt('nlOui',x,'Je suis d’accord'),nlBt('nlNon',x,'Je refuse','btn3'))}`
   :x.st==='non'?'<p class="cusa">C’est refusé ou arrêté. Rien ne peut être lu.</p>':fin?'<p class="cusa">Le temps de lecture est passé. La note est refermée.</p>':`<p class="cusa">${x.st==='ok'?`${b} peut lire la note du ${esc(x.d?fmtL(x.d):'')}, écrite par ${a}, ${jq}.`:`Vous avez dit oui. ${a} doit encore répondre.`}</p>${cfRow(nlBt('nlNon',x,'Reprendre mon accord','btn3 danger'))}`)}
 const C=ui.nlC||{},j=+(C['j'+x.id]||7);let h;if(x.st==='oui'){if(!nlOuvert())h=`<p class="cusa">${p} est d’accord pour que ${b} lise une de vos notes. Ouvrez d’abord vos notes, en haut de cette page.</p>${mot}${cfRow(nlBt('nlNon',x,'Je ne partage pas','btn3'))}`;else{const N=nlNotes(x.p);if(N.some(c=>c.x&&!cfClair.has(c.x)&&cfO.has(c.k)))cfLis(N);
   h=`<p class="cusa">${p} est d’accord pour que ${b} lise une de vos notes. La décision vous appartient aussi.</p>${mot}${N.length?`<h3>Quelle note ?</h3><div class="prol" role="radiogroup" aria-label="Quelle note">${N.map(c=>{const t=c.x?cfClair.get(c.x):c.text,on=C['n'+x.id]===c.id;return `<button class="prx dpk ${on?'on':''}" role="radio" aria-checked="${on}" data-a="nlC" data-k="n${esc(x.id)}" data-v="${esc(c.id)}"><span><b>${esc(t?t.length>140?t.slice(0,138)+'…':t:'Cette note ne s’ouvre pas ici')}</b><small>${esc(c.date?fmtL(c.date):'')}</small></span><u></u></button>`}).join('')}</div><h3>Pour combien de temps ?</h3><div class="gmrx" role="group">${NLJ.map(([k,l])=>`<button data-a="nlC" data-k="j${esc(x.id)}" data-v="${k}" class="${j===k?'on':''}" aria-pressed="${j===k}">${l}</button>`).join('')}</div><p class="prs">Le texte entier de cette note sera lu, et rien d’autre. Ce qui a été lu ne s’oublie pas : choisissez avec soin.</p>`:csNo('Vous n’avez pas de note confidentielle sur cette personne.')}${cfRow(N.length?nlBt('nlOk',x,'Ouvrir cette note à '+b):'',nlBt('nlNon',x,'Je ne partage pas','btn3'))}`}}
 else h=x.st==='non'?'<p class="cusa">C’est refusé ou arrêté. Rien ne peut être lu.</p>':fin?'<p class="cusa">Le temps de lecture est passé. La note est refermée.</p>':`<p class="cusa">${b} peut lire votre note du ${esc(x.d?fmtL(x.d):'')}, ${jq}.</p>${cfRow(nlBt('nlNon',x,'Reprendre mon accord','btn3 danger'))}`;
 return cuBox('Ma note sur '+nlNom(x.p),'pen',x.st==='oui'?'r':'y',h)}
function vNl(){const u=ui.view.u;if(u){dsTitle('Avec accord','Demander à lire une note',reNom(u));return `<div class="cuw prw nlw">${nlDem(u)}</div>`}
 dsTitle('Avec accord','Notes lues avec accord','la personne et l’auteur décident');const L=nlL().slice().sort((a,b)=>nlVif(b)-nlVif(a)||b.at-a.at);
 const cle=!nlOuvert()&&L.some(x=>x.a===nlMe()&&x.st==='oui'||ui.nlO===x.id&&x.b===nlMe()&&x.st==='ok'&&!nlFini(x));return `<div class="cuw prw nlw">${cle?nzClos({}):''}${L.length?`<div class="cug">${L.map(nlBox).join('')}</div>`:cuVide('Notes lues avec accord','Aucune demande','Une note d’entretien reste à celui qui l’a écrite.')}</div>`}
OU.unshift([/^(demander a lire une note|notes lues avec accord)$/,'lock','night','Ce qui est confié reste confié']);
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='nl'){tabs();document.getElementById('main').innerHTML=vNl();modal();postRender();return}return f.apply(this,arguments)}}
{const f=dsAtt;dsAtt=function(R){const L=[];try{if(ppIn()){const me=myUid();for(const x of nlD.L){if(x.p===me&&x.st==='dem')L.push({t:nlNom(x.b)+' vous demande votre accord',a:'data-a="nlPage"',l:'Lire'});else if(x.a===me&&x.st==='oui')L.push({t:'Votre accord est demandé pour une note',a:'data-a="nlPage"',l:'Voir'});else if(x.b===me&&x.st==='ok'&&!nlFini(x)&&!(S.nlVu||{})[x.id])L.push({t:'Une note vous est ouverte',a:'data-a="nlPage"',l:'Lire'})}}}catch(e){}return [...L,...f(R)]}}
{const f=A.nlLit;A.nlLit=async function(el){const id=el.dataset.id;await f.apply(this,arguments);if(nlD.T[id]){S.nlVu={[id]:1,...Object.fromEntries(Object.entries(S.nlVu||{}).slice(0,20))};save()}}}
REGLES.splice(2,0,['repertoire','Le répertoire et les notes','Le répertoire est commun. Ce qui s’est dit dans un entretien ne l’est pas.',[
 ['Trouver une personne','Carnet du berger, puis « Le répertoire ». Il se trouve aussi dans Mon parcours, « Dans l’église ». On y voit les noms et les services.','Personne n’a besoin de demander à dix personnes pour en trouver une.'],
 ['Mon numéro','Touchez votre photo en haut, puis « Mon numéro ». Vous choisissez : personne, les responsables, tous les ministres, ou toute l’église.','Votre numéro est à vous. Vous le donnez, on ne le prend pas.'],
 ['Qui sont les responsables ?','Le ministre principal, le Père de la vision et le responsable du service Protocole et accueil. Leurs équipes et l’administrateur ne le voient pas.','Ceux qui accueillent et qui veillent peuvent vous joindre.'],
 ['Demander à être rappelé','Quand un numéro n’est pas montré, ce bouton prépare un message privé. La personne répond si elle le souhaite.','On peut joindre quelqu’un sans forcer sa porte.'],
 ['Les notes d’entretien','Chaque ministre a son propre carnet. Aucun autre ministre ne voit ses notes, ni même qu’un entretien a eu lieu.','On se confie quand on sait que cela reste là.'],
 ['Lire la note d’un autre ministre','Dans le répertoire, ouvrez la personne, puis « Demander à lire une note d’entretien ». Il faut deux accords : la personne suivie, puis l’auteur, qui choisit une seule note et une durée d’un mois au plus.','La confidence appartient à celui qui s’est confié.'],
 ['Changer d’avis','La personne suivie et l’auteur peuvent reprendre leur accord à tout moment. L’administrateur n’intervient jamais.','Un oui reste libre.']]]);
