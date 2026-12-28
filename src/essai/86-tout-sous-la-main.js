/* ============ TOUT SOUS LA MAIN, PENDANT UN DIRECT OU UNE RÉUNION ============
   Un seul écran : qui parle, son micro, la main, les échanges, qui est là. Rien ne se cherche en descendant dans la page.
   La barre du bas porte tout. Échanges, Présents, Mains et Plus s'ouvrent par-dessus, et l'on continue de voir qui parle.
   Le micro se voit toujours : fermé, on le touche pour demander la parole. */
const SAI={q:'<path d="M4 5h16v11H10l-4.500 3.500V16H4z"/>'.replace('4.500','4.5').replace('3.500','3.5'),p:'<circle cx="9" cy="8.500" r="3.200"/><path d="M3 19c.6-3.300 2.900-5 6-5s5.400 1.700 6 5M15.500 5.600a3.200 3.200 0 0 1 0 5.900M17.500 14.300c1.900.7 3.100 2.300 3.500 4.700"/>'.replace(/(\d\.\d)00/g,'$1'),x:'<circle cx="5.500" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="18.500" cy="12" r="1.300"/>'.replace(/(\d\.\d)00/g,'$1')};
const SAN={m:'Mains levées',q:'Échanges',p:'Qui est là',x:'Plus'};
const saMic=/^(dirMi|dirPrend|deParle|reuMic|poOprend)$/,saMain=/^(dirMain|reuMain|poOmain)$/;
const saGrand=()=>innerWidth>=1000,saPan=C=>C.pan===undefined?saGrand()?C.h?'m':'q':'':C.pan||(saGrand()?C.h?'m':'q':'');
/* À quelle porte appartient chaque case */
const saDe=e=>e.matches('.reumi')?'m':e.matches('.reuqs')?'q':e.matches('.lab')||/^(Attendent d’entrer|Faire entrer)/.test((e.querySelector('h3')||{}).textContent||'')?'p':'x';
const saNbM=C=>{try{return C.k==='reu'?reuMainsL(C).length:dirMains(C).length}catch(e){return (C.M||[]).length}};
const saB=(k,i,t,n,c)=>`<button class="dirb sab" data-a="saP" data-p="${k}" aria-expanded="${c===k}" aria-label="${SAN[k]}${n?', '+n:''}"><i>${N2(i,28)}${n?`<u>${n>99?'99+':n}</u>`:''}</i><span>${t}</span></button>`;
function saRange(){const C=dirC,b=C&&document.querySelector('#main .dppg .dirs .dirbs'),R=document.documentElement;R.classList.toggle('dsal',!!b);if(!b){R.classList.remove('sapan');return}
 const D=document.querySelector('#main .dpst.crst');if(!D)return;const pan=saPan(C);
 for(const e of D.children)if(!e.dataset.pan)e.dataset.pan=saDe(e);const plus=[...D.children].some(e=>e.dataset.pan==='x'&&!/^(poOrend|dirLache)$/.test(e.dataset.a||''));
 if(pan==='q')C.qvu=(C.Q||[]).length;else if(C.qvu===undefined&&C.Q)C.qvu=C.Q.length;
 if(!b.dataset.sa){b.dataset.sa=1;
  for(const x of [...b.querySelectorAll('.dirb')]){const k=x.dataset.a,s=x.querySelector('span'),c=saMic.test(k)?C.P?C.P.mi?'Coupé':'Micro':'Micro':saMain.test(k)?x.classList.contains('or')?'Levée':'Main':/Fin$/.test(k)?'Terminer':k==='poOrend'?'Rendre':/Part$/.test(k)&&C.k==='reu'?'Partir':'Quitter';if(s)s.innerHTML=`<em>${c}</em><span class="lg">${s.innerHTML}</span>`;x.setAttribute('aria-label',(s.querySelector('.lg')||s).textContent)}
  const mic=[...b.children].find(x=>saMic.test(x.dataset.a)),main=[...b.children].find(x=>saMain.test(x.dataset.a));
  /* Le micro est là, même fermé : le toucher demande la parole */
  if(!mic&&main&&!C.o.res){const d=document.createElement('div');d.innerHTML=`<button class="dirb sam0" data-a="saMic" aria-label="Micro fermé. Demander la parole"><i>${N2(DIRI.mu,28)}</i><span><em>Micro</em></span></button>`;b.prepend(d.firstChild)}else if(mic)b.prepend(mic);
  const d=document.createElement('div'),fin=[...b.children].find(x=>/^(dirFin|dirSort|reuPart|poOpart|poOrend)$/.test(x.dataset.a));d.className='sax';b.insertBefore(d,fin||null)}
 const S=b.querySelector('.sax'),L=[C.h?['m',DIRI.main,'Mains',saNbM(C)]:0,['q',SAI.q,'Échanges',pan==='q'?0:Math.max(0,(C.Q||[]).length-(C.qvu||0))],laDir(C)||C.k==='reu'&&C.h?['p',SAI.p,'Présents',C.k==='reu'?C.o.ln?C.M.length:0:0]:0,plus?['x',SAI.x,'Plus',0]:0].filter(Boolean),h=L.map(x=>saB(...x,pan)).join('');if(S&&S._h!==h){const a=document.activeElement,k=a&&S.contains(a)&&a.dataset.p;S.innerHTML=S._h=h;if(k){const n=S.querySelector(`[data-p="${k}"]`);if(n)n.focus({preventScroll:true})}}
 saVif(C,b,D,pan);if(!saGrand())R.style.setProperty('--dock',b.offsetHeight+'px');
 R.classList.toggle('sapan',!!pan);D.dataset.on=pan;let t=D.querySelector('.sah');if(!t){t=document.createElement('div');t.className='sah';t.dataset.pan='*';D.prepend(t)}const th=pan?`<b>${SAN[pan]}</b><button data-a="saX">Fermer</button>`:'';if(t._h!==th)t.innerHTML=t._h=th}
/* Ce qui vient d'arriver se lit sur l'écran même : une main levée se règle d'une touche, la dernière question se lit sans rien ouvrir */
function saVif(C,b,D,pan){let v=b.parentNode.querySelector('.savi');if(!v){v=document.createElement('div');v.className='savi';const w=b.parentNode.querySelector('.dirvs');w?w.after(v):b.before(v)}let h='';if(raNb(C))h+=`<p class="savr" role="status">${raNb(C)>1?'Quelques personnes aimeraient':'On aimerait'} aller un peu plus lentement.</p>`;
 const m=C.h&&pan!=='m'&&[...D.querySelectorAll('.reumi .dirm')].find(x=>x.querySelector('[data-a=dirDonne],[data-a=reuDonne],[data-a=ouvPar]'));if(m){const o=m.querySelector('[data-a=dirDonne],[data-a=reuDonne],[data-a=ouvPar]'),n=(m.querySelector('span').firstChild||{}).textContent||'';h+=`<div class="savm"><span><b>${esc(n)}</b> demande la parole</span><button data-a="${esc(o.dataset.a)}" data-u="${esc(o.dataset.u||'')}" data-n="${esc(o.dataset.n||'')}">Donner la parole</button></div>`}
 const q=pan!=='q'&&!C.o.res&&(C.Q||[]).filter(x=>!x.x&&!x.ok&&!x.r).slice(-1)[0];if(q)h+=`<button class="savq" data-a="saP" data-p="q"><b>${esc(reuQn2(q))}</b><span>${esc(q.t)}</span></button>`;
 if(v._h!==h)v.innerHTML=v._h=h}
A.saP=el=>{const C=dirC,k=el.dataset.p;if(!C)return;const a=document.activeElement;if(a&&a.id==='reu_e')a.blur();C.pan=saPan(C)===k&&!saGrand()?'':k;if(k==='p'&&C.pan)laRelis(C);saRange();const D=document.querySelector('.dpst.crst');if(D)D.scrollTop=0};
A.saX=()=>{if(!dirC)return;const k=dirC.pan;dirC.pan='';const a=document.activeElement;if(a&&a.blur)a.blur();saRange();const b=document.querySelector(`.sab[data-p="${k}"]`);if(b)b.focus({preventScroll:true})};
A.saMic=()=>{const C=dirC,b=[...document.querySelectorAll('#main .dirbs .dirb')].find(x=>saMain.test(x.dataset.a));if(!C||!b)return;if(b.classList.contains('or')){toast(raMain(C));return}A[b.dataset.a](b);if(!ui.modal)toast('Vous demandez la parole. Votre micro s’ouvrira quand on vous la donnera.')};
{const f=render;render=function(){const r=f.apply(this,arguments);try{saRange()}catch(e){}return r}}
{const f=reuPeu;reuPeu=function(){const r=f.apply(this,arguments);try{saRange()}catch(e){}return r}}
setInterval(()=>{try{if(dirC||document.documentElement.classList.contains('dsal'))saRange()}catch(e){}},700);
addEventListener('resize',()=>{if(dirC)try{saRange()}catch(e){}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dirC&&dirC.pan&&!ui.modal&&!saGrand())A.saX()});
