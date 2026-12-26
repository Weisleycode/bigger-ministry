// Test de fumée de la copie d'essai : l'app s'ouvre, chaque entrée de la barre du bas s'affiche, sans aucune erreur.
// Usage : node outils/essai-fumee.js   (aucun accès au vrai serveur : les appels réseau vers Firebase sont bloqués)
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const R=path.join(__dirname,'..');const T={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(R,p);if(!f.startsWith(R)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{const port=srv.address().port;const b=await chromium.launch();const err=[];let casse=false;let okMain=0;const vu=[];
 for(const [nom,vw] of [['téléphone',{width:390,height:844}],['ordinateur',{width:1366,height:900}]]){
 const ctx=await b.newContext({viewport:vw,serviceWorkers:'block'});
 await ctx.route(/googleapis|firebase|gstatic/,r=>r.abort());
 const p=await ctx.newPage();p.on('pageerror',e=>err.push(nom+' : '+e.message));p.on('console',m=>{if(/Content Security Policy/.test(m.text())&&!casse)err.push(nom+' : bloqué par la protection de la page : '+m.text().slice(0,160))});
 await p.goto(`http://127.0.0.1:${port}/essai/`);await p.waitForTimeout(1500);
 await p.getByText('Découvrir d’abord, sans compte').first().click().catch(()=>{});await p.waitForTimeout(800);
 await p.getByText('Passer',{exact:true}).first().click().catch(()=>{});await p.waitForTimeout(500);
 const n0=await p.evaluate(()=>document.body.innerText.trim().length);okMain=Math.max(okMain,n0);vu.push([nom+' · démarrage',n0]);
 const tabs=await p.$$eval('#tabs button',L=>L.map(e=>e.getAttribute('aria-label')||e.innerText.trim()));
 for(const t of tabs){try{await p.locator(`#tabs button[aria-label="${t}"]`).first().click({timeout:2000});await p.waitForTimeout(400);const n=await p.evaluate(()=>document.body.innerText.trim().length);vu.push([nom+' · '+t,n]);if(n<50)err.push(nom+' : écran presque vide après « '+t+' »')}catch(e){vu.push([nom+' · '+t,'barre cachée à cette taille'])}}
 casse=true;const cas=await p.evaluate(async()=>{window.__casse=0;const d=document.createElement('div');d.innerHTML='<img src=x onerror="window.__casse=1">';document.body.append(d);await new Promise(r=>setTimeout(r,400));d.remove();return window.__casse});await p.waitForTimeout(100);casse=false;if(cas)err.push(nom+' : un programme caché dans un texte a pu se lancer');
 await p.screenshot({path:path.join(require('os').tmpdir(),'essai-fumee-'+(nom==='téléphone'?'tel':'ordi')+'.png')});await ctx.close()}
 vu.forEach(([t,n])=>console.log(`  ${t} : ${n} caractères affichés`));
 await b.close();srv.close();
 if(err.length){console.error('✗ '+err.length+' erreur(s) :\n'+err.join('\n'));process.exit(1)}
 if(!(okMain>20)){console.error('✗ écran vide au démarrage');process.exit(1)}
 console.log('✓ essai : ouverture et barre du bas sans erreur');});
