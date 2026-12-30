/* ============ J'ÉCRIS, PUIS JE CHOISIS ============
   Une seule porte, « Écrire ». Le texte d'abord ; ensuite seulement : une note, ce que le Seigneur m'a montré, une prédication, un cours.
   Sans choix, cela reste une note de tous les jours. Une chose écrite n'existe qu'à un endroit : la changer de place la déplace, sans copie.
   L'application ne devine jamais ce que c'est. Elle propose seulement de relier un passage que la personne a écrit elle-même.
   n.so = 'pred' (la prédication de qui n'est pas ministre : elle reste dans ses notes à lui) ou 'cours'. Chez un ministre, « une prédication »
   devient une vraie prédication (S.sermons). Un dossier créé par qui n'est pas ministre porte w:'vie' : ceux de l'église d'exemple ne paraissent pas chez lui. */
const ECK=[['','une note'],['rv','ce que le Seigneur m’a montré'],['pred','une prédication'],['cours','un cours']];
const ecOk=()=>!isAsst()&&!FICHE&&!INSCR&&!cpageParam();
const ecVide=n=>!n.x&&!String(n.title||'').trim()&&!String(n.body||'').trim()&&!(n.imgs||[]).length;
const ecT=n=>(n.title||'').trim()||(n.body||'').trim().split('\n')[0].slice(0,70);
const ecNote=()=>(S.notes||[]).find(n=>n.id===(ui.view||{}).id);
/* Ouvrir une note, quel que soit le compte */
function ecVa(id,x){ui.modal=null;if(miMin()){bxRole();ui.tab='sermons';ui.view={type:'note',id,...x}}else ui.view={type:'mpNote',id,...x}}
A.ecrire=el=>{if(!ecOk())return;const d=(el&&el.dataset)||{},n={id:uid(),title:'',body:'',folder:d.f||'',imgs:[],sermonId:'',created:T(),updated:T(),w:'vie',vide:1};if(d.k)n.so=d.k;S.notes.push(n);ecVa(n.id,{ec:1});render();scrollTo(0,0);const e=document.querySelector('#main textarea[data-f$=":body"]');if(e)e.focus({preventScroll:true})};
A.ecFin=()=>{const n=ecNote();if(n&&ecVide(n)){const e=document.querySelector('#main textarea[data-f$=":body"]');if(e)e.focus();toast('Écrivez d’abord quelques mots');return}if(n)delete n.vide;save();A.back();toast('Gardé dans «\u00a0'+(n&&n.so==='pred'?'Mes prédications':n&&n.so==='cours'?'Mes cours':'Notes de tous les jours')+'\u00a0»')};
{const i=OU.findIndex(x=>x[0].test('mes notes'));if(i>=0)OU.splice(i,1)}
NAV.push('ecrire','nts','ntl');

/* ---------- Les passages écrits dans un texte ---------- */
function ecPass(t,deja){const L=[],D=(deja||[]).map(rvN).filter(Boolean).map(x=>x.label);for(const m of String(t||'').matchAll(/(?:\b[1-3]\s?)?[A-Za-zÀ-ÿ]{2,}(?:\s(?:des|de)\s[A-Za-zÀ-ÿ]+)?\.?\s?\d{1,3}\s?[:.,v]\s?\d{1,3}(?:\s?-\s?\d{1,3})?/g)){
 for(const q of [m[0],m[0].replace(/^\S+\s(?=\S+\s?\d)/,'')]){const r=rvN(q.replace(/\s+/g,' '));if(r&&r.z<900){if(!D.includes(r.label)&&!L.includes(r.label))L.push(r.label);break}}}return L.slice(0,6)}
const ecProp=(t,deja,at)=>{const L=ecPass(t,deja);return L.length?`<div class="ecpp"><p class="prs">${L.length>1?'Passages écrits':'Passage écrit'} dans votre texte :</p>${L.map(r=>`<button class="chip" ${at} data-k="${esc(r)}">Relier à ${esc(r)}</button>`).join('')}</div>`:''};
A.ecRef=el=>{const n=ecNote();if(!n)return;n.refs=[...new Set([...rvR(n),el.dataset.k])];rvRe();toast('Reliée à '+el.dataset.k)};
A.ecSref=el=>{const s=sermon(el.dataset.s);if(!s)return;s.refs=[...String(s.refs||'').split(';').map(x=>x.trim()).filter(Boolean),el.dataset.k].join('; ');rvRe();toast('Reliée à '+el.dataset.k)};
{const f=rvSer;rvSer=function(s){return ecProp([s.intro,s.dev,s.concl].join('\n'),rvRefs(s.refs).map(x=>x.label),`data-a="ecSref" data-s="${esc(s.id)}"`)+f(s)}}

/* ---------- Choisir ce que c'est ---------- */
const ecPeut=(n,k)=>k!=='rv'&&!(k==='pred'&&miMin())||!n.x&&!(k==='rv'&&(n.imgs||[]).length);
A.ecSo=el=>{const k=el.dataset.k,n=ecNote();if(!n||(n.so||'')===k&&!(k==='pred'&&miMin()))return;delete n.vide;
 if(!ecPeut(n,k)){toast(n.x?'Cette note est fermée à clé. Ouvrez-la d’abord pour la changer de place.':'Cette note contient des images : elle reste ici.');return}
 const v0={...ui.view},t0=ui.tab,re=()=>{ui.tab=t0;ui.view=v0},va=v=>{ui.view=v;save();render();scrollTo(0,0)};
 if(k==='rv'){if(ecVide(n)){S.notes=S.notes.filter(x=>x!==n);ui.view=null;A.rvNew();return}const v=rvPrend(n);va({type:'nzr',id:v.id});rvAnn('Rangée dans « '+RVN+' »',()=>{const x=S.revel.find(y=>y.id===v.id);if(x)n.body=n.title&&x.text.startsWith(n.title+'\n\n')?x.text.slice(n.title.length+2):n.title&&x.text===n.title?'':x.text;S.revel=S.revel.filter(y=>y.id!==v.id);S.notes.push(n);re()});return}
 if(k==='pred'&&miMin()){const I=new Set(S.sermons.map(s=>s.id));A.newSermon({dataset:{}});const s=S.sermons.find(x=>!I.has(x.id));if(!s)return;const t=(n.title||'').trim(),l=(n.body||'').trim().split('\n')[0];s.title=t||(l.length<61?l:'');s.dev=t||l.length>60?n.body:n.body.trim().slice(l.length).trim();s.imgs=[...(n.imgs||[])];s.refs=rvR(n).join('; ');S.notes=S.notes.filter(x=>x!==n);const P=JSON.stringify(s);va({...ui.view});
  rvAnn('Rangée dans « Mes prédications »',()=>{const x=S.sermons.find(y=>y.id===s.id);if(x&&JSON.stringify(x)!==P){toast('Vous l’avez déjà modifiée : elle reste dans vos prédications.');return}S.sermons=S.sermons.filter(y=>y.id!==s.id);S.notes.push(n);re()});return}
 const av=n.so||'';if(k)n.so=k;else delete n.so;rvRe();rvAnn(k==='pred'?'Rangée dans « Mes prédications »':k==='cours'?'Rangée dans « Mes cours »':'Rangée dans vos notes de tous les jours',()=>{const x=S.notes.find(y=>y.id===n.id);if(x){if(av)x.so=av;else delete x.so}})};
/* Une parole reçue rangée là par erreur revient dans les notes */
A.ecNo=el=>{const v=S.revel.find(x=>x.id===el.dataset.id);if(!v||v.x)return;const n={id:uid(),title:'',body:v.text,folder:'',imgs:[],sermonId:'',created:v.date,updated:T(),w:'vie'};if(rvR(v).length)n.refs=rvR(v);S.revel=S.revel.filter(x=>x!==v);S.notes.push(n);ecVa(n.id);save();render();scrollTo(0,0);rvAnn('Remise dans vos notes',()=>{S.notes=S.notes.filter(x=>x.id!==n.id);S.revel.push(v);ui.view={type:'nzr',id:v.id}})};
{const f=vNzr;vNzr=function(v){const h=f(v),k='<div class="row2"><button class="danger" data-a="nzDel"',i=h.indexOf(k);return i<0||v.x||(ui.view||{}).neuf?h:h.slice(0,i)+`<button class="n2btn ol rv2" data-a="ecNo" data-id="${esc(v.id)}">Ce n’est qu’une note : la remettre dans mes notes</button>`+h.slice(i)}}

/* ---------- La feuille : le texte, ce que c'est, puis le reste replié ---------- */
const ecPg=n=>n.so==='pred'?'Mes prédications':n.so==='cours'?'Mes cours':'Mes notes';
{const f=vNote;vNote=function(n){const h=f.apply(this,arguments);if(isAsst())return h;if(miMin())dsTitle(n.folder?fpath(n.folder).map(f=>f.name).join(' › '):ecPg(n),(document.querySelector('#top h1')||{}).textContent||'Nouvelle note','');const d=document.createElement('div');d.innerHTML=h;const t=d.querySelector('textarea[data-f$=":body"],textarea[data-nz$=":b"]'),a=t&&t.closest('section');if(!a||a.parentElement!==d)return h;
 if((ui.view||{}).ec)a.classList.add('ecfe');t.placeholder='Écrivez…';const ti=d.querySelector('#n_title');if(ti)ti.placeholder='Titre (facultatif)';
 const lie=n.sermonId&&sermon(n.sermonId),k=n.so||'',R=rvR(n),mm=miMin(),pas=k==='pred'||R.length;
 d.querySelectorAll('[data-a=rvRg]').forEach(b=>b.closest('section').remove());d.querySelectorAll('[data-a=rvNx]').forEach(b=>{const s=b.closest('section');if(s)s.remove()});
 const dos=[...d.children].find(s=>s.querySelector&&s.querySelector('select[data-f$=":folder"]'));if(dos&&!mm)dos.remove();
 const del=[...d.children].find(s=>s.querySelector&&s.querySelector('[data-a=delNote]')),reste=[...d.children].filter(s=>s!==a&&s!==del);
 const c=n.bx||lie?'':`<section class="card" data-keep="2" data-noclip="1"><h2>C’est…</h2><div class="rvcs ecks" role="group" aria-label="C’est">${ECK.map(([x,l])=>`<button class="chip ${k===x?'on':''}" data-a="ecSo" data-k="${x}" aria-pressed="${k===x}">${l}</button>`).join('')}</div><p class="prs">${k==='pred'?'Votre préparation est visible de vous seul. Elle ne paraît pas dans l’église.':k==='cours'?'Ce que vous notez en suivant un cours.':'Vous pouvez choisir plus tard. Sans choix, cela reste une note.'}</p>${mm&&k==='pred'?'<button class="btn2" data-a="ecSo" data-k="pred">Ouvrir avec titre, date et plan</button>':''}${!mm?`<label class="f">Dossier</label><select data-f="note:${esc(n.id)}:folder">${fopts(n.folder).replace('Toutes les notes (racine)','Aucun dossier')}</select>`:''}</section>`;
 const p=pas?`<section class="card rvw" data-keep="2" data-noclip="1"><h2>${R.length>1?'Passages':'Passage'}</h2>${R.length?`<div class="rvps">${R.map((r,i)=>`<span class="rvp"><button data-a="goVerse" data-k="${esc(r)}" data-v="${esc(r)}">${esc(r)}</button><button class="x" data-a="rvNx" data-id="${esc(n.id)}" data-i="${i}" aria-label="Retirer ${esc(r)}">✕</button></span>`).join('')}</div>`:''}<div id="ecPr">${ecProp((n.title||'')+'\n'+(n.body||''),R,'data-a="ecRef"')}</div><label class="f" for="rvAd">${R.length?'Un autre passage':'Relier à un passage'}</label><input id="rvAd" autocomplete="off" enterkeyhint="done" value="${esc(ui.rvA||'')}" placeholder="jean 10 3"><div id="rvPv">${rvVoir(ui.rvA)}</div>${(()=>{const K=R.map(rvN).filter(Boolean),V=K.length?rvL().filter(v=>rvTouche(v,K)):[];return V.length?`<h3 class="rvg">J’ai déjà noté sur ${K.length>1?'ces passages':'ce passage'}</h3>${V.map(v=>revItem(v)).join('')}`:''})()}</section>`:'';
 const vu=s=>s.matches('.bxo')||s.querySelector('.bxo,#cfPorte,[data-a=nzOte]');
 const o=a.outerHTML+c+reste.filter(vu).map(s=>s.outerHTML).join('')+((ui.view||{}).ec?'<button class="n2btn nv prgo" data-a="ecFin">Terminé</button>':'')+p+(reste.some(s=>!vu(s))?`<details class="ecpl"${ui.ecPl?' open':''}><summary>${mm?'Dossier, clé et rangement':'Fermer à clé'}</summary>${reste.filter(s=>!vu(s)).map(s=>s.outerHTML).join('')}</details>`:'')+(del&&!((ui.view||{}).ec&&n.vide)?del.outerHTML:'');return o}}
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('.ecpl'))ui.ecPl=e.target.open},true);
{const f=rvIci;rvIci=()=>f()||(/^(note|mpNote)$/.test((ui.view||{}).type)?ecNote():undefined)}
document.addEventListener('input',e=>{const x=document.getElementById('ecPr'),n=x&&e.target.matches('textarea[data-f$=":body"]')&&ecNote();if(n)x.innerHTML=ecProp((n.title||'')+'\n'+(n.body||''),rvR(n),'data-a="ecRef"')});

/* ---------- Jamais de longue liste ----------
   Dix au plus sur une page, et l'on tourne la page : la liste a une fin, elle ne s'allonge pas sous le doigt.
   Pour choisir ce qu'on veut voir : un mot, ou des boîtes fermées (année et mois, livre de la Bible, thème, série). */
const ECN=10;
function ecTour(L,k,f){const n=Math.ceil(L.length/ECN)||1,W=ui.ecT&&ui.ecT.k===k?ui.ecT.n:0,i=Math.min(Math.max(0,W),n-1);
 return L.slice(i*ECN,i*ECN+ECN).map(f).join('')+(n>1?`<div class="ectr" role="group" aria-label="Pages"><button data-a="ecTo" data-k="${esc(k)}" data-n="${i-1}"${i?'':' disabled'}>← Avant</button><span>${i+1} sur ${n}</span><button data-a="ecTo" data-k="${esc(k)}" data-n="${i+1}"${i<n-1?'':' disabled'}>Après →</button></div>`:'')}
A.ecTo=el=>{ui.ecT={k:el.dataset.k,n:+el.dataset.n};render();const e=document.querySelector('#main .ecls');if(e){const y=e.getBoundingClientRect().top+scrollY-90;if(scrollY>y)scrollTo(0,Math.max(0,y))}};
const ecMo=d=>{const [y,m]=String(d||'').split('-');return y&&m?new Date(+y,+m-1,1).toLocaleDateString('fr-FR',{month:'long'}).replace(/^./,c=>c.toUpperCase()):'Sans date'};
/* Une prédication, qu'elle soit une vraie feuille de ministre ou la note de celui qui prépare */
const ecPr=q=>[...(miMin()?miSer().filter(s=>!s.dp):[]).map(s=>({s,id:s.id,t:s.title||'Sans titre',d:s.date||'',R:rvRefs(s.refs),th:s.tags||[],se:s.serie||'',ok:!!s.preached,x:[s.title,s.serie,(s.tags||[]).join(' '),s.refs,s.occasion,s.lieu,s.intro,s.dev,s.concl].join(' ')})),
 ...ecP().filter(n=>q||n.so==='pred').map(n=>({n,id:n.id,t:n.x?'Fermé à clé':ecT(n)||'Sans titre',d:n.updated||'',R:rvR(n).map(rvN).filter(Boolean),th:[],se:'',ok:false,x:n.x?'':[n.title,n.body,...rvR(n)].join(' ')}))].sort((a,b)=>b.d.localeCompare(a.d));
const ecPi=o=>o.s?`<button class="rvi" data-a="openSermon" data-id="${esc(o.id)}"><b>${esc(o.t)}</b><small>${esc([(o.ok?'prêchée le ':'pour le ')+fmtL(o.d)+(o.d.slice(0,4)===T().slice(0,4)?'':' '+o.d.slice(0,4)),o.R.map(r=>r.label).slice(0,2).join(' ; ')].filter(Boolean).join(' · '))}</small></button>`:rvNi(o.n);
const ECR=[['d','Date'],['l','Livre'],['t','Thème'],['s','Série']];
/* Les boîtes d'un rangement : [clé, nom, prédications] */
function ecBo(L,k,B){const M=new Map(),put=(c,n,o)=>{if(!M.has(c))M.set(c,[c,n,[]]);const g=M.get(c)[2];if(!g.includes(o))g.push(o)};
 L.forEach(o=>{if(k==='d'){const y=o.d.slice(0,4);B?put(o.d.slice(0,7),ecMo(o.d),o):put(y,y||'Sans date',o)}
  else if(k==='l')o.R.length?o.R.forEach(r=>put(r.b,r.b,o)):put('-','Sans passage',o);
  else if(k==='t')o.th.length?o.th.forEach(x=>put(norm(x),x.replace(/^./,c=>c.toUpperCase()),o)):put('-','Sans thème',o);
  else o.se?put(norm(o.se),o.se,o):put('-','Hors série',o)});
 const bk=x=>{const i=BOOKS.findIndex(b=>b[0]===x);return i<0?999:i},G=[...M.values()];
 return k==='d'?G.sort((a,b)=>b[0].localeCompare(a[0])):G.sort((a,b)=>(a[0]==='-')-(b[0]==='-')||(k==='l'?bk(a[0])-bk(b[0]):a[1].localeCompare(b[1],'fr')))}
function ecPreds(){const q=(ui.q.pr||'').trim(),T0=ecPr(q),e=ui.prE||'',W=q.split(/\s+/).filter(Boolean).map(norm),a=T(),L=T0.filter(o=>(!e||(e==='ok')===o.ok)&&W.every(w=>norm(o.x).includes(w)));
 if(!q&&T0.length<=5)return `<div class="ecls rvls">${T0.map(ecPi).join('')||'<div class="bbvi"><b>Rien pour l’instant.</b><p>Un titre, un passage : le reste viendra dans la semaine.</p></div>'}</div>`;
 const D=ECR.filter(([k])=>k==='d'||(k==='l'?T0.some(o=>o.R.length):k==='t'?T0.some(o=>o.th.length):T0.some(o=>o.se))),k=ui.prR=D.some(x=>x[0]===ui.prR)?ui.prR:'d',B=ui.prB&&ui.prB.k===k?ui.prB.p:[];
 let h=`<label class="n2find bbfi">${N2(BBI.loup,20)}<input type="search" data-q="pr" enterkeyhint="search" autocomplete="off" value="${esc(ui.q.pr||'')}" placeholder="Un titre, un passage, un mot" aria-label="Chercher dans mes prédications"></label>`;
 const fil=T0.some(o=>o.ok)&&T0.some(o=>!o.ok)?`<div class="rvcs" role="group" aria-label="Lesquelles">${[['prep','En préparation'],['ok','Déjà prêchées']].map(([x,l])=>`<button class="chip ${e===x?'on':''}" data-a="prE" data-k="${x}" aria-pressed="${e===x}">${l}</button>`).join('')}</div>`:'';
 if(q)return h+fil+`<div class="ecls rvls">${L.length?ecTour(L,'q'+q+e,ecPi):'<div class="bbvi"><p>Rien avec ces mots. Essayez un autre mot, plus court.</p></div>'}</div>`;
 if(!B.length&&!e){const N=T0.filter(o=>o.s&&!o.ok&&o.d>=a).pop(),P=T0.filter(o=>!(o.s&&!o.ok&&o.d>=a)).slice(0,3);h+=`${N?`<h3 class="rvg">La prochaine</h3>${ecPi(N)}`:''}<h3 class="rvg">Les dernières</h3>${P.map(ecPi).join('')}`}
 h+=`<h3 class="rvg">Choisir ce que je veux voir</h3>${fil}<div class="bbsg" role="group" aria-label="Ranger par">${D.map(([x,l])=>`<button class="${x===k?'on':''}" data-a="prR" data-k="${x}" aria-pressed="${x===k}">${l}</button>`).join('')}</div>`;
 let G=ecBo(L,k,0),nom='';for(const c of B){const g=G.find(x=>x[0]===c);if(!g)break;nom+=(nom?' › ':'')+g[1];G=k==='d'&&c.length===4&&g[2].length>ECN?ecBo(g[2],k,1):[g]}
 if(!L.length)return h+'<div class="ecls"><p class="prs">Aucune ici.</p></div>';
 const seul=B.length&&G.length===1&&(G[0][0]===B[B.length-1]);
 return h+`<div class="ecls">${B.length?`<button class="ecrt" data-a="prB" data-n="${B.length-1}">← ${esc(nom)}</button>`:''}${seul?`<div class="rvls">${ecTour(G[0][2],k+B.join()+e,ecPi)}</div>`:`<div class="bbls">${ecTour(G,'b'+k+B.join()+e,g=>bbLn(`data-a="prB" data-k="${esc(g[0])}"`,g[1],g[2].length>1?g[2].length+' prédications':g[2][0].t,k==='d'?ERI.cal:k==='l'?BBI.livre||CSI.book||ERI.pen:k==='t'?ERI.sun:ERI.box,k==='d'?'b':k==='l'?'y':'v')).replace(/<div class="ectr"/,'</div><div class="ectr"')}</div>`}</div>`}
A.prR=el=>{ui.prR=el.dataset.k;ui.prB=null;const y=scrollY;render();scrollTo(0,y)};
A.prE=el=>{ui.prE=ui.prE===el.dataset.k?'':el.dataset.k;ui.prB=null;const y=scrollY;render();scrollTo(0,y)};
A.prB=el=>{const k=ecPr().length&&ui.prR||'d',p=ui.prB&&ui.prB.k===k?ui.prB.p:[];ui.prB={k,p:el.dataset.k!==undefined?[...p,el.dataset.k]:p.slice(0,+el.dataset.n)};const y=scrollY;render();const e=document.querySelector('#main .ecls');scrollTo(0,e?Math.min(y,Math.max(0,e.getBoundingClientRect().top+scrollY-90)):y)};
{const f=vSermons;vSermons=function(){if(!miMin()||ui.role!=='pasteur'||ui.stab!=='sermons')return f.apply(this,arguments);header('Prédications','','',segS());
 return `<div class="rvw"><button class="n2btn nv prgo" data-a="newSermon">Préparer une prédication</button>${ecPreds()}<div class="bbls ecbas">${bbLn('data-a="stab" data-k="partage"','Mes prédications partagées','le résumé envoyé, et les réponses',ERI.msg,'r')}${bbLn('data-a="stab" data-k="eglise"','Prédications de l’église','réécouter, relire',ERI.home,'b')}</div></div>`}}

/* ---------- Notes : quatre rangements déjà faits, puis mes dossiers ---------- */
const ecL=()=>(isAsst()?[]:miMin()?S.notes||[]:mpN()).filter(n=>!n.vide).slice().sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
const ecJ=()=>ecL().filter(n=>!n.bx&&!rvPre(n)&&n.so!=='cours'),ecP=()=>ecL().filter(rvPre),ecC=()=>ecL().filter(n=>n.so==='cours');
const ecF=p=>(S.folders||[]).filter(f=>(f.parent||'')===p&&(miMin()||f.w==='vie'||f.bx)).sort(byName);
/* Ce que j'ai noté dans les leçons : la même note que dans le cours, jamais une copie.
   Le titre du cours et de la leçon est gardé avec ma note : si l'église retire le cours, ce que j'ai écrit reste lisible. */
{const f=A.crL;A.crL=function(el){const r=f.apply(this,arguments),d=el.dataset;if(!d.rl&&!d.br){const c=crGet({id:d.id}),l=c&&c.L.find(x=>x.i===d.l);if(l){const V=crVw(d.id);V.t=c.t;if(!crPub().some(x=>x.id===d.id))V.ext=1;(V.lt||(V.lt={}))[d.l]=l.t;save()}}return r}}
const ecSu=()=>!crReal()||crD.on===1;
const ecLe=()=>Object.entries(S.crsV||{}).flatMap(([id,V])=>{const N=Object.keys(V.n||{}).filter(l=>String(V.n[l]||'').trim());if(!N.length)return [];const c=crGet({id})||crBr().find(x=>x.id===id),L=c?c.L||[]:[],o=x=>{const i=L.findIndex(l=>l.i===x);return i<0?99:i};
 return N.sort((a,b)=>o(a)-o(b)).map(x=>{const l=L.find(y=>y.i===x);return {c:c||{id,t:V.t||'Un cours'},l:l||{i:x,t:(V.lt||{})[x]||'Une leçon'},t:V.n[x],at:V.at||0,x:!l&&ecSu()&&!V.ext}})}).sort((a,b)=>b.at-a.at);
/* Une note dont le cours n'est plus là devient une note de cours ordinaire */
A.ecLx=el=>{const {id,l}=el.dataset,V=(S.crsV||{})[id],o=ecLe().find(x=>x.c.id===id&&x.l.i===l);if(!o)return;const n={id:uid(),title:[o.c.t,o.l.t].filter(Boolean).join(' · ').slice(0,120),body:o.t,folder:'',imgs:[],sermonId:'',created:T(),updated:T(),w:'vie',so:'cours'};delete V.n[l];S.notes.push(n);ecVa(n.id);save();render();scrollTo(0,0);toast('Le cours n’est plus là. Votre note reste ici.')};NAV.push('ecLx');
const ecLc=()=>{const M=new Map();ecLe().forEach(o=>{if(!M.has(o.c.id))M.set(o.c.id,[o.c,[]]);M.get(o.c.id)[1].push(o)});return [...M.values()]};
const ecDe=(n,v)=>n?n.x?'Fermé à clé':bbCourt(ecT(n)||'Sans titre',46):v;
function vNts(){dsTitle(miMin()?'Écrire et retrouver':'Mon parcours','Mes notes','');const q=(ui.q.nt||'').trim(),R=rvL(),W=q.split(/\s+/).filter(Boolean).map(norm),ok=t=>W.every(w=>norm(t).includes(w)),J=ecJ(),P=ecP(),C=ecC(),Le=ecLe(),mm=miMin(),s0=mm?miSer()[0]:null;
 let h=`<div class="cuw prw rvw"><button class="n2btn nv prgo" data-a="ecrire">Écrire</button><label class="n2find bbfi">${N2(BBI.loup,20)}<input type="search" data-q="nt" enterkeyhint="search" autocomplete="off" value="${esc(ui.q.nt||'')}" placeholder="Chercher un mot" aria-label="Chercher dans mes notes"></label>`;
 if(q){const G=(t,L)=>L.length?`<h3 class="rvg">${t}</h3>${L.slice(0,5).join('')}${L.length>5?`<p class="prs">Et ${L.length-5} de plus : ajoutez un mot pour préciser.</p>`:''}`:'',N=ecL().filter(n=>!n.x&&ok([n.title,n.body,...rvR(n)].join(' '))),S1=mm?miSer().filter(s=>ok([s.title,s.refs,s.intro,s.dev,s.concl].join(' '))):[];
  const x=G(RVN,R.filter(v=>!rvClos(v)&&rvQui(v,q)).map(v=>revItem(v)))+G('Mes prédications',[...S1.map(rvMs),...N.filter(rvPre).map(n=>rvNi(n))])+G('Mes cours',[...N.filter(n=>n.so==='cours').map(n=>rvNi(n)),...Le.filter(o=>ok(o.t+' '+o.l.t+' '+o.c.t)).map(ecLeB)])+G('Notes de tous les jours',N.filter(n=>!rvPre(n)&&n.so!=='cours').map(n=>rvNi(n)));
  return h+`<div class="rvls">${x||'<div class="bbvi"><p>Rien avec ces mots. Essayez un autre mot, plus court.</p></div>'}</div></div>`}
 h+=`<h3 class="rvg">Déjà rangé pour moi</h3><div class="bbls">${bbLn('data-a="ntl" data-k="jour"','Notes de tous les jours',ecDe(J[0],'courses, choses à faire, pensées'),ERI.pen,'y')}${bbLn('data-a="rvs"',RVN,R[0]?rvClos(R[0])?'Fermé à clé':bbCourt(rvTx(R[0]),46):'une parole, une pensée reçue',CSI.star,'v')}${bbLn('data-a="ntl" data-k="pred"','Mes prédications',mm?s0?s0.title||'Sans titre':ecDe(P[0],'préparer un message'):ecDe(P[0],'préparer un message, pour moi seul'),ERI.pray,'r')}${bbLn('data-a="ntl" data-k="cours"','Mes cours',C[0]?ecDe(C[0]):Le[0]?Le[0].c.t:'ce que je note en suivant un cours',ERI.sun,'b')}</div>`;
 const F=ecF('');return h+`<h3 class="rvg">Mes dossiers à moi</h3>${F.length?`<div class="bbls">${F.map(ecFo).join('')}</div>`:''}<button class="n2btn ol rv2" data-a="newFolder">Nouveau dossier</button><p class="prs">Visibles de vous seul.</p></div>`}
const ecFo=f=>{const L=ecL().filter(n=>fdesc(f.id).includes(n.folder));return bbLn(`data-a="ntl" data-k="dos" data-f="${esc(f.id)}"`,f.name,ecDe(L[0],'vide'),ERI.box,'y')};
const ecLeB=o=>`<button class="rvi" data-a="${o.x?'ecLx':'crL'}" data-id="${esc(o.c.id)}" data-l="${esc(o.l.i)}"><span class="rvt">${esc(bbCourt(o.t,200))}</span><small>${esc('leçon « '+(o.l.t||'Sans titre')+' » · '+(o.c.t||''))}</small></button>`;
function vNtl(w){const k=w.k,V=(t,s)=>`<div class="bbvi"><b>${t}</b><p>${s}</p></div>`,mm=miMin();
 if(k==='dos'){const f=(S.folders||[]).find(x=>x.id===w.f&&(mm||x.w==='vie'||x.bx));if(!f)return '';dsTitle('Mes notes',f.name,fpath(f.id).slice(0,-1).map(x=>x.name).join(' › '));const s=ecF(f.id),L=ecL().filter(n=>n.folder===f.id);
  return `<div class="cuw prw rvw"><button class="n2btn nv prgo" data-a="ecrire" data-f="${esc(f.id)}">Écrire ici</button>${s.length?`<div class="bbls">${s.map(ecFo).join('')}</div>`:''}<div class="rvls">${ecTour(L,'dos'+f.id,n=>rvNi(n))||(s.length?'':V('Ce dossier est vide.','Écrivez ici, ou choisissez ce dossier dans une note.'))}</div><div class="row2"><button class="btn2" data-a="newFolder">Nouveau dossier ici</button><button class="btn3" data-a="editFolder" data-id="${esc(f.id)}">Modifier</button></div></div>`}
 if(k==='pred'){dsTitle('Mes notes','Mes prédications','');const P=mm&&!(ui.q.pr||'').trim()&&!ui.prE&&!(ui.prB&&ui.prB.p.length)?ecP().filter(n=>n.so!=='pred'):[];
  return `<div class="cuw prw rvw"><button class="n2btn nv prgo" ${mm?'data-a="newSermon"':'data-a="ecrire" data-k="pred"'}>Préparer une prédication</button>${mm?'':'<p class="prs">Pour une méditation, un partage, un message que l’on vous a confié. Visible de vous seul : rien ne paraît dans l’église.</p>'}${ecPreds()}${P.length?`<h3 class="rvg">Notes pour une prédication</h3><div class="rvls">${ecTour(P,'pre',n=>rvNi(n))}</div>`:''}</div>`}
 if(k==='cours'){const C=ecC(),G=ecLc(),Su=[...crMoi(),...crPub(),...Object.values(suiD.C).filter(c=>dirReal()||suiOn(c.ch))].filter((c,i,A)=>crVu(c)&&A.findIndex(x=>x.id===c.id)===i).sort((a,b)=>crV(b.id).at-crV(a.id).at),un=w.f&&G.find(g=>g[0].id===w.f);
  /* Un cours : mes notes, leçon après leçon */
  if(w.f){dsTitle('Mes cours',un?un[0].t:'Un cours','');const pb=crGet({id:w.f});return `<div class="cuw prw rvw">${pb?`<button class="n2btn nv prgo" data-a="crP" data-id="${esc(w.f)}">Ouvrir le cours</button>`:''}<div class="ecls rvls">${un?ecTour(un[1],'c'+w.f,ecLeB):V('Aucune note sur ce cours.','Ce que vous écrivez dans une leçon paraît ici.')}</div></div>`}
  dsTitle('Mes notes','Mes cours','');
  return `<div class="cuw prw rvw"><button class="n2btn nv prgo" data-a="ecrire" data-k="cours">Écrire</button>${Su.length?`<h3 class="rvg">Je suis ces cours</h3><div class="bbls">${Su.slice(0,3).map(c=>bbLn(`data-a="crP" data-id="${esc(c.id)}"`,c.t||'Sans titre',crEt(c),ERI.sun,'b')).join('')}</div>`:''}
  ${G.length?`<h3 class="rvg">Mes notes, cours par cours</h3><div class="bbls">${G.slice(0,ECN).map(([c,L])=>bbLn(`data-a="ntl" data-k="cours" data-f="${esc(c.id)}"`,c.t||'Un cours',bbCourt(L[0].t,46),ERI.pen,'y')).join('')}</div>`:''}
  ${C.length?`<h3 class="rvg">${G.length?'Mes autres notes de cours':'Mes notes de cours'}</h3><div class="ecls rvls">${ecTour(C,'cours',n=>rvNi(n))}</div>`:''}
  ${C.length||G.length||Su.length?'':V('Rien pour l’instant.','Suivez un cours de l’église : votre note de chaque leçon paraît ici toute seule. Vous pouvez aussi écrire pour une formation suivie ailleurs.')}
  <div class="bbls ecbas">${bbLn('data-a="crs"','Les cours de l’église','choisir, écouter, reprendre',ERI.home,'b')}</div></div>`}
 dsTitle('Mes notes','Notes de tous les jours','');const J=ecJ();return `<div class="cuw prw rvw"><button class="n2btn nv prgo" data-a="ecrire">Écrire une note</button><div class="rvls">${ecTour(J,'jour',n=>rvNi(n))||V('Rien pour l’instant.','Une liste de courses, une chose à faire, une pensée.')}</div></div>`}
A.nts=()=>{if(isAsst())return;ui.modal=null;ui.q.nt='';ui.ecT=null;ui.folder='';ui.view={type:'nts'};render();scrollTo(0,0)};
A.ntl=el=>{if(isAsst())return;ui.modal=null;ui.ecT=null;ui.q.pr='';ui.prB=null;if(el.dataset.k==='cours')crPull();ui.view={type:'ntl',k:el.dataset.k,f:el.dataset.f||''};ui.folder=el.dataset.k==='dos'?el.dataset.f||'':'';render();scrollTo(0,0)};
/* Un ministre n'a pas deux listes : « Toutes » mène à la même page ; « Ministère », « Ma vie » et « À ranger » gardent leur tri */
{const f=vNotes;vNotes=function(){if(!miMin()||isAsst()||ui.nw)return f.apply(this,arguments);return ui.folder&&vNtl({k:'dos',f:ui.folder})||vNts()}}
{const f=A.miVa;A.miVa=function(){ui.folder='';return f.apply(this,arguments)}}
/* « Toutes ces notes », depuis un budget, un service, un voyage : leur dossier, pour chacun */
A.bxTout=el=>{if(miMin())bxRole();const id=bxDos(el.dataset.k,el.dataset.r||'');save();A.ntl({dataset:{k:'dos',f:id}})};
A.mpNotes=A.nts;NAV.push('mpNotes');MPV.mpNotes=()=>!isAsst()&&vNts();
/* Les dossiers de chacun : chez qui n'est pas ministre, ceux de l'église d'exemple ne paraissent pas */
{const f=fopts;fopts=function(){if(miMin()||isAsst())return f.apply(this,arguments);const a=S.folders;S.folders=(a||[]).filter(x=>x.w==='vie'||x.bx);try{return f.apply(this,arguments)}finally{S.folders=a}}}
{const f=A.newFolder;A.newFolder=function(){if(ui.view&&ui.view.type==='nts')ui.folder='';if(!S.folders)S.folders=[];return f.apply(this,arguments)}}
{const f=A.saveFolder;A.saveFolder=function(){const I=new Set((S.folders||[]).map(x=>x.id)),r=f.apply(this,arguments),n=(S.folders||[]).find(x=>!I.has(x.id));if(n){if(!miMin())n.w='vie';if(ui.view&&/^nt[sl]$/.test(ui.view.type)){pushNav();ui.view={type:'ntl',k:'dos',f:n.id};render();scrollTo(0,0)}save()}return r}}
{const f=render0;render0=function(){const w=ui.view;
 if(S&&S.notes&&S.notes.some(n=>n.vide&&n.id!==(w||{}).id)){S.notes=S.notes.filter(n=>{if(!n.vide||n.id===(w||{}).id)return true;if(ecVide(n))return false;delete n.vide;return true});save()}
 const g=w&&{nts:vNts,ntl:vNtl}[w.type];if(!g||isAsst())return f.apply(this,arguments);tabs();const h=g(w);if(h){document.getElementById('main').innerHTML=h;modal();hydrate();postRender();return}ui.view=w.type==='ntl'?{type:'nts'}:null;return render0()}}

/* ---------- La porte : Accueil, colonne de l'ordinateur, recherche ---------- */
const ecBt=()=>`<div class="ecrw"><button class="ecbt" data-a="ecrire"><i>${N2(ERI.pen,24)}</i><b>Écrire</b></button><button class="ecbt b" data-a="nts"><i>${N2(ERI.box,24)}</i><b>Mes notes</b></button></div>`;
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(ui.view||ui.tab!=='jour'||ui.inEsp||innerWidth>=1000||!ecOk()||document.querySelector('.ecrw'))return;const j=document.querySelector('#dsJr.n2j');if(!j)return;j.insertAdjacentHTML('afterbegin',ecBt());ahPut();const g=j.querySelector('.ahrg');if(g)j.append(g)}catch(e){console.warn('écrire',e)}}}
{const f=dskNav;dskNav=function(){f.apply(this,arguments);if(!ecOk())return;const l=document.querySelector('nav.tabs .dsk .lpdk');if(l&&!document.querySelector('.ecdk'))l.insertAdjacentHTML('beforebegin',`<button class="ecdk" data-a="ecrire">${N2(ERI.pen,20)}<span>Écrire</span></button><button class="ecdk" data-a="nts">${N2(ERI.box,20)}<span>Mes notes</span></button>`)}}
{const f=srchMods;srchMods=function(){const L=f.apply(this,arguments);if(!isAsst())L.unshift(['Mes notes','note dossier ranger courses liste pensee ecrire cours','nts','',1],['Écrire','note predication preche sermon meditation partage revelation','ecrire','',1],...(miMin()?[]:[['Préparer une prédication','sermon preche message meditation partage exhortation parole','ntl','pred',1]]));return L}}

/* Dans un cours, mes notes sont à un geste */
{const f=vCourP;vCourP=function(){const h=f.apply(this,arguments),v=ui.view;if(v.rl||v.br||!ecOk())return h;const n=ecLc().find(g=>g[0].id===v.id),k='<div class="dpst crst">',i=h.indexOf(k);return !n||i<0?h:h.slice(0,i)+`<button class="n2btn ol rv2" data-a="ntl" data-k="cours" data-f="${esc(v.id)}">Mes notes de ce cours</button>`+h.slice(i)}}
