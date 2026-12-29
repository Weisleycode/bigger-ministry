/* ============ QUI EST LÀ, PENDANT UN DIRECT ============
   Le nom est obligatoire. On peut le cacher aux autres participants, jamais aux organisateurs : on le lit avant d'entrer.
   Les organisateurs : la personne qui a ouvert le direct, et le ministre principal.
   pub/{c}/dir/{id}/p/{uid} = { n (nom entier), d (nom montré), at, ca (nom caché aux autres) }, lu par les organisateurs seulement. Par le lien : ouv/{id}/p.
   …/x/noms = { n : combien sont là, L : les noms montrés }, écrit par l'appareil qui anime, lu par tous. Tout s'efface à la fin.
   L'enregistrement ne dit jamais qui était là, ni combien. */
const LACA='Une personne',laVif=24e4;
/* D'office, le nom est caché aux autres ; un ministre qui sert dans son église est connu, le sien se montre */
const laCa=()=>poPage()?poO.ca??1:S.dirCa??(deMin(dirMoi())?0:1);
/* Dans une réunion ou un cours de groupe, chacun a été choisi : les noms se voient */
const laDir=C=>!!C&&C.k!=='reu',laOrg=C=>laDir(C)&&!poPage()&&(C.h||dirReal()&&crPeut());
function laNom(){const C=dirC;return laDir(C)&&!C.h&&laCa()?LACA:dirNom()}
/* Ce que je lis d'une personne : les organisateurs retrouvent le vrai nom */
function laN(x){const C=dirC;if(x.n!==LACA||!laOrg(C))return x.n;const p=[...(C.L||[]),...laLien(C)].find(p=>p.u===x.u);return p?p.n:x.n}
const laRond=n=>n===LACA?'<svg class="laq" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.4" r="3.9"/><path d="M4.6 20c.9-4 3.8-6 7.4-6s6.5 2 7.4 6"/></svg>':esc(dsInitials(n));
const laLien=C=>C.h&&ouvC&&ouvC.id===C.id?ouvC.N:C.Lo||[];
const laLit=j=>(j||[]).map(x=>x.document).filter(Boolean).map(d=>{const o=gmU(d);return {u:decodeURIComponent(d.name.split('/').pop()),n:String(o.n||'').trim().slice(0,70),d:String(o.d||o.n||'').trim().slice(0,70),at:+o.at||0,ca:+o.ca?1:0,le:+o.le||0}}).filter(x=>Date.now()-x.at<laVif);
const laListe=p=>fsReq('POST',p+':runQuery',{structuredQuery:{from:[{collectionId:'p'}],orderBy:[{field:{fieldPath:'at'},direction:'DESCENDING'}],limit:300}}).then(laLit);
const laMoi=async C=>{if(C.k||C.h||poPage()||!dirReal())return;C.lp=Date.now();try{await fsReq('PATCH',dirP(C.id,'p/'+dirMoi()),gmF({n:dmMe().trim().slice(0,70),d:dirNom().trim().slice(0,70),at:Date.now(),ca:laCa(),le:C.le||0}))}catch(e){C.lp=0;throw e}};
const laSig=C=>JSON.stringify([C.nb,C.ln,C.L,C.Lo,C.hl]);
/* La personne qui anime compte, et donne à tous le nombre et les seuls noms montrés */
async function laPose(C){const P=[...(C.L||[]),...(C.o.res?[]:laLien(C))],O=ouvC&&ouvC.id===C.id&&!C.o.res?ouvC:null,n=1+P.length+(O?Math.max(0,O.o.nb-O.N.length):0),L=[C.o.by,...P.filter(x=>!x.ca).map(x=>x.d||x.n).sort((a,b)=>a.localeCompare(b,'fr'))].filter(Boolean).slice(0,100).map(x=>x.slice(0,60));C.nb=n;C.ln=L;
 const h=dirMains(C).map(x=>x.at).slice(0,60),j=JSON.stringify({n,L,h}),k=j+!!O;if(C.lj===k||!dirReal())return;const b=()=>gmF({json:j,at:Date.now()});await fsReq('PATCH',dirP(C.id,'x/noms'),b());if(O)await fsReq('PATCH',ouvP(C.id,'x/noms'),b()).catch(()=>{});C.lj=k}
const laNoms=d=>{let j={};try{j=JSON.parse(gmU(d).json)||{}}catch(e){}return {n:Math.max(0,+j.n||0),h:Array.isArray(j.h)?j.h.map(Number):[],L:Array.isArray(j.L)?j.L.map(x=>String(x).slice(0,60)):[]}};
async function laTic(C){if(!laDir(C)||C.k||C.lw)return;C.lt=(C.lt||0)+1;const was=laSig(C);C.lw=1;try{
  if(!dirReal()){C.L=[{u:'x2',n:'Sœur Ruth',ca:0},{u:'x3',n:'Frère Marc',ca:1},{u:'x4',n:'Madame Perrin',ca:1}];if(C.h)await laPose(C);else{C.nb=C.L.length+2;C.ln=[C.o.by,'Sœur Ruth',...(laCa()?[]:[dirNom()])]}}
  else{if(!C.h&&Date.now()-(C.lp||0)>9e4)await laMoi(C).catch(()=>{});const mains=C.h&&JSON.stringify(dirMains(C).map(x=>x.at));if(C.h&&C.lj&&C.lh!==mains){C.lh=mains;await laPose(C)}
  if(C.lt%6===(C.h?2:1)||C.lt===2||C.m&&C.lt%2){
    if(laOrg(C)&&(C.h||C.lt%6===1||C.lt===2)){const L=await laListe(dirP(C.id));if(dirC!==C)return;C.L=L;if(!C.h&&C.o.pu)C.Lo=await laListe('pub/'+C.c+'/ouv/'+C.id).catch(()=>[])}
    if(dirC!==C)return;if(C.h)await laPose(C);else{const d=await fsReq('GET',dirP(C.id,'x/noms')).catch(()=>null);if(d){const x=laNoms(d);C.nb=x.n;C.ln=x.L;C.hl=x.h}}}}}
 catch(e){}finally{C.lw=0}if(dirC===C&&was!==laSig(C))dirRe()}
/* Ouvrir « Présents » relit tout de suite */
async function laRelis(C){if(!dirReal()||C.h||!laDir(C))return;const d=await fsReq('GET',dirP(C.id,'x/noms')).catch(()=>null);if(!d||dirC!==C)return;const x=laNoms(d);if(C.k==='ouv'){poO.nb=x.n;poO.N=x.L;poOre()}else{C.nb=x.n;C.ln=x.L;dirRe()}}
{const f=dirSuit;dirSuit=async function(){const C=dirC;await f.apply(this,arguments);if(C&&dirC===C)laTic(C)}}
{const f=dirQuit;dirQuit=function(){const C=dirC;if(C&&!C.k&&!C.h&&!poPage()&&dirReal())fsReq('DELETE',dirP(C.id,'p/'+dirMoi())).catch(()=>{});return f.apply(this,arguments)}}

/* ---------- Cacher ou montrer son nom ---------- */
const laSwT=c=>`<span><b>Montrer mon nom aux autres</b><small>${c?'Votre nom est caché aux autres. Les organisateurs le voient.':'Tout le monde voit votre nom.'}</small></span><i aria-hidden="true"></i>`;
const laSw=()=>`<button class="ntsw lasw" type="button" data-a="laSw" role="switch" aria-checked="${!laCa()}">${laSwT(laCa())}</button>`;
A.laSw=()=>dpCall(async()=>{const av=laCa(),c=av?0:1,C=dirC,met=v=>{if(poPage())poO.ca=v;else{S.dirCa=v;save()}document.querySelectorAll('.lasw').forEach(b=>{b.setAttribute('aria-checked',!v);b.innerHTML=laSwT(v)})};met(c);if(!C||!dirReal())return C?laTic(C):undefined;
 try{if(poPage())await poOla();else await laMoi(C);if(C.P)await dirDit()}catch(e){met(av);toast('Rien n’a changé : vérifiez Internet.');return}toast(c?'Votre nom est caché aux autres.':'Votre nom se montre. Les autres le verront dans un instant.')});
/* Une voix se reconnaît : on le dit une fois, avant que le micro serve */
const laVoix=()=>{const C=dirC;if(laDir(C)&&!C.h&&laCa()&&!C.lv){C.lv=1;toast('Votre nom reste caché, mais on peut reconnaître votre voix.')}};
for(const k of ['dirMain','dirPrend','poOmain','poOprend']){const f=A[k];A[k]=function(){laVoix();return f.apply(this,arguments)}}

/* ---------- La case ---------- */
const laNb=n=>n>1?n+' personnes sont là':'Une personne est là';
function laBloc(C){if(!laDir(C))return '';const n=C.k==='ouv'?poO.nb:C.nb,N=(C.k==='ouv'?poO.N:C.ln)||[],org=laOrg(C),R=poPage()&&poO.e==='par'?{n:poO.nb,L:poO.N}:{n,L:N};
 const T=org?[...(C.L||[]),...laLien(C).map(x=>({...x,li:1}))].sort((a,b)=>a.n.localeCompare(b.n,'fr')):[],r=Math.max(0,(R.n||0)-R.L.length);
 return `<section class="cs prf lab"><h3>Qui est là</h3><p class="prt" role="status"><b>${R.n?laNb(R.n):'On compte…'}</b></p>${org?`${T.length?`<details class="ouvn" ${C.lo?'open':''}><summary>Voir les noms</summary>${T.map(x=>`<div class="dirm"><span>${esc(x.n)}${x.li||x.ca?`<small>${[x.li?'par le lien':'',x.ca?'nom caché aux autres':''].filter(Boolean).join(', ')}</small>`:''}</span>${x.li&&C.h?`<button class="dslk" data-a="ouvRm" data-u="${esc(x.u)}" data-n="${esc(x.n)}" aria-label="Retirer ${esc(x.n)}">Retirer</button>`:''}</div>`).join('')}</details><p class="prs">Les noms cachés ne se lisent que chez les organisateurs. Gardez-les pour vous.</p>`:'<p class="prs">Personne d’autre pour le moment.</p>'}`:R.L.length?`<p class="prs">${esc(R.L.slice(0,30).join(', '))}${R.L.length>30?' et d’autres personnes':r?r>1?'. '+r+' personnes gardent leur nom.':'. Une personne garde son nom.':''}</p>`:''}${C.h?'':laSw()}</section>`}
document.addEventListener('toggle',e=>{if(dirC&&e.target.closest&&e.target.closest('.lab'))dirC.lo=e.target.open},true);
{const f=vDir;vDir=function(){let h=f.apply(this,arguments);const C=dirC,o=C?C.o:dirNow();if(!o||C&&!laDir(C))return h;
 if(C)return h.replace(/<section class="cs prf">(?=<h3>(Bon à savoir|Ce direct est enregistré)<\/h3>)/,x=>laBloc(C)+x);
 return h.replace(/<button class="n2btn nv" data-a="dirEcoute"/,x=>laSw()+x)}}
