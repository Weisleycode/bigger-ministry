/* ---------- Le répertoire de l'église, et mon numéro ----------
   Le répertoire est commun : les personnes de l'église et où elles servent. Le carnet du berger, lui, reste à chaque ministre.
   Chacun donne son numéro et choisit qui le voit (pub/{église}/num/{personne}) : resp = le ministre principal, le Père de la vision
   et le responsable Protocole et accueil ; min = eux et les ministres ; egl = toute l'église. Sans choix, rien n'est partagé.
   Un numéro se demande un par un, quand on touche la personne. Caché ou pas donné : la réponse est la même. Il ne reste pas sur l'appareil. */
const NUV=[['moi','lock','n','Personne','mon numéro n’est donné à personne'],['resp','home','g','Les responsables seulement','le ministre principal, le Père de la vision, le responsable Protocole et accueil'],['min','heart','b','Tous les ministres','les responsables, et chaque ministre de l’église'],['egl','who','y','Toute l’église','les membres acceptés de votre église']];
const nuMoi=()=>{const n=(S.profile||{}).monNum;return n&&typeof n==='object'&&typeof n.tel==='string'&&NUV.some(x=>x[0]===n.a)?n:{tel:'',a:'moi'}};
const nuMin=()=>!!(S.account&&S.account.minor),nuOk=t=>/^[+0-9 ().\-\/]{6,29}$/.test(t)&&t.replace(/\D/g,'').length>=8;
const nuP=(c,u)=>'pub/'+c+'/num/'+encodeURIComponent(u);
let nuD={L:{},sy:0,at:0,ok:1};
const nuSig=()=>{const n=nuMoi();return n.a==='moi'||!nuOk(n.tel)?'':n.a+'|'+n.tel};
/* Le serveur suit mon choix, même si la connexion a manqué la première fois ou si j'ai changé d'église */
async function nuSync(force){if(!(ME&&ME.real)||!signedIn())return true;const P=S.profile,c=chCode(),on=dmOn(),cur=P.numP&&typeof P.numP==='object'?P.numP:null,part=cur&&S.account&&S.account.code!==cur.c,want=on?nuSig():'';
 if(!on&&!part)return true;if((cur?cur.c+cur.s:'')===(want?c+want:'')){nuD.ok=1;return true}
 if(nuD.sy)return nuD.sy;if(!force&&Date.now()-nuD.at<60000)return false;nuD.at=Date.now();
 return nuD.sy=(async()=>{try{const me=myUid();if(cur&&(cur.c!==c||!want)){await fsReq('DELETE',nuP(cur.c,me));delete P.numP}
   if(want){const n=nuMoi();await fsReq('PATCH',nuP(c,me),gmF({tel:n.tel,a:n.a,at:Date.now()}));P.numP={c,s:want}}
   nuD.ok=1;save();return true}catch(e){nuD.ok=0;return false}finally{nuD.sy=0}})()}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{nuSync()}catch(e){}}}
{const f=A.clOut;A.clOut=function(){nuD={L:{},sy:0,at:0,ok:1};return f.apply(this,arguments)}}
/* Compte supprimé : mon numéro part avec moi */
{const f=accVide;accVide=async function(c,u){await fsReq('DELETE',nuP(c,u)).catch(()=>{});return f.apply(this,arguments)}}

/* ---------- Mon numéro ---------- */
A.nuGo=()=>{const n=nuMoi();ui.modal={type:'nu',tel:n.tel,a:n.tel?n.a:'resp'};modal()};
A.nuA=el=>{const M=ui.modal,i=document.getElementById('nu_t');if(i)M.tel=i.value;M.a=el.dataset.k;modal()};
A.nuOk=async()=>{const M=ui.modal,tel=val('nu_t').trim().replace(/\s+/g,' ');formClr();if(M.a!=='moi'&&!nuOk(tel)){formErr('Écrivez un numéro où l’on peut vous appeler.','nu_t');return}
 S.profile.monNum={tel,a:M.a};save();ui.modal=null;modal();render();for(let i=0;i<3&&await nuSync(true)&&nuSig()!==((S.profile.numP||{}).s||'')&&dmOn();i++);
 toast(!dmOn()?'C’est noté. Votre choix s’appliquera quand votre compte sera relié à votre église.':nuD.ok?(M.a==='moi'?'Votre numéro n’est plus partagé':'C’est enregistré'):'Pas encore appliqué : vérifiez Internet. L’ancien choix vaut en attendant.')};
function nuSheet(M){const mi=nuMin();return `<h2 class="n2t">Mon numéro</h2><div class="dsital">Vous le donnez si vous le voulez, et vous choisissez qui le voit.</div>
 <label class="f" for="nu_t">${mi?'Le numéro d’un de mes parents':'Mon numéro de téléphone'}</label><input id="nu_t" type="tel" maxlength="29" autocomplete="${mi?'off':'tel'}" value="${esc(M.tel)}" placeholder="+33 6 00 00 00 00">
 <h3>Qui peut le voir ?</h3><div class="prol" role="radiogroup" aria-label="Qui peut voir mon numéro">${NUV.filter(x=>!mi||['moi','resp'].includes(x[0])).map(([k,i,c,t,s])=>`<button class="prx ${M.a===k?'on':''}" role="radio" aria-checked="${M.a===k}" data-a="nuA" data-k="${k}"><i class="${c}">${N2(ERI[i],21)}</i><span><b>${t}</b><small>${s}</small></span><u></u></button>`).join('')}</div>
 <p class="prs">Les autres voient seulement « Demander à être rappelé ». Vous répondez si vous le souhaitez. Un ministre qui avait déjà votre numéro dans son carnet le garde.</p><button class="n2btn nv" data-a="nuOk">Enregistrer</button>`}

/* ---------- Le répertoire ---------- */
const rePl=()=>ppIn()?Object.values(S.places||{}).filter(p=>p.st==='active'):[];
const reSv=u=>{const L=[...new Set(rePl().filter(p=>p.u===u).map(p=>(p.l==='resp'?'Responsable, ':p.l==='adj'?'Adjoint(e), ':'')+n2DeptN(p.k)))].filter(x=>!/undefined/.test(x));if(!ppIn()){const w=WHO[u];return w&&w.r?[w.r]:[]}const a=S.acl||{};return [...((a.mp||[]).includes(u)?['Ministre principal']:(a.min||[]).includes(u)?['Ministre']:[]),...L]};
const rePeople=()=>{const L=prPeople().map(m=>({uid:m.uid,name:m.name}));if(!ppIn())cuPeople().forEach(m=>{if(!L.some(x=>nmN(x.name)===nmN(m.name)))L.push(m)});return L.sort((a,b)=>a.name.localeCompare(b.name,'fr'))};
const reNom=u=>(rePeople().find(m=>m.uid===u)||{}).name||'';
const reFiche=u=>miMin()&&!isAsst()?(S.people||[]).find(p=>ppIn()?p.uid===u||!p.uid&&nmN(p.name)===nmN(reNom(u)):p.id===u||nmN(p.name)===nmN(reNom(u))):null;
A.rep=()=>{ui.modal=null;ui.view={type:'rep'};ui.q.rep='';render();scrollTo(0,0)};NAV.push('rep');
const repTabs=on=>`<div class="n2tabs retb" role="group" aria-label="Carnet et répertoire">${[['Mon carnet',0,'data-a="repC"'],['Le répertoire',1,'data-a="rep"']].map(([t,k,a])=>`<button class="${on===k?'on':''}" aria-pressed="${on===k}" ${on===k?'':a}>${t}</button>`).join('')}</div>`;
A.repC=()=>A.miVa({dataset:{k:'carnet'}});
function vRep(){const L=rePeople(),q=ui.q.rep||'',V=q?nmSort(L,q,m=>m.name):L,n=nuMoi(),max=ui.open.repall||q?500:40;dsTitle('Mon église','Le répertoire',L.length>1?L.length+' personnes':'');
 return `<div class="cuw prw">${miMin()&&!isAsst()?repTabs(1):''}<label class="n2find">${N2(N2TOOL['search|'],20)}<input data-q="rep" value="${esc(q)}" placeholder="Chercher une personne" aria-label="Chercher une personne"></label>
 ${V.length?`<section class="cs rel">${V.slice(0,max).map(m=>`<button class="csln" data-a="repU" data-u="${esc(m.uid)}">${phF(m.uid,m.name)}<span>${esc(m.name)}<small>${esc(reSv(m.uid).slice(0,3).join(' · ')||'Membre')}</small></span><u>→</u></button>`).join('')}</section>${V.length>max?'<button class="n2btn ol" data-a="repAll">Voir tout le monde</button>':''}`:cuVide('Le répertoire',q?'Personne ne correspond':'Personne pour l’instant',q?'':'Chaque personne accueillie dans l’église paraît ici.')}
 <section class="cs"><div class="csb">${csLn('data-a="nuGo"','Mon numéro',n.tel?NUV.find(x=>x[0]===n.a)[3]:'le donner, et choisir qui le voit')}${nlL().length?csLn('data-a="nlPage"','Notes lues avec accord','ce que j’ai demandé, ce que j’ai accepté'):''}</div></section><p class="prs">Ici, on trouve les personnes. Ce qui s’est dit dans un entretien n’y paraît jamais.</p></div>`}
A.repAll=()=>{ui.open.repall=1;render()};
A.repU=el=>{const u=el.dataset.u;ui.modal={type:'rep',u};modal();reNum(u)};
/* Le numéro d'une personne : « ? » on demande, « non » caché ou pas donné, « net » pas d'Internet */
async function reNum(u){if(!ppIn()){const p=(S.people||[]).find(x=>x.id===u||nmN(x.name)===nmN(reNom(u)));nuD.L[u]=p&&p.phone&&(miMin()||ui.role==='accueil')&&!/ama/i.test(p.name)?p.phone:'non'}
 else{nuD.L[u]='?';const L=nuD.L;try{const d=await fsReq('GET',nuP(chCode(),u));const t=d?String(gmU(d).tel||''):'';L[u]=nuOk(t)?t:'non'}catch(e){L[u]=dmDenied(e)?'non':'net'}}
 if(ui.modal&&ui.modal.type==='rep'&&ui.modal.u===u)modal()}
function reSheet(u){const n=reNom(u),t=nuD.L[u],f=reFiche(u),tel=t&&!['?','non','net'].includes(t);
 return `<div class="reh">${phF(u,n)}<div><h2 class="n2t">${esc(n)}</h2><div class="dsital">${esc(reSv(u).join(' · ')||'Membre de l’église')}</div></div></div>
 ${tel?`<p class="nunum"><a href="tel:${esc(t.replace(/[^+0-9]/g,''))}">${esc(t)}</a></p><div class="row2"><a class="btn n2btn nv" href="tel:${esc(t.replace(/[^+0-9]/g,''))}">Appeler</a><a class="btn n2btn ol" target="_blank" rel="noopener" href="https://wa.me/${waN(t)}">WhatsApp</a></div>`
 :!t||t==='?'?'<p class="prs">Un instant…</p>':t==='net'?`<p class="prs">Le numéro ne peut pas s’afficher sans Internet.</p>`:`<p class="prs">Pas de numéro à vous montrer. Vous pouvez lui demander de vous rappeler : la réponse lui appartient.</p><button class="n2btn nv" data-a="reRap" data-u="${esc(u)}">Demander à être rappelé</button>`}
 <div class="cfch">${csLn(`data-a="reMsg" data-u="${esc(u)}"`,'Lui écrire','un message privé')}${f?csLn(`data-a="openPerson" data-id="${esc(f.id)}"`,'Ma fiche','dans mon carnet, pour moi seul'):''}${nlPeut()?csLn(`data-a="nlNew" data-u="${esc(u)}"`,'Demander à lire une note d’entretien','avec son accord, et celui de l’auteur'):''}</div>`}
A.reMsg=el=>{const u=el.dataset.u,n=reNom(u);if(!dmOn()){toast('Dans l’exemple, la conversation privée s’ouvrirait ici.');return}ui.modal=null;modal();pushNav();A.dmWith({dataset:{k:u,n}})};
A.reRap=el=>{const n=reNom(el.dataset.u);if(!dmOn()){toast('Dans l’exemple, votre demande partirait à '+n+'.');return}A.reMsg(el);setTimeout(()=>{const t=document.getElementById('dm_t');if(t&&!t.value){t.value='Bonjour, pourriez-vous me rappeler quand vous aurez un moment ?';t.dispatchEvent(new Event('input',{bubbles:true}));toast('Relisez, puis envoyez.')}},250)};
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||!['nu','rep'].includes(M.type)){f.apply(this,arguments);if(M&&M.type==='dsAvm'){const g=document.querySelector('#modal .moig');if(g&&!g.querySelector('[data-a=nuGo]')){const n=nuMoi(),K=(a,i,k,t,s)=>`<button class="moit" data-a="${a}"><i class="${k}">${N2(ERI[i],22)}</i><b>${t}</b><small>${esc(s)}</small></button>`;g.insertAdjacentHTML('beforeend',K('nuGo','msg','g','Mon numéro',n.tel&&n.a!=='moi'?NUV.find(x=>x[0]===n.a)[3]:'choisir qui le voit')+(nlL().some(x=>x.p===nlMe())?K('nlPage','lock','n','Mes accords','qui peut lire une note sur moi'):''))}}return}
 document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="${M.type==='nu'?'Mon numéro':'Une personne du répertoire'}"><span class="n2grip"></span>${M.type==='nu'?nuSheet(M):reSheet(M.u)}</div></div>`;try{phVoir()}catch(e){}}}
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='rep'){tabs();document.getElementById('main').innerHTML=vRep();modal();postRender();return}return f.apply(this,arguments)}}
{const f=vCarnet;vCarnet=function(){const h=f.apply(this,arguments);return isAsst()?h:repTabs(0)+h}}
{const f=srchMods;srchMods=function(){const L=f();L.push(['Le répertoire','repertoire annuaire numero telephone personnes membres appeler trouver','rep','',1],['Mon numéro','telephone numero prive visible cacher qui voit','nuGo','',1]);return L}}
OU.unshift([/^le repertoire$/,'who','green','Trouver chacun, respecter chacun']);
/* Les portes : Prendre soin pour un ministre, Dans l'église pour chacun, L'équipe pour le responsable de l'accueil */
{const f=miSoin;miSoin=function(){return f.apply(this,arguments).replace('<button class="csln" data-a="openMod" data-k="dates"',x=>csLn('data-a="rep"','Le répertoire de l’église','trouver une personne, l’appeler')+x)}}
{const f=msEq;msEq=function(k){return f.apply(this,arguments).replace(/<\/div>$/,()=>(k==='accueil'?erTile('data-a="rep"','Le répertoire','trouver une personne, l’appeler'):'')+'</div>')}}
{const f=n2Inside;n2Inside=function(v){f.apply(this,arguments);if(!v||v.type!=='dsEsp'||v.k!=='moi'||v.sec||ui.mode==='dim'||isAsst())return;const g=document.querySelectorAll('#main>.n2in1 .mpg')[2];if(g&&!g.querySelector('[data-a=rep]'))g.insertAdjacentHTML('beforeend',erTile('data-a="rep"','Le répertoire','trouver une personne de l’église'))}}
