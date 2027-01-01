/* ---------- Qui conduit le culte : gardé par le serveur ----------
   Le fil commun arrive chez tous les membres. Les noms vivent donc à part :
   pub/{c}/moder/{mois} et pub/{c}/moder/tour : lus par ceux qui conduisent, l'équipe de conduite, ceux qui choisissent et le ministre principal ;
   pub/{c}/moder/{mois}/r : « je ne peux pas », lu par la personne et par ceux qui choisissent ;
   pub/{c}/modv : la preuve, lue par tous, que telle personne conduit ce jour-là. Elle n'existe qu'une fois qu'elle prépare ou valide ce culte.
   Une désignation venue du serveur porte sv = 1. */
var mdV=new Set(),mdS={at:0,busy:0,ref:0,leg:[]};
const mdP=x=>'pub/'+chCode()+'/moder'+(x?'/'+x:'');
const mdLead=()=>canDesig()||isAdm()||quA(myUid(),'ad');
const mdD=v=>/^\d{4}-\d\d-\d\d$/.test(v||'');
const mdCd=c=>c&&typeof c==='object'?{n:cuZS(c.n,80),uid:cuZS(c.uid,128),...(Array.isArray(c.L)?{L:c.L.slice(0,3).map(n=>cuZS(n,80)),U:(Array.isArray(c.U)?c.U:[]).slice(0,3).map(u=>cuZS(u,128))}:{}),by:cuZS(c.by,80),instr:cuZS(c.instr,80),at:+c.at||0,...(c.pv?{pv:1}:{}),...(+c.ra?{ra:+c.ra}:{}),...(+c.fi?{fi:+c.fi}:{}),...(/^\d\d:\d\d$/.test(c.h||'')?{h:c.h}:{}),...(['oui','non'].includes(c.rp)?{rp:c.rp,rpa:+c.rpa||0}:{}),...(c.off?{off:1}:{}),sv:1}:null;
const mdLu=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json||'{}')||{}}catch(e){}return {id:decodeURIComponent(d.name.split('/').pop()),us:Array.isArray(o.us)?o.us:[],at:+o.at||0,j,ut:d.updateTime||''}};
const mdQ=(col,w)=>fsReq('POST','pub/'+chCode()+':runQuery',{structuredQuery:{from:[{collectionId:col}],...(w?{where:w}:{}),limit:100}}).then(j=>(Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>x.document));
/* Écrire un mois : on relit d'abord, pour garder ce qu'une autre personne vient de choisir ; si elle écrit au même instant, on recommence */
async function mdEcrit(m,N){mdS.ref=0;if(!ppIn()||!dmOn())return false;for(let i=0;i<4;i++){try{await feedJoin();await mdConf();const d=await fsReq('GET',mdP(m)),D={};if(d)Object.entries(mdLu(d).j.D||{}).forEach(([k,c])=>{if(mdD(k)){const x=mdCd(c);if(x)D[k]=x}});
  Object.entries(N).forEach(([k,c])=>{if(!D[k]||+c.at>=D[k].at)D[k]=mdCd(c)});Object.values(D).forEach(c=>{delete c.sv});
  const us=[...new Set(Object.values(D).flatMap(moUs))].filter(Boolean),du=Object.entries(D).flatMap(([k,c])=>moUs(c).filter(Boolean).map(u=>k+'_'+u));
  await poCommit([['maj',mdP(m),{json:JSON.stringify({D}),us,du,uid:myUid(),at:Date.now()},d&&d.updateTime]]);
  /* Une preuve donnée à quelqu'un qui ne conduit plus ce jour-là s'en va */
  [...mdV].filter(x=>N[x.slice(0,10)]&&!du.includes(x)).forEach(x=>{mdV.delete(x);fsReq('DELETE','pub/'+chCode()+'/modv/'+x).catch(()=>{})});return true}
 catch(e){if(dmDenied(e)){mdS.ref=1;return false}if(![400,409,412].includes(e&&e.code))return false;await new Promise(r=>setTimeout(r,150+Math.random()*300))}}return false}
/* À qui le ministre principal a confié le choix : le serveur doit le savoir aussi */
async function mdConf(){if(!(condMpOnly()||isAdm())||!(S.condWho||{}).w)return;const w=condWho(),k='bm-modw-'+chCode();if(localStorage.getItem(k)===w+(S.condWho.at||''))return;await fsReq('PATCH','pub/'+chCode()+'/acl/mod',gmF({w,uid:myUid(),at:Date.now()}));try{localStorage.setItem(k,w+(S.condWho.at||''))}catch(e){}}
async function mdTourPut(){if(!dmOn())return;const {mode,fixe,list,per,at,by}=S.moder,us=[...new Set([...(list||[]),...String(fixe||'').split(/\s*(?:,|;|\bet\b)\s*/)].filter(Boolean).map(moUid).filter(Boolean))];try{await mdConf();await fsReq('PATCH',mdP('tour'),gmF({json:JSON.stringify({mode,fixe:fixe||'',list:list||[],per:per||1,at,by}),us,du:[],uid:myUid(),at:Date.now()}));mdS.tourKo=0}catch(e){mdS.tourKo=1;toast(dmDenied(e)?'Le serveur n’accepte pas ce compte pour régler le tour de rôle.':'Le tour de rôle n’est pas encore enregistré : vérifiez Internet.')}}
/* La réponse de la personne choisie : vu, oui, ou « je ne peux pas » (non) */
async function mdRep(d,v){const at=Date.now(),ok=()=>{((S.moR=S.moR||{})[d]=S.moR[d]||{})[myUid()]={v,at};return true};if(!ppIn())return ok();if(!dmOn())return false;try{await fsReq('PATCH',mdP(d.slice(0,7))+'/r/'+d+'_'+myUid(),gmF({d,uid:myUid(),at,v}));return ok()}catch(e){return false}}
const mdNon=d=>mdRep(d,'non');
/* La preuve, juste avant d'envoyer un déroulé que l'on conduit */
{const f=feedPut;feedPut=async function(kind,id,o){if(kind==='cond'&&ppIn()&&o&&mdD(o.d)&&condDayMe(o.d)&&!mdV.has(o.d+'_'+myUid()))try{const i=o.d+'_'+myUid();await fsReq('PATCH','pub/'+chCode()+'/modv/'+i,gmF({d:o.d,uid:myUid(),at:Date.now()}));mdV.add(i)}catch(e){}return f.apply(this,arguments)}}
const mdProuve=d=>{const u=[...mdV].filter(x=>x.startsWith(d+'_')).map(x=>x.slice(11)),n=u.map(envNm).filter(Boolean);return n.length?{n:n.join(' et '),L:n,U:u,uid:''}:null};

/* ---------- Lire ---------- */
async function mdPull(force){if(!ppIn()||!dmOn()||mdS.busy||cpageParam()||!force&&Date.now()-mdS.at<(moVoit()?60000:240000))return;mdS.busy=1;mdS.at=Date.now();const me=myUid(),lead=mdLead(),n0=ecN,img=()=>JSON.stringify([S.condDay,S.condNon,S.moR,S.moder,[...mdV]]),was=img();
 try{const tout=lead||cuSv().some(x=>x.k==='conduite'),moi={fieldFilter:{field:{fieldPath:'us'},op:'ARRAY_CONTAINS',value:{stringValue:me}}};let R;
  /* Un droit changé entre-temps : on redemande seulement ce qui me concerne */
  try{R=await mdQ('moder',tout?null:moi)}catch(e){if(!tout||!dmDenied(e))throw e;R=await mdQ('moder',moi)}
  const V=cuPeut()?await mdQ('modv',{fieldFilter:{field:{fieldPath:'d'},op:'GREATER_THAN_OR_EQUAL',value:{stringValue:addD(T(),-1)}}}):[];
  const rep={},non={},pose=o=>{if(!mdD(o.d)||!o.uid)return;(rep[o.d]=rep[o.d]||{})[o.uid]={v:['oui','vu'].includes(o.v)?o.v:'non',at:+o.at||0};if(rep[o.d][o.uid].v==='non')(non[o.d]=non[o.d]||[]).push(o)};if(lead)for(const x of R.filter(x=>{const i=x.name.split('/').pop();return i!=='tour'&&i>=T().slice(0,7)})){const i=x.name.split('/').pop(),j=await fsReq('GET',mdP(i)+'/r?pageSize=200').catch(()=>null);((j&&j.documents)||[]).map(gmU).forEach(pose)}
  /* Mes propres réponses, données peut-être sur un autre appareil */
  else await Promise.all(R.map(mdLu).flatMap(x=>Object.entries(x.j.D||{}).filter(([d,c])=>mdD(d)&&d>=T()&&moUs(c).includes(me)).map(([d])=>fsReq('GET',mdP(x.id)+'/r/'+d+'_'+me).then(o=>{if(o)pose(gmU(o))}).catch(()=>{}))));
  if(ecPasse(n0,/\/moder(\/|$)/)){mdS.at=0;return}
  const M=R.map(mdLu),C=S.condDay=S.condDay||{},a=T().slice(0,7),vu=new Set();
  M.filter(x=>x.id!=='tour').forEach(x=>Object.entries(x.j.D||{}).forEach(([d,c])=>{if(!mdD(d)||d.slice(0,7)!==x.id)return;const y=mdCd(c);if(!y)return;vu.add(d);if(!C[d]||C[d].sv||y.at>=(+C[d].at||0))C[d]=y}));
  /* Ce que le serveur ne me donne plus s'en va de cet appareil ; ce qui venait de l'ancien fil ne reste que chez ceux qui choisissent */
  Object.keys(C).forEach(d=>{if(!vu.has(d)&&(C[d].sv?d.slice(0,7)>=a||!tout:!lead))delete C[d]});
  const t=M.find(x=>x.id==='tour');if(t){const m=t.j,at=+m.at||0;if(at>=(+S.moder.at||0))Object.assign(S.moder,{mode:['fixe','tour','manuel'].includes(m.mode)?m.mode:'manuel',fixe:lsT(m.fixe,300),list:(Array.isArray(m.list)?m.list:[]).slice(0,60).map(n=>lsT(n,80)).filter(Boolean),per:Math.min(3,Math.max(1,+m.per||1)),at,by:lsT(m.by,80)})}else if(!lead)Object.assign(S.moder,{list:[],fixe:'',at:0});
  S.moR=rep;Object.keys(S.condNon||{}).forEach(d=>{const x=S.condNon[d],r=(rep[d]||{})[x.u];if(r&&r.v!=='non'&&r.at>=x.at)delete S.condNon[d]});
  if(lead)Object.entries(non).forEach(([d,L])=>{const x=L.filter(o=>o.uid!==me&&condDayU(d,o.uid)).sort((p,q)=>q.at-p.at)[0],N=S.condNon=S.condNon||{};if(x&&!(N[d]&&N[d].at>=x.at))N[d]={u:x.uid,n:envNm(x.uid)||'La personne désignée',at:x.at}});
  else{Object.keys(S.condNon||{}).forEach(d=>{if(S.condNon[d].u!==me)delete S.condNon[d]});Object.keys(non).forEach(d=>{(S.condNon=S.condNon||{})[d]={u:me,n:lsMoi(),at:rep[d][me].at}})}
  mdV=new Set(V.map(gmU).filter(o=>mdD(o.d)).map(o=>o.d+'_'+o.uid));
  if(lead)await mdMig(vu,!!t)}
 catch(e){mdS.er=e&&e.message}finally{mdS.busy=0}
 if(was!==img()){save();envRe()}}
/* Les noms choisis avant la version 230 rejoignent le coin protégé, puis quittent le fil commun */
async function mdMig(vu,t){const C=S.condDay,Q={};Object.keys(C).filter(d=>d>=T()&&!C[d].sv&&!vu.has(d)).forEach(d=>(Q[d.slice(0,7)]=Q[d.slice(0,7)]||{})[d]=C[d]);for(const m of Object.keys(Q)){if(!await mdEcrit(m,Q[m]))return;Object.keys(Q[m]).forEach(d=>{C[d].sv=1})}
 if(!t&&+S.moder.at&&((S.moder.list||[]).length||S.moder.fixe)){await mdTourPut();if(mdS.tourKo)return}mdS.mig=1}
/* Chacun n'efface que ce qu'il a écrit lui-même : les noms une fois repris, et ses anciennes réponses */
{const f=svcApply;svcApply=function(L){f.apply(this,arguments);if(ppIn())mdS.leg=(L||[]).filter(x=>x.kind==='condd'&&x.uid===myUid()).map(x=>x.id)}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{mdPull().then(async()=>{if(!mdS.leg.length||mdS.lb)return;const L=mdS.leg.filter(i=>/^condn_/.test(i)?!mdLead()||mdS.mig:mdS.mig);if(!L.length)return;mdS.lb=1;try{for(const i of L)await feedDel(i);mdS.leg=mdS.leg.filter(i=>!L.includes(i))}finally{mdS.lb=0}}).catch(()=>{})}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(()=>mdPull(1),900)});
{const f=A.clOut;A.clOut=function(){mdV=new Set();mdS={at:0,busy:0,ref:0,leg:[]};return f.apply(this,arguments)}}
/* Désigner une seule date, dans « Préparer » : le même coin protégé, et « désigné » seulement quand le serveur a répondu */
['condDesig','condUndesig'].forEach(k=>{const f=A[k];A[k]=function(el){if(!ppIn())return f.apply(this,arguments);const d=el.dataset.k,av=(S.condDay||{})[d],t0=toast;let dit='';toast=m=>{dit=m};try{f.apply(this,arguments)}finally{toast=t0}const c=(S.condDay||{})[d];if(c===av){if(dit)toast(dit);return}
 return mdEcrit(d.slice(0,7),{[d]:c}).then(ok=>{if(ok)c.sv=1;else if(av)S.condDay[d]=av;else delete S.condDay[d];save();if(ok&&moBr()[d])delete moBr()[d];render();toast(ok?dit:mdS.ref?'Le serveur n’accepte pas ce compte pour choisir qui conduit.':'Pas enregistré : vérifiez Internet, puis recommencez.')})}});
{const f=A.condWhoSet;A.condWhoSet=function(){const r=f.apply(this,arguments);if(ppIn()&&dmOn())mdConf().catch(()=>toast('Votre choix est gardé ici, mais le serveur ne l’a pas encore. Il sera renvoyé à la prochaine ouverture.'));return r}}
