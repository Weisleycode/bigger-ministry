/* Toucher un avis ouvre la chose elle-même : culte à conduire, mission, service, demande de prière, réponse reçue ; application ouverte, puis fermée.
   Une église inventée, l'émulateur (port 8085). Lancer : node firebase/tests-avis.js [dossier de captures] */
const {banc,req,at}=require('./banc.js');const OUT=process.argv[2]||'';if(OUT)require('fs').mkdirSync(OUT,{recursive:true});let n=0,ko=0;const t=(k,v,x)=>{n++;if(!v)ko++;console.log(v?'✓':'✗',k,v?'':'→ '+String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700).replace(/\n/g,' / '))};
const Z=Date.now().toString(36),C='AVI-'+Math.floor(Math.random()*9000+1000),MP='avMp'+Z,FI='avFi'+Z,NM={[MP]:['Elie','Vasseur',C,1],[FI]:['Nina','Costa',C]},RO={[MP]:['principal'],[FI]:['membre']};
(async()=>{const B=await banc(NM,t,{tri:1});try{const {D,compte}=B;await B.eglise(C,{owner:MP,min:[MP],mp:[MP]});await req('PATCH',`pub/${C}/qui/${MP}`,'OWNER',{n:'Pasteur Elie Vasseur',r:['mp','ps'],by:'x',at:1});
 const moi=(p,u)=>D(p,`Object.assign(ME,realProf({prenom:'${NM[u][0]}',nom:'${NM[u][1]}',code:'${C}',roles:${JSON.stringify(RO[u])}}));S.account={code:'${C}',status:'validé',roles:${JSON.stringify(RO[u])}};S.churchCode='${C}';ui.role=ME.role;S.realInit=0;realInit();S.profile.eglise='Eglise Essai';1`),lire=p=>D(p,"(async()=>{memAt=0;plLast=0;await memberSync();await placesPull(true);await aclLoad();quT0=0;await quLire();await prPull(true);await mdPull(1);ui.modal=null;modal();ui.view=null;ui.tab='jour';ui.stack=[];render();return 1})()");
 const [mp,fi]=await Promise.all([MP,FI].map(async u=>{const p=await compte(u,390,844);await moi(p,u);await lire(p);return p}));
 const vu=p=>p.evaluate(()=>[document.getElementById('top').innerText,document.getElementById('main').innerText.slice(0,900),document.getElementById('modal').innerText].join('\n~\n')),shot=async(p,k)=>{if(OUT)await p.screenshot({path:OUT+'/'+k+'.png'})};
 const attend=async(p,re)=>{let y='';for(let i=0;i<40;i++){y=await vu(p);if(re.test(y))return [1,y];await at(200)}return [0,y]};
 const ouvert=async(p,g)=>{await D(p,`prD.at=0;mdS.at=0;prD.en=(prD.en||[]).filter(()=>0);ui.modal=null;modal();ui.view=null;ui.tab='jour';ui.stack=[];render();ntGo('${g}');1`)};
 /* L'application fermée : elle s'ouvre par l'avis, et le compte met un moment à revenir */
 const ferme=async(p,u,g)=>{const a=p.url().split('?')[0];await p.goto(a+`?p=membre&e=${C}&tour=0&nt=${g}`);await p.waitForFunction(()=>window.__bmDbg);await at(700);await moi(p,u);await D(p,'aclLoad().then(()=>1)')};
 const essai=async(nom,p,u,g,re,k)=>{await ouvert(p,g);let r=await attend(p,re);t(nom+', application ouverte',r[0],r[1]);await at(300);await shot(p,k);await ferme(p,u,g);r=await attend(p,re);t(nom+', application fermée',r[0],r[1])};
 const dem=(u,id,j,o={})=>req('PATCH',`pub/${C}/dem/${u}/m/${id}`,'OWNER',{json:JSON.stringify(j),at:Date.now(),uid:u===MP?FI:MP,st:'env',...o});
 /* Une confidence déjà répondue reste dans la liste : elle ne doit pas détourner */
 await dem(FI,'pr0',{t:'priere',w:'Un vieux sujet',n:'Elie',ct:'aucun'},{st:'prie',at:Date.now()-9e8,rat:1});
 const d=await D(mp,'addD(nextSunday(),21)');await D(mp,`A.modPlan({dataset:{k:'${d.slice(0,7)}'}});moPose('${d}','Nina Costa','${FI}');render();1`);await mp.click('#main [data-a=moEnv]');await at(1500);
 await essai('conduire le culte : la demande, prête à répondre',fi,FI,'demandes',/~[^~]*conduire[^~]*~\n[^~]*Elie Vasseur[\s\S]*(Oui|J’accepte)/i,'1-culte');
 await dem(FI,'mi1',{en:'mis',ti:'Acheter le pain',w:'Pour samedi',n:'Elie',d:'',h:''});await essai('une mission : sa fenêtre',fi,FI,'demandes',/~\n[^~]*Acheter le pain[^~]*Je m’en occupe[^~]*$/,'2-mission');
 await dem(FI,'sv1',{sv:1,n:'Elie',pl:'p1',pn:'Accueil',po:'À la porte',d:await D(mp,'addD(nextSunday(),7)'),h1:'10:00',h2:'12:00',wn:'Nina Costa'});await essai('un service : sa fenêtre',fi,FI,'demandes',/~\n[^~]*À la porte[^~]*Accepter[^~]*$/,'3-service');
  await essai('le rappel d’une demande précise, même plus ancienne',fi,FI,'demandes:mi1',/~\n[^~]*Acheter le pain[^~]*Je m’en occupe[^~]*$/,'3-rappel');
 await dem(FI,'pr1',{t:'parler',w:'Puis-je vous parler de mon travail ?',n:'Elie',ct:'message'});await essai('une demande privée : la demande',fi,FI,'demandes',/mon travail[\s\S]*Lui écrire/,'4-privee');
 /* Un téléphone tout neuf : la demande arrive avant la liste des ministres, et ne se perd pas */
 t('la liste des ministres pas encore lue : les demandes arrivent quand même',await D(fi,'(async()=>{const q=S.qui;delete S.qui;prD.en=[];await avLire(()=>prD,()=>prPull(true));const n=envL().length;S.qui=q;return n})()')>=2);
 /* Le rappel « votre réponse est attendue » parle du culte, même si autre chose attend */
 await essai('le rappel du culte : la demande du culte',fi,FI,'moderation',/~\n[^~]*Elie Vasseur[^~]*(Oui|J’accepte)[^~]*$/i,'5-rappel');
 await D(fi,`mdRep('${d}','oui').then(()=>1)`);await at(600);
 await essai('chez qui a choisi : la réponse, au bon mois',mp,MP,'moderep',/Nina Costa\na dit oui/,'6-reponse');t('et la ligne est montrée',await mp.locator('#main .molg.monv',{hasText:'Nina Costa'}).count()===1);
 /* Tout a reçu une réponse : le culte accepté s'ouvre, jamais une page vide */
 for(const id of ['mi1','sv1','pr1'])await req('DELETE',`pub/${C}/dem/${FI}/m/${id}`,'OWNER');
 await ouvert(fi,'demandes');let r=await attend(fi,/Vous conduisez|déroulé/i);t('demande déjà répondue : le culte que je conduis',r[0]&&!/Rien n’attend/.test(r[1]),r[1]);await shot(fi,'7-deja');
 /* Rien du tout : l'Accueil, et c'est dit */
 await ouvert(mp,'demandes');await at(1800);t('rien à répondre : l’Accueil, pas une page vide',await D(mp,'!ui.view&&ui.tab==="jour"'),await vu(mp));
 /* La personne est partie ailleurs pendant la lecture : on ne la dérange pas */
 await dem(FI,'mi2',{en:'mis',ti:'Ranger la salle',w:'',n:'Elie',d:'',h:''});await ouvert(fi,'demandes');await D(fi,"ui.view={type:'cal'};render();1");await at(2500);t('partie ailleurs : rien ne s’ouvre par-dessus',await D(fi,"!ui.modal&&ui.view.type==='cal'"));
 }catch(e){t('arrêt',false,e.stack)}finally{await B.fin()}console.log(`${n-ko} sur ${n}`);process.exit(ko?1:0)})();
