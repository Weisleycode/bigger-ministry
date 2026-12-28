/* ============ TENIR UNE RÉUNION : les micros, la main levée, la parole, les questions écrites ============
   La personne qui anime ferme les micros pour enseigner, donne la parole à qui la demande, puis rend les micros à tous.
   reu/{id} : mm = micros fermés, pa = à qui elle donne la parole, cu = « couper ce micro » (c), « baisser cette main » (b).
   reu/{id}/v/{u}.ha = main levée, depuis quand ; reu/{id}/q = questions et réponses, effacées à la fin.
   Micros fermés, le serveur et le service de son refusent toute autre voix, et chaque appareil cesse de la jouer.
   Un micro ne s'ouvre seul que chez une personne qui a levé la main : elle l'a demandé, et un son la prévient avant. */
const reuDroit=(o,u)=>o.k==='reu'?!o.mm||u===o.uid||(o.pa||[]).includes(u):o.par.includes(u)||!!o.lib;
const reuAnime=()=>dirC&&dirC.o.by||'La personne qui anime';
const reuEtat=x=>{const C=dirC,o=C&&C.o;if(!o)return '';const m=x.mi||!reuDroit(o,x.u)?'micro fermé':'micro ouvert';return +x.ha?'lève la main':x.u===o.uid?'anime, '+m:o.mm&&(o.pa||[]).includes(x.u)?'a la parole, '+m:m};
const reuGeste=x=>{const o=dirC.o;return o.mm&&(o.pa||[]).includes(x.u)?`<button class="dslk" data-a="reuRend" data-u="${esc(x.u)}" aria-label="Reprendre la parole à ${esc(x.n)}">Reprendre la parole</button>`:!x.mi&&reuDroit(o,x.u)?`<button class="dslk" data-a="reuCoupe" data-u="${esc(x.u)}" aria-label="Fermer le micro de ${esc(x.n)}">Fermer son micro</button>`:o.mm&&!+x.ha?`<button class="dslk" data-a="reuDonne" data-u="${esc(x.u)}" aria-label="Donner la parole à ${esc(x.n)}">Donner la parole</button>`:''};
const reuDit=C=>reuDroit(C.o,dirMoi())?C.ha?'Votre main est levée. Vous pouvez aussi ouvrir votre micro.':'Votre micro est fermé. Ouvrez-le pour parler.':C.ha?'Votre main est levée. Votre micro s’ouvrira quand on vous donnera la parole.':'Les micros sont fermés. Levez la main pour parler, ou écrivez dans les échanges.';
const reuBmain=C=>dirB('reuMain',DIRI.main,C.ha?'Baisser la main':'Lever la main',C.ha?'or':'');
A.reuTous=()=>{if(dirC)dirC.tt=1;reRe()};

/* ---------- Le son et le bandeau qui préviennent ---------- */
function reuTinte(L){try{const x=deCtx();if(!x)return;L.forEach((f,i)=>{const o=x.createOscillator(),g=x.createGain(),t=x.currentTime+.05+i*.2;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g);g.connect(x.destination);o.start(t);o.stop(t+.5)})}catch(e){}}
let reuBt=0;
function reuBan(t,s,b){reuBanX();const d=document.createElement('div');d.id='reuban';d.setAttribute('role','alert');d.innerHTML=`<i>${N2(DIRI.mic,26)}</i><span><b>${esc(t)}</b><small>${esc(s)}</small></span>${b||''}`;document.body.append(d);/* Le temps de lire. Si le micro attend encore un geste, un peu plus */reuBt=setTimeout(reuBanX,/reuPrends/.test(b||'')?12e3:5e3)}
function reuBanX(){clearTimeout(reuBt);const d=document.getElementById('reuban');if(d)d.remove()}

/* ---------- Ce que je reçois ---------- */
/* Le micro demandé en levant la main reste prêt, fermé, jusqu'à la parole */
function reuLibre(C){if(C.st){C.st.getTracks().forEach(t=>t.stop());C.st=null}reuBanX()}
const reuFaux=()=>({getTracks:()=>[],getAudioTracks:()=>[{addEventListener(){}}]});
const reuPresence=C=>C.k!=='reu'?Promise.resolve():(C.P&&C.P.s?dirDit():reuLa()).catch(()=>{});
function reuOrdres(C,o){const me=dirMoi(),neuf=C.dr===undefined,av=C.dr,pav=C.pv,dr=reuDroit(o,me),p=!C.h&&o.pa.includes(me);C.dr=dr;C.pv=p;
 const cu=o.cu.map(x=>x.split('~')),vu=C.cv||0;C.cv=Math.max(vu,...cu.map(x=>+x[2]||0));
 if(neuf||C.h)return;
 if(!dr&&av){const parlait=!!C.P;dirMuet();reuBanX();toast(pav?'La parole revient à '+reuAnime()+'.':parlait?reuAnime()+' a fermé les micros. Votre micro est fermé.':reuAnime()+' a fermé les micros. Levez la main pour parler.')}
 if(p&&!pav)return reuParole(C);
 if(dr&&!av){toast('Les micros sont rendus. Ouvrez le vôtre quand vous voulez parler.');reuTinte([660])}
 for(const [k,u,ms] of cu)if(u===me&&+ms>vu){if(k==='c'&&C.P&&!C.P.mi){A.dirMi();toast(reuAnime()+' a fermé votre micro. Vous pouvez le rouvrir.')}if(k==='b'&&C.ha){C.ha=0;reuLibre(C);reuPresence(C).then(()=>reuTouche(C));toast('Pas tout de suite. Vous pourrez relever la main.')}}}
/* On me donne la parole. Main levée : un son, puis le micro s'ouvre. Sinon, c'est à moi de l'ouvrir. */
async function reuParole(C){const demande=!!C.ha;C.ha=0;reuTinte([660,880]);try{navigator.vibrate&&navigator.vibrate([120,80,120])}catch(e){}
 if(C.P){if(C.P.mi)A.dirMi();else reuPresence(C);reuBan('Vous avez la parole','Votre micro est ouvert.','<button data-a="reuTais">Fermer mon micro</button>');return}
 if(!demande){reuPresence(C);reuBan('On vous donne la parole','Votre micro est encore fermé.','<button data-a="reuPrends">Ouvrir mon micro</button>');return}
 reuBan('Vous avez la parole','Votre micro s’ouvre.','<button data-a="reuTais">Fermer mon micro</button>');await new Promise(k=>setTimeout(k,700));if(dirC!==C||C.P||!reuDroit(C.o,dirMoi()))return;
 let st=C.st;C.st=null;if(!st||!st.getAudioTracks().some(t=>t.readyState==='live'))st=dirReal()?await dirMicro():reuFaux();
 if(!st){reuPresence(C);reuBan('On vous donne la parole','Votre micro est encore fermé.','<button data-a="reuPrends">Ouvrir mon micro</button>');return}
 if(dirC!==C||C.P||!reuDroit(C.o,dirMoi())){st.getTracks().forEach(t=>t.stop());return}C.mi=C.tu?1:0;C.tu=0;C.es=0;dirParle(st);wakeOn()}
A.reuTais=()=>{const C=dirC;reuBanX();if(!C)return;if(C.P){if(!C.P.mi)A.dirMi()}else C.tu=1};
A.reuPrends=()=>{reuBanX();if(dirC&&dirC.k!=='reu')A.dirPrend();else A.reuMic()};
A.reuMain=()=>dpCall(async()=>{const C=dirC;if(!C||C.h)return;deCtx();const lever=!C.ha;if(lever){
  /* Le micro se demande maintenant, dans le geste : il restera fermé jusqu'à la parole */
  if(dirReal()&&!C.P&&!C.st){const st=await dirMicro();if(dirC!==C){if(st)st.getTracks().forEach(t=>t.stop());return}if(st){st.getAudioTracks().forEach(t=>t.enabled=false);C.st=st}}C.ha=Date.now()}else{C.ha=0;reuLibre(C)}
 C.hn=C.n||0;const m=C.V.find(x=>x.u===dirMoi());if(m)m.ha=C.ha;reRe();if(dirReal()){await reuPresence(C);if(!C.pr){C.ha=0;reuLibre(C);reRe();toast('Votre demande n’est pas partie. Réessayez.');return}reuTouche(C)}});
{const f=A.reuMic;A.reuMic=async function(){const C=dirC;if(C&&C.st&&reuDroit(C.o,dirMoi())){const st=C.st;C.st=null;C.ha=0;C.mi=0;C.es=0;deCtx();dirParle(st);wakeOn();return}if(C&&reuDroit(C.o,dirMoi()))C.ha=0;return f.apply(this,arguments)}}

/* ---------- Ce que fait la personne qui anime ---------- */
const reuMainsL=C=>C.V.filter(x=>+x.ha&&x.u!==dirMoi()).sort((a,b)=>a.ha-b.ha);
/* Une nouvelle main : un petit son. Une fois la parole prise, micros libres, on retire le nom de la liste. */
async function reuMains(C){if(!C.h)return;const L=reuMainsL(C).map(x=>x.u);if(C.mv&&L.some(u=>!C.mv.includes(u)))reuTinte([523]);C.mv=L;const o=C.o;if(!o.mm&&o.pa.length){const pa=o.pa.filter(u=>C.V.some(x=>x.u===u&&+x.ha));if(pa.length!==o.pa.length)await reuMaj({pa}).catch(()=>{})}}
const reuFait=(x,ok,non)=>dpCall(async()=>{const C=dirC;if(!C||!C.h)return;try{await reuMaj({...x(C),bt:dirReal()?Date.now():C.o.bt})}catch(e){toast(non||'Rien n’a changé : vérifiez Internet.');return}if(ok)toast(ok);reRe()});
A.reuMuets=()=>reuFait(()=>({mm:1,pa:[]}),'Les micros sont fermés. Vous seul(e) parlez.');
A.reuLibres=()=>reuFait(()=>({mm:0,pa:[]}),'Les micros sont rendus. Chacun ouvre le sien.');
A.reuDonne=el=>{const u=el.dataset.u,C=dirC;if(C&&C.o.pa.length>=12){toast('Douze personnes ont déjà la parole. Reprenez-la d’abord à quelqu’un.');return}return reuFait(C=>{const m=C.V.find(x=>x.u===u);if(m)m.ha=0;if(C.xh)delete C.xh[u];return {pa:[...C.o.pa.filter(x=>x!==u),u]}},'','La parole n’est pas donnée : vérifiez Internet.')};
A.reuRend=el=>reuFait(C=>{const m=C.V.find(x=>x.u===el.dataset.u);if(m)m.mi=1;dirVoixFin(el.dataset.u);return {pa:C.o.pa.filter(x=>x!==el.dataset.u)}});
const reuOrdre=(k,u)=>C=>({cu:[...C.o.cu,k+'~'+u+'~'+Math.max(Date.now(),(C.co||0)+1)].slice(-15)});
A.reuCoupe=el=>reuFait(C=>{const m=C.V.find(x=>x.u===el.dataset.u);if(m)m.mi=1;return reuOrdre('c',el.dataset.u)(C)});
A.reuBaisse=el=>reuFait(C=>{const m=C.V.find(x=>x.u===el.dataset.u);if(m)m.ha=0;if(C.xh)delete C.xh[el.dataset.u];return reuOrdre('b',el.dataset.u)(C)});
function reuTient(C){const o=C.o,L=reuMainsL(C);return `<section class="cs prf reumi"><h3>Les micros</h3><p class="prs">${o.mm?'Ils sont fermés. Une personne parle quand vous lui donnez la parole.':'Chacun ouvre et ferme le sien.'}</p><button class="n2btn ${o.mm?'ol':'nv'}" data-a="${o.mm?'reuLibres':'reuMuets'}">${o.mm?'Rendre les micros à tous':'Fermer tous les micros'}</button>
 ${L.length||o.mm?`<h4 class="reuh">Demandent la parole</h4>${L.length?`<div class="dirms">${L.map(m=>{const n=reuQn(m)||m.n;return `<div class="dirm"><span>${esc(n)}</span><button class="n2btn nv" data-a="reuDonne" data-u="${esc(m.u)}" aria-label="Donner la parole à ${esc(n)}">Donner la parole</button><button class="dslk" data-a="reuBaisse" data-u="${esc(m.u)}" aria-label="Pas tout de suite pour ${esc(n)}">Pas tout de suite</button></div>`}).join('')}</div>`:csNo('Personne pour le moment.')}`:''}</section>`}

/* ---------- Les questions écrites : tout le monde lit, tout le monde peut répondre ---------- */
/* Dans un direct, les questions sont celles du direct, que l'on soit de l'église ou venu par le lien */
const reuQp=C=>C.k==='reu'?'reu/'+C.id:'pub/'+C.c+'/dir/'+C.id;
async function reuQlit(C){if(!dirReal()||C.qb||C.o.res)return;C.qb=1;try{const j=await fsReq('POST',reuQp(C)+':runQuery',{structuredQuery:{from:[{collectionId:'q'}],where:poF('md','GREATER_THAN',C.qm?C.qm-12e4:0),orderBy:[{field:{fieldPath:'md'},direction:'ASCENDING'}],limit:300}});if(dirC!==C)return;const M=new Map((C.Q||[]).map(q=>[q.k,q]));
  for(const d of (j||[]).map(x=>x.document).filter(Boolean)){const o=gmU(d),k=decodeURIComponent(d.name.split('/').pop());M.set(k,{k,u:String(o.uid),n:String(o.n||'').slice(0,80),t:String(o.t||'').slice(0,1000),r:String(o.r||''),at:+o.at||0,ok:+o.ok?1:0,x:+o.x?1:0});C.qm=Math.max(C.qm||0,Math.min(+o.md||0,Date.now()))}C.Q=[...M.values()].sort((a,b)=>a.at-b.at)}finally{C.qb=0}}
const reuQn2=q=>q.u===dirMoi()?'Vous':q.n===LACA?laN(q):(reuQn(q)||q.n);
const reuQs=C=>{const V=(C.Q||[]).filter(q=>!q.x),L=V.filter(q=>!q.r).sort((a,b)=>a.ok-b.ok||a.at-b.at),me=dirMoi(),ote=q=>q.u===me||C.h?`<button class="dslk" data-a="reuQx" data-k="${esc(q.k)}" aria-label="Retirer le message de ${esc(reuQn2(q))}">Retirer</button>`:'';
 return L.map(q=>`<div class="reuq ${q.ok?'ok':''}"><p class="reun">${esc(reuQn2(q))}${q.ok?'<em>Répondu</em>':''}</p><p>${esc(q.t).replace(/\n/g,'<br>')}</p>${V.filter(r=>r.r===q.k).map(r=>`<div class="reur"><p class="reun">${esc(reuQn2(r))}${r.u===C.o.uid?'<em>anime</em>':''}</p><p>${esc(r.t).replace(/\n/g,'<br>')}</p>${ote(r)}</div>`).join('')}<div class="reuqa"><button class="dslk" data-a="reuQr" data-k="${esc(q.k)}" aria-label="Répondre à ${esc(reuQn2(q))}">Répondre</button>${C.h?`<button class="dslk" data-a="reuQok" data-k="${esc(q.k)}">${q.ok?'Remettre à répondre':'C’est répondu'}</button>`:''}${ote(q)}</div></div>`).join('')||csNo('Personne n’a encore écrit. Une question, un amen, un encouragement : tout le monde peut.')};
function reuQbloc(C){if(C.o.res)return C.k==='ouv'?'':'<section class="cs prf"><h3>Échanges</h3><p class="prs">Ce moment est réservé à l’église. Les échanges reprennent quand le direct s’ouvre de nouveau à tous.</p></section>';const q=C.qr&&(C.Q||[]).find(x=>x.k===C.qr&&!x.x);return `<section class="cs prf dirf reuqs"><h3>Échanges</h3><div id="reuQl">${reuQs(C)}</div><label for="reu_e">${q?'Votre réponse à '+esc(reuQn2(q)==='Vous'?'votre message':reuQn2(q)):'Votre message'}</label><textarea id="reu_e" rows="2" maxlength="900">${esc(C.qt||'')}</textarea><button class="n2btn ol" data-a="reuQe">${q?'Répondre':'Envoyer'}</button>${q?'<button class="dslk" data-a="reuQr" data-k="">Écrire plutôt un nouveau message</button>':`<p class="prs">${C.k==='reu'?'Toutes les personnes présentes la lisent':C.k==='ouv'||C.o.pu?'Tout le monde la lit,'+(laNom()===LACA?' sans votre nom,':' avec votre nom,'):'Toute l’église la lit'+(laNom()===LACA?', sans votre nom,':'')} et chacun peut répondre. Tout s’efface à la fin.</p>`}</section>`}
document.addEventListener('input',e=>{if(e.target.id==='reu_e'&&dirC)dirC.qt=e.target.value});
/* Pendant que l'on écrit, la page ne bouge pas : seules la liste des questions et la scène se rafraîchissent */
function reuPeu(){const C=dirC,a=document.activeElement;if(!C||ui.modal||!a||a.id!=='reu_e')return;const l=document.getElementById('reuQl');if(l)l.innerHTML=reuQs(C);const d=document.createElement('div');d.innerHTML=C.k==='reu'?reuDedans():poPage()?vPoOuv():vDir();for(const s of ['.dirs','.reumi','.ouvb','.lab']){const n=d.querySelector(s),v=document.querySelector('#main '+s);if(n&&v)v.replaceWith(n)}}
A.reuQr=el=>{const C=dirC;if(!C)return;C.qr=el.dataset.k;reRe();const i=document.getElementById('reu_e');if(i)i.focus()};
A.reuQe=()=>dpCall(async()=>{const C=dirC;if(!C)return;formClr();const t=val('reu_e').trim();if(t.length<2){formErr(C.qr?'Écrivez votre réponse.':'Écrivez votre message.','#reu_e');return}const me=dirMoi(),r=C.qr||'';C.Q=C.Q||[];
 for(let i=C.Q.filter(q=>q.u===me).length;i<100;i++){const at=Date.now(),k=me+'_'+i,q={k,u:me,n:laNom(),t:t.slice(0,900),r,at,ok:0,x:0};if(dirReal())try{await fsReq('PATCH',reuQp(C)+'/q/'+k+'?currentDocument.exists=false',gmF({n:q.n,t:q.t,r,at,md:at,uid:me,ok:0,x:0}))}catch(e){if(e.code===409||e.code===400&&/exist/i.test(e.message))continue;toast('Votre message n’est pas parti. Réessayez.');return}
  if(!C.Q.some(x=>x.k===k))C.Q=[...C.Q,q];C.qt='';C.qr='';document.activeElement&&document.activeElement.blur();reRe();toast(r?'Votre réponse est là.':'Votre message est là.');return}
 toast('Vous avez déjà écrit cent messages ici.')});
const reuQmaj=(k,x,non)=>dpCall(async()=>{const C=dirC,q=C&&(C.Q||[]).find(q=>q.k===k);if(!q)return;const o={...x(q),md:Date.now()};if(dirReal())try{await fsReq('PATCH',reuQp(C)+'/q/'+k+gmMask(o),gmF(o))}catch(e){toast(non);return}Object.assign(q,o);reRe()});
A.reuQx=el=>reuQmaj(el.dataset.k,()=>({x:1,t:''}),'Le message est encore là : vérifiez Internet.');
A.reuQok=el=>reuQmaj(el.dataset.k,q=>({ok:q.ok?0:1}),'Rien n’a changé : vérifiez Internet.');

/* ============ LES MÊMES GESTES DANS UN DIRECT (cours, culte) ============
   On écoute d'abord. La parole se donne une personne à la fois (par), ou les micros se rendent à tous (lib).
   dir/{id} : lib = micros rendus, vn = une voix vient d'ouvrir, cu = « fermer ce micro », res = moment réservé à l'église. */
/* Ce que je reçois, quand je n'anime pas */
function dirDroits(C,o){const me=dirMoi(),dans=o.par.includes(me),p=reuDroit(o,me),lui=o.by||'La personne qui anime';
 if(dans&&!C.q){C.m=0;if(!C.at)reuParole(C)}else if(p&&!C.p&&!C.at){toast('Les micros sont rendus. Ouvrez le vôtre quand vous voulez parler.');reuTinte([660])}
 if(!p&&C.p){const parlait=!!C.P;dirMuet();reuBanX();if(parlait)toast(C.q?'La parole revient à '+lui+'.':lui+' a fermé les micros. Levez la main pour parler.');else if(!C.q)toast(lui+' a fermé les micros. Levez la main pour parler.')}
 C.q=dans;C.p=p;if(C.cv===undefined){C.cv=Math.max(0,...(o.cu||[]).map(x=>+x.split('~')[2]||0));return}const vu=C.cv;for(const [k,u,ms] of (o.cu||[]).map(x=>x.split('~'))){C.cv=Math.max(C.cv,+ms||0);if(k==='c'&&u===me&&+ms>vu&&C.P&&!C.P.mi){A.dirMi();toast(lui+' a fermé votre micro. Vous pouvez le rouvrir.')}}}
/* Une nouvelle main : un petit son pour la personne qui anime */
const dirMains=C=>[...C.M,...(!C.k&&ouvC&&ouvC.id===C.id?ouvC.H.map(m=>({...m,li:1})):[])].sort((a,b)=>a.at-b.at);
function dirSonne(C){const L=dirMains(C).map(m=>m.u);if(C.mv&&L.some(u=>!C.mv.includes(u)))reuTinte([523]);C.mv=L}
function dirTient(C){const o=C.o,L=dirMains(C),n=C.V.filter(x=>x.u!==dirMoi()).length;return `<section class="cs prf reumi"><h3>Les micros</h3><p class="prs">${o.lib?'Ils sont rendus : chacun peut ouvrir le sien'+(o.pu&&!o.res?', y compris par le lien':'')+'. Au-delà de douze, les voix s’alternent ; on vous entend toujours.':n?n>1?n+' personnes ont la parole avec vous.':'Une personne a la parole avec vous.':'Vous seul(e) parlez. Donnez la parole à une personne, ou rendez les micros pour prier ou échanger.'}</p><div class="dirmg">${o.lib||n?'<button class="n2btn nv" data-a="dirMuets">Fermer tous les micros</button>':''}${o.lib?'':'<button class="n2btn ol" data-a="dirLibres">Rendre les micros à tous</button>'}</div>
 <h3>Demandent la parole</h3>${L.length?`<div class="dirms">${L.map(m=>`<div class="dirm"><span>${esc(m.n)}${m.li?'<small>par le lien</small>':''}</span><button class="n2pl nv" data-a="${m.li?'ouvPar':'dirDonne'}" data-u="${esc(m.u)}" aria-label="Donner la parole à ${esc(m.n)}">Donner la parole</button><button class="dslk" data-a="${m.li?'ouvPlus':'dirPlus'}" data-u="${esc(m.u)}" aria-label="Plus tard pour ${esc(m.n)}">Plus tard</button></div>`).join('')}</div>`:csNo('Personne pour le moment.')}</section>`}
A.dirMuets=()=>dpCall(async()=>{const C=dirC,me=dirMoi();if(!C||!C.h)return;const U=C.V.map(x=>x.u).filter(u=>u!==me);try{await dirMaj({lib:0,par:[me],ext:[]});if(ouvC){ouvC.ext=[];await ouvMaj({lib:0,pa:[]})}}catch(e){toast('Les micros ne sont pas fermés : vérifiez Internet.');return}
 U.forEach(u=>{dirVoixFin(u);if(dirReal())fsReq('DELETE',dirP(C.id,'v/'+u)).catch(()=>{})});C.V=C.V.filter(x=>x.u===me);reRe();toast('Les micros sont fermés. Vous seul(e) parlez.')});
A.dirLibres=()=>dpCall(async()=>{const C=dirC;if(!C||!C.h)return;try{await dirMaj({lib:1});if(ouvC)await ouvMaj({lib:1})}catch(e){toast('Rien n’a changé : vérifiez Internet.');return}reRe();toast('Les micros sont rendus. Chacun ouvre le sien.')});
A.dirCoupe=el=>dpCall(async()=>{const C=dirC,u=el.dataset.u,m=C&&C.V.find(x=>x.u===u);if(!m||!C.h)return;try{await dirMaj({cu:[...(C.o.cu||[]),'c~'+u+'~'+Math.max(Date.now(),...(C.o.cu||[]).map(x=>+x.split('~')[2]+1||0))].slice(-15)})}catch(e){toast('Rien n’a changé : vérifiez Internet.');return}m.mi=1;reRe()});
function dirExQ(C){if(C.n===2&&!(C.Q||[]).length)C.Q=[{k:'x2_0',u:'x2',n:'Sœur Ruth',t:'Où trouve-t-on ce passage ?',r:'',at:1,ok:0,x:0},{k:'x3_0',u:'x3',n:'Frère Marc',t:'Jean 10, à partir du verset 11.',r:'x2_0',at:2,ok:0,x:0}]}

/* ---------- Dans les exemples : une main se lève, une question arrive, puis on vous donne la parole ---------- */
function reuExTient(C,o){if(!C.xh)C.xh={};if(C.h&&C.n===4&&o.mem.includes('x2'))C.xh.x2=1;if(!C.h&&C.n===1)o.mm=o.mm||0;
 if(C.n===2&&!(C.Q||[]).length)C.Q=[{k:'x2_0',u:'x2',n:'Frère Paul',t:'À quelle heure arrive l’équipe d’accueil ?',r:'',at:1,ok:0,x:0},{k:'x1_0',u:'x1',n:'Sœur Claire',t:'Une heure avant.',r:'x2_0',at:2,ok:0,x:0}].filter(q=>o.mem.includes(q.u));
 if(!C.h){if(C.ha&&C.n>C.hn+2&&!o.pa.includes('moi'))o.pa=[...o.pa,'moi'];else if(!C.ha&&!o.mm)o.pa=[];reuOrdres(C,o)}else if(!o.mm)o.pa=[]}
