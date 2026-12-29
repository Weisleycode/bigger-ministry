/* ---------- Revenir d'où l'on vient (29 déc. 2026) ----------
   Avant : ouvrir la Bible, le carnet ou les prédications depuis une page effaçait le chemin, sans bouton Retour. La barre du bas, elle, repart de zéro. */
{const f=A.tab;A.tab=function(el){const k=el&&el.dataset&&el.dataset.k;if(!k||!el.closest||!el.closest('#main,#modal')||!ui.view&&ui.tab===k)return f.apply(this,arguments);if(k==='bible'){S.bibleDays=S.bibleDays||{};S.bibleDays[T()]=1;save()}ui.modal=null;pushNav();ui.minB=0;ui.nw='';ui.tab=k;ui.view=null;render();scrollTo(0,0)}}
