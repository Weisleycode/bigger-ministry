/* ---------- « Mon église » est la même chez tous (29 déc. 2026) ----------
   Avant : la page restait sur l'appareil qui l'avait écrite, et chaque membre s'y lisait lui-même « Ministre principal ».
   La page entière va dans pub/{c}/events/_adm_page : l'équipe l'écrit, les membres la lisent. La page publique (_page) ne change pas.
   Ce qui est réservé à l'équipe n'y va pas : les membres pourraient le lire. */
const pgK=['logo','cover','cultes','devise','pres','adresse','contact','council','photos','posts','vis','cuinf','cuch'],pgVk=['logo','cover','cultes','devise','pres','adresse','contact','council'];
let pgD=null,pgT=0,pgB=0,pgC='';
/* Compte les envois : une lecture commencée avant un envoi rapporte l'ancienne page, on ne s'en sert pas */
let pgN=0,pgLoc=0;
const pgP=()=>'pub/'+chCode()+'/events/_adm_page',pgEd=()=>canEditPage()||isAdm()||!!(ME&&ME.real)&&(afA()||cuMp()),pgIn=()=>ppIn()&&!cpageParam();
const pgMp=()=>{if(iAmMp())return fullName();const u=Object.keys(S.qui||{}).find(u=>quR(u).includes('mp'));return u?String(S.qui[u].n||'').trim():''};
const pgH=v=>{const s=JSON.stringify(v===undefined?'':v);let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return s.length+'.'+h};
{const f=churchCfg;churchCfg=function(){return pgIn()&&!pgEd()?(pgC===chCode()&&pgD)||(pgD={logo:'',cultes:[]},pgC=chCode(),pgD):f()}}
churchLogo=(f=>function(sz){if(!pgIn()||pgEd())return f(sz);const o=S.church;try{S.church=churchCfg();return f(sz)}finally{S.church=o}})(churchLogo);
/* Le nom du ministre principal vient des fonctions de l'église, jamais du nom de qui regarde */
{const f=pageCfg;pageCfg=function(){if(!pgIn())return f();const c=churchCfg(),n=pgMp(),h=headName,ph=p=>p.id==='ph2'&&p.role==='Ministre principal'&&!p.img&&!p.bio&&p.name!==n;
 if(c.photos&&(c.pgA||c.photos.some(ph))){const L=c.photos.filter(p=>!ph(p)&&p.id!=='ph2');if(n)L.push({id:'ph2',name:n,role:'Ministre principal',img:'',vis:'public'});c.photos=L}
 if(c.council&&(c.pgA||c.council.some(x=>x.fn==='Président du conseil'&&x.name===fullName()&&n!==x.name))){c.council=c.council.filter(x=>x.fn!=='Président du conseil'||x.name&&x.name!==fullName());if(n&&!c.council.some(x=>x.fn==='Président du conseil'))c.council.unshift({name:n,fn:'Président du conseil'})}
 headName=()=>n;try{const r=f();r.photos=r.photos.filter(p=>p.name);r.council=r.council.filter(p=>p.name);if(n)delete r.pgA;else r.pgA=1;return r}finally{headName=h}}}
const pgStrip=c=>{const ok=v=>v!=='equipe',o={};pgK.forEach(k=>{if(pgVk.includes(k)&&!ok((c.vis||{})[k]))return;o[k]=c[k]});o.photos=(o.photos||[]).filter(p=>ok(p.vis));o.posts=(o.posts||[]).filter(p=>ok(p.vis));return o};
async function pgLit(){const r=fsRead(await fsReq('GET',pgP()));if(!r||!r.json)return null;const j=JSON.parse(r.json);return j&&j.v&&typeof j.v==='object'?j:null}
const pgListe=(k,v)=>['cultes','council','photos','posts'].includes(k)?Array.isArray(v)?v.filter(x=>x&&typeof x==='object').slice(0,80):[]:k==='vis'?(v&&typeof v==='object'?v:{}):String(v||'');
/* Ce que je n'ai pas touché prend la version de l'église ; ce que je viens de changer reste */
function pgMele(d){const c=pageCfg(),b=S.chB||{},eq=L=>(L||[]).filter(p=>p.vis==='equipe');let ch=0;pgK.forEach(k=>{if(d.v[k]===undefined)return;const moi=c[k],change=b[k]!==undefined&&pgH(moi)!==b[k];if(change)return;let v=pgListe(k,d.v[k]);if(k==='photos'||k==='posts')v=[...v,...eq(moi)];if(pgH(v)!==pgH(moi)){c[k]=v;ch=1}});return ch}
const pgBase=()=>{const c=pageCfg();S.chB={};pgK.forEach(k=>{S.chB[k]=pgH(c[k])})};
async function pgPull(force){if(!pgIn()||!shareOn()||!realMember()||pgB||!force&&Date.now()-pgT<(ui.view&&ui.view.type==='cpage'?30000:18e5))return;pgB=1;pgT=Date.now();const n0=pgN;try{let d=await pgLit(),ch=0;if(pgN!==n0){pgT=0;return}
 if(pgEd()){if(S.chW)await pgPart();else if(d&&!(ui.view||{}).edit){/* Rien n'attend d'être envoyé : la version de l'église l'emporte partout */S.chB={};ch=pgMele(d);pgBase();if(ch)save()}}
 else{if(!d){const p=fsRead(await fsReq('GET','pub/'+chCode()+'/events/_page',null,true));d=p&&p.json?{v:JSON.parse(p.json)}:{v:{}}}const o={logo:'',cultes:[]};pgK.forEach(k=>{if(d.v[k]!==undefined&&!(k==='council'&&!d.v[k].length))o[k]=pgListe(k,d.v[k])});ch=pgH(o)!==pgS;pgS=pgH(o);pgD=o;pgC=chCode()}
 if(ch)envRe()}catch(e){if(dmDenied(e)&&S.chW){S.chW=0;S.chB=null;save()}}finally{pgB=0}}
let pgS='';
async function pgPart(){pgN++;const d=await pgLit();if(d)pgMele(d);const j=JSON.stringify({v:pgStrip(pageCfg()),at:Date.now(),by:meFull()});if(j.length>900000)throw Error('lourd');await fsReq('PATCH',pgP(),fsJson(j));pgN++;pgLoc=Date.now();S.chW=0;pgBase();save();pgD=null}
const pgEnv=()=>{if(!pgIn()||!pgEd())return;if(!S.chB)S.chB={};S.chW=1;save();pgPart().catch(e=>toast(e.message==='lourd'?'Les photos de la page sont trop lourdes : retirez-en une.':dmDenied(e)?'Gardé chez vous : le serveur demande un compte de l’équipe.':'Gardé chez vous. Ce sera envoyé dès le retour du réseau.'))};
{const f=cpDone;cpDone=function(){const r=f.apply(this,arguments);pgEnv();return r}}
['chSave','chLogoRm','cnAdd','cnRm','cnInOk','cnOutOk'].forEach(k=>{const f=A[k];if(f)A[k]=function(){const a=pgIn()?pgH(pageCfg()):'',r=f.apply(this,arguments);if(pgIn()&&pgH(pageCfg())!==a)pgEnv();return r}});
{const f=feedPull;feedPull=async function(){const r=await f.apply(this,arguments);await pgPull(arguments[0]===true);return r}}
{const f=A.cpOpen;A.cpOpen=function(){const r=f.apply(this,arguments);pgPull(Date.now()-pgT>4000);return r}}
/* ---------- « La page de l'église » se trouve tout en haut de Communauté (30 déc. 2026) ----------
   Un seul nom partout. « Mon église » reste le nom du fil, où chacun partage. */
const pgLg=()=>{const c=pageCfg(),l=c.logo;return l&&/^(data:image|https:)/.test(l)?`<img src="${esc(l)}" alt="">`:`<i>${N2(ERI.home,22)}</i>`},pgLn=()=>`<button class="pgln" data-a="cpOpen">${pgLg()}<span><b>La page de l’église</b><small>${esc(pgIn()&&!realMember()?'cultes, adresse, équipe':S.profile.eglise||'cultes, adresse, équipe')}</small></span><u aria-hidden="true">→</u></button>`;
/* ---------- Qui peut modifier la page (30 déc. 2026) ----------
   Trois places, pas une de plus : le ministre principal, l'administrateur, la personne responsable de la communication.
   La place se donne par « Proposer une place » : la personne accepte, le bouton « Modifier » lui apparaît. Retirer la place retire le droit. */
function pgQui(){const L=[],met=(n,r)=>{n=String(n||'').trim();if(!n)return;const o=L.find(x=>nmN(x.n)===nmN(n));if(o){if(!o.r.includes(r))o.r.push(r)}else L.push({n,r:[r]})};
 met(ppIn()?pgMp():gP()?fullName():(S.people.find(p=>/ministre principal/i.test(p.role||''))||{}).name||((pageCfg().council||[]).find(x=>x.fn==='Président du conseil')||{}).name,'Ministre principal');
 try{(admVal('general')||[]).forEach(n=>met(n,'Administrateur'))}catch(e){}if(isAdm())met(fullName(),'Administrateur');
 const R=teamOf('comm').filter(p=>p.l==='resp').map(p=>p.n);if(!ppIn()&&!R.length)R.push(...S.people.filter(p=>(p.casq||[]).some(c=>c.dept==='comm'&&c.niv==='resp'&&!c.until)).map(p=>p.name));R.forEach(n=>met(n,'Responsable de la communication'));return L}
const pgCom=()=>pgQui().some(x=>x.r.includes('Responsable de la communication')),pgDon=()=>(ppIn()?iAmMp():gP())&&!isMem();
A.pgQui=()=>{ui.modal={type:'pgQui'};modal()};
A.pgDonne=()=>A.propNew({dataset:{k:'comm',l:'resp'}});
{const f=modal0;modal0=function(){if(!ui.modal||ui.modal.type!=='pgQui')return f.apply(this,arguments);const c=pgCom();
 fenN('Qui peut modifier la page',`<div class="pgqs">${pgQui().map(x=>`<div class="pgq">${erAv(x.n).outerHTML}<span><b>${esc(x.n)}</b><small>${esc(x.r.join(', '))}</small></span></div>`).join('')}${c?'':'<p class="prs">Personne n’est encore responsable de la communication.</p>'}</div>
 <p class="prs">Ils changent les cultes, l’adresse, la présentation et les photos. Le nom de l’église reste au ministre principal et à l’administrateur. L’équipe de communication et les membres lisent la page.</p>
 ${pgDon()?`<button class="n2btn nv" data-a="pgDonne">${c?'Proposer cette place à une autre personne':'Confier la page à une personne'}</button><p class="prs">Elle devient responsable de la communication dès qu’elle accepte. Pour lui retirer ce droit, retirez-lui sa place dans l’équipe.</p><button class="n2btn ol" data-a="mdGo" data-k="comm" data-t="equipe">Voir l’équipe de communication</button>`:'<p class="prs">C’est le ministre principal qui confie cette place.</p>'}`)}}
{const f=A.mdGo;A.mdGo=function(){if(ui.modal&&ui.modal.type==='pgQui'){ui.modal=null;modal()}return f.apply(this,arguments)}}
{const f=vCPage;vCPage=function(){const h=f.apply(this,arguments);if(!canEditPage()||ui.view.edit)return h;const n=pgQui().length;return h.replace(/(<a class="btn wa mini"[^>]*>Partager la page publique<\/a>)/,(m,a)=>a+`<button class="btn2 mini" data-a="pgQui">Qui peut modifier (${n})</button>`)}}
{const f=cpChurch;cpChurch=function(){return pgLn()+f.apply(this,arguments)}}
{const f=csCom;csCom=function(m){f.apply(this,arguments);const w=m.querySelector('.csg.cscom');if(w&&!w.parentElement.querySelector('.pgln'))w.insertAdjacentHTML('beforebegin',pgLn())}}
