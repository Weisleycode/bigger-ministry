/* ============ LES RÉUNIONS ============
   On part d'un groupe, ou l'on choisit des personnes. Chacun a son micro. On entre tant que la réunion dure.
   Une personne sans l'application vient par un lien : elle écrit son nom, attend, et la personne qui a ouvert la fait entrer.
   reu/{id} = la réunion ; /v/{u} = qui est là, et où est sa voix ; /w/{u} = qui attend ; /i/carte = ce que montre le lien.
   Une réunion n'est jamais enregistrée ; un cours donné à un groupe peut l'être, et on le lit avant d'entrer. L'application ne dit jamais qui n'est pas venu. Le son passe par le moteur du direct (60). */
let reuD={L:[],on:null,at:0,busy:0,non:{},fin:null};
const REUX=15;/* micros ouverts en même temps */
const reuFrom=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json)||{}}catch(e){}const mem=Array.isArray(o.mem)?o.mem:[];return {id:decodeURIComponent(d.name.split('/').pop()),k:'reu',ch:String(o.c||''),uid:o.uid,at:+o.at||0,bt:+o.bt||0,fin:+o.fin||0,mem,par:mem,mm:+o.mm?1:0,pa:Array.isArray(o.pa)?o.pa:[],cu:Array.isArray(o.cu)?o.cu.map(String):[],g:String(o.g||''),ln:+o.ln?1:0,t:String(j.t||'').slice(0,120)||'Une réunion',by:String(j.by||'').slice(0,120),gt:String(j.gt||'').slice(0,80),q:'mot',r:+j.r||+o.en>1?1:0,r0:+j.r?1:0,en:+o.en||0,tc:String(o.tc||'').slice(0,80),cr:+j.cr?1:0,e:0}};
/* Un cours donné à un groupe : même moteur, micros fermés au début, et l'enregistrement si on l'a choisi */
const reuMot=o=>o.cr?'Le cours':'La réunion';
/* Prénom et nom : deux Sarah ne sont pas la même personne */
const reuNom=()=>meFull();/* D'une église à l'autre, on lit le nom entier : « Paul » seul ne dirait pas qui */const reuEnt=()=>dirReal()&&dmOn()?dmMe():meFull();
const reuVive=o=>dirVif(o)&&Date.now()-o.at<432e5;
/* On n'annonce que ce qui vient de mon église, ou d'un groupe où je suis */
let reuVient=o=>o.ch===chCode();
function reuEx(){if(!reuD.ex)reuD.ex=[{id:'exemplereunion001',k:'reu',ch:chCode(),uid:'x1',at:Date.now()-3e5,bt:Date.now()+9e9,fin:0,mem:['x1','x2','moi'],par:['x1','x2','moi'],g:'g_1',ln:0,t:'Préparer samedi',by:'Sœur Claire',gt:'La marche du samedi',q:'mot',mm:0,pa:[],cu:[]}];return reuD.ex}
const reuL=()=>dirReal()?reuD.L:reuEx(),reuNow=()=>reuL().filter(o=>reuVive(o)&&!(dirC&&dirC.id===o.id)),reuGet=id=>reuL().find(o=>o.id===id)||null;
const reuOk=()=>!dirReal()||!!dirUrl()&&dmOn()&&reuD.on!==0;
/* Une recherche hors de l'église : la racine de la base */
async function poQ(col,where,x){const t=await idToken(),r=await fetch(FS.replace(/\/$/,'')+':runQuery',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify({structuredQuery:{from:[{collectionId:col}],where,limit:20,...(x||{})}})}),j=await r.json().catch(()=>null);if(!r.ok)throw Object.assign(new Error('base'),{code:r.status});return (Array.isArray(j)?j:[]).map(x=>x.document).filter(Boolean)}
const poF=(f,op,v)=>({fieldFilter:{field:{fieldPath:f},op,value:typeof v==='number'?{integerValue:String(v)}:{stringValue:v}}});
const poId=()=>prId().replace(/[^a-z0-9]/g,'').slice(0,24).padEnd(20,'0');
async function reuPull(force){if(!ppIn()||!dirUrl()||!dmOn()||reuD.busy||!force&&Date.now()-reuD.at<55e3)return;reuD.busy=1;reuD.at=Date.now();const sig=()=>JSON.stringify([reuD.on,reuNow().map(o=>o.id)]),was=sig();
 try{const L=(await poQ('reu',{compositeFilter:{op:'AND',filters:[poF('mem','ARRAY_CONTAINS',myUid()),poF('fin','EQUAL',0)]}})).map(reuFrom);reuD.on=1;
  /* Une réunion oubliée ouverte par moi : on la retire */L.filter(o=>o.uid===myUid()&&!reuVive(o)&&Date.now()-o.bt>36e5).forEach(o=>reuEfface(o.id));reuBalaie();reuD.L=L.filter(o=>reuVient(o)&&!dmNo(dmCid(myUid(),o.uid))).sort((a,b)=>b.at-a.at)}catch(e){if(dmDenied(e))reuD.on=0}finally{reuD.busy=0}
 if(was!==sig())reuRe()}
const reuRe=()=>{const a=document.activeElement;if(ui.modal||a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))return dirBar(),reuPeu();if(!ui.view&&ui.tab==='jour'||ui.view&&/^(dm|dm0|n2dm|reu|pub)$/.test(ui.view.type))reRe()};
/* Une réunion finie s'efface vingt secondes plus tard ; si l'application se ferme avant, à la prochaine ouverture */
const reuRestes=f=>{let L=[];try{L=JSON.parse(localStorage.getItem('bm-reu-fin')||'[]');if(!Array.isArray(L))L=[];if(f){L=f(L).slice(-20);localStorage.setItem('bm-reu-fin',JSON.stringify(L))}}catch(e){}return L};
const reuBalaie=()=>reuRestes().filter(x=>x&&x.u===myUid()&&Date.now()-x.at>4e4).forEach(x=>reuEfface(x.id));
async function reuEfface(id){const p='reu/'+id;try{for(const k of ['v','w','q'])for(let z=1;z;){const L=((await fsReq('GET',p+'/'+k+'?pageSize=100'))||{}).documents||[];z=L.length===100;for(const d of L)await fsReq('DELETE',d.name.split('/documents/')[1]).catch(()=>{z=0})}await fsReq('DELETE',p+'/i/carte').catch(()=>{});await fsReq('DELETE',p);reuRestes(L=>L.filter(x=>x.id!==id))}catch(e){if(dmDenied(e))reuRestes(L=>L.filter(x=>x.id!==id))}}

/* ---------- Le moteur : la même voix que le direct, une autre porte ---------- */
{const f=dirP;dirP=(id,x)=>dirC&&dirC.k==='reu'&&dirC.id===id?'reu/'+id+(x?'/'+x:''):f(id,x)}
{const f=dgDebut;dgDebut=function(){if(dirC&&dirC.k==='reu'&&!(dirC.h&&dirC.o.r))return;return f.apply(this,arguments)}}
{const f=dirSuit;dirSuit=async function(){return dirC&&dirC.k==='reu'?reuSuit():f.apply(this,arguments)}}
const reuTouche=C=>{const bt=Date.now();return fsReq('PATCH','reu/'+C.id+'?updateMask.fieldPaths=bt',gmF({bt})).then(()=>{C.o.bt=C.btv=bt}).catch(()=>{})};
/* Je suis là, sans micro */
async function reuLa(){const C=dirC;if(!C||C.k!=='reu'||C.fini||!dirReal())return;C.pr=Date.now();await fsReq('PATCH',dirP(C.id,'v/'+dirMoi()),gmF({s:'',n:dirNom(),mi:1,at:Date.now(),ha:C.ha||0,le:C.le||0})).catch(()=>{C.pr=0})}
{const f=dirDit;const dit=()=>{const C=dirC,P=C.P;return !P||!P.s||!dirReal()?Promise.resolve():fsReq('PATCH',dirP(C.id,'v/'+dirMoi()),gmF({s:P.s,n:dirNom(),mi:P.mi?1:0,at:Date.now(),ha:C.ha||0,le:C.le||0}))};dirDit=()=>{const C=dirC;return C&&C.k==='reu'?dit().then(()=>{C.pr=Date.now();if(C.P&&C.sd!==C.P.s){C.sd=C.P.s;return reuTouche(C)}}):f()}}
{const f=dirMuet;dirMuet=function(garde){const C=dirC;if(!C||C.k!=='reu')return f.apply(this,arguments);const P=C.P;f(1);if(!garde&&P){if(dgR){fcQui(C);dgFin().then(()=>{if(!dirC)dgRange()})}deMixFin();deFinAn();C.sd='';reuLa().then(()=>reuTouche(C))}}}
{const f=dirQuit;dirQuit=function(){const C=dirC;if(!C||C.k!=='reu')return f.apply(this,arguments);C.fini=1;reuLibre(C);f();if(dirReal())fsReq('DELETE','reu/'+C.id+'/v/'+dirMoi()).catch(()=>{}).then(()=>{if(!C.clos)reuTouche(C)})}}
const reuSig=()=>{const C=dirC;return C?JSON.stringify([C.o.t,C.o.ln,C.o.mm,C.o.pa,C.o.mem.length,(C.Q||[]).map(q=>[q.k,q.ok,q.x]),C.V.map(x=>[x.u,x.mi,!!x.s,!!+x.ha]),C.M.map(x=>x.u),C.ko>2]):''};
async function reuSuit(){const C=dirC;if(!C||C.w)return;C.w=1;const was=reuSig(),me=dirMoi();
 const fin=t=>{C.clos=1;const o=C.o;dirQuit();reuApres(o,0);toast(t.replace('La réunion est terminée',reuMot(o)+' est terminé'+(o.cr?'':'e')));reuRe()};
 try{if(!dirReal())reuExSuit();else{
  const d=await fsReq('GET',dirP(C.id));if(dirC!==C)return;const o=d&&reuFrom(d);if(!o||o.fin)return fin('La réunion est terminée.');const neuf=o.bt!==C.btv,ote=C.o.mem.some(u=>!o.mem.includes(u));C.btv=o.bt;C.o=o;reuOrdres(C,o);if(ote)dirTourne();
  /* Un signe de vie suffit pour tous : la personne qui a ouvert d'abord, les autres si elle se tait */
  if(Date.now()-o.bt>(C.h?45e3:75e3))await reuTouche(C);
  if(Date.now()-(C.pr||0)>6e4){if(C.P&&C.P.e==='ok')await dirDit().catch(e=>{if(!dmDenied(e))throw e});else if(!C.P)await reuLa()}
  C.nv=(C.nv||0)+1;if(neuf||C.nv%6===1||C.V.some(x=>x.s&&x.u!==me&&!(C.J[x.u]&&C.J[x.u].ok))){const v=await fsReq('GET',dirP(C.id,'v')+'?pageSize=100');if(dirC!==C)return;C.V0=((v||{}).documents||[]).map(x=>({u:decodeURIComponent(x.name.split('/').pop()),...gmU(x)}))}
  C.V=(C.V0||[]).filter(x=>o.mem.includes(x.u)&&(x.u===me||Date.now()-x.at<18e4)).sort((a,b)=>(b.u===o.uid)-(a.u===o.uid)||(b.u===me)-(a.u===me)||o.pa.includes(b.u)-o.pa.includes(a.u)||!!+b.ha-!!+a.ha||String(a.n).localeCompare(b.n,'fr'));
  if(!C.V.some(x=>x.u===me))C.V.push({u:me,n:dirNom(),mi:1,s:''});
  const L=C.V.filter(x=>x.s&&x.u!==me&&reuDroit(o,x.u)).slice(0,REUX);Object.keys(C.J).forEach(u=>{if(!L.some(x=>x.u===u))dirVoixFin(u)});L.forEach(x=>dirVoix(x.u,x.s));
  if(C.h&&o.ln&&C.nv%2){const m=await fsReq('GET',dirP(C.id,'w')+'?pageSize=50');if(dirC!==C)return;C.M=((m||{}).documents||[]).map(x=>({u:decodeURIComponent(x.name.split('/').pop()),...gmU(x)})).filter(x=>Date.now()-x.at<18e4&&!o.mem.includes(x.u)).sort((a,b)=>a.at-b.at)}else if(!o.ln)C.M=[];
  await reuMains(C);if(C.nv%2)await reuQlit(C)}
  if(dirC!==C)return;C.ko=0}
 catch(e){if(dirC===C&&dmDenied(e))fin('Vous n’êtes plus dans cette réunion.');else C.ko=(C.ko||0)+1}finally{C.w=0}
 if(dirC===C&&was!==reuSig()){dirBar();reuRe()}}
/* Dans les exemples : on arrive, on parle, une invitée attend. Aucun son, aucun envoi. */
function reuExSuit(){const C=dirC,o=C.o;C.n=(C.n||0)+1;const N={x1:'Sœur Claire',x2:'Frère Paul',x9:'Chloé'};reuExTient(C,o);C.V=o.mem.filter(u=>u==='moi'||C.n>1||u===o.uid).map(u=>({u,n:u==='moi'?meFull():N[u]||u,mi:u==='moi'?C.P?C.P.mi:1:reuDroit(o,u)&&u!=='x2'?0:1,s:'x',ha:u==='moi'?C.ha||0:(C.xh||{})[u]||0}));if(C.h&&o.ln&&C.n>C.ln0+1&&!o.mem.includes('x9')&&!C.ref)C.M=[{u:'x9',n:'Chloé',at:1}]}

/* ---------- Ouvrir une réunion ---------- */
const reuN=()=>ui.reuN||(ui.reuN={t:'',g:'',mm:0,sel:{},no:{},q:'',plus:0});
let reuGr=()=>n2Convs().filter(c=>c.id&&c.f!=='per');
const reuPool=c=>{const D=c?gmPeople(c).filter(p=>!p.inv).map(p=>p.u):[];return gmPool(D)};
const reuRow=(u,n,on)=>`<label><input type="checkbox" data-reu="${esc(u)}" ${on?'checked':''}>${n2Demo()?'':phF(u,n)}<span>${esc(n)}</span></label>`;
const reuLi=()=>{const N=reuN(),c=reuGr().find(x=>x.id===N.g),L=reuPool(c),q=N.q.trim(),V=q?nmSort(L,q,m=>m.name):L;return V.slice(0,q?20:60).map(m=>reuRow(m.uid,m.name,N.sel[m.uid])).join('')||csNo(q?'Personne ne correspond.':'Personne d’autre de votre église n’a encore rejoint l’application.')};
A.reu=el=>{const g=el&&el.dataset&&el.dataset.g;if(!dirC&&g){ui.reuN=null;const c=reuGr().find(x=>x.id===g);Object.assign(reuN(),{g,t:c?c.ti:''})}reuD.fin=null;ui.modal=null;ui.view={type:'reu'};render();scrollTo(0,0);if(dirC)dirSuit();else reuPull(true)};NAV.push('reu');
A.reuG=el=>{const N=reuN(),c=reuGr().find(x=>x.id===el.dataset.k),a=reuGr().find(x=>x.id===N.g);if(!N.t||a&&N.t===a.ti)N.t=c?c.ti:'';N.g=c?c.id:'';N.no={};reRe()};
A.reuPlus=()=>{reuN().plus=1;reRe();const i=document.getElementById('reu_q');if(i)i.focus({preventScroll:true})};
document.addEventListener('input',e=>{const i=e.target.id;if(i==='reu_t')reuN().t=e.target.value;else if(i==='reu_q'){reuN().q=e.target.value;const b=document.getElementById('reuP');if(b)b.innerHTML=reuLi()}});
document.addEventListener('change',e=>{if(e.target.name==='reu_mm')reuN().mm=+e.target.value;const u=e.target.dataset&&e.target.dataset.reu;if(!u)return;const N=reuN();if(e.target.closest('#reuG')){if(e.target.checked)delete N.no[u];else N.no[u]=1}else if(ui.modal)return;else if(e.target.checked)N.sel[u]=1;else delete N.sel[u]});
const reuQui=()=>{const N=reuN(),c=reuGr().find(x=>x.id===N.g);return [...new Set([...(c?gmPeople(c).filter(p=>!p.inv&&!N.no[p.u]).map(p=>p.u):[]),...Object.keys(N.sel)])]};
function reuForm(){const N=reuN(),G=reuGr(),c=G.find(x=>x.id===N.g),P=c?gmPeople(c).filter(p=>!p.inv):[];
 return `<div class="prg dpg2"><div><section class="cs prf dirf"><h3>Lancer une réunion</h3><label for="reu_t">Le sujet</label><input id="reu_t" maxlength="100" placeholder="Préparer samedi" value="${esc(N.t)}">
 ${G.length?`<h4 class="reuh">Avec qui</h4><div class="reug" role="group" aria-label="Avec qui">${G.map(x=>`<button aria-pressed="${N.g===x.id}" class="${N.g===x.id?'on':''}" data-a="reuG" data-k="${esc(x.id)}">${esc(x.ti)}</button>`).join('')}<button aria-pressed="${!N.g}" class="${N.g?'':'on'}" data-a="reuG" data-k="">Des personnes</button></div>`:''}
 ${c?`<div id="reuG" class="gmp">${P.map(p=>reuRow(p.u,p.n,!N.no[p.u])).join('')||csNo('Vous êtes seul(e) dans ce groupe pour le moment.')}</div>`:''}
 ${!c||N.plus?`${reuPool(c).length>7?`<label class="n2find">${N2(N2TOOL['search|'],20)}<input id="reu_q" placeholder="Chercher un nom…" aria-label="Chercher un nom" autocomplete="off" value="${esc(N.q)}"></label>`:''}<div id="reuP" class="gmp">${reuLi()}</div>`:'<button class="n2pl" data-a="reuPlus">Ajouter quelqu’un d’autre</button>'}
 <h4 class="reuh">Les micros</h4><div class="dirq deq" role="radiogroup" aria-label="Les micros">${[[0,'On échange','Chacun ouvre et ferme son micro.'],[1,'Un cours','Les micros sont fermés. On lève la main, et vous donnez la parole.']].map(([v,t,s])=>`<label><input type="radio" name="reu_mm" value="${v}" ${N.mm===v?'checked':''}><span><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>
 <button class="n2btn nv" data-a="reuOuvre">Commencer</button></section></div>
 <div class="dpst crst"><section class="cs prf"><h3>Comment ça se passe</h3><p class="prs">Chaque personne choisie est prévenue une fois. Elle entre quand elle peut, tant que la réunion dure, et peut partir puis revenir.</p><p class="prs">Une personne ajoutée entre dans la réunion seulement : elle ne lit pas les messages du groupe.</p><p class="prs">Quelqu’un n’a pas l’application ? Une fois la réunion ouverte, envoyez-lui un lien. Il écrira son nom, et vous le ferez entrer.</p></section></div></div>`}
A.reuOuvre=()=>dpCall(async()=>{formClr();const N=reuN(),t=N.t.trim();if(!t){formErr('Écrivez le sujet de la réunion.','#reu_t');return}if(dirC){toast('Quittez d’abord '+dirLe()+'.');return}
 const deja=N.g&&reuNow().find(o=>o.g===N.g);if(deja){toast('Une réunion de ce groupe est déjà ouverte. Vous pouvez la rejoindre.');A.reu();return}
 const me=dirMoi(),c=reuGr().find(x=>x.id===N.g),U=reuQui().filter(u=>u!==me).slice(0,99),at=Date.now(),st=dirReal()?await dirMicro():{getTracks:()=>[],getAudioTracks:()=>[{addEventListener(){}}]};if(N.cr&&!st)return;
 const o={id:poId(),k:'reu',ch:chCode(),uid:me,at,bt:at,fin:0,mem:[me,...U],g:N.g,ln:0,t,by:reuNom(),gt:c?c.ti:'',q:'mot',mm:N.mm,r:N.r?1:0,cr:N.cr?1:0,pa:[],cu:[]};o.par=o.mem;
 if(dirReal())try{await fsReq('PATCH','reu/'+o.id+'?currentDocument.exists=false',gmF({json:JSON.stringify({t,by:o.by,gt:o.gt,...(o.r?{r:1}:{}),...(o.cr?{cr:1}:{})}),at,uid:me,bt:at,fin:0,mem:o.mem,c:o.ch,g:o.g,ln:0,mm:o.mm,pa:[],cu:[]}))}catch(e){if(st)st.getTracks().forEach(x=>x.stop());toast(dmDenied(e)?'Le serveur a refusé d’ouvrir cette réunion.':'La réunion ne s’ouvre pas : vérifiez Internet.');return}else o.bt=at+9e9;
 reuPrev(o,U);reuL().unshift(o);reuD.sel=c?[]:U;ui.reuN=null;document.activeElement&&document.activeElement.blur();dirEntre(o,true);dirC.pr=at;if(st)dirParle(st);else reuLa();wakeOn();A.reu()});
/* Le serveur prévient chaque personne choisie, une fois. Sans les notifications, elle voit la réunion en ouvrant l'application. */
function reuPrev(o,U){if(dirReal()&&U.length)fsReq('PATCH','pub/'+o.ch+'/reu/'+o.id+'/m/'+poId(),gmF({at:Date.now(),uid:o.uid,u:U})).catch(()=>{})}

/* ---------- Entrer, parler, partir ---------- */
A.reuVa=el=>{const o=reuGet(el.dataset.id);if(!o||!reuVive(o)){toast('Cette réunion est terminée.');reuPull(true);return}if(dirC&&dirC.id!==o.id){toast('Quittez d’abord '+dirLe()+'.');return}if(o.r&&!dirC&&o.uid!==dirMoi()&&!el.dataset.ok){ui.modal={type:'reuEnr',id:o.id};modal();return}ui.modal=null;reuD.fin=null;deCtx();if(!dirC)dirEntre(o,o.uid===dirMoi());wakeOn();ui.view={type:'reu'};render();scrollTo(0,0)};NAV.push('reuVa');
A.reuNon=el=>{reuD.non[el.dataset.id]=1;reRe();toast('La réunion reste ouverte : vous la retrouvez dans Messages.')};
A.reuMic=()=>dpCall(async()=>{const C=dirC;if(!C)return;if(!reuDroit(C.o,dirMoi())){toast('Les micros sont fermés. Levez la main pour demander la parole.');return}if(dirReal()&&C.V.filter(x=>x.s&&reuDroit(C.o,x.u)).length>REUX){toast('Quinze micros sont déjà ouverts. Demandez à quelqu’un de fermer le sien.');return}deCtx();const st=dirReal()?await dirMicro():{getTracks:()=>[],getAudioTracks:()=>[{addEventListener(){}}]};if(!st)return;if(dirC!==C){st.getTracks().forEach(t=>t.stop());return}C.mi=0;C.es=0;dirParle(st);wakeOn()});
A.reuPart=()=>{const C=dirC;if(!C)return;if(!C.h){const o=C.o;dirQuit();dirBar();reuApres(o,1);A.reuVue();toast('Vous êtes parti(e). La réunion reste ouverte.');return}ui.modal={type:'reuPart'};modal()};
A.reuVue=()=>{ui.modal=null;if(!poPage()){ui.view={type:'reu'}}render();scrollTo(0,0)};
A.reuSeul=()=>{const o=dirC&&dirC.o;dirQuit();dirBar();if(o)reuApres(o,1);A.reuVue();toast('Vous êtes parti(e). La réunion reste ouverte.')};
A.reuFin=()=>dpCall(async()=>{const C=dirC,o=C?C.o:reuNow().find(x=>x.uid===dirMoi());if(!o)return;if(dirReal())try{await fsReq('PATCH','reu/'+o.id+'?updateMask.fieldPaths=fin',gmF({fin:Date.now()}))}catch(e){toast('La réunion n’est pas terminée : vérifiez Internet, puis réessayez.');return}
 o.fin=Date.now();if(C){C.clos=1;dirQuit()}reuD.L=reuD.L.filter(x=>x.id!==o.id);reuApres(o,0);if(dirReal()){fsReq('DELETE','reu/'+o.id+'/i/carte').catch(()=>{});reuRestes(L=>[...L,{id:o.id,u:myUid(),at:Date.now()}]);setTimeout(()=>reuEfface(o.id),20e3)};A.reuVue()});
let reuApres=(o,ouverte)=>{reuD.fin={o,ouverte,sel:!o.g&&o.uid===dirMoi()&&!ouverte?(reuD.sel||[]):[]};reuD.sel=[]};
/* On avait choisi des personnes : on peut garder ce petit groupe, ou non */
A.reuGarde=()=>dpCall(async()=>{const F=reuD.fin;if(!F||!F.sel.length)return;const ti=F.o.t.slice(0,60);if(!dirReal()){const id='g_'+uid();n2Convs();S.n2dm[id]={id,ti,or:'Groupe',f:'grp',g:ti[0].toUpperCase(),c:'be',h:hm(mzT()),n:F.sel.length+1,who:F.sel.map(n=>({n,inv:1})),msg:[]};save()}
 else{const id='g_'+Date.now().toString(36)+uid(),x={ti,k:'grp',cell:'',by:myUid(),mem:[myUid()],inv:F.sel,at:Date.now()};try{await fsReq('PATCH',gmBase(id)+'?currentDocument.exists=false',gmF(x))}catch(e){toast('Groupe non créé : vérifiez Internet');return}gmS().g[id]={id,...x};gmSave()}
 F.sel=[];reRe();toast('Le groupe est gardé. Chacun y entre après avoir accepté.')});
A.reuLaisse=()=>{if(reuD.fin)reuD.fin.sel=[];reRe()};

/* ---------- Ajouter en route, le lien, la salle d'attente ---------- */
const reuMaj=async o=>{const C=dirC;if(dirReal())await fsReq('PATCH',dirP(C.id)+gmMask(o),gmF(o));Object.assign(C.o,o);C.o.par=C.o.mem};
A.reuAjout=()=>{ui.modal={type:'reuAjout'};modal()};
A.reuAjOk=()=>dpCall(async()=>{const C=dirC,U=[...document.querySelectorAll('#gmP input:checked')].map(i=>i.value);if(!C||!C.h)return;if(!U.length){toast('Choisissez au moins une personne');return}const mem=[...new Set([...C.o.mem,...U])];if(mem.length>100){toast('Une réunion accueille cent personnes au plus.');return}try{await reuMaj({mem})}catch(e){toast('Personne n’est ajouté : vérifiez Internet.');return}reuPrev(C.o,U);ui.modal=null;modal();reRe();toast(U.length>1?'Ces personnes peuvent entrer.':'Cette personne peut entrer.')});
const poUrl=(k,v)=>location.origin+location.pathname+'?'+k+'='+encodeURIComponent(v);
async function poPartage(text,url){try{if(navigator.share&&/Mobi|Android/.test(navigator.userAgent)){await navigator.share({text,url});return}}catch(x){if(x&&x.name==='AbortError')return}try{await navigator.clipboard.writeText(text+'\n'+url);toast('Lien copié. Collez-le dans un message.')}catch(x){ui.modal={type:'poLien',url};modal()}}
A.reuLien=()=>dpCall(async()=>{const C=dirC;if(!C||!C.h)return;if(!C.o.ln)try{if(dirReal())await fsReq('PATCH',dirP(C.id,'i/carte'),gmF({json:JSON.stringify({t:C.o.t,by:C.o.by,...(C.o.r?{r:1}:{})}),at:Date.now()}));await reuMaj({ln:1});C.ln0=C.n||0}catch(e){toast('Le lien ne s’ouvre pas : vérifiez Internet.');return}reRe();if(!dirReal()){toast('Dans l’exemple, le lien serait copié, prêt à envoyer.');return}await poPartage(`${C.o.by} vous invite à une réunion : ${C.o.t}. Écrivez votre nom pour entrer.`,poUrl('reunion',C.id))});
A.reuLienX=()=>dpCall(async()=>{const C=dirC;if(!C||!C.h)return;try{await reuMaj({ln:0});if(dirReal())await fsReq('DELETE',dirP(C.id,'i/carte')).catch(()=>{})}catch(e){toast('Le lien reste ouvert : vérifiez Internet.');return}C.M=[];reRe();toast('Le lien ne s’ouvre plus.')});
A.reuFais=el=>dpCall(async()=>{const C=dirC,u=el.dataset.u;if(!C||!C.h)return;try{await reuMaj({mem:[...new Set([...C.o.mem,u])]});if(dirReal())fsReq('DELETE',dirP(C.id,'w/'+u)).catch(()=>{});C.M=C.M.filter(m=>m.u!==u);C.ref=1}catch(e){toast('Cette personne n’est pas entrée : vérifiez Internet.')}reRe()});
A.reuRef=el=>dpCall(async()=>{const C=dirC,u=el.dataset.u;if(!C)return;C.ref=1;C.M=C.M.filter(m=>m.u!==u);if(dirReal())await fsReq('DELETE',dirP(C.id,'w/'+u)).catch(()=>{});reRe()});
A.reuRet=el=>{ui.modal={type:'reuRet',u:el.dataset.u,n:el.dataset.n};modal()};
A.reuRetOk=()=>dpCall(async()=>{const C=dirC,u=(ui.modal||{}).u;if(!C||!C.h||!u)return;try{await reuMaj({mem:C.o.mem.filter(x=>x!==u),...(C.o.pa.includes(u)?{pa:C.o.pa.filter(x=>x!==u)}:{})});dirTourne();C.V=C.V.filter(x=>x.u!==u);dirVoixFin(u);if(dirReal())fsReq('DELETE',dirP(C.id,'v/'+u)).catch(()=>{})}catch(e){toast('Cette personne est encore là : vérifiez Internet.')}ui.modal=null;modal();reRe()});

/* ---------- La page ---------- */
/* Un nom vient de l'annuaire de l'église (ou du groupe). Sinon, il est seulement écrit par la personne : on le dit. */
const reuQn=x=>poPage()||!dirReal()||x.u===dirMoi()?'':gmName(x.u);
const reuDou=x=>!poPage()&&dirReal()&&x.u!==dirMoi()&&!gmName(x.u)&&(S.memList||[]).length>0;
const reuAv=y=>{const x={...y,n:reuQn(y)||y.n};return `<div class="dirv reuv" data-u="${esc(x.u)}"><i>${esc(dsInitials(x.n))}${+x.ha?`<em class="reuha">${N2(DIRI.main,20)}</em>`:''}</i><b>${esc(x.u===dirMoi()?'Vous':x.n)}</b><small>${reuEtat(x)}</small>${reuDou(x)?'<small class="reunv">nom non vérifié</small>':''}${dirC&&dirC.h&&x.u!==dirMoi()?`${reuGeste(x)}<button class="dslk" data-a="reuRet" data-u="${esc(x.u)}" data-n="${esc(x.n)}" aria-label="Retirer ${esc(x.n)} de la réunion">Retirer</button>`:''}</div>`};
const reuTete=(o,eb)=>`<div class="dphd dsimg sea dirh reut">${DSHILLS}<span class="dsov"></span><div><small class="dirpt">${esc(eb)}</small><b>${esc(o.t)}</b><span>${esc([o.gt&&o.gt!==o.t?o.gt:'',o.by].filter(Boolean).join(', '))}</span></div></div>`;
function reuDedans(){const C=dirC,o=C.o,P=C.P,V=C.V.length?C.V:[{u:dirMoi(),n:dirNom(),mi:1}];
 const et=C.ko>2?'La connexion est faible. La réunion reprendra toute seule.':P&&P.e!=='ok'?'Votre voix rejoint la réunion…':P?P.mi?'Votre micro est fermé.':'On vous entend. Gardez cet écran allumé.':reuDit(C);
 return `<div class="prg dpg2"><article class="dppg">${reuTete(o,(o.cr?'Cours en direct':'Réunion ouverte')+(o.r?', enregistré'+(o.cr?'':'e'):''))}<section class="dirs"><div class="dirvs">${(C.tt?V:V.slice(0,24)).map(reuAv).join('')}</div>${V.length>24&&!C.tt?`<button class="n2pl" data-a="reuTous">Voir les ${V.length} personnes</button>`:''}${P?deOnde():''}<p class="diret" role="status">${esc(et)}</p>${C.bl?'<button class="n2btn nv" data-a="dirSon">Activer le son</button>':''}<div class="dirbs">${!C.h&&!P?reuBmain(C):''}${!P&&!reuDroit(o,dirMoi())?'':P?dirB('dirMi',P.mi?DIRI.mu:DIRI.mic,P.mi?'Ouvrir mon micro':'Fermer mon micro',P.mi?'mu':'ok',P.e==='ok'?'':'disabled'):dirB('reuMic',DIRI.mic,'Ouvrir mon micro','or')}${dirB('reuPart',DIRI.x,'Partir','no')}</div></section></article>
 <div class="dpst crst">${C.h?`${reuTient(C)}${o.ln?`<section class="cs prf"><h3>Attendent d’entrer</h3>${C.M.length?`<div class="dirms">${C.M.map(m=>`<div class="dirm"><span>${esc(m.n)}</span><button class="n2pl nv" data-a="reuFais" data-u="${esc(m.u)}" aria-label="Faire entrer ${esc(m.n)}">Faire entrer</button><button class="dslk" data-a="reuRef" data-u="${esc(m.u)}" aria-label="Pas maintenant pour ${esc(m.n)}">Pas maintenant</button></div>`).join('')}</div><p class="prs">Le nom est écrit par la personne. Si vous avez un doute, demandez-lui de vive voix qui elle est.</p>`:csNo('Personne pour le moment.')}</section>`:''}${reuQbloc(C)}
 <section class="cs prf"><h3>Faire entrer quelqu’un</h3><button class="n2btn nv" data-a="reuAjout">Ajouter une personne de l’église</button><button class="n2btn ol" data-a="reuLien">${o.ln?'Renvoyer le lien':'Inviter par un lien'}</button>${o.ln?'<button class="dslk" data-a="reuLienX">Fermer le lien</button>':'<p class="prs">Pour quelqu’un qui n’a pas l’application. Le lien ne sert plus une fois la réunion finie.</p>'}</section>`:`${reuQbloc(C)}<section class="cs prf"><h3>Bon à savoir</h3><p class="prs">${o.r?'Si vous prenez la parole, votre voix sera gardée dans l’enregistrement. Si vous écoutez, rien de vous n’est gardé.':poPage()?'Rien n’est enregistré. Votre nom s’affiche pendant la réunion, puis il s’efface.':'Vous pouvez partir et revenir tant que la réunion dure. Vous pouvez aussi aller lire la Bible ou écrire une note : la réunion continue.'}</p></section>`}</div></div>`}
function reuFinie(){const F=reuD.fin,o=F.o;return `<div class="prg dpg2"><div>${prPic('sea',F.ouverte?'Vous êtes parti(e)':reuMot(o)+(o.cr?' est fini':' est finie'),o.t,F.ouverte?'Vous pouvez revenir quand vous voulez.':o.r||o.en?'La personne qui l’a donné choisit s’il pourra être réécouté.':'Rien n’a été enregistré.')}</div><div class="dpst crst">${fcCarte()}${F.ouverte?`<button class="n2btn nv" data-a="reuVa" data-id="${esc(o.id)}">Revenir</button>`:''}${F.sel.length?`<section class="cs prf"><h3>Garder ce groupe ?</h3><p class="prs">Vous pourrez vous écrire, et relancer une réunion en une touche. Sinon, rien ne reste.</p><button class="n2btn nv" data-a="reuGarde">Garder le groupe</button><button class="n2btn ol" data-a="reuLaisse">Non, merci</button></section>`:!F.ouverte&&o.g&&reuGr().some(c=>c.id===o.g)?`<button class="n2btn nv" data-a="n2dm" data-k="${esc(o.g)}">Revenir à la conversation</button>`:''}<button class="dslk" data-a="reuN0">Lancer une autre réunion</button></div></div>`}
A.reuN0=()=>{reuD.fin=null;ui.reuN=null;A.reu()};
const reuCarte=(o,c='')=>`<div class="reuc ${c}">${dsPic('sea','',`<span class="dsin"><span class="dspill n2in"><span class="dot at"></span>${o.cr?'Un cours a commencé':'Une réunion est ouverte'}</span><span class="dstt">${esc(o.t)}</span><span class="dsst">${esc([o.gt&&o.gt!==o.t?o.gt:'','avec '+o.by].filter(Boolean).join(', '))}</span><span class="n2yn"><button class="on" data-a="reuVa" data-id="${esc(o.id)}">Rejoindre</button>${c?`<button data-a="reuNon" data-id="${esc(o.id)}">Pas maintenant</button>`:''}</span></span>`,'cs')}</div>`;
function vReu(){dsTitle('Messages',dirC&&dirC.k==='reu'?'Réunion':'Réunions','se parler, chacun son micro');const w=h=>`<div class="n2full prw reup" data-keep="1">${h}</div>`;
 if(!reuOk())return w(prPic('sea','Bientôt ici','Les réunions s’ouvriront bientôt','Votre église les prépare.'));if(dirC&&dirC.k==='reu')return w(reuDedans());if(reuD.fin)return w(reuFinie());
 return w(reuNow().map(o=>reuCarte(o)).join('')+reuForm())}

/* ---------- Les chemins : Messages, la conversation, l'Accueil ---------- */
{const f=render0;render0=function(){if(!ui.view||ui.view.type!=='reu'||cpageParam())return f.apply(this,arguments);tabs();document.getElementById('main').innerHTML=vReu();modal()}}
{const f=vN2Msgs;vN2Msgs=function(){let h=f.apply(this,arguments);if(!reuOk()||!(n2Demo()||dmOn()))return h;const L=reuNow().map(o=>reuCarte(o)).join('');if(L)h=h.replace('<div class="n2cvs">',x=>L+x);const b='<button class="n2btn ol reub" data-a="reuN0">Lancer une réunion</button>',i=h.indexOf('<button class="n2btn ol" data-a="n2grp">');return i<0?h.replace(/<div class="n2note">(?=Seules|Conversations)/,x=>b+x):h.slice(0,i)+b+h.slice(i)};vDm=vDm0=vN2Msgs}
/* Le direct de l'église passe en premier dans Messages. « Pas maintenant » le range ici ; il reste sur l'Accueil tant qu'il dure. */
const dirCarte=o=>{const m=o.uid===dirMoi();return `<div class="reuc dirms1">${dsPic(dirQ(o)[2],'',`<span class="dsin"><span class="dspill n2in"><span class="dot at"></span>En direct</span><span class="dstt">${esc(o.t)}</span><span class="dsst">${esc(o.by)}</span><span class="n2yn"><button class="on" data-a="dir">${m?'Reprendre':'Écouter'}</button>${m?'':`<button data-a="dirNon" data-id="${esc(o.id)}">Pas maintenant</button>`}</span></span>`,'cs')}</div>`};
A.dirNon=el=>{(dirD.non=dirD.non||{})[el.dataset.id]=1;reRe();toast('Le direct continue : vous le retrouvez sur l’Accueil.')};
{const f=vN2Msgs;vN2Msgs=function(){const h=f.apply(this,arguments);if(!(n2Demo()||dmOn())||!dirOk()||dirC||!estOuvert('direct'))return h;const o=dirNow();return !o||(dirD.non||{})[o.id]?h:h.replace(/<div class="(?:reuc|n2cvs)/,x=>dirCarte(o)+x)};vDm=vDm0=vN2Msgs}
{const f=vN2Dm;vN2Dm=function(){let h=f.apply(this,arguments);const c=n2Cur();if(!c||c.f==='per'||!reuOk())return h;h=h.replace('<div class="n2qk">',x=>x+`<button data-a="reu" data-g="${esc(c.id)}">Réunion</button>`);const o=reuNow().find(o=>o.g===c.id);return o?h.replace('<div class="n2full n2conv">',x=>x+reuCarte(o)):h}}
{const f=srchMods;srchMods=function(){return [...f(),...(reuOk()?[['Lancer une réunion','reunion appel audio groupe parler ensemble visio telephone rejoindre','reuN0','',1]]:[])]}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(cpageParam())return;reuPull();const m=document.getElementById('main');if(ui.view||ui.tab!=='jour'||ui.inEsp||dirC||innerWidth>=1000||!m||m.querySelector('.reuac'))return;const o=dirReal()&&reuNow().find(o=>!reuD.non[o.id]);if(!o)return;const t=m.querySelector('#dsToday,.pracc'),h=reuCarte(o,'reuac dpac');if(t)t.insertAdjacentHTML('beforebegin',h);else m.insertAdjacentHTML('afterbegin',h)}catch(e){console.warn('réunion',e)}}}
setInterval(()=>{if(!document.hidden&&!dirC)try{reuPull()}catch(e){}},3e4);
/* À l'ordinateur, elle ouvre la grande case de l'Accueil */
{const f=dsPourTel;dsPourTel=function(L){let o=null;try{o=innerWidth>=1000&&dirReal()&&!dirC&&reuNow().find(o=>!reuD.non[o.id])}catch(e){}return f(o?[{ti:o.t,eg:1,dv:1,p:o.cr?'Un cours a commencé':'Une réunion est ouverte',s:'avec '+o.by,g:'sea',t:o.t,a:`data-a="reuVa" data-id="${esc(o.id)}"`,l:'Rejoindre'},...L]:L)}}
{const f=modal0;modal0=function(){const M=ui.modal,ty=M&&M.type,box=(l,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${esc(l)}"><span class="n2grip"></span><h2 class="n2t">${esc(l)}</h2>${h}</div></div>`};
 if(ty==='reuPart')return box('Partir de la réunion',`<button class="n2btn nv" data-a="reuFin">Terminer pour tout le monde</button><button class="n2btn ol" data-a="reuSeul">Partir seulement</button><p class="n2note">Si vous partez seulement, les autres continuent. Personne de nouveau ne pourra entrer par le lien tant que vous n’êtes pas revenu(e).</p>`);
 if(ty==='reuAjout'&&dirC)return box('Ajouter quelqu’un',`${gmPick(dirC.o.mem).replace(/<button class="n2kv gmsh"[\s\S]*$/,'')}<button class="n2btn nv" data-a="reuAjOk">Ajouter à la réunion</button>`);
 if(ty==='reuRet')return box('Retirer '+M.n+' ?',`<p class="lead">Cette personne n’entendra plus la réunion et ne pourra pas y revenir, sauf si vous l’ajoutez de nouveau.</p><button class="n2btn nv" data-a="reuRetOk">Retirer</button><button class="n2btn ol" data-a="ovClose">Annuler</button>`);
 if(ty==='reuEnr')return box('Ce cours est enregistré','<p class="lead">Si vous écoutez, rien de vous n’est gardé. Si vous prenez la parole, votre voix sera dans l’enregistrement.</p><p class="lead">À la fin, la personne qui le donne choisit qui pourra le réécouter.</p><button class="n2btn nv" data-a="reuVa" data-ok="1" data-id="'+esc(M.id)+'">Entrer</button><button class="n2btn ol" data-a="ovClose">Ne pas entrer</button>');
 if(ty==='poLien')return box('Copier le lien',`<p class="lead">Appuyez longuement sur le lien pour le copier.</p><input readonly value="${esc(M.url)}" aria-label="Le lien">`);
 return f.apply(this,arguments)}}
{const f=A.clOut;A.clOut=function(){reuD={L:[],on:null,at:0,busy:0,non:{},fin:null};ui.reuN=null;return f.apply(this,arguments)}}
/* L'avis « une réunion commence » : son réglage, et la page qu'il ouvre */
{const f=ntConvs;ntConvs=function(){const L=f();if(reuOk()&&!L.some(x=>x.id==='reunion'))L.push({id:'reunion',ti:'Quand une réunion vous attend',f:'cul',g:'R',c:'gr',d:'toujours'});return L}}
{const f=ntGo;ntGo=function(g){if(String(g)!=='reunion'||!dmOn())return f(g);reuD.fin=null;ui.modal=null;ui.view={type:'reu'};render();reuPull(true)}}
{const f=gmWipe;gmWipe=async function(c,u){try{for(const d of await poQ('reu',poF('mem','ARRAY_CONTAINS',u)))if(gmU(d).uid===u)await reuEfface(d.name.split('/').pop())}catch(e){}return f.apply(this,arguments)}}

/* ============ LES LIENS : une page à part, pour quelqu'un qui n'a pas l'application ============
   Une identité passagère, faite pour ce lien et effacée en partant. Elle n'ouvre rien d'une église : les règles la refusent.
   Avec un compte déjà ouvert sur l'appareil, c'est ce compte qui entre. */
let poA=null;const PORTES=['reunion','ouvert','cours','suivre'];
const poQuoi=()=>{try{const q=new URLSearchParams(location.search);for(const k of PORTES){const v=q.get(k);if(v)return [k,v]}}catch(e){}return null};
const poPage=()=>!!poQuoi();
{const f=cpageParam;cpageParam=function(){return f()||(poPage()?'__p':null)}}
const poGarde=()=>{try{sessionStorage.setItem('bm-passage',JSON.stringify(poA))}catch(e){}};
{const f=idToken;idToken=async function(){if(!poA)return f();if(Date.now()<poA.exp-6e4)return poA.idToken;try{const j=await fbPost('https://securetoken.googleapis.com/v1/token?key='+FB.apiKey,'grant_type=refresh_token&refresh_token='+encodeURIComponent(poA.refreshToken),true);Object.assign(poA,{idToken:j.id_token,refreshToken:j.refresh_token,exp:Date.now()+(+j.expires_in)*1000});poGarde();return poA.idToken}catch(e){return null}}}
async function poEntre(){if(signedIn()||poA)return;try{const s=JSON.parse(sessionStorage.getItem('bm-passage')||'null');if(s&&s.uid&&s.refreshToken){poA=s;if(await idToken())return;poA=null}}catch(e){}const j=await fbPost('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key='+FB.apiKey,{returnSecureToken:true});poA={uid:j.localId,idToken:j.idToken,refreshToken:j.refreshToken,exp:Date.now()+(+j.expiresIn)*1000};poGarde()}
/* En partant, l'identité passagère s'efface du serveur et de l'appareil */
async function poSort(){const a=poA;if(!a)return;const t=await idToken();poA=null;try{sessionStorage.removeItem('bm-passage')}catch(e){}if(t)fbPost('https://identitytoolkit.googleapis.com/v1/accounts:delete?key='+FB.apiKey,{idToken:t}).catch(()=>{})}
{const f=dirReal;dirReal=()=>poPage()||f()}
{const f=dirMoi;dirMoi=()=>poA?poA.uid:poPage()?myUid():f()}
{const f=dirNom;dirNom=()=>poPage()?poCourt():dirC&&dirC.k==='reu'?reuNom():f()}
/* Sans compte : le prénom ET le nom, tous deux obligatoires. Avec un compte : le nom de l'application, sans rien à écrire.
   Les organisateurs lisent le nom entier ; les autres lisent le prénom (avec le titre, pour un compte). */
const poCpt=()=>!!(signedIn()&&ME&&ME.real&&meFull());
let poN=null;const poI=()=>{if(!poN){try{poN=JSON.parse(sessionStorage.getItem('bm-passage-nom'))}catch(e){}if(!poN||typeof poN!=='object')poN={p:'',n:''}}return {p:String(poN.p||'').trim().slice(0,34),n:String(poN.n||'').trim().slice(0,34)}};
const poCourt=()=>poCpt()?meFull():poI().p,poNom=()=>poCpt()?dmMe().slice(0,70):(poI().p+' '+poI().n).trim();
document.addEventListener('input',e=>{const k={po_p:'p',po_n:'n'}[e.target.id];if(k){poI();poN={...poN,[k]:e.target.value};try{sessionStorage.setItem('bm-passage-nom',JSON.stringify(poN))}catch(x){}}});
const poNomOk=()=>{formClr();if(poCpt())return true;const i=poI();if(!i.p){formErr('Écrivez votre prénom pour entrer.','#po_p');return false}if(!i.n){formErr('Écrivez aussi votre nom pour entrer.','#po_n');return false}return true};
const poChamp=t=>poCpt()?`<p class="prs">Vous entrez avec votre compte : <b>${esc(meFull())}</b>.</p><p class="prs">${t}</p>`:`<label for="po_p">Votre prénom</label><input id="po_p" maxlength="34" autocomplete="given-name" required value="${esc(poI().p)}"><label for="po_n">Votre nom</label><input id="po_n" maxlength="34" autocomplete="family-name" required value="${esc(poI().n)}"><p class="prs">${t}</p>`;
const poTete=(t,s)=>{document.getElementById('tabs').innerHTML='';document.getElementById('top').innerHTML=`<div class="mqh">${mqLigne(30)}</div><h1>${esc(t)}</h1>${s?`<div class="dsvz">${esc(s)}</div>`:''}`};
const poApp=t=>`<button class="dslk" data-a="poApp">${t||(signedIn()?'Ouvrir l’application':'Découvrir l’application')}</button>`;
A.poApp=()=>{location.href=location.pathname};
/* La réunion, vue par le lien */
let poR={e:'charge',t:'',by:'',i:0};
const poRid=()=>{const v=(poQuoi()||[])[1]||'';return /^[a-z0-9]{16,40}$/.test(v)?v:''};
async function poCarte(){const id=poRid();try{const d=id&&await fsReq('GET','reu/'+id+'/i/carte',null,true);if(!d)poR.e='fin';else{const j=JSON.parse(gmU(d).json||'{}');poR={...poR,e:'carte',t:String(j.t||'Une réunion').slice(0,120),by:String(j.by||'').slice(0,120),r:+j.r?1:0}}}catch(e){poR.e=e.code?'fin':'net'}render()}
A.poRentre=()=>dpCall(async()=>{if(!poNomOk())return;dirOuvreSon(16);deCtx();const id=poRid();document.activeElement&&document.activeElement.blur();try{await poEntre()}catch(e){toast(/ADMIN_ONLY|OPERATION_NOT_ALLOWED/.test(e.message)?'L’entrée par un lien n’est pas encore ouverte.':'Vous n’êtes pas entré(e) : vérifiez Internet.');return}
 if(await poAdmis())return;try{await fsReq('PATCH','reu/'+id+'/w/'+dirMoi(),gmF({n:poNom(),at:Date.now()}))}catch(e){poR.e=dmDenied(e)?'fin':'carte';if(poR.e==='carte')toast('Votre demande n’est pas partie. Réessayez.');render();return}
 poR.e='att';poR.w=Date.now();render();clearInterval(poR.i);poR.i=setInterval(poAttend,4000)});
async function poAdmis(){try{const d=await fsReq('GET','reu/'+poRid()),o=d&&reuFrom(d);if(!o||o.fin){poR.e='fin';render();return true}clearInterval(poR.i);poR.e='in';if(!dirC){dirEntre(o,o.uid===dirMoi());reuLa().then(()=>dirC&&reuTouche(dirC));wakeOn()}render();return true}catch(e){return false}}
async function poAttend(){if(poR.e!=='att'||poR.b)return;poR.b=1;try{if(await poAdmis())return;const p='reu/'+poRid()+'/w/'+dirMoi();if(Date.now()-poR.w>6e4){await fsReq('PATCH',p,gmF({n:poNom(),at:Date.now()}));poR.w=Date.now();return}
   const d=await fsReq('GET',p);if(!d&&!await poAdmis()){clearInterval(poR.i);poR.e='non';render()}}catch(e){if(dmDenied(e)){clearInterval(poR.i);poR.e='fin';render()}}finally{poR.b=0}}
A.poRstop=()=>dpCall(async()=>{clearInterval(poR.i);await fsReq('DELETE','reu/'+poRid()+'/w/'+dirMoi()).catch(()=>{});await poSort();poR.e='carte';render()});
{const f=reuApres;reuApres=(o,v)=>{if(!poPage())return f(o,v);poR.e=v?'parti':'fini';if(!v)setTimeout(poSort,1500)}}
function vPoReu(){const R=poR,w=(h,c='')=>`<div class="n2full prw reup" data-keep="1"><div class="prg dpg2">${h}</div></div>`;poTete('Réunion',R.e==='in'?'':'entrer par un lien');if(R.e==='charge'){R.e='att0';poCarte()}
 if(R.e==='in'&&dirC)return `<div class="n2full prw reup" data-keep="1">${reuDedans()}</div>`;
 const P=(eb,t,s)=>`<div>${prPic('sea',eb,t,s)}</div>`,sel=x=>`<div class="dpst crst">${x}</div>`;
 if(R.e==='att0')return `<div class="n2full prw">${csNo('La réunion arrive…')}</div>`;
 if(R.e==='net')return w(P('Pas de connexion','La réunion ne s’ouvre pas','Réessayez dans un instant.')+sel('<button class="n2btn nv" data-a="poRe">Réessayer</button>'));
 if(R.e==='carte')return w(P(R.by?R.by+' vous invite':'Vous êtes invité(e)',R.t,'Écrivez votre nom, puis attendez qu’on vous fasse entrer.')+sel(`<section class="cs prf dirf">${poChamp('Votre prénom s’affiche pendant la réunion. Rien n’est gardé ensuite.')}<button class="n2btn nv" data-a="poRentre">Entrer</button><p class="prs">Votre micro reste fermé jusqu’à ce que vous l’ouvriez. ${R.r?'<b>Ce cours est enregistré.</b> Si vous prenez la parole, votre voix sera gardée avec lui.':'Rien n’est enregistré.'}</p></section>`));
 if(R.e==='att')return w(P('Un instant','On vous fait bientôt entrer',R.by+' voit votre nom : '+poNom()+'.')+sel('<p class="prs" role="status">Gardez cette page ouverte. Le son s’ouvrira tout seul.</p><button class="n2btn ol" data-a="poRstop">Ne plus attendre</button>'));
 if(R.e==='non')return w(P('Pas maintenant',R.t,'La personne qui a ouvert la réunion ne peut pas vous faire entrer pour le moment.')+sel('<p class="prs">Écrivez-lui directement si vous pensez que c’est une erreur.</p><button class="n2btn ol" data-a="poRentre">Demander de nouveau</button>'));
 if(R.e==='parti')return w(P('Vous êtes parti(e)',R.t,'La réunion continue. Vous pouvez revenir.')+sel('<button class="n2btn nv" data-a="poRentre">Revenir</button><button class="dslk" data-a="poFerme">J’ai terminé</button>'));
 return w(P(R.e==='fini'?'C’est terminé':'Ce lien ne s’ouvre plus',R.t||'La réunion est finie',R.e==='fini'?'Merci d’être venu(e). '+(R.r?'Votre nom s’efface.':'Rien n’a été enregistré, et votre nom s’efface.'):'La réunion est terminée, ou le lien a été fermé.')+sel(poApp()))}
A.poRe=()=>{poR.e='charge';render()};A.poFerme=()=>dpCall(async()=>{await poSort();poR.e='fini';render()});
let vPo=()=>poQuoi()[0]==='reunion'?vPoReu():'';
{const f=render0;render0=function(){if(!poPage())return f.apply(this,arguments);document.documentElement.classList.add('dplien');ui.view=ui.view||{type:'pub'};if(ui.modal&&ui.modal.type==='login')ui.modal=null;document.getElementById('main').innerHTML=vPo();modal()}}
