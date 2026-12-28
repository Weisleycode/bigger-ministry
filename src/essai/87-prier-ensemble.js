/* ============ PRIER TOUS ENSEMBLE ============
   Micros rendus : chacun peut ouvrir le sien, sans nombre. Un téléphone ne reçoit pas cent voix : douze s'entendent à la fois, et elles s'alternent.
   La personne qui anime, et celles à qui elle a donné la parole, s'entendent toujours. Les autres places tournent :
   qui se tait ou prie à voix basse laisse sa place à qui prie plus fort ; personne ne garde une place plus de quarante secondes si d'autres attendent.
   v/{uid}.f = la force de la voix (0 silence, 1 basse, 2 claire, 3 forte), dite par chaque appareil. on = qui l'on entend, choisi par l'appareil qui anime. */
const PRMIN=1e4,PRTOUR=4e4;
const prF=n=>n<.012?0:n<.04?1:n<.1?2:3;
/* on : qui s'entend ; L : les micros ouverts, sans ceux qui ont toujours la parole ; D : depuis quand on entend chacun, ou quand on l'a entendu pour la dernière fois */
function prTour(on,L,D,places,now){if(L.length<=places)return [];const F=Object.fromEntries(L.map(x=>[x.u,x.f===undefined?2:+x.f||0])),dans=on.filter(u=>u in F).slice(0,places);
 const met=u=>{dans.push(u);D[u]=now},hors=()=>Object.keys(F).filter(u=>!dans.includes(u)).sort((a,b)=>F[b]-F[a]||(D[a]||0)-(D[b]||0)||(a<b?-1:1));
 while(dans.length<places){const u=hors()[0];if(!u)break;met(u)}
 for(let i=0;i<4;i++){const h=hors(),t=dans.filter(u=>now-(D[u]||0)>=PRMIN).sort((a,b)=>F[a]-F[b]||(D[a]||0)-(D[b]||0)),sort=t.find(u=>F[u]<2&&F[h[0]]>F[u])||t.sort((a,b)=>(D[a]||0)-(D[b]||0)).find(u=>now-(D[u]||0)>=PRTOUR);if(!sort)break;
  /* À tour de rôle : parmi les voix qui portent, celle que l'on n'a pas entendue depuis le plus longtemps */
  const e=now-(D[sort]||0)>=PRTOUR&&F[sort]>=2?h.filter(u=>F[u]>=2).sort((a,b)=>(D[a]||0)-(D[b]||0))[0]:h[0];if(!e||D[e]===now)break;dans.splice(dans.indexOf(sort),1);D[sort]=now;met(e)}
 return dans}
const prOuverts=C=>(C.V0||[]).filter(x=>!x.mi&&!C.o.par.includes(x.u)&&Date.now()-x.at<18e4);
async function prAnime(C){if(!C.h||C.k)return;const o=C.o,on=o.lib?prTour(o.on||[],prOuverts(C),C.pr||(C.pr={}),DIRMX-o.par.length,Date.now()):[];if(JSON.stringify(on)!==JSON.stringify(o.on||[]))await dirMaj({on}).catch(()=>{})}
/* Les autres ne lisent que les voix que l'on entend */
async function prLit(C,o){const V=C.V0=(C.V0||[]).filter(x=>o.par.includes(x.u)||o.on.includes(x.u)||x.u===dirMoi()),B=[...new Set([...o.par,...o.on])].filter(u=>u!==dirMoi()&&(!V.some(x=>x.u===u)||!(C.J[u]&&C.J[u].ok)&&C.nv%2));await Promise.all(B.map(async u=>{const d=await fsReq('GET',dirP(C.id,'v/'+u)).catch(()=>null);if(dirC!==C)return;const i=V.findIndex(x=>x.u===u);if(i>=0)V.splice(i,1);if(d)V.push({u,...gmU(d)})}))}
const prMoi=C=>!!C&&!C.k&&!C.h&&!!C.P&&!C.P.mi&&!!C.o.lib&&(C.o.on||[]).length>0&&!C.o.par.includes(dirMoi())?C.o.on.includes(dirMoi())?1:2:0;
/* Mon appareil dit la force de ma voix quand elle change, au plus toutes les huit secondes, et seulement si les voix s'alternent */
const prV=[];setInterval(()=>{const C=dirC,P=C&&C.P;if(!P||C.k||C.h||!C.o.lib||P.mi||P.e!=='ok'){prV.length=0;return}prV.push(Math.max(0,...deH.slice(-6)));if(prV.length>8)prV.shift();const f=prF(prV.reduce((a,b)=>a+b,0)/prV.length);if(prMoi(C)&&prV.length>=4&&f!==P.f&&Date.now()-(C.dt||0)>8e3){P.f=f;dirDit().catch(()=>{})}},600);
