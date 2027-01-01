/* ---------- « Vous voulez y aller ? » : une seule fenêtre pour toutes les adresses (2 janv. 2027) ----------
   On touche une adresse : choisir sa carte (le choix est retenu sur cet appareil), la copier, l'envoyer à quelqu'un.
   Aucune position suivie, aucune carte à nous. Une page ouverte par un lien ne peut pas savoir quelles applications sont installées :
   on propose, et sans l'application la carte s'ouvre sur internet.
   L'adresse du culte n'est jamais recopiée dans la fenêtre : elle se relit, et suit un culte spécial ou annulé. */
/* o : t (quoi), w (quand), pv (confiée à quelques personnes : elle ne s'envoie pas d'ici) */
const yaB=(ad,o={})=>`data-a="yal" data-ad="${esc(String(ad||'').replace(/\s+/g,' ').trim())}" data-t="${esc(o.t||'')}" data-w="${esc(o.w||'')}"${o.pv?' data-pv="1"':''}`;
const yaCu=d=>`data-a="yal" data-d="${esc(d)}"`;
/* Un lieu écrit à la main peut être « Mon bureau » : on ne propose d'y aller que s'il ressemble à une adresse */
const yaAd=s=>{s=String(s||'');return /\d/.test(s)&&/[a-zà-ÿ]{3}/i.test(s)&&s.trim().length>9};
const YAM=[['','En voiture'],['tr','Transports'],['pi','À pied']];
const yaMo=()=>['tr','pi'].includes((S.profile||{}).ymo)?S.profile.ymo:'';
const yaPar=()=>({tr:'en transports',pi:'à pied'})[yaMo()]||'en voiture';
const yaModes=()=>`<div class="gmrx yamo" role="group" aria-label="Comment y allez-vous ?">${YAM.map(([k,l])=>`<button data-a="yaMo" data-k="${k}" class="${yaMo()===k?'on':''}" aria-pressed="${yaMo()===k}">${l}</button>`).join('')}</div>`;
const yaTemps=()=>`<div class="gmrx cutr" role="group" aria-label="Mon temps de trajet ${yaPar()}">${CUTR.slice(1).map(n=>`<button data-a="cuTraj" data-k="${n}" class="${cuTr()===n?'on':''}" aria-pressed="${cuTr()===n}">${n<60?n+' min':n===60?'1 h':'1 h 30'}</button>`).join('')}</div>`;
const yaAnd=()=>/Android/.test(navigator.userAgent),yaPom=()=>ntIos()||/Mac/.test(navigator.platform||'');
/* Le premier de la liste est celui que l'on a choisi la dernière fois */
function yaCartes(ad,mo){const q=encodeURIComponent(ad),L=[];
 if(!mo)L.push(['waze','Waze','https://waze.com/ul?q='+q+'&navigate=yes']);
 L.push(['google','Google Maps','https://www.google.com/maps/dir/?api=1&destination='+q+(mo==='tr'?'&travelmode=transit':mo==='pi'?'&travelmode=walking':'')]);
 if(yaPom())L.push(['plans','Plans','https://maps.apple.com/?daddr='+q+'&dirflg='+(mo==='tr'?'r':mo==='pi'?'w':'d')]);
 if(yaAnd())L.push(['autre','Une autre carte du téléphone','geo:0,0?q='+q]);
 const c=localStorage.getItem('bm-carte');return L.sort((a,b)=>(b[0]===c)-(a[0]===c)).map(x=>[...x,x[0]===c])}
/* Plusieurs cultes le même jour : celui où je viens, sinon le premier */
const cuMaH=H=>H.includes((S.profile||{}).trajh)?S.profile.trajh:H[0];
function yaLit(M){if(!M.d)return {ad:M.ad,t:M.t,w:M.w,pv:M.pv};const i=cuInfo(M.d)||cuI0(),H=cuHs(M.d,i),c=cuOf(M.d),t=i.spe||(cuSpec(c)?c.t:'Culte'),h=cuMaH(H);
 return {ad:i.non?'':cuAdr(i),t:i.non?'Pas de culte':t,w:fmtL(M.d)+(!i.non&&H.length?' à '+H.map(hm).join(' et '):''),non:i.non,q:i.q,h,dp:h&&!i.non?cuDep(h):null,autre:!!i.ad&&i.ad!==cuEgl().adresse}}
const yaMot=x=>[x.t&&x.w?agUp(x.t)+', '+x.w:agUp(x.t||x.w||''),x.h&&!x.non?cuEgN():'',x.ad,'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.ad)].filter(Boolean).join('\n');
const yaDepTx=x=>`Partez vers <b>${hm(cuHh(x.dp))}</b>. Vous arriverez 15 minutes avant${yaMo()?', le temps de vous installer':', le temps de vous garer'}.`;
function yaFen(M){const x=yaLit(M),mo=yaMo(),env=M.e==='env';
 const cad=(t,b)=>`<div class="ov" data-a="ovClose"><div class="sheet n2sheet yas" role="dialog" aria-modal="true" aria-label="${esc(t)}"><span class="n2grip"></span><h2 class="n2t">${esc(t)}</h2>${b}</div></div>`,qd=[x.t,x.w].filter(Boolean).join(', ');
 if(!x.ad)return cad(x.non?'Pas de culte ce jour-là':'L’adresse manque encore',`<p class="dsital">${esc(agUp(x.non?x.w:qd))}</p><p class="cusa">${x.non?esc([x.q&&(/[.!?…]$/.test(x.q)?x.q:x.q+'.'),cuReprise(M.d)].filter(Boolean).join(' ')):'L’église ne l’a pas encore indiquée. Elle paraîtra ici.'}</p>${cpageParam()?'':`<button class="n2btn nv" data-a="cuCom" data-d="${esc(M.d||'')}">Voir la page du culte</button>`}`);
 const tete=`${qd?`<p class="dsital">${esc(agUp(qd))}</p>`:''}<p class="yaad">${esc(x.ad)}</p>`;
 if(env){const q=encodeURIComponent(yaMot(x));return cad('Envoyer l’adresse',`${tete}<div class="yal"><a class="n2btn nv" data-a="yaFin" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${q}">WhatsApp</a><a class="n2btn ol" data-a="yaFin" href="sms:?&body=${q}">SMS</a>${navigator.share?'<button class="n2btn ol" data-a="yaPart">Une autre application</button>':''}</div><p class="prs">Vous choisissez la personne, puis vous envoyez. Le message contient ${x.w?'le jour, ':''}l’adresse et un lien vers la carte.</p><button class="dslk" data-a="yaRet">Retour</button>`)}
 const L=yaCartes(x.ad,mo);
 return cad('Vous voulez y aller ?',`${tete}${x.autre?'<p class="yaau">Cette fois, ce n’est pas l’adresse habituelle.</p>':''}${yaModes()}
 ${!x.h||cpageParam()||M.d===T()&&x.dp!=null&&cuNow()>x.dp?'':!x.dp&&x.dp!==0||M.tr?`<div class="yadp"><p>Combien de temps mettez-vous ${yaPar()} ? Vous saurez quand partir.</p>${yaTemps()}</div>`:`<div class="yadp"><p>${x.autre?`Avec vos ${cuTrN(cuTr())} habituelles ${yaPar()}, partez vers <b>${hm(cuHh(x.dp))}</b>. Vérifiez sur la carte.`:`${agUp(cuTrN(cuTr()))} ${yaPar()}. ${yaDepTx(x)}`}</p><button class="dslk" data-a="yaTr">Changer la durée</button></div>`}
 <div class="yal">${L.map(([k,l,u,on])=>`<a class="n2btn ${on?'nv':'ol'}" data-a="yaGo" data-k="${k}" ${k==='autre'?'':'target="_blank" '}rel="noopener noreferrer" href="${esc(u)}">${l}${on?'<small>votre choix</small>':''}</a>`).join('')}</div>
 <div class="n2two yad"><button class="n2btn ol" data-a="yaCop">Copier l’adresse</button>${x.pv?'':'<button class="n2btn ol" data-a="yaEnv">Envoyer à quelqu’un</button>'}</div>${x.pv?'<p class="prs">Cette adresse vous est confiée : elle ne s’envoie pas d’ici.</p>':''}`)}
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='yal')return f.apply(this,arguments);document.getElementById('modal').innerHTML=yaFen(M)}}
A.yal=(el,e)=>{const d=el.dataset;ui.modal=d.d?{type:'yal',d:d.d}:{type:'yal',ad:d.ad||'',t:d.t||'',w:d.w||'',pv:!!d.pv};modal()};
A.yaMo=el=>{S.profile.ymo=el.dataset.k;ntSave(1);const m=ui.modal&&ui.modal.type==='yal';if(m){ui.modal.tr=0;yaDer();modal()}else cuRe();const b=document.querySelector(`#${m?'modal':'main'} [data-a=yaMo][data-k="${el.dataset.k}"]`);if(b)b.focus()};
/* La page derrière la fenêtre dit la même heure */
const yaDer=()=>{const M=ui.modal;ui.modal=null;cuRe();ui.modal=M};
A.yaTr=()=>{ui.modal.tr=1;modal()};
/* Le lien s'ouvre de lui-même ; on retient seulement la carte. « .href » n'est pas touché : un iPhone bloque une fenêtre ouverte après coup */
A.yaGo=el=>{try{localStorage.setItem('bm-carte',el.dataset.k)}catch(e){}setTimeout(()=>{if(ui.modal&&ui.modal.type==='yal'){ui.modal=null;modal()}},400)};
A.yaFin=()=>{setTimeout(()=>{if(ui.modal&&ui.modal.type==='yal'){ui.modal=null;modal()}},400)};
A.yaEnv=()=>{ui.modal.e='env';modal()};A.yaRet=()=>{ui.modal.e='';modal()};
A.yaCop=()=>{const a=yaLit(ui.modal).ad,no=()=>toast('Copie refusée : appuyez longtemps sur l’adresse pour la copier');if(navigator.clipboard)navigator.clipboard.writeText(a).then(()=>toast('Adresse copiée'),no);else no()};
A.yaPart=()=>{navigator.share({text:yaMot(yaLit(ui.modal))}).then(()=>A.yaFin(),()=>{})};
A.cuIti=()=>{const n=cuNext();ui.modal={type:'yal',d:ui.cuCd&&ui.cuCd>=T()?ui.cuCd:n?n.d:T()};modal()};
/* Une adresse touchée au clavier, dans la grande case de l'Accueil */
document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.matches&&t.matches('span[data-a=yal]')){e.preventDefault();e.stopPropagation();A.yal(t)}},true);
/* Une nouveauté du culte arrive pendant que la fenêtre est ouverte : elle se corrige */
{const f=cuDoux;cuDoux=function(){if(ui.modal&&ui.modal.type==='yal'&&ui.modal.d)modal();return f.apply(this,arguments)}}
/* Un rendez-vous à une vraie adresse */
{const f=modal0;modal0=function(){f.apply(this,arguments);const M=ui.modal;if(!M||M.type!=='rdv')return;const r=S.rdv.find(x=>x.id===M.id),s=document.querySelector('#modal .sheet');if(r&&s&&r.status==='prévu'&&yaAd(r.lieu))s.insertAdjacentHTML('beforeend',`<button class="n2btn ol" ${yaB(r.lieu,{t:r.title||'Rendez-vous',w:fmtL(r.date)+(r.time?' à '+hm(r.time):''),pv:1})}>Y aller</button>`)}}

/* ---------- L'heure de partir ----------
   La personne donne son temps de trajet une fois. Il part avec ses réglages d'avis, qu'elle seule peut lire ; le serveur fait le reste (fonctions/index.js, departs). */
{const f=ntReg;ntReg=function(){const o=JSON.parse(f()),m=cuTr();if(m)o.tr={c:chCode(),m,h:String(S.profile.trajh||''),v:yaMo()?0:1};return JSON.stringify(o)}}
{const f=ntConvs;ntConvs=function(){const L=f();if(!L.some(x=>x.id==='depart'))L.push({id:'depart',ti:'L’heure de partir',f:'cul',g:'P',c:'bl',d:'toujours'});return L}}
/* « Le soir » n'a pas de sens pour un départ */
{const f=modal0;modal0=function(){f.apply(this,arguments);const M=ui.modal;if(!M||M.type!=='ntCh'||M.k!=='depart')return;const b=document.querySelector('#modal [data-a=ntPut][data-k=soir]');if(b)b.remove();const s=document.querySelector('#modal [data-a=ntPut][data-k=toujours] small');if(s)s.textContent='Un avis un peu avant votre heure de départ.';const m=document.querySelector('#modal [data-a=ntPut][data-k=jamais] small');if(m)m.textContent='Aucun avis. L’heure se lit sur la page du culte.'}}
/* Sous le temps de trajet : ce que cet appareil fera, et rien de plus */
function yaAvis(){if(!cuTr()||!ntReal())return '';if((ntS().c||{}).depart==='jamais')return '<button class="dslk" data-a="n2quiet">Me prévenir quand il faut partir</button>';return ntDev()&&S.nt.on?'<p class="prs">Vous serez prévenu(e) un peu avant votre heure de départ.</p>':'<button class="dslk" data-a="n2quiet">Me prévenir quand il faut partir</button>'}
A.cuQuel=el=>{S.profile.trajh=el.dataset.k;ntSave(1);cuRe()};
{const f=A.cuTraj;A.cuTraj=function(el){const M=ui.modal;if(M&&M.type==='yal'){S.profile[cuTrK()]=+el.dataset.k;M.tr=0;yaDer();modal()}else f.apply(this,arguments);ntSave(1)}}
/* L'avis touché, application ouverte ou fermée : la page du culte, et la même fenêtre par-dessus */
{const f=ntGo;ntGo=function(g){if(String(g)!=='depart'||!dmOn())return f(g);A.cuCom();A.cuIti();cuFPull(1);egPull(1)}}
