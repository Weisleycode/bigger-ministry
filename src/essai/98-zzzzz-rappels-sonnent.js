/* ============ LE RAPPEL D'UNE TÂCHE FAIT SONNER LE TÉLÉPHONE ============ (2 janvier 2027)
   L'application range les heures des prochains rappels dans users/{moi}/rapt/n, que la personne seule peut lire : des heures, jamais le nom d'une tâche.
   Le serveur (firebase/fonctions, rappels) sonne à l'heure dite. Tant qu'il n'a pas dit « je sais le faire » (r:1, à côté de la clé publique), rien ne change ici. */
const raSrv=()=>ntReal()&&localStorage.getItem('bm-nt-r')==='1';
const raTel=()=>raSrv()&&!!ntDev()&&'Notification' in window&&Notification.permission==='granted'&&ntS().c.tache!=='jamais';
/* Les 60 prochains rappels, dans les 60 jours, et ceux des douze dernières heures, peut-être gardés par le serveur jusqu'au matin ; une tâche faite n'en a plus */
function raL(){const n=Date.now(),t=T(),b=addD(t,60);return [...new Set((S.actions||[]).flatMap(a=>(a.rem||[]).length?(a.rp?tkOcc(a,t,b).map(o=>tkLe(a,o)):[a]):[]).filter(a=>!a.done&&a.d).flatMap(a=>a.rem.map(m=>tkAt(a,m))).concat((S.actions||[]).filter(a=>a.sn&&!a.done).map(a=>a.sn)).filter(x=>x>n-432e5&&x<n+60*864e5))].sort((a,b)=>a-b).slice(0,60)}
let raT=0,raB=0;const raHrs=f=>[f.at,...['L','g'].flatMap(k=>((f[k]||{}).arrayValue||{}).values||[])].map(v=>+((v||{}).integerValue||0)).filter(Boolean);
/* On n'écrit que si la suite a vraiment changé : un rappel qui passe ne change rien, le serveur s'en occupe */
async function raPousse(){if(raB||!raSrv()||!(S.nt&&S.nt.on))return;const n=Date.now(),K='bm-ra',o=ntJ(K),av=o&&o.u===myUid()?o.L:null,tt=raL(),lu=av||[],ap=x=>x.filter(t=>t>n||lu.includes(t)&&t>n-432e5).join();if(ap(lu)===ap(tt)&&(av||!tt.length))return;raB=1;
 try{const r=await fsReq('GET','users/'+myUid()+'/rapt/n').catch(()=>null),su=[...lu,...raHrs((r&&r.fields)||{})],L=tt.filter(t=>t>n||su.includes(t)); /* une heure déjà passée quand on la choisit ne sonne pas */
  const f={L:{arrayValue:{values:L.slice(1).map(x=>({integerValue:String(x)}))}}};if(L.length)f.at={integerValue:String(L[0])};await fsReq('PATCH','users/'+myUid()+'/rapt/n?updateMask.fieldPaths=at&updateMask.fieldPaths=L&updateMask.fieldPaths=g&updateMask.fieldPaths=p',{fields:f});localStorage.setItem(K,JSON.stringify({u:myUid(),L}))}catch(e){}finally{raB=0}}
/* Regardé toutes les 20 secondes, et en quittant l'application */
const raVoit=()=>{try{raPousse()}catch(e){}};setInterval(raVoit,20000);document.addEventListener('visibilitychange',raVoit);
['tkOk','togAct','delAct','tkFait','rbDans'].forEach(k=>{const f=A[k];if(f)A[k]=function(){const r=f.apply(this,arguments);clearTimeout(raT);raT=setTimeout(raVoit,900);return r}});
/* Les mots disent ce qui est vrai sur cet appareil */
const raPerm=()=>'Notification' in window&&'PushManager' in window?Notification.permission:'non';
const raMot=()=>ntS().c.tache==='jamais'?'Le rappel s’affiche seulement dans l’application : c’est votre choix dans « Quand me déranger ? ».':raTel()?'Votre téléphone sonnera, sauf la nuit et pendant le culte : là, le rappel attend la fin.':raPerm()==='denied'?'Les avis sont bloqués sur cet appareil. Ouvrez ses réglages, puis Notifications, pour que le téléphone sonne.':raPerm()==='non'?'Ici, le rappel s’affiche seulement dans l’application. Sur iPhone, ouvrez BIGGER depuis l’icône de votre écran d’accueil pour que le téléphone sonne.':'Pour que le téléphone sonne, il faut votre accord. <button class="dslk" data-a="raOui">Donner mon accord</button>';
/* L'accord se donne sur place : la tâche en cours d'écriture reste là */
A.raOui=()=>{tkKeep(()=>{});return A.ntOui()};
{const f=modal0;modal0=function(){const r=f.apply(this,arguments),ty=(ui.modal||{}).type;if(ty==='tk'&&raSrv()){const p=[...document.querySelectorAll('#modal .tkn')].find(x=>/ne sonne pas encore/.test(x.textContent));if(p)p.innerHTML=raMot()}return r}}
/* « Quand me déranger ? » : mes tâches, avec les mêmes choix que le reste */
{const f=ntConvs;ntConvs=function(){const L=f.apply(this,arguments);if(raSrv())L.push({id:'tache',ti:'Les rappels de mes tâches',f:'cul',g:'✓',c:'bl',d:'toujours',tk:1});return L}}
/* Toucher l'avis ouvre l'Accueil, là où sont les tâches du jour */
{const f=ntGo;ntGo=function(g){if(String(g)!=='taches')return f.apply(this,arguments);ui.modal=null;ui.view=null;ui.tab='jour';render();scrollTo(0,0)}}
/* Un rappel ne s'annonce pas le soir venu */
{const f=modal0;modal0=function(){const r=f.apply(this,arguments),M=ui.modal;if(M&&M.type==='ntCh'&&M.k==='tache'){const b=document.querySelector('#modal [data-a=ntPut][data-k=soir]');if(b)b.remove();const d=document.querySelector('#modal [data-a=ntPut][data-k=toujours] small');if(d)d.textContent='Le téléphone sonne à l’heure choisie.';const j=document.querySelector('#modal [data-a=ntPut][data-k=jamais] small');if(j)j.textContent='Le rappel s’affiche seulement dans l’application.'}return r}}
