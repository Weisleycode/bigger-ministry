/* ============ PASSER EN DIRECT SANS RIEN PRÉPARER ============ (1er janv. 2027)
   Le cours n'est jamais obligatoire. Sans titre, on lit « En direct avec » et le nom d'usage.
   Si un cours de la personne tombe autour de cette heure, l'application demande : « C'est votre cours de 20 h ? »
   Oui : ceux qui suivent ce cours sont prévenus, eux seuls, et l'enregistrement se range dans le cours. Non : un direct simple.
   ui.dirCv : rien = pas encore répondu, 0 = non, sinon le numéro du cours. Dans le direct, cv = ce cours, jamais un cours réservé : toute l'église lit le direct.
   Un enregistrement se range aussi après coup : share.cv. */
const crvTitre=()=>'En direct avec '+meFull(),crvNo=x=>String(x||'').trim().toLowerCase();
/* De une heure avant à deux heures et demie après le début */
function crvProche(){if(!crvOu())return null;const n=cuNow(),t=T();return crvL().filter(crvMien).map(c=>({c,o:crvOcc(c,t,t).find(o=>!/ann|mv/.test(o.k))})).filter(x=>x.o&&n>=cuMn(x.o.h)-60&&n<=cuMn(x.o.h)+150).sort((a,b)=>Math.abs(cuMn(a.o.h)-n)-Math.abs(cuMn(b.o.h)-n))[0]||null}
const crvOui=()=>ui.dirCv?crvGet(ui.dirCv):null,crvAsk=()=>ui.dirCv===undefined&&!ui.dirO?crvProche():null;
/* Prévenir ceux du cours : un cours réservé passe par son groupe, qui est déjà prévenu */
const crvDit1=()=>{const c=crvOui();return c&&!c.mem&&!(ouvOk()&&ouvPq()==='pers')?c:null};
const crvQm=x=>`C’est votre cours de ${hm(x.o.h)} ?`;
function crvPrend(c){ui.dirCv=c.id;ui.dirNo=0;const i=document.getElementById('dir_t');if(i)ui.dirT=i.value;if(!crvNo(ui.dirT))ui.dirT=c.t;
 if(c.mem){const me=crvMoi(),P=c.g?crvGens(c.g):[];ui.reuN=null;Object.assign(reuN(),{t:c.t,g:P.length?c.g:'',mm:1,cr:1,plus:0});if(!P.length)c.mem.forEach(u=>{if(u!==me)reuN().sel[u]=1});ui.dirPq='pers'}else if(ui.dirPq==='pers')ui.dirPq='egl'}
function crvLache(v){const c=crvOui();if(c){const i=document.getElementById('dir_t');if(i)ui.dirT=i.value;if(crvNo(ui.dirT)===crvNo(c.t))ui.dirT='';if(c.mem){ui.reuN=null;ui.dirPq='egl'}}ui.dirCv=v}
const crvRefo=()=>{reRe();const b=document.querySelector('.crvq button');if(b)b.focus({preventScroll:true})};
A.crDou=el=>{const c=crvGet(el.dataset.id);if(!c)return;const M=ui.modal&&ui.modal.type==='crDq2';ui.modal=null;crvPrend(c);if(M){modal();reRe();return A.dirOuvre()}crvRefo()};
A.crDnn=()=>{const M=ui.modal&&ui.modal.type==='crDq2';ui.modal=null;crvLache(0);if(M){modal();reRe();return A.dirOuvre()}crvRefo()};
/* ---------- Avant de commencer ---------- */
{const f=dirForm;dirForm=()=>{let h=f();const q=crvAsk(),c=crvOui(),d=crvDit1();h=h.replace('<label for="dir_t">Le titre</label>','<label for="dir_t">Le titre, si vous voulez</label>').replace(/(<input id="dir_t"[^>]*placeholder=")[^"]*"/,(x,a)=>a+esc(c?c.t:crvTitre())+'"');
 if(q)h=h.replace('<h3>Ouvrir un direct</h3>',x=>x+`<div class="crvq"><b>${esc(crvQm(q))}</b><p class="prs">${esc(q.c.t)}</p><div class="crvg"><button class="n2btn nv" data-a="crDou" data-id="${esc(q.c.id)}">Oui</button><button class="n2btn ol" data-a="crDnn">Non</button></div></div>`);
 else if(c)h=h.replace('<h3>Ouvrir un direct</h3>',x=>x+`<div class="crvq"><b>C’est votre cours « ${esc(c.t)} »</b><p class="prs">${c.mem?'Il s’ouvre pour '+esc(crvQui(c))+', et pour eux seuls.':'Les personnes qui suivent ce cours sont prévenues, et elles seules.'} L’enregistrement se range dans le cours.</p>${ouvDeh()?'':'<button class="n2btn nv crvgo" data-a="dirOuvre">Commencer</button>'}<button class="dslk" data-a="crDnn">Ce n’est pas ce cours</button></div>`);
 if(d)h=h.replace(/<span><b>Prévenir l’église<\/b><small>[^<]*<\/small><\/span>/,()=>`<span><b>Prévenir ceux du cours</b><small>${ui.dirNo?'Personne n’est prévenu. Le direct se voit sur l’Accueil.':'Un avis part vers les personnes qui suivent ce cours.'}</small></span>`);
 return h}}
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='crDq2')return f.apply(this,arguments);const c=crvGet(M.id);if(!c){ui.modal=null;return f.apply(this,arguments)}fenN(esc(M.q),`<p class="lead"><b>${esc(c.t)}</b></p><p class="lead">Oui : ceux du cours sont prévenus, et l’enregistrement s’y range. Non : c’est un direct simple.</p><button class="n2btn nv" data-a="crDou" data-id="${esc(c.id)}">Oui</button><button class="n2btn ol" data-a="crDnn">Non, un direct simple</button>`)}}
/* ---------- Commencer ---------- */
let crvPris=null;
async function crvLance(f,a){const d=crvDit1(),c=crvOui(),non=ui.dirNo,av=dirC;crvPris=c?{cv:c.id,d:''}:{cv:'',d:''};if(d)ui.dirNo=1;/* l'avis de toute l'église ne part pas */
 try{await f.apply(A,a)}finally{const ok=dirC&&dirC!==av&&dirC.h;if(!ok)ui.dirNo=non;else{ui.dirCv=undefined;ui.dirNo=0;if(d&&dirC.k!=='reu'){if(!non)crvAvis(d.id,'direct');if(dirC.o.pu)crvCarte(d)}}}}
{const f=A.dirOuvre;A.dirOuvre=function(){const q=crvAsk();if(q&&!dirC){ui.modal={type:'crDq2',id:q.c.id,q:crvQm(q)};modal();return}const i=document.getElementById('dir_t');if(i&&!i.value.trim()){const c=crvOui();i.value=ui.dirT=c?c.t:crvTitre()}return crvLance(f,arguments)}}
{const f=A.ouvGo;A.ouvGo=function(){return crvLance(f,arguments)}}
/* On repart de zéro chaque fois que l'on revient : la question se pose pour ce direct-là */
{const f=A.dir;A.dir=function(el){if(el&&!dirC&&ui.dirCv!==undefined)crvLache(undefined);return f.apply(this,arguments)}}
/* Depuis la page du cours, la réponse est déjà donnée */
A.crDdir=el=>{const c=crvGet(el.dataset.id);if(!c)return;ui.dirO='';ui.dirT='';ui.dirPq='egl';ui.dirK='mes';crvPrend(c);if(c.mem&&!ouvOk())return A.reu();A.dir()};
/* ---------- Le direct, sur la page du cours ---------- */
const crvVifs=c=>{const o=!c.mem&&estOuvert('direct')&&dirNow(),d=o&&crvDuDir(o);if(d&&d.id===c.id)return {o,a:'dir'};const r=c.mem&&estOuvert('direct')&&reuNow().find(r=>r.cr&&(r.uid===c.uid||c.mem.includes(r.uid))&&(c.g&&r.g===c.g||crvNo(r.t)===crvNo(c.t)));return r?{o:r,a:dirC&&dirC.id===r.id?'reu':'reuVa'}:null};
const crvEnDir=c=>{const v=crvVifs(c);return v?`<div class="crvq"><b><span class="dot at"></span> En direct maintenant</b><p class="prs">${esc(v.o.by)}</p><button class="n2btn nv" data-a="${v.a}" data-id="${esc(v.o.id)}">Entrer</button></div>`:''};
{const f=ntGo;ntGo=function(g){if(String(g)!=='cours'||!dmOn()||!estOuvert('cours')||!estOuvert('direct'))return f(g);const go=()=>{const o=dirNow(),c=o&&crvDuDir(o);c&&(crvSuit(c)||crvMien(c))?A.dir():f(g)};Promise.all([crvPull(true),dirPull(true)]).then(go,go)}}
/* ---------- L'enregistrement se range dans le cours ---------- */
const crvDeO=C=>{if(crvPris&&!crvPris.d)crvPris.d=C.id;if(crvPris&&crvPris.d===C.id)return crvPris.cv;if(C.k==='reu'){const c=crvL().find(c=>c.mem&&crvMien(c)&&(C.o.g&&c.g===C.o.g||crvNo(c.t)===crvNo(C.o.t)));return c&&C.o.cr?c.id:''}const c=C.o.cv?crvGet(C.o.cv):crvDuDir(C.o);return c?c.id:''};
{const f=dgDebut;dgDebut=function(){const av=dgR,r=f.apply(this,arguments);if(dgR&&dgR!==av&&dgR.m.r&&dirC&&crvOu()){const x=crvDeO(dirC);if(x)dgR.m.cv=x}return r}}
const crvChoix=()=>crvOu()?crvL().filter(crvMien):[];
const crvSel=(id,on)=>{const L=crvChoix();return L.length?`<h4 class="reuh"><label for="${id}">Le ranger dans un cours</label></h4><select id="${id}"><option value="">Aucun cours</option>${L.map(c=>`<option value="${esc(c.id)}" ${on===c.id?'selected':''}>${esc(c.t)}</option>`).join('')}</select>`:''};
{const f=fcCarte;fcCarte=function(){const h=f.apply(this,arguments),m=h&&fcCur();return m?h.replace('<h4 class="reuh">Qui pourra le réécouter</h4>',x=>crvSel('crv_fc',m.cv||'')+x):h}}
function crvMet(x,c){if(x.who0===undefined)x.who0=x.who||[];x.cv=c?c.id:'';x.who=c&&c.mem?c.mem.filter(u=>u!==crvMoi()):x.who0}
document.addEventListener('change',e=>{const i=e.target.id;if(i==='crv_fc'){const m=fcCur();if(!m)return;const c=crvGet(e.target.value);for(const x of fcLot(m)){crvMet(x,c);dgMeta(x).catch(()=>{})}ui.fcK='';reRe();const s=document.getElementById('crv_fc');if(s)s.focus({preventScroll:true})}
 else if(i==='crv_dp')dpCall(async()=>{const s=sermon((ui.view||{}).id);if(!s)return;const h=dpSh(s),av=h.cv||'',v=e.target.value;h.cv=v;if(h.aud&&!await dpPut(s,{})){h.cv=av;save();reRe();return}save();reRe();toast(v?h.aud?'Il est sur la page du cours.':'Il paraîtra sur la page du cours dès que vous l’aurez partagé.':'Il n’est plus dans un cours.')})});
{const f=fcPose;fcPose=async function(m){const s=m.cv&&S.sermons.find(x=>x.id===m.ser);if(s){dpSh(s).cv=m.cv;save()}return f.apply(this,arguments)}}
{const f=dpOut;dpOut=function(s){const o=f(s),v=dpSh(s).cv;return v?{...o,cv:v}:o}}
{const f=dpEnv;dpEnv=function(s,h){const r=f.apply(this,arguments),b=h.so||h.cv?crvSel('crv_dp',h.cv||''):'',i=r.indexOf('<section class="cs prf"><h3>Hors de l’application</h3>');return b&&i>0?r.slice(0,i)+`<section class="cs prf">${b}<p class="prs">Ceux qui peuvent le réécouter le retrouvent sur la page du cours.</p></section>`+r.slice(i):r}}
/* Chacun n'y voit que ce qu'il peut déjà réécouter */
const crvRepL=c=>{const V=new Set();return [...dpMine().map(s=>({id:s.share.pid,me:1,...dpOut(s)})),...dpGot()].filter(o=>o.cv===c.id&&o.so&&!V.has(o.id)&&V.add(o.id)).sort((a,b)=>String(b.d).localeCompare(a.d))};
const crvRep=c=>{const L=crvRepL(c);return L.length?`<section class="cs prf crvs"><h3>À réécouter</h3><div class="prol">${(ui.crvRt===c.id?L:L.slice(0,3)).map(o=>`<button class="prx" data-a="deOuvre" data-id="${esc(o.id)}" ${o.me?'data-k="me"':''}><i class="b">${N2(REI.son,21)}</i><span><b>${esc(o.t===c.t?agUp(fmtL(o.d)):o.t)}</b><small>${o.t===c.t?'':esc(fmtL(o.d))}${o.so.du?(o.t===c.t?'':' · ')+esc(dgDu(o.so.du)):''}</small></span></button>`).join('')}</div>${L.length>3&&ui.crvRt!==c.id?`<button class="n2btn ol" data-a="crDrt" data-id="${esc(c.id)}">Voir les séances d’avant</button>`:''}</section>`:''};
A.crDrt=el=>{ui.crvRt=el.dataset.id;reRe()};
