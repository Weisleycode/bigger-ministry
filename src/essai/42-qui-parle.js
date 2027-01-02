/* ---------- Qui parle au nom de l'église ----------
   Le fil commun est ouvert à tous les membres. Une charge (ministre principal, ministre, assistant, administrateur,
   responsable d'un service) n'est donc plus crue sur parole : elle vient de pub/{c}/qui et des places, que le serveur protège.
   Une annonce écrite par quelqu'un qui n'a pas cette charge attend d'être validée, et porte son vrai nom. */
const QU=['mp','ps','as','ad'];
function quR(u){return ((S.qui||{})[u]||{}).r||[]}
const quA=(u,...r)=>r.some(x=>quR(u).includes(x))||(r.includes('mp')&&aclHas('mp',u)),quT=u=>quA(u,...QU);
function quPl(u,k,l){if(placeOn()){const p=plA(u,k);return !!(p&&LRANK[p.l]>=LRANK[l||'adj'])}return faccOk(u,k,l||'adj')}
const quResp=u=>quT(u)||(placeOn()?Object.values(S.places||{}).some(p=>p.u===u&&p.st==='active'&&LRANK[p.l]>=LRANK.adj):Object.keys(DEPTS).some(k=>quPl(u,k)));
/* Le nom : celui de l'inscription, et jamais celui d'un ministre à la place d'un autre */
const QUTI=/^((mon |notre )?(pasteure?|apôtre|proph[eè]te|proph[eé]tesse|[ée]vang[ée]liste|docteur|ministre|p[eè]re|mgr|[ée]v[eê]que|r[ée]v[ée]rend)\.? )+/i;
function quNu(n){return norm(String(n||'').replace(QUTI,'')).trim()}
function quNom(u,dit){if(quT(u))return String(((S.qui||{})[u]||{}).n||dit||'');const m=((S.memList||[]).find(x=>x.uid===u)||{}).name,n=String(m||dit||'').replace(QUTI,'').trim(),nn=quNu(n);
 const pris=nn&&Object.entries(S.qui||{}).some(([v,x])=>{const w=quNu(x.n);return v!==u&&w&&(w===nn||quNu(String(x.n).replace(QUTI,'').trim().split(/\s+/)[0])===nn)});return pris||!n?'Un membre (nom à vérifier)':n}
/* Chaque élément du fil, vu avec ce que le serveur sait de son auteur */
function quFiltre(L){if(!(ME&&ME.real))return L;const me=myUid(),okEv=new Set(),okCe=new Set();
 L.forEach(x=>{const o=x.o||{};if(x.kind==='evok'&&o.ok&&(x.uid===me||quA(x.uid,'mp','ps')))okEv.add(o.ev);if(x.kind==='cellok'&&o.ok&&(x.uid===me||quT(x.uid)))okCe.add(o.cell)});
 return L.map(x=>{const u=x.uid;if(u===me||!x.o||typeof x.o!=='object')return x;const T1=quT(u),o={...x.o},K0=x.kind,nm=()=>quNom(u,x.o.by||x.o.n);
  if('by' in o)o.by=nm();if(['svc','celljoin','evgj','alertpr'].includes(K0)&&'n' in o)o.n=nm();if(o.w&&typeof o.w==='object')o.w={...o.w,by:quNom(u,o.w.by)};if('dec' in o&&K0==='evxs')o.dec=quNom(u,o.dec);
  if(!T1){delete o.byRole;delete o.dir}
  if(K0==='svc'){const d=Array.isArray(o.d)?o.d:[];o.mp=quA(u,'mp')?1:0;o.ps=quA(u,'mp','ps')?1:0;o.as=quA(u,'as')?1:0;o.ad=quA(u,'ad')?1:0;o.tr=o.tr&&(T1||quPl(u,'finances','equipe')||quPl(u,'tresorier','equipe'))?1:0;
   o.d=d.filter(z=>z&&DEPTS[z.k]).map(z=>LRANK[z.l]>LRANK.equipe&&!quPl(u,z.k,z.l)?{...z,l:quPl(u,z.k,'adj')?'adj':'equipe'}:z)}
  else if(K0==='ann'){const k=/^dept:/.test(o.aud||'')?String(o.aud).slice(5):'comm';if(!T1&&!quPl(u,k,k==='comm'?'equipe':'adj'))o.status='en attente';if(!T1&&o.status==='du siège')o.status='en attente'}
  else if(K0==='annst'){if(!quA(u,'mp','ps','as')&&!quPl(u,'comm','adj'))return null}
  else if(K0==='gov'||K0==='mod'||K0==='admc'||K0==='admp'||K0==='evfix'||K0==='evhelp'){if(!T1)return null}
  else if(K0==='gdec'||K0==='evg'){if(!quResp(u))return null}
  else if(K0==='evok'){if(!quA(u,'mp','ps'))return null}
  else if(K0==='cellok'){if(!T1)return null}
  else if(K0==='prog'){if((o.st||'ok')==='ok'&&!T1&&!quPl(u,'evenementiel')&&!okEv.has(o.id))o.st='prop'}
  else if(K0==='cell'){if(o.c&&o.c.status==='active'&&!T1&&!okCe.has(o.c.id))o.c={...o.c,status:'proposee'}}
  else if(K0==='plan'){if(S.placesOn&&!T1&&!quResp(u))return null}
  return {...x,o}}).filter(Boolean)}
let quT0=0;
async function quLire(){if(Date.now()-quT0<50000&&S.qui)return;try{const M={};let tok='';for(let i=0;i<3;i++){const j=await fsReq('GET','pub/'+chCode()+'/qui?pageSize=300'+(tok?'&pageToken='+encodeURIComponent(tok):''));((j&&j.documents)||[]).forEach(d=>{const o={};Object.entries(d.fields||{}).forEach(([k,v])=>o[k]=fsV(v));M[d.name.split('/').pop()]={n:o.n||'',r:(o.r||[]).filter(r=>QU.includes(r))}});tok=j&&j.nextPageToken;if(!tok)break}S.qui=M;quT0=Date.now()}catch(e){S.qui=S.qui||{}}}
/* Je m'inscris moi-même, avec la charge que l'église m'a donnée ; le serveur refuse si ce n'est pas le cas */
let quRef='',quVide=0;
async function quMoi(){if(!(ME&&ME.real)||!shareOn()||!realMember()||!chCode())return;const R=[ui.role,ME.role,...(ME.roles||[]),...accRoles()],r=[iAmMp()||dvMpDit()&&!dvMpL().length?'mp':'',R.includes('pasteur')||R.includes('ministre')?'ps':'',R.includes('assistant')?'as':'',isAdm()||R.includes('admin')?'ad':''].filter(Boolean),u=myUid(),n=String((ME.prenom?dmMe():actorName()||meFull())||'').slice(0,110),v=(S.qui||{})[u];
 const js=JSON.stringify([n,r]);if(js===JSON.stringify([(v||{}).n||'',(v||{}).r||[]])||(!r.length&&!v)||quRef===js)return;
 /* Un appareil qui s'ouvre ne connaît pas encore les charges de la personne : elle n'est retirée que si cela dure une minute */
 if(r.length)quVide=0;else{if(!quVide)quVide=Date.now();if(Date.now()-quVide<60000)return}
 try{await feedJoin();if(r.length)await fsReq('PATCH','pub/'+chCode()+'/qui/'+u,fsDoc({n,r,by:u,at:Date.now()}));else await fsReq('DELETE','pub/'+chCode()+'/qui/'+u);S.qui=S.qui||{};if(r.length)S.qui[u]={n,r};else delete S.qui[u]}catch(e){if(e.code===403)quRef=js}}
{const f=feedList;feedList=async function(){const L=await f();if(!(ME&&ME.real))return L;await quLire();await quMoi();try{await memberSync()}catch(e){}return quFiltre(L)}}
/* Le déroulé du culte : seulement une charge connue du serveur, ou une vraie place dans la conduite ou la louange */
{const f=condTrust;condTrust=function(u,lock){if(!(ME&&ME.real)||u===myUid())return f(u,lock);return lock?quA(u,'mp')||quPl(u,'conduite','adj'):quT(u)||quPl(u,'conduite','equipe')||quPl(u,'chant','adj')}}
