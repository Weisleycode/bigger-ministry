/* Tout voir avant l'essai (98-z-voir.js) : le ministre principal voit tout, les autres rien de plus, et rien ne part.
   Deux comptes d'une église inventée, l'émulateur (port 8085). Lancer : node firebase/tests-voir.js [390 ou 1440], VUES=dossier pour les images */
const {banc,req,at}=require('./banc.js');let n=0,ko=0;const t=(k,v,x)=>{n++;if(!v){ko++;console.log('✗',k,'→',String(x===undefined?'':typeof x==='string'?x:JSON.stringify(x)).slice(0,600).replace(/\n/g,' / '))}};
const LA=+process.argv[2]||390,C='VOI-'+Math.floor(Math.random()*9000+1000),NM={['vrMp'+LA]:['Pasteur Elie','Vasseur',C,1],['vrMi'+LA]:['Ines','Marchal',C,1],['vrFi'+LA]:['Nina','Costa',C]},RO={['vrMp'+LA]:['principal'],['vrMi'+LA]:['ministre'],['vrFi'+LA]:['fidele']};
/* Des comptes propres à chaque largeur : les deux passages peuvent tourner ensemble */
(async()=>{const B=await banc(NM,t,{tri:1});try{const {D,compte}=B;await B.eglise(C,{owner:'vrMp'+LA,min:['vrMp'+LA,'vrMi'+LA],mp:['vrMp'+LA]});for(const u in NM)await req('PATCH',`pub/${C}/qui/${u}`,'OWNER',{n:NM[u].slice(0,2).join(' '),r:u==='vrMp'+LA?['mp','ps']:u==='vrMi'+LA?['ps']:['mb'],by:'x',at:1});
 const P={},parti=[];for(const u in NM)for(const k of ['reel-essai','principal','membre'])await req('DELETE',`users/${u}/states/${k}`,'OWNER');
 for(const u in NM){P[u]=await compte(u,LA,900);await D(P[u],`Object.assign(ME,realProf({prenom:'${NM[u][0]}',nom:'${NM[u][1]}',code:'${C}',roles:${JSON.stringify(RO[u])}}));ME.eglise=S.profile.eglise;S.account.roles=${JSON.stringify(RO[u])};ui.modal=null;ui.view=null;ui.tab='jour';render();modal();1`)}
 const [mp,mi,fi]=Object.values(P),Z="ui.modal=null;modal();ui.view=null;ui.tab='jour';render();",img=async k=>{if(process.env.VUES){await mp.evaluate(()=>document.querySelectorAll('.toast').forEach(e=>e.remove()));await mp.screenshot({path:`${process.env.VUES}/voir-${LA}-${k}.png`})}};
 const F0=await D(mp,"triFermes().join()"),tout="TRIK.filter(k=>!['prix','maison'].includes(k))";t('au départ, beaucoup est fermé',F0.split(',').length>12,F0);
 for(const u of ['vrMi'+LA,'vrFi'+LA]){await D(P[u],"A.voirOn();S.ouvVoir={c:chCode(),f:'2099-01-01'};1");t(NM[u][0]+' ne peut pas tout voir',await D(P[u],"!voirOn()&&!estOuvert('cours')&&!estOuvert('dons')"));await D(P[u],"delete S.ouvVoir;1")}
 await D(mp,Z+"A.tri();1");await at(200);await img('1-avant');await B.go(mp,'[data-a=voirOn]');await at(300);
 t('tout paraît',await D(mp,tout+".every(estOuvert)"),await D(mp,"triFermes().join()"));t('l’argent simulé et la Maison reliée restent fermés',await D(mp,"triFermes().join()==='prix'&&!estOuvert('maison')"));await img('2-pendant');
 t('la page dit ce qui n’est pas réel',/Pas encore réel\. Aucun paiement/.test(await mp.innerText('#main')));t('rien ne déborde',await B.deborde(mp)<=0);
 mp.on('request',r=>{const u=r.url();if(/firestore\.googleapis/.test(u)&&['PATCH','DELETE'].includes(r.method()))parti.push(decodeURIComponent(u.split('/documents/')[1]||'')+' '+(((r.postData()||'').match(/"kind":\{"stringValue":"(\w+)/)||[])[1]||''))});
 const K=await mp.evaluate(()=>[...document.querySelectorAll('[data-a=voirVa]')].map(e=>e.dataset.k));t('chaque outil a son bouton',K.length>=14,K);
 for(const k of K){await D(mp,Z+"A.tri();1");await at(120);await mp.locator(`[data-a=voirVa][data-k=${k}]`).click();await at(400);const o=JSON.parse(await D(mp,"JSON.stringify({v:ui.view&&ui.view.type,k:ui.view&&ui.view.k,m:ui.modal&&ui.modal.type,t:ui.tab,s:ui.stab})"));const x=await mp.innerText('#main');
  t(k+' s’ouvre',(o.v!=='tri'||o.m)&&(o.v||o.m||k==='partage'&&o.s==='partage')&&x.length>20,o);if(o.v&&!o.m)t(k+' porte la marque',/Personne d’autre ne voit cet outil/.test(x),x.slice(0,200));t(k+' ne déborde pas',await B.deborde(mp)<=0);await img('o-'+k)}
 t('les deux outils qui écrivent pour de vrai le disent',await D(mp,"['plans','deplacements'].every(k=>vTri().includes(esc(VRV[k])))"));
 /* Ce qui partirait vraiment est arrêté */
 const ess=async(k,c)=>{const r=await D(mp,`(async()=>{voTap=Date.now();try{await ${c};return 'parti'}catch(e){return e.message}})()`);t(k+' ne part pas',r==='aperçu',r)};
 for(const [k,p] of [['cours','pub/'+C+'/crs/x'],['cellule','pub/'+C+'/cel/x'],['direct','pub/'+C+'/dir/x'],['réunion','reu/x'],['partage','pub/'+C+'/part/x'],['entre églises','rg/x'],['suivre','pub/'+C+'/cra/x'],['radio','pub/'+C+'/rad/x']])await ess(k,`fsReq('PATCH','${p}',{fields:{}})`);
 await ess('évangélisation',`fsReq('PATCH','pub/${C}/feed/z',{fields:{kind:{stringValue:'evg'}}})`);
 await D(mp,"feedPut('word','wZ',{t:'x'}).then(()=>1)");await at(300);t('une annonce ordinaire part toujours',parti.some(x=>/feed\/wZ/.test(x)),parti);
 t('le direct ne sonne chez personne',!parti.some(x=>/\/(dir|reu|cel|crs|crp|part|rel|cra|vit|sui|rad|radc)\/|^(rg|reu)\//.test(x)||/ (evgj?|gov|ouv)$/.test(x)),parti);
 await D(mp,Z+"voTap=Date.now();fsReq('PATCH','reu/x',{fields:{}}).catch(()=>toast('vérifiez Internet'));1");await at(150);t('le message dit pourquoi',/Vous regardez seulement/.test(await mp.innerText('body')));
 await D(mp,"S.myGifts=[];A.giveOk();1");t('aucun don simulé',await D(mp,"!S.myGifts.length"));
 /* Les autres */
 for(const p of [mi,fi]){await D(p,"(async()=>{memAt=0;await memberSync();await feedPull(true);render();return 1})()");t('rien de plus chez les autres',await D(p,"triFermes().length>12&&!estOuvert('cours')&&!estOuvert('direct')"))}
 /* Ouvrir vraiment un outil pendant qu'on regarde */
 await D(mp,"triMet('cours',1).then(()=>1)");await at(300);t('un outil ouvert pour l’église sert vraiment',await D(mp,"!voirSeul('cours')&&!voirRetient('PATCH','pub/x/crs/y',{})"));
 await D(mp,Z);await at(200);t('l’Accueil le rappelle',await D(mp,"dsAtt([]).some(x=>/pour regarder/.test(x.t))"));
 await D(mp,"A.tri();1");await at(200);await B.go(mp,'[data-a=voirOff]');await at(200);t('refermé d’un geste, le choix de l’église demeure',await D(mp,"!voirOn()&&!estOuvert('direct')&&estOuvert('cours')"));
 await D(mp,"S.ouvVoir={c:chCode(),f:addD(T(),-1)};render();1");t('le jour dit, tout se referme seul',await D(mp,"!estOuvert('direct')"));await D(mp,"S.ouvVoir={c:'AUTRE-1',f:'2099-01-01'};1");t('le choix ne suit pas dans une autre église',await D(mp,"!estOuvert('direct')"));
 /* L'administrateur qui n'est pas ministre principal : la même page, par l'Administration */
 await D(mi,"admApplyMe(true);"+Z+"afN=Date.now();ui.rgM=ui.rgM||{};ui.rgM.admin='egl';A.dsEsp({dataset:{esp:'r:admin',r:'admin'}});1");await at(300);await D(mi,"ui.rgM.admin='egl';render();1");await at(200);await B.go(mi,'#main [data-a=tri]');await B.go(mi,'[data-a=voirOn]');await at(200);
 t('l’administrateur voit tout, sans être ministre principal',await D(mi,"!iAmMp()&&"+tout+".every(estOuvert)"));
 t('ce qui revient au ministre principal est dit, sans bouton mort',await mi.locator('[data-a=voirVa][data-k=vue]').count()===0&&/compte d’un ministre principal/.test(await mi.innerText('#main')));if(process.env.VUES)await mi.screenshot({path:`${process.env.VUES}/voir-${LA}-admin.png`,fullPage:true});
 for(const k of await mi.evaluate(()=>[...document.querySelectorAll('[data-a=voirVa]')].map(e=>e.dataset.k))){await D(mi,"ui.modal=null;modal();A.tri();1");await at(100);await mi.locator(`[data-a=voirVa][data-k=${k}]`).click();await at(250);const o=JSON.parse(await D(mi,"JSON.stringify({v:ui.view,m:ui.modal&&ui.modal.type,s:ui.stab,t:ui.tab})")),x=await mi.innerText('#main');t('administrateur : '+k+' s’ouvre',!!(o.m||o.v&&o.v.type!=='tri'||k==='partage'&&o.s==='partage')&&x.length>60&&(!o.v||!!o.m||/Personne d’autre/.test(x)),[o,x.slice(0,200)])}
 }catch(e){t('déroulé',false,e.stack)}finally{await B.fin();console.log((n-ko)+' sur '+n+' ('+LA+')');process.exit(ko?1:0)}})();
