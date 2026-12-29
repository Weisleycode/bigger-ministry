/* ============ SON TOUR, ET LE RYTHME ============
   Une main levée sait combien passent avant elle : x/noms porte les heures des mains levées (h), jamais les noms.
   « Un peu plus lentement » : demandé sans parler et sans se montrer. La personne qui anime lit seulement qu'on aimerait ralentir, jamais qui.
   le = l'heure de ma demande. Elle s'efface seule après deux minutes. Au-delà de dix personnes, il en faut deux pour que la ligne paraisse. */
const RALE=12e4,RALX=18e4;
const raHa=C=>!C||C.k==='ouv'?poO.ha||0:C.ha||0;
function raAvant(C){if(!C)return -1;const m=raHa(C),L=C.k==='reu'?C.V.filter(x=>+x.ha).map(x=>+x.ha):C.hl;if(!m||!L||C.k!=='reu'&&!L.includes(m)&&dirReal())return -1;return L.filter(x=>x<m).length}
function raMain(C){const n=raAvant(C);return 'Votre main est levée. '+(n<0?'':n?n>1?n+' personnes passent avant vous. ':'Une personne passe avant vous. ':'Vous êtes la prochaine personne. ')+'Votre micro s’ouvrira quand on vous donnera la parole.'}
const raNb=C=>{if(!C.h)return 0;const L=C.k==='reu'?C.V:[...(C.L||[]),...laLien(C)],n=L.filter(x=>Date.now()-(+x.le||0)<RALE).length;return n>=((C.k==='reu'?C.V.length:C.nb||1)>10?2:1)?n:0};
A.raLent=()=>dpCall(async()=>{const C=dirC,v=poPage()&&C&&C.k!=='reu'?poO:C;if(!C||C.h)return;if(Date.now()-(v.le||0)<RALX){toast('C’est déjà demandé. Vous pourrez le redire dans quelques minutes.');return}const av=v.le;v.le=Date.now();
 if(dirReal())try{if(C.k==='reu')await(C.P&&C.P.e==='ok'?dirDit():reuLa());else if(poPage())await poOla();else await laMoi(C)}catch(e){v.le=av;toast('Votre demande n’est pas partie. Réessayez.');return}
 toast('C’est transmis avec délicatesse. Personne ne sait que c’est vous.')});
const raBloc=()=>'<section class="cs prf"><h3>Le rythme</h3><button class="n2btn ol" data-a="raLent">Un peu plus lentement, s’il vous plaît</button><p class="prs">Personne n’est interrompu. La personne qui anime lit qu’on aimerait ralentir, sans savoir qui.</p></section>';
const raMet=h=>dirC&&!dirC.h?enMet(h,raBloc()):h;
{const f=vDir;vDir=function(){return raMet(f.apply(this,arguments))}}
{const f=reuDedans;reuDedans=function(){return raMet(f.apply(this,arguments))}}
{const f=vPo;vPo=()=>{const h=f();return dirC&&dirC.k!=='reu'?raMet(h):h}}
