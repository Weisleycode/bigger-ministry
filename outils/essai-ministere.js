// Mon ministère, en quatre lieux : chaque chose à sa place, un retour au même onglet, rien de vide sans explication.
// Usage : node outils/essai-ministere.js [dossier pour les captures]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..'),CAP=process.argv[2];
const TY={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';let b;try{b=fs.readFileSync(path.join(R,p))}catch(e){r.writeHead(404);return r.end()}if(p.endsWith('essai/app.js')){b=b.toString();const i=b.lastIndexOf('}');b=b.slice(0,i)+';window.__bmDbg=c=>eval(c);'+b.slice(i)}r.writeHead(200,{'content-type':TY[path.extname(p)]||'application/octet-stream'});r.end(b)});
let n=0,ko=0;const t=(k,v,x)=>{n++;if(!v){ko++;console.log('✗',k,'→',String(typeof x==='string'?x:JSON.stringify(x)).slice(0,300))}};
s.listen(0,async()=>{const b=await chromium.launch();
for(const [qui,w,nuit] of [['prophete-barnabe',390],['prophete-barnabe',1440],['pasteur-matthias',360],['pasteur-matthias',1440,1]]){const N=qui+' '+w+' : ';const c=await b.newContext({bypassCSP:true,viewport:{width:w,height:900},colorScheme:nuit?'dark':'light',serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris'});await c.route(/googleapis|gstatic|open-meteo/,r=>r.abort());
 const p=await c.newPage();p.on('pageerror',e=>t(N+'erreur',false,e.message));p.on('console',m=>{if(/^ministère/.test(m.text()))t(N+'avertissement',false,m.text())});await p.goto(`http://localhost:${s.address().port}/essai/?p=${qui}&tour=0`);await p.waitForFunction(()=>window.__bmDbg);await p.waitForTimeout(500);
 const D=x=>p.evaluate(x=>window.__bmDbg(x),x),M=()=>p.innerText('#main'),H=()=>p.innerText('#top h1'),cap=async k=>{if(CAP)await p.screenshot({path:path.join(CAP,`${qui}-${w}-${k}.png`),fullPage:true})};
 const ouvre=()=>D("ui.modal=null;ui.view=null;ui.stack=[];ui.tab='jour';ui.mode=null;ui.minT='';render();A.dsEsp({dataset:{esp:'r:pasteur',r:'pasteur'}});1");await ouvre();await p.waitForTimeout(150);
 const on=k=>p.click(`.mitb [data-k=${k}]`);let x=await M();
 t(N+'quatre onglets',await p.locator('.mitb button').count()===4);t(N+'un jour commence par Aujourd’hui',/Rendre grâce aujourd’hui/.test(x)&&/À faire/.test(x),x);t(N+'ni ancien nom ni réglages de l’Accueil',!/Toutes mes actions|Tous mes modules|hors de l’accueil/.test(x),x);t(N+'pas de deuxième barre',await p.locator('#top .seg:visible').count()===0);
 t(N+'les quatre onglets se voient en entier',await p.evaluate(()=>{const e=document.querySelector('.mitb');return e.scrollWidth<=e.clientWidth+1}));t(N+'rien ne déborde',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await cap('jour');
 await p.fill('#mi_gr','Une réconciliation');t(N+'rendre grâce est gardé',await D('day().victory')==='Une réconciliation');
 await on('recevoir');x=await M();t(N+'Recevoir',/Mes notes/.test(x)&&/Ce que le Seigneur m’a montré/.test(x)&&/Je me forme/.test(x),x);await cap('recevoir');
 await p.click('[data-a=miVa][data-k=notes]');t(N+'toutes mes notes',await H()==='Mes notes',await H());await p.click('#top .hb');await p.waitForTimeout(500);t(N+'retour à Recevoir',/Je me forme/.test(await M()),await M());
 await on('transmettre');x=await M();t(N+'Transmettre',/Mes prédications/.test(x)&&/Les cours que je donne/.test(x),x);await cap('transmettre');
 await p.click('[data-a=miVa][data-k=sermons]');t(N+'mes prédications',await H()==='Prédications',await H());await p.click('#top .hb');await p.waitForTimeout(500);t(N+'retour à Transmettre',/Les cours que je donne/.test(await M()),await M());
 await on('soin');x=await M();t(N+'Prendre soin',/Kevin Nzinga/.test(x)&&/Mes rencontres/.test(x)&&/Carnet du berger/.test(x),x);await cap('soin');
 await p.click('[data-a=miVa][data-k=carnet]');t(N+'le carnet',await H()==='Carnet du berger',await H());await p.locator('#main [data-a=openPerson]').first().click();await p.click('#top .hb');await p.waitForTimeout(500);t(N+'d’une fiche au carnet',await H()==='Carnet du berger',await H());await p.click('#top .hb');await p.waitForTimeout(500);t(N+'du carnet à Prendre soin',/Ceux qui ont besoin de moi/.test(await M()),await M());
 await on('jour');await p.click('#main [data-a=mode][data-k=dim]');t(N+'ma semaine',/Bilan de la semaine/.test(await M()));
 /* La santé reste dans l'agenda ; un espace neuf dit quoi faire */
 await D("S.rdv.push({id:'zz',date:T(),time:'23:59',title:'Rendez-vous Zorro',status:'prévu',cat:'san'});1");await ouvre();await on('soin');t(N+'la santé n’est pas une rencontre du ministère',!/Zorro/.test(await M()));
 await D("S.people=[];S.rdv=[];S.actions=[];S.sermons=[];S.notes=[];S.revel=[];S.weekly={};1");for(const k of ['jour','recevoir','transmettre','soin']){await ouvre();await on(k);x=await M();t(N+k+' vide',k!=='soin'||/carnet est encore vide/.test(x),x);await cap('vide-'+k)}
 /* Ranger : seulement cet espace */
 await D("A.dsEsp({dataset:{esp:'vie',k:'moi',r:ui.homeR?ui.homeR[0]:ui.role}});A.modsAll();1");x=await M();t(N+'ranger parle de cet espace',/changent seulement cet espace/.test(x)&&!/\+ Accueil/.test(x),x);
 await c.close()}
console.log(`${n-ko} sur ${n}`);await b.close();s.close();process.exit(ko?1:0)});
