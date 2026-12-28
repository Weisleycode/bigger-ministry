/* ---------- Mon parcours, en trois lieux ----------
   Le même espace pour chacun, ministre ou non : ma journée, ce que je vis avec Dieu, ma vie dans l'église.
   Rien n'est retiré : les tuiles d'avant sont rangées par lieu, et restent dans la page pour que « Voir » les trouve. */
const MPT=[['jour','Aujourd’hui'],['dieu','Avec Dieu'],['eglise','Dans l’église']];
const MPD=['vie','lecture','lect','versetdujour','msg','notes','crs','objectifs','predic'];
const mpCle=b=>b.dataset.a==='crs'?'crs':b.dataset.k||'';
const mpOu=b=>{const k=mpCle(b);return b.dataset.a==='modsAll'?'jour':k==='victoire'?'':MPD.includes(k)?'dieu':'eglise'};
/* Les mercis des jours passés : on les relit sans attendre le bilan */
function mpMerci(){const L=Object.entries(S.days||{}).filter(([d,v])=>d<T()&&v&&String(v.victory||'').trim()).sort((a,b)=>b[0].localeCompare(a[0]));if(!L.length)return '';const V=ui.mpM?L.slice(0,60):L.slice(0,2);
 return `<ul class="mpm" aria-label="Mes mercis passés">${V.map(([d,v])=>`<li><small>${esc(dayLbl(d))}</small>${esc(v.victory)}</li>`).join('')}</ul>${L.length>V.length&&!ui.mpM?'<button class="dslk" data-a="mpM">Relire tous mes mercis</button>':''}`}
A.mpM=()=>{ui.mpM=1;const y=scrollY;render();scrollTo(0,y)};
A.mpT=el=>{ui.mpT=el.dataset.k;ui.mpM=0;render();scrollTo(0,0)};
function mpJour(liste,sem){const K=tkOn(T()).filter(miDans);
 return `<div class="ercs">${csC({c:'erg',i:'hand',k:'g',t:'À faire',b:K.slice(0,3).map(tkRow).join('')||csNo('Rien à faire aujourd’hui.'),f:csL('Ajouter','data-a="tkNew"')+(liste?csL(K.length>3?'Tout voir':'Ma liste','data-a="openMod" data-k="actions"'):'')})}
 ${csC({c:'erg',i:'sun',k:'y',t:'Rendre grâce aujourd’hui',b:`<label class="milb" for="mp_gr">Ce que le Seigneur a fait, même petit.</label><textarea id="mp_gr" class="migr" data-f="day:victory" rows="2" placeholder="Merci Seigneur pour…">${esc(day().victory)}</textarea><p class="prs">Visible de vous seul.</p>${mpMerci()}`,f:sem?csL('Ma semaine','data-a="mode" data-k="dim"'):''})}</div>`}
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);if(!v||v.type!=='dsEsp'||v.k!=='moi'||v.sec||ui.mode==='dim')return;try{const box=document.querySelector('#main>.n2in1'),g=box&&box.querySelector('.ergr');if(!g)return;
 const k=MPT.some(x=>x[0]===ui.mpT)?ui.mpT:'jour',G={};ui.mpT=k;const B=[...g.children],liste=B.some(b=>b.dataset.k==='actions'),sem=!!document.querySelector('#top .seg [data-a=mode][data-k=dim]');
 for(const [x] of MPT){G[x]=document.createElement('div');G[x].className='ergr mpg';G[x].hidden=x!==k}
 B.sort((a,b)=>MPD.indexOf(mpCle(a))-MPD.indexOf(mpCle(b)));B.forEach(b=>{if(b.dataset.k==='actions')return b.remove();const o=mpOu(b);if(o)G[o].append(b);else b.remove()});
 const top=[...box.querySelectorAll('.ertop')],t=box.querySelector('.erst');if(t)t.remove();top.forEach(x=>{x.hidden=k!=='jour'});
 box.insertAdjacentHTML('afterbegin',`<div class="n2tabs mitb mptb" role="group" aria-label="Mon parcours">${MPT.map(([a,b])=>`<button class="${a===k?'on':''}" aria-pressed="${a===k}" data-a="mpT" data-k="${a}">${b}</button>`).join('')}</div>`);
 if(k==='jour')box.insertAdjacentHTML('beforeend',mpJour(liste,sem));g.replaceWith(...MPT.map(([x])=>G[x]));if(k==='jour')box.append(G.jour);
 box.classList.add('erbx','mibx');document.querySelectorAll('#top .seg').forEach(x=>x.classList.add('dshide'))}catch(e){console.warn('parcours',e)}}}
{const f=A.dsGo;A.dsGo=function(){ui.mpT='jour';return f.apply(this,arguments)}}
