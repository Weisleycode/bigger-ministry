/* ---------- Le geste retour du téléphone ferme d'abord la fenêtre ouverte ----------
   On reste sur la même page, et les mots commencés sont gardés (62-brouillons.js). Une fenêtre sans sortie (l'entrée) n'est pas concernée.
   Page ouverte par un lien interne (#v1, #v2…) : 07 remet l'adresse en place. Première page : un repère est posé dans l'historique à l'ouverture. */
const rtBi=()=>BIW.on&&innerWidth<1000;
const rtFen=()=>rtBi()||!!(ui.modal&&document.querySelector('#modal .ov[data-a=ovClose]'));
function rtFerme(){if(rtBi())A.biOff();else A.close({dataset:{}},{})}
function rtRepere(){if(ui.hdepth||!rtFen()||(history.state||{}).bmf)return;try{history.pushState({bmf:1},'',location.href)}catch(e){}}
{const f=modal;modal=function(){const r=f.apply(this,arguments);rtRepere();return r}}
{const f=A.biOpen;A.biOpen=function(){const r=f.apply(this,arguments);rtRepere();return r}}
addEventListener('popstate',e=>{if(!ui.hdepth&&!(e.state||{}).bmf&&rtFen())rtFerme()});
{const f=A.back;A.back=function(){return rtFen()?rtFerme():f.apply(this,arguments)}}

