/* ==========================================================================
   Toujours pouvoir sortir (26 déc. 2026).
   Chaque fenêtre qui se ferme en touchant à côté porte aussi une croix en haut à droite, qui reste visible quand on fait défiler.
   Au téléphone, une fenêtre laisse toujours un bord libre au-dessus d'elle (essai/design.css, « Toujours pouvoir sortir »).
   Contrôle : outils/essai-sortie.js
   ========================================================================== */
{const f=modal;modal=function(){const r=f.apply(this,arguments);try{const s=document.querySelector('#modal .ov[data-a=ovClose]>.sheet');if(s&&!s.querySelector('.shx')){
 const h=s.querySelector(':scope>.hd'),b=h&&h.querySelector('[data-a=close]');if(b){/* un « Fermer » existait déjà en haut : la croix le remplace */b.remove()}
 s.insertAdjacentHTML('afterbegin',`<button class="shx" data-a="close" aria-label="Fermer">${N2('<path d="M6 6l12 12M18 6L6 18"/>',20)}</button>`);
 /* le lien « Fermer » du bas ferait double emploi */s.querySelectorAll('.dslk[data-a=close]').forEach(x=>{if(x.textContent.trim()==='Fermer')x.remove()})}}catch(e){}return r}}
