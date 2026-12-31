/* ---------- Le même compte sur plusieurs appareils : on réunit, on n'écrase plus ----------
   Avant : chaque appareil envoyait son espace entier, le dernier écrit effaçait l'autre.
   Maintenant : le serveur refuse un envoi parti d'une version dépassée. L'application lit alors la version
   du serveur et réunit les deux à partir de la dernière version commune (la « base »).
   La base est gardée à côté de l'espace, avec le compte à qui elle appartient. */
const DA_K=['id','uid','k','key','ref','pid','name','d'],DA_MAX=['jN','jSeenN','_at'];
const daO=x=>!!x&&typeof x==='object'&&!Array.isArray(x),daS=x=>JSON.stringify(x);
/* Une liste se suit par un repère propre à chaque élément, sinon par son contenu */
function daCle(L){const T=L.flat();if(!T.length||!T.every(daO))return null;
 return DA_K.find(k=>L.every(l=>{const v=l.map(x=>x[k]);return v.every(x=>x!==undefined&&x!==null&&x!=='')&&new Set(v.map(String)).size===v.length}))||null}
function daRep(l,k){const n={};return l.map(x=>{const s=k?String(x[k]):daS(x);n[s]=(n[s]||0)+1;return s+'#'+n[s]})}
/* Deux textes changés chacun de son côté : on garde les deux */
function daTexte(b,m,t,moi){if(m.includes(t))return m;if(t.includes(m))return t;const long=x=>x.length>=80||/\n/.test(x),lien=x=>/^(data:|https?:|blob:|[[{])/.test(x);
 if(lien(m)||lien(t)||(!long(m)&&!long(t)&&!(b&&m.startsWith(b)&&t.startsWith(b))))return moi?m:t;
 const h=/<(p|div|br|b|i|ul|h\d)\b/i.test(m+t);if(b&&m.startsWith(b)&&t.startsWith(b))return t+(h?'<br>':'\n')+m.slice(b.length).trim();
 return t+(h?'<p>Écrit sur l’autre appareil :</p>':'\n\nÉcrit sur l’autre appareil :\n')+m}
/* b = base commune, m = cet appareil, t = le serveur, moi = cet appareil a écrit en dernier */
function daUnir(b,m,t,moi,cle){const M=daS(m),V=daS(t);if(M===V)return m;const B=daS(b);if(b!==undefined&&M===B)return t;if(b!==undefined&&V===B)return m;
 if(m===undefined)return t;if(t===undefined)return m;
 if(daO(m)&&daO(t)){const o={},b0=daO(b)?b:{};new Set([...Object.keys(t),...Object.keys(m)]).forEach(k=>{const v=daUnir(b0[k],m[k],t[k],moi,k);if(v!==undefined)o[k]=v});return o}
 if(Array.isArray(m)&&Array.isArray(t)){if([...m,...t].some(x=>typeof x==='number'))return moi?m:t;
  const b0=Array.isArray(b)?b:[],k=daCle([b0,m,t]),R=[b0,m,t].map(l=>daRep(l,k)),I=R.map((r,i)=>new Map(r.map((s,j)=>[s,[b0,m,t][i][j]])));
  const ordre=daS(R[1])!==daS(R[0]),P=ordre?1:2,Q=ordre?2:1,suite=R[P].slice();R[Q].forEach((s,i)=>{if(I[P].has(s))return;let j=i-1;while(j>=0&&!suite.includes(R[Q][j]))j--;suite.splice(j<0?0:suite.indexOf(R[Q][j])+1,0,s)});
  return suite.map(s=>daUnir(I[0].get(s),I[1].get(s),I[2].get(s),moi)).filter(x=>x!==undefined)}
 if(typeof m==='number'&&typeof t==='number'&&DA_MAX.includes(cle))return Math.max(m,t);
 if(typeof m==='string'&&typeof t==='string')return daTexte(typeof b==='string'?b:'',m,t,moi);
 return moi?m:t}
/* Mettre à jour sans remplacer les objets que l'écran ouvert utilise déjà */
function daDans(c,s){if(daO(c)&&daO(s)){Object.keys(c).forEach(k=>{if(!(k in s))delete c[k]});Object.keys(s).forEach(k=>{c[k]=daDans(c[k],s[k])});return c}
 if(Array.isArray(c)&&Array.isArray(s)){const k=daCle([c,s]);if(!k){if(daS(c)!==daS(s))c.splice(0,c.length,...s);return c}const I=new Map(c.map(x=>[String(x[k]),x]));c.splice(0,c.length,...s.map(x=>I.has(String(x[k]))?daDans(I.get(String(x[k])),x):x));return c}
 return s}
/* La base et l'espace gardés sur l'appareil viennent toujours du même onglet */
const daMoi=Math.random().toString(36).slice(2),daCB='bm-synced-base-'+K,daCT='bm-synced-tab-'+K;let daB;
function daBase(){if(daB===undefined){daB=null;try{const x=JSON.parse(localStorage.getItem(daCB)||'null');if(x&&x.u&&typeof x.j==='string')daB=x}catch(e){}}return daB&&daB.u===(authGet()||{}).uid&&daB.s===stateKey()?daB:null}
function daGarde(){try{if(daB)localStorage.setItem(daCB,JSON.stringify(daB));else localStorage.removeItem(daCB);localStorage.setItem(daCT,daMoi)}catch(e){try{localStorage.removeItem(daCB)}catch(x){}}}
function daPose(j,ut){daB={u:authGet().uid,s:stateKey(),j,ut:ut||'',t:Date.now()};flush();daGarde();try{localStorage.setItem('bm-synced-'+K,'1')}catch(e){}}
function daMien(){try{if(localStorage.getItem(daCT)!==daMoi){daBase();daGarde()}}catch(e){}}
{const f=cloudPushSoon;cloudPushSoon=function(){if(CLOUD_OK&&signedIn())daMien();return f()}}
addEventListener('pagehide',()=>{if(CLOUD_OK&&signedIn()&&S)daMien()});
/* Un texte en cours ou un formulaire ouvert : on attend avant de changer ce que l'écran utilise */
function daOccupe(){const a=document.activeElement,c='input,textarea,select,[contenteditable]';return !!((a&&a!==document.body&&a.matches(c))||(ui.modal&&document.querySelector('#modal :is('+c+')')))}
let daAttend=0;
/* Des années de notes et de prédications : au-delà de ce qu'une fiche accepte, l'espace est envoyé compressé (gz). Une application plus ancienne ne sait pas le lire, et ne l'écrase pas. */
const DA_GRAND=900000,daPoids=t=>new Blob([t]).size;
async function daGz(js){const b=await new Response(new Blob([js]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return cfB(new Uint8Array(b))}
async function daClair(d){const z=d&&d.fields&&d.fields.gz&&d.fields.gz.bytesValue;if(z&&!(d.fields.json||{}).stringValue)d.fields.json={stringValue:await new Response(new Blob([Uint8Array.from(atob(z),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()};return d}
async function daCorps(js){if(daPoids(js)<=DA_GRAND)return fsJson(js);const non=()=>{throw new Error('Votre espace est trop rempli pour être enregistré en ligne')};if(!window.CompressionStream)non();const z=await daGz(js);if(z.length*.75>1000000)non();const o=fsJson('');o.fields.gz={bytesValue:z};return o}
async function daLire(){const d=await daClair(await fsReq('GET',stateKey()));const r=fsRead(d);return r&&r.json?{json:r.json,at:r.at,ut:d.updateTime||''}:null}
/* Réunit ce qui est ici et ce qui est sur le serveur ; rend le texte à envoyer, ou '' si rien n'est à envoyer */
function daReunir(d){const b=daBase(),ici=JSON.stringify(S),moi=(+S._at||0)>=(+d.at||0);const T0=JSON.parse(d.json),M=daUnir(b?JSON.parse(b.j):undefined,JSON.parse(ici),T0,moi);
 const js=JSON.stringify(M),neuf=js!==ici,envoi=daS({...M,_at:0})!==daS({...T0,_at:0});
 if(neuf&&daOccupe()){daAttend=1;return {js:envoi?js:'',apres:ici}}
 if(neuf){daDans(S,JSON.parse(js))}daAttend=0;
 return {js:envoi?js:'',apres:envoi?js:d.json,neuf}}
/* Envoi refusé par le serveur si quelqu'un a écrit depuis la version « ut » ('' = rien n'existe encore) */
async function daEcrire(js,ut){const corps=await daCorps(js),t=await idToken();if(!t)throw new Error('non connecté');const base=FS.replace(/\/$/,'');
 const r=await fetch(base+':commit',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({writes:[{update:{name:base.slice(base.indexOf('projects/')).replace('%28default%29','(default)')+'/'+stateKey(),...corps},currentDocument:ut?{updateTime:ut}:{exists:false}}]})});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error((j.error&&j.error.message)||('HTTP '+r.status)),{code:r.status,st:(j.error||{}).status||''});return ((j.writeResults||[])[0]||{}).updateTime||j.commitTime||''}
const daDepasse=e=>/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND/.test(e.st||'')||e.code===409;
async function daEnvoyer(){let fini=false,neuf=false,js=JSON.stringify(S),apres=js,ut=(daBase()||{}).ut||'';
 for(let i=0;i<6&&!fini;i++){let r='';
  if(!ut){const d=await daLire();if(d){const x=daReunir(d);neuf=neuf||!!x.neuf;if(!x.js){daPose(x.apres,daAttend?'':d.ut);fini=true;break}js=x.js;apres=x.apres;ut=d.ut}}
  try{r=await daEcrire(js,ut)}catch(e){if(!daDepasse(e))throw e;if(i>0)await new Promise(x=>setTimeout(x,150+Math.random()*500))}
  if(r){daPose(apres,daAttend?'':r);fini=true}else{ut='';apres=js=JSON.stringify(S)}}
 if(!fini)throw new Error('La synchronisation reprendra dans un instant');return neuf}
let daFile=Promise.resolve();
function daTour(f){const p=daFile.then(f,f);daFile=p.catch(()=>{});return p}
/* Ce qui arrive du serveur ne redessine jamais pendant que l'on écrit : on attend que la fenêtre ou le champ soit quitté */
var rdT=0;function rendreDoux(){clearTimeout(rdT);if(ui.modal||daOccupe()){rdT=setTimeout(rendreDoux,1200);return}render()}
function daEcran(n){if(!n)return;try{applyTheme()}catch(e){}if(!ui.modal&&!daOccupe())render()}
cloudPush=function(){return daTour(async()=>{if(!signedIn())return;try{const n=await daEnvoyer();cloud.state='ok';cloud.last=Date.now();cloud.err='';daEcran(n);pubEventsCloud()}catch(e){cloud.state='err';cloud.err=e.message}})};
cloudPull=async function(){if(!CLOUD_OK||!signedIn())return;
 await daTour(async()=>{cloud.pulling=1;try{const d=await daLire(),b=daBase(),premier=!localStorage.getItem('bm-synced-'+K)||(daB&&!b);
  if(d&&premier){/* La page de l'église enregistrée à l'instant sur cet appareil est plus récente que l'espace gardé en ligne */const pg=S.chW||Date.now()-pgLoc<6e4?JSON.stringify([S.church,S.chB,S.chW,S.chPub]):'';daDans(S,JSON.parse(d.json));if(pg)[S.church,S.chB,S.chW,S.chPub]=JSON.parse(pg);S._at=d.at;daPose(JSON.stringify(S),d.ut);cloud.pulling=0;daEcran(1);toast('Vos données sont à jour sur cet appareil')}
  else{cloud.pulling=0;if(b&&d&&d.ut===b.ut&&daS({...S,_at:0})===daS({...JSON.parse(b.j),_at:0})){/* rien de nouveau */}else{if(daB)daB.ut='';daEcran(await daEnvoyer())}}
  cloud.state='ok';cloud.last=Date.now();cloud.err=''}catch(e){cloud.state='err';cloud.err=e.message}finally{cloud.pulling=0}});
 try{await cloudPullPub()}catch(e){}};
/* Ce que l'autre appareil a écrit arrive seul : au retour dans l'application, puis chaque minute tant qu'elle est à l'écran */
async function daVoir(){if(!CLOUD_OK||!signedIn()||FICHE||INSCR||document.visibilityState!=='visible'||!localStorage.getItem('bm-synced-'+K))return;if(daAttend&&daOccupe())return;
 try{const b=daBase();const d=await fsReq('GET',stateKey()+'?mask.fieldPaths=at');if(d&&(!b||d.updateTime!==b.ut))await cloudPull();else if(cloud.state==='err')cloudPushSoon()}catch(e){}}
try{if(CLOUD_OK){setInterval(daVoir,60000);addEventListener('online',()=>{cloudPushSoon();setTimeout(daVoir,1500)});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(daVoir,400);else if(signedIn()&&S&&!cloud.pulling){const b=daBase();if(b&&b.j!==JSON.stringify(S))cloudPush()}})}}catch(e){}
/* Deux onglets du même navigateur : ce que l'un enregistre, l'autre le réunit aussitôt (à partir de la plus ancienne des deux bases) */
addEventListener('storage',e=>{try{if(!e.newValue||String(e.key).replace(/^essai:/,'')!==K||!signedIn()||!S)return;const b=daBase(),o=JSON.parse(localStorage.getItem(daCB)||'null');if(!b||!o||o.u!==b.u||o.s!==b.s)return;
 const ici=JSON.stringify(S),lui=JSON.parse(e.newValue),V=daUnir(JSON.parse(((o.t||0)<(b.t||0)?o:b).j),JSON.parse(ici),lui,(+S._at||0)>=(+lui._at||0)),sans=x=>daS({...x,_at:0});if(sans(V)===sans(JSON.parse(ici)))return;
 daDans(S,V);b.ut='';if(sans(V)!==sans(lui))save();if(!ui.modal&&!daOccupe())render()}catch(x){}});
