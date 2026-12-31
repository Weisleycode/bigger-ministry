/* ==========================================================================
   Le culte, pour toute l'église (27 déc. 2026).
   Une seule fiche par culte (type « info »), que le responsable du culte ou le ministre principal remplit
   dans Conducteur › Pour toute l'église : un culte spécial, l'heure, un invité (nommé ou mystère),
   une information, le déroulé. Tout est facultatif. On la lit sur l'Accueil dès la veille à 18 h,
   et en entier dans Communauté › Culte. Une information qui change alors prévient toute l'église.
   ========================================================================== */
/* ---------- L'heure et l'adresse : celles de « Mon église » ---------- */
let egBusy=0,egN=0;
/* Seule l'équipe a les horaires sur son appareil ; les autres lisent la page de l'église, gardée quelques heures */
const egMem=()=>{try{return JSON.parse(localStorage.getItem('bm-egl-'+chCode())||'null')||{}}catch(e){return {}}};
function cuEgl(){const c=churchCfg(),m=cuReal()?egMem():{};return {cultes:(c.cultes||[]).length?c.cultes:Array.isArray(m.cultes)?m.cultes:[],adresse:String(c.adresse||m.adresse||'').slice(0,200)}}
async function egPull(force){if(!cuReal()||!dmOn()||egBusy||!force&&Date.now()-(egMem().at||0)<(ui.view&&ui.view.type==='eglise'?6e4:18e5))return;egBusy=1;const n0=egN;try{let o={};try{o=JSON.parse((fsRead(await fsReq('GET','pub/'+chCode()+'/events/_page',null,true))||{}).json||'{}')||{}}catch(e){if(!/404|NOT_FOUND/i.test(String(e&&(e.message||e.code||e))))throw e}
  if(egN!==n0)return;/* un envoi est parti entre-temps : cette lecture est déjà vieille */
  const n={at:Date.now(),cultes:(Array.isArray(o.cultes)?o.cultes:[]).filter(x=>x&&JOURS.includes(x.j)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.h)).slice(0,10).map(x=>({j:x.j,h:x.h,n:cuZS(x.n,80)})),adresse:cuZS(o.adresse,200)},was=egMem();n.ut=was.ut||'';
  localStorage.setItem('bm-egl-'+chCode(),JSON.stringify(n));if(JSON.stringify([was.cultes,was.adresse])!==JSON.stringify([n.cultes,n.adresse])&&!ui.modal&&(!ui.view||ui.view.type==='eglise')&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))cuRe()}catch(e){}finally{egBusy=0}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(!cpageParam())egPull()}catch(e){}}}
/* Un horaire ajouté ou retiré dans l'Administration paraît aussitôt sur la page de l'église */
async function egPub(){if(!cuReal()||!dmOn())return true;const c=churchCfg();egN++;try{/* Hors réseau, la lecture échoue et rien n'est réécrit ; la page entière ne part que si elle n'existe pas */
  const p=fsRead(await fsReq('GET','pub/'+chCode()+'/events/_page',null,true));if(!p||!p.json)return pagePublish();const o=JSON.parse(p.json),pu=k=>((c.vis||{})[k]||'public')==='public';if(pu('cultes')||pu('adresse')){if(pu('cultes'))o.cultes=c.cultes;if(pu('adresse'))o.adresse=c.adresse||'';o.at=Date.now();await fsReq('PATCH','pub/'+chCode()+'/events/_page',fsJson(JSON.stringify(o)))}return true}catch(e){return false}finally{egN++}}
/* Les horaires réguliers d'un jour : le dimanche, ou tout horaire nommé « culte » */
const egHs=d=>cuEgl().cultes.filter(x=>JOURS.indexOf(x.j)===pd(d).getDay()&&(x.j==='Dimanche'||/culte|messe|c[ée]l[ée]bration/i.test(x.n||''))).map(x=>x.h).sort();
{const f=cuList;cuList=function(){const L=f(),t=T();for(let i=0;i<14;i++){const d=addD(t,i),h=egHs(d)[0];if(!h)continue;const x=L.find(y=>y.d===d);if(x)x.h=x.h||h;else L.push({d,h,t:''})}return L.sort((a,b)=>a.d.localeCompare(b.d))}}

/* ---------- La fiche ---------- */
const cuI0=()=>({spe:'',h:'',inv:0,nom:'',q:'',M:[],chg:null});
function cuISafe(o){o=o&&typeof o==='object'?o:{};const c=o.chg&&typeof o.chg==='object'?{at:+o.chg.at||0,k:cuZS(o.chg.k,60)}:null;
 return {spe:cuZS(o.spe,80),h:/^([01]\d|2[0-3]):[0-5]\d$/.test(o.h)?o.h:'',inv:[1,2].includes(o.inv)?o.inv:0,nom:cuZS(o.nom,80),q:cuZS(o.q,400),M:(Array.isArray(o.M)?o.M:[]).slice(0,30).filter(x=>x&&typeof x==='object').map(x=>({i:cuZS(x.i,20),h:/^\d\d:\d\d$/.test(x.h)?x.h:'',t:cuZS(x.t,80)})),chg:c&&c.at?c:null}}
const cuIAll=d=>cuRaw(d).filter(x=>x.ty==='info').map(x=>({...x,i:cuISafe(x.i)})).sort((a,b)=>b.at-a.at);
const cuIDoc=d=>cuIAll(d).find(x=>x.z==='all');
const cuInfo=d=>(cuIDoc(d)||{}).i||null;
/* Une proposition que personne n'a encore reprise */
const cuIAtt=d=>{const p=cuIDoc(d);return cuIAll(d).find(x=>x.z==='att'&&(!p||x.at>p.at))};
const cuIPlein=i=>!!i&&!!(i.spe||i.h||i.inv||i.q||i.M.length);
const cuITx=i=>[i.spe,i.h&&'l’heure',i.inv===2&&i.nom?i.nom:i.inv?'un invité surprise':'',i.q&&'une information',i.M.length?'le déroulé':''].filter(Boolean).join(', ');
const cuIInv=i=>i.inv===2&&i.nom?'Avec '+i.nom:i.inv?'Avec un invité surprise':'';
/* L'heure de ce culte : celle de la fiche, sinon celle de l'agenda, sinon l'horaire habituel */
function cuHs(d,i){if(i&&i.h)return [i.h];const c=cuList().find(x=>x.d===d),e=egHs(d);return c&&c.h&&!e.includes(c.h)?[c.h]:e.length?e:[]}
const cuMn=h=>+h.slice(0,2)*60+ +h.slice(3),cuHh=m=>{m=(m+1440)%1440;return pad(m/60|0)+':'+pad(m%60)};
function cuNow(){const n=new Date();return n.getHours()*60+n.getMinutes()}
/* De la veille à 18 h jusqu'à la fin du culte */
function cuFen(d,i){const m=cuNow();if(d===addD(T(),1))return m>=1080;if(d!==T())return false;const H=cuHs(d,i);return !H.length||m<cuMn(H[H.length-1])+150}

/* ---------- La grande case de l'Accueil ---------- */
const CUTR=[0,10,20,30,45,60,90];
const cuTr=()=>CUTR.includes(+(S.profile||{}).traj)?+S.profile.traj:0;
const cuTrN=n=>n<60?n+' minutes':n===60?'une heure':'une heure et demie';
/* On arrive un quart d'heure avant ; l'heure de départ tombe toujours sur un nombre rond */
const cuDep=h=>{const t=cuTr();return t?Math.floor((cuMn(h)-t-15)/5)*5:null};
function cuCaseH(d,i,at){i=i||cuI0();const H=cuHs(d,i),dm=d>T(),m=at==null?cuNow():at;if(!H.length&&!cuIPlein(i))return '';
 const h=dm?H[0]:H.find(x=>cuMn(x)>m)||H[H.length-1],on=!dm&&h&&m>=cuMn(h),n=i.spe||(on?'Bon culte':'Culte');const dp=h?cuDep(h):null;
 const t=on?n:n+(H.length>1&&(dm||m<cuMn(H[0]))?' à '+H.map(hm).join(' et '):h?' à '+hm(h):'');
 const s=on?'Commencé à '+hm(h)+'.':dp!=null&&(dm||m<=dp)?agUp(cuTrN(cuTr()))+' de trajet : partez vers '+hm(cuHh(dp))+'.':dm?'Prévoyez la route dès ce soir.':dp!=null?'Bonne route, et bon culte.':'Prenez vos précautions pour la route.';
 const q=i.q.replace(/\s+/g,' ').trim(),x=[cuIInv(i),q.length>84?q.slice(0,82).replace(/\s+\S*$/,'')+'…':q].filter(Boolean).map(y=>/[.!?…]$/.test(y)?y:y+'.').join(' ');
 return dsPic(dm?'night':'dawn','',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>${dm?'Demain':'Aujourd’hui'}${i.chg&&i.chg.k&&!on?' · '+esc(i.chg.k):''}</span><span class="dstt">${esc(t)}</span><span class="dsst mtt">${esc(s)}${!on&&cuEgl().adresse?`<small class="cuix">${esc(cuEgl().adresse)}</small>`:''}${x?`<small class="cuix">${esc(x)}</small>`:''}</span></span>`,'n2une n2jour cusl',`data-a="cuCom" data-d="${d}"`)}
function cuSl(){try{for(const d of [T(),addD(T(),1)]){const i=cuInfo(d);if((egHs(d).length||cuList().some(x=>x.d===d)||cuIPlein(i))&&cuFen(d,i)){const h=cuCaseH(d,i);if(h)return {d,h}}}if(cuSansH())return {d:'',h:dsPic('dawn','','<span class="dsin"><span class="dspill n2in"><span class="dot"></span>Le culte</span><span class="dstt">À quelle heure est votre culte ?</span><span class="dsst mtt">Indiquez-le une fois : toute l’église le lira ici.</span></span>','n2une n2jour cuslh','data-a="cuHeu"')}}catch(e){console.warn('culte',e)}return null}
/* Tant que l'heure manque, seuls le ministre principal et l'administrateur le lisent, une fois la page de l'église relue */
const cuSansH=()=>cuReal()&&(isAdm()||cuMp())&&!cuEgl().cultes.length&&!cuNext().h&&!!egMem().at;

/* ---------- Communauté › Culte ---------- */
A.cuCom=el=>{const d=el&&el.dataset&&/^\d{4}-\d\d-\d\d$/.test(el.dataset.d||'')?el.dataset.d:cuNext().d;ui.modal=null;ui.cpt='cu';ui.cpf='all';ui.cuCd=d;if(ui.view&&ui.view.type==='eglise')render();else{ui.tab='jour';ui.view={type:'eglise'};render()}scrollTo(0,0);cuPull(d,true)};NAV.push('cuCom');
A.culte=A.cuCom;
/* « Nouvelles », dans le menu de l'ordinateur, revient au fil de l'église */
{const f=A.riverGo;A.riverGo=function(el){if(el.dataset.k==='eglise'&&ui.cpt==='cu'){ui.cpt='e';if(ui.view&&ui.view.type==='eglise'){render();scrollTo(0,0);return}}return f.apply(this,arguments)}}
{const f=A.cpTab;A.cpTab=el=>{if(el.dataset.k==='cu')ui.cuCd=null;f(el)}}
cpTabs=function(on){return `<div class="n2tabs n2cp" role="tablist" aria-label="Communauté">${[['e','Nouvelles'],['cu','Culte'],['r','Réseau'],['b','BIGGER']].map(([k,l])=>`<button role="tab" aria-selected="${k===on}" class="${k===on?'on':''}" data-a="cpTab" data-k="${k}">${l}</button>`).join('')}</div>`};
{const f=vEglise;vEglise=function(){if(ui.cpt!=='cu')return f();const h=f(),v=document.querySelector('#top .dsvz');if(v)v.textContent='Ce que nous vivrons ensemble.';return h.replace(/<div class="cpmain n2cpm">[\s\S]*$/,()=>'<div class="cpmain n2cpm">'+cuPage()+'</div></div>')}}
function cuPage(){const d=ui.cuCd&&ui.cuCd>=T()?ui.cuCd:cuNext().d,c=cuOf(d),i=cuInfo(d)||cuI0(),L=cuLs(d).filter(x=>x.z==='all'),H=cuHs(d,i),ad=cuEgl().adresse,t=cuTr(),dp=H[0]&&cuDep(H[0]);
 const P=[...i.M.map(m=>({h:m.h,b:`<div class="cul"><time>${cuHM(m.h)}</time><div><p>${esc(m.t)}</p></div></div>`})),...L.filter(x=>x.ty!=='doc').map(x=>({h:x.h,b:cuRow(x,{lu:1})}))].sort((a,b)=>(a.h||'99').localeCompare(b.h||'99'));
 const sa=[cuIInv(i),i.q].filter(Boolean),ti=i.spe||(cuSpec(c)?c.t:'Le culte');
 return `<div class="cuw prw">${erHero(dsGr('culte','dawn'),agUp(fmtL(d)),ti,H.length?'À '+H.map(hm).join(' et ')+(ad?', '+ad.replace(/[.\s]+$/,''):'')+(cuHPeut()?'. Touchez pour changer.':ad?'. Touchez pour l’itinéraire.':'. Venez comme vous êtes.'):cuHPeut()?'Touchez pour indiquer l’heure.':`L’heure n’est pas encore indiquée${cuEgN()?' pour '+cuEgN():''}.`,cuHPeut()?'data-a="cuHeu"':ad?'data-a="cuIti"':P.length?'data-a="cuPrg"':'')}${cuHDeux(d,H)}
 <div class="cug">${sa.length?cuBox('À savoir','star','y',sa.map(x=>`<p class="cusa">${esc(x)}</p>`).join('')):''}
 ${cuBox('Venir au culte','home','g',`${ad?`<p class="cusa">${esc(ad)}</p>`:''}<p class="cusa">${t?`${agUp(cuTrN(t))} de trajet${dp!=null?`, partez vers <b>${hm(cuHh(dp))}</b>`:''}.`:'Combien de temps mettez-vous pour venir ?'}</p><div class="gmrx cutr" role="group" aria-label="Mon trajet">${CUTR.slice(1).map(n=>`<button data-a="cuTraj" data-k="${n}" class="${t===n?'on':''}" aria-pressed="${t===n}">${n<60?n+' min':n===60?'1 h':'1 h 30'}</button>`).join('')}</div>`,ad?`<span class="cuit">${[['&travelmode=transit','Métro, bus, train',' nv'],['','Autre trajet','']].map(([k,l,c])=>`<a class="n2pl${c}" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ad)}${k}" target="_blank" rel="noopener noreferrer">${l}</a>`).join('')}</span>`:cuReal()&&(isAdm()||cuMp())?'<button class="n2pl nv" data-a="cuHeu">Indiquer l’adresse</button>':'')}</div>
 ${P.length?`<section class="cs cubx cupr"><div class="csh"><i class="n">${N2(ERI.cal,20)}</i><b>Le programme</b></div>${P.map(x=>x.b).join('')}</section>`:cuPrV(d)}
 ${cuFicL(L)?`<div class="cug">${cuFicL(L)}</div>`:''}${cuDroit()?`<button class="n2btn ol cuwr" data-a="cuIn" data-d="${d}">Modifier ce que l’église lit</button>`:''}</div>`}
/* Pas encore de programme : à qui le prépare, on dit le geste suivant ; aux autres, qui s'en occupe */
function cuPrV(d){if(!cuDroit())return cuVide('Le programme','Il est en préparation','L’équipe du culte l’écrit, puis l’ouvre à tous. Vous le lirez ici.');const n=cuMoms(d).length;
 return erHero(dsGr('programme','hall'),'Le programme',n?'Ouvrir le programme à tous':'Préparer le programme',n?`${n} moment${n>1?'s sont prêts':' est prêt'}. Vous choisissez ce que l’église lira ici.`:'Ajoutez les moments du culte au déroulé : toute l’église les lira ici.',n?`data-a="cuIn" data-d="${d}" data-m="1"`:`data-a="cond" data-k="${d}"`).replace('class="','class="cuvd ')}
/* L'itinéraire s'ouvre dans la carte du téléphone */
A.cuIti=()=>{const a=cuEgl().adresse;if(a)window.open('https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(a),'_blank','noopener')};
A.cuPrg=()=>{const e=document.querySelector('#main .cupr');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})};
A.cuTraj=el=>{const n=+el.dataset.k;S.profile.traj=cuTr()===n?0:n;save();cuRe()};

/* ---------- Conducteur › Pour toute l'église : tout est facultatif ---------- */
const cuMoms=d=>{const c=(S.conducteurs||{})[d];if(cuReal()&&!(c&&c.length))return [];return condText(d).map(([h,m])=>({i:cuZS(m.id,20),h,t:cuZS(m.title,80)})).filter(m=>m.t)};
/* Le déroulé a-t-il bougé depuis qu'on l'a montré ? */
const cuMVieux=(d,i)=>{const M=cuMoms(d);return i.M.length>0&&M.length>0&&i.M.some(x=>{const m=M.find(y=>y.i===x.i);return !m||m.h!==x.h||m.t!==x.t})};
A.cuIn=el=>{const d=el&&el.dataset&&el.dataset.d||ui.view&&ui.view.d||cuNext().d,a=cuLead()&&cuIAtt(d),i=a?a.i:cuInfo(d)||cuI0(),M=cuMoms(d),b=ui.view&&ui.view.type==='eglise'?{type:'eglise'}:{type:'cond',d,t:'der'};
 ui.cuI={d,bk:b,de:a?a.n:'',spe:i.spe,h:i.h,inv:i.inv,nom:i.nom||((cuInvs(d)[0]||{}).n||''),q:i.q,mt:i.M.length||el&&el.dataset&&el.dataset.m&&M.length?1:0,off:i.M.length?M.filter(m=>!i.M.some(x=>x.i===m.i)).map(m=>m.i):[],av:1};ui.view={type:'cuin',d};render();scrollTo(0,0)};NAV.push('cuIn');
const cuIKeep=()=>{const N=ui.cuI;if(!N)return;[['ci2_s','spe'],['ci2_h','h'],['ci2_n','nom'],['ci2_q','q']].forEach(([id,k])=>{const e=document.getElementById(id);if(e)N[k]=e.value})};
const cuIVal=()=>{const N=ui.cuI,p=cuInfo(N.d);return cuISafe({spe:N.spe.trim(),h:N.h,inv:N.inv===2&&!N.nom.trim()?1:N.inv,nom:N.inv===2?N.nom.trim():'',q:N.q.trim(),M:N.mt?cuMoms(N.d).filter(m=>!N.off.includes(m.i)):[],chg:p&&p.chg})};
const cuIPrev=()=>{const N=ui.cuI,i={...cuIVal(),chg:null};return cuCaseH(N.d,i,N.d>T()?1080:0)||'<p class="prs">L’heure du culte manque : écrivez-la ici pour ce jour seulement, ou réglez l’heure habituelle.</p>'};
function vCuIn(){const N=ui.cuI,d=N.d,M=cuMoms(d),H=egHs(d),pr=cuFen(d,cuInfo(d)),sw=(k,t,s)=>`<button class="ntsw" role="switch" aria-checked="${!!N[k]}" data-a="cuITg" data-k="${k}"><span><b>${t}</b><small>${s}</small></span><i></i></button>`;
 dsTitle('Conducteur','Pour toute l’église','pour le '+fmtL(d));
 return `<div class="n2full prw" data-keep="1"><div class="prg"><section class="cs prf">${N.de?`<p class="prs"><b>Proposé par ${esc(N.de)}.</b> Relisez, changez si besoin, puis publiez.</p>`:'<p class="prs">Remplissez seulement ce qui vous intéresse.</p>'}
 <h3><label for="ci2_s">Un culte spécial ?</label></h3><input id="ci2_s" maxlength="80" value="${esc(N.spe)}" placeholder="Fête des familles">
 <h3><label for="ci2_h">L’heure, si elle change ce jour-là</label></h3><input id="ci2_h" type="time" value="${esc(N.h)}">${H.length?`<p class="prs">D’habitude : ${esc(H.map(hm).join(' et '))}.</p>`:''}${cuHPeut()?'<button class="dslk" data-a="cuHeu">Changer l’heure habituelle</button>':''}
 <h3>Un invité ?</h3><div class="gmrx" role="group" aria-label="L’invité">${[[0,'Ne rien dire'],[1,'Garder le mystère'],[2,'Dire son nom']].map(([k,l])=>`<button data-a="cuIInvK" data-k="${k}" class="${N.inv===k?'on':''}" aria-pressed="${N.inv===k}">${l}</button>`).join('')}</div>${N.inv===1?'<p class="prs">L’église lira « Avec un invité surprise ».</p>':N.inv===2?`<input id="ci2_n" maxlength="80" value="${esc(N.nom)}" placeholder="Pasteur invité" aria-label="Le nom de l’invité" class="cuinn">`:''}
 <h3><label for="ci2_q">Une information</label></h3><textarea id="ci2_q" rows="3" maxlength="400" placeholder="Apportez un plat à partager pour le repas.">${esc(N.q)}</textarea></section>
 <section class="cs prf"><h3>Le déroulé</h3>${M.length?`<div class="cusw cusw1">${sw('mt','Montrer le déroulé','les moments et leurs heures, sans les noms')}</div>${N.mt?`<div class="cumt">${M.map(m=>{const on=!N.off.includes(m.i);return `<button class="${on?'on':''}" role="checkbox" aria-checked="${on}" data-a="cuIMom" data-k="${esc(m.i)}"><i>${on?N2('<path d="M5 12l5 5 9-10"/>',16):''}</i><em>${cuHM(m.h)}</em><span>${esc(m.t)}</span></button>`}).join('')}</div><p class="prs">Touchez un moment pour ne pas le montrer. Pour un vrai secret, écrivez plutôt une surprise dans le déroulé.</p>`:''}`:'<p class="prs">Le déroulé n’est pas encore préparé. Vous pourrez l’ouvrir à tous plus tard.</p><button class="dslk" data-a="cond" data-k="'+d+'">Préparer le déroulé</button>'}
 <h3>Sur l’Accueil, dès la veille à 18 h</h3><div id="cuPrev" inert>${cuIPrev()}</div>
 ${pr&&cuLead()?`<div class="cusw">${sw('av','Prévenir toute l’église','si quelque chose change, chacun reçoit un avis')}</div>`:''}
 <button class="n2btn nv" data-a="cuIOk">${cuLead()?'Publier':'Proposer'}</button>${cuLead()?cuIPlein(cuInfo(d))?'<button class="dslk cudl" data-a="cuIRm">Tout retirer</button>':'':'<p class="prs">Le responsable du culte ou le ministre principal relira avant de publier.</p>'}</section></div></div>`}
OU.unshift([/^pour toute l'eglise$/,'star','dawn','Ce que chacun lira avant de venir']);
A.cuITg=el=>{cuIKeep();const k=el.dataset.k;ui.cuI[k]=ui.cuI[k]?0:1;cuRe()};
A.cuIInvK=el=>{cuIKeep();ui.cuI.inv=+el.dataset.k;cuRe()};
A.cuIMom=el=>{cuIKeep();const O=ui.cuI.off,k=el.dataset.k,i=O.indexOf(k);if(i>=0)O.splice(i,1);else O.push(k);cuRe()};
document.addEventListener('input',e=>{if(!ui.cuI||!/^ci2_/.test(e.target&&e.target.id||''))return;cuIKeep();const p=document.getElementById('cuPrev');if(p)p.innerHTML=cuIPrev()});
/* Ce qui a changé, en peu de mots */
function cuIDiff(a,b,d){a=a||cuI0();if(cuHs(d,a).join()!==cuHs(d,b).join())return 'l’heure a changé';if(a.spe!==b.spe||a.inv!==b.inv||a.nom!==b.nom||a.q!==b.q)return 'du nouveau';return ''}
async function cuIPut(v,av){const N=ui.cuI,d=N.d,k=d.replace(/-/g,''),lead=cuLead(),old=cuInfo(d);
 const ch=lead&&cuFen(d,old)?cuIDiff(old,v,d):'';v.chg=ch?{at:Date.now(),k:ch}:old&&old.chg&&cuFen(d,old)?old.chg:null;
 const ok=await cuPut([{id:'info'+k+'_'+cuMe().replace(/[^A-Za-z0-9_-]/g,'')+(lead?'':'_p'),g:'info'+k,d,z:lead?'all':'att',pv:0,fr:lead?'min':cuInvFr0(),ty:'info',q:'',n:cuReal()?dmMe():meFull(),i:v}]);
 if(!ok)return 0;let dit=0;if(ch&&av)dit=await cuAvis(d);return ok&&(dit?2:1)}
const cuInvFr0=()=>'d_'+(cuAide()[0]||{}).u;
/* L'avis à toute l'église : un petit mot sans contenu, que le serveur transforme en notification */
async function cuAvis(d){if(!cuReal())return 1;try{await fsReq('PATCH','pub/'+chCode()+'/cula/'+d+'/m/'+cuId(),gmF({json:JSON.stringify({t:'culte'}),at:Date.now(),uid:myUid()}));return 1}catch(e){return 0}}
const cuIFin=()=>{const N=ui.cuI;ui.view=N.bk;ui.cuI=null;render();scrollTo(0,0)};
A.cuIOk=async()=>{cuIKeep();const N=ui.cuI;if(!N||N.busy)return;formClr();if(N.inv===2&&!N.nom.trim()){formErr('Écrivez le nom de l’invité, ou gardez le mystère.','#ci2_n');return}
 const v=cuIVal();if(!cuIPlein(v)&&!cuIPlein(cuInfo(N.d))){formErr('Remplissez au moins une case.','#ci2_s');return}N.busy=1;const r=await cuIPut(v,N.av);N.busy=0;if(!r)return;const l=cuLead();cuIFin();toast(!l?'Proposé. Le responsable du culte ou le ministre principal relira.':r===2?'Publié. Toute l’église est prévenue.':'Publié pour toute l’église.')};
A.cuIRm=async()=>{const N=ui.cuI;if(!N||N.busy)return;N.busy=1;const r=await cuIPut(cuI0(),N.av);N.busy=0;if(!r)return;cuIFin();toast('C’est retiré.')};
{const f=render0;render0=function(){if(!cuAsk()&&ui.view&&ui.view.type==='cuin'){if(!ui.cuI||!cuDroit()){ui.view={type:'cond',d:cuNext().d,t:'der'};return f.apply(this,arguments)}tabs();document.getElementById('main').innerHTML=vCuIn();modal();postRender();return}return f.apply(this,arguments)}}
/* La case dans le déroulé : ce que l'église lit déjà, ou ce qui est proposé */
{const f=cuDerT;cuDerT=function(d,L){if(!cuDroit())return f(d,L);const i=cuInfo(d),a=cuLead()&&cuIAtt(d),v=i&&cuMVieux(d,i),s=a?'proposé par '+a.n+', à relire':v?'le déroulé a changé depuis : à publier de nouveau':cuIPlein(i)?cuITx(i):'un culte spécial, un invité, une information… tout est facultatif';
 return `<section class="cs cubx cuto">${csLn(`data-a="cuIn" data-d="${d}"`,'Pour toute l’église',s)}</section>`+f(d,L)}}
{const f=cuInvT;cuInvT=function(d){return f(d)+(cuDroit()&&cuInvs(d).length?`<button class="n2btn ol cuwr" data-a="cuIn" data-d="${d}">Annoncer l’invité à l’église, ou garder le mystère</button>`:'')}}
{const f=dsAtt;dsAtt=function(R){const L=[];try{if(cuPeut()&&cuLead()&&cuIAtt(cuNext().d))L.push({t:'Une annonce du culte attend votre accord',a:`data-a="cuIn" data-d="${cuNext().d}"`,l:'Lire'});}catch(e){}return [...L,...f(R)]}}
/* ---------- L'avis reçu : on arrive sur la page du culte ; chacun peut le couper dans « Quand me déranger ? » ---------- */
{const f=ntGo;ntGo=function(g){if(String(g)!=='culte'||!dmOn())return f(g);A.cuCom()}}
{const f=ntConvs;ntConvs=function(){const L=f();if(!L.some(x=>x.id==='culte'))L.push({id:'culte',ti:'Si une information change',f:'cul',g:'C',c:'bl',d:'toujours'});return L}}
