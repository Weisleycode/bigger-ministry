/* ---------- Le budget de mon ministère ----------
   Chaque service a son budget (12, 79, 80) ; chaque ministre a aussi le sien : le montant accordé, les entrées, les sorties, le reste,
   et ses demandes à la trésorerie de l'église. Même calcul que pour un service, expliqué ligne par ligne.
   Serveur : pub/{église}/mbud/{z}_{ministre}__{auteur}. dem = ce que le ministre demande ou remet ; acc = le montant, les accords
   et ce que la trésorerie écrit. Lu par le ministre, la trésorerie et le ministre principal. Personne ne donne un accord pour soi-même :
   le serveur refuse une fiche « acc » écrite par le ministre qu'elle concerne. Une entrée ne compte qu'une fois reçue par la trésorerie. */
let mbD={at:0,busy:0,ko:0};
const MBK=['Trajet','Repas','Hébergement','De quoi semer','Matériel','Autre'];
const mbMoi=()=>ppIn()?myUid():cuMe();
const mbTete=()=>!isAsst()&&(ppIn()?!!dbTete():isTres()||gP());
const mbAMoi=()=>miMin();
const mbIns=()=>!ppIn()||aclMin()||iAmMp();
const mbMpDe=u=>ppIn()?((S.acl||{}).mp||[]).includes(u):nlNom(u)===S.profile.pasteur;
function mbS(u){mbEx();const B=S.mb=S.mb||{},D=B[u]=B[u]||{};['exp','inc','ops'].forEach(k=>D[k]=D[k]||[]);D.dec=D.dec||{};return D}
const mbY=()=>T().slice(0,4),mbSom=L=>Math.round(L.reduce((a,x)=>a+(+x.m||0),0)*100)/100;
/* La réponse de la trésorerie dit aussi qui doit quoi (dec.rg) : ok = rien à régler ; rem = l'église rembourse ; rend = le ministre rend ;
   off = l'église l'offre. « rend » et « off » ne sont pas retirés du budget. dec.pay = le jour où c'est réglé. */
const MBR=[['ok','C’est déjà réglé'],['rem','L’église rembourse'],['rend','Le ministre rend'],['off','L’église l’offre']],MBRP={ok:'La somme compte dans son budget. Personne ne doit rien.',rem:'La somme compte dans son budget. L’église la lui doit, jusqu’à ce que vous touchiez « C’est réglé ».',rend:'Une dépense personnelle payée par l’église. Elle ne compte pas dans son budget, il la doit à l’église.',off:'À titre gracieux : l’église la paie, et le budget du ministère ne baisse pas.'};
const MBP=[['','Pas encore payé'],['moi','Payé par moi'],['egl','Payé par l’église']],mbPpT=x=>({moi:'payé par le ministre',egl:'payé par l’église'}[x.pp]||'pas encore payé');
const mbHors=(D,x)=>['rend','off'].includes((D.dec[x.id]||{}).rg),mbNonR=(D,x)=>{const d=D.dec[x.id]||{};return d.st==='ok'&&['rem','rend'].includes(d.rg)&&!d.pay};
const mbRgT=(d,moi)=>!d||d.st!=='ok'?'':d.rg==='rem'?d.pay?'remboursé le '+fmtS(d.pay):moi?'l’église vous le doit':'à rembourser':d.rg==='rend'?d.pay?'rendu le '+fmtS(d.pay):moi?'vous le devez à l’église':'doit être rendu à l’église':d.rg==='off'?'offert par l’église, hors budget':'';
const mbDette=u=>{const D=mbS(u),L=dLive(D.exp).filter(x=>mbNonR(D,x)),de=k=>mbSom(L.filter(x=>D.dec[x.id].rg===k));return {L,rem:de('rem'),rend:de('rend')}};
function mbBud(u){const D=mbS(u),y=mbY(),an=L=>dLive(L).filter(x=>String(x.d||'').startsWith(y)),ops=an(D.ops),st=x=>x._o?'ok':(D.dec[x.id]||{}).st||'dem',par=(a,b)=>String(b.d).localeCompare(String(a.d));
 const E=[...an(D.exp),...ops.filter(x=>x.t==='d').map(x=>({...x,_o:1}))].sort(par),I=[...an(D.inc),...ops.filter(x=>x.t==='r').map(x=>({...x,_o:1}))].sort(par),fixe=!!(D.alloc&&D.alloc.y===y),al=fixe?+D.alloc.m||0:0;
 const de=(L,s)=>mbSom(L.filter(x=>st(x)===s)),inc=de(I,'ok'),dep=de(E.filter(x=>!mbHors(D,x)),'ok'),pend=de(E,'dem');return {al,ok:fixe,inc,dep,pend,reste:Math.round((al+inc-dep-pend)*100)/100,E,I,st,D}}
const mbAtt=u=>{const B=mbBud(u);return [...B.E,...B.I].filter(x=>B.st(x)==='dem')};
/* Les ministres dont la trésorerie tient le budget : jamais soi-même */
const mbGens=()=>nlMinL().filter(u=>u!==mbMoi()&&nlNom(u)!=='Une personne'&&(ppIn()||nmN(nlNom(u))!==nmN(meFull()))).sort((a,b)=>nlNom(a).localeCompare(nlNom(b),'fr'));

/* ---------- Le serveur ---------- */
async function mbPut(z,u,o){const js=JSON.stringify(o),me=myUid(),key='bm-mbud-'+chCode()+'-'+z+'-'+u+'-'+me;if(localStorage.getItem(key)===js)return true;
 try{await fsReq('PATCH','pub/'+chCode()+'/mbud/'+encodeURIComponent(z+'_'+u+'__'+me),gmF({json:js,at:Date.now(),uid:me,m:u,z}));localStorage.setItem(key,js);return true}catch(e){return false}}
async function mbPush(){if(!ppIn())return true;if(!dmOn())return false;const me=myUid();let ok=true;
 for(const [u,D] of Object.entries(S.mb||{})){if(u===me){if(mbIns()&&((D.exp||[]).length||(D.inc||[]).length))ok=await mbPut('dem',u,{exp:D.exp,inc:D.inc||[]})&&ok;continue}
  if(!mbTete())continue;const dec=Object.fromEntries(Object.entries(D.dec||{}).filter(([,v])=>v.u===me)),ops=(D.ops||[]).filter(x=>x.ub===me),alloc=D.alloc&&D.alloc.u===me?D.alloc:null;
  if(Object.keys(dec).length||ops.length||alloc)ok=await mbPut('acc',u,{dec,ops,alloc})&&ok}
 mbD.ko=ok?0:1;return ok}
function mbLu(L){const me=myUid();for(const x of L){let o;try{o=JSON.parse(x.json)}catch(e){continue}if(!o||!x.m)continue;const D=mbS(x.m);
  if(x.z==='dem'&&x.uid===x.m){D.exp=mergeById(D.exp,o.exp);D.inc=mergeById(D.inc,o.inc)}
  else if(x.z==='acc'&&x.uid!==x.m){Object.entries(o.dec||{}).forEach(([i,v])=>{const c=D.dec[i];if(!c||(+v.at||0)>(+c.at||0))D.dec[i]=v});D.ops=mergeById(D.ops,o.ops);if(o.alloc&&(!D.alloc||(+o.alloc.at||0)>(+D.alloc.at||0)))D.alloc=o.alloc}}
 if(!mbTete())Object.keys(S.mb||{}).forEach(u=>{if(u!==me)delete S.mb[u]})}
async function mbPull(force){if(!ppIn()||!dmOn()||!(mbTete()||mbAMoi())||mbD.busy||!force&&Date.now()-mbD.at<6e5)return;const D=mbD;D.busy=1;D.at=Date.now();const was=JSON.stringify(S.mb||{}),c='pub/'+chCode();
 try{let L=null;if(mbTete())try{const j=await fsReq('GET',c+'/mbud?pageSize=300');L=((j&&j.documents)||[]).map(d=>({...gmU(d)}))}catch(e){if(!dmDenied(e))throw e}
  if(!L)L=await gmQ(c,'mbud','m','EQUAL',myUid());if(D!==mbD)return;mbLu(L);mbCompte();await mbPush()}catch(e){D.at=Date.now()-54e4}finally{D.busy=0}
 if(D===mbD&&was!==JSON.stringify(S.mb||{})){save();if(!ui.modal&&!daOccupe())render()}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{mbPull()}catch(e){}}}
{const f=A.clOut;A.clOut=function(){mbD={at:0,busy:0,ko:0};return f.apply(this,arguments)}}
{const f=accVide;accVide=async function(c,u){try{for(const x of await gmQ('pub/'+c,'mbud','uid','EQUAL',u))await fsReq('DELETE','pub/'+c+'/mbud/'+encodeURIComponent(x.id)).catch(()=>{})}catch(e){}return f.apply(this,arguments)}}
/* Ce qui est accepté s'écrit une seule fois dans les comptes de l'église, avec le même numéro */
function mbCompte(){if(!S.fin||!S.fin.entries||!dCanAlloc()||!mbTete())return;const y=mbY();Object.keys(S.mb||{}).forEach(u=>{const B=mbBud(u),n='Ministère de '+nlNom(u);
  const w=(x,t)=>{if(B.st(x)!=='ok'||(B.D.dec[x.id]||{}).rg==='rend'||!String(x.d||'').startsWith(y)||S.fin.entries.some(e=>e.id===x.id))return;S.fin.entries.push({id:x.id,date:x.d,type:t,cat:t==='recette'?'Autre recette':'Autre dépense',amount:+x.m||0,label:n+' : '+x.l,by:x.by||'',witness:(B.D.dec[x.id]||{}).vu||x.vu||'',status:'validé',motif:'',dept:'',sub:''})};
  B.E.forEach(x=>w(x,'depense'));B.I.forEach(x=>w(x,'recette'))})}
/* Enregistrer, envoyer, et dire la vérité si cela n'est pas parti */
async function mbSave(ok){mbCompte();save();ui.modal=null;modal();render();const r=await mbPush();toast(!ppIn()?ok:r?ok:'Gardé sur votre appareil. Pas encore envoyé à la trésorerie.');if(!r)render()}

/* ---------- Demander, remettre ---------- */
A.mbDem=()=>{ui.modal={type:'mbDem',k:'Trajet',pp:''};modal()};
A.mbInc=()=>{ui.modal={type:'mbInc'};modal()};
const mbGarde=()=>{const M=ui.modal,l=document.getElementById('mb_l'),m=document.getElementById('mb_m'),v=document.getElementById('mb_v');if(l)M.l=l.value;if(m)M.m=m.value;if(v)M.v=v.value};
A.mbK=el=>{mbGarde();ui.modal.k=el.dataset.k;modal()};
function mbLigne(vide){formClr();const l=val('mb_l').trim().slice(0,120),m=evNum(val('mb_m'));if(!l){formErr(vide,'mb_l');return null}if(!(m>0)||m>1e6){formErr('Écrivez un montant, par exemple 42,50.','mb_m');return null}return {l,m}}
function mbAjoute(k,o){const me=mbMoi(),x={id:'mb'+uid(),d:T(),by:ppIn()?dmMe():meFull(),u:dNow(),ub:me,...o};mbS(me)[k].push(x);return x}
A.mbDemOk=()=>{const x=mbLigne('Écrivez pour quoi.');if(!x)return;mbAjoute('exp',{...x,k:ui.modal.k,pp:ui.modal.pp||''});mbSave('Demande envoyée à la trésorerie')};
A.mbIncOk=()=>{const x=mbLigne('Écrivez d’où vient cet argent.');if(!x)return;mbAjoute('inc',x);mbSave('C’est noté. La trésorerie confirmera l’avoir reçu.')};
A.mbOte=el=>{const D=mbS(mbMoi()),x=[...D.exp,...D.inc].find(y=>y.id===el.dataset.id);if(!x||D.dec[x.id])return;x.del=1;x.u=dNow();mbSave('Demande retirée')};

/* ---------- La trésorerie répond ---------- */
A.mbAl=()=>{const u=ui.view.u,m=evNum(val('mb_al'));formClr();if(!mbTete()||u===mbMoi())return;if(val('mb_al').trim()===''||!(m>=0)||m>1e7){formErr('Écrivez le montant de l’année, par exemple 1200.','mb_al');return}mbS(u).alloc={y:mbY(),m,by:ppIn()?dmMe():meFull(),d:T(),at:dNow(),u:mbMoi()};mbSave('Budget fixé')};
A.mbDec=el=>{const x=[...mbS(el.dataset.u).exp].find(y=>y.id===el.dataset.id);ui.modal={type:'mbDec',u:el.dataset.u,id:el.dataset.id,rg:x&&x.pp==='moi'?'rem':'ok'};modal()};
A.mbDecOk=el=>{const M=ui.modal,u=M.u,v=el.dataset.v,D=mbS(u),x=[...D.exp,...D.inc].find(y=>y.id===M.id);if(!x||!mbTete()||u===mbMoi())return;formClr();const sortie=D.exp.includes(x),vu=val('mb_vu').trim().slice(0,80);
 if(v==='ok'&&sortie){if(S.fin&&+x.m>S.fin.seuil&&!gP()&&!mbMpDe(u)){toast('Au-delà de '+eur(S.fin.seuil)+', c’est le ministre principal qui donne son accord.');return}if(mbMpDe(u)&&!vu){formErr('Cette dépense est pour le ministre principal : écrivez le nom d’une deuxième personne qui l’a vue.','mb_vu');return}}
 D.dec[x.id]={st:v,...(v==='ok'&&sortie?{rg:M.rg||'ok'}:{}),w:val('mb_w').trim().slice(0,200),vu,by:ppIn()?dmMe():meFull(),at:dNow(),u:mbMoi()};mbSave(v==='ok'?(sortie?'Accord donné':'Entrée confirmée'):'Réponse envoyée')};
const mbDecG=()=>{const M=ui.modal;M.w=val('mb_w');M.vu=val('mb_vu')};
A.mbRg=el=>{mbDecG();ui.modal.rg=el.dataset.k;modal()};A.mbPp=el=>{mbGarde();ui.modal.pp=el.dataset.k;modal()};
A.mbReg=el=>{const u=el.dataset.u,D=mbS(u),x=D.exp.find(y=>y.id===el.dataset.id);if(!x||!mbTete()||u===mbMoi()||!mbNonR(D,x))return;const d=D.dec[x.id];if(!confirm(d.rg==='rem'?'L’église a bien remboursé '+evE(+x.m)+' ?':'L’église a bien reçu '+evE(+x.m)+' ?'))return;D.dec[x.id]={...d,pay:T(),at:dNow(),u:mbMoi()};mbSave('C’est réglé')};
A.mbOp=el=>{ui.modal={type:'mbOp',u:el.dataset.u,k:'d'};modal()};
A.mbOpOk=()=>{const M=ui.modal,x=mbLigne('Écrivez de quoi il s’agit.');if(!x||!mbTete()||M.u===mbMoi())return;const vu=val('mb_v').trim().slice(0,80);if(M.k==='d'&&mbMpDe(M.u)&&!vu){formErr('Cette dépense est pour le ministre principal : écrivez le nom d’une deuxième personne qui l’a vue.','mb_v');return}
 if(M.k==='d'&&S.fin&&x.m>S.fin.seuil&&!gP()&&!mbMpDe(M.u)){toast('Au-delà de '+eur(S.fin.seuil)+', c’est le ministre principal qui donne son accord.');return}
 mbS(M.u).ops.push({id:'mo'+uid(),...x,t:M.k,vu,d:T(),by:ppIn()?dmMe():meFull(),u:dNow(),ub:mbMoi()});mbSave('Écrit dans son budget')};

/* ---------- Les pages ---------- */
A.mb=()=>{ui.modal=null;ui.view={type:'mb',u:mbMoi()};render();scrollTo(0,0);mbPull(1)};
A.mbVoir=el=>{if(!mbTete())return;ui.modal=null;ui.view={type:'mb',u:el.dataset.u};render();scrollTo(0,0)};
A.mbTous=()=>{ui.modal=null;ui.view={type:'mbs'};render();scrollTo(0,0);mbPull(1)};
NAV.push('mb','mbVoir','mbTous');
const mbLab={dem:['en attente','att'],ok:['accordé','ok'],no:['refusé','no']},mbLb=(s,inc)=>`<em class="mbt ${mbLab[s][1]}">${inc?{dem:'à confirmer',ok:'reçu',no:'pas reçu'}[s]:mbLab[s][0]}</em>`;
function mbRow(u,B,x,inc,rg){const d=B.D.dec[x.id]||{},s=B.st(x),moi=u===mbMoi();return `<div class="mbr"><div><b>${esc(x.l)}</b><small>${esc([x.k&&x.k!=='Autre'?x.k:'',fmtS(x.d),x._o?'écrit par '+(x.by||'la trésorerie'):s==='dem'?inc||x._o?'':mbPpT(x):d.by?(s!=='ok'?'réponse de ':inc?'confirmé par ':'accord de ')+d.by:''].filter(Boolean).join(' · '))}${d.w?`<br>« ${esc(d.w)} »`:''}</small>${!inc&&mbRgT(d,moi)?`<em class="mbrg">${esc(mbRgT(d,moi))}</em>`:''}</div><span><strong>${inc?'+':'−'} ${evE(+x.m)}</strong>${mbLb(s,inc)}</span>${s==='dem'?moi?`<button class="btn3 mini" data-a="mbOte" data-id="${esc(x.id)}">Retirer</button>`:`<button class="n2pl" data-a="mbDec" data-u="${esc(u)}" data-id="${esc(x.id)}">Répondre</button>`:rg&&!moi?`<button class="n2pl" data-a="mbReg" data-u="${esc(u)}" data-id="${esc(x.id)}">C’est réglé</button>`:''}</div>`}
function vMb(){const u=ui.view.u,moi=u===mbMoi();if(!moi&&!mbTete()){A.mb();return ''}const B=mbBud(u),n=nlNom(u);dsTitle(moi?'Mon ministère':'Trésorerie',moi?'Budget de mon ministère':'Budget de '+n,'pour '+mbY());
 const G=mbDette(u),W=[...B.E,...B.I].filter(x=>B.st(x)==='dem'),li=(t,v,c)=>`<div class="mbl ${c||''}"><span>${t}</span><b>${v}</b></div>`;
 return `<div class="cuw prw mbw">${mbD.ko&&ppIn()?'<p class="cusa">Une partie n’est pas encore envoyée. Elle partira toute seule quand la connexion reviendra.</p>':''}
 <section class="cs mbg${B.ok&&B.reste<0?' neg':''}">${B.ok||B.inc?`<small>${B.reste<0?'Au-dessus du budget de':moi?'Il me reste':'Il lui reste'}</small><strong>${evE(Math.abs(B.reste))}</strong>`:`<small>Le montant de l’année n’est pas encore fixé</small>${moi?'<p class="prs">La trésorerie ou le ministre principal l’écrit.'+(mbIns()?' Vous pouvez déjà faire une demande.':'')+'</p>':''}`}
 ${li('Accordé par l’église',evE(B.al))}${B.inc?li('Entrées reçues','+ '+evE(B.inc)):''}${B.dep?li('Sorties','− '+evE(B.dep)):''}${B.pend?li('Demandes en attente','− '+evE(B.pend)):''}${G.rem?li(moi?'L’église vous doit':'L’église lui doit',evE(G.rem),'mbdu'):''}${G.rend?li(moi?'Vous devez à l’église':'À rendre à l’église',evE(G.rend),'mbdu'):''}${B.ok?`<p class="prs">Montant fixé par ${esc(B.D.alloc.by||'la trésorerie')}, le ${fmtS(B.D.alloc.d||T())}.</p>`:''}</section>
 ${moi?(mbIns()?`<button class="n2btn nv" data-a="mbDem">Faire une demande à la trésorerie</button>`:'<p class="cusa">Votre nom n’est pas encore inscrit dans la liste des ministres de votre église. Demandez-le au ministre principal : vos demandes pourront alors partir.</p>')
  :`<section class="cs"><div class="csb"><label class="f" for="mb_al">${B.ok?'Changer':'Fixer'} le montant de l’année (€)</label><div class="row2"><input id="mb_al" inputmode="decimal" placeholder="1200" style="flex:1"><button class="btn2" data-a="mbAl">Enregistrer</button></div></div><div class="csf">${csL('Écrire une dépense ou une entrée',`data-a="mbOp" data-u="${esc(u)}"`)}</div></section>`}
 <div class="cug">${W.length?csC({c:'cubx',i:'hand',k:'r',t:moi?'En attente':'Attend votre réponse',b:W.map(x=>mbRow(u,B,x,B.I.includes(x))).join('')}):''}
 ${G.L.length?csC({c:'cubx',i:'coin',k:'b',t:'À régler',b:G.L.map(x=>mbRow(u,B,x,0,1)).join('')+(moi?'<p class="prs">La trésorerie l’écrit quand c’est réglé.</p>':'')}):''}
 ${csC({c:'cubx',i:'coin',k:'y',t:'Sorties',b:B.E.filter(x=>B.st(x)!=='dem').map(x=>mbRow(u,B,x)).join('')||csNo('Aucune sortie cette année.')})}
 ${csC({c:'cubx',i:'heart',k:'g',t:'Entrées',b:B.I.filter(x=>B.st(x)!=='dem').map(x=>mbRow(u,B,x,1)).join('')||csNo('Aucune entrée cette année.'),f:moi&&mbIns()?csL('J’ai remis de l’argent à l’église','data-a="mbInc"'):''})}</div>
 <p class="prs">${moi?'Vous, la trésorerie et le ministre principal lisez ce budget. Les autres ministres et l’administrateur ne le voient pas. Vous ne validez jamais vos propres demandes.':'Le ministre concerné lit cette page. Les autres ministres ne la voient pas.'}</p></div>`}
function vMbs(){dsTitle('Trésorerie','Budgets des ministères','pour '+mbY());if(!mbTete())return csNo('Cette page est réservée à la trésorerie et au ministre principal.');const L=mbGens(),W=L.flatMap(u=>mbAtt(u).map(x=>({u,x}))),G=L.flatMap(u=>mbDette(u).L.map(x=>({u,x})));
 return `<div class="cuw prw mbw"><div class="cug">${W.length?csC({c:'cubx',i:'hand',k:'r',t:'Attend votre réponse',b:W.map(({u,x})=>csLn(`data-a="mbDec" data-u="${esc(u)}" data-id="${esc(x.id)}"`,x.l+' · '+evE(+x.m),nlNom(u)+' · '+(mbS(u).inc.includes(x)?'entrée à confirmer':'demande')+' · '+fmtS(x.d))).join('')}):''}
 ${G.length?csC({c:'cubx',i:'coin',k:'y',t:'À régler',b:G.map(({u,x})=>csLn(`data-a="mbVoir" data-u="${esc(u)}"`,x.l+' · '+evE(+x.m),nlNom(u)+' · '+mbRgT(mbS(u).dec[x.id]))).join('')}):''}
 ${csC({c:'cubx',i:'who',k:'b',t:'Les ministres',b:L.map(u=>{const B=mbBud(u);return csLn(`data-a="mbVoir" data-u="${esc(u)}"`,nlNom(u),B.ok?evE(B.reste)+' restent sur '+evE(B.al):'montant à fixer')}).join('')||csNo('Aucun autre ministre n’est inscrit dans l’église.')})}</div><p class="prs">Votre propre budget est tenu par une autre personne : la trésorerie ou le ministre principal.</p></div>`}
{const f=render0;render0=function(){const t=ui.view&&ui.view.type;if(t==='mb'||t==='mbs'){tabs();document.getElementById('main').innerHTML=t==='mb'?vMb():vMbs();modal();postRender();return}return f.apply(this,arguments)}}

/* ---------- Les fenêtres ---------- */
const fenN=(l,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${esc(l)}"><span class="n2grip"></span><h2 class="n2t">${esc(l)}</h2>${h}</div></div>`};
const mbCh=(M,pl)=>`<label class="f" for="mb_l">Pour quoi ?</label><input id="mb_l" maxlength="120" value="${esc(M.l||'')}" placeholder="${pl}"><label class="f" for="mb_m">Montant (€)</label><input id="mb_m" inputmode="decimal" value="${esc(M.m||'')}" placeholder="42,50">`;
const mbPu=(a,L,v)=>`<div class="gmrx" role="group" aria-label="De quoi s’agit-il">${L.map(([k,l])=>`<button data-a="${a}" data-k="${k}" class="${v===k?'on':''}" aria-pressed="${v===k}">${l}</button>`).join('')}</div>`;
{const f=modal0;modal0=function(){const M=ui.modal,t=M&&M.type;
 if(t==='mbDem')return fenN('Demander à la trésorerie',mbPu('mbK',MBK.map(k=>[k,k]),M.k)+mbCh(M,'Train aller-retour pour Lyon')+'<label class="f">Où en est le paiement ?</label>'+mbPu('mbPp',MBP,M.pp||'')+'<p class="prs">Gardez le justificatif. Vous verrez la réponse ici, avec un mot si besoin.</p><button class="n2btn nv" data-a="mbDemOk">Envoyer ma demande</button>');
 if(t==='mbInc')return fenN('Une entrée pour mon ministère',mbCh(M,'Offrande reçue à Lyon').replace('Pour quoi ?','D’où vient cet argent ?')+'<p class="prs">Écrivez seulement l’argent que vous avez remis à votre église pour votre ministère. Il compte dans votre budget quand la trésorerie confirme l’avoir reçu.</p><button class="n2btn nv" data-a="mbIncOk">Enregistrer</button>');
 if(t==='mbOp')return fenN('Écrire dans le budget de '+nlNom(M.u),mbPu('mbK',[['d','Une dépense payée'],['r','Une entrée reçue']],M.k)+mbCh(M,M.k==='d'?'Billet de train acheté par l’église':'Offrande spéciale pour ce ministère').replace('Pour quoi ?','De quoi s’agit-il ?')+(M.k==='d'&&mbMpDe(M.u)?`<label class="f" for="mb_v">Vu par une deuxième personne</label><input id="mb_v" value="${esc(M.v||'')}">`:'')+'<button class="n2btn nv" data-a="mbOpOk">Enregistrer</button>');
 if(t==='mbDec'){const D=mbS(M.u),x=[...D.exp,...D.inc].find(y=>y.id===M.id);if(!x){ui.modal=null;return f.apply(this,arguments)}const so=D.exp.includes(x),B=mbBud(M.u);
  return fenN(so?'Une demande de budget':'Une entrée à confirmer',`<div class="mbq"><strong>${evE(+x.m)}</strong><b>${esc(x.l)}</b><small>${esc([nlNom(M.u),x.k,fmtL(x.d),so?mbPpT(x):''].filter(Boolean).join(' · '))}</small></div>${so?`<p class="cusa">${B.ok?(B.reste<0?'Avec cette demande, le budget serait dépassé de '+evE(-B.reste)+'.':'Après cette demande, il resterait '+evE(B.reste)+' sur '+evE(B.al)+'.'):'Le montant de l’année n’est pas encore fixé.'}</p>`:'<p class="cusa">Confirmez seulement si la trésorerie a bien reçu cet argent.</p>'}${so&&mbMpDe(M.u)?'<label class="f" for="mb_vu">Vu par une deuxième personne</label><input id="mb_vu" maxlength="80" value="'+esc(M.vu||'')+'">':''}${so?'<h3>Si vous donnez votre accord</h3>'+mbPu('mbRg',MBR,M.rg||'ok')+'<p class="prs">'+MBRP[M.rg||'ok']+'</p>':''}<label class="f" for="mb_w">Un mot (facultatif)</label><input id="mb_w" maxlength="200" value="${esc(M.w||'')}"><button class="n2btn nv" data-a="mbDecOk" data-v="ok">${so?'Donner mon accord':'Oui, c’est reçu'}</button><button class="n2btn ol" data-a="mbDecOk" data-v="no">${so?'Refuser':'Pas reçu'}</button>`)}
 return f.apply(this,arguments)}}

/* ---------- Les portes ---------- */
const enFin=(h,x)=>{const i=h.lastIndexOf('</div>');return h.slice(0,i)+x+h.slice(i)};
const mbTuile=()=>{const n=mbGens().reduce((a,u)=>a+mbAtt(u).length,0);return erTile('data-a="mbTous"','Budgets des ministères',n?n>1?n+' demandes attendent':'une demande attend':'un budget pour chaque ministre')};
function mbPorte(){if(!mbTete())return;const p=document.querySelector('#main .mspg[data-rg=bud],#main .mspg[data-rg=arg]');if(!p||p.querySelector('[data-a=mbTous]'))return;const g=p.querySelector('.ergr');if(g)g.insertAdjacentHTML('beforeend',mbTuile())}
{const f=n2Inside;n2Inside=function(){f.apply(this,arguments);try{mbPorte()}catch(e){console.warn('ministère',e)}}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{mbPorte()}catch(e){console.warn('ministère',e)}}}
{const f=dsAtt;dsAtt=function(R){const L=[];try{if(ppIn()){if(mbTete()){const n=mbGens().reduce((a,u)=>a+mbAtt(u).length,0);if(n)L.push({t:n>1?'Des demandes de budget attendent':'Une demande de budget attend',a:'data-a="mbTous"',l:'Voir'})}
  if(mbAMoi()&&(S.mb||{})[myUid()]&&Object.values(mbS(myUid()).dec).some(v=>(+v.at||0)>(+S.mbVu||0)))L.push({t:'La trésorerie vous a répondu',a:'data-a="mb"',l:'Lire'})}}catch(e){}return [...L,...f(R)]}}
{const f=A.mb;A.mb=function(){S.mbVu=Math.max(0,...Object.values(mbS(mbMoi()).dec).map(v=>+v.at||0));save();return f.apply(this,arguments)}}
{const f=srchMods;srchMods=function(){const L=f();if(mbAMoi())L.push(['Budget de mon ministère','budget argent depense entree sortie demande tresorerie finances frais','mb','',1]);if(mbTete())L.push(['Budgets des ministères','budget ministre ministere tresorerie demande','mbTous','',1]);return L}}
OU.unshift([/^budget de mon ministere$|^budgets des ministeres$/,'coin','hall','Fidèle dans les petites choses']);
/* L'exemple : un budget vivant, jamais dans un vrai espace */
function mbEx(){if(!n2Demo()||S.mbEx)return;S.mbEx=1;const B=S.mb=S.mb||{},d=n=>{const x=addD(T(),-n);return x.slice(0,4)===mbY()?x:mbY()+'-01-01'},al=m=>({y:mbY(),m,by:'Sœur Hortense, trésorière',d:d(300),at:1,u:'x'}),dec=(w)=>({st:'ok',w:w||'',by:'Sœur Hortense',at:1,u:'x'});
 const un=(u,m,L)=>{if(!B[u])B[u]={alloc:al(m),ops:[],inc:[],exp:L.map(([l,k,a,n],i)=>({id:'mbx'+i+u,l,k,m:a,d:d(n),by:nlNom(u),u:1,ub:u})),dec:{['mbx0'+u]:dec('Bonne route.')}}};
 const M=nlMinL(),me=mbMoi();if(miMin()){un(me,900,[['Train pour la rencontre de Rouen','Trajet',86,24],['Repas avec l’équipe de prière','Repas',42.5,3]]);B[me].inc=[{id:'mbxi',l:'Offrande reçue à Rouen, remise à l’église',m:120,d:d(20),by:nlNom(me),u:1,ub:me}];B[me].dec.mbxi=dec()}
 M.filter(u=>u!==me).slice(0,2).forEach((u,i)=>un(u,i?600:750,[['Déplacement à Évreux','Trajet',38,15],['Bibles à offrir','Matériel',64,2]]));}
