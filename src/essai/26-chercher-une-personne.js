
/* ==========================================================================
   Chercher une personne : dès la première lettre (26 déc. 2026)
   D'abord les prénoms qui commencent par ce qui est écrit, puis les noms, puis ceux qui le contiennent.
   « Sœur », « Pasteur »… ne comptent qu'à partir de trois lettres, sinon « R » sortirait tous les « Frère ».
   ========================================================================== */
const nmN=s=>norm(String(s||'').replace(/œ/gi,'oe').replace(/['’.-]/g,' '));
const NMT=new Set([...TITRES,...TITRES2,'Maman','Papa','Docteure','Révérend','Rév','Dr','M','Mme','Mlle','Famille'].map(nmN));
function nmRank(name,q){const k=nmN(q);if(!k)return 0;const W=String(name||'').replace(/['’.-]/g,' ').split(/\s+/).map(nmN).filter(Boolean);const P=W.filter((w,i)=>!(NMT.has(w)&&i<W.length-1));
 for(let i=0;i<P.length;i++)if(P.slice(i).join('').startsWith(k))return i?1:0;
 if(k.length>=3&&W.join('').startsWith(k))return 2;return (k.length>=3?W:P).join('').includes(k)?3:-1}
function nmSort(L,q,g=x=>x){const c=(a,b)=>String(a).localeCompare(String(b),'fr',{sensitivity:'base'});const key=n=>{const W=String(n).trim().split(/\s+/);while(W.length>1&&NMT.has(nmN(W[0])))W.shift();return W.join(' ')};
 return L.map(x=>[nmRank(g(x),q),key(g(x)),x]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]||c(a[1],b[1])).map(x=>x[2])}
/* La liste proposée sous le champ, à la place de celle du navigateur qui ne range pas les noms */
const NML=['tk_l','plist','plist2','ci_l','et_dl','et_dl2','cd_names','fn_names'];
let nmI=null;
const nmOff=()=>{const b=document.getElementById('nmB');if(b)b.remove();if(nmI){nmI.setAttribute('aria-expanded','false');nmI=null}};
function nmShow(i){const dl=document.getElementById(i.dataset.nm);const q=i.value.trim();const V=dl&&q?nmSort([...new Set([...dl.options].map(o=>o.value))],q):[];if(!V.length||V.length===1&&V[0]===i.value){nmOff();return}
 let b=document.getElementById('nmB');const neu=!b||nmI!==i;if(neu){nmOff();nmI=i;b=document.createElement('div');b.id='nmB';b.setAttribute('role','listbox');b.setAttribute('aria-label','Personnes proposées');(i.closest('.tkl')||i).insertAdjacentElement('afterend',b);i.setAttribute('role','combobox');i.setAttribute('aria-expanded','true');i.setAttribute('aria-controls','nmB')}
 b.innerHTML=V.map(n=>`<button type="button" role="option" aria-selected="false" data-n="${esc(n)}">${esc(n)}</button>`).join('');b.scrollTop=0;if(neu){const s=i.closest('.sheet');if(s)s.scrollTop+=i.getBoundingClientRect().top-s.getBoundingClientRect().top-90}}
function nmPick(n){const i=nmI;if(!i)return;nmOff();i.value=n;if(i.id==='tk_w'){A.tkW();return}i.dispatchEvent(new Event('input',{bubbles:true}));nmOff();i.dispatchEvent(new Event('change',{bubbles:true}))}
document.addEventListener('focusin',e=>{const i=e.target;const l=i.getAttribute&&i.getAttribute('list');if(l&&NML.includes(l)){i.removeAttribute('list');i.dataset.nm=l;i.setAttribute('autocomplete','off')}if(nmI&&i!==nmI&&!(i.closest&&i.closest('#nmB')))nmOff()});
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.nm)nmShow(e.target)});
document.addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('#nmB'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#nmB button');if(b){e.preventDefault();e.stopPropagation();nmPick(b.dataset.n)}else if(nmI&&e.target!==nmI)nmOff()},true);
document.addEventListener('keydown',e=>{const b=document.getElementById('nmB');if(!b||!nmI)return;const L=[...b.children],k=L.indexOf(document.activeElement);
 if(e.key==='ArrowDown'){e.preventDefault();(L[k+1]||L[0]).focus()}else if(e.key==='ArrowUp'&&k>=0){e.preventDefault();k?L[k-1].focus():nmI.focus()}
 else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const i=nmI;nmOff();i.focus()}
 else if(e.key==='Enter'&&e.target===nmI){e.preventDefault();e.stopPropagation();nmPick(L.map(x=>x.dataset.n).find(n=>nmN(n)===nmN(nmI.value))||L[0].dataset.n)}},true);
