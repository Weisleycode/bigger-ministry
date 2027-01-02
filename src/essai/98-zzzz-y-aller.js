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
/* ---------- Les transports de chaque ville (2 janv. 2027) ----------
   L'application du réseau local, trouvée par le code postal de l'adresse : [clé, nom, numéro App Store, site].
   Ces applications ne publient aucun lien qui accepte une adresse : on la copie, puis on ouvre leur page (« Ouvrir » si elle est installée, « Obtenir » sinon).
   Citymapper, Plans et Google Maps reçoivent l'adresse. Citymapper veut des coordonnées : yaGeo les demande à la base d'adresses publique (IGN). */
const YAR={idf:['ratp','Bonjour RATP','507107090','https://www.bonjour-ratp.fr/'],lil:['ilevia','Ilévia','429143032','https://www.ilevia.fr/'],lyo:['tcl','TCL','579379606','https://www.tcl.fr/'],mar:['rtm','RTM','734548463','https://www.rtm.fr/']};
const YASN=['sncf','SNCF Connect','343889987','https://www.sncf-connect.com/'];
/* Les codes postaux de la métropole de Lille : le reste du Nord a d'autres réseaux */
const YALI=new Set('000 100 110 112 113 115 116 117 118 120 126 130 134 136 139 150 152 155 160 166 170 175 184 193 200 211 221 223 236 237 242 249 250 251 260 262 263 272 273 274 280 290 320 350 390 420 480 491 493 496 510 520 560 650 700 777 780 790 800 810 814 830 840 890 910 960'.split(' ').map(x=>'59'+x));
const YAVI=[['idf',/^paris( \d+e?r?)?$/],['lil',/^(lille|roubaix|tourcoing|villeneuve d.ascq|wattrelos|marcq en baroeul|lambersart|armentieres|loos|croix|hem)$/],['lyo',/^(lyon( \d+e?r?)?|villeurbanne|venissieux|vaulx en velin|bron|caluire et cuire|saint priest)$/],['mar',/^marseille( \d+e?r?)?$/]];
const YAG=new Map();
const yaCpE=ad=>{const m=String(ad).match(/\b\d{5}\b/g);return m?m[m.length-1]:''},yaCp=ad=>yaCpE(ad)||(YAG.get(ad)||{}).cp||'';
const yaRes=p=>/^(75|77|78|91|92|93|94|95)/.test(p)?'idf':YALI.has(p)?'lil':p.startsWith('69')?'lyo':/^130(0\d|1[0-6])$/.test(p)?'mar':'';
/* Ce qui est écrit passe avant ce que le service d'adresses a trouvé */
function yaVille(ad){const p=yaCpE(ad);if(p)return yaRes(p);
 const v=String(ad).replace(/,?\s*france\s*$/i,'').split(',').pop().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/-/g,' ').trim().toLowerCase();return (YAVI.find(x=>x[1].test(v))||[''])[0]||yaRes(yaCp(ad))}
/* Les villes que Citymapper annonce en France : Paris, Lyon, Lille, Marseille, Toulouse, Nantes, Strasbourg, Bordeaux */
const yaCm=ad=>!!yaVille(ad)||/^(31[0-7]|44[0-8]|67[0-4]|33)/.test(yaCp(ad));
const yaCmU=ad=>{const g=YAG.get(ad);return g&&g.la?`https://citymapper.com/directions?endcoord=${g.la},${g.lo}&endname=${encodeURIComponent(ad)}`:''};
const yaApp=(id,nom,site)=>ntIos()?'https://apps.apple.com/fr/app/id'+id:yaAnd()?'https://play.google.com/store/search?c=apps&q='+encodeURIComponent(nom):site;
const yaLoc=([k,l,id,u])=>[k,l,yaApp(id,l,u),1];
/* Une adresse confiée (pv) n'est jamais envoyée toute seule : Citymapper s'ouvre alors avec l'adresse copiée */
async function yaGeo(ad){if(YAG.has(ad))return;YAG.set(ad,0);try{const r=await fetch('https://data.geopf.fr/geocodage/search/?limit=1&q='+encodeURIComponent(ad),{credentials:'omit',referrerPolicy:'no-referrer'}),f=((await r.json()).features||[])[0];if(!f||!(f.properties.score>.6))return;
  const av=yaVille(ad),[lo,la]=f.geometry.coordinates;YAG.set(ad,{la:+la.toFixed(6),lo:+lo.toFixed(6),cp:f.properties.postcode||''});const M=ui.modal;if(!M||M.type!=='yal'||M.e||yaMo()!=='tr'||yaLit(M).ad!==ad)return;
  /* Le bouton garde sa place sous le doigt : seul son lien change */
  const a=document.querySelector('#modal [data-k=citymapper]');if(a&&av===yaVille(ad)){a.href=yaCmU(ad);a.removeAttribute('data-cop');const s=a.querySelector('small.co');if(s)s.remove()}else if(av!==yaVille(ad))modal()}catch(e){setTimeout(()=>YAG.delete(ad),3e4)}}
/* Le premier de la liste est celui que l'on a choisi la dernière fois ; les transports ont leur propre mémoire.
   Chaque ligne : clé, nom, lien, adresse à coller (1) ou déjà remplie (0), votre choix */
const yaCle=()=>yaMo()==='tr'?'bm-carte-tr':'bm-carte';
function yaCartes(ad,mo){const q=encodeURIComponent(ad),L=[],tr=mo==='tr',v=tr?yaVille(ad):'';
 const go=['google','Google Maps','https://www.google.com/maps/dir/?api=1&destination='+q+(tr?'&travelmode=transit':mo==='pi'?'&travelmode=walking':''),0],pl=['plans','Plans','https://maps.apple.com/?daddr='+q+'&dirflg='+(tr?'r':mo==='pi'?'w':'d'),0];
 if(!mo)L.push(['waze','Waze','https://waze.com/ul?q='+q+'&navigate=yes',0]);
 if(v)L.push(yaLoc(YAR[v]));
 if(tr&&yaCm(ad))L.push(['citymapper','Citymapper',yaCmU(ad)||'https://citymapper.com/',yaCmU(ad)?0:1]);
 if(tr)L.push(...(yaPom()?[pl,yaLoc(YASN),go]:[go,yaLoc(YASN)]));else L.push(go,...(yaPom()?[pl]:[]));
 if(yaAnd())L.push(['autre','Une autre carte du téléphone','geo:0,0?q='+q,0]);
 const c=localStorage.getItem(yaCle());return L.sort((a,b)=>(b[0]===c)-(a[0]===c)).map(x=>[...x,x[0]===c])}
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
 const L=yaCartes(x.ad,mo),plus=L.length>4&&!M.to,V=plus?L.slice(0,3):L,cop=V.some(z=>z[3]);if(mo==='tr'&&!x.pv)yaGeo(x.ad);
 return cad('Vous voulez y aller ?',`${tete}${x.autre?'<p class="yaau">Cette fois, ce n’est pas l’adresse habituelle.</p>':''}${yaModes()}
 ${!x.h||cpageParam()||M.d===T()&&x.dp!=null&&cuNow()>x.dp?'':!x.dp&&x.dp!==0||M.tr?`<div class="yadp"><p>Combien de temps mettez-vous ${yaPar()} ? Vous saurez quand partir.</p>${yaTemps()}</div>`:`<div class="yadp"><p>${x.autre?`Avec vos ${cuTrN(cuTr())} habituelles ${yaPar()}, partez vers <b>${hm(cuHh(x.dp))}</b>. Vérifiez sur la carte.`:`${agUp(cuTrN(cuTr()))} ${yaPar()}. ${yaDepTx(x)}`}</p><button class="dslk" data-a="yaTr">Changer la durée</button></div>`}
 <div class="yal${mo==='tr'?' tr':''}">${V.map(([k,l,u,co,on])=>`<a class="n2btn ${on?'nv':'ol'}" data-a="yaGo" data-k="${k}"${co?' data-cop="1"':''} ${k==='autre'?'':'target="_blank" '}rel="noopener noreferrer" href="${esc(u)}">${l}${on?'<small>votre choix</small>':''}${co?'<small class="co">adresse à coller</small>':''}</a>`).join('')}${plus?`<button class="dslk" data-a="yaTo">Voir les autres applications</button>`:''}</div>${cop?`<p class="prs">« Adresse à coller » : elle se copie toute seule. ${ntIos()?'Sur la page de l’App Store, touchez « Ouvrir », puis collez-la':yaAnd()?'Sur la page de Google Play, ouvrez l’application, puis collez-la':'Il reste à la coller'}.</p>`:''}
 <div class="n2two yad"><button class="n2btn ol" data-a="yaCop">Copier l’adresse</button>${x.pv?'':'<button class="n2btn ol" data-a="yaEnv">Envoyer à quelqu’un</button>'}</div>${x.pv?'<p class="prs">Cette adresse vous est confiée : elle ne s’envoie pas d’ici.</p>':''}`)}
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='yal')return f.apply(this,arguments);document.getElementById('modal').innerHTML=yaFen(M)}}
A.yal=(el,e)=>{const d=el.dataset;ui.modal=d.d?{type:'yal',d:d.d}:{type:'yal',ad:d.ad||'',t:d.t||'',w:d.w||'',pv:!!d.pv};modal()};
A.yaMo=el=>{S.profile.ymo=el.dataset.k;ntSave(1);const m=ui.modal&&ui.modal.type==='yal';if(m){ui.modal.tr=0;yaDer();modal()}else cuRe();const b=document.querySelector(`#${m?'modal':'main'} [data-a=yaMo][data-k="${el.dataset.k}"]`);if(b)b.focus()};
/* La page derrière la fenêtre dit la même heure */
const yaDer=()=>{const M=ui.modal;ui.modal=null;cuRe();ui.modal=M};
A.yaTr=()=>{ui.modal.tr=1;modal()};
/* Le lien s'ouvre de lui-même ; on retient seulement la carte. « .href » n'est pas touché : un iPhone bloque une fenêtre ouverte après coup */
A.yaTo=()=>{ui.modal.to=1;modal();const b=document.querySelectorAll('#modal [data-a=yaGo]')[3];if(b)b.focus()};
A.yaGo=el=>{try{localStorage.setItem(yaCle(),el.dataset.k)}catch(e){}if(el.dataset.cop)A.yaCop();setTimeout(()=>{if(ui.modal&&ui.modal.type==='yal'){ui.modal=null;modal()}},400)};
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
