/* ---------- Revenir d'où l'on vient (29 déc. 2026) ----------
   Avant : ouvrir la Bible, le carnet ou les prédications depuis une page effaçait le chemin, sans bouton Retour. La barre du bas, elle, repart de zéro. */
{const f=A.tab;A.tab=function(el){const k=el&&el.dataset&&el.dataset.k;if(!k||!el.closest||!el.closest('#main,#modal')||!ui.view&&ui.tab===k)return f.apply(this,arguments);if(k==='bible'){S.bibleDays=S.bibleDays||{};S.bibleDays[T()]=1;save()}ui.modal=null;pushNav();ui.minB=0;ui.nw='';ui.tab=k;ui.view=null;render();scrollTo(0,0)}}
/* Une conversation ouverte sans chemin gardé (un avis touché, une page rechargée) : le retour mène à la liste des messages, jamais à l'Accueil (2 janv. 2027) */
{const f=popNav;popNav=function(){const c=!ui.stack.length&&['dmc','n2dm','n2quiet'].includes((ui.view||{}).type),y=f.apply(this,arguments);if(c)ui.view={type:'dm0'};return y}}
/* Partout où une conversation s'ouvre (équipe, cellule, personne, avis), la page d'où l'on vient est gardée ; pushNav ne la garde pas deux fois */
['dmOpen','dmWith','n2dm'].forEach(k=>{const f=A[k];A[k]=function(el){const v=ui.view||{},d=(el&&el.dataset||{}).k;if(!(v.type==='n2dm'&&v.id===d||v.type==='dmc'&&(v.cid===d||v.cid===dmCid(myUid(),d||''))))pushNav();return f.apply(this,arguments)}});
/* Le même défaut existait sur ces pages : le retour menait à l'Accueil au lieu de la page d'avant */
[['reuN0','reu'],['reuVue','reu'],['cpOpen','cpage'],['dsBarre','dsBarre'],['culte','eglise']].forEach(([k,t])=>{const f=A[k];if(f)A[k]=function(){if((ui.view||{}).type!==t)pushNav();return f.apply(this,arguments)}});
