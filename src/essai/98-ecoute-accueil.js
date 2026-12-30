/* ============ L'ÉCOUTE REDEVIENT UNE TUILE SUR L'ACCUEIL (30 déc. 2026) ============
   Partout, une petite barre suit l'écoute. En haut de l'Accueil du téléphone, elle devient une tuile, avec les mêmes gestes.
   Si l'on descend dans l'Accueil, la tuile sort de l'écran et la barre revient : on peut toujours arrêter. À l'ordinateur, la barre reste. */
function ecTuile(){
 if(dirC){const C=dirC,o=C.o,reu=C.k==='reu',P=C.P;return [reu?'sea':dirQ(o)[2],reu?'Vous êtes en réunion':C.h?'Votre direct est ouvert':'Vous écoutez en direct',o.t,o.by,
  `<button class="on" data-a="dir">Revenir</button>${P?`<button data-a="dirMi">${P.mi?'Rallumer mon micro':'Couper mon micro'}</button>`:C.h&&!reu?'':'<button data-a="dirSort">Quitter</button>'}`]}
 const x=reP.k&&reM.get(reP.k);if(!x)return null;
 return ['dawn',reP.w?'Le message arrive':reP.on?x.ra?'Vous écoutez':'Vous réécoutez':'En pause',x.t,x.by||'Le message',`<button class="on" data-a="reJoue" data-k="${reP.k}">${reP.w?'Annuler':reP.on?'Pause':'Reprendre'}</button><button data-a="reVoir">Ouvrir</button><button data-a="reFin">Arrêter</button>`]}
let ecH='';
function ecVu(){const e=document.getElementById('ectu'),r=e&&e.getBoundingClientRect();document.documentElement.classList.toggle('ecvu',!!r&&r.height>0&&r.bottom>90&&r.top<innerHeight-150)}
function ecPose(){let e=document.getElementById('ectu');const m=document.getElementById('main'),x=!ui.view&&ui.tab==='jour'&&!ui.inEsp&&innerWidth<1000&&m&&!cpageParam()&&ecTuile();
 if(!x){if(e)e.remove();return ecVu()}
 const h=dsPic(x[0],'',`<span class="dsin"><span class="dspill n2in"><span class="dot at"></span>${x[1]}</span><span class="dstt">${esc(x[2])}</span><span class="dsst">${esc(x[3])}</span><span class="n2yn">${x[4]}</span></span>`,'cs');
 if(!e||!m.contains(e)){e=document.createElement('div');e.id='ectu';e.className='reuc dpac';e.setAttribute('role','region');e.setAttribute('aria-label','Ce que vous écoutez');const t=m.querySelector('#dsToday,.pracc');if(t)t.before(e);else m.prepend(e);ecH=''}
 if(ecH!==h){const a=document.activeElement,k=e.contains(a)?a.dataset.a:'';e.innerHTML=h;ecH=h;if(k){const b=e.querySelector(`[data-a=${k}]`);if(b)b.focus({preventScroll:true})}}
 ecVu()}
{const f=dirBar;dirBar=function(){const r=f.apply(this,arguments);ecPose();return r}}
{const f=reBar;reBar=function(){const r=f.apply(this,arguments);ecPose();return r}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{ecPose()}catch(e){console.warn('écoute',e)}}}
addEventListener('scroll',ecVu,{passive:true});addEventListener('resize',()=>{try{ecPose()}catch(e){}});
