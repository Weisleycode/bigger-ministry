/* ==========================================================================
   Partout pareil (26 déc. 2026) : ce qui était caché se voit tout de suite
   (se connecter, Mon appel), et l'Accueil de l'ordinateur donne les mêmes
   informations que celui du téléphone.
   ========================================================================== */
const ppIn=()=>!!(ME&&ME.real);

/* La copie d'essai lit l'espace réel, mais range ses changements à part :
   rien de ce qu'on essaie ici ne modifie l'application en service. */
{const f=stateKey;stateKey=function(){const k=f();return /\/states\/reel$/.test(k)?k+'-essai':k}}
async function ppState(){const u='users/'+authGet().uid+'/states/';let d=null;try{d=fsRead(await daClair(await fsReq('GET',u+'reel-essai')))}catch(e){if(e.code&&e.code!==404)throw e}return d&&d.json?d:fsRead(await fsReq('GET',u+'reel'))}
/* Connecté(e), mais encore devant les exemples : ouvrir le vrai espace */
let ppBusy=0;
async function ppOpen(quiet){if(ppIn()||ppBusy||!CLOUD_OK||!signedIn())return false;ppBusy=1;
 try{const d=await ppState();const S2=d&&d.json?JSON.parse(d.json):null;
  if(S2&&S2.realProf){S2.loginDone=1;localStorage.setItem('bm-real',JSON.stringify(S2.realProf));localStorage.setItem('bm-proto-v2-reel',JSON.stringify(S2));localStorage.setItem('bm-synced-bm-proto-v2-reel','1');location.replace(location.pathname+'?_v='+Date.now());return true}
  if(!quiet){ui.modal={type:'ppNo'};modal()}}
 catch(e){if(!quiet)toast('Votre espace n’a pas pu s’ouvrir. Vérifiez internet, puis réessayez.')}
 finally{ppBusy=0}return false}
A.ppMine=()=>{toast('J’ouvre votre espace…');ppOpen()};
{const f=A.clPw;A.clPw=async function(){await f.apply(this,arguments);await ppOpen()}}
{const f=modal0;modal0=function(){if(ui.modal&&ui.modal.type==='ppNo'){document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="Relier mon église"><span class="n2grip"></span><h2 class="n2t">Vous êtes connecté(e)</h2><div class="dsital">Ce compte n’est encore relié à aucune église.</div><button class="n2btn nv" data-a="ppJoin" data-k="join">Rejoindre mon église</button><button class="n2btn ol" data-a="ppJoin" data-k="create">Créer l’espace de mon église</button><button class="dslk n2all" data-a="close">Plus tard</button></div></div>`;return}f()}}
A.ppJoin=el=>{ui.modal={type:'login',i:0};A.entGo(el)};
/* À l'ouverture sans profil d'exemple dans l'adresse */
setTimeout(()=>{if(!FICHE&&!INSCR&&!new URLSearchParams(location.search).get('p'))ppOpen(true)},400);

/* ---------- Me connecter : un seul geste, droit sur « Mon compte » ---------- */
A.ppCo=()=>{ui.modal=null;ui.view=null;A.settings?A.settings({dataset:{}}):(ui.view={type:'settings'},render());
 const go=n=>{const c=document.querySelector('#cloud')||[...document.querySelectorAll('#main section.card')].find(x=>/^\s*Mon compte/.test((x.querySelector('h2')||{}).textContent||''));if(c){const i=c.querySelector('input');if(i)i.focus({preventScroll:true});scrollTo({top:c.getBoundingClientRect().top+scrollY-12,behavior:'instant'})}else if(n)setTimeout(()=>go(n-1),120)};setTimeout(()=>go(5),180)};
NAV.push('ppCo');
const ppCoRow=()=>ppIn()?'':signedIn()?n2Row('data-a="ppMine"','Ouvrir mon espace','vous regardez les exemples',{dot:1}):n2Row('data-a="ppCo"','Me connecter','vous regardez les exemples',{dot:1});

/* En haut de Plus, et dans Messages tant qu'on regarde les exemples */
{const f=postRender;postRender=function(){f.apply(this,arguments);try{
 const m=document.getElementById('main');if(!m||FICHE||INSCR)return;
 if(ui.view&&ui.view.type==='plus'&&!ppIn()&&!m.querySelector('.ppco')){const s=m.querySelector('.n2plus,.n2full')||m;const q=[...s.children].find(x=>x.matches('.n2grp'));const h=`<div class="n2grp ppco">${ppCoRow()}</div>`;const t=[...s.children].find(x=>/^\s*Mes outils/.test(x.textContent));if(t)t.insertAdjacentHTML('beforebegin',h);else if(q)q.insertAdjacentHTML('beforebegin',h)}
 if(!ppIn())m.querySelectorAll('.n2note').forEach(n=>{if(/Conversations d’exemple/.test(n.textContent)&&!n.querySelector('button'))n.insertAdjacentHTML('beforeend',` <button class="dslk" data-a="${signedIn()?'ppMine':'ppCo'}">${signedIn()?'Ouvrir mon espace':'Me connecter'} →</button>`)});
 const b=m.querySelector('.n2foot [data-a="updMan"]');if(b&&window.caches)caches.keys().then(k=>{const x=k.map(y=>y.match(/^bm-essai-v(\d+)/)).find(Boolean);if(x&&b.isConnected)b.textContent='Version d’essai '+x[1]}).catch(()=>{})
 }catch(e){console.warn('pp',e)}}}

/* Le menu de ma photo : me connecter, mon appel */
{const f=modal0;modal0=function(){f();if(!(ui.modal&&ui.modal.type==='dsAvm'))return;const p=document.querySelector('#modal [data-a="dsProfil"]');if(!p)return;const row=(a,t,s,d)=>`<button class="n2l" data-a="${a}"><span><b>${t}</b><small>${s}</small></span>${d?'<i class="dot"></i>':'<span class="ar">→</span>'}</button>`;const a=apMine(),c=apMyC();
 p.insertAdjacentHTML('afterend',row('appel','Mon appel',c?'ma consécration':a?'ce que j’ai confié':'le confier, en privé'));
 if(!ppIn())p.insertAdjacentHTML('beforebegin',row(signedIn()?'ppMine':'ppCo',signedIn()?'Ouvrir mon espace':'Me connecter','vous regardez les exemples',1))}}

/* Mon appel : aussi dans Plus › Moi */
{const f=menuSheet;menuSheet=function(){let h=f();if(h.includes('data-a="appel"'))return h;const i=h.indexOf('data-k="priv"');const j=i>0?h.lastIndexOf('<button class="mtile"',i):-1;if(j<0)return h;return h.slice(0,j)+`<button class="mtile" data-a="appel" data-k=""><span class="mti">${SVG('<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.4-5-6-5 0 3.400 2.400 5 6 5z"/>')}</span><span class="mtl">Mon appel</span></button>`+h.slice(j)}}

/* ---------- L'Accueil de l'ordinateur : la même grande case, les mêmes lignes ---------- */
{const f=csHome;csHome=function(jr){const s=jr.querySelector('#dsToday');const sl=s&&s.querySelector('.n2sl'),dt=s&&s.querySelector('.n2dt');const at=b=>[...b.attributes].filter(x=>/^data-/.test(x.name)).map(x=>`${x.name}="${esc(x.value)}"`).join(' ');const at1=h=>h.replace('class="csln"','class="csln att"'),L=s?[...s.querySelectorAll('.dsl,.n2all')].map(b=>b.matches('.n2all')?`<button class="dslk" ${at(b)}>Réduire</button>`:b.matches('.n2et')?at1(csLn(at(b),'Et aussi',b.querySelector('.t').textContent.replace(/^\s*Et aussi\s*/,''))):b.matches('.sulg')?csLn(at(b),b.querySelector('.t').textContent).replace('class="csln"','class="csln att sulg"'):at1(csLn(at(b),b.querySelector('.t').textContent))):[];
 const une=sl?`<div class="cs csw ppune" data-cs="une">${sl.outerHTML}${dt?dt.outerHTML:''}</div>`:'';
 if(s)s.remove();f(jr);
 const u=jr.querySelector('.n2une');if(une&&u)u.outerHTML=une;
 const b=jr.querySelector('[data-cs="jour"] .csb');if(b&&L.length){const n=b.querySelector('.csno');if(n)n.remove();b.insertAdjacentHTML('afterbegin',L.join(''))}
 /* Huit lignes au plus : la suite est dans l'agenda */
 if(b){const R=[...b.children];if(R.length>8){R.slice(7).forEach(x=>x.remove());b.insertAdjacentHTML('beforeend',csL('Tout voir','data-a="p5plan"'))}}
 const w=jr.querySelector('[data-cs="heure"] .mtl');if(w&&sl)w.remove()}}

/* Une fenêtre se ferme dès qu'on y choisit une page */
document.addEventListener('click',e=>{const M=ui.modal;if(!M||M.type!=='dsAvm')return;const b=e.target.closest&&e.target.closest('#modal [data-a]');if(b&&!['ovClose','close'].includes(b.dataset.a)&&(!e.target.closest('.sheet')||b.closest('.sheet')))ui.modal=null},true);
{const f=A.dsProfil;A.dsProfil=function(){ui.modal=null;return f.apply(this,arguments)}}

/* Dans un vrai espace, jamais de publication d'exemple, même pendant le premier chargement */
{const f=cpSeed;cpSeed=function(){if(ppIn()){S.cposts=(S.cposts||[]).filter(x=>!/^cp\d{1,2}$/.test(x.id));return}f.apply(this,arguments)}}
{const f=cpNetL;cpNetL=function(){return ppIn()?[]:f.apply(this,arguments)}}
{const f=cpBig;cpBig=function(){return ppIn()?[]:f.apply(this,arguments)}}
{const vide=x=>`<div class="n2box">${x}</div>`;
 const r=cpReseau;cpReseau=function(){return ppIn()&&!(S.news||[]).some(n=>n.aud==='reseau')?vide('Rien n’a encore été partagé dans votre réseau.'):r.apply(this,arguments)};
 const b=cpBigger;cpBigger=function(){return ppIn()&&!cpBig().length?vide('BIGGER n’a encore rien publié.'):b.apply(this,arguments)}}
/* « Mon église » ouvre la page de l'église (cultes, adresse, équipe) ; les nouvelles se lisent dans « Communauté » */
{const f=vPlus;vPlus=function(){return f().replace(/<button data-a="(?:tab|menuGo|eglise)" data-k="(?:eglise)?"(?=>(?:(?!<\/button>).)*(?:Mon église|La page de l’église)<\/button>)/g,'<button data-a="cpOpen" data-k=""')}}
