/* ---------- Tout voir avant l'essai (30 déc. 2026) ----------
   Qui peut ouvrir un outil pour l'église peut d'abord les regarder tous, dans son seul compte. L'église n'en sait rien : le choix reste dans l'espace de la personne.
   Un outil vu ainsi ne parle à personne : ce qu'il enverrait est arrêté ici, avant de partir. Le jour de l'essai, tout se referme seul. */
const VRJ='2027-01-04',VRNON=['prix','maison'],voirOn=()=>{const v=S.ouvVoir;return !!(v&&ME&&ME.real&&v.c===chCode()&&T()<=v.f&&triPeut())};
const voirBase=estOuvert,voirSeul=k=>!!TRI[k]&&!VRNON.includes(k)&&!voirBase(k)&&voirOn();
estOuvert=function(k){return voirBase(k)||voirSeul(k)};
/* Ce que chaque outil envoie : [adresses, sortes de messages] */
const VRP='^pub/[^/]+/',VRE={cours:[VRP+'(crs|crp)/'],cellules:[VRP+'(cel/|acl/cel|events/_cells)'],evang:['',/^evgj?$/],partage:[VRP+'part/'],entreeglises:['^rg/|'+VRP+'rel/'],direct:['^reu/|'+VRP+'((dir|reu|ouv)/|acl/ouv)'],gouvernance:['',/^gov$/],publications:[VRP+'(sui|cra|vit)/|'+VRP+'acl/res'],radio:[VRP+'radc?/']};
function voirRetient(m,p,b){if(m==='GET'||/:runQuery/.test(p)||!voirOn())return false;const K=((((b||{}).fields||{}).kind)||{}).stringValue||'';
 if(ui.view&&ui.view.type==='gov'&&voirSeul('gouvernance')&&!/^users\//.test(p))return true;
 return Object.keys(VRE).some(k=>voirSeul(k)&&!(k==='partage'&&voirBase('direct'))&&(VRE[k][0]&&new RegExp(VRE[k][0]).test(p)||VRE[k][1]&&/\/feed\//.test(p)&&VRE[k][1].test(K)))}
const VRT='Vous regardez seulement : rien n’est parti. Pour vous en servir vraiment, ouvrez l’outil pour l’église.';let voDit=0,voTap=0;
['pointerdown','keydown','click'].forEach(e=>addEventListener(e,()=>{voTap=Date.now()},true));
{const f=toast;toast=function(m){return f.call(this,Date.now()-voDit<1500?VRT:m)}}
{const f=fsReq;fsReq=async function(m,p,b){if(!voirRetient(m,String(p),b))return f.apply(this,arguments);if(Date.now()-voTap<2500){voDit=Date.now();toast(VRT)}const e=new Error('aperçu');e.code=403;throw e}}
/* Aucun argent, même simulé */
['planPay','giveOk'].forEach(a=>{const f=A[a];if(f)A[a]=function(){if(voirOn()){ui.modal=null;modal();return toast('Vous regardez seulement : aucun paiement n’a été fait.')}return f.apply(this,arguments)}});
A.voirOn=()=>{if(!triPeut())return;S.ouvVoir={c:chCode(),f:T()<VRJ?addD(VRJ,-1):T()};save();render();toast('Tout est visible, dans votre compte seulement.')};
A.voirOff=()=>{delete S.ouvVoir;save();render();toast('Refermé. Vous voyez de nouveau ce que voit votre église.')};
/* Où regarder, et ce qui n'est pas encore réel */
const VRX={radio:['Les droits des chants ne sont pas réglés.',()=>A.rad(E0)],conseils:['Un exemple d’écran.',()=>A.eqGo({dataset:{k:'conseils'}})],abonnement:['Aucun paiement n’est branché.',()=>A.eqGo({dataset:{k:'abo'}})],dons:['Aucun paiement n’est branché.',()=>A.give(E0)],cotisations:['Dans l’espace Trésorerie.'],recus:['Dans l’espace Trésorerie.'],niveaux:['Dans l’espace Trésorerie.']};
/* Ces deux-là écrivent dans ce qui sert déjà : le service, et l'agenda qui dit quand on est pris. On le dit, plutôt que de le bloquer. */
const VRV={plans:'Ce que vous y écrivez est gardé pour de vrai, avec les plans du service.',deplacements:'Une date notée ici compte pour de vrai dans votre agenda.'};
/* Regarder ne donne pas un rôle : ces pages lisent toute l'église, elles restent à qui la dirige */
const voirMp=k=>['vue','conseils','abonnement'].includes(k)&&!iAmMp()||['plans','recus','banque','bilan'].includes(k)&&!TRI[k].q();
A.voirVa=el=>{const k=el.dataset.k,g=(VRX[k]||[])[1]||TRI[k].va;if(!voirSeul(k)||!g||voirMp(k))return;/* Venu de l'Administration, on regarde avec sa propre place */if(ui.homeR){[ui.role,ui.space]=ui.homeR;ui.homeR=null;ui.mode=null}g()};
{const f=vTri;vTri=function(){const h=f.apply(this,arguments),on=voirOn(),K=TRIK.filter(voirSeul);
 const li=k=>{const x=TRI[k],o=VRX[k]||[],mp=voirMp(k),g=mp?0:k==='niveaux'?isTres():o[1]||x.va;return `<div class="trl"><div><b>${esc(x.n)}</b>${x.s?`<p>${esc(x.s)}</p>`:''}${x.e?'':'<small>Pas encore réel. '+esc(o[0]||'')+'</small>'}${VRV[k]?`<small>${esc(VRV[k])}</small>`:''}${mp?'<small>Se regarde depuis le compte '+(k==='recus'?'de la trésorerie':'d’un ministre principal')+'.</small>':x.e&&o[0]&&!g?`<small>${esc(o[0])}</small>`:''}</div>${g?`<button class="trb" data-a="voirVa" data-k="${k}" aria-label="Voir : ${esc(x.n)}">Voir</button>`:''}</div>`};
 const c=csC({c:'trc trvc',i:'star',k:'b',t:'Tout voir, sans rien ouvrir',b:on?`<p class="prs">Tous les outils paraissent dans votre compte, et là seulement. Rien ne part vers l’église, sauf là où c’est écrit. Tout se referme seul après le ${esc(pd(S.ouvVoir.f).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}))}.</p><button class="n2btn nv" data-a="voirOff">Refermer</button>${K.map(li).join('')}`:'<p class="prs">Regardez tous les outils dans votre compte, avant de choisir. Personne d’autre ne voit rien de plus.</p><button class="n2btn nv" data-a="voirOn">Tout voir</button>'});
 return h.replace('<div class="ercs">',()=>'<div class="ercs">'+c)}}
{const f=dsAtt;dsAtt=function(R){const L=f(R);try{if(voirOn())L.push({t:'Vous voyez tous les outils, pour regarder',a:'data-a="triPret"',l:'Refermer'})}catch(e){}return L}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const m=document.getElementById('main'),v=ui.view;if(!m||!v||!voirOn()||m.querySelector('.trvo'))return;const k=TRIK.find(k=>voirSeul(k)&&TRI[k].v&&TRI[k].v(v));if(!k)return;const p=document.createElement('p');p.className='trvo';p.dataset.keep=1;p.textContent=(TRI[k].e?'':'Pas encore réel. ')+'Personne d’autre ne voit cet outil'+(VRV[k]?'. '+VRV[k]:' : rien ne part.');m.prepend(p)}catch(e){console.warn('voir',e)}}}
