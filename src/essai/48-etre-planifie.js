/* ==========================================================================
   Être demandé pour un service (27 déc. 2026).
   Quand un responsable inscrit une personne dans un planning, elle reçoit une demande et elle choisit :
   accepter, refuser (une raison si elle le souhaite), ou réfléchir, avec un rappel le jour qu'elle choisit.
   La demande passe par pub/{c}/dem/{à qui}/m/{id}, comme une demande confiée : seules les deux personnes la lisent,
   raison comprise, et le téléphone prévient de la même façon. Le planning partagé ne porte que la réponse.
   ========================================================================== */
const svReal=()=>ppIn();
const svJ=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const svS=(v,n)=>String(v==null?'':v).slice(0,n);
const svRep=m=>{let j={};try{j=JSON.parse(m||'{}')||{}}catch(e){}return {v:['ok','non','ref'].includes(j.v)?j.v:'',m:svS(j.m,300)}};
const svQd=x=>x.d==='tous'?(x.dow>=0?'chaque '+svJ[x.dow]+(x.de&&x.de>T()?', à partir du '+fmtL(x.de):''):x.de?'le '+fmtL(x.de):''):'le '+fmtL(x.d);
const svHr=x=>[x.h1,x.h2].filter(Boolean).map(hm).join(' à ');

/* Une demande telle que le serveur la rend : rien n'est cru sur parole */
const svRd=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json||'{}')}catch(e){}const D=v=>/^\d{4}-\d\d-\d\d$/.test(v||'')?v:'',H=v=>/^\d\d:\d\d$/.test(v||'')?v:'',r=svRep(o.mot);if(j.d!=='tous'&&!D(j.d))return null;return {id:decodeURIComponent(d.name.split('/').pop()),uid:o.uid,at:+o.at||0,n:gmNm(o.uid,svS(j.n,120)),pl:svS(j.pl,60),pn:svS(j.pn,120),po:svS(j.po,120),d:j.d,dow:Number.isInteger(j.dow)&&j.dow>=0&&j.dow<7?j.dow:-1,de:D(j.de),h1:H(j.h1),h2:H(j.h2),wn:svS(j.wn,120),v:r.v,m:r.m}};

/* ---------- Celui ou celle qui demande ---------- */
/* Le compte de la personne, seulement si un seul membre porte ce nom */
const svNu=n=>norm(String(n||'').replace(/^((fr[eè]re|s[œo]e?ur|pasteure?|ap[ôo]tre|proph[eè]te|proph[eé]tesse|[ée]vang[ée]liste|docteur|diacre|diaconesse|bishop|ancien|maman|papa)\.? )+/i,''));
function svQui(w){const M=(S.memList||[]).filter(m=>m.uid&&m.name),n=svNu(w);let L=M.filter(m=>norm(m.name)===norm(w));if(!L.length)L=M.filter(m=>svNu(m.name)===n);if(!L.length&&!/\s/.test(String(w).trim()))L=M.filter(m=>norm(pfirst(m.name))===norm(w)||norm(first(m.name))===norm(w));return L}
function svUid(w){const L=svQui(w);return L.length===1?L[0].uid:''}
/* Ce que la demande devient, dit à la personne qui planifie */
const svSans=w=>!svReal()||svMoi(w)||!Array.isArray(S.memList)?'':(L=>L.length>1?'Plusieurs personnes s’appellent ainsi : écrivez le prénom et le nom':L.length?'':w+' n’a pas encore de compte à ce nom : prévenez-la vous-même')(svQui(w));
const svOut=()=>S.svOut||(S.svOut={});
const svKey=(pl,d,w)=>pl.id+'|'+d+'|'+norm(w);
const svPath=(to,id)=>'pub/'+chCode()+'/dem/'+to+'/m/'+id;
var svBusy=0;
async function svSync(pl){if(!svReal()||!dmOn()||!pl||pl._sh||PL_DEMO.includes(pl.id))return;if(svBusy){setTimeout(()=>svSync(pl),700);return}svBusy=1;
 try{const O=svOut(),W={},vit=(S.plannings||[]).includes(pl);if(vit)pl.postes.forEach(x=>x.who.forEach(w=>Object.entries(pl.st||{}).forEach(([d,o])=>{if(o[w]&&(d==='tous'||d>=T()))W[svKey(pl,d,w)]={x,w,d,st:o[w]}})));
  for(const k of Object.keys(O).filter(k=>k.startsWith(pl.id+'|'))){const o=O[k],q=W[k];/* retirée du planning, ou redemandée : l'ancienne demande s'en va */if(q&&!(q.st==='dem'&&o.v))continue;try{await fsReq('DELETE',svPath(o.to,o.id));delete O[k]}catch(e){if(e.code)delete O[k]}}
  await feedJoin();for(const k of Object.keys(W)){const q=W[k];if(O[k]||q.st!=='dem')continue;const to=svUid(q.w);if(!to||to===myUid())continue;const id=prId(),[h1,h2]=plH(pl);
   const j={sv:1,t:'service',ct:'aucun',w:'Un service vous est proposé.',n:dmMe(),pl:pl.id,pn:pl.name,po:q.x.p,dp:pl.dept,d:q.d,dow:pl.type==='permanent'?pl.dow:-1,de:pl.type==='permanent'?pl.from:occ(pl,1)[0],h1,h2,wn:q.w};
   try{await fsReq('PATCH',svPath(to,id),gmF({json:JSON.stringify(j),at:Date.now(),uid:myUid(),st:'env'}));O[k]={id,to,w:q.w,pl:pl.id,d:q.d,at:Date.now()}}catch(e){}}
  save()}catch(e){}finally{svBusy=0}}
{const f=planPush;planPush=function(pl){f(pl);if(pl&&svReal()){clearTimeout(svSync['t'+pl.id]);svSync['t'+pl.id]=setTimeout(()=>svSync(pl),900)}}}
/* Lire les réponses */
async function svPull(){const O=svOut(),L=Object.entries(O).filter(([,o])=>o.d==='tous'||o.d>=T()).slice(0,60);let ch=0;for(const [k,o] of L){let d;try{d=await fsReq('GET',svPath(o.to,o.id))}catch(e){continue}if(!d)continue;const r=svRep(gmU(d).mot);if(!r.v||o.v===r.v&&o.m===r.m)continue;const pl=(S.plannings||[]).find(p=>p.id===o.pl);if(!pl){delete O[k];ch=1;continue}Object.assign(o,{v:r.v,m:r.m,nv:1});((pl.st=pl.st||{})[o.d]=pl.st[o.d]||{})[o.w]=r.v;planPush(pl);ch=1}
 if(ch){save();if(!ui.modal&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)))render()}}
var svAt=0;{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(svReal()&&dmOn()&&!cpageParam()&&Date.now()-svAt>90000){svAt=Date.now();svPull()}
 const v=ui.view;if(v&&v.type==='plan')Object.values(svOut()).forEach(o=>{if(o.pl===v.id&&o.nv)delete o.nv})}catch(e){}}}
/* On demande toujours, on n'inscrit jamais d'office. Une réponse vaut pour toutes les dates de ce planning. */
/* Me reconnaître dans un nom écrit à la main : avec ou sans titre, avec ou sans nom de famille */
function cestMoi(w){if(!w)return false;return norm(w)===norm(meFull())||!!(ME&&ME.real&&ME.nom)&&[ME.prenom+' '+ME.nom,ME.nom+' '+ME.prenom].some(x=>svNu(x)===svNu(w))}
const svMoi=w=>cestMoi(w)||[meFull(),pfirst(actorName()||'')].filter(Boolean).map(norm).includes(norm(w));
plAddDo=function(pl,i,n,d){pl.postes[i].who.push(n);((pl.st=pl.st||{}).tous=pl.st.tous||{})[n]=svMoi(n)?'ok':'dem';jlog('Planning',n+' demandé(e) pour '+pl.name+' ('+pl.postes[i].p+')');save();planPush(pl)};
{const f=A.plSave;A.plSave=function(){const N=(S.plannings||[]).length;f.apply(this,arguments);const pl=S.plannings[N];if(!pl)return;const o={};pl.postes.forEach(x=>x.who.forEach(w=>{o[w]=svMoi(w)?'ok':'dem'}));pl.st={tous:o};save();planPush(pl);render();const N0=[...new Set(pl.postes.flatMap(x=>x.who))].filter(w=>svSans(w));if(N0.length)toast('Sans compte à ce nom : '+N0.slice(0,3).join(', ')+(N0.length>3?'…':'')+'. À prévenir vous-même.')}}
{const f=A.plAdd;A.plAdd=function(el){const w=val('pa_'+el.dataset.k),t0=toast;toast=m=>t0(/en attente de sa réponse/.test(m)&&svSans(w)?w+' ajouté(e). '+svSans(w)+'.':m);try{return f.apply(this,arguments)}finally{toast=t0}}}
plSt=function(pl,d,w){const s=pl.st||{};return (s[d]||{})[w]||(s.tous||{})[w]||'ok'};
{const f=A.plAns;A.plAns=function(el){const pl=S.plannings.find(x=>x.id===el.dataset.id),w=el.dataset.k,t=pl&&(pl.st||{}).tous;if(t&&t[w]&&!pl._sh){t[w]=el.dataset.v;if((pl.st[el.dataset.d]||{})[w])delete pl.st[el.dataset.d][w];jlog('Planning',w+' : '+({ok:'oui',non:'pas possible'}[el.dataset.v]||'redemandé')+' · '+pl.name);save();planPush(pl);render();toast({ok:'Noté : oui',non:'Noté : pas possible'}[el.dataset.v]||'Redemandé');return}return f.apply(this,arguments)}}
/* Dans le planning : la réponse, sa raison, et « Occupé » si la personne a choisi de le montrer */
{const f=plRow;plRow=function(pl,i,x,w,j,d){let h=f.apply(this,arguments);const st=plSt(pl,d,w);if(st==='ref')h=h.replace('<span class="tag t-ok">✓ Confirmé</span>','<span class="tag t-blue">Prend le temps de réfléchir</span>');
 const o=svOut()[svKey(pl,d,w)]||svOut()[svKey(pl,'tous',w)],u=svReal()?svUid(w):'',[a,b]=plH(pl),oc=u&&ocD.L.find(y=>y.u===u&&y.d===d&&y.h>=a&&y.h<b);const t=[st==='dem'&&!o?svSans(w):'',o&&o.m&&st==='non'?'« '+o.m+' »':'',oc&&st!=='ok'?'Occupé à '+hm(oc.h)+(oc.m?', '+oc.m:''):''].filter(Boolean);return t.length?h.replace(/<\/div>$/,`<div class="small svr">${t.map(esc).join('<br>')}</div></div>`):h}}

/* ---------- Celui ou celle qui est demandé(e) ---------- */
function svDemo(){if(!S.svDx){const d=addD(nextSunday(),7),p=ui.role==='pasteur';S.svDx=ui.role==='membre'&&!mySvc().length?[]:[{id:'sx1',n:p?'Pasteur Noémie':'Frère Éloi',pn:p?'Rencontre des couples':'Culte du dimanche',po:p?'Message d’ouverture':'Lecture biblique',d,dow:-1,h1:p?'15:00':'10:00',h2:p?'17:00':'11:30',v:'',m:''}]}return S.svDx}
const svL=()=>(svReal()?(prD.sv||[]):svDemo()).filter(x=>(x.d==='tous'?x.dow>=0||!x.de||x.de>=T():x.d>=T())).map(x=>({...x,rap:(S.svR||{})[x.id]||''}));
const svAtt=()=>svL().filter(x=>!x.v||x.v==='ref'&&x.rap&&x.rap<=T());
const svLis=x=>[x.po,x.pn].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', ');
/* Un autre service, encore sans réponse : ce que j'ai déjà accepté se lit dans la ligne « Suis-je libre ? » (98-zzzzzz-zz-pris) */
const svPris=x=>{const s=x.v||!(x.d==='tous'?x.de:x.d)?'':svAussi(x);return /déjà accepté/.test(s)&&x.h1?'':s};
/* Un autre service, à la même heure : on le voit avant de répondre */
const svAussi=x=>{const j=y=>y.d==='tous'?y.de:y.d,w=y=>y.dow>=0?y.dow:j(y)?pd(j(y)).getDay():-1,y=svL().find(y=>y.id!==x.id&&y.v!=='non'&&(j(y)===j(x)||(x.dow>=0||y.dow>=0)&&w(y)===w(x)&&w(x)>=0)&&(!x.h1||!y.h1||x.h1<(y.h2||'24')&&y.h1<(x.h2||'24')));return y?(y.v==='ok'?'À ce moment-là, vous avez déjà accepté : ':'À ce moment-là, on vous demande aussi : ')+svLis(y)+(y.h1?', '+svHr(y):'')+'.':''};
A.sv=()=>{ui.modal=null;ui.view={type:'sv'};render();scrollTo(0,0);prPull(true)};NAV.push('sv');
A.svO=el=>{const x=svL().find(y=>y.id===el.dataset.id);if(x){ui.modal={type:'sv',x,k:''};modal()}};
A.svK=el=>{const M=ui.modal;if(document.getElementById('sv_m'))M.m=val('sv_m');M.k=el.dataset.k;modal()};
/* Une raison, touchée une fois pour l'ajouter, une fois pour l'enlever */
A.svM=el=>rfRe(M=>{M.ra=M.ra===el.dataset.k?'':el.dataset.k});
const SVM=[['Déjà pris(e)','J’ai déjà un engagement.'],['En voyage','Je serai en voyage.'],['En famille','Je serai en famille.'],['Besoin de repos','J’ai besoin de repos.']];
const SVR=[[1,'Demain'],[3,'Dans trois jours'],[7,'Dans une semaine']];
A.svOk=async el=>{const M=ui.modal,x=M.x,v=el.dataset.v,m=v==='non'?val('sv_m').trim().slice(0,300):'';if(M.busy)return;
 if(svReal()){M.busy=1;const o={st:'rep',mot:JSON.stringify({v,m}),rat:Date.now()};try{await fsReq('PATCH',svPath(myUid(),x.id)+gmMask(o)+'&currentDocument.exists=true',gmF(o))}catch(e){M.busy=0;toast(dmDenied(e)||e.code===404?'Cette demande a été retirée.':'Pas envoyé : vérifiez Internet.');prPull(true);return}
  const y=(prD.sv||[]).find(z=>z.id===x.id);if(y){y.v=v;y.m=m}const pl=(S.plannings||[]).find(p=>p.id===x.pl);if(pl&&pl._sh&&x.wn){((pl.st=pl.st||{})[x.d]=pl.st[x.d]||{})[x.wn]=v;planAnsPush(pl,x.d,x.wn,v)}}
 else{const y=svDemo().find(z=>z.id===x.id);if(y){y.v=v;y.m=m}}
 S.svR=S.svR||{};if(v==='ref')S.svR[x.id]=addD(T(),+el.dataset.k);else delete S.svR[x.id];save();ui.modal=null;render();toast(v==='ok'?'C’est accepté. '+x.n+' le verra.':v==='non'?'Votre mot est parti chez '+x.n+'.':'Nous vous le rappellerons '+(el.dataset.k==='1'?'demain':'le '+fmtL(S.svR[x.id]))+'.')};
function svSh(M){const x=M.x,p=svPris(x),J=x.d==='tous'?x.de:x.d;const R=SVR.filter(([n])=>!J||addD(T(),n)<J||x.dow>=0);
 const top=`<div class="svt"><b>${esc(x.po||x.pn)}</b><span>${esc(agUp([svQd(x),svHr(x)].filter(Boolean).join(', de ')))}</span>${x.po&&x.pn?`<span>${esc(x.pn)}</span>`:''}</div>`;
 if(M.k==='non')return `${top}${rfLab('sv_m',x)}<textarea id="sv_m" rows="3" maxlength="300">${esc(rfMot(M,rfSv(x,M.ra)))}</textarea><p class="prs">Ajouter une raison, seulement si vous le souhaitez :</p><div class="gmrx" role="group" aria-label="Une raison">${SVM.map(([l,t])=>`<button class="${M.ra===t?'on':''}" aria-pressed="${M.ra===t}" data-a="svM" data-k="${esc(t)}">${l}</button>`).join('')}</div><p class="prs">Seul(e) ${esc(x.n)} lira ce mot. Les autres verront « Pas possible ».</p><button class="n2btn nv" data-a="svOk" data-v="non">Envoyer ma réponse</button><button class="dslk n2all" data-a="svK" data-k="">Retour</button>`;
 if(M.k==='ref')return `${top}<h3>Quand vous le rappeler ?</h3><div class="svc">${(R.length?R:[[0,'Ce soir']]).map(([n,l])=>`<button class="n2btn ol" data-a="svOk" data-v="ref" data-k="${n}">${l}</button>`).join('')}</div><p class="prs">${esc(x.n)} saura que vous prenez le temps de réfléchir. Le rappel sera sur votre Accueil.</p><button class="dslk n2all" data-a="svK" data-k="">Retour</button>`;
 return `<div class="dsital">${esc(x.n)} pense à vous. Vous êtes libre de votre réponse.</div>${top}${p?`<p class="ocpv">${N2(ERI.lock,20)}<span>${esc(p)}</span></p>`:''}${x.v==='ok'?'<p class="prs">Vous avez accepté. Vous pouvez encore changer.</p>':x.v==='non'?'<p class="prs">Vous avez refusé. Vous pouvez encore changer.</p>':''}<div class="svc">${x.v==='ok'?'':'<button class="n2btn nv" data-a="svOk" data-v="ok">Accepter</button>'}<button class="n2btn ol" data-a="svK" data-k="ref">Réfléchir</button>${x.v==='non'?'':'<button class="n2btn ol" data-a="svK" data-k="non">Refuser</button>'}</div>`}
{const f=modal0;modal0=function(){const M=ui.modal;if(M&&M.type==='sv'){document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet ocsh" role="dialog" aria-modal="true" aria-label="On vous demande"><span class="n2grip"></span><h2 class="n2t">On vous demande</h2>${svSh(M)}<button class="dslk n2all" data-a="close">Fermer</button></div></div>`;return}return f.apply(this,arguments)}}
function vSv(){dsTitle('Planning','Où je sers','ce que j’ai accepté');/* ce qui attend ma réponse est dans « À faire » */const h=svL().filter(x=>!x.v||x.v==='ref').length,L=svL().sort((a,b)=>(a.d==='tous'?a.de:a.d).localeCompare(b.d==='tous'?b.de:b.d)),row=x=>csLn(`data-a="svO" data-id="${esc(x.id)}"`,svLis(x),agUp(svQd(x))+(x.v==='ref'?', je réfléchis':'')),B=[['J’ai accepté','cal','g',L.filter(x=>x.v==='ok')],['J’ai refusé','leaf','n',L.filter(x=>x.v==='non')]].filter(b=>b[3].length);
 return `<div class="n2full prw" data-keep="1">${h?`<div class="cug">${csC({c:'cubx',t:'On attend votre réponse',i:'eye',k:'y',b:csLn('data-a="en"',h>1?h+' demandes de service':'Une demande de service','dans « À faire »')})}</div>`:''}${B.length?`<div class="cug">${B.map(([t,i,k,X])=>csC({c:'cubx',t,i,k,b:X.map(row).join('')})).join('')}</div>`:h?'':prPic('hall','Où je sers','Personne ne vous attend pour le moment','Une demande arrivera ici, et vous serez libre de répondre.')}</div>`}
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='sv'&&!cpageParam()){tabs();document.getElementById('main').innerHTML=vSv();modal();return}return f.apply(this,arguments)}}
{const f=A.clOut;A.clOut=function(){svAt=0;return f.apply(this,arguments)}}
OU.unshift([/^ou je sers/,'hand','green','Servir de bon cœur, et librement']);
/* Ce que j'ai accepté entre dans mon agenda, chez moi seulement */
{const f=calItems;calItems=function(a,b){const L=f(a,b);try{svL().filter(x=>x.v==='ok').forEach(x=>{if(x.d!=='tous'){if(x.d>=a&&x.d<=b)L.push({d:x.d,time:x.h1||'',title:'Je sers : '+svLis(x),kind:'dept',id:x.id,src:'sv'});return}if(!(x.dow>=0)){if(x.de>=a&&x.de<=b)L.push({d:x.de,time:x.h1||'',title:'Je sers : '+svLis(x),kind:'dept',id:x.id,src:'sv'});return}for(let d=x.de>a?x.de:a,n=0;d<=b&&n<400;d=addD(d,1),n++)if(pd(d).getDay()===x.dow)L.push({d,time:x.h1||'',title:'Je sers : '+svLis(x),kind:'dept',id:x.id,src:'sv'})})}catch(e){}return L.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')))}}
{const f=dsAct;dsAct=function(x){return x.src==='sv'?`data-a="svO" data-id="${esc(x.id)}"`:f(x)}}
{const f=calRow;calRow=function(x){const h=f(x);return x.src==='sv'?h.replace(/data-a="calEv" data-id="[^"]*" data-k="[^"]*"/,`data-a="svO" data-id="${esc(x.id)}"`):h}}
/* Sur l'Accueil : la demande, le rappel, puis la réponse chez celui ou celle qui a demandé */
{const f=dsAtt;dsAtt=function(R){const L=[];try{svAtt().slice(0,2).forEach(x=>L.push({t:x.v==='ref'?'Avez-vous réfléchi ? '+(x.po||x.pn):x.n+' vous demande : '+(x.po||x.pn),a:`data-a="svO" data-id="${esc(x.id)}"`,l:'Répondre'}));if(svReal()){const o=Object.values(svOut()).find(y=>y.nv&&y.v==='non');if(o)L.push({t:o.w+' ne peut pas servir',a:`data-a="plOpen" data-id="${esc(o.pl)}"`,l:'Voir'})}}catch(e){}return [...L,...f(R)]}}
serveCard=function(){const L=svL();return L.length?`<section class="card"><h2>Où je sers</h2>${L.slice(0,4).map(x=>csLn(`data-a="svO" data-id="${esc(x.id)}"`,svLis(x),agUp(svQd(x))+(x.v==='ok'?', accepté':x.v==='non'?', refusé':x.v==='ref'?', je réfléchis':', à répondre'))).join('')}</section>`:''};
{const f=srchMods;srchMods=function(){return [...f(),['Où je sers','demande service planning accepter refuser reflechir','sv','',1]]}}

/* Choisir une personne dans la liste : son nom s'écrit tout seul, à la bonne ligne */
const pnList=()=>{const L=svReal()?(S.memList||[]).filter(m=>m.name).map(m=>m.name).sort((a,b)=>a.localeCompare(b,'fr')):[];return L.length?`<div class="row2" style="margin-top:6px"><select id="pn_q" style="flex:1" aria-label="Choisir une personne">${L.map(n=>`<option>${esc(n)}</option>`).join('')}</select><button class="btn2 mini" data-a="pnPick">Ajouter à la dernière ligne</button></div>`:''};
A.pnPick=()=>{const t=document.getElementById('pn_p'),n=val('pn_q');if(!t||!n)return;const L=t.value.split('\n');let i=L.length-1;while(i>0&&!L[i].trim())i--;const l=L[i].trim();L[i]=!l?'Poste : '+n:/:\s*$/.test(l)?l+' '+n:/:/.test(l)?l+', '+n:l+' : '+n;t.value=L.join('\n');t.focus()};
