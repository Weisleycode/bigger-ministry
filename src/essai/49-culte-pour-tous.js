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
function cuEgl(){const c=churchCfg(),m=cuReal()?egMem():{};return {cultes:(c.cultes||[]).length?c.cultes:Array.isArray(m.cultes)?m.cultes:[],adresse:String(c.adresse||m.adresse||'').slice(0,200),inf:String(c.cuinf||m.inf||'').slice(0,300),ch:[c.cuch,m.ch].filter(x=>/^\d{4}-\d\d-\d\d$/.test(x||'')).sort().pop()||''}}
async function egPull(force){if(!cuReal()||!dmOn()||egBusy||!force&&Date.now()-(egMem().at||0)<(ui.view&&ui.view.type==='eglise'?6e4:18e5))return;egBusy=1;const n0=egN;try{let o={};try{o=JSON.parse((fsRead(await fsReq('GET','pub/'+chCode()+'/events/_page',null,true))||{}).json||'{}')||{}}catch(e){if(!/404|NOT_FOUND/i.test(String(e&&(e.message||e.code||e))))throw e}
  if(egN!==n0)return;/* un envoi est parti entre-temps : cette lecture est déjà vieille */
  const n={at:Date.now(),cultes:(Array.isArray(o.cultes)?o.cultes:[]).filter(x=>x&&JOURS.includes(x.j)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x.h)).slice(0,10).map(x=>({j:x.j,h:x.h,n:cuZS(x.n,80)})),adresse:cuZS(o.adresse,200),inf:cuZS(o.cuinf,300),ch:cuZS(o.cuch,10)},was=egMem();n.ut=was.ut||'';
  localStorage.setItem('bm-egl-'+chCode(),JSON.stringify(n));if(JSON.stringify([was.cultes,was.adresse,was.inf||'',was.ch||''])!==JSON.stringify([n.cultes,n.adresse,n.inf,n.ch]))cuDoux()}catch(e){}finally{egBusy=0}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(!cpageParam())egPull()}catch(e){}}}
/* Un horaire ajouté ou retiré dans l'Administration paraît aussitôt sur la page de l'église */
async function egPub(){if(!cuReal()||!dmOn())return true;const c=churchCfg();egN++;try{/* Hors réseau, la lecture échoue et rien n'est réécrit ; la page entière ne part que si elle n'existe pas */
  const p=fsRead(await fsReq('GET','pub/'+chCode()+'/events/_page',null,true));if(!p||!p.json)return pagePublish();const o=JSON.parse(p.json),pu=k=>((c.vis||{})[k]||'public')==='public';if(pu('cultes')||pu('adresse')){if(pu('cultes')){o.cultes=c.cultes;o.cuinf=c.cuinf||'';o.cuch=c.cuch||''}if(pu('adresse'))o.adresse=c.adresse||'';o.at=Date.now();await fsReq('PATCH','pub/'+chCode()+'/events/_page',fsJson(JSON.stringify(o)))}return true}catch(e){return false}finally{egN++}}
/* Les horaires réguliers d'un jour : le dimanche, ou tout horaire nommé « culte » */
const egHs=d=>cuEgl().cultes.filter(x=>JOURS.indexOf(x.j)===pd(d).getDay()&&(x.j==='Dimanche'||/culte|messe|c[ée]l[ée]bration/i.test(x.n||''))).map(x=>x.h).sort();
{const f=cuList;cuList=function(){const L=f(),t=T();for(let i=0;i<14;i++){const d=addD(t,i),h=egHs(d)[0];if(!h)continue;const x=L.find(y=>y.d===d);if(x)x.h=x.h||h;else L.push({d,h,t:''})}return L.sort((a,b)=>a.d.localeCompare(b.d))}}

/* ---------- La fiche ---------- */
const cuI0=()=>({spe:'',h:'',inv:0,nom:'',q:'',M:[],chg:null,non:0,ad:'',fin:'',gr:''});
function cuISafe(o){o=o&&typeof o==='object'?o:{};const c=o.chg&&typeof o.chg==='object'?{at:+o.chg.at||0,k:cuZS(o.chg.k,60)}:null;
 return {spe:cuZS(o.spe,80),h:/^([01]\d|2[0-3]):[0-5]\d$/.test(o.h)?o.h:'',inv:[1,2].includes(o.inv)?o.inv:0,nom:cuZS(o.nom,80),q:cuZS(o.q,400),M:(Array.isArray(o.M)?o.M:[]).slice(0,30).filter(x=>x&&typeof x==='object').map(x=>({i:cuZS(x.i,20),h:/^\d\d:\d\d$/.test(x.h)?x.h:'',t:cuZS(x.t,80)})),chg:c&&c.at?c:null,non:o.non?1:0,ad:cuZS(o.ad,200),fin:/^\d{4}-\d\d-\d\d$/.test(o.fin)?o.fin:'',gr:cuZS(o.gr,30)}}
const cuIAll=d=>cuFU(cuRaw(d).filter(x=>x.ty==='info'),d).map(x=>({...x,i:cuISafe(x.i)})).sort((a,b)=>b.at-a.at);
const cuIDoc=d=>cuIAll(d).find(x=>x.z==='all');
const cuInfo=d=>(cuIDoc(d)||{}).i||null;
/* Une proposition que personne n'a encore reprise */
const cuIAtt=d=>{const p=cuIDoc(d);return cuIAll(d).find(x=>x.z==='att'&&(!p||x.at>p.at))};
const cuIPlein=i=>!!i&&!!(i.non||i.ad||i.spe||i.h||i.inv||i.q||i.M.length);
const cuITx=i=>i.non?'pas de culte':[i.spe,i.h&&'l’heure',i.ad&&'l’adresse',i.inv===2&&i.nom?i.nom:i.inv?'un invité surprise':'',i.q&&'une information',i.M.length?'le déroulé':''].filter(Boolean).join(', ');
const cuIInv=i=>i.inv===2&&i.nom?'Avec '+i.nom:i.inv?'Avec un invité surprise':'';
/* L'heure de ce culte : celle de la fiche, sinon celle de l'agenda, sinon l'horaire habituel */
const cuAdr=i=>i&&i.ad||cuEgl().adresse;
function cuHs(d,i){if(i&&i.non)return [];if(i&&i.h)return [i.h];const c=cuList().find(x=>x.d===d),e=egHs(d);return c&&c.h&&!e.includes(c.h)?[c.h]:e.length?e:[]}
const cuMn=h=>+h.slice(0,2)*60+ +h.slice(3),cuHh=m=>{m=(m+1440)%1440;return pad(m/60|0)+':'+pad(m%60)};
function cuNow(){const n=new Date();return n.getHours()*60+n.getMinutes()}
/* De la veille à 18 h jusqu'à la fin du culte */
function cuFen(d,i){const m=cuNow();if(d===addD(T(),1))return m>=1080;if(d!==T())return false;const H=cuHs(d,i);return !H.length||m<cuMn(H[H.length-1])+150}

/* ---------- La grande case de l'Accueil ---------- */
const CUTR=[0,10,15,20,25,30,45,60,90];
const cuTr=()=>CUTR.includes(+(S.profile||{}).traj)?+S.profile.traj:0;
const cuTrN=n=>n<60?n+' minutes':n===60?'une heure':'une heure et demie';
/* On arrive un quart d'heure avant ; l'heure de départ tombe toujours sur un nombre rond */
const cuDep=h=>{const t=cuTr();return t?Math.floor((cuMn(h)-t-15)/5)*5:null};
const cuCut=q=>{q=String(q||'').replace(/\s+/g,' ').trim();return q.length>84?q.slice(0,82).replace(/\s+\S*$/,'')+'…':q};
const cuJ=d=>{const n=diff(T(),d);return n>1&&n<7?JOURS[pd(d).getDay()].toLowerCase():cuDN(d).toLowerCase()};
/* Pas de culte ce jour-là : on le dit, avec la raison et le prochain */
function cuReprise(d){const x=cuList().find(y=>y.d>d&&!(cuInfo(y.d)||{}).non&&cuHs(y.d,cuInfo(y.d)).length);return x?`Prochain culte ${fmtL(x.d)} à ${cuHs(x.d,cuInfo(x.d)).map(hm).join(' et ')}.`:''}
const cuCaseN=(d,i)=>dsPic('hall','',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>${esc(agUp(cuJ(d)))}</span><span class="dstt">Pas de culte${diff(T(),d)<7?' '+esc(cuJ(d)):''}</span><span class="dsst mtt">${esc(cuCut(i.q)||cuEgN())}<small class="cuix">${esc(cuReprise(d))}</small></span></span>`,'n2une n2jour cusl',`data-a="cuCom" data-d="${d}"`);
function cuCaseH(d,i,at){i=i||cuI0();if(i.non)return cuCaseN(d,i);const loin=d>addD(T(),1);const H=cuHs(d,i),dm=d>T(),m=at==null?cuNow():at;if(!H.length&&!cuIPlein(i))return '';
 const mh=cuMaH(H),h=dm?mh:mh&&cuMn(mh)>m?mh:H.find(x=>cuMn(x)>m)||H[H.length-1],on=!dm&&h&&m>=cuMn(h),n=i.spe||(on?'Bon culte':'Culte');const dp=h?cuDep(h):null;
 const t=on?n:n+(H.length>1&&(dm||m<cuMn(H[0]))?' à '+H.map(hm).join(' et '):h?' à '+hm(h):'');
 const s=loin?cuEgN():on?'Commencé à '+hm(h)+'.':dp!=null&&(dm||m<=dp)?agUp(cuTrN(cuTr()))+' de trajet : partez vers '+hm(cuHh(dp))+'.':dm?'Prévoyez la route dès ce soir.':dp!=null?'Bonne route, et bon culte.':'Prenez vos précautions pour la route.';
 const x=[cuIInv(i),cuCut(i.q||cuEgl().inf)].filter(Boolean).map(y=>/[.!?…]$/.test(y)?y:y+'.').join(' ');
 return dsPic(dm&&!loin?'night':'dawn','',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>${esc(agUp(cuJ(d)))}${i.chg&&i.chg.k&&!on?' · '+esc(i.chg.k):''}</span><span class="dstt">${esc(t)}</span><span class="dsst mtt">${esc(s)}${!on&&cuAdr(i)?`<small class="cuix"><span class="yaln" role="button" tabindex="0" ${yaCu(d)} aria-label="Y aller : ${esc(cuAdr(i))}">${esc(cuAdr(i))}</span></small>`:''}${x?`<small class="cuix">${esc(x)}</small>`:''}</span></span>`,'n2une n2jour cusl',`data-a="cuCom" data-d="${d}"`)}
/* Une fête de l'agenda donne son nom à la fiche du jour */
const cuIT=d=>{const i=cuInfo(d),c=cuOf(d);return !(i&&(i.spe||i.non))&&cuSpec(c)?{...(i||cuI0()),spe:c.t}:i};
/* Un jour différent de l'habitude : un nom, une heure, une adresse, une information, un invité, ou pas de culte. Ouvrir le déroulé n'y change rien */
const cuDiff=d=>{const i=cuInfo(d);return cuSpec(cuOf(d))||!!i&&!!(i.non||i.ad||i.spe||i.h||i.inv||i.q)};
/* Le culte habituel entre dans la tuile trois jours avant, à 18 h : le jeudi pour un dimanche. Si l'horaire de chaque semaine vient de changer, il y est aussitôt, jusqu'au prochain culte */
const cuTot=d=>{const o=addD(d,-3),t=T(),c=cuEgl().ch;return t>o||t===o&&cuNow()>=1080||!!c&&c>=addD(d,-7)&&diff(t,d)<=7};
/* Un jour différent y paraît dès qu'il est annoncé, quatre semaines à l'avance au plus ; l'agenda, lui, garde tout */
function cuSl(){try{const L=[...new Set(cuList().map(x=>x.d))].filter(d=>{const n=diff(T(),d);return n>=0&&n<=28&&(n||cuFen(d,cuInfo(d)))&&(cuDiff(d)||cuTot(d))}).map(d=>({d,h:cuCaseH(d,cuIT(d))})).filter(x=>x.h),a=L[0];
 if(a){const g=(cuInfo(a.d)||{}).gr,b=L.find(x=>x.d>a.d&&cuDiff(x.d)&&!(g&&(cuInfo(x.d)||{}).gr===g));return {...a,h2:b?b.h:''}}if(cuSansH())return {d:'',h:dsPic('dawn','','<span class="dsin"><span class="dspill n2in"><span class="dot"></span>Le culte</span><span class="dstt">À quelle heure est votre culte ?</span><span class="dsst mtt">Indiquez-le une fois : toute l’église le lira ici.</span></span>','n2une n2jour cuslh','data-a="cuHeu"')}}catch(e){console.warn('culte',e)}return null}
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
function cuPage(){const d=ui.cuCd&&ui.cuCd>=T()?ui.cuCd:cuNext().d,c=cuOf(d),i=cuInfo(d)||cuI0(),L=cuLs(d).filter(x=>x.z==='all'),H=cuHs(d,i),ad=i.non?'':cuAdr(i),t=cuTr(),dp=H[0]&&cuDep(cuMaH(H));
 const P=[...i.M.map(m=>({h:m.h,b:`<div class="cul"><time>${cuHM(m.h)}</time><div><p>${esc(m.t)}</p></div></div>`})),...L.filter(x=>x.ty!=='doc').map(x=>({h:x.h,b:cuRow(x,{lu:1})}))].sort((a,b)=>(a.h||'99').localeCompare(b.h||'99'));
 const sa=[cuIInv(i),i.q,i.non?cuReprise(d):cuEgl().inf].filter(Boolean),ti=i.non?'Pas de culte':i.spe||(cuSpec(c)?c.t:'Le culte');
 return `<div class="cuw prw">${erHero(dsGr('culte','dawn'),agUp(fmtL(d)),ti,i.non?'Exceptionnellement, pas de rendez-vous ce jour-là.'+(cuDroit()?' Touchez pour changer.':''):H.length?'À '+H.map(hm).join(' et ')+(ad?', '+ad.replace(/[.\s]+$/,''):'')+(cuHPeut()?'. Touchez pour changer.':ad?'. Touchez pour y aller.':'. Venez comme vous êtes.'):cuHPeut()?'Touchez pour indiquer l’heure.':`L’heure n’est pas encore indiquée${cuEgN()?' pour '+cuEgN():''}.`,i.non?cuDroit()?`data-a="cuIn" data-d="${d}"`:'':cuHPeut()?'data-a="cuHeu"':ad?'data-a="cuIti"':P.length?'data-a="cuPrg"':'')}${cuHDeux(d,H)}
 <div class="cug">${sa.length?cuBox('À savoir','star','y',sa.map(x=>`<p class="cusa">${esc(x)}</p>`).join('')):''}
 ${i.non?'':cuBox('Venir au culte','home','g',`${ad?`<button class="yaln yapg" ${yaCu(d)} aria-label="Y aller : ${esc(ad)}">${esc(ad)}</button>`:''}<p class="cusa">${t?`${agUp(cuTrN(t))} de trajet${dp!=null?`, partez vers <b>${hm(cuHh(dp))}</b>`:''}.`:'Combien de temps mettez-vous pour venir ?'}</p><div class="gmrx cutr" role="group" aria-label="Mon trajet">${CUTR.slice(1).map(n=>`<button data-a="cuTraj" data-k="${n}" class="${t===n?'on':''}" aria-pressed="${t===n}">${n<60?n+' min':n===60?'1 h':'1 h 30'}</button>`).join('')}</div>${H.length>1&&t?`<p class="cusa yaqu">Vous venez à quel culte ?</p><div class="gmrx cutr" role="group" aria-label="Mon culte">${H.map(x=>`<button data-a="cuQuel" data-k="${x}" class="${cuMaH(H)===x?'on':''}" aria-pressed="${cuMaH(H)===x}">${hm(x)}</button>`).join('')}</div>`:''}${yaAvis()}`,ad?`<button class="n2pl nv" ${yaCu(d)}>Y aller</button>`:cuReal()&&(isAdm()||cuMp())?'<button class="n2pl nv" data-a="cuHeu">Indiquer l’adresse</button>':'')}</div>
 ${P.length?`<section class="cs cubx cupr"><div class="csh"><i class="n">${N2(ERI.cal,20)}</i><b>Le programme</b></div>${P.map(x=>x.b).join('')}</section>`:i.non?'':cuPrV(d)}${cuAutres(d)}
 ${cuFicL(L)?`<div class="cug">${cuFicL(L)}</div>`:''}${cuDroit()?`<button class="n2btn ol cuwr" data-a="cuIn" data-d="${d}">${cuIPlein(i)?'Modifier':'Changer'} ce jour-là</button>`:''}</div>`}
/* Pas encore de programme : à qui le prépare, on dit le geste suivant ; aux autres, qui s'en occupe */
function cuPrV(d){if(!cuDroit())return cuVide('Le programme','Il est en préparation','L’équipe du culte l’écrit, puis l’ouvre à tous. Vous le lirez ici.');const n=cuMoms(d).length;
 return erHero(dsGr('programme','hall'),'Le programme',n?'Ouvrir le programme à tous':'Préparer le programme',n?`${n} moment${n>1?'s sont prêts':' est prêt'}. Vous choisissez ce que l’église lira ici.`:'Ajoutez les moments du culte au déroulé : toute l’église les lira ici.',n?`data-a="cuIn" data-d="${d}" data-m="1"`:`data-a="cond" data-k="${d}"`).replace('class="','class="cuvd ')}
A.cuPrg=()=>{const e=document.querySelector('#main .cupr');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})};
A.cuTraj=el=>{const n=+el.dataset.k;S.profile.traj=cuTr()===n?0:n;save();cuRe()};

/* ---------- Conducteur › Pour toute l'église : tout est facultatif ---------- */
const cuMoms=d=>{const c=(S.conducteurs||{})[d];if(cuReal()&&!(c&&c.length))return [];return condText(d).map(([h,m])=>({i:cuZS(m.id,20),h,t:cuZS(m.title,80)})).filter(m=>m.t)};
/* Le déroulé a-t-il bougé depuis qu'on l'a montré ? */
const cuMVieux=(d,i)=>{const M=cuMoms(d);return i.M.length>0&&M.length>0&&i.M.some(x=>{const m=M.find(y=>y.i===x.i);return !m||m.h!==x.h||m.t!==x.t})};
A.cuIn=el=>{const d=el&&el.dataset&&el.dataset.d||ui.view&&ui.view.d||cuNext().d,a=cuLead()&&cuIAtt(d),i=a?a.i:cuInfo(d)||cuI0(),M=cuMoms(d),b=ui.view&&ui.view.type==='eglise'?{type:'eglise'}:{type:'cond',d,t:'der'};
 const us=cuHs(d,cuI0()),ser=cuSerie(d,i.fin);
 ui.cuI={d,bk:ui.view&&ui.view.type==='cuin'&&ui.cuI?ui.cuI.bk:b,us,mo:i.non?'non':cuIPlein(i)&&!i.spe&&!i.h&&!i.ad&&i.q?'inf':'spe',n:i.fin>d&&ser.length>3?0:ser.length,fin:i.fin>d?i.fin:'',gr:i.gr||cuId(),ad:i.ad||cuEgl().adresse,aut:0,plus:i.inv||i.M.length||el&&el.dataset&&el.dataset.m?1:0,de:a?a.n:'',spe:i.spe,h:i.h||(us.length===1?us[0]:''),inv:i.inv,nom:i.nom||((cuInvs(d)[0]||{}).n||''),q:i.q,mt:i.M.length||el&&el.dataset&&el.dataset.m&&M.length?1:0,off:i.M.length?M.filter(m=>!i.M.some(x=>x.i===m.i)).map(m=>m.i):[],av:1};ui.view={type:'cuin',d};render();scrollTo(0,0)};NAV.push('cuIn');
const cuIKeep=()=>{const N=ui.cuI;if(!N)return;[['ci2_s','spe'],['ci2_h','h'],['ci2_n','nom'],['ci2_q','q'],['ci2_a','ad'],['ci2_f','fin']].forEach(([id,k])=>{const e=document.getElementById(id);if(e)N[k]=e.value})};
const cuIVal=()=>{const N=ui.cuI,p=cuInfo(N.d),S0=N.mo==='spe',B={fin:cuIFinD(N),gr:N.gr,chg:p&&p.chg};if(N.mo==='non')return cuISafe({...B,non:1,q:N.q.trim()});return cuISafe({...B,spe:S0?N.spe.trim():'',h:S0&&!(N.us.length===1&&N.h===N.us[0])?N.h:'',ad:S0&&N.ad.trim()!==cuEgl().adresse?N.ad.trim():'',inv:N.inv===2&&!N.nom.trim()?1:N.inv,nom:N.inv===2?N.nom.trim():'',q:N.q.trim(),M:N.mt?cuMoms(N.d).filter(m=>!N.off.includes(m.i)):[]})};
const cuIPrev=()=>{const N=ui.cuI,i={...cuIVal(),chg:null};return cuCaseH(N.d,i,N.d>T()?1080:0)||'<p class="prs">L’heure du culte manque : écrivez-la ici pour ce jour seulement, ou réglez l’heure habituelle.</p>'};
function vCuIn(){const N=ui.cuI,d=N.d,M=cuMoms(d),H=N.us,pr=cuIPrev0(N),sw=(k,t,s)=>`<button class="ntsw" role="switch" aria-checked="${!!N[k]}" data-a="cuITg" data-k="${k}"><span><b>${t}</b><small>${s}</small></span><i></i></button>`;
 const ch=(a,L,on)=>L.map(([k,l])=>`<button data-a="${a}" data-k="${k}" class="${on(k)?'on':''}" aria-pressed="${!!on(k)}">${l}</button>`).join(''),non=N.mo==='non',spe=N.mo==='spe',reg=egHs(d).length>0,J=JOURS[pd(d).getDay()].toLowerCase();
 dsTitle('Conducteur','Pour toute l’église','pour le '+fmtL(d));
 return `<div class="n2full prw" data-keep="1"><div class="prg"><section class="cs prf">${N.de?`<p class="prs"><b>Proposé par ${esc(N.de)}.</b> Relisez, changez si besoin, puis publiez.</p>`:''}
 <h3>Quel jour ?</h3><div class="gmrx" role="group" aria-label="Quel jour">${ch('cuIJour',cuDates(d).map(x=>[x,esc(agUp(pd(x).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})))]),k=>k===d&&!N.aut)}<button data-a="cuIAut" class="${N.aut?'on':''}" aria-pressed="${!!N.aut}">Une autre date</button></div>${N.aut?`<input id="ci2_d" type="date" min="${T()}" aria-label="La date" class="cuinn">`:''}
 <h3>Ce jour-là</h3><div class="gmrx" role="group" aria-label="Ce jour-là">${ch('cuIMo',[['spe','Culte spécial'],['inf','Ajouter une info'],...(reg||cuHs(d,cuI0()).length?[['non','Pas de culte']]:[])],k=>k===N.mo)}</div>
 ${spe?`<p class="prs">${H.length?'Tout est repris du culte habituel. Changez seulement ce qui est différent.':'Ce n’est pas un jour de culte habituel : indiquez l’heure.'}</p><h3><label for="ci2_s">Son nom</label></h3><input id="ci2_s" maxlength="80" value="${esc(N.spe)}" placeholder="Culte de Noël">`:''}
 <h3><label for="ci2_q">${non?'Pourquoi ? Si vous voulez':spe?'Ce que l’on va y faire':'L’information'}</label></h3><textarea id="ci2_q" rows="3" maxlength="400" placeholder="${non?'Nous serons tous à la convention.':spe?'Chants de Noël avec les enfants, puis un goûter.':'Apportez un plat à partager pour le repas.'}">${esc(N.q)}</textarea>
 ${spe?`<h3><label for="ci2_h">L’heure</label></h3><input id="ci2_h" type="time" value="${esc(N.h)}">${H.length?`<p class="prs">D’habitude : ${esc(H.map(hm).join(' et '))}.</p>`:''}<h3><label for="ci2_a">L’adresse</label></h3><input id="ci2_a" maxlength="200" value="${esc(N.ad)}" placeholder="Numéro, rue, ville" autocomplete="off">`:''}
 ${reg?`<h3>Pour combien de ${J}s ?</h3><div class="gmrx" role="group" aria-label="Pour combien de temps">${ch('cuINb',[[1,'1'],[2,'2'],[3,'3'],[0,'Jusqu’à une date']],k=>k===N.n)}</div>${N.n?'':`<input id="ci2_f" type="date" min="${addD(d,7)}" max="${addD(d,364)}" value="${esc(N.fin)}" aria-label="Jusqu’à quelle date" class="cuinn">`}<p class="prs" id="cuSer">${cuSerTx(N)}</p>`:''}</section>
 <section class="cs prf">${non?'':!N.plus?'<button class="dslk cuplus" data-a="cuIPlus">Ajouter un invité ou montrer le déroulé</button>':`<h3>Un invité ?</h3><div class="gmrx" role="group" aria-label="L’invité">${ch('cuIInvK',[[0,'Ne rien dire'],[1,'Garder le mystère'],[2,'Dire son nom']],k=>k===N.inv)}</div>${N.inv===1?'<p class="prs">L’église lira « Avec un invité surprise ».</p>':N.inv===2?`<input id="ci2_n" maxlength="80" value="${esc(N.nom)}" placeholder="Pasteur invité" aria-label="Le nom de l’invité" class="cuinn">`:''}
 <h3>Le déroulé</h3>${M.length?`<div class="cusw cusw1">${sw('mt','Montrer le déroulé','les moments et leurs heures, sans les noms')}</div>${N.mt?`<div class="cumt">${M.map(m=>{const on=!N.off.includes(m.i);return `<button class="${on?'on':''}" role="checkbox" aria-checked="${on}" data-a="cuIMom" data-k="${esc(m.i)}"><i>${on?N2('<path d="M5 12l5 5 9-10"/>',16):''}</i><em>${cuHM(m.h)}</em><span>${esc(m.t)}</span></button>`}).join('')}</div><p class="prs">Touchez un moment pour ne pas le montrer. Pour un vrai secret, écrivez plutôt une surprise dans le déroulé.</p>`:''}`:'<p class="prs">Le déroulé n’est pas encore préparé. Vous pourrez l’ouvrir à tous plus tard.</p><button class="dslk" data-a="cond" data-k="'+d+'">Préparer le déroulé</button>'}`}
 <h3>Ce que l’église lira sur l’Accueil</h3><div id="cuPrev" inert>${cuIPrev()}</div>
 ${pr&&cuLead()?`<div class="cusw">${sw('av','Prévenir toute l’église','si quelque chose change, chacun reçoit un avis')}</div>`:''}
 <button class="n2btn nv" data-a="cuIOk">${cuLead()?'Enregistrer':'Proposer'}</button>${cuLead()?cuIPlein(cuInfo(d))?'<button class="dslk cudl" data-a="cuIRm">Revenir au culte habituel</button>':'':'<p class="prs">Le responsable du culte ou le ministre principal relira avant de publier.</p>'}</section></div></div>`}
A.cuIJour=el=>A.cuIn({dataset:{d:el.dataset.k}});
A.cuIAut=()=>{cuIKeep();ui.cuI.aut=ui.cuI.aut?0:1;cuRe();const e=document.getElementById('ci2_d');if(e)e.focus()};
A.cuIPlus=()=>{cuIKeep();ui.cuI.plus=1;cuRe()};
A.cuIMo=el=>{cuIKeep();ui.cuI.mo=el.dataset.k;formClr();cuRe()};
A.cuINb=el=>{cuIKeep();const N=ui.cuI;N.n=+el.dataset.k;if(!N.n&&!(N.fin>N.d))N.fin=addD(N.d,21);cuRe()};
document.addEventListener('change',e=>{const i=e.target&&e.target.id,v=e.target&&e.target.value;if(!ui.cuI||!ui.view||ui.view.type!=='cuin')return;if(i==='ci2_d'&&/^\d{4}-\d\d-\d\d$/.test(v)&&v>=T()&&v<=addD(T(),730))A.cuIn({dataset:{d:v}});if(i==='ci2_f'){cuIKeep();const p=document.getElementById('cuSer');if(p)p.innerHTML=cuSerTx(ui.cuI)}});
/* L'avis à tous : si c'est tout proche, ou s'il n'y a pas de culte cette semaine */
const cuIPrev0=N=>cuFen(N.d,cuInfo(N.d))||diff(T(),N.d)<=7&&(N.mo==='non'||!!(cuInfo(N.d)||{}).non);
/* Une fiche peut durer plusieurs semaines : chaque date a la sienne, et après la dernière l'habitude reprend d'elle-même */
function cuSerie(d,fin){const L=[d];if(fin&&egHs(d).length)for(let x=addD(d,7),n=0;x<=fin&&n<52;x=addD(x,7),n++)if(egHs(x).length)L.push(x);return L}
const cuIFinD=N=>egHs(N.d).length?N.n?addD(N.d,7*(N.n-1)):N.fin>N.d?N.fin:N.d:N.d;
const cuIAutre=(x,gr)=>{const o=cuInfo(x);return cuIPlein(o)&&o.gr!==gr};
function cuSerTx(N){const L=cuSerie(N.d,cuIFinD(N)),G=L.filter(x=>x!==N.d&&cuIAutre(x,N.gr)),z=L[L.length-1];return `${L.length>1?`Du ${esc(fmtL(N.d))} au ${esc(fmtL(z))}. `:''}Le culte habituel reprend tout seul le ${esc(fmtL(addD(z,7)))}.${G.length?` ${G.map(x=>'Le '+esc(fmtL(x))).join(', ')} garde ce qui y est déjà écrit.`:''}`}
/* Les jours à proposer : les prochains cultes habituels, ceux déjà annoncés, et celui que l'on change */
function cuDates(d){const S1=new Set([d]);for(let i=0,n=0;i<35&&n<4;i++){const x=addD(T(),i);if(egHs(x).length){S1.add(x);n++}}cuInfD().forEach(x=>S1.add(x));return [...S1].sort().slice(0,8)}
/* Les cultes spéciaux à venir, dans Communauté › Culte */
function cuAutres(d){const L=cuList().filter(x=>x.d!==d&&(cuSpec(x)||(cuInfo(x.d)||{}).spe||(cuInfo(x.d)||{}).non)).slice(0,5);return L.length?cuBox('À venir','star','y',L.map(x=>{const i=cuInfo(x.d)||{},H=cuHs(x.d,i);return csLn(`data-a="cuCom" data-d="${x.d}"`,i.non?'Pas de culte':i.spe||x.t,fmtL(x.d)+(H.length?' à '+H.map(hm).join(' et '):''))}).join('')):''}

/* ---------- Les fiches des semaines à venir, lues d'un coup ---------- */
let cuF=null,cuFT=0,cuFB=0;const cuFK=()=>'bm-cuf-'+chCode()+'-'+myUid();
function cuFL(){if(!cuReal())return ((S.cuDx||{}).L||[]).filter(x=>x.ty==='info'&&x.z==='all');if(!cuF){cuF=[];try{const o=JSON.parse(localStorage.getItem(cuFK())||'[]');if(Array.isArray(o))cuF=o}catch(e){}}return cuF}
const cuFG=L=>{cuF=L.filter(x=>x.d>=T());try{localStorage.setItem(cuFK(),JSON.stringify(cuF))}catch(e){}};
function cuFU(L,d){if(!cuReal())return L;const M=new Map();[...L,...cuFL().filter(x=>x.d===d)].forEach(x=>{const o=M.get(x.id);if(!o||o.at<x.at)M.set(x.id,x)});return [...M.values()]}
/* Sans passer par la liste des cultes, qui s'en sert elle-même */
const cuInfK=d=>{let b=null;cuFU(Object.prototype.hasOwnProperty.call(cuD.L,d)?cuD.L[d].filter(x=>x.ty==='info'&&x.z==='all'):[],d).concat(cuReal()?[]:cuFL().filter(x=>x.d===d)).forEach(x=>{if(!b||x.at>b.at)b=x});return b?cuISafe(b.i):null};
const cuInfD=()=>{const s=new Set(cuFL().map(x=>x.d));return [...s].filter(d=>d>=T()&&cuIPlein(cuInfK(d))).sort()};
/* Une fenêtre ouverte ou un texte en cours : on attend qu'il soit fini, puis l'écran se met à jour */
let cuDT=0;function cuDoux(){clearTimeout(cuDT);if(ui.modal||daOccupe()){cuDT=setTimeout(cuDoux,1200);return}if(!ui.view||['eglise','cal'].includes(ui.view.type))cuRe()}
/* Les fiches ont un nom qui commence par leur date : une seule lecture les donne toutes, d'aujourd'hui à la dernière */
async function cuFPull(force){if(!cuReal()||!dmOn()||cuFB||cpageParam()||!force&&Date.now()-cuFT<60000)return;cuFB=1;cuFT=Date.now();const n0=egN;try{const b=FS.replace(/\/$/,''),R=k=>({fieldFilter:{field:{fieldPath:'__name__'},op:k[0],value:{referenceValue:b.slice(b.indexOf('projects/')).replace('%28default%29','(default)')+'/pub/'+chCode()+'/cul/'+k[1]}}});
  const j=await fsReq('POST','pub/'+chCode()+':runQuery',{structuredQuery:{from:[{collectionId:'cul'}],where:{compositeFilter:{op:'AND',filters:[{fieldFilter:{field:{fieldPath:'z'},op:'EQUAL',value:{stringValue:'all'}}},R(['GREATER_THAN_OR_EQUAL','info'+T().replace(/-/g,'')]),R(['LESS_THAN','infp'])]}},limit:200}});
  if(egN!==n0)return;const L=(Array.isArray(j)?j:[]).filter(x=>x.document).map(x=>cuFrom(x.document)).filter(x=>x.ty==='info'),a=JSON.stringify(cuFL());cuFG(L);if(a!==JSON.stringify(cuF))cuDoux()}catch(e){}finally{cuFB=0}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{cuFPull()}catch(e){}}}
setInterval(()=>{if(document.visibilityState==='visible'&&(!ui.view||['eglise','cal'].includes(ui.view.type)))cuFPull()},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(()=>cuFPull(1),700)});
{const f=A.clOut;A.clOut=function(){try{localStorage.removeItem(cuFK())}catch(e){}cuF=null;cuFT=0;return f.apply(this,arguments)}}

/* ---------- Dans l'agenda de chacun, chaque semaine ---------- */
let cuAgN=0;
{const f=calItems;calItems=function(a,b){const L=f.apply(this,arguments);if(cuAgN||b<T())return L;let R=L;try{const long=diff(a,b)>120;let vu=0;
  for(let d=a<T()?T():a,n=0;d<=b&&n<400;d=addD(d,1),n++){const i=cuInfK(d),H=egHs(d);if(!H.length&&!cuIPlein(i))continue;const ev=R.some(x=>x.d===d&&x.kind==='culte');
   if(i&&i.non){R=R.filter(x=>!(x.d===d&&x.kind==='culte'));R.push({d,time:'',title:'Pas de culte',kind:'culte',id:'cu'+d,src:'cu',sp:1});continue}if(ev)continue;const sp=!!(i&&i.spe);if(long&&!sp&&vu++)continue;
   const E=cuEgl().cultes;(i&&i.h?[i.h]:H).forEach(h=>{const e=E.find(x=>x.h===h&&x.j===JOURS[pd(d).getDay()]);R.push({d,time:h,title:sp?i.spe:e&&/culte|messe|c[ée]l[ée]bration/i.test(e.n)?e.n:'Culte',kind:'culte',id:'cu'+d+h,src:'cu',sp:sp?1:0})})}}catch(e){console.warn('culte',e)}
  return R===L&&R.length<2?R:R.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')))}}
{const f=cuList;cuList=function(){cuAgN++;let L;try{L=f.apply(this,arguments)}finally{cuAgN--}cuInfD().forEach(d=>{const i=cuInfK(d);if(!L.some(x=>x.d===d))L.push({d,h:i.h,t:''})});return L.sort((a,b)=>a.d.localeCompare(b.d))}}
OU.unshift([/^pour toute l'eglise$/,'star','dawn','Ce que chacun lira avant de venir']);
A.cuITg=el=>{cuIKeep();const k=el.dataset.k;ui.cuI[k]=ui.cuI[k]?0:1;cuRe()};
A.cuIInvK=el=>{cuIKeep();ui.cuI.inv=+el.dataset.k;cuRe()};
A.cuIMom=el=>{cuIKeep();const O=ui.cuI.off,k=el.dataset.k,i=O.indexOf(k);if(i>=0)O.splice(i,1);else O.push(k);cuRe()};
document.addEventListener('input',e=>{if(!ui.cuI||!/^ci2_/.test(e.target&&e.target.id||''))return;cuIKeep();const p=document.getElementById('cuPrev');if(p)p.innerHTML=cuIPrev()});
/* Ce qui a changé, en peu de mots */
function cuIDiff(a,b,d){a=a||cuI0();if(!a.non!==!b.non)return b.non?'pas de culte':'le culte a lieu';if(cuHs(d,a).join()!==cuHs(d,b).join())return 'l’heure a changé';if(a.ad!==b.ad)return 'l’adresse a changé';if(a.spe!==b.spe||a.inv!==b.inv||a.nom!==b.nom||a.q!==b.q)return 'du nouveau';return ''}
async function cuIPut(v,av){const N=ui.cuI,d=N.d,lead=cuLead(),old=cuInfo(d);
 const near=cuFen(d,old)||diff(T(),d)<=7&&!!(v.non||old&&old.non),ch=lead&&near?cuIDiff(old,v,d):'';v.chg=ch?{at:Date.now(),k:ch}:old&&old.chg&&cuFen(d,old)?old.chg:null;
 const me=cuMe().replace(/[^A-Za-z0-9_-]/g,''),une=(x,i)=>({id:'info'+x.replace(/-/g,'')+'_'+me+(lead?'':'_p'),g:'info'+x.replace(/-/g,''),d:x,z:lead?'all':'att',pv:0,fr:lead?'min':cuInvFr0(),ty:'info',q:'',n:cuReal()?dmMe():meFull(),i});
 const pl=cuIPlein(v),L=[une(d,pl?v:cuI0())];if(!pl)L[0].i.chg=v.chg;if(lead){const D=pl?cuSerie(d,v.fin):[d],M0=x=>(cuInfo(x)||{M:[]}).M;D.slice(1).forEach(x=>{if(!cuIAutre(x,v.gr))L.push(une(x,{...v,M:v.non?[]:M0(x),chg:null}))});if(old&&old.gr&&old.fin>d)cuSerie(d,old.fin).forEach(x=>{if(!D.includes(x)&&(cuInfo(x)||{}).gr===old.gr)L.push(une(x,cuI0()))})}
 const ok=await cuPut(L);
 if(!ok)return 0;let dit=0;if(ch&&av)dit=await cuAvis(d);return ok&&(dit?2:1)}
const cuInvFr0=()=>'d_'+(cuAide()[0]||{}).u;
/* L'avis à toute l'église : un petit mot sans contenu, que le serveur transforme en notification */
async function cuAvis(d){if(!cuReal())return 1;try{await fsReq('PATCH','pub/'+chCode()+'/cula/'+d+'/m/'+cuId(),gmF({json:JSON.stringify({t:'culte'}),at:Date.now(),uid:myUid()}));return 1}catch(e){return 0}}
const cuIFin=()=>{const N=ui.cuI;ui.slI=0;ui.view=N.bk;ui.cuI=null;render();scrollTo(0,0)};
A.cuIOk=async()=>{cuIKeep();const N=ui.cuI;if(!N||N.busy)return;formClr();if(N.inv===2&&!N.nom.trim()){formErr('Écrivez le nom de l’invité, ou gardez le mystère.','#ci2_n');return}
 if(N.mo==='spe'&&!N.h&&!N.us.length){formErr('Il manque l’heure.','#ci2_h');return}if(N.mo==='inf'&&!N.q.trim()&&!N.inv&&!N.mt){formErr('Écrivez l’information.','#ci2_q');return}if(!N.n&&!(N.fin>N.d)&&egHs(N.d).length){formErr('Choisissez la dernière date.','#ci2_f');return}
 const v=cuIVal();if(!cuIPlein(v)&&!cuIPlein(cuInfo(N.d))){formErr('Changez au moins une chose : le nom, l’heure, l’adresse ou ce que l’on va y faire.','#ci2_s');return}N.busy=1;const r=await cuIPut(v,N.av);N.busy=0;if(!r)return;const l=cuLead();cuIFin();toast(!l?'Proposé. Le responsable du culte ou le ministre principal relira.':r===2?'Enregistré. Toute l’église est prévenue.':'Enregistré. Toute l’église le lit.')};
A.cuIRm=async()=>{const N=ui.cuI;if(!N||N.busy)return;N.busy=1;const r=await cuIPut(cuI0(),N.av);N.busy=0;if(!r)return;cuIFin();toast('Le culte habituel est de retour.')};
{const f=render0;render0=function(){if(!cuAsk()&&ui.view&&ui.view.type==='cuin'){if(!ui.cuI||!cuDroit()){ui.view={type:'cond',d:cuNext().d,t:'der'};return f.apply(this,arguments)}tabs();document.getElementById('main').innerHTML=vCuIn();modal();postRender();return}return f.apply(this,arguments)}}
/* La case dans le déroulé : ce que l'église lit déjà, ou ce qui est proposé */
{const f=cuDerT;cuDerT=function(d,L){if(!cuDroit())return f(d,L);const i=cuInfo(d),a=cuLead()&&cuIAtt(d),v=i&&cuMVieux(d,i),s=a?'proposé par '+a.n+', à relire':v?'le déroulé a changé depuis : à publier de nouveau':cuIPlein(i)?cuITx(i):'un culte spécial, un invité, une information… tout est facultatif';
 return `<section class="cs cubx cuto">${csLn(`data-a="cuIn" data-d="${d}"`,'Pour toute l’église',s)}</section>`+f(d,L)}}
{const f=cuInvT;cuInvT=function(d){return f(d)+(cuDroit()&&cuInvs(d).length?`<button class="n2btn ol cuwr" data-a="cuIn" data-d="${d}">Annoncer l’invité à l’église, ou garder le mystère</button>`:'')}}
{const f=dsAtt;dsAtt=function(R){const L=[];try{if(cuPeut()&&cuLead()&&cuIAtt(cuNext().d))L.push({t:'Une annonce du culte attend votre accord',a:`data-a="cuIn" data-d="${cuNext().d}"`,l:'Lire'});}catch(e){}return [...L,...f(R)]}}
/* ---------- L'avis reçu : on arrive sur la page du culte ; chacun peut le couper dans « Quand me déranger ? » ---------- */
{const f=ntGo;ntGo=function(g){if(String(g)!=='culte'||!dmOn())return f(g);A.cuCom()}}
{const f=ntConvs;ntConvs=function(){const L=f();if(!L.some(x=>x.id==='culte'))L.push({id:'culte',ti:'Si une information change',f:'cul',g:'C',c:'bl',d:'toujours'});return L}}
