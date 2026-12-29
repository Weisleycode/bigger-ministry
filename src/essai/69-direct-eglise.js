/* ============ LE DIRECT DE L'ÉGLISE ============
   Un seul direct pour tout le culte : on y entre une fois, les ministres s'y passent la parole en une touche.
   Enregistré ou non, cela se choisit avant de commencer, ne change plus ensuite, et se lit avant d'entrer.
   L'enregistrement se fait sur l'appareil qui a ouvert le direct : sa voix et celles qui prennent la parole.
   À l'écran, on dit seulement ce que l'on sait : le micro capte, la voix part. Jamais que quelqu'un écoute. */
const deNom=()=>S.profile.eglise||'L’église',deK=()=>ui.dirK||'mes';
const deE=()=>ui.dirE===undefined?deK()==='mes':!!ui.dirE,deR=()=>ui.dirR===undefined?voPeut()||!dirReal():!!ui.dirR;
function deChoix(){const o={r:deR()&&(voPeut()||!dirReal())?1:0,e:deE()?1:0,c:deE()?deNom():''};ui.dirE=ui.dirR=undefined;ui.dgN=undefined;return o}
/* Seule la liste tenue par le ministre principal compte : un titre que l'on se donne n'ouvre rien */
const deMin=u=>!dirReal()?u==='moi'&&ui.role==='pasteur':[...((S.acl||{}).min||[]),...((S.acl||{}).mp||[])].includes(u);

/* ---------- Le son : l'onde, et le mélange des voix ---------- */
let deX=null,deCap=0,deEnv=0,dePq=null;const deH=[];
function deCtx(){const X=window.AudioContext||window.webkitAudioContext;if(!X)return null;if(!deX||deX.state==='closed'){try{deX=new X()}catch(e){return null}deX.onstatechange=()=>{if(deX&&/suspended|interrupted/.test(deX.state)&&dirC&&dirC.P)deX.resume().catch(()=>{})}}if(deX.state!=='running')deX.resume().catch(()=>{});return deX}
let deAn=null;/* {st,a,b,src} : ce que capte un micro */
function deEcoute(st){const x=deCtx();if(!x||!st||!st.getAudioTracks().length)return;if(deAn&&deAn.st===st)return;deFinAn();try{const a=x.createAnalyser();a.fftSize=1024;const src=x.createMediaStreamSource(st);src.connect(a);deAn={st,a,src,b:new Uint8Array(a.fftSize)};deCap=0}catch(e){deAn=null}}
function deFinAn(){if(deAn)try{deAn.src.disconnect()}catch(e){}deAn=null;deH.length=0}
const deNiv=()=>{if(!deAn)return 0;deAn.a.getByteTimeDomainData(deAn.b);let s=0;for(const v of deAn.b)s+=(v-128)*(v-128);return Math.sqrt(s/deAn.b.length)/128};
let deM=null;
function deMix(st){if(deM&&deM.brut===st)return null;const x=deCtx();deMixFin();if(!x)return null;try{const d=x.createMediaStreamDestination(),c=x.createDynamicsCompressor();c.connect(d);const src=x.createMediaStreamSource(st);src.connect(c);const M=deM={st,c,src,v:{}};deVoix();
  /* Si le mélange ne démarre pas, on garde au moins la voix du micro */
  setTimeout(()=>{if(deM===M&&x.state!=='running'&&dgR&&dgR.st===st&&dirC){dgFin();deMixFin();deM={brut:st,v:{}};dgDebut(st)}},2500);return d.stream}catch(e){deM=null;return null}}
function deMixFin(){if(!deM)return;for(const n of [deM.src,...Object.values(deM.v).map(x=>x.n)])try{n&&n.disconnect()}catch(e){}deM=null}
function deVoix(){const M=deM,C=dirC;if(!M||!M.c||!C)return;for(const u in M.v){const j=C.J[u];if(!j||!j.r||j.r.track!==M.v[u].t){try{M.v[u].n.disconnect()}catch(e){}delete M.v[u]}}
 for(const u in C.J){const r=C.J[u].r,t=r&&r.track;if(t&&!M.v[u])try{const n=deX.createMediaStreamSource(new MediaStream([t]));n.connect(M.c);M.v[u]={t,n}}catch(e){}}}

/* ---------- L'onde à l'écran ---------- */
const DEN=25,deOnde=()=>`<div class="deo" aria-hidden="true">${'<i></i>'.repeat(DEN)}</div>`;
const dePris=P=>{try{return !!P.st.getAudioTracks()[0].muted}catch(e){return false}};
const deMot=()=>{const P=dirC&&dirC.P;if(!P)return '';if(P.mi)return 'Micro coupé : rien ne part.';if(dirReal()&&dePris(P))return 'On ne capte rien : le micro sert ailleurs, pour un appel peut-être.';if(!dirReal())return 'Un exemple : l’onde suivra votre voix.';if(!deAn)return P.e==='ok'?'Votre voix part vers le direct.':'';const cap=Date.now()-deCap<7000,env=P.e==='ok'&&Date.now()-deEnv<6000;
 return cap?env?'Votre micro vous capte et votre voix part bien.':'Votre micro vous capte. La liaison se fait…':deAn.t0&&Date.now()-deAn.t0<4000?'Parlez : l’onde doit bouger.':'On ne capte rien. Parlez, ou rapprochez le micro.'};
let deTk=0;
function deTic(){const C=dirC,P=C&&C.P,T9=ui.modal&&ui.modal.type==='deMic'?ui.modal:null;if(!P&&!T9){if(deAn)deFinAn();return}
 if(P&&P.st.active!==undefined){deEcoute(P.st);if(deAn&&!deAn.t0)deAn.t0=Date.now()}deTk++;if(deM)deVoix();
 let n=deNiv();if(!dirReal()&&(P&&!P.mi||T9&&T9.e==='rec'))n=.05+.09*Math.abs(Math.sin(Date.now()/310)*Math.sin(Date.now()/97));if(P&&P.mi||T9&&T9.e!=='rec')n=0;if(n>.014)deCap=Date.now();deH.push(n);if(deH.length>DEN)deH.shift();
 if(P&&P.tr&&deTk%20===0)P.tr.sender.getStats().then(S=>S.forEach(x=>{if(x.type==='outbound-rtp'&&x.packetsSent>=0){if(dePq&&dePq[0]===P&&x.packetsSent>dePq[1])deEnv=Date.now();dePq=[P,x.packetsSent]}})).catch(()=>{});
 if(document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches&&deTk%4)return;
 /* Le tour du micro s'illumine au gré de la voix */
 if(P){const v=P.mi?0:Math.min(1,Math.pow(Math.max(0,...deH.slice(-2)),.62)*3);document.querySelectorAll('[data-a=dirMi]>i').forEach(i=>i.style.setProperty('--vx',v<.12?0:v.toFixed(2)))}
 document.querySelectorAll('.deo').forEach(e=>{const L=e.children,m=(DEN-1)/2;for(let i=0;i<DEN;i++){const v=deH[deH.length-1-Math.round(Math.abs(i-m))]||0;L[i].style.transform='scaleY('+Math.min(1,.09+Math.pow(v,.62)*2.4*(1-Math.abs(i-m)/DEN)).toFixed(3)+')'}});
 const w=document.querySelector('.deom');if(w){const t=deMot();if(w.textContent!==t)w.textContent=t;w.classList.toggle('no',/ne capte rien/.test(t))}}
setInterval(()=>{try{deTic()}catch(e){}},90);
{const f=dirMuet;dirMuet=function(garde){const r=f.apply(this,arguments);if(!garde&&!(dirC&&dirC.P)){deMixFin();deFinAn()}return r}}

/* ---------- Essayer son micro avant de commencer ---------- */
const deSt={st:null,r:null,u:'',a:null,t:0};
function deStop(){clearTimeout(deSt.t);if(deSt.r&&deSt.r.state!=='inactive')try{deSt.r.stop()}catch(e){}if(deSt.st)deSt.st.getTracks().forEach(t=>t.stop());if(deSt.a)deSt.a.pause();if(deSt.u)URL.revokeObjectURL(deSt.u);Object.assign(deSt,{st:null,r:null,u:'',a:null});if(!(dirC&&dirC.P))deFinAn()}
A.deEssai=async()=>{deStop();deCtx();const M=ui.modal={type:'deMic',e:'att'};modal();const moi=()=>ui.modal===M;
 if(!dirReal()){M.e='rec';modal();deSt.t=setTimeout(()=>{if(moi()){M.e='fin';modal()}},3000);return}
 const st=await dirMicro();if(!st){if(moi()){M.e='non';modal()}return}if(!moi()){st.getTracks().forEach(t=>t.stop());return}
 deSt.st=st;deEcoute(st);deCap=0;const B=[],ty=voTy();let r;try{r=deSt.r=new MediaRecorder(st,ty?{mimeType:ty}:{})}catch(e){}M.e='rec';modal();
 if(r){r.ondataavailable=e=>{if(e.data.size)B.push(e.data)};r.start()}
 deSt.t=setTimeout(async()=>{if(!moi())return deStop();M.cap=!!deCap;if(r){const f=new Promise(k=>r.onstop=k);r.stop();await f}st.getTracks().forEach(t=>t.stop());deFinAn();if(!moi())return;if(B.length&&M.cap)deSt.u=URL.createObjectURL(new Blob(B,{type:r.mimeType||ty}));M.e=M.cap?'fin':'vide';modal();if(deSt.u)A.deRe()},5000)};
A.deRe=()=>{if(!deSt.u)return;if(deSt.a)deSt.a.pause();deSt.a=new Audio(deSt.u);deSt.a.play().catch(()=>{})};
A.deOk=()=>{ui.modal=null;deStop();modal()};
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='deMic'){if(deSt.st||deSt.a)deStop();return f.apply(this,arguments)}
 const T={att:['Essayer mon micro','Votre appareil peut vous demander d’autoriser le micro.'],rec:['Dites une phrase','« Que la paix soit avec vous. » L’onde doit bouger avec votre voix.'],fin:['Votre micro vous capte',dirReal()?'Écoutez : c’est ce que l’église entendra.':'Dans l’application, vous réécoutez ici votre voix.'],vide:['On n’a rien capté','Rapprochez le micro, débranchez les écouteurs, puis recommencez.'],non:['Le micro est fermé','Autorisez-le dans les réglages de votre appareil, puis recommencez.']}[M.e];
 document.getElementById('modal').innerHTML=`<div class="ov" data-a="deOk"><div class="sheet n2sheet desh" role="dialog" aria-modal="true" aria-label="${T[0]}"><span class="n2grip"></span><h2 class="n2t" role="status">${T[0]}</h2><p class="lead">${T[1]}</p>${M.e==='rec'?deOnde():''}${M.e==='fin'?`<button class="n2btn nv" data-a="deOk">C’est bon</button><div class="dgbs">${dirReal()?'<button class="n2pl" data-a="deRe">Réécouter</button>':''}<button class="n2pl" data-a="deEssai">Recommencer</button></div>`:/vide|non/.test(M.e)?'<button class="n2btn nv" data-a="deEssai">Recommencer</button>':''}</div></div>`}}

/* ---------- Avant de commencer ---------- */
const deSwR=()=>voPeut()||!dirReal()?`<button class="ntsw dirnt" data-a="deR" role="switch" aria-checked="${deR()}"><span><b>Enregistrer ce direct</b><small>${deR()?'Chaque personne le lira avant d’entrer. À la fin, il va dans vos Prédications.':'Rien ne sera gardé.'}</small></span><i aria-hidden="true"></i></button>`:'<p class="prs">Cet appareil ne peut pas enregistrer. Lancez aussi un dictaphone.</p>';
A.deR=()=>{ui.dirR=deR()?0:1;reRe();const b=document.querySelector('[data-a=deR]');if(b)b.focus()};
document.addEventListener('change',e=>{if(e.target.name==='dir_e')ui.dirE=+e.target.value;else if(e.target.name==='dir_q'&&ui.dirE===undefined)document.querySelectorAll('[name=dir_e]').forEach(x=>x.checked=+x.value===(deE()?1:0))});
const deQui=()=>`<div class="dirq deq" role="radiogroup" aria-label="Quel direct">${[[1,'Le direct de l’église','Un seul pour tout le culte. Les ministres y parlent en une touche.'],[0,'Mon direct','Vous donnez la parole à chaque personne.']].map(([v,t,s])=>`<label><input type="radio" name="dir_e" value="${v}" ${deE()===!!v?'checked':''}><span><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>`;

/* ---------- La page ---------- */
const deLu=()=>{const V=dpReal()?dpMine().map(s=>({id:s.share.pid,me:1,...dpOut(s)})).concat(dpGot()):[];return V.filter(o=>o.eg&&o.so).sort((a,b)=>String(b.d).localeCompare(a.d)).slice(0,6)};
const deListe=()=>{const L=deLu();return L.length?`<section class="cs prf"><h3>Les directs de l’église à réécouter</h3><div class="prol">${L.map(o=>`<button class="prx" data-a="deOuvre" data-id="${esc(o.id)}" ${o.me?'data-k="me"':''}><i class="b">${N2(REI.son,21)}</i><span><b>${esc(o.t)}</b><small>${esc(fmtL(o.d))}${o.so.du?' · '+esc(dgDu(o.so.du)):''}</small></span></button>`).join('')}</div></section>`:''};
A.deOuvre=el=>{pushNav();const id=el.dataset.id;if(el.dataset.k){ui.view={type:'dpage',id,me:1};render();scrollTo(0,0)}else A.dpPage({dataset:{id}})};
A.dePart=el=>{const m=dgL.find(x=>x.id===el.dataset.id),s=m&&S.sermons.find(x=>x.id===m.ser);if(s){pushNav();A.dpOpen({dataset:{id:s.id,t:'env'}})}};
A.deNon=()=>{ui.view=null;ui.tab='jour';render();scrollTo(0,0)};
NAV.push('dePart','deOuvre');
{const f=dpOut;dpOut=function(s){const o=f(s),g=dpSh(s).eg;return g?{...o,by:String(g),eg:1}:o}}
{const f=vDir;vDir=function(){let h=f.apply(this,arguments);const C=dirC,o=C?C.o:dirNow();
 if(h.includes('data-a="dirOuvre"')){h=h.replace(dgSw(),deSwR).replace('<div class="dirq" role="radiogroup" aria-label="Pour quoi">',x=>deQui()+x).replace('<button class="n2btn nv" data-a="dirOuvre">',x=>'<button class="n2pl dees" data-a="deEssai">Essayer mon micro</button>'+x)}
 if(o){if(o.e)h=h.replace(`<span>${esc(o.by)}</span></div></div>`,()=>`<span>${esc(o.c||'L’église')}</span></div></div>`);if(o.r)h=h.replace('<small class="dirpt">En direct</small>','<small class="dirpt">En direct, enregistré</small>')}
 if(o&&!C&&o.r)h=h.replace(/<button class="n2btn nv" data-a="dirEcoute"([^>]*)>Écouter<\/button><p class="prs">[^<]*<\/p>/,(m,a)=>`<section class="cs prf dece"><h3>Ce direct est enregistré</h3><p class="prs">Si vous écoutez, rien de vous n’est gardé, ni votre nom : votre micro reste fermé. Si vous prenez la parole, votre voix sera dans l’enregistrement.</p><button class="n2btn nv" data-a="dirEcoute"${a}>Entrer et écouter</button><button class="n2pl" data-a="deNon">Ne pas entrer</button></section>`);
 if(C){const P=C.P;if(P)h=h.replace('<p class="diret"',x=>deOnde()+`<p class="deom">${esc(deMot())}</p>`+x);
  if(C.h&&o.r)h=h.replace(dgSw(),'').replace(/<h3>Bon à savoir<\/h3><p class="prs">[^<]*<\/p>/,()=>`<h3>Ce direct est enregistré</h3><p class="prs">${dgR||!dirReal()?'Il est gardé ici depuis le début, avec la voix des personnes qui parlent. Si la page se ferme, ce qui est dit reste.':'L’enregistrement ne tourne pas. Lancez un dictaphone.'}</p>`);
  else if(o.r&&!C.p)h=h.replace(/<h3>Bon à savoir<\/h3><p class="prs">/,x=>x+'Ce direct est enregistré. Si vous prenez la parole, votre voix sera gardée avec lui. ');
  if(o.e&&!C.h&&!C.p&&deMin(dirMoi()))h=h.replace(/<button class="dirb [^"]*" data-a="dirMain"[\s\S]*?<\/button>/,()=>dirB('deParle',DIRI.mic,C.at?'Un instant…':'Prendre la parole','or',C.at?'disabled':''));
  if(o.e&&C.h)h=h.replace('<h3>Demandent la parole</h3>','<h3>Demandent la parole</h3><p class="prs">Les ministres parlent sans attendre. Les autres attendent votre accord.</p>')}
 if(!o){const l=deListe(),i=h.lastIndexOf('</div></div></div>');if(l&&i>0)h=h.slice(0,i)+l+h.slice(i)}
 return h}}

/* ---------- Un ministre parle en une touche ---------- */
A.deParle=()=>dpCall(async()=>{const C=dirC;if(!C||C.p||C.at)return;deCtx();const st=dirReal()?await dirMicro():{getTracks:()=>[],getAudioTracks:()=>[{addEventListener(){}}]};if(!st)return;if(dirC!==C){st.getTracks().forEach(t=>t.stop());return}
 C.at={st,t:Date.now()};C.m=1;C.mn=(C.n||0);reRe();if(dirReal())try{await fsReq('PATCH',dirP(C.id,'m/'+dirMoi()),gmF({n:meFull(),at:Date.now()}))}catch(e){deRate(C,'Votre micro n’est pas parti : vérifiez Internet, puis réessayez.')}else deEntre()});
function deRate(C,t){if(!C.at)return;C.at.st.getTracks().forEach(x=>x.stop());C.at=null;C.m=0;if(dirReal())fsReq('DELETE',dirP(C.id,'m/'+dirMoi())).catch(()=>{});toast(t);if(dirC===C)dirRe()}
function deEntre(){const C=dirC;if(!C||!C.at)return;if(C.p){const st=C.at.st;C.at=null;C.mi=0;C.es=0;dirParle(st);wakeOn()}else if(Date.now()-C.at.t>25e3)deRate(C,'L’appareil qui tient le direct ne répond pas. Réessayez dans un instant.')}
let deVu='';
async function deAccueille(){const C=dirC;if(!C||!C.h||!C.o.e||!dirReal()||!C.M.length||C.ac)return;C.ac=1;try{const k=C.M.map(x=>x.u).sort().join();if(k!==deVu){deVu=k;await aclLoad()}if(dirC!==C)return;const N=C.M.filter(x=>deMin(x.u)).map(x=>x.u);if(!N.length)return;
  let par=C.o.par.filter(u=>!N.includes(u));/* Douze places : celles et ceux qui ne parlent plus laissent la leur */while(par.length+N.length>DIRMX){const i=par.findIndex(u=>u!==dirMoi()&&!C.V.some(v=>v.u===u));if(i<0)break;par.splice(i,1)}
  const E=N.slice(0,Math.max(0,DIRMX-par.length));if(!E.length)return;await dirPar([...par,...E]);C.M=C.M.filter(m=>!E.includes(m.u));dirRe()}catch(e){}finally{C.ac=0}}
{const f=dirSuit;dirSuit=async function(){const C=dirC;await f.apply(this,arguments);if(dirC===C&&C){await deAccueille();deEntre()}else if(C&&C.at){C.at.st.getTracks().forEach(t=>t.stop());C.at=null}}}
{const f=dirQuit;dirQuit=function(){const C=dirC;if(C&&C.at){C.at.st.getTracks().forEach(t=>t.stop());C.at=null}return f.apply(this,arguments)}}
{const f=dirEntre;dirEntre=function(o){const r=f.apply(this,arguments);if(o.e&&dirReal()){deVu='';aclLoad().then(()=>dirRe()).catch(()=>{})}return r}}
/* Le mélangeur s'ouvre dans le geste, comme le demande l'iPhone */
for(const k of ['dirOuvre','dirReprend','dirPrend']){const f=A[k];A[k]=function(){deCtx();return f.apply(this,arguments)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&deX&&dirC&&dirC.P)deX.resume().catch(()=>{})});
/* Dans le menu de la photo, « Se déconnecter » vient en dernier */
{const f=modal0;modal0=function(){const r=f.apply(this,arguments),b=document.querySelector('#modal .dsout');if(b)b.closest('.sheet').append(b);return r}}
