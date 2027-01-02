/* ---------- Mon ministère comme une ville : les panneaux, et « J'ai besoin de quelqu'un » ----------
   Aujourd'hui est la mairie : on y lit ce qui compte, puis des panneaux mènent à chaque lieu, en un geste.
   Un lieu ne contient que ce qui sert à son usage. Quand on cherche quelqu'un, la bonne porte dépend du besoin :
   une page pose la question et conduit au bon endroit, sans rien garder ni rien envoyer. */
const viP=(i,k,a,t,s)=>`<button class="vip" ${a}><i class="${k}">${N2(ERI[i]||ERI.star,20)}</i><span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`;
function viLieux(){const s=miNext(),p=miGens()[0],f=foOn()[0],d=dpAv()[0],B=mbBud(mbMoi());
 return `<nav class="viq" aria-label="Où aller dans Mon ministère"><h2>Où voulez-vous aller ?</h2><div class="vig">${[
  ['pen','v','data-a="miL" data-k="recevoir"','Mes révélations',s?'message du '+fmtS(s.date):'écrire, préparer un message'],
  ['heart','r','data-a="miL" data-k="soin"','Prendre soin',p?'des nouvelles de '+p.p.name:'ceux qui me sont confiés'],
  ['star','b','data-a="miL" data-k="transmettre"','Former',f?'avec '+f.n:'apprendre, transmettre, confier'],
  ['home','g','data-a="dp"','Mes déplacements',d?dpTi(d)+', '+fmtS(d.d1):'une invitation, un voyage'],
  ['coin','y','data-a="mb"','Budget de mon ministère',B.ok||B.inc?B.reste<0?evE(-B.reste)+' au-dessus':'il reste '+evE(B.reste):'montant pas encore fixé'],
  ['who','n','data-a="bes"','J’ai besoin de quelqu’un','on vous conduit au bon endroit']].map(x=>viP(...x)).join('')}</div></nav>`}
miLieux=()=>{try{return viLieux()}catch(e){console.warn('ministère',e);return ''}};

/* Le besoin d'abord, le lieu ensuite */
A.bes=()=>miOuvre('bes');
miPage('bes',()=>{const n=soiQui(),L=(t,i,k,X)=>csC({c:'cubx',i,k,t,b:X.map(x=>csLn(...x)).join('')});dsTitle('Mon ministère','J’ai besoin de quelqu’un','pour quoi ?');
 return `<div class="cuw prw mbw"><div class="cug">${L('Pour moi','heart','r',[['data-a="pri" data-k="new"','Que l’on prie pour moi','vous choisissez qui lit votre demande'],['data-a="soi"',n?'Parler à '+n:'Quelqu’un qui veille sur moi',n?'la personne qui veille sur moi':'choisir une personne à qui tout dire']])}
 ${L('Pour m’aider à servir','hand','g',[['data-a="cfPlan"',cmBt(),'dans Planning : une visite, un appel, un enseignement'],['data-a="foNew"','Préparer quelqu’un à servir','une personne que je forme'],['data-a="rep"','Trouver une personne de l’église','son service, et comment la joindre']])}
 ${L('Pour une dépense','coin','y',[mbIns()?['data-a="mbDem"','Demander à la trésorerie','avant de payer, ou après']:['data-a="mb"','Budget de mon ministère','ce qu’il reste, et vos demandes']])}</div><p class="prs">Cette page ne garde rien et n’envoie rien. Devant un danger pour quelqu’un, appelez le 112 sans attendre.</p></div>`});
NAV.push('bes');
/* Un lieu, cherché par son nom */
A.viVa=el=>{A.dsEsp({dataset:{esp:'r:pasteur',r:'pasteur'}});ui.minT=el.dataset.k||'jour';render();scrollTo(0,0)};NAV.push('viVa');
{const f=srchMods;srchMods=function(){const L=f();if(miMin()&&!isAsst())L.push(['Mes révélations','recevoir noter ecrire note revelation parole predication message preparer conference','viVa','recevoir',1],['Former','transmettre cours enseigner disciple former confier','viVa','transmettre',1],['J’ai besoin de quelqu’un','besoin aide priere confier parler trouver personne','bes','',1]);return L}}
OU.unshift([/^mes revelations$/,'pen','dawn','Écrivez ce que vous recevez'],[/^j.ai besoin de quelqu.un$/,'who','hall','On n’est pas seul']);
{const r=REGLES.find(x=>x[0]==='ministere');if(r)r[3].unshift(
 ['Chaque lieu à sa place','« Aujourd’hui » montre ce qui compte, puis des panneaux mènent à chaque lieu : Mes révélations, Prendre soin, Former, Mes déplacements, Budget.','Un seul geste pour aller où l’on veut, comme dans une petite ville.'],
 ['Mes révélations','Vos notes, ce que le Seigneur vous montre, vos prédications et vos prédications partagées.','On écrit et on prépare au même endroit.'],
 ['J’ai besoin de quelqu’un','Prière, écoute, aide, dépense : vous dites pour quoi, l’application ouvre la bonne page.','On ne cherche pas la porte, on dit son besoin.'],
 ['Déclarer un voyage','Dans le déplacement, « Déclarer ce que j’ai dépensé » : un seul total suffit. Votre budget et la trésorerie le savent aussitôt.','On écrit une fois, les deux comptes suivent.'],
 ['Qui doit quoi ?','La trésorerie répond : c’est réglé, l’église rembourse, le ministre rend, ou l’église l’offre. Ce qui reste à régler s’affiche des deux côtés, jusqu’à « C’est réglé ».','Rien ne reste dans le flou entre l’église et celui qui sert.'])}
