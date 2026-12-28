// Une église fictive au complet : chaque personne voit ce qui lui est confié, et rien de plus.
// Usage : node outils/essai-roles.js [largeurs séparées par des virgules] [profils séparés par des virgules]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const TY={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json'};
const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';let b;try{b=fs.readFileSync(path.join(R,p))}catch(e){r.writeHead(404);return r.end()}if(p.endsWith('essai/app.js')){b=b.toString();const i=b.lastIndexOf('}');b=b.slice(0,i)+';window.__bmDbg=c=>eval(c);'+b.slice(i)}r.writeHead(200,{'content-type':TY[path.extname(p)]||'application/octet-stream'});r.end(b)});
/* g : gère toute l'église · t : trésorerie de l'église · a : administre les accès · s : ses services (r responsable, a adjoint, e équipier) */
const P={
 'apotre-gabriel':{g:1,t:1,a:1,s:''},'pasteur-matthias':{g:1,t:1,a:1,s:''},'pasteur-noemie':{g:1,t:1,s:''},'apotre-clarisse':{g:1,t:1,s:''},
 'prophete-barnabe':{a:1,s:'accueil:r media:r'},'apotre-simon':{s:'logistique:r'},'docteur-colette':{s:'restauration:a'},'evangeliste-camille':{s:'comm:r chant:a evenementiel:r'},
 'prophetesse-rosalie':{s:''},'bishop-hortense':{t:1,s:''},'diaconesse-apolline':{s:'ecodim:r restauration:r'},'diaconesse-agathe':{s:'entretien:r'},
 'responsable-accueil':{s:'accueil:r'},'responsable-chant':{s:'chant:r'},'responsable-intercession':{s:'intercession:r'},
 'timothee':{s:'media:e'},'bastien':{s:'accueil:e',m:1},'inaya':{s:''},'papa-honore':{s:''},'membre':{s:'',m:1},'brebis':{s:''}};
const W=(process.argv[2]||'390,1440').split(',').map(Number),Q=process.argv[3]?process.argv[3].split(','):Object.keys(P);let n=0,ko=0;const t=(k,v,x)=>{n++;if(!v){ko++;console.log('✗',k,'→',String(typeof x==='string'?x:JSON.stringify(x)).slice(0,260))}};
/* Dans la page : tout ce que la personne peut voir, avec chacune de ses casquettes */
const lire=()=>JSON.parse(window.__bmDbg(`(()=>{const txt=()=>document.getElementById('top').innerText+'\\n'+document.getElementById('main').innerText,acc=()=>{ui.modal=null;ui.view=null;ui.tab='jour';render()};acc();
 const o={esp:dsEspaces().map(x=>x.id),nom:dsEspaces().map(x=>x.t),sv:mySvc().filter(x=>DEPTS[x.k]).map(x=>x.k+':'+x.l[0]).sort().join(' '),accueil:txt(),gauche:[...document.querySelectorAll('nav')].map(x=>x.innerText).join(' '),role:{}};
 A.p5plan();o.planning=txt();acc();if(A.p5comm){A.p5comm();o.commu=txt()}acc();
 for(const r of (ME.roles||[ME.role])){ui.role=r;ui.space='service';const z=o.role[r]={treso:canTreso(),gov:govCan(),bar:barBase().map(x=>x[1]).join('|'),menu:menuSheet().replace(/<[^>]+>/g,'|'),bud:Object.keys(DEPTS).filter(k=>dCanBud(k)).sort().join(' '),equipes:Object.keys(DEPTS).filter(k=>dCanEdit(k)).sort().join(' '),gens:Object.keys(DEPTS).filter(k=>canAcc(k,'equipe')).sort().join(' '),lien:{}};
  for(const [k,v] of [['org',{type:'eq',k:'org'}],['fin',{type:'eq',k:'fin'}],['ann',{type:'eq',k:'ann'}],['depts',{type:'eq',k:'depts'}],['conseils',{type:'eq',k:'conseils'}],['dash',{type:'eq',k:'dash'}],['treso',{type:'treso'}]]){ui.role=r;ui.space='service';ui.tab='equipe';ui.view=v;render();z.lien[k]=document.querySelector('#top h1').textContent}ui.view=null;ui.tab='jour'}
 acc();o.dans={};for(const x of dsEspaces().filter(x=>/^(r:|vie)/.test(x.id)&&(x.a==='dsEsp'||x.a==='mdept'))){acc();A[x.a]({dataset:{esp:x.id,k:x.k||'',r:x.r||''}});o.dans[x.id]=txt()}o.sem='';for(const r of (ME.roles||[ME.role]))for(const e of ['service','perso']){acc();ui.role=r;ui.space=e;ui.mode='dim';render();o.sem+=txt()+'\\n'}ui.mode='jour';acc();return JSON.stringify(o)})()`));
s.listen(0,async()=>{const b=await chromium.launch();const F=Q.flatMap(k=>W.map(w=>[k,w]));
 const un=async([k,w])=>{const e=P[k],N=k+' '+w,c=await b.newContext({bypassCSP:true,viewport:{width:w,height:900},serviceWorkers:'block',reducedMotion:'reduce',locale:'fr-FR',timezoneId:'Europe/Paris'});await c.route(/googleapis|gstatic|open-meteo/,r=>r.abort());const p=await c.newPage();p.on('pageerror',x=>t(N+' : erreur',false,x.message));
  await p.goto(`http://localhost:${s.address().port}/essai/?p=${k}&tour=0`);await p.waitForFunction(()=>window.__bmDbg);await p.waitForTimeout(500);const o=await p.evaluate(lire);await c.close();
  const tout=[o.accueil,o.gauche,o.planning,o.commu,...Object.values(o.role).map(x=>x.menu+x.bar),...Object.values(o.dans)].join('\n'),svs=e.s.split(' ').filter(Boolean),resp=svs.filter(x=>x.endsWith(':r')).map(x=>x.slice(0,-2)).sort().join(' ');
  t(N+' : ses services',o.sv===svs.slice().sort().join(' '),o.sv);
  t(N+" : « Gérer l'église »",o.esp.includes('gere')===!!e.g,o.nom);if(!e.g)t(N+" : aucun mot « Gérer l'église »",!/Gérer l.église/.test(tout),(tout.match(/.{0,60}Gérer l.église.{0,60}/)||[])[0]);
  t(N+' : administration',o.esp.includes('r:admin')===!!e.a,o.nom);t(N+' : Maison seulement avec une famille',e.m?o.esp.includes('maison'):k==='pasteur-matthias'||!o.esp.includes('maison'),o.nom);
  t(N+' : trésorerie',Object.values(o.role).some(x=>x.treso)===!!e.t,o.role);
  if(!e.g){for(const [r,x] of Object.entries(o.role)){const f=Object.entries(x.lien).filter(([q,h])=>/Organisation|Dépenses et dons|Annonces de|Plans des|Conseil|ensemble|Gouvernance/.test(h)||q==='treso'&&/^Trésorerie/.test(h)&&!e.t);t(`${N} (${r}) : un ancien lien n'ouvre rien`,!f.length,f);if(r!=='admin')t(`${N} (${r}) : ne règle pas la gouvernance`,!x.gov,x.gov)}
   if(!e.t&&k!=='prophetesse-rosalie'&&k!=='evangeliste-camille')for(const [r,x] of Object.entries(o.role))t(`${N} (${r}) : budgets de ses services seulement`,x.bud===resp,x.bud);
   if(k!=='prophetesse-rosalie'&&k!=='evangeliste-camille')for(const [r,x] of Object.entries(o.role))if(r!=='admin')t(`${N} (${r}) : ne dirige pas l'équipe des autres`,x.equipes===svs.filter(y=>!y.endsWith(':e')).map(y=>y.slice(0,-2)).sort().join(' '),x.equipes)}
  if(!e.t)t(N+' : Ma semaine sans les dons de l’église',!/dons du mois|finances du mois/i.test(o.sem),(o.sem.match(/.{0,80}(dons|finances) du mois/is)||[])[0]);else if(e.g)t(N+' : Ma semaine avec les dons',/dons du mois/i.test(o.sem),o.sem.slice(0,200));
  t(N+' : la journée d’un autre',e.g||!/Appeler la famille Moreau|demande de prière d.Agnès|planning de la louange/.test(o.accueil),o.accueil.slice(0,300));
  const v=o.dans.vie||'';t(N+' : Mon parcours reste personnel',/Mes dons/.test(v)&&!/Demandes de place|Une date à revoir|Missions confiées|À faire cette semaine|Nouvelles de vos équipes|Mes propositions|L’équipe\n|Agenda du pasteur/.test(v),v.slice(0,400));
  if(!e.g&&o.dans['r:pasteur'])t(N+' : Mon ministère sans les accords de toute l’église',!/à valider|Demandes de place/.test(o.dans['r:pasteur']),o.dans['r:pasteur'].slice(0,400))};
 const L=F.slice();await Promise.all([0,1,2,3].map(async()=>{while(L.length){const x=L.shift();try{await un(x)}catch(e){t(x.join(' '),false,e.message)}}}));console.log(`${n-ko} sur ${n}`);await b.close();s.close();process.exit(ko?1:0)});
