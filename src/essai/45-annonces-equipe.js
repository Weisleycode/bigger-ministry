/* ---------- « Mon équipe seulement » : tenu par le serveur (27 déc. 2026) ----------
   Une annonce, un sondage ou une nouvelle pour une seule équipe ne passe plus par le fil que tous les membres reçoivent :
   pub/{c}/anneq/{id}, lu par l'équipe du service (places actives) et par le ministre principal. */
const eqDe=a=>typeof a==='string'&&a.slice(0,5)==='dept:'?a.slice(5):null;
function eqKey(kind,o){if(!o||typeof o!=='object')return null;let a=null;if(kind==='ann'||kind==='news'||kind==='poll')a=o.aud;else if(kind==='annst')a=((S.annonces||[]).find(y=>y.id===o.ann)||{}).aud;else if(kind==='vote')a=((S.polls||[]).find(y=>y.id===o.poll)||{}).aud;else if(kind==='react'||kind==='word')a=((S.news||[]).find(y=>y.id===o.news)||{}).aud;const k=eqDe(a);return k&&DEPTS[k]?k:null}
const eqMp=()=>iAmMp()||aclHas('mp');
const eqIn=k=>eqMp()||placeOn()&&Object.values(S.places||{}).some(p=>p.u===myUid()&&p.k===k&&p.st==='active');
var eqIds={},eqWarn=0;
const eqDoc=(kind,o,k)=>gmF({json:JSON.stringify(o),at:Date.now(),uid:myUid(),kind,k});
{const p=feedPut;feedPut=async function(kind,id,obj){const k=ppIn()?eqKey(kind,obj):null;if(!k)return p(kind,id,obj);if(!shareOn()||!realMember())return;
 const non=t=>{if(Date.now()-eqWarn>4000){eqWarn=Date.now();toast(t)}};if(!eqIn(k)){non('Gardé sur votre appareil : votre place dans cette équipe n’est pas encore inscrite. Le ministre principal l’inscrit dans « Qui sert où ».');return}
 try{await feedJoin();await fsReq('PATCH','pub/'+chCode()+'/anneq/'+encodeURIComponent(id),eqDoc(kind,obj,k));eqIds[id]=1}catch(e){cloud.shareErr=e.message;if(dmDenied(e))non('L’annonce n’est pas partie : seul un responsable de l’équipe peut l’envoyer.')}}}
{const p=feedDel;feedDel=async function(id){if(eqIds[id]){delete eqIds[id];try{await fsReq('DELETE','pub/'+chCode()+'/anneq/'+encodeURIComponent(id))}catch(e){}return}return p(id)}}
async function eqList(){const c=chCode(),out=[],rd=d=>{const f=d.fields||{};try{const id=decodeURIComponent(d.name.split('/').pop());out.push({id,kind:f.kind.stringValue,uid:f.uid.stringValue,at:+f.at.integerValue,o:JSON.parse(f.json.stringValue),prot:'anneq'});eqIds[id]=1}catch(e){}};
 if(eqMp()){const j=await fsReq('GET','pub/'+c+'/anneq?pageSize=300');((j&&j.documents)||[]).forEach(rd);return out}
 const K=placeOn()?[...new Set(Object.values(S.places||{}).filter(p=>p.u===myUid()&&p.st==='active').map(p=>p.k))]:[];
 for(const k of K)try{const j=await fsReq('POST','pub/'+c+':runQuery',{structuredQuery:{from:[{collectionId:'anneq'}],where:{fieldFilter:{field:{fieldPath:'k'},op:'EQUAL',value:{stringValue:k}}},limit:300}});(Array.isArray(j)?j:[]).filter(x=>x.document).forEach(x=>rd(x.document))}catch(e){}
 return out}
/* Ce que j'avais déjà envoyé dans le fil commun passe dans la case de l'équipe, puis quitte le fil */
async function eqMigre(L){const me=myUid();for(const x of L.filter(x=>x.uid===me&&!x.prot)){const k=eqKey(x.kind,x.o);if(!k||!eqIn(k))continue;try{await fsReq('PATCH','pub/'+chCode()+'/anneq/'+encodeURIComponent(x.id),eqDoc(x.kind,x.o,k));await fsReq('DELETE','pub/'+chCode()+'/feed/'+encodeURIComponent(x.id));eqIds[x.id]=1}catch(e){}}}
{const f=feedList;feedList=async function(){const L=await f();if(!ppIn())return L;let X=[];try{X=quFiltre(await eqList())}catch(e){}try{eqMigre(L)}catch(e){}
 /* Une ancienne copie restée dans le fil n'est montrée qu'à l'équipe */
 const vu=new Set(X.map(x=>x.id));return L.filter(x=>{if(vu.has(x.id))return false;const k=eqKey(x.kind,x.o);return !k||x.uid===myUid()||eqIn(k)}).concat(X)}}
{const f=seesAud;seesAud=function(a){const k=eqDe(a);return k&&ppIn()?eqMp()||mySvc().some(x=>x.k===k):f(a)}}
