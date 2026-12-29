/* ============ LE DIRECT N'EST PLUS PERDU ============
   La voix de la personne qui parle est gardée sur son propre appareil, morceau par morceau, dès la première seconde : une page fermée ou une coupure n'efface rien.
   Chacun garde seulement sa voix, jamais celle des autres. À la fin, un culte ou un enseignement va dans ses Prédications, où personne d'autre ne l'entend avant le partage. */
const DGMAX=56e6,DGJ=14*864e5;let dgDb=null,dgR=null,dgL=[],dgE='',dgLu=0;
const dgO=()=>dgDb||(dgDb=new Promise((ok,non)=>{const r=indexedDB.open('bm-essai-direct',1);r.onupgradeneeded=()=>{r.result.createObjectStore('m',{keyPath:'id'});r.result.createObjectStore('c')};r.onsuccess=()=>ok(r.result);r.onerror=()=>{dgDb=null;non(r.error)}}));
const dgT=async(s,w,f)=>{const d=await dgO();return new Promise((ok,non)=>{const t=d.transaction(s,w?'readwrite':'readonly'),r=f(t.objectStore(s));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>non(t.error)})};
const dgMeta=m=>dgT('m',1,o=>o.put(m)),dgZone=id=>IDBKeyRange.bound(id+'|',id+'|~');
const dgOn=()=>dirC&&dirC.h?!!dirC.o.r||!!ui.dgN:ui.dgN===undefined?dirPeut():!!ui.dgN,dgMoi=m=>m.u===dirMoi()&&m.eg===(dirReal()?chCode():'ex');
async function dgLire(){try{dgL=((await dgT('m',0,o=>o.getAll()))||[]).filter(dgMoi).sort((a,b)=>b.at-a.at);for(const m of dgL)if(m.ok&&Date.now()-m.ok>DGJ)await dgOte(m.id)}catch(e){dgL=[]}dgLu=1}
async function dgOte(id){await dgT('c',1,o=>o.delete(dgZone(id)));await dgT('m',1,o=>o.delete(id));dgL=dgL.filter(m=>m.id!==id)}
const dgSon=async m=>{const L=await dgT('c',0,o=>o.getAll(dgZone(m.id)));return new Blob(L||[],{type:m.ty})};
/* ---------- Garder ---------- */
function dgDebut(st){const C=dirC;if(!C||!dirReal()&&!window.__dgEx||!voPeut()||!dgOn()||!st.getAudioTracks().length)return;if(dgR&&dgR.st===st&&dgR.d===C.id)return;dgFin();
 const ty=voTy(),mx=C.h&&C.o.r?deMix(st):null;let r;try{r=new MediaRecorder(mx||new MediaStream(st.getAudioTracks()),{...(ty?{mimeType:ty}:{}),audioBitsPerSecond:C.o.q==='lou'?96000:VOBITS})}catch(e){toast('Votre voix ne peut pas être gardée sur cet appareil. Lancez aussi un dictaphone.');return}
 const m={id:prId(),d:C.id,t:C.o.t,q:C.o.q,at:Date.now(),u:dirMoi(),eg:dirReal()?chCode():'ex',ty:(r.mimeType||ty||'audio/mp4').split(';')[0],n:0,z:0,s:0,fin:0,...(C.h&&C.o.r?{r:1,e:C.o.e,c:C.o.c}:{})},G=dgR={st,mx:!!mx,d:C.id,r,m,f:Promise.resolve(),t0:Date.now(),s0:0,ko:0};
 const pas=()=>{m.s=Math.round(G.s0+(G.r.state==='recording'?(Date.now()-G.t0)/1000:0))};
 r.ondataavailable=e=>{if(!e.data||!e.data.size)return;const k=m.id+'|'+String(m.n++).padStart(6,'0'),b=e.data;m.z+=b.size;pas();G.f=G.f.then(async()=>{await dgT('c',1,o=>o.put(b,k));await dgMeta(m)}).catch(()=>{if(!G.ko){G.ko=1;toast('Il n’y a plus de place sur cet appareil : la suite n’est pas gardée. Lancez un dictaphone.');dirRe()}});if(m.z>DGMAX&&dgR===G)dgDebut2(G)};
 r.onpause=()=>{G.s0+=(Date.now()-G.t0)/1000};r.onresume=()=>{G.t0=Date.now()};r.onerror=()=>{if(dgR===G)dgFin()};
 G.stop=new Promise(ok=>{r.onstop=()=>ok()});dgMeta(m).catch(()=>{});if(navigator.locks)navigator.locks.request('bm-dg-'+m.id,()=>G.stop).catch(()=>{});r.start(5000);if(!mx&&C.P&&C.P.mi)r.pause();if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}
/* Un fichier plein : le suivant commence aussitôt */
function dgDebut2(G){dgFin();dgDebut(G.st)}
function dgFin(){const G=dgR;if(!G)return Promise.resolve();dgR=null;const s=G.s0+(G.r.state==='recording'?(Date.now()-G.t0)/1000:0);if(G.r.state!=='inactive')G.r.stop();
 return G.fini=(async()=>{await Promise.race([G.stop,new Promise(r=>setTimeout(r,4000))]);await G.f;G.m.s=Math.round(s);G.m.fin=Date.now();if(!G.m.z||G.m.s<3)await dgOte(G.m.id).catch(()=>{});else await dgMeta(G.m).catch(()=>{});await dgLire()})()}
{const f=dirParle;dirParle=async function(st){dgDebut(st);return f.apply(this,arguments)}}
{const f=dirMuet;dirMuet=function(garde){const C=dirC,P=C&&C.P,r=f.apply(this,arguments);if(!garde&&P)dgFin().then(()=>{if(!dirC)dgRange();else dirRe()});return r}}
{const f=A.dirMi;A.dirMi=function(){const r=f.apply(this,arguments),P=dirC&&dirC.P,g=dgR&&dgR.r;if(P&&g&&!dgR.mx)try{if(P.mi&&g.state==='recording')g.pause();else if(!P.mi&&g.state==='paused')g.resume()}catch(e){}return r}}
/* ---------- Ranger dans mes Prédications ---------- */
const dgPeut=()=>!dirReal()||dpCanE()&&dmOn();
async function dgRange(){if(dirC||!dgPeut())return;if(!dgLu)await dgLire();const m=dgL.find(x=>x.fin&&!x.ok&&!x.non&&(x.r||x.q==='mes')&&x.s>=30);if(m)await dgMettre(m)}
async function dgMettre(m){if(dgE||reE||m.ok)return;dgE=m.id;m.er=0;dirRe();let er=1;
 try{const b=await dgSon(m);if(b.size){let s=S.sermons.find(x=>x.id===m.ser);if(!s){const k=dgL.filter(x=>x.d===m.d).sort((a,b)=>a.at-b.at).indexOf(m);s={id:uid(),title:m.t+(k>0?' ('+(k+1)+'e partie)':''),date:ds(new Date(m.at)),lieu:'',occasion:m.e?'Direct de l’église':'En direct',serie:'',tags:[],refs:'',intro:'',dev:'',concl:'',appel:'',ames:0,preached:true,share:{on:false,verset:'',resume:'',points:'',meditation:''},responses:[],imgs:[]};if(m.e)s.share.eg=m.c||'L’église';S.sermons.push(s);m.ser=s.id;save();await dgMeta(m)}
  const h=dpSh(s),id=prId().replace(/[^a-z0-9]/g,'').slice(0,16),n=Math.ceil(b.size/REPART),R=dirReal(),c=chCode();if(!h.pid||R&&h.code!==c){h.pid=prId();if(R)h.code=c}const E=reE={s:s.id,r:b.size,x:0};try{er=R?await reMonte('pub/'+c+'/part/'+h.pid+'/s/'+id+'_',{b},E):0}finally{reE=null}
  if(!er){h.so={k:'fic',p:R?h.pid:'exempleexemple00',id,n,ty:m.ty,du:m.s,mo:reMo(m.mo)};reUrl.set(id,URL.createObjectURL(b));m.ok=Date.now();await dgMeta(m);save();toast('Votre message est dans vos Prédications. Vous seul(e) l’entendez, tant que vous ne le partagez pas.')}}}catch(e){er=e||1}
 dgE='';if(er){m.er=1;await dgMeta(m).catch(()=>{})}await dgLire();dirRe();if(!er)dgRange()}
A.dgMet=el=>{const m=dgL.find(x=>x.id===el.dataset.id);if(m){m.non=0;dgMettre(m)}};
A.dgVoir=el=>{const m=dgL.find(x=>x.id===el.dataset.id),s=m&&S.sermons.find(x=>x.id===m.ser);if(s){pushNav();A.dpOpen({dataset:{id:s.id,t:'prep'}})}};
const dgNom=m=>(m.t||'Direct').replace(/[\\/:*?"<>|]/g,' ').slice(0,60).trim()+' '+ds(new Date(m.at))+(/webm/.test(m.ty)?'.webm':/ogg/.test(m.ty)?'.ogg':'.m4a');
A.dgFic=async el=>{const m=dgL.find(x=>x.id===el.dataset.id);if(!m)return;const b=await dgSon(m),f=new File([b],dgNom(m),{type:m.ty});if(voTel()&&navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
A.dgOte=el=>{ui.dgX=el.dataset.id;crMsg('Effacer cet enregistrement ?',(dgL.find(m=>m.id===ui.dgX)||{}).ok?'Il quitte cet appareil. Celui de vos Prédications reste.':'Il n’est gardé que sur cet appareil. Il ne pourra pas être retrouvé.','Effacer','dgOteOk')};
A.dgOteOk=async()=>{const id=ui.dgX;ui.modal=null;modal();await dgOte(id).catch(()=>{});dirRe();if(ui.view&&ui.view.type==='dir')reRe()};
A.dgN=()=>{ui.dgN=dgOn()?0:1;if(dirC&&dirC.P&&dirReal()){if(ui.dgN)dgDebut(dirC.P.st);else dgFin()}reRe();const b=document.querySelector('[data-a=dgN]');if(b)b.focus()};
NAV.push('dgVoir');
/* ---------- À l'écran ---------- */
const dgDu=s=>s<60?s+' secondes':reDit(s);
const dgSw=()=>voPeut()?`<button class="ntsw dirnt" data-a="dgN" role="switch" aria-checked="${dgOn()}"><span><b>Garder ma voix</b><small>${dgOn()?'Elle est gardée sur cet appareil'+(dgPeut()?', puis dans vos Prédications':'')+'. Vous seul(e) pourrez la réécouter.':'Rien ne sera gardé.'}</small></span><i aria-hidden="true"></i></button>`:'<p class="prs">Cet appareil ne peut pas garder votre voix. Lancez aussi un dictaphone.</p>';
function dgCarte(){const L=dgL.filter(m=>m.fin);if(!L.length)return '';return `<section class="cs prf" id="dgc"><h3>Mes passages gardés</h3>${L.slice(0,6).map(m=>{const w=dgE===m.id,ser=m.ok&&S.sermons.some(s=>s.id===m.ser);return `<div class="dgp"><b>${esc(m.t)}</b><span>${esc(fmtL(ds(new Date(m.at))))} · ${esc(dgDu(m.s))}</span><p class="prs">${w?'Il part vers vos Prédications. Gardez cette page ouverte.':ser?'Il est dans vos Prédications.':m.er?'Il n’est pas encore parti, mais il est bien gardé ici.':'Il est gardé sur cet appareil.'}</p>${w?'':`<div class="dgbs">${ser?`<button class="n2pl nv" data-a="dgVoir" data-id="${m.id}">Le réécouter</button>${m.e?`<button class="n2pl" data-a="dePart" data-id="${m.id}">Partager à l’église</button>`:''}`:dgPeut()?`<button class="n2pl nv" data-a="dgMet" data-id="${m.id}">Mettre dans mes Prédications</button>`:''}<button class="n2pl" data-a="dgFic" data-id="${m.id}">Enregistrer le fichier</button><button class="dslk" data-a="dgOte" data-id="${m.id}">Effacer</button></div>`}</div>`}).join('')}</section>`}
{const f=vDir;vDir=function(){let h=f.apply(this,arguments);const C=dirC,parle=C&&(C.h||C.p);
 if(h.includes('data-a="dirOuvre"'))h=h.replace('<p class="prs">Toute l’église pourra écouter.',()=>dgSw()+'<p class="prs">Toute l’église pourra écouter.');
 if(parle){const n=dgR?'Votre voix est gardée depuis le début. Si la page se ferme, ce qui est dit reste ici.':'Seule votre voix est gardée, jamais celle des autres.';h=h.replace(/<p class="prs">(Rien n’est enregistré ici\.|Vous pouvez aller lire)[^<]*<\/p>/,()=>dgSw()+`<p class="prs">${dgOn()?n:'Si vous changez d’avis, la suite sera gardée à partir de ce moment.'}</p>`)}
 if(!C){const c=dgCarte(),i=h.lastIndexOf('</div></div></div>');if(c&&i>0)h=h.slice(0,i)+c+h.slice(i)}return h}}
/* Une page fermée pendant le direct : ce qui était gardé est retrouvé à la prochaine ouverture */
async function dgRetrouve(){await dgLire();const K=navigator.locks?((await navigator.locks.query()).held||[]).map(x=>x.name):null;for(const m of dgL)if(!m.fin&&!(dgR&&dgR.m.id===m.id)&&(K?!K.includes('bm-dg-'+m.id):Date.now()-m.at-m.s*1000>12e4)){if(!m.z||m.s<3)await dgOte(m.id).catch(()=>{});else{m.fin=Date.now();await dgMeta(m).catch(()=>{})}}if(dgL.length&&ui.view&&ui.view.type==='dir')dirRe();dgRange()}
/* Une autre page de l'application peut être en train de garder un direct : on ne touche jamais au sien */
setTimeout(()=>{if(!cpageParam()&&typeof indexedDB!=='undefined')dgRetrouve().catch(()=>{})},4000);
{const f=updPris;updPris=function(){return !!dgE||f.apply(this,arguments)}}
