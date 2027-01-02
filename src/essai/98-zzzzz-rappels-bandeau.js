/* ============ LE RAPPEL D'UNE TÂCHE, QUAND L'APPLICATION EST OUVERTE ============ (2 janvier 2027)
   Un bandeau en haut, lisible, qui ne cache ni le bas de l'écran ni ce qu'on écrit. Il s'en va seul : la tâche, elle, reste dans « Ma journée ».
   Chaque rappel ne se montre qu'une fois sur un appareil, même si l'on ferme puis rouvre l'application. */
let rbT0=0,rbIl=[],rbY=null;
const rbCle=a=>a.id+'|'+Math.max(a.sn&&a.sn<=Date.now()?a.sn:0,...(a.rem||[]).map(m=>tkAt(a,m)).filter(x=>x<=Date.now())),rbVusL=()=>{const L=ntJ('bm-rb');return Array.isArray(L)?L:[]};
const rbVuOk=L=>{try{localStorage.setItem('bm-rb',JSON.stringify([...rbVusL(),...L].slice(-80)))}catch(e){}};
function rbQd(a){const d=a.d===T()?'Aujourd’hui':a.d===addD(T(),1)?'Demain':a.d===addD(T(),-1)?'Hier':agUp(fmtL(a.d));return d+(a.h?' à '+hm(a.h):'')}
function rbFerme(){clearTimeout(rbT0);const e=document.getElementById('rapb');if(e)e.remove();rbIl=[]}
const rbTemps=ms=>{clearTimeout(rbT0);rbT0=setTimeout(()=>{const e=document.getElementById('rapb');if(e&&e.matches(':focus-within,:hover')&&!tkDoigt())return rbTemps(8000);rbFerme()},ms)};
function rbMontre(L,suite){const a=L[0];if(!a)return rbFerme();const mis=a.srv&&a.de,occ=!!ui.modal,n=L.length-1;let e=document.getElementById('rapb');if(!e){e=document.createElement('section');e.id='rapb';e.setAttribute('aria-label','Rappel');e.setAttribute('aria-live','polite');document.body.appendChild(e)}rbIl=L;
 /* Une fenêtre est ouverte : on n'offre rien qui effacerait ce qu'on y écrit */
 const corps=`<span class="rbk">Rappel</span><b>${esc(a.title)}</b><small>${esc([rbQd(a),mis?'confiée par '+a.de:'',n?'et '+n+(n>1?' autres':' autre'):''].filter(Boolean).join(' · '))}</small>`,S3=[['10','Dans 10 min'],['60','Dans 1 heure'],...(new Date().getHours()<17?[['soir','Ce soir, 19 h']]:[]),['demain','Demain, 9 h']];
 e.innerHTML=`<div class="rbh">${occ?`<div class="rbc">${corps}</div>`:`<button class="rbc" data-a="rbOuvre" aria-label="Ouvrir la tâche : ${esc(a.title)}">${corps}</button>`}<button class="rbx" data-a="rbNon" aria-label="Fermer le rappel">${N2('<path d="M6 6l12 12M18 6L6 18"/>',20)}</button></div>${suite?`<div class="rbs" role="group" aria-label="Me le redire">${S3.map(([k,l])=>`<button data-a="rbDans" data-k="${k}">${l}</button>`).join('')}</div>`:`<div class="rbb">${occ&&mis?'':'<button class="rbo" data-a="rbFait">C’est fait</button>'}${mis&&!occ?'<button data-a="rbPas">Pas pu cette fois</button>':''}<button data-a="rbTard">Plus tard</button></div>`}`;rbTemps(suite?30000:20000)}
const rbA=()=>rbIl[0]&&(S.actions||[]).find(x=>x.id===rbIl[0].id);
const rbSuit=()=>{const R=rbIl.slice(1);if(R.length)rbMontre(R);else rbFerme()};
A.rbNon=()=>rbFerme();
A.rbOuvre=()=>{const a=rbA();rbFerme();if(a)A.tkOpen({dataset:{id:a.id}})};
A.rbFait=()=>{const o=rbIl[0],a=rbA();rbSuit();if(!a||a.done)return;const y=scrollY,F=!!ui.modal;if(a.rp&&(a.ok||{})[o.d])return;if(F){/* on écrit : la tâche est cochée, la fenêtre reste comme elle est */if(a.rp)(a.ok||(a.ok={}))[o.d]=T();else{a.done=true;a.doneAt=T()}jlog('Action','Faite : '+a.title);save();raVoit();toast('C’est noté');return}
 A.togAct({dataset:{id:a.id,...(a.rp?{d:o.d}:{})}});scrollTo(0,y);if(!ui.modal)toast('C’est noté')};
/* Une mission : dire tout de suite ce qui a bloqué */
A.rbPas=()=>{const a=rbA(),x=a&&a.srv&&msSrv(a.srv);rbSuit();if(!x||x.cl)return a&&A.tkOpen({dataset:{id:a.id}});ui.modal={type:'en',x,bl:{m:'',d:'',h:''}};modal()};
A.rbTard=()=>{if(rbIl.length)rbMontre(rbIl,1)};
A.rbDans=el=>{const a=rbA(),k=el.dataset.k;rbSuit();if(!a)return;const d=new Date();let dit;if(k==='soir'){d.setHours(19,0,0,0);dit='ce soir à 19 h'}else if(k==='demain'){d.setDate(d.getDate()+1);d.setHours(9,0,0,0);dit='demain à 9 h'}else{d.setTime(Date.now()+ +k*60000);dit=k==='60'?'dans 1 heure':'dans 10 minutes'}a.vu=Date.now();a.sn=d.getTime();save();if(!ui.modal){const y=scrollY;render();scrollTo(0,y)}toast('Je vous le redis '+dit)};
/* Toutes les 20 secondes, et dès que l'on revient dans l'application */
function rbVoit(){try{if(document.visibilityState!=='visible'||document.getElementById('rapb'))return;const v=rbVusL(),L=tkDue().filter(a=>!v.includes(rbCle(a)));if(!L.length)return;rbVuOk(L.map(rbCle));rbMontre(L)}catch(e){}}
setInterval(rbVoit,20000);document.addEventListener('visibilitychange',()=>setTimeout(rbVoit,600));setTimeout(rbVoit,2500);
/* Le pousser vers le haut le ferme, comme un avis du téléphone */
document.addEventListener('touchstart',e=>{rbY=e.target.closest&&e.target.closest('#rapb')?e.touches[0].clientY:null},{passive:true});
document.addEventListener('touchend',e=>{if(rbY!==null&&rbY-e.changedTouches[0].clientY>36)rbFerme();rbY=null},{passive:true});
