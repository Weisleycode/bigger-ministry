/* L'apparence : chaque choix se voit tout de suite et reste, que l'appareil soit réglé en clair ou en sombre.
   Lancer : node outils/essai-apparence.js [dossier des captures] */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..'),OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});let n=0,ok=0;const t=(l,v,x)=>{n++;if(v)ok++;console.log(v?'✓':'✗',l,v?'':'→ '+String(x).slice(0,200))};
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';try{let b=fs.readFileSync(R+p);if(p.endsWith('essai/app.js')){b=b.toString();const i=b.lastIndexOf('}');b=b.slice(0,i)+'\nwindow.__bmDbg=c=>eval(c);\n'+b.slice(i)}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(b)}catch(e){r.writeHead(404);r.end()}}).listen(0,async()=>{
const b=await chromium.launch();await Promise.all([['ordinateur en sombre',1440,900,'dark'],['ordinateur en clair',1440,900,'light'],['téléphone en sombre',390,844,'dark'],['téléphone en clair',390,844,'light']].map(async([k,w,h,cs],i)=>{const c=await b.newContext({bypassCSP:true,viewport:{width:w,height:h},colorScheme:cs,serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR'});await c.route(/googleapis|gstatic|open-meteo/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>t(k+' : erreur',false,e.message));
const U=`http://localhost:${s.address().port}/essai/?p=pasteur-matthias&tour=0`;await p.goto(U);await p.waitForTimeout(1300);const D=x=>p.evaluate(x=>window.__bmDbg(x),x);
const fond=()=>p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());const F={a:'#F6F2EA',c:'#F1F4F7',b:'#0E1B2C'};
t(k+' : au départ, comme l’appareil',await fond()===(cs==='dark'?F.b:F.a),await fond());
await p.locator(w>999?'.csme .dsav':'.top .dsav').first().click();await p.waitForTimeout(250);await p.locator('#modal [data-a="dsMoi"]').click();await p.waitForTimeout(350);
for(const q of ['c','a','b','c']){await p.locator(`#modal [data-a="lookSet"][data-k="${q}"]`).click();await p.waitForTimeout(250);t(`${k} : « ${{a:'Lumineux',c:'Doux',b:'Nuit et or'}[q]} » se voit tout de suite`,await fond()===F[q]&&await p.locator(`#modal .apc.on`).getAttribute('data-k')===q,await fond())}
if(OUT){await p.locator('#modal .apg').scrollIntoViewIfNeeded();await p.screenshot({path:`${OUT}/${i}-doux.png`})}
await p.waitForTimeout(700);await p.reload();await p.waitForTimeout(1300);t(k+' : le choix reste après fermeture',await fond()===F.c,await fond());
await D("A.dsMoi();1");await p.waitForTimeout(300);await p.locator('#modal [data-a="apAuto"][data-k="auto"]').click();await p.waitForTimeout(250);t(k+' : « Suivre mon appareil » le suit',await fond()===(cs==='dark'?F.b:F.c),await fond());
await p.emulateMedia({colorScheme:cs==='dark'?'light':'dark'});await p.waitForTimeout(250);t(k+' : et change avec lui',await fond()===(cs==='dark'?F.c:F.b),await fond());
await p.locator('#modal [data-a="apAuto"][data-k="heure"]').click();await p.waitForTimeout(250);t(k+' : « La nuit le soir » propose ses heures',await p.locator('#modal .aph select').count()===2);
const H=await p.evaluate(()=>new Date().getHours());await p.locator('#modal .aph select').nth(1).selectOption(String((H+2)%24));await p.waitForTimeout(250);await p.locator('#modal .aph select').nth(0).selectOption(String(H));await p.waitForTimeout(300);t(k+' : à l’heure choisie, c’est la nuit',await fond()===F.b,await fond());
if(OUT)await p.screenshot({path:`${OUT}/${i}-heure.png`});
/* L'ancien réglage « Nuit et or » ne bloque plus le jour */
await D("S.profile.look='b';S.profile.theme='auto';applyTheme();save();ui.modal={type:'dsMoi'};render();1");await p.waitForTimeout(250);await p.locator('#modal [data-a="lookSet"][data-k="a"]').click();await p.waitForTimeout(250);t(k+' : de l’ancien « Nuit et or » au jour',await fond()===F.a,await fond());
await p.locator('#modal [data-a="txSize"][data-k="g"]').click();await p.waitForTimeout(250);t(k+' : la taille du texte change',await p.evaluate(()=>document.documentElement.dataset.tx)==='g')}));
console.log(ok+' sur '+n);await b.close();process.exit(ok===n?0:1)});
