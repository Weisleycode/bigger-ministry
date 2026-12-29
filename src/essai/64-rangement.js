/* ============ CHAQUE CHOSE À SA PLACE ============
   « Gérer l'église » devient la seule porte de la direction, en quatre chapitres. Ce qui sert à soi ou à apprendre l'app va dans Plus. Rien n'est retiré. */
const rgGere=()=>barBase().some(([k])=>k==='equipe');
const RGC=[['Chaque semaine',['ann','missions','depts']],['Qui décide, qui sert',['org','conseils','gov','admin']],['L’argent',['treso','fin']],['L’église et ses cellules',['cpage','groups','dash']]];
{const f=vEqHub;vEqHub=function(){const h0=f();const g=h0.match(/^<button class="glance[\s\S]*?<\/button>/);header('Gérer l’église','La vie de l’église, en quatre lieux');
 const X={cpage:['La page de l’église','Identité, photos, publications',0,'cpOpen'],gov:['Gouvernance','Qui décide quoi, et qui l’a décidé',0,'menuGo'],treso:['Trésorerie','Le mois, les budgets, les reçus',0,'menuGo']};
 [...EQT0(),...EQT()].forEach(([k,t,s,b])=>{X[k]=[t,s,b,'eqGo']});
 /* Le montant à valider se lit avant d'ouvrir */
 {const P=X.fin[2]?finMonth(T().slice(0,7)).pend:[];X.fin[1]=P.length?eur(P.reduce((a,e)=>a+e.amount,0))+' à valider, et les dons en ligne':'Les dons en ligne'}
 const tl=k=>{const x=X[k];if(!x||k==='treso'&&!canTreso())return '';return `<button class="tile" data-a="${x[3]}" data-k="${k==='cpage'?'':k}"><span class="bar"></span>${x[2]?`<span class="tb">${x[2]}</span>`:''}<span>${esc(x[0])}</span><span class="ts">${esc(x[1])}</span></button>`};
 return (g?g[0]:'')+RGC.map(([t,L])=>`<section class="rgc"><h3>${t}</h3><div class="tiles">${L.map(tl).join('')}</div></section>`).join('')}}
/* Dans Plus : l'aide et les essais avec l'aide, l'abonnement avec ce qui est à moi, la direction dans « Gérer l'église » */
{const f=menuSheet;menuSheet=function(){let h=f();if(!rgGere())return h;
 const sans=k=>{h=h.replace(new RegExp(`<button class="mtile" data-a="menuGo" data-k="${k}">(?:(?!</button>)[\\s\\S])*</button>`),'')};sans('treso');sans('gov');
 const t=(k,l,ic)=>`<button class="mtile" data-a="eqGo" data-k="${k}"><span class="mti">${SVG(ic)}</span><span class="mtl">${l}</span></button>`;
 const dans=(g,x)=>{const i=h.indexOf(`<div class="mgrp2">${g}</div><div class="mgrid">`);if(i<0)return;const j=i+`<div class="mgrp2">${g}</div><div class="mgrid">`.length;let k=h.indexOf('<div class="mgrp2">',j);if(k<0)k=h.length;const z=h.lastIndexOf('</div>',k);h=h.slice(0,z)+x+h.slice(z)};
 dans('Aide',t('aide','Qui voit quoi',ERI.eye)+(ME&&ME.real?'':t('test','Faire tester',ERI.who)));dans('Moi',t('abo','Mon abonnement',ERI.coin));return h}}
/* « Dépenses et dons » : ce qui attend un accord et les dons en ligne. Le reste a sa page, la Trésorerie. */
{const f=vEqView;vEqView=function(){const h=f();return ui.view&&ui.view.k==='fin'&&canTreso()?h+'<div class="n2grp rgtr"><button class="n2l" data-a="menuGo" data-k="treso"><span><b>Toute la trésorerie</b><small>soldes, budgets, cotisations, événements, reçus</small></span></button></div>':h}}
{const f=vEqView;vEqView=function(){const h=f();if(['aide','test','abo','reglages'].includes(ui.view&&ui.view.k)){const s=document.querySelector('#top .sub');if(s)s.textContent='Plus'}return h}}
/* La Trésorerie n'est pas un moment du planning : sa page garde une flèche de retour */
RIVERS[1].L=RIVERS[1].L.filter(x=>x[0]!=='treso');{const e=E5.find(x=>x.k==='planning5');e.fam=e.fam.filter(x=>x!=='treso');E5.find(x=>x.k==='plus').fam.push('treso','gov')}
{const f=e5Where;e5Where=function(a,k){if(rgGere()){if(k==='treso')return 'Gérer l’église › L’argent';if(k==='gov')return 'Gérer l’église › Décider'}return f.apply(this,arguments)}}
/* Mon parcours : ce que l'on vient faire d'abord */
{const f=memTiles;memTiles=function(){const d=document.createElement('div');d.innerHTML=f();const g=d.querySelector('.tiles');['req','rdv','give'].forEach(k=>{const b=g&&g.querySelector(`[data-k="${k}"]`);if(b)g.prepend(b)});return d.innerHTML}}
/* « 1 membre(s) » s'accorde tout seul, partout */
const rgAcc=t=>t.replace(/(\d+)([^\d()·,;:.]*\((?:s|x)\)(?:[^\d()·,;:.]*\((?:s|x)\))*)/g,(m,n,r)=>n+r.replace(/\((s|x)\)/g,+n>1?'$1':''));
function rgNet(e){if(!e||!/\((s|x)\)/.test(e.textContent))return;const w=document.createTreeWalker(e,4);let n;while(n=w.nextNode())if(/\d[^\d]*\((s|x)\)/.test(n.data)&&!/^(TEXTAREA|SCRIPT|STYLE)$/.test(n.parentNode.tagName)){const y=rgAcc(n.data);if(y!==n.data)n.data=y}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{rgNet(document.getElementById('top'));rgNet(document.getElementById('main'))}catch(e){}}}
{const f=modal;modal=function(){const r=f.apply(this,arguments);try{rgNet(document.getElementById('modal'))}catch(e){}return r}}
