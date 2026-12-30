
/* ---------- Une veste à deux faces (29 déc. 2026) ----------
   À l'endroit, « Je sers » : toutes les casquettes, sans l'administration. À l'envers, « Administration » : elle est seule.
   On y passe par sa photo, avec son mot de passe. Elle se referme d'elle-même : dix minutes sans y toucher, l'application quittée ou rouverte.
   L'ouverture n'est jamais écrite sur l'appareil. Aucun droit ne change : ce que le serveur permet reste ce qu'il permettait. */
const afA=()=>((ME&&ME.roles)||[ui.homeR?ui.homeR[0]:ui.role]).includes('admin');
const AFT=6e5;let afN=0,afBusy=0,afSuite=null;
const afOn=()=>afN>0&&Date.now()-afN<AFT&&afA();
const afV=v=>!!v&&v.type==='dsEsp'&&v.r==='admin'&&v.k!=='moi';
/* Du côté « Je sers », l'administration n'est ni dans Mes espaces, ni sur l'Accueil, ni dans la barre de gauche */
{const f=dsEspaces;dsEspaces=function(){return f.apply(this,arguments).filter(x=>x.id!=='r:admin')}}
{const f=hats;hats=function(){return f.apply(this,arguments).filter(h=>h.r!=='admin')}}
function afAsk(){ui.modal={type:'af'};modal();const i=document.getElementById('af_p');if(i)i.focus()}
function afOpen(){afN=Date.now();const s=afSuite;afSuite=null;ui.modal=null;if(s)s();else{pushNav();A.dsEsp({dataset:{esp:'r:admin',r:'admin'}})}try{if(ME&&ME.real&&admCreator()&&admCanPush())admStaff()}catch(e){}}
function afClose(t){if(!afN)return;afN=0;afSuite=null;if(afV(ui.view)||ui.homeR&&ui.homeR.length&&ui.role==='admin'){ui.modal=null;ui.view=null;ui.stack=[];ui.tab='jour';render();scrollTo(0,0)}else render();if(t)toast(t)}
Object.assign(A,{af:()=>{afSuite=null;afOn()?afOpen():afAsk()},
 afBack:()=>afClose('Vous servez de nouveau'),
 afGo:async()=>{if(afBusy||!afA())return;if(!(ME&&ME.real)){afOpen();return}
  const a=authGet(),p=(document.getElementById('af_p')||{}).value||'';formClr();if(!a||!a.email||!signedIn()){formErr('Connectez-vous d’abord à votre compte.','af_p');return}if(!p){formErr('Écrivez votre mot de passe','af_p');return}
  afBusy=1;const b=document.querySelector('#modal [data-a=afGo]');if(b){b.disabled=true;b.textContent='Un instant…'}
  try{const u=myUid(),j=await fbPost('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+FB.apiKey,{email:a.email,password:p,returnSecureToken:true});if(!u||j.localId!==u)throw new Error('INVALID_PASSWORD');clPose(j);afBusy=0;if(ui.modal&&ui.modal.type==='af')afOpen()}
  catch(e){afBusy=0;if(b){b.disabled=false;b.textContent='Entrer'}if(ui.modal&&ui.modal.type==='af')formErr(/INVALID_LOGIN|INVALID_PASSWORD/.test(e.message)?'Ce mot de passe ne correspond pas.':/TOO_MANY/.test(e.message)?'Trop d’essais. Attendez quelques minutes.':fbMsg(e.message),'af_p')}},
 afLost:async()=>{const a=authGet();if(!a||!a.email){toast('Connectez-vous d’abord');return}try{await pwReset(a.email);toast('E-mail envoyé à '+a.email+' pour choisir un nouveau mot de passe')}catch(e){toast(fbMsg(e.message))}}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='af_p'){e.preventDefault();A.afGo()}});
/* Chaque geste garde la porte ouverte ; dix minutes sans rien, elle se ferme */
['pointerdown','keydown'].forEach(k=>document.addEventListener(k,()=>{if(afOn())afN=Date.now()},{passive:true,capture:true}));
setInterval(()=>{if(afN&&!afOn())afClose('L’administration s’est refermée')},5000);
let afH=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)afH=Date.now();else if(afN&&(Date.now()-afH>12e4||!afOn()))afClose('L’administration s’est refermée')});
/* Toute porte vers l'administration, d'où qu'elle vienne, demande d'abord à retourner la veste */
{const f=A.dsEsp;A.dsEsp=function(el){const d={...el.dataset};if(d.r==='admin'&&d.k!=='moi'&&!afOn()){if(!afA())return;afSuite=()=>f({dataset:d});afAsk();return}return f.apply(this,arguments)}}
/* L'heure du culte se dit sur place, sans passer par l'Administration : le ministre principal n'est pas toujours administrateur */
A.cuHeu=()=>{if(!(afA()||cuMp()||canEditPage())){toast('L’heure du culte se donne avec le ministre principal ou un administrateur');return}ui.modal={type:'cuH'};modal()};
const cuHFen=()=>{const c=churchCfg();return `<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="L’heure du culte"><span class="n2grip"></span><h2 class="n2t">L’heure du culte</h2><p class="dsital">Vous l’écrivez une fois : toute l’église la lit.</p>${c.cultes.map((x,i)=>`<div class="sl"><span style="flex:1"><b>${esc(x.j)} ${esc(hh(x.h))}</b> · ${esc(x.n)}</span><button class="btn3 danger mini" data-a="cuRm" data-k="${i}" aria-label="Retirer ${esc(x.j)} ${esc(hh(x.h))}">Retirer</button></div>`).join('')}
 <label class="f" for="cu_j">Jour et heure</label><div class="grid2"><select id="cu_j">${JOURS.map(j=>`<option${j==='Dimanche'?' selected':''}>${j}</option>`).join('')}</select><input id="cu_h" aria-label="Heure du culte" type="time" value="10:00"></div><label class="f" for="cu_n">Son nom</label><input id="cu_n" placeholder="Ex. Culte de célébration"><div class="row2" style="margin-top:12px"><button class="btn2" data-a="cuAdd">Ajouter</button></div>
 <label class="f" for="ch_a">Adresse</label><input id="ch_a" value="${esc(c.adresse||'')}" placeholder="Numéro, rue, ville"><div class="row2" style="margin-top:12px"><button class="btn2" data-a="chAdr">Enregistrer l’adresse</button><button class="btn3" data-a="close">Fermer</button></div></div></div>`};
['cuAdd','cuRm','chAdr'].forEach(k=>{const f=A[k];if(f)A[k]=function(){const h=ui.modal&&ui.modal.type==='cuH',r=f.apply(this,arguments);if(h){ui.modal={type:'cuH'};modal()}return r}});
/* Quitter ses pages, c'est la refermer ; y revenir par le bouton « retour » du téléphone redemande le mot de passe */
{const f=render;render=function(){if(afV(ui.view)&&!afOn())ui.view=null;else if(afOn()&&!afV(ui.view)&&!afSuite)afN=0;const r=f.apply(this,arguments);afPeint();return r}}
{const f=A.outReal;if(f)A.outReal=function(){afN=0;return f.apply(this,arguments)}}
/* Ce qui appartient à un service ou au ministre principal se traite de l'autre côté */
{const f=n2Inside;n2Inside=function(v){if(afV(v))document.querySelectorAll('#main>section.card').forEach(c=>{const h=c.querySelector('h2');if(c.id==='fnReqs'||c.id==='fnDue'||h&&/^Demandes de place/.test(h.textContent.trim()))c.remove()});return f.apply(this,arguments)}}
function afPeint(){const on=afOn()&&afV(ui.view),h=document.documentElement;if(on)h.dataset.face='adm';else delete h.dataset.face;const n=document.querySelector('nav.tabs');if(!n)return;let b=n.querySelector('.afb');if(!on){if(b)b.remove()}else if(!b){b=document.createElement('div');b.className='afb';b.innerHTML=`<span><i aria-hidden="true">${N2(N2I.lock,18)}</i><b>Côté Administration</b><small>se referme tout seul</small></span><button data-a="afBack">Revenir servir</button>`;n.append(b)}
 if(on){const s=document.querySelector('#top .sub,#top .kick'),r=document.querySelector('#top .hb');if(s&&!ui.view.sec)s.textContent=S.profile.eglise||'Mon église';if(r&&!ui.view.sec)r.remove()}
 const a=document.querySelectorAll('.dsav');a.forEach(x=>{const y=x.querySelector('.ptd');if(!on&&afA()&&ppQ('admin')){if(!y)x.insertAdjacentHTML('beforeend','<em class="ptd" aria-hidden="true"></em>')}else if(y)y.remove()})}
/* La fenêtre de la photo porte la seule porte */
{const f=modal0;modal0=function(){f.apply(this,arguments);const M=ui.modal,s=document.querySelector('#modal .n2sheet');if(M&&M.type==='dsAvm'&&s&&afA()){const g=s.querySelector('.moig'),o=afOn();if(g)g.insertAdjacentHTML('beforebegin',`<button class="moico afp" data-a="${o?'afBack':'af'}"><i>${N2(N2I.lock,20)}</i><span><b>${o?'Revenir servir':'Passer côté Administration'}</b><small>${o?'retrouver mes espaces':ppQ('admin')?'on vous y attend':'accès, réglages, départements'}</small></span>${!o&&ppQ('admin')?'<em class="ptd" aria-hidden="true"></em>':'<u aria-hidden="true">→</u>'}</button>`)}
 if(M&&M.type==='cuH'){document.getElementById('modal').innerHTML=cuHFen();return}
 if(M&&M.type==='af'){const v=!!(ME&&ME.real);document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet afs" role="dialog" aria-modal="true" aria-label="Passer côté Administration"><span class="n2grip"></span><h2 class="n2t">Côté Administration</h2><p class="dsital">Une veste à deux faces : ici on tient les clés, de l’autre côté on sert.</p>
  ${v?`<label class="f" for="af_p">Votre mot de passe</label><input id="af_p" type="password" autocomplete="current-password">`:'<p class="small">Dans votre vrai espace, votre mot de passe est demandé ici.</p>'}
  <button class="n2btn nv" data-a="afGo">Entrer</button>${v?'<button class="dslk" data-a="afLost">Mot de passe oublié ?</button>':''}<p class="small">Cette page se referme après dix minutes sans y toucher, ou quand vous quittez l’application.</p></div></div>`}}}
{const f=srchMods;srchMods=function(){const L=f.apply(this,arguments);if(afA()&&!L.some(x=>x[2]==='af'))L.push(['Administration','administrer administrateur accès réglages départements journal veille clés','af','',1]);return L}}
{const i=REGLES.findIndex(x=>x[0]==='pointdore');REGLES.splice(i<0?1:i,0,['deuxfaces','Je sers, ou j’administre','Un seul compte, comme une veste à deux faces.',[
 ['À l’endroit : je sers','Toutes vos casquettes : ministre, responsable, équipier, fidèle. L’administration n’y paraît pas.','On ne sert pas avec les clés à la main.'],
 ['À l’envers : j’administre','Touchez votre photo, puis « Passer côté Administration ». Votre mot de passe est demandé. Vous n’y trouvez que les accès, les réglages, les départements et le journal.','Ce qui touche à toute l’église se fait à part, avec attention.'],
 ['Elle se referme','Après dix minutes sans y toucher, quand vous quittez l’application, ou avec « Revenir servir ».','Un téléphone oublié sur une chaise ne donne pas les clés de la maison.'],
 ['Donner une clé','Ajouter quelqu’un à l’équipe de l’église, ou confier l’espace : votre mot de passe doit avoir été écrit depuis moins d’une heure. Retirer une clé reste toujours possible.','La serrure est aussi sur le serveur, pas seulement sur l’écran.'],
 ['Pourquoi pas deux comptes ?','Certains gestes demandent deux administrateurs. Avec deux comptes, une même personne pourrait les confirmer seule.','Une personne, une parole.']]])}
