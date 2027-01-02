/* ==========================================================================
   Direction visuelle (essai, 23 déc. 2026) : en-tête éditorial, photo qui
   s'ouvre, « Pour vous aujourd'hui », effets à un seul sens.
   ========================================================================== */
document.documentElement.setAttribute('data-ds','2');
function dsInitials(n){return String(n||'').split(/\s+/).filter(w=>/^[A-ZÉÈÀÂÎÔÛ]/.test(w)).slice(-2).map(w=>w[0]).join('')||'·'}
function dsMe(){let n='';try{n=meFull()}catch(e){}return n||((S.profile||{}).nom)||'Moi'}
function dsAvatar(){const ph=(S.profile||{}).photo;const n=dsMe();const gen=/^(Un |Une |Le\/la |Le |La |Moi$)/.test(n);return `<button class="dsav" data-a="dsProfil" aria-label="Mon profil">${ph?`<img src="${ph}" alt="">`:gen?'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2"/></svg>':esc(dsInitials(n))}</button>`}
{const h0=header;header=function(){h0.apply(this,arguments);try{const t=document.getElementById('top');if(!t)return;
 if(!t.querySelector('.dsb'))t.insertAdjacentHTML('afterbegin','<div class="dsb"><span class="dslogo">BIGGER<i>·</i>MINISTRY</span></div>');
 const r2=t.querySelector('.row>.row2');if(r2&&!r2.querySelector('.dsav'))r2.insertAdjacentHTML('beforeend',dsAvatar());const pr=document.getElementById('proto');if(pr&&pr.nextElementSibling!==t)t.parentElement.insertBefore(pr,t)}catch(e){}}}
/* La photo s'ouvre en grand : on la change directement, on règle la taille du texte et l'apparence */
{const f=modal0;modal0=function(){const m=ui.modal,el=document.getElementById('modal');if(!m||m.type!=='dsMoi')return f();
 let h=`<div class="hd"><b>${esc(dsMe())}</b><button class="btn3" data-a="close">Fermer</button></div>`;
 try{h+=photoCard()}catch(e){}
 try{h+=`<section class="card" style="margin-top:12px"><h2>Mon affichage</h2>${txSeg()}<div style="margin-top:10px">${lookSeg()}</div><div class="small" style="margin-top:8px">Le mode nuit suit votre téléphone. Vous pouvez aussi le choisir dans Réglages.</div></section>`}catch(e){}
 el.innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet" role="dialog" aria-modal="true">${h}</div></div>`}}
Object.assign(A,{dsMoi:()=>{ui.modal={type:'dsMoi'};modal()},
 dsGo:b=>{const id=b.dataset.k;const el=document.getElementById(id)||document.querySelector(`[data-dsk="${id}"]`);if(!el)return;const rb=el.closest('#dsRest');if(rb&&rb.hidden){rb.hidden=false;ui.fo=ui.fo||{};ui.fo['dsRest:'+ui.role]=true;const bt=document.querySelector('.dsmorebtn');if(bt)bt.firstChild.textContent='Replier '}try{el.classList.remove('cz')}catch(e){}el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});el.classList.remove('ds-here');void el.offsetWidth;el.classList.add('ds-here');setTimeout(()=>el.classList.remove('ds-here'),1600)}});
/* « Pour vous aujourd'hui » : ce qui attend la personne, en un regard (3 lignes au plus) */
const DS_TODAY=[['propMe','Une place vous est proposée',1],['fnRet','Un message sur votre place',1],['propResp','Une proposition attend votre accord',1],['fnReqs','Des demandes de place attendent',1],['plMig','Des places sont à confirmer',0],['condDayHome','Vous conduisez le culte',1],['finfo','Des nouvelles de vos équipes',0],['propMp','Vos propositions ont avancé',0]];
const DS_H2=[[/^⏳\s*Votre accord est demandé/,'Votre accord est demandé',1],[/^Urgences reçues/,'Une urgence a été reçue',2],[/^🆘/,'Urgence pastorale',2],[/^Vous conduisez le culte/,'Vous conduisez le culte',1],[/^À visiter/,'Des personnes à visiter',0],[/^À faire cette semaine/,'À faire cette semaine',0],[/^📧 Confirmez/,'Confirmez votre adresse e-mail',0]];
function dsToday(){const m=document.getElementById('main');if(!m||FICHE||INSCR||ui.view||ui.tab!=='jour'||m.querySelector('#dsToday'))return;
 const L=[];const seen=new Set();
 for(const [id,lb,w] of DS_TODAY){const el=m.querySelector('#'+id);if(el&&!seen.has(el)){seen.add(el);/* une proposition qui attend encore n'est pas une nouvelle */if(id==='propMp'&&!el.querySelector('[data-a=propVu]'))continue;L.push({k:id,lb,w})}}
 m.querySelectorAll('section.card>h2').forEach((h,i)=>{const sec=h.parentElement;if(seen.has(sec))return;const tx=(h.textContent||'').trim();for(const [re,lb,w] of DS_H2){if(re.test(tx)){seen.add(sec);let k=sec.id;if(!k){k='ds'+i;sec.setAttribute('data-dsk',k)}L.push({k,lb,w});break}}});
 ui._dsAtt=seen;if(!L.length)return;L.sort((a,b)=>b.w-a.w);const V=L.slice(0,3);
 const html=`<section class="card" id="dsToday"><h2><span>Pour vous aujourd’hui</span><span class="dsn" aria-label="${L.length} à regarder">${L.length}</span></h2>${V.map(x=>`<button class="dsl" data-a="dsGo" data-k="${esc(x.k)}"><span class="d${x.w>1?' u':''}"></span><span class="t">${esc(x.lb)}</span><span class="go">Voir →</span></button>`).join('')}${L.length>3?`<div class="dsmore">et ${L.length-3} autre${L.length-3>1?'s':''} plus bas</div>`:''}</section>`;
 const pins=m.querySelector('#p5pins,.pins');const anchor=pins?(pins.closest('section')||pins):null;
 if(anchor&&anchor.parentElement===m)anchor.insertAdjacentHTML('afterend',html);else m.insertAdjacentHTML('afterbegin',html)}
/* Accueil rangé : ce qui demande votre attention reste ouvert ; le reste se replie en une ligne (« Voir ▾ »), rien n'est caché */
function dsFoldHome(){const m=document.getElementById('main');if(!m||FICHE||INSCR||ui.view||ui.tab!=='jour')return;const vh=innerHeight||844;if(document.documentElement.scrollHeight<vh*1.6)return;
 const att=ui._dsAtt||new Set();const fo=ui.fo||(ui.fo={});let kept=0;
 [...m.querySelectorAll(':scope > section.card')].forEach(c=>{const h2=c.querySelector(':scope > h2');if(!h2||c.id==='dsToday'||c.id==='reglages'||c.dataset.keep==='1'||c.querySelector('.pins'))return;
  if(att.has(c))return;if(/^Verset du jour/.test(h2.textContent.trim())&&kept<1){kept++;return}
  const k=ui.role+':'+h2.textContent.trim().slice(0,40);c.dataset.fz=k;if(!fo[k])c.classList.add('cz')})}
{const f=postRender;postRender=function(){f();ui._dsAtt=null;try{dsToday()}catch(e){}try{dsFoldHome()}catch(e){}try{dsProgList()}catch(e){console.warn(e)}try{dsEvPost()}catch(e){console.warn(e)}}}
/* « C'est fait » : une coche dorée se dessine dans les messages de réussite */
{const t0=toast;toast=function(msg){t0(msg);try{if(/refus|erreur|impossible|illisible|introuvable|échou|manque|invalide|d’abord|d'abord|choisissez|écrivez|indiquez|trop court|attention|pas encore|aucun/i.test(String(msg)))return;const ts=document.querySelectorAll('.toast');const t=ts[ts.length-1];if(t&&!t.querySelector('.dsck'))t.insertAdjacentHTML('afterbegin','<svg class="dsck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>')}catch(e){}}}

/* Icônes : une seule famille (traits fins, 1,8 px, coins arrondis), à la place des émojis dans l'interface.
   Les visages de « Mon avis » restent des émojis : ils expriment un ressenti. */
const DSI={
 '🙏':'<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
 '🔒':'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 '📅':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
 '🛠':'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
 '🕊':'<path d="M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.3-2.3L2 20M20 7l2 .5-2 .5M10 18v3M14 17.8V21M7 18a6 6 0 0 0 3.8-10.6"/>',
 '📧':'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-9 5.7a2 2 0 0 1-2 0L2 7"/>',
 '💬':'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
 '🤝':'<path d="m11 17 2 2a1 1 0 1 0 3-3m-2-2 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a5.8 5.8 0 0 1 7.1-.9l.5.3a2 2 0 0 0 1.4.3L21 4M21 3l1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
 '👥':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 '📣':'<path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
 '🔑':'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
 '🏠':'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10"/>',
 '🏘':'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10"/>',
 '💶':'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
 '🧭':'<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
 '📄':'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v4a2 2 0 0 0 2 2h4"/>',
 '🏛':'<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z"/>',
 '💡':'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>',
 '📍':'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
 '🌱':'<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
 '📷':'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
 '🎬':'<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4V8Z"/>',
 '🐞':'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
 '🆘':'<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3ZM12 9v4M12 17h.01"/>',
 '⏳':'<path d="M5 22h14M5 2h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2"/>',
 '✎':'<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>'
};
/* Ce que les personnes écrivent garde ses émojis, tels quels */
const DSI_GENS='.n2conv,.n2cvs,.emop,.gmq,.gmrx,.gmre,.cptx,.cpwords,.prt';
const DSI_RE=new RegExp('('+Object.keys(DSI).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\uFE0F?','gu');
function dsIcons(root){if(!root)return;try{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest('textarea,input,select,script,style,[contenteditable],.dsnoi,'+DSI_GENS))return NodeFilter.FILTER_REJECT;DSI_RE.lastIndex=0;return DSI_RE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}});const L=[];while(w.nextNode())L.push(w.currentNode);
 for(const n of L){const sp=document.createElement('span');sp.className='dsic-wrap';sp.innerHTML=esc(n.nodeValue).replace(DSI_RE,(m,k)=>`<svg class="dsi" viewBox="0 0 24 24" aria-hidden="true">${DSI[k]}</svg>`);n.replaceWith(...sp.childNodes)}}catch(e){}}
{const f=postRender;postRender=function(){f();try{dsIcons(document.getElementById('main'));dsIcons(document.getElementById('top'))}catch(e){}}}
{const f=modal0;modal0=function(){f();try{dsIcons(document.getElementById('modal'))}catch(e){}}}


