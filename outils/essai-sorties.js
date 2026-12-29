/* Évangélisation et Conduite du culte : leurs outils ont leur porte dans l'espace du service. Lancer : node outils/essai-sorties.js [dossier des captures] */
const {chromium}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path');const R=path.join(__dirname,'..'),CAP=process.argv[2];

const TY={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';let b;try{b=fs.readFileSync(path.join(R,p))}catch(e){r.writeHead(404);return r.end()}if(p.endsWith('essai/app.js')){b=b.toString();const i=b.lastIndexOf('}');b=b.slice(0,i)+';window.__d=c=>eval(c);'+b.slice(i)}r.writeHead(200,{'content-type':TY[path.extname(p)]||'application/octet-stream'});r.end(b)});
let n=0,ko=0;const t=(k,v,x)=>{n++;if(!v){ko++;console.log('✗',k,'→',String(x===undefined?'':x).slice(0,300).replace(/\n/g,' / '))}};
/* personnage, largeur, thème, service, place */
const Q=[['bastien',390,'light','evang','resp'],['timothee',360,'dark','evang','equipe'],['bastien',1440,'light','evang','adj'],['bastien',390,'dark','conduite','resp'],['timothee',360,'light','conduite','equipe'],['timothee',390,'light','media','equipe']];
const un=async(b,[pr,w,th,k,l])=>{const N=`${pr} ${w} ${k} ${l}: `,c=await b.newContext({bypassCSP:true,viewport:{width:w,height:900},colorScheme:th,serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris'});try{
 await c.route(/googleapis|gstatic|open-meteo/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>t(N+'erreur',false,e.message));await p.goto(`http://localhost:${s.address().port}/essai/?p=${pr}&tour=0`);await p.waitForFunction(()=>window.__d);await p.waitForTimeout(300);
 const D=x=>p.evaluate(x=>window.__d(x),x),M=()=>p.innerText('#main'),att=()=>p.waitForTimeout(200),va=async()=>{await D(`ui.modal=null;ui.stack=[];ui.view={type:'mdept',k:'${k}'};ui.msK='${k}';ui.msV='jour';render();1`);await att()},cap=async m=>{if(CAP)await p.screenshot({path:path.join(CAP,`sorties-${k}-${l}-${w}-${m}.png`),fullPage:true})};
 const large=async m=>t(N+'rien ne dépasse, '+m,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await D(`S.svcLvl={...(S.svcLvl||{}),${k}:'${l}'};1`);await va();let x=await M();
 if(k==='media'){t(N+'aucune porte des autres services',!/Les sorties|Le déroulé\n|personnes rencontrées/.test(x),x);return}
 await large('espace');await cap('espace');
 if(k==='evang'){t(N+'les trois portes',/Les sorties/.test(x)&&/Les personnes rencontrées/.test(x)&&/Le guide et les cours/.test(x),x);t(N+'combien viennent',/2 personnes viennent/.test(x),x);t(N+'un appel attend',/une personne attend votre appel/.test(x),x);t(N+'aucun nom de personne rencontrée',!/Karim/.test(x),x);t(N+'la liste du service',/Prêts à partir/.test(x),x);
  await p.click('.vip[data-a=evg][data-k=sorties]');await att();x=await M();t(N+'les sorties s’ouvrent',/Marché du samedi/.test(x),x);t(N+'organiser : le responsable seulement',/Organiser une sortie/.test(x)===(l!=='equipe'),x);await large('sorties');await p.click('#main [data-a=evgJoin]');await att();t(N+'je viens',/3 participant/.test(await M()),await M());
  await p.evaluate(()=>history.back());await p.waitForTimeout(450);t(N+'le retour ramène à l’espace',await D("(ui.view||{}).type+'/'+(ui.view||{}).k")==='mdept/evang',await D('JSON.stringify(ui.view)'));t(N+'le compte a suivi',/3 personnes viennent/.test(await M()),await M());
  await p.click('.vip[data-a=evg][data-k=contacts]');await att();t(N+'mes contacts',/Karim/.test(await M()));await p.click('#main [data-a=evgStep]');await att();await va();t(N+'appelé : plus rien n’attend',/noter, avec leur accord/.test(await M()),await M());
  await D("S.evgC[0].at=addD(T(),-8);render();1");t(N+'à sept jours, il revient',/une personne attend votre appel/.test(await M()));
  await p.click('.vip[data-a=evg][data-k=guide]');await att();t(N+'le guide',/Avant la sortie/.test(await M()));
  await D("evgS().sorties.forEach(s=>{s.del=1});1");await va();x=await M();t(N+'sans sortie',l==='equipe'?/rien de prévu pour l’instant/.test(x):/en organiser une/.test(x),x)}
 else{t(N+'la porte',/Le déroulé/.test(x)&&/3 janv|janv\.|déc\.|accord/.test(x),x);t(N+'l’accord n’attend que celui qui conduit',/attend(ent)? votre accord/.test(x)===(l==='resp'),x);t(N+'la liste du service',/Avant de commencer/.test(x),x);await p.click('.vip[data-a=cond]');await att();x=await M();t(N+'le déroulé s’ouvre',/Prédication/.test(x),x);await large('déroulé');
  await p.evaluate(()=>history.back());await p.waitForTimeout(450);t(N+'le retour ramène à l’espace',await D("(ui.view||{}).type+'/'+(ui.view||{}).k")==='mdept/conduite',await D('JSON.stringify(ui.view)'));
  if(l==='resp'){await D("cuLs(cuNext().d).forEach(x=>{if(x.z==='att')x.z='ok'});S.condOk={...(S.condOk||{}),[cuNext().d]:{by:'x',at:1}};1");await va();x=await M();t(N+'validé se lit',/validé, |attend/.test(x),x)}}
 }catch(e){t(N+'parcours',false,e.message)}finally{await c.close()}};
s.listen(0,async()=>{const b=await chromium.launch(),L=[...Q];await Promise.all([0,1,2].map(async()=>{while(L.length)await un(b,L.shift())}));await b.close();s.close();console.log((n-ko)+' sur '+n);process.exit(ko?1:0)});
