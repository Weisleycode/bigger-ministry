/* Le même compte sur deux appareils, contre l'émulateur (port 8085) : ce qui est écrit d'un côté ne disparaît plus de l'autre.
   Lancer : node firebase/tests-deux-appareils.js */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const R=path.join(__dirname,'..'),OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const TY={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(R,p);if(!f.startsWith(R)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});if(f.endsWith('essai/app.js')){const a=fs.readFileSync(f,'utf8'),i=a.lastIndexOf('}');return r.end(a.slice(0,i)+';window.__bmDbg=c=>eval(c);'+a.slice(i))}r.end(fs.readFileSync(f))});
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),tok=(u,e)=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:e,email_verified:false,firebase:{sign_in_provider:'password'}})+'.'};
const K=Math.random().toString(36).slice(2,7).replace(/\d/g,'z'),H={'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*, authorization, content-type','access-control-allow-methods':'*, PATCH, DELETE'};
let n=0,bad=0;const t=(k,ok,v)=>{n++;if(!ok)bad++;console.log(ok?'✓':'✗',k,ok?'':'→ '+JSON.stringify(v))};
srv.listen(0,async()=>{const U=`http://localhost:${srv.address().port}/essai/`,br=await chromium.launch();const refus=[];
 const open=async(u,w=390,h=844,q='')=>{const c=await br.newContext({bypassCSP:true,viewport:{width:w,height:h},deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris'});c.setDefaultTimeout(9000);
  await c.route(/googleapis|gstatic|open-meteo/,r=>r.abort());await c.route(/identitytoolkit|securetoken/,r=>{const q=r.request();if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H});const e=(JSON.parse(q.postData()||'{}').email)||u;return r.fulfill({status:200,headers:H,body:JSON.stringify({localId:u,email:e,idToken:tok(u,e),refreshToken:'x',expiresIn:'3600',users:[{localId:u,email:e,emailVerified:false}]})})});
  await c.route(/firestore\.googleapis\.com/,async r=>{const q=r.request();if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H});const a=q.headers().authorization,x=await fetch(q.url().replace('https://firestore.googleapis.com/','http://127.0.0.1:8085/'),{method:q.method(),headers:{'content-type':'application/json',...(a?{authorization:a}:{})},body:q.postData()||undefined});if(x.status===403)refus.push(u+' '+q.method()+' '+q.url().split('documents/')[1]);await r.fulfill({status:x.status,headers:H,body:await x.text()}).catch(()=>{})});
  const p=await c.newPage();p.on('pageerror',e=>t('erreur '+u,false,e.message));await p.goto(U+q);await p.waitForSelector('.en0');return p};
 const D=(p,c)=>p.evaluate(c=>window.__bmDbg(c),c),go=async(p,s)=>{await p.locator(s).first().click();await p.waitForTimeout(400)},shot=async(p,k)=>{if(OUT)await p.screenshot({path:`${OUT}/${k}.png`})};
 const profil=async(p,o)=>{await p.fill('#lg_p',o.p);await p.fill('#lg_n',o.n);if(o.c)await p.fill('#lg_c',o.c);await p.fill('#lg_em',o.e);await p.fill('#lg_pw','essai1234');await p.check('#lg_rg');await go(p,'[data-a=loginAcc]');await p.waitForTimeout(3500)};
 const etat=async(p,x='1')=>D(p,`(async()=>{await cloudPush();return JSON.stringify(${x})})()`),attends=ms=>new Promise(r=>setTimeout(r,ms));
 try{
  const a=await open('min'+K,1280,800);
  /* 1. La réunion elle-même, cas par cas */
  const u=(b,m,t,moi=true)=>a.evaluate(([b,m,t,moi])=>window.__bmDbg(`JSON.stringify(daUnir(${b},${m},${t},${moi})) `),[JSON.stringify(b),JSON.stringify(m),JSON.stringify(t),moi]).then(x=>x===undefined?x:JSON.parse(x));
  const eq=async(n,p,v)=>{const x=await p;t(n,JSON.stringify(x)===JSON.stringify(v),x)};
  await eq('deux ajouts différents sont gardés',u({l:[{id:1}]},{l:[{id:1},{id:2}]},{l:[{id:1},{id:3}]}).then(x=>x.l.map(y=>y.id).sort()),[1,2,3]);
  await eq("ce qui est supprimé d'un côté reste supprimé",u({l:[{id:1},{id:2}]},{l:[{id:1}]},{l:[{id:1},{id:2},{id:3}]}).then(x=>x.l.map(y=>y.id)),[1,3]);
  await eq("supprimé ici mais modifié là-bas : la modification est gardée",u({l:[{id:1,n:'a'}]},{l:[]},{l:[{id:1,n:'b'}]}),{l:[{id:1,n:'b'}]});
  await eq('deux champs du même élément',u({l:[{id:1,a:1,b:1}]},{l:[{id:1,a:2,b:1}]},{l:[{id:1,a:1,b:2}]}),{l:[{id:1,a:2,b:2}]});
  await eq('une liste de noms sans repère',u({l:['A','B']},{l:['A','B','C']},{l:['B','D']}).then(x=>x.l.slice().sort()),['B','C','D']);
  await eq('la même note complétée des deux côtés garde les deux suites',u({n:'Culte.'},{n:'Culte. Prier pour Marie.'},{n:'Culte. Appeler Paul.'}).then(x=>/Marie/.test(x.n)&&/Paul/.test(x.n)),true);
  await eq("un réglage changé des deux côtés : le dernier écrit l'emporte",u({h:'9:00'},{h:'10:00'},{h:'11:00'},false),{h:'11:00'});
  await eq('un ordre changé est respecté',u({l:[{id:1},{id:2},{id:3}]},{l:[{id:3},{id:1},{id:2}]},{l:[{id:1},{id:2},{id:3},{id:4}]}).then(x=>x.l.map(y=>y.id)),[3,4,1,2]);
  await eq('sans version commune, rien ne se perd',a.evaluate(()=>window.__bmDbg("JSON.stringify(daUnir(undefined,{l:[{id:1}]},{l:[{id:2}]},true).l.map(x=>x.id).sort())")).then(JSON.parse),[1,2]);
  await eq('deux entrées de journal au même numéro sont gardées',u({l:[]},{l:[{n:1,text:'x'}]},{l:[{n:1,text:'y'}]}).then(x=>x.l.length),2);
  /* 2. Deux vrais écrans, un seul compte */
  await go(a,'[data-k=create]');await a.fill('#ec_n','Église '+K);await a.fill('#ec_v','Lille');await a.check('#ec_me');await go(a,'[data-a=entCreate]');await a.waitForSelector('[data-k=join2]');await go(a,'[data-k=join2]');await profil(a,{p:'David',n:'Lemoine',e:'min'+K+'@example.com'});
  await D(a,'ui.modal=null;modal();render();1');await etat(a);
  const b=await open('min'+K);await go(b,'[data-k=signin]').catch(async()=>{await D(b,"A.entGo({dataset:{k:'signin'}});1")});await b.fill('#si_em','min'+K+'@example.com');await b.fill('#si_pw','essai1234');await go(b,'[data-a=entSignin]');await b.waitForTimeout(4000);await D(b,'ui.modal=null;modal();render();1');
  t('le téléphone ouvre le même espace',await D(b,'!!(ME&&ME.real)&&cloud.state')==='ok',await D(b,'cloud.state+cloud.err'));
  const tit="S.actions.map(x=>x.title).sort()",aj=(p,x)=>D(p,`S.actions.push({id:uid(),title:'${x}',d:T()});save();1`);
  await aj(a,'De l ordinateur');await etat(a);await aj(b,'Du telephone');const vb=await etat(b,tit);t('le téléphone garde les deux tâches',/ordinateur/.test(vb)&&/telephone/.test(vb),vb);
  await D(a,'daVoir();1');await attends(1500);const va=await D(a,`JSON.stringify(${tit})`);t("l'ordinateur reçoit celle du téléphone",/ordinateur/.test(va)&&/telephone/.test(va),va);
  await Promise.all([1,2,3,4].flatMap(i=>[a,b].map((p,j)=>(async()=>{await aj(p,'Vite '+i+'-'+j);await etat(p)})())));await etat(a);await etat(b);const f1=await etat(a,tit),f2=await etat(b,tit);t('huit écritures en même temps : aucune perdue',(f2.match(/Vite/g)||[]).length===8&&f1===f2,[f1,f2]);
  /* 3. Hors connexion, puis retour */
  await b.context().setOffline(true);await b.context().unrouteAll();await b.context().route(/googleapis|open-meteo/,r=>r.abort());await aj(b,'Ecrit sans reseau');await etat(b);t("hors connexion, l'application le sait",await D(b,'cloud.state')==='err');await aj(a,'Pendant ce temps');await etat(a);
  const s3=JSON.parse(await D(b,`(flush(),JSON.stringify({ls:Object.fromEntries(Object.entries(localStorage))}))`));
  const c=await open('min'+K);await c.evaluate(o=>{localStorage.clear();Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v))},s3.ls);await c.goto(U);await c.waitForTimeout(4000);const v3=await etat(c,tit);t('au retour du réseau, après fermeture, tout est réuni',/sans reseau/.test(v3)&&/Pendant ce temps/.test(v3)&&/Vite 4-1/.test(v3),v3);
  /* 4. Une suppression ne revient pas ; un texte en cours n'est pas dérangé */
  await D(c,"S.actions=S.actions.filter(x=>!/Vite/.test(x.title));save();1");await etat(c);await D(a,"ui.modal=null;modal();daVoir();1");await attends(1500);t('une suppression passe sur les autres appareils',!/Vite/.test(await etat(a,tit)));
  await D(a,"document.body.insertAdjacentHTML('beforeend','<textarea id=zz></textarea>');document.getElementById('zz').focus();1");await aj(c,'Pendant la frappe');await etat(c);await aj(a,'Moi aussi');await etat(a);const o1=await D(a,`JSON.stringify(${tit})`);const o2=await etat(c,tit);t("pendant qu'on écrit, l'écran ne bouge pas mais rien n'est perdu",!/la frappe/.test(o1)&&/la frappe/.test(o2)&&/Moi aussi/.test(o2),[o1,o2]);
  await D(a,"document.getElementById('zz').remove();daVoir();1");await attends(1500);t("dès qu'on a fini, le reste arrive",/la frappe/.test(await D(a,`JSON.stringify(${tit})`)));
  /* 5. Deux onglets du même navigateur */
  const a2=await a.context().newPage();await a2.goto(U);await a2.waitForTimeout(3500);await aj(a,'Onglet un');await etat(a);await aj(a2,'Onglet deux');await a2.waitForTimeout(400);await a2.close();await a.reload();await a.waitForTimeout(4000);const v5=await etat(a,tit);t('deux onglets : rien ne se perd',/Onglet un/.test(v5)&&/Onglet deux/.test(v5),v5);
  t('plus rien à envoyer : le calme revient',await D(a,"(async()=>{const x=daBase().ut;await cloudPull();await cloudPull();return daBase().ut===x})()"));
  console.log('refus du serveur :',[...new Set(refus)].join(' ; ')||'aucun');
 }catch(e){bad++;console.log('✗ arrêt',e.message.slice(0,400))}
 console.log(`${n-bad} sur ${n}`);await br.close();srv.close();process.exit(bad?1:0)});
