/* ============ POUR QUI, ET APRÈS : le groupe, le réseau, le replay ============
   Une seule entrée, « En direct » : on dit d'abord pour qui, puis on commence. Les gestes sont les mêmes partout.
   Un groupe : le moteur des réunions (74), micros fermés au début. Le réseau : la page ouverte (76), réservée aux membres de ces églises.
   À la fin, si c'est enregistré, la personne choisit de garder ou non, puis qui réécoute. Une personne venue par le lien n'a pas le replay,
   sauf si on l'ouvre à tout le monde. S.fc = ce choix, en attendant que l'enregistrement soit arrivé. */

/* ---------- Un groupe, ou des personnes ---------- */
const reuAvec=()=>{const N=reuN(),G=reuGr(),c=G.find(x=>x.id===N.g),P=c?gmPeople(c).filter(p=>!p.inv):[];
 return `${G.length?`<div class="reug" role="group" aria-label="Quel groupe">${G.map(x=>`<button aria-pressed="${N.g===x.id}" class="${N.g===x.id?'on':''}" data-a="reuG" data-k="${esc(x.id)}">${esc(x.ti)}</button>`).join('')}<button aria-pressed="${!N.g}" class="${N.g?'':'on'}" data-a="reuG" data-k="">Des personnes</button></div>`:''}
 ${c?`<div id="reuG" class="gmp">${P.map(p=>reuRow(p.u,p.n,!N.no[p.u])).join('')||csNo('Vous êtes seul(e) dans ce groupe pour le moment.')}</div>`:''}
 ${!c||N.plus?`${reuPool(c).length>7?`<label class="n2find">${N2(N2TOOL['search|'],20)}<input id="reu_q" placeholder="Chercher un nom…" aria-label="Chercher un nom" autocomplete="off" value="${esc(N.q)}"></label>`:''}<div id="reuP" class="gmp">${reuLi()}</div>`:'<button class="n2pl" data-a="reuPlus">Ajouter quelqu’un d’autre</button>'}`};
const fcGroupe=h=>{const i=h.indexOf('<div class="dirq" role="radiogroup" aria-label="Pour quoi">');return h.slice(0,i<0?h.length:i)+`<h4 class="reuh">Quel groupe</h4>${reuAvec()}${deSwR()}<p class="prs">Chaque personne est prévenue. Vous seul(e) parlez au début : vous donnez la parole, ou vous rendez les micros quand vous voulez. Une fois ouvert, vous pouvez aussi inviter par un lien.</p><button class="n2btn nv" data-a="dirOuvre">Commencer</button></section>`};
function fcOuvre(){formClr();const N=reuN(),t=val('dir_t').trim();if(!t){formErr('Donnez un titre au direct.','#dir_t');return}if(!reuQui().filter(u=>u!==dirMoi()).length){formErr('Choisissez un groupe, ou au moins une personne.','#reuP');return}
 Object.assign(N,{t,mm:1,cr:1,r:deR()&&(voPeut()||!dirReal())?1:0});ui.dirT=ui.dirPq='';ui.dirR=undefined;deCtx();return A.reuOuvre()}

/* ---------- Le réseau : les églises d'un groupe entre églises ---------- */
const fcRgL=()=>Object.entries(rgG()).filter(([,g])=>fcCo(g).length>1),fcCo=g=>[...new Set([chCode(),...Object.values(g.P).map(p=>p.c).filter(Boolean)])].slice(0,40);
const fcRg=()=>{const L=fcRgL(),x=L.find(([id])=>id===ui.dirRg)||(L.length===1?L[0]:null);return x?{id:x[0],...x[1]}:null},fcRe=()=>{const g=fcRg();return g?fcCo(g):[]};
function fcReseau(){const L=fcRgL(),g=fcRg();if(!L.length)return `<p class="prs">Le réseau, ce sont les églises réunies dans un groupe entre églises. ${rgPeut()?'Ouvrez ce groupe et invitez un ministre de chaque église : vous pourrez ensuite leur donner un cours.':'Le ministre principal peut en ouvrir un.'}</p>${rgPeut()?'<button class="n2btn nv" data-a="rgNew">Ouvrir un groupe entre églises</button>':''}`;
 const E=g?[...new Set(Object.values(g.P).map(p=>p.e).filter(Boolean))]:[];return `${L.length>1?`<div class="reug" role="group" aria-label="Quel réseau">${L.map(([id,x])=>`<button aria-pressed="${!!g&&g.id===id}" class="${g&&g.id===id?'on':''}" data-a="fcRg" data-k="${esc(id)}">${esc(x.ti)}</button>`).join('')}</div>`:`<p class="prt"><b>${esc(g.ti)}</b></p>`}${E.length?`<p class="prs">${esc(E.join(', '))}</p>`:''}`}
A.fcRg=el=>{ui.dirRg=el.dataset.k;reRe()};
/* Le lien part dans la conversation du groupe : chaque ministre le transmet à son église */
const fcDit=o=>{const g=fcRg();if(g&&dirReal())rgDit(g.id,`En direct maintenant : ${o.t}. Transmettez ce lien à votre église.\n${ouvUrl(o)}`)};

/* ---------- À la fin : garder ou non, et pour qui ---------- */
const fcS=()=>S.fc||(S.fc={}),fcLot=m=>dgL.filter(x=>x.d===m.d&&x.r&&x.fin);
const fcCur=()=>dgPeut()?dgL.find(m=>m.r&&m.fin&&!m.non&&!m.vu&&m.s>=3&&!fcS()[m.id]&&Date.now()-m.at<7*864e5)||null:null;
/* Ce que l'on sait du direct est gardé avec l'enregistrement : il servira même si la page se ferme */
{const f=dgDebut;dgDebut=function(){const av=dgR,r=f.apply(this,arguments),C=dirC;if(dgR&&dgR!==av&&dgR.m.r&&C){const o=C.o,m=dgR.m;if(C.k==='reu'){m.g=o.g;m.gt=o.gt;fcQui(C)}else if(o.pu){m.pu=1;const x=ouvGet(o.id);m.re=x&&x.re||[]}}return r}}
/* Les personnes de l'église à qui l'on a donné ce cours. Une personne venue par le lien n'y est jamais. */
function fcQui(C){if(dgR&&dgR.m.r)dgR.m.who=C.o.mem.filter(u=>u!==dirMoi()&&(!dirReal()||(S.memList||[]).some(x=>x.uid===u)))}
const fcOpts=m=>{const rg=/^r_/.test(m.g||'')&&rgGet(m.g),re=rg?fcCo(rg):m.re||[];return [['moi','Moi seulement','Il reste dans vos Prédications.'],...(m.g&&!rg||(m.who||[]).length&&!rg?[['grp',m.gt?'Le groupe':'Les personnes invitées',m.gt||'Celles à qui vous avez donné ce cours.']]:[]),...(dpCanE()?[['egl','Toute l’église','Sur l’Accueil de chaque membre.']]:[]),...(re.length>1&&dpCanE()?[['rez','Le réseau','Votre église, et les membres des autres églises.']]:[]),...(m.q!=='lou'&&dpCanE()&&(m.pu&&!re.length||ouvA())?[['tous','Tout le monde','Par un lien, sans compte.']]:[])]};
const fcDef=m=>{const L=fcOpts(m).map(x=>x[0]);return ui.fcK&&L.includes(ui.fcK)?ui.fcK:['grp','rez'].find(k=>L.includes(k)&&(k!=='grp'||m.g||(m.who||[]).length))||(L.includes('egl')?'egl':'moi')};
function fcCarte(){const m=fcCur();if(!m)return '';const s=fcLot(m).reduce((a,x)=>a+x.s,0),d=fcDef(m);return `<section class="cs prf dirf fcq"><h3>Garder ce ${m.e?'direct':'cours'} ?</h3><p class="prs">${esc(m.t)}, ${esc(dgDu(s))}. Personne ne l’entend avant votre choix.</p><h4 class="reuh">Qui pourra le réécouter</h4><div class="dirq deq" role="radiogroup" aria-label="Qui pourra le réécouter">${fcOpts(m).map(([k,t,x])=>`<label><input type="radio" name="fc_k" value="${k}" ${k===d?'checked':''}><span><b>${esc(t)}</b><small>${esc(x)}</small></span></label>`).join('')}</div><p class="prs" id="fcMot">${fcMot(d,m)}</p><button class="n2btn nv" data-a="fcOui">Garder</button><button class="dslk" data-a="fcNon">Ne pas garder</button></section>`}
const fcMot=(k,m)=>k==='tous'?'Les personnes venues par le lien pourront aussi le réécouter, et l’envoyer à d’autres. On y entend les voix de celles qui ont parlé.':m.pu?'Les personnes venues par le lien ne pourront pas le réécouter.':'Vous pourrez changer plus tard, dans vos Prédications.';
document.addEventListener('change',e=>{if(e.target.name!=='fc_k')return;ui.fcK=e.target.value;const m=fcCur(),p=document.getElementById('fcMot');if(m&&p)p.textContent=fcMot(ui.fcK,m)});
A.fcOui=()=>dpCall(async()=>{const m=fcCur();if(!m)return;const k=(document.querySelector('[name=fc_k]:checked')||{}).value||'moi';for(const x of fcLot(m))fcS()[x.id]=k;fcTri();ui.fcK='';save();reRe();toast(k==='moi'?'Il va dans vos Prédications.':'Il est gardé. Il s’ouvrira dès qu’il sera arrivé.');fcSuite()});
A.fcNon=()=>crMsg('Ne pas garder ?','L’enregistrement est effacé. Il ne pourra pas être retrouvé.','Effacer','fcNonOk');
A.fcNonOk=()=>dpCall(async()=>{const m=fcCur();ui.modal=null;if(!m){modal();return}for(const x of fcLot(m))fcS()[x.id]='non';fcTri();save();reRe();toast('Ce n’est pas gardé.');fcSuite()});
const fcTri=()=>{const K=Object.keys(fcS());K.slice(0,-40).forEach(k=>{if(!dgL.some(m=>m.id===k))delete S.fc[k]})};
/* On applique le choix : envoyer, effacer, ou ouvrir aux bonnes personnes. Coupé en route, cela reprend à la prochaine ouverture. */
let fcW=0;
async function fcSuite(){if(fcW||dgE||dirC||!dgPeut())return;fcW=1;try{if(!dgLu)await dgLire();for(const m of dgL.slice()){const k=fcS()[m.id];if(!k||m.vu)continue;
   if(k==='non'){const s=S.sermons.find(x=>x.id===m.ser);if(s&&!(s.share&&s.share.aud)){await reOte(dpSh(s));S.sermons=S.sermons.filter(x=>x!==s);save()}await dgOte(m.id);delete fcS()[m.id];save();continue}
   if(!m.ok){fcW=0;m.non=0;await dgMettre(m);return m.ok?fcSuite():undefined}
   if(!await fcPose(m,k))break;m.vu=1;await dgMeta(m);delete fcS()[m.id];save()}}catch(e){}finally{fcW=0}
 if(ui.view&&/^(dir|reu)$/.test(ui.view.type)&&!ui.modal)dirRe()}
async function fcPose(m,k){const s=S.sermons.find(x=>x.id===m.ser);if(!s||k==='moi')return true;const rg=/^r_/.test(m.g||'')&&rgGet(m.g),re=rg?fcCo(rg):m.re||[],g=k==='grp'&&m.g&&dpGrp().find(x=>x.id===m.g),
  o=k==='grp'?{aud:{a:'pers',...(g?{g:g.id}:{}),ti:g?'le groupe « '+g.ti+' »':'les personnes invitées',who:[...new Set([...(g?g.who:[]),...(m.who||[])])].slice(0,300)}}:{aud:{a:'egl'},lien:k==='tous'?1:0,...(k==='rez'?{re}:{})};
 if(!await dpPut(s,o))return false;const t=`« ${s.title} » est à réécouter.\n${dpLink(s)}`;
 if(dirReal()){if(k==='grp'&&g)gmPost(g.id,{t});if(k==='rez'&&rg)rgDit(m.g.slice(2),t);if(m.pu&&/^(rez|tous)$/.test(k))await fsReq('PATCH',ouvP(m.d)+'?updateMask.fieldPaths=rj',gmF({rj:dpSh(s).pid})).catch(()=>{})}
 toast(k==='grp'?'Le groupe peut le réécouter.':k==='egl'?'L’église peut le réécouter.':k==='rez'?'Les églises du réseau peuvent le réécouter.':'Tout le monde peut le réécouter, par le lien.');return true}
/* Un enregistrement que l'on ne garde pas ne part jamais ; les autres suivent leur choix dès leur arrivée */
{const f=dgRange;dgRange=async function(){await fcSuite();return f.apply(this,arguments)}}
{const f=dgMettre;dgMettre=async function(m){await f.apply(this,arguments);if(!fcW&&!dgE&&Object.keys(fcS()).length)setTimeout(fcSuite,50)}}
{const f=vDir;vDir=function(){let h=f.apply(this,arguments);if(dirC)return h;const c=fcCarte();if(c)h=h.replace('<div class="dpst crst">',x=>x+c);
 /* Pour un cours gardé : à qui il est ouvert, et de quoi changer */
 return h.replace(/<p class="prs">Il est dans vos Prédications\.<\/p>(<div class="dgbs"><button class="n2pl nv" data-a="dgVoir" data-id="([^"]+)">)/g,(x,b,id)=>{const m=dgL.find(y=>y.id===id),s=m&&S.sermons.find(y=>y.id===m.ser);return s&&s.share.aud?`<p class="prs">Il est ${esc(dpEtat(s))}.</p>`+b:x})
  .replace(/(data-a="dePart" data-id="([^"]+)">)Partager à l’église/g,(x,b,id)=>{const m=dgL.find(y=>y.id===id),s=m&&S.sermons.find(y=>y.id===m.ser);return b+(s&&s.share.aud?'Changer qui réécoute':'Partager à l’église')})}}

/* ---------- Réécouter, quand on est d'une autre église du réseau ---------- */
/* On dépose son passage (son église) ; le serveur vérifie qu'on en est membre, et que cette église est invitée */
async function fcPasse(c,id){try{await fsReq('PATCH','pub/'+c+'/part/'+id+'/l/'+myUid(),gmF({c:chCode(),at:Date.now()}));return await fsReq('GET','pub/'+c+'/part/'+id)}catch(e){return null}}
const fcPub=o=>o.rj?`<section class="cs prf"><h3>À réécouter</h3><p class="prs">${o.re.length?'Avec votre compte, dans l’une des églises du réseau.':'L’enregistrement est ouvert à tout le monde.'}</p><a class="n2btn nv" href="?message=${encodeURIComponent(poOid().c+'~'+o.rj)}">Réécouter</a></section>`:'';
/* Dans une conversation, le lien d'un direct ou d'un enregistrement d'une autre église devient un bouton */
{const re=/\S*\?(ouvert|message)=([\w%-]+?(?:~|%7E)[a-z0-9]{16,40})/i,f=postRender;postRender=function(){f.apply(this,arguments);try{if(cpageParam())return;document.querySelectorAll('#main .n2bb').forEach(b=>{const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let n,L=[];while(n=w.nextNode())if(re.test(n.textContent))L.push(n);L.forEach(n=>{const m=n.textContent.match(re);n.textContent=n.textContent.replace(re,'').trimEnd();const x=document.createElement('a');x.className='dpbb';x.href='?'+m[1].toLowerCase()+'='+encodeURIComponent(decodeURIComponent(m[2]));x.textContent=m[1].toLowerCase()==='ouvert'?'Entrer':'Réécouter';b.after(x);if(b.classList.contains('me'))x.classList.add('me')})})}catch(e){}}}
