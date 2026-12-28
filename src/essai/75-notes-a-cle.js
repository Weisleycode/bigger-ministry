/* ---------- Une note ou une révélation fermée à clé ----------
   La personne choisit, note par note. Même clé et même code que les notes confidentielles (43-code-des-notes.js) :
   x = le contenu chiffré, k = la clé qui l'a fermé ; title, body et text restent vides dans l'espace.
   Restent lisibles : la date, le dossier, le passage, le sermon lié et les images. */
const nzTous=()=>[...(S.notes||[]).map(o=>[o,'note']),...(S.revel||[]).map(o=>[o,'revel'])];
const nzTrouve=id=>nzTous().find(([o])=>o.id===id)||[];
let nzVif=new Map(),nzAtt=new Map();
{const f=cfRange;cfRange=function(){nzVif=new Map();return f.apply(this,arguments)}}
/* Le contenu en clair : undefined s'il faut attendre ou ouvrir, null s'il est abîmé */
function nzLit(o){if(!cfOuverte())return undefined;if(nzVif.has(o.id))return nzVif.get(o.id);const t=cfClair.get(o.x);if(t===undefined){if(cfO.has(o.k))cfLis([o]);return undefined}try{return t===null?null:JSON.parse(t)}catch(e){return null}}
const nzPorte=()=>!cfOuverte()||['papier','changer'].includes(ui.cfm);
const nzSync=async()=>{save();if(cfNet())try{await cloudPush()}catch(e){}};
async function nzMet(o,type,d,cle){const z=await cfFerme(cle.key,cfTe(JSON.stringify(d)),cle.k);if(cfO.has(cle.k))cfClair.set(z,JSON.stringify(d));o.x=z;o.k=cle.k;if(type==='note'){o.title='';o.body=''}else o.text=''}
const nzCle=()=>{const c=cfC(),v=c&&cfO.get(c.cur);return v?{key:v.key,k:c.cur}:null};
async function nzFerme(id){const c=nzCle();if(!c)return false;for(let i=0;i<5;i++){const [o,ty]=nzTrouve(id);if(!o||o.x)return !!o;const d=ty==='note'?{t:o.title||'',b:o.body||''}:{b:o.text||''},z=JSON.stringify(d),x=await cfFerme(c.key,cfTe(z),c.k);
  /* Des mots écrits pendant ce temps : on recommence avec eux */
  const [p]=nzTrouve(id);if(!p||p.x)return !!p;if(ty==='note'?(p.title||'')!==d.t||(p.body||'')!==d.b:(p.text||'')!==d.b)continue;if(cfO.has(c.k))cfClair.set(x,z);p.x=x;p.k=c.k;if(ty==='note'){p.title='';p.body=''}else p.text='';await nzSync();return true}return false}
/* À l'ouverture de la clé : fermer la note qui attendait, et refermer ce qu'un autre appareil aurait écrit en clair dans une note fermée */
{const f=cfMigre;cfMigre=async function(){await f.apply(this,arguments);const c=nzCle();if(!c)return;if(ui.nzw){const id=ui.nzw;ui.nzw='';if(await nzFerme(id))toast('Fermée à clé')}
 let n=0;for(const [o,ty] of nzTous()){const t=ty==='note'?o.title||'':'',b=(ty==='note'?o.body:o.text)||'';if(!o.x||!t&&!b||!cfO.has(o.k))continue;let d;try{d=JSON.parse(new TextDecoder().decode(await cfOuvre(cfO.get(o.k).key,o.x,o.k)))}catch(e){continue}await nzMet(o,ty,{...d,...(ty==='note'?{t:t||d.t}:{}),b:b&&d.b&&!b.includes(d.b)?d.b+'\n\n'+b:b||d.b},c);n++}if(n)await nzSync()}}
/* Écrire dans une note fermée : chiffré à mesure, jamais posé en clair. La clé est retenue au moment de la frappe, pour ne rien perdre si l'on verrouille aussitôt */
function nzEcrit(id,ch,v){const [o,ty]=nzTrouve(id),c=nzCle();if(!o||!o.x||!c)return;const d={...(nzLit(o)||{}),[ch]:v};nzVif.set(id,d);const a=nzAtt.get(id);if(a)clearTimeout(a.t);const e={c,d,ty};e.t=setTimeout(()=>nzPose(id,e),400);nzAtt.set(id,e)}
async function nzPose(id,e){clearTimeout(e.t);try{const z=await cfFerme(e.c.key,cfTe(JSON.stringify(e.d)),e.c.k);if(nzAtt.get(id)!==e)return;nzAtt.delete(id);const [o]=nzTrouve(id);if(!o||!o.x)return;if(cfO.has(e.c.k))cfClair.set(z,JSON.stringify(e.d));o.x=z;o.k=e.c.k;if(e.ty==='note')o.updated=T();if(nzVif.get(id)===e.d)nzVif.delete(id);save()}catch(x){console.warn('notes',x);toast('Cela n’a pas été enregistré. Réessayez dans un moment.')}}
document.addEventListener('input',e=>{const el=e.target,z=el.dataset&&el.dataset.nz;if(!z)return;const i=z.lastIndexOf(':');nzEcrit(z.slice(0,i),z.slice(i+1),el.value);if(z.endsWith(':t')){const h=document.querySelector('#top h1');if(h)h.textContent=el.value||'Note fermée à clé'}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')nzAtt.forEach((e,id)=>nzPose(id,e))});

/* ---------- À l'écran ---------- */
const nzV=n=>{if(!n.x)return n;const d=nzLit(n);return {...n,title:d&&d.t||'Note fermée à clé',body:d&&d.t?'fermée à clé':'',imgs:[]}};
{const f=nRow;nRow=function(n,p){return f(nzV(n),p)}}
const nzImg=n=>(n.imgs||[]).length?'<p class="prs">Les images ne sont pas fermées : elles restent sur vos appareils sans code.</p>':'';
/* Ce qui existe déjà ailleurs, à dire avant qu'on ne se croie protégé */
function nzAilleurs(o){const d=nzLit(o),t=d&&d.b;let h='';if(t&&t.length>8){const n=(S.notes||[]).find(x=>!x.x&&x.id!==o.id&&(x.body||'').includes(t));if(n)h+=csLn(`data-a="openNote" data-id="${esc(n.id)}"`,'Une copie se trouve dans vos notes','elle n’est pas fermée')}if((S.sermons||[]).some(s=>s.share&&s.share.on&&(s.share.ann||[]).includes(o.id)))h+='<p class="prs">Elle a été partagée dans un Dimanche partagé : ceux qui l’ont reçue peuvent encore la lire.</p>';return h}
const nzCase=(o,x)=>`<section class="card" id="nzCase">${o.x?`<b>Fermée à clé</b><p class="prs">Chiffrée avec votre clé. Personne d’autre ne peut la lire, pas même BIGGER. La date et le rangement restent visibles.</p>${x||''}${nzAilleurs(o)}${cfFic(cfC().cur).p?'':csLn('data-a="cfPapier"','Créer ma clé de secours','sans elle, un code oublié peut la fermer pour toujours')}<div class="row2 cfrow"><button class="btn2" data-a="lockConf">Verrouiller</button><button class="btn3" data-a="nzOte" data-id="${esc(o.id)}">Ne plus la fermer</button></div>`:`<button class="btn2" style="width:100%" data-a="nzMet" data-id="${esc(o.id)}">Fermer à clé</button><p class="prs">Elle s’ouvrira avec votre code, le même que pour vos notes confidentielles.</p>${x||''}`}</section>`;
const nzClos=o=>cfPorte({conf:[o]}),nzRien=(o,d)=>`<section class="card"><p class="prs">${d===null?'Cette note est abîmée et ne peut pas s’ouvrir.':cfO.has(o.k)?'Un instant…':'Cette note est fermée par une ancienne clé. Votre ancienne feuille peut encore l’ouvrir.'}</p>${d===null||cfO.has(o.k)?'':csLn('data-a="cfPage"','Ma clé et mes appareils')}</section>`;
{const f=vNote;vNote=function(n){if(!miMin())return f(n);if(n.x||ui.nzw===n.id){if(nzPorte()){header(n.x?'Note fermée à clé':'Fermer à clé',n.x?'modifiée '+dayLbl(n.updated).toLowerCase():n.title||'Cette note');return nzClos(n)}}
 let c=n;if(n.x){const d=nzLit(n);if(!d){header('Note fermée à clé','');return nzRien(n,d)}c={...n,title:d.t||'',body:d.b||''}}
 let h=f(c);if(n.x)h=h.replace(`data-f="note:${esc(n.id)}:title"`,`data-nz="${esc(n.id)}:t"`).replace(`data-f="note:${esc(n.id)}:body"`,`data-nz="${esc(n.id)}:b"`);
 const i=h.indexOf('<section class="card"><label class="f" style="margin-top:0">Dossier');return i<0?h+nzCase(n,nzImg(n)):h.slice(0,i)+nzCase(n,nzImg(n))+h.slice(i)}}
A.nzMet=cfUn(async el=>{const id=el.dataset.id;if(nzCle()&&cfOuverte()){if(await nzFerme(id))toast('Fermée à clé');render();return}ui.nzw=id;ui.cfm='';render();scrollTo(0,0)});
A.nzOte=cfUn(async el=>{const [o,ty]=nzTrouve(el.dataset.id);if(!o||!o.x)return;const d=nzLit(o);if(!d)return;const a=nzAtt.get(o.id);if(a)clearTimeout(a.t);nzAtt.delete(o.id);nzVif.delete(o.id);if(ty==='note'){o.title=d.t||'';o.body=d.b||''}else o.text=d.b||'';o.x='';o.k='';save();render();toast('Elle s’ouvre de nouveau sans code')});
{const f=postRender;postRender=function(){if(ui.nzw&&(ui.view||{}).id!==ui.nzw)ui.nzw='';return f.apply(this,arguments)}}

/* ---------- Ce que le Seigneur m'a montré ---------- */
{const f=revItem;revItem=function(v){if(!miMin())return f(v);if(!v.x)return f(v).replace(/<\/div><\/div>$/,`<button class="btn3 mini" data-a="nzRev" data-k="fermer" data-id="${esc(v.id)}">Fermer à clé</button></div></div>`);
 return `<div class="pn" style="margin-top:8px"><div><b>Fermé à clé</b></div><div class="small" style="margin-top:4px">${esc(v.ref)} · ${dayLbl(v.date)}</div><div class="row2"><button class="btn3 mini" style="padding-left:0" data-a="nzRev" data-id="${esc(v.id)}">Ouvrir</button></div></div>`}}
A.nzRev=el=>{const id=el.dataset.id;ui.modal=null;ui.cfm='';ui.view={type:'nzr',id};if(el.dataset.k==='fermer')return A.nzMet(el);render();scrollTo(0,0)};NAV.push('nzRev');
A.nzDel=el=>{const id=el.dataset.id;pending=()=>{S.revel=S.revel.filter(x=>x.id!==id);popNav()};ui.modal={type:'confirm',title:'Supprimer cette révélation ?',text:'Ce que vous avez écrit sera effacé.',ok:'Supprimer'};modal()};
function vNzr(v){dsTitle('Bible','Ce que le Seigneur m’a montré',v.ref+' · '+dayLbl(v.date));if((v.x||ui.nzw===v.id)&&nzPorte())return `<div class="cuw prw">${nzClos(v)}</div>`;const d=v.x?nzLit(v):{b:v.text};if(!d)return `<div class="cuw prw">${nzRien(v,d)}</div>`;
 return `<div class="cuw prw"><section class="card"><div class="scripture" style="font-size:15px">${esc(vtext(v.ref))}</div><label class="f" for="nz_b">Ce que j’ai reçu</label><textarea id="nz_b" rows="8" ${v.x?`data-nz="${esc(v.id)}:b"`:'readonly'} style="font-family:'Source Serif 4',Georgia,serif;font-size:17px">${esc(d.b)}</textarea></section>${nzCase(v)}<div class="row2"><button class="danger" data-a="nzDel" data-id="${esc(v.id)}">Supprimer</button></div></div>`}
{const f=render0;render0=function(){const w=ui.view;if(w&&w.type==='nzr'&&miMin()){const v=(S.revel||[]).find(x=>x.id===w.id);if(v){tabs();document.getElementById('main').innerHTML=vNzr(v);modal();postRender();return}ui.view=null}return f.apply(this,arguments)}}
/* Une révélation fermée ne part jamais dans un partage */
{const f=dpNotes;dpNotes=function(s){return f(s).filter(v=>!v.x)}}
OU.unshift([/^ce que le seigneur m.a montre$/,'star','night','Une parole reçue, gardée pour vous']);

/* ---------- Dans la fiche d'une personne : ce qu'elle me confie ----------
   Chaque berger a sa propre fiche (users/{moi}) : personne d'autre ne la lit. Ce que l'on écrit après une rencontre peut aussi
   aller à clé : le texte passe dans les notes confidentielles, l'historique garde la date et le type de contact. */
/* Le journal gardait une copie des mots d'un contact : il ne garde plus que le geste */
function cnNet(){((S&&S.journal)||[]).forEach(j=>{if(j.kind==='Contact'&&/ avec .+ : /.test(j.text||''))j.text=j.text.replace(/( avec .+?) : [\s\S]*$/,'$1')})}cnNet();
{const f=jlog;jlog=function(){const r=f.apply(this,arguments);cnNet();return r}}
const cnLigne=(p,i)=>(p&&p.log||[])[i];
async function cnMet(w){const p=person(w.p),l=cnLigne(p,w.i),c=nzCle();if(!l||!l.note||l.note!==w.t||!c)return false;const z=await cfFerme(c.key,cfTe(w.t),c.k);if(l.note!==w.t)return false;if(cfO.has(c.k))cfClair.set(z,w.t);(p.conf=p.conf||[]).push({id:'n'+uid(),date:l.date||T(),k:c.k,x:z});l.note='';l.cle=1;await nzSync();return true}
async function cnVa(id,i){const p=person(id),l=cnLigne(p,i);if(!l||!l.note)return;const w={p:id,i,t:l.note};if(cfOuverte()&&nzCle()){if(await cnMet(w))toast('Rangé dans vos notes confidentielles');render();return}
 ui.cnw=w;ui.cfm='';cfOuv=id;render();const e=document.getElementById('cfPorte');if(e){e.classList.remove('cz');e.scrollIntoView({block:'start'})}toast('Ouvrez avec votre code pour ranger ces mots')}
A.cnCle=cfUn(async el=>cnVa(el.dataset.id,+el.dataset.k));
{const f=cfMigre;cfMigre=async function(){await f.apply(this,arguments);const w=ui.cnw;if(w&&nzCle()){ui.cnw=null;if(await cnMet(w))toast('Rangé dans vos notes confidentielles')}}}
{const f=postRender;postRender=function(){if(ui.cnw&&(ui.view||{}).id!==ui.cnw.p)ui.cnw=null;return f.apply(this,arguments)}}
/* La case dans « Noter un contact » : décochée au départ */
{const f=modal0;modal0=function(){f.apply(this,arguments);const M=ui.modal;if(!M||M.type!=='contact'||isAsst())return;const b=document.querySelector('#modal [data-a=saveContact]'),r=b&&b.closest('.row2');if(r&&!document.getElementById('cnk'))r.insertAdjacentHTML('beforebegin','<label class="row2" style="margin-top:12px"><input type="checkbox" class="chk" id="cnk"> Fermer ces mots à clé</label><p class="prs">Pour ce qui vous a été confié. Ils iront dans vos notes confidentielles, avec la date.</p>')}}
{const f=A.saveContact;A.saveContact=function(el){const k=document.getElementById('cnk'),on=!!(k&&k.checked&&val('cn').trim()),id=el.dataset.id;const r=f.apply(this,arguments);if(on){const i=(person(id).log||[]).length-1;if((ui.view||{}).id!==id){pushNav();ui.view={type:'person',id};render()}cnVa(id,i)}return r}}
/* Les mots déjà écrits dans l'historique, et la phrase qui dit à qui est la fiche */
{const f=vPerson;vPerson=function(p){let h=f(p);if(isAsst())return h;const R=(p.log||[]).map((l,i)=>[l,i]).sort((a,b)=>b[0].date.localeCompare(a[0].date)).slice(0,ui.open.hist?999:2);
 const i=h.indexOf('<h2>Historique des contacts</h2>');if(i<0)return h;let a=h.slice(0,i),b=h.slice(i),n=0;const fin=b.indexOf('</ul>');let u=b.slice(0,fin);
 u=u.replace(/<div class="small">([^<]*)<\/div><\/span><\/li>/g,(m,d)=>{const [l,k]=R[n++]||[];if(!l)return m;return l.note?`<div class="small">${d}</div><button class="btn3 mini" style="padding-left:0" data-a="cnCle" data-id="${esc(p.id)}" data-k="${k}">Fermer à clé</button></span></li>`:m});
 let j=0;u=u.replace(/<span class="muted">Sans note<\/span>/g,m=>{const L=R.filter(([l])=>!l.note);const [l]=L[j++]||[];return l&&l.cle?'<span class="muted">Dans vos notes confidentielles</span>':m});
 return a+u.replace('<h2>Historique des contacts</h2>','<h2>Historique des contacts</h2><p class="prs">Cette fiche est la vôtre. Chaque berger a la sienne, et personne d’autre ne lit ce que vous y écrivez.</p>')+b.slice(fin)}}
