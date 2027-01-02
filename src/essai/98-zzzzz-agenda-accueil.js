/* ============ L'AGENDA GARDE TOUT, L'ACCUEIL MONTRE CE QUI COMPTE MAINTENANT (2 janvier 2027) ============
   Une seule règle décide de ce qui paraît dans « Ma journée », quelle que soit la sorte : aqPh(x).
   - le jour même et la veille, pour tout ;
   - un grand moment auquel la personne participe : aussi un mois avant, puis une semaine avant ;
   - plus tôt encore, si la personne l'a choisi : « Importance et rappel » (S.rapp).
   Une ligne annoncée en avance part dès qu'on l'a ouverte (S.aqVu), ou après trois jours ; celle que la personne a choisie reste jusqu'à ce qu'elle l'ouvre.
   Une tâche urgente passe juste après le prochain rendez-vous.
   Le culte et qui le conduit ont la tuile défilante : pas de deuxième ligne la veille.
   Une nouvelle sorte de chose à faire n'a qu'à entrer dans calItems ou dsAgenda : l'Accueil suit tout seul. */
KINDS.cellule=['Cellule','#3F7D58'];
const AQR=[[0,'La veille et le jour même'],[3,'Aussi 3 jours avant'],[7,'Aussi 1 semaine avant'],[14,'Aussi 2 semaines avant'],[30,'Aussi 1 mois avant'],[60,'Aussi 2 mois avant']];
const aqK=x=>(x.src||(x.rel?'rel':x.ouv?'ouv':x.sui?'sui':'x'))+':'+(x.id||x.rel||x.ouv||x.sui||x.title||'');
const aqEv=e=>({d:e.date,src:'prog',id:e.id,title:e.name,time:e.time});
/* Un événement de l'église me concerne si j'y suis inscrit, si j'y sers ou si je l'ai créé */
function aqMien(e){try{return !!e&&((S.myRegs||[]).some(r=>r.ev===e.id&&r.status!=='annulée')||!!evRole(e)||!e._sh&&!!ME.real)}catch(x){return false}}
const aqSerie=x=>{if(x.rp)return x.rp;if(x.src==='crv'||x.src==='cel')return 'week';const e=x.src==='ev'&&(S.events||[]).find(e=>e.id===x.id),r=e&&e.rec;return r&&r!=='none'&&r!=='year'?r:''};
const aqGrand=x=>x.src==='prog'||!!x.rel||x.kind==='evt'&&!aqSerie(x);
/* '' : rien sur l'Accueil ; 'j' : aujourd'hui ; 'v' : demain ; un nombre : annoncé autant de jours avant */
function aqPh(x){const n=diff(T(),x.d);if(n<0)return '';if(!n)return 'j';if(n===1)return 'v';const c=+(S.rapp||{})[aqK(x)]||0,M=[...(aqGrand(x)?[7,30]:[]),c].filter(m=>m>=n).sort((a,b)=>a-b),m=M[0];if(!m)return '';
 const vu=+(S.aqVu||{})[aqK(x)+'@'+x.d]||0;if(vu&&vu<=m)return '';return m===c||m-n<3?m:''}
/* L'importance, avec les mêmes mots que les tâches et les missions. Pour un rendez-vous ou un événement, c'est le choix de chacun pour soi (S.impo) */
function aqIm(x){if(!x)return '';const v=x.src==='tk'?((S.actions||[]).find(a=>a.id===x.id)||{}).prio:x.src==='en'?(envL().find(y=>y.id===x.id)||{}).pr:(S.impo||{})[aqK(x)];return v==='Important'||v==='Urgent'?v:''}
function aqImMet(k,v){const o=S.impo||(S.impo={});if(v&&v!=='Normal')o[k]=v;else delete o[k];const K=Object.keys(o);if(K.length>300)delete o[K[0]]}
const aqImL=[['Normal','Normale'],['Important','Importante'],['Urgent','Urgente']],aqImW=x=>{const v=aqIm(x);return v?`<span class="imw">${v}</span>`:''};
const aqVuAt=x=>{const p=aqPh(x);return typeof p==='number'?`data-aq="${esc(aqK(x)+'@'+x.d)}" data-aqm="${p}"`:''};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-aq]');if(!b)return;const V=S.aqVu||(S.aqVu={}),t=T();V[b.dataset.aq]=+b.dataset.aqm;Object.keys(V).forEach(k=>{if(k.slice(-10)<t)delete V[k]});save()},true);

/* ---------- Ce qui manquait dans l'agenda ---------- */
/* Ma cellule, chaque semaine ; la rencontre préparée à une autre date prend la place de la plus proche */
function aqCel(a,b){const L=[],t=T();if(!celOuv()||ocCache())return L;const long=diff(a,b)>62;celMes().filter(c=>c.status==='active'&&c.dow!=null&&c.dow!=='').forEach(c=>{const p=c.pr&&c.pr.d>=t?c.pr.d:'',fini=cellLast(c),de=[a,t,c.ne||''].sort().pop(),O=p&&p>=a&&p<=b?[p]:[];
  for(let d=de,n=0;d<=b&&n<400;d=addD(d,1),n++)if(pd(d).getDay()===+c.dow&&d!==fini&&!(p&&Math.abs(diff(d,p))<=3))O.push(d);O.sort();(long?O.slice(0,1):O).forEach(d=>L.push({d,time:c.heure||'',title:c.name,kind:'cellule',id:c.id,src:'cel'}))});return L}
{const f=dsAgenda;dsAgenda=function(a,b){let L=f.apply(this,arguments);try{
 /* Un événement de plusieurs jours est là chaque jour */
 (S.progs||[]).forEach(e=>{if(e.st==='prop'||e.st==='ann'||!e.date||!e.end_date||e.end_date<=e.date||e.end_date<a)return;for(let d=addD(e.date,1),n=2;d<=e.end_date&&d<=b&&n<=31;d=addD(d,1),n++)if(d>=a)L.push({d,time:'',title:e.name+', '+n+'e jour',kind:'evt',id:e.id,src:'prog',su:n})});
 L=L.concat(aqCel(a,b));
 /* La même chose n'y est qu'une fois : l'événement et sa copie dans l'agenda de qui l'a créé, ou deux lignes identiques */
 const P=new Set((S.progs||[]).map(e=>e.id)),V=new Set();L=L.filter(x=>{if(x.src==='ev'){const e=(S.events||[]).find(e=>e.id===x.id);if(e&&e.pg&&P.has(e.pg))return false}const k=[x.d,x.time||'',norm(x.title)].join('|');if(V.has(k))return false;V.add(k);return true})}catch(e){console.warn('agenda',e)}
 return L.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')))}}
{const f=dsAct;dsAct=function(x){const h=f.apply(this,arguments);return aqIm(x)?h+' data-im="1"':h}}
{const f=dsAct;dsAct=function(x){return x&&x.src==='cel'?`data-a="cellOpen" data-id="${esc(x.id)}"`:f.apply(this,arguments)}}

/* ---------- « Ma journée » : trois lignes au plus, et une place gardée pour ce qui approche ---------- */
const aqLa=k=>innerWidth>=1000||!((S.profile.ah||{}).off||[]).includes(k);
const aqTuile=x=>['cu','mod'].includes(x.src)&&innerWidth<1000&&aqLa('une');
const aqDans=n=>n===1?'demain':n>=28?'dans un mois':n===14?'dans deux semaines':n===7?'dans une semaine':n>=56?'dans deux mois':'dans '+n+' jours';
/* La lecture du plan que l'on suit, tant qu'elle n'est pas faite aujourd'hui */
function aqLit(){try{const id=bbMes().find(id=>!S.bplan[id].z);if(!id)return '';const J=bbPlan(id)[6](),i=bbSuit(id,J);if(i>=J.length||Object.values(S.bplan[id].d||{}).includes(T()))return '';return {t:'Lire '+bbDit(J[i]),s:bbPlan(id)[1],id}}catch(e){return ''}}
A.aqLire=el=>{const id=el.dataset.id;pushNav();ui.modal=null;ui.view=null;ui.tab='bible';ui.bT='plans';A.bbS({dataset:{k:'pl:'+id}})};
function aqRow(x,c){const t=T(),n=diff(t,x.d),p=aqPh(x);return {t:x.title,h:`<button class="n2jr ${c||''}" ${dsAct(x)} ${aqVuAt(x)}><em>${n===1?'demain':n>1?esc(fmtS(x.d)):x.time?hm(x.time):'journée'}</em><span>${esc(x.title)}${(s=>s?`<small>${s}</small>`:'')([aqImW(x),...(n>0?[n>1?agUp(aqDans(n)):'',x.time?hm(x.time):'',n>1||csKd(x)==='rappel personnel'?'':csKd(x)].map(esc):[])].filter(Boolean).join(' · '))}</span><u>→</u></button>`}}
function aqL(saut){const t=T(),now=mzT(),J=dsAgenda(t,t).filter(x=>x.src!=='tk'&&!msAttend(x)&&!msDouble(x,t)),K=tkOn(t),F=ui.aqF||{},vif=a=>!a.done||F[a.id],R=a=>({t:a.title,h:tkRow(a)}),past=x=>x.time&&x.time<now;
 const nx=J.find(x=>x.time&&!past(x)),H=[...J.filter(x=>x.time&&!past(x)).map(x=>({k:x.time,...aqRow(x,x===nx?'nx':'')})),...K.filter(a=>vif(a)&&a.h&&a.d===t).map(a=>({k:a.h,...R(a)}))].sort((a,b)=>a.k.localeCompare(b.k));
 const S0=K.filter(a=>vif(a)&&!(a.h&&a.d===t)),li=aqLit(),ur=a=>a.prio==='Urgent'&&!a.done,A0=[...H.slice(0,1),...S0.filter(ur).map(R),...H.slice(1),...J.filter(x=>!x.time).map(x=>aqRow(x)),...S0.filter(a=>a.d&&!ur(a)).map(R),...(li?[{t:li.t,h:`<button class="n2jr" data-a="aqLire" data-id="${esc(li.id)}"><em>à lire</em><span>${esc(li.t.replace(/^Lire /,''))}<small>${esc(li.s)}</small></span><u>→</u></button>`}]:[]),...S0.filter(a=>!a.d&&!ur(a)).map(R)];
 const Z=[...J.filter(past).map(x=>aqRow(x,'ps')),...K.filter(a=>!vif(a)).map(R)];
 const U=new Set(),B=dsAgenda(addD(t,1),addD(t,62)).filter(x=>{const p=aqPh(x),k=aqK(x);if(!p||x.su||msAttend(x)||aqTuile(x)||x.src==='tk'&&(x.rp==='day'||p!=='v')||U.has(k)||(saut||[]).includes(x.title))return false;if(x.src==='prog'&&!aqMien((S.progs||[]).find(e=>e.id===x.id)))return false;U.add(k);return true}).sort((a,b)=>(aqPh(a)==='v')-(aqPh(b)==='v')||a.d.localeCompare(b.d)).map(x=>aqRow(x,'av'));
 return {A:A0,B,Z}}
function aqJour(saut){const {A:X,B,Z}=aqL(saut),a=X.slice(0,Math.max(2,3-B.length)),b=B.slice(0,3-a.length),re=[...X.slice(a.length),...B.slice(b.length)],plus=re.length+Z.length,o=ui.aqO&&plus;
 const V=o?[...X,...B,...Z]:[...a,...b];
 return {h:(V.map(x=>x.h).join('')||`<div class="dsital">${Z.length?'Tout est fait pour aujourd’hui.':'Rien de prévu. Un temps libre est aussi un don.'}</div>`)+(!o&&re.length?`<button class="n2jr aqet" data-a="aqO" aria-expanded="false"><em>et aussi</em><span>${esc(re.map(x=>x.t).join(' · '))}</span></button>`:''),f:plus?`<button class="dslk" data-a="aqO" aria-expanded="${!!o}">${o?'Réduire':'Voir ma journée'}</button>`:''}}
A.aqO=()=>{ui.aqO=!ui.aqO;const y=scrollY;render();scrollTo(0,y)};
/* Une tâche cochée reste sous les yeux, pour pouvoir se reprendre ; elle part quand on quitte l'Accueil */
{const f=A.togAct;A.togAct=function(el){if(!ui.view&&ui.tab==='jour')(ui.aqF=ui.aqF||{})[el.dataset.id]=1;const y=scrollY,r=f.apply(this,arguments);if(!ui.view&&ui.tab==='jour')scrollTo(0,y);return r}}
{const f=render;render=function(){if(ui.view||ui.tab!=='jour')ui.aqF=null;return f.apply(this,arguments)}}

/* ---------- « Importance et rappel » : dans Mon agenda, sous le jour choisi ---------- */
function aqCh(d){const t=T(),V=new Set();return dsAgenda(d||addD(t,4),d||addD(t,62)).filter(x=>{const k=aqK(x);if(diff(t,x.d)<4||x.src==='cu'||x.rp||x.su||V.has(k))return false;V.add(k);return true}).slice(0,d?30:12)}
const aqLien=d=>(!d||diff(T(),d)>=4)&&aqCh(d).length?`<button class="dslk aqrl" data-a="aqR" data-k="${esc(d)}">Importance et rappel</button>`:'';
A.aqR=el=>{ui.modal={type:'aqR',d:el.dataset.k||''};modal()};
A.aqImk=el=>{aqImMet(el.dataset.k,el.dataset.v);save();const s=document.querySelector('#modal .sheet'),y=s?s.scrollTop:0;modal();const z=document.querySelector('#modal .sheet');if(z)z.scrollTop=y;render()};
A.aqRk=el=>{const o=S.rapp||(S.rapp={}),{k,n,d}=el.dataset;if(+n)o[k]=+n;else delete o[k];if(S.aqVu)delete S.aqVu[k+'@'+d];const K=Object.keys(o);if(K.length>300)delete o[K[0]];save();const s=document.querySelector('#modal .sheet'),y=s?s.scrollTop:0;modal();const z=document.querySelector('#modal .sheet');if(z)z.scrollTop=y;render()};
function aqRSh(M){return `<h2 class="n2t">Importance et rappel</h2><p class="prs">Sans rien toucher, votre Accueil l’affiche la veille et le jour même${aqCh(M.d).some(aqGrand)?'. Un grand événement où vous êtes attendu paraît aussi un mois et une semaine avant':''}.</p>${aqCh(M.d).map(x=>{const n=diff(T(),x.d),s=aqSerie(x),c=+(S.rapp||{})[aqK(x)]||0,O=x.src==='tk'?[]:AQR.filter(([j])=>j<n&&(!s||j<(s==='week'?7:28)));
  return `<section class="aqit"><b>${esc(x.title)}</b><small>${esc(agUp(fmtL(x.d)))}${x.time?' · '+hm(x.time):''}</small>${x.src==='tk'?`<div class="gmrx"><button data-a="tkOpen" data-id="${esc(x.id)}">Choisir dans la tâche</button></div>`:`${x.src==='en'?'':`<div class="gmrx aqim" role="group" aria-label="Importance">${aqImL.map(([v,l])=>`<button class="${(aqIm(x)||'Normal')===v?'on':''}" aria-pressed="${(aqIm(x)||'Normal')===v}" data-a="aqImk" data-k="${esc(aqK(x))}" data-v="${v}">${l}</button>`).join('')}</div><small>Me le rappeler</small>`}<div class="gmrx" role="group" aria-label="${esc(x.title)}">${O.map(([j,l])=>`<button class="${c===j?'on':''}" aria-pressed="${c===j}" data-a="aqRk" data-k="${esc(aqK(x))}" data-d="${esc(x.d)}" data-n="${j}">${j?agUp(l.replace('Aussi ','')):'Comme d’habitude'}</button>`).join('')}</div>`}</section>`}).join('')}<p class="tkn">Le rappel s’affiche sur votre Accueil. Le téléphone ne sonne pas.</p>`}
{const f=modal0;modal0=function(){const M=ui.modal;if(M&&M.type==='aqR'){document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="Importance et rappel"><span class="n2grip"></span>${aqRSh(M)}<button class="n2btn nv" data-a="close">Terminé</button></div></div>`;return}
 const r=f.apply(this,arguments);if(M&&M.type==='calAdd'&&M.mod){const s=document.getElementById('ca_rp');if(s&&!s.dataset.v){s.dataset.v=1;s.value=(S.rapp||{})['ev:'+M.mod]||'';const i=document.getElementById('ca_im');if(i)i.value=(S.impo||{})['ev:'+M.mod]||'Normal'}}return r}}
/* Ce qu'on vient d'écrire dans l'agenda prend aussitôt le rappel choisi */
{const f=A.calSave;A.calSave=function(){const M=ui.modal||{},n=+val('ca_rp')||0,im=val('ca_im'),I=new Set([...(S.events||[]),...(S.rdv||[])].map(x=>x.id)),la=!!document.getElementById('ca_rp'),r=f.apply(this,arguments);if(!la||ui.modal&&ui.modal.type==='calAdd')return r;const e=M.mod?{id:M.mod}:(S.events||[]).find(x=>!I.has(x.id)),d=!e&&(S.rdv||[]).find(x=>!I.has(x.id)),k=e?'ev:'+e.id:d?'rdv:'+d.id:'';if(k){const o=S.rapp||(S.rapp={});if(n)o[k]=n;else delete o[k];aqImMet(k,im);save()}return r}}
{const i=REGLES.findIndex(x=>x[0]==='coursdates');REGLES.splice(i<0?1:i,0,['agenda','Mon agenda et mon Accueil','L’agenda garde tout. L’Accueil montre ce qui compte maintenant.',[
 ['Tout entre seul dans l’agenda','Un cours suivi, un rendez-vous accepté, un service accepté, une cellule, un culte, un événement, une tâche datée. Si c’est changé ou annulé, l’agenda suit.','On dit oui une fois. Rien à recopier.'],
 ['Sur l’Accueil, au bon moment','Le jour même et la veille. Un grand événement où vous êtes attendu s’annonce aussi un mois avant, puis une semaine avant. Les autres événements de l’église passent dans la grande case la dernière semaine.','Ce qui aura lieu dans cinq mois ne prend pas la place d’aujourd’hui.'],
 ['Trois lignes au plus','Les plus proches d’abord, et une place gardée pour ce qui approche. « Voir ma journée » montre le reste.','On sait quoi faire en un regard, et rien ne se perd.'],
 ['Importance et rappel','Planning › Mon agenda : touchez le jour, puis « Importance et rappel ». La ligne reste jusqu’à ce que vous l’ouvriez. Le téléphone ne sonne pas.','Certaines choses se préparent.'],
 ['Important','Choisissez l’importance en écrivant un rendez-vous, un événement ou une tâche, ou plus tard sous son jour dans Mon agenda. Son heure ou sa date passe en doré, avec le mot « Important » ou « Urgent ».','On voit d’abord ce qui compte. Si tout était doré, plus rien ne ressortirait.'],
 ['Une tâche qui revient','Dans une tâche, choisissez chaque jour, chaque semaine ou chaque mois, et une fin si vous voulez. Une fois faite, elle laisse la place jusqu’à la prochaine fois.','Une habitude s’écrit une seule fois. Un jour manqué n’est pas un retard.'],
 ['Une tâche pas encore faite','Elle reste sur l’Accueil. Touchez-la pour la reporter.','Rien ne disparaît sans vous.']]])}
