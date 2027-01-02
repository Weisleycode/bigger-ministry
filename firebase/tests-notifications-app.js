/* Les notifications côté application, avec l'émulateur (port 8085) et sans rien envoyer pour de vrai :
   1. les écrans, l'accord et ce qui est rangé pour le serveur ; 2. le serveur relit ces réglages ; 3. l'avis reçu et touché dans un vrai navigateur.
   Lancer : NODE_PATH=<dépendances de firebase/fonctions>/node_modules node firebase/tests-notifications-app.js [dossier des captures] */
process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8085';process.env.GOOGLE_CLOUD_PROJECT='bigger-ministry';
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const F=require('./fonctions/index.js'),{db}=F;
const R=path.join(__dirname,'..'),OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const TY={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(R,p);if(!f.startsWith(R)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});if(f.endsWith('essai/app.js')){const a=fs.readFileSync(f,'utf8'),i=a.lastIndexOf('}');return r.end(a.slice(0,i)+'\nwindow.__bmDbg=c=>eval(c);\n'+a.slice(i))}fs.createReadStream(f).pipe(r)});
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const tok=u=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:u+'@x.com',firebase:{sign_in_provider:'password'}})+'.'};
const E='http://127.0.0.1:8085/',G='https://firestore.googleapis.com/';
const C='NOTI-'+Math.floor(Math.random()*9000+1000),N={uNsam:['','Samuel','Petit'],uNmarie:['','Marie','Dubois'],uNruth:['','Ruth','Garnier']},full=u=>N[u].filter(Boolean).join(' ');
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
 await db.doc(`churches/${C}`).set({owner:'chef',staff:[]});for(const u in N){await db.doc(`pub/${C}/members/${u}`).set({name:full(u),at:1});await db.doc(`pub/${C}/events/join_${u}`).set(J({ok:1}));for(const k of ['push','states'])for(const d of (await db.collection(`users/${u}/${k}`).get()).docs)await d.ref.delete()}
 await db.doc(`org/${C}`).set({owner:'chef',model:'A',name:'Essai'});await db.doc(`pub/${C}/acl/aud`).set({min:[],mr:[],mp:[],by:'chef',at:1});
 for(const [u,l] of [['uNsam','resp'],['uNmarie','equipe']])await db.doc(`org/${C}/place/accueil__${u}`).set({k:'accueil',u,l,st:'active',by:'chef',at:1,src:'demande',n:full(u)});
 const open=async(u,w=390,h=844,perm='default')=>{const ctx=await br.newContext({bypassCSP:true,viewport:{width:w,height:h},deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris'});ctx.setDefaultTimeout(4000);
  await ctx.route(/googleapis|gstatic|open-meteo/,r=>r.abort());
  await ctx.route(/firestore\.googleapis\.com/,async r=>{const q=r.request(),H={'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*, authorization, content-type','access-control-allow-methods':'*, PATCH, DELETE'};if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H});const a=q.headers().authorization;const x=await fetch(q.url().replace(G,E),{method:q.method(),headers:{'content-type':'application/json',...(a?{authorization:a}:{})},body:q.postData()||undefined});r.fulfill({status:x.status,headers:H,body:await x.text()}).catch(()=>{})});
  await ctx.addInitScript(()=>{window.__toutOuvert=1});await ctx.addInitScript(faux,[u,tok(u),C,perm]);const pg=await ctx.newPage();pg.on('pageerror',e=>{bad++;console.log('✗ erreur',u,e.message)});await pg.goto(U+`?p=membre&e=${C}`);await pg.waitForTimeout(1200);
  await D(pg,`ME.real=true;ME.free=false;ME.titre='';ME.prenom=${JSON.stringify(N[u][1])};ME.nom=${JSON.stringify(N[u][2])};S.account={code:'${C}',status:'validé',roles:['membre']};S.churchCode='${C}';churchCfg().cultes=[{j:'Dimanche',h:'10:00',n:'Culte'}];S.dm={convs:{},msgs:{}};ui.modal=null;1`);pg.u=u;await sync(pg);return pg};
 const D=(pg,c)=>pg.evaluate(c=>window.__bmDbg(c),c);
 const sync=async pg=>{await D(pg,"memAt=0;plLast=0;Promise.all([memberSync(),placesPull(true)]).then(()=>gmPull(true)).then(()=>dmPull(true)).then(()=>{window.__s=1});1");await pg.waitForFunction(()=>window.__s,null,{timeout:15000});await pg.evaluate(()=>{window.__s=0});await pg.waitForTimeout(200)};
 const tap=async(pg,s)=>{await pg.locator(s).first().click();await pg.waitForTimeout(500)},msgs=async pg=>{await D(pg,"ui.modal=null;ui.view=null;A.p5msg({dataset:{}});1");await pg.waitForTimeout(300)};
 const txt=pg=>pg.locator('#main').innerText(),push=async u=>Object.fromEntries((await db.collection(`users/${u}/push`).get()).docs.map(d=>[d.id,JSON.parse(d.data().json)]));
 const shot=async(pg,k)=>{if(OUT)await pg.screenshot({path:`${OUT}/${k}.png`,fullPage:true})};
 /* Avant la mise en service : rien ne se voit */
 const m=await open('uNmarie');await D(m,'ntCheck();1');await m.waitForTimeout(500);await msgs(m);t('sans la clé du serveur, aucune promesse',0,await m.locator('[data-a=n2quiet],.ntin').count());
 await D(m,"A.n2quiet();1");t('l’écran renvoie à Messages',not('Mes temps de repos'),await txt(m));
 await F.cle();await D(m,'ntCheck();1');await m.waitForTimeout(600);await msgs(m);t('l’invitation paraît dans Messages',inc('Être prévenu(e) quand on vous écrit'),await txt(m));t('et la lune en haut',1,await m.locator('#top [data-a=n2quiet]').count());await shot(m,'1-invitation');
 await m.evaluate(()=>{window.__rep='default'});await tap(m,'.ntin [data-a=ntInv]');t('la bonne page',inc('Quand me déranger'),await m.locator('#top').innerText());t('équipe : le soir par défaut',v=>/Équipe protocole\s+Le soir/.test(v),await txt(m));await shot(m,'2-avant');
 /* L'accord */
 t('accord fermé : rien n’est rangé',{},await push('uNmarie'));
 await m.evaluate(()=>{window.__rep='granted'});await tap(m,'[data-a=ntOui]');await m.waitForTimeout(1200);let P=await push('uNmarie'),ap=Object.keys(P).filter(k=>k[0]!=='_');t('accord donné : l’appareil est inscrit',1,ap.length);t('avec une adresse valable',true,F.adresseOk(P[ap[0]].sub.endpoint));t('clé du serveur au bon format',[true,65],await m.evaluate(()=>window.__opt));
 t('le carton le dit',inc('vous prévient'),await txt(m));t('réglages : nuit et culte',{tz:'Europe/Paris',calme:['22:00','07:00'],culte:[{j:0,a:'10:00',b:'12:30'}],c:{}},P._reg);await shot(m,'3-en-place');
 await tap(m,'[data-a=ntCh][data-k=s_accueil]');await shot(m,'4-choix');await tap(m,'[data-a=ntPut][data-k=toujours]');await m.fill('#nt_a','21:30');await m.locator('#nt_a').dispatchEvent('change');await tap(m,'[data-a=ntCul]');await m.waitForTimeout(1200);
 P=await push('uNmarie');t('les choix partent',{tz:'Europe/Paris',calme:['21:30','07:00'],culte:[],c:{s_accueil:'toujours'}},P._reg);
 /* Le serveur relit exactement ces réglages */
 let L=[];F._poster(async(s,c)=>{L.push({e:s.endpoint.split('/').pop(),...JSON.parse(c)})});const MIDI=Date.parse('2026-12-28T11:00:00Z');let q=0;
 const ecrit=async(p,uid,o,w=MIDI)=>{L=[];const c=`pub/${C}/${p}/m/m${++q}`;await db.doc(c).set({json:JSON.stringify(o),at:Date.now(),uid});await F.message(c,w);return L.map(x=>x.e)};
 t('équipe « tout de suite » : prévenue',['uNmarie-1'],await ecrit('gm/s_accueil','uNsam',{t:'Bonjour',n:'Samuel Petit'}));t('à 21 h 45, tout attend',[],await ecrit('gm/s_accueil','uNsam',{t:'x'},Date.parse('2026-12-28T20:45:00Z')));
 /* Ouvrir la bonne conversation */
 await sync(m);await D(m,"ntGo('s_accueil');1");await m.waitForTimeout(600);t('l’avis ouvre la conversation',inc('Bonjour'),await txt(m));
 await D(m,'ntVuAt=0;ntVu();1');await m.waitForTimeout(500);t('« j’ai tout lu » part au serveur',v=>v>Date.now()-60000,((await push('uNmarie'))._vu||{}).at);
 await D(m,"ntGo('g_inconnu');1");await m.waitForTimeout(400);t('une conversation qui n’est pas à moi : la liste',inc('Équipe protocole'),await txt(m));
 await D(m,"ntGo('resume');1");await m.waitForTimeout(300);t('le résumé ouvre la liste',inc('Équipe protocole'),await txt(m));
 await db.doc(`pub/${C}/grp/g_neuf`).set({ti:'La marche',k:'grp',cell:'',by:'uNsam',mem:['uNsam','uNmarie'],inv:[],at:Date.now()});await D(m,"ntGo('g_neuf');1");await m.waitForTimeout(3000);t('une conversation toute neuve s’ouvre dès qu’elle arrive',inc('La marche'),await m.locator('#top').innerText());
 /* Une demande refusée se tait */
 const cid='uNmarie_uNruth';await db.doc(`pub/${C}/dmi/uNmarie/c/${cid}`).set({json:JSON.stringify({name:'Ruth Garnier',uid:'uNruth',last:'x',from:'uNruth'}),at:Date.now()});await sync(m);await msgs(m);await tap(m,'[data-a=dmRef]');await m.waitForTimeout(1200);t('refusée : plus aucun avis','jamais',(await push('uNmarie'))._reg.c[cid]);t('et le serveur se tait',[],await ecrit('dm/'+cid,'uNruth',{t:'x'}));
 await D(m,`A.dmAcc({dataset:{k:'${cid}'}});1`);await m.waitForTimeout(1200);t('acceptée ensuite : les avis reviennent',['uNmarie-1'],await ecrit('dm/'+cid,'uNruth',{t:'x'}));
 /* L'adresse a changé, l'accord retiré, la déconnexion */
 await m.evaluate(()=>window.__perdre());await D(m,'ntCheck();1');await m.waitForTimeout(800);P=await push('uNmarie');t('adresse perdue : réinscrit, un seul appareil',['uNmarie-2'],Object.keys(P).filter(k=>k[0]!=='_').map(k=>P[k].sub.endpoint.split('/').pop()));
 await D(m,"A.n2quiet();1");await tap(m,'[data-a=ntOff]');await m.waitForTimeout(400);t('« Arrêter ici » : plus d’appareil',0,Object.keys(await push('uNmarie')).filter(k=>k[0]!=='_').length);t('ni d’adresse dans le navigateur',null,await m.evaluate(()=>window.__sub()));
 await tap(m,'[data-a=ntOui]');await m.waitForTimeout(900);const au=await D(m,'JSON.stringify(authGet())');await D(m,"A.clOut();1");await m.waitForTimeout(900);t('déconnexion : l’appareil est oublié',0,Object.keys(await push('uNmarie')).filter(k=>k[0]!=='_').length);t('et désinscrit',null,await m.evaluate(()=>window.__sub()));t('toujours déconnectée',null,await D(m,'authGet()'));
 const nb=async()=>Object.keys(await push('uNmarie')).filter(k=>k[0]!=='_').length;await D(m,`authSet(${au});ntCheck();1`);await m.waitForTimeout(1200);t('reconnexion : le choix de cet appareil revient seul',1,await nb());
 await D(m,"A.n2quiet();1");await tap(m,'[data-a=ntOff]');await D(m,'ntCheck();1');await m.waitForTimeout(900);t('mais « Arrêter ici » reste arrêté',0,await nb());
 const o=await open('uNsam',1366,900,'denied');await D(o,'ntCheck();1');await o.waitForTimeout(600);await msgs(o);t('avis bloqués : pas d’invitation',0,await o.locator('.ntin').count());await tap(o,'#top [data-a=n2quiet]');t('mais une explication',inc('bloqués'),await txt(o));t('responsable : tout de suite',v=>/Équipe protocole\s+Tout de suite/.test(v),await txt(o));await shot(o,'5-ordinateur');
 /* Le vrai service worker : l'avis reçu, puis touché */
 /* Le navigateur réduit de Playwright refuse les avis : il faut le complet */
 const br2=await chromium.launch({channel:'chromium'}),ctx=await br2.newContext({bypassCSP:true,permissions:['notifications'],locale:'fr-FR'});await ctx.route(/googleapis|gstatic|open-meteo/,r=>r.abort());const w=await ctx.newPage();await w.goto(U+'?p=membre&tour=0');await w.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));await w.waitForTimeout(1200);
 const cdp=await ctx.newCDPSession(w);let id='';cdp.on('ServiceWorker.workerRegistrationUpdated',e=>e.registrations.forEach(r=>{if(!r.isDeleted)id=r.registrationId}));await cdp.send('ServiceWorker.enable');await w.waitForTimeout(400);
 await w.evaluate(()=>{window.__m=[];navigator.serviceWorker.addEventListener('message',e=>window.__m.push(e.data))});
 const av=()=>w.evaluate(()=>navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(L=>L.map(x=>[x.title,x.body,x.tag,x.silent])));
 const envoi=d=>cdp.send('ServiceWorker.deliverPushMessage',{origin:new URL(U).origin,registrationId:id,data:d}).then(()=>w.waitForTimeout(500));
 await envoi(JSON.stringify({b:'Un nouveau message vous attend.',g:'a_b',k:'dm',s:0}));t('l’avis s’affiche, doux si l’app est ouverte',[['BIGGER MINISTRY','Un nouveau message vous attend.','a_b',true]],await av());
 /* Écran verrouillé avec l'application devant : la page dort, elle ne répond pas */
 await w.evaluate(()=>{window.__d=Date.now;const d=Date.now;Date.now=()=>d()+120000});await envoi(JSON.stringify({b:'Un nouveau message vous attend.',g:'v_u',k:'dm',s:0}));await w.waitForTimeout(500);t('personne ne regarde : l’avis sonne',[false],(await av()).filter(x=>x[2]==='v_u').map(x=>x[3]));await w.evaluate(()=>{Date.now=window.__d;navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(L=>L.filter(x=>x.tag==='v_u').forEach(x=>x.close()))});await w.evaluate(()=>dispatchEvent(new Event('keydown')));await w.waitForTimeout(200);
 await envoi(JSON.stringify({b:'Un nouveau message vous attend.',g:'a_b',k:'dm',s:0}));t('deux messages, un seul avis',1,(await av()).length);await envoi('n’importe quoi');t('un envoi abîmé reste poli',2,(await av()).length);
 const sw=ctx.serviceWorkers()[0];await sw.evaluate(async()=>{const x=(await self.registration.getNotifications()).find(y=>y.tag==='a_b');self.dispatchEvent(new NotificationEvent('notificationclick',{notification:x}))});await w.waitForTimeout(600);
 t('le toucher revient dans l’app ouverte',{nt:'go',g:'a_b'},(await w.evaluate(()=>window.__m)).pop());t('et l’avis s’en va',1,(await av()).length);
 await w.goto(U+'?p=membre&tour=0&nt=a_b');await w.waitForTimeout(900);t('l’adresse ne garde pas la conversation',not('nt='),w.url());
 }catch(e){bad++;console.log('✗ arrêt',e.message.slice(0,400))}
 console.log(`${n-bad} sur ${n}`);await br.close();srv.close();process.exit(bad?1:0)});
