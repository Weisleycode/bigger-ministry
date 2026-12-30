/* ============ LA RADIO DE L'ÉGLISE (30 déc. 2026) ============
   Écouter : tout le monde, chacun sur son appareil. Cela ne change rien chez les autres, et rien ne dit qui écoute quoi.
   Choisir : le responsable de la louange propose les chants, celui des médias les prédications ; le ministre principal valide, ou la personne à qui il confie cela.
   Fermée dans une vraie église tant que les droits des chants ne sont pas réglés (TRI.radio, étape 0). Les exemples la montrent.
   pub/{c}/rad/{id} = un titre ; rad/{id}/s = son enregistrement ; radc/conf = qui valide. */
var radD={L:[],P:[],del:'',dn:'',at:0,busy:0},radT=0;
const RADI='<rect x="3.500" y="9" width="17" height="11" rx="3"/><path d="M7 9l9-5"/><circle cx="9" cy="14.500" r="2.500"/><path d="M15 13h2.500M15 16h2.500"/>';
const RADN='<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>';
const radR=()=>dpReal(),radP0=x=>'pub/'+chCode()+'/rad'+(x?'/'+x:'');
const radZ=o=>({id:o.id,uid:o.uid,at:+o.at||0,st:o.st,k:o.k==='pred'?'pred':'chant',t:crZ(o.t,160)||'Sans titre',by:crZ(o.by,120),n:crZ(o.n,120),q:o.q==='moi'?'moi':'dit',so:reSafe(o.so)});
const radDe=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json)}catch(e){}return radZ({...j,id:d.name.split('/').pop(),uid:o.uid,at:o.at,st:o.st,k:o.k})};
function radX(){return S.radX||(S.radX={del:'',dn:'',L:[['chant','Tu es fidèle','La chorale de l’église',7,'ok'],['chant','Louange du matin','L’équipe de louange',8,'ok'],['pred','Le bon berger connaît ses brebis','Pasteur Matthias',9,'ok'],['chant','Nous entrons dans la joie','La chorale des jeunes',6,'att']].map(([k,t,by,n,st],i)=>({id:'exemple'+n,uid:'x',at:Date.now()-i*36e5,st,k,t,by,n:k==='chant'?'Frère Marc':'',so:{k:'fic',dem:1,id:'exemple'+n,du:60,mo:[]}}))})}
const radTout=()=>radR()?radD.L:radX().L.map(radZ);
function radL(){return radTout().filter(x=>x.st==='ok'&&x.so).sort((a,b)=>b.at-a.at)}
const radAtt=()=>radTout().filter(x=>x.st==='att'&&x.so).sort((a,b)=>a.at-b.at),radMien=x=>x.uid===(radR()?myUid():'moi');
const radMp=()=>radR()?iAmMp()||aclHas('mp'):gP(),radDelU=()=>radR()?radD.del:radX().del;
const radVal=()=>radMp()||radR()&&!!radD.del&&radD.del===myUid();
const radPeut=k=>radMp()||mySvc().some(x=>x.l==='resp'&&x.k===(k==='chant'?'chant':'media'));
async function radPull(force){if(!radR()||!dmOn()||!estOuvert('radio')||radD.busy||!force&&Date.now()-radD.at<6e5)return;radD.busy=1;radD.at=Date.now();const was=JSON.stringify([radD.L,radD.del]);
 const q=(f,v)=>fsReq('POST','pub/'+chCode()+':runQuery',{structuredQuery:{from:[{collectionId:'rad'}],where:{fieldFilter:{field:{fieldPath:f},op:'EQUAL',value:{stringValue:v}}},limit:200}}).then(j=>(Array.isArray(j)?j:[]).map(x=>x.document).filter(Boolean).map(radDe));
 try{const c=await fsReq('GET','pub/'+chCode()+'/radc/conf').catch(()=>null),o=c?gmU(c):{};radD.del=o.del||'';radD.dn=o.n||'';
  const T3=await Promise.all([q('st','ok'),radVal()?q('st','att'):[],radPeut('chant')||radPeut('pred')?q('uid',myUid()):[]]),M=new Map();T3.flat().forEach(x=>M.set(x.id,x));radD.L=[...M.values()]}
 catch(e){}finally{radD.busy=0}
 /* Un titre retiré s'arrête aussi chez ceux qui l'écoutent */
 const x=reM.get(reP.k);if(x&&x.ra&&!radTout().some(y=>y.id===x.ra)){reStop();reDes()}
 if(was!==JSON.stringify([radD.L,radD.del])){const a=document.activeElement;if(!ui.modal&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))reRe()}}
{const f=A.clOut;A.clOut=function(){radD={L:[],P:[],del:'',dn:'',at:0,busy:0};radT=0;return f.apply(this,arguments)}}


/* ---------- Écouter ---------- */
const radMet=x=>{const k=reKey(x.so);reM.set(k,{so:x.so,lb:x.t,ra:x.id,t:x.t,by:'La radio de l’église',c:radR()?chCode():'',an:0});return k};
const radIci=()=>{const x=reM.get(reP.k);return x&&x.ra?radTout().find(y=>y.id===x.ra)||null:null};
function radLance(x){if(!x)return;ui.radU=x.id;rePos(reKey(x.so),0);reLance(radMet(x),0)}
/* La fin d'un titre mène au suivant ; après le dernier, au premier. Le minuteur arrête à la fin de son temps. */
function radFin(id){if(!estOuvert('radio')||radT&&Date.now()>=radT){radT=0;return false}const L=radL(),i=L.findIndex(x=>x.id===id);if(!L.length)return false;radLance(L[(i+1)%L.length]);return true}
setInterval(()=>{if(!radT||Date.now()<radT)return;radT=0;if(radIci()&&reP.on&&reA){reA.pause();toast('La radio s’est arrêtée, comme prévu.')}if((ui.view||{}).type==='rad'&&!ui.modal)reRe()},5000);
/* Rejoindre un direct met la radio en pause ; elle ne repart que si l'on touche « lecture » */
{const f=dirBar;dirBar=function(){if(typeof dirC!=='undefined'&&dirC&&reP.on&&radIci()&&reA)reA.pause();return f.apply(this,arguments)}}
Object.assign(A,{
 rad:()=>{ui.modal=null;ui.view={type:'rad'};render();scrollTo(0,0);radPull(Date.now()-radD.at>6e4)},
 radJ:el=>{const id=(el&&el.dataset.id)||'',x=radIci();if(x&&(!id||x.id===id))return A.reJoue({dataset:{k:reP.k}});const L=radL();radLance(L.find(y=>y.id===(id||ui.radU))||L[0])},
 radS:el=>{const L=radL(),x=radIci(),i=L.findIndex(y=>y.id===(x?x.id:ui.radU));if(L.length)radLance(L[(i+ +el.dataset.k+L.length)%L.length])},
 radM:()=>{ui.modal={type:'radM'};modal()},
 radMOk:el=>{const m=+el.dataset.k;radT=m?Date.now()+m*6e4:0;ui.modal=null;reRe();toast(m?'La radio s’arrêtera dans '+(m===60?'une heure':m+' minutes')+'.':'Pas d’arrêt prévu.')},
 radA:()=>{S.radNon=!S.radNon;save();reRe();toast(S.radNon?'Elle n’est plus sur votre Accueil.':'Elle est sur votre Accueil.')}});
function radLec(){const x=radIci(),L=radL(),y=x||L.find(z=>z.id===ui.radU)||L[0],on=!!x&&reP.on;if(!y)return '';
 return `<div class="dphd dsimg ${dsGrad(y.t)} radh">${DSHILLS}<span class="dsov"></span><div><small>${x?reP.w?'Le titre arrive…':on?'Vous écoutez':'En pause':'La radio de l’église'}</small><b>${esc(y.t)}</b><span>${esc(y.by)}</span><div class="radb"><button data-a="radS" data-k="-1" aria-label="Le titre d’avant">${N2('<path d="M18 6v12L8 12zM6 6v12"/>',26)}</button><button class="p" data-a="radJ" aria-label="${on?'Mettre en pause':'Écouter la radio'}">${reP.w&&x?'<i class="rew"></i>':N2(on?VOI.pause:VOI.play,32)}</button><button data-a="radS" data-k="1" aria-label="Le titre suivant">${N2('<path d="M6 6v12l10-6zM18 6v12"/>',26)}</button></div></div></div>`}
const radSw=(a,on,t,s)=>`<button class="ntsw" role="switch" aria-checked="${!!on}" data-a="${a}"><span><b>${t}</b><small>${s}</small></span><i></i></button>`;
const radIc=x=>{const i=radIci();return N2(i&&i.id===x.id&&reP.on?VOI.pause:x.k==='chant'?RADN:RJI,22)};
function vRad(){dsTitle('Écouter','La radio de l’église','');const L=radL(),V=radVal()?radAtt():[],ici=radIci(),pr=radPeut('chant')||radPeut('pred'),Mi=pr&&!radVal()?radTout().filter(x=>radMien(x)&&x.st!=='ok'):[];
 return `<div class="n2full prw" data-keep="1"><div class="prg dpg2"><div>${L.length?`<article class="dppg radp" id="radp">${radLec()}</article>`:prPic('hall','La radio de l’église','Elle se prépare','Les premiers titres paraîtront ici dès qu’ils seront validés.')}
 <div class="cs prf ecop"><div class="prol">${L.length?ecoLn('radM',ERI.cal,'b','L’arrêter toute seule',radT?'Dans '+Math.max(1,Math.round((radT-Date.now())/6e4))+' min':'Le soir, par exemple'):''}${radSw('radA',!S.radNon,'La garder sur mon Accueil','Une touche la remet ou l’enlève.')}</div></div></div>
 <div class="dpst">${V.length?`<section class="cs prf ecop"><h3>À valider</h3><div class="prol">${V.slice(0,5).map(x=>`<button class="prx ecol" data-a="radV" data-id="${esc(x.id)}"><i class="y">${N2(x.k==='chant'?RADN:RJI,22)}</i><span><b>${esc(x.t)}</b><small>${esc([x.by,x.n?'proposé par '+x.n:''].filter(Boolean).join(' · '))}</small></span><em class="f" aria-hidden="true">→</em></button>`).join('')}</div></section>`:''}
 ${L.length?`<section class="cs prf ecop"><h3>Ce qui passe</h3><div class="prol ecls">${ecTour(L,'rad',x=>`<button class="prx ecol ${ici&&ici.id===x.id?'on':''}" data-a="radJ" data-id="${esc(x.id)}"><i class="${x.k==='chant'?'v':'y'}">${radIc(x)}</i><span><b>${esc(x.t)}</b><small>${esc([x.by,x.k==='chant'?'chant':'prédication'].filter(Boolean).join(' · '))}</small></span></button>`)}</div></section>`:''}
 ${Mi.length?`<section class="cs prf ecop"><h3>Ce que j’ai proposé</h3><div class="prol">${Mi.slice(0,5).map(x=>`<button class="prx ecol" data-a="radO" data-id="${esc(x.id)}"><i class="b">${N2(x.k==='chant'?RADN:RJI,22)}</i><span><b>${esc(x.t)}</b><small>${x.st==='non'?'n’a pas été gardé':'attend la validation'}</small></span></button>`).join('')}</div></section>`:''}
 ${pr||radMp()?`<section class="cs prf ecop"><h3>Choisir ce qui passe</h3><div class="prol">${pr?ecoLn('radP',ERI.pen,'g','Proposer un titre',radPeut('chant')&&radPeut('pred')?'Un chant, ou une prédication':radPeut('chant')?'Un chant':'Une prédication'):''}${radMp()?ecoLn('radQ',ERI.who,'b','Qui valide',radDelU()?(radR()?radD.dn:radX().dn)+', avec vous':'Vous seul')+(L.length?ecoLn('radG',ERI.box,'r','Retirer un titre','Il disparaît chez tout le monde'):''):''}</div></section>`:''}</div></div></div>`}

/* ---------- Choisir ce qui passe ---------- */
A.radP=()=>{ui.view={type:'radP'};ui.modal=null;render();scrollTo(0,0)};
function vRadP(){dsTitle('La radio de l’église','Proposer un titre','');const R=radPeut('pred')?rjTous().filter(o=>o.so.k==='fic'&&!radTout().some(x=>x.t===o.t&&x.k==='pred'&&x.st!=='non')):[];if(radE)return `<div class="n2full prw" data-keep="1"><section class="cs prf ecop"><div class="reen"><i class="rew"></i><span><b>Le son part…</b><small id="reReste">${reReste()}</small></span></div><p class="prs">Gardez cette page ouverte.</p><button class="dslk" data-a="reAnnule">Annuler</button></section></div>`;
 return `<div class="n2full prw" data-keep="1">${radPeut('chant')?`<section class="cs prf ecop"><h3>Un chant</h3><p class="prs">Un chant de l’église, ou un chant dont vous avez l’autorisation.</p><div class="prol">${ecoLn('radF',REI.son,'v','Choisir un enregistrement','Sur ce téléphone ou cet ordinateur')}</div></section>`:''}${radPeut('pred')?`<section class="cs prf ecop"><h3>Une prédication</h3>${R.length?`<div class="prol ecls">${ecTour(R,'radr',o=>`<button class="prx ecol" data-a="radC" data-id="${esc(o.id)}"><i class="y">${N2(RJI,22)}</i><span><b>${esc(o.t)}</b><small>${esc([o.by,o.d?fmtS(o.d):''].filter(Boolean).join(' · '))}</small></span><em class="f" aria-hidden="true">→</em></button>`)}</div>`:csNo('Aucun autre replay à proposer pour le moment.')}</section>`:''}</div>`}
let radE=0;
A.radF=()=>reChoisir({type:'radN',k:'chant',ac:0});
A.radC=el=>{const o=rjTous().find(x=>x.id===el.dataset.id);if(!o)return;ui.modal={type:'radN',k:'pred',o,t:o.t,by:o.by||'',ac:0,moi:!!o.me};modal()};
const radLu=()=>{const M=ui.modal;if(document.getElementById('rad_t')){M.t=val('rad_t');M.by=val('rad_b')}};
A.radAc=()=>{radLu();ui.modal.ac=!ui.modal.ac;modal()};
A.radNOk=()=>dpCall(async()=>{radLu();const M=ui.modal,t=String(M.t||'').trim(),by=String(M.by||'').trim();formClr();if(!t){formErr('Donnez le titre.','#rad_t');return}if(!by){formErr(M.k==='chant'?'Dites qui chante.':'Dites qui prêche.','#rad_b');return}if(!M.ac&&!M.moi){formErr(M.k==='chant'?'Sans autorisation, ce chant ne peut pas passer.':'Demandez d’abord son accord à la personne qui a prêché.','[data-a=radAc]');return}
 const R=radR(),id=prId(),direct=radMp(),o={t,by,n:R?dmMe():meFull(),q:M.moi?'moi':'dit'},fini=()=>{ui.view={type:'rad'};render();scrollTo(0,0);toast(direct?'Le titre est dans la radio.':'C’est proposé. Le ministre principal le validera.')};
 if(!R){const L=radX().L;let so=M.o?{...M.o.so,mo:[]}:{k:'fic',dem:1,id:'exemple5',du:60,mo:[]};L.unshift({...o,id,uid:'moi',at:Date.now(),st:direct?'ok':'att',k:M.k,so});save();ui.modal=null;return fini()}
 if(!dmOn()){toast('Connectez-vous à votre église.');return}if(reE){toast('Un autre enregistrement est en route.');return}
 const E=reE={s:'rad'+id,r:M.f?M.f.b.size:(M.o.so.n||1)*REPART,x:0},sid=prId().replace(/[^a-z0-9]/g,'').slice(0,16);radE=1;ui.modal=null;ui.view={type:'radP'};render();let er=0,b=null;
 try{b=M.f?M.f.b:await reBlob({so:M.o.so,c:chCode()});E.r=b.size;er=await reMonte(radP0(id)+'/s/'+sid+'_',{b},E);if(!er){const so={k:'fic',f:'rad',p:id,id:sid,n:Math.ceil(b.size/REPART),ty:M.f?M.f.ty:M.o.so.ty,du:M.f?M.f.du:M.o.so.du,mo:[]};try{await fsReq('PATCH',radP0(id),gmF({json:JSON.stringify({...o,so}),at:Date.now(),uid:myUid(),k:M.k,st:direct?'ok':'att'}))}catch(e){er=e;for(let j=0;j<so.n;j++)fsReq('DELETE',radP0(id)+'/s/'+sid+'_'+j).catch(()=>{})}}}catch(e){er=e||1}
 reE=null;radE=0;if(er){reRe();toast(er==='x'?'L’envoi est annulé.':dmDenied(er)?'Le serveur a refusé : cette place ne vous est pas encore confiée.':'Le titre n’est pas parti : vérifiez Internet, puis recommencez.');return}await radPull(true);fini()});
A.radV=el=>{const x=radTout().find(y=>y.id===el.dataset.id);if(!x)return;ui.modal={type:'radV',id:x.id};modal()};
const radOte=async x=>{const y=radIci();if(y&&y.id===x.id)reStop();if(radR()){await fsReq('DELETE',radP0(x.id));for(let i=0;i<(x.so.n||0);i++)await fsReq('DELETE',radP0(x.id)+'/s/'+x.so.id+'_'+i).catch(()=>{})}else radX().L=radX().L.filter(y=>y.id!==x.id)};
A.radVOk=el=>dpCall(async()=>{const x=radTout().find(y=>y.id===(ui.modal||{}).id),st=el.dataset.k;if(!x)return;try{if(radR())await fsReq('PATCH',radP0(x.id)+'?updateMask.fieldPaths=st&currentDocument.exists=true',gmF({st}));else radX().L.find(y=>y.id===x.id).st=st}catch(e){toast(dmDenied(e)?'Le serveur a refusé.':'Pas enregistré : vérifiez Internet.');return}reStop();ui.modal=null;save();await radPull(true);reRe();toast(st==='ok'?'Le titre est dans la radio.':'Le titre n’est pas gardé.')});
A.radG=()=>{ui.modal={type:'radG'};modal()};
A.radO=el=>{const x=radTout().find(y=>y.id===el.dataset.id);if(!x)return;ui.modal={type:'radX',id:x.id,m:radMien(x)&&x.st!=='ok'};modal()};
A.radXOk=()=>dpCall(async()=>{const x=radTout().find(y=>y.id===(ui.modal||{}).id);if(!x)return;try{await radOte(x)}catch(e){toast('Pas retiré : vérifiez Internet.');return}ui.modal=null;save();await radPull(true);reRe();toast('Le titre est retiré.')});
const radGens=()=>radR()?(S.svcDir||[]).filter(p=>p.uid&&p.uid!==myUid()&&(p.ps||p.ad||(p.d||[]).some(x=>x.l==='resp'))).map(p=>({u:p.uid,n:p.n||'Sans nom'})).slice(0,10):[{u:'x1',n:'Pasteur Noémie'},{u:'x2',n:'Frère Marc'}];
A.radQ=()=>{ui.modal={type:'radQ'};modal()};
A.radQOk=el=>dpCall(async()=>{const u=el.dataset.k||'',n=(radGens().find(x=>x.u===u)||{}).n||'';try{if(radR()){await fsReq('PATCH','pub/'+chCode()+'/radc/conf',gmF({del:u,n,at:Date.now(),uid:myUid()}));radD.del=u;radD.dn=n}else Object.assign(radX(),{del:u,dn:n})}catch(e){toast(dmDenied(e)?'Le serveur a refusé.':'Pas enregistré : vérifiez Internet.');return}ui.modal=null;save();reRe();toast(u?n+' peut valider avec vous.':'Vous validez seul.')});
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||!/^rad[A-Z]$/.test(M.type))return f.apply(this,arguments);
 const lig=(a,on,t,s,at)=>`<button class="prx ${on?'on':''}" role="radio" aria-checked="${!!on}" data-a="${a}" ${at}><span><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:''}</span>${on?N2(CRI.ok,20):''}</button>`,G=(l,h)=>`<div class="prol" role="radiogroup" aria-label="${l}">${h}</div>`,x=M.id&&radTout().find(y=>y.id===M.id);
 if(M.type==='radM')return fenN('L’arrêter toute seule',G('Quand',[[0,'Pas d’arrêt prévu'],[15,'Dans 15 minutes'],[30,'Dans 30 minutes'],[60,'Dans une heure']].map(([k,t])=>lig('radMOk',k===0&&!radT,t,'',`data-k="${k}"`)).join('')));
 if(M.type==='radN')return fenN(M.k==='chant'?'Proposer ce chant':'Proposer cette prédication',`<label class="n2in2" for="rad_t">Le titre</label><input id="rad_t" maxlength="160" value="${esc(M.t||'')}" autocomplete="off"><label class="n2in2" for="rad_b">${M.k==='chant'?'Qui chante':'Qui prêche'}</label><input id="rad_b" maxlength="120" value="${esc(M.by||'')}" autocomplete="off">${M.moi?'':radSw('radAc',M.ac,M.k==='chant'?'Nous avons le droit de le diffuser':'La personne qui a prêché est d’accord',M.k==='chant'?'il est à nous, ou son auteur l’a permis':'je lui ai demandé pour la radio')}<button class="n2btn nv" data-a="radNOk">${radMp()?'Mettre dans la radio':'Proposer'}</button>`);
 if(M.type==='radQ')return fenN('Qui valide ce qui passe ?','<p class="lead">Vous gardez toujours la main : vous pouvez retirer un titre à tout moment.</p>'+G('Qui valide',lig('radQOk',!radDelU(),'Moi seul','Chaque titre attend votre accord','data-k=""')+radGens().map(g=>lig('radQOk',radDelU()===g.u,g.n,'peut valider, comme vous',`data-k="${esc(g.u)}"`)).join('')));
 if(M.type==='radG')return fenN('Retirer un titre',G('Quel titre',ecTour(radL(),'radg',y=>`<button class="prx" data-a="radO" data-id="${esc(y.id)}"><span><b>${esc(y.t)}</b><small>${esc(y.by)}</small></span></button>`)));
 if(!x)return fenN('Ce titre n’est plus là','');
 if(M.type==='radX')return fenN(M.m?'Reprendre ce titre ?':'Retirer ce titre ?',`<p class="lead">« ${esc(x.t)} » ${M.m?'ne sera plus proposé.':'disparaît de la radio, chez tout le monde.'}</p><button class="n2btn nv" data-a="radXOk">${M.m?'Ne plus le proposer':'Retirer'}</button>`);
 fenN(x.t,`<p class="lead">${esc([x.by,x.n?'proposé par '+x.n:''].filter(Boolean).join(', '))}</p>${reCase({so:x.so,t:x.t,by:x.by,lb:'Écouter avant de valider'})}<p class="prs">${x.k==='chant'?'La personne qui le propose dit que l’église a le droit de le diffuser.':x.q==='moi'?'C’est la personne qui a prêché qui le propose.':'La personne qui le propose dit que celle qui a prêché est d’accord.'}</p><button class="n2btn nv" data-a="radVOk" data-k="ok">Valider</button><button class="n2btn ol" data-a="radVOk" data-k="non">Ne pas le garder</button>`);reDes()}}
{const f=A.reFichier;A.reFichier=function(){return (ui.view||{}).type==='radP'?A.radF():f.apply(this,arguments)}}
{const f=render0;render0=function(){const v=ui.view&&ui.view.type;if(v!=='rad'&&v!=='radP'||cpageParam())return f.apply(this,arguments);if(v==='radP'&&!radPeut('chant')&&!radPeut('pred')){ui.view={type:'rad'};return render0()}tabs();const h=v==='rad'?vRad():vRadP();document.getElementById('main').innerHTML=h;modal()}}
NAV.push('rad','radP');
/* La page de la radio suit ce qui joue, sans bouger */
{const f=reDes;reDes=function(){const r=f.apply(this,arguments);try{const e=document.getElementById('radp');if(e){const h=radLec(),a=document.activeElement,k=e.contains(a)?a.dataset.a+(a.dataset.k||''):'';if(e._h!==h){e.innerHTML=h;e._h=h;if(k){const b=[...e.querySelectorAll('button')].find(b=>b.dataset.a+(b.dataset.k||'')===k);if(b)b.focus({preventScroll:true})}}const i=radIci(),L=radL();document.querySelectorAll('#main .ecol[data-a=radJ]').forEach(b=>{const on=!!i&&i.id===b.dataset.id,x=L.find(y=>y.id===b.dataset.id);b.classList.toggle('on',on);if(x)b.querySelector('i').innerHTML=radIc(x)})}radPose()}catch(e){}return r}}
/* Sur l'Accueil : une ligne, tant que la personne la garde ; rien quand on écoute déjà, la tuile ou la barre suffit */
function radPose(){const m=document.getElementById('main');let e=document.getElementById('radl');const v=estOuvert('radio')&&!S.radNon&&!ui.view&&ui.tab==='jour'&&!ui.inEsp&&!cpageParam()&&!radIci()&&m&&radL().length;if(!v){if(e)e.remove();return}if(e&&m.contains(e))return;const t=m.querySelector('#dsToday');const c=t||m.querySelector('[data-cs="une"]');if(!c)return;
 c.insertAdjacentHTML('afterend',`<div id="radl"><button class="reb2" data-a="radJ" aria-label="Écouter la radio de l’église">${N2(VOI.play,22)}</button><button class="t" data-a="rad"><b>La radio de l’église</b><small>${esc((radL().find(x=>x.id===ui.radU)||radL()[0]).t)}</small></button></div>`)}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(cpageParam())return;radPull();radPose()}catch(e){console.warn('radio',e)}}}
{const f=reBar;reBar=function(){const r=f.apply(this,arguments);if(document.getElementById('radp')&&radIci()){const b=document.getElementById('rebar');if(b)b.remove();document.documentElement.classList.remove('reon')}return r}}
{const f=dsAtt;dsAtt=function(R){let L=[];try{if(estOuvert('radio')&&radR()&&radVal()&&radAtt().length)L=[{t:'Un titre à valider pour la radio',a:'data-a="rad"',l:'Voir'}]}catch(e){}return [...f(R),...L]}}
{const f=srchMods;srchMods=function(){return [...f.apply(this,arguments),...(estOuvert('radio')?[['La radio de l’église','radio musique chant louange ecouter predication','rad','',1]]:[])]}}
{const i=REGLES.findIndex(x=>x[0]==='ecouter');REGLES.splice(i<0?1:i+1,0,['radio','La radio de l’église','Chacun écoute quand il veut. L’église choisit ce qui passe.',[
 ['Écouter','Tout le monde, chacun sur son appareil. On met en pause sans rien changer chez les autres, et personne ne voit ce que vous écoutez.','Écouter reste personnel.'],
 ['Elle ne démarre jamais seule','On touche « lecture ». Si l’on rejoint un direct, elle se met en pause.','On ne coupe pas la parole à un culte.'],
 ['Sur l’Accueil','Une ligne, que l’on garde ou que l’on enlève depuis la page de la radio.','Chacun range son Accueil à sa manière.'],
 ['Proposer','Le responsable de la louange propose les chants, le responsable des médias les prédications.','Chacun veille sur ce qu’il connaît.'],
 ['Valider','Le ministre principal, ou la personne à qui il confie cela. Il peut retirer un titre à tout moment, chez tout le monde.','Ce que l’église entend engage celui qui la conduit.'],
 ['Une prédication','Elle n’entre qu’avec l’accord de la personne qui l’a prêchée.','Une parole appartient d’abord à celui qui l’a portée.']]])}
