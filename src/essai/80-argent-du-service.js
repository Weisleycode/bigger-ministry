/* ---------- L'argent d'un service, tenu par le serveur (28 déc. 2026) ----------
   Le montant de l'année, les demandes, les accords : ils passaient par le fil que reçoivent tous les membres, et seul l'écran les cachait.
   Ils passent par pub/{c}/dbud/{z}_{service}__{personne} : lu par le responsable de CE service, la trésorerie et le ministre principal.
   dem = demandes et entrées, écrites par le service ; acc = montant, accords et totaux, écrits par la trésorerie ou la direction.
   Tant que le serveur ne connaît pas cette place (règles pas encore publiées), rien ne change : l'ancien chemin sert encore. */
var dbCle='',dbVu=0,dbWarn=0;
const dbK=()=>'bm-dbok-'+chCode();
function dbOk(){try{return ppIn()&&localStorage.getItem(dbK())==='1'}catch(e){return false}}
/* La fiche du fil commun, sans rien qui parle d'argent */
function dbSans(o){if(!dbOk())return o;delete o.exp;delete o.inc;delete o.alloc;delete o.dec;delete o.led;if(o.plan)o.plan=o.plan.map(p=>{if(!p||!('b' in p))return p;const {b,...r}=p;return r});return o}
const dbTete=()=>eqMp()||gP()||plA(myUid(),'finances')||plA(myUid(),'tresorier')?1:0;
const dbMoi=k=>{const p=plA(myUid(),k);return !!(p&&p.l==='resp')};
/* Le serveur connaît-il cette place ? Une lecture suffit, et la réponse est gardée */
async function dbLire(){const c=chCode(),out=[],T=dbTete(),K=T?[null]:Object.values(S.places||{}).filter(p=>p.u===myUid()&&p.st==='active'&&p.l==='resp').map(p=>p.k);let bon=0;
 for(const k of K)try{const j=k?await fsReq('POST','pub/'+c+':runQuery',{structuredQuery:{from:[{collectionId:'dbud'}],where:{fieldFilter:{field:{fieldPath:'k'},op:'EQUAL',value:{stringValue:k}}},limit:100}}):await fsReq('GET','pub/'+c+'/dbud?pageSize=300');bon=1;
  (k?(Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>x.document):(j&&j.documents)||[]).forEach(d=>{const f=d.fields||{};try{out.push({id:decodeURIComponent(d.name.split('/').pop()),kind:'dbud',uid:f.uid.stringValue,z:f.z.stringValue,k:f.k.stringValue,at:+f.at.integerValue,o:JSON.parse(f.json.stringValue)})}catch(e){}})}catch(e){}
 /* Un adjoint ou un équipier ne lit pas ce budget : il demande seulement si la place existe, pour ne plus rien laisser dans le fil */
 if(!K.length&&!dbOk())try{await gmQ('pub/'+c,'dbud','uid','EQUAL',myUid());bon=1}catch(e){}
 if(bon&&!dbOk()){try{localStorage.setItem(dbK(),'1')}catch(e){}setTimeout(()=>{try{dptShare()}catch(e){}},0)}return out}
{const f=feedList;feedList=async function(){const L=await f();if(!ppIn()||!placeOn())return L;let X=[];try{X=await dbLire()}catch(e){}return L.concat(X)}}
/* Ce qui arrive : le serveur a déjà vérifié qui l'a écrit */
{const f=svcApply;svcApply=function(L){f(L);(L||[]).filter(x=>x.kind==='dbud'&&DEPTS[x.k]).forEach(x=>{const o=x.o||{},D=dptS(x.k);
  if(x.z==='dem'){D.exp=mergeById(D.exp,o.exp);D.inc=mergeById(D.inc,o.inc);D.pb=D.pb||{};Object.entries(o.pb||{}).forEach(([i,v])=>{const c=D.pb[i];if(!c||(+v.u||0)>=(+c.u||0))D.pb[i]=v})}
  else{Object.entries(o.dec||{}).forEach(([i,v])=>{const c=D.dec[i];if(!c||(+v.at||0)>(+c.at||0))D.dec[i]=v});if(o.alloc&&(!D.alloc||(+o.alloc.at||0)>(+D.alloc.at||0)))D.alloc=o.alloc;if(o.led&&(!D.led||(+o.led.at||0)>(+D.led.at||0)))D.led=o.led}});
 if(dbOk())Object.keys(S.dpt||{}).forEach(k=>{const D=dptS(k);if(D.pb)D.plan.forEach(p=>{const v=D.pb[p.id];if(v&&!('b' in p))p.b=v.b});
  /* Sur le téléphone d'un équipier ou d'un adjoint, ce que l'ancien fil avait déposé s'en va */
  if(placeOn()&&!dbTete()&&!dbMoi(k)&&plA(myUid(),k)){D.exp=[];D.inc=[];D.dec={};delete D.alloc;delete D.led;delete D.pb;D.plan.forEach(p=>{delete p.b})}})}}
/* Ce qui part */
async function dbPut(z,k,o){const js=JSON.stringify(o),key='bm-dbud-'+z+'-'+k+'-'+myUid();if(localStorage.getItem(key)===js)return;
 try{await feedJoin();await fsReq('PATCH','pub/'+chCode()+'/dbud/'+encodeURIComponent(z+'_'+k+'__'+myUid()),gmF({json:js,at:Date.now(),uid:myUid(),k,z}));localStorage.setItem(key,js)}
 catch(e){cloud.shareErr=e.message;if(dmDenied(e)&&Date.now()-dbWarn>60000){dbWarn=Date.now();toast('Gardé sur votre appareil : votre place n’est pas encore inscrite pour ce budget.')}}}
{const f=dptShare;dptShare=function(){const r=f.apply(this,arguments);if(!dbOk()||!shareOn()||!realMember()||!placeOn())return r;const me=myUid(),T=dbTete();
 Object.keys(S.dpt||{}).filter(k=>DEPTS[k]).forEach(k=>{const D=dptS(k),a=dbMoi(k)||T;if(!a)return;
  const pb={};D.plan.forEach(p=>{if(p&&p.id&&+p.b)pb[p.id]={b:+p.b,u:+p.u||0}});if(D.exp.length||D.inc.length||Object.keys(pb).length)dbPut('dem',k,{exp:D.exp,inc:D.inc,pb});
  if(T){const dec={};Object.entries(D.dec).forEach(([i,v])=>{if(v.u===me)dec[i]=v});const al=D.alloc&&D.alloc.u===me?D.alloc:null,led=D.led&&D.led.u===me?D.led:null;if(Object.keys(dec).length||al||led)dbPut('acc',k,{dec,alloc:al,led})}});return r}}
