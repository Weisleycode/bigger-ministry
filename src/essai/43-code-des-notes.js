/* ---------- Le code des notes confidentielles ----------
   Chacun choisit le sien ; il n'est écrit nulle part, seulement une empreinte qui permet de le vérifier.
   Oublié : un vrai compte le remplace avec son mot de passe. Les notes se referment quand on quitte l'application. */
if(S&&S.profile&&S.profile.pin!==undefined)delete S.profile.pin;
const cfHex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function cfEmp(code,sel){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);return cfHex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(sel),iterations:200000},k,256))}
let cfEssais=0,cfAttente=0;
const cfFaible=c=>/^(\d)\1+$/.test(c)||'01234567890'.includes(c)||'09876543210'.includes(c);
const cfChamp=(id,l,x)=>`<label class="f" for="${id}">${l}</label><input id="${id}" type="password" ${x||'inputmode="numeric" maxlength="8" autocomplete="off"'}>`;
function cfPorte(p){const n=p.conf.length,m=ui.cfm||(S.profile.cfCode?'ouvrir':'choisir');
 const tete=`<section class="card" id="cfPorte"><h2>Notes confidentielles ${qm('conf')}</h2>`;
 if(m==='choisir'||m==='changer')return `${tete}<div class="lock"><div class="cft">${m==='changer'?'Choisissez un nouveau code.':'Choisissez votre code. Vous seul le connaîtrez : 4 à 8 chiffres.'}</div>${cfChamp('cf_1','Votre code')}${cfChamp('cf_2','Le même code, une deuxième fois')}<div class="row2" style="margin-top:12px"><button data-a="cfPose">Enregistrer mon code</button>${m==='changer'?'<button class="btn3" data-a="cfVers" data-k="">Annuler</button>':''}</div></div></section>`;
 if(m==='oubli')return `${tete}<div class="lock">${ME&&ME.real&&signedIn()?`<div class="cft">Pour choisir un nouveau code, écrivez le mot de passe de votre compte.</div>${cfChamp('cf_p','Mot de passe','autocomplete="current-password"')}<div class="row2" style="margin-top:12px"><button data-a="cfPreuve">Continuer</button><button class="btn3" data-a="cfVers" data-k="">Annuler</button></div>`:`<div class="cft">Vous découvrez l’application avec des exemples : vous pouvez choisir un nouveau code.</div><div class="row2" style="margin-top:12px"><button data-a="cfVers" data-k="choisir">Choisir un nouveau code</button><button class="btn3" data-a="cfVers" data-k="">Annuler</button></div>`}</div></section>`;
 return `${tete}<div class="lock"><div class="cft">${n?(n>1?n+' notes, pour vous seul.':'Une note, pour vous seul.'):'Aucune note pour le moment.'}</div>${cfChamp('pin','Votre code')}<div class="row2" style="margin-top:12px"><button data-a="unlock">Ouvrir</button><button class="btn3" data-a="cfVers" data-k="oubli">Code oublié ?</button></div></div></section>`}
{const f=vConf;vConf=function(p){const h=f(p);return ui.unlocked?h.replace(/<\/section>\s*$/,'<button class="btn3" data-a="cfVers" data-k="changer" style="margin-top:8px">Changer mon code</button></section>'):h}}
Object.assign(A,{
 cfVers:el=>{ui.cfm=el.dataset.k||'';if(ui.cfm==='changer')ui.unlocked=false;formClr();render()},
 cfPose:async()=>{const a=val('cf_1').trim(),b=val('cf_2').trim();formClr();if(!/^\d{4,8}$/.test(a)){formErr('Écrivez 4 à 8 chiffres.','cf_1');return}if(cfFaible(a)){formErr('Ce code se devine trop facilement. Choisissez-en un autre.','cf_1');return}if(a!==b){formErr('Les deux codes ne sont pas les mêmes.','cf_2');return}
  const s=cfHex(crypto.getRandomValues(new Uint8Array(16)));S.profile.cfCode={s,h:await cfEmp(a,s)};ui.cfm='';ui.unlocked=true;cfEssais=0;save();render();toast('Votre code est enregistré')},
 unlock:async()=>{formClr();const c=S.profile.cfCode;if(!c)return;if(Date.now()<cfAttente){formErr('Trop d’essais. Réessayez dans '+Math.ceil((cfAttente-Date.now())/1000)+' secondes.','pin');return}
  if(await cfEmp(val('pin').trim(),c.s)===c.h){cfEssais=0;ui.cfm='';ui.unlocked=true;render()}else{if(++cfEssais>=5){cfEssais=0;cfAttente=Date.now()+60000}formErr('Ce n’est pas le bon code.','pin')}},
 cfPreuve:async()=>{formClr();const u=myUid(),m=(document.getElementById('cf_p')||{}).value||'';if(!m){formErr('Écrivez votre mot de passe.','cf_p');return}
  try{const j=await fbPost('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+FB.apiKey,{email:authGet().email,password:m,returnSecureToken:true});if(j.localId!==u)throw new Error('INVALID_PASSWORD');ui.cfm='choisir';render()}catch(e){formErr(/PASSWORD|LOGIN/.test(e.message)?'Ce n’est pas le bon mot de passe.':fbMsg(e.message),'cf_p')}}
});
let cfParti=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cfParti=Date.now();else if(ui.unlocked&&cfParti&&Date.now()-cfParti>60000){ui.unlocked=false;ui.cfm='';if(!ui.modal)render()}});
/* La case reste ouverte pendant qu'on s'en sert (les longues pages replient leurs cases à chaque affichage) */
let cfOuv='';for(const k of ['cfVers','cfPose','unlock','lockConf']){const f=A[k];A[k]=function(el,e){cfOuv=(ui.view||{}).id||'';return f.call(this,el,e)}}
{const f=postRender;postRender=function(){f();if(cfOuv&&(ui.view||{}).id===cfOuv){const x=document.querySelector('#cfPorte,#nc'),c=x&&x.closest('section.card');if(c)c.classList.remove('cz')}else cfOuv=''}}
