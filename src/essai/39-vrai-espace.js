/* ---------- Une vraie église ne montre que ce qui est vrai ----------
   Les exemples servent à découvrir. Dans l'espace d'une vraie église, aucun montant, rendez-vous, tâche ou chiffre inventé. */
const vrai=()=>!!(ME&&ME.real);
/* Retirer les exemples déjà semés, seulement s'ils sont restés exactement tels quels : ce que la personne a écrit n'est jamais touché */
function vrNettoie(){if(!vrai()||S.vrai1)return;S.vrai1=1;S.persoInit=1;delete S.dash;S.rdv=(S.rdv||[]).filter(r=>!(r.title==='Rencontre avec le pasteur'&&r.time==='18:30'&&r.lieu==='Bureau de l’église'&&!r.note));S.actions=(S.actions||[]).filter(a=>!(a.title==='Relire le message de dimanche'&&!a.d&&!a.h&&!a.who));
 const F=S.fin;if(F){if(F.ouverture===3250)F.ouverture=0;const D={'Loyer':900,'Électricité et eau':180,'Entretien':120,'Entraide':300,'Missions':250,'Matériel':200},B=F.budget;if(B&&Object.keys(B).length===6&&Object.keys(D).every(k=>B[k]===D[k]))for(const k in B)B[k]=0;F.fonds=(F.fonds||[]).filter(x=>!(x.name==='Construction'&&x.solde===4820&&x.but===20000)&&!(x.name==='Mission'&&x.solde===960&&x.but===3000))}
 save()}
try{vrNettoie()}catch(e){console.warn('exemples',e)}
/* La vue d'ensemble : comptée dans le carnet et les appels du culte, jamais inventée */
{const f=dashHist;dashHist=function(){if(!vrai())return f();const t=pd(today()),P=S.people||[];return [...Array(6)].map((_,i)=>{const m=ds(new Date(t.getFullYear(),t.getMonth()-5+i,1)).slice(0,7),J={};P.forEach(p=>Object.keys(p.pres||{}).forEach(d=>{if(d.startsWith(m)&&p.pres[d])J[d]=(J[d]||0)+1}));const n=Object.values(J);
 return {m,membres:P.filter(p=>!p.firstVisit||p.firstVisit.slice(0,7)<=m).length,pres:n.length?Math.round(n.reduce((a,b)=>a+b,0)/n.length):0,nouv:P.filter(p=>(p.firstVisit||'').startsWith(m)).length,partis:0,contacts:P.reduce((a,p)=>a+(p.log||[]).filter(l=>String(l.date||'').startsWith(m)).length,0)}})}}
{const f=vDash;vDash=function(){const h=f();if(!vrai())return h;const d=document.createElement('div');d.innerHTML=h;const H=dashHist(),P=(S.people||[]).length;
 d.querySelectorAll('p.small').forEach(e=>{if(/historique des 6 mois/.test(e.textContent))e.textContent='Compté dans votre carnet et vos appels du culte.'});
 d.querySelectorAll('.kpi .d').forEach(e=>{if(/départ|en 3 mois|stable/.test(e.textContent))e.remove()});
 if(!H.some(x=>x.pres)){d.querySelectorAll('section.card').forEach(e=>{const x=e.querySelector('h2');if(x&&/^Présence moyenne/.test(x.textContent))e.remove()});d.querySelectorAll('.kpi').forEach(e=>{if(/^Présents/.test(e.textContent.trim()))e.remove()})}
 if(!P){d.querySelectorAll('.kpis').forEach(e=>e.remove());const s=[...d.querySelectorAll('section.card')];s.slice(1).forEach(e=>e.remove());s[0].insertAdjacentHTML('afterend','<section class="card"><h2>Tout commence par les personnes</h2><div class="muted">Ajoutez les premières fiches dans le carnet : cette page se remplira d’elle-même.</div><div class="row2" style="margin-top:12px"><button data-a="tab" data-k="carnet">Ouvrir le carnet</button></div></section>')}
 return d.innerHTML}}
/* Le solde de départ : à écrire une fois, par la personne qui tient la caisse */
A.vrOuv=()=>{const v=parseFloat(String(val('vr_o')).replace(/\s/g,'').replace(',','.'));if(!isFinite(v)){toast('Écrivez un montant, par exemple 1200');return}S.fin.ouverture=v;jlog('Trésorerie','Solde de départ : '+eur(v));save();render();toast('Solde de départ enregistré')};
function vrSoins(){if(!vrai())return;const m=document.getElementById('main');if(!m)return;
 if(S.fin&&['tresorier','pasteur','admin'].includes(ui.role)&&!S.fin.ouverture&&!(S.fin.entries||[]).length&&!m.querySelector('#vr_o')){const e=[...m.querySelectorAll('.small')].find(x=>/^report de départ/.test(x.textContent.trim())&&x.offsetParent);const c=e&&e.closest('section');if(c)c.insertAdjacentHTML('beforeend','<label class="f" for="vr_o">Solde de départ (€)</label><div class="row2" style="flex-wrap:nowrap"><input id="vr_o" inputmode="decimal" placeholder="Ce qu’il y a aujourd’hui" style="flex:1;min-width:0"><button data-a="vrOuv">Enregistrer</button></div>')}
 m.querySelectorAll('.tag').forEach(x=>{if(/^0 (active|à encourager|à valider|nouveau)/.test(x.textContent.trim()))x.remove()});m.querySelectorAll('section.card>.row2').forEach(x=>{if(!x.children.length){const s=x.closest('section'),h=s.querySelector('h2');if(h&&/^Vue d’ensemble/.test(h.textContent))s.remove()}})}
{const f=postRender;postRender=function(){f();try{vrSoins()}catch(e){console.warn('soins',e)}}}
