
/* ==========================================================================
   Qui peut voir ma photo ? (27 déc. 2026) Au départ, personne : la photo reste dans l'espace personnel.
   Quand la personne choisit, une petite copie va dans pub/{église}/pho/{personne}. Son choix est à part, dans
   phx/{personne}, lu par elle seule : egl = mon église, tous = tout compte BIGGER, sauf = tous sauf des personnes,
   pers = seulement des personnes. Quelqu'un d'écarté reçoit la même réponse que s'il n'y avait pas de photo.
   Une photo se demande une par une, quand on voit la personne : jamais la liste de toutes les photos.
   ========================================================================== */
const PHV=[['moi','lock','n','Personne pour l’instant','les autres voient vos initiales'],['egl','home','g','Mon église','les membres acceptés de votre église'],['tous','who','b','Tout le monde','toute personne qui a un compte BIGGER, jamais une page publique'],['sauf','eye','y','Tout le monde, sauf…','les personnes cochées voient vos initiales, sans être prévenues'],['pers','heart','r','Personne, sauf…','seulement les personnes que vous choisissez']];
const phV=()=>{const v=(S.profile||{}).phv;return v&&PHV.some(x=>x[0]===v.a)?v:{a:'moi',who:[]}};
const phOk=s=>typeof s==='string'&&s.length<60000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(s)?s:'';
const phL=a=>a==='pers'||a==='sauf';
const phP=u=>'pub/'+chCode()+'/pho/'+encodeURIComponent(u);
let phD={k:'',m:null,q:[],n:0,sy:0,at:0,ok:1};
const PHT=432e5,PHN=40;
function phM(){const k='bm-pho-'+chCode()+'-'+myUid();if(phD.k!==k){phD.k=k;phD.m=null;phD.q=[];phD.at=0}if(!phD.m){phD.m={};try{const j=JSON.parse(localStorage.getItem(k)||'{}');if(j&&typeof j==='object')Object.entries(j).forEach(([u,x])=>{if(x&&typeof x==='object')phD.m[u]={i:phOk(x.i),t:+x.t||0}})}catch(e){}}return phD.m}
const phKeep=()=>{try{localStorage.setItem(phD.k,JSON.stringify(Object.fromEntries(Object.entries(phD.m).filter(x=>x[1].i).sort((a,b)=>b[1].t-a[1].t).slice(0,PHN))))}catch(e){}};

/* ---------- Voir la photo des autres : à la place de l'initiale, là où la personne apparaît ---------- */
const phI=n=>dsInitials(String(n||'?'))||'?';
const phF=(u,n)=>`<span class="phf" data-phu="${esc(u)}" aria-hidden="true">${esc(phI(n))}</span>`;
function phPut(el,i){const o=el.querySelector('img.phi');if(!i){if(o)o.remove();return}if(o){if(o.src!==i)o.src=i;return}const m=new Image();m.className='phi';m.alt='';m.src=i;el.append(m)}
function phVoir(){if(!dmOn())return;const M=phM(),now=Date.now();document.querySelectorAll('[data-phu]').forEach(el=>{const u=el.dataset.phu;if(!u)return;if(u===myUid()){phPut(el,phOk((S.profile||{}).photo));return}
  const x=M[u];phPut(el,x&&x.i);if((!x||now-x.t>PHT)&&!phD.q.includes(u))phD.q.push(u)});phNext()}
function phNext(){while(phD.n<5&&phD.q.length){const u=phD.q[0],k=phD.k;phD.q.shift();phD.n++;const M=phD.m;M[u]={i:(M[u]||{}).i||'',t:Date.now()};
  fsReq('GET',phP(u)).then(d=>({i:d?phOk(gmU(d).img):''}),e=>dmDenied(e)?{i:''}:null).then(r=>{phD.n--;if(phD.k!==k)return;if(!r){M[u].t=0;phD.q=[];return}M[u]={i:r.i,t:Date.now()};phKeep();document.querySelectorAll('[data-phu]').forEach(el=>{if(el.dataset.phu===u)phPut(el,r.i)});phNext()})}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const v=ui.view;
  if(v&&v.type==='dmc'&&dmOn()){const h=document.querySelector('#top h1'),u=String(v.cid||'').split('_').find(x=>x!==myUid());if(h&&u&&!document.querySelector('#top .phf'))h.insertAdjacentHTML('afterbegin',phF(u,h.textContent))}
  document.querySelectorAll('#main .n2l[data-a="dmWith"]').forEach(b=>{if(!b.querySelector('.phf'))b.insertAdjacentHTML('afterbegin',phF(b.dataset.k,b.dataset.n))});phVoir();phSync()}catch(e){console.warn('photo',e)}}}
{const f=modal0;modal0=function(){f.apply(this,arguments);try{phVoir()}catch(e){}}}

/* ---------- Donner ou reprendre la mienne ---------- */
const phPetit=src=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>{const z=220,c=document.createElement('canvas');c.width=c.height=z;const k=Math.min(m.width,m.height);c.getContext('2d').drawImage(m,(m.width-k)/2,(m.height-k)/2,k,k,0,0,z,z);ok(c.toDataURL('image/jpeg',.8))};m.onerror=no;m.src=src});
const phSig=()=>{const ph=phOk((S.profile||{}).photo)||(S.profile||{}).photo||'',v=phV();if(!ph||v.a==='moi'||phL(v.a)&&!(v.who||[]).length)return '';let h=0;const s=v.a+'|'+(phL(v.a)?v.who.slice().sort().join():'')+'|'+ph;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return v.a+(h>>>0).toString(36)};
/* Rend vrai quand le serveur dit la même chose que le choix de la personne */
async function phSync(force){if(!(ME&&ME.real)||!signedIn())return true;const P=S.profile,c=chCode(),on=dmOn(),cur=P.phP&&typeof P.phP==='object'?P.phP:null,part=cur&&S.account&&S.account.code!==cur.c,want=on?phSig():'';
 if(!on&&!part)return true;if((cur?cur.c+cur.s:'')===(want?c+want:'')){phD.ok=1;return true}
 if(phD.sy)return phD.sy;if(!force&&Date.now()-phD.at<60000)return false;phD.at=Date.now();
 return phD.sy=(async()=>{try{const me=myUid();if(cur&&(cur.c!==c||!want)){for(const k of ['pho','phx'])await fsReq('DELETE','pub/'+cur.c+'/'+k+'/'+me);delete P.phP}
   if(want){const v=phV();const at=Date.now(),img=await phPetit(P.photo);/* Le choix d'abord : jamais une photo sous l'ancien choix */await fsReq('PATCH',phP(me).replace('/pho/','/phx/'),gmF({a:v.a,who:phL(v.a)?v.who.slice(0,100):[],at}));await fsReq('PATCH',phP(me),gmF({img,at}));P.phP={c,s:want}}
   phD.ok=1;save();return true}catch(e){phD.ok=0;return false}finally{phD.sy=0}})()}
const phDire=async mot=>{for(let i=0;i<3&&await phSync(true)&&phSig()!==((S.profile.phP||{}).s||'')&&dmOn();i++);const ok=phD.ok;toast(ok?mot:'Pas encore appliqué : vérifiez Internet. L’ancien choix vaut en attendant.')};
A.phvSet=el=>{const k=el.dataset.k,v=phV();if(phL(k)){ui.modal={type:'phPers',k};modal();return}apRest(()=>{S.profile.phv={a:k,who:v.who||[]};save();render()});phDire(k==='moi'?'Votre photo n’est plus partagée':k==='egl'?'Votre église voit votre photo':'Tout compte BIGGER peut voir votre photo')};
A.phPersOk=()=>{const L=[...document.querySelectorAll('#gmP input:checked')].map(i=>i.value);if(!L.length){toast('Choisissez au moins une personne');return}const k=ui.modal.k==='sauf'?'sauf':'pers';S.profile.phv={a:k,who:L.slice(0,100)};save();ui.modal={type:'dsMoi'};render();modal();phDire(k==='sauf'?'Ces personnes ne voient pas votre photo':'Seules ces personnes voient votre photo')};
const phNom=u=>n2Demo()?u:gmName(u);
function phBloc(){const v=phV(),W=(v.who||[]).map(phNom).filter(Boolean);return `<label class="f">Qui peut voir ma photo ?</label><div class="prol phv" role="radiogroup" aria-label="Qui peut voir ma photo">${PHV.map(([k,i,c,t,s])=>{const on=v.a===k;return `<button class="prx ${on?'on':''}" role="radio" aria-checked="${on}" data-a="phvSet" data-k="${k}"><i class="${c}">${N2(ERI[i],21)}</i><span><b>${t}</b><small>${esc(phL(k)&&on&&W.length?(k==='sauf'?'ne la voient pas : ':'')+W.slice(0,3).join(', ')+(W.length>3?' et '+(W.length-3)+' autre'+(W.length>4?'s':''):''):s)}</small></span><u></u></button>`}).join('')}</div><p class="apn phn">${n2Demo()||!dmOn()?'Votre choix s’appliquera quand votre compte sera relié à votre église.':'Si vous changez d’avis, la photo disparaît chez les autres en une demi-journée au plus.'}</p>`}
{const f=txSeg;txSeg=function(){return (ui.modal&&ui.modal.type==='dsMoi'?phBloc():'')+f.apply(this,arguments)}}
{const f=modal0;modal0=function(){if(!(ui.modal&&ui.modal.type==='phPers'))return f.apply(this,arguments);
 const sf=ui.modal.k==='sauf';
 document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="Choisir les personnes"><span class="n2grip"></span><h2 class="n2t">${sf?'Qui ne la verra pas ?':'Qui verra ma photo ?'}</h2><div class="dsital">${sf?'Tout le monde, sauf les personnes cochées. Elles ne sont pas prévenues.':'Seulement les personnes cochées.'}</div>${gmPick([])}<button class="n2btn nv" data-a="phPersOk">Valider</button></div></div>`;
 const W=phV().a===(sf?'sauf':'pers')?phV().who||[]:[];document.querySelectorAll('#gmP input').forEach(i=>{i.checked=W.includes(i.value)});const s=document.querySelector('#modal .gmsh');if(s)s.remove()}}
/* Une nouvelle photo, ou une photo retirée, suit le même choix */
{const f=A.photoRm;A.photoRm=function(){const r=f.apply(this,arguments);if(phV().a!=='moi')phSync(true);return r}}
{const f=A.clOut;A.clOut=function(){try{localStorage.removeItem(phD.k)}catch(e){}phD={k:'',m:null,q:[],n:0,sy:0,at:0,ok:1};return f.apply(this,arguments)}}
