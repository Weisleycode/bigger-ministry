/* ---------- L'heure du culte : un seul bouton, et l'église la lit aussitôt (31 déc. 2026) ----------
   Avant : « Ajouter » gardait l'heure, « Enregistrer l'adresse » ne gardait que l'adresse et effaçait l'heure écrite.
   Une fenêtre, un « Enregistrer ». Il dit ce qui manque, attend la réponse du serveur, et ne dit « C'est enregistré » qu'après. */
const cuHPeut=()=>{try{return afA()||cuMp()||canEditPage()}catch(e){return false}},cuHTx=x=>x.j+' à '+hm(x.h),cuHK=x=>JSON.stringify([x.j,x.h,x.n]);
A.cuHeu=el=>{if(!cuHPeut()){toast('L’heure du culte se donne avec le ministre principal ou un administrateur');return}const n=!churchCfg().cultes.length;ui.modal={type:'cuH',f:n?{j:'Dimanche',h:'',n:'',k:''}:null,a:churchCfg().adresse||'',i:churchCfg().cuinf||''};modal();if(el&&el.dataset&&el.dataset.f){const e=document.getElementById('ch_ad');if(e)e.focus()}if(cuReal()&&dmOn())cuHFrais(ui.modal)};
/* Un autre appareil a pu écrire entre-temps : la fenêtre se met à jour, sans toucher à ce que l'on écrit */
async function cuHFrais(M){const c=churchCfg(),h=pgH(c.cultes),a=c.adresse||'',n=c.cuinf||'';await cuHLire();if(ui.modal!==M||M.busy)return;const d=churchCfg();if(pgH(d.cultes)===h&&(d.adresse||'')===a&&(d.cuinf||'')===n)return;cuHLu();if(M.f&&!M.f.k&&!M.f.h&&!M.f.n&&d.cultes.length)M.f=null;if(M.a===a)M.a=d.adresse||'';if(M.i===n)M.i=d.cuinf||'';const i=(document.activeElement||{}).id;modal();const e=i&&document.getElementById(i);if(e)e.focus()}
/* Ce qui est écrit reste écrit quand la fenêtre se redessine */
const cuHLu=()=>{const M=ui.modal;if(!M||M.type!=='cuH')return null;const v=id=>{const e=document.getElementById(id);return e?e.value:null};if(M.f)[['ch_j','j'],['ch_h','h'],['ch_no','n']].forEach(([id,k])=>{const x=v(id);if(x!==null)M.f[k]=x});const a=v('ch_ad');if(a!==null)M.a=a;const i=v('ch_in');if(i!==null)M.i=i;return M};
A.cuHNew=()=>{const M=cuHLu();if(!M||M.busy)return;M.f={j:'Dimanche',h:'',n:'',k:''};modal()};
A.cuHEd=el=>{const M=cuHLu(),x=churchCfg().cultes[+el.dataset.k];if(!M||M.busy||!x)return;M.f={j:x.j,h:x.h,n:x.n,k:cuHK(x)};modal()};
A.cuHNon=()=>{const M=cuHLu();if(!M||M.busy)return;M.f=null;modal()};
/* Avant de changer un horaire, on relit celui de l'église : sans cela, un appareil en retard effacerait ce qu'un autre vient d'écrire */
async function cuHLire(){if(!pgIn())return true;for(let i=0;i<60&&pgB;i++)await new Promise(r=>setTimeout(r,100));if(pgB)return false;pgB=1;try{const d=await pgLit();if(!S.chW)S.chB={};if(d)pgMele(d);if(!S.chW)pgBase();save();return true}catch(e){return false}finally{pgB=0}}
/* L'équipe d'abord, puis tout le monde */
async function cuHEnv(){if(!cuReal())return '';if(!dmOn())return 'Connectez-vous à votre compte pour que l’église la lise.';S.chPub=1;save();
 try{if(pgIn()){S.chW=1;await pgPart()}if(await egPub()===false)throw Error('page');S.chPub=0;save();cloudPush();return ''}
 catch(e){save();return e&&e.message==='lourd'?'Les photos de la page de l’église sont trop lourdes : retirez-en une.':dmDenied(e)?'Le serveur n’a pas accepté : ce compte n’a pas encore le droit de changer la page de l’église.':'Vérifiez Internet, puis touchez « Réessayer ».'}}
/* La page de l'église, ouverte en modification derrière la fenêtre, garde ce que l'on y écrit */
const cuHRe=()=>{const v=ui.view||{};if(v.type==='cpage'&&v.edit){const a=document.getElementById('cp_a'),t=document.getElementById('cpCu');if(a)a.value=churchCfg().adresse||'';if(t)t.innerHTML=cultesTxt()||'Aucun'}else cuRe()};
/* Le serveur a répondu : la fenêtre se referme seule, et l'heure se lit aussitôt sur l'Accueil */
async function cuHFin(M,ferme,mot){M.busy=1;modal();const er=await cuHEnv();M.busy=0;M.er=er;const la=ui.modal===M;if(la&&!er&&ferme)ui.modal=null;if(la)modal();if(!er)ui.slI=0;/* la tuile se remet sur le culte */cuHRe();if(er){if(!la)toast('Gardé ici, mais l’église ne le lit pas encore. '+er)}else toast(mot||'Enregistré : '+(churchCfg().cultes.map(cuHTx).join(', ')||'adresse')+'. Toute l’église le lit.')}
A.cuHOk=()=>dpCall(async()=>{const M=cuHLu();if(!M||M.busy)return;formClr();const c0=churchCfg(),F=M.f,a=cuZS(String(M.a||'').trim(),200),nf=cuZS(String(M.i||'').trim(),300);
 if(F&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(F.h||'')){formErr('Il manque l’heure. Rien n’est encore enregistré.','ch_h');return}
 if(F&&c0.cultes.some(x=>x.j===F.j&&x.h===F.h&&cuHK(x)!==F.k)){formErr('Cet horaire est déjà dans la liste.','ch_h');return}
 M.busy=1;const b=document.querySelector('#modal [data-a=cuHOk]');if(b){b.disabled=true;b.textContent='Un instant…'}
 const lu=await cuHLire();M.busy=0;if(!lu){modal();formErr('Vérifiez Internet, puis recommencez. Rien n’est encore enregistré.','[data-a=cuHOk]');return}const c=churchCfg();
 if(F){const o={j:F.j,h:F.h,n:cuZS(String(F.n||'').trim(),80)||'Culte'},i=F.k?c.cultes.findIndex(x=>cuHK(x)===F.k):-1,l=[...c.cultes];if(i>=0)l[i]=o;else l.push(o);if(pgH(l)!==pgH(c.cultes))c.cuch=T();c.cultes=l.sort((x,y)=>JOURS.indexOf(x.j)-JOURS.indexOf(y.j)||x.h.localeCompare(y.h));jlog('Église',(i>=0?'Horaire modifié : ':'Horaire ajouté : ')+o.j+' '+o.h+' '+o.n);M.f=null}
 if(a!==(c.adresse||'')){c.adresse=a;c.cuch=T();jlog('Église','Adresse de l’église modifiée')}M.a=a;if(nf!==(c.cuinf||'')){c.cuinf=nf;c.cuch=T();jlog('Église','Informations du culte modifiées')}M.i=nf;save();await cuHFin(M,1)});
A.cuHRm=el=>dpCall(async()=>{const M=cuHLu(),k=(churchCfg().cultes[+el.dataset.k]||0)&&cuHK(churchCfg().cultes[+el.dataset.k]);if(!M||M.busy||!k)return;M.busy=1;const lu=await cuHLire();M.busy=0;if(!lu){toast('Vérifiez Internet, puis recommencez. Rien n’est retiré.');return}const c=churchCfg(),x=c.cultes.find(y=>cuHK(y)===k);if(!x)return modal();
 c.cultes=c.cultes.filter(y=>y!==x);c.cuch=T();jlog('Église','Horaire retiré : '+x.j+' '+x.h+' '+x.n);if(M.f&&M.f.k===k)M.f=null;if(!c.cultes.length&&!M.f)M.f={j:'Dimanche',h:'',n:'',k:''};save();await cuHFin(M,0,'Retiré : '+cuHTx(x))});
A.cuHRe=()=>dpCall(async()=>{const M=cuHLu();if(M&&!M.busy)await cuHFin(M,1)});
const cuHFen=()=>{const M=ui.modal,c=churchCfg(),F=M.f,d=M.busy?' disabled':'';
 const cadre=(t,b)=>`<div class="ov" data-a="ovClose"><div class="sheet n2sheet cuhs" role="dialog" aria-modal="true" aria-label="L’heure du culte"><span class="n2grip"></span><h2 class="n2t">${t}</h2>${b}</div></div>`;
 return cadre('L’heure du culte',`<p class="dsital">L’horaire de chaque semaine. Il reste dans l’agenda, et revient sur l’Accueil trois jours avant, à 18 h.</p>
 ${M.er?`<div class="fmsg" role="alert">Gardé sur cet appareil, mais l’église ne le lit pas encore. ${esc(M.er)}</div><button class="n2btn ol" data-a="cuHRe"${d}>${M.busy?'Un instant…':'Réessayer'}</button>`:''}
 ${c.cultes.map((x,i)=>F&&F.k===cuHK(x)?'':`<div class="cuhl"><span><b>${esc(cuHTx(x))}</b><small>${esc(x.n)}</small></span><button data-a="cuHEd" data-k="${i}"${d} aria-label="Modifier ${esc(cuHTx(x))}">Modifier</button><button data-a="cuHRm" data-k="${i}"${d} aria-label="Retirer ${esc(cuHTx(x))}">Retirer</button></div>`).join('')}
 ${F?`<div class="grid2"><div><label class="f" for="ch_j">Jour</label><select id="ch_j">${JOURS.map(j=>`<option${j===F.j?' selected':''}>${j}</option>`).join('')}</select></div><div><label class="f" for="ch_h">Heure</label><input id="ch_h" type="time" value="${esc(F.h)}"></div></div>
 <label class="f" for="ch_no">Son nom, si vous voulez</label><input id="ch_no" maxlength="80" value="${esc(F.n)}" placeholder="Culte de célébration">${c.cultes.length?`<button class="dslk" data-a="cuHNon"${d}>${F.k?'Ne pas le modifier':'Ne pas en ajouter'}</button>`:''}`:`<button class="n2btn ol" data-a="cuHNew"${d}>Ajouter un autre horaire</button>`}
 <label class="f" for="ch_ad">Adresse, si vous voulez</label><input id="ch_ad" maxlength="200" value="${esc(M.a)}" placeholder="Numéro, rue, ville" autocomplete="off">
 <label class="f" for="ch_in">Une information de chaque semaine, si vous voulez</label><textarea id="ch_in" rows="2" maxlength="300" placeholder="Une garderie accueille les petits. Le parking est derrière l’église.">${esc(M.i||'')}</textarea>
 <button class="n2btn nv" data-a="cuHOk"${d}>${M.busy?'Un instant…':'Enregistrer'}</button>
 ${c.cultes.length&&cuDroit()?`<button class="dslk" data-a="cuH1">Un culte spécial, une info, pas de culte ? Changer un seul jour</button>`:''}`)};
A.cuH1=()=>{ui.modal=null;modal();A.cuIn({dataset:{}})};
{const f=A.cuCom;A.cuCom=function(){const m=ui.modal&&ui.modal.type==='cuH',r=f.apply(this,arguments);if(m)modal();egVoir();return r}}
{const f=modal0;modal0=function(){f.apply(this,arguments);if(ui.modal&&ui.modal.type==='cuH')document.getElementById('modal').innerHTML=cuHFen()}}
/* Les deux réglages côte à côte, en haut de Communauté › Culte */
const cuHDeux=(d,H)=>{const a=cuHPeut(),b=cuDroit(),m=canMod();if(!a&&!b&&!m)return '';const E=cuEgl().cultes;return csC({c:'cubx',t:'Régler le culte',i:'cal',k:'b',b:(a?csLn('data-a="cuHeu"','Chaque semaine',E.length?E.slice(0,3).map(cuHTx).join(', '):'à indiquer')+csLn('data-a="cuHeu" data-f="ad"','L’adresse et les infos',[cuEgl().adresse,cuEgl().inf].filter(Boolean).join(' · ')||'à indiquer'):'')+(b?csLn(`data-a="cuIn" data-d="${d}"`,'Changer un jour','culte spécial, une info, ou pas de culte'):'')+(m?csLn('data-a="modPlan"','La modération du mois','qui conduit chaque dimanche'):'')})};
{const f=srchMods;srchMods=function(){const L=f.apply(this,arguments);if(cuHPeut())L.push(['L’heure du culte','heure horaire horaires culte cultes adresse dimanche regler changer','cuHeu','',1]);return L}}
/* Ce qu'un autre appareil vient d'écrire arrive seul : on ne relit la page que si sa date a changé */
let egVB=0;async function egVoir(){if(egVB||!cuReal()||!dmOn()||cpageParam()||document.visibilityState!=='visible')return;egVB=1;try{if(S.chPub&&pgEd()&&!ui.modal)await cuHEnv();
 const d=await fsReq('GET','pub/'+chCode()+'/events/_page?mask.fieldPaths=at',null,true),u=(d&&d.updateTime)||'';if(u&&u!==egMem().ut&&!egBusy){const t0=Date.now();await egPull(1);await pgPull(true);const m=egMem();/* lecture manquée : on recommencera */if((m.at||0)>=t0){m.ut=u;localStorage.setItem('bm-egl-'+chCode(),JSON.stringify(m))}}}catch(e){}finally{egVB=0}}
/* À l'ouverture de l'application, dès que le compte est prêt : ce qui a changé depuis hier se lit tout de suite */
{let k=0;const o=setInterval(()=>{if(++k>30)clearInterval(o);else if(cuReal()&&dmOn()){clearInterval(o);egVoir();cuFPull(1)}},1000)}
setInterval(()=>{if(!ui.view||/^(eglise|cpage)$/.test(ui.view.type))egVoir()},30000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(egVoir,600)});addEventListener('online',()=>setTimeout(egVoir,2000));
/* La page de l'église en cours de modification se redessine quand une nouveauté arrive : ce que l'on y écrit reste */
{const f=render;render=function(){const v=ui.view||{},o=v.type==='cpage'&&v.edit&&document.getElementById('cp_d')?[...document.querySelectorAll('#main :is(input,textarea,select)')].filter(e=>/^c[pv]_/.test(e.id)&&e.type!=='file').map(e=>[e.id,e.value]):[],r=f.apply(this,arguments),w=ui.view||{};if(o.length&&w.type==='cpage'&&w.edit)o.forEach(([i,x])=>{const e=document.getElementById(i);if(e&&e.value!==x)e.value=x});return r}}
