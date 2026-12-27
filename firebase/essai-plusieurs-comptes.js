// Plusieurs personnes simulées, chacune dans sa propre fenêtre, contre l'émulateur (port 8085).
// Usage : node firebase/essai-plusieurs-comptes.js [dossier des captures]
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const R=path.join(__dirname,'..'),OUT=process.argv[2]||'';
const T={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(R,p);if(!f.startsWith(R)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});if(f.endsWith('essai/app.js')){const a=fs.readFileSync(f,'utf8'),i=a.lastIndexOf('}');return r.end(a.slice(0,i)+'\nwindow.__bmDbg=c=>eval(c);\n'+a.slice(i))}fs.createReadStream(f).pipe(r)});
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const tok=u=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:u+'@x.com',email_verified:false,firebase:{sign_in_provider:'password'}})+'.'};
const E='http://127.0.0.1:8085/v1/projects/bigger-ministry/databases/(default)/documents/',G='https://firestore.googleapis.com/v1/projects/bigger-ministry/databases/(default)/documents/';
const V=v=>Array.isArray(v)?{arrayValue:{values:v.map(V)}}:typeof v==='number'?{integerValue:String(v)}:{stringValue:String(v)};
const put=(p,o)=>fetch(E+p,{method:'PATCH',headers:{'content-type':'application/json',authorization:'Bearer owner'},body:JSON.stringify({fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V(v)]))})});
const C='REEL-'+Math.floor(Math.random()*9000+1000);
const N={uMp:['Pasteur','David','Lemoine'],uSam:['','Samuel','Petit'],uMarie:['','Marie','Dubois'],uRuth:['','Ruth','Garnier'],uJoel:['','Joël','Martin']};
const full=u=>N[u].slice(0,2).filter(Boolean).join(' '); // le nom inscrit dans l'église
let n=0,bad=0;const t=(k,e,v)=>{n++;const ok=typeof e==='function'?e(v):JSON.stringify(e)===JSON.stringify(v);if(!ok)bad++;console.log(ok?'✓':'✗',k,ok?'':'→ '+JSON.stringify(v))};
srv.listen(0,async()=>{
 await put(`churches/${C}`,{owner:'uMp',staff:[]});for(const u in N){await put(`pub/${C}/members/${u}`,{name:full(u),at:1});await put(`pub/${C}/events/join_${u}`,{json:'{"ok":1}',at:1})}
 await put(`org/${C}`,{owner:'uMp',model:'A',name:'Essai'});await put(`org/${C}/roles/uMp`,{f:['mp'],state:'active',at:1,by:'uMp'});
 await put(`pub/${C}/acl/aud`,{min:['uMp'],mr:['uSam'],mp:['uMp'],by:'uMp',at:1});
 const pl=(u,l,st='active')=>put(`org/${C}/place/accueil__${u}`,{k:'accueil',u,l,st,by:'uMp',at:1,src:'demande',n:full(u)});await pl('uSam','resp');await pl('uMarie','equipe');
 const b=await chromium.launch();
 const open=async(u,roles,w=390,h=844)=>{const ctx=await b.newContext({bypassCSP:true,viewport:{width:w,height:h},deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris'});
  await ctx.route(/googleapis|gstatic/,r=>r.abort());
  await ctx.route(/firestore\.googleapis\.com/,async r=>{const q=r.request();const H={'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*, authorization, content-type','access-control-allow-methods':'*, PATCH, DELETE'};if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H});const x=await fetch(q.url().replace(G,E).replace(G.slice(0,-1),E.slice(0,-1)),{method:q.method(),headers:{'content-type':'application/json',authorization:q.headers().authorization||''},body:['GET','HEAD'].includes(q.method())?undefined:q.postData()||undefined});await r.fulfill({status:x.status,body:await x.text(),headers:H})});
  await ctx.addInitScript(([u,t,C])=>{localStorage.setItem('essai:bm-mem-'+C+'-'+u,'1');localStorage.setItem('essai:bm-auth',JSON.stringify({uid:u,idToken:t,refreshToken:'x',exp:Date.now()+3600e3,email:u+'@x.com'}))},[u,tok(u),C]);ctx.setDefaultTimeout(4000);
  const pg=await ctx.newPage();pg.on('pageerror',e=>{bad++;console.log('✗ erreur',u,e.message)});await pg.goto(`http://127.0.0.1:${srv.address().port}/essai/?p=membre&e=${C}`);await pg.waitForTimeout(1200);
  await pg.evaluate(([C,roles,nm])=>window.__bmDbg(`ME.real=true;ME.free=false;ME.titre=${JSON.stringify(nm[0])};ME.prenom=${JSON.stringify(nm[1])};ME.nom=${JSON.stringify(nm[2])};S.account={code:'${C}',status:'validé',roles:${JSON.stringify(roles)}};S.churchCode='${C}';ui.modal=null;1`),[C,roles,N[u]]);
  pg.u=u;await sync(pg);return pg};
 const D=(pg,c)=>pg.evaluate(c=>window.__bmDbg(c),c);
 const sync=async pg=>{await D(pg,"memAt=0;plLast=0;Promise.all([memberSync(),placesPull(true)]).then(()=>gmPull(true)).then(()=>cpPull(true)).then(()=>{window.__s=1});1");await pg.waitForFunction(()=>window.__s,null,{timeout:15000});await pg.evaluate(()=>{window.__s=0});await pg.waitForTimeout(250)};
 const tap=async(pg,s)=>{await pg.locator(s).first().click({timeout:4000});await pg.waitForTimeout(500)};
 const txt=pg=>pg.locator('#main').innerText();
 const msgs=async pg=>{await D(pg,"ui.modal=null;ui.view=null;A.p5msg?A.p5msg({dataset:{}}):A.dm();1");await sync(pg)};
 const shot=async(pg,k)=>{if(OUT){await pg.waitForTimeout(300);await pg.screenshot({path:`${OUT}/${k}.png`})}};
 const inc=s=>v=>String(v).includes(s),not=s=>v=>!String(v).includes(s);
 const sam=await open('uSam',['resp']),marie=await open('uMarie',['membre']),ruth=await open('uRuth',['membre']),mp=await open('uMp',['principal']);
 // Équipe
 await msgs(sam);t('Samuel voit son équipe',inc('Équipe protocole'),await txt(sam));t('aucune conversation d’exemple',not('Conversations d’exemple'),await txt(sam));
 await tap(sam,'.n2cv:has-text("Équipe protocole")');await sam.fill('#n2_t','Qui peut venir à 9 h dimanche ?');await tap(sam,'[data-a=n2send]');t('Samuel voit son message',inc('Qui peut venir à 9 h'),await txt(sam));
 await msgs(marie);t('Marie voit le dernier message',inc('Samuel Petit : Qui peut venir'),await txt(marie));await shot(marie,'1-liste-telephone');
 await tap(marie,'.n2cv:has-text("Équipe protocole")');await marie.fill('#n2_t','Je serai là.');await marie.press('#n2_t','Enter');await marie.waitForTimeout(500);
 await sync(sam);t('Samuel reçoit la réponse',inc('Je serai là.'),await txt(sam));t('avec le nom de Marie',inc('Marie Dubois'),await txt(sam));
 await tap(sam,'[data-a=n2mo]');await sam.fill('#n2m_t','Préparer dimanche');await sam.fill('#n2m_h','09:00');await sam.fill('#n2m_s','Hall');await tap(sam,'[data-a=n2moOk]');
 await tap(sam,'[data-a=n2pin]');await sam.fill('#n2p_t','Tenue sombre, arrivée à 9 h');await tap(sam,'[data-a=n2pinOk]');
 await marie.fill('#n2_t','Je suis en train d’écr');await sync(marie);t('ce que Marie écrit n’est pas perdu','Je suis en train d’écr',await marie.inputValue('#n2_t'));await marie.fill('#n2_t','');
 t('Marie voit le moment',inc('Préparer dimanche'),await txt(marie));t('Marie voit la consigne',inc('Tenue sombre'),await txt(marie));
 await tap(marie,'[data-a=n2rsvp][data-k=oui]');await shot(marie,'2-equipe-telephone');t('le moment entre dans son agenda',1,await D(marie,"dsAgenda(T(),addD(T(),1)).filter(x=>x.src==='n2m').length"));
 await sync(sam);t('Samuel voit qui vient',inc('Viennent : Marie Dubois'),await txt(sam));
 // La consigne d'une équipe attend à l'Accueil tant qu'elle n'est pas lue
 const home=async pg=>{await D(pg,"ui.modal=null;ui.view=null;ui.tab='jour';render();1");await sync(pg)};await home(marie);t('rien de nouveau à l’Accueil de Marie',not('Tenue sombre'),await txt(marie));
 await marie.waitForTimeout(50);await tap(sam,'[data-a=n2pin]');await sam.fill('#n2p_t','Répétition avancée à 17 h');await tap(sam,'[data-a=n2pinOk]');await home(marie);t('la consigne arrive à l’Accueil',inc('Protocole : Répétition avancée à 17 h'),await txt(marie));t('sans doublon « Un message pour vous »',not('Un message pour vous'),await txt(marie));
 await home(sam);t('pas chez celui qui l’a écrite',not('Répétition avancée'),await txt(sam));await tap(marie,'#dsToday .dsl:has-text("Répétition avancée")');t('elle ouvre la conversation',inc('Répétition avancée à 17 h'),await txt(marie));await home(marie);t('une fois lue, elle disparaît',not('Répétition avancée'),await txt(marie));
 await msgs(ruth);t('Ruth ne voit pas l’équipe',not('Équipe protocole'),await txt(ruth));await msgs(mp);t('le ministre principal non plus',not('Équipe protocole'),await txt(mp));t('il voit celle des ministres',inc('Ministres de l’église'),await txt(mp));
 // Groupe
 await msgs(marie);await tap(marie,'[data-a=n2grp]');await marie.fill('#n2g_t','La marche du samedi');t('on peut inviter depuis ses contacts',1,await marie.locator('[data-a=gmShare]').count());await marie.locator('#gmP label:has-text("Ruth")').click();await shot(marie,'3-creer-un-groupe');await tap(marie,'[data-a=n2grpOk]');await marie.waitForTimeout(500);
 await marie.fill('#n2_t','Samedi 10 h, qui vient ?');await tap(marie,'[data-a=n2send]');
 await sync(ruth);t('Ruth est invitée',inc('vous invite dans ce groupe'),await txt(ruth));t('sans lire les messages',not('Samedi 10 h'),await txt(ruth));await shot(ruth,'4-invitation');
 await tap(ruth,'[data-a=gmYes]');await ruth.waitForTimeout(700);t('Ruth est entrée',inc('Samedi 10 h, qui vient'),await txt(ruth));await sync(marie);
 // Répondre, réagir, appeler, choisir
 await tap(ruth,'.n2bb:has-text("Samedi 10 h")');await tap(ruth,'[data-a=gmRx][data-k="Amen"]');await tap(ruth,'.n2bb:has-text("Samedi 10 h")');await tap(ruth,'[data-a=gmReply]');await ruth.fill('#n2_t','Moi !');await tap(ruth,'[data-a=n2send]');
 await sync(marie);t('Marie voit la réaction',v=>/Amen\s+Ruth/.test(v),await marie.locator('.n2rx').innerText());t('et la réponse citée',v=>/^Vous\s*Samedi 10 h/.test(v)&&/Moi\s!/.test(v),await marie.locator('.n2bb:has(q)').innerText());
 await tap(marie,'[data-a=gmPo]');await marie.fill('#gp_q','On marche où ?');await marie.fill('#gp_1','Au parc');await marie.fill('#gp_2','Au bord de l’eau');await tap(marie,'[data-a=gmPoOk]');await sync(ruth);await tap(ruth,'.n2po button:has-text("parc")');await tap(ruth,'.n2po button:has-text("bord")');
 await sync(marie);t('le choix de Ruth, le dernier seulement',v=>/bord de l’eau\s+Ruth/.test(v)&&!/parc\s+Ruth/.test(v),await marie.locator('.n2po').innerText());await shot(marie,'5b-groupe');
 await home(ruth);await marie.locator('#n2_t').pressSequentially('Merci @ru');await tap(marie,'[data-a=gmAtOk]');await tap(marie,'[data-a=n2send]');await home(ruth);t('appelée, Ruth le voit à l’Accueil',inc('vous appelle'),await txt(ruth));await tap(ruth,'#dsToday .dsl:has-text("vous appelle")');t('elle arrive dans le groupe',inc('Merci @Ruth'),await txt(ruth));
 await tap(marie,'[data-a=gmWho]');await marie.fill('#gm_ti','La marche du matin');await tap(marie,'[data-a=gmTi]');await marie.waitForTimeout(400);await sync(ruth);t('le nouveau nom arrive',inc('La marche du matin'),await ruth.locator('#top').innerText());await tap(marie,'[data-a=gmWho]');await marie.fill('#gm_ti','La marche du samedi');await tap(marie,'[data-a=gmTi]');await marie.waitForTimeout(400);
 await tap(marie,'[data-a=gmWho]');t('liste des personnes',inc('Ruth'),await marie.locator('#modal').innerText());await shot(marie,'5-personnes');await tap(marie,'[data-a=gmOut]');await D(marie,"ui.modal=null;render();1");
 await msgs(ruth);t('retirée, Ruth n’a plus le groupe',not('La marche du samedi'),await txt(ruth));
 // Cellule
 await D(sam,`S.cells=[{id:'ceX',name:'Cellule Nord',resp:'${full('uSam')}',respUid:'uSam',status:'active',dow:3,heure:'19:30',membres:['${full('uSam')}','${full('uRuth')}']}];1`);await sync(sam);
 await D(ruth,`S.cells=[{id:'ceX',name:'Cellule Nord',resp:'${full('uSam')}',respUid:'uSam',byUid:'uSam',_sh:1,status:'active',dow:3,heure:'19:30',membres:['${full('uSam')}','${full('uRuth')}']}];1`);await msgs(ruth);t('la conversation de cellule s’ouvre seule',inc('Cellule Nord'),await txt(ruth));
 await D(sam,`S.cells[0].membres=['${full('uSam')}'];1`);await sync(sam);await msgs(ruth);t('sortie de la cellule, elle se ferme',not('Cellule Nord'),await txt(ruth));
 // Une place terminée ferme la conversation
 await pl('uMarie','equipe','ended');await msgs(marie);t('place terminée : plus d’équipe',not('Équipe protocole'),await txt(marie));await pl('uMarie','equipe');
 // Communauté
 const com=async pg=>{await D(pg,"ui.modal=null;ui.view={type:'eglise'};ui.cpt='e';render();1");await sync(pg)};
 await com(marie);t('pas de publications d’exemple',not('Sœur Ruth'),await txt(marie));await tap(marie,'[data-a=cpNew]');await marie.fill('#cp_x','Mon fils a retrouvé du travail. Merci Seigneur !');
 await D(marie,"{const c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d');for(let i=0;i<400;i++){x.fillStyle=`hsl(${i*7},60%,60%)`;x.fillRect((i%25)*64,Math.floor(i/25)*64,64,64)}ui.cpd.phu=c.toDataURL('image/jpeg',.9);ui.cpd.ph='cpiX'}1");await tap(marie,'[data-a=cpSend]');await marie.waitForTimeout(900);
 await com(ruth);t('Ruth voit la publication',inc('Mon fils a retrouvé du travail'),await txt(ruth));await ruth.waitForTimeout(900);t('et la photo',true,await ruth.evaluate(()=>{const i=document.querySelector('img[data-img^="cps-"]');return !!i&&i.naturalWidth>0}));await shot(ruth,'6-communaute-telephone');
 await tap(ruth,'.n2hero,.n2rd');await tap(ruth,'#modal [data-a=cpWord]');await ruth.fill('#cpw_x','Gloire à Dieu, quelle joie !');await tap(ruth,'[data-a=cpWordSave]');await ruth.waitForTimeout(500);
 await com(marie);await tap(marie,'.n2hero,.n2rd');t('Marie lit le mot de Ruth',inc('quelle joie'),await marie.locator('#modal').innerText());await shot(marie,'7-lecture');t('Marie peut retirer sa publication',1,await marie.locator('#modal [data-a=cpDel]').count());
 await com(ruth);t('Ruth ne peut ni retirer ni masquer',0,await ruth.locator('[data-a=cpDel],[data-a=cpHide]').count());
 // Prière, relecture, réponse
 await com(mp);await D(mp,"A.cpMode({dataset:{k:'relu'}});1");await mp.waitForTimeout(600);
 await com(ruth);await D(ruth,"A.cpNew({dataset:{k:'prie'}});1");await ruth.fill('#cp_x','Priez pour mon entretien de mardi.');await tap(ruth,'[data-a=cpSend]');await ruth.waitForTimeout(600);t('Ruth voit « en attente »',inc('En attente de relecture'),await txt(ruth));
 await com(marie);t('Marie ne la voit pas encore',not('entretien de mardi'),await txt(marie));await com(mp);t('le ministre principal la relit',inc('À relire'),await txt(mp));await tap(mp,'[data-a=cpOk]');await mp.waitForTimeout(500);
 await com(marie);t('publiée, Marie la voit',inc('entretien de mardi'),await txt(marie));await tap(marie,'[data-a=cpReact][data-k=pray]');
 await com(mp);await D(mp,"A.cpMode({dataset:{k:'ouvert'}});1");await mp.waitForTimeout(500);await com(ruth);await D(ruth,"A.cpAns({dataset:{id:S.cposts.find(x=>x.t==='prie').id}});1");await ruth.fill('#cpa_x','J’ai le poste !');await tap(ruth,'[data-a=cpAnsSave]');await ruth.waitForTimeout(500);
 await com(marie);t('Marie voit la réponse',inc('J’ai le poste'),await txt(marie));t('sa prière est gardée',true,await D(marie,"!!cpMine(S.cposts.find(x=>x.ans)).pray"));
 // Masquer, rétablir
 await com(mp);await D(mp,"A.cpHide({dataset:{id:S.cposts.find(x=>x.ans).id}});1");await mp.waitForTimeout(700);await com(marie);t('masquée, Marie ne la voit plus',not('J’ai le poste'),await txt(marie));await com(ruth);t('son autrice sait qu’elle est masquée',v=>/masqué par la veille/i.test(v),await txt(ruth));
 // Entraide : le mot part en message privé
 await D(marie,"A.cpNew({dataset:{k:'aide'}});1");await marie.fill('#cp_x','Trois places dans ma voiture dimanche.');await tap(marie,'[data-a=cpSend]');await marie.waitForTimeout(600);
 await com(ruth);await tap(ruth,'[data-a=cpWord][data-k=priv]');await ruth.fill('#cpw_x','Une place pour moi ?');await tap(ruth,'[data-a=cpWordSave]');await ruth.waitForTimeout(900);await D(marie,"dmPull(true);1");await marie.waitForTimeout(800);await msgs(marie);t('Marie reçoit une demande de contact',inc('Ruth Garnier souhaite vous écrire'),await txt(marie));
 // Ordinateur
 const pc=await open('uSam',['resp'],1440,900);await msgs(pc);await tap(pc,'.n2cv:has-text("Équipe protocole")');await shot(pc,'8-messages-ordinateur');t('ordinateur : liste et conversation',inc('Je serai là.'),await txt(pc));await com(pc);await shot(pc,'9-communaute-ordinateur');t('ordinateur : la publication',inc('Mon fils a retrouvé'),await txt(pc));
 // Places, la suite : demander depuis la page du service, partir soi-même, date passée
 const fsync=async pg=>{await D(pg,"ui.modal=null;ui.view=null;ui.tab='jour';cloud.feedAt=0;Promise.resolve(svcShare()).then(()=>faccShare()).then(()=>new Promise(r=>setTimeout(r,400))).then(()=>feedPull(true)).then(()=>{plLast=0;return placesPull(true)}).then(()=>{render();window.__f=1});1");await pg.waitForFunction(()=>window.__f,null,{timeout:15000});await pg.evaluate(()=>{window.__f=0});await pg.waitForTimeout(300)};
 const serv=async(pg,k)=>{await D(pg,`ui.modal=null;A.svOpen({dataset:{k:'${k}'}});1`);await pg.waitForTimeout(200)};const plS=async u=>{const j=await (await fetch(E+`org/${C}/place/accueil__${u}`,{headers:{authorization:'Bearer owner'}})).json();return j.fields?[j.fields.st.stringValue,(j.fields.why||{}).stringValue||'']:['']};
 const asks=pg=>D(pg,"fnReqs().filter(r=>canAcc(r.k,r.l)).map(r=>r.n+' '+r.l).join()");
 await fsync(sam);await serv(ruth,'accueil');t('Ruth voit qui est responsable',inc('Samuel'),await txt(ruth));await tap(ruth,'[data-a=svAsk]');await ruth.fill('#fn_w','J’aime accueillir.');await tap(ruth,'[data-a=fnSend]');t('sa demande est envoyée',inc('Demande envoyée'),await txt(ruth));t('rien ne s’ouvre avant l’accord','',(await plS('uRuth'))[0]);
 await fsync(ruth);await fsync(sam);t('Samuel reçoit la demande','Ruth equipe',await asks(sam));await D(sam,"fnDecide('uRuth','accueil','equipe','Ruth Garnier','ok');1");await sam.waitForTimeout(500);t('sa place est ouverte','active',(await plS('uRuth'))[0]);
 await fsync(sam);await fsync(ruth);await serv(ruth,'accueil');t('Ruth sert ici',inc('Je sers ici'),await txt(ruth));await tap(ruth,'[data-a=svQuit]');await tap(ruth,'[data-a=svQuitOk]');await ruth.waitForTimeout(500);t('Ruth est partie d’elle-même',['ended','La personne a choisi de s’arrêter de servir ici.'],await plS('uRuth'));
 await fsync(ruth);t('on ne lui annonce pas son propre départ',not('Vous ne faites plus partie'),await txt(ruth));await fsync(sam);t('Samuel l’apprend',inc('Un départ dans une équipe'),await txt(sam));t('elle n’est plus dans l’équipe',false,await D(sam,"teamOf('accueil').some(x=>x.uid==='uRuth')"));
 await serv(ruth,'accueil');await tap(ruth,'[data-a=svAsk]');await tap(ruth,'[data-a=fnSend]');await fsync(ruth);await fsync(sam);t('elle peut redemander, Samuel le voit','Ruth equipe',await asks(sam));
 await D(sam,"fnDecide('uMarie','accueil','adj','Marie Dubois','eng',{engW:'Finir la formation',engTo:addD(T(),-2),accBy:'Samuel'});1");await sam.waitForTimeout(500);await fsync(sam);t('la date passée attend Samuel',inc('Une date est à revoir ensemble'),await txt(sam));
 await fsync(marie);await serv(marie,'accueil');t('Marie garde sa place et sait que la date est passée',v=>/Je sers ici/.test(v)&&/est passée/.test(v),await txt(marie));t('Marie ne décide pas pour elle-même',0,await D(marie,'dueL().length'));t('le ministre principal ne décide pas par-dessus',0,(await fsync(mp),await D(mp,'dueL().length')));
 await D(sam,"A.dueOpen({dataset:{k:'uMarie|accueil'}});1");await sam.fill('#du_m','Merci Marie.');await tap(sam,'[data-a=dueSave]');await fsync(sam);t('réglé',not('Une date est à revoir'),await txt(sam));await fsync(marie);await serv(marie,'accueil');t('Marie lit que c’est tenu',inc('Merci Marie.'),await txt(marie));
 await serv(sam,'accueil');await tap(sam,'[data-a=svQuit]');t('un responsable est prévenu de la suite',inc('Le ministre principal répondra'),await sam.locator('#modal').innerText());await tap(sam,'[data-a=svQuitOk]');await sam.waitForTimeout(300);t('Samuel est parti','ended',(await plS('uSam'))[0]);await fsync(mp);t('le ministre principal l’apprend',inc('Un départ dans une équipe'),await txt(mp));t('et répond aux demandes de l’équipe',inc('Ruth equipe'),await asks(mp));
 // Appel et consécration
 const asy=async pg=>{await D(pg,"ui.modal=null;apR.at=0;apR.busy=0;apPull(true).then(()=>{render();window.__a=1});1");await pg.waitForFunction(()=>window.__a,null,{timeout:15000});await pg.evaluate(()=>{window.__a=0});await pg.waitForTimeout(200)};
 const go=async(pg,a)=>{await D(pg,`ui.modal=null;A.${a}();1`);await pg.waitForTimeout(200)};
 const per=await open('uJoel',['membre']);await D(mp,"govS().m='A';1");await asy(mp);await go(mp,'mins');t('le ministre principal peut indiquer le Père',inc('Indiquer le Père de la vision'),await txt(mp));t('en réseau apostolique il ne consacre pas',0,await mp.locator('#main [data-a=apNew]').count());
 await go(mp,'apFa');await mp.fill('#ap_fa',full('uJoel'));await mp.check('#ap_fy');await D(mp,'A.apFaOk();1');await mp.waitForTimeout(700);t('le Père est reconnu','uJoel',await D(mp,'apR.org.father'));
 await asy(marie);await go(marie,'appel');await tap(marie,'#main [data-a=apSay]');await marie.fill('#ap_w','Je ressens un appel depuis un an.');await tap(marie,'[data-a=apSend]');t('Marie a confié son appel',inc('Je ressens un appel'),await txt(marie));
 await asy(ruth);t('Ruth ne le voit pas',0,await D(ruth,'apR.calls.length'));t('l’appel n’est pas dans la sauvegarde',false,await D(marie,"JSON.stringify(S).includes('un appel depuis un an')"));
 await asy(mp);await go(mp,'mins');t('le ministre principal le lit',inc('appel à discerner'),await txt(mp));await tap(mp,'#main [data-a=apCall]');await mp.fill('#ap_who','Ruth Garnier');await mp.fill('#ap_mot','Merci de me l’avoir confié.');await D(mp,'A.apCallOk();1');await mp.waitForTimeout(600);
 await asy(marie);await go(marie,'appel');t('Marie lit la réponse',v=>/En cheminement/.test(v)&&/Merci de me/.test(v),await txt(marie));
 await asy(per);await go(per,'mins');t('le Père voit l’appel',inc('Des appels confiés'),await txt(per));await tap(per,'#main [data-a=apCall]');await tap(per,'#modal [data-a=apNew]');await tap(per,'#modal [data-a=apM][data-k="4"]');await D(per,'A.apConsOk();1');await per.waitForTimeout(900);t('la consécration est enregistrée',inc('confirmé par le Père'),await txt(per));
 await asy(ruth);await go(ruth,'mins');t('l’église voit le ministère',v=>/Pasteur .*Marie/.test(v)&&/confirmé par le Père/.test(v),await txt(ruth));t('mais pas par qui ni quand',true,await D(ruth,"!apCons()[0].par"));t('Ruth ne voit pas les appels',not('Des appels confiés'),await txt(ruth));
 await asy(marie);await go(marie,'appel');t('Marie voit sa consécration',v=>/Ministère de pasteur/.test(v)&&/Confirmé par le Père/.test(v),await txt(marie));t('aucun accès de plus','equipe,membre',await D(marie,"['equipe',ui.role].join()"));
 await go(ruth,'apDecl');await tap(ruth,'#modal [data-a=apM][data-k="3"]');await ruth.fill('#ap_par','Pasteur Samuel');await D(ruth,'A.apConsOk();1');await ruth.waitForTimeout(800);await asy(per);await go(per,'mins');t('le Père voit la déclaration de Ruth',inc('À confirmer par vous'),await txt(per));
 // Se connecter depuis les exemples ouvre le vrai espace, et l'essai range ses changements à part
 {const mod=await open('uSam',['resp','srv_accueil']);const e=JSON.parse(await D(mod,'JSON.stringify(S)'));e.temoin='service';e.realInit=1;if(!e.realProf)e.realProf=await D(mod,'ME');t('la sauvegarde d’essai est complète',true,!!(e.v===1&&e.account&&e.realInit));await mod.context().close();await put('users/uSam/states/reel',{json:JSON.stringify(e),at:5})}
 const vrai=async(u,q)=>{const ctx=await b.newContext({bypassCSP:true,viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.route(/googleapis|gstatic/,r=>r.abort());
  await ctx.route(/firestore\.googleapis\.com/,async r=>{const q=r.request();const H={'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*, authorization, content-type','access-control-allow-methods':'*, PATCH, DELETE'};if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H});const x=await fetch(q.url().replace(G,E).replace(G.slice(0,-1),E.slice(0,-1)),{method:q.method(),headers:{'content-type':'application/json',authorization:q.headers().authorization||''},body:['GET','HEAD'].includes(q.method())?undefined:q.postData()||undefined});await r.fulfill({status:x.status,body:await x.text(),headers:H})});
  await ctx.addInitScript(([u,t])=>{if(!localStorage.getItem('essai:bm-auth')){localStorage.setItem('essai:bm-who','membre');localStorage.setItem('essai:bm-auth',JSON.stringify({uid:u,idToken:t,refreshToken:'x',exp:Date.now()+3600e3,email:u+'@x.com'}))}},[u,tok(u)]);
  const pg=await ctx.newPage();pg.on('pageerror',e=>{bad++;console.log('✗ erreur vrai',u,e.message)});await pg.goto(`http://127.0.0.1:${srv.address().port}/essai/${q}`);await pg.waitForTimeout(3500);return pg};
 const vs=await vrai('uSam','');t('le vrai espace s’ouvre tout seul','Samuel',await D(vs,"ME&&ME.real?ME.prenom:'exemple'"));
 await D(vs,"S.essaiMarque=1;save();cloudPush().then(()=>{window.__s=1});1");await vs.waitForFunction(()=>window.__s,null,{timeout:8000});
 const lire=async k=>{const x=await(await fetch(E+'users/uSam/states/'+k,{headers:{authorization:'Bearer owner'}})).json();return x.fields?JSON.parse(x.fields.json.stringValue):null};
 t('l’espace en service n’a pas bougé',true,await lire('reel').then(x=>x.temoin==='service'&&!x.essaiMarque&&x.realInit===1));t('l’essai est rangé à part',1,await lire('reel-essai').then(x=>x&&x.essaiMarque));
 await D(vs,"ui.modal=null;ui.view=null;A.p5msg({dataset:{}});1");await vs.getByText('Créer un groupe').first().waitFor({timeout:9000}).catch(()=>{});t('Messages sans exemples',v=>!/Conversations d’exemple/.test(v)&&/Créer un groupe/.test(v),await txt(vs));
 for(const k of ['e','r','b'])await D(vs,`ui.modal=null;ui.tab='';A.eglise&&A.eglise({dataset:{}});ui.cpt='${k}';render();1`).then(()=>vs.waitForTimeout(300)).then(async()=>t('fil '+k+' sans publication d’exemple',v=>v.trim().length>15&&!/Sœur Ruth|Joyeux Noël à toutes|Pasteur David|Kinshasa/.test(v),await txt(vs)));
 await vs.setViewportSize({width:1440,height:800});await D(vs,"ui.view=null;ui.tab='jour';render();1");await vs.waitForTimeout(700);t('l’Accueil de l’ordinateur sans témoignage d’exemple',v=>v.length>100&&!/Sœur Ruth/.test(v),await txt(vs));
 t('le verset n’est pas coupé',true,await vs.evaluate(()=>{const x=document.querySelector('#dsJr .n2vers .dstt'),b=x&&x.closest('.n2pic');return !!x&&x.getBoundingClientRect().right<=b.getBoundingClientRect().right-10&&x.scrollWidth<=x.clientWidth+1}));
 const vx=await vrai('uSam','?p=membre');t('les exemples restent visibles par leur lien',true,await D(vx,"!(ME&&ME.real)"));await D(vx,"ui.modal=null;A.plus();1");await vx.waitForTimeout(500);await tap(vx,'#main [data-a=ppMine]');await vx.waitForTimeout(3000);t('« Ouvrir mon espace » marche',true,await D(vx,"!!(ME&&ME.real)"));
 const vn=await vrai('uZoe','?p=membre');await D(vn,"A.ppMine();1");await vn.waitForTimeout(1200);t('sans église, on propose de la rejoindre',inc('relié à aucune église'),await vn.locator('#modal').innerText());await tap(vn,'#modal [data-k=join]');t('la page pour rejoindre s’ouvre',v=>v.length>60,await vn.locator('#modal').innerText());
 // Avant la publication des règles : rien ne casse
 console.log(bad?`ÉCHECS ${bad}/${n}`:'TOUT OK '+n);await b.close();srv.close();process.exit(bad?1:0)});
