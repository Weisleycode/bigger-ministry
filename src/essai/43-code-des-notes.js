/* ---------- Les notes confidentielles, chiffrées ----------
   Une clé au hasard chiffre chaque note (AES-256-GCM). Elle n'est jamais envoyée telle quelle :
   · sur chaque appareil, elle est fermée par le code ET par une clé propre à l'appareil, que le navigateur ne laisse pas sortir.
     Un code court se devine en essayant tout : ce qui dépend du code ne quitte donc jamais l'appareil ;
   · dans l'espace synchronisé, elle n'est fermée que par la clé de secours sur papier, trop longue pour être devinée ;
   · un autre appareil la reçoit fermée par un code de passage de dix signes, valable dix minutes.
   Le nom de la personne et la date d'une note restent lisibles dans l'espace ; le texte, jamais. */
if(S&&S.profile&&S.profile.pin!==undefined)delete S.profile.pin;
const cfHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const cfTe=x=>new TextEncoder().encode(x),cfHas=n=>crypto.getRandomValues(new Uint8Array(n));
const cfB=u=>{let s='';new Uint8Array(u).forEach(x=>s+=String.fromCharCode(x));return btoa(s)},cfU=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function cfDer(code,sel,it,bits){const k=await crypto.subtle.importKey('raw',cfTe(code),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sel,iterations:it},k,bits||256))}
const cfAes=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
/* Un texte fermé s'écrit ["départ","contenu"] : réuni entre deux appareils, il est pris en entier ou pas du tout */
async function cfFerme(k,u,ad){const iv=cfHas(12);return JSON.stringify([cfB(iv),cfB(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:cfTe(ad)},k,u))])}
async function cfOuvre(k,x,ad){const [i,c]=JSON.parse(x);return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:cfU(i),additionalData:cfTe(ad)},k,cfU(c)))}
async function cfHk(raw,sel,mot){const k=await crypto.subtle.importKey('raw',raw,'HKDF',false,['deriveBits']);return cfAes(new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:cfTe(sel),info:cfTe(mot)},k,256)))}
/* Les signes d'une clé écrite à la main : ni I, ni L, ni O, ni U */
const CFS='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const cfMot=n=>[...cfHas(n)].map(x=>CFS[x&31]).join(''),cfLit=s=>String(s||'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,''),cfGr=(s,n=4)=>s.match(new RegExp('.{1,'+n+'}','g')).join(' ');

/* ---------- Ce qui reste sur l'appareil ---------- */
let cfDbP=null;const cfDb=()=>cfDbP||(cfDbP=new Promise((ok,non)=>{const r=indexedDB.open('bm-essai-cles',1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>ok(r.result);r.onerror=()=>{cfDbP=null;non(r.error)}}));
const cfTx=async(m,f)=>{const d=await cfDb();return new Promise((ok,non)=>{const t=d.transaction('c',m),q=f(t.objectStore('c'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>non(t.error)})};
const cfQui=()=>ME&&ME.real&&signedIn()?authGet().uid:'ex-'+(WHOK||'principal'),cfRef=k=>cfQui()+'|'+k;
const cfC=()=>{const c=S.profile.cfC;return c&&typeof c==='object'&&c.k&&typeof c.k==='object'&&typeof c.cur==='string'&&c.k[c.cur]?c:null};
const cfFic=k=>{try{return JSON.parse(cfC().k[k])||{}}catch(e){return {}}};
/* cfL : ce que cet appareil garde ; undefined tant qu'on n'a pas regardé */
let cfL,cfLq='';
async function cfLocal(){const c=cfC(),q=cfQui()+(c?Object.keys(c.k).join():'');const L={};if(c)for(const k of Object.keys(c.k)){const r=await cfTx('readonly',s=>s.get(cfRef(k)));if(r)L[k]=r}cfL=L;cfLq=q;return L}
const cfIci=()=>{const c=cfC();if(!c)return false;if(cfL===undefined||cfLq!==cfQui()+Object.keys(c.k).join()){cfLocal().then(()=>render(),()=>{cfL={};cfLq=cfQui()+Object.keys(c.k).join();render()});return undefined}return !!cfL[c.cur]};

/* ---------- La clé ouverte : seulement en mémoire, le temps de lire ---------- */
let cfO=new Map(),cfClair=new Map();
const cfOuverte=()=>{const c=cfC();return !!(ui.unlocked&&c&&cfO.has(c.cur))};
function cfRange(){cfO.forEach(v=>v.raw.fill(0));cfO=new Map();cfClair=new Map();ui.cfn='';ui.cfpk=''}
async function cfPrend(k,raw){cfO.set(k,{raw,key:await cfAes(raw)})}
/* Fermer la clé pour cet appareil, avec le code choisi */
async function cfGarde(code){const c=cfC();for(const [k,v] of cfO){if(!c.k[k])continue;const old=(cfL||{})[k],dk=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']),s=cfHas(16),it=600000,kc=await cfAes(await cfDer(code,s,it));
  const r={dk,s,it,w:await cfFerme(dk,cfTe(await cfFerme(kc,v.raw,k)),k),e:0,t:0};if(old&&old.b)r.b=old.b;await cfTx('readwrite',x=>x.put(r,cfRef(k)))}await cfLocal();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}}
async function cfDeCode(code){let ok=false;const c=cfC();for(const k of Object.keys(cfL||{})){const r=cfL[k];try{const kc=await cfAes(await cfDer(code,r.s,r.it));await cfPrend(k,await cfOuvre(kc,new TextDecoder().decode(await cfOuvre(r.dk,r.w,k)),k));if(k===c.cur)ok=true}catch(e){}}if(!ok)cfRange();return ok}
/* Les notes déjà écrites sont chiffrées à la première ouverture ; plus rien n'en reste en clair dans l'espace */
async function cfMigre(){const c=cfC(),v=c&&cfO.get(c.cur);if(!v)return;let n=0;for(const p of S.people||[])for(const x of p.conf||[])if(x&&typeof x.text==='string'&&!x.x){const t=x.text,z=await cfFerme(v.key,cfTe(t),c.cur);if(!cfO.has(c.cur))return;cfClair.set(z,t);x.id=x.id||'n'+uid();x.k=c.cur;x.x=z;delete x.text;n++}
 if(S.profile.cfCode){delete S.profile.cfCode;n++}if(n){save();if(ME&&ME.real&&signedIn())try{await cloudPush()}catch(e){}}}
async function cfLis(L){let n=0;for(const x of L)if(x&&x.x&&!cfClair.has(x.x)){const v=cfO.get(x.k);if(!v)continue;let t=null;try{t=new TextDecoder().decode(await cfOuvre(v.key,x.x,x.k))}catch(e){}if(!cfO.has(x.k))return;cfClair.set(x.x,t);n++}if(n)cfRendre()}
const cfRendre=()=>{const n=document.getElementById('nc');if(n)ui.cfn=n.value;render()};
async function cfEntre(){ui.unlocked=true;ui.cfm='';await cfMigre();cfRendre()}

/* ---------- La clé de secours, sur papier ---------- */
async function cfPapier(){const c=cfC(),m=cfMot(32),w=await cfFerme(await cfHk(cfTe(m),c.cur,'papier'),cfO.get(c.cur).raw,c.cur);ui.cfpk={m,w}}
async function cfDePapier(s){const m=cfLit(s),c=cfC();let n=0;if(m.length!==32)return false;const kk=Object.keys(c.k);for(const k of kk){const w=cfFic(k).p;if(!w)continue;try{await cfPrend(k,await cfOuvre(await cfHk(cfTe(m),k,'papier'),w,k));n++}catch(e){}}return n>0&&(cfO.has(c.cur)||cfRanger1())}
/* Le papier d'une ancienne clé : elle redevient la clé en cours */
function cfRanger1(){const k=[...cfO.keys()][0];if(!k)return false;S.profile.cfC.cur=k;save();return true}

/* ---------- Passer la clé à un autre appareil ---------- */
const cfNet=()=>!!(ME&&ME.real&&signedIn()&&CLOUD_OK);
let cfPas=null;
async function cfPasse(m){const b=await cfDer(cfLit(m),cfTe('bigger|'+authGet().uid),600000,512);return {k:await cfAes(b.slice(0,32)),r:'users/'+authGet().uid+'/cle/'+cfHex(b.slice(32,52))}}
const cfFinPasse=()=>{if(!cfPas)return;clearTimeout(cfPas.t);const r=cfPas.r;cfPas=null;if(r)fsReq('DELETE',r).catch(()=>{})};
async function cfAttends(){cfFinPasse();const m=cfMot(10),moi=cfPas={m,at:Date.now()};render();try{const p=await cfPasse(m);if(cfPas!==moi)return;moi.r=p.r;await fsReq('PATCH',p.r,fsDoc({json:'{"q":1}',at:Date.now()}));moi.ok=1;if(cfPas===moi)render();
  const voir=async()=>{if(cfPas!==moi)return;if(Date.now()-moi.at>6e5){cfFinPasse();ui.cfm='autre';render();return}try{const d=fsRead(await fsReq('GET',p.r)),o=d&&JSON.parse(d.json);if(o&&o.w&&cfPas===moi){const L=JSON.parse(new TextDecoder().decode(await cfOuvre(p.k,o.w,'passage')));for(const k of Object.keys(L))await cfPrend(k,cfU(L[k]));cfFinPasse();if(cfO.has((cfC()||{}).cur)){ui.cfm='changer';ui.cfne=1;render();return}}}catch(e){}moi.t=setTimeout(voir,3000)};moi.t=setTimeout(voir,3000)}catch(e){if(cfPas===moi){moi.err=1;render()}}}

/* ---------- Les écrans ---------- */
const cfFaible=c=>/^(\d)\1+$/.test(c)||'01234567890'.includes(c)||'09876543210'.includes(c);
const cfChamp=(id,l,x)=>`<label class="f" for="${id}">${l}</label><input id="${id}" type="password" ${x||'inputmode="numeric" maxlength="8" autocomplete="off"'}>`;
const cfBt=(a,k,t,c='btn3')=>`<button class="${c}" data-a="${a}" ${k!==undefined?`data-k="${k}"`:''}>${t}</button>`,cfRow=(...L)=>`<div class="row2 cfrow">${L.filter(Boolean).join('')}</div>`;
const cfDit=t=>`<div class="cft">${t}</div>`;
function cfPorte(p){const c=cfC(),ici=c?cfIci():false,anc=!c&&!!S.profile.cfCode,L=p?p.conf:(S.people||[]).flatMap(x=>x.conf||[]),n=L.length,b=c&&ici&&cfL[c.cur].b;
 let m=ui.cfm||(!c?anc?'ancien':'choisir':ici?'ouvrir':'autre');if(c&&ici===undefined)m='attente';if(m==='papier'&&!ui.cfpk)m='ouvrir';if(['changer','papier'].includes(m)&&!(c&&cfO.has(c.cur)))m=c?ici?'ouvrir':'autre':'choisir';
 const fin=x=>`<section class="card" id="cfPorte" data-m="${m}"><h2>Notes confidentielles ${qm('conf')}</h2><div class="lock">${x}</div></section>`,non=cfBt('cfVers','','Annuler');
 if(m==='attente')return fin(cfDit('Un instant…'));
 if(m==='choisir'||m==='changer')return fin(cfDit(ui.cfne?'La clé est arrivée. Choisissez le code qui ouvrira vos notes sur cet appareil : 4 à 8 chiffres.':m==='changer'?'Choisissez un nouveau code pour cet appareil.':'Choisissez votre code : 4 à 8 chiffres. Il ouvre vos notes sur cet appareil, et personne d’autre ne le connaît.')+cfChamp('cf_1','Votre code')+cfChamp('cf_2','Le même code, une deuxième fois')+cfRow(cfBt('cfPose',undefined,'Enregistrer mon code',''),m==='changer'&&!ui.cfne&&non));
 if(m==='ancien')return fin(cfDit('Vos notes vont maintenant être chiffrées. Écrivez votre code actuel.')+cfChamp('pin','Votre code')+cfRow(cfBt('unlock',undefined,'Chiffrer mes notes',''),cfBt('cfVers','oubli','Code oublié ?')));
 if(m==='papier')return fin(`${cfDit('<b>Votre clé de secours.</b> Recopiez-la sur une feuille, ou imprimez-la, puis gardez-la chez vous dans une enveloppe. Elle rouvre vos notes si vous perdez vos appareils ou votre code. Nous ne pourrons pas vous la redonner.')}<div class="cfcle" translate="no">${cfGr(ui.cfpk.m).split(' ').map(x=>`<span>${x}</span>`).join('')}</div>${cfRow(cfBt('cfImp',undefined,'Imprimer','btn2'))}<label class="f" for="cf_v">Pour vérifier, écrivez les quatre derniers signes</label><input id="cf_v" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false">${cfRow(cfBt('cfPapOk',undefined,'Je l’ai gardée',''),cfBt('cfPapNon',undefined,'Plus tard'))}`);
 if(m==='oubli'&&anc)return fin(cfNet()?cfDit('Pour choisir un nouveau code, écrivez le mot de passe de votre compte.')+cfChamp('cf_p','Mot de passe','autocomplete="current-password"')+cfRow(cfBt('cfPreuve',undefined,'Continuer',''),non):cfDit('Vous découvrez l’application avec des exemples : vous pouvez choisir un nouveau code.')+cfRow(cfBt('cfVers','choisir','Choisir un nouveau code',''),non));
 if(m==='autre'||m==='oubli')return fin(cfDit(m==='oubli'?'Pas d’inquiétude, vos notes sont toujours là. Comment voulez-vous les retrouver ?':'Vos notes sont chiffrées, et cet appareil n’a pas encore la clé. Comment voulez-vous l’ouvrir ?')+`<div class="cfch">${b&&m==='oubli'?csLn('data-a="cfBio"','Avec mon visage ou mon empreinte'):''}${cfNet()?csLn('data-a="cfVers" data-k="passe"','Avec un autre de mes appareils','celui où vos notes s’ouvrent déjà'):''}${Object.keys(c.k).some(k=>cfFic(k).p)?csLn('data-a="cfVers" data-k="lire"','Avec ma clé de secours','la feuille gardée chez vous'):''}${csLn('data-a="cfVers" data-k="rien"','Je n’ai plus rien de tout cela')}</div>`+(m==='oubli'?cfRow(non):''));
 if(m==='passe')return fin(!cfPas?cfDit('Un instant…'):cfPas.err?cfDit('La connexion ne répond pas. Réessayez dans un moment.')+cfRow(cfBt('cfVers','passe','Réessayer',''),non):`${cfDit('Sur votre autre appareil, ouvrez vos notes confidentielles, puis <b>Ma clé et mes appareils › Ajouter un appareil</b>. Écrivez-y ce code :')}<div class="cfcle cfpa" translate="no">${cfGr(cfPas.m,5).split(' ').map(x=>`<span>${x}</span>`).join('')}</div>${cfDit(cfPas.ok?'Gardez cette page ouverte. Le code sert une seule fois, pendant dix minutes. Ne le donnez à personne.':'Un instant…')}${cfRow(non)}`);
 if(m==='lire')return fin(cfDit('Écrivez les 32 signes de votre feuille. Les espaces ne comptent pas.')+`<label class="f" for="cf_k">Ma clé de secours</label><textarea id="cf_k" rows="3" autocomplete="off" autocapitalize="characters" spellcheck="false"></textarea>`+cfRow(cfBt('cfLire',undefined,'Ouvrir mes notes',''),non));
 if(m==='rien')return fin(cfDit('Sans appareil déjà ouvert ni clé de secours, personne ne peut ouvrir ces notes, pas même BIGGER. Vous pouvez commencer avec une nouvelle clé. Les anciennes notes restent fermées : si vous retrouvez votre feuille, elles se rouvriront.')+cfRow(cfBt('cfVers','neuve','Commencer avec une nouvelle clé',''),non));
 if(m==='neuve')return fin(cfDit('Choisissez un code pour votre nouvelle clé : 4 à 8 chiffres.')+cfChamp('cf_1','Votre code')+cfChamp('cf_2','Le même code, une deuxième fois')+cfRow(cfBt('cfPose','neuve','Enregistrer mon code',''),non));
 return fin(cfDit(n?(n>1?n+' notes, à vous et à personne d’autre.':'Une note, à vous et à personne d’autre.'):'Aucune note pour le moment.')+(b?cfRow(cfBt('cfBio',undefined,'Ouvrir avec mon visage ou mon empreinte','')):'')+cfChamp('pin','Votre code')+cfRow(cfBt('unlock',undefined,'Ouvrir',b?'btn2':''),cfBt('cfVers','oubli','Code oublié ?')))}
vConf=function(p){if(!cfOuverte()||['papier','changer'].includes(ui.cfm))return cfPorte(p);const L=p.conf||[];if(L.some(x=>x.x&&!cfClair.has(x.x)&&cfO.has(x.k)))cfLis(L);
 const li=x=>{const t=x.x?cfClair.get(x.x):x.text;return `<li><span class="grow">${x.x&&!cfO.has(x.k)?'<i>Cette note est fermée par une ancienne clé.</i>':t===undefined?'…':t===null?'<i>Cette note est abîmée et ne peut pas s’ouvrir.</i>':esc(t)}<div class="small">${fmtS(x.date)}</div></span></li>`};
 return `<section class="card" id="cfNotes"><h2>Notes confidentielles ${qm('conf')}</h2><div class="small">Chiffrées avec votre clé. Personne d’autre ne peut les lire, pas même BIGGER.</div>${cfFic(cfC().cur).p?'':csLn('data-a="cfPapier"','Créer ma clé de secours','sans elle, un code oublié peut fermer vos notes pour toujours')}
 <ul class="list" style="margin-top:6px">${L.map(li).join('')||'<li class="muted">Aucune note.</li>'}</ul>
 <textarea id="nc" placeholder="Nouvelle note confidentielle">${esc(ui.cfn||'')}</textarea>${cfRow(`<button data-a="addConf" data-id="${esc(p.id)}">Enregistrer</button>`,cfBt('lockConf',undefined,'Verrouiller','btn2'))}${csLn('data-a="cfPage"','Ma clé et mes appareils')}</section>`};
/* Ma clé et mes appareils */
A.cfPage=()=>{ui.cfm='';ui.view={type:'cfk'};render();scrollTo(0,0)};NAV.push('cfPage');
const cfPkOk=()=>!!(window.PublicKeyCredential&&navigator.credentials&&navigator.credentials.create);
function vCfk(){dsTitle('Mes notes','Ma clé et mes appareils','personne d’autre ne peut les lire');if(!cfOuverte()||ui.cfm)return `<div class="cuw prw">${cfPorte(null)}</div>`;const c=cfC(),f=cfFic(c.cur),b=((cfL||{})[c.cur]||{}).b;
 return `<div class="cuw prw"><div class="cug">${cuBox('Cet appareil','sun','b',`<p class="cusa">Vos notes s’ouvrent ici avec votre code.${cfNet()?cgNums[myUid()]?`<br>Votre numéro d’utilisateur : <b translate="no">${cgNums[myUid()]}</b>`:(cgNum(myUid()).then(()=>render()),''):''}</p>${csLn('data-a="cfVers" data-k="changer"','Changer mon code')}${cfPkOk()?b?csLn('data-a="cfBioNon"','Ne plus ouvrir avec mon visage ou mon empreinte'):csLn('data-a="cfBioOui"','Ouvrir avec mon visage ou mon empreinte','utile aussi si vous oubliez votre code'):''}`)}
 ${cuBox('Ma clé de secours','pen','y',`<p class="cusa">${f.p?'Votre feuille a été préparée le '+fmtL(f.d)+'. Elle rouvre vos notes sur n’importe quel appareil.':'Elle n’existe pas encore. Si vous perdez cet appareil ou votre code, vos notes resteraient fermées.'}</p>${csLn('data-a="cfPapier"',f.p?'Refaire ma feuille':'Créer ma clé de secours',f.p?'l’ancienne ne marchera plus':'cela prend une minute')}`)}
 ${cuBox('Ajouter un appareil','home','g',cfNet()?`<p class="cusa">Sur le nouvel appareil, ouvrez vos notes et choisissez « Avec un autre de mes appareils ». Écrivez ici le code qu’il affiche.</p><label class="f" for="cf_a">Le code affiché</label><input id="cf_a" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false">${cfRow(cfBt('cfDonne',undefined,'Autoriser cet appareil',''))}`:'<p class="cusa">Dans votre vrai espace, votre téléphone et votre ordinateur se passent la clé ici.</p>')}</div></div>`}
OU.unshift([/^ma cle et mes appareils$/,'lock','night','Vos notes ne sont qu’à vous']);
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='cfk'&&!isAsst()){tabs();document.getElementById('main').innerHTML=vCfk();modal();postRender();return}return f.apply(this,arguments)}}
{const f=srchMods;srchMods=function(){const L=f();if(!isAsst()&&!isMem()&&cfC())L.push(['Ma clé et mes appareils','notes confidentielles code oublie chiffrer cle secours empreinte visage','cfPage','',1]);return L}}

/* ---------- Les gestes ---------- */
const cfUn=f=>{let on=0;return async function(el,e){if(on)return;on=1;try{return await f.call(this,el,e)}catch(x){console.warn('notes',x);toast('Cela n’a pas marché. Réessayez dans un moment.')}finally{on=0}}};
async function cfNeuve(code){const k='c'+cfHex(cfHas(8)),c=S.profile.cfC&&S.profile.cfC.k?S.profile.cfC:{cur:'',k:{}};await cfPrend(k,cfHas(32));c.k[k]=JSON.stringify({p:'',d:T()});c.cur=k;S.profile.cfC=c;await cfGarde(code);save();await cfMigre();ui.unlocked=true;await cfPapier();ui.cfm='papier';if(cfNet())try{await cloudPush()}catch(e){}}
const cfDeux=()=>{const a=val('cf_1').trim(),b=val('cf_2').trim();formClr();if(!/^\d{4,8}$/.test(a)){formErr('Écrivez 4 à 8 chiffres.','cf_1');return ''}if(cfFaible(a)){formErr('Ce code se devine trop facilement. Choisissez-en un autre.','cf_1');return ''}if(a!==b){formErr('Les deux codes ne sont pas les mêmes.','cf_2');return ''}return a};
/* Avant de créer une clé, on regarde si un autre appareil ne l'a pas déjà fait */
async function cfLibre(id){if(!cfNet())return true;try{await cloudPull()}catch(e){}if(cloud.state==='err'){formErr('Il faut une connexion pour créer votre clé. Réessayez dans un moment.',id);return false}if(cfC()){ui.cfm='';await cfLocal();render();toast('Votre clé existe déjà : ouvrez-la sur cet appareil.');return false}return true}
Object.assign(A,{
 cfVers:el=>{cfFinPasse();ui.cfne=0;ui.cfm=el.dataset.k||'';formClr();if(ui.cfm==='passe')cfAttends();else render()},
 cfPose:cfUn(async el=>{const a=cfDeux();if(!a)return;if(el&&el.dataset.k==='neuve'){await cfNeuve(a);render();return}if(cfC()){if(!cfO.has(cfC().cur))return;await cfGarde(a);ui.cfne=0;await cfEntre();toast('Votre code est enregistré');return}if(!await cfLibre('cf_1'))return;await cfNeuve(a);render()}),
 unlock:cfUn(async()=>{formClr();const v=val('pin').trim(),a=S.profile.cfCode,c=cfC();if(!c){if(!a)return;if(cfHex(await cfDer(v,cfTe(a.s),200000))!==a.h){formErr('Ce n’est pas le bon code.','pin');return}if(!await cfLibre('pin'))return;await cfNeuve(v);render();return}
  await cfLocal();const r=cfL[c.cur];if(!r)return render();if(Date.now()<r.t){const s=Math.ceil((r.t-Date.now())/1000);formErr('Trop d’essais. Réessayez dans '+(s>90?Math.ceil(s/60)+' minutes.':s+' secondes.'),'pin');return}
  if(await cfDeCode(v)){r.e=0;r.t=0;await cfTx('readwrite',x=>x.put(r,cfRef(c.cur)));await cfEntre()}else{r.e++;if(r.e%5===0)r.t=Date.now()+[1,5,15,60][Math.min(3,r.e/5-1)]*6e4;await cfTx('readwrite',x=>x.put(r,cfRef(c.cur)));formErr('Ce n’est pas le bon code.','pin')}}),
 lockConf:()=>{cfRange();ui.unlocked=false;ui.cfm='';render()},
 addConf:cfUn(async el=>{const t=val('nc').trim(),c=cfC(),v=c&&cfO.get(c.cur),p=person(el.dataset.id);if(!t||!v||!p)return;const z=await cfFerme(v.key,cfTe(t),c.cur);cfClair.set(z,t);(p.conf=p.conf||[]).push({id:'n'+uid(),date:T(),k:c.cur,x:z});ui.cfn='';save();render()}),
 cfPapier:cfUn(async()=>{if(!cfOuverte())return;await cfPapier();ui.cfm='papier';render()}),
 cfPapOk:cfUn(async()=>{formClr();const x=ui.cfpk,c=cfC();if(!x)return;if(cfLit(val('cf_v'))!==x.m.slice(-4)){formErr('Ce ne sont pas les quatre derniers signes. Vérifiez votre feuille.','cf_v');return}c.k[c.cur]=JSON.stringify({...cfFic(c.cur),p:x.w,d:T()});ui.cfpk='';ui.cfm='';save();if(cfNet())try{await cloudPush()}catch(e){}cfRendre();toast('Votre clé de secours est prête')}),
 cfPapNon:()=>{ui.cfpk='';ui.cfm='';render()},
 cfImp:()=>{const x=ui.cfpk;if(!x)return;let d=document.getElementById('cfprint');if(!d){d=document.createElement('div');d.id='cfprint';document.body.appendChild(d)}d.innerHTML=`<h1>Ma clé de secours</h1><p>BIGGER MINISTRY, notes confidentielles. Préparée le ${fmtL(T())}.</p><div>${cfGr(x.m).split(' ').map(y=>`<b>${y}</b>`).join('')}</div><p>Gardez cette feuille chez vous, dans une enveloppe fermée. Ne la photographiez pas et ne l’envoyez à personne.</p><p>Pour vous en servir : ouvrez vos notes confidentielles, touchez « Code oublié ? », puis « Avec ma clé de secours ».</p>`;document.documentElement.classList.add('cfimp');const f=()=>{document.documentElement.classList.remove('cfimp');d.remove();removeEventListener('afterprint',f)};addEventListener('afterprint',f);print()},
 cfLire:cfUn(async()=>{formClr();if(!await cfDePapier(val('cf_k'))){formErr('Cette clé n’ouvre pas vos notes. Vérifiez chaque signe.','cf_k');return}ui.unlocked=false;ui.cfm='changer';ui.cfne=1;render()}),
 cfDonne:cfUn(async()=>{formClr();const m=cfLit(val('cf_a'));if(m.length!==10){formErr('Le code compte dix signes.','cf_a');return}const p=await cfPasse(m);let d=null;try{d=fsRead(await fsReq('GET',p.r))}catch(e){if(e.code!==404&&!/404|NOT_FOUND/i.test(String(e.message)))throw e}
  if(!d||Date.now()-d.at>6e5){formErr('Aucun appareil n’attend avec ce code. Vérifiez-le, ou demandez-en un nouveau.','cf_a');return}const L={};cfO.forEach((v,k)=>L[k]=cfB(v.raw));await fsReq('PATCH',p.r,fsDoc({json:JSON.stringify({w:await cfFerme(p.k,cfTe(JSON.stringify(L)),'passage')}),at:Date.now()}));const e=document.getElementById('cf_a');if(e)e.value='';toast('Autorisé. Votre autre appareil reçoit la clé.')}),
 cfPreuve:cfUn(async()=>{formClr();const u=myUid(),m=(document.getElementById('cf_p')||{}).value||'';if(!m){formErr('Écrivez votre mot de passe.','cf_p');return}
  try{const j=await fbPost('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+FB.apiKey,{email:authGet().email,password:m,returnSecureToken:true});if(j.localId!==u)throw new Error('INVALID_PASSWORD');ui.cfm='choisir';render()}catch(e){formErr(/PASSWORD|LOGIN/.test(e.message)?'Ce n’est pas le bon mot de passe.':fbMsg(e.message),'cf_p')}}),
 /* Le visage ou l'empreinte : le téléphone rend un secret, qui ouvre la clé à la place du code */
 cfBioOui:cfUn(async()=>{const s=cfHas(32),pk={userVerification:'required'};let i;try{const k=await navigator.credentials.create({publicKey:{challenge:cfHas(32),rp:{name:'BIGGER MINISTRY'},user:{id:cfHas(16),name:'Notes confidentielles',displayName:'Notes confidentielles'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',...pk},extensions:{prf:{}}}});if(!((k.getClientExtensionResults().prf||{}).enabled)){toast('Cet appareil ne le permet pas encore. Votre code reste la bonne façon d’ouvrir.');return}i=new Uint8Array(k.rawId)}catch(e){if(e.name==='NotAllowedError')return;throw e}
  const x=await cfPrf(i,s);if(!x)return;const c=cfC();if(!cfO.has(c.cur))return;const r=cfL[c.cur];r.b={i,s,w:await cfFerme(await cfHk(x,c.cur,'visage'),cfO.get(c.cur).raw,c.cur)};await cfTx('readwrite',y=>y.put(r,cfRef(c.cur)));render();toast('C’est prêt sur cet appareil')}),
 cfBioNon:cfUn(async()=>{const c=cfC(),r=cfL[c.cur];delete r.b;await cfTx('readwrite',y=>y.put(r,cfRef(c.cur)));render()}),
 cfBio:cfUn(async()=>{const c=cfC(),r=(cfL||{})[c.cur],ou=ui.cfm==='oubli';if(!r||!r.b)return;const x=await cfPrf(r.b.i,r.b.s);if(!x)return;await cfPrend(c.cur,await cfOuvre(await cfHk(x,c.cur,'visage'),r.b.w,c.cur));if(ou){ui.cfm='changer';ui.cfne=0;ui.unlocked=true;render()}else await cfEntre()})
});
async function cfPrf(i,s){try{const g=await navigator.credentials.get({publicKey:{challenge:cfHas(32),allowCredentials:[{type:'public-key',id:i}],userVerification:'required',extensions:{prf:{eval:{first:s}}}}});const x=((g.getClientExtensionResults().prf||{}).results||{}).first;return x?new Uint8Array(x):null}catch(e){if(e.name==='NotAllowedError')return null;throw e}}
['unlock','addConf','cfPose'].forEach(k=>NAV.includes(k)&&NAV.splice(NAV.indexOf(k),1));

/* ---------- Refermer ---------- */
let cfParti=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cfParti=Date.now();else if(cfO.size&&cfParti&&Date.now()-cfParti>60000&&ui.cfm!=='papier'){cfRange();ui.unlocked=false;ui.cfm='';if(!ui.modal)render()}});
/* La case reste ouverte pendant qu'on s'en sert (les longues pages replient leurs cases à chaque affichage) */
let cfOuv='';for(const k of ['cfVers','cfPose','unlock','lockConf','addConf','cfPapier','cfPapOk','cfPapNon','cfLire','cfBio']){const f=A[k];A[k]=function(el,e){cfOuv=(ui.view||{}).id||'';return f.call(this,el,e)}}
{const f=postRender;postRender=function(){f();if(!ui.unlocked&&cfO.size&&!['changer','papier'].includes(ui.cfm))cfRange();if(cfPas&&ui.cfm!=='passe')cfFinPasse();if(cfOuv&&(ui.view||{}).id===cfOuv){const x=document.querySelector('#cfPorte,#nc'),c=x&&x.closest('section.card');if(c)c.classList.remove('cz')}else{if((ui.view||{}).type!=='cfk'&&cfOuv){ui.cfm='';ui.cfn=''}cfOuv=''}}}
