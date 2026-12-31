/* Une vraie église sur l'émulateur, ouverte comme une personne l'ouvre : la session est dans l'appareil, l'application démarre d'elle-même,
   et un rechargement est un vrai rechargement. Sept comptes ; seul l'essentiel est montré (98-z-tri.js), comme à l'essai de janvier.
   Utilisé par decouverte.js et tests-gestes-de-la-vraie-vie.js. */
const {banc,req,tok,at,W}=require('./banc.js');
const RO={pas:['principal'],min:['ministre'],adm:['membre','admin'],res:['membre','resp'],equ:['membre'],tre:['membre'],fid:['membre']};
const PN={pas:['Elie','Vasseur'],min:['Rose','Martel'],adm:['Ines','Marchal'],res:['Yannick','Garcin'],equ:['Theo','Lambert'],tre:['Paul','Renard'],fid:['Nina','Costa']};
const PL=[['accueil','res','resp'],['chant','res','resp'],['chant','equ','equipier'],['media','equ','equipier'],['finances','tre','resp'],['ecodim','min','resp']];
async function vraie(C,t,o={}){const id=k=>k+C.replace(/\W/g,'').toLowerCase(),NM=Object.fromEntries(Object.keys(RO).map(k=>[id(k),[...PN[k],C,k==='pas'||k==='min'?1:0]]));const B=await banc(NM,t,{tri:!o.tout});
 await B.eglise(C,{owner:id('pas'),min:[id('pas'),id('min')],mp:[id('pas')]});await req('PATCH','churches/'+C,'OWNER',{owner:id('pas'),staffUids:[id('pas'),id('adm')],staff:[],name:'Eglise Source'});
 for(const [k,r] of [['pas',['mp','ps']],['min',['ps']],['adm',['ad']]])await req('PATCH',`pub/${C}/qui/${id(k)}`,'OWNER',{n:PN[k].join(' '),r,by:'x',at:1});
 for(const [s,k,l] of PL)await req('PATCH',`org/${C}/place/${s}__${id(k)}`,'OWNER',{k:s,u:id(k),l,st:'active',by:id('pas'),at:1,src:'demande',n:PN[k].join(' ')});
 await req('PATCH',`pub/${C}/events/_adm_general`,'OWNER',{json:JSON.stringify({v:[PN.adm.join(' '),PN.pas.join(' ')],at:1}),at:1});
 const D=B.D,ecrits=[];
 const ouvre=async(k,w=390,h=844)=>{const u=id(k),c=await B.ctx(w,h),p=await c.newPage();p.k=k;p.er=[];p.ec=[];p.on('pageerror',e=>p.er.push((e.stack||e.message).split('\n').slice(0,2).join(' ').slice(0,260)));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  p.on('response',r=>{const q=r.request();if(/firestore\.googleapis/.test(r.url())&&['PATCH','DELETE','POST'].includes(q.method())&&!/:runQuery/.test(r.url()))p.ec.push({m:q.method(),u:decodeURIComponent(r.url().split('/documents/')[1]||'').split('?')[0],b:q.postData()||'',s:r.status()})});
  const acc={code:C,status:'validé',roles:RO[k],prenom:PN[k][0],nom:PN[k][1],...(k==='pas'?{creator:1}:{})};
  await c.addInitScript(([u,tk,C,acc])=>{if(localStorage.getItem('essai:pose'))return;const P=(k,v)=>localStorage.setItem('essai:'+k,typeof v==='string'?v:JSON.stringify(v));P('pose','1');P('bm-auth',{uid:u,idToken:tk,refreshToken:'x',exp:Date.now()+36e5,email:u+'@x.com'});P('bm-mem-'+C+'-'+u,'1');P('decouverte',acc)},[u,tok(u),C,acc]);
  await p.goto(B.U+'?p=membre&tour=0');await p.waitForFunction(()=>window.__bmDbg);
  await D(p,`(()=>{const a=JSON.parse(localStorage.getItem('decouverte')),P=realProf(a,!!a.creator);if(a.roles.includes('admin')&&!P.roles)P.roles=[P.role,'admin'];localStorage.setItem('bm-real',JSON.stringify(P));localStorage.setItem('bm-real-boot',JSON.stringify({acc:a,reg:a.creator?{nom:'Eglise Source',ville:'Lille',code:a.code}:null}));localStorage.setItem('bm-who','reel');localStorage.setItem('bm-proto-v2-reel',JSON.stringify({realProf:P,loginDone:1,tourDone:1,account:a,churchCode:a.code}));localStorage.setItem('bm-synced-bm-proto-v2-reel','1')})();1`);
  p.recharge=async()=>{await p.goto(B.U+'?tour=0');await p.waitForFunction(()=>window.__bmDbg);await at(o.pause||1800)};await p.recharge();return p};
 return {...B,id,PN,C,ouvre,req,at,W}}
module.exports={vraie,RO,PN};
