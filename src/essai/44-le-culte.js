/* ==========================================================================
   Le culte (27 déc. 2026). Pas de module à part : tout vit là où l'on travaille déjà.
   - Planning › Conducteur : le déroulé, ce qui attend un accord, les invités, les fichiers, et sa préparation.
   - Mon service : ce que le responsable écrit à son équipe pour ce culte.
   - Un culte particulier (fête, conférence) montre son programme à toute l'église ; un dimanche ordinaire, non.
   Une ligne est écrite une fois par public (pub/{c}/cul/{groupe}_{zone}) : le serveur ne donne à chacun que les copies qui le concernent.
   z : all (toute l'église) · att (attend l'accord) · s_{service} · u_{personne} (seulement une modification demandée, en privé : pv = 1).
   ========================================================================== */
const CUT=[['ligne','Un moment','ce qui se passe, et quand','star','y'],['com','Un communiqué','une parole à transmettre','msg','b'],['doc','Un fichier','un lien vers un document','file','g']];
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
const cuZs=()=>['all','u_'+cuMe(),...cuSv().map(x=>'s_'+x.k)].slice(0,28);
/* Le ministre principal, le responsable de la conduite du culte, ou l'assistant(e) à qui l'on a confié cette tâche */
const cuDroit=()=>cuLead()||cuAide().length>0;
/* L'invité est accueilli par le ministre principal, son assistant(e), ou le responsable de l'accueil et du protocole */
const cuInvOk=()=>cuMp()||cuIsLead('accueil')||cuAide().length>0;
const cuInvFr=()=>cuMp()?'min':cuIsLead('accueil')?'s_accueil':'d_'+cuAide()[0].u;
/* Qui prépare le culte, ou y sert */
const cuPeut=()=>canCond()||cuMin()||cuSv().length>0||cuInvOk();

/* ---------- Quel culte ---------- */
function cuList(){const t=T();let L=[];try{L=calItems(t,addD(t,42)).filter(x=>x.kind==='culte').map(x=>({d:x.d,h:x.time||'',t:x.title||'',id:x.id}))}catch(e){}
 /* Une fête le dimanche passe avant le culte habituel du même jour */
 L=L.filter((x,i,a)=>(a.find(y=>y.d===x.d&&cuSpec(y))||a.find(y=>y.d===x.d))===x);const s=nextSunday();if(!L.some(x=>x.d<=s))L.unshift({d:s,h:'',t:''});return L.sort((a,b)=>a.d.localeCompare(b.d))}
const cuOf=d=>cuList().find(x=>x.d===d)||{d,h:'',t:''};
const cuNext=()=>cuList()[0];
const cuDN=d=>d===T()?'Aujourd’hui':d===addD(T(),1)?'Demain':agUp(fmtL(d));
const cuTi=c=>{const s=S.sermons.find(x=>x.date===c.d&&x.title&&!x.dp);return c.t&&!/^culte( du dimanche| de louange.*)?$/i.test(c.t.trim())?c.t:s&&cuMin()?s.title:c.t||'Le culte du dimanche'};
/* Un culte particulier : il ne revient pas chaque semaine */
const cuSpec=c=>{const e=c&&c.id&&(S.events||[]).find(x=>x.id===c.id);return !!e&&!!e.title&&e.rec!=='week'&&!/^culte( du dimanche)?$/i.test(e.title.trim())};
const cuHM=h=>/^\d\d:\d\d$/.test(h||'')?hm(h):'';

/* ---------- Lire ---------- */
const cuZS=(v,n)=>String(v==null?'':v).slice(0,n);
const cuUrl=u=>{try{const x=new URL(String(u));return x.protocol==='https:'?x.href:''}catch(e){return ''}};
function cuSafe(j){j=j&&typeof j==='object'?j:{};return {g:cuZS(j.g,40),ty:['ligne','com','doc','surp','mod','info'].includes(j.ty)?j.ty:'ligne',q:cuZS(j.q,1200),h:/^\d\d:\d\d$/.test(j.h)?j.h:'',ch:j.ch?1:0,su:j.su?1:0,url:cuUrl(j.url),n:cuZS(j.n,120),pn:cuZS(j.pn,120),ref:cuZS(j.ref,40),...(j.ty==='info'?{i:cuISafe(j.i)}:{})}}
function cuFrom(d){const o=gmU(d);let j={};try{j=JSON.parse(o.json||'{}')}catch(e){}return {id:decodeURIComponent(d.name.split('/').pop()),uid:o.uid,at:+o.at||0,d:o.d,z:String(o.z||''),pv:+o.pv||0,fr:String(o.fr||''),...cuSafe(j)}}
async function cuPull(d,force){if(!cuReal()||!dmOn()||cuD.busy||!force&&Date.now()-(cuD.at[d]||0)<90000)return;cuD.busy=1;cuD.at[d]=Date.now();const was=JSON.stringify(cuD.L[d]||0),me=myUid();
 const eq=(f,v,op)=>({fieldFilter:{field:{fieldPath:f},op:op||'EQUAL',value:Array.isArray(v)?{arrayValue:{values:v.map(s=>({stringValue:s}))}}:typeof v==='number'?{integerValue:String(v)}:{stringValue:v}}});
 const Q=(...F)=>fsReq('POST','pub/'+chCode()+':runQuery',{structuredQuery:{from:[{collectionId:'cul'}],where:{compositeFilter:{op:'AND',filters:[eq('d',d),...F]}},limit:400}}).then(j=>(Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>cuFrom(x.document)));
 try{const R=await Promise.all([Q(eq('uid',me)),...(cuLead()?[Q(eq('pv',0)),Q(eq('z','u_'+me))]:[Q(eq('z',cuZs(),'IN'))])]);const M={};R.flat().forEach(x=>{M[x.id]={...x,n:x.uid===me?x.n:quNom(x.uid,x.n)}});cuD.ok=1;cuD.L[d]=Object.values(M);
  /* Le dimanche matin, la page s'ouvre même sans connexion */
  try{localStorage.setItem('bm-cul-'+chCode()+'-'+me,JSON.stringify({d,L:cuD.L[d]}))}catch(e){}}
 catch(e){if(dmDenied(e))cuD.ok=0}finally{cuD.busy=0}
 if(was!==JSON.stringify(cuD.L[d]||0)){const a=document.activeElement;if(!ui.modal&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))render()}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(cuReal()&&!cpageParam())cuPull(ui.view&&(['cond','cuin'].includes(ui.view.type)&&ui.view.d||ui.view.type==='eglise'&&ui.cpt==='cu'&&ui.cuCd)||cuNext().d)}catch(e){}}}
{const f=A.clOut;A.clOut=function(){try{localStorage.removeItem('bm-cul-'+chCode()+'-'+myUid())}catch(e){}cuD={L:{},at:{},ok:null,busy:0,inv:[],pub:undefined};ui.cuN=null;return f.apply(this,arguments)}}
/* Une copie est-elle pour moi ? Le serveur a déjà choisi ; ceci sert aux exemples et à ranger dans le bon onglet. */
const cuSee=x=>x.uid===cuMe()||x.z==='u_'+cuMe()||!x.pv&&cuLead()||cuZs().includes(x.z);
function cuRaw(d){let L;if(cuReal()){L=cuD.L[d];if(!L){try{const o=JSON.parse(localStorage.getItem('bm-cul-'+chCode()+'-'+myUid())||'null');if(o&&o.d===d)L=cuD.L[d]=o.L}catch(e){}}L=L||[]}else L=cuDemo(d);return L.filter(cuSee)}
function cuLs(d){const L=cuRaw(d).filter(x=>x.ty!=='info');
 /* Qui connaît la surprise ne voit pas « Un moment surprise » en double */
 return L.filter(x=>x.ty!=='surp'||cuLead()&&x.z==='att'||!L.some(y=>y.g===x.g&&y.ty!=='surp')).sort((a,b)=>(a.h||'99').localeCompare(b.h||'99')||a.at-b.at)}

/* ---------- Les exemples, avec des personnes inventées ---------- */
function cuDemo(d){const X=S.cuDx||(S.cuDx={});X.L=X.L||[];X.ds=X.ds||[];if(!X.ds.includes(d)&&(d===cuNext().d||cuSpec(cuOf(d)))){X.ds.push(d);let i=0;const at=Date.now()-864e5,k=d.replace(/-/g,'');
  const l=(h,q,z,fr,n,o={})=>{const g='dx'+k+(o.g||i);i++;X.L.push(...z.map(z=>({at:at+i,uid:'demo',d,z,pv:0,fr,ty:'ligne',q,h,n,ch:0,su:0,url:'',pn:'',ref:'',...o,g,id:g+'_'+z})))};
  l('08:00','Arrivée, puis prière ensemble à 8 h 10',['s_chant','s_accueil','s_media','s_logistique','s_ecodim','s_comm','s_restauration'],'s_conduite','Frère Éloi');
  l('08:15','Habillage de la chorale en salle 3',['s_chant'],'s_chant','Marc');
  l('10:05','L’ordre des chants\n1. Grand est le Seigneur\n2. Le nouveau chant, deux fois\n3. Je chanterai sa bonté\nPuis deux minutes de silence.',['s_chant'],'s_chant','Marc');
  l('08:15','Des chaises en plus, et les cadeaux rangés en salle 2',['s_logistique'],'s_logistique','Apôtre Simon');
  l('08:30','Essai du son et des quatre micros',['s_media'],'s_media','Sœur Inès');l('10:40','Faire défiler les versets, au rythme du message',['s_media'],'s_media','Sœur Inès');
  l('08:45','Accueillir nos invités à la porte B, rangs 1 et 2 réservés',['s_accueil'],'s_accueil','Prophète Barnabé');
  l('09:00','Annoncer le culte sur les pages de l’église',['s_comm'],'s_comm','Évangéliste Camille');l('09:15','Répéter le chant des enfants dans la petite salle',['s_ecodim'],'s_ecodim','Diaconesse Apolline');
  l('11:40','Servir la collation à la sortie',['s_restauration'],'s_restauration','Docteur Colette');
  l('10:32','Les enfants chantent leur chant préparé en secret. Prévoir quatre micros.',['s_ecodim','s_chant','s_media'],'s_conduite','Frère Éloi',{su:1,g:'enf'});l('10:32','Un moment surprise',['all'],'s_conduite','',{ty:'surp',g:'enf'});
  l('11:32','Le repas des familles : inscrivez-vous à la sortie.',['all'],'min','Pasteur Matthias',{ty:'com',ch:1});
  X.L.push({id:'dx'+k+'info_all',g:'dx'+k+'info',at:at-1,uid:'demo',d,z:'all',pv:0,fr:'min',ty:'info',q:'',h:'',n:'Pasteur Matthias',ch:0,su:0,url:'',pn:'',ref:'',i:{spe:'',h:'',inv:1,nom:'',q:'Apportez un plat à partager pour le repas des familles.',M:condText(d).map(([h,m])=>({i:m.id,h,t:m.title})),chg:null}});
  l('10:38','Témoignage d’une famille, cinq minutes',['att'],'s_accueil','Prophète Barnabé');
  l('','Partitions du nouveau chant',['s_chant'],'s_chant','Marc',{ty:'doc',url:'https://example.com/partitions'});l('','Paroles des chants',['all'],'s_chant','Marc',{ty:'doc',url:'https://example.com/paroles'});
  l('','Plan de placement des invités',['s_accueil'],'s_accueil','Prophète Barnabé',{ty:'doc',url:'https://example.com/plan'})}
 return X.L.filter(x=>x.d===d)}
/* Le déroulé préparé dans le conducteur : toute personne qui le prépare le lit, les autres une fois validé */
const cuDer=d=>{const c=(S.conducteurs||{})[d];if(cuReal())return c&&c.length&&(condOk(d)||canCond())?condText(d):[];return condText(d)};

/* ---------- Les pages ---------- */
const cuBack=()=>ui.view&&ui.view.type==='mdept'?{type:'mdept',k:ui.view.k,tab:''}:{type:'cond',d:ui.view&&ui.view.d||cuNext().d,t:ui.view&&ui.view.t||'der'};
A.cond=el=>{const k=el&&el.dataset&&el.dataset.k,d=/^\d{4}-/.test(k||'')?k:cuNext().d;ui.view={type:'cond',d,t:'der'};render();scrollTo(0,0);cuPull(d,true);cuInvPull()};
A.condGo2=el=>A.cond(el);
A.cuTab=el=>{ui.view={...ui.view,t:el.dataset.k};render();if(el.dataset.k==='inv')cuInvPull()};
A.cuGo=el=>{const L=cuList().map(x=>x.d),i=L.indexOf(ui.view.d),d=L[i+ +el.dataset.k];if(d){ui.view={...ui.view,d};render();cuPull(d)}};
{const r=RIVERS[1].L.find(x=>x[0]==='cond');if(r)r[2]=()=>cuPeut()}
/* Une ligne : l'heure, le texte, qui l'a écrite */
function cuRow(x,o={}){const me=x.uid===cuMe(),who=[x.n,cuFrN(x)].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', ');const sp=x.ty==='surp';
 return `<div class="cul ${sp?'cusp':''}"><time>${cuHM(x.h)||''}</time><div><p>${x.ty==='com'?'<em>Communiqué</em> ':''}${esc(x.q)}</p>${x.su&&!sp?'<small class="cusu">C’est une surprise : les autres lisent « Un moment surprise ».</small>':''}${o.pour?`<small>Pour ${esc(o.pour)}</small>`:''}${x.ch&&!o.lu?'<small>À lire en chaire</small>':''}${who&&!sp&&!o.no?`<small>${esc(me?'Écrit par vous':who)}</small>`:''}</div>${me&&x.g&&x.ty!=='mod'&&!sp&&!o.lu?`<button class="cued" data-a="cuEd" data-id="${esc(x.g)}" aria-label="Modifier : ${esc(x.q.slice(0,60))}">${N2(ERI.pen,19)}</button>`:''}</div>`}
/* Une ligne envoyée à plusieurs publics ne s'affiche qu'une fois */
function cuUne(L){const M=new Map();L.forEach(x=>{const k=x.g+(x.ty==='surp'?'s':'');if(M.has(k))M.get(k).zs.push(x);else M.set(k,{...x,zs:[x]})});return [...M.values()]}
const cuPour=x=>x.zs.map(z=>cuZN(z.z,z.pn)).join(', ');
const cuBox=(t,i,k,b,f)=>csC({c:'cubx',t,i,k,b,f});
const cuVide=(a,b,c)=>prPic('hall',a,b,c);
const cuWait=L=>cuLead()?L.filter(x=>x.z==='att'):[];
function cuProg(d,L,pub){/* Qui connaît la surprise lit la vraie ligne, à la même place */
 const vus=pub?[]:L.filter(x=>x.ty!=='surp'&&x.su).filter((x,i,a)=>a.findIndex(y=>y.g===x.g)===i),P=[...L.filter(x=>x.z==='all'&&x.ty!=='doc'),...vus],D=cuDer(d).map(([h,m])=>({h,q:m.title,n:m.who||'',der:1,m}));const X=[...D,...P].sort((a,b)=>(a.h||'99').localeCompare(b.h||'99'));
 if(!X.length)return cuVide(pub?'Le programme':'Le déroulé','Il arrivera ici','Dès que le ministre principal l’aura validé.');
 let sl=[];if(!pub&&(cuLead()||canCond()||cuSv().some(x=>x.k==='chant')))sl=cuCh(d);
 return `<section class="cs cubx cupr">${X.map(x=>x.der?`<div class="cul"><time>${cuHM(x.h)}</time><div><p>${esc(x.q)}</p>${x.n?`<small>${esc(x.n)}</small>`:''}${sl.length&&/louange/i.test(x.q)?`<small>${esc(sl.join(', '))}</small>`:''}</div></div>`:cuRow(x,{lu:pub})).join('')}</section>`}
/* Les chants choisis pour ce culte, dans l'ordre */
const cuCh=d=>{const L=((S.setlists||{})[d]||[]).map(x=>(S.songs.find(y=>y.id===x.songId)||{}).title).filter(Boolean);return L.length?L:(S.condSL||{})[d]||[]};
const cuAttT=W=>`<section class="cs cubx cuat"><div class="csh"><i class="y">${N2(ERI.eye,20)}</i><b>À valider avant de paraître pour toute l’église</b></div>${W.map(x=>`<div class="cuva">${cuRow(x)}<div class="cubt">${x.uid===cuMe()?'':`<button class="dslk" data-a="cuMod" data-id="${esc(x.id)}">Demander une modification</button>`}<button class="n2pl nv" data-a="cuOk" data-id="${esc(x.id)}">Valider</button></div></div>`).join('')}</section>`;
const cuModT=(d,L)=>{const M=L.filter(x=>x.ty==='mod'&&x.z==='u_'+cuMe());return M.length?cuBox('On vous demande une modification','pen','r',M.map(x=>{const o=L.find(y=>y.g===x.ref);return `<div class="cumo"><p>${esc(x.q)}</p><small>${esc(x.n)}${o?`, à propos de « ${esc(o.q.slice(0,90))} »`:''}</small>${o?`<button class="n2pl nv" data-a="cuEd" data-id="${esc(o.g)}">Modifier ma ligne</button>`:''}</div>`}).join('')):''};
function cuDerT(d,L){const W=cuWait(L),me=L.some(x=>x.uid===cuMe()&&x.z==='att'),ok=condOk(d),ed=canCond();
 return `${cuModT(d,L)}${W.length?cuAttT(W):''}${me&&!cuLead()?'<p class="prs cuno">Votre ligne attend l’accord du responsable du culte ou du ministre principal.</p>':''}${condDayMe(d)?siMoi(d):siQui(d)}${cuProg(d,L)}${cuFrs().length?`<button class="n2btn nv cuwr" data-a="cuNew" data-k="der">Ajouter au déroulé</button>`:''}${ed&&!ok?`<button class="n2btn ol cuwr" data-a="cuTab" data-k="prep">${condMp(d)?'Relire et valider':'Préparer le déroulé'}</button>`:''}`}
function cuEqT(d,L){const F=Object.keys(DEPTS).map(k=>[k,L.filter(x=>x.z==='s_'+k&&x.ty!=='doc'&&!x.su)]).filter(x=>x[1].length);
 return `${F.length?`<div class="cug">${F.map(([k,X])=>cuBox(cuSvN(k),'who','g',X.map(x=>cuRow(x)).join(''))).join('')}</div>`:cuVide('Les équipes','Rien d’écrit pour le moment','Chaque responsable écrit à son équipe dans « Mon service ».')}<button class="n2btn nv cuwr" data-a="cuNew" data-k="eqs">Écrire à des équipes</button>`}
function cuInvT(d){const I=cuInvs(d);return `${cuBox('Nos invités','hand','y',I.map(x=>csLn(`data-a="cuInvO" data-id="${esc(x.id)}"`,x.n,[cuHM(x.h),x.q].filter(Boolean).join(', ')||'sa page est prête')).join('')||csNo('Un prédicateur, un chantre : chacun reçoit une page avec son heure, sa part et la personne à appeler.'))}<button class="n2btn nv cuwr" data-a="cuInv">Inviter un intervenant</button>`}
function cuFicL(L){const F=cuUne(L.filter(x=>x.ty==='doc'&&x.url));return F.map(x=>`<section class="cs cubx cufi"><i class="ouic b">${N2(ERI.file,22)}</i><div><b>${esc(x.q)}</b><small>${esc(cuPour(x))}</small></div><a class="n2pl nv" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Ouvrir</a>${x.uid===cuMe()?`<button class="cued" data-a="cuEd" data-id="${esc(x.g)}" aria-label="Modifier ce fichier">${N2(ERI.pen,19)}</button>`:''}</section>`).join('')}
const cuFicT=(d,L)=>{const h=cuFicL(L);return `${h?`<div class="cug">${h}</div>`:cuVide('Les fichiers','Aucun fichier pour vous','Paroles, partitions, plans : ils arriveront ici.')}${cuFrs().length?'<button class="n2btn nv cuwr" data-a="cuNew" data-k="doc">Ajouter un fichier</button>':''}`};
/* La préparation : les cases du conducteur, telles qu'elles étaient */
{const f=vCond;vCond=function(d){ui.condD=d;const v=ui.view,L=cuLs(d),B=[['der','Déroulé',cuWait(L).length>0||L.some(x=>x.ty==='mod'&&x.z==='u_'+cuMe())],...(cuLead()?[['eq','Qui sert']]:[]),...(cuInvOk()?[['inv','Invités']]:[]),['fic','Fichiers'],...(canCond()?[['prep','Préparer']]:[])];if(!B.some(x=>x[0]===v.t))v.t='der';
 const old=v.t==='prep'?f(d):'';dsTitle(S.profile.eglise,'Conducteur','');const Ds=cuList().map(x=>x.d);if(!Ds.includes(d))Ds.push(d),Ds.sort();const i=Ds.indexOf(d);
 const nv=`<div class="agn cunv"><button class="agb" data-a="cuGo" data-k="-1" aria-label="Culte d’avant" ${i<1?'disabled':''}>${N2('<path d="M15 5l-7 7 7 7"/>',20)}</button><b aria-live="polite">${esc(agUp(fmtL(d)))}</b><button class="agb" data-a="cuGo" data-k="1" aria-label="Culte d’après" ${i>=Ds.length-1?'disabled':''}>${N2('<path d="M9 5l7 7-7 7"/>',20)}</button></div>`;
 const tb=`<div class="cuts" role="tablist">${B.map(([k,l,q])=>`<button role="tab" aria-selected="${k===v.t}" class="${k===v.t?'on':''}" data-a="cuTab" data-k="${k}">${l}${q?'<i class="n2d2"></i>':''}</button>`).join('')}</div>`;
 if(v.t==='prep')return `<div class="cuhd">${nv}${tb}</div>${old}`;
 return `<div class="n2full prw cuw" data-keep="1">${nv}${tb}${cuReal()&&cuD.ok===0?csNo('Les lignes du culte s’ouvriront bientôt.'):''}${{der:cuDerT,eq:cuEqT,inv:cuInvT,fic:cuFicT}[v.t](d,L)}</div>`}}
/* Mon service : ce que l'équipe doit savoir pour ce culte */
function cuServ(k){const c=cuNext(),d=c.d,A2=cuLs(d),L=A2.filter(x=>x.z==='s_'+k&&x.ty!=='doc'),F=A2.filter(x=>x.z==='s_'+k&&x.ty==='doc'),ch=k==='chant'?cuCh(d):[],w=cuIsLead(k)||cuLead()&&!cuReal();if(!L.length&&!F.length&&!ch.length&&!w)return '';
 return `<div class="dssec cuse"><b>Pour le culte${diff(T(),d)<8?', '+esc(d===T()||d===addD(T(),1)?cuDN(d).toLowerCase():fmtL(d)):' du '+esc(fmtL(d))}</b></div><section class="cs cubx cuse2">${ch.length?`<div class="cul"><time></time><div><p>${ch.map((x,i)=>(i+1)+'. '+esc(x)).join('<br>')}</p><small>Les chants choisis, dans l’ordre</small></div></div>`:''}${L.map(x=>cuRow(x)).join('')}${F.map(x=>`<div class="cul"><time></time><div><p><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.q)}</a></p><small>Fichier</small></div>${x.uid===cuMe()?`<button class="cued" data-a="cuEd" data-id="${esc(x.g)}" aria-label="Modifier ce fichier">${N2(ERI.pen,19)}</button>`:''}</div>`).join('')}${L.length||F.length||ch.length?'':csNo(k==='chant'?'L’ordre des chants, l’heure de la répétition, la tenue : écrivez-le ici.':'L’heure d’arrivée, qui fait quoi : écrivez-le ici, votre équipe le lira.')}${w?`<button class="n2btn nv" data-a="cuNew" data-k="eq" data-s="${esc(k)}">${k==='chant'?'Écrire le déroulé des chants':'Écrire à mon équipe'}</button>`:''}</section>`}
{const f=vMyDept;vMyDept=function(){const h=f(),v=ui.view;return v&&v.type==='mdept'&&v.k&&!v.tab&&!v.show?h.replace('<div class="dssec',x=>cuServ(v.k)+x):h}}
/* Valider : la ligne entre au programme, mot pour mot */
A.cuOk=async el=>{const x=cuLs(ui.view.d).find(y=>y.id===el.dataset.id);if(!x||!cuLead())return;if(cuReal())try{await fsReq('PATCH',cuP(x.id)+'?updateMask.fieldPaths=z&updateMask.fieldPaths=ok&currentDocument.exists=true',gmF({z:'all',ok:myUid()}))}catch(e){toast(dmDenied(e)?'Le serveur a refusé : seul le ministre principal, ou la conduite du culte, valide.':'Pas validé : vérifiez Internet.');return}x.z='all';save();const y=scrollY;render();scrollTo(0,y);toast('C’est au programme, pour toute l’église.')};
A.cuMod=el=>{const x=cuLs(ui.view.d).find(y=>y.id===el.dataset.id);if(x){ui.modal={type:'cuMod',x};modal()}};
A.cuModOk=async()=>{const x=ui.modal.x,w=val('cu_m').trim();formClr();if(w.length<3){formErr('Dites ce qu’il faudrait changer.','#cu_m');return}const l={id:cuId()+'_m',g:cuId(),d:x.d,z:'u_'+x.uid,pv:1,fr:cuMin()?'min':'s_conduite',ty:'mod',q:w,h:'',n:cuReal()?dmMe():meFull(),ref:x.g,pn:x.n};if(!await cuPut([l]))return;ui.modal=null;render();toast('Demandé à '+x.n+', en privé.')};

/* ---------- Écrire ---------- */
const cuN=()=>ui.cuN||(ui.cuN={m:'der',ty:'ligne',zs:[],q:'',h:'',url:'',su:0,ch:0,fr:(cuFrs()[0]||{}).fr||''});
/* k : der (au déroulé), eq (à mon équipe), eqs (à des équipes), doc (un fichier) */
A.cuNew=el=>{const {k,s}=el&&el.dataset||{};ui.cuN=null;const N=cuN();N.bk=cuBack();N.d=N.bk.d||cuNext().d;N.m=k==='eq'||k==='eqs'?k:'der';if(k==='doc')N.ty='doc';if(k==='eq'){N.k=s;N.zs=['s_'+s];N.fr=cuFrs().some(x=>x.fr==='s_'+s)?'s_'+s:N.fr}else if(k!=='eqs')N.zs=['tous'];ui.view={type:'culn',d:N.d};render();scrollTo(0,0)};NAV.push('cuNew');
/* Reprendre une ligne déjà écrite, avec tous ses publics */
A.cuEd=el=>{const b=cuBack(),d=b.d||cuNext().d,L=cuLs(d).filter(x=>x.g===el.dataset.id&&x.uid===cuMe()),F=L.filter(x=>x.ty!=='surp'),x=F[0];if(!x)return;const t=F.some(y=>y.z==='att'||y.z==='all')||x.su;ui.cuN={bk:b,m:t?'der':b.type==='mdept'?'eq':'eqs',k:b.k,g:x.g,d,ty:x.ty,q:x.q,h:x.h,url:x.url,ch:x.ch,su:x.su,fr:x.fr,zs:F.map(y=>y.z==='att'||y.z==='all'?'tous':y.z),old:L.map(y=>y.id)};ui.view={type:'culn',d};render();scrollTo(0,0)};NAV.push('cuEd');
const cuKeep=()=>{const N=cuN();[['cu_q','q'],['cu_h','h'],['cu_u','url']].forEach(([i,k])=>{const e=document.getElementById(i);if(e)N[k]=e.value})};
const cuRe=()=>{const y=scrollY;render();scrollTo(0,y)};
A.cuTy=el=>{cuKeep();const N=cuN();N.ty=el.dataset.k;if(N.ty==='doc'&&N.su){N.su=0;N.zs=['tous']}cuRe()};
A.cuFr=el=>{cuKeep();cuN().fr=el.dataset.k;cuRe()};
A.cuZ=el=>{cuKeep();const N=cuN(),k=el.dataset.k,i=N.zs.indexOf(k);if(N.m==='der'&&!N.su)N.zs=[k];else if(i>=0)N.zs.splice(i,1);else N.zs.push(k);cuRe()};
A.cuSw=el=>{cuKeep();const N=cuN(),k=el.dataset.k;N[k]=N[k]?0:1;if(k==='su')N.zs=N.su?[]:['tous'];cuRe()};
const cuPeople=()=>cuReal()?(S.memList||[]).filter(m=>m.uid!==myUid()):Object.entries(WHO).filter(([k,w])=>w.prenom&&w.eglise===S.profile.eglise&&k!==cuMe()).map(([k,w])=>({uid:k,name:[w.titre,w.prenom].filter(Boolean).join(' ')}));
/* « Qui la lira » : la réponse exacte, avant d'envoyer */
function cuQui(N){if(!N.zs.length)return N.su?'Choisissez les équipes qui sont dans le secret.':'Choisissez pour qui.';
 const L=N.zs.map(z=>z==='tous'?'toute l’église':'l’équipe '+cuSvN(z.slice(2)));const m=L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:L[0];
 return agUp(m)+'. '+((N.zs.includes('tous')||N.su)&&!cuLead()?'Le responsable du culte ou le ministre principal donne d’abord son accord. ':'')+(!N.zs.includes('tous')&&!cuLead()?'Le responsable du culte et le ministre principal peuvent aussi l’ouvrir. ':'')+(N.su?'Les autres liront « Un moment surprise ».':'')}
function vCulN(){const N=cuN(),F=cuFrs().filter(x=>N.m!=='eq'||x.fr==='s_'+N.k||!cuIsLead(N.k)),eq=N.m!=='der',doc=N.ty==='doc';if(!F.some(x=>x.fr===N.fr)&&F.length)N.fr=F[0].fr;
 dsTitle(N.m==='eq'?cuSvN(N.k):'Conducteur',N.g?'Modifier':N.m==='eq'?'Écrire à mon équipe':eq?'Écrire à des équipes':'Ajouter au déroulé','pour le '+fmtL(N.d));
 const sw=(k,t,s)=>`<button class="ntsw" role="switch" aria-checked="${!!N[k]}" data-a="cuSw" data-k="${k}"><span><b>${t}</b><small>${s}</small></span><i></i></button>`;
 const eqs=`<div class="gmrx cueq" role="group" aria-label="Quelles équipes">${Object.keys(DEPTS).map(k=>`<button data-a="cuZ" data-k="s_${k}" class="${N.zs.includes('s_'+k)?'on':''}" aria-pressed="${N.zs.includes('s_'+k)}">${esc(cuSvN(k))}</button>`).join('')}</div>`;
 const ty=eq?[['ligne','Une consigne','l’heure, l’ordre, qui fait quoi','pen','y'],['doc','Un fichier','un lien vers un document','file','g']]:CUT;
 const ou=doc&&!eq&&F.some(x=>x.fr.slice(0,2)==='s_');
 return `<div class="n2full prw" data-keep="1"><div class="prg"><section class="cs prf">${N.g?'':`<h3>Qu’est-ce que c’est ?</h3><div class="prty cuty" role="group">${ty.map(([k,l,s,i,c])=>`<button data-a="cuTy" data-k="${k}" class="${N.ty===k?'on':''}" aria-pressed="${N.ty===k}"><i class="${c}">${N2(ERI[i],22)}</i><b>${l}</b><small>${s}</small></button>`).join('')}</div>`}
 <h3><label for="cu_q">${doc?'Le nom du fichier':N.ty==='com'?'Votre communiqué':eq?'Ce que l’équipe doit savoir':'Que se passe-t-il ?'}</label></h3><textarea id="cu_q" rows="${doc?1:eq?6:3}" maxlength="${doc?120:1000}" placeholder="${doc?'Partitions du nouveau chant':N.ty==='com'?'Le repas des familles aura lieu…':N.m==='eq'&&N.k==='chant'?'1. Premier chant&#10;2. Deuxième chant&#10;3. Un temps de silence':eq?'Arrivée à 8 h, tenue claire…':'Témoignage d’une famille, cinq minutes'}">${esc(N.q)}</textarea>
 ${doc?`<h3><label for="cu_u">Son lien</label></h3><input id="cu_u" type="url" inputmode="url" value="${esc(N.url)}" placeholder="https://"><p class="prs">Rangez le fichier dans votre espace habituel (Drive, OneDrive…), puis collez son lien. Celui qui possède le lien peut l’ouvrir selon les réglages de cet espace.</p>`:`<h3><label for="cu_h">À quelle heure, si elle est connue</label></h3><input id="cu_h" type="time" value="${esc(N.h)}">`}
 ${N.ty==='com'?`<div class="cusw">${sw('ch','À lire en chaire','la personne qui conduit le lira au micro')}</div>`:''}
 ${F.length>1?`<h3>J’écris en tant que</h3><div class="gmrx" role="group">${F.map(x=>`<button data-a="cuFr" data-k="${esc(x.fr)}" class="${N.fr===x.fr?'on':''}" aria-pressed="${N.fr===x.fr}">${esc(x.l)}</button>`).join('')}</div>`:''}</section>
 <section class="cs prf">${N.m==='eqs'?`<h3>Pour quelles équipes ?</h3>${eqs}`:!eq&&!doc&&cuDroit()?`<div class="cusw cusw1">${sw('su','C’est une surprise','les autres lisent « Un moment surprise »')}</div>${N.su?`<h3>Qui est dans le secret ?</h3>${eqs}`:''}`:ou?`<h3>Pour qui ?</h3><div class="gmrx cueq" role="group">${[['tous','Toute l’église'],...F.filter(x=>x.fr.slice(0,2)==='s_').map(x=>[x.fr,cuSvN(x.fr.slice(2))])].map(([k,l])=>`<button data-a="cuZ" data-k="${k}" class="${N.zs.includes(k)?'on':''}" aria-pressed="${N.zs.includes(k)}">${esc(l)}</button>`).join('')}</div>`:''}
 <div class="prsee"><small>Qui la lira</small><p id="cuQui">${esc(cuQui(N))}</p></div>${eq?'<p class="prs">Pour parler à une seule personne, écrivez-lui dans Messages.</p>':''}<button class="n2btn nv" data-a="cuSend">${N.g?'Enregistrer':eq?'Envoyer':N.zs.includes('tous')&&!cuLead()||N.su&&!cuLead()?'Proposer':'Ajouter'}</button>${N.g?'<button class="dslk cudl" data-a="cuDel">Retirer</button>':''}</section></div></div>`}
/* Écrire sur le serveur : une copie par public */
async function cuPut(L,del=[]){const at=Date.now();if(cuReal()){if(!dmOn()){toast('Connectez-vous à votre église pour écrire.');return false}
  try{await feedJoin();for(const x of L)await fsReq('PATCH',cuP(x.id),gmF({json:JSON.stringify({g:x.g,ty:x.ty,q:x.q,h:x.h||'',ch:x.ch||0,su:x.su||0,url:x.url||'',n:x.n,pn:x.pn||'',ref:x.ref||'',...(x.i?{i:x.i}:{})}),at,uid:myUid(),d:x.d,z:x.z,pv:x.pv||0,fr:x.fr}));for(const id of del)await fsReq('DELETE',cuP(id))}
  catch(e){toast(dmDenied(e)?'Le serveur a refusé : votre place ne permet pas d’écrire cela.':'Pas enregistré : vérifiez Internet, puis réessayez.');cuPull((L[0]||{}).d||cuNext().d,true);return false}
  const d=(L[0]||{}).d||ui.view.d,K=(cuD.L[d]||[]).filter(x=>!del.includes(x.id)&&!L.some(y=>y.id===x.id));cuD.L[d]=[...K,...L.map(x=>({ch:0,su:0,url:'',ref:'',pn:'',pv:0,...x,at,uid:myUid()}))];return true}
 cuDemo(cuNext().d);const Y=S.cuDx;Y.L=Y.L.filter(x=>!del.includes(x.id)&&!L.some(y=>y.id===x.id)).concat(L.map(x=>({ch:0,su:0,url:'',ref:'',pn:'',pv:0,...x,at,uid:cuMe()})));save();return true}
A.cuSend=async()=>{cuKeep();const N=cuN(),q=N.q.trim();if(N.busy)return;formClr();if(q.length<3){formErr(N.ty==='doc'?'Donnez un nom au fichier.':'Écrivez quelques mots.','#cu_q');return}
 if(N.ty==='doc'&&!cuUrl(N.url.trim())){formErr('Collez un lien qui commence par https://','#cu_u');return}if(!N.zs.length){formErr('Choisissez au moins une équipe.','.cueq');return}
 const g=N.g||cuId(),h=N.ty==='doc'?'':N.h||'',B={g,d:N.d,fr:N.fr,ty:N.ty,q,h,ch:N.ty==='com'?N.ch:0,url:N.ty==='doc'?cuUrl(N.url.trim()):'',n:cuReal()?dmMe():meFull(),pv:0,pn:''};
 const su=N.su&&N.ty!=='doc'?1:0,all=cuLead()?'all':'att';
 const L=N.zs.map(z=>({...B,id:g+'_'+(z==='tous'?'t':z).replace(/[^A-Za-z0-9_-]/g,''),z:z==='tous'?all:z,su}));
 if(su)L.push({...B,id:g+'_t',z:all,ty:'surp',q:'Un moment surprise',su:0,ch:0,url:'',n:''});
 N.busy=1;const ok=await cuPut(L,(N.old||[]).filter(id=>!L.some(x=>x.id===id)));N.busy=0;if(!ok)return;const b=N.bk||{type:'cond',d:N.d,t:'der'};if(b.type==='cond')b.t=N.ty==='doc'?'fic':N.m==='eqs'&&cuLead()?'eq':'der';ui.cuN=null;ui.view=b;render();scrollTo(0,0);toast(L.some(x=>x.z==='att')?'Envoyé. L’accord viendra du responsable du culte ou du ministre principal.':N.m==='der'?'C’est dans le déroulé.':'Votre équipe le lira dans « Mon service ».')};
A.cuDel=async()=>{const N=cuN(),d=N.d;if(!await cuPut([],N.old||[]))return;if(cuReal())cuPull(d,true);ui.view=N.bk||{type:'cond',d,t:'der'};ui.cuN=null;render();toast('C’est retiré.')};

/* ---------- La page d'un invité ---------- */
const cuInvs=d=>(cuReal()?cuD.inv:((S.cuDx||{}).inv||[])).filter(x=>x.d===d);
const cuIF=[['n','Son nom','Pasteur invité',80],['h','Son heure d’arrivée','',5],['ou','Où se présenter','Porte B, demander l’accueil',160],['q','Sa part','Le message, quarante-cinq minutes',300],['ct','La personne à appeler, et son numéro','',160],['w','Un mot pour l’accueillir','Nous nous réjouissons de vous recevoir.',600]];
async function cuInvPull(){if(!cuReal()||!dmOn()||!cuInvOk())return;try{let L=[];if(cuMp()||cuIsLead('accueil')){const j=await fsReq('GET','pub/'+chCode()+'/culi?pageSize=100');L=(j&&j.documents)||[]}else{const j=await fsReq('POST','pub/'+chCode()+':runQuery',{structuredQuery:{from:[{collectionId:'culi'}],where:{fieldFilter:{field:{fieldPath:'uid'},op:'EQUAL',value:{stringValue:myUid()}}},limit:100}});L=(Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>x.document)}
  const was=JSON.stringify(cuD.inv);cuD.inv=L.map(cuInvF);if(was!==JSON.stringify(cuD.inv)&&!ui.modal&&ui.view&&ui.view.type==='cond')render()}catch(e){}}
const cuInvF=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json||'{}')}catch(e){}return {id:decodeURIComponent(d.name.split('/').pop()),uid:o.uid,d:o.d,fr:o.fr,fin:+o.fin||0,e:cuZS(j.e,120),t:cuZS(j.t,160),ad:cuZS(j.ad,200),...Object.fromEntries(cuIF.map(([k,,,n])=>[k,cuZS(j[k],n)]))}};
A.cuInv=()=>{ui.modal={type:'cuInv',x:{}};modal()};
A.cuInvO=el=>{const x=cuInvs(ui.view.d).find(y=>y.id===el.dataset.id);if(x){ui.modal={type:'cuInv',x};modal()}};
const cuInvU=id=>location.origin+location.pathname+'?culte='+encodeURIComponent(chCode()+'~'+id);
A.cuInvS=async()=>{const M=ui.modal,x=M.x,o={};cuIF.forEach(([k])=>o[k]=val('ci_'+k).trim());formClr();if(o.n.length<2){formErr('Son nom, pour l’accueillir.','#ci_n');return}const d=ui.view.d,c=cuOf(d),id=x.id||prId(),fin=pd(addD(d,1)).getTime()+36e5*12;
 const j={...o,e:S.profile.eglise||'',t:cuTi(c),ad:((S.church||{}).adr||S.profile.adresse||'')};if(cuReal()){try{await feedJoin();await fsReq('PATCH','pub/'+chCode()+'/culi/'+id,gmF({json:JSON.stringify(j),at:Date.now(),uid:myUid(),d,fin,fr:cuInvFr()}));cuD.inv=[...cuD.inv.filter(y=>y.id!==id),{id,uid:myUid(),d,fin,...j}]}catch(e){toast(dmDenied(e)?'Le serveur a refusé : cette page appartient à une autre personne.':'Pas enregistré : vérifiez Internet.');return}}
 else{const Y=S.cuDx||(S.cuDx={L:[]});Y.inv=[...(Y.inv||[]).filter(y=>y.id!==id),{id,uid:cuMe(),d,fin,...j}];save()}ui.modal={type:'cuInv',x:{id,uid:cuMe(),d,fin,...j},ok:1};render();modal()};
A.cuInvC=()=>{const x=ui.modal.x,u=cuInvU(x.id);if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>toast('Lien copié'),()=>toast('Appuyez longuement sur le lien pour le copier.'));else toast('Appuyez longuement sur le lien pour le copier.')};
A.cuInvX=async()=>{const x=ui.modal.x;if(cuReal())try{await fsReq('DELETE','pub/'+chCode()+'/culi/'+x.id);cuD.inv=cuD.inv.filter(y=>y.id!==x.id)}catch(e){toast('Pas retirée : vérifiez Internet.');return}else S.cuDx.inv=(S.cuDx.inv||[]).filter(y=>y.id!==x.id);ui.modal=null;save();render();toast('La page de l’invité est fermée.')};
const cuInvP=x=>`<article class="cuiv"><div class="dphd dsimg dawn">${DSHILLS}<span class="dsov"></span><div><small>${esc([agUp(fmtL(x.d)),x.e].filter(Boolean).join(' · '))}</small><b>Bienvenue, ${esc(x.n)}</b></div></div>${x.w?`<p class="cuiw">${esc(x.w)}</p>`:''}<div class="cs cubx">${[['Votre arrivée',cuHM(x.h)],['Où vous présenter',x.ou],['Votre part',x.q],['La personne à appeler',x.ct],['L’adresse',x.ad]].filter(y=>y[1]).map(([a,b])=>`<div class="cuil"><small>${a}</small><p>${esc(b)}</p></div>`).join('')}</div></article>`;
{const f=modal0;modal0=function(){const M=ui.modal,sh=(l,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${l}"><span class="n2grip"></span><h2 class="n2t">${l}</h2>${h}<button class="dslk n2all" data-a="close">Fermer</button></div></div>`};
 if(M&&M.type==='cuMod'){sh('Demander une modification',`<div class="dsital">« ${esc(M.x.q)} »</div><p class="prs">Vous ne changez pas les mots de ${esc(M.x.n)}. Votre demande lui arrive en privé, et c’est lui ou elle qui corrige.</p><label class="cula" for="cu_m">Ce qu’il faudrait changer</label><textarea id="cu_m" rows="3" maxlength="800"></textarea><button class="n2btn nv" data-a="cuModOk">Envoyer la demande</button>`);return}
 if(M&&M.type==='cuInv'){const x=M.x,mine=!x.id||x.uid===cuMe();sh(x.id?'La page de '+esc(x.n):'Inviter un intervenant',M.ok||!mine?`<div class="dsital">Elle s’ouvre par ce lien, sans compte, et se ferme toute seule le lendemain du culte.</div><p class="culk">${esc(cuInvU(x.id))}</p><div class="cubt"><button class="n2pl" data-a="cuInvC">Copier le lien</button><a class="n2pl nv" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Bonjour, voici votre page pour le culte du '+fmtL(x.d)+' :\n'+cuInvU(x.id))}">Ouvrir WhatsApp</a></div>${cuInvP(x)}`:`<div class="dsital">Il ou elle verra seulement cette page, rien d’autre du culte.</div>${cuIF.map(([k,l,p,n])=>`<label class="cula" for="ci_${k}">${l}</label>${k==='w'?`<textarea id="ci_w" rows="2" maxlength="${n}" placeholder="${p}">${esc(x.w||'')}</textarea>`:`<input id="ci_${k}" ${k==='h'?'type="time"':''} maxlength="${n}" value="${esc(x[k]||'')}" placeholder="${p}">`}`).join('')}<button class="n2btn nv" data-a="cuInvS">${x.id?'Enregistrer':'Créer sa page'}</button>${x.id?'<button class="dslk" data-a="cuInvX">Fermer cette page</button>':''}`);return}
 f();
 /* Dans l'agenda, un culte particulier ouvre son programme */
 if(M&&M.type==='calEv'){const e=S.events.find(x=>x.id===M.id),s=document.querySelector('#modal .sheet');if(e&&e.kind==='culte'&&s&&M.d&&M.d>=T()&&cuSpec({id:e.id})&&!s.querySelector('[data-a=cuCom]'))s.insertAdjacentHTML('beforeend',`<button class="n2btn nv" data-a="cuCom" data-d="${esc(M.d)}">Voir le programme</button>`)}}}
/* Par le lien, sans compte */
const cuAsk=()=>new URLSearchParams(location.search).has('culte');
{const f=cpageParam;cpageParam=function(){return f()||(cuAsk()?'__c':null)}}
function vCuPub(){const m=String(new URLSearchParams(location.search).get('culte')||'').match(/^([A-Z0-9-]{3,40})~([a-z0-9]{16,40})$/);document.getElementById('tabs').innerHTML='';if(cuD.pub===undefined){cuD.pub=null;if(!m)cuD.pub={no:1};else fsReq('GET','pub/'+m[1]+'/culi/'+m[2],null,true).then(d=>{cuD.pub=d?cuInvF(d):{no:1}},e=>{cuD.pub={no:1,net:!e.code}}).then(()=>render())}
 const o=cuD.pub;document.getElementById('top').innerHTML=`<div class="mqh">${mqLigne(30)}</div><h1>Votre venue</h1>`;return `<div class="n2full prw" data-keep="1">${!o?csNo('Votre page arrive…'):o.no?prPic('hall','Votre venue',o.net?'Pas de connexion':'Cette page est fermée',o.net?'Réessayez dans un instant.':'Demandez un nouveau lien à la personne qui vous a invité(e).'):cuInvP(o)}</div>`}

/* ---------- Les chemins ---------- */
{const f=render0;render0=function(){const m=document.getElementById('main');if(cuAsk()){/* l'invité(e) vient lire : ni entrée, ni menu */document.documentElement.classList.add('dplien');ui.view=ui.view||{type:'pub'};if(ui.modal&&ui.modal.type==='login')ui.modal=null;m.innerHTML=vCuPub();modal();return}const v=ui.view&&ui.view.type;if(v==='culn'){tabs();m.innerHTML=vCulN();modal();return}return f.apply(this,arguments)}}
{const f=srchMods;srchMods=function(){const L=f();if(cuPeut())L.push(['Le déroulé du culte','conducteur programme dimanche culte ordre fichiers communique surprise','cond','',1]);if(cuInvOk())L.push(['Inviter un intervenant','invite predicateur orateur page lien culte','cuIv','',1]);return L}}
A.cuIv=()=>{A.cond();ui.view.t='inv';render()};NAV.push('cuIv');
/* Sur l'Accueil de chacun, toute la semaine : le prochain culte, son heure, l'église et l'adresse. La grande case prend le relais dès la veille à 18 h */
const cuEgN=()=>{const e=String(S.profile.eglise||'').trim();return /^mon église$/i.test(e)?'':e};
function cuAcc(){if(cuSl())return '';const L=cuList().filter(x=>x.d>T()||cuFen(x.d,cuInfo(x.d))),c=L.find(x=>cuSpec(x)&&diff(T(),x.d)<=7)||L.find(x=>diff(T(),x.d)<=7&&cuHs(x.d,cuInfo(x.d)).length);if(!c)return '';const i=cuInfo(c.d)||{},H=cuHs(c.d,i),e=cuEgN(),a=cuEgl().adresse,n=diff(T(),c.d),j=n>1&&n<7?JOURS[pd(c.d).getDay()].toLowerCase():cuDN(c.d).toLowerCase();
 return `<button class="pracc cuacc" data-a="cuCom" data-d="${c.d}"><i>${N2(cuSpec(c)||i.spe?ERI.star:ERI.cal,24)}</i><span><b>${esc((i.spe||(cuSpec(c)?c.t:'Culte'))+(i.spe||cuSpec(c)?', ':' ')+j)}${H.length?'\u00a0à\u00a0'+H.map(hm).join(' et '):''}</b>${e?`<small>${esc(e)}</small>`:''}${a?`<small>${esc(a)}</small>`:''}</span><u>→</u></button>`}
/* Ce qui attend le responsable du culte se lit dans « Ce qui vous attend » */
{const f=dsAtt;dsAtt=function(R){const L=[];try{if(cuPeut()){const d=cuNext().d,X=cuLs(d);if(cuWait(X).length)L.push({t:'Une ligne du culte attend votre accord',a:`data-a="cond" data-k="${d}"`,l:'Lire'});if(X.some(x=>x.ty==='mod'&&x.z==='u_'+cuMe()))L.push({t:'On vous demande une modification pour le culte',a:`data-a="cond" data-k="${d}"`,l:'Voir'})}}catch(e){}return [...L,...f(R)]}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const m=document.getElementById('main');if(!m||ui.view||ui.tab!=='jour'||ui.inEsp||cpageParam()||FICHE||INSCR||m.querySelector('.cuacc'))return;const h=cuAcc();if(!h)return;const c=m.querySelector("[data-cs=semaine]")||m.querySelector("[data-cs=service]");if(c)c.insertAdjacentHTML('beforeend',h);else{const t=m.querySelector('#dsToday')||m.querySelector('#dsJr .pracc');if(t)t.insertAdjacentHTML('beforebegin',h)}}catch(e){console.warn('culte',e)}}}
/* Au téléphone, l'onglet ouvert se glisse sous les yeux */
{const f=postRender;postRender=function(){f.apply(this,arguments);if(!ui.view||ui.view.type!=='cond')return;const b=document.querySelector('#main .cuts button.on'),p=b&&b.parentElement;if(p&&p.scrollWidth>p.clientWidth)p.scrollLeft=b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2}}
