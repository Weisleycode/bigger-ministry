/* Connexion lente : une lecture partie avant un enregistrement ne doit pas ramener l'ancienne valeur.
   Chaque geste se fait pendant que toutes les lectures sont en route. Lancer : LENT=1500 node firebase/tests-lent.js */
process.env.LENT=process.env.LENT||'1500';const {vraie}=require('./vraie-eglise.js'),{at}=require('./banc.js');let n=0,ko=0;const t=(k,v,x)=>{n++;if(!v){ko++;console.log('✗',k,'→',String(x===undefined?'':x).slice(0,300))}else if(process.env.TOUT)console.log('✓',k)};
(async()=>{const B=await vraie('LEN-'+Math.floor(Math.random()*9000+1000),t,{pause:4500}),{D}=B,P={};await Promise.all(['pas','res','fid'].map(async k=>P[k]=await B.ouvre(k)));
 const lire="(window.__pl=Promise.allSettled([feedPull(true),placesPull(true),gmPull(true),cpPull(true),prPull(true),admPull(),pgPull(true)]),1)";
 const geste=async(k,p,agir,lu,re)=>{try{await D(p,lire);await at(250);await agir();await at(200);const a=String(await D(p,lu));t(k+' : tout de suite',re.test(a),a);for(let i=0;i<5;i++){await at(1000);const x=String(await D(p,lu));if(!re.test(x)){t(k+' : l’ancienne valeur revient',false,x);return}}t(k+' : reste',true);await p.recharge();const z=String(await D(p,lu));t(k+' : après rechargement',re.test(z),z)}catch(e){t(k+' : arrêt',false,e.message)}};
 const {pas,res,fid}=P;
 if(process.argv[2]==='droits'){await D(fid,"ui.modal={type:'fnForm',k:'chant',l:'equipe'};render();modal();A.fnSend();1");await at(3000);
  await geste('place retirée ou donnée',pas,()=>D(pas,"plWrite({k:'accueil',u:'"+B.id('fid')+"',l:'equipe',st:'active',src:'demande',n:'Nina Costa'}).then(()=>1)"),"Object.keys(S.places||{}).filter(k=>/accueil__fid/.test(k)).length",/^1$/);
  await geste('administrateur ajouté',pas,()=>D(pas,"(()=>{const e=document.createElement('input');e.id='ad_general';e.value='Rose Martel';document.body.append(e);A.admAdd({dataset:{k:'general',d:''}});e.remove();return 1})()"),"admVal('general').join()",/Rose Martel/);
  t('administrateur ajouté : arrivé au serveur',/Rose Martel/.test(JSON.stringify(await B.req('GET','pub/'+B.C+'/events/_adm_general','OWNER'))));
  await geste('proposition de place',pas,()=>D(pas,"(async()=>{const id='pzed1';await fsReq('PATCH','org/'+chCode()+'/prop/'+id,fsDoc({u:'"+B.id('fid')+"',n:'Nina Costa',k:'media',l:'equipe',mot:'Venez',by:myUid(),at:Date.now()}));S.props=S.props||{};S.props[id]={id,k:'media'};return 1})()"),"Object.keys(S.props||{}).join()",/pzed1/);
  console.log(ko?'✗':'✓',`${n-ko}/${n} connexion lente, droits`);await B.fin();process.exit(ko?1:0)}const j=await D(fid,'addD(T(),3)');
 await Promise.all([
  (async()=>{await D(pas,`ui.modal={type:'evNew'};modal();document.getElementById('en_n').value='Veillée Zed';document.getElementById('en_d').value='${j}';document.getElementById('en_h').value='19:30';A.evSave();1`);await at(2500);
   await geste('événement modifié',pas,()=>D(pas,"A.evEdit({dataset:{id:S.progs.slice(-1)[0].id}});document.getElementById('en_h').value='20:15';A.evSave();1"),"S.progs.filter(e=>e.name==='Veillée Zed').map(e=>e.time).join()",/^20:15$/);
   await D(pas,"ui.modal={type:'newsNew'};modal();document.querySelector('#modal textarea').value='Annonce un';A.newsSave();1");await at(2500);
   await geste('annonce corrigée',pas,()=>D(pas,"A.newsEdit({dataset:{id:S.news.find(x=>x.text==='Annonce un').id}});document.querySelector('#modal textarea').value='Annonce deux';A.newsSave();1"),"S.news.map(x=>x.text).join()",/Annonce deux/)})(),
  (async()=>{await geste('dépense demandée',res,()=>D(res,"A.mdGo({dataset:{k:'chant',t:'budget'}});document.getElementById('mx_l').value='Cordes';document.getElementById('mx_m').value='24';A.mdExp({dataset:{}});1"),"dLive(dptS('chant').exp).map(x=>x.l).join()",/Cordes/)})(),
  (async()=>{await geste('demande pour servir',fid,()=>D(fid,"ui.modal={type:'fnForm',k:'chant',l:'equipe'};render();modal();A.fnSend();1"),"Object.keys(S.fnQ||{}).join()",/chant/);await geste('rappel dans l’agenda',fid,()=>D(fid,"A.calAdd({dataset:{k:T()}});document.getElementById('ca_t').value='Zed';A.calSave();1"),"S.events.map(e=>e.title).join()",/Zed/)})()]);
 console.log(ko?'✗':'✓',`${n-ko}/${n} connexion lente`);await B.fin();process.exit(ko?1:0)})();
