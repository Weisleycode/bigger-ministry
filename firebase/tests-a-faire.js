/* « À faire », la seule page : ce qui attend une réponse, ce qui n'est pas encore fait, avec une date, sans date, fait avec son jour.
   Émulateur sur 8085 : node firebase/tests-a-faire.js */
const {banc,req,at}=require('./banc.js');const Z=Date.now().toString(36),C='AFA-'+Math.floor(Math.random()*9000+1000),MP='aMp'+Z,FI='aFi'+Z;
const NM={[MP]:['Elie','Vasseur',C,1],[FI]:['Nina','Costa',C]},RO={};let ok=0,n=0;const t=(k,v,x)=>{n++;if(v)ok++;else console.log('✗',k,String(x||'').slice(0,500))};
(async()=>{const B=await banc(NM,t,{tri:1}),{D,compte}=B;await B.eglise(C,{owner:MP,min:[MP],mp:[MP]});
const fi=await compte(FI,390,844);await D(fi,`Object.assign(ME,realProf({prenom:'Nina',nom:'Costa',code:'${C}',roles:['membre']}));S.account.roles=['membre'];ui.role=ME.role;S.realInit=0;realInit();1`);
await req('PATCH',`pub/${C}/dem/${FI}/m/m1`,'OWNER',{json:JSON.stringify({en:'mis',ti:'Acheter le pain',w:'',n:'Elie',d:'',h:''}),at:Date.now(),uid:MP,st:'env'});
await D(fi,'(async()=>{prD.at=0;await prPull(true);return 1})()');
await D(fi,"const t=T();S.actions=[{id:'a1',title:'Tâche du jour',d:t,h:'18:00',rem:[],who:[]},{id:'a2',title:'Dossier de la mairie',d:addD(t,-1),h:'10:00',rem:[],who:[]},{id:'a3',title:'Un livre à trouver',d:'',h:'',rem:[],who:[]},{id:'a4',title:'Chants imprimés',d:addD(t,-1),done:true,doneAt:addD(t,-1),rem:[],who:[]}];save();A.openMod({dataset:{k:'actions'}});1");await at(500);
const box=k=>fi.evaluate(k=>{const e=[...document.querySelectorAll('#main .cubx')].find(e=>e.innerText.trim().startsWith(k));return e?e.innerText:''},k);
t('une demande attend la réponse',/Acheter le pain/.test(await box('En attente de votre réponse')));
let p=await box('Pas encore faites');t('hier, pas fait : toujours là',/Hier[\s\S]*Dossier de la mairie/.test(p),p);t('le jour prévu se lit',/prévue/.test(p),p);
let d=await box('Avec une date');t('aujourd’hui à part',/Aujourd’hui[\s\S]*Tâche du jour/.test(d)&&!/mairie/.test(d),d);
t('sans date',/Un livre à trouver/.test(await box('Sans date')));
let f=await box('Faites');t('fait hier : le jour est gardé',/Hier[\s\S]*Chants imprimés/.test(f),f);
await fi.locator('.cubx:has-text("Pas encore faites") .tkc').first().click();await at(600);f=await box('Faites');
t('coché sans quitter la page',/Aujourd’hui[\s\S]*mairie[\s\S]*Hier[\s\S]*Chants/.test(f),f);t('plus rien en retard',!(await box('Pas encore faites')));t('toujours sur la page',await D(fi,"ui.view&&ui.view.type==='en'"));
t('une tâche d’hier se reporte',await D(fi,"const a=S.actions.find(x=>x.id==='a2');a.done=false;save();render();1")&&/mairie/.test(await box('Pas encore faites')));
await fi.locator('.cubx:has-text("Pas encore faites") .tkt').first().click();await at(400);t('la toucher ouvre sa fenêtre',await D(fi,"ui.modal&&ui.modal.id==='a2'"));
await D(fi,"ui.modal=null;S.actions.find(x=>x.id==='a2').d=addD(T(),1);save();render();1");d=await box('Avec une date');t('sous sa nouvelle date',/Demain[\s\S]*mairie/.test(d),d);
t('rien ne dépasse',await fi.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
console.log(ok+' sur '+n);await B.fin();process.exit(ok===n?0:1)})().catch(e=>{console.log('✗',e);process.exit(1)});
