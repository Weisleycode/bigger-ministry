
/* ==========================================================================
   L'apparence (27 déc. 2026) : un seul choix, visible tout de suite, et qui reste.
   Avant, « Lumineux » et « Doux » rendaient la main à l'appareil : sur un ordinateur réglé en sombre, rien ne
   changeait ; et « Nuit et or » empêchait « Jour » d'agir. Maintenant : un style de jour (Lumineux ou Doux),
   la nuit, et, si on le veut, un changement automatique. Le choix suit le compte sur tous ses appareils.
   ========================================================================== */
/* Le choix du compte passe avant celui gardé sur l'appareil ; « Nuit et or » devient simplement la nuit */
{const f=curLook;curLook=function(){const l=(S&&S.profile&&S.profile.look)||f();return l==='o'?'a':l}}
{const f=applyTheme;applyTheme=function(){if(S&&S.profile&&curLook()==='b'){S.profile.look='a';S.profile.theme='sombre';try{localStorage.setItem('bm-look','a')}catch(e){}}return f.apply(this,arguments)}}
const apJour=()=>curLook()==='c'?'c':'a',apAuto=()=>['auto','heure'].includes(S.profile.theme||'auto');
/* Une fenêtre redessinée garde sa place */
const apRest=f=>{const s=document.querySelector('#modal .sheet'),y=s?s.scrollTop:0,w=scrollY;f();const n=document.querySelector('#modal .sheet');if(n)n.scrollTop=y;scrollTo(0,w)};
const apSet=(look,theme,mot)=>apRest(()=>{if(look){S.profile.look=look;try{localStorage.setItem('bm-look',look)}catch(e){}}S.profile.theme=theme;S.profile.themeSet=1;applyTheme();save();render();toast(mot)});
A.lookSet=el=>{const k=el.dataset.k;if(curLook()==='d')S.profile.homeD='d';if(k==='b')apSet(curLook()==='d'?'a':'','sombre','Nuit et or');else apSet(k,'clair',k==='c'?'Doux':'Lumineux')};
A.apAuto=el=>{const k=el.dataset.k,on=(S.profile.theme||'auto')===k;if(on)apSet('',isDark()?'sombre':'clair','L’apparence ne change plus toute seule');else apSet('',k,k==='heure'?'La nuit viendra à '+(+(S.profile.nightFrom??20))+' h':'L’apparence suit votre appareil')};
{const f=A.txSize;A.txSize=el=>apRest(()=>f(el))}
document.addEventListener('change',e=>{if(e.target.dataset&&/^prof:night(From|To)$/.test(e.target.dataset.f||''))setTimeout(()=>apRest(()=>{applyTheme();render()}),0)});
lookSeg=function(){const j=apJour(),au=apAuto(),t=S.profile.theme||'auto',n=isDark(),ess=curLook()==='d'||S.profile.homeD==='d';
 const C=[['a','Lumineux','chaud et clair'],['c','Doux','frais et calme'],['b','Nuit et or','sombre, reposant']];
 const h=(k,L)=>`<select data-f="prof:${k}" aria-label="${L}">${[...Array(24)].map((_,i)=>`<option value="${i}" ${+(S.profile[k]??(k==='nightTo'?7:20))===i?'selected':''}>${i} h</option>`).join('')}</select>`;
 const sw=(k,a,b)=>`<button class="ntsw" role="switch" aria-checked="${t===k}" data-a="apAuto" data-k="${k}"><span><b>${a}</b><small>${b}</small></span><i></i></button>`;
 return `<div class="apb"><label class="f">Apparence</label><div class="apg" role="group" aria-label="Apparence">${C.map(([k,l,m])=>{const on=k==='b'?n:!n&&j===k;return `<button class="apc ap-${k} ${on?'on':''}" data-a="lookSet" data-k="${k}" aria-pressed="${on}"><span class="apv" aria-hidden="true"><i class="dsimg ${k==='b'?'night':k==='c'?'sea':'dawn'}">${DSHILLS}</i><u></u><u></u></span><b>${l}</b><small>${m}</small>${on?`<em aria-hidden="true">${N2('<path d="M5 12.500l4.500 4.500L19 7"/>',16)}</em>`:''}</button>`}).join('')}</div>
 ${sw('auto','Suivre mon appareil','clair ou sombre, comme votre téléphone ou votre ordinateur')}${sw('heure','La nuit le soir','elle vient et repart toute seule')}${t==='heure'?`<div class="aph"><span>de</span>${h('nightFrom','Début de la nuit')}<span>à</span>${h('nightTo','Fin de la nuit')}</div>`:''}
 ${ui.role==='pasteur'?`<label class="f">Mon accueil</label><div class="seg light" role="group" aria-label="Mon accueil"><button data-a="homeD" data-k="" class="${ess?'':'on'}">Complet</button><button data-a="homeD" data-k="d" class="${ess?'on':''}">Essentiel</button></div>`:''}</div>`};

/* « Ma photo et mon style » : le même dessin que la fenêtre de la photo */
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='dsMoi')return f.apply(this,arguments);const n=dsMe(),ph=(S.profile||{}).photo;
 document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet moi" role="dialog" aria-modal="true" aria-label="Ma photo et mon style"><span class="n2grip"></span><div class="moic dsimg ${moiCiel()}" aria-hidden="true">${DSHILLS}</div>
 <label class="n2me n2mph"><input type="file" accept="image/*" data-a2="photoPick" aria-label="${ph?'Changer ma photo':'Ajouter ma photo'}"><span class="n2face dsimg dawn">${ph?`<img src="${ph}" alt="">`:DSHILLS+`<b>${esc(/^(Un |Une |Moi)/.test(n)?'':dsInitials(n))}</b>`}</span><div><b class="n2f">Ma photo et mon style</b><em>${N2(MOIAP,18)}${ph?'Changer ma photo':'Ajouter ma photo'}</em></div></label>
 ${ph?'<button class="dslk aprm" data-a="photoRm">Retirer ma photo</button>':''}<p class="apn">Une photo de vous seul(e), jamais celle d’un enfant. Pour l’instant, vous seul(e) la voyez, sur vos appareils.</p>${txSeg()}</div></div>`}}
