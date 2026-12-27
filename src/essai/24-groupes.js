
/* ==========================================================================
   Les conversations à plusieurs, au quotidien (25 déc. 2026, suite) :
   inviter, répondre, réagir, appeler quelqu'un (@), choisir ensemble.
   Tout voyage dans le message lui-même : aucune règle du serveur ne change.
   Pas de « lu par », pas de « en ligne », pas de nombres : des prénoms.
   ========================================================================== */
const GMX=['Amen','Je prie','Merci','Bien reçu'];
const GMD=['Sœur Claire','Sœur Esther','Sœur Ruth','Frère Joël','Frère Marc','Frère Paul'];
const gmId=(x,i)=>x.id||'i'+i;
const gmFind=(c,id)=>c&&(c.msg.find((x,i)=>gmId(x,i)===id)||null);
/* Exemples (sans compte) : même geste, gardé sur ce téléphone */
function gmDo(c,o){if(!n2Demo())return gmPost(c.id,o);const now=hm(mzT());
 if(o.rx||o.vt){const e=gmFind(c,o.rx||o.vt);if(!e)return Promise.resolve(false);const k=o.rx?'rx':'v';e[k]=(e[k]||[]).filter(y=>!y.me);if(o.r)e[k].push({me:1,n:'Vous',r:o.r})}
 else{const q=o.re&&gmFind(c,o.re);c.msg.push({id:'d'+Date.now().toString(36)+uid(),me:1,t:o.t||'',po:o.po,re:q?{by:q.me?'Vous':q.by,t:q.t||(q.po||{}).q||''}:null});c.h=now}
 save();render();if(!o.rx&&!o.vt)n2Bot();return Promise.resolve(true)}
/* Les personnes d'une conversation */
function gmPeople(c){const me=n2Demo()?'':myUid();
 if(n2Demo()){if(c.f==='grp'){if(!c.who)c.who=[{n:'Sœur Claire'},{n:'Frère Paul'}];return c.who.map(x=>({u:x.n,n:x.n,inv:x.inv}))}return [...new Set(c.msg.filter(x=>!x.me).map(x=>x.by))].map(n=>({u:n,n}))}
 const U=c.grp?c.grp.mem:c.dep?Object.values(S.places||{}).filter(p=>p.k===c.dep&&p.st==='active').map(p=>p.u):c.id==='min'?((S.acl||{}).min||[]):[];
 return U.filter(u=>u!==me).map(u=>({u,n:gmName(u)})).filter(x=>x.n)}
const gmAll=c=>c.lv==='resp'||!!(c.grp&&c.grp.by===(n2Demo()?'':myUid()))||n2Demo()&&c.f==='grp';
/* ---------- Une bulle ---------- */
function gmTxt(t,c){let h=esc(t).replace(/ ([?!:;»])/g,'\u00a0$1');gmPeople(c).map(p=>p.n).concat(n2Demo()?[]:[dmMe()],'tous').filter(Boolean).sort((a,b)=>b.length-a.length).forEach(n=>{h=h.split('@'+esc(n)).join('<b>\u0001'+esc(n)+'</b>')});return h.replace(/\u0001/g,'@')}
function gmBb(x,i,c,iso){const id=esc(gmId(x,i));const w=iso?`<small>${esc(hm(iso.slice(11)))}${x.pend?' · envoi…':''}</small>`:'';
 if(x.po){const V=x.v||[];const my=(V.find(v=>v.me)||{}).r;return `<div class="n2po"><span class="n2k">À choisir ensemble</span><b>${esc(x.po.q)}</b>${x.po.o.map((o,k)=>{const N=V.filter(v=>v.r===String(k+1)).map(v=>v.n);return `<button class="${my===String(k+1)?'on':''}" aria-pressed="${my===String(k+1)}" data-a="gmVt" data-id="${id}" data-k="${k+1}"><i>${my===String(k+1)?N2('<path d="M5 12.5l4.5 4.5L19 7"/>',15):''}</i><span>${esc(o)}${N.length?`<small>${esc(N.join(', '))}</small>`:''}</span></button>`}).join('')}${w}</div>`}
 if(x.vo)return voBulle(id,x,x.re?`<q><b>${esc(x.re.by)}</b>${esc(x.re.t.slice(0,90))}</q>`:'',w)+gmRxL(x);
 return gmBt(x,id,c,w)+gmRxL(x)}
function gmRxL(x){const R={};(x.rx||[]).forEach(y=>{(R[y.r]=R[y.r]||[]).push(y.n)});const K=Object.keys(R);
 return K.length?`<small class="n2rx ${x.me?'me':''}">${K.map(k=>`<b>${esc(k)}</b> ${esc(R[k].join(', '))}`).join(' · ')}</small>`:''}
function gmBt(x,id,c,w){return `<button class="n2bb ${x.me?'me':''}" data-a="gmMsg" data-id="${id}">${x.re?`<q><b>${esc(x.re.by)}</b>${esc(x.re.t.slice(0,90))}</q>`:''}${gmTxt(x.t,c)}${w}</button>`}
function gmRe(c){const g=ui.gre;const x=g&&g.c===c.id&&gmFind(c,g.m);return x?`<div class="n2rep"><span><b>${esc(x.me?'Vous':x.by)}</b>${esc((x.t||(x.po||{}).q||'').slice(0,90))}</span><button data-a="gmReX" aria-label="Ne plus répondre à ce message">×</button></div>`:''}
/* ---------- Choisir des personnes ---------- */
const gmPool=no=>(n2Demo()?GMD.map(n=>({uid:n,name:n})):(S.memList||[]).filter(m=>m.uid!==myUid()&&m.name)).filter(m=>!no.includes(m.uid)).sort((a,b)=>a.name.localeCompare(b.name,'fr'));
const gmRows=(no,ck)=>gmPool(no).map(m=>`<label><input type="checkbox" value="${esc(m.uid)}" ${ck.includes(m.uid)?'checked':''}>${n2Demo()?'':phF(m.uid,m.name)}<span>${esc(m.name)}</span></label>`).join('')||`<div class="n2note">${no.length?'Tout le monde est déjà là ou invité.':'Personne d’autre de votre église n’a encore rejoint l’application.'}</div>`;
let gmNo=[];
function gmPick(no){gmNo=no;const L=gmPool(no);
 if(!n2Demo()&&dmOn()&&Date.now()-memAt>15000){const was=JSON.stringify(S.memList||[]);memAt=0;memberSync().then(()=>{const b=document.getElementById('gmP');if(!b||JSON.stringify(S.memList||[])===was)return;b.innerHTML=gmRows(gmNo,[...b.querySelectorAll('input:checked')].map(i=>i.value));const q=document.getElementById('gmF');if(q&&q.value)q.dispatchEvent(new Event('input',{bubbles:true}))}).catch(()=>{})}
 return `${L.length>7?`<label class="n2find">${N2(N2TOOL['search|'],20)}<input id="gmF" placeholder="Chercher un nom…" aria-label="Chercher un nom" autocomplete="off"></label>`:''}<div class="gmt">Dans mon église</div><div id="gmP" class="gmp">${gmRows(no,[])}</div><button class="n2kv gmsh" data-a="gmShare"><span>Pas dans la liste ?<small>L’inviter depuis mes contacts</small></span><b>Inviter →</b></button>`}
/* Le téléphone ouvre sa propre liste de contacts : l'application ne lit jamais le carnet d'adresses */
const gmLink=()=>location.origin+location.pathname;
A.gmShare=async()=>{const e=S.profile.eglise||'mon église',code=S.churchCode||'';const text=`Je t’invite à rejoindre ${e} dans BIGGER MINISTRY.${code?` Le code de l’église : ${code}`:''}`;
 try{if(navigator.share){await navigator.share({title:'BIGGER MINISTRY',text,url:gmLink()});return}}catch(x){if(x&&x.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+'\n'+gmLink());toast('Invitation copiée. Collez-la dans un message.')}catch(x){toast('Copie impossible sur cet appareil')}};
/* ---------- Les gestes ---------- */
A.gmMsg=el=>{ui.modal={type:'gmMsg',id:el.dataset.id};modal()};
A.gmRx=el=>{const c=n2Cur(),x=gmFind(c,ui.modal.id);ui.modal=null;modal();if(!x)return;const my=((x.rx||[]).find(y=>y.me)||{}).r;gmDo(c,{rx:gmId(x,c.msg.indexOf(x)),r:my===el.dataset.k?'':el.dataset.k})};
A.gmReply=()=>{ui.gre={c:n2Cur().id,m:ui.modal.id};const i=document.getElementById('n2_t'),v=i?i.value:'';ui.modal=null;render();const j=document.getElementById('n2_t');if(j){j.value=v;j.focus()}n2Bot()};
A.gmReX=()=>{ui.gre=null;const i=document.getElementById('n2_t'),v=i?i.value:'';render();const j=document.getElementById('n2_t');if(j){j.value=v;j.focus()}};
A.gmCopy=()=>{const x=gmFind(n2Cur(),ui.modal.id);ui.modal=null;modal();navigator.clipboard?.writeText(x?x.t:'').then(()=>toast('Message copié'),()=>toast('Copie impossible sur cet appareil'))};
A.gmVt=el=>{const c=n2Cur(),x=gmFind(c,el.dataset.id);if(!x)return;const my=((x.v||[]).find(y=>y.me)||{}).r;gmDo(c,{vt:el.dataset.id,r:my===el.dataset.k?'':el.dataset.k})};
A.gmPo=()=>{ui.modal={type:'gmPo'};modal()};
A.gmPoOk=()=>{const q=val('gp_q').trim(),o=[1,2,3,4].map(i=>val('gp_'+i).trim()).filter(Boolean);if(!q||o.length<2){toast('Écrivez la question et au moins deux réponses');return}const c=n2Cur();ui.modal=null;render();gmDo(c,{po:{q:q.slice(0,200),o:o.map(x=>x.slice(0,80))}})};
A.n2send=()=>{const c=n2Cur(),t=val('n2_t').trim();if(!c||!t)return;const o={t:t.slice(0,4000)};const g=ui.gre;if(g&&g.c===c.id&&gmFind(c,g.m))o.re=g.m;
 const w=gmPeople(c).filter(p=>!p.inv&&t.includes('@'+p.n)).map(p=>p.u);if(gmAll(c)&&/(^|\s)@tous(?![\wÀ-ÿ])/.test(t))w.push('*');if(w.length)o.w=w.join(',');
 ui.gre=null;const i=document.getElementById('n2_t');i.value='';gmDo(c,o).then(ok=>{const j=document.getElementById('n2_t');if(!j)return;if(!ok&&!j.value){j.value=t;ui.gre=g}});const j=document.getElementById('n2_t');if(j)j.focus()};
/* @ : les prénoms se proposent au-dessus du clavier */
document.addEventListener('input',e=>{if(e.target.id!=='n2_t')return;const b=document.getElementById('gmAt'),c=n2Cur();if(!b||!c)return;const m=/(?:^|\s)@([^@]{0,30})$/.exec(e.target.value);const q=m?norm(m[1]):'';const L=m?[...(gmAll(c)?[{n:'tous'}]:[]),...gmPeople(c).filter(p=>!p.inv)].filter(p=>norm(p.n).split(' ').some(x=>x.startsWith(q))||norm(p.n).startsWith(q)).slice(0,8):[];const was=b.hidden;b.hidden=!L.length;b.innerHTML=L.map(p=>`<button type="button" data-a="gmAtOk" data-n="${esc(p.n)}">${esc(p.n)}</button>`).join('');if(was&&L.length)n2Bot()});
A.gmAtOk=el=>{const i=document.getElementById('n2_t');if(!i)return;i.value=i.value.replace(/@[^@]*$/,'@'+el.dataset.n+' ');document.getElementById('gmAt').hidden=true;i.focus()};
/* Personnes : aussi dans les exemples */
{const o={add:A.gmAddOk,out:A.gmOut,quit:A.gmQuit};
 A.gmAddOk=()=>{if(!n2Demo())return o.add();const c=n2Cur(),L=[...document.querySelectorAll('#gmP input:checked')].map(i=>i.value);if(!L.length){toast('Choisissez au moins une personne');return}gmPeople(c);L.forEach(n=>c.who.push({n,inv:1}));c.n=c.who.length+1;save();render();ui.modal={type:'gmWho'};modal()};
 A.gmOut=el=>{if(!n2Demo())return o.out(el);const c=n2Cur();c.who=gmPeople(c).filter(x=>x.n!==el.dataset.k).map(x=>({n:x.n,inv:x.inv}));c.n=c.who.length+1;save();render();modal()};
 A.gmQuit=()=>{if(!n2Demo())return o.quit();toast('Dans les exemples, on reste dans le groupe.')};
 A.gmTi=async()=>{const c=n2Cur(),t=val('gm_ti').trim().slice(0,60);if(!c||!t){toast('Donnez un nom au groupe');return}if(n2Demo()){c.ti=t;save()}else if(!await gmEdit(c.id,{ti:t,mem:c.grp.mem,inv:c.grp.inv}))return;ui.modal=null;render();toast('Nom changé')}}
{const f=modal0;modal0=function(){const M=ui.modal,ty=M&&M.type;const box=(l,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${l}"><span class="n2grip"></span><h2 class="n2t">${l}</h2>${h}</div></div>`};const c=/^gm/.test(ty||'')?n2Cur():null;
 if(!c)return f();const grp=c.f==='grp'||c.grp;
 if(ty==='gmMsg'){const x=gmFind(c,M.id);if(!x)return f();const my=((x.rx||[]).find(y=>y.me)||{}).r;box(x.me?'Votre message':'Message de '+esc(x.by),`<div class="gmq">${esc(x.t)}</div><div class="gmrx">${GMX.map(k=>`<button class="${my===k?'on':''}" aria-pressed="${my===k}" data-a="gmRx" data-k="${k}">${k}</button>`).join('')}</div><button class="n2btn nv" data-a="gmReply">Répondre</button><button class="n2btn ol" data-a="gmCopy">Copier</button>`);return}
 if(ty==='gmPo'){box('Choisir ensemble',`<label class="n2in2">La question<input id="gp_q" maxlength="200" placeholder="Quel jour pour la répétition ?"></label>${[1,2,3,4].map(i=>`<label class="n2in2">Réponse ${i}${i>2?' (si besoin)':''}<input id="gp_${i}" maxlength="80" placeholder="${['Jeudi soir','Samedi matin','',''][i-1]}"></label>`).join('')}<button class="n2btn nv" data-a="gmPoOk">Poser la question</button>`);return}
 if(ty==='gmAdd'&&grp){const no=n2Demo()?gmPeople(c).map(x=>x.u):[...c.grp.mem,...c.grp.inv];box('Inviter',`${gmPick(no)}<button class="n2btn nv" data-a="gmAddOk">Inviter dans le groupe</button>`);return}
 if(ty==='gmWho'&&grp){const g=c.grp||{k:'grp',by:''},me=n2Demo()?'':myUid(),own=g.k==='grp'&&g.by===me;const r=(u,n,s)=>`<div class="n2kv phk">${n2Demo()||!u?'':phF(u,u===me?dmMe():n)}<span>${esc(u===me?'Vous':n||'Une personne')}${s?`<small>${s}</small>`:''}</span>${own&&u!==me?`<button class="dslk" data-a="gmOut" data-k="${esc(u)}">Retirer</button>`:''}</div>`;const wh=u=>u===g.by?(g.k==='cell'?'responsable':'a créé le groupe'):'';
  const L=n2Demo()?[r('','',wh('')),...gmPeople(c).map(x=>r(x.u,x.n,x.inv?'invitation envoyée':''))]:[...g.mem.map(u=>r(u,gmName(u),wh(u))),...g.inv.map(u=>r(u,gmName(u),'invitation envoyée'))];
  box(esc(c.ti),`${g.k==='grp'?'<button class="n2btn nv" data-a="gmAdd">Inviter quelqu’un</button>':''}<div class="n2kvs gmwh">${L.join('')}</div>${own?`<label class="n2in2">Nom du groupe<span class="gmti"><input id="gm_ti" maxlength="60" value="${esc(c.ti)}"><button class="dslk" data-a="gmTi">Changer</button></span></label>`:''}${g.k==='grp'?'<button class="n2btn ol" data-a="gmQuit">Quitter le groupe</button>':'<div class="n2note">Cette conversation suit la cellule : la personne responsable tient la liste.</div>'}`);return}
 f()}}
