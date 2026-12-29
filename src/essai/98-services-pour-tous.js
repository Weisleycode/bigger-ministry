
/* ---------- Un service créé ou renommé l'est pour toute l'église (29 déc. 2026) ----------
   Avant : le nouveau nom restait sur l'appareil de l'administrateur. La liste va dans pub/{c}/events/_adm_depts : l'équipe l'écrit, les membres la lisent. */
let dxT=0,dxB=0;
const dxP=()=>'pub/'+chCode()+'/events/_adm_depts';
function dxNet(v){const o={};Object.entries(v&&typeof v==='object'?v:{}).slice(0,80).forEach(([k,x])=>{const n=envS((x||{}).n,60).trim();if(/^[a-zA-Z][\w-]{1,30}$/.test(k)&&n)o[k]=(x||{}).svc===undefined?{n}:{n,svc:!!x.svc}});return o}
async function dxLit(){const r=fsRead(await fsReq('GET',dxP()));if(!r||!r.json)return {v:{},at:0};const j=JSON.parse(r.json);return {v:dxNet(j.v),at:+j.at||0}}
async function dxPull(force){if(!ppIn()||!shareOn()||!realMember()||dxB||!force&&Date.now()-dxT<60000)return;dxB=1;dxT=Date.now();try{if(S.dxA)await dxPart();else{const d=await dxLit(),a=JSON.stringify(S.deptX||{});/* Ce qu'un administrateur avait créé avant ce partage part maintenant */const av=isAdm()||iAmMp()?Object.keys(dxNet(S.deptX)).filter(k=>!d.v[k]):[];if(av.length){S.dxA={};av.forEach(k=>{S.dxA[k]=1});await dxPart();envRe();return}const v={...(S.deptX||{}),...d.v};applyDepts();if(d.at&&JSON.stringify(v)!==a){S.deptX=v;applyDepts();save();envRe()}}}catch(e){/* Refusé par le serveur : ce changement n'attend plus, et la liste de l'église revient à la prochaine lecture */if(dmDenied(e)&&S.dxA){S.dxA=null;dxT=0;save()}}finally{dxB=0}}
/* Seul ce que je viens de changer s'ajoute à ce qui est déjà en ligne */
async function dxPart(){const M=S.dxA||{},d=await dxLit(),v={...d.v};Object.keys(M).forEach(k=>{if((S.deptX||{})[k])v[k]={...S.deptX[k]}});await fsReq('PATCH',dxP(),fsJson(JSON.stringify({v:dxNet(v),at:Date.now(),by:meFull()})));S.dxA=null;S.deptX={...(S.deptX||{}),...v};applyDepts();save()}
{const f=A.dpEdOk;A.dpEdOk=function(){const a=JSON.parse(JSON.stringify(S.deptX||{})),r=f.apply(this,arguments);if(!ppIn())return r;const L=Object.keys(S.deptX||{}).filter(k=>JSON.stringify(a[k])!==JSON.stringify(S.deptX[k]));if(!L.length)return r;S.dxA={...(S.dxA||{})};L.forEach(k=>{S.dxA[k]=1});save();
 dxPart().then(()=>toast('Toute l’église voit ce changement.')).catch(e=>toast(dmDenied(e)?'Gardé chez vous : le serveur demande un compte administrateur.':'Gardé chez vous. Ce sera envoyé dès le retour du réseau.'));return r}}
{const f=feedPull;feedPull=async function(){const r=await f.apply(this,arguments);await dxPull(arguments[0]===true);return r}}
