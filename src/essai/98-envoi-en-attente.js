/* ---------- Écrit sans réseau, envoyé tout seul au retour (29 déc. 2026) ----------
   Avant : une nouvelle, un vote, une annonce ou une décision écrits pendant une coupure restaient sur l'appareil, pour toujours, et l'auteur les croyait partis.
   Chaque écriture du fil de l'église qui échoue faute de réseau est gardée ici, une par adresse, et repart avec l'heure du départ. Un refus du serveur, lui, n'est pas retenté. */
const eaK=()=>'bm-att-'+chCode()+'-'+myUid(),eaL=()=>{try{return JSON.parse(localStorage.getItem(eaK())||'{}')||{}}catch(e){return {}}},eaW=o=>{try{Object.keys(o).length?localStorage.setItem(eaK(),JSON.stringify(o)):localStorage.removeItem(eaK())}catch(e){}};
const eaOk=(m,p)=>(m==='PATCH'||m==='DELETE')&&ppIn()&&new RegExp('^pub/'+chCode()+'/(feed|annmin|annmr|anneq)/[^/?]+$').test(p),eaRes=e=>!(e&&e.code)||e.code>=500||e.code===429;
let eaB=0,eaT=0;
{const f=fsReq;fsReq=async function(m,p,b){if(!eaOk(m,p))return f.apply(this,arguments);const u=myUid();try{const r=await f.apply(this,arguments);if(u===myUid()){const o=eaL();if(o[p]){delete o[p];eaW(o)}}return r}catch(e){if(eaRes(e)&&u&&u===myUid()){const o=eaL();delete o[p];o[p]={m,b,t:Date.now()};const K=Object.keys(o);K.slice(0,Math.max(0,K.length-200)).forEach(k=>delete o[k]);eaW(o)}else if(e&&e.code){const o=eaL();if(o[p]){delete o[p];eaW(o)}}throw e}}}
async function eaPart(){if(eaB||!ppIn()||!shareOn()||!realMember()||navigator.onLine===false)return 0;const o=eaL(),K=Object.keys(o);if(!K.length)return 0;eaB=1;eaT=Date.now();let n=0;const u=myUid();try{for(const p of K){if(u!==myUid())break;const x=eaL()[p];if(!x)continue;if(x.b&&x.b.fields&&x.b.fields.at)x.b.fields.at={integerValue:String(Date.now())};try{await fsReq(x.m,p,x.b);n++}catch(e){if(eaRes(e))break}}}finally{eaB=0}
 if(n)toast(n>1?'Ce qui attendait le réseau est parti ('+n+').':'Ce qui attendait le réseau est parti.');return n}
{const f=feedPull;feedPull=async function(){const r=await f.apply(this,arguments);if(Date.now()-eaT>5000)await eaPart();return r}}
addEventListener('online',()=>setTimeout(()=>eaPart().catch(()=>{}),1500));
