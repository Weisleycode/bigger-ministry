
/* ==========================================================================
   Messages et Communauté partagés (25 déc. 2026).
   Équipes et ministres : pub/{c}/gm/{s_service | min}/m ; groupes et cellules : pub/{c}/grp/{id}/m ;
   publications : pub/{c}/cpost, photos cpimg, mots cword, réglage acl/cp.
   Le serveur décide de qui lit et de qui écrit. Tant que ses règles ne sont pas publiées,
   l'application reste comme avant.
   ========================================================================== */
let gmK='',gmD=null,gmErr='',gmBusy=0,gmAt=0;
function gmS(){const k='bm-gm-'+chCode()+'-'+myUid();if(gmK!==k){gmK=k;gmD=null;try{gmD=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}}return gmD||(gmD={g:{},m:{},r:{},ok:0})}
function gmSave(){try{localStorage.setItem(gmK,JSON.stringify(gmD))}catch(e){}}
const gmName=u=>u===myUid()?dmMe():((S.memList||[]).find(m=>m.uid===u)||{}).name||'';
/* Le message porte le nom complet ; on ne le croit que s'il contient le nom inscrit dans l'église */
const gmNm=(u,n)=>{const m=gmName(u);return m&&n&&norm(n).includes(norm(m))?n:m||n||''};
const gmBase=id=>'pub/'+chCode()+'/'+(/^[gc]_/.test(id)?'grp/':'gm/')+encodeURIComponent(id);
const gmF=o=>{const V=v=>Array.isArray(v)?{arrayValue:{values:v.map(V)}}:typeof v==='number'?{integerValue:String(v)}:{stringValue:String(v)};return {fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V(v)]))}};
const gmU=d=>{const V=x=>x.arrayValue?(x.arrayValue.values||[]).map(V):x.integerValue!=null?+x.integerValue:x.stringValue!=null?x.stringValue:'';return Object.fromEntries(Object.entries(d.fields||{}).map(([k,x])=>[k,V(x)]))};
const gmMask=o=>'?'+Object.keys(o).map(k=>'updateMask.fieldPaths='+k).join('&');
async function gmQ(parent,col,f,op,v,x){const j=await fsReq('POST',parent+':runQuery',{structuredQuery:{from:[{collectionId:col}],where:{fieldFilter:{field:{fieldPath:f},op,value:typeof v==='number'?{integerValue:String(v)}:{stringValue:v}}},limit:100,...(x||{})}});return (Array.isArray(j)?j:[]).filter(r=>r.document).map(r=>({id:decodeURIComponent(r.document.name.split('/').pop()),...gmU(r.document)}))}

/* ---------- Mes conversations : elles viennent de la structure, ou d'un groupe accepté ---------- */
function gmIds(){const D=gmS(),me=myUid(),L=[];if(!dmOn()||!D.ok)return L;
 if(aclMin())L.push({id:'min',ti:'Ministres de l’église',or:'Ministre · réservé',f:'srv',g:'M',c:'nv',lk:1});
 if(S.placesOn)Object.values(S.places||{}).filter(p=>p.u===me&&p.st==='active'&&DEPTS[p.k]).forEach((p,i)=>L.push({id:'s_'+p.k,dep:p.k,ti:'Équipe '+n2DeptN(p.k).toLowerCase(),or:{resp:'Je suis responsable',adj:'Je suis adjoint(e)'}[p.l]||'Je sers ici',lv:p.l,f:'srv',g:n2DeptN(p.k)[0],c:['ye','bl','gr'][i%3],n:Object.values(S.places).filter(x=>x.k===p.k&&x.st==='active').length}));
 Object.entries(D.g).filter(([,g])=>(g.mem||[]).includes(me)).forEach(([id,g])=>{const own=g.by===me;if(g.k==='cell'){const c=(S.cells||[]).find(x=>x.id===g.cell);if(c&&c.status==='fermee')return;L.push({id,ti:c?c.name:g.ti,or:own?'Cellule · je suis responsable':'Cellule',lv:own?'resp':'',f:'srv',g:'C',c:'gr',n:g.mem.length,grp:g})}else L.push({id,ti:g.ti,or:'Groupe',f:'grp',g:(g.ti[0]||'G').toUpperCase(),c:'be',n:g.mem.length,own,grp:g})});
 return L}
const gmLead=(c,u)=>c.dep?(plA(u,c.dep)||{}).l==='resp':!!c.grp&&c.grp.by===u;
function gmConvs(){const D=gmS(),me=myUid();return gmIds().map(c=>{const M=D.m[c.id]||[];const msg=[],mos=[];let pin='',pna=0;
  M.forEach(m=>{if(m.pin!=null){if(gmLead(c,m.uid)){pin=m.pin;pna=m.pin&&m.uid!==me&&m.at>(D.r[c.id]||0)?1:0}}else if(m.mo)mos.push({...m.mo,id:m.id,at:msg.length,vi:[]});else if(m.rs){const o=mos.find(x=>x.id===m.rs);if(o){const n=gmNm(m.uid,m.n);o.vi=o.vi.filter(x=>x!==n);if(m.r==='oui')o.vi.push(n);if(m.uid===me)o.r=m.r}}else if(m.t)msg.push({me:m.uid===me?1:0,by:gmNm(m.uid,m.n),t:m.t,ms:m.at,pend:m.pend})});
  const v=M.filter(m=>!m.rs);const la=v[v.length-1];return {...c,msg,mos,mo:mos[mos.length-1]||null,pin,pna,ms:la?la.at:c.grp?c.grp.at:0,h:la?cpWhen(dsIso(la.at)):'',un:la&&la.uid!==me&&la.at>(D.r[c.id]||0)?1:0,
   la:la?(la.uid===me?'Vous : ':gmNm(la.uid,la.n)+' : ')+(la.mo?'Un moment, '+la.mo.t:la.pin!=null?'Consigne épinglée':la.t):'Écrire le premier mot'}})}
{const f=n2Convs;n2Convs=function(){return n2Demo()?f():gmConvs()}}
{const f=dmUnread;dmUnread=function(){let n=f();try{if(dmOn())n+=gmConvs().filter(c=>c.un).length+gmInv().length}catch(e){}return n}}
/* Redessiner sans perdre ce que la personne est en train d'écrire */
function gmDraw(){if(ui.modal)return;const a=document.activeElement;const keep=a&&/^(n2_t|dm_t)$/.test(a.id)?[a.id,a.value,a.selectionStart]:null;if(a&&!keep&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;render();if(keep){const i=document.getElementById(keep[0]);if(i){i.value=keep[1];i.focus();try{i.setSelectionRange(keep[2],keep[2])}catch(e){}}}if(ui.view&&ui.view.type==='n2dm')n2Bot()}

/* ---------- Aller chercher, envoyer ---------- */
async function gmLoad(id){const D=gmS();const M=D.m[id]||(D.m[id]=[]);const last=M.filter(m=>!m.pend).reduce((a,m)=>Math.max(a,m.at),0);
 /* Dix minutes de recouvrement : l'horloge d'un autre téléphone peut retarder */
 let R;try{R=await gmQ(gmBase(id),'m','at','GREATER_THAN',Math.max(0,Math.min(last,Date.now())-600000),{orderBy:[{field:{fieldPath:'at'},direction:'DESCENDING'}]})}catch(e){if(dmDenied(e)){delete D.m[id];gmSave();return 1}throw e}
 let n=0;R.forEach(r=>{const i=M.findIndex(m=>m.id===r.id);if(i>=0&&!M[i].pend)return;let o={};try{o=JSON.parse(r.json)}catch(e){}const x={id:r.id,uid:r.uid,at:r.at};['t','n','mo','pin','rs','r'].forEach(k=>{if(o[k]!=null)x[k]=k==='mo'?{t:String(o.mo.t||''),d:/^\d{4}-\d\d-\d\d$/.test(o.mo.d)?o.mo.d:T(),h:/^\d\d:\d\d$/.test(o.mo.h)?o.mo.h:'',s:String(o.mo.s||'')}:String(o[k])});if(i>=0)M[i]=x;else M.push(x);n++});
 if(n){M.sort((a,b)=>a.at-b.at);if(M.length>300)M.splice(0,M.length-300)}
 if(ui.view&&ui.view.type==='n2dm'&&ui.view.id===id&&document.visibilityState==='visible'&&M.length)D.r[id]=Math.max(D.r[id]||0,M[M.length-1].at);if(n)gmSave();return n}
async function gmPull(force){if(!dmOn()||gmBusy)return;if(!force&&Date.now()-gmAt<(ui.view&&/^dm/.test(ui.view.type)?30000:120000))return;gmBusy=1;gmAt=Date.now();const D=gmS();const was=JSON.stringify([D.ok,D.g,gmErr]);let n=0;
 try{const p='pub/'+chCode(),me=myUid();const [a,b]=await Promise.all([gmQ(p,'grp','mem','ARRAY_CONTAINS',me),gmQ(p,'grp','inv','ARRAY_CONTAINS',me),aclLoad()]);D.g={};[...a,...b].forEach(g=>{D.g[g.id]=g});D.ok=1;gmErr='';
  await gmCells();for(const c of gmIds())n+=await gmLoad(c.id)}
 catch(e){gmErr=dmDenied(e)?'rules':'net';if(gmErr==='rules')D.ok=0}finally{gmBusy=0}
 gmSave();if(n||was!==JSON.stringify([D.ok,D.g,gmErr]))gmDraw()}
async function gmPost(id,o){const D=gmS();const M=D.m[id]||(D.m[id]=[]);const at=Date.now();const x={id:'m'+at.toString(36)+uid(),uid:myUid(),at,n:dmMe(),...o,pend:1};M.push(x);D.r[id]=at;gmDraw();
 try{await fsReq('PATCH',gmBase(id)+'/m/'+x.id+'?currentDocument.exists=false',gmF({json:JSON.stringify({...o,n:dmMe()}),at,uid:myUid()}));delete x.pend;gmSave();gmDraw();return true}
 catch(e){const i=M.indexOf(x);if(i>=0)M.splice(i,1);gmSave();gmDraw();toast(dmDenied(e)?'Le message n’est pas parti : vous n’êtes plus dans cette conversation, ou l’heure de votre téléphone n’est pas juste.':'Message non envoyé : vérifiez Internet');return false}}
async function gmEdit(id,o){const D=gmS();const x={...o,at:Date.now()};try{await fsReq('PATCH',gmBase(id)+gmMask(x),gmF(x));Object.assign(D.g[id],x);if(!D.g[id].mem.includes(myUid())&&!D.g[id].inv.includes(myUid())){delete D.g[id];delete D.m[id]}gmSave();return true}catch(e){toast(dmDenied(e)?'Le groupe vient de changer. Réessayez.':'Pas enregistré : vérifiez Internet');gmPull(true);return false}}
const gmInv=()=>Object.entries(gmS().g).filter(([,g])=>(g.inv||[]).includes(myUid())&&!(g.mem||[]).includes(myUid())).map(([id,g])=>({...g,id}));
const gmYes=g=>gmEdit(g.id,{mem:[...g.mem,myUid()],inv:g.inv.filter(u=>u!==myUid())});
/* Une cellule : la personne responsable tient la liste, l'application suit. Un nom porté par deux personnes n'est jamais deviné. */
async function gmCells(){const D=gmS(),me=myUid();for(const g of gmInv().filter(g=>g.k==='cell')){const c=(S.cells||[]).find(x=>x.id===g.cell);if(c&&(c.membres||[]).some(n=>norm(n)===cellMe())&&(c.respUid||c.byUid)===g.by)await gmYes(g)}
 for(const c of (S.cells||[])){if(c.demo||c.status!=='active'||!/^[\w-]+$/.test(c.id)||(c.respUid?c.respUid!==me:c.byUid?c.byUid!==me:!cellIsLead(c)))continue;const id='c_'+c.id,g=D.g[id];
  const U=(c.membres||[]).map(n=>(S.memList||[]).filter(m=>norm(m.name)===norm(n))).filter(x=>x.length===1).map(x=>x[0].uid).filter(u=>u!==me);
  if(!g){if(!U.length)continue;const o={ti:c.name.slice(0,60),k:'cell',cell:c.id,by:me,mem:[me],inv:U.slice(0,100),at:Date.now()};try{await fsReq('PATCH',gmBase(id)+'?currentDocument.exists=false',gmF(o));D.g[id]={id,...o}}catch(e){}continue}
  if(g.by!==me||!(S.memList||[]).length)continue;const mem=g.mem.filter(u=>u===me||U.includes(u)),inv=U.filter(u=>!mem.includes(u));if(mem.length!==g.mem.length||inv.slice().sort().join()!==g.inv.slice().sort().join())await gmEdit(id,{ti:c.name.slice(0,60),mem,inv})}}

/* ---------- Les gestes ---------- */
const gmReal=f=>function(){return (n2Demo()?f[0]:f[1]).apply(this,arguments)};
{const o={...A};Object.assign(A,{
 n2dm:gmReal([o.n2dm,el=>{const id=el.dataset.k;if(!gmConvs().some(c=>c.id===id))return;const D=gmS(),M=D.m[id]||[];if(M.length)D.r[id]=M[M.length-1].at;gmSave();ui.view={type:'n2dm',id};render();n2Bot();gmLoad(id).then(n=>{if(n)gmDraw()}).catch(()=>{})}]),
 n2send:gmReal([o.n2send,()=>{const t=val('n2_t').trim(),c=n2Cur();if(!t||!c)return;const i=document.getElementById('n2_t');i.value='';i.focus();gmPost(c.id,{t:t.slice(0,4000)}).then(ok=>{const j=document.getElementById('n2_t');if(!ok&&j&&!j.value)j.value=t})}]),
 n2rsvp:gmReal([o.n2rsvp,el=>{const c=n2Cur();if(!c||!c.mo)return;const k=el.dataset.k;gmPost(c.id,{rs:c.mo.id,r:k}).then(ok=>{if(ok)toast(k==='oui'?'Ajouté à votre agenda':'Réponse envoyée')})}]),
 n2pinOk:gmReal([o.n2pinOk,()=>{const c=n2Cur(),t=val('n2p_t').trim();ui.modal=null;render();if(c)gmPost(c.id,{pin:t.slice(0,300)})}]),
 n2moOk:gmReal([o.n2moOk,()=>{const c=n2Cur(),t=val('n2m_t').trim(),d=val('n2m_d');if(!t||!d){toast('Écrivez quoi, et quel jour');return}const mo={t:t.slice(0,120),d,h:val('n2m_h'),s:val('n2m_s').slice(0,120)};ui.modal=null;render();if(c)gmPost(c.id,{mo}).then(ok=>{if(ok)toast('Moment envoyé')})}]),
 n2grpOk:gmReal([o.n2grpOk,async()=>{const t=val('n2g_t').trim();if(!t){toast('Donnez un nom au groupe');return}const inv=[...document.querySelectorAll('#gmP input:checked')].map(i=>i.value).slice(0,100);if(!inv.length){toast('Choisissez au moins une personne');return}
  const id='g_'+Date.now().toString(36)+uid();const x={ti:t.slice(0,60),k:'grp',cell:'',by:myUid(),mem:[myUid()],inv,at:Date.now()};try{await fsReq('PATCH',gmBase(id)+'?currentDocument.exists=false',gmF(x))}catch(e){toast('Groupe non créé : vérifiez Internet');return}
  gmS().g[id]={id,...x};gmSave();ui.modal=null;pushNav();A.n2dm({dataset:{k:id}});toast('Groupe créé. Chacun entre après avoir accepté.')}]),
 gmYes:async el=>{const g=gmInv().find(x=>x.id===el.dataset.k);if(g&&await gmYes(g)){pushNav();A.n2dm({dataset:{k:g.id}})}},
 gmNo:async el=>{const g=gmInv().find(x=>x.id===el.dataset.k);if(g&&await gmEdit(g.id,{mem:g.mem,inv:g.inv.filter(u=>u!==myUid())}))render()},
 gmWho:()=>{ui.modal={type:'gmWho'};modal()},gmAdd:()=>{ui.modal={type:'gmAdd'};modal()},
 gmAddOk:async()=>{const c=n2Cur();const L=[...document.querySelectorAll('#gmP input:checked')].map(i=>i.value);if(!c||!L.length){toast('Choisissez au moins une personne');return}if(await gmEdit(c.id,{mem:c.grp.mem,inv:[...c.grp.inv,...L]})){ui.modal={type:'gmWho'};modal()}},
 gmOut:async el=>{const c=n2Cur(),u=el.dataset.k;if(c&&await gmEdit(c.id,{mem:c.grp.mem.filter(x=>x!==u),inv:c.grp.inv.filter(x=>x!==u)}))modal()},
 gmQuit:async()=>{const c=n2Cur();if(c&&await gmEdit(c.id,{mem:c.grp.mem.filter(x=>x!==myUid()),inv:c.grp.inv})){ui.modal=null;ui.view={type:'dm0'};render();toast('Vous avez quitté le groupe')}}});
 const q=A.clOut;A.clOut=function(){try{localStorage.removeItem(gmK);gmK='';gmD=null}catch(e){}return q.apply(this,arguments)}}
const gmPick=no=>{const L=(S.memList||[]).filter(m=>m.uid!==myUid()&&m.name&&!no.includes(m.uid)).sort((a,b)=>a.name.localeCompare(b.name,'fr'));return `<label class="n2find">${N2(N2TOOL['search|'],20)}<input id="gmF" placeholder="Chercher un nom…" aria-label="Chercher un nom" autocomplete="off"></label><div id="gmP" class="gmp">${L.map(m=>`<label><input type="checkbox" value="${esc(m.uid)}"><span>${esc(m.name)}</span></label>`).join('')||'<div class="n2note">La liste des membres arrive.</div>'}</div>`};
document.addEventListener('input',e=>{if(e.target.id!=='gmF')return;const q=norm(e.target.value);document.querySelectorAll('#gmP label').forEach(l=>{l.hidden=!!q&&!norm(l.textContent).includes(q)})});
{const f=modal0;modal0=function(){const M=ui.modal,ty=M&&M.type;const box=(l,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${l}"><span class="n2grip"></span><h2 class="n2t">${l}</h2>${h}</div></div>`};
 if(ty==='n2grp'&&!n2Demo()){box('Créer un groupe',`<div class="dsital">Un nom, des personnes. C’est tout.</div><label class="n2in2">Nom<input id="n2g_t" maxlength="60" placeholder="La marche du samedi"></label>${gmPick([])}<button class="n2btn nv" data-a="n2grpOk">Créer</button>`);return}
 if(ty==='gmAdd'){const c=n2Cur();if(c&&c.grp){box('Inviter',`${gmPick([...c.grp.mem,...c.grp.inv])}<button class="n2btn nv" data-a="gmAddOk">Inviter</button>`);return}}
 if(ty==='gmWho'){const c=n2Cur();if(c&&c.grp){const g=c.grp,me=myUid();const r=(u,s)=>`<div class="n2kv"><span>${esc(u===me?'Vous':gmName(u)||'Une personne')}${s?` <small>${s}</small>`:''}</span>${g.k==='grp'&&g.by===me&&u!==me?`<button class="dslk" data-a="gmOut" data-k="${esc(u)}">Retirer</button>`:''}</div>`;
  box(esc(c.ti),`<div class="n2kvs">${g.mem.map(u=>r(u,u===g.by?(g.k==='cell'?'responsable':'a créé le groupe'):'')).join('')}${g.inv.map(u=>r(u,'invitation envoyée')).join('')}</div>${g.k==='grp'?`<button class="n2btn nv" data-a="gmAdd">Inviter quelqu’un</button><button class="n2btn ol" data-a="gmQuit">Quitter le groupe</button>`:'<div class="n2note">Cette conversation suit la cellule : la personne responsable tient la liste.</div>'}`);return}}
 f()}}
setTimeout(()=>{gmPull(true);cpPull(true)},6000);
setInterval(()=>{try{if(document.visibilityState!=='visible'||!dmOn())return;const v=ui.view;if(v&&v.type==='n2dm')gmLoad(v.id).then(n=>{if(n)gmDraw()}).catch(()=>{});gmPull()}catch(e){}},7000);

/* ==========================================================================
   Communauté : les publications arrivent chez les autres
   ========================================================================== */
let cpAt=0,cpBusy=0;
const cpOn=()=>!!(S.cpOn&&dmOn());
const cpP=x=>'pub/'+chCode()+'/'+x;
function cpWs(){const D=gmS();return D.w||(D.w={})}
async function cpPull(force){if(!dmOn()||cpBusy||!force&&Date.now()-cpAt<120000)return;cpBusy=1;cpAt=Date.now();const was=JSON.stringify([S.cpOn,S.cposts,S.cpCfg,S.cpV]);
 try{const p='pub/'+chCode(),me=myUid();const lim={limit:40};const Q=(f,v)=>gmQ(p,'cpost',f,'EQUAL',v,lim);
  const [pub,own,cfg]=await Promise.all([Q('st','pub'),Q('uid',me),fsReq('GET',p+'/acl/cp')]);let w=[],v=true;
  try{w=[...await Q('st','att'),...await Q('st','cache')]}catch(e){if(!dmDenied(e))throw e;v=false}
  const W=cpWs();const lw=Object.values(W).reduce((a,x)=>Math.max(a,x.ms),0);(await gmQ(p,'cword','at','GREATER_THAN',Math.max(0,Math.min(lw,Date.now())-600000),{orderBy:[{field:{fieldPath:'at'},direction:'DESCENDING'}],limit:200})).forEach(r=>{let o={};try{o=JSON.parse(r.json)}catch(e){}W[r.id]={p:r.p,u:r.uid,ms:r.at,by:String(o.n||''),text:String(o.text||'')}});gmSave();
  if(!S.cpOn){S.cpKeep=S.cpKeep||{};S.cpOn=1}
  S.cpV=v;S.cpCfg={mode:cfg&&cfg.fields?gmU(cfg).mode:'ouvert'};const K=S.cpMine||(S.cpMine={});const pr=(S.cposts||[]).filter(x=>x.ans).map(x=>x.id);
  const seen={};const L=[...pub,...own,...w].filter(d=>!seen[d.id]&&(seen[d.id]=1)).map(d=>cpFrom(d,K));
  const ga=L.filter(x=>x.ans&&x.uid!==me&&(K[x.id]||{}).pray&&!pr.includes(x.id)&&!K[x.id].vu);ga.forEach(x=>{K[x.id].vu=1});
  S.cposts=L.sort((a,b)=>b.ms-a.ms);if(ga.length)toast('Dieu a répondu à une prière que vous avez portée : '+cpTi(ga[0]))}
 catch(e){if(dmDenied(e)&&S.cpOn)S.cpOn=0}finally{cpBusy=0}
 if(was!==JSON.stringify([S.cpOn,S.cposts,S.cpCfg,S.cpV])){save();const a=document.activeElement;if(!ui.modal&&ui.view&&ui.view.type==='eglise'&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))render()}}
function cpFrom(d,K){let o={};try{o=JSON.parse(d.json)}catch(e){}const s=(v,n)=>String(v||'').slice(0,n);return {id:d.id,uid:d.uid,ms:d.at,st:d.st,why:d.why||'',ok:d.st!=='att',t:CPT[o.t]?o.t:'dieu',sub:s(o.sub,60),by:gmNm(d.uid,s(o.n,120)),at:dsIso(d.at),txt:s(o.txt,6000),ans:o.ans?{txt:s(o.ans.txt,3000),at:dsIso(+o.ans.ms||d.at)}:undefined,ph:o.ph?'cps-'+d.id:undefined,mine:K[d.id]||(K[d.id]={}),words:Object.values(cpWs()).filter(w=>w.p===d.id&&w.text).sort((a,b)=>a.ms-b.ms).map(w=>({by:gmNm(w.u,w.by),text:w.text,at:dsIso(w.ms)}))}}
const cpJson=x=>JSON.stringify({t:x.t,sub:x.sub||'',txt:x.txt,n:dmMe(),...(x.ph?{ph:1}:{}),...(x.ans?{ans:x.ans}:{})});
const cpFail=e=>toast(dmDenied(e)?'Le serveur a refusé : le réglage de votre église a peut-être changé.':'Pas enregistré : vérifiez Internet');
async function cpSet(id,o){try{await fsReq('PATCH',cpP('cpost/'+id)+gmMask(o),gmF(o));await cpPull(true);render();return true}catch(e){cpFail(e);return false}}
/* Photo réduite avant l'envoi (la position et les réglages de l'appareil ne partent pas) */
function cpShrink(u){return new Promise((res,rej)=>{const im=new Image();im.onerror=rej;im.onload=()=>{for(const [m,q] of [[1100,.78],[900,.7],[700,.6]]){const k=Math.min(1,m/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',q);if(d.length<480000)return res(d)}rej(new Error('photo'))};im.src=u})}
{const f=cpSeed;cpSeed=function(){if(cpOn()){S.cposts=S.cposts||[];return}f()}}
{const f=cpCanVeille;cpCanVeille=function(){return cpOn()?!!S.cpV:f()}}
{const f=cpCanPost;cpCanPost=function(){return cpOn()?cpMode()!=='ministres'||aclMin()||!!S.cpV:f()}}
{const f=modOf;modOf=function(id){const x=cpOn()&&(S.cposts||[]).find(y=>y.id===id);return x?(x.st==='cache'?{why:x.why}:null):f(id)}}
{const f=cpNet;cpNet=function(){return cpOn()?[]:f()}}{const f=cpBig;cpBig=function(){return cpOn()?f().filter(x=>['mot','nouv'].includes(x.kind)):f()}}
{const f=cpReseau;cpReseau=function(){return cpOn()&&!(S.news||[]).some(n=>n.aud==='reseau')?'<div class="dsital n2pad">Rien ici pour le moment.</div>':f()}}
{const f=vEglise;vEglise=function(){cpPull();return f()}}
{const f=hydrate;hydrate=function(){f();document.querySelectorAll('img[data-img^="cps-"]').forEach(async el=>{const id=el.dataset.img;if(URLS.has(id)||el.dataset.w)return;el.dataset.w=1;try{if(await imgGet(id))return;const d=await fsReq('GET',cpP('cpimg/'+id.slice(4)));const u=d&&gmU(d).d;if(!u||!/^data:image\/jpeg;base64,[\w+/=]+$/.test(u)){el.remove();return}await imgPut(id,await (await fetch(u)).blob());f()}catch(e){el.remove()}})}}
{const o={...A};const R=(k,g)=>{const f=o[k];A[k]=function(el){return cpOn()?g(el,f):f.apply(this,arguments)}};let sending=0;
 R('cpSend',async()=>{if(sending)return;const v=((document.getElementById('cp_x')||{}).value||'').trim();if(v.length<3){toast('Écris quelques mots avant de partager.');return}const d=ui.cpd||{t:'dieu'};sending=1;
  try{let im='';if(d.phu)try{im=await cpShrink(d.phu)}catch(e){toast('Cette photo ne peut pas partir. Retirez-la ou choisissez-en une autre.');return}
   const at=Date.now(),id=(9e12-at).toString(36)+uid(),st=cpMode()==='relu'&&!S.cpV?'att':'pub';
   await fsReq('PATCH',cpP('cpost/'+id)+'?currentDocument.exists=false',gmF({json:cpJson({t:d.t,sub:d.sub,txt:v.slice(0,6000),ph:im}),at,uid:myUid(),st}));
   if(im)try{await fsReq('PATCH',cpP('cpimg/'+id),gmF({d:im,at,uid:myUid()}))}catch(e){toast('Le texte est parti, pas la photo.')}
   ui.modal=null;ui.cpt='e';ui.cpf='all';await cpPull(true);render();toast(st==='pub'?'Partagé avec ton église':'Envoyé : un veilleur le relit avant qu’il paraisse')}catch(e){cpFail(e)}finally{sending=0}});
 R('cpWordSave',async()=>{const v=((document.getElementById('cpw_x')||{}).value||'').trim();const M=ui.modal;const x=(S.cposts||[]).find(y=>y.id===(M||{}).id);if(!v||!x)return;
  if(M.priv){ui.modal=null;A.dmWith({dataset:{k:x.uid,n:x.by}});const t=document.getElementById('dm_t');if(t){t.value=v.slice(0,2000);await A.dmSend()}return}
  const at=Date.now();try{await fsReq('PATCH',cpP('cword/w'+at.toString(36)+uid())+'?currentDocument.exists=false',gmF({json:JSON.stringify({text:v.slice(0,1000),n:dmMe()}),at,uid:myUid(),p:x.id}));ui.modal=null;await cpPull(true);render();toast('Ton mot est ajouté')}catch(e){cpFail(e)}});
 R('cpAnsSave',async()=>{const v=((document.getElementById('cpa_x')||{}).value||'').trim();const x=(S.cposts||[]).find(y=>y.id===(ui.modal||{}).id);if(!v||!x)return;const st=cpMode()==='relu'&&!S.cpV?'att':x.st;if(await cpSet(x.id,{json:cpJson({...x,ans:{txt:v.slice(0,3000),ms:Date.now()}}),st})){ui.modal=null;render();toast('Gloire à Dieu ! Ceux qui ont prié le verront.')}});
 const no=()=>{ui.modal=null};
 R('cpHide',async el=>{no();if(await cpSet(el.dataset.id,{st:'cache',why:'À revoir avec un veilleur.',vby:myUid()}))toast('Publication masquée. Rien n’est effacé.')});
 R('cpOk',async el=>{no();if(await cpSet(el.dataset.id,{st:'pub',why:'',vby:myUid()}))toast('Publiée dans le fil de l’église')});
 R('modUndo',(el,f)=>(S.cposts||[]).some(x=>x.id===el.dataset.id)?A.cpOk(el):f(el));
 R('cpMode',async(el,f)=>{const mode=el.dataset.k;try{await fsReq('PATCH',cpP('acl/cp'),gmF({mode,by:myUid(),at:Date.now()}));f(el)}catch(e){cpFail(e)}});
 let del='';A.cpDel=async el=>{const id=el.dataset.id;if(del!==id){del=id;toast('Touchez encore une fois pour retirer cette publication');setTimeout(()=>{if(del===id)del=''},5000);return}del='';const x=S.cposts.find(y=>y.id===id);try{if(x&&x.ph)await fsReq('DELETE',cpP('cpimg/'+id)).catch(()=>{});await fsReq('DELETE',cpP('cpost/'+id));ui.modal=null;await cpPull(true);render();toast('Publication retirée')}catch(e){cpFail(e)}}}
/* Compte supprimé : ses publications, photos et mots partent, il sort des groupes. Les messages déjà envoyés restent, comme les messages privés. */
async function gmWipe(c,u){const p='pub/'+c;for(const col of ['cpimg','cpost','cword'])try{for(let i=0;i<10;i++){const L=await gmQ(p,col,'uid','EQUAL',u);for(const d of L)await fsReq('DELETE',p+'/'+col+'/'+d.id);if(L.length<100)break}}catch(e){}
 for(const f of ['mem','inv'])try{for(const g of await gmQ(p,'grp',f,'ARRAY_CONTAINS',u)){const x={mem:g.mem.filter(y=>y!==u),inv:g.inv.filter(y=>y!==u),at:Date.now()};await fsReq('PATCH',p+'/grp/'+g.id+gmMask(x),gmF(x))}}catch(e){}}
