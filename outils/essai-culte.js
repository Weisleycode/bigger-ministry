/* « L'exemple du culte de Noël marche pour chaque place » : ce que chacun lit, et surtout ce qu'il ne lit pas.
   Lancer : node outils/essai-culte.js */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';let b;try{b=fs.readFileSync(path.join(R,p))}catch(e){r.writeHead(404);return r.end()}if(p.endsWith('essai/app.js')){b=b.toString();const i=b.lastIndexOf('}');b=b.slice(0,i)+';window.__bmDbg=c=>eval(c);'+b.slice(i)}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(b)});
const ENF=/préparé en secret/,CAD=/Jérôme distribue/,INV=/deux pasteurs amis/,TEM=/Témoignage d’une famille/,PRE=/Vous prêchez vingt minutes/,HAB=/Habillage de la chorale/,PLA=/Plan de placement/,PAR=/Partitions/,DIR=/Annoncer le direct/;
/* profil : onglets attendus, ce qu'il lit, ce qu'il ne lit pas, peut-il écrire */
const P={
 'membre':['Programme|Fichiers',[/nouveau chant de Noël/,/Un moment surprise/,/Une surprise pour tous/,/repas de Noël des familles/,/Paroles des chants/],[ENF,CAD,INV,TEM,PRE,HAB,PLA,PAR,DIR],0],
 'responsable-chant':['Programme|Ma mission|Mon équipe|Fichiers',[HAB,ENF,PAR,/Une surprise pour tous/],[CAD,INV,TEM,PRE,PLA,DIR],1],
 'diaconesse-apolline':['Ma mission|Mon équipe',[ENF,/Une surprise pour tous/],[INV,TEM,PRE,HAB,PLA,PAR],1],
 'evangeliste-camille':['Mon équipe|Équipes',[DIR,HAB,ENF],[CAD,TEM,PRE,PLA],1],
 'docteur-colette':['Mon équipe|Équipes',[/protocole aide à servir/,/Un moment surprise/],[ENF,CAD,TEM,PRE,HAB,PLA],1],
 'prophete-barnabe':['Ma mission',[PRE,CAD,PLA,INV],[ENF,HAB,PAR],1],
 'pasteur-matthias':['Programme|Ma mission|Équipes|Ministres|Fichiers',[TEM,ENF,CAD,INV,HAB,DIR,PLA],[PRE],1]};
let n=0,ok=0;const t=(l,v,x)=>{n++;if(v)ok++;console.log(v?'✓':'✗',l,v?'':'→ '+String(x).slice(0,300))};
s.listen(0,async()=>{const b=await chromium.launch();const F=Object.entries(P).flatMap(([k,v])=>[[k,v,390],[k,v,1440]]);
 const un=async([who,[ong,oui,non,ecr],w])=>{const c=await b.newContext({bypassCSP:true,viewport:{width:w,height:900},serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR'});await c.route(/googleapis|gstatic|open-meteo/,r=>r.abort());const p=await c.newPage(),N=who+' '+w;p.on('pageerror',e=>t(N+' : erreur',false,e.message));
  await p.goto(`http://localhost:${s.address().port}/essai/?p=${who}&tour=0`);await p.waitForTimeout(1200);await p.evaluate(()=>window.__bmDbg('A.culte();1'));await p.waitForTimeout(300);let tx='';const O=(await p.locator('[data-a=cuTab]').allInnerTexts()).map(x=>x.trim());
  for(let i=0;i<O.length;i++){await p.locator('[data-a=cuTab]').nth(i).click();await p.waitForTimeout(200);tx+=await p.innerText('#main')+'\n';const vu=await p.evaluate(()=>{const a=document.querySelector('.cuw .n2tabs button.on').getBoundingClientRect();return a.left>=0&&a.right<=innerWidth});if(!vu)t(N+' : onglet ouvert visible',false,O[i])}
  const W=ong.split('|');t(N+' : ses onglets',W.length>2||who==='membre'?O.join('|')===ong:who==='prophete-barnabe'||who==='diaconesse-apolline'?W.every(x=>O.includes(x)||x==='Mon équipe'&&O.includes('Équipes')):W.some(x=>O.includes(x)),O.join('|'));
  for(const x of oui)t(N+' lit '+x.source,x.test(tx),tx);for(const x of non)t(N+' ne lit pas '+x.source,!x.test(tx),(tx.match(new RegExp('.{40}'+x.source+'.{40}','s'))||[''])[0]);
  t(N+(ecr?' peut écrire':' n’écrit pas'),(await p.locator('[data-a=cuNew]').count()>0)===!!ecr);await c.close()};
 await Promise.all([0,1,2,3].map(async()=>{while(F.length)await un(F.shift())}));
 console.log(ok+' sur '+n);await b.close();s.close();process.exit(ok===n?0:1)});
