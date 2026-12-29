
/* ---------- Une annonce s'écrit une fois, et se lit là où l'on passe (29 déc. 2026) ----------
   Avant : une annonce de l'église n'était que derrière les trois points de Communauté ; une correction ou un retrait ne quittait pas l'appareil ;
   un responsable de service n'entrait pas seul dans la liste « Ministres et responsables ». */
const anRec=a=>a&&a.from&&a.from<=T()&&diff(a.from,T())<=14;
const anMoi=a=>a.by===myName()||a.by===meFull();
const anNv=()=>annPub().filter(a=>anRec(a)&&!anMoi(a)&&(S.anLu||{})[a.id]!==(a.edited||1)).reverse();
const anTx=(t,n)=>{t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1).replace(/\s+\S*$/,'')+'…':t};
function anLit(L){S.anLu=S.anLu||{};L.forEach(a=>{S.anLu[a.id]=a.edited||1});const K=Object.keys(S.anLu);if(K.length>400)K.slice(0,K.length-400).forEach(k=>delete S.anLu[k]);save()}
/* Sur l'Accueil, tant qu'on ne l'a pas lue */
{const f=dsAtt;dsAtt=function(R){const L=[];try{const N=anNv(),E=N.filter(a=>!eqDe(a.aud));if(E.length)L.push({t:E.length>1?E.length+' annonces de l’église : '+anTx(E[0].text,60):'Annonce : '+anTx(E[0].text,80),a:'data-a="cpAnn"',l:'Lire'});
 const K=[...new Set(N.map(a=>eqDe(a.aud)).filter(Boolean))];K.slice(0,2).forEach(k=>L.push({t:(RSH[k]||DEPTS[k])+' : '+anTx(N.find(a=>eqDe(a.aud)===k).text,70),a:`data-a="anEq" data-k="${esc(k)}"`,l:'Lire'}))}catch(e){console.warn('annonces',e)}return [...f(R),...L]}}
A.anEq=el=>{const k=el.dataset.k;anLit(anNv().filter(a=>eqDe(a.aud)===k));ui.modal=null;ui.msK=k;ui.msV='ens';ui.view={type:'mdept',k};render();scrollTo(0,0)};NAV.push('anEq');
/* La fenêtre des annonces : la plus récente d'abord, avec qui l'écrit */
const anL=()=>annPub().filter(a=>!eqDe(a.aud)).map((a,i)=>[a,i]).sort((x,y)=>String(y[0].from||'').localeCompare(String(x[0].from||''))||(x[0].from?y[1]-x[1]:x[1]-y[1])).map(x=>x[0]);
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='cpAnn')return f.apply(this,arguments);const L=anL();document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="Annonces de l’église"><span class="n2grip"></span><h2 class="n2t">Annonces de l’église</h2>${L.slice(0,M.tout?200:12).map(a=>`<div class="n2it"><span class="n2eb2">${esc(a.day||(a.from?agUp(fmtL(a.from)):''))}</span><div class="n2full2">${esc(a.text)}</div>${a.by||a.aud==='ministres'||a.edited?`<div class="small">${esc([a.aud==='ministres'?'ministres et responsables':'',a.by,a.edited?'corrigée le '+fmtS(a.edited):''].filter(Boolean).join(' · '))}</div>`:''}</div>`).join('')||'<p class="dsital">Aucune annonce pour l’instant.</p>'}${L.length>12&&!M.tout?'<button class="dslk n2all" data-a="anTout">Voir les plus anciennes</button>':''}</div></div>`;if(!M.lu){M.lu=1;const N=anNv().filter(a=>!eqDe(a.aud));if(N.length)anLit(N)}}}
A.anTout=()=>{if(ui.modal)ui.modal.tout=1;modal()};
{const f=A.close;A.close=function(){const a=ui.modal&&ui.modal.type==='cpAnn',r=f.apply(this,arguments);if(a)render();return r}}
/* Dans Communauté : une ligne visible, sans passer par les trois points */
const anCsl=()=>{const L=anL();return L.length?csLn('data-a="cpAnn"','Annonces de l’église',anTx([L[0].day,L[0].text].filter(Boolean).join(' : '),70)):''};
{const f=cpChurch;cpChurch=function(){const h=f.apply(this,arguments),l=anCsl();if(!l)return h;return h.includes('<section class="cs cprep"><div class="csb">')?h.replace('<section class="cs cprep"><div class="csb">',x=>x+l):`<section class="cs cprep"><div class="csb">${l}</div></section>`+h}}
{const f=csCom;csCom=function(m){f.apply(this,arguments);const g=m.querySelector('.csg.cscom');if(g&&anL().length&&!/Annonces de l’église/.test(g.textContent))g.insertAdjacentHTML('beforeend',csC({i:'cal',k:'y',t:'Annonces de l’église',b:anCsl().replace('Annonces de l’église','La dernière')}))}}
/* Corriger, retirer : partout où elle est arrivée. Le fil refuse qu'on écrive sur la fiche d'un autre : on y joint alors la correction. */
const anDit=()=>{if(ppIn())toast(cloud.shareErr||!shareOn()?'Changé chez vous. Ce sera envoyé tout seul au retour du réseau.':'C’est changé pour tous.')};
{const f=A.annEditOk;A.annEditOk=function(el){const a=S.annonces.find(x=>x.id===el.dataset.id),t0=a&&a.text+'|'+(a.day||''),r=f.apply(this,arguments);if(ppIn()&&a&&t0!==a.text+'|'+(a.day||'')){a.ue=Date.now();save();cloud.shareErr='';feedPut('annst','st_'+a.id+'_'+myUid(),{ann:a.id,aud:a.aud||'eglise',status:a.status||'publiée',by:actorName(),tx:a.text,day:a.day||'',ed:a.edited,ue:a.ue}).then(anDit)}return r}}
{const f=A.annDel;A.annDel=function(el){const a=S.annonces.find(x=>x.id===el.dataset.id);if(!a||!ppIn())return f.apply(this,arguments);a.status='retirée';a.validBy=actorName();save();render();cloud.shareErr='';return feedPut('annst','st_'+a.id+'_'+myUid(),{ann:a.id,aud:a.aud||'eglise',status:'retirée',by:actorName()}).then(anDit)}}
{const f=feedPull;feedPull=async function(){const r=await f.apply(this,arguments);if(ppIn())try{const c=JSON.parse(localStorage.getItem('bm-anx-'+chCode()+'-'+myUid())||'null')||{};let ch=0;(S.annonces||[]).forEach(a=>{const o=c[a.id];if(o&&(+o.ue||0)>(+a.ue||0)){a.text=o.tx;a.day=o.day;a.edited=o.ed;a.ue=+o.ue;ch=1}});if(ch){save();envRe()}}catch(e){}return r}}
{const f=feedList;feedList=async function(){const L=await f.apply(this,arguments);if(!ppIn())return L;try{const c={};L.forEach(x=>{const o=x&&x.kind==='annst'&&x.o;if(o&&o.tx&&(+o.ue||0)>(+(c[o.ann]||{}).ue||0))c[o.ann]={tx:envS(o.tx,4000),day:envS(o.day,80),ed:envS(o.ed,10),ue:+o.ue}});localStorage.setItem('bm-anx-'+chCode()+'-'+myUid(),JSON.stringify(c))}catch(e){}return L}}
/* « Ministres et responsables » suit les places : une place de responsable ou d'adjoint y inscrit, sa fin en retire. Ce que le ministre principal a changé à la main ensuite reste. */
let anAcB=0;
async function anAcl(){if(anAcB||!dvReel()||!iAmMp()||!placeOn()||!S.acl||!(S.acl.mp||[]).includes(myUid()))return;anAcB=1;try{const P=Object.values(S.places||{}),rs=p=>p.st==='active'&&LRANK[p.l]>=LRANK.adj,ok=u=>P.some(p=>p.u===u&&rs(p))||quA(u,'as'),t0=+S.acl.at||0,V=S.anAc=typeof S.anAc==='object'&&S.anAc||{};
 /* Chaque nomination n'inscrit qu'une fois : qui est retiré à la main ne revient pas tout seul */
 const K=[...P.filter(rs).map(p=>[p.u,chCode()+'|'+p.u+'|'+(+p.at||0)]),...Object.keys(S.qui||{}).filter(u=>quA(u,'as')).map(u=>[u,chCode()+'|'+u+'|as'])].filter(([u,k])=>u&&!V[k]),A1=[...new Set(K.map(x=>x[0]))].filter(u=>!S.acl.min.includes(u)&&!S.acl.mr.includes(u)),R1=S.acl.mr.filter(u=>!ok(u)&&P.some(p=>p.u===u&&p.st!=='active'&&(+p.at||0)>t0));
 if(A1.length||R1.length)await dvListe(o=>{o.mr=[...o.mr.filter(u=>!R1.includes(u)),...A1.filter(u=>!o.min.includes(u)&&!o.mr.includes(u))]});if(K.length){K.forEach(([,k])=>{V[k]=1});save()}}catch(e){console.warn('liste',e)}finally{anAcB=0}}
{const f=placesPull;placesPull=async function(){const r=await f.apply(this,arguments);await anAcl();return r}}
