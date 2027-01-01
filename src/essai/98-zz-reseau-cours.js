/* ============ UN COURS POUR TOUT LE RÉSEAU (1er janv. 2027) ============
   Le réseau = les églises d'un groupe entre églises (75). Quatre accords, chacun donné par la personne elle-même, dans son compte :
   celle qui a écrit, celle qui a prêché si le cours vient d'un replay, le ministre principal, puis le Père de la vision.
   pub/{c}/crz/{id} = les accords dans l'église ; rg/{g}/crs/{id} = la demande au Père, puis le cours ouvert ; /t/p = proposé ; /t/ok = autorisé, au mot près.
   Un texte corrigé repart au Père, et le réseau garde l'ancien en attendant. Le son reste dans l'église qui enseigne.
   Personne ne voit qui suit : le passage d'un membre (rg/{g}/l/{u}) n'est lu que par lui. */
let czD={Z:{},K:{},M:{},N:[],P:[],R:{},rv:'',at:0,busy:0};
const czR=(g,id)=>'rg/'+g+(id?'/crs/'+id:''),czMoi=()=>crReal()?myUid():'moi';
const czCarte=d=>{const o=gmU(d),lu=s=>{let j={};try{j=JSON.parse(s)||{}}catch(e){}return {t:crZ(j.t,160)||'Un cours',by:crZ(j.by,120),d:crZ(j.d,1200),nb:+j.nb||0,en:crZ(j.en,120)}};const p=d.name.split('/');return {id:p.pop(),g:p[p.length-2],c:o.c,uid:o.uid,pe:o.pe,st:+o.st||0,dm:+o.dm||0,va:+o.va||0,at:+o.at||0,...lu(o.st===1&&!o.dm?o.json:o.jp||o.json),...(o.st===1&&o.dm?{ok:lu(o.json)}:{})}};
const czJs=c=>JSON.stringify({t:crZ(c.t,160),by:crZ(c.by,120),d:crZ(c.d,1200),nb:c.L.length,en:crZ(rgEg(),110)});
/* Dans les exemples */
function czDemo(){if(!S.czX){const l=(i,t,rf,x)=>({i,t,rf,x:x||'Ici, le résumé écrit par la personne qui enseigne. C’est un exemple : le texte vient toujours d’elle, jamais de l’application.'}),n=Date.now();
 S.czX={Z:{},N:[{id:'exemplereseau00001',g:'x',c:'Y',uid:'y1',pe:'pere',st:1,at:n-864e5*2,t:'Recevoir et transmettre',by:'Pasteure Noémie',en:'Église de Lille',d:'Trois leçons pour ceux qui enseignent déjà, et pour ceux qui commencent.',nb:3,L:[{...l('lec1','Ce que j’ai reçu','2 Timothée 2:1-2'),so:{k:'fic',dem:1,id:'exemple11',du:60,mo:[]}},l('lec2','Des hommes fidèles','2 Timothée 2:2'),l('lec3','Enseigner aux autres','Matthieu 28:19-20')]},{id:'exemplereseau00002',g:'x',c:'X',uid:'y2',pe:'pere',st:1,at:n-864e5*9,t:'La vision de la maison',by:'Apôtre Samuel',en:'Église de Bruxelles',d:'Ce qui nous réunit, église par église.',nb:2,L:[l('lec1','Écrire la vision','Habacuc 2:2'),l('lec2','Un seul corps','1 Corinthiens 12:12-14')]}],
  P:[{id:'exemplereseau00003',g:'x',c:'Z',uid:'y3',pe:'pere',st:0,dm:1,at:n-36e5*6,t:'Visiter les malades',by:'Pasteur Daniel',en:'Église de Namur',d:'Avant, pendant et après la visite.',nb:2,L:[l('lec1','Avant d’entrer','Jacques 5:14'),l('lec2','Écouter d’abord','Romains 12:15')]}]}}return S.czX}
const czZ=()=>crReal()?czD.Z:czDemo().Z,czK=()=>crReal()?czD.K:czDemo().Z,czN=()=>crReal()?czD.N:czDemo().N;
/* Ce qui attend le Père de la vision */
const czP=()=>crReal()?czD.P:apPere()?czDemo().P:[];
const czOk=z=>!!z&&z.oa===1&&z.om===1&&z.op!==2;
/* Le réseau est-il le choix fait pour ce cours ? */
const czOn=id=>{const z=czZ()[id];return !!z&&z.om===1&&z.oa!==2&&z.op!==2};
/* La personne qui a prêché, quand le cours vient d'un replay et que ce n'est pas l'auteur du cours */
const czPr=c=>c.rp&&c.rp.q==='dit'?{u:crReal()?c.rp.u||'':'',n:c.rp.by||'La personne qui a prêché'}:null;
/* Les réseaux où l'on peut proposer : un groupe entre églises, avec son Père de la vision */
const czG=()=>fcRgL().map(([id,g])=>{const p=Object.entries(g.P).filter(([,x])=>x.pv);return {id,ti:g.ti,E:[...new Set(Object.values(g.P).filter(x=>x.c!==chCode()).map(x=>x.e).filter(Boolean))],pe:crReal()?p.map(([u,x])=>({u,n:x.n}))[0]||null:{u:'pere',n:(S.org||{}).fond||'Apôtre Samuel'}}});
const czPeut=()=>vitOk()&&estOuvert('entreeglises');
const czMembre=u=>(S.memList||[]).some(x=>x.uid===u),czNom=(u,d)=>u===czMoi()?'Vous':(crReal()&&(S.memList||[]).find(x=>x.uid===u)||{}).name||d;

/* ---------- Le serveur ---------- */
async function czEnvoi(W){if(W.some(w=>w[1]&&voirRetient('PATCH',w[0],{})))throw Object.assign(new Error('aperçu'),{code:403});const t=await idToken(),b=FS.replace(/\/$/,''),n=b.replace(/^.*?\/v1\//,'');const r=await fetch(b+':commit',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify({writes:W.map(([p,o,m])=>o?{update:{name:n+'/'+p,...gmF(o)},...(m?{updateMask:{fieldPaths:Object.keys(o)},currentDocument:{exists:true}}:{})}:{delete:n+'/'+p})})});if(!r.ok){const j=await r.json().catch(()=>({}));throw Object.assign(new Error((j.error&&j.error.message)||'base'),{code:r.status})}}
const czCherche=(p,col,w)=>fsReq('POST',p+':runQuery',{structuredQuery:{from:[{collectionId:col}],...(w?{where:poF(...w)}:{}),limit:60}}).then(j=>(Array.isArray(j)?j:[]).map(x=>x.document).filter(Boolean));
/* Les listes que lit le serveur : mes groupes, les églises de chaque groupe, et la marque du Père */
const czMeme=(d,k,L)=>!!d&&JSON.stringify(gmU(d)[k]||[])===JSON.stringify(L);
async function czTient(){if(!rgD.at||!estOuvert('entreeglises')||!Object.keys(rgD.g).length)return;const me=myUid(),c=chCode(),G=Object.entries(rgD.g);
 for(const [id,g] of G){const m=g.P[me];if(!m)continue;const pere=apPere()&&m.c===c?1:0;if((m.pv?1:0)!==pere&&(pere||apR.org))try{await fsReq('PATCH',czR(id)+'/p/'+me+'?updateMask.fieldPaths=pv',gmF({pv:pere}));m.pv=pere}catch(e){}
  if(m.a||pere)try{const u=[...new Set(Object.values(g.P).map(p=>p.c).filter(Boolean))].sort().slice(0,60),d=await fsReq('GET',czR(id)+'/net/res');if(!czMeme(d,'u',u))await fsReq('PATCH',czR(id)+'/net/res',gmF({u,by:me,at:Date.now()}))}catch(e){}}
 if(crPeut())try{const L=G.filter(([,g])=>fcCo(g).length>1).map(([id])=>id).sort().slice(0,12),d=await fsReq('GET','pub/'+c+'/acl/rgs');if(!czMeme(d,'g',L))await fsReq('PATCH','pub/'+c+'/acl/rgs',gmF({g:L,by:me,at:Date.now()}))}catch(e){}}
const czEtat=()=>JSON.stringify([czD.Z,czD.K,czD.M,czD.N,czD.P,Object.keys(suiD.C)]);
async function czPull(force){if(!crReal()||!dmOn()||!estOuvert('cours')||czD.busy||!force&&Date.now()-czD.at<6e5)return;czD.busy=1;czD.at=Date.now();const was=czEtat(),me=myUid(),c=chCode();
 try{await czTient();let G=[];try{const d=await fsReq('GET','pub/'+c+'/acl/rgs');G=d?(gmU(d).g||[]).filter(rgSafe):[]}catch(e){}G=[...new Set([...G,...Object.keys(rgD.g)])].slice(0,12);
  const N=[],P=[];for(const g of G)try{/* Le passage : mon église, lue par moi seul */const k=S.czL||(S.czL={});if(k[g]!==c){await fsReq('PATCH',czR(g)+'/l/'+me,gmF({c,at:Date.now()}));k[g]=c;save()}
    try{(await czCherche(czR(g),'crs',['st','EQUAL',1])).map(czCarte).forEach(x=>N.push(x))}catch(e){if(dmDenied(e))delete k[g]}}catch(e){if(!e.code)throw e}
  for(const g of Object.keys(rgD.g))if(apPere())try{(await czCherche(czR(g),'crs',['pe','EQUAL',me])).map(czCarte).forEach(x=>{if(x.dm)P.push(x);if(x.st===1&&!N.some(y=>y.id===x.id))N.push(x)})}catch(e){}
  czD.N=N.filter(x=>x.c!==c||x.pe===me).map(x=>x.ok?{...x,...x.ok}:x).sort((a,b)=>b.va-a.va);czD.P=P.sort((a,b)=>a.at-b.at);
  Object.values(suiD.C).forEach(x=>{if(x.rz&&!czD.N.some(y=>y.id===x.id))delete suiD.C[x.id]});
  await czMiens();
  for(const x of czD.N)if(crVu(x)&&x.c!==c&&(!suiD.C[x.id]||suiD.C[x.id].va!==x.va))await czLit(x).catch(()=>{})}
 catch(e){}finally{czD.busy=0}
 if(was!==czEtat()){const a=document.activeElement;if(!ui.modal&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))reRe()}}
/* Mes cours, ou ceux de mon église si je la conduis : où en sont les accords */
async function czMiens(){if(!crEcr())return;const me=myUid(),p='pub/'+chCode(),lu=D=>D.forEach(d=>{const o=gmU(d);Z[d.name.split('/').pop()]={g:o.g,pe:o.pe,uid:o.uid,pr:o.pr||'',pn:crZ(o.pn,120),oa:+o.oa||0,om:+o.om||0,op:+o.op||0,dit:+o.dit||0,at:+o.at||0}}),Z={},K={},M={};
 let mp=crPeut();if(mp)try{lu(await czCherche(p,'crz'))}catch(e){if(!dmDenied(e))throw e;mp=false}if(!mp){lu(await czCherche(p,'crz',['uid','EQUAL',me]));lu(await czCherche(p,'crz',['pr','EQUAL',me]))}
 for(const [id,z] of Object.entries(Z))if(z.g&&z.om)try{const d=await fsReq('GET',czR(z.g,id));if(d){K[id]=czCarte(d);if(!K[id].dm){const t=await fsReq('GET',czR(z.g,id)+'/t/p').catch(()=>null);M[id]=t?crZ(gmU(t).mot,2000):''}}}catch(e){}
 czD.Z=Z;czD.K=K;czD.M=M;
 /* Le nouveau texte est autorisé : les sons que l'ancien gardait encore peuvent partir */
 const G=S.czS||{};for(const id of Object.keys(G))if(!K[id]||K[id].st!==1||!K[id].dm){for(const so of G[id])if(crD.on===1&&!crPub().some(x=>x.L.some(l=>l.so&&l.so.id===so.id)))await reOte({so}).catch(()=>{});delete G[id];save()}}
const czTexte=async(x,k)=>{const d=await fsReq('GET',czR(x.g,x.id)+'/t/'+k);if(!d)throw Object.assign(new Error('absent'),{code:404});let j={};try{j=JSON.parse(gmU(d).json)}catch(e){}return {id:x.id,uid:x.uid,at:x.at,...crSafe(j)}};
async function czLit(x){return suiD.C[x.id]={...await czTexte(x,'ok'),ch:x.c,en:x.en,rz:x.g,va:x.va}}
/* Tous les accords de l'église sont là : la demande part au Père, avec le texte publié, au mot près */
async function czDemande(c){const z=czD.Z[c.id],k=czD.K[c.id],at=Date.now(),me=myUid(),o={jp:czJs(c),dm:1,at,by:me,pe:z.pe};
 await czEnvoi([[czR(z.g,c.id),k?o:{...o,c:chCode(),uid:c.uid,st:0,json:'',va:0},k?1:0],[czR(z.g,c.id)+'/t/p',{json:c.js,at,uid:me,mot:''}]])}
const czPret=(c,z)=>czOk(z)&&(!czPr(c)||(czPr(c).u?z.op===1&&z.pr===czPr(c).u:z.dit===1));
/* L'accord du Père : le texte proposé devient le texte ouvert */
async function czOuvre(x,js){const at=Date.now(),d=await fsReq('GET',czR(x.g,x.id)),o=gmU(d);await czEnvoi([[czR(x.g,x.id)+'/t/ok',{json:js,at,uid:myUid()}],[czR(x.g,x.id),{st:1,dm:0,json:o.jp,va:at},1]])}

/* ---------- Demander ---------- */
A.czAsk=el=>{ui.modal={type:'czAsk',id:el.dataset.id,k:0,ac:0};modal()};
A.czK=el=>{ui.modal.k=+el.dataset.k;modal()};A.czAc=()=>{ui.modal.ac=ui.modal.ac?0:1;modal()};
A.czNon=()=>{ui.modal=null;modal();reRe()};
const czEch=e=>{if(!/aperçu/.test(e&&e.message||''))console.warn('reseau',e);toast(dmDenied(e)?'Le serveur a refusé. Vérifiez que chacun est toujours ministre dans son église.':'Pas envoyé : vérifiez Internet.')};
A.czAskOk=()=>dpCall(async()=>{const M=ui.modal,c=crPub().find(x=>x.id===(M||{}).id),G=czG(),g=G[M.k]||G[0];if(!c||!g||!g.pe)return;formClr();const P=czPr(c),me=czMoi();if(P&&!P.u&&!M.ac){formErr('Demandez d’abord son accord à la personne qui a prêché.','[data-a=czAc]');return}
 const z={g:g.id,pe:g.pe.u,uid:c.uid,pr:P?P.u:'',pn:P?P.n:'',oa:c.uid===me?1:0,om:1,op:P&&P.u===me?1:0,dit:P&&!P.u?1:0},v=czZ()[c.id];
 if(!crReal()){const moi=c.uid===me,X=czDemo();X.Z[c.id]={...z,oa:1,st:apPere()?1:0,dm:apPere()?0:1,at:Date.now()};if(S.craX)delete S.craX[c.id];save();ui.modal=null;reRe();toast(apPere()?'Le cours est ouvert à tout le réseau.':'La demande est partie.');return}
 try{const garde=v&&v.uid===z.uid&&v.pr===z.pr&&v.oa!==2&&v.op!==2;if(garde){await fsReq('PATCH','pub/'+chCode()+'/crz/'+c.id+'?'+['g','pe','om','dit','by','at'].map(k=>'updateMask.fieldPaths='+k).join('&'),gmF({g:z.g,pe:z.pe,om:1,dit:z.dit,by:me,at:Date.now()}));z.oa=v.oa;z.op=v.op}else{if(v)await fsReq('DELETE','pub/'+chCode()+'/crz/'+c.id);await fsReq('PATCH','pub/'+chCode()+'/crz/'+c.id,gmF({...z,by:me,at:Date.now()}))}
  czD.Z[c.id]=z;const k=await fsReq('GET',czR(z.g,c.id)).catch(()=>null);if(k)czD.K[c.id]=czCarte(k);
  if(craA(c.id)!=='egl')await craMet(c,'egl');const pret=czPret(c,z);if(pret){await czDemande(c);if(z.pe===me&&apPere())await czOuvre({g:z.g,id:c.id},c.js)}
  ui.modal=null;await czPull(true);reRe();toast(pret?z.pe===me&&apPere()?'Le cours est ouvert à tout le réseau.':'La demande est partie chez le Père de la vision.':'Votre accord est donné. La demande attend encore une réponse.')}
 catch(e){ui.modal=null;modal();reRe();czEch(e)}});
/* L'auteur propose lui-même ; le ministre principal choisit ensuite le réseau */
A.czProp=el=>dpCall(async()=>{const c=crPub().find(x=>x.id===el.dataset.id);if(!c)return;const P=czPr(c),me=czMoi(),z={g:'',pe:'',uid:c.uid,pr:P?P.u:'',pn:P?P.n:'',oa:1,om:0,op:P&&P.u===me?1:0,dit:0};if(crReal())try{await fsReq('PATCH','pub/'+chCode()+'/crz/'+c.id,gmF({...z,by:me,at:Date.now()}))}catch(e){return czEch(e)}czZ()[c.id]=z;save();reRe();toast('Le ministre principal le verra sur son Accueil.')});
/* Oui, ou non, par la personne qui a écrit ou par celle qui a prêché */
A.czRep=el=>dpCall(async()=>{const {id,f,k}=el.dataset,z=czD.Z[id],c=crPub().find(x=>x.id===id);if(!z||!c)return;const v=+k,me=myUid(),F=f==='oa'&&z.pr===me?['oa','op']:[f];
 try{for(const x of F)await fsReq('PATCH','pub/'+chCode()+'/crz/'+id+'?updateMask.fieldPaths='+x,gmF({[x]:v}));F.forEach(x=>z[x]=v);if(v===1&&czPret(c,z))await czDemande(c)}catch(e){return czEch(e)}
 await czPull(true);reRe();toast(v===2?'C’est noté. Le cours reste dans votre église.':czPret(c,z)?'Merci. La demande est partie chez le Père de la vision.':'Merci. Votre accord est donné.')});
/* Une nouvelle version, après une correction */
A.czMaj=el=>dpCall(async()=>{const c=crPub().find(x=>x.id===el.dataset.id);if(!c)return;if(!crReal()){czZ()[c.id].dm=1;save();reRe();return}if(!czPret(c,czD.Z[c.id]||{})){ui.modal={type:'czAsk',id:c.id,k:0,ac:0};return modal()}try{await czDemande(c)}catch(e){return czEch(e)}await czPull(true);reRe();toast('La demande est partie chez le Père de la vision.')});
A.czFin=el=>crMsg(el.dataset.p?'Retirer ce cours du réseau ?':'Le garder pour notre église ?',el.dataset.p?'Les autres églises ne pourront plus le lire ni l’écouter. Il reste dans l’église qui l’a écrit.':'Les autres églises du réseau ne pourront plus le lire ni l’écouter. Rien ne change dans la vôtre.','Retirer du réseau','czFinOk',`data-id="${esc(el.dataset.id)}" data-p="${el.dataset.p||''}"`);
A.czFinOk=el=>dpCall(async()=>{const {id,p}=el.dataset,x=p&&czN().find(y=>y.id===id);if(!crReal()){const X=czDemo();if(x)X.N=X.N.filter(y=>y!==x);else delete X.Z[id];save()}
 else try{if(x)await fsReq('PATCH',czR(x.g,id)+'?updateMask.fieldPaths=st&updateMask.fieldPaths=dm',gmF({st:2,dm:0}));else await czOte(id)}catch(e){return czEch(e)}
 ui.modal=null;await czPull(true);if(x){ui.crT='rez';A.crs()}else reRe();toast('Le cours n’est plus ouvert au réseau.')});
/* Tout effacer de ce côté-là : les textes, la fiche, puis les accords */
async function czOte(id){const z=czD.Z[id];if(!z)return;if(z.g&&czD.K[id]){await fsReq('DELETE',czR(z.g,id)+'/t/ok');await fsReq('DELETE',czR(z.g,id)+'/t/p');await fsReq('DELETE',czR(z.g,id))}await fsReq('DELETE','pub/'+chCode()+'/crz/'+id);delete czD.Z[id];delete czD.K[id]}

/* ---------- Le Père de la vision lit, puis répond ---------- */
A.czLire=el=>dpCall(async()=>{const x=czP().find(y=>y.id===el.dataset.id);if(!x)return;if(crReal())try{czD.R={...await czTexte(x,'p'),c:x.c,en:x.en,x}}catch(e){return toast(dmDenied(e)||e.code===404?'Cette demande a été reprise.':'Le cours ne s’ouvre pas : vérifiez Internet.')}else czD.R={...x,x};pushNav();ui.modal=null;czD.rv=x.id;ui.view={type:'crP',id:x.id,rl:1};render();scrollTo(0,0)});
const czLu=v=>v&&v.rl&&czD.rv===v.id&&czD.R.id===v.id?czD.R:null;
{const f=A.crP;A.crP=function(el){if(!(ui.view&&/^cr[PL]$/.test(ui.view.type)&&ui.view.id===el.dataset.id))czD.rv='';return f.apply(this,arguments)}}
{const f=crGet;crGet=v=>{const c=czLu(v)||f(v);return c&&c===czD.R?{...c,by:[c.by,c.en].filter(Boolean).join(', ')}:c}}
{const f=reCase;reCase=function(o){const h=f.apply(this,arguments),x=o.cr&&czD.rv===o.cr[0]&&o.so&&reM.get(reKey(o.so));if(x&&czD.R.c)x.c=czD.R.c;return h}}
{const f=crRelire;crRelire=c=>{if(!czLu(ui.view))return f(c);const x=czD.R.x,g=rgGet(x.g),E=g?[...new Set(Object.values(g.P).filter(p=>p.c!==x.c).map(p=>p.e).filter(Boolean))]:['Église de Bruxelles','Église de Lille'];
 return `<section class="cs prf"><h3>Votre réponse</h3><p class="prs">${esc(x.en)} le propose à : ${esc(E.join(', '))}. ${c.rp&&c.rp.q==='dit'?'La personne qui l’a écrit, celle qui a prêché et le ministre principal sont d’accord.':'La personne qui l’a écrit et le ministre principal sont d’accord.'}</p>${x.st===1?'<p class="prs">C’est une nouvelle version. L’ancienne reste ouverte tant que vous n’avez pas répondu.</p>':''}<button class="n2btn nv" data-a="czOui">Ouvrir à tout le réseau</button><button class="n2pl crco" data-a="czPas">Pas pour le moment</button></section>`}}
{const f=vCourP;vCourP=function(){const h=f.apply(this,arguments);return czLu(ui.view)?h.replace('À relire avant de publier','Attend votre accord'):h}}
A.czOui=()=>crMsg('Ouvrir à tout le réseau ?','Chaque membre des églises du réseau pourra suivre ce cours. Vous pourrez le retirer quand vous voulez.','Ouvrir','czOuiOk');
const czSuite=async m=>{ui.modal=null;czD.rv='';await czPull(true);ui.crT='rez';A.crs();toast(m)};
A.czOuiOk=()=>dpCall(async()=>{const x=czD.R.x;if(!x)return;if(!crReal()){const X=czDemo();X.P=X.P.filter(y=>y.id!==x.id);X.N=[{...x,st:1,dm:0,va:Date.now()},...X.N.filter(y=>y.id!==x.id)];save()}
 else try{const d=await fsReq('GET',czR(x.g,x.id)+'/t/p'),js=d&&gmU(d).json;if(!js||JSON.stringify(crSafe(JSON.parse(js)))!==JSON.stringify(crSafe(czD.R))){ui.modal=null;await czPull(true);A.crs();return toast('Le texte a changé entre-temps. Relisez-le.')}await czOuvre(x,js)}catch(e){ui.modal=null;modal();return czEch(e)}
 await czSuite('Le cours est ouvert à tout le réseau.')});
A.czPas=()=>{ui.modal={type:'czPas'};modal();const i=document.getElementById('cz_m');if(i)i.focus()};
A.czPasOk=()=>dpCall(async()=>{const x=czD.R.x,m=val('cz_m').trim();formClr();if(!x)return;if(m.length<3){formErr('Écrivez quelques mots, pour qu’ils comprennent.','#cz_m');return}if(!crReal()){const X=czDemo();X.P=X.P.filter(y=>y.id!==x.id);save()}
 else try{await czEnvoi([[czR(x.g,x.id)+'/t/p',{mot:m.slice(0,1900)},1],[czR(x.g,x.id),{st:x.st===1?1:2,dm:0},1]])}catch(e){return czEch(e)}await czSuite('Votre réponse est partie.')});

/* ---------- Sur la page d'un cours de mon église ---------- */
document.addEventListener('change',e=>{if(e.target.name!=='cra_a')return;const id=(ui.view||{}).id;if(e.target.value==='rez'){e.stopImmediatePropagation();return A.czAsk({dataset:{id}})}if(czOn(id)){e.stopImmediatePropagation();reRe();A.czFin({dataset:{id}})}},true);
function czPas(c,z){const k=czK()[c.id],P=czPr(c),me=czMoi(),L=[],st=v=>v===1?['ok','d’accord']:v===2?['no','préfère le garder pour l’église']:['','on attend sa réponse'];
 L.push([czNom(c.uid,c.by||'La personne qui l’a écrit'),'a écrit le cours',...st(z.oa)]);if(P)L.push([z.pr===me?'Vous':P.n,'a prêché',...(P.u?st(z.op):['ok','d’accord, on le lui a demandé'])]);
 L.push(['Le ministre principal','',...(z.om===1?['ok','d’accord']:['','on attend sa réponse'])]);
 const g=czG().find(x=>x.id===z.g),pn=g&&g.pe?g.pe.n:'Le Père de la vision',mo=czD.M[c.id];L.push([pn,'Père de la vision',...(k&&k.st===1?['ok',k.dm?'ouvert, et une nouvelle version attend son accord':'ouvert à tout le réseau']:k&&k.dm?['','on attend sa réponse']:k&&k.st===2?['no','pas pour le moment']:['','après les autres'])]);
 return L.map(([n,q,i,s])=>`<div class="crl czl"><i class="${i}">${i==='ok'?N2(CRI.ok,20):''}</i><span><b>${esc(n)}</b><small>${esc([q,s].filter(Boolean).join(', '))}</small></span></div>`).join('')+(mo?`<p class="prt czm">« ${esc(mo)} »</p>`:'')}
function czBloc(c){const z=czZ()[c.id],me=czMoi(),mp=czPeut(),mien=c.uid===me;if(!z)return mien&&!mp&&crReal()&&crEcr()&&estOuvert('entreeglises')?`<section class="cs prf"><h3>Pour tout le réseau</h3><p class="prs">Votre cours peut servir aux autres églises. Le ministre principal, puis le Père de la vision donnent leur accord.</p><button class="n2btn ol" data-a="czProp" data-id="${esc(c.id)}">Le proposer au réseau</button></section>`:'';
 const k=czK()[c.id],pr=z.pr&&z.pr===me,q=mien&&!z.oa?'oa':pr&&!z.op&&!(mien&&z.oa)?'op':'',neuf=crReal()&&k&&!k.dm&&czOk(z)&&(k.st===2||czNeuf(c));if(!(mien||pr||vitOk()))return '';if(k&&!k.dm){const V=S.czVu||(S.czVu={});if(V[c.id]!==k.st){V[c.id]=k.st;save()}}
 return `<section class="cs prf"><h3>Pour tout le réseau</h3>${q?`<p class="prs">${q==='oa'?'Vous avez écrit ce cours.':'Ce cours vient de votre message.'} Êtes-vous d’accord pour que toutes les églises du réseau le suivent ?</p><button class="n2btn nv" data-a="czRep" data-id="${esc(c.id)}" data-f="${q}" data-k="1">Oui, je suis d’accord</button><button class="n2pl crco" data-a="czRep" data-id="${esc(c.id)}" data-f="${q}" data-k="2">Le garder pour notre église</button>`:`<div class="crls">${czPas(c,z)}</div>${mp&&z.om!==1?`<button class="n2btn nv" data-a="czAsk" data-id="${esc(c.id)}">Donner mon accord</button>`:''}${neuf?`<button class="n2btn nv" data-a="czMaj" data-id="${esc(c.id)}">${k.st===2?'Demander de nouveau':'Envoyer la nouvelle version'}</button>`:''}<button class="dslk" data-a="czFin" data-id="${esc(c.id)}">${k&&k.st===1?'Retirer du réseau':'Arrêter la demande'}</button>`}</section>`}
/* Le titre ou la présentation ont changé, ou l'église a publié après l'accord du Père */
const czNeuf=c=>{const k=czD.K[c.id];return !!k&&k.st===1&&!k.dm&&c.at>k.va};
{const f=vCourP;vCourP=function(){let h=f.apply(this,arguments);const v=ui.view||{};if(v.rl||v.br)return h;const c=crPub().find(x=>x.id===v.id),i=h.lastIndexOf('</div></div></div>');if(i<0)return h;
 if(c){const b=czBloc(c),j=h.indexOf('<div class="dpst crst">');return j>0&&b.includes('data-a="czRep"')?h.slice(0,j+23)+b+h.slice(j+23):h.slice(0,i)+b+h.slice(i)}const x=czN().find(y=>y.id===v.id);return x?h.slice(0,i)+`<p class="prs crmv">Un cours de ${esc(/^église/i.test(x.en)?'l’'+x.en:x.en)}, ouvert à tout le réseau.</p>${x.pe===czMoi()||!crReal()&&apPere()?`<button class="dslk" data-a="czFin" data-p="1" data-id="${esc(x.id)}">Retirer du réseau</button>`:''}`+h.slice(i):h}}
/* Publié de nouveau : le texte repart au Père, et les sons du texte encore ouvert ne s'effacent pas */
function czGarde(id){return Object.values(S.czS||{}).some(L=>L.some(s=>s.id===id))}
{const f=crPublie;crPublie=async function(p){const z=czD.Z[p.id];let k=null;if(crReal()&&z&&z.g){const d=await fsReq('GET',czR(z.g,p.id));if(d){k=czD.K[p.id]=czCarte(d);if(k.st===1){const t=await czTexte({g:z.g,id:p.id},'ok');(S.czS||(S.czS={}))[p.id]=t.L.map(l=>l.so).filter(crASoi);save()}}}
 await f.apply(this,arguments);if(k&&z&&czOk(z))try{const c={id:p.id,uid:p.uid,js:p.js,...crSafe(JSON.parse(p.js))};if(czPret(c,z))await czDemande(c);await czPull(true)}catch(e){console.warn('reseau',e)}}}
{const f=crEfface;crEfface=async function(id){if(crReal()&&czD.Z[id])try{await czOte(id)}catch(e){return false}else if(!crReal())delete czDemo().Z[id];return f.apply(this,arguments)}}
{const f=gmWipe;gmWipe=async function(c,u){try{for(const [id,z] of Object.entries(czD.Z))if(z.uid===u)await czOte(id).catch(()=>{});for(const g of Object.keys(S.czL||{}))await fsReq('DELETE',czR(g)+'/l/'+u).catch(()=>{})}catch(e){}return f.apply(this,arguments)}}
{const f=A.clOut;A.clOut=function(){czD={Z:{},K:{},M:{},N:[],P:[],R:{},rv:'',at:0,busy:0};return f.apply(this,arguments)}}

/* ---------- Suivre un cours du réseau ---------- */
A.czV=el=>dpCall(async()=>{const x=czN().find(y=>y.id===el.dataset.id);if(!x)return;if(!crReal())suiD.C[x.id]={...x,ch:x.c};else if(!suiD.C[x.id]||suiD.C[x.id].va!==x.va)try{await czLit(x)}catch(e){toast(dmDenied(e)||e.code===404?'Ce cours n’est plus ouvert au réseau.':'Le cours ne s’ouvre pas : vérifiez Internet.');return czPull(true)}pushNav();A.crP({dataset:{id:x.id}})});
{const f=vCours;vCours=function(){const rez=ui.crT==='rez',N=czN(),P=czP();if(!N.length&&!P.length)return f.apply(this,arguments);let h=f.apply(this,arguments);if(h.includes('Bientôt ici'))return h;const on=rez?'rez':ui.crT==='moi'?'moi':'egl',tb=`<div class="ecot" role="group" aria-label="Quels cours">${[['egl','L’église'],['rez','Le réseau'],['moi','Mes cours']].map(([k,t])=>`<button data-a="crOng" data-k="${k}" class="${on===k?'on':''}" aria-pressed="${on===k}">${t}</button>`).join('')}</div>`;
 if(!rez)return h.replace(/<div class="ecot"[^]*?<\/div>/,()=>tb);const nx=N.find(c=>!crVu(c))||N[0];
 return `<div class="n2full prw" data-keep="1">${tb}${P.length?`<div class="cs prf ecop"><h3>Votre accord est attendu</h3><div class="prol ecls">${P.slice(0,10).map(c=>`<button class="prx ecol" data-a="czLire" data-id="${esc(c.id)}"><i class="y">${N2(ERI.book,22)}</i><span><b>${esc(c.t)}</b><small>${esc([c.by,c.en].filter(Boolean).join(', '))}</small></span><em class="f" aria-hidden="true">→</em></button>`).join('')}</div></div>`:''}${nx?erHero(dsGrad(nx.t),crVu(nx)?'Un cours du réseau':'Nouveau pour vous',nx.t,[nx.by,nx.en].filter(Boolean).join(', '),`data-a="czV" data-id="${esc(nx.id)}"`):''}${N.length>1?`<div class="cs prf ecop czn"><div class="prol ecls">${ecTour(N.filter(c=>c!==nx),'crz',c=>`<button class="prx ecol" data-a="czV" data-id="${esc(c.id)}"><i class="g">${N2(ERI.book,22)}</i><span><b>${esc(c.t)}</b><small>${esc([c.by,c.en,crVu(c)?suiD.C[c.id]&&crFini(suiD.C[c.id])?'terminé':'commencé':c.nb>1?c.nb+' leçons':''].filter(Boolean).join(' · '))}</small></span><em class="f" aria-hidden="true">→</em></button>`)}</div></div>`:''}</div>`}}
A.czRez=()=>{ui.crT='rez';A.crs()};NAV.push('czV','czLire','czRez');
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(!cpageParam())czPull(ui.view&&ui.view.type==='crs'&&Date.now()-czD.at>6e4)}catch(e){console.warn('reseau',e)}}}
{const f=srchMods;srchMods=function(){return [...f.apply(this,arguments),...(czN().length||czP().length?[['Les cours du réseau','cours reseau autres eglises formation enseignement pere vision','czRez','',1]]:[])]}}
/* Une seule ligne à la fois sur l'Accueil, pour la personne dont on attend la réponse */
{const f=dsPourTel;dsPourTel=function(L){let X=[];try{if(estOuvert('cours')){const me=czMoi(),p=czP()[0];if(p)X.push({t:'Un cours pour tout le réseau attend votre accord : '+p.t,a:`data-a="czLire" data-id="${esc(p.id)}"`,l:'Lire'});
 const Z=crReal()?Object.entries(czD.Z).map(([id,z])=>({id,z,c:crPub().find(c=>c.id===id),k:czD.K[id]})).filter(x=>x.c):[],l=(x,t)=>X.push({t:t+x.c.t,a:`data-a="crP" data-id="${esc(x.id)}"`,l:'Voir'}),q=Z.find(({z})=>z.om===1&&(z.uid===me&&!z.oa||z.pr===me&&!z.op)),m=vitOk()&&Z.find(({z})=>z.oa===1&&!z.om),r=Z.find(({z,k,id})=>k&&!k.dm&&k.st&&(z.uid===me||vitOk())&&k.pe!==me&&(S.czVu||{})[id]!==k.st);
 if(q)l(q,'Ouvrir ce cours à tout le réseau ? ');else if(m)l(m,'Proposé pour tout le réseau : ');else if(r)l(r,r.k.st===1?'Ouvert à tout le réseau : ':'Le Père de la vision a répondu : ')}}catch(e){console.warn('reseau',e)}return f([...L,...X])}}

/* ---------- Les fenêtres ---------- */
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||!/^cz(Ask|Pas)$/.test(M.type))return f.apply(this,arguments);
 if(M.type==='czPas')return fenN('Pas pour le moment','<label class="n2in2" for="cz_m">Votre mot</label><textarea id="cz_m" rows="4" maxlength="1900"></textarea><p class="tkn">La personne qui l’a écrit et son ministre principal le lisent. Personne d’autre.</p><button class="n2btn nv" data-a="czPasOk">Envoyer</button>');
 const c=crPub().find(x=>x.id===M.id),G=czG(),g=G[M.k]||G[0],non='<button class="n2btn ol" data-a="czNon">Annuler</button>';if(!c)return f.apply(this,arguments);
 if(!g)return fenN('Le réseau',`<p class="lead">Le réseau, ce sont les églises réunies dans un groupe entre églises. ${rgPeut()?'Ouvrez ce groupe, et invitez un ministre de chaque église.':'Un ministre principal peut en ouvrir un.'}</p>${rgPeut()?'<button class="n2btn nv" data-a="rgNew">Ouvrir un groupe entre églises</button>':''}${non}`);
 const P=czPr(c),me=czMoi(),perdu=P&&P.u&&P.u!==me&&!czMembre(P.u),W=[c.uid!==me&&crReal()?[czNom(c.uid,c.by),'a écrit le cours']:0,P&&P.u&&P.u!==me?[P.n,'a prêché']:0,g.pe&&!(g.pe.u===me||!crReal()&&apPere())?[g.pe.n,'Père de la vision']:0].filter(Boolean);
 fenN('Ouvrir à tout le réseau ?',(G.length>1?`<div class="prol" role="radiogroup" aria-label="Quel réseau">${G.map((x,i)=>`<button class="prx ${x===g?'on':''}" role="radio" aria-checked="${x===g}" data-a="czK" data-k="${i}"><span><b>${esc(x.ti)}</b><small>${esc(x.E.join(', '))}</small></span>${x===g?N2(CRI.ok,20):''}</button>`).join('')}</div>`:`<p class="lead">${esc(c.t)}, pour les membres de : ${esc(g.E.join(', '))}.</p>`)
  +(!g.pe?`<p class="prs">Le Père de la vision n’est pas encore dans ce groupe. Invitez-le : c’est lui qui ouvre un cours à tout le réseau.</p><button class="n2btn nv" data-a="rgGens" data-g="${esc(g.id)}">Inviter dans le groupe</button>`
   :perdu?`<p class="prs">${esc(P.n)}, qui a prêché, n’est plus inscrit(e) dans votre église. Sans son accord, ce cours reste dans l’église.</p>`
   :(W.length?`<p class="prs">Chacun répondra dans son compte :</p><div class="crls czw">${W.map(([n,q])=>`<div class="crl czl"><i></i><span><b>${esc(n)}</b><small>${esc(q)}</small></span></div>`).join('')}</div>`:'')+(P&&!P.u?`<button class="ntsw" role="switch" aria-checked="${!!M.ac}" data-a="czAc"><span><b>${esc(P.n)} est d’accord</b><small>je lui ai demandé pour tout le réseau</small></span><i></i></button>`:'')+`<button class="n2btn nv" data-a="czAskOk">${W.length?'Demander':'Ouvrir à tout le réseau'}</button>`)+non)}}

/* ---------- Comment et pourquoi ---------- */
{const i=REGLES.findIndex(x=>x[0]==='ecouter');REGLES.splice(i<0?1:i+1,0,['coursreseau','Un cours pour tout le réseau','Ce qu’une église enseigne peut fortifier les autres.',[
 ['Demander','Ouvrez un cours publié, puis « Pour qui » : « Le réseau ». La personne qui l’a écrit peut aussi le proposer.','Le cours reste chez vous ; les autres églises viennent l’apprendre.'],
 ['Chacun donne son accord','La personne qui a écrit, celle qui a prêché si le cours vient d’un replay, le ministre principal. Chacun répond dans son compte.','Une parole appartient d’abord à celui qui l’a portée.'],
 ['Le Père de la vision ouvre','Il lit et il écoute, puis il ouvre à tout le réseau, ou il répond avec un mot. Il peut retirer le cours quand il veut.','Ce qui parle à toute la maison passe par celui qui en a la charge.'],
 ['Où le trouver','Plus, puis « Les cours », onglet « Le réseau ».','On apprend d’une autre église sans quitter la sienne.'],
 ['Un cours corrigé','La nouvelle version repart au Père. En attendant, le réseau garde celle qu’il a autorisée.','Personne ne lit un texte qui n’a pas été béni.'],
 ['Qui suit quoi','Personne ne le voit, ni votre église, ni celle qui enseigne.','Apprendre reste entre vous et Dieu.']]])}
/* « Tout voir » ne laisse pas partir un accord (après 98-zz-cours-dates.js, qui complète la même liste) */
VRE.cours[0]=VRE.cours[0].replace('(crs|crp','(crs|crp|crz');
