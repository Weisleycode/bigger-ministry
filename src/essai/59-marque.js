/* ==========================================================================
   Le logo et le nom, à un seul endroit.
   Pour changer de logo : remplacer essai/marque.svg (un dessin rond).
   Pour changer de nom : modifier MARQUE ci-dessous.
   À part, car le système les lit avant l'application : l'icône installée
   (icons/), le titre d'essai/index.html, essai/manifest.webmanifest, et le
   logo animé de « Ce que dit notre logo » (LOGO_SVG).
   ========================================================================== */
const MARQUE={a:'BIGGER',b:'MINISTRY',img:'marque.svg'};
const mqSigne=z=>`<img class="mqs" src="${MARQUE.img}" width="${z}" height="${z}" alt="">`;
const mqNom=()=>`<span class="mqn">${esc(MARQUE.a)}${MARQUE.b?`<i>·</i>${esc(MARQUE.b)}`:''}</span>`;
const mqLigne=z=>`${mqSigne(z)}${mqNom()}`;
/* À l'ordinateur : en haut du menu, le signe avant le nom */
document.documentElement.style.setProperty('--mq-nom',JSON.stringify(MARQUE.a+(MARQUE.b?'·'+MARQUE.b:'')));
/* Au téléphone : une ligne en haut de l'Accueil. Sous Plus, une signature qui ouvre « Ce que dit notre logo ». */
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const top=document.getElementById('top'),m=document.getElementById('main'),v=ui.view&&ui.view.type;if(!top||!m||cpageParam())return;
 const acc=ui.tab==='jour'&&!ui.view&&!ui.inEsp;top.classList.toggle('mqtop',acc);const l=top.querySelector('.mqh');if(acc&&!l)top.insertAdjacentHTML('afterbegin',`<div class="mqh">${mqLigne(30)}</div>`);else if(!acc&&l)l.remove();
 if(v==='plus'&&!m.querySelector('.mqf'))m.insertAdjacentHTML('beforeend',`<button class="mqf n2full" data-a="logo">${mqSigne(44)}${mqNom()}<small>Ce que dit notre logo →</small></button>`)}catch(e){}}}
/* L'ouverture : le logo seul, retiré dès que l'application est prête */
setTimeout(()=>{const o=document.querySelector('.mqo');if(o)o.remove()},0);
