/* L'entrée dans l'application, sans rien envoyer : première page, créer son église, profil, bienvenue, connexion.
   Ce que l'on tape doit se lire, clair et sombre, téléphone et ordinateur. Lancer : node outils/essai-entree.js [dossier des captures] */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');const R=path.join(__dirname,'..'),OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(R,p);if(!f.startsWith(R)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))});
let n=0,bad=0;const t=(k,ok,v)=>{n++;if(!ok)bad++;console.log(ok?'✓':'✗',k,ok?'':'→ '+JSON.stringify(v))};
/* Contraste des champs et des textes visibles de l'entrée */
const lire=()=>{const P=c=>{const m=c.match(/[\d.]+/g).map(Number);return [m[0],m[1],m[2],m[3]??1]},L=c=>{const f=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const fond=e=>{for(let a=e;a;a=a.parentElement){const c=getComputedStyle(a),b=P(c.backgroundColor);if(b[3]>=.9)return b.slice(0,3)}return [255,255,255]},K=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)},out=[];
 for(const e of document.querySelectorAll('.en .obc *')){if(!e.offsetParent)continue;const champ=/^(INPUT|SELECT)$/.test(e.tagName),txt=[...e.childNodes].some(x=>x.nodeType===3&&x.textContent.trim());if(!champ&&!txt||e.tagName==='OPTION'||/checkbox|radio/.test(e.type||''))continue;const c=getComputedStyle(e),k=K(P(c.webkitTextFillColor||c.color).slice(0,3),fond(e));if(k<4.3)out.push([e.tagName,(e.id||e.textContent.trim()).slice(0,30),+k.toFixed(1)]);if(txt&&parseFloat(c.fontSize)<14)out.push(['petit',e.textContent.trim().slice(0,30),c.fontSize])}
 if(document.querySelector('.obw').scrollWidth>innerWidth)out.push(['déborde']);return out};
s.listen(0,async()=>{const b=await chromium.launch(),U=`http://127.0.0.1:${s.address().port}/essai/`;
 await Promise.all([['téléphone clair',390,844,'light'],['téléphone sombre',390,844,'dark'],['petit téléphone',360,640,'light'],['ordinateur',1440,900,'light']].map(async([nom,w,h,cs],q)=>{
  const c=await b.newContext({bypassCSP:true,viewport:{width:w,height:h},deviceScaleFactor:OUT?2:1,serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',colorScheme:cs});c.setDefaultTimeout(5000);await c.route(/googleapis|gstatic|open-meteo/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>t(nom+' : erreur',false,e.message));
  const vu=async k=>{const v=await p.evaluate(lire);t(`${nom} : ${k} se lit`,!v.length,v);if(OUT)await p.screenshot({path:`${OUT}/${q}-${k.replace(/\W+/g,'-')}.png`})},go=async x=>{await p.locator(x).first().click();await p.waitForTimeout(250)};
  await p.goto(U);await p.waitForSelector('.en');await vu('accueil');
  await go('[data-k=signin]');await p.fill('#si_em','jean@example.com');await vu('connexion');t(nom+' : retour possible',await p.locator('.enr').count()===1);await go('.enr');t(nom+' : retour à la première page',await p.locator('.en0').count()===1);
  await go('[data-a=entGo][data-k=create]');await p.fill('#ec_n','Église des Essais');await p.fill('#ec_v','Lille');await p.check('#ec_me');await vu('création');await go('[data-a=entCreate]');await p.waitForTimeout(400);if(await p.locator('[data-a=entCreate]').count())await go('[data-a=entCreate]');await vu('créée');
  await go('[data-k=join2]');await vu('profil');t(nom+' : ministre principal déjà choisi',await p.locator('.lgr[value=principal]').isChecked()&&/ministre principal/.test(await p.innerText('.enp')));
  t(nom+' : accord des parents caché par défaut',!(await p.locator('#lg_pa').isVisible()));await p.check('#lg_mn');t(nom+' : puis visible pour un mineur',await p.locator('#lg_pa').isVisible());await p.uncheck('#lg_mn');
  await go('[data-a=loginAcc]');t(nom+' : un oubli est signalé',await p.locator('#modal').innerText().then(x=>/prénom/i.test(x)));
  await p.fill('#lg_p','Jean');await p.fill('#lg_n','Mabo');await p.fill('#lg_em','jean@example.com');await p.fill('#lg_pw','essai123');await p.check('#lg_rg');await vu('profil rempli');await go('[data-a=loginAcc]');await p.waitForTimeout(900);
  t(nom+' : sans internet, le message se voit',await p.locator('#lg_err').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));
  await p.goto(U+'?bienvenue');await p.waitForSelector('.en0');await go('[data-k=discover]');await p.waitForTimeout(300);t(nom+' : découvrir sans compte ouvre les exemples',await p.locator('.en').count()===0)}));
 console.log(`${n-bad} sur ${n}`);await b.close();s.close();process.exit(bad?1:0)});
