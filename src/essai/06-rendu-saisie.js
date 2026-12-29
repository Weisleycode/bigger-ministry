/* ---------- rendu ---------- */
function a11yFix(root){if(!root)return;root.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea').forEach(el=>{if(el.getAttribute('aria-label')||el.closest('label'))return;if(el.id&&document.querySelector('label[for="'+el.id+'"]'))return;let l=el.getAttribute('placeholder')||'';const zo=el.closest('.cxw')||el;let pv=zo.previousElementSibling;if(!l&&pv&&pv.tagName==='LABEL')l=pv.textContent;if(!l&&el.dataset.f){const z=el.dataset.f.split(':');l=z[z.length-1]}if(!l){const par=zo.parentElement;const lb=par&&par.querySelector('label.f');if(lb)l=lb.textContent}if(l)el.setAttribute('aria-label',l.trim().slice(0,80))});root.querySelectorAll('input[type=checkbox]').forEach(el=>{if(el.getAttribute('aria-label')||el.closest('label'))return;const t=(el.parentElement&&el.parentElement.textContent||'').trim();if(t)el.setAttribute('aria-label',t.slice(0,80))})}
function autoFold(){const main=document.getElementById("main");if(!main||FICHE||INSCR||cpageParam())return;const fo=ui.fo||(ui.fo={});const vh=innerHeight||844;const home=!ui.view&&ui.tab==='jour';
 if(home){if(isMem()||main.querySelector('[data-mod]'))return;const cs=[...main.querySelectorAll(':scope > section.card')].filter(c=>c.querySelector(':scope > h2')&&c.id!=='reglages'&&c.dataset.keep!=='1');if(cs.length<4)return;cs.forEach((c,i)=>{if(i<2)return;const k=ui.role+':'+c.querySelector(':scope > h2').textContent.trim().slice(0,40);c.dataset.fz=k;if(!fo[k])c.classList.add('cz')});return}
 const vk=ui.role+':'+(ui.view?(ui.view.type+'/'+(ui.view.k||ui.view.id||'')):ui.tab)+':';
 const cs=[...main.querySelectorAll(':scope > section.card, :scope > div > section.card')].filter(c=>c.offsetParent!==null);
 const feed=ui.view&&(['eglise','mv','cell','cells','cellEdit','dm','dmc','regles','alerts','treso','mdept','guides','evg','hats','plus','dm0','gov'].includes(ui.view.type)||ui.view.type==='cpage'&&!ui.view.edit||ui.view.type==='ev'&&ui.evTab&&ui.evTab!=='info');cs.forEach(c=>{if(c.dataset.cfg!=='1')return;const h2=c.querySelector(':scope > h2');if(!h2)return;const k=vk+h2.textContent.trim().slice(0,40);c.dataset.fz=k;if(!fo[k])c.classList.add('cz')});if(!feed&&document.documentElement.scrollHeight>vh*1.6&&cs.length>=3){let acc=0;cs.forEach((c,i)=>{const h2=c.querySelector(':scope > h2');const keep=i===0||c.id==='reglages'||c.id==='cloud'||(acc+c.offsetHeight<vh*1.1&&i<2);acc+=c.offsetHeight;if(keep||!h2)return;const k=vk+h2.textContent.trim().slice(0,40);c.dataset.fz=k;if(!fo[k])c.classList.add('cz')})}
 cs.forEach((c,i)=>{if(c.dataset.noclip||c.classList.contains("cz")||c.offsetHeight<vh*1.0)return;const h2=c.querySelector('h2');const k=vk+'#'+(h2?h2.textContent.trim().slice(0,40):i);if(fo[k])return;c.classList.add('cclip');const b=document.createElement('button');b.className='clampBtn';b.textContent='Voir la suite ▾';b.addEventListener('click',()=>{fo[k]=1;c.classList.remove('cclip');b.remove()});c.after(b)})}
function postRender(){try{demoTag()}catch(e){}try{dmBanner()}catch(e){}try{cellBanner()}catch(e){}try{evBanner()}catch(e){}try{alertBanner()}catch(e){}try{setTimeout(()=>{try{admAuto()}catch(e){}},50)}catch(e){}try{const t=regTodo();const m=document.getElementById('main');if(t&&m&&(gP()||isAdm())&&ui.tab==='jour'&&!ui.view&&!m.querySelector('.regtodo')){m.insertAdjacentHTML('afterbegin',`<button class="trow regtodo" data-a="${esc(t.a)}" style="margin-bottom:10px"><span class="grow">📄 ${esc(t.t)}</span><span>›</span></button>`)}}catch(e){}if(simpleRole()&&ui.tab!=='moi'){const m=document.getElementById('main');if(m)m.querySelectorAll(':scope > #reglages, :scope > #cloud').forEach(x=>x.style.display='none')}autoFold();a11yFix(document.getElementById('main'));a11yFix(document.getElementById('modal'));a11yFix(document.getElementById('top'))}
function render(){render0();postRender()}
function render0(){tabs();const main=document.getElementById('main');let h='';
 if(eglOther()&&ui.view?.type!=='cal'){document.getElementById('tabs').innerHTML='';main.innerHTML=vEglView();modal();hydrate();return}
 if(ui.view?.type==='cal'){main.innerHTML=vCal();modal();return}
 if(ui.view?.type==='cond'){main.innerHTML=vCond(ui.view.d);modal();return}
 if(ui.view?.type==='modplan'){main.innerHTML=vModPlan();modal();return}
 if(ui.view?.type==='search'){main.innerHTML=vSearch();modal();return}
 if(ui.view?.type==='dm'){main.innerHTML=vDm();modal();return}
  if(ui.view?.type==='cells'){main.innerHTML=vCells();modal();return}
  if(ui.view?.type==='regles'){main.innerHTML=vRegles();modal();return}
  if(ui.view?.type==='alerts'){main.innerHTML=vAlerts();modal();return}
  if(ui.view?.type==='cell'){main.innerHTML=vCell();modal();return}
  if(ui.view?.type==='cellEdit'){main.innerHTML=vCellEdit();modal();return}
 if(ui.view?.type==='dmc'){main.innerHTML=vDmc();modal();setTimeout(dmScroll,30);return}
 if(serParam()){main.innerHTML=vSerPublic(serParam());modal();return}
 if(ui.view?.type==='disc'){main.innerHTML=vDisc();modal();return}
 if(cpageParam()){main.innerHTML=vCPagePublic(cpageParam());modal();return}
 if(ui.view?.type==='cpage'){main.innerHTML=vCPage();modal();return}
 if(FICHE){main.innerHTML=vFiche();modal();return}
 if(INSCR){main.innerHTML=vInscr(INSCR);modal();return}
 if(ui.view?.type==='planning'){main.innerHTML=vPlanning();modal();return}
 if(ui.view?.type==='plan'){const pl=(S.plannings||[]).find(x=>x.id===ui.view.id);if(pl){main.innerHTML=vPlan(pl);modal();return}}
 if(ui.view?.type==='prog'){main.innerHTML=vProg();modal();hydrate();return}
 if(ui.view?.type==='gov'){main.innerHTML=vGov();modal();return}
 if(ui.view?.type==='plus'){main.innerHTML=vPlus();modal();return}
 if(ui.view?.type==='dm0'){main.innerHTML=vDm0();modal();return}
 if(ui.view?.type==='evg'){main.innerHTML=vEvg();modal();return}
 if(ui.view?.type==='hats'){main.innerHTML=vHats();modal();return}
 if(ui.view?.type==='mdept'){main.innerHTML=vMyDept();modal();return}
 if(ui.view?.type==='guides'){main.innerHTML=vGuides();modal();return}
 if(ui.view?.type==='treso'){main.innerHTML=vTreso();modal();return}
 if(ui.view?.type==='ev'){const e=(S.progs||[]).find(x=>x.id===ui.view.id);if(e){main.innerHTML=vEv(e);modal();hydrate();return}}
 if(ui.view?.type==='eglise'){main.innerHTML=vEglise();modal();hydrate();return}
 if(ui.view?.type==='mv'||ui.view?.type==='mesdons'){main.innerHTML=vMemView(ui.view.k);modal();hydrate();return}
 if((simpleRole()||isAsst())&&ui.tab==='moi'&&!ui.view){main.innerHTML=vMoi();header('Moi','Mon compte et mes réglages');modal();hydrate();return}
 if(simpleRole()){if(!['jour','sermons','bible','carnet','eglise'].includes(ui.tab))ui.tab='jour';if(!(inPerso()&&ui.tab==='jour'&&['mod','mods'].includes(ui.view?.type)))ui.view=null;
  if(inPerso()&&ui.tab==='jour'){main.innerHTML=withFirst(vPerso());modal();micSetup();hydrate();return}
  if(isAdm()){main.innerHTML=ui.tab==='bible'?vBible():ui.tab==='eglise'?vEglise():vAdmHome();modal();hydrate();return}
  if(isGen()){main.innerHTML=withFirst(ui.tab==='bible'?vBible():vGen());modal();micSetup();hydrate();return}
  if(isEco()||isAcc()||isComm()){main.innerHTML=withFirst(ui.tab==='bible'?vBible():ui.tab==='jour'?(isEco()?vEcodim():isAcc()?vAccueil():vComm()):(isEco()?vKids():isAcc()?vVisitors():vCommAnn()))}else{if(ui.tab==='carnet')ui.tab='jour';main.innerHTML=withFirst(ui.tab==='eglise'&&isMem()?vEglise():ui.tab==='jour'?(isTres()?vTres():isChant()?vChant():vMembre()):ui.tab==='sermons'?(isTres()?vTresOps():isChant()?vRepert():vMemSermons()):vBible())}modal();micSetup();hydrate();return}
 if(ui.view?.type==='sermon'&&sermon(ui.view.id))h=vSermon(sermon(ui.view.id));
 else if(ui.view?.type==='person'&&person(ui.view.id))h=vPerson(person(ui.view.id));
 else if(['mod','mods'].includes(ui.view?.type)){ui.tab='jour';h=vJour()}
 else if(ui.view?.type==='appel'){h=vAppel()}
 else if(ui.view?.type==='eq'&&!isAsst()){ui.tab='equipe';h=vEqView()}
 else if(ui.view?.type==='group'&&(S.groups||[]).find(g=>g.id===ui.view.id)){h=vGroup()}
 else if(ui.view?.type==='note'&&S.notes.find(n=>n.id===ui.view.id))h=vNote(S.notes.find(n=>n.id===ui.view.id));
 else {ui.view=null;h=ui.tab==='jour'?vJour():ui.tab==='sermons'?vSermons():ui.tab==='bible'?vBible():ui.tab==='carnet'?vCarnet():vEquipe()}
 main.innerHTML=withFirst(h);modal();micSetup();hydrate()}
const snap=()=>({tab:ui.tab,view:ui.view?{...ui.view}:null,stab:ui.stab,folder:ui.folder,bq:ui.q.bible,minT:ui.minT,minB:ui.minB,nw:ui.nw,msK:ui.msK,msV:ui.msV,y:scrollY});
function pushNav(){ui.fwd=[];const a=snap(),t=ui.stack[ui.stack.length-1];if(t&&JSON.stringify({...t,y:0})===JSON.stringify({...a,y:0}))return;ui.stack.push(a);if(ui.stack.length>40)ui.stack.shift();ui.hdepth=ui.stack.length;try{location.hash='v'+ui.hdepth}catch(e){}}
function popNav(fw){ui.popSeq=(ui.popSeq||0)+1;const t=ui.stack.pop();if(fw&&t)(ui.fwd||(ui.fwd=[])).push(snap());ui.hdepth=ui.stack.length;if(!t){ui.view=null;ui.q.bible='';return 0}ui.tab=t.tab;ui.view=t.view;ui.stab=t.stab;ui.folder=t.folder;ui.q.bible=t.bq;['minT','minB','nw','msK','msV'].forEach(k=>{ui[k]=t[k]});return t.y}
const LOGO_SVG=`<svg id="lgSvg" viewBox="0 0 64 64" style="width:min(60vw,220px);height:auto;display:block;margin:4px auto 10px" role="img" aria-label="Logo animé : la houlette ramène la brebis dans le cercle doré"><defs><filter id="lgNeon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="lgIn" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F6D97A" stop-opacity=".22"/><stop offset=".75" stop-color="#C9A227" stop-opacity=".08"/><stop offset="1" stop-color="#C9A227" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" rx="14" fill="#1A3A5C"/><circle id="lgIns" cx="32" cy="32" r="25.3" fill="url(#lgIn)" opacity="0"/><circle id="lgRing" cx="32" cy="32" r="26" fill="none" stroke="#C9A227" stroke-width="1.4" opacity=".75"/><g id="lgCrook"><path id="lgPath" d="M37 47V23a8 8 0 0 0-16 0v2.6" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/></g><circle id="lgSheep" cx="21" cy="30" r="2.7" fill="#C9A227"/><g id="lgNeonL" opacity="0" filter="url(#lgNeon)"><circle cx="32" cy="32" r="26" fill="none" stroke="#FFE38A" stroke-width="1.4"/><circle cx="32" cy="32" r="26" fill="none" stroke="#FFFBEA" stroke-width=".5"/><path d="M37 47V23a8 8 0 0 0-16 0v2.6" fill="none" stroke="#FFF7DC" stroke-width="3.6" stroke-linecap="round"/><circle cx="21" cy="30" r="2.7" fill="#FFE38A"/><circle cx="21" cy="30" r="1.3" fill="#FFFBEA"/></g></svg>`;
let lgRaf=0,lgAc=null;
function lgTone(ac,out,f,t,dur,vol,type){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0006,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05)}
function lgBell(ac,out,f,t,vol,dur){[[1,1],[2,.45],[2.76,.3],[5.4,.12],[.5,.25]].forEach(([r,v])=>lgTone(ac,out,f*r,t,dur*(r>2?.45:1),vol*v))}
function lgSon(ac,out,t,vol,f){[[1,1,.55],[1.53,.6,.4],[2.31,.45,.3],[3.08,.3,.22],[4.17,.18,.15]].forEach(([r,v,d])=>lgTone(ac,out,f*r,t,d,vol*v,r===1?'triangle':'sine'));const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*.03,ac.sampleRate),dt=b.getChannelData(0);for(let i=0;i<dt.length;i++)dt[i]=(Math.random()*2-1)*Math.pow(1-i/dt.length,3);const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*2.4;bp.Q.value=3;const g=ac.createGain();g.gain.value=vol*.9;n.buffer=b;n.connect(bp);bp.connect(g);g.connect(out);n.start(t)}
function lgCtx(){lgAc=lgAc||new (window.AudioContext||window.webkitAudioContext)();if(lgAc.state==='suspended')lgAc.resume();return lgAc}
function lgWalk(){try{const ac=lgCtx(),m=ac.createGain();m.gain.value=.25;m.connect(ac.destination);const t0=ac.currentTime;[[0,.5,820],[.3,.35,812],[.62,.42,826]].forEach(([d,v,f])=>lgSon(ac,m,t0+d,v,f))}catch(e){}}
function lgChime(){try{const ac=lgCtx(),t0=ac.currentTime,m=ac.createGain();m.gain.value=.22;m.connect(ac.destination);lgSon(ac,m,t0,.45,820);const t1=t0+.05,lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;lp.connect(m);[261.6,329.6,392,523.3].forEach(f=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t1);g.gain.linearRampToValueAtTime(.16,t1+.28);g.gain.exponentialRampToValueAtTime(.0006,t1+2.1);o.connect(g);g.connect(lp);o.start(t1);o.stop(t1+2.2)});lgBell(ac,m,784,t1+.05,.32,1.6);lgBell(ac,m,1046.5,t1+.32,.4,2.2)}catch(e){}}
function logoPlayAnim(sound){
  const $=id=>document.getElementById(id);if(!$('lgSvg'))return;
  const crook=$('lgCrook'),path=$('lgPath'),sheep=$('lgSheep'),ring=$('lgRing'),ins=$('lgIns'),neon=$('lgNeonL');
  const B=[37,47],S0=[21,30],ANG=-45;
  const rot=(p,a)=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r),x=p[0]-B[0],y=p[1]-B[1];return[B[0]+x*c-y*s,B[1]+x*s+y*c]};
  const ESC=rot(S0,ANG),cl=v=>Math.max(0,Math.min(1,v)),sg=(t,a,b)=>cl((t-a)/(b-a)),io=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,mx=(a,b,k)=>a+(b-a)*k;
  const W=[255,255,255],R=[163,18,40],col=k=>'rgb('+W.map((w,i)=>Math.round(mx(w,R[i],k))).join(',')+')';
  let st=performance.now(),ch=false,wk=false;cancelAnimationFrame(lgRaf);
  const fr=now=>{if(!$('lgSvg'))return;const t=now-st;let sp=S0.slice(),a=0,red=0;
    if(t<1000){const w=sg(t,400,1000);sp=[S0[0]+Math.sin(t/38)*.7*w,S0[1]+Math.cos(t/51)*.4*w]}
    else if(t<1700){const k=Math.pow(sg(t,1000,1700),2);sp=[mx(S0[0],ESC[0],k),mx(S0[1],ESC[1],k)-Math.abs(Math.sin(k*Math.PI*3))*1.4]}
    else if(t<2450)sp=ESC.slice();
    const sh=sg(t,1650,1700)*(1-sg(t,1700,2050));ring.setAttribute('r',(26+Math.sin(t/22)*.5*sh).toFixed(2));
    if(t>=1700&&t<2450){a=ANG*io(sg(t,1700,2300));red=sg(t,1700,2000);if(t>2300)a=ANG+Math.sin(sg(t,2300,2450)*Math.PI)*2.5}
    if(t>=2450){const k=io(sg(t,2450,3300));a=mx(ANG,0,k);sp=rot(S0,a);red=1-sg(t,2900,3400)}
    crook.setAttribute('transform',`rotate(${a.toFixed(2)} ${B[0]} ${B[1]})`);path.setAttribute('stroke',col(red));
    sheep.setAttribute('cx',sp[0].toFixed(2));sheep.setAttribute('cy',sp[1].toFixed(2));
    if(t>=2450&&!wk){wk=true;if(sound)lgWalk()}
    if(t>=3300&&!ch){ch=true;if(sound)lgChime()}
    let g=0;if(t>=3300){if(t<3360)g=.55;else if(t<3430)g=.12;else if(t<3520)g=sg(t,3430,3520);else if(t<3900)g=1;else g=1-io(sg(t,3900,4600))}
    neon.setAttribute('opacity',g.toFixed(3));ins.setAttribute('opacity',(g*g).toFixed(3));
    if(t<4650)lgRaf=requestAnimationFrame(fr)};
  lgRaf=requestAnimationFrame(fr);
}
const NAV=['netGo','disc','planning','plOpen','prog','evOpen','memGo','eglise','eqGo','nomOpen','deptOpen','nomOk','appelGo','openGroup','openMod','modsAll','modPlan','cal','calGo','settings','search','cond','condGo2','openSermon','openPerson','openNote','goRef','goFolder','newSermon','newNote','savePerson','stab','openRdvPerson'];
function go(tab){ui.stack=[];ui.hdepth=0;ui.tab=tab;ui.view=null;try{history.replaceState(null,'','#'+tab)}catch(e){}render();scrollTo(0,0)}

/* ---------- saisie ---------- */
function setField(el){const [kind,a,b]=el.dataset.f.split(':');const v=el.type==='checkbox'?el.checked:el.value;
 if(kind==='day')day()[a]=v;
 else if(kind==='sun')S.sundays[a][b]=v;
 else if(kind==='mod'){S.moder[a]=v}
 else if(kind==='slnote'){(S.slotNotes=S.slotNotes||{})[a]=v}
 else if(kind==='ev'){const e=S.progs.find(x=>x.id===a);if(e){e[b]=v;pubEvents()}}
 else if(kind==='bud'){const B=budOf(a);const x=B&&B.subs.find(y=>y.k===b);if(x){x.b=+String(v).replace(',','.')||0;delete dptS(a).alloc}}
 else if(kind==='legal'){(S.legal||(S.legal={}))[a]=v;if(a==='type'){render();return save()}}
 else if(kind==='give'){const G=S.give||(S.give={prov:'Stripe',funds:[]});if(a==='funds')G.funds=v.split(',').map(x=>x.trim()).filter(Boolean);else G[a]=v}
 else if(kind==='less'){const [d,g]=a.split('|');((S.lessons[d]||(S.lessons[d]={}))[g]||(S.lessons[d][g]={}))[b]=v}
 else if(kind==='mon'){const [d,g]=a.split('|');(S.monitPlan[d]||(S.monitPlan[d]={}))[g]=v}
 else if(kind==='accp'){(S.accPlan[a]||(S.accPlan[a]={}))[b]=v;setTimeout(render,0)}
 else if(kind==='att'){(S.attendance[a]||(S.attendance[a]={}))[b]=Math.max(0,+v||0)}
 else if(kind==='ann'){const x=S.annonces.find(y=>y.id===a);if(x)x[b]=v}
 else if(kind==='cnd'){for(const k in S.conducteurs){const x=S.conducteurs[k].find(y=>y.id===a);if(x){x[b]=b==='dur'?Math.max(0,+v||0):v;break}}}
 else if(kind==='prof'){S.profile[a]=v;if(['titre','prenom','nom'].includes(a))S.profile.pasteur=fullName()||'Pasteur';if(a==='salut')render();if(a==='nightFrom'||a==='nightTo'){applyTheme();render()}if(a==='help')render()}
 else if(kind==='ser'){const s=sermon(a);if(b==='tags')s.tags=v.split(',').map(x=>x.trim()).filter(Boolean);else if(b==='ames')s.ames=+v||0;else s[b]=v;if(b==='refs')document.getElementById('refsOut').innerHTML=refsBlock(v,a);if(b==='title'){const h=document.querySelector('.top h1');if(h)h.textContent=v||'Nouveau sermon'}}
 else if(kind==='share')sermon(a).share[b]=v;
 else if(kind==='per'){const p=person(a);p[b]=v;if(b==='naissance'&&v)p.birthday=v.slice(5);if(b==='mariage'){p.moments=(p.moments||[]).filter(m=>m.type!=='Mariage');if(v)p.moments.push({type:'Mariage',date:v,label:'Mariage'})}}
 else if(kind==='budget'){S.fin.budget[a]=+String(v).replace(',','.')||0;setTimeout(render,0)}
 else if(kind==='mis'){const x=(S.missions||[]).find(y=>y.id===a);if(x)x[b]=v}
 else if(kind==='nom'){const n=(S.noms||[]).find(x=>x.id===a);if(n)n[b]=v}
 else if(kind==='nomd'){const n=(S.noms||[]).find(x=>x.id===a);if(n&&v)n.steps[+b].date=v}
 else if(kind==='note'){const n=S.notes.find(x=>x.id===a);if(n){n[b]=v;n.updated=today();if(b==='title'){const h=document.querySelector('.top h1');if(h)h.textContent=v||'Nouvelle note'}}}
 else if(kind==='rdv'){const r=S.rdv.find(x=>x.id===a);if(r)r[b]=v}
 save()}
document.addEventListener('input',e=>{const el=e.target;if(el.id==='bdm'&&ui.modal){ui.modal.msg=el.value;const t=bCard(ui.modal);const pv=document.getElementById('bdp');if(pv)pv.textContent=t;const g=document.getElementById('bdgo');if(g)g.href=g.href.split('?')[0]+'?text='+encodeURIComponent(t);return}if(el.id==='faqq'){ui.modal.q=el.value;const pos=el.selectionStart;modal();const n=document.getElementById('faqq');n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}return}if(/^av[123]$/.test(el.id)){const g=document.getElementById('avGo');if(g)g.href=avisUrl()}if(el.id==='waT'){const g=document.getElementById('waGo');if(g)g.href='https://wa.me/?text='+encodeURIComponent(el.value)}if(el.dataset.f&&el.type!=='checkbox'&&el.tagName!=='SELECT')setField(el);
 if(el.dataset.q){if(el.dataset.q==='bible'&&!ui.q.bible&&el.value)pushNav();ui.q[el.dataset.q]=el.value;const pos=el.selectionStart;render();const n=document.querySelector('[data-q="'+esc(el.dataset.q)+'"]');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.a2==='cvPick'){A.cvPick();return}if(el.dataset.a2==='filter'){ui.filter=el.value;render();return}if(el.dataset.a2==='modSet'){const d=el.dataset.k;let v=el.value;if(!v)return;if(v==='__autre'){v=(prompt('Nom du modérateur')||'').trim();if(!v){render();return}}const cur=modArr(S.moder.assign[d]).length?modArr(S.moder.assign[d]):moderOf(d).names.slice();if(!cur.includes(v))cur.push(v);S.moder.assign[d]=cur;jlog('Culte','Modération du '+fmtS(d)+' : '+cur.join(', '));save();render();return}if(el.dataset.f&&(el.type==='checkbox'||el.tagName==='SELECT'||el.type==='date'||el.dataset.f==='day:verse')){setField(el);if(el.dataset.f==='day:verse')/* plus tard : redessiner tout de suite ferait perdre l'appui qui vient de quitter le champ */setTimeout(()=>{const x=document.activeElement;if(el.isConnected&&(x===el||!/INPUT|TEXTAREA/.test(x.tagName)))render()},250);else if(el.dataset.f.startsWith('per:')||(el.dataset.f.startsWith('note:')&&el.tagName==='SELECT')||el.dataset.f.startsWith('rdv:')||el.dataset.f.includes(':preached')||el.dataset.f.includes(':date'))render()}});
async function shrink(file){if(file.type==='image/gif'||file.type==='image/svg+xml')return file;try{const bm=await createImageBitmap(file);const k=Math.min(1,1600/Math.max(bm.width,bm.height));if(k===1&&file.size<1.5e6)return file;const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(b=>r(b||file),'image/jpeg',0.85))}catch(e){return file}}
document.addEventListener('change',async e=>{const el=e.target;if(el.dataset&&(el.dataset.evimg||el.dataset.spimg)&&el.files&&el.files[0]){const b=await shrink(el.files[0]);const id='img-'+uid();try{await imgPut(id,b)}catch(x){toast('Image non enregistrée');return}if(el.dataset.evimg){S.progs.find(x=>x.id===el.dataset.evimg).img=id}else{const [ev,sp]=el.dataset.spimg.split(':');S.progs.find(x=>x.id===ev).speakers.find(x=>x.id===sp).img=id}save();render();return}if(el.dataset&&el.dataset.inv!==undefined&&el.files&&el.files[0]){const b=await shrink(el.files[0]);const id='img-'+uid();try{await imgPut(id,b)}catch(x){}ui.modal={type:'inv',img:id,dept:el.dataset.inv||'chant'};modal();hydrate();return}if(!el.dataset||!el.dataset.up)return;const n=S.notes.find(x=>x.id===el.dataset.up)||S.sermons.find(x=>x.id===el.dataset.up);if(!n)return;n.imgs=n.imgs||[];let added=0,refused=0;
 for(const f of [...el.files]){if(!f.type.startsWith('image/')){refused++;continue}if(f.type==='image/gif'&&f.size>4e6){toast('GIF trop lourd (4 Mo maximum)');continue}
  const b=await shrink(f);const id='img-'+uid();try{await imgPut(id,b);n.imgs.push(id);added++}catch(x){toast("Impossible d'enregistrer l'image dans ce navigateur")}}
 if(refused)toast('Les vidéos ne sont pas encore prises en charge');else if(added)toast(added>1?added+' images ajoutées':'Image ajoutée');n.updated=today();save();render()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.modal){ui.modal=null;modal()}
 if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!e.target.dataset.f&&!e.target.dataset.q){const b=e.target.closest('.row2')?.querySelector('button[data-a]');if(b){e.preventDefault();b.click()}}});
const val=id=>{const m=document.getElementById('modal');const x=(m&&m.querySelector('[id="'+id+'"]'))||document.getElementById(id);return (x?.value||'').trim()};
let pending=null;
const A={
 declFid:el=>{const p=person(el.dataset.id);pending=()=>{p.appart='fidele';if(p.etape==='Visiteur')p.etape='Membre régulier';(p.parcours=p.parcours||[]).push({date:T(),text:'Déclaré(e) fidèle de '+S.profile.eglise});jlog('Carnet',p.name+' déclaré(e) fidèle')};ui.modal={type:'confirm',title:'Déclarer '+p.name+' fidèle ?',text:'La personne passe d’« ami(e) en découverte » à « fidèle ». C’est noté dans son parcours, avec la date. Le suivi continue comme avant.',ok:'Déclarer fidèle'};modal()},
 dashNet:el=>{ui.dashNet=el.dataset.k==='1';render()},
 visDone:el=>{const p=person(el.dataset.id);const k=el.dataset.k;p.log.push({date:T(),kind:k,by:ui.role,note:p.rnote||''});p.lastContact=T();p.rappel=addD(T(),7);jlog('Contact',k+' avec '+p.name+' (nouveau venu)');save();render();toast(k+' noté. Prochain rappel le '+fmtS(p.rappel))},
 joinOk:el=>{const x=S.joinReqs.find(y=>y.id===el.dataset.id);x.done='validée';joinAnswer(x,1);try{realAccept(x)}catch(e){}jlog('Accès','Demande validée : '+x.name+' ('+x.role+')');save();render();toast('Accès validé pour '+x.name)},
 joinNo:el=>{const x=S.joinReqs.find(y=>y.id===el.dataset.id);x.done='refusée';joinAnswer(x,0);jlog('Accès','Demande refusée : '+x.name+' ('+x.role+')');save();render();toast('Demande refusée. Elle reste dans le journal.')},
 finCsv:()=>{const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"';const rows=[['Date','Type','Catégorie','Libellé','Montant','Saisi par','Témoin','Statut','Motif']].concat([...S.fin.entries].sort((a,b)=>a.date.localeCompare(b.date)).map(e=>[e.date,e.type==='recette'?'Recette':'Dépense',e.cat,e.label,String(e.type==='recette'?e.amount:-e.amount).replace('.',','),e.by,e.witness,e.status,e.motif]));const csv='\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='finances-'+T()+'.csv';document.body.appendChild(a);a.click();a.remove();jlog('Trésorerie','Export Excel');toast('Fichier téléchargé : ouvrez-le avec Excel')},
 loginAcc:()=>{const pr=val('lg_p');if(!pr){formErr('Écrivez votre prénom','lg_p');return}const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let n='BM-';for(let i=0;i<6;i++)n+=c[Math.floor(Math.random()*c.length)];const rs=[...document.querySelectorAll('.lgr:checked')].map(x=>x.value);const other=val('lg_o');if(!rs.length&&!other){formErr('Choisissez au moins une case : votre place dans l’église (par exemple « Fidèle »)','.lgr');return}if(!document.getElementById('lg_rg')?.checked){formErr('Cochez « J’accepte » : sans cet accord, l’église ne peut pas garder votre nom ni vous relier à elle','lg_rg');return}if(document.getElementById('lg_mn')?.checked&&!document.getElementById('lg_pa')?.checked){formErr('Moins de 15 ans : il faut l’accord d’un parent. Montrez-lui cet écran, puis cochez cette case.','lg_pa');return}const _minor=!!document.getElementById('lg_mn')?.checked;const ap=(document.querySelector('.lga:checked')||{}).value||'';if(isMem()&&!S.profile.membre)S.profile.membre=(ap?ap+' ':'')+pr;const _em=(val('lg_em')||'').trim().toLowerCase(),_pw=(document.getElementById('lg_pw')||{}).value||'';if(REALOK()&&!_em){formErr('Écrivez votre adresse e-mail : c’est elle qui vous relie à votre église','lg_em');return}if(_em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(_em)){formErr('Adresse e-mail incomplète (exemple : prenom.nom@gmail.com)','lg_em');return}if(REALOK()&&!_pw){formErr('Choisissez un mot de passe (6 caractères au moins)','lg_pw');return}if(_em&&_pw.length<6){formErr('Mot de passe trop court : 6 caractères au moins','lg_pw');return}formClr();S.account={minor:_minor,titre:val('lg_t')||'',prenom:pr,nom:val('lg_n'),roles:rs,other,appel:(document.querySelector('.lga:checked')||{}).value||'',role:rs[rs.length-1]||'autre',code:val('lg_c').toUpperCase(),num:n,status:'en attente',at:T()};save();if(REALOK()){realGo(_em,_pw);return}ui.modal.i=2;modal();joinSend(_em,_pw)},
 loginN:()=>{const m=ui.modal;m.i=m.i||0;if(m.i===0){m.i=1;modal();scrollTo(0,0)}else if(m.i<4){m.i++;modal()}else{S.loginDone=1;save();ui.modal=null;modal();maybeTour()}},
 firstOk:()=>{S.firstSeen=T();save();render()},
 firstFreq:el=>{S.profile.firstFreq=el.dataset.k;if(el.dataset.k!=='jamais')S.firstSeen='';save();render();toast('C’est noté')},
 dashPray:()=>{S.actions.unshift({id:uid(),title:'Prier pour l’église à partir de la vue d’ensemble',prio:'Important',done:false});save();toast('Ajouté à vos actions de la journée')},
 misNew:el=>{const pr=ui.modal&&ui.modal.type==='teamMsg'?ui.modal:null;ui.modal={type:'misNew',d:el.dataset.k||T(),to:el.dataset.id?[{pid:el.dataset.id,name:(person(el.dataset.id)||{}).name}]:[],about:el.dataset.about||''};modal()},
 misKeep:()=>{const m=ui.modal;m.d=val('mi_d')||m.d;m.h=val('mi_h');m.about=val('mi_a');m.t=val('mi_t');m.n=val('mi_n')},
 misAddTo:()=>{A.misKeep();const p=person(val('mi_p'));if(!p){toast('Choisissez une personne');return}ui.modal.to.push({pid:p.id,name:p.name});modal()},
 misRm:el=>{A.misKeep();ui.modal.to.splice(+el.dataset.k,1);modal()},
 misOk:()=>{A.misKeep();const m=ui.modal;const p=person(val('mi_p'));if(p&&!m.to.some(t=>t.pid===p.id))m.to.push({pid:p.id,name:p.name});if(!m.to.length){toast('À qui confiez-vous la mission ?');return}const ab=m.about?person(m.about):null;
  const x={id:'m'+uid(),date:m.d,time:m.h||'',to:m.to,about:m.about||'',title:m.t||(ab?'Prendre des nouvelles de '+ab.name:'Mission'),note:m.n||'',status:'prévue',created:T(),ret:{}};x.msg=misMsg(x);(S.missions=S.missions||[]).push(x);
  jlog('Mission','Confiée à '+x.to.map(t=>t.name).join(', ')+' : '+x.title+' ('+fmtS(x.date)+')');save();ui.modal={type:'misView',id:x.id};render();toast('Mission ajoutée au calendrier du '+fmtS(x.date))},
 misOpen:el=>{ui.modal={type:'misView',id:el.dataset.id};modal()},
 misSent:el=>{const x=S.missions.find(y=>y.id===el.dataset.id);x.sent=T();save();setTimeout(()=>{modal();render()},0)},
 misDone:el=>{const x=S.missions.find(y=>y.id===el.dataset.id);x.status='faite';x.doneAt=T();x.retour=val('mi_r');const ab=x.about?person(x.about):null;if(ab){ab.log.push({date:T(),kind:'Mission',by:ui.role,note:x.to.map(t=>t.name).join(', ')+' : '+x.title+(x.retour?' — '+x.retour:'')});ab.lastContact=T()}jlog('Mission','Faite : '+x.title);ui.modal=null;save();render();toast(ab?'Mission faite, notée dans la fiche de '+first(ab.name):'Mission faite')},
 misDel:el=>{S.missions=S.missions.filter(y=>y.id!==el.dataset.id);ui.modal=null;save();render();toast('Mission supprimée')},
 teamMsg:el=>{const k=el.dataset.k;const list=simpleRole()&&(!k||k===ui.role)?teamList(ui.role).map(t=>({name:t.name,poste:t.poste})):[...holders(k,'resp'),...holders(k,'adj'),...holders(k,'equipe')].map(p=>({name:p.name,pid:p.id,phone:p.phone,poste:(actC(p).find(c=>c.dept===k)||{}).poste||''}));ui.modal={type:'teamMsg',k,list,title:deptLbl(simpleRole()?ui.role:k)+' · '+list.length+' personne(s)'};modal()},
 tmGroup:()=>{const t=val('tm_t');if(!t){toast('Écrivez le message');return}window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');jlog('Équipe','Message à l’équipe '+deptLbl(simpleRole()?ui.role:ui.modal.k))},
 tmOne:el=>{const t=val('tm_t');if(!t){toast('Écrivez le message');return}const x=ui.modal.list[+el.dataset.k];const ph=x.phone||(S.people.find(p=>norm(p.name)===norm(x.name))||{}).phone||'';window.open('https://wa.me/'+waN(ph)+'?text='+encodeURIComponent('Bonjour '+first(x.name)+', '+t),'_blank')},
 tmMission:()=>{const m=ui.modal;ui.modal={type:'misNew',d:T(),to:m.list.filter(x=>x.pid).map(x=>({pid:x.pid,name:x.name})),t:val('tm_t')};modal()},
 annEdit:el=>{ui.modal={type:'annEdit',id:el.dataset.id};modal()},
 annEditOk:el=>{const a=S.annonces.find(x=>x.id===el.dataset.id);const t=val('ae_t'),d=val('ae_d');if(!t)return;if(t!==a.text||d!==(a.day||'')){(a.hist=a.hist||[]).push({at:T(),text:a.text,day:a.day});a.text=t;a.day=d;a.edited=T();jlog('Annonce','Corrigée : '+t.slice(0,50))}ui.modal=null;save();render();toast('Annonce corrigée')},
 handleM:el=>{ui.modal={type:'handleM',k:el.dataset.k,s:el.dataset.s,id:el.dataset.id};modal()},
 howPick:el=>{const n=val('hn');ui.modal.how=el.dataset.k;modal();const t=document.getElementById('hn');if(t)t.value=n},
 handleOk:()=>{const m=ui.modal;const x=m.k==='r'?sermon(m.s).responses.find(y=>y.id===m.id):S.reqs.find(y=>y.id===m.id);if(!m.how)return;const note=val('hn');x.handled={how:m.how,note,date:T(),by:ui.role==='assistant'?S.profile.assistant:S.profile.pasteur};
  const p=x.name?S.people.find(y=>norm(y.name)===norm(x.name)):null;if(p){const kind=m.how==='Prié avec la personne'?'Prière':m.how.startsWith('Confié')?'Délégation':m.how==='Rencontre à l’église'?'Rencontre à l’église':m.how;p.log.push({date:T(),kind,by:ui.role,note:note||((x.msg||x.text||'').slice(0,80))});if(['Appel','Visite','Rencontre à l’église','Message'].includes(m.how))p.lastContact=T();if(m.how.startsWith('Confié'))S.tasks.push({id:uid(),personId:p.id,title:'Répondre à la demande : '+(x.msg||x.text||'').slice(0,60),note,to:'assistant',created:T(),status:'todo',retour:''})}
  jlog('Demande','Traitée ('+m.how+') : '+(x.name||'anonyme'));ui.modal=null;save();render();toast(p?'Traité, et noté dans la fiche de '+first(p.name):'Marqué comme traité')},
 reqNew:()=>{ui.modal={type:'reqNew',t:'priere'};modal()},
 reqT:el=>{const v=val('rq_t');ui.modal.t=el.dataset.k;modal();const t=document.getElementById('rq_t');if(t)t.value=v},
 reqSend:()=>{const t=val('rq_t');if(!t){toast('Écrivez votre demande');return}const k=ui.modal.t||'priere';(S.myReqs=S.myReqs||[]).unshift({id:uid(),type:k,text:t,at:T(),pref:val('rq_p'),conf:val('rq_c'),status:'reçue'});if(k==='priere')S.myPrayers.unshift({text:t,at:T(),name:myName()});jlog('Demande',REQL(k)+(ppIn()?' gardée sur l’appareil':' envoyée'));ui.modal=null;save();render();toast(ppIn()?'Demande gardée sur cet appareil. Elle n’est pas encore envoyée à l’équipe.':'Demande envoyée. Vous verrez ici quand elle aura une réponse.')},
 eqGo:el=>{ui.view={type:'eq',k:el.dataset.k};ui.tab='equipe';render();scrollTo(0,0)},
 nomOpen:el=>{ui.modal=null;ui.view={type:'eq',k:'nom',id:el.dataset.id};ui.tab='equipe';render();scrollTo(0,0)},
 deptOpen:el=>{ui.view={type:'eq',k:'dept',d:el.dataset.k};ui.tab='equipe';render();scrollTo(0,0)},
 deptAdd:()=>{const l=val('dp_n');if(!l){toast('Écrivez le nom du département');return}S.depts.push({k:'d'+uid(),label:l,app:0});jlog('Organisation','Département ajouté : '+l);save();render();toast('Département ajouté')},
 nomRule:el=>{S.nomRules.team=el.dataset.k;save();render()},
 nomNew:el=>{if(!S.people.length){toast('Ajoutez d’abord des personnes au carnet');return}ui.modal={type:'nom',k:el.dataset.k||'resp',pid:el.dataset.id||'',d:el.dataset.d||''};modal()},
 nomK:el=>{const m=ui.modal;m.pid=val('nm_p')||m.pid;m.d=val('nm_d')||m.d;m.k=el.dataset.k;modal()},
 nomOk:()=>{const m=ui.modal;const k=m.k||'resp';const pid=val('nm_p');const p=person(pid);if(!p){toast('Choisissez une personne');return}const eff=val('nm_eff')||T();
  const n={id:'n'+uid(),pid,k,d:val('nm_d'),t:val('nm_t'),c:val('nm_c'),e:val('nm_e'),eff,status:'prepa',created:T(),keep:true,steps:[]};
  ['personne','ministres','eglise','reseau'].forEach(a=>{const c=document.getElementById('nm_s_'+a);if(c&&c.checked)n.steps.push({aud:a,date:val('nm_sd_'+a)||T(),done:''})});
  n.text=nomText(n);n.priv=nomPriv(n);(S.noms=S.noms||[]).unshift(n);jlog('Nomination','Préparée : '+nomWhat(n));ui.modal=null;ui.view={type:'eq',k:'nom',id:n.id};ui.tab='equipe';save();render();scrollTo(0,0);toast('Nomination préparée : rien n’est encore visible')},
 nomStep:el=>{const n=S.noms.find(x=>x.id===el.dataset.id);const s=n.steps[+el.dataset.k];s.done=T();
  if(s.aud!=='personne')S.annonces.push({id:'a'+uid(),day:'',text:n.text,from:T(),status:'publiée',aud:s.aud,by:S.profile.pasteur,nom:n.id});
  jlog('Nomination',AUDL[s.aud]+' : '+nomWhat(n));save();toast(s.aud==='personne'?'Message privé envoyé':s.aud==='ministres'?'Annoncé aux ministres et responsables (Annonces de l’église, public restreint)':s.aud==='reseau'?'Annoncé à toutes vos églises':'Annoncé à toute l’église dans Annonces de l’église');setTimeout(render,0)},
 nomAddStep:el=>{const n=S.noms.find(x=>x.id===el.dataset.id);const o=['personne','ministres','eglise','reseau'];n.steps.push({aud:el.dataset.k,date:T(),done:''});n.steps.sort((a,b)=>o.indexOf(a.aud)-o.indexOf(b.aud));save();render()},
 nomEff:el=>{const n=S.noms.find(x=>x.id===el.dataset.id);const run=()=>{applyNom(n);n.status='effective';n.effAt=T();jlog('Nomination','Effective : '+nomWhat(n));toast('Nomination effective : visible dans sa fiche et son parcours')};
  if(n.steps.some(s=>!s.done&&s.aud==='eglise')){pending=run;ui.modal={type:'confirm',title:'Rendre effective avant de l’annoncer à l’église ?',text:'La fonction s’applique tout de suite. Vous pourrez encore l’annoncer à l’église ensuite.',ok:'Rendre effective'};modal()}else{run();save();render()}},
 nomCancel:el=>{const n=S.noms.find(x=>x.id===el.dataset.id);pending=()=>{n.status='annulée';n.cancelAt=T();jlog('Nomination','Annulée : '+nomWhat(n))};ui.modal={type:'confirm',title:'Annuler cette nomination ?',text:'Elle reste visible dans les nominations passées. Les annonces déjà faites restent : retirez-les dans les Annonces de l’église si besoin.',ok:'Annuler la nomination'};modal()},
 casqEnd:el=>{const p=person(el.dataset.id);const c=p.casq[+el.dataset.k];pending=()=>{c.until=T();(p.parcours=p.parcours||[]).push({date:T(),text:'Fin : '+casqLbl(c)+' (depuis le '+fmtY(c.since)+')'});jlog('Équipe','Fin de fonction : '+p.name+', '+casqLbl(c))};ui.modal={type:'confirm',title:'Mettre fin à cette fonction ?',text:p.name+' : '+casqLbl(c)+'. Elle reste dans son parcours de service, avec les dates. Rien n’est effacé.',ok:'Mettre fin'};modal()},
 teamAdd:()=>{ui.modal={type:'teamAdd'};modal()},
 teamAddP:el=>{ui.modal={type:'teamAdd',pid:el.dataset.id||'',d:el.dataset.k||''};modal()},
 teamOk:()=>{const sr=simpleRole();const k=sr?ui.role:val('ta_d');const p=person(val('ta_p'));const name=p?p.name:val('ta_n');if(!name){toast('Choisissez ou écrivez un nom');return}const po=val('ta_po');
  if(sr){if(teamList(k).some(x=>norm(x.name)===norm(name))){toast('Déjà dans l’équipe');return}teamPush(k,name,po)}
  else if(p&&actC(p).some(c=>c.dept===k)){toast('Déjà dans ce département');return}
  if(p){p.casq=p.casq||[];p.casq.push({dept:k,niv:'equipe',poste:po,since:T(),by:sr?myName():''});(p.parcours=p.parcours||[]).push({date:T(),text:'Rejoint l’équipe '+deptLbl(k)+(po?' ('+po+')':'')})}
  if(sr)(S.moves=S.moves||[]).unshift({id:uid(),at:T(),by:myName()+' ('+roleLbl()+')',text:'a ajouté '+name+' à l’équipe '+deptLbl(k)+(po?' ('+po+')':''),pid:p?p.id:'',dept:k});
  jlog('Équipe',name+' a rejoint l’équipe '+deptLbl(k));save();ui.modal={type:'teamDone',name,phone:p?p.phone:'',dept:k};render()},
 teamRm:el=>{const name=el.dataset.k;const k=ui.role;pending=()=>{teamRmName(k,name);const p=S.people.find(x=>norm(x.name)===norm(name));if(p)(p.casq||[]).forEach(c=>{if(c.dept===k&&c.niv==='equipe'&&!c.until){c.until=T();(p.parcours=p.parcours||[]).push({date:T(),text:'A servi dans l’équipe '+deptLbl(k)+' depuis le '+fmtY(c.since)})}});(S.moves=S.moves||[]).unshift({id:uid(),at:T(),by:myName()+' ('+roleLbl()+')',text:'a retiré '+name+' de l’équipe '+deptLbl(k),dept:k});jlog('Équipe',name+' a quitté l’équipe '+deptLbl(k))};ui.modal={type:'confirm',title:'Retirer '+name+' de l’équipe ?',text:'Le pasteur en est informé. Son passage dans l’équipe reste dans son parcours de service.',ok:'Retirer'};modal()},
 mvSeen:el=>{const x=S.moves.find(y=>y.id===el.dataset.id);x.seen=1;save();render()},
 mvUndo:el=>{const x=S.moves.find(y=>y.id===el.dataset.id);const p=person(x.pid);pending=()=>{x.undone=1;if(p){p.casq=(p.casq||[]).filter(c=>!(c.dept===x.dept&&c.niv==='equipe'&&!c.until));p.parcours=(p.parcours||[]).filter(r=>!(r.date===x.at&&/^Rejoint/.test(r.text)))}jlog('Équipe','Ajout annulé par le pasteur : '+(p?p.name:''))};ui.modal={type:'confirm',title:'Annuler cet ajout ?',text:(p?p.name:'La personne')+' ne fera plus partie de l’équipe. Pensez à en parler avec le/la responsable.',ok:'Annuler l’ajout'};modal()},
 annRelay:el=>{const a=S.annonces.find(x=>x.id===el.dataset.id);a.status='publiée';a.from=T();a.relay=1;jlog('Annonce','Annonce du siège relayée');save();render();toast('Relayée à votre église')},
 annNoRelay:el=>{const a=S.annonces.find(x=>x.id===el.dataset.id);a.status='non relayée';save();render();toast('Gardée de côté')},
 tab:el=>{if(el.dataset.k==='bible'){S.bibleDays=S.bibleDays||{};S.bibleDays[T()]=1;save()}go(el.dataset.k)},
 back:()=>{if(ui.hdepth>0&&/^#v\d+$/.test(location.hash)){const q0=ui.popSeq||0;try{history.back()}catch(e){}setTimeout(()=>{if((ui.popSeq||0)===q0){ui.modal=null;const y=popNav(true);render();scrollTo(0,y||0)}},350);return}ui.modal=null;const y=popNav(true);render();scrollTo(0,y||0)},
 fwd:()=>{const f=(ui.fwd||[]).pop();if(!f)return;ui.stack.push(snap());ui.hdepth=ui.stack.length;try{location.hash='v'+ui.hdepth}catch(e){}ui.tab=f.tab;ui.view=f.view;ui.stab=f.stab;ui.folder=f.folder;ui.q.bible=f.bq;ui.modal=null;render();scrollTo(0,f.y||0)},
 mode:el=>{ui.mode=el.dataset.k;ui.wkOff=null;render()},
 wkOff:el=>{ui.wkOff=+el.dataset.k;render()},
 addRdv:()=>{const t=val('nr');if(!t){document.getElementById('nr')?.focus();return}const r={id:uid(),date:val('nrd')||T(),time:val('nrt')||'09:00',title:t,avec:val('nra'),lieu:val('nrl'),note:'',status:'prévu'};S.rdv.push(r);jlog('Rendez-vous','Ajouté : '+t+' ('+dayLbl(r.date).toLowerCase()+' à '+r.time+')');ui.open.addRdv=false;save();render();toast('Rendez-vous ajouté')},
 openRdv:el=>{ui.modal={type:'rdv',id:el.dataset.id};modal()},
 allRdv:()=>{ui.modal={type:'allRdv'};modal()},
 rdvDone:el=>{const r=S.rdv.find(x=>x.id===el.dataset.id);r.status='eu lieu';r.doneAt=T()+' '+nowHM();const p=S.people.find(x=>r.avec&&norm(x.name)===norm(r.avec));if(p){p.log.push({date:r.date,kind:'Rendez-vous',by:ui.role,note:r.title});if(!p.lastContact||p.lastContact<r.date)p.lastContact=r.date}jlog('Rendez-vous','A eu lieu : '+r.title+' ('+fmtS(r.date)+' '+r.time+')');if(ui.modal&&ui.modal.type==='rdv')ui.modal=null;save();render();toast('Noté comme ayant eu lieu')},
 cancelRdv:el=>{ui.modal={type:'cancelRdv',id:el.dataset.id};modal();document.getElementById('cr')?.focus()},
 confirmCancel:el=>{const r=S.rdv.find(x=>x.id===el.dataset.id);r.status='annulé';r.cancelReason=val('cr');r.cancelAt=T()+' '+nowHM();jlog('Annulation','Rendez-vous annulé : '+r.title+' ('+fmtS(r.date)+' '+r.time+')'+(r.cancelReason?'. Motif : '+r.cancelReason:''));ui.modal=null;save();render();toast('Rendez-vous annulé · gardé dans le journal')},
 journal:()=>{ui.modal={type:'journal'};S.jSeenN=S.jN;save();render()},
 jf:el=>{ui.modal.f=el.dataset.k;modal()},
 oubli:el=>{ui.modal={type:'oubli',id:el.dataset.id};modal()},
 fold:el=>{const k=el.dataset.k;ui.open[k]=!ui.open[k];render();if(k==='addRdv'&&ui.open[k])document.getElementById('nr')?.focus();if(k==='addAct'&&ui.open[k])document.getElementById('na')?.focus()},
 hs:el=>{const h=document.getElementById('hsO');if(h)h.scrollBy({left:(+el.dataset.k)*h.clientWidth*0.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},
 stab:el=>{ui.stab=el.dataset.k;ui.view=null;render();scrollTo(0,0)},
 goFolder:el=>{ui.folder=el.dataset.k;ui.q.notes='';render();scrollTo(0,0)},
 newFolder:()=>{ui.modal={type:'folder'};modal();document.getElementById('fname')?.focus()},
 editFolder:el=>{ui.modal={type:'folder',id:el.dataset.id};modal()},
 saveFolder:el=>{const name=val('fname');if(!name){document.getElementById('fname')?.focus();return}const par=val('fpar');if(el.dataset.id){const f=S.folders.find(x=>x.id===el.dataset.id);f.name=name;f.parent=par}else{const f={id:uid(),name,parent:par};S.folders.push(f);ui.folder=f.id;jlog('Notes','Dossier créé : '+name)}ui.modal=null;save();render()},
 delFolder:el=>{const f=S.folders.find(x=>x.id===el.dataset.id);pending=()=>{S.folders.filter(x=>x.parent===f.id).forEach(x=>x.parent=f.parent);S.notes.filter(n=>n.folder===f.id).forEach(n=>n.folder=f.parent);S.folders=S.folders.filter(x=>x.id!==f.id);ui.folder=f.parent;jlog('Notes','Dossier supprimé : '+f.name+' (contenu déplacé)')};ui.modal={type:'confirm',title:'Supprimer « '+f.name+' » ?',text:'Ses notes et sous-dossiers ne sont pas effacés : ils remontent dans le dossier au-dessus.',ok:'Supprimer le dossier'};modal()},
 newNote:el=>{const sid=el.dataset.s||'';const n={id:uid(),title:'',body:'',folder:sid?(S.folders.find(f=>f.name==='Prédications')?.id||''):ui.folder,imgs:[],sermonId:sid,created:T(),updated:T()};S.notes.push(n);save();ui.prev=sid?{type:'sermon',id:sid}:null;ui.tab='sermons';if(!sid)ui.stab='notes';ui.view={type:'note',id:n.id};render();scrollTo(0,0);document.getElementById('n_title')?.focus()},
 openNote:el=>{ui.prev=ui.view&&ui.view.type==='sermon'?ui.view:null;ui.view={type:'note',id:el.dataset.id};ui.tab='sermons';render();scrollTo(0,0)},
 delNote:el=>{const n=S.notes.find(x=>x.id===el.dataset.id);pending=()=>{n.imgs.forEach(i=>{if(i!=='demo-berger')imgDel(i)});S.notes=S.notes.filter(x=>x.id!==n.id);jlog('Notes','Note supprimée : '+(n.title||'sans titre'));popNav()};ui.modal={type:'confirm',title:'Supprimer cette note ?',text:'Le texte et les images de la note seront effacés.',ok:'Supprimer'};modal()},
 delImg:el=>{const n=S.notes.find(x=>x.id===el.dataset.id)||S.sermons.find(x=>x.id===el.dataset.id);const [id]=n.imgs.splice(+el.dataset.k,1);if(id!=='demo-berger')imgDel(id);n.updated=T();save();render()},
 viewImg:el=>{ui.modal={type:'img',id:el.dataset.id};modal()},
 settings:()=>{if(simpleRole()||isAsst()){ui.tab='moi';ui.view=null;render();scrollTo(0,0);return}ui.tab='equipe';ui.view={type:'eq',k:'reglages'};render();const r=document.getElementById('reglages');if(r)r.scrollIntoView({block:'start'});else scrollTo(0,0)},
 rerender:()=>{save();render()},
 menu:()=>{ui.modal={type:'menu'};modal()},
 txOpen:()=>{S.profile.txAsked=1;ui.modal={type:'txOpen'};modal()},
 txSet:el=>{S.profile.tx=el.dataset.k;S.profile.txAsked=1;save();applyTheme();const off=ui.modal&&ui.modal.type==='txOffer';if(off){ui.modal=null;modal();toast('C’est plus grand. Le bouton Aa en haut permet de changer.')}else{ui.modal={type:'txOpen'};modal()}render()},
 netGo:(el,e)=>{ui.dashNet=true;A.eqGo({dataset:{k:'dash'}},e)},
 logo:()=>{ui.modal={type:'logo'};modal();setTimeout(()=>logoPlayAnim(false),250)},
 logoPlay:()=>logoPlayAnim(true),
 noop:()=>{},
 search:()=>{ui.view={type:'search'};render();scrollTo(0,0);const n=document.querySelector('[data-q=glob]');if(n)n.focus()},
 cond:el=>{ui.view={type:'cond',d:(el&&el.dataset&&el.dataset.k&&/^\d{4}-/.test(el.dataset.k))?el.dataset.k:nextSunday()};render();scrollTo(0,0)},
 condGo2:el=>{ui.view={type:'cond',d:el.dataset.k};render();scrollTo(0,0)},
 condGo:el=>{ui.view={type:'cond',d:el.dataset.k};render();scrollTo(0,0)},
 cMv:el=>{const L=condFor(el.dataset.k);const i=+el.dataset.i,j=i+ +el.dataset.d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];save();render()},
 cDel:el=>{condFor(el.dataset.k).splice(+el.dataset.i,1);save();render()},
 cAdd:el=>{condFor(el.dataset.k).push({id:'c'+uid(),title:'Nouveau moment',dur:5,who:''});save();render()},
 cRecalc:()=>{save();render()},
 modPlan:()=>{ui.view={type:'modplan'};render();scrollTo(0,0)},
 modMode:el=>{S.moder.mode=el.dataset.k;save();render()},
 modPer:el=>{S.moder.per=+el.dataset.k;save();render()},
 modRm:el=>{const d=el.dataset.k;const cur=moderOf(d).names.slice();const n=cur.splice(+el.dataset.i,1)[0];S.moder.assign[d]=cur;if(!cur.length&&S.moder.mode==='manuel')delete S.moder.assign[d];jlog('Culte','Modération du '+fmtS(d)+' : '+n+' retiré(e)');save();render()},
 moderReset:el=>{delete S.moder.assign[el.dataset.k];jlog('Culte','Modération du '+fmtS(el.dataset.k)+' : selon le planning');save();render()},
 modAdd:()=>{const n=val('modNew');if(!n)return;S.moder.list.push(n);save();render()},
 modDel:el=>{S.moder.list.splice(+el.dataset.i,1);save();render()},
 modMv:el=>{const L=S.moder.list,i=+el.dataset.i,j=i-1;if(j<0)return;[L[i],L[j]]=[L[j],L[i]];save();render()},
 cEdit:()=>{ui.condEdit=!ui.condEdit;save();render()},
 printCond:el=>{const d=el.dataset.k;doPrint(`<h1>Conducteur du culte</h1><div class="m">${esc(fmtL(d))} · ${esc(S.profile.eglise)}</div><table><tr><th>Heure</th><th>Moment</th><th>Qui</th><th>Durée</th></tr>${condText(d).map(([t,x])=>`<tr><td>${t}</td><td>${esc(x.title)}</td><td>${esc(x.who||'')}</td><td>${+x.dur||0} min</td></tr>`).join('')}</table>`)},
 printSer:el=>printSermon(sermon(el.dataset.id)),
 printFin:()=>printFin(),
 annAdd:()=>{S.annonces.push({id:'a'+uid(),day:'',text:'',status:'publiée',by:myName(),byRole:roleLbl(),from:T()});save();render()},
 annProp:()=>{const t=val('pa_t');if(!t){toast('Écrivez l’annonce');return}const T2=trust();const cat=val('pa_c');const avis=document.getElementById('pa_avis')?.checked;
  const aud=val('pa_au')||'eglise';const team=aud.startsWith('dept:');const dir=val('pa_dir');const need=!team&&!dir&&(!isComm()||T2.mode==='tout'||avis||(T2.mode==='sensible'&&cat&&T2.cats.includes(cat)));
  S.annonces.push({id:'a'+uid(),day:val('pa_d'),text:t,from:val('pa_f')||T(),status:need?'en attente':'publiée',auto:!need&&!team,cat,avis:!!avis,by:myName(),byRole:roleLbl(),aud,dir});if(ui.modal&&ui.modal.type==='annPropM')ui.modal=null;if(dir){jlog('Annonces','Annonce publiée par '+myName()+' sur directive de '+dir+' : '+t.slice(0,40));save();render();toast('Publiée, sur directive de '+dir+'. Il est prévenu.');return}if(team){jlog('Annonces','Message à l’équipe '+DEPTS[aud.slice(5)]+' : '+t.slice(0,40));save();render();toast('Publié pour votre équipe seulement');return}
  jlog('Annonces',need?'Annonce proposée par '+myName()+' : à valider'+(avis?' (avis demandé)':''):'Annonce publiée en confiance par '+myName()+' : '+t.slice(0,40));save();render();toast(need?'Envoyée pour validation '+(isComm()?'à '+whoLbl():'au pasteur'):'Publiée. '+whoLbl().replace(/^./,x=>x.toUpperCase())+' est informé(e).')},
 annPropM:()=>{ui.modal={type:'annPropM'};modal()},
 pollNew:()=>{ui.modal={type:'pollNew'};modal()},
 pollSave:()=>{const q=val('po_q').trim();const o=val('po_o').split('\n').map(x=>x.trim()).filter(Boolean);if(!q){toast('Écrivez la question');return}if(o.length<2){toast('Au moins 2 réponses, une par ligne');return}pollSeed();S.polls.unshift({id:'po'+uid(),q,opts:o,votes:o.map(()=>0),my:null,aud:val('po_a')||'ministres',anon:document.getElementById('po_an').checked,until:val('po_u')||addD(T(),7),by:actorName(),at:T()});jlog('Sondage','Sondage lancé : '+q);ui.modal=null;save();render();toast('Sondage lancé')},
 pollVote:el=>{const p=S.polls.find(x=>x.id===el.dataset.id);const i=+el.dataset.k;p.votes[i]++;p.my=i;save();render();toast('Merci pour votre réponse')},
 pollUndo:el=>{const p=S.polls.find(x=>x.id===el.dataset.id);if(p.my!=null){p.votes[p.my]=Math.max(0,p.votes[p.my]-1);p.my=null}save();render()},
 pollClose:el=>{const p=S.polls.find(x=>x.id===el.dataset.id);p.until=addD(T(),-1);jlog('Sondage','Sondage clos : '+p.q);save();render()},
 annOk:el=>{const a=S.annonces.find(x=>x.id===el.dataset.id);a.status='publiée';a.validBy=S.profile.pasteur;jlog('Annonces','Annonce publiée'+(a.from&&a.from>T()?' (programmée le '+fmtS(a.from)+')':'')+' : '+a.text.slice(0,40));save();render()},
 annNo:el=>{const a=S.annonces.find(x=>x.id===el.dataset.id);a.status='refusée';jlog('Annonces','Annonce refusée : '+a.text.slice(0,40));save();render()},
 kidIn:el=>{const d=el.dataset.k,id=el.dataset.id;const A2=S.kidAtt[d]||(S.kidAtt[d]={});const x=A2[id]||(A2[id]={});x.in=!x.in;if(!x.in){delete x.out;delete x.outAt}else x.inAt=new Date().toTimeString().slice(0,5);save();render()},
 kidOut:el=>{ui.modal={type:'kidOut',id:el.dataset.id,d:el.dataset.k};modal()},
 kidOutOk:el=>{const m=ui.modal;const who=el.dataset.k;const x=S.kidAtt[m.d][m.id];x.out=who;x.outAt=new Date().toTimeString().slice(0,5);const k=S.kids.find(y=>y.id===m.id);jlog('École du dimanche',k.name+' remis(e) à '+who+' à '+x.outAt);save();ui.modal=null;modal();render()},
 kidAdd:()=>{const n=val('kd_n');if(!n){toast('Prénom requis');return}S.kids.push({id:'k'+uid(),name:n,grp:val('kd_g'),parent:val('kd_p'),phone:val('kd_t'),sante:val('kd_s'),pickup:val('kd_r').split(',').map(x=>x.trim()).filter(Boolean),birthday:'',photo:false});save();render();toast('Enfant ajouté')},
 kidOpen:el=>{ui.modal={type:'kid',id:el.dataset.id};modal()},
 incident:()=>{ui.modal={type:'incident'};modal()},
 incOk:()=>{const t=val('inc_t');if(!t){toast('Décrivez ce qui s’est passé');return}S.incidents.unshift({at:T(),time:new Date().toTimeString().slice(0,5),kid:val('inc_k'),text:t,by:myName(),parents:document.getElementById('inc_p')?.checked});jlog('École du dimanche','Incident signalé'+(val('inc_k')?' ('+val('inc_k')+')':'')+' par '+myName());save();ui.modal=null;modal();render();toast('Incident enregistré et signalé au pasteur')},
 visitAdd:()=>{ui.modal={type:'visit'};modal()},
 visitOk:()=>{const n=val('vi_n');if(!n){toast('Nom requis');return}const p={id:uid(),name:n,phone:val('vi_t'),famille:'',statut:'En croissance',etape:'Visiteur',firstVisit:T(),lastContact:'',regulier:false,birthday:'',moments:[],prayers:val('vi_p')?[{id:uid(),text:val('vi_p'),date:T(),answered:false}]:[],log:[],conf:[],resp:'pasteur',adresse:'',dispo:''};startSuivi(p,'Accueil');inboxPush({id:p.id,name:n,phone:val('vi_t'),prayer:val('vi_p'),at:T(),src:'Accueil'});S.people.push(p);S.visitors.unshift({id:p.id,name:n,at:T(),how:val('vi_h'),recontact:document.getElementById('vi_r')?.checked,prayer:val('vi_p'),by:myName()});jlog('Accueil','Nouveau venu accueilli : '+n+(document.getElementById('vi_r')?.checked?' (souhaite être recontacté)':'')+' — ajouté au carnet');save();ui.modal=null;modal();render();toast('Bienvenue enregistrée : le pasteur la retrouve dans son carnet')},
 chk:el=>{const d=el.dataset.k;const C=S.checks[d]||(S.checks[d]={});C[el.dataset.id]=!C[el.dataset.id];save();render()},
 guestAdd:()=>{const n=val('gu_n');if(!n){toast('Nom requis');return}S.guests.push({id:'g'+uid(),date:val('gu_d')||nextSunday(),name:n,title:val('gu_q'),arrive:val('gu_a'),escort:val('gu_e'),seat:val('gu_s')});save();render()},
 guestDel:el=>{S.guests=S.guests.filter(g=>g.id!==el.dataset.id);save();render()},
 annDel:el=>{S.annonces=S.annonces.filter(a=>a.id!==el.dataset.id);save();render()},
 annPrev:()=>{ui.modal={type:'annPrev'};modal()},
 avis:()=>{ui.modal={type:'avis',n:0,ctx:avisCtx(),mod:'',ty:''};modal()},
 avisN:el=>{const m=ui.modal;avisKeep();m.a1=val('av1');m.a2=val('av2');m.a3=val('av3');m.n=+el.dataset.k;modal()},
 avisSave:()=>{const m=ui.modal||{};S.avis.push({at:T(),n:m.n||0,a1:val('av1'),a2:val('av2'),a3:val('av3')});save();if(!m.sent)avisSend(avisObj(m));setTimeout(()=>{ui.modal=null;modal();toast('Merci pour votre avis !')},300)},
 tourN:()=>{const m=ui.modal;if(m.i<TOURS[ui.role].length-1){m.i++;modal()}else A.tourX()},
 tourX:()=>{S.tour[ui.role]=1;if(ui.role==='pasteur')S.profile.welcome='done';save();ui.modal=null;render()},
 clMode:el=>{const e=val('cl_e');ui.clMode=el.dataset.k;render();const x=document.getElementById('cl_e');if(x&&e)x.value=e},
 clPw:async()=>{const em=val('cl_e').trim().toLowerCase(),pw=(document.getElementById('cl_pw')||{}).value||'';if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('Adresse e-mail incomplète');return}if(pw.length<6){toast('Mot de passe : 6 caractères au moins');return}const md=ui.clMode||'login';try{toast(md==='signup'?'Création du compte…':'Connexion…');await pwAuth(md,em,pw);localStorage.setItem('bm-last-email',em);S.loginDone=1;ui.clMode='login';save();toast(md==='signup'?'Compte créé ✔ Un e-mail de confirmation vous a été envoyé.':'Vous êtes connecté(e) ✔');render();await cloudPull();await refreshChurch();render()}catch(e){toast(fbMsg(e.message))}},
 clForgot:async()=>{const em=val('cl_e').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('Écrivez d’abord votre adresse e-mail');return}try{await pwReset(em);toast('E-mail envoyé à '+em+' pour choisir un nouveau mot de passe')}catch(e){toast(fbMsg(e.message))}},
 clSend:()=>{const em=val('cl_e').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('Écrivez d’abord votre adresse e-mail');return}sendLink(em).then(()=>toast('Lien envoyé à '+em+'. Ouvrez-le sur cet appareil.')).catch(e=>toast(fbMsg(e.message)))},
 clSync:async()=>{toast('Synchronisation…');await cloudPull();await refreshChurch();render()},
 clOut:()=>{ntStop();authSet(null);ui.clMode='login';cloud.state='off';ui.church=null;toast('Déconnecté(e). Vos données restent aussi sur cet appareil.');render()},
 clClaim:async()=>{try{await churchSave([authGet().email],true);await refreshChurch();await pubEventsCloud();toast('Église activée ✔');render()}catch(e){toast('Impossible : '+e.message);await refreshChurch()}},
 clStaffAdd:async()=>{const em=val('cl_st').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return toast('Adresse e-mail incomplète');const st=[...new Set([...(ui.church.staff||[]),em])];try{await churchSave(st);await refreshChurch();toast(em+' ajouté(e) à l’équipe')}catch(e){toast('Impossible : '+e.message)}},
 clConf:()=>{ui.modal={type:'clConf'};modal()},
 clConfOk:async()=>{const r=document.querySelector('input[name=cf_u]:checked');if(!r){toast('Choisissez la personne');return}try{const g=await churchGet();if(!g||g.owner!==myUid())throw new Error('Cet espace n’est plus géré par votre compte');await churchSave(g.staff||[],false,[...new Set([...(g.staffUids||[]),myUid()])],r.value);ui.modal=null;modal();await refreshChurch();render();toast('L’espace est confié. Vous restez dans l’équipe.')}catch(e){toast('Pas confié : '+fbMsg(e.message))}},
 clStaffRm:async el=>{const st=(ui.church.staff||[]).filter(x=>x!==el.dataset.k);try{await churchSave(st);await refreshChurch()}catch(e){toast('Impossible : '+e.message)}},
 aeOk:()=>{const v=val('ae_e').trim();ui.modal=null;modal();if(window.__askEmail)window.__askEmail(v)},
 txSize:el=>{S.profile.tx=el.dataset.k;save();applyTheme();render()},
 txCycle:()=>{const o=['p','n','g','tg'];S.profile.tx=o[(o.indexOf(S.profile.tx||'n')+1)%4];save();applyTheme();ui.modal={type:'menu'};render()},
 menuGo:(el,e)=>{const k=el.dataset.k;ui.modal=null;modal();if(NAV.includes(k))pushNav();A[k](el,e)},
 prompt:el=>openPrompt(sermon(el.dataset.id)),
 proj:el=>openProj(sermon(el.dataset.id)),
 cview:el=>{ui.cview=el.dataset.k;render()},
 cal:()=>{ui.cal=ui.cal||{mode:'ma',d:T()};ui.view={type:'cal'};render();scrollTo(0,0)},
 calGo:el=>{ui.cal={mode:el.dataset.m||'ma',d:el.dataset.k};ui.view={type:'cal'};render();scrollTo(0,0)},
 calMode:el=>{ui.cal.mode=el.dataset.k;render()},
 calSel:el=>{ui.cal.d=el.dataset.k;render()},
 calToday:()=>{ui.cal.d=T();render()},
 calStep:el=>{const c=ui.cal,n=+el.dataset.k;if(c.mode==='jour')c.d=addD(c.d,n);else if(c.mode==='semaine'||c.mode==='ma')c.d=addD(c.d,7*n);else if(c.mode==='mois'){const x=pd(c.d.slice(0,8)+'01');x.setMonth(x.getMonth()+n);c.d=ds(x)}else{const x=pd(c.d.slice(0,5)+'01-01');x.setFullYear(x.getFullYear()+n);c.d=ds(x)}render()},
 calAdd:el=>{ui.modal={type:'calAdd',d:el.dataset.k};modal()},
 calSave:()=>{const ti=val('ca_t'),d=val('ca_d'),tm=val('ca_h'),k=val('ca_k'),rec=val('ca_r')||'none';if(!ti||!d){toast('Titre et date requis');return}
  if(k==='rdv'){S.rdv.push({id:uid(),date:d,time:tm||'09:00',title:ti,avec:'',lieu:'',note:'',status:'prévu'})}else S.events.push({id:'e'+Date.now(),title:ti,date:d,time:tm,kind:k,rec,owner:k==='perso'?ui.role:''});
  jlog('Calendrier','Ajouté : '+ti+' le '+fmtS(d)+(rec!=='none'&&k!=='rdv'?' ('+RECL[rec].toLowerCase()+')':''));save();ui.modal=null;modal();(ui.cal||(ui.cal={mode:'ma',d})).d=d;render();toast('Ajouté au calendrier')},
 calEv:el=>{ui.modal={type:'calEv',id:el.dataset.id,d:el.dataset.k};modal()},
 calDel:el=>{const e=S.events.find(x=>x.id===el.dataset.id);S.events=S.events.filter(x=>x.id!==e.id);jlog('Calendrier','Supprimé : '+e.title+(e.rec!=='none'?' (toute la série)':''));save();ui.modal=null;modal();render()},
 slAdd:el=>{const id=val('sl_s');if(!id){toast('Choisissez un chant');return}(S.setlists[el.dataset.k]||(S.setlists[el.dataset.k]=[])).push({songId:id,lead:val('sl_l')});save();render()},
 slQuick:el=>{(S.setlists[el.dataset.k]||(S.setlists[el.dataset.k]=[])).push({songId:el.dataset.id,lead:''});save();toast('Ajouté aux chants de dimanche')},
 slMv:el=>{const L=S.setlists[nextSunday()];const i=+el.dataset.k,j=i+ +el.dataset.d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];save();render()},
 slDel:el=>{S.setlists[nextSunday()].splice(+el.dataset.k,1);save();render()},
 pres:el=>{const m=S.team.find(x=>x.id===el.dataset.id);m.pres[el.dataset.k]=el.dataset.v==='1';save();render()},
 songAdd:()=>{const t=val('so_t');if(!t){toast('Titre requis');return}S.songs.push({id:'s'+Date.now(),title:t,key:val('so_k'),author:val('so_a'),notes:val('so_n')});save();render();toast('Chant ajouté')},
 finType:el=>{ui.ftype=el.dataset.k;render()},
 finAdd:()=>{const a=parseFloat(val('f_a').replace(',','.'));const l=val('f_l');if(!l||!(a>0)||!val('f_c')){toast('Libellé, catégorie et montant requis');return}const ty=ui.ftype||'depense';const mp=ty==='depense'&&!!ui.finMp;const vu=mp?(val('f_vu')||'').trim():'';if(mp&&!vu){toast('Écrivez le nom du témoin qui vise cette dépense');return}const st=mp?'validé':(ty==='depense'&&a>S.fin.seuil?'en attente':'validé');ui.finMp=false;S.fin.entries.push({id:'f'+Date.now(),date:T(),type:ty,cat:val('f_c'),amount:a,label:l,by:S.profile.tres||'Trésorière',witness:vu,benef:mp?'mp':'',status:st,motif:mp?'vu par '+vu+' (dépense du ministre principal)':'',dept:val('f_d')||'',sub:(()=>{const B=budOf(val('f_d'));const x=B&&B.subs.find(y=>norm(y.label).startsWith(norm(val('f_s')))&&val('f_s'));return x?x.k:''})()});jlog('Trésorerie',(ty==='depense'?'Dépense':'Recette')+' enregistrée : '+l+' '+eur(a)+(st==='en attente'?' (à valider par le pasteur)':''));save();render();toast(st==='en attente'?'Envoyée au pasteur pour validation':'Opération enregistrée')},
 finCol:el=>{const w=val('c_w');if(!w){toast('Le témoin de collecte est obligatoire');return}const d=el.dataset.k;let tot=0;[['c_off','Offrandes'],['c_dim','Dîmes'],['c_don','Dons spéciaux']].forEach(([id,c])=>{const a=parseFloat(val(id).replace(',','.'));if(a>0){tot+=a;S.fin.entries.push({id:'f'+Date.now()+c,date:d,type:'recette',cat:c,amount:a,label:'Collecte du culte',by:S.profile.tres||'Trésorière',witness:w,status:'validé',motif:''})}});if(!tot){toast('Saisissez au moins un montant');return}jlog('Trésorerie','Collecte du '+fmtS(d)+' : '+eur(tot)+', témoin '+w);save();render();toast('Collecte enregistrée')},
 finCancel:el=>{ui.modal={type:'fcancel',id:el.dataset.id};modal()},
 finCancelOk:el=>{const m=val('fcm');if(!m){toast('Le motif est obligatoire');return}const e=S.fin.entries.find(x=>x.id===el.dataset.id);e.status='annulé';e.motif=m;jlog('Trésorerie','Opération annulée : '+e.label+' '+eur(e.amount)+' — motif : '+m);save();ui.modal=null;modal();render()},
 finVal:el=>{const e=S.fin.entries.find(x=>x.id===el.dataset.id);if(e&&e.benef==='mp'&&el.dataset.k==='ok'){toast('Cette dépense vous concerne : elle est visée par un témoin, pas par vous.');return}e.status=el.dataset.k==='ok'?'validé':'annulé';if(el.dataset.k!=='ok')e.motif='refusée par le pasteur';jlog('Trésorerie',(el.dataset.k==='ok'?'Dépense validée : ':'Dépense refusée : ')+e.label+' '+eur(e.amount));save();render()},
 casq:el=>{if((el.dataset.k==='assistant')!==isAsst())A.role()},
 mread:el=>{ui.modal={type:'preview',id:el.dataset.id,rt:'touche'};modal()},
 mpray:()=>{ui.modal={type:'mpray'};modal()},
 mprSend:()=>{const t=val('mpt');if(!t.trim()){toast('Écrivez votre demande');return}S.myPrayers.unshift({text:t,at:T(),name:S.profile.membre||''});jlog('Prière','Demande de prière reçue de '+(S.profile.membre||'un membre'));save();ui.modal=null;modal();render();toast('Demande envoyée à l’équipe pastorale')},
 night:()=>{S.profile.theme=isDark()?'clair':'sombre';applyTheme();save();render();toast(isDark()?'Mode nuit':'Mode jour')},
 theme:el=>{S.profile.theme=el.dataset.k;S.profile.themeSet=1;applyTheme();save();render()},
 welcomeOk:()=>{S.profile.welcome='done';save();render();toast('Les « ? » restent là quand vous en avez besoin')},
 bday:el=>{const p=person(el.dataset.id);const tpl=S.profile.bdayTpl||'Joyeux anniversaire {prénom} !';ui.modal={type:'bday',id:p.id,what:el.dataset.k,msg:/^Anniversaire$/.test(el.dataset.k)?tpl.replace(/\{pr[ée]nom\}/gi,first(p.name)):'Bonjour '+first(p.name)+', ',sig:[S.profile.pasteur]};modal()},
 bsig:el=>{const k=el.dataset.k;const m=ui.modal;m.msg=val('bdm')||m.msg;m.sig=m.sig.includes(k)?m.sig.filter(x=>x!==k):[...m.sig,k];modal()},
 bdayCopy:()=>{navigator.clipboard?.writeText(bCard(ui.modal)).then(()=>toast('Message copié'),()=>toast('Copie refusée : sélectionnez le texte'))},
 bdaySent:el=>{const p=person(el.dataset.id);p.log.push({date:T(),kind:'Message',by:ui.role,note:ui.modal.what+' : message envoyé'+(ui.modal.sig.length>1?' (carte signée par '+ui.modal.sig.join(', ')+')':'')});p.lastContact=T();jlog('Anniversaire',ui.modal.what+' : message envoyé à '+p.name);ui.modal=null;save();setTimeout(render,300)},
 modT:el=>{const c=S.profile.collapsed||(S.profile.collapsed={});const k=el.dataset.k;const op=isCol(k);if(op&&S.profile.accord!==false)layout().forEach(x=>{if(x.k!==k&&x.k!=='verset')c[x.k]=true});c[k]=op?false:true;save();render();if(!isCol(k)){const m=document.querySelector('[data-mod="'+k+'"]');if(m)m.scrollIntoView({block:'nearest'})}},
 modAll:()=>{const o=!allOpen();const c=S.profile.collapsed={};layout().forEach(x=>c[x.k]=!o);save();render()},
 custom:()=>{ui.modal={type:'custom'};modal()},
 modOn:el=>{const L=layout();const x=L.find(y=>y.k===el.dataset.k);x.on=!x.on;S.profile[LK()]=L;save();render();toast(x.on?'Affiché dans cet espace':'Retiré de cet espace : toujours dans « Tous mes modules »')},
 modMove:el=>{const L=layout();const i=+el.dataset.k,j=i+(+el.dataset.d);if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];S.profile[LK()]=L;save();render()},
 modReset:()=>{if(layoutDef()){toast('Déjà dans l’ordre d’origine');return}S.profile[LK()]=null;save();if(ui.modal)modal();render();toast('Ordre d’origine rétabli')},
 importM:()=>{ui.modal={type:'importM'};modal()},
 importOk:()=>{const L=impParse(val('impTxt'));if(!L.length){toast('Aucune ligne reconnue');return}const e=val('impE')||'Membre régulier';let n=0;L.forEach(x=>{if(S.people.some(p=>norm(p.name)===norm(x.name)))return;S.people.push({id:uid(),name:x.name,phone:x.phone||'',famille:'',statut:'En croissance',etape:e,regulier:e!=='Visiteur',firstVisit:e==='Visiteur'?T():'',lastContact:'',birthday:x.birthday||'',moments:[],prayers:[],log:[],conf:[],resp:'pasteur',adresse:x.adresse||'',dispo:'',pres:{}});n++});jlog('Carnet',n+' personne(s) importée(s)');ui.modal=null;save();render();toast(n+' personne'+(n>1?'s':'')+' ajoutée'+(n>1?'s':'')+' au carnet')},
 inscr:()=>{ui.modal={type:'inscr'};modal()},
 inscrCopy:()=>{navigator.clipboard?.writeText(location.origin+location.pathname+'?p=membre').then(()=>toast('Lien copié'),()=>toast('Copie refusée'))},
 inscrOk:()=>{const n=val('in_n');if(!n){toast('Nom requis');return}if(!document.getElementById('in_c')?.checked){toast('L’accord est nécessaire');return}const m=val('in_b').match(/^(\d{1,2})[\/.-](\d{1,2})/);S.people.push({id:uid(),name:n,phone:val('in_t'),famille:'',statut:'En croissance',etape:'Visiteur',regulier:false,firstVisit:T(),lastContact:'',birthday:m?String(m[2]).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0'):'',moments:[],prayers:[],log:[],conf:[],resp:'pasteur',adresse:'',dispo:'',pres:{}});jlog('Carnet','Inscription reçue : '+n);ui.modal=null;save();render();toast('Fiche reçue dans le carnet')},
 appelGo:()=>{ui.view={type:'appel'};ui.tab='carnet';render();scrollTo(0,0)},
 appelD:el=>{ui.appelD=el.dataset.k;render()},
 presT:el=>{const p=person(el.dataset.id);p.pres=p.pres||{};const d=el.dataset.k;if(p.pres[d])delete p.pres[d];else p.pres[d]=true;save();render()},
 appelDone:el=>{(S.appel||(S.appel={}))[el.dataset.k]=1;jlog('Appel','Appel du '+fmtS(el.dataset.k)+' terminé');save();render();toast('Appel enregistré. Les absences comptent dans la liste de lundi.')},
 replace:el=>{const d=el.dataset.k,po=el.dataset.id;const P2=S.accPlan[d]||(S.accPlan[d]={});const used=Object.values(P2);const c=S.accTeam.find(n=>!isUnav(n,d)&&!used.includes(n));if(!c){toast('Personne de disponible');return}const old=P2[po];P2[po]=c;jlog('Accueil',po+' : '+old+' remplacé(e) par '+c);save();render();toast(c+' remplace '+old)},
 unavAdd:()=>{(S.unavail||(S.unavail=[])).push({name:val('un_n'),date:val('un_d')||T()});save();render()},
 unavDel:el=>{S.unavail=(S.unavail||[]).filter(u=>!(u.name===el.dataset.k&&u.date===el.dataset.id));save();render()},
 planAdd:()=>{const t=val('pl_t');if(!t){toast('Nom de l’activité');return}const P=S.plans[ui.role];P.items.push({id:uid(),date:val('pl_d')||T(),title:t,budget:+val('pl_b')||0});if(P.status==='validé'||P.status==='à revoir')P.status='brouillon';save();render()},
 planDel:el=>{const P=S.plans[ui.role];P.items=P.items.filter(x=>x.id!==el.dataset.id);save();render()},
 planSubmit:()=>{const P=S.plans[ui.role];P.status='soumis';P.at=T();jlog('Plans','Plan annuel '+DEPTS[ui.role]+' soumis');save();render();toast('Plan envoyé au pasteur')},
 planOk:el=>{const P=S.plans[el.dataset.k];P.status='validé';P.note=val('pn_'+el.dataset.k);jlog('Plans','Plan '+DEPTS[el.dataset.k]+' validé');save();render()},
 planNo:el=>{const P=S.plans[el.dataset.k];P.status='à revoir';P.note=val('pn_'+el.dataset.k)||'À revoir ensemble';jlog('Plans','Plan '+DEPTS[el.dataset.k]+' à revoir');save();render()},
 repSend:()=>{const t=val('rp_t');if(!t){toast('Écrivez le rapport');return}(S.reports||(S.reports=[])).unshift({id:uid(),dept:ui.role,month:T().slice(0,7),text:t,at:T(),by:myName()});jlog('Rapports','Rapport '+DEPTS[ui.role]+' envoyé');save();render();toast('Rapport envoyé au pasteur')},
 openGroup:el=>{ui.view={type:'group',id:el.dataset.id};ui.tab='equipe';render();scrollTo(0,0)},
 groupAdd:()=>{const n=val('gr_n');if(!n){toast('Nom du groupe');return}(S.groups||(S.groups=[])).push({id:uid(),name:n,resp:val('gr_r'),day:'',members:[],msgs:[]});save();render()},
 groupMsg:el=>{const t=val('gm_t');if(!t)return;const g=S.groups.find(x=>x.id===el.dataset.id);g.msgs.push({by:myName(),at:T()+' '+nowHM(),text:t});save();render()},
 groupJoin:el=>{const id=val('gp_p');if(!id)return;S.groups.find(x=>x.id===el.dataset.id).members.push(id);save();render()},
 groupRm:el=>{const g=S.groups.find(x=>x.id===el.dataset.id);g.members=g.members.filter(x=>x!==el.dataset.k);save();render()},
 give:el=>{ui.modal={type:'give',fund:el&&el.dataset?el.dataset.k:''};modal()},
 eglise:()=>{ui.view={type:'eglise'};render();scrollTo(0,0)},
 admAdd:el=>{const k=el.dataset.k,d=el.dataset.d;{const r=regOf();if(r&&!r.admOk&&!gP()&&!isFond()&&(k==='general'||k==='reseau')){toast('Administrateur provisoire : le ministre principal doit d’abord confirmer');return}}const n=val('ad_'+k+d);if(!n)return;const L=k==='pole'?polesSeed().find(x=>x.id===d).who:k==='dept'?(S.admins.dept[d]=S.admins.dept[d]||[]):(S.admins[k]=S.admins[k]||[]);if(L.some(x=>admKey(x&&x.name?x.name:x)===admKey(n))){toast('Cette personne est déjà nommée');return}L.push(n);S.adminLog.unshift({d:T(),t:n+' nommé(e) '+(k==='reseau'?'administrateur général du réseau':k==='general'?'administrateur de l’église':k==='conseil'?'au conseil général':k==='pole'?'responsable du pôle '+((polesSeed().find(x=>x.id===d)||{}).name||''):'responsable du département '+d)+' par '+meFull()});jlog('Droits',S.adminLog[0].t);save();render()},
 admRm:el=>{const k=el.dataset.k,d=el.dataset.d;const L=k==='pole'?polesSeed().find(x=>x.id===d).who:k==='dept'?S.admins.dept[d]:S.admins[k];if(k==='general'&&L.length<=1){toast('Il faut au moins un administrateur général');return}const n=L[+el.dataset.v];pending=()=>{L.splice(+el.dataset.v,1);S.adminLog.unshift({d:T(),t:'Droits révoqués : '+n+' par '+meFull()});jlog('Droits',S.adminLog[0].t)};ui.modal={type:'confirm',title:'Révoquer '+n+' ?',text:'La personne perd ces droits tout de suite. C’est noté dans l’historique des droits.',ok:'Révoquer'};modal()},
 planning:()=>{ui.view={type:'planning'};render();scrollTo(0,0);try{feedMaybe()}catch(e){}},
 pltab:el=>{ui.pltab=el.dataset.k;render()},
 plOpen:el=>{ui.pld='';ui.view={type:'plan',id:el.dataset.id};render();scrollTo(0,0)},
 plDate:el=>{ui.pld=el.dataset.k;render()},
 plPres:el=>{const pl=S.plannings.find(x=>x.id===el.dataset.id);const d=el.dataset.d;(pl.pres[d]=pl.pres[d]||{})[el.dataset.k]=pl.pres[d][el.dataset.k]===el.dataset.v?'':el.dataset.v;save();render()},
 plChk:el=>{const pl=S.plannings.find(x=>x.id===el.dataset.id);const d=el.dataset.d;(pl.done[d]=pl.done[d]||{})[el.dataset.k]=el.checked;save();render()},
 plChkAdd:el=>{const pl=S.plannings.find(x=>x.id===el.dataset.id);const v=val('pc_new');if(!v)return;pl.check.push(v);save();render()},
 plRm:el=>{const pl=S.plannings.find(x=>x.id===el.dataset.id);if(pl._sh)return;pl.postes[+el.dataset.k].who.splice(+el.dataset.v,1);save();planPush(pl);render()},
 plNew:el=>{ui.modal={type:'plNew',k:(el&&el.dataset&&el.dataset.k)||''};modal()},
 plSave:()=>{const n=val('pn_n');if(!n){toast('Nom du planning');return}const ty=val('pn_ty');const pl={id:'pl'+uid(),dept:val('pn_d'),name:n,type:ty,dow:+val('pn_w'),from:val('pn_f')||T(),until:val('pn_u'),postes:val('pn_p').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [p,w]=l.split(':');return {p:p.trim(),who:(w||'').split(',').map(x=>x.trim()).filter(Boolean)}}),discreet:val('pn_vis')==='1'?1:0,h1:val('pn_h1')||'09:00',h2:val('pn_h2')||'13:00',check:val('pn_c').split('\n').map(x=>x.trim()).filter(Boolean),done:{},pres:{}};if(ty==='ponctuel'){const a=pl.from,b=pl.until||pl.from;pl.dates=[];for(let d=a;d<=b&&pl.dates.length<60;d=addD(d,1))pl.dates.push(d)}S.plannings.push(pl);planPush(pl);jlog('Planning','Planning créé : '+n);ui.modal=null;save();ui.view={type:'plan',id:pl.id};render();toast('Planning créé')},
 slAdd:()=>{const L=slotsGet()||[];const n=+val('sl_n')||1,du=+val('sl_u')||45;let [h,mi]=val('sl_h').split(':').map(Number);for(let i=0;i<n;i++){L.push({id:'sl'+uid(),by:fullName()||headName(),date:val('sl_d'),time:pad(h)+':'+pad(mi),dur:du,lieu:val('sl_l'),taken:null});mi+=du;h+=Math.floor(mi/60);mi=mi%60}slotsSet(L);jlog('Rendez-vous',n+' créneau(x) publié(s) le '+fmtS(val('sl_d')));render();toast('Créneaux publiés pour les membres')},
 slDel:el=>{slotsSet((slotsGet()||[]).filter(x=>x.id!==el.dataset.id));render()},
 slBook:el=>{ui.modal={type:'slBook',id:el.dataset.id};modal()},
 slBookOk:()=>{const L=slotsGet()||[];const x=L.find(y=>y.id===ui.modal.id);if(!x||x.taken){toast('Ce créneau vient d’être pris');ui.modal=null;render();return}x.taken={name:meNm(),motif:val('sb_m'),at:T(),me:K};slotsSet(L);ui.modal=null;render();toast('Rendez-vous réservé avec '+x.by)},
 prog:()=>{ui.view={type:'prog'};render();scrollTo(0,0)},
 ptab:el=>{ui.ptab=el.dataset.k;render()},
 evOpen:el=>{ui.view={type:'ev',id:el.dataset.id};render();scrollTo(0,0)},
 evNew:()=>{ui.modal={type:'evNew'};modal()},
 evEdit:el=>{ui.modal={type:'evNew',id:el.dataset.id};modal()},
 evSave:()=>{const m=ui.modal;const n=val('en_n');if(!n||!val('en_d')){toast('Nom et date');return}const o={name:n,type:val('en_t'),date:val('en_d'),time:val('en_h'),end:val('en_e'),lieu:val('en_l'),desc:val('en_x'),prix:+String(val('en_p')).replace(',','.')||0,places:+val('en_q')||0,auto:document.getElementById('en_a').checked,colors:JSON.parse(val('en_c'))};let e;if(m.id){e=S.progs.find(x=>x.id===m.id);Object.assign(e,o)}else{e={id:'ev'+uid(),...o,by:meFull(),img:'',speakers:[],regs:[]};S.progs.push(e);(S.events=S.events||[]).push({id:'e'+uid(),title:n,date:o.date,time:o.time,kind:'evt',rec:'none'})}jlog('Programme',(m.id?'Événement modifié : ':'Événement créé : ')+n);pubEvents();ui.modal=null;save();ui.view={type:'ev',id:e.id};render();toast(m.id?'Modifié':'Événement créé : ajoutez vos intervenants et partagez le QR code')},
 evImgRm:el=>{const e=S.progs.find(x=>x.id===el.dataset.id);e.img='';save();render()},
 invNew:el=>{ui.modal={type:'invNew',id:el.dataset.id};modal()},
 invSend:()=>{const e=S.progs.find(x=>x.id===ui.modal.id);const nm=val('iv_n');if(!nm){toast('Nom de l’intervenant');return}const full=((val('iv_ti')?val('iv_ti')+' ':'')+nm).trim();const role=val('iv_r')||'Intervenant';e.speakers.push({id:'sp'+uid(),name:full,role,bio:val('iv_b'),img:''});(S.invOut=S.invOut||[]).unshift({id:'io'+uid(),ev:e.id,to:full,titre:val('iv_ti'),role,status:'en attente',at:T()});jlog('Programme','Invitation envoyée à '+full+' ('+role+')');pubEvents();ui.modal=null;save();render();toast('Invitation envoyée dans son espace BIGGER MINISTRY')},
 invAns:el=>{const x=S.invIn.find(y=>y.id===el.dataset.id);x.status=el.dataset.k;jlog('Programme','Invitation '+x.status+' : '+x.evName);save();render();toast(x.status==='acceptée'?'Merci ! L’organisateur est prévenu':'Réponse envoyée')},
 invAsk:el=>{ui.modal={type:'invAsk',id:el.dataset.id};modal()},
 invAskOk:()=>{const x=S.invIn.find(y=>y.id===ui.modal.id);x.q=val('ia_q');x.status='demande d’informations';ui.modal=null;save();render();toast('Question envoyée à '+x.from)},
 evReg:el=>{const e=S.progs.find(x=>x.id===el.dataset.id);ui.modal={type:'evReg',id:e.id};modal()},
 evRegOk:()=>{const e=S.progs.find(x=>x.id===ui.modal.id);const n=+val('er_q')||1;const r={id:'r'+uid(),name:meNm(),n,status:e.auto?'inscrite':'en attente',paid:!!e.prix,at:T()};e.regs.push(r);(S.myRegs=S.myRegs||[]).push({ev:e.id,id:r.id,status:r.status});if(e.prix)(S.myGifts=S.myGifts||[]).unshift({id:uid(),fund:'Inscription : '+e.name,amount:e.prix*n,method:val('er_m')||'Carte bancaire',at:T()});pubEvents();ui.modal=null;save();render();toast(e.auto?'Inscription confirmée : votre billet est prêt':'Demande envoyée')},
 regOk:el=>{const e=S.progs.find(x=>x.id===el.dataset.id);const r=e.regs.find(x=>x.id===el.dataset.k);r.status='inscrite';jlog('Programme','Inscription validée : '+r.name);pubEvents();save();render()},
 regNo:el=>{const e=S.progs.find(x=>x.id===el.dataset.id);const r=e.regs.find(x=>x.id===el.dataset.k);r.status='refusée';jlog('Programme','Inscription refusée : '+r.name);save();render()},
 inscrSend:el=>{const p=val('ri_p');if(!p){toast('Votre prénom');return}if(!document.getElementById('ri_ok').checked){toast('Merci d’accepter');return}const o={id:'w'+uid(),ev:el.dataset.id,name:(p+' '+val('ri_n')).trim(),phone:val('ri_t'),n:+val('ri_q')||1,paid:!!document.getElementById('ri_m'),at:T()};try{const L=JSON.parse(localStorage.getItem(EVREG)||'[]');L.push(o);localStorage.setItem(EVREG,JSON.stringify(L))}catch(x){}pubSend('evreg',o);ui.regDone={name:p,id:o.id};render();scrollTo(0,0)},
 budMsg:el=>{const k=el.dataset.k;const t=val('bm_'+k);if(!t)return;budOf(k).msgs.push({by:myName(),text:t,at:nowAt()});save();render();toast('Message envoyé')},
 accAdd:()=>{const n=val('acc_n');if(!n)return;S.finAcc.push(n);jlog('Trésorerie','Droit de voir les finances donné à '+n);save();render()},
 accRm:el=>{const n=S.finAcc.splice(+el.dataset.k,1)[0];jlog('Trésorerie','Droit retiré à '+n);save();render()},
 cotNew:()=>{ui.modal={type:'cotNew'};modal()},
 cotSave:()=>{const n=val('ct_n');if(!n){toast('Nom de la cotisation');return}const ty=val('ct_t');const c={id:'c'+uid(),name:n,type:ty,why:val('ct_w'),until:val('ct_u')||addD(T(),90)};if(ty==='fixe'){c.amount=+val('ct_a')||0;c.mode=+val('ct_p')>1?'progressif':'une fois';c.parts=+val('ct_p')||1;c.payers=S.people.filter(p=>appartOf(p)==='fidele').slice(0,12).map(p=>({name:p.name,paid:0}))}else{c.but=+val('ct_b')||0;c.got=0;c.gifts=0}S.cotis.push(c);jlog('Trésorerie','Nouvelle cotisation '+ty+' : '+n);ui.modal=null;save();render();toast('Cotisation créée : les fidèles la voient dans « Donner »')},
 reallocNew:el=>{ui.modal={type:'realloc',id:el.dataset.id};modal()},
 reallocOk:()=>{const c=S.cotis.find(x=>x.id===ui.modal.id);const a=+val('ra_a');if(!(a>0)){toast('Montant');return}S.realloc.unshift({date:T(),from:c.name,to:val('ra_to'),amount:a,by:myName(),why:val('ra_w')});if(c.type==='libre')c.got=Math.max(0,c.got-a);jlog('Trésorerie','Réallocation de '+eur(a)+' : '+c.name+' → '+val('ra_to'));ui.modal=null;save();render();toast('Réallocation notée, visible de tous les ayants droit')},
 invSave:()=>{const m=ui.modal;const a=parseFloat(val('iv_a').replace(',','.'));const l=val('iv_l');if(!l||!(a>0)){toast('Libellé et montant');return}const d=val('iv_d');S.fin.entries.push({id:'f'+Date.now(),date:val('iv_dt')||T(),type:'depense',cat:'Matériel',amount:a,label:l,by:myName(),witness:'',status:isTres()&&a<=S.fin.seuil?'validé':'en attente',motif:'',dept:d,sub:val('iv_s'),img:m.img});jlog('Trésorerie','Facture signalée : '+l+' '+eur(a)+' par '+myName());ui.modal=null;save();render();toast(isTres()?'Ligne créée':'Envoyée à la trésorerie pour validation')},
 memGo:el=>{const k=el.dataset.k;if(k==='give')return A.mesDons();if(k==='prog'){ui.view={type:'prog'}}else if(k==='eglise'){ui.tab='eglise';ui.view=null}else ui.view={type:'mv',k};render();scrollTo(0,0)},
 cvNew:()=>{ui.modal={type:'cvNew'};modal()},
 cvPick:()=>{const v=val('cv_s');if(!v)return;const [ref,text]=JSON.parse(v);document.getElementById('cv_r').value=ref;document.getElementById('cv_t').value=text},
 cvSave:()=>{const ref=val('cv_r'),text=val('cv_t');if(!ref||!text){toast('Passage et texte');return}const du=val('cv_d');S.cverse={ref,text,mot:val('cv_m'),by:fullName()||headName(),from:T(),until:du==='jour'?T():du==='semaine'?addD(T(),6):val('cv_u')||addD(T(),6)};jlog('Verset','Verset donné à l’église : '+ref);ui.modal=null;save();render();toast('Vos fidèles le voient en ouvrant l’application')},
 cvStop:()=>{S.cverse=null;ui.modal=null;save();render();toast('Retour au verset du jour')},
 affNext:el=>{const p=person(el.dataset.id);p.aff=Math.min(6,(p.aff??0)+1);(p.affLog=p.affLog||[]).push({d:T(),s:p.aff,by:fullName()});(p.parcours=p.parcours||[]).push({date:T(),text:'Suivi : '+AFF[p.aff]});if(p.aff===1)p.lastContact=T();if(p.aff>=5&&appartOf(p)==='decouverte'){p.appart='fidele';(p.parcours).push({date:T(),text:'Déclaré(e) fidèle'})}p.rappel=addD(T(),p.aff>=4?14:7);jlog('Suivi',p.name+' : '+AFF[p.aff]);save();render();toast(AFF[p.aff]+' · prochain rappel le '+fmtS(p.rappel))},
 ficheSend:()=>{const pn=val('qf_p');if(!pn){toast('Votre prénom');return}if(!document.getElementById('qf_ok').checked){toast('Merci d’accepter la protection de vos données');return}const o={id:'q'+uid(),name:(pn+' '+val('qf_n')).trim(),age:val('qf_a'),phone:val('qf_t'),adresse:val('qf_ad'),cherche:[...document.querySelectorAll('.qfc:checked')].map(x=>x.value),situation:val('qf_s'),objectif:val('qf_o'),prayer:val('qf_pr'),pref:val('qf_c'),at:T(),src:'QR code'};inboxPush(o);pubSend('inbox',o);ui.ficheDone=pn;render();scrollTo(0,0)},
 printQr:()=>{const w=window.open('','_blank');if(!w){toast('Autorisez les fenêtres pour imprimer');return}w.document.write('<html><body style="font-family:sans-serif;text-align:center;padding:40px"><h1>Bienvenue à '+esc(S.profile.eglise)+'</h1><p>Scannez pour faire connaissance</p>'+qrSvg(location.origin+location.pathname+'?fiche=1&e='+encodeURIComponent(S.churchCode||''),10)+'</body></html>');w.document.close();w.print()},
 newsNew:()=>{ui.modal={type:'newsNew'};modal()},
 newsEdit:el=>{ui.modal={type:'newsNew',id:el.dataset.id};modal()},
 newsSave:()=>{const m=ui.modal;const ty=val('nw_ty');const tx=val('nw_tx');if(!tx){toast('Écrivez l’annonce');return}const acc=document.getElementById('nw_ac')?.checked;if(famT(ty)&&!acc){toast('Il faut l’accord de la famille pour ce type de nouvelle');return}const fd=val('nw_fd');const ev=document.getElementById('nw_ev')?.checked;const aud=val('nw_au')||'eglise';
  if(m.id){const x=S.news.find(y=>y.id===m.id);(x.hist=x.hist||[]).push({at:nowAt(),text:x.text});Object.assign(x,{type:ty,text:tx,accord:acc,fund:fd,ev,aud,edited:nowAt()});jlog('Mon église','Nouvelle corrigée : '+ty)}
  else{(S.news=S.news||[]).unshift({id:'nw'+uid(),type:ty,at:nowAt(),by:headName(),aud,accord:acc,fund:fd,ev,text:tx,pray:0,pres:0,words:[],mine:{}});if(fd){const G=S.give||(S.give={prov:'Stripe',funds:['Dîme','Offrande']});if(!G.funds.includes(fd))G.funds.push(fd)}jlog('Mon église','Nouvelle publiée : '+ty)}
  ui.modal=null;save();render();toast('Publié dans « Mon église »')},
 newsPray:el=>{const x=S.news.find(y=>y.id===el.dataset.id);x.mine=x.mine||{};x.mine.pray=!x.mine.pray;x.pray=(x.pray||0)+(x.mine.pray?1:-1);save();render();if(x.mine.pray)toast('Merci de prier pour cela')},
 newsPres:el=>{const x=S.news.find(y=>y.id===el.dataset.id);x.mine=x.mine||{};x.mine.pres=!x.mine.pres;x.pres=(x.pres||0)+(x.mine.pres?1:-1);save();render()},
 newsWord:el=>{ui.modal={type:'newsWord',id:el.dataset.id};modal()},
 newsWordOk:()=>{const t=val('nw_w');if(!t){toast('Écrivez votre mot');return}const x=S.news.find(y=>y.id===ui.modal.id);(x.words=x.words||[]).push({by:meNm(),text:t,at:nowAt()});ui.modal=null;save();render();toast('Votre mot est publié')},
 pv:el=>{ui.pv=el.dataset.k;render()},
 preachOpen:el=>{const x=allPreach().find(y=>y.id===el.dataset.id);if(!x)return;if(x.sid&&!isMem()&&ui.role==='pasteur'){A.openSermon({dataset:{id:x.sid}});return}ui.modal={type:'preach',id:x.id};modal()},
 preachNew:()=>{ui.modal={type:'preachNew'};modal()},
 preachSave:()=>{const t=val('pn_t'),by=val('pn_b');if(!t||!by){toast('Titre et intervenant');return}(S.preach=S.preach||[]).push({id:'pr'+uid(),date:val('pn_d')||T(),culte:val('pn_c')||'Culte du dimanche',by,title:t,theme:val('pn_th'),refs:val('pn_r')});jlog('Messages','Message ajouté : '+t+' ('+by+')');ui.modal=null;save();render();toast('Message ajouté')},
 recuSee:el=>{ui.modal={type:'recu',pid:el.dataset.id};modal()},
 myRecu:()=>{ui.modal={type:'recu',me:1};modal()},
 recusSend:()=>{(S.recusDone=S.recusDone||{})[T().slice(0,4)]=T();jlog('Trésorerie','Reçus fiscaux '+T().slice(0,4)+' envoyés');save();render();toast('Reçus envoyés par e-mail (simulé)')},
 myData:()=>{ui.modal={type:'myData'};modal()},
 myDataExp:()=>{const blob=new Blob([JSON.stringify({profil:S.profile,compte:S.account||null,demandes:S.myReqs||[],dons:S.myGifts||[]},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mes-donnees-bigger.json';document.body.appendChild(a);a.click();a.remove();jlog('Données','Export de mes données');toast('Fichier téléchargé')},
 priv:()=>{let L=document.getElementById('privL');if(!L){L=document.createElement('div');L.id='privL';L.setAttribute('role','dialog');L.setAttribute('aria-modal','true');L.style.cssText='position:fixed;inset:0;z-index:9999;overflow:auto;background:var(--bg,#F0F4F8);color:var(--ink,inherit);padding:16px 16px 40px';document.body.appendChild(L)}L.innerHTML='<div style="max-width:640px;margin:0 auto">'+privHtml().replace('data-a="close"','data-a="privClose"')+'<div class="row2" style="margin-top:14px"><button data-a="privClose">J’ai compris</button></div></div>';L.scrollTop=0;L.querySelector('button')?.focus()},
 privClose:()=>{document.getElementById('privL')?.remove()},
 pwChg:()=>{if(!signedIn()){toast('Connectez-vous d’abord');return}ui.modal={type:'pwChg'};modal()},
 pwChgOk:async()=>{const o=(document.getElementById('pc_o')||{}).value||'',n=(document.getElementById('pc_n')||{}).value||'',n2=(document.getElementById('pc_n2')||{}).value||'';if(!o){toast('Votre mot de passe actuel');return}if(n.length<6){toast('Nouveau mot de passe : 6 caractères au moins');return}if(n!==n2){toast('Les deux nouveaux mots de passe sont différents');return}const a=authGet();try{const j=await fbPost('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+FB.apiKey,{email:a.email,password:o,returnSecureToken:true});const k=await fbPost('https://identitytoolkit.googleapis.com/v1/accounts:update?key='+FB.apiKey,{idToken:j.idToken,password:n,returnSecureToken:true});authSet({uid:k.localId||j.localId,email:a.email,idToken:k.idToken||j.idToken,refreshToken:k.refreshToken||j.refreshToken,exp:Date.now()+(+(k.expiresIn||j.expiresIn))*1000});try{if(window.PasswordCredential&&navigator.credentials)await navigator.credentials.store(new PasswordCredential({id:a.email,password:n,name:a.email}))}catch(e){}ui.modal=null;modal();toast('Mot de passe changé ✓')}catch(e){toast(/INVALID|PASSWORD/.test(e.message)?'Mot de passe actuel incorrect':fbMsg(e.message))}},
 accDel:()=>{if(!signedIn()){toast('Vous n’êtes pas connecté(e) : vos données sont seulement sur ce téléphone. Réglages › Effacer, ou supprimez l’application.');return}ui.modal={type:'accDel'};modal()},
 accDelOk:async()=>{const pw=(document.getElementById('ad_pw')||{}).value||'';if(val('ad_ok').toUpperCase()!=='SUPPRIMER'){toast('Écrivez SUPPRIMER pour confirmer');return}if(!pw){toast('Votre mot de passe');return}try{await accDelete(pw)}catch(e){toast(e.message||'Suppression impossible pour le moment')}},
 myDataDel:()=>{if(signedIn()&&CLOUD_OK){ui.modal={type:'accDel'};modal();return}(S.rgpd=S.rgpd||[]).push({at:nowAt(),type:'suppression',by:meNm()});jlog('Données','Demande de suppression envoyée par '+meNm());save();ui.modal=null;modal();toast('Demande envoyée à votre église. Réponse sous 30 jours maximum.')},
 giveOk:()=>{const a=+val('gv_a');if(!(a>0)){toast('Indiquez un montant');return}(S.myGifts||(S.myGifts=[])).unshift({id:uid(),fund:val('gv_f'),amount:a,method:val('gv_m'),at:T(),rec:document.getElementById('gv_r')?.checked});ui.modal=null;save();render();toast('Merci ! Reçu envoyé (paiement simulé)')},
 subReg:el=>{S.sub.region=el.dataset.k;save();render()},
 subPick:el=>{ui.modal={type:'pay',plan:el.dataset.k};modal()},
 payOk:()=>{S.sub.plan=ui.modal.plan;S.sub.method=val('py_m')+' · '+val('py_r').split(' ')[0].toLowerCase();ui.modal=null;jlog('Abonnement','Formule choisie : '+S.sub.plan);save();render();toast('Paiement simulé : formule activée')},
 planDay:el=>{const D=(S.planDone||(S.planDone={}))[el.dataset.id]||(S.planDone[el.dataset.id]=[]);const i=+el.dataset.k;D[i]=!D[i];if(D[i]){S.bibleDays=S.bibleDays||{};S.bibleDays[T()]=1}save();render()},
 setP:el=>{S.profile[el.dataset.k]=el.dataset.v;save();render()},
 openMod:el=>{ui.tab='jour';ui.view={type:'mod',k:el.dataset.k};render();scrollTo(0,0)},
 modsAll:()=>{ui.tab='jour';ui.view={type:'mods'};render();scrollTo(0,0)},
 homeView:el=>{S.profile.homeView=el.dataset.k;save();render()},
 space:el=>{if(el.dataset.r){ui.role=el.dataset.r;ui.tab='jour';ui.view=null;ui.stack=[];try{localStorage.setItem('bm-role-'+WHOK,ui.role)}catch(e){}}if(el.dataset.k==='moi'&&ui.role==='pasteur'&&ME&&ME.roles){ui.role=ME.roles.find(r=>r!=='pasteur');ui.tab='jour'}ui.space=el.dataset.k;ui.view=null;ui.mode=null;try{localStorage.setItem('bm-space-'+(typeof WHOK!=='undefined'?WHOK:''),ui.space)}catch(e){}render();scrollTo(0,0)},
 preach:()=>{S.profile.preach=!S.profile.preach;save();render();toast(S.profile.preach?'« Mes prédications » ajouté à Mon parcours':'« Mes prédications » retiré')},
 objOk:el=>{const W=sunRec(el.dataset.w||wkKey());W.ok=W.ok||{};const k=el.dataset.k;const v=el.dataset.v||'oui';W.ok[k]=W.ok[k]===v?'':v;save();render()},
 objAct:el=>{const W=sunRec(wkKey());const t=W[el.dataset.k];if(!t)return;S.actions.push({id:uid(),title:'Objectif : '+t,prio:'Important',done:false});jlog('Action','Objectif transformé en action : '+t);save();render();toast('Ajouté à « À faire »')},
 objCarry:el=>{const from=sunRec(el.dataset.w),to=sunRec(el.dataset.k);from.ok=from.ok||{};let n=0;OBJ().forEach(([k])=>{if(from[k]&&from.ok[k]!=='oui'&&!to[k]){to[k]=from[k];n++}});save();render();toast(n?n+' objectif(s) reporté(s) à la semaine prochaine':'Rien à reporter')},
 bestPick:el=>{sunRec(el.dataset.w).best=el.dataset.k;save();render()},
 predAdd:()=>{const t=val('pr_t');if(!t){toast('Donnez un titre');return}(S.myPreach||(S.myPreach=[])).unshift({id:uid(),date:val('pr_d')||T(),title:t,ref:val('pr_r'),notes:val('pr_n')});save();render();toast('Prédication ajoutée')},
 bibleNow:()=>{const [vr]=verseOfDay();S.bibleDays=S.bibleDays||{};S.bibleDays[T()]=1;save();A.goRef({dataset:{k:vr}})},
 bibleLater:()=>{toast('Rappel prévu ce soir à '+(S.profile.bibleHour||20)+' h (dans la version finale)')},
 trustMode:el=>{(S.trust||(S.trust={})).mode=el.dataset.k;save();render()},
 trustCat:el=>{const T2=S.trust||(S.trust={});T2.cats=T2.cats||TRUSTCATS.slice(0,5).map(c=>c[0]);const k=el.dataset.k;T2.cats=T2.cats.includes(k)?T2.cats.filter(x=>x!==k):[...T2.cats,k];save();render()},
 trustWho:el=>{(S.trust||(S.trust={})).who=el.dataset.k;save();render()},
 annRetire:el=>{const a=S.annonces.find(x=>x.id===el.dataset.id);a.status='retirée';a.retiredBy=myName();jlog('Annonces','Annonce publiée en confiance puis retirée par '+myName()+' : '+a.text.slice(0,40));save();render();toast('Retirée (trace gardée dans le journal)')},
 annSeen:el=>{const a=S.annonces.find(x=>x.id===el.dataset.id);a.seen=1;save();render()},
 help:el=>{ui.modal={type:'help',k:el.dataset.k};modal()},
 faq:()=>{ui.modal={type:'faq',q:''};modal()},
 prayFor:el=>{const p=person(el.dataset.id);p.log.push({date:T(),kind:'Prière',by:ui.role,note:'Prière pour '+p.name});jlog('Prière',"Prié pour "+p.name+" (Personne n'est oublié)");ui.modal=null;save();render();toast('Prière notée. '+first(p.name)+' reste dans la liste jusqu’à ce que vous l’ayez appelé(e) ou vu(e).')},
 snooze:el=>{const p=person(el.dataset.id);S.snooze[p.id]=addD(wkStart(T()),7);(S.snoozeAt||(S.snoozeAt={}))[p.id]=T();jlog("Personne n'est oublié",'Reporté à la semaine prochaine : '+p.name);ui.modal=null;save();render();toast('Reporté à la semaine prochaine')},
 togDay:el=>{const D=day();D[el.dataset.k]=!D[el.dataset.k];save();render()},
 addAct:()=>{const t=val('na');if(!t)return;S.actions.push({id:uid(),title:t,prio:val('nap')||'Normal',done:false,...(miMin()&&miCtx()?{w:miCtx()}:{})});jlog('Action','Ajoutée : '+t);save();render()},
 togAct:el=>{const a=S.actions.find(x=>x.id===el.dataset.id);a.done=!a.done;a.doneAt=a.done?T():'';jlog('Action',(a.done?'Faite : ':'Rouverte : ')+a.title);save();render()},
 delAct:el=>{const a=S.actions.find(x=>x.id===el.dataset.id);jlog('Action','Supprimée : '+a.title);S.actions=S.actions.filter(r=>r.id!==el.dataset.id);save();render()},
 recalc:()=>{weekly(true);render();toast('Liste recalculée')},
 contact:el=>{ui.modal={type:'contact',id:el.dataset.id};modal()},
 saveContact:el=>{const p=person(el.dataset.id);p.log.push({date:T(),kind:val('ck'),by:ui.role,note:val('cn')});jlog('Contact',val('ck')+' avec '+p.name);p.lastContact=T();S.sermons.forEach(s=>s.responses.forEach(r=>{if(r.name&&norm(r.name)===norm(p.name))r.handled=true}));ui.modal=null;save();render();toast('Contact noté')},
 delegate:el=>{ui.modal={type:'delegate',id:el.dataset.id};modal()},
 saveDelegate:el=>{jlog('Délégation','Confié à '+S.profile.assistant+' : '+(val('dt')||'Prendre des nouvelles')+' ('+person(el.dataset.id).name+')');S.tasks.push({id:uid(),personId:el.dataset.id,title:val('dt')||'Prendre des nouvelles',note:val('dn'),to:'assistant',created:T(),status:'todo',retour:''});ui.modal=null;save();render();toast('Confié à '+S.profile.assistant)},
 taskDone:el=>{const t=S.tasks.find(x=>x.id===el.dataset.id);t.status='done';t.retour=val('ret_'+t.id);t.doneAt=T();jlog('Mission',S.profile.assistant+' a terminé : '+t.title+(t.retour?' — '+t.retour:''));const p=person(t.personId);if(p){p.log.push({date:T(),kind:'Mission',by:'assistant',note:t.title+(t.retour?' — '+t.retour:'')});p.lastContact=T()}save();render();toast('Retour envoyé au pasteur')},
 role:()=>{ui.role=isAsst()?'pasteur':'assistant';try{localStorage.setItem(ME?'bm-role-'+WHOK:'bm-vue',ui.role)}catch(e){}ui.unlocked=false;go('jour')},
 openSermon:el=>{ui.prev=ui.view&&ui.view.type==='note'?ui.view:null;ui.view={type:'sermon',id:el.dataset.id};ui.tab='sermons';ui.stab='sermons';render();scrollTo(0,0)},
 newSermon:()=>{const d=pd(T());d.setDate(d.getDate()+((7-d.getDay())%7));const s={id:uid(),title:'',date:ds(d),lieu:'',occasion:'Culte du dimanche',serie:'',tags:[],refs:'',intro:'',dev:'',concl:'',appel:'',ames:0,preached:false,share:{on:false,verset:'',resume:'',points:'',meditation:''},responses:[],imgs:[]};S.sermons.push(s);save();ui.view={type:'sermon',id:s.id};render();document.getElementById('s_title')?.focus()},
 delSermon:el=>{pending=()=>{S.sermons=S.sermons.filter(s=>s.id!==el.dataset.id);popNav()};ui.modal={type:'confirm',title:'Supprimer ce sermon ?',text:'Le sermon et les réponses des fidèles seront effacés.',ok:'Supprimer'};modal()},
 shareOn:el=>{const s=sermon(el.dataset.id);s.share.on=true;if(!s.share.verset)s.share.verset=(s.refs.split(';')[0]||'').trim();save();render()},
 preview:el=>{ui.modal={type:'preview',id:el.dataset.id,rt:'touche'};modal()},
 rtype:el=>{const n=val('fn'),m=val('fm');ui.modal.rt=el.dataset.k;modal();document.getElementById('fn').value=n;document.getElementById('fm').value=m},
 sendResp:el=>{const s=sermon(el.dataset.id);jlog('Message partagé','Nouvelle réponse ('+({touche:'touché',priere:'demande de prière',parler:'veut parler à un pasteur'})[ui.modal.rt]+') : '+(val('fn')||'anonyme'));s.responses.push({id:uid(),type:ui.modal.rt,name:val('fn'),msg:val('fm'),at:T(),handled:ui.modal.rt==='touche'});if(ui.modal.rt==='parler'){const pp=S.people.find(x=>norm(x.name)===norm(val('fn')));const w=weekly();if(pp&&!w.list.some(i=>i.id===pp.id))w.list.unshift({id:pp.id,why:['A demandé à parler à un pasteur après le culte du '+fmtS(s.date)]})}ui.modal=null;save();render();toast('Réponse reçue dans le carnet')},
 handle:el=>{const r=sermon(el.dataset.s).responses.find(x=>x.id===el.dataset.id);r.handled=true;jlog('Message partagé','Réponse traitée : '+(r.name||'anonyme'));save();render()},
 waShare:el=>{ui.modal={type:'wa',id:el.dataset.id};modal()},
 copyWa:()=>{navigator.clipboard?.writeText(val('waT')).then(()=>toast('Message copié'),()=>toast('Copie refusée : sélectionnez le texte'))},
 fav:el=>{const k=el.dataset.k;const had=S.favs.some(f=>f.ref===k);S.favs=had?S.favs.filter(f=>f.ref!==k):[...S.favs,{ref:k,pin:false}];save();render();toast(had?'Retiré des favoris':'Ajouté aux favoris')},
 favMore:()=>{ui.favN=(ui.favN||3)+3;render()},
 favLess:()=>{ui.favN=3;render()},
 favAll:()=>{ui.modal={type:'favs'};modal()},
 favPin:el=>{const f=S.favs.find(x=>x.ref===el.dataset.k);f.pin=!f.pin;S.favs=favSorted();save();render()},
 favMove:el=>{const L=favSorted();const i=+el.dataset.k,j=i+(+el.dataset.d);if(j<0||j>=L.length||L[j].pin!==L[i].pin)return;[L[i],L[j]]=[L[j],L[i]];S.favs=L;save();render()},
 revel:el=>{ui.modal={type:'revel',id:el.dataset.id||'',ref:el.dataset.k||'',s:el.dataset.s||''};modal();document.getElementById('rv')?.focus()},
 revAll:()=>{ui.modal={type:'revels'};modal()},
 saveRevel:el=>{const t=val('rv');if(!t){document.getElementById('rv')?.focus();return}const sid=val('rvs');let v;if(el.dataset.id){v=S.revel.find(x=>x.id===el.dataset.id);v.text=t;v.sermonId=sid}else{v={id:uid(),ref:el.dataset.k,text:t,date:T(),sermonId:sid};S.revel.push(v);
  if(document.getElementById('rvn')?.checked){let f=S.folders.find(x=>x.name==='Révélations'&&!x.parent);if(!f){f={id:uid(),name:'Révélations',parent:''};S.folders.push(f)}S.notes.push({id:uid(),title:'Révélation : '+v.ref,body:t+'\n\n« '+vtext(v.ref)+' » ('+v.ref+')',folder:f.id,imgs:[],sermonId:sid,created:T(),updated:T()})}}
  ui.modal=null;save();render();toast('Révélation enregistrée')},
 delRevel:el=>{S.revel=S.revel.filter(x=>x.id!==el.dataset.id);ui.modal=null;save();render()},
 evSend:async()=>{try{const t=await idToken();await fbPost('https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key='+FB.apiKey,{requestType:'VERIFY_EMAIL',idToken:t,continueUrl:SITE+'?ev=1'});toast('E-mail envoyé : ouvrez-le et touchez le lien')}catch(e){toast('Envoi impossible pour le moment')}},
 evRe:()=>{toast('Vérification…');cloud.evAsk=1;evRecheck()},
 memSusp:el=>{ui.modal={type:'memSusp',uid:el.dataset.k,name:el.dataset.n};modal()},
 memSuspOk:()=>{const m=ui.modal;const w=val('ms_w');if(!w){toast('Le motif, pour le journal');return}joinAnswer({uid:m.uid},0,1);(S.revoked||(S.revoked={}))[m.uid]={name:m.name,at:nowAt(),why:w,by:actorName()};jlog('Accès','Accès suspendu : '+m.name+' — motif : '+w);save();ui.modal=null;modal();render();toast('Accès suspendu pour '+m.name+'. Réversible à tout moment.')},
 memBack:el=>{const k=el.dataset.k;const r=(S.revoked||{})[k];joinAnswer({uid:k},1);if(r)jlog('Accès','Accès rétabli : '+r.name);delete S.revoked[k];save();render();toast('Accès rétabli')},
 outReal:()=>{ui.modal={type:'outReal'};modal()},
 outRealOk:async()=>{toast('Enregistrement de vos données…');try{await cloudPush();if(cloud.state!=='ok')throw new Error('x')}catch(e){toast('Pas de connexion : vos derniers changements ne sont pas encore enregistrés. Reconnectez-vous à internet, puis réessayez.');return}await ntStop();Object.keys(localStorage).filter(k=>/^bm-(real|auth|mem-|synced-|join-|proto-v2-reel|errs)/.test(k)||k===K).forEach(k=>localStorage.removeItem(k));location.href=location.pathname+'?bienvenue'},
 wnOpen:()=>{ui.modal={type:'wn'};modal()},
 wnAll:()=>{ui.modal={type:'wn',all:1};modal()},
 vTap:el=>{const k=el.dataset.k;const L=ui.bsel||(ui.bsel=[]);const i=L.indexOf(k);if(i>=0)L.splice(i,1);else L.push(k);render()},
 vSelX:()=>{ui.bsel=[];render()},
 vHl:el=>{const c=el.dataset.k;const H=S.hl||(S.hl={});(ui.bsel||[]).forEach(k=>{if(c==='x')delete H[k];else H[k]={c,at:Date.now()}});const n=(ui.bsel||[]).length;ui.bsel=[];save();render();toast(c==='x'?'Surlignage retiré':n+' verset'+(n>1?'s':'')+' surligné'+(n>1?'s':'')+' · gardé dans « Mes surlignages »')},
 vKeep:()=>{const refs=selRefs();let a=0;refs.forEach(r=>{if(!S.favs.some(f=>f.ref===r)){S.favs.push({ref:r,pin:false});a++}});ui.bsel=[];save();render();toast(a?'Gardé dans mes favoris ★':'Déjà dans vos favoris')},
 vCopy:async()=>{const t=selText();try{await navigator.clipboard.writeText(t);toast('Copié')}catch(e){toast('Copie impossible sur ce téléphone')}ui.bsel=[];render()},
 vShare:()=>{const t=selText();ui.bsel=[];render();window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')},
 vNote:()=>{const r=selRefs()[0];ui.bsel=[];A.revel({dataset:{k:r}})},
 hlMore:()=>{ui.hlN=(ui.hlN||20)+20;render()},
 hlGo:el=>{ui.q.bible=el.dataset.k;ui.bsel=[];render();scrollTo(0,0)},
 hlFilt:el=>{ui.hlF=el.dataset.k;render()},
 bScope:el=>{ui.bScope=el.dataset.k;ui.bLim=50;render()},
 bLimMore:()=>{ui.bLim=(ui.bLim||50)+50;render()},
 bDl:el=>{const k=el.dataset.k;const L=k==='fr'?VERS.filter(v=>v[3]==='Français').map(v=>v[0]):k==='all'?VERS.map(v=>v[0]):[k];ui.bdlBusy=1;render();toast('Téléchargement… gardez l’application ouverte');Promise.all(L.map(x=>verLoad(x))).then(()=>{ui.bdlBusy=0;render();toast(L.length>1?'Téléchargées : disponibles sans connexion ✓':'Disponible sans connexion ✓')}).catch(()=>{ui.bdlBusy=0;render()})},
 bVerSet:el=>{S.profile.bver=el.dataset.k;ui.open.bver=false;save();verLoad(el.dataset.k);render()},
 bCmpT:el=>{const k=el.dataset.k;const C=S.profile.bcmp=(S.profile.bcmp||[]).filter(x=>x!==bVer());const i=C.indexOf(k);if(i>=0)C.splice(i,1);else{C.push(k);verLoad(k)}save();render()},
 bBook:el=>{ui.bBook=el.dataset.k||null;ui.open.books=true;render()},
 goVerse:el=>{ui.q.bible=el.dataset.k;ui.bsel=[];ui.bJump=el.dataset.v;render();setTimeout(()=>{const x=document.getElementById('vjump');if(x)x.scrollIntoView({block:'center'});else scrollTo(0,0)},30)},
 goRef:el=>{ui.bsel=[];ui.bJump='';ui.q.bible=el.dataset.k;ui.modal=null;ui.view=null;ui.tab='bible';render();scrollTo(0,0)},
 openPerson:el=>{ui.modal=null;ui.view={type:'person',id:el.dataset.id};ui.tab='carnet';render();scrollTo(0,0)},
 filter:el=>{ui.filter=el.dataset.k;render()},
 newPerson:()=>{ui.modal={type:'newPerson'};modal();document.getElementById('pn')?.focus()},
 savePerson:()=>{const n=val('pn');if(!n)return;const e=val('pe');const p={id:uid(),name:n,phone:val('pp'),famille:'',statut:'En croissance',etape:e,regulier:false,firstVisit:e==='Visiteur'?T():'',lastContact:'',birthday:'',moments:[],prayers:[],log:[],conf:[],resp:'pasteur'};S.people.push(p);ui.modal=null;save();ui.view={type:'person',id:p.id};render()},
 delPerson:el=>{pending=()=>{S.people=S.people.filter(p=>p.id!==el.dataset.id);S.tasks=S.tasks.filter(t=>t.personId!==el.dataset.id);popNav()};ui.modal={type:'confirm',title:'Retirer cette personne ?',text:'Sa fiche, ses notes et son historique seront effacés.',ok:'Retirer'};modal()},
 addMoment:el=>{const p=person(el.dataset.id);p.moments.push({type:val('mt'),date:val('md')||T(),label:val('ml')||val('mt')});save();render()},
 delMoment:el=>{person(el.dataset.id).moments.splice(+el.dataset.k,1);save();render()},
 addPrayer:el=>{const t=val('np');if(!t)return;person(el.dataset.id).prayers.push({id:uid(),text:t,date:T(),answered:false});save();render()},
 togPrayer:el=>{const x=person(el.dataset.id).prayers.find(y=>y.id===el.dataset.k);x.answered=!x.answered;save();render()},
 export:()=>{navigator.clipboard?.writeText(JSON.stringify(S)).then(()=>toast('Sauvegarde copiée'),()=>toast('Copie refusée par le navigateur'))},
 importShow:()=>document.getElementById('imp').classList.toggle('hide'),
 import:()=>{try{const d=JSON.parse(val('impT'));if(d.v!==1||!Array.isArray(d.people))throw 0;S=d;save();render();toast('Sauvegarde restaurée')}catch(x){toast('Sauvegarde illisible')}},
 reset:()=>{pending=()=>{S=seed()};ui.modal={type:'confirm',title:'Revenir aux données de démo ?',text:'Tout ce que vous avez saisi sera remplacé.',ok:'Réinitialiser'};modal()},
 confirmOk:()=>{pending&&pending();pending=null;ui.modal=null;save();render()},
 close:()=>{ui.modal=null;modal()},
 ovClose:(el,e)=>{if(e.target===el){ui.modal=null;modal()}},
 mic:()=>toggleMic()
};
document.addEventListener('click',e=>{const hm=e.target.closest('[data-mod] h2');if(hm&&!e.target.closest('button,a,input,select,label')){const k=hm.closest('[data-mod]').dataset.mod;(S.profile.collapsed||(S.profile.collapsed={}))[k]=true;save();render();return}const el=e.target.closest('[data-a]');if(!el)return;const f=A[el.dataset.a];if(!f)return;if(el.dataset.a==='ovClose'&&e.target!==el)return;if(el.tagName!=='A'&&el.type!=='checkbox')e.preventDefault();if(NAV.includes(el.dataset.a))pushNav();f(el,e)});

