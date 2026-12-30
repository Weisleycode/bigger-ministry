/* La page de l'église : qui voit « modifier », et qui le serveur laisse écrire ? Les deux doivent dire la même chose, compte par compte. Émulateur (port 8085).
   Lancer : node firebase/tests-page-eglise.js */
const {banc,req,at}=require('./banc.js');let n=0,ko=0;const t=(k,v,x)=>{n++;if(!v){ko++;console.log('✗',k,'→',String(x===undefined?'':typeof x==='string'?x:JSON.stringify(x)).slice(0,700).replace(/\n/g,' / '))}};
const C='PAG-'+Math.floor(Math.random()*9000+1000),NM={pgMp:['Pasteur Elie','Vasseur',C,1],pgAd:['Paul','Renard',C],pgCr:['Rachel','Marchal',C],pgCa:['Yann','Garcin',C],pgCe:['Luc','Morin',C],pgAs:['Oriane','Tessier',C],pgMi:['Pasteur Jean','Roux',C,1],pgFi:['Nina','Costa',C]};
const RO={pgMp:['principal'],pgAd:['admin','membre'],pgCr:['membre'],pgCa:['membre'],pgCe:['membre'],pgAs:['assistant'],pgMi:['ministre'],pgFi:['membre']},QUI={pgMp:['mp','ps'],pgMi:['ps'],pgAs:['as'],pgAd:['ad']},PL={pgCr:'resp',pgCa:'adj',pgCe:'equipe'},OUI=['pgMp','pgAd','pgCr'];
(async()=>{const B=await banc(NM,t,{tri:1});try{const {D,compte}=B;await B.eglise(C,{owner:'pgMp',min:['pgMp','pgMi'],mp:['pgMp']});
 await req('PATCH','churches/'+C,'OWNER',{owner:'pgMp',staffUids:['pgAd']});await req('PATCH',`org/${C}/roles/pgAd`,'OWNER',{state:'active',f:['admin'],by:'x',at:1});
 for(const u in QUI)await req('PATCH',`pub/${C}/qui/${u}`,'OWNER',{n:NM[u].slice(0,2).join(' '),r:QUI[u],by:'x',at:1});
 for(const u in PL)await req('PATCH',`org/${C}/place/comm__${u}`,'OWNER',{k:'comm',u,l:PL[u],st:'active',by:'pgMp',at:1,src:'demande',n:NM[u].slice(0,2).join(' ')});
 await Promise.all(Object.keys(NM).map(async u=>{const p=await compte(u);await D(p,`Object.assign(ME,realProf({prenom:'${NM[u][0]}',nom:'${NM[u][1]}',code:'${C}',roles:${JSON.stringify(RO[u])}}));S.account.roles=${JSON.stringify(RO[u])};ui.role=ME.role;S.realInit=0;realInit();1`);
  /* L'administrateur modifie depuis son côté « Administration » */
  if(u==='pgAd')await D(p,"ui.role='admin';1");
  await D(p,`(async()=>{memAt=0;plLast=0;await memberSync();await placesPull(true);await aclLoad();quT0=0;await quLire();await feedPull(true);${u==='pgAd'?"ui.role='admin';":''}A.cpOpen({dataset:{}});return 1})()`);await at(700);
  const x=await p.innerText('#main'),bt=await D(p,"document.querySelectorAll('#main [data-a^=cpEd],#main [data-a=cpEdit],#top [data-a^=cpEd]').length"),ed=await D(p,'!!pgEd()'),ec=(await req('PATCH',`pub/${C}/events/_adm_page`,u,{json:JSON.stringify({v:{devise:'x'},at:Date.now(),by:'x'})})).s,oui=OUI.includes(u);
  t(u+' : l’application le permet ? '+oui,ed===oui,[ed,x]);t(u+' : le bouton suit',(bt>0||/Modifier/.test(x))===oui,x);t(u+' : le serveur dit pareil',(ec===200)===oui,ec);
  const e2=(await req('PATCH',`pub/${C}/events/_page`,u,{json:JSON.stringify({devise:'x',at:Date.now()})})).s;t(u+' : la page publique aussi',(e2===200)===oui,e2)}));
 }catch(e){t('le banc va jusqu’au bout',false,e.stack)}console.log(`${n-ko}/${n} la page de l’église`);process.exit(ko?1:0)})();
