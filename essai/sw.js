// BIGGER MINISTRY (copie bm-essai-) : ne supprime que ses propres caches.
// BIGGER MINISTRY : fonctionne hors connexion. Réseau d'abord pour la page (mises à jour), cache en secours.
// Les Bibles sont gardées dans leur propre cache : chacune n'est téléchargée qu'une fois, même après une mise à jour.
const C='bm-essai-v136';const CB='bm-bibles-1';
const FILES=["./", "index.html", "style.css", "design.css", "fonts/fraunces-latin-500-normal.woff2", "fonts/fraunces-latin-600-normal.woff2", "fonts/fraunces-latin-400-italic.woff2", "qrcode.js", "app.js", "manifest.webmanifest", "../icons/icon-192.png", "../icons/icon-512.png", "../icons/icon-180.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('bm-essai-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;if(/version\.json/.test(r.url))return;
 if(/bible-[a-z0-9-]+\.json/.test(r.url)){e.respondWith(caches.open(CB).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
 const nav=r.mode==='navigate'||/\.html(\?|$)|\/(\?|$)/.test(r.url);
 // Toujours demander au site si le fichier a changé : sinon l'ancien reste affiché plusieurs minutes après une mise en ligne.
 const own=new URL(r.url).origin===location.origin;
 const net=fetch(r,nav?{cache:'no-store'}:own?{cache:'no-cache'}:{}).then(res=>{const U=new URL(r.url);if(res.ok&&U.origin===location.origin&&!U.searchParams.has('_v')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res});
 if(nav)e.waitUntil(net.then(()=>{},()=>{}));
 const fb=()=>caches.match(r).then(m=>m||caches.match('index.html'));
 // Réseau lent : après 3 s on montre la version gardée sur le téléphone ; la nouvelle est rangée pour la prochaine ouverture.
 e.respondWith(nav?new Promise(ok=>{let done=0;const t=setTimeout(()=>fb().then(m=>{if(m&&!done){done=1;ok(m)}}),3000);net.then(res=>{if(!done){done=1;clearTimeout(t);ok(res)}}).catch(()=>fb().then(m=>{if(!done){done=1;clearTimeout(t);ok(m||Response.error())}}))}):net.catch(fb))});
