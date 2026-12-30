/* ---------- Deuxième serrure : donner une clé demande un mot de passe tout frais (30 déc. 2026) ----------
   Ajouter quelqu'un à l'équipe de l'église, ou confier l'espace : le serveur (churches/{c}, clefNeuve) veut une connexion de moins d'une heure.
   Ici, on la demande au bon moment. Sans geste de la personne, rien ne s'ouvre : cela attend son prochain passage côté Administration. Retirer reste libre. */
Object.assign(FBERR,{Rien:'Rien n’a changé : il manquait votre mot de passe.',Cela:'Cela attend votre mot de passe, côté Administration.'});
const clAge=()=>{try{const a=authGet(),j=JSON.parse(atob(a.idToken.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return Date.now()/1000-(+j.auth_time||0)}catch(e){return 1e9}};
const clPose=j=>{if(j&&j.idToken&&j.refreshToken)authSet({uid:j.localId,email:j.email||authGet().email,idToken:j.idToken,refreshToken:j.refreshToken,exp:Date.now()+(+j.expiresIn||3600)*1000})};
let clT=0,clP=null,clB=0;['pointerdown','keydown','click'].forEach(k=>document.addEventListener(k,()=>{clT=Date.now()},{passive:true,capture:true}));
function clDemande(){if(clP)return clP.p;const o={};o.p=new Promise((a,b)=>{o.ok=a;o.no=b});clP=o;ui.modal={type:'clef'};modal();const i=document.getElementById('cle_p');if(i)i.focus();return o.p}
{const f=churchSave;churchSave=async function(staff,create,uids,owner){if(!create&&ME&&ME.real&&clAge()>3300){const g=await churchGet();if(g&&!g.denied){const plus=(a,b)=>(a||[]).some(x=>!(b||[]).includes(x));
 if(owner&&owner!==g.owner||plus(staff,g.staff)||uids&&plus(uids,g.staffUids)){if(Date.now()-clT>8000)throw new Error(FBERR.Cela);await clDemande()}}}return f.call(this,staff,create,uids,owner)}}
A.clefOk=async()=>{if(clB||!clP)return;const a=authGet(),p=(document.getElementById('cle_p')||{}).value||'';formClr();if(!p){formErr('Écrivez votre mot de passe','cle_p');return}clB=1;
 try{const u=myUid(),j=await fbPost('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+FB.apiKey,{email:a.email,password:p,returnSecureToken:true});if(!u||j.localId!==u)throw new Error('INVALID_PASSWORD');clPose(j);const o=clP;clP=null;ui.modal=null;modal();if(o)o.ok()}
 catch(e){formErr(/INVALID_LOGIN|INVALID_PASSWORD/.test(e.message)?'Ce mot de passe ne correspond pas.':/TOO_MANY/.test(e.message)?'Trop d’essais. Attendez quelques minutes.':fbMsg(e.message),'cle_p')}finally{clB=0}};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='cle_p'){e.preventDefault();A.clefOk()}});
{const f=modal0;modal0=function(){const M=ui.modal;if(clP&&(!M||M.type!=='clef')){const o=clP;clP=null;o.no(new Error(FBERR.Rien))}if(!M||M.type!=='clef')return f.apply(this,arguments);
 return fenN('Vous donnez une clé',`<p>Cette personne pourra gérer l’église avec vous. Écrivez votre mot de passe pour confirmer que c’est bien vous.</p><label class="f" for="cle_p">Votre mot de passe</label><input id="cle_p" type="password" autocomplete="current-password"><button class="n2btn nv" data-a="clefOk">Confirmer</button><button class="dslk" data-a="afLost">Mot de passe oublié ?</button>`)}}
