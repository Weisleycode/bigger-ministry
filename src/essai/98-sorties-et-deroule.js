/* ---------- Évangélisation et Conduite du culte : leurs outils existaient ailleurs, ils ont maintenant leur porte dans l'espace du service (29 déc. 2026) ----------
   Rien n'est copié : la porte ouvre la même page, et dit d'un coup d'œil où l'on en est. */
const svIn=k=>dCanEdit(k)||mySvc().some(x=>x.k===k);
const sgPr=()=>dLive(evgS().sorties).filter(s=>s.d>=T()).sort((a,b)=>a.d.localeCompare(b.d))[0]||null,sgN=s=>Object.values(evgS().joins[s.id]||{}).filter(j=>!j.no).length;
/* Qui attend un appel de ma part : sous 48 heures, puis à 7 jours et à 30 jours */
const sgDu=()=>(S.evgC||[]).filter(c=>{const d=diff(c.at,T()),s=c.steps||{};return !s.h48||!s.j7&&d>=7||s.j7&&!s.j30&&d>=30}).length;
function sgDemo(){if(!n2Demo()||S.sgDx)return;S.sgDx=1;const G=evgS();if(!dLive(G.sorties).length){const d=addD(nextSunday(),6);G.sorties.push({id:'sgd1',grp:'sgd',t:'Marché du samedi',d,h:'10:00',type:'Rue, place, marché',lieu:'Place du marché',rdv:'9 h 30 devant l’église, pour prier',by:'Frère Éloi',u:1});G.joins.sgd1={a:{n:'Frère Samuel',at:1},b:{n:'Sœur Ruth',at:1}}}
 if(!S.evgC.length)S.evgC.push({id:'sgc1',n:'Karim',t:'06 00 00 00 61',q:'Centre',dec:'Intéressé(e), veut en savoir plus',at:addD(T(),-1),steps:{}});save()}
{const f=vmLieux;vmLieux=function(k){const h=f.apply(this,arguments),P=[];
 if(k==='evang'&&svIn(k)){sgDemo();const s=sgPr(),n=s?sgN(s):0,q=sgDu();
  P.push(viP('leaf','g','data-a="evg" data-k="sorties"','Les sorties',s?fmtS(s.d)+(n?n>1?`, ${n} personnes viennent`:', une personne vient':', qui vient ?'):evLead()?'en organiser une':'rien de prévu pour l’instant'));
  P.push(viP('heart','r','data-a="evg" data-k="contacts"','Les personnes rencontrées',q?q>1?q+' attendent votre appel':'une personne attend votre appel':'noter, avec leur accord'));
  P.push(viP('book','b','data-a="evg" data-k="guide"','Le guide et les cours','avant, pendant, après'))}
 if(k==='conduite'&&svIn(k)){const d=cuNext().d,n=cuWait(cuLs(d)).length;P.push(viP('star','v',`data-a="cond" data-k="${esc(d)}"`,'Le déroulé',n?n>1?n+' moments attendent votre accord':'un moment attend votre accord':(condOk(d)?'validé, ':'en préparation, ')+fmtS(d)))}
 if(!P.length)return h;const i=h.indexOf('<div class="vig">');return i<0?h:h.slice(0,i+17)+P.join('')+h.slice(i+17)}}
{const i=REGLES.findIndex(x=>x[0]==='entreservices');REGLES.splice(i<0?1:i+1,0,['sortiesderoule','Évangélisation et conduite du culte','Leurs outils, dans leur espace.',[
 ['Les sorties','La prochaine date et le nombre de personnes qui viennent se lisent dès l’espace du service.','On sait tout de suite s’il faut inviter encore.'],
 ['Les personnes rencontrées','Le panneau dit combien attendent votre appel. Leur nom n’y paraît pas.','Une rencontre continue le lendemain.'],
 ['Le déroulé','La conduite du culte ouvre le déroulé depuis son espace, et voit ce qui attend son accord.','Le dimanche se prépare à un seul endroit.'],
 ['Rien en double','Ce sont les mêmes pages que dans Communauté et Planning. Ce qu’on y écrit se voit partout.','Deux copies finissent toujours par se contredire.']]])}
/* ---------- L'outil du métier d'abord, puis les personnes, puis ce qui sert à tous ---------- */
{const f=vmLieux,G=['cond','evg','nv','ek','jp','ls','vm','sd'];vmLieux=function(k){const h=f.apply(this,arguments),i=h.indexOf('<div class="vig">');if(i<0)return h;const a=i+17,z=h.indexOf('</div>',a),B=h.slice(a,z).match(/<button class="vip"[\s\S]*?<\/button>/g)||[];if(B.join('')!==h.slice(a,z))return h;
 const r=b=>{const n=G.indexOf((b.match(/data-a="(\w+)"/)||[])[1]);return n<0?G.length:n};return h.slice(0,a)+B.map((b,n)=>[r(b),n,b]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).map(x=>x[2]).join('')+h.slice(z)}}
