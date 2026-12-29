
/* ==========================================================================
   La photo de profil ouvre une vraie page de soi (27 déc. 2026) : une grande image, ma photo, ma Maison
   avec les visages de la famille, puis mes lieux en cases. Les lignes viennent des autres morceaux :
   ici, on ne change que leur présentation. La fenêtre « Changer la photo » suit le même dessin.
   ========================================================================== */
const MOIAP='<path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.300"/>';
const MOI={dsProfil:['who','b'],appel:['leaf','g'],dsMoi:['sun','y'],hats:['grid','n']};
const MOIG=[['dawn','L’aube'],['hall','La salle'],['night','La nuit'],['green','La colline'],['sea','La mer']];
/* Le ciel suit l'heure, comme la grande case de l'Accueil */
const moiCiel=()=>{const h=new Date().getHours();return h>=7&&h<17?'sea':h>=17&&h<21||h===6?'dawn':'night'};
{const f=modal0;modal0=function(){f.apply(this,arguments);const M=ui.modal,s=document.querySelector('#modal .n2sheet');if(!M||!s)return;
 if(M.type==='dsAvm'){const me=s.querySelector('.n2mph');if(!me)return;s.classList.add('moi');
  const em=me.querySelector('em');em.innerHTML=N2(MOIAP,18)+em.innerHTML;
  me.insertAdjacentHTML('beforebegin',`<div class="moic dsimg ${moiCiel()}" aria-hidden="true">${DSHILLS}</div>`);
  const L=[...s.querySelectorAll('.n2l')].map(b=>({b,a:b.dataset.a,at:erAt(b),t:b.querySelector('b').textContent,x:b.querySelector('small').textContent,d:!!b.querySelector('.dot')}));
  const mz0=L.find(x=>/^mz(Open|Add)$/.test(x.a)),co=L.find(x=>/^pp(Co|Mine)$/.test(x.a)),R=L.filter(x=>x!==mz0&&x!==co),m=mzM();
  const face=m&&m.who.length?`<span class="moif" aria-hidden="true">${m.who.slice(0,4).map(p=>mzFace(p,46)).join('')}</span>`:'';
  const H=`${mz0?dsPic(m&&m.g||'hall',mz().img.maison,`<span class="dsin">${mz0.d?'<span class="dspill n2in"><span class="dot at"></span>À voir</span>':''}<span class="dstt">${esc(mz0.t)}</span><span class="dsst">${esc(mz0.x)}</span></span>${face||`<span class="moih" aria-hidden="true">${N2(N2I.home,24)}</span>`}`,'moim',mz0.at):''}
  ${co?`<button class="moico" ${co.at}><i>${N2(N2I.lock,20)}</i><span><b>${esc(co.t)}</b><small>${esc(co.x)}</small></span><u aria-hidden="true">→</u></button>`:''}
  <div class="moig">${R.map(x=>{const [i,k]=MOI[x.a]||['star','n'];return `<button class="moit" ${x.at}><i class="${k}">${N2(ERI[i],22)}</i><b>${esc(x.t)}</b><small>${esc(x.x)}</small>${x.d?'<i class="dot"></i>':''}</button>`}).join('')}</div>`;
  L.forEach(x=>x.b.remove());s.insertAdjacentHTML('beforeend',H)}
 if(M.type==='dsPh'){const g=s.querySelector('.n2gs'),x=dsEspaces().find(y=>y.id===M.id);if(!g||!x)return;s.classList.add('moi','moip');const im=x.id==='maison'?mz().img.maison:x.i;const t=s.querySelector('.n2t'),d=s.querySelector('.dsital');
  t.insertAdjacentHTML('beforebegin',dsPic(x.g||'night',im,`<span class="dsin"><span class="dstt">${esc(x.t)}</span><span class="dsst">${esc(d.textContent)}</span></span>`,'moiv'));t.textContent='Choisir une image';d.remove();
  g.querySelectorAll('button').forEach(b=>{const n=(MOIG.find(y=>y[0]===b.dataset.k)||[])[1]||'';b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',b.classList.contains('on'));b.insertAdjacentHTML('beforeend',`<span class="moin">${n}</span>`)});
  const l=s.querySelector('label.n2btn');if(l){const i=l.querySelector('input');i.hidden=false;l.className='moimp';l.innerHTML=N2('<path d="M12 6v12M6 12h12"/>',24)+'<span>Mes photos</span>';i.setAttribute('aria-label','Choisir dans mes photos');l.append(i);g.append(l)}}}}
