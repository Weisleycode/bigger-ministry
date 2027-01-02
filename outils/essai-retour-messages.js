// Le retour depuis une conversation mène à l'écran d'avant, jamais d'un coup à l'Accueil : flèche, geste, geste compté deux fois par l'iPhone, avis touché.
// Usage : node outils/essai-retour-messages.js   (aucun accès au serveur)
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';let b;try{b=fs.readFileSync(path.join(R,p))}catch(e){r.writeHead(404);return r.end()}if(p.endsWith('essai/app.js')){b=b.toString();const i=b.lastIndexOf('}');b=b.slice(0,i)+';window.__bmDbg=c=>eval(c);'+b.slice(i)}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(b)}).listen(0);
let ok=0,n=0;
(async()=>{await new Promise(r=>s.once('listening',r));const b=await chromium.launch();await Promise.all([['téléphone',390,844],['ordinateur',1440,900]].map(async([nom,w,h])=>{
 const c=await b.newContext({bypassCSP:true,viewport:{width:w,height:h},hasTouch:w<1000,serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR'});await c.route(/googleapis|gstatic|open-meteo/,r=>r.abort());
 /* comme l'application posée sur l'écran d'accueil d'un iPhone */
 await c.addInitScript(()=>{try{Object.defineProperty(Navigator.prototype,'standalone',{get:()=>true})}catch(e){}});
 const p=await c.newPage();p.on('pageerror',e=>{n++;console.log('✗ erreur',e.message)});
 const D=x=>p.evaluate(x=>window.__bmDbg(x),x),W=k=>p.waitForTimeout(k||120),ou=()=>D("(ui.view&&ui.view.type||ui.tab)+'/'+ui.stack.length");
 const t=async(l,v)=>{const x=await ou();n++;if(x===v){ok++;console.log('✓',nom,':',l)}else console.log('✗',nom,':',l,'→',x,'au lieu de',v)};
 const neuf=async()=>{await p.goto('about:blank');await p.goto(`http://127.0.0.1:${s.address().port}/essai/?p=pasteur-matthias&tour=0`);await p.waitForFunction(()=>window.__bmDbg);await W(900);await D('ui.modal=null;modal();1')};
 const msg=async()=>{await p.evaluate(()=>{const e=document.querySelector('#tabs [data-a=p5msg]');e.click()});await W()},conv=async()=>{await p.locator('.n2cv[data-a=n2dm]').first().click();await W()};
 const doigt=ord=>p.evaluate(ord=>{const ev=(k,x)=>{const o=new Touch({identifier:1,target:document.body,clientX:x,clientY:300});document.body.dispatchEvent(new TouchEvent(k,{bubbles:true,touches:k==='touchend'?[]:[o],changedTouches:[o]}))};ev('touchstart',8);if(ord==='avant'){history.back();return new Promise(r=>setTimeout(()=>{ev('touchend',200);r()},120))}ev('touchend',200);if(ord==='apres')history.back()},ord);
 const fl=()=>p.locator('#top [data-a=back]').click(),ge=()=>p.evaluate(()=>{history.back()});
 const modes=[['la flèche',fl],['le retour du téléphone ou du navigateur',ge],...(w<1000?[['le glissement du doigt',()=>doigt('')],['le glissement, l’iPhone recule aussi, avant',()=>doigt('avant')],['le glissement, l’iPhone recule aussi, après',()=>doigt('apres')]]:[])];
 for(const prof of [0,3]){await neuf();
  for(let i=0;i<prof;i++){await D(`pushNav();ui.view={type:'${['cal','alerts','regles'][i]}'};render();1`);await W(60)}
  for(const [l,f] of modes){await msg();for(const k of [1,2]){await conv();await f();await W(450);await t(`après ${prof} page(s), ${l}, fois ${k}`,'dm0/0')}}}
 /* Un avis touché */
 const avis=()=>D("{const q=dmOn,d=dmS,x=dmPull,y=gmPull;dmOn=()=>true;dmPull=gmPull=()=>{};const S0={convs:{},msgs:{}};dmS=()=>S0;const gi=gmIds;gmIds=()=>[{id:'g_1'}];ntGo('g_1');dmOn=q;dmS=d;dmPull=x;gmPull=y;gmIds=gi}1");
 for(const [l,f] of modes){await neuf();await D("pushNav();ui.view={type:'cal'};render();1");await avis();await W();await t('avis touché depuis l’agenda : la conversation s’ouvre','n2dm/3');await f();await W(450);await t('avis, '+l+' : la liste','dm0/2');await W(250);await ge();await W(450);await t('puis l’agenda','cal/1')}
 await neuf();await avis();await W();await fl();await W(450);await t('avis touché depuis l’Accueil : la liste','dm0/0');
 await D("ui.stack=[];ui.hdepth=0;ui.view={type:'n2dm',id:'g_1'};render();1");await D('A.back({dataset:{}});1');await W(420);await t('conversation sans chemin : la liste','dm0/0');
 await D("ui.stack=[];ui.hdepth=0;ui.view={type:'mdept',k:'louange'};render();A.n2dm({dataset:{k:'g_1'}});1");await W();await fl();await W(450);await t('ouverte depuis un service : le service','mdept/0');
 for(const [l,a,o,v] of [['lancer une réunion','dm0','reuN0','reu'],['la page de l’église','eglise','cpOpen','cpage'],['ma barre du bas','plus','dsBarre','dsBarre'],['le culte','cal','culte','eglise']]){await D(`ui.modal=null;ui.stack=[];ui.hdepth=0;ui.view={type:'${a}'};render();A.${o}({dataset:{}});1`);await W();await t(l+' s’ouvre',v+'/1');await D('ui.modal=null;modal();A.back({dataset:{}});1');await W(450);await t(l+' : le retour mène à la page d’avant',a+'/0')}
 await c.close()}));console.log(ok+' sur '+n);await b.close();s.close();process.exit(ok===n?0:1)})().catch(e=>{console.log('✗ arrêt',e.message.slice(0,500));process.exit(1)});
