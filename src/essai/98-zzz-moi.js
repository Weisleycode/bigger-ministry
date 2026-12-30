/* « Moi » et « Réglages » ne font plus qu'une page, la même pour tous : trois ou quatre onglets, une chose à la fois.
   Avant : les mêmes choix (photo, apparence, texte, compte) sous deux noms, dans une longue page à dérouler. */
const MO=[['cpt','Compte'],['app','Style'],['hab','Habitudes'],['don','Données']];
const moIci=()=>ui.view?ui.view.type==='eq'&&ui.view.k==='reglages':ui.tab==='moi'&&(simpleRole()||isAsst());
function moRange(){const m=document.getElementById('main');if(!m||!moIci()||m.querySelector('.motb'))return;const R=m.querySelector('#reglages');if(!R)return;
 /* La grande carte se partage : l'apparence d'abord, puis les habitudes et mes informations */
 const H=document.createElement('section');H.className='card';H.id='moHab';H.dataset.keep='1';const A0=[...R.children],i=A0.findIndex(e=>/^Pour lire sans effort/.test(e.textContent.trim()));
 const h=R.querySelector(':scope>h2');if(h)h.remove();if(i>=0)A0.slice(i+1).forEach(e=>{if(e!==h)H.append(e)});
 H.querySelectorAll('[data-a=myData],[data-a=priv]').forEach(b=>b.classList.add('mo-dbl'));
 const B={cpt:[],app:[R],hab:[],don:[]},sim=simpleRole()||isAsst();
 [...m.querySelectorAll(':scope>section.card')].forEach(c=>{if(c===R)return;const t=((c.querySelector('h2')||{}).textContent||'').trim();B[/^(Mes données|À propos)/.test(t)?'don':/^Raccourcis/.test(t)?'don':'cpt'].push(c)});
 if(H.children.length)B[sim?'cpt':'hab'].push(H);R.after(H);m.querySelectorAll('.clampBtn').forEach(b=>b.remove());[...B.cpt,...B.app,...B.hab,...B.don].forEach(c=>{c.classList.remove('cclip','cz');c.querySelectorAll('.foldb,.czb').forEach(b=>b.remove())});if(sim)m.querySelectorAll('[data-a=night],.trow[data-a=search]').forEach(b=>b.remove());
 const L=MO.filter(([k])=>B[k].length);if(!L.some(([k])=>k===ui.mot))ui.mot='cpt';
 MO.forEach(([k])=>B[k].forEach(c=>{c.hidden=k!==ui.mot;c.classList.toggle('mo-off',k!==ui.mot)}));
 const n=document.createElement('div');n.className='n2tabs motb';n.setAttribute('role','tablist');n.innerHTML=L.map(([k,l])=>`<button role="tab" aria-selected="${k===ui.mot}" class="${k===ui.mot?'on':''}" data-a="moTab" data-k="${k}">${sim&&k==='don'?'Aide':l}</button>`).join('');m.prepend(n);
 const T0=document.querySelector('#top h1');if(T0)T0.textContent='Moi'}
A.moTab=el=>{ui.mot=el.dataset.k;render();scrollTo(0,0)};
{const f=A.settings;A.settings=function(el){ui.mot=el&&el.dataset&&el.dataset.mo||'cpt';const r=f.apply(this,arguments);scrollTo(0,0);return r}}
/* Dans Plus : une seule porte, et rien de ce qu'elle contient déjà */
function moPlus(){const m=document.getElementById('main');if(!m)return;const S0=m.querySelector('[data-a=menuGo][data-k=settings]');if(!S0)return;
 const w=document.createTreeWalker(S0,4);let x;while(x=w.nextNode())if(x.data.trim()==='Réglages')x.data='Compte et réglages';
 m.querySelectorAll('[data-a=tab][data-k=moi],[data-a=txCycle]').forEach(b=>b.remove())}
{const f=render;render=function(){const r=f.apply(this,arguments);try{moRange();moPlus()}catch(e){console.warn('moi',e)}return r}}
