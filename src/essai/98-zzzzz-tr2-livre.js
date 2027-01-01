/* ---------- La trésorerie : un seul livre, partagé et protégé ----------
   Jusqu'ici, ce que la trésorerie écrivait restait sur son téléphone : le ministre principal ne recevait pas la dépense qui attendait son accord.
   Le livre passe par pub/{église}/tre, lu par la trésorerie et le ministre principal seulement (bloc 6).
   op = une opération, tr = un transfert entre deux comptes, ann = une annulation et son motif, dec = l'accord du ministre principal, clo = un mois clôturé,
   rel = un relevé de banque, an = un bilan arrêté, cfg = soldes de départ, seuil, identité. Le serveur n'accepte ni correction ni effacement d'une opération.
   Les noms des donateurs sont à part (tred), comme les reçus (trer) : ni l'administrateur ni le fondateur ne les lisent.
   Tant que le serveur ne connaît pas ces places, tout reste sur l'appareil, comme avant. */
const trCpts={caisse:'La caisse',banque:'La banque',ligne:'Dons en ligne'},trMo=m=>(TRMO.find(x=>x[0]===m)||['','Non précisé'])[1];
const trIn=()=>!!S.fin&&!isAsst()&&(canTreso()||finOk()),trId=p=>p+Date.now().toString(36)+uid();
function trF(){trHyd();const F=S.fin;F.entries=F.entries||[];['tr','rel','ans'].forEach(k=>{F[k]=F[k]||[]});F.don=F.don||{};F.rec=F.rec||[];F.sy=F.sy||{};F.mot=F.mot||{};if(!F.cpt)F.cpt={caisse:0};return F}
/* Les noms des donateurs : la trésorerie ; le ministre principal quand il tient lui-même les comptes (mode A) */
const trTr=()=>plA(myUid(),'finances')||plA(myUid(),'tresorier');
const trNoms=()=>!ppIn()?trIn():!!trTr()||!!dbTete()&&govModel()==='A';
const trChef=()=>!ppIn()||iAmMp();
/* Où est l'argent d'une opération : ce que la banque a montré, sinon ce qui a été écrit, sinon la collecte va à la caisse */
function trVus(){const V={};trF().rel.forEach(r=>Object.entries(r.M||{}).forEach(([l,ids])=>ids.forEach(i=>{V[i]=r.id})));return V}
const trCpt=(e,V)=>e.cpt||(V&&V[e.id]?'banque':e.m?e.m==='especes'?'caisse':'banque':e.label==='Collecte du culte'?'caisse':'banque');
const trOk=e=>e.status==='validé',trS=e=>(e.type==='recette'?1:-1)*trC(e.amount),trTrOk=x=>!x.ann;
const trOuv=c=>{const F=trF();return c==='caisse'?trC(F.cpt.caisse):c==='banque'?trC(F.ouverture||0)-trC(F.cpt.caisse):0};
function trSolde(c,d='9999'){const V=trVus(),F=trF();return trOuv(c)+F.entries.filter(e=>trOk(e)&&e.date<=d&&trCpt(e,V)===c).reduce((a,e)=>a+trS(e),0)+F.tr.filter(x=>trTrOk(x)&&x.d<=d).reduce((a,x)=>a+(x.a===c?x.c:0)-(x.de===c?x.c:0),0)}
const trClos=d=>!!finClosed(String(d).slice(0,7));
const trAn=()=>{const v=ui.view||{};return v.y||(T().slice(5,7)<'07'?String(+T().slice(0,4)-1):T().slice(0,4))};
/* Les années où il y a quelque chose, la plus récente d'abord */
const trAns=()=>[...new Set([T().slice(0,4),String(+T().slice(0,4)-1),...trF().entries.map(e=>e.date.slice(0,4))])].filter(y=>/^\d{4}$/.test(y)).sort().reverse().slice(0,6);
const trChoixAn=()=>`<div class="jpd trys" role="group" aria-label="Quelle année">${trAns().map(y=>`<button class="${y===trAn()?'on':''}" aria-pressed="${y===trAn()}" data-a="trY" data-k="${y}">${y}</button>`).join('')}</div>`;
A.trY=el=>{ui.view={...ui.view,y:el.dataset.k};render()};
const trLigne=(t,v,c='')=>`<div class="trli ${c}"><span>${t}</span><b>${v}</b></div>`;
/* Une opération de plus. Rien n'entre dans un mois clôturé. */
function trEcrit(o){const e={id:trId('f'),by:actorName(),uid:myUid()||'',witness:'',status:'validé',motif:'',dept:'',sub:'',...o};trF().entries.push(e);return e}

/* ---------- Le serveur ---------- */
const trK=()=>'bm-trok-'+chCode(),trP=x=>'pub/'+chCode()+'/'+x;
function trSrv(){try{return ppIn()&&localStorage.getItem(trK())==='1'}catch(e){return false}}
const trPeut=()=>ppIn()&&shareOn()&&realMember()&&placeOn()&&!!dbTete()&&!!S.fin;
let trD={at:0,busy:0,re:0,t:0,der:0};
/* Le livre ne voyage plus dans l'espace privé de la personne : il pèserait trop, et les noms des donateurs n'ont rien à y faire.
   Il reste sur l'appareil, à part, et se relit sur le serveur. srv = « le livre est ailleurs » ; rien n'est perdu de ce qui n'est pas encore parti. */
const trLK=()=>'bm-tre-'+chCode()+'-'+myUid();
function trGarde(){const F=S&&S.fin;if(!F||F.srv||!F._s)return;try{localStorage.setItem(trLK(),JSON.stringify({...F}))}catch(e){console.warn('livre',e)}}
function trHyd(){const F=S&&S.fin;if(!F||!ppIn())return;if(F.srv){let X=null;try{X=JSON.parse(localStorage.getItem(trLK())||'null')}catch(e){}const n=F.entries||[],s=F.seuil;Object.keys(F).forEach(k=>delete F[k]);Object.assign(F,{seuil:s??500,entries:[]},X||{});n.forEach(e=>{if(!F.entries.some(x=>x.id===e.id))F.entries.push(e)});trMarque(F)}else if(!F._s&&trSrv())trMarque(F)}
function trMarque(F){if(!F._s)Object.defineProperties(F,{_s:{value:1,enumerable:false},toJSON:{enumerable:false,value(){return {srv:1,seuil:this.seuil,entries:[]}}}})}
{const f=daDans;let n=0;daDans=function(c,s){const haut=c===S&&!n;if(haut)trGarde();n++;let r;try{r=f.apply(this,arguments)}finally{n--}if(haut){const F=S.fin;/* L'espace venu d'ailleurs ne remplace pas le livre de cet appareil */if(F&&F._s){F.srv=1;F.entries=[]}trHyd()}return r}}
{const f=render;render=function(){try{trHyd()}catch(e){console.warn('livre',e)}return f.apply(this,arguments)}}
addEventListener('pagehide',trGarde);
/* Ce qui n'existait pas encore y est écrit une fois. Une fiche déjà là, écrite par un autre appareil, compte comme écrite. */
async function trNeuf(col,id,o){const p=trP(col+'/'+encodeURIComponent(id));try{await fsReq('PATCH',p+'?currentDocument.exists=false',gmF({...o,at:Date.now(),uid:myUid()}));return 1}catch(e){if(e.code===409||dmDenied(e)){try{const d=await fsReq('GET',p);if(d&&d.fields)return 2}catch(x){}return dmDenied(e)?-1:0}return 0}}
const trMet=(col,id,o)=>fsReq('PATCH',trP(col+'/'+encodeURIComponent(id)),gmF({...o,at:Date.now(),uid:myUid()})).then(()=>1,e=>dmDenied(e)?-1:0);
const trCfg=()=>{const F=trF();return {ouv:F.ouverture||0,cpt:F.cpt,seuil:F.seuil,budget:F.budget||{},fonds:F.fonds||[],legal:S.legal||{},sig:F.sig||[],mot:F.mot}};
function trPose(o){const F=trF();F.ouverture=+o.ouv||0;F.cpt=o.cpt&&typeof o.cpt==='object'?o.cpt:{caisse:0};if(+o.seuil>=0)F.seuil=+o.seuil;F.budget=o.budget||{};F.fonds=Array.isArray(o.fonds)?o.fonds:[];S.legal=o.legal||{};F.sig=Array.isArray(o.sig)?o.sig:[];F.mot=o.mot||{}}
const trOpJ=e=>JSON.stringify({date:e.date,cat:e.cat,label:e.label,by:e.by,dept:e.dept,sub:e.sub,benef:e.benef,m:e.m,cpt:e.cpt,don:e.don,rf:e.rf,no:e.no,vu:e.motif&&e.status!=='annulé'?e.motif:'',ev:e.ev});
async function trPush(){if(!trPeut()||!trSrv()||trD.busy)return;trD.busy=1;let ko=0;const F=trF(),sy=F.sy,me=myUid();
 const un=async(k,b,f)=>{if((sy[k]||0)&b)return true;const r=await f();if(r>0){sy[k]=(sy[k]||0)|b;return true}ko=ko||(r<0?-1:1);return false};
 try{
  const base=F.cfgj?JSON.parse(F.cfgj):null,j=JSON.stringify(trCfg());
  if(j!==F.cfgj&&(base||F.entries.length||F.ouverture)){const r=await trMet('tre','cfg',{k:'cfg',json:j,c:trC(F.seuil)});if(r>0)F.cfgj=j;else if(r<0&&base){trPose({...trCfg(),seuil:base.seuil});F.cfgj=JSON.stringify(trCfg())}else ko=ko||1}
  for(const e of F.entries.slice()){const c=trC(e.amount);if(!(c>0)||!/^\d{4}-\d\d-\d\d$/.test(e.date||''))continue;
   const s=sy[e.id]||0,att=e.status==='en attente'||e.status==='annulé'&&e.motif==='refusée par le pasteur';
   const grand=e.type==='depense'&&c>trC(F.seuil);
   if(!await un(e.id,1,()=>trNeuf('tre','op_'+e.id,{k:'op',ty:e.type,c,st:att?'att':'ok',w:String(e.witness||(grand&&!att?'accord donné avant l’écriture':'')).slice(0,120),json:trOpJ(e)})))continue;
   if(att&&!(s&1))sy[e.id]|=8;
   if(e.status!=='en attente'&&(sy[e.id]&8)&&!(sy[e.id]&4)){const r=await trNeuf('tre','dec_'+e.id,{k:'dec',op:e.id,v:e.status==='validé'?'ok':'non',w:String(e.vuDec||'').slice(0,120),json:JSON.stringify({n:actorName(),d:T()})});if(r>0)sy[e.id]|=4;else if(r<0){e.status='en attente';e.motif='';ko=-1}else ko=ko||1}
   if(e.status==='annulé'&&!(sy[e.id]&4)||e.status==='annulé'&&(sy[e.id]&4)&&e.motif!=='refusée par le pasteur')await un(e.id,2,()=>trNeuf('tre','ann_'+e.id,{k:'ann',op:e.id,v:String(e.motif||'sans motif écrit').slice(0,300),json:JSON.stringify({n:actorName(),d:T()})}))}
  for(const x of F.tr){if(await un(x.id,1,()=>trNeuf('tre','tr_'+x.id,{k:'tr',c:x.c,json:JSON.stringify({d:x.d,de:x.de,a:x.a,l:x.l,by:x.by})}))&&x.ann)await un(x.id,2,()=>trNeuf('tre','ann_'+x.id,{k:'ann',op:x.id,v:String(x.ann).slice(0,300),json:JSON.stringify({n:actorName(),d:T()})}))}
  for(const [m,x] of Object.entries(F.closed||{}))await un('clo_'+m,1,()=>trNeuf('tre','clo_'+m,{k:'clo',json:JSON.stringify(x)}));
  for(const r of F.rel)if(r.nv){const u=r.u,v=await trMet('tre','rel_'+r.id,{k:'rel',cl:r.clos?1:0,json:JSON.stringify({...r,nv:undefined})});if(v>0){if(r.u===u)delete r.nv}else ko=ko||(v<0?-1:1)}
  for(const a of F.ans)await un('an_'+a.id,1,()=>trNeuf('tre','an_'+a.id,{k:'an',y:a.y,w:a.w||'',json:JSON.stringify(a)}));
  for(const a of F.ans)if(a.ap&&a.ap.u===me)await un('an_'+a.id,2,()=>trNeuf('tre','apr_'+a.id,{k:'apr',op:a.id,w:a.ap.w||'',json:JSON.stringify(a.ap)}));
  if(trNoms())for(const [i,d] of Object.entries(F.don))if(d.nv){const u=d.u,v=await trMet('tred',i,{json:JSON.stringify({...d,nv:undefined}),du:d.uid||''});if(v>0){if(d.u===u)delete d.nv}else ko=ko||(v<0?-1:1)}
 }catch(e){ko=ko||1;console.warn('trésor',e)}finally{trD.busy=0;trD.ko=ko;save0()}
 if(ko<0&&Date.now()-trD.der>6e4){trD.der=Date.now();toast('Le serveur n’a pas accepté une écriture. Elle est gardée sur votre appareil, et signalée dans « Comptes ».')}}
/* Ce qui arrive. Une opération reçue n'est jamais réécrite : seuls une annulation ou un accord, écrits à part, changent son état. */
function trRecoit(L){const F=trF(),sy=F.sy;let n=0;const E=Object.fromEntries(F.entries.map(e=>[e.id,e])),X=Object.fromEntries(F.tr.map(e=>[e.id,e])),J=x=>{try{return JSON.parse(x.json)}catch(e){return {}}},id=x=>x.id.slice(x.k.length+1);
 const H=(k,b,f)=>{if((sy[k]||0)&b)return;f();sy[k]=(sy[k]||0)|b;n=1};
 const de=k=>L.filter(x=>x.k===k&&x.id.startsWith(k+'_'));
 de('op').forEach(x=>{const i=id(x),o=J(x);if(!['recette','depense'].includes(x.ty)||!(x.c>0))return;H(i,1,()=>{const e={id:i,date:lsJ(o.date)||T(),type:x.ty,cat:lsT(o.cat,60)||'Autre',amount:x.c/100,label:lsT(o.label,200),by:lsT(o.by,80),uid:x.uid,witness:lsT(x.w,120),status:x.st==='att'?'en attente':'validé',motif:lsT(o.vu,200),dept:lsT(o.dept,40),sub:lsT(o.sub,40),benef:lsT(o.benef,20),m:lsT(o.m,20),cpt:lsT(o.cpt,20),don:lsT(o.don,40),no:lsT(o.no,40),ev:lsT(o.ev,60)};if(o.rf===0)e.rf=0;if(E[i])Object.assign(E[i],e);else{F.entries.push(e);E[i]=e}if(x.st==='att')sy[i]=(sy[i]||0)|8})});
 de('tr').forEach(x=>{const i=id(x),o=J(x);if(!trCpts[o.de]||!trCpts[o.a]||!(x.c>0))return;H(i,1,()=>{const e={id:i,d:lsJ(o.d)||T(),de:o.de,a:o.a,c:x.c,l:lsT(o.l,160),by:lsT(o.by,80),uid:x.uid};if(!X[i]){F.tr.push(e);X[i]=e}})});
 de('dec').forEach(x=>{const e=E[x.op];if(e)H(x.op,4,()=>{e.status=x.v==='ok'?'validé':'annulé';if(x.v!=='ok')e.motif='refusée par le pasteur';e.dec=lsT(J(x).n,80)})});
 de('ann').forEach(x=>{const e=E[x.op],t=X[x.op];if(e)H(x.op,2,()=>{e.status='annulé';e.motif=lsT(x.v,200)||'sans motif écrit'});else if(t)H(x.op,2,()=>{t.ann=lsT(x.v,200)||'annulé'})});
 de('clo').forEach(x=>{const m=id(x),o=J(x);if(/^\d{4}-\d\d$/.test(m))H('clo_'+m,1,()=>{F.closed=F.closed||{};F.closed[m]={theo:+o.theo||0,real:+o.real||0,ecart:+o.ecart||0,w:lsT(o.w,80),by:lsT(o.by,80),at:lsJ(o.at)||T()}})});
 de('rel').forEach(x=>{const o=J(x),i=F.rel.findIndex(r=>r.id===o.id);if(!o.id||!Array.isArray(o.L)||!o.M)return;if(i<0){F.rel.push(o);n=1}else if((+o.u||0)>(+F.rel[i].u||0)){F.rel[i]=o;n=1}});
 de('an').forEach(x=>{const o=J(x);if(!o.id||!/^\d{4}$/.test(o.y))return;H('an_'+o.id,1,()=>{if(!F.ans.some(a=>a.id===o.id))F.ans.push({...o,ap:undefined,uid:x.uid})})});
 de('apr').forEach(x=>{const a=F.ans.find(y=>y.id===x.op);if(a)H('an_'+a.id,2,()=>{const o=J(x);a.ap={n:lsT(o.n,80),d:lsJ(o.d)||T(),u:x.uid,w:lsT(x.w,80)}})});
 const c=L.find(x=>x.id==='cfg');if(c&&c.json!==F.cfgj){const o=J(c),moi=JSON.stringify(trCfg()),b=F.cfgj?JSON.parse(F.cfgj):null;if(o.cpt){const vierge=!b&&!F.ouverture;trPose(b&&moi!==F.cfgj?daUnir(b,JSON.parse(moi),o,true):vierge||!b?{...o,ouv:o.ouv||F.ouverture||0}:o);F.cfgj=c.json;n=1}}
 return n}
async function trQ(col,at){const R=[];let a=at;for(let i=0;i<40;i++){const P=await gmQ('pub/'+chCode(),col,'at','GREATER_THAN_OR_EQUAL',a,{limit:300,orderBy:[{field:{fieldPath:'at'},direction:'ASCENDING'}]});P.forEach(x=>{if(!R.some(y=>y.id===x.id))R.push(x)});if(P.length<300||P[P.length-1].at<=a)break;a=P[P.length-1].at}return R}
async function trPull(force){if(!trPeut()||trD.re||!force&&Date.now()-trD.at<25000)return;trD.re=1;trD.at=Date.now();
 /* Tout une fois par semaine, sinon seulement ce qui a bougé, avec deux jours de marge pour un appareil resté sans réseau */
 const F0=trF(),tot=!F0.vt||Date.now()-(F0.vf||0)>6048e5,d=tot?0:F0.vt-1728e5,t0=Date.now();try{const L=await trQ('tre',d);if(!trSrv())try{localStorage.setItem(trK(),'1')}catch(e){}
  let n=trRecoit(L);if(trNoms())try{const F=trF();(await trQ('tred',d)).forEach(x=>{let o;try{o=JSON.parse(x.json)}catch(e){return}const a=F.don[x.id];if(!a||(+o.u||0)>(+a.u||0)){F.don[x.id]={...o,n:lsT(o.n,120)};n=1}});(await trQ('trer',d)).forEach(x=>{const r=trRecDe(x),i=F.rec.findIndex(y=>y.id===r.id);if(i<0){F.rec.push(r);n=1}else if(F.rec[i].st!==r.st||F.rec[i].env!==r.env){F.rec[i]=r;n=1}});n=await trPayes()||n}catch(e){if(!dmDenied(e))throw e}
  trHyd();const F1=trF();F1.vt=t0;if(tot)F1.vf=t0;if(n||tot){save0();if(!ui.modal&&!daOccupe())render()}
 }catch(e){if(!dmDenied(e))trD.at=Date.now()-15000}finally{trD.re=0}
 await trPush()}
const save0=()=>{trD.muet=1;try{save()}finally{trD.muet=0}};
{const f=save;save=function(){trHyd();const r=f.apply(this,arguments);clearTimeout(trD.tg);trD.tg=setTimeout(trGarde,250);if(!trD.muet&&trSrv()&&trPeut()){clearTimeout(trD.to);trD.to=setTimeout(trPush,900)}return r}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{trPull()}catch(e){}}}
/* Et avec la tournée régulière, même si personne ne touche l'écran */
{const f=feedList;feedList=async function(){const L=await f.apply(this,arguments);setTimeout(()=>trPull(),600);return L}}
{const f=A.clOut;A.clOut=function(){clearTimeout(trD.to);clearTimeout(trD.tg);try{if(ppIn()&&S.fin&&S.fin._s){if(trReste())trGarde();else localStorage.removeItem(trLK())}}catch(e){}trD={at:0,busy:0,re:0,t:0,der:0};return f.apply(this,arguments)}}
/* Ce qui n'est pas encore parti, dit là où la trésorerie travaille */
const trReste=()=>{if(!trSrv())return 0;const F=trF();return F.entries.filter(e=>trC(e.amount)>0&&!((F.sy[e.id]||0)&1)).length+F.tr.filter(e=>!((F.sy[e.id]||0)&1)).length+F.rel.filter(r=>r.nv).length+Object.values(F.don).filter(d=>d.nv).length};

/* ---------- L'accord du ministre principal : jamais sur sa propre écriture, sans une deuxième personne ---------- */
{const f=A.finVal;A.finVal=function(el){const e=S.fin.entries.find(x=>x.id===el.dataset.id);if(!e)return;if(el.dataset.k==='ok'&&e.benef!=='mp'&&e.uid&&e.uid===myUid()&&!e.vuDec){ui.modal={type:'trVu',id:e.id,f:{w:''}};modal();return}return f.apply(this,arguments)}}
A.trVuOk=()=>{fmGarde();formClr();const M=ui.modal,w=M.f.w.trim();if(w.length<2||nmN(w)===nmN(meFull())){formErr('Écrivez le nom d’une autre personne.','fm_w');return}const e=S.fin.entries.find(x=>x.id===M.id);if(!e)return;e.vuDec=w;e.witness=e.witness||w;ui.modal=null;modal();A.finVal({dataset:{id:e.id,k:'ok'}})};
/* Chaque geste de la trésorerie porte le vrai nom et le compte de qui l'a fait */
['finAdd','finCol','invSave'].forEach(k=>{const f=A[k];A[k]=function(){const n=S.fin.entries.length,r=f.apply(this,arguments);S.fin.entries.slice(n).forEach(e=>{e.uid=myUid()||'';if(ppIn())e.by=actorName()});if(S.fin.entries.length>n)save();return r}});

/* ---------- Les soldes de départ : la caisse et la banque ---------- */
A.trOuv=()=>{if(!trIn())return;const F=trF();ui.modal={type:'trOuv',f:{c:F.cpt.caisse?String(F.cpt.caisse).replace('.',','):'',b:trOuv('banque')?String(trOuv('banque')/100).replace('.',','):'',s:String(F.seuil??500)}};modal()};
A.trOuvOk=()=>{fmGarde();formClr();const F=ui.modal.f,c=F.c.trim()?trLit(F.c):0,b=F.b.trim()?trLit(F.b):0;if(c===null){formErr('Écrivez un montant, par exemple 120,50.','fm_c');return}if(b===null){formErr('Écrivez un montant, par exemple 1 200.','fm_b');return}const X=trF();if(trChef()&&F.s!==undefined){const s=trLit(F.s);if(!(s>0)){formErr('Écrivez un montant, par exemple 500.','fm_s');return}X.seuil=s/100}X.cpt={...X.cpt,caisse:c/100};X.ouverture=(c+b)/100;jlog('Trésorerie','Soldes de départ : caisse '+trE(c)+', banque '+trE(b));save();ui.modal=null;modal();render();toast('Enregistré')};
/* ---------- Passer de l'argent d'un compte à l'autre : ce n'est ni une recette ni une dépense ---------- */
function trTransf(d,de,a,c,l){const x={id:trId('t'),d,de,a,c,l:l||'',by:actorName(),uid:myUid()||''};trF().tr.push(x);return x}
A.trTr=()=>{if(!trIn())return;ui.modal={type:'trTr',f:{d:T(),s:'cb',m:'',l:''}};modal()};
A.trTrOk=()=>{fmGarde();formClr();const F=ui.modal.f,c=trLit(F.m);if(!(c>0)){formErr('Écrivez un montant, par exemple 350.','fm_m');return}if(!lsJ(F.d)||F.d>T()){formErr('Choisissez un jour passé, ou aujourd’hui.','fm_d');return}if(trClos(F.d)){formErr('Ce mois est clôturé. Choisissez un jour du mois en cours.','fm_d');return}
 const [de,a]=F.s==='cb'?['caisse','banque']:['banque','caisse'];if(trSolde(de)<c){formErr(trCpts[de]+' ne contient que '+trE(trSolde(de))+'.','fm_m');return}trTransf(F.d,de,a,c,F.l.trim().slice(0,160)||(F.s==='cb'?'Dépôt à la banque':'Retrait pour la caisse'));jlog('Trésorerie',trE(c)+' : '+trCpts[de]+' vers '+trCpts[a]);save();ui.modal=null;modal();render();toast('Enregistré')};
{const f=modal0;modal0=function(){const M=ui.modal,F=M&&M.f;if(!M||!/^tr(Vu|Ouv|Tr)$/.test(M.type)||!trIn())return f.apply(this,arguments);
 if(M.type==='trVu')return fenN('Une deuxième personne',`<p>Vous avez écrit cette dépense vous-même. Une autre personne la regarde avant qu’elle compte.</p>${fmIn('w','Son nom',F.w,'autocomplete="off"')}<button class="n2btn nv" data-a="trVuOk">Enregistrer</button>`);
 if(M.type==='trOuv')return fenN('Les soldes de départ',`<p>Ce qu’il y avait avant la première opération écrite ici.</p>${fmIn('c','Dans la caisse (€)',F.c,'inputmode="decimal" placeholder="120"')}${fmIn('b','Sur le compte de la banque (€)',F.b,'inputmode="text" placeholder="1 200"')}${trChef()?fmIn('s','Une dépense attend l’accord du ministre principal au-delà de (€)',F.s,'inputmode="decimal"'):''}<button class="n2btn nv" data-a="trOuvOk">Enregistrer</button>`);
 return fenN('Entre la caisse et la banque',`${fmPu('s','Dans quel sens',[['cb','Déposer à la banque'],['bc','Retirer pour la caisse']],F.s)}${fmIn('m','Montant (€)',F.m,'inputmode="decimal" placeholder="350"')}<label class="f" for="fm_d">Le jour</label><input id="fm_d" type="date" data-f1="d" max="${T()}" value="${esc(F.d)}">${fmIn('l','Un mot, si besoin',F.l,'placeholder="Offrandes de dimanche"')}<p class="prs">L’argent change de place. Ce n’est ni une recette ni une dépense.</p><button class="n2btn nv" data-a="trTrOk">Enregistrer</button>`)}}
