/* ==========================================================================
   Le culte (27 déc. 2026) : une page par culte, préparée une fois, où chacun ne voit que ce qui le concerne.
   Une ligne = une information + « Pour qui ? ». Sur le serveur, une ligne destinée à plusieurs publics est écrite
   une fois par public (pub/{c}/cul/{groupe}_{zone}) : le serveur ne donne à chacun que les copies qui le concernent.
   z : all (toute l'église) · att (attend l'accord) · min (ministres) · s_{service} · u_{personne}.
   pv = 1 : un mot privé, lu par la personne et par l'auteur, par personne d'autre.
   « Un rappel pour moi » ne part jamais : il reste dans l'espace de la personne (S.cuMoi).
   ========================================================================== */
const CUT=[['ligne','Un moment du culte','ce qui se passe, et quand','star','y'],['com','Un communiqué','une parole à transmettre','msg','b'],['doc','Un fichier','un lien vers un document','file','g'],['moi','Un rappel pour moi','je serai seul(e) à le lire','lock','v']];
var cuD={L:{},at:{},ok:null,busy:0,inv:[],pub:undefined};
const cuReal=()=>ppIn();
const cuMe=()=>cuReal()?myUid():(WHOK||'moi');
const cuSv=()=>mySvc().filter(x=>DEPTS[x.k]);
const cuIsLead=k=>cuSv().some(x=>x.k===k&&x.l!=='equipe');
const cuMp=()=>cuReal()?iAmMp()||aclHas('mp'):ui.role==='pasteur'&&(!ME||!/(^|[^a-z])ministre, /.test(String(ME.label||''))&&!/co-past/i.test(String(ME.label||'')));
const cuLead=()=>cuMp()||cuIsLead('conduite');
const cuMin=()=>cuReal()?aclMin()||cuMp():ui.role==='pasteur'||!!(ME&&(ME.roles||[]).includes('pasteur'));
/* Les ministres que j'assiste, avec le droit de préparer leur culte (rempli par la page des assistants) */
let cuAide=()=>[];
/* Au nom de qui j'écris */
const cuFrs=()=>[...(cuMin()?[{fr:'min',l:cuMp()?'Ministre principal':'Ministre'}]:[]),...cuSv().filter(x=>x.l!=='equipe').map(x=>({fr:'s_'+x.k,l:cuSvN(x.k)})),...cuAide().map(x=>({fr:'d_'+x.u,l:'Pour '+x.n}))];
const cuSvN=k=>n2DeptN(k)||DEPTS[k]||'Un service';
const cuFrN=l=>l.fr==='min'?'':l.fr.slice(0,2)==='s_'?cuSvN(l.fr.slice(2)):'';
const cuZN=(z,n)=>z==='all'?'Toute l’église':z==='att'?'Toute l’église, après accord':z==='min'?'Les ministres':z.slice(0,2)==='s_'?cuSvN(z.slice(2)):n||'Une personne';
const cuP=x=>'pub/'+chCode()+'/cul'+(x?'/'+x:'');
const cuId=()=>[...crypto.getRandomValues(new Uint8Array(9))].map(x=>(x%36).toString(36)).join('')+Date.now().toString(36);
const cuZs=()=>['all','u_'+cuMe(),...(cuMin()?['min']:[]),...cuSv().map(x=>'s_'+x.k)].slice(0,28);

/* ---------- Quel culte ---------- */
function cuList(){const t=T();let L=[];try{L=calItems(t,addD(t,42)).filter(x=>x.kind==='culte').map(x=>({d:x.d,h:x.time||'',t:x.title||''}))}catch(e){}
 L=L.filter((x,i,a)=>a.findIndex(y=>y.d===x.d)===i);const s=nextSunday();if(!L.some(x=>x.d<=s))L.unshift({d:s,h:'',t:''});return L.sort((a,b)=>a.d.localeCompare(b.d))}
const cuOf=d=>cuList().find(x=>x.d===d)||{d,h:'',t:''};
const cuNext=()=>cuList()[0];
const cuDN=d=>d===T()?'Aujourd’hui':d===addD(T(),1)?'Demain':agUp(fmtL(d));
const cuTi=c=>{const s=S.sermons.find(x=>x.date===c.d&&x.title);return c.t&&!/^culte( du dimanche| de louange.*)?$/i.test(c.t.trim())?c.t:s&&cuMin()?s.title:c.t||'Le culte du dimanche'};
const cuHM=h=>/^\d\d:\d\d$/.test(h||'')?hm(h):'';

/* ---------- Lire ---------- */
const cuZS=(v,n)=>String(v==null?'':v).slice(0,n);
const cuUrl=u=>{try{const x=new URL(String(u));return x.protocol==='https:'?x.href:''}catch(e){return ''}};
function cuSafe(j){j=j&&typeof j==='object'?j:{};return {g:cuZS(j.g,40),ty:['ligne','com','doc','surp','mod'].includes(j.ty)?j.ty:'ligne',q:cuZS(j.q,1200),h:/^\d\d:\d\d$/.test(j.h)?j.h:'',ch:j.ch?1:0,su:j.su?1:0,url:cuUrl(j.url),n:cuZS(j.n,120),pn:cuZS(j.pn,120),ref:cuZS(j.ref,40)}}
function cuFrom(d){const o=gmU(d);let j={};try{j=JSON.parse(o.json||'{}')}catch(e){}return {id:decodeURIComponent(d.name.split('/').pop()),uid:o.uid,at:+o.at||0,d:o.d,z:String(o.z||''),pv:+o.pv||0,fr:String(o.fr||''),...cuSafe(j)}}
async function cuPull(d,force){if(!cuReal()||!dmOn()||cuD.busy||!force&&Date.now()-(cuD.at[d]||0)<90000)return;cuD.busy=1;cuD.at[d]=Date.now();const was=JSON.stringify(cuD.L[d]||0),me=myUid();
 const eq=(f,v,op)=>({fieldFilter:{field:{fieldPath:f},op:op||'EQUAL',value:Array.isArray(v)?{arrayValue:{values:v.map(s=>({stringValue:s}))}}:typeof v==='number'?{integerValue:String(v)}:{stringValue:v}}});
 const Q=(...F)=>fsReq('POST','pub/'+chCode()+':runQuery',{structuredQuery:{from:[{collectionId:'cul'}],where:{compositeFilter:{op:'AND',filters:[eq('d',d),...F]}},limit:400}}).then(j=>(Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>cuFrom(x.document)));
 try{const R=await Promise.all([Q(eq('uid',me)),...(cuLead()?[Q(eq('pv',0)),Q(eq('z','u_'+me))]:[Q(eq('z',cuZs(),'IN'))])]);const M={};R.flat().forEach(x=>{M[x.id]={...x,n:x.uid===me?x.n:quNom(x.uid,x.n)}});cuD.ok=1;cuD.L[d]=Object.values(M);
  /* Le dimanche matin, la page s'ouvre même sans connexion */
  try{localStorage.setItem('bm-cul-'+chCode()+'-'+me,JSON.stringify({d,L:cuD.L[d]}))}catch(e){}}
 catch(e){if(dmDenied(e))cuD.ok=0}finally{cuD.busy=0}
 if(was!==JSON.stringify(cuD.L[d]||0)){const a=document.activeElement;if(!ui.modal&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))render()}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(cuReal()&&!cpageParam())cuPull(ui.view&&ui.view.type==='culte'&&ui.view.d||cuNext().d)}catch(e){}}}
{const f=A.clOut;A.clOut=function(){try{localStorage.removeItem('bm-cul-'+chCode()+'-'+myUid())}catch(e){}cuD={L:{},at:{},ok:null,busy:0,inv:[],pub:undefined};ui.cuN=null;return f.apply(this,arguments)}}
/* Une copie est-elle pour moi ? Le serveur a déjà choisi ; ceci sert aux exemples et à ranger dans le bon onglet. */
const cuSee=x=>x.uid===cuMe()||x.z==='u_'+cuMe()||!x.pv&&cuLead()||cuZs().includes(x.z);
function cuLs(d){let L;if(cuReal()){L=cuD.L[d];if(!L){try{const o=JSON.parse(localStorage.getItem('bm-cul-'+chCode()+'-'+myUid())||'null');if(o&&o.d===d)L=cuD.L[d]=o.L}catch(e){}}L=L||[]}else L=cuDemo(d);L=L.filter(cuSee);
 /* Qui connaît la surprise ne voit pas « Un moment surprise » en double */
 return L.filter(x=>x.ty!=='surp'||cuLead()&&x.z==='att'||!L.some(y=>y.g===x.g&&y.ty!=='surp')).sort((a,b)=>(a.h||'99').localeCompare(b.h||'99')||a.at-b.at)}
const cuMoi=d=>(S.cuMoi||[]).filter(x=>x.d===d).sort((a,b)=>(a.h||'99').localeCompare(b.h||'99'));

/* ---------- Les exemples : le culte de Noël, avec des personnes inventées ---------- */
function cuDemo(d){if(d!==cuNext().d)return ((S.cuDx||{}).L||[]).filter(x=>x.d===d);const X=S.cuDx||(S.cuDx={});if(X.d!==d){X.d=d;let i=0;const at=Date.now()-864e5;const l=(h,q,z,fr,n,o={})=>z.map(z=>({id:'dx'+(o.g||i)+'_'+z,g:'dx'+(o.g||i),uid:'demo',at:at+i,d,z,pv:0,fr,ty:'ligne',q,h,n,ch:0,su:0,url:'',pn:'',ref:'',...o,...(o.g?{g:'dx'+o.g}:{})})).concat((i++,[]));
  X.L=[...l('08:00','Arrivée des équipes, puis prière ensemble à 8 h 10',['s_chant','s_accueil','s_media','s_logistique','s_ecodim','s_comm','s_restauration','s_conduite'],'s_conduite','Frère Éloi'),
   ...l('08:00','Habillage de la chorale en salle 3',['s_chant'],'s_chant','Marc'),...l('08:00','Des chaises en plus, et les cadeaux rangés en salle 2',['s_logistique'],'s_logistique','Apôtre Simon'),
   ...l('08:15','Annoncer le direct sur les pages de l’église',['s_comm'],'s_comm','Évangéliste Camille'),...l('08:30','Accueil et installation',['all'],'s_conduite','Frère Éloi'),
   ...l('08:45','Accueillir nos trois invités à la porte B, rangs 1 et 2 réservés',['s_accueil'],'s_accueil','Prophète Barnabé'),...l('08:45','Essai du son avec notre chantre invité',['s_chant','s_media'],'s_media','Sœur Inès'),
   ...l('09:05','Le nouveau chant de Noël',['all'],'s_chant','Marc'),
   ...l('09:30','Les enfants chantent leur chant préparé en secret. Prévoir quatre micros.',['s_ecodim','s_chant','s_media'],'s_ecodim','Diaconesse Apolline',{su:1,g:'enf'}),...l('09:30','Un moment surprise',['all'],'s_ecodim','',{ty:'surp',g:'enf'}),
   ...l('09:50','Prédication de Prophète Barnabé',['all'],'s_conduite','Frère Éloi'),...l('09:50','Vous prêchez vingt minutes. Un minuteur sera visible devant vous.',['u_prophete-barnabe'],'s_conduite','Frère Éloi',{pn:'Prophète Barnabé'}),
   ...l('10:30','Message de notre pasteur invité',['all'],'s_conduite','Frère Éloi'),...l('10:30','Faire défiler son aide-mémoire, à son rythme',['s_media'],'s_media','Sœur Inès'),
   ...l('11:15','Ancien Jérôme distribue les cadeaux, le protocole l’aide',['s_accueil','s_logistique'],'s_conduite','Frère Éloi',{su:1,g:'cad'}),...l('11:15','Une surprise pour tous',['all'],'s_conduite','',{ty:'surp',g:'cad'}),
   ...l('','Nos invités sont deux pasteurs amis et un chantre. Saluez-les et accompagnez-les.',['min'],'min','Pasteur Matthias'),
   ...l('11:28','Le repas de Noël des familles : inscrivez-vous à la sortie.',['all'],'min','Pasteur Matthias',{ty:'com',ch:1}),
   ...l('11:30','Collation pour tous',['all'],'s_restauration','Docteur Colette'),...l('11:30','Le protocole aide à servir',['s_restauration','s_accueil'],'s_restauration','Docteur Colette'),
   ...l('10:55','Témoignage d’une famille, cinq minutes',['att'],'s_accueil','Prophète Barnabé'),
   ...l('','Partitions du nouveau chant',['s_chant'],'s_chant','Marc',{ty:'doc',url:'https://example.com/partitions'}),...l('','Paroles des chants',['all'],'s_chant','Marc',{ty:'doc',url:'https://example.com/paroles'}),
   ...l('','Plan de placement des invités',['s_accueil'],'s_accueil','Prophète Barnabé',{ty:'doc',url:'https://example.com/plan'})]}
 return X.L}
/* Le déroulé validé (page Conducteur) */
const cuDer=d=>{const c=(S.conducteurs||{})[d];if(cuReal())return c&&c.length&&(condOk(d)||canCond())?condText(d):[];return cuDemo(d).length?[]:condText(d)};

/* ---------- La page ---------- */
A.culte=el=>{const k=el&&el.dataset||{};ui.modal=null;const d=/^\d{4}-\d\d-\d\d$/.test(k.d||'')?k.d:cuNext().d;ui.view={type:'culte',d,t:k.t||'prog'};render();scrollTo(0,0);cuPull(d,true)};
A.cuTab=el=>{ui.view={...ui.view,t:el.dataset.k};render()};
A.cuGo=el=>{const L=cuList().map(x=>x.d),i=L.indexOf(ui.view.d),d=L[i+ +el.dataset.k];if(d){ui.view={...ui.view,d};render();cuPull(d)}};NAV.push('culte');
const cuEqs=()=>cuLead()?Object.keys(DEPTS):cuSv().map(x=>x.k);
/* Ce qui est « ma mission » : ce qui m'est adressé, et mes rappels */
const cuMis=(d,L)=>L.filter(x=>x.z==='u_'+cuMe()&&x.ty!=='doc');
function cuTabs(d,L){const R=[['prog','Programme']];if(cuMis(d,L).length||cuMoi(d).length||cuSv().length||cuMin()||moderOf(d).names.some(n=>norm(n)===norm(meFull())))R.push(['mis','Ma mission',cuMis(d,L).some(x=>x.ty==='mod')]);if(cuLead()||cuSv().length)R.push(['eq',cuLead()||cuSv().length>1?'Équipes':'Mon équipe']);if(cuMin()||cuLead())R.push(['min','Ministres']);R.push(['fic','Fichiers']);return R}
const cuWait=L=>cuLead()?L.filter(x=>x.z==='att'):[];
/* Une ligne : l'heure, le texte, qui l'a écrite */
function cuRow(x,o={}){const me=x.uid===cuMe(),who=[x.n,cuFrN(x)].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', ');const sp=x.ty==='surp';
 return `<div class="cul ${sp?'cusp':''}"><time>${cuHM(x.h)||''}</time><div><p>${x.ty==='com'?'<em>Communiqué</em> ':''}${esc(x.q)}</p>${x.su&&!sp?'<small class="cusu">Gardez la surprise : les autres verront seulement « Un moment surprise ».</small>':''}${o.pour?`<small>Pour ${esc(o.pour)}</small>`:''}${x.ch?'<small>À lire en chaire</small>':''}${x.pv?'<small>Entre vous deux seulement</small>':''}${who&&!sp&&!o.no?`<small>${esc(me?'Écrit par vous':who)}</small>`:''}</div>${me&&x.g&&x.ty!=='mod'&&!sp?`<button class="cued" data-a="cuEd" data-id="${esc(x.g)}" aria-label="Modifier : ${esc(x.q.slice(0,60))}">${N2(ERI.pen,19)}</button>`:''}</div>`}
/* Une ligne envoyée à plusieurs publics ne s'affiche qu'une fois */
function cuUne(L){const M=new Map();L.forEach(x=>{const k=x.g+(x.ty==='surp'?'s':'');if(M.has(k))M.get(k).zs.push(x);else M.set(k,{...x,zs:[x]})});return [...M.values()]}
const cuPour=x=>x.zs.map(z=>cuZN(z.z,z.pn)).join(', ');
const cuBox=(t,i,k,b,f)=>csC({c:'cubx',t,i,k,b,f});
function cuProg(d,L){/* Qui connaît la surprise lit la vraie ligne, à la même place */
 const vus=L.filter(x=>x.ty!=='surp'&&x.su).filter((x,i,a)=>a.findIndex(y=>y.g===x.g)===i),P=[...L.filter(x=>x.z==='all'&&x.ty!=='doc'),...vus],D=cuDer(d).map(([h,m])=>({h,q:m.title,n:m.who||'',fr:'min',ty:'ligne',id:m.id,der:1}));const X=[...D,...P].sort((a,b)=>(a.h||'99').localeCompare(b.h||'99'));
 if(!X.length)return cuVide('Le programme','Il arrivera ici','Dès que le ministre principal l’aura validé.');
 return `<section class="cs cubx cupr">${X.map(x=>x.der?`<div class="cul"><time>${cuHM(x.h)}</time><div><p>${esc(x.q)}</p>${x.n?`<small>${esc(x.n)}</small>`:''}</div></div>`:cuRow(x)).join('')}</section>`}
const cuVide=(a,b,c)=>prPic('hall',a,b,c);
function cuMisT(d,L){const M=cuMis(d,L),O=cuMoi(d),mod=M.filter(x=>x.ty==='mod'),R=M.filter(x=>x.ty!=='mod'),md=moderOf(d).names.some(n=>norm(n)===norm(meFull()));let h='';
 if(mod.length)h+=cuBox('On vous demande une modification','pen','r',mod.map(x=>{const o=L.find(y=>y.g===x.ref);return `<div class="cumo"><p>${esc(x.q)}</p><small>${esc(x.n)}${o?`, à propos de « ${esc(o.q.slice(0,90))} »`:''}</small>${o?`<button class="n2pl nv" data-a="cuEd" data-id="${esc(o.g)}">Modifier ma ligne</button>`:''}</div>`}).join(''));
 if(R.length||md)h+=cuBox('Pour vous','star','y',(md?`<div class="cul"><time></time><div><p>Vous conduisez ce culte</p><small>Le déroulé est dans la page Conducteur.</small></div></div>`:'')+R.map(x=>cuRow(x)).join(''));
 h+=cuBox('Mes rappels','lock','v',O.map(x=>`<div class="cul"><time>${cuHM(x.h)}</time><div><p>${esc(x.q)}</p></div><button class="cued" data-a="cuMoiX" data-id="${esc(x.id)}" aria-label="Effacer ce rappel">${N2('<path d="M6 6l12 12M18 6L6 18"/>',19)}</button></div>`).join('')||csNo('Une clé à prendre, une partition à imprimer… Vous seul(e) les lisez.'),`<button class="dslk" data-a="cuNew" data-k="moi">Ajouter un rappel →</button>`);
 return `<div class="cug">${h}</div>`}
function cuEqT(d,L){const E=cuEqs().map(k=>[k,L.filter(x=>x.z==='s_'+k&&x.ty!=='doc')]);const F=E.filter(x=>x[1].length);if(!F.length)return cuVide('Les équipes','Rien d’écrit pour le moment',cuFrs().length?'Écrivez ce que votre équipe doit savoir.':'Votre responsable écrira ici ce qu’il faut savoir.');
 return `<div class="cug">${F.map(([k,X])=>cuBox(cuSvN(k),'who','g',X.map(x=>cuRow(x)).join(''))).join('')}</div>`}
function cuMinT(d,L){const X=L.filter(x=>x.z==='min'&&x.ty!=='doc'),I=cuInvs(d);return `<div class="cug">${X.length?cuBox('Entre ministres','who','b',X.map(x=>cuRow(x)).join('')):cuBox('Entre ministres','who','b',csNo('Rien d’écrit pour les ministres.'))}${cuFrs().length?cuBox('Nos invités','hand','y',I.map(x=>csLn(`data-a="cuInvO" data-id="${esc(x.id)}"`,x.n,x.q||'sa page est prête')).join('')||csNo('Un prédicateur, un chantre : chacun reçoit une page avec son heure, sa part et la personne à appeler.'),`<button class="dslk" data-a="cuInv">Inviter un intervenant →</button>`):''}</div>`}
function cuFicT(d,L){const F=cuUne(L.filter(x=>x.ty==='doc'&&x.url));if(!F.length)return cuVide('Les fichiers','Aucun fichier pour vous','Paroles, partitions, plans : ils arriveront ici.');
 return `<div class="cug">${F.map(x=>`<section class="cs cubx cufi"><i class="ouic b">${N2(ERI.file,22)}</i><div><b>${esc(x.q)}</b><small>${esc(cuPour(x))}</small></div><a class="n2pl nv" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Ouvrir</a>${x.uid===cuMe()?`<button class="cued" data-a="cuEd" data-id="${esc(x.g)}" aria-label="Modifier ce fichier">${N2(ERI.pen,19)}</button>`:''}</section>`).join('')}</div>`}
function cuAttT(W){return `<section class="cs cubx cuat"><div class="csh"><i class="y">${N2(ERI.eye,20)}</i><b>À valider avant d’entrer au programme</b></div>${W.map(x=>`<div class="cuva">${cuRow(x)}<div class="cubt">${x.uid===cuMe()?'':`<button class="dslk" data-a="cuMod" data-id="${esc(x.id)}">Demander une modification</button>`}<button class="n2pl nv" data-a="cuOk" data-id="${esc(x.id)}">Valider</button></div></div>`).join('')}</section>`}
function vCulte(){const v=ui.view,d=v.d,c=cuOf(d),L=cuLs(d),B=cuTabs(d,L);if(!B.some(x=>x[0]===v.t))v.t='prog';const Ds=cuList().map(x=>x.d),i=Ds.indexOf(d);dsTitle('Planning','Le culte','ce qui vous concerne, au même endroit');
 const W=cuWait(L),mi=cuMis(d,L).filter(x=>x.ty!=='mod')[0],me=L.some(x=>x.uid===cuMe()&&x.z==='att');const s=mi?(mi.h?cuHM(mi.h)+', ':'')+mi.q:agUp(fmtL(d));
 const hero=erHero(dsGr('culte','dawn'),mi?'Votre mission':c.h?'À '+hm(c.h):'Ensemble',cuTi(c),s.length>110?s.slice(0,108)+'…':s,mi?'data-a="cuTab" data-k="mis"':'',mi?1:0);
 const nv=Ds.length>1?`<div class="agn cunv"><button class="agb" data-a="cuGo" data-k="-1" aria-label="Culte d’avant" ${i<1?'disabled':''}>${N2('<path d="M15 5l-7 7 7 7"/>',20)}</button><b aria-live="polite">${esc(cuDN(d))}</b><button class="agb" data-a="cuGo" data-k="1" aria-label="Culte d’après" ${i<0||i>=Ds.length-1?'disabled':''}>${N2('<path d="M9 5l7 7-7 7"/>',20)}</button></div>`:'';
 const wr=cuFrs().length?`<button class="n2btn nv cuwr" data-a="cuNew">Écrire une ligne</button>`:'';
 return `<div class="n2full prw cuw" data-keep="1"><div class="n2tabs prtb" role="tablist">${B.map(([k,l,q])=>`<button role="tab" aria-selected="${k===v.t}" class="${k===v.t?'on':''}" data-a="cuTab" data-k="${k}">${l}${q?'<i class="n2d2"></i>':''}</button>`).join('')}</div>${nv}<div class="cuhe">${hero}</div>${cuReal()&&cuD.ok===0?csNo('Les lignes du culte s’ouvriront bientôt.'):''}${v.t==='prog'&&W.length?cuAttT(W):''}${v.t==='prog'&&me&&!cuLead()?'<p class="prs cuno">Votre ligne attend l’accord du ministre principal.</p>':''}${{prog:cuProg,mis:cuMisT,eq:cuEqT,min:cuMinT,fic:cuFicT}[v.t](d,L)}${wr}${canCond()&&v.t==='prog'?`<button class="n2btn ol cuwr" data-a="condGo2" data-k="${esc(d)}">Ouvrir le conducteur</button>`:''}</div>`}
/* Valider : la ligne entre au programme, mot pour mot */
A.cuOk=async el=>{const x=cuLs(ui.view.d).find(y=>y.id===el.dataset.id);if(!x||!cuLead())return;if(cuReal())try{await fsReq('PATCH',cuP(x.id)+'?updateMask.fieldPaths=z&updateMask.fieldPaths=ok&currentDocument.exists=true',gmF({z:'all',ok:myUid()}))}catch(e){toast(dmDenied(e)?'Le serveur a refusé : seul le ministre principal, ou la conduite du culte, valide.':'Pas validé : vérifiez Internet.');return}x.z='all';save();const y=scrollY;render();scrollTo(0,y);toast('C’est au programme, pour toute l’église.')};
A.cuMod=el=>{const x=cuLs(ui.view.d).find(y=>y.id===el.dataset.id);if(x){ui.modal={type:'cuMod',x};modal()}};
A.cuModOk=async()=>{const x=ui.modal.x,w=val('cu_m').trim();formClr();if(w.length<3){formErr('Dites ce qu’il faudrait changer.','#cu_m');return}const l={id:cuId()+'_m',g:cuId(),d:x.d,z:'u_'+x.uid,pv:1,fr:cuMin()?'min':'s_conduite',ty:'mod',q:w,h:'',n:cuReal()?dmMe():meFull(),ref:x.g,pn:x.n};if(!await cuPut([l]))return;ui.modal=null;render();toast('Demandé à '+x.n+', en privé.')};
A.cuMoiX=el=>{S.cuMoi=(S.cuMoi||[]).filter(x=>x.id!==el.dataset.id);save();render();toast('Rappel effacé.')};

/* ---------- Écrire ---------- */
const cuN=()=>ui.cuN||(ui.cuN={ty:'ligne',zs:[],q:'',h:'',url:'',su:0,ch:0,pv:0,fr:(cuFrs()[0]||{}).fr||''});
A.cuNew=el=>{const k=el&&el.dataset.k;ui.cuN=null;const N=cuN();N.d=(ui.view||{}).d||cuNext().d;if(k==='moi'||!cuFrs().length)N.ty='moi';ui.view={type:'culn',d:N.d};render();scrollTo(0,0)};NAV.push('cuNew');
/* Reprendre une ligne déjà écrite, avec tous ses publics */
A.cuEd=el=>{const L=cuLs(ui.view.d).filter(x=>x.g===el.dataset.id&&x.uid===cuMe()),F=L.filter(x=>x.ty!=='surp'),x=F[0];if(!x)return;const p=F.find(y=>y.z.slice(0,2)==='u_');ui.cuN={g:x.g,d:x.d,ty:x.ty,q:x.q,h:x.h,url:x.url,ch:x.ch,su:x.su,fr:x.fr,pv:p?p.pv:0,zs:F.map(y=>y.z==='att'||y.z==='all'?'tous':y.z),pu:p?p.z.slice(2):'',pn:p?p.pn:'',old:L.map(y=>y.id)};ui.view={type:'culn',d:x.d};render();scrollTo(0,0)};NAV.push('cuEd');
const cuKeep=()=>{const N=cuN();[['cu_q','q'],['cu_h','h'],['cu_u','url']].forEach(([i,k])=>{const e=document.getElementById(i);if(e)N[k]=e.value})};
const cuRe=()=>{const y=scrollY;render();scrollTo(0,y)};
A.cuTy=el=>{cuKeep();cuN().ty=el.dataset.k;cuRe()};
A.cuFr=el=>{cuKeep();cuN().fr=el.dataset.k;cuRe()};
A.cuZ=el=>{cuKeep();const N=cuN(),k=el.dataset.k;if(k==='pers'){N.p=!N.p;if(!N.p){N.zs=N.zs.filter(z=>z.slice(0,2)!=='u_');N.pu='';N.pn='';N.pv=0}}else if(k==='aut'){N.a=!N.a;if(!N.a){const own=cuOwn();N.zs=N.zs.filter(z=>z.slice(0,2)!=='s_'||z===own)}}else{const i=N.zs.indexOf(k);if(i>=0)N.zs.splice(i,1);else N.zs.push(k)}if(N.zs.includes('tous'))N.su=0;cuRe();if(k==='pers'&&N.p){const q=document.getElementById('cu_p');if(q)q.focus()}};
A.cuPu=el=>{cuKeep();const N=cuN();N.zs=N.zs.filter(z=>z.slice(0,2)!=='u_');N.zs.push('u_'+el.dataset.k);N.pu=el.dataset.k;N.pn=el.dataset.n;cuRe()};
A.cuPu0=()=>{cuKeep();const N=cuN();N.zs=N.zs.filter(z=>z.slice(0,2)!=='u_');N.pu='';N.pn='';N.p=1;cuRe();const q=document.getElementById('cu_p');if(q)q.focus()};
A.cuSw=el=>{cuKeep();const N=cuN(),k=el.dataset.k;N[k]=N[k]?0:1;cuRe()};
const cuOwn=()=>{const f=cuN().fr;return f.slice(0,2)==='s_'?f:''};
const cuPeople=()=>cuReal()?(S.memList||[]).filter(m=>m.uid!==myUid()):Object.entries(WHO).filter(([k,w])=>w.prenom&&w.eglise===S.profile.eglise&&k!==cuMe()).map(([k,w])=>({uid:k,name:[w.titre,w.prenom].filter(Boolean).join(' ')}));
document.addEventListener('input',e=>{const i=e.target;if(i.id==='cu_p'){const b=document.getElementById('cuPQ'),q=i.value.trim();if(b)b.innerHTML=q?nmSort(cuPeople(),q,m=>m.name).slice(0,6).map(m=>`<button class="csln" data-a="cuPu" data-k="${esc(m.uid)}" data-n="${esc(m.name)}"><i class="erav" aria-hidden="true">${esc(erIni(m.name))}</i><span>${esc(m.name)}</span><u>→</u></button>`).join('')||csNo('Personne ne correspond.'):''}});
/* « Qui la lira » : la réponse exacte, avant d'envoyer */
function cuQui(N){if(N.ty==='moi')return 'Vous, et personne d’autre.';if(!N.zs.length)return 'Choisissez pour qui.';const priv=N.pv&&N.zs.length===1&&N.pu;if(priv)return N.pn+' et vous, personne d’autre.';
 const L=N.zs.map(z=>z==='tous'?'toute l’église':z==='min'?'les ministres':z.slice(0,2)==='s_'?'l’équipe '+cuSvN(z.slice(2)):N.pn);const m=L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:L[0];
 return agUp(m)+'. '+(N.zs.includes('tous')&&!cuLead()?'Pour toute l’église, le ministre principal donne d’abord son accord. ':'')+(cuLead()?'':'Le ministre principal et la conduite du culte la voient aussi. ')+(N.su?'Les autres verront « Un moment surprise ».':'')}
function vCulN(){const N=cuN(),F=cuFrs(),moi=N.ty==='moi',own=cuOwn();if(!F.some(x=>x.fr===N.fr)&&F.length)N.fr=F[0].fr;dsTitle('Le culte',N.g?'Modifier ma ligne':moi?'Un rappel pour moi':'Écrire une ligne',cuDN(N.d).toLowerCase()==='aujourd’hui'?'pour le culte d’aujourd’hui':'pour le '+fmtL(N.d));
 const op=(k,t,s,i,on)=>`<button class="prx ${on?'on':''}" role="checkbox" aria-checked="${!!on}" data-a="cuZ" data-k="${esc(k)}"><i>${N2(ERI[i],21)}</i><span><b>${esc(t)}</b><small>${esc(s)}</small></span><u></u></button>`;
 const sw=(k,t,s)=>`<button class="ntsw" role="switch" aria-checked="${!!N[k]}" data-a="cuSw" data-k="${k}"><span><b>${t}</b><small>${s}</small></span><i></i></button>`;
 const oth=N.a||N.zs.some(z=>z.slice(0,2)==='s_'&&z!==own),pers=N.p||!!N.pu;
 return `<div class="n2full prw" data-keep="1"><div class="prg"><section class="cs prf">${N.g?'':`<h3>Qu’est-ce que c’est ?</h3><div class="prty cuty" role="group">${CUT.filter(x=>x[0]==='moi'||F.length).map(([k,l,s,i,c])=>`<button data-a="cuTy" data-k="${k}" class="${N.ty===k?'on':''}" aria-pressed="${N.ty===k}"><i class="${c}">${N2(ERI[i],22)}</i><b>${l}</b><small>${s}</small></button>`).join('')}</div>`}
 <h3><label for="cu_q">${{ligne:'Que se passe-t-il ?',com:'Votre communiqué',doc:'Le nom du fichier',moi:'À ne pas oublier'}[N.ty]}</label></h3><textarea id="cu_q" rows="${N.ty==='doc'?1:3}" maxlength="${N.ty==='doc'?120:1000}" placeholder="${{ligne:'Louange avec le nouveau chant',com:'Le repas des familles aura lieu…',doc:'Partitions du nouveau chant',moi:'Prendre la clé de la salle 3'}[N.ty]}">${esc(N.q)}</textarea>
 ${N.ty==='doc'?`<h3><label for="cu_u">Son lien</label></h3><input id="cu_u" type="url" inputmode="url" value="${esc(N.url)}" placeholder="https://"><p class="prs">Rangez le fichier dans votre espace habituel (Drive, OneDrive…), puis collez son lien. Celui qui possède le lien peut l’ouvrir selon les réglages de cet espace.</p>`:`<h3><label for="cu_h">À quelle heure, si elle est connue</label></h3><input id="cu_h" type="time" value="${esc(N.h)}">`}
 ${N.ty==='com'?`<div class="cusw">${sw('ch','À lire en chaire','la personne qui conduit le lira au micro')}</div>`:''}
 ${!moi&&F.length>1?`<h3>J’écris en tant que</h3><div class="gmrx" role="group">${F.map(x=>`<button data-a="cuFr" data-k="${esc(x.fr)}" class="${N.fr===x.fr?'on':''}" aria-pressed="${N.fr===x.fr}">${esc(x.l)}</button>`).join('')}</div>`:''}</section>
 <section class="cs prf">${moi?'':`<h3>Pour qui ?</h3><div class="prol">${op('tous','Toute l’église',cuLead()?'au programme tout de suite':'au programme après l’accord du ministre principal','home',N.zs.includes('tous'))}${own?op(own,'Mon équipe',cuSvN(own.slice(2)),'who',N.zs.includes(own)):''}${op('aut',own?'Une autre équipe':'Une équipe','le son, l’accueil, les enfants…','hand',oth)}
 ${oth?`<div class="gmrx cueq" role="group" aria-label="Quelles équipes">${Object.keys(DEPTS).filter(k=>'s_'+k!==own).map(k=>`<button data-a="cuZ" data-k="s_${k}" class="${N.zs.includes('s_'+k)?'on':''}" aria-pressed="${N.zs.includes('s_'+k)}">${esc(cuSvN(k))}</button>`).join('')}</div>`:''}${op('min','Les ministres','entre ministres seulement','star',N.zs.includes('min'))}${op('pers','Une personne','elle le trouve dans « Ma mission »','heart',pers)}
 ${pers?N.pu?`<div class="prch"><i class="erav" aria-hidden="true">${esc(erIni(N.pn))}</i><b>${esc(N.pn)}</b><button class="dslk" data-a="cuPu0">Changer</button></div>${N.zs.length===1?sw('pv','Entre nous deux seulement','même le ministre principal ne le lira pas'):''}`:`<input id="cu_p" placeholder="Écrire son nom" aria-label="Chercher une personne" autocomplete="off"><div id="cuPQ"></div>`:''}</div>
 ${N.zs.length&&!N.zs.includes('tous')&&N.ty!=='doc'&&!N.pv?`<div class="cusw">${sw('su','C’est une surprise','les autres verront seulement « Un moment surprise »')}</div>`:''}`}
 <div class="prsee"><small>Qui la lira</small><p id="cuQui">${esc(cuQui(N))}</p></div><button class="n2btn nv" data-a="cuSend">${N.g?'Enregistrer':moi?'Garder ce rappel':'Ajouter au culte'}</button>${N.g?'<button class="dslk cudl" data-a="cuDel">Retirer cette ligne</button>':''}</section></div></div>`}
/* Écrire sur le serveur : une copie par public */
async function cuPut(L,del=[]){const at=Date.now();if(cuReal()){if(!dmOn()){toast('Connectez-vous à votre église pour écrire.');return false}
  try{await feedJoin();for(const x of L)await fsReq('PATCH',cuP(x.id),gmF({json:JSON.stringify({g:x.g,ty:x.ty,q:x.q,h:x.h||'',ch:x.ch||0,su:x.su||0,url:x.url||'',n:x.n,pn:x.pn||'',ref:x.ref||''}),at,uid:myUid(),d:x.d,z:x.z,pv:x.pv||0,fr:x.fr}));for(const id of del)await fsReq('DELETE',cuP(id))}
  catch(e){toast(dmDenied(e)?'Le serveur a refusé : votre place ne permet pas d’écrire cela.':'Pas enregistré : vérifiez Internet, puis réessayez.');cuPull((L[0]||{}).d||cuNext().d,true);return false}
  const d=(L[0]||{}).d||ui.view.d,K=(cuD.L[d]||[]).filter(x=>!del.includes(x.id)&&!L.some(y=>y.id===x.id));cuD.L[d]=[...K,...L.map(x=>({ch:0,su:0,url:'',ref:'',pn:'',pv:0,...x,at,uid:myUid()}))];return true}
 const X=S.cuDx||{L:[]};cuDemo(cuNext().d);const Y=S.cuDx;Y.L=Y.L.filter(x=>!del.includes(x.id)&&!L.some(y=>y.id===x.id)).concat(L.map(x=>({ch:0,su:0,url:'',ref:'',pn:'',pv:0,...x,at,uid:cuMe()})));save();return true}
A.cuSend=async()=>{cuKeep();const N=cuN(),q=N.q.trim();if(N.busy)return;formClr();if(q.length<3){formErr(N.ty==='doc'?'Donnez un nom au fichier.':'Écrivez quelques mots.','#cu_q');return}
 if(N.ty==='moi'){(S.cuMoi=S.cuMoi||[]).push({id:uid(),d:N.d,q,h:N.h||''});S.cuMoi=S.cuMoi.filter(x=>x.d>=addD(T(),-60));ui.cuN=null;save();ui.view={type:'culte',d:N.d,t:'mis'};render();scrollTo(0,0);toast('Gardé, pour vous seul(e).');return}
 if(N.ty==='doc'&&!cuUrl(N.url.trim())){formErr('Collez un lien qui commence par https://','#cu_u');return}if((N.p||N.a)&&!N.zs.length||!N.zs.length){formErr(N.p?'Choisissez la personne.':'Choisissez pour qui.',N.p?'#cu_p':'.prol');return}
 const g=N.g||cuId(),h=N.ty==='doc'?'':N.h||'',B={g,d:N.d,fr:N.fr,ty:N.ty,q,h,ch:N.ty==='com'?N.ch:0,url:N.ty==='doc'?cuUrl(N.url.trim()):'',n:cuReal()?dmMe():meFull()};
 const su=N.su&&!N.zs.includes('tous')&&N.ty!=='doc'&&!N.pv?1:0,all=cuLead()?'all':'att';
 const L=N.zs.map(z=>{const zz=z==='tous'?all:z,p=zz.slice(0,2)==='u_';return {...B,id:g+'_'+(z==='tous'?'t':z).replace(/[^A-Za-z0-9_-]/g,''),z:zz,su,pv:p&&N.pv&&N.zs.length===1?1:0,pn:p?N.pn:''}});
 if(su)L.push({...B,id:g+'_t',z:all,ty:'surp',q:'Un moment surprise',su:0,ch:0,pv:0,url:'',n:'',pn:''});
 N.busy=1;const ok=await cuPut(L,(N.old||[]).filter(id=>!L.some(x=>x.id===id)));N.busy=0;if(!ok)return;ui.cuN=null;const t=N.zs.includes('tous')?'prog':N.ty==='doc'?'fic':N.zs.some(z=>z.slice(0,2)==='s_')&&(cuLead()||cuSv().length)?'eq':N.zs.includes('min')&&cuMin()?'min':'prog';ui.view={type:'culte',d:N.d,t:N.ty==='doc'?'fic':t};render();scrollTo(0,0);toast(L.some(x=>x.z==='att')?'Envoyé. Le ministre principal donnera son accord.':'C’est écrit.')};
A.cuDel=async()=>{const N=cuN();if(!await cuPut([],N.old||[]))return;ui.cuN=null;ui.view={type:'culte',d:N.d,t:'prog'};render();toast('La ligne est retirée.')};

/* ---------- La page d'un invité ---------- */
const cuInvs=d=>(cuReal()?cuD.inv:((S.cuDx||{}).inv||[])).filter(x=>x.d===d);
const cuIF=[['n','Son nom','Pasteur invité',80],['h','Son heure d’arrivée','',5],['ou','Où se présenter','Porte B, demander l’accueil',160],['q','Sa part','Le message, quarante-cinq minutes',300],['ct','La personne à appeler, et son numéro','',160],['w','Un mot pour l’accueillir','Nous nous réjouissons de vous recevoir.',600]];
async function cuInvPull(){if(!cuReal()||!dmOn()||!cuFrs().length)return;try{let L=[];if(cuLead()){const j=await fsReq('GET','pub/'+chCode()+'/culi?pageSize=100');L=(j&&j.documents)||[]}else{const j=await fsReq('POST','pub/'+chCode()+':runQuery',{structuredQuery:{from:[{collectionId:'culi'}],where:{fieldFilter:{field:{fieldPath:'uid'},op:'EQUAL',value:{stringValue:myUid()}}},limit:100}});L=(Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>x.document)}
  const was=JSON.stringify(cuD.inv);cuD.inv=L.map(cuInvF);if(was!==JSON.stringify(cuD.inv)&&!ui.modal&&ui.view&&ui.view.type==='culte')render()}catch(e){}}
const cuInvF=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json||'{}')}catch(e){}return {id:decodeURIComponent(d.name.split('/').pop()),uid:o.uid,d:o.d,fr:o.fr,fin:+o.fin||0,e:cuZS(j.e,120),t:cuZS(j.t,160),ad:cuZS(j.ad,200),...Object.fromEntries(cuIF.map(([k,,,n])=>[k,cuZS(j[k],n)]))}};
{const f=A.cuTab;A.cuTab=function(el){f(el);if(el.dataset.k==='min')cuInvPull()}}
A.cuInv=()=>{ui.modal={type:'cuInv',x:{}};modal()};
A.cuInvO=el=>{const x=cuInvs(ui.view.d).find(y=>y.id===el.dataset.id);if(x){ui.modal={type:'cuInv',x};modal()}};
const cuInvU=id=>location.origin+location.pathname+'?culte='+encodeURIComponent(chCode()+'~'+id);
A.cuInvS=async()=>{const M=ui.modal,x=M.x,o={};cuIF.forEach(([k])=>o[k]=val('ci_'+k).trim());formClr();if(o.n.length<2){formErr('Son nom, pour l’accueillir.','#ci_n');return}const d=ui.view.d,c=cuOf(d),id=x.id||prId(),fin=pd(addD(d,1)).getTime()+36e5*12;
 const j={...o,e:S.profile.eglise||'',t:cuTi(c),ad:((S.church||{}).adr||S.profile.adresse||'')};if(cuReal()){try{await feedJoin();await fsReq('PATCH','pub/'+chCode()+'/culi/'+id,gmF({json:JSON.stringify(j),at:Date.now(),uid:myUid(),d,fin,fr:x.fr||cuN().fr}));cuD.inv=[...cuD.inv.filter(y=>y.id!==id),{id,uid:myUid(),d,fin,...j}]}catch(e){toast(dmDenied(e)?'Le serveur a refusé : cette page appartient à une autre personne.':'Pas enregistré : vérifiez Internet.');return}}
 else{const Y=S.cuDx||(S.cuDx={L:[]});Y.inv=[...(Y.inv||[]).filter(y=>y.id!==id),{id,uid:cuMe(),d,fin,...j}];save()}ui.cuN=null;ui.modal={type:'cuInv',x:{id,uid:cuMe(),d,fin,...j},ok:1};render();modal()};
A.cuInvC=()=>{const x=ui.modal.x,u=cuInvU(x.id);if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>toast('Lien copié'),()=>toast('Appuyez longuement sur le lien pour le copier.'));else toast('Appuyez longuement sur le lien pour le copier.')};
A.cuInvX=async()=>{const x=ui.modal.x;if(cuReal())try{await fsReq('DELETE','pub/'+chCode()+'/culi/'+x.id);cuD.inv=cuD.inv.filter(y=>y.id!==x.id)}catch(e){toast('Pas retirée : vérifiez Internet.');return}else S.cuDx.inv=(S.cuDx.inv||[]).filter(y=>y.id!==x.id);ui.modal=null;save();render();toast('La page de l’invité est fermée.')};
const cuInvP=x=>`<article class="cuiv"><div class="dphd dsimg dawn">${DSHILLS}<span class="dsov"></span><div><small>${esc([agUp(fmtL(x.d)),x.e].filter(Boolean).join(' · '))}</small><b>Bienvenue, ${esc(x.n)}</b></div></div>${x.w?`<p class="cuiw">${esc(x.w)}</p>`:''}<div class="cs cubx">${[['Votre arrivée',cuHM(x.h)],['Où vous présenter',x.ou],['Votre part',x.q],['La personne à appeler',x.ct],['L’adresse',x.ad]].filter(y=>y[1]).map(([a,b])=>`<div class="cuil"><small>${a}</small><p>${esc(b)}</p></div>`).join('')}</div></article>`;
{const f=modal0;modal0=function(){const M=ui.modal,sh=(l,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${l}"><span class="n2grip"></span><h2 class="n2t">${l}</h2>${h}<button class="dslk n2all" data-a="close">Fermer</button></div></div>`};
 if(M&&M.type==='cuMod'){sh('Demander une modification',`<div class="dsital">« ${esc(M.x.q)} »</div><p class="prs">Vous ne changez pas les mots de ${esc(M.x.n)}. Votre demande lui arrive en privé, et c’est lui ou elle qui corrige.</p><label class="cula" for="cu_m">Ce qu’il faudrait changer</label><textarea id="cu_m" rows="3" maxlength="800"></textarea><button class="n2btn nv" data-a="cuModOk">Envoyer la demande</button>`);return}
 if(M&&M.type==='cuInv'){const x=M.x,mine=!x.id||x.uid===cuMe();sh(x.id?'La page de '+esc(x.n):'Inviter un intervenant',M.ok||!mine?`<div class="dsital">Elle s’ouvre par ce lien, sans compte, et se ferme toute seule le lendemain du culte.</div><p class="culk">${esc(cuInvU(x.id))}</p><div class="cubt"><button class="n2pl" data-a="cuInvC">Copier le lien</button><a class="n2pl nv" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Bonjour, voici votre page pour le culte du '+fmtL(x.d)+' :\n'+cuInvU(x.id))}">Ouvrir WhatsApp</a></div>${cuInvP(x)}`:`<div class="dsital">Il ou elle verra seulement cette page, rien d’autre du culte.</div>${cuIF.map(([k,l,p,n])=>`<label class="cula" for="ci_${k}">${l}</label>${k==='w'?`<textarea id="ci_w" rows="2" maxlength="${n}" placeholder="${p}">${esc(x.w||'')}</textarea>`:`<input id="ci_${k}" ${k==='h'?'type="time"':''} maxlength="${n}" value="${esc(x[k]||'')}" placeholder="${p}">`}`).join('')}<button class="n2btn nv" data-a="cuInvS">${x.id?'Enregistrer':'Créer sa page'}</button>${x.id?'<button class="dslk" data-a="cuInvX">Fermer cette page</button>':''}`);return}
 f();
 /* Dans l'agenda, un culte ouvre sa page */
 if(M&&M.type==='calEv'){const e=S.events.find(x=>x.id===M.id),s=document.querySelector('#modal .sheet');if(e&&e.kind==='culte'&&s&&!s.querySelector('[data-a=culte]'))s.insertAdjacentHTML('beforeend',`<button class="n2btn nv" data-a="culte" data-d="${esc(M.d||'')}">Ouvrir la page du culte</button>`)}}}
/* Par le lien, sans compte */
const cuAsk=()=>new URLSearchParams(location.search).has('culte');
{const f=cpageParam;cpageParam=function(){return f()||(cuAsk()?'__c':null)}}
function vCuPub(){const m=String(new URLSearchParams(location.search).get('culte')||'').match(/^([A-Z0-9-]{3,40})~([a-z0-9]{16,40})$/);document.getElementById('tabs').innerHTML='';if(cuD.pub===undefined){cuD.pub=null;if(!m)cuD.pub={no:1};else fsReq('GET','pub/'+m[1]+'/culi/'+m[2],null,true).then(d=>{cuD.pub=d?cuInvF(d):{no:1}},e=>{cuD.pub={no:1,net:!e.code}}).then(()=>render())}
 const o=cuD.pub;document.getElementById('top').innerHTML='<div class="sub">BIGGER MINISTRY</div><h1>Votre venue</h1>';return `<div class="n2full prw" data-keep="1">${!o?csNo('Votre page arrive…'):o.no?prPic('hall','Votre venue',o.net?'Pas de connexion':'Cette page est fermée',o.net?'Réessayez dans un instant.':'Demandez un nouveau lien à la personne qui vous a invité(e).'):cuInvP(o)}</div>`}

/* ---------- Les chemins ---------- */
{const f=render0;render0=function(){const m=document.getElementById('main');if(cuAsk()){/* l'invité(e) vient lire : ni entrée, ni menu */document.documentElement.classList.add('dplien');ui.view=ui.view||{type:'pub'};if(ui.modal&&ui.modal.type==='login')ui.modal=null;m.innerHTML=vCuPub();modal();return}const v=ui.view&&ui.view.type;if(v==='culte'||v==='culn'){tabs();m.innerHTML=v==='culte'?vCulte():vCulN();modal();return}return f.apply(this,arguments)}}
{const f=menuSheet;menuSheet=function(){const h=f(),i=h.indexOf('data-k="prog"'),j=i>0?h.lastIndexOf('<button class="mtile"',i):-1;return j<0?h:h.slice(0,j)+`<button class="mtile" data-a="culte" data-k=""><span class="mti">${SVG('<path d="M12 3v18M7 8h10"/>')}</span><span class="mtl">Le culte</span></button>`+h.slice(j)}}
{const f=srchMods;srchMods=function(){return [...f(),['Le culte','programme dimanche mission equipe ministres fichiers communique invite deroule','culte','',1]]}}
OU.unshift([/^le culte$/,'star','dawn','Ce que chacun doit savoir pour dimanche']);OUI.unshift([/^le culte$/,'star','y']);
/* Sur l'Accueil : le prochain culte, et ce que j'y fais */
function cuAcc(){const c=cuNext(),L=cuLs(c.d);if(diff(T(),c.d)>7)return '';const m=cuMis(c.d,L)[0]||cuMoi(c.d)[0],e=L.find(x=>x.z.slice(0,2)==='s_'&&cuSv().some(y=>'s_'+y.k===x.z)&&x.ty!=='doc'),W=cuWait(L)[0],x=m&&m.ty==='mod'?m:W||m||e;
 const s=x===undefined?(L.length||cuDer(c.d).length?'le programme est prêt':'le programme arrivera ici'):x===W&&W?'une ligne attend votre accord':x.ty==='mod'?'on vous demande une modification':(x.h?cuHM(x.h)+', ':'')+x.q;
 return `<button class="pracc cuacc" data-a="culte" data-d="${c.d}" data-t="${x===undefined||x===W?'prog':x===e?'eq':'mis'}"><i>${N2(ERI.star,24)}</i><span><b>Le culte, ${esc(cuDN(c.d).toLowerCase())}${c.h?', '+hm(c.h):''}</b><small>${esc(s.length>80?s.slice(0,78)+'…':s)}</small></span><u>→</u></button>`}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const m=document.getElementById('main');if(!m||ui.view||ui.tab!=='jour'||ui.inEsp||cpageParam()||FICHE||INSCR||m.querySelector('.cuacc'))return;const h=cuAcc();if(!h)return;const c=m.querySelector("[data-cs=semaine]")||m.querySelector("[data-cs=service]");if(c)c.insertAdjacentHTML('beforeend',h);else{const t=m.querySelector('#dsJr .pracc');if(t)t.insertAdjacentHTML('beforebegin',h)}}catch(e){console.warn('culte',e)}}}
/* Au téléphone, l'onglet ouvert se glisse sous les yeux */
{const f=postRender;postRender=function(){f.apply(this,arguments);if(!ui.view||ui.view.type!=='culte')return;const b=document.querySelector('#main .cuw .n2tabs button.on'),p=b&&b.parentElement;if(p&&p.scrollWidth>p.clientWidth)p.scrollLeft=b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2}}
