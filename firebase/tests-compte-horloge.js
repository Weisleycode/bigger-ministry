/* Deux téléphones dont l'un retarde, une place terminée, un nom emprunté, un espace confié, un compte supprimé : vrais écrans, avec l'émulateur (port 8085).
   Lancer : NODE_PATH=<dépendances de firebase/fonctions>/node_modules node firebase/tests-compte-horloge.js [dossier des captures] */
const RET={uCfi:90e3};
process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8085';process.env.GOOGLE_CLOUD_PROJECT='bigger-ministry';
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const F=require('./fonctions/index.js'),{db}=F;
const R=path.join(__dirname,'..'),OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const TY={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(R,p);if(!f.startsWith(R)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});if(f.endsWith('essai/app.js')){const a=fs.readFileSync(f,'utf8'),i=a.lastIndexOf('}');return r.end(a.slice(0,i)+'\nwindow.__bmDbg=c=>eval(c);\n'+a.slice(i))}fs.createReadStream(f).pipe(r)});
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const tok=u=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:u+'@x.com',firebase:{sign_in_provider:'password'}})+'.'};
const E='http://127.0.0.1:8085/',G='https://firestore.googleapis.com/';
const C='CPT-'+Math.floor(Math.random()*9000+1000),N={uCmp:['Pasteur','David','Lemoine'],uCch:['','Marc','Perrin'],uCco:['','Ruth','Garnier'],uCfi:['','Marie','Dubois'],own:['','Anne','Roche']},full=u=>N[u].slice(1).join(' ');
let n=0,bad=0;const t=(k,e,v)=>{n++;const ok=typeof e==='function'?!!e(v):JSON.stringify(e)===JSON.stringify(v);if(!ok)bad++;console.log(ok?'✓':'✗',k,ok?'':'→ '+JSON.stringify(v))};
const inc=s=>v=>String(v).includes(s),not=s=>v=>!String(v).includes(s),J=o=>({json:JSON.stringify(o),at:1});
/* Un faux service d'envoi du navigateur : l'app s'y inscrit comme au vrai */
const faux=([u,tk,C,perm])=>{localStorage.setItem('essai:bm-mem-'+C+'-'+u,'1');if(!sessionStorage.vu){sessionStorage.vu=1;localStorage.setItem('essai:bm-auth',JSON.stringify({uid:u,idToken:tk,refreshToken:'x',exp:Date.now()+3600e3,email:u+'@x.com'}))}
 let sub=null,k=0;window.__perm=perm;const mk=()=>{const ep='https://fcm.googleapis.com/fcm/send/'+u+'-'+(++k);return {endpoint:ep,toJSON:()=>({endpoint:ep,keys:{p256dh:'a',auth:'b'}}),unsubscribe:async()=>{sub=null;return true}}};window.__sub=()=>sub&&sub.endpoint;window.__perdre=()=>{sub=null};
 const reg={pushManager:{getSubscription:async()=>sub,subscribe:async o=>{window.__opt=[o.userVisibleOnly,o.applicationServerKey.length];return sub=mk()}}};
 Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{ready:Promise.resolve(reg),register:async()=>reg,getRegistration:async()=>reg,addEventListener(){} }});
 window.PushManager=window.PushManager||function(){};window.Notification=class{static get permission(){return window.__perm}static async requestPermission(){return window.__perm=window.__rep||'granted'}}};
srv.listen(0,async()=>{const U=`http://localhost:${srv.address().port}/essai/`;const br=await chromium.launch();
 try{
 await db.doc('pub/_app/events/cle').delete();await db.doc('notif/_cle').delete();
 await db.doc(`churches/${C}`).set({owner:'own',staff:['a@x.com'],staffUids:['uCmp']});for(const u in N){await db.doc(`pub/${C}/members/${u}`).set({name:full(u),at:1});await db.doc(`pub/${C}/events/join_${u}`).set(J({ok:1}));for(const k of ['push','states'])for(const d of (await db.collection(`users/${u}/${k}`).get()).docs)await d.ref.delete()}
 await db.doc(`org/${C}`).set({owner:'chef',model:'A',name:'Essai'});await db.doc(`pub/${C}/acl/aud`).set({min:['uCmp'],mr:['uCch'],mp:['uCmp'],by:'chef',at:1});
 for(const [k,u,l] of [['chant','uCch','resp'],['chant','uCco','equipe'],['comm','uCmp','resp']])await db.doc(`org/${C}/place/${k}__${u}`).set({k,u,l,st:'active',by:'chef',at:1,src:'demande',n:full(u)});await db.doc(`pub/${C}/qui/uCmp`).set({n:'Pasteur David Lemoine',r:['mp','ps'],by:'uCmp',at:1});await db.doc(`org/${C}/roles/uCmp`).set({f:['mp'],state:'active',at:1,by:'uCmp'});
 const open=async(u,w=390,h=844,perm='default')=>{const ctx=await br.newContext({bypassCSP:true,viewport:{width:w,height:h},deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris'});ctx.setDefaultTimeout(4000);
  await ctx.route(/googleapis|gstatic|open-meteo/,r=>r.abort());
  await ctx.route(/firestore\.googleapis\.com/,async r=>{const q=r.request(),H={'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*, authorization, content-type','access-control-allow-methods':'*, PATCH, DELETE'};if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H});const a=q.headers().authorization;const x=await fetch(q.url().replace(G,E),{method:q.method(),headers:{'content-type':'application/json',...(a?{authorization:a}:{})},body:q.postData()||undefined});r.fulfill({status:x.status,headers:H,body:await x.text()}).catch(()=>{})});
  await ctx.addInitScript(()=>{window.__toutOuvert=1});await ctx.addInitScript(faux,[u,tok(u),C,perm]);await ctx.addInitScript(r=>{const n=Date.now.bind(Date);Date.now=()=>n()-r},RET[u]||0);const pg=await ctx.newPage();pg.on('pageerror',e=>{bad++;console.log('✗ erreur',u,e.message)});await pg.goto(U+`?p=membre&e=${C}`);await pg.waitForTimeout(1200);
  await D(pg,`ME.real=true;ME.free=false;ME.titre=${JSON.stringify(N[u][0])};ME.prenom=${JSON.stringify(N[u][1])};ME.nom=${JSON.stringify(N[u][2])};S.account={code:'${C}',status:'validé',roles:${u==='uCmp'?"['principal']":"['membre']"}};S.churchCode='${C}';churchCfg().cultes=[{j:'Dimanche',h:'10:00',n:'Culte'}];S.dm={convs:{},msgs:{}};ui.modal=null;1`);pg.u=u;await sync(pg);return pg};
 const D=(pg,c)=>pg.evaluate(c=>window.__bmDbg(c),c);
 const sync=async pg=>{await D(pg,"memAt=0;plLast=0;Promise.all([memberSync(),placesPull(true)]).then(()=>gmPull(true)).then(()=>dmPull(true)).then(()=>prPull(true)).then(()=>feedPull(true)).then(()=>cuPull(cuNext().d,true)).then(()=>asPull(true)).then(()=>ocPull(true)).then(()=>{window.__s=1});1");await pg.waitForFunction(()=>window.__s,null,{timeout:15000});await pg.evaluate(()=>{window.__s=0});await pg.waitForTimeout(200)};
 const tap=async(pg,s)=>{await pg.locator(s).first().click();await pg.waitForTimeout(500)},msgs=async pg=>{await D(pg,"ui.modal=null;ui.view=null;A.p5msg({dataset:{}});1");await pg.waitForTimeout(300)};
 const txt=pg=>pg.locator('#main').innerText(),push=async u=>Object.fromEntries((await db.collection(`users/${u}/push`).get()).docs.map(d=>[d.id,JSON.parse(d.data().json)]));
 const shot=async(pg,k)=>{if(OUT)await pg.screenshot({path:`${OUT}/${k}.png`,fullPage:true})};
 const [mp,ch,co,fi,ow]=await Promise.all([open('uCmp'),open('uCch'),open('uCco'),open('uCfi'),open('own')]);const cid=['uCch','uCfi'].sort().join('_');
 const run=async(pg,c)=>{await D(pg,'(async()=>{try{'+c+'}catch(e){window.__er=e.message}window.__s=1})();1');await pg.waitForFunction(()=>window.__s,null,{timeout:12000});const e=await pg.evaluate(()=>{window.__s=0;const e=window.__er;window.__er='';return e});if(e){bad++;console.log('✗ erreur',pg.u,e)}};
 /* L'horloge en retard */
 await run(ch,`A.dmWith({dataset:{k:'uCfi',n:'Marie Dubois'}});await dmPost('${cid}','Bonjour Marie')`);await run(fi,`await dmPull(true);dmS().ok={'${cid}':1};await dmLoad('${cid}');ui.view={type:'dmc',cid:'${cid}'};await dmPost('${cid}','Bonjour, je réponds en retard')`);
 await run(ch,`ui.view=null;await dmPull(true)`);t('la réponse d’un téléphone en retard se signale',1,await D(ch,'dmUnread()'));await run(ch,`await dmLoad('${cid}')`);t('elle arrive, et après le message',['Bonjour Marie','Bonjour, je réponds en retard'],await D(ch,`dmS().msgs['${cid}'].map(m=>m.t)`));
 await run(ch,`await dmLoad('${cid}');await dmLoad('${cid}')`);t('jamais en double',2,await D(ch,`dmS().msgs['${cid}'].length`));
 await run(ch,"await feedPut('news','n_a',{id:'n_a',type:'info',text:'Une nouvelle',at:T(),by:'x',aud:''});await feedPull(true)");await run(fi,"await feedPut('news','n_b',{id:'n_b',type:'info',text:'Écrit par un téléphone en retard',at:T(),by:'x',aud:''})");await run(ch,'await feedPull(true)');t('même chose dans le fil de l’église',true,await D(ch,"S.news.some(n=>/en retard/.test(n.text))"));
 /* Un nom emprunté */
 await db.doc(`pub/${C}/dmi/uCco/c/${['uCco','uCfi'].sort().join('_')}`).set(J({name:'Pasteur David Lemoine',uid:'uCfi',last:'Bonjour',from:'uCfi'}));await run(co,'await dmPull(true)');t('on ne prend pas le nom du ministre principal dans un message',not('Lemoine'),await D(co,'JSON.stringify(dmS().convs)'));
 /* Une place terminée : le motif reste entre les personnes concernées */
 await run(ch,"await plWrite({k:'chant',u:'uCco',l:'equipe',st:'ended',motif:'depart',why:'Un motif très personnel.',src:'demande',n:'Ruth Garnier'});await plHist('retrait','Ruth : départ','uCco','chant')");
 for(const [pg,q,e] of [[fi,'un membre ne lit pas le motif',false],[co,'la personne le lit',true],[ch,'le responsable du service le lit',true],[mp,'le ministre principal le lit',true]]){await run(pg,'await placesPull(true)');t(q,e,/très personnel/.test(await D(pg,'JSON.stringify(S.places)')))}
 t('l’historique garde le retrait',1,(await db.collection(`org/${C}/hist`).get()).size);t('l’équipe reste visible de tous',true,await D(fi,"S.placesOn&&!!S.places['chant__uCch']"));
 /* Un direct dont le téléphone s'éteint */
 await db.doc(`pub/${C}/dir/abcdefghijklmnop1`).set({json:'{"t":"Culte","by":"David"}',at:Date.now(),uid:'uCmp',bt:Date.now(),fin:0,par:['uCmp']});await run(fi,"const d=await fsReq('GET',dirP('abcdefghijklmnop1'));dirEntre(dirFrom(d),false);await new Promise(r=>setTimeout(r,900));window.__a=!!dirC;dirC.bv=Date.now()-2e5;await dirSuit();window.__b=!!dirC");t('le direct sans nouvelles se ferme chez l’auditeur',[true,false],await fi.evaluate(()=>[window.__a,window.__b]));
 /* Le compte supprimé */
 await db.doc(`org/${C}/place/accueil__uCfi`).set({k:'accueil',u:'uCfi',l:'equipe',st:'active',by:'chef',at:1,src:'demande',n:'Marie Dubois'});
 await run(fi,`await fsReq('PATCH','pub/${C}/occ/oc1',gmF({json:'{}',at:Date.now(),uid:'uCfi',d:T(),a:'tous',who:[]}));await fsReq('PATCH','org/${C}/call/uCfi',fsDoc({u:'uCfi',n:'Marie Dubois',m:'pasteur',w:'Mon appel',st:'dit',by:'uCfi',at:Date.now()}));await placesPull(true);await gmPull(true);await fsReq('PATCH','pub/${C}/gm/s_accueil/m/g1',gmF({json:'{"t":"Dans l’équipe"}',at:Date.now(),uid:'uCfi'}))`);
 const faux2=`const f=fbPost;fbPost=async(u,b)=>/signInWithPassword/.test(u)?{localId:myUid(),email:'x@x.com',idToken:authGet().idToken,refreshToken:'x',expiresIn:'3600'}:{};1`;await D(fi,faux2);await D(ow,faux2);
 await fi.route(/bienvenue/,r=>r.abort());await run(fi,"await accDelete('essai')");
 {const reste=[];for(const col of ['m','feed','occ','call','c','members','qui','cul'])for(const d of (await db.collectionGroup(col).get()).docs)if(d.ref.path.includes(C+'/')&&(/Marie Dubois/.test(JSON.stringify(d.data()))||d.data().uid==='uCfi'||/(members|call|qui)\/uCfi$/.test(d.ref.path)))reste.push(d.ref.path);t('rien ne reste dans les messages, les équipes, le fil, l’appel, les moments occupés',[],reste)}
 {const x=(await db.doc(`org/${C}/place/accueil__uCfi`).get()).data();t('sa place est terminée, sans son nom',['ended',''],[x.st,x.n])}
 await run(ch,`delete dmS().msgs['${cid}'];await dmPull(true);await dmLoad('${cid}')`);t('l’autre garde ses propres messages, et lit « Compte supprimé »',[['Bonjour Marie'],'Compte supprimé'],await D(ch,`[dmS().msgs['${cid}'].map(m=>m.t),dmS().convs['${cid}'].name]`));
 /* Confier l'espace */
 await run(ow,"window.__m='';try{await accDelete('x')}catch(e){window.__m=e.message}");t('le créateur sait comment partir',inc('confiez-la'),await ow.evaluate(()=>window.__m));
 await run(ow,'ui.church=await churchGet();A.clConf()');await shot(ow,'confier');await ow.locator('input[name=cf_u]').first().check();await ow.locator('[data-a=clConfOk]').click();await ow.waitForTimeout(900);{const x=(await db.doc('churches/'+C).get()).data();t('l’espace est confié, et l’ancien créateur reste dans l’équipe',['uCmp',true],[x.owner,x.staffUids.includes('own')])}
 }catch(e){bad++;console.log('✗ arrêt :',e.message.slice(0,400))}
 console.log((n-bad)+' sur '+n);await br.close();srv.close();process.exit(bad?1:0)});
