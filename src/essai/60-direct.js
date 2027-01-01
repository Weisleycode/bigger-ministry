/* ---------- Le direct audio de l'église (27 déc. 2026) ----------
   Une personne ouvre un direct, l'église écoute, on lève la main, la parole se donne et se reprend.
   pub/{c}/dir/{id} = le direct ; /v/{uid} = où se trouve la voix d'une personne qui parle ; /m/{uid} = une main levée.
   Le son passe par le service de Cloudflare ; cloudflare/direct/worker.js vérifie qui peut parler.
   L'enregistrement se choisit à l'ouverture et se dit avant d'entrer (69-direct-eglise.js). Qui est là : 84-qui-est-la.js.
   DIRW vide = le service n'est pas encore relié : dans une vraie église, rien ne paraît. */
const DIRW='https://direct.biggerministry.workers.dev/';
const DIRQ=[['mes','Culte ou enseignement','dawn','book'],['pri','Prière','night','hand'],['lou','Louange','sea','son'],['mot','Un mot','green','son']];
const DIRI={mic:VOI.mic,mu:'<path d="M9 9v2a3 3 0 0 0 4.600 2.500M15 11V6a3 3 0 0 0-5.700-1.300M5.500 11.500a6.500 6.500 0 0 0 10 5.500M18.500 11.500a6.500 6.500 0 0 1-.6 2.700M12 18v3M4 4l16 16"/>',main:'<path d="M8 12V6.500a1.500 1.500 0 0 1 3 0V11M11 10.500V5a1.500 1.500 0 0 1 3 0v5.500M14 11V6.500a1.500 1.500 0 0 1 3 0V14a6 6 0 0 1-6 6c-2.500 0-4-1-5.200-3L4 13.800a1.500 1.500 0 0 1 2.500-1.600L8 14"/>',x:REI.x,onde:'<path d="M12 11.500v.01M8.500 15a5 5 0 0 1 0-7M15.500 8a5 5 0 0 1 0 7M5.800 17.700a9 9 0 0 1 0-12.400M18.200 5.300a9 9 0 0 1 0 12.400"/><circle cx="12" cy="11.500" r="1.400" fill="currentColor"/>'};
var dirD={L:[],on:null,at:0,busy:0};
/* Le direct que j'écoute ou que j'anime. J = mes liaisons d'écoute, une par voix ; P = ma propre voix */
let dirC=null;
let dirReal=()=>dpReal();const dirUrl=()=>window.__dirw??DIRW,dirOk=()=>!dirReal()||!!dirUrl()&&dirD.on!==0;
let dirMoi=()=>dirReal()?myUid():'moi',dirNom=()=>meFull();const dirPeut=()=>dirOk()&&(dirReal()?dpCanE():ui.role==='pasteur');
/* Le même moteur sert aux réunions (74) et aux cultes ouverts (76) : C.k dit laquelle des portes, « dir » par défaut */
const dirLe=()=>dirC&&dirC.k==='reu'?'la réunion':'le direct';
let dirP=(id,x)=>'pub/'+chCode()+'/dir'+(id?'/'+id:'')+(x?'/'+x:'');
const dirFrom=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json)||{}}catch(e){}return {id:decodeURIComponent(d.name.split('/').pop()),uid:o.uid,at:+o.at||0,bt:+o.bt||0,fin:+o.fin||0,par:Array.isArray(o.par)?o.par:[],ext:Array.isArray(o.ext)?o.ext:[],lib:+o.lib?1:0,on:Array.isArray(o.on)?o.on.map(String).slice(0,12):[],res:+o.res?1:0,vn:+o.vn||0,cu:Array.isArray(o.cu)?o.cu.map(String):[],t:String(j.t||'').slice(0,120)||'Un direct',by:String(j.by||'').slice(0,120),q:DIRQ.some(x=>x[0]===j.q)?j.q:'mot',r:j.r||+o.en>1?1:0,r0:j.r?1:0,en:+o.en||0,tc:String(o.tc||'').slice(0,80),e:j.e?1:0,pu:j.pu?1:0,c:String(j.c||'').slice(0,120),cv:/^[a-z0-9]{16,40}$/.test(j.cv||'')?j.cv:''}};
/* par = à qui la parole est donnée ; lib = les micros sont rendus à tous : chacun ouvre le sien ; vn = une voix vient d'arriver ou de partir */
const DIRMX=12;
/* Sans nouvelle de la personne qui anime depuis trois minutes, on ne dit plus « en direct » */
const dirVif=o=>!!o&&!o.fin&&Date.now()-o.bt<18e4;
const dirQ=o=>DIRQ.find(x=>x[0]===o.q)||DIRQ[3];
function dirEx(){if(!dirD.ex)dirD.ex=ui.role==='pasteur'?[]:[{id:'exempledirect0001',uid:'x1',at:Date.now()-6e5,bt:Date.now()+9e9,fin:0,par:['x1'],t:'Prière du soir',by:'Pasteur Matthias',q:'pri'}];return dirD.ex}
const dirL=()=>dirReal()?dirD.L:dirEx(),dirNow=()=>dirL().find(dirVif)||null;
const dirGet=id=>dirL().find(o=>o.id===id)||null;
const dirRe=()=>{const a=document.activeElement;if(ui.modal||a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.type!=='radio')return dirBar(),reuPeu();if(ui.view&&/^(dir|reu|pub|dm|dm0)$/.test(ui.view.type)||!ui.view&&ui.tab==='jour')reRe();else dirBar()};
async function dirPull(force){if(!dirReal()||!dirUrl()||!dmOn()||dirD.busy||!force&&Date.now()-dirD.at<55e3)return;dirD.busy=1;dirD.at=Date.now();const was=JSON.stringify([dirD.on,dirL().map(o=>[o.id,o.fin,dirVif(o)])]);
 try{await dpEqVoir();const j=await fsReq('POST','pub/'+chCode()+':runQuery',{structuredQuery:{from:[{collectionId:'dir'}],orderBy:[{field:{fieldPath:'at'},direction:'DESCENDING'}],limit:5}});dirD.L=(j||[]).map(x=>x.document).filter(Boolean).map(dirFrom);dirD.on=1}catch(e){if(dmDenied(e))dirD.on=0}finally{dirD.busy=0}
 if(was!==JSON.stringify([dirD.on,dirL().map(o=>[o.id,o.fin,dirVif(o)])]))dirRe()}

/* ---------- Le son ---------- */
const DIRPC={iceServers:[{urls:'stun:stun.cloudflare.com:3478'}],bundlePolicy:'max-bundle'};
async function dirApi(b){const t=await idToken();if(!t)throw new Error('non connecté');const r=await fetch(dirUrl(),{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify({c:dirC.c,d:dirC.id,...(dirC.k?{k:dirC.k}:{}),...b})});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.e||'panne'),{code:r.status});return j}
/* On envoie l'adresse complète : on attend un instant que le téléphone ait trouvé ses chemins */
const dirGlace=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,1500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
const dirRelie=pc=>new Promise((ok,non)=>{const t=setTimeout(()=>non(new Error('délai')),15e3),v=()=>{if(pc.connectionState==='connected'){clearTimeout(t);ok()}else if(/failed|closed/.test(pc.connectionState)){clearTimeout(t);non(new Error('liaison'))}};pc.addEventListener('connectionstatechange',v);v()});
/* L'iPhone n'accepte un son que dans le geste : les lecteurs sont ouverts tout de suite, les voix y entrent ensuite */
const dirEls=[];
/* Deux secondes de silence, en boucle (un son vide en boucle bloquerait la page) */
let dirSil='';const dirSilence=()=>{if(dirSil)return dirSil;const n=16000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),W=(i,s)=>[...s].forEach((c,j)=>b[i+j]=c.charCodeAt(0));W(0,'RIFF');v.setUint32(4,36+n,true);W(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);W(36,'data');v.setUint32(40,n,true);return dirSil=URL.createObjectURL(new Blob([b],{type:'audio/wav'}))};
function dirOuvreSon(n=DIRMX+1){for(let i=dirEls.length;i<n;i++){const a=new Audio();a.setAttribute('playsinline','');dirEls.push(a)}dirEls.forEach(a=>{if(a.srcObject)return;a.loop=true;a.src=dirSilence();a.play().catch(()=>{})})}
const dirEl=()=>dirEls.find(a=>!a._u);
const dirElFin=a=>{if(!a)return;a._u='';a.pause();a.srcObject=null};
function dirPerdu(pc,f){let t=0;pc.addEventListener('connectionstatechange',()=>{clearTimeout(t);if(pc.connectionState==='failed')f();else if(pc.connectionState==='disconnected')t=setTimeout(()=>{if(pc.connectionState!=='connected')f()},5000)})}
function dirVoixFin(u){const C=dirC,j=C&&C.J[u];if(!j)return;delete C.J[u];try{j.pc&&j.pc.close()}catch(e){}dirElFin(j.a)}
async function dirVoix(u,s){const C=dirC;if(!C||C.J[u]&&C.J[u].s===s)return;dirVoixFin(u);const j=C.J[u]={s},moi=()=>dirC===C&&C.J[u]===j;
 try{const r=await dirApi({a:'ecoute',v:u});if(!moi())return;if(r.de!==s)j.s=r.de;const pc=j.pc=new RTCPeerConnection(DIRPC);
  pc.addEventListener('track',e=>{if(!moi())return;j.r=e.receiver;const a=j.a=dirEl();if(!a)return;a._u=u;a.loop=false;a.removeAttribute('src');a.srcObject=new MediaStream([e.track]);a.play().then(()=>{if(C.bl){C.bl=0;dirRe()}},()=>{if(moi()){C.bl=1;dirRe()}})});
  dirPerdu(pc,()=>{if(moi())dirVoixFin(u)});await pc.setRemoteDescription({type:'offer',sdp:r.sdp});await pc.setLocalDescription(await pc.createAnswer());await dirGlace(pc);if(!moi())return pc.close();await dirApi({a:'repond',s:r.s,g:r.g,sdp:pc.localDescription.sdp});await dirRelie(pc);if(moi()){j.ok=1;dirRe()}}
 catch(e){if(moi())dirVoixFin(u)}}
/* Ma voix : le micro s'ouvre dans le geste, puis l'adresse est donnée à l'église une fois la liaison faite */
async function dirMicro(){try{return await navigator.mediaDevices.getUserMedia({audio:dirC&&dirC.o.q==='lou'?{echoCancellation:false,noiseSuppression:false,autoGainControl:false}:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})}catch(e){toast(/NotAllowed|Security/.test(e.name)?'Le micro est fermé pour cette application. Autorisez-le dans les réglages de votre appareil.':'Aucun micro trouvé sur cet appareil.');return null}}
async function dirParle(st){const C=dirC;if(!C)return st.getTracks().forEach(t=>t.stop());dirMuet(1);const P=C.P={st,mi:C.mi||0,e:'...'},moi=()=>dirC===C&&C.P===P,tk=st.getAudioTracks()[0];tk.enabled=!P.mi;
 tk.addEventListener('ended',()=>{if(moi()){dirMuet();toast('Le micro s’est arrêté. Touchez « Prendre la parole » pour le rallumer.');dirRe()}});dirRe();if(!dirReal()){P.e='ok';dirRe();return}
 try{const pc=P.pc=new RTCPeerConnection(DIRPC),tr=pc.addTransceiver(tk,{direction:'sendonly',sendEncodings:[{maxBitrate:C.o.q==='lou'?96000:48000}]});P.tr=tr;await pc.setLocalDescription(await pc.createOffer());await dirGlace(pc);const r=await dirApi({a:'parle',sdp:pc.localDescription.sdp,mid:tr.mid});if(!moi())return pc.close();P.s=r.s;P.g=r.g;await pc.setRemoteDescription({type:'answer',sdp:r.sdp});await dirRelie(pc);if(!moi())return;
  dirPerdu(pc,()=>{if(moi()){const s2=P.st;C.P=null;pc.close();dirParle(s2)}});await dirDit();P.e='ok';P.n=0;dirRe()}
 catch(e){if(!moi())return;if(e.code===403||e.code===410){dirMuet();toast(e.code===410?'Le direct est terminé.':'La parole a été reprise.');dirRe();return}try{P.pc&&P.pc.close()}catch(x){}C.P=null;C.es=(C.es||0)+1;if(C.es>5){st.getTracks().forEach(t=>t.stop());C.es=0;toast('Votre voix ne passe pas : vérifiez Internet, puis réessayez.');dirRe();return}P.e='...';setTimeout(()=>{if(dirC===C&&!C.P)dirParle(st);else if(dirC!==C)st.getTracks().forEach(t=>t.stop())},2000*C.es)}}
let dirDit=()=>{const C=dirC,P=C&&C.P;if(!P||!P.s||!dirReal())return Promise.resolve();C.dt=Date.now();return fsReq('PATCH',dirP(C.id,'v/'+dirMoi()),gmF({s:P.s,n:laNom(),mi:P.mi?1:0,at:Date.now(),...(P.f===undefined?{}:{f:P.f})})).then(()=>{if(C.sd!==P.s){C.sd=P.s;return dirVoila(C)}})};
/* Micros rendus : qui ouvre ou ferme le sien le signale, et chacun relit aussitôt qui parle */
const dirVoila=C=>C.o.lib&&dirReal()&&!C.k?fsReq('PATCH','pub/'+C.c+'/dir/'+C.id+'?updateMask.fieldPaths=vn',gmF({vn:Date.now()})).catch(()=>{}):Promise.resolve();
/* garde = je reprends la parole tout de suite après : on n'efface pas l'adresse */
function dirMuet(garde){const C=dirC,P=C&&C.P;if(!P)return;C.P=null;P.st.getTracks().forEach(t=>t.stop());if(P.pc){if(P.s&&P.tr&&dirReal())dirApi({a:'ferme',s:P.s,g:P.g,mid:P.tr.mid}).catch(()=>{});P.pc.close()}if(!garde&&dirReal()){C.sd='';fsReq('DELETE',dirP(C.id,'v/'+dirMoi())).catch(()=>{}).then(()=>dirVoila(C))}}

/* ---------- Suivre le direct : toutes les cinq secondes, tant qu'on y est ---------- */
/* Quelqu'un n'a plus le droit d'entendre : ma voix change d'adresse, l'ancienne se ferme. Les autres la retrouvent seuls. */
function dirTourne(){const C=dirC,P=C&&C.P;if(!P||P.e!=='ok'||!P.pc||!dirReal())return;const st=P.st,{s,g,pc,tr}=P;C.P=null;if(s&&tr)dirApi({a:'ferme',s,g,mid:tr.mid}).catch(()=>{});try{pc.close()}catch(e){}dirParle(st)}
async function dirSuit(){const C=dirC;if(!C||C.w)return;C.w=1;const was=dirSig();
 try{if(!dirReal())dirExSuit();else{
  const d=await fsReq('GET',dirP(C.id));if(dirC!==C)return;if(!d){dirQuit();toast('Le direct est terminé.');dirRe();return}const av=C.o,o=C.o=dirFrom(d);if((av.ext||[]).some(u=>!o.ext.includes(u))||o.res&&!av.res&&o.lib)dirTourne();dirD.L=[o,...dirD.L.filter(x=>x.id!==o.id)];
  if(o.fin){dirQuit();toast('Le direct est terminé.');dirRe();return}
  /* Le téléphone qui anime s'est éteint : plus aucun signe depuis trois minutes, on ne garde pas l'écran dans le vide */
  if(C.bt!==o.bt){C.bt=o.bt;C.bv=Date.now()}else if(!C.h&&Date.now()-C.bv>18e4){dirQuit();o.bt=0;toast('Le direct s’est interrompu. S’il reprend, vous le verrez sur votre Accueil.');dirRe();return}
  if(C.h&&Date.now()-o.bt>45e3){await fsReq('PATCH',dirP(C.id)+'?updateMask.fieldPaths=bt',gmF({bt:Date.now()}));o.bt=Date.now()}
  /* Tant que chaque voix est bien reliée, on relit la liste une fois sur trois : deux fois moins de lectures pour l'église */
  C.nv=(C.nv||0)+1;if(o.lib&&o.on.length&&!C.h)await prLit(C,o);else if(C.nv%3===1||C.h&&o.lib&&(C.V0||[]).length>DIRMX-2||o.vn!==C.vn||o.par.some(u=>u!==dirMoi()&&!(C.J[u]&&C.J[u].ok))||C.V.some(x=>x.u!==dirMoi()&&!(C.J[x.u]&&C.J[x.u].ok))){const v=await fsReq('GET',dirP(C.id,'v')+'?pageSize='+(C.h&&o.lib?300:40));if(dirC!==C)return;C.vn=o.vn;C.V0=((v||{}).documents||[]).map(x=>({u:decodeURIComponent(x.name.split('/').pop()),...gmU(x)}))}
  await prAnime(C);if(dirC!==C)return;const tour=o.lib&&o.on.length;
  const rg=u=>o.par.includes(u)?o.par.indexOf(u):99;C.V=(C.V0||[]).filter(x=>o.par.includes(x.u)||o.lib&&(x.u===dirMoi()||(tour?o.on.includes(x.u):Date.now()-x.at<18e4))).sort((a,b)=>rg(a.u)-rg(b.u)||a.at-b.at).slice(0,DIRMX+1);if(o.lib&&C.P&&C.P.e==='ok'&&Date.now()-(C.dt||0)>6e4)dirDit().catch(()=>{});
  const me=dirMoi();if(!C.h){if(o.par.includes(me)&&!C.q&&C.m)fsReq('DELETE',dirP(C.id,'m/'+me)).catch(()=>{});dirDroits(C,o)}
  Object.keys(C.J).forEach(u=>{if(!C.V.some(x=>x.u===u))dirVoixFin(u)});C.V.filter(x=>x.u!==me).forEach(x=>dirVoix(x.u,x.s));
  if(C.h){const m=await fsReq('GET',dirP(C.id,'m')+'?pageSize=30');if(dirC!==C)return;C.M=((m||{}).documents||[]).map(x=>({u:decodeURIComponent(x.name.split('/').pop()),...gmU(x)})).filter(x=>!o.par.includes(x.u)).sort((a,b)=>a.at-b.at);dirSonne(C)}
  if(C.nv%2)await reuQlit(C).catch(()=>{})}
  C.ko=0}
 catch(e){if(dirC===C&&dmDenied(e)){dirQuit();if(!poPage())toast('Ce direct ne vous est plus ouvert.');dirRe()}else C.ko=(C.ko||0)+1}finally{C.w=0}
 if(dirC===C&&was!==dirSig())dirRe()}
const dirSig=()=>{const C=dirC;return C?JSON.stringify([C.o.par,C.o.lib,C.o.on,C.o.res,(C.Q||[]).map(q=>[q.k,q.ok,q.x]),C.V.map(x=>[x.u,x.mi]),C.M.map(x=>x.u),C.p,C.ko>2]):''};
/* Dans les exemples : une main se lève, sans aucun son ni aucun envoi */
function dirExSuit(){const C=dirC;C.n=(C.n||0)+1;const o=C.o;C.V=o.par.map(u=>({u,n:u==='moi'?meFull():u==='x1'?o.by:'Sœur Ruth',mi:u==='moi'&&C.P?C.P.mi:0}));if(C.h&&C.n===1&&!C.ref)C.M=[{u:'x2',n:'Sœur Ruth',at:1}];if(!C.h&&C.m&&C.n>C.mn&&!o.par.includes('moi'))o.par=[...o.par,'moi'];if(!C.h)dirDroits(C,o);dirExQ(C)}
/* Un anneau doré autour de la personne qui parle, et rien pendant les silences */
async function dirAnneau(){const C=dirC;if(!C||document.hidden||!document.querySelector('.dirv'))return;const S={};
 /* On compare l'énergie du son entre deux regards : même une parole très brève se voit */
 const bruit=async(o,src,type)=>{if(src)try{(await src.getStats()).forEach(x=>{if(x.type!==type||x.kind!=='audio'||!(x.totalSamplesDuration>=0))return;const e=x.totalAudioEnergy||0,d=x.totalSamplesDuration,l=o.nrj;o.nrj=[e,d];if(l&&d>l[1]&&Math.sqrt(Math.max(0,e-l[0])/(d-l[1]))>.01)o.par=1;else o.par=0})}catch(e){}return o.par};
 await Promise.all(Object.keys(C.J).map(async u=>{const r=C.J[u].r,x=r&&r.getSynchronizationSources&&r.getSynchronizationSources()[0];if(await bruit(C.J[u],r,'inbound-rtp')||x&&x.audioLevel>.012)S[u]=1}));const P=C.P;if(P&&!P.mi&&P.tr&&await bruit(P,P.tr.sender,'media-source'))S[dirMoi()]=1;if(!dirReal()&&C.V[0])S[C.V[Math.floor(Date.now()/4000)%C.V.length].u]=Date.now()%4000<3000?1:0;
 const now=Date.now();document.querySelectorAll('.dirv[data-u]').forEach(e=>{if(S[e.dataset.u])e._p=now;e.classList.toggle('on',now-(e._p||0)<700)})}
function dirEntre(o,h){dirQuit();dirC={id:o.id,k:o.k||'',c:o.ch||chCode(),o,h,J:{},V:[],M:[],P:null,p:h||reuDroit(o,dirMoi())&&dirReal(),q:o.par.includes(dirMoi())&&dirReal(),m:0};try{reStop();voStop();if(voR)voJette()}catch(e){}dirOuvreSon(o.k==='reu'?16:DIRMX+1);dirC.i=setInterval(dirSuit,dirReal()?5000:2500);dirC.r=setInterval(dirAnneau,250);dirSuit();
 const m=navigator.mediaSession;if(m&&window.MediaMetadata)try{m.metadata=new MediaMetadata({title:o.t,artist:o.by,album:MARQUE.a+' '+MARQUE.b})}catch(e){}}
function dirQuit(){const C=dirC;if(!C)return;reuLibre(C);dirMuet();clearInterval(C.i);clearInterval(C.r);Object.keys(C.J).forEach(dirVoixFin);if(C.m&&dirReal())fsReq('DELETE',dirP(C.id,'m/'+dirMoi())).catch(()=>{});dirC=null;dirEls.forEach(dirElFin);wakeOff()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dirC){if(dirC.P)wakeOn();dirSuit()}});

/* ---------- La page ---------- */
const dirAv=(x,o)=>`<div class="dirv" data-u="${esc(x.u)}"><i>${laRond(laN(x))}</i><b>${esc(x.u===dirMoi()?'Vous':laN(x))}</b><small>${x.mi?'micro coupé':x.u===dirMoi()&&prMoi(dirC)===2?'votre tour revient':x.u===o.uid?'anime':(o.ext||[]).includes(x.u)?'a la parole, venu(e) par le lien':'a la parole'}</small>${dirC&&dirC.h&&x.u!==dirMoi()?o.par.includes(x.u)||!o.lib?`<button class="n2pl" data-a="dirRend" data-u="${esc(x.u)}">Reprendre la parole</button>`:x.mi?'':`<button class="n2pl" data-a="dirCoupe" data-u="${esc(x.u)}" aria-label="Fermer le micro de ${esc(laN(x))}">Fermer son micro</button>`:''}</div>`;
const dirB=(a,i,t,c='',x='')=>`<button class="dirb ${c}" data-a="${a}" ${x}><i>${N2(i,28)}</i><span>${t}</span></button>`;
function vDir(){const C=dirC,o=C?C.o:dirNow(),q=o&&dirQ(o);dsTitle('Écouter ensemble','En direct','');
 if(dirReal()&&!dirOk())return `<div class="n2full prw" data-keep="1">${prPic('night','Bientôt ici','Le direct s’ouvrira bientôt','Votre église le prépare.')}</div>`;
 if(!o)return `<div class="n2full prw" data-keep="1"><div class="prg dpg2"><div>${prPic('night','Le direct',dirReal()&&dirD.on===null&&dmOn()?'Un instant…':'Aucun direct en ce moment',dirPeut()?'Vous pouvez en ouvrir un.':'Quand quelqu’un ouvrira un direct, vous le verrez sur votre Accueil.')}</div><div class="dpst crst">${dirPeut()?dirForm():`<section class="cs prf"><h3>Comment ça se passe</h3><p class="prs">Vous écoutez, et vous pouvez lever la main pour demander la parole. Les organisateurs voient votre nom ; vous choisissez si les autres le voient.</p></section>`}</div></div></div>`;
 const h=C&&C.h,P=C&&C.P,V=C&&C.V.length?C.V:[{u:o.uid,n:o.by,mi:0}],mien=o.uid===dirMoi();
 const tete=`<div class="dphd dsimg ${q[2]} dirh">${DSHILLS}<span class="dsov"></span><div><small class="dirpt">En direct</small><b>${esc(o.t)}</b><span>${esc(o.by)}</span></div></div>`;
 if(!C)return `<div class="n2full prw" data-keep="1"><div class="prg dpg2"><article class="dppg">${tete}</article><div class="dpst crst">${mien?`<section class="cs prf"><h3>Votre direct est encore ouvert</h3><p class="prs">L’église vous attend. Reprenez, ou terminez-le.</p><button class="n2btn nv" data-a="dirReprend">Reprendre le direct</button><button class="n2pl crco" data-a="dirFin">Terminer</button></section>`:`<button class="n2btn nv" data-a="dirEcoute" data-id="${esc(o.id)}">Écouter</button><p class="prs">Votre micro reste fermé.</p>${dirReal()&&crPeut()?'<button class="dslk" data-a="dirFin">Arrêter ce direct pour toute l’église</button>':''}`}</div></div></div>`;
 const bas=h||C.p?P?dirB('dirMi',P.mi?DIRI.mu:DIRI.mic,P.mi?'Rallumer mon micro':'Couper mon micro',P.mi?'mu':'ok',P.e==='ok'?'':'disabled'):dirB('dirPrend',DIRI.mic,'Prendre la parole','or')+(h||C.q?'':dirB('dirMain',DIRI.main,C.m?'Baisser la main':'Lever la main',C.m?'or':'')):dirB('dirMain',DIRI.main,C.m?'Baisser la main':'Lever la main',C.m?'or':'');
 const et=C.ko>2?'La connexion est faible. Le direct reprendra tout seul.':P&&P.e!=='ok'?'Votre voix rejoint le direct…':P?(P.mi?'Votre micro est coupé.':['Vous êtes en direct.','On vous entend en ce moment.','Priez avec tous : les voix s’alternent, votre tour revient.'][prMoi(C)])+' Gardez cet écran allumé.':C.p?C.q||h?'Vous avez la parole. Touchez le micro quand vous voulez parler.':'Les micros sont rendus. Ouvrez le vôtre pour parler.':C.m?raMain(C):dirReal()?C.V.some(x=>C.J[x.u]&&C.J[x.u].ok)?'Vous écoutez le direct.':'Le son arrive…':'Un exemple, sans le son.';
 return `<div class="n2full prw" data-keep="1"><div class="prg dpg2"><article class="dppg">${tete}<section class="dirs"><div class="dirvs">${V.map(x=>dirAv(x,o)).join('')}</div><p class="diret" role="status">${esc(et)}</p>${C.bl?'<button class="n2btn nv" data-a="dirSon">Activer le son</button>':''}<div class="dirbs">${bas}${h?dirB('dirFin',DIRI.x,'Terminer','no'):dirB('dirSort',DIRI.x,'Quitter','')}</div></section></article>
 <div class="dpst crst">${h?dirTient(C):C.p&&P?'<button class="n2pl" data-a="dirLache">Rendre la parole</button>':''}${reuQbloc(C)}<section class="cs prf"><h3>Bon à savoir</h3><p class="prs">${h?'Rien n’est enregistré ici. Pour garder le message, enregistrez-le aussi avec votre téléphone ou un dictaphone, puis ajoutez-le dans Prédications.':'Vous pouvez aller lire la Bible ou écrire une note : le direct continue.'}</p></section></div></div></div>`}
let dirForm=()=>`<section class="cs prf dirf"><h3>Ouvrir un direct</h3><label for="dir_t">Le titre</label><input id="dir_t" maxlength="100" placeholder="Culte de ce matin" value="${esc(ui.dirT||'')}"><div class="dirq" role="radiogroup" aria-label="Pour quoi">${DIRQ.map((q,i)=>`<label><input type="radio" name="dir_q" value="${q[0]}" ${(ui.dirK||'mes')===q[0]?'checked':''}><span>${q[1]}</span></label>`).join('')}</div>${ntOn()?`<button class="ntsw dirnt" data-a="dirNt" role="switch" aria-checked="${!ui.dirNo}"><span><b>Prévenir l’église</b><small>${ui.dirNo?'Le direct se verra seulement sur l’Accueil.':'Un avis part vers les personnes qui l’ont accepté.'}</small></span><i aria-hidden="true"></i></button>`:''}<p class="prs">Toute l’église pourra écouter. Votre micro s’allume dès que vous commencez.</p><button class="n2btn nv" data-a="dirOuvre">Commencer</button></section>`;
A.dir=()=>{if(dirC&&dirC.k==='reu')return A.reu();ui.modal=null;ui.view={type:'dir'};render();scrollTo(0,0);if(dirC)dirSuit();else dirPull(true)};
A.dirOuvre=()=>dpCall(async()=>{formClr();const t=val('dir_t').trim(),q=(document.querySelector('[name=dir_q]:checked')||{}).value||'mes';if(!t){formErr('Donnez un titre au direct.','#dir_t');return}
 const st=dirReal()?await dirMicro():null;if(dirReal()&&!st)return;const at=Date.now(),id=ui.dirO||prId().replace(/[^a-z0-9]/g,'').slice(0,24).padEnd(16,'0'),o={id,uid:dirMoi(),at,bt:at,fin:0,par:[dirMoi()],t,by:meFull(),q,...deChoix(q),pu:ui.dirO?1:0,cv:(crvDit1()||{}).id||''};
 if(dirReal())try{await fsReq('PATCH',dirP(id),gmF({json:JSON.stringify({t,by:o.by,q,r:o.r,e:o.e,c:o.c,...(o.pu?{pu:1}:{}),...(o.cv?{cv:o.cv}:{})}),at,uid:o.uid,bt:at,fin:0,par:o.par}))}catch(e){st.getTracks().forEach(x=>x.stop());toast(dmDenied(e)?'Le serveur a refusé : ouvrir un direct revient aux ministres.':'Le direct ne s’ouvre pas : vérifiez Internet.');return}
 else o.bt=at+9e9;/* Le serveur lit cette marque et prévient l'église, une seule fois */if(dirReal()&&ntReal()&&!ui.dirNo)fsReq('PATCH',dirP(id,'m/'+o.uid),gmF({n:meFull(),at})).catch(()=>{});ui.dirNo=0;ui.dirT=ui.dirK=ui.dirO=ui.dirPq='';if(dirReal())dirD.L=[o,...dirD.L];else dirEx().unshift(o);document.activeElement&&document.activeElement.blur();dirEntre(o,true);dirParle(st||{getTracks:()=>[],getAudioTracks:()=>[{addEventListener(){}}]});wakeOn();A.dir()});
A.dirNt=()=>{ui.dirNo=ui.dirNo?0:1;reRe();const b=document.querySelector('.dirnt');if(b)b.focus()};
/* Ce qui est saisi reste, même si la page se redessine pendant ce temps */
document.addEventListener('input',e=>{if(e.target.id==='dir_t')ui.dirT=e.target.value;else if(e.target.name==='dir_q')ui.dirK=e.target.value});
A.dirReprend=()=>dpCall(async()=>{const o=dirNow();if(!o)return;const st=dirReal()?await dirMicro():{getTracks:()=>[],getAudioTracks:()=>[{addEventListener(){}}]};if(!st)return;dirEntre(o,true);dirParle(st);wakeOn();reRe()});
A.dirEcoute=el=>{const o=dirGet(el.dataset.id)||dirNow();if(!o||!dirVif(o)){toast('Le direct est terminé.');dirPull(true);return}dirEntre(o,false);reRe()};
A.dirSon=()=>{const C=dirC;if(!C)return;C.bl=0;dirEls.forEach(a=>{if(a.srcObject)a.play().catch(()=>{C.bl=1})});dirRe()};
A.dirMi=()=>{const C=dirC,P=C&&C.P;if(!P)return;P.mi=C.mi=P.mi?0:1;const t=P.st.getAudioTracks()[0];if(t)t.enabled=!P.mi;const m=C.V.find(x=>x.u===dirMoi());if(m)m.mi=P.mi;dirDit().catch(()=>{});reRe()};
A.dirPrend=()=>dpCall(async()=>{const C0=dirC;reuBanX();const g=C0&&C0.st;if(g)C0.st=null;const st=g&&g.getAudioTracks().some(t=>t.readyState==='live')?g:dirReal()?await dirMicro():{getTracks:()=>[],getAudioTracks:()=>[{addEventListener(){}}]};if(!st)return;if(!dirC||!dirC.p){st.getTracks().forEach(t=>t.stop());return}if(dirC.m){dirC.m=dirC.ha=0;if(dirReal())fsReq('DELETE',dirP(dirC.id,'m/'+dirMoi())).catch(()=>{})}dirC.mi=0;dirC.es=0;dirParle(st);wakeOn()});
A.dirLache=()=>dpCall(async()=>{const C=dirC;if(!C)return;dirMuet();wakeOff();if(!dirReal()){C.o.par=C.o.par.filter(u=>u!=='moi');C.p=!!C.o.lib;C.q=false}reRe();dirSuit()});
A.dirMain=()=>dpCall(async()=>{const C=dirC;if(!C)return;const m=C.m?0:1;deCtx();
 /* Le micro se demande maintenant, dans le geste : il reste fermé jusqu'à la parole */
 if(m&&dirReal()&&!C.P&&!C.st){const st=await dirMicro();if(dirC!==C){if(st)st.getTracks().forEach(t=>t.stop());return}if(st){st.getAudioTracks().forEach(t=>t.enabled=false);C.st=st}}if(!m)reuLibre(C);C.ha=m?Date.now():0;
 if(dirReal())try{m?await fsReq('PATCH',dirP(C.id,'m/'+dirMoi()),gmF({n:meFull(),at:C.ha})):await fsReq('DELETE',dirP(C.id,'m/'+dirMoi()))}catch(e){if(m){reuLibre(C);C.ha=0;toast('Votre demande n’est pas partie. Réessayez.');return}}C.m=m;C.mn=(C.n||0)+2;reRe()});
const dirMaj=async o=>{const C=dirC;if(dirReal())await fsReq('PATCH',dirP(C.id)+gmMask(o),gmF(o));Object.assign(C.o,o)},dirPar=par=>dirMaj({par});
A.dirDonne=el=>dpCall(async()=>{const C=dirC,u=el.dataset.u;if(!C||!C.h)return;if(C.o.par.length>=DIRMX){toast('Douze personnes ont déjà la parole. Reprenez-la d’abord à quelqu’un.');return}try{await dirPar([...C.o.par.filter(x=>x!==u),u]);C.M=C.M.filter(m=>m.u!==u);C.ref=1}catch(e){toast('La parole n’est pas donnée : vérifiez Internet.')}reRe();dirSuit()});
A.dirPlus=el=>dpCall(async()=>{const C=dirC,u=el.dataset.u;if(!C)return;C.M=C.M.filter(m=>m.u!==u);C.ref=1;if(dirReal())await fsReq('DELETE',dirP(C.id,'m/'+u)).catch(()=>{});reRe()});
A.dirRend=el=>dpCall(async()=>{const C=dirC,u=el.dataset.u;if(!C||!C.h)return;try{await dirPar(C.o.par.filter(x=>x!==u));C.V=C.V.filter(x=>x.u!==u);dirVoixFin(u);if(dirReal())await fsReq('DELETE',dirP(C.id,'v/'+u)).catch(()=>{})}catch(e){toast('La parole n’est pas reprise : vérifiez Internet.')}reRe()});
A.dirSort=()=>{if(dirC&&dirC.k==='reu')return A.reuPart();dirQuit();dirBar();if(ui.view&&/^(dir|dm|dm0)$/.test(ui.view.type))reRe();toast('Vous avez quitté le direct. Vous pouvez y revenir.')};
A.dirFin=()=>crMsg('Terminer le direct ?','Le direct s’arrête pour toute l’église.','Terminer','dirFinOk');
A.dirFinOk=()=>dpCall(async()=>{const o=dirC?dirC.o:dirNow();if(!o)return;if(dirReal())try{await fsReq('PATCH',dirP(o.id)+'?updateMask.fieldPaths=fin',gmF({fin:Date.now()}))}catch(e){toast('Le direct n’est pas terminé : vérifiez Internet, puis réessayez.');ui.modal=null;modal();return}
 o.fin=Date.now();ui.modal=null;dirQuit();if(dirReal()&&o.uid===dirMoi())for(const k of ['v','m','q','p','x'])fsReq('GET',dirP(o.id,k)+'?pageSize=300').then(j=>((j||{}).documents||[]).forEach(x=>fsReq('DELETE',x.name.split('/documents/')[1]).catch(()=>{}))).catch(()=>{});await dirPull(true);A.dir();toast('Le direct est terminé.')});

/* ---------- Ailleurs dans l'application : une petite barre, tant qu'on y est ---------- */
function dirBar(){let b=document.getElementById('dirbar');const C=dirC,v=!!C&&!(ui.view&&/^(dir|reu|pub)$/.test(ui.view.type))&&!document.querySelector('.n2comp,.vor');document.documentElement.classList.toggle('dion',v);if(!v){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='dirbar';b.setAttribute('role','region');document.body.append(b)}b.setAttribute('aria-label',C.k==='reu'?'La réunion':'Le direct');
 const P=C.P,mn=C.h&&C.k==='reu'?C.V.filter(x=>+x.ha).length:0,n=C.h&&(C.M.length||mn||C.k!=='reu'&&ouvC&&ouvC.H.length),h=`${P?`<button class="reb2" data-a="dirMi" aria-label="${P.mi?'Rallumer mon micro':'Couper mon micro'}">${N2(P.mi?DIRI.mu:DIRI.mic,22)}</button>`:`<span class="reb2" aria-hidden="true">${N2(DIRI.onde,22)}</span>`}<button class="rebt" data-a="dir"><b>${esc(C.o.t)}</b><small>${n?mn?'Une personne lève la main':C.k==='reu'?'Une personne attend d’entrer':'Une personne demande la parole':C.k==='reu'?'Réunion ouverte':C.p&&!P?'Vous avez la parole':'En direct'}</small></button>${C.h&&C.k!=='reu'?'':`<button class="rebx" data-a="dirSort" aria-label="Quitter ${dirLe()}">${N2(REI.x,20)}</button>`}`;if(b._h!==h){b.innerHTML=h;b._h=h}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{dirBar();if(cpageParam())return;dirPull();const m=document.getElementById('main'),o=dirNow();if(!ui.view&&ui.tab==='jour'&&!ui.inEsp&&o&&!dirC&&dirOk()&&innerWidth<1000&&!m.querySelector('.dirac')){const t=m.querySelector('#dsToday,.pracc'),h=dsPic(dirQ(o)[2],'',`<span class="dsin"><span class="dspill n2in"><span class="dot at"></span>En direct</span><span class="dstt">${esc(o.t)}</span><span class="dsst">${esc(o.by)}</span></span>`,'cs dpac dirac','data-a="dir"');if(t)t.insertAdjacentHTML('beforebegin',h);else m.insertAdjacentHTML('afterbegin',h)}}catch(e){}}}
setInterval(()=>{if(!document.hidden&&!dirC)try{dirPull()}catch(e){}},6e4);
/* À l'ordinateur, le direct ouvre la grande case de l'Accueil */
{const f=dsPourTel;dsPourTel=function(L){let o=null;try{o=innerWidth>=1000&&dirOk()&&!dirC&&dirNow()}catch(e){}return f(o?[{ti:o.t,eg:1,dv:1,p:'En direct',s:o.by,g:dirQ(o)[2],t:o.t,a:'data-a="dir"',l:'Écouter'},...L]:L)}}

/* ---------- Les chemins ---------- */
NAV.push('dir');
{const f=render0;render0=function(){if(!ui.view||ui.view.type!=='dir'||cpageParam())return f.apply(this,arguments);tabs();const h=vDir();document.getElementById('main').innerHTML=h;modal()}}
{const f=srchMods;srchMods=function(){return [...f(),...(dirOk()?[['En direct','direct audio ecouter culte priere louange live micro parole','dir','',1]]:[])]}}
{const f=vPlus;vPlus=function(){const h=f();if(!dirOk())return h;const b=`<button data-a="dir" data-k=""><span>${N2(DIRI.onde,24)}</span>En direct</button>`,i=h.indexOf('<b>Mes outils</b>');if(i<0)return h;const j=h.indexOf('</div>',h.indexOf('<div class="n2rac">',i));return h.slice(0,j)+b+h.slice(j)}}
/* Un vocal, une réécoute ou une mise à jour ne coupent jamais un direct */
{const f=updPris;updPris=function(){return !!dirC||f.apply(this,arguments)}}
{const f=voDebut;voDebut=function(){if(dirC){toast('Quittez d’abord '+dirLe()+' pour enregistrer un vocal.');return}return f.apply(this,arguments)}}
{const f=reLance;reLance=function(){if(dirC){toast('Quittez d’abord '+dirLe()+' pour réécouter ce message.');return}return f.apply(this,arguments)}}
{const f=voLance;voLance=function(){if(dirC){toast('Quittez d’abord '+dirLe()+' pour écouter ce vocal.');return}return f.apply(this,arguments)}}
{const f=A.clOut;A.clOut=function(){dirQuit();dirD={L:[],on:null,at:0,busy:0};dirBar();return f.apply(this,arguments)}}
addEventListener('beforeunload',e=>{if(dirC&&dirC.h&&dirReal()){e.preventDefault();e.returnValue=''}});
{const f=gmWipe;gmWipe=async function(c,u){try{dirQuit();const j=await fsReq('POST','pub/'+c+':runQuery',{structuredQuery:{from:[{collectionId:'dir'}],where:{fieldFilter:{field:{fieldPath:'uid'},op:'EQUAL',value:{stringValue:u}}},limit:300}});for(const x of (j||[]).map(x=>x.document).filter(Boolean))await fsReq('DELETE',x.name.split('/documents/')[1]).catch(()=>{})}catch(e){}return f.apply(this,arguments)}}

/* ---------- L'avis « un direct commence » : son réglage, et la page qu'il ouvre ---------- */
{const f=ntConvs;ntConvs=function(){const L=f();if(dirOk()&&!L.some(x=>x.id==='direct'))L.push({id:'direct',ti:'Quand un direct commence',f:'cul',g:'D',c:'bl',d:'toujours'});return L}}
{const f=modal0;modal0=function(){const r=f.apply(this,arguments),M=ui.modal;if(M&&M.type==='ntCh'&&M.k==='direct'){/* Un direct ne s'annonce pas le soir venu */const D=document.getElementById('modal'),s=D.querySelector('[data-k=soir]'),t=D.querySelector('[data-k=toujours] small'),j=D.querySelector('[data-k=jamais] small');if(s)s.remove();if(j)j.textContent='Aucun avis. Vous le verrez sur votre Accueil.';if(t)t.textContent='Un avis dès qu’il commence. À l’heure du culte, sans bruit.'}return r}}
{const f=ntGo;ntGo=function(g){if(String(g)!=='direct'||!dmOn())return f(g);A.dir()}}
