/* ============ TOUCHER UN AVIS OUVRE LA CHOSE ELLE-MÊME ============ (2 janvier 2027)
   L'avis ne porte ni nom ni texte : il dit seulement de quelle famille il s'agit. L'application lit donc d'abord le serveur, puis ouvre
   la demande la plus récente qui attend une réponse, sinon la plus récente. Jamais une page vide.
   Avant : la page « On me confie » s'ouvrait tout de suite, et la lecture déjà en route empêchait d'aller plus loin. */
/* Attendre la lecture en route, puis en faire une neuve */
async function avLire(D,f){const fin=Date.now()+12000;while(D().busy&&Date.now()<fin)await new Promise(r=>setTimeout(r,120));await f().catch(()=>{})}
const avAuj=()=>{if(ui.view||ui.tab!=='jour'||ui.stack.length)pushNav();ui.modal=null;ui.view=null;ui.tab='jour';render();scrollTo(0,0)};
const avModAtt=x=>x.k==='mod'&&!x.v&&moVif(x).some(l=>!l.moins&&moAttend(l.d));
/* Tout ce qui m'a été confié, d'où que cela vienne : at = quand, att = ma réponse est attendue, o = l'ouvrir */
function avTout(){const L=[],E=f=>{try{f()}catch(e){console.warn('avis',e)}},env=x=>()=>{A.en();A.envO({dataset:{id:x.id,k:''}})};
 E(()=>envL().forEach(x=>{if(x.k==='mod'&&!avModAtt(x)&&!moVif(x).some(l=>l.moins))return;L.push({id:x.id,at:Math.max(x.at,x.rl||0),att:x.k==='mod'?avModAtt(x):!x.v||!!x.rl,o:env(x)})}));
 E(()=>svL().forEach(x=>L.push({id:x.id,at:+x.at||0,att:!x.v,o:()=>{A.sv();A.svO({dataset:{id:x.id}})}})));
 E(()=>prGot().forEach(x=>L.push({id:x.id,at:+x.at||0,att:echOu(x)==='att',o:()=>{A.pri({dataset:{k:'recu'}});const b=document.querySelector(`#main .prc [data-id="${CSS.escape(x.id)}"]`),c=b&&b.closest('.prc');if(c)c.scrollIntoView({block:'center'})}})));
 /* Un culte déjà accepté n'est plus une demande : on ouvre ce culte */
 E(()=>moMiens().forEach(d=>L.push({at:+((S.condDay||{})[d]||{}).at||0,att:false,o:()=>A.condGo2({dataset:{k:d}})})));
 return L.sort((a,b)=>b.att-a.att||b.at-a.at)}
/* La dernière réponse reçue par qui a choisi, oui ou non ; sinon la date restée sans réponse */
function avRep(){const R=[];Object.entries(S.moR||{}).forEach(([d,o])=>{if(d>=T())Object.entries(o||{}).forEach(([u,r])=>{if(r&&r.v!=='vu'&&u!==myUid())R.push([d,+r.at||0])})});R.sort((a,b)=>b[1]-a[1]);const N=moNeufs(),v=N.filter(x=>!x[1].startsWith('oui_'))[0],o=N.some(x=>x[1].startsWith('oui_'))||R[0]&&siNon(R[0][0]);return o&&R[0]?R[0][0]:v?v[0]:R[0]?R[0][0]:''}
{const f=ntGo;/* « demandes:identifiant » : le rappel parle d'une demande précise, même si une autre est arrivée depuis */ntGo=function(g){const [g0,id]=String(g||'').split(':');g=g0==='demandes'?g0:String(g||'');if(!/^(demandes|moderation|moderep)$/.test(g)||!dmOn())return f.apply(this,arguments);
 const me=++ntGoN;avAuj();const v=ui.view,parti=()=>me!==ntGoN||ui.modal||ui.view!==v||ui.tab!=='jour',lent=setTimeout(()=>{if(!parti())toast('Un instant…')},700);
 (async()=>{if(g!=='moderep')await avLire(()=>prD,()=>prPull(true));if(ppIn()&&(g!=='demandes'||envL().some(x=>x.k==='mod')||moMiens().length))await avLire(()=>mdS,()=>mdPull(1));clearTimeout(lent);if(parti())return;
  if(g==='moderep'){if(!canMod())return;const d=avRep();if(ui.view||ui.tab!=='jour'||ui.stack.length)pushNav();A.modPlan({dataset:{k:d.slice(0,7)}});if(d&&ui.view){ui.view.nv=d;avVu(1)}return}
  const M=g==='moderation'&&envL().filter(avModAtt)[0],a=moMiens(),x=M?{o:()=>{A.en();A.envO({dataset:{id:M.id,k:''}})}}:g==='moderation'&&a.length?{o:()=>A.condGo2({dataset:{k:a.find(d=>moSt(d,myUid())==='auto')||a[0]}})}:(L=>id&&L.find(y=>y.id===id)||L[0])(avTout());
  if(!x){toast(navigator.onLine===false?'Pas de réseau : réessayez dans un instant.':'Rien n’attend votre réponse.');return}pushNav();x.o()})()}}
/* La ligne dont parle l'avis est montrée, le temps qu'on reste sur la page */
function avVu(s){const v=ui.view,b=v&&v.nv&&document.querySelector(`#main [data-a=moJd][data-k="${v.nv}"]`),l=b&&b.closest('.molg');if(!l)return;l.classList.add('monv');if(s)l.scrollIntoView({block:'center'})}
{const f=postRender;postRender=function(){const r=f.apply(this,arguments);avVu();return r}}
