/* ============ UN COURS À HEURE FIXE ============ (1er janv. 2027)
   Un jour et une heure, comme le culte : l'habitude se remplit une fois, et une date se change sans y toucher.
   On écrit son mot une seule fois, puis on choisit : BIGGER, WhatsApp, ou les deux. Dans l'application, la date annulée ou déplacée se lit toujours.
   pub/{c}/crv/{id} = le cours, lu par l'église ; /p/{u} = « Je m'inscris », lu par la personne seule ; /i/{k} = une info écrite aux inscrits, lue par eux et par qui tient le cours ; /m/{id} = un avis sans contenu, que le serveur porte à ceux qui suivent.
   WhatsApp s'ouvre avec le texte prêt : l'application n'envoie jamais seule dans un groupe. */
KINDS.cours=['Cours','#4B6A9B'];
let crvD={on:null,L:[],I:{},at:0,busy:0,n:0};
const crvH=h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(h)?h:'',crvJ=d=>/^\d{4}-\d\d-\d\d$/.test(d)?d:'',crvMoi=()=>crReal()?myUid():'moi';
const crvOu=()=>estOuvert('cours')&&!(crReal()&&crvD.on===0);
/* X : ce qui est différent, rangé par la date habituelle. n : la dernière nouvelle qui concerne tout le cours. */
function crvSafe(o){o=o&&typeof o==='object'?o:{};const X={};Object.entries(o.X&&typeof o.X==='object'?o.X:{}).slice(0,80).forEach(([d,x])=>{if(!crvJ(d)||!x||!['ann','chg','ok'].includes(x.k))return;X[d]={k:x.k,d:x.k==='chg'&&crvJ(x.d)||d,h:crvH(x.h),l:crZ(x.l,200),m:crZ(x.m,400),at:+x.at||0,b:x.b?1:0,u:crZ(x.u,128)}});
 const n=o.n&&['hab','fin'].includes(o.n.k)?{k:o.n.k,at:+o.n.at||0,m:crZ(o.n.m,400),b:o.n.b?1:0,u:crZ(o.n.u,128)}:null;return {t:crZ(o.t,100),by:crZ(o.by,120),d:crvJ(o.d),h:crvH(o.h)||'20:00',w:o.w?1:0,fin:crvJ(o.fin),l:crZ(o.l,200),X,n}}
const crvFrom=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json)}catch(e){}return {id:decodeURIComponent(d.name.split('/').pop()),uid:String(o.uid||''),...crvSafe(j)}},crvJs=c=>JSON.stringify(crvSafe(c));
function crvEx(){if(!S.crvX){let m=T();while(pd(m).getDay()!==2)m=addD(m,1);const f=addD(m,-28),x=Date.now()-36e5;S.crvX=[{id:'exemplecoursdate01',uid:'x1',...crvSafe({t:'Apprendre à prier',by:'Pasteur Matthias',d:f,h:'20:00',w:1,l:'Salle du premier étage',X:{[addD(m,7)]:{k:'ann',m:'Je serai à la convention avec les jeunes.',at:x,b:1,u:'x1'}}})},{id:'exemplecoursdate02',uid:'x2',...crvSafe({t:'Lire la Bible en entier',by:'Évangéliste Camille',d:addD(f,2),h:'19:00',w:1,l:'https://meet.google.com/abc-defg-hij'})}];S.crvS={exemplecoursdate01:1}}return S.crvX}
const crvL=()=>crReal()?crvD.L:crvEx(),crvGet=id=>crvL().find(c=>c.id===id)||null;
const crvMien=c=>c.uid===crvMoi(),crvTient=c=>crvMien(c)&&crEcr()||crPeut(),crvSuit=c=>!!(S.crvS||{})[c.id];

/* ---------- Les dates ---------- */
const crvEst=(c,d)=>!!c.d&&(c.w?d>=c.d&&(!c.fin||d<=c.fin)&&diff(c.d,d)%7===0:d===c.d);
function crvBase(c,a,b){if(!c.d)return [];if(!c.w)return c.d>=a&&c.d<=b?[c.d]:[];const L=[],z=c.fin&&c.fin<b?c.fin:b;for(let d=a>c.d?addD(c.d,7*Math.ceil(diff(c.d,a)/7)):c.d,n=0;d<=z&&n<160;d=addD(d,7),n++)L.push(d);return L}
/* k : '' comme d'habitude, 'chg' changé, 'mv' la place d'un cours déplacé, 'ann' annulé */
function crvOcc(c,a,b){const L=[],D=new Set(crvBase(c,a,b));Object.keys(c.X).forEach(d=>{if(crvEst(c,d)&&c.X[d].d>=a&&c.X[d].d<=b)D.add(d)});
 D.forEach(d0=>{const x=c.X[d0],o={d0,d:d0,h:c.h,l:c.l,m:'',k:''},va=d=>d>=a&&d<=b;if(!x)return L.push(o);if(x.k==='ann')return va(d0)&&L.push({...o,k:'ann',m:x.m});const y={...o,d:x.d,h:x.h||c.h,l:x.l||c.l,m:x.m,k:crvDif(c,d0,x)?'chg':''};if(va(x.d))L.push(y);if(x.d!==d0&&va(d0))L.push({...o,k:'mv',vers:x.d,h2:y.h,m:x.m})});
 return L.sort((x,y)=>(x.d+x.h).localeCompare(y.d+y.h))}
const crvDif=(c,d0,x)=>x.d!==d0||!!x.h&&x.h!==c.h||!!x.l&&x.l!==c.l;
const crvAv=(c,n=4)=>crvOcc(c,T(),addD(T(),c.w?(n+1)*7+60:800)).filter(o=>o.d>T()||cuMn(o.h)+150>cuNow()).slice(0,n);
const crvNext=c=>crvAv(c,60).find(o=>o.k!=='ann'&&o.k!=='mv')||null;
const crvVit=c=>crvAv(c,1).length>0;
const crvQd=o=>fmtL(o.d)+' à '+hm(o.h),crvHab=c=>c.w?'chaque '+JOURS[pd(c.d).getDay()].toLowerCase()+' à '+hm(c.h):'le '+fmtL(c.d)+' à '+hm(c.h);
const crvMin=s=>s.charAt(0).toLowerCase()+s.slice(1),crvUrl=l=>/^https:\/\/[^\s"'<>]+$/.test(l);
/* Ce qui se passe, en une phrase : la même partout */
function crvDit(c,d0,x,z){if(x.k==='ann')return z&&z!==d0?`Pas de cours du ${fmtL(d0)} au ${fmtL(z)}.`:`Pas de cours le ${fmtL(d0)}.`;if(x.k==='ok')return `Le cours du ${fmtL(d0)} a bien lieu, à ${hm(c.h)}.`;
 const h=x.h||c.h,li=x.l&&x.l!==c.l;if(x.d!==d0)return `Le cours du ${fmtL(d0)} est déplacé au ${fmtL(x.d)}, à ${hm(h)}.${li?' Lieu : '+x.l+(crvUrl(x.l)?'':'.'):''}`;if(h!==c.h)return `Le cours du ${fmtL(d0)} commence à ${hm(h)} au lieu de ${hm(c.h)}.${li?' Lieu : '+x.l+(crvUrl(x.l)?'':'.'):''}`;if(li)return `Le cours du ${fmtL(d0)} change de lieu : ${x.l}${crvUrl(x.l)?'':'.'}`;return `À savoir pour le cours du ${fmtL(d0)}, à ${hm(h)}.`}
const crvLi=c=>c.l?(crvUrl(c.l)?'Lien : ':'Lieu : ')+c.l:'';
const crvPied=c=>[c.by,cuEgN()].filter(Boolean).join(', ');
const crvTx=(c,L)=>[`*${c.t.replace(/\*/g,'')}*`,...L,crvPied(c)].filter(Boolean).join('\n');
const crvTxHab=(c,m)=>crvTx(c,[c.n&&c.n.k==='fin'?'Ce cours est terminé. Merci à chacun.':'Le cours a lieu '+crvHab(c)+(c.w&&c.fin?', jusqu’au '+fmtL(c.fin):'')+'.',c.n&&c.n.k==='fin'?'':crvLi(c),m||'']);
const crvTxD=(c,d0,x,z)=>{const o=x.k==='ann'&&crvNext(c);return crvTx(c,[crvDit(c,d0,x,z),x.m||'',o?'Prochain cours : '+crvQd(o)+'.':''])};

/* ---------- Le serveur ---------- */
const crvP=(id,x)=>'pub/'+chCode()+'/crv'+(id?'/'+id:'')+(x?'/'+x:'');
/* Ce que je suis, même sur un autre appareil : je ne relis que mes propres fiches */
async function crvMes(L){if(!L.length)return {};const t=await idToken(),base='projects/'+FS.split('/projects/')[1].replace(/\/$/,'')+'/',R={};const r=await fetch(FS.replace(/\/$/,'')+':batchGet',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify({documents:L.map(c=>base+crvP(c.id,'p/'+myUid()))})}),j=await r.json().catch(()=>null);if(!r.ok||!Array.isArray(j))throw Object.assign(new Error('cours'),{code:r.status});j.forEach(x=>{if(x.found)R[x.found.name.split('/').slice(-3)[0]]=+gmU(x.found).at||1});return R}
/* Les infos écrites aux inscrits : les dix dernières */
const crvIs=id=>(crReal()?crvD.I:S.crvI||{})[id]||[],crvIde=d=>{const o=gmU(d);let j={};try{j=JSON.parse(o.json)}catch(e){}return {k:d.name.split('/').pop(),m:crZ(j.m,1000),by:crZ(j.by,120),at:+o.at||0,u:String(o.uid||'')}};
async function crvILire(L){const I={};await Promise.all(L.map(async c=>{I[c.id]=(((await fsReq('GET',crvP(c.id,'i')+'?pageSize=20'))||{}).documents||[]).map(crvIde).sort((a,b)=>b.at-a.at)}));return I}
async function crvPull(force){if(!crReal()||!dmOn()||!estOuvert('cours'))return;const v=ui.view,la=!v&&ui.tab==='jour'||v&&/^(crs|crD|cal)$/.test(v.type);if(crvD.busy||!force&&Date.now()-crvD.at<(la?6e4:6e5))return;const D=crvD,n0=D.n,c=chCode();D.busy=1;D.at=Date.now();const sig=()=>JSON.stringify([D.on,D.L,D.I,S.crvS]),was=sig();
 try{const L=(((await fsReq('GET',crvP()+'?pageSize=100'))||{}).documents||[]).map(crvFrom),M=await crvMes(L),I=await crvILire(L.filter(c=>M[c.id]||crvTient(c))).catch(()=>D.I);if(D!==crvD||c!==chCode())return;if(D.n!==n0){D.at=0;return}/* un envoi est parti entre-temps : cette lecture est déjà vieille */
  D.L=L.filter(c=>c.t&&c.d).sort((a,b)=>a.t.localeCompare(b.t,'fr'));D.I=I;D.on=1;/* Un cours effacé : ma trace s'efface aussi */Object.keys(S.crvS||{}).filter(id=>!L.some(c=>c.id===id)).forEach(id=>fsReq('DELETE',crvP(id,'p/'+myUid())).catch(()=>{}));S.crvS=M}
 catch(e){if(dmDenied(e))D.on=0}finally{D.busy=0}if(was!==sig()){save();if(!ui.modal&&!daOccupe()&&la)reRe()}}
{const f=postRender;postRender=function(){f.apply(this,arguments);try{if(!cpageParam()&&!poPage())crvPull()}catch(e){console.warn('cours',e)}}}
setInterval(()=>{if(document.visibilityState==='visible')crvPull()},3e4);
{const f=A.clOut;A.clOut=function(){crvD={on:null,L:[],I:{},at:0,busy:0,n:0};return f.apply(this,arguments)}}
{const f=gmWipe;gmWipe=async function(c,u){for(const id of Object.keys(S.crvS||{}))await fsReq('DELETE','pub/'+c+'/crv/'+id+'/p/'+u).catch(()=>{});for(const x of crvD.L.filter(x=>x.uid===u))for(const i of crvD.I[x.id]||[])await fsReq('DELETE','pub/'+c+'/crv/'+x.id+'/i/'+i.k).catch(()=>{});for(const x of crvD.L.filter(x=>x.uid===u))await fsReq('DELETE','pub/'+c+'/crv/'+x.id).catch(()=>{});return f.apply(this,arguments)}}
/* On relit la fiche juste avant d'écrire : deux personnes peuvent changer deux dates le même jour */
async function crvMut(id,fn){if(!crReal()){const c=crvGet(id);if(!c)return null;fn(c);Object.assign(c,crvSafe(c));save();return c}
 crvD.n++;try{if(voirRetient('PATCH',crvP(id)))await fsReq('PATCH',crvP(id),{});/* « Tout voir » : rien ne part */for(let i=0;i<3;i++){const d=await fsReq('GET',crvP(id));if(!d)return null;const c=crvFrom(d);fn(c);const z=addD(T(),-30);Object.keys(c.X).forEach(k=>{if(k<z&&c.X[k].d<z)delete c.X[k]});Object.assign(c,crvSafe(c));
  try{await poCommit([['maj',crvP(id),{json:crvJs(c),at:Date.now(),uid:c.uid},d.updateTime]])}catch(e){if(i<2&&(e.code===400||e.code===409))continue;throw e}
  crvD.L=crvD.L.map(x=>x.id===id?c:x);return c}return null}finally{crvD.n++}}
const crvNonE=e=>toast(dmDenied(e)?'Le serveur a refusé : ce cours n’est plus à vous.':'Pas enregistré : vérifiez Internet.');
async function crvAvis(id,g='cours'){if(!crReal())return true;try{await fsReq('PATCH',crvP(id,'m/'+poId()),gmF({json:'{"t":"'+g+'"}',at:Date.now(),uid:myUid()}));return true}catch(e){return false}}

/* ---------- La page « Les cours » ---------- */
const crvEt=c=>{const o=crvAv(c,1)[0],n=crvNext(c);if(!o)return 'terminé';if(o.k==='ann')return 'Pas de cours '+fmtL(o.d)+(n?', prochain '+fmtL(n.d):'');if(o.k==='mv')return 'Déplacé au '+crvQd({d:o.vers,h:o.h2});return agUp(crvQd(o))+(o.k==='chg'?', changé':'')};
{const f=vCours;vCours=function(){let h=f.apply(this,arguments);if(!crvOu()||!h.includes('<div class="ertop">'))return h;const L=crvL().filter(c=>crvVit(c)||crvMien(c)).sort((a,b)=>crvSuit(b)-crvSuit(a)||((crvNext(a)||{}).d||'9').localeCompare((crvNext(b)||{}).d||'9'));
 if(L.length)h=h.replace('<div class="ertop">',x=>csC({c:'era0 crvc',i:'cal',k:'b',t:'Les cours à heure fixe',b:(ui.crvAll?L:L.slice(0,4)).map(c=>csLn(`data-a="crDv" data-id="${esc(c.id)}"`,c.t,crvEt(c))).join('')+(L.length>4&&!ui.crvAll?'<button class="csln" data-a="crDall"><i class="dot"></i><span>Voir les autres</span><u>↓</u></button>':'')})+x);
 return crEcr()?h.replace('<button class="n2pl nv" data-a="crNew">Écrire un cours</button>',x=>x+'<button class="n2pl" data-a="crDn">Fixer un jour et une heure</button>'):h}}
A.crDall=()=>{ui.crvAll=1;reRe()};
const crvVa=(type,id)=>{ui.modal=null;ui.view={type,id};render();scrollTo(0,0)};
A.crDv=el=>{const id=el.dataset.id;if((S.crvVu||{})[id]!==undefined||crvGet(id)){(S.crvVu=S.crvVu||{})[id]=Date.now();save()}ui.crvIT=0;crvVa('crD',id);crvPull(Date.now()-crvD.at>1e4)};

/* ---------- La page d'un cours à heure fixe ---------- */
const crvW=h=>`<div class="n2full prw" data-keep="1">${h}</div>`;
function crvLg(c,o,tient){const s=o.k==='ann'?o.m:o.k==='mv'?'Déplacé au '+crvQd({d:o.vers,h:o.h2}):[hm(o.h),o.k==='chg'&&o.l!==c.l?o.l:'',o.k==='chg'&&o.d!==o.d0?'au lieu du '+fmtL(o.d0):'',o.m].filter(Boolean).join(' · ');
 const i=`<i class="${o.k==='ann'||o.k==='mv'?'no':''}">${pd(o.d).getDate()}</i><span><b class="${o.k==='ann'||o.k==='mv'?'crvx':''}">${esc(agUp(fmtL(o.d)))}</b><small>${o.k==='chg'?'<em>Changé</em> ':o.k==='ann'?'<em>Annulé</em> ':''}${esc(s)}</small></span>`;
 return tient?`<button class="crl" data-a="crDc" data-id="${esc(c.id)}" data-d="${o.d0}">${i}<u aria-hidden="true">→</u></button>`:`<div class="crl crvl">${i}</div>`}
/* Une personne inscrite après coup retrouve ici les dernières infos */
function crvInf(c,t){const L=crvSuit(c)||t?crvIs(c.id):[];if(!L.length)return '';const V=ui.crvIT?L:L.slice(0,2);return `<section class="cs prf crvs crvi"><h3>Les infos du cours</h3>${V.map(i=>`<div class="crvin"><small>${esc([i.by,agUp(fmtL(dsIso(i.at).slice(0,10)))].filter(Boolean).join(' · '))}</small><p>${crvLx(i.m)}</p>${t?`<button class="dslk" data-a="crDiX" data-id="${esc(c.id)}" data-k="${esc(i.k)}">Retirer</button>`:''}</div>`).join('')}${L.length>V.length?'<button class="n2btn ol" data-a="crDiT">Voir les infos d’avant</button>':''}</section>`}
A.crDiT=()=>{ui.crvIT=1;reRe()};
/* Un lien écrit dans l'info se touche ; le reste est du texte */
const crvLx=m=>m.split(/(https:\/\/[^\s"'<>]+)/).map((x,i)=>i%2?`<a href="${esc(x)}" target="_blank" rel="noopener noreferrer">${esc(x)}</a>`:esc(x)).join('');
function vCrv(){const c=crvGet(ui.view.id);if(!c){dsTitle('Les cours','Un cours','');return crvW(crReal()&&crvD.on===null&&dmOn()?csNo('Le cours arrive…'):prPic('hall','Les cours','Ce cours n’est plus là','Il a été retiré par la personne qui le donne.')+'<button class="n2btn nv prgo" data-a="crs">Voir les cours</button>')}
 const V=crvAv(c,5),o=V[0],n=crvNext(c),t=crvTient(c),li=o&&!/ann|mv/.test(o.k)?o.l:n?n.l:c.l,fini=!o;dsTitle('Les cours',c.t,c.by);
 const he=fini?erHero('hall','Terminé',c.t,'Merci à chacun.'):o.k==='ann'?erHero('hall',agUp(fmtL(o.d)),'Pas de cours',[o.m,n?'Prochain cours : '+crvQd(n)+'.':''].filter(Boolean).join(' ')):o.k==='mv'?erHero('dawn','Déplacé',agUp(crvQd({d:o.vers,h:o.h2})),'Au lieu du '+fmtL(o.d)+'. '+o.m):erHero(dsGrad(c.t),o.d===T()?'Aujourd’hui':o.k==='chg'?'Changé cette fois':'Prochain cours',agUp(crvQd(o)),[crvUrl(o.l)?'En ligne':o.l,o.m].filter(Boolean).join('. '));
 const gestes=t&&!fini?`<div class="crvg"><button class="n2btn nv" data-a="crDc" data-id="${esc(c.id)}" data-d="${o.d0}" data-k="chg">Changer</button><button class="n2btn ol" data-a="crDc" data-id="${esc(c.id)}" data-d="${o.d0}" data-k="${o.k==='ann'?'ok':'ann'}">${o.k==='ann'?'Il a bien lieu':'Annuler'}</button><button class="n2btn ol crvgl" data-a="crDi" data-id="${esc(c.id)}">Écrire aux inscrits</button></div>`:'';
 const dir=t&&!fini&&o.d===T()&&!/ann|mv/.test(o.k)&&estOuvert('direct')&&dirPeut()&&!dirC?`<button class="n2btn ol" data-a="crDdir" data-id="${esc(c.id)}">Le donner en direct ici</button>`:'';
 return crvW(`<div class="prg dpg2"><div>${he}${gestes}${crvUrl(li)&&!fini&&o.k!=='ann'?`<a class="n2btn ${t?'ol':'nv'}" href="${esc(li)}" target="_blank" rel="noopener noreferrer">Ouvrir le lien du cours</a>`:''}${dir}
 ${!crvMien(c)&&!fini?`<section class="cs prf crvs"><button class="ntsw" role="switch" aria-checked="${crvSuit(c)}" data-a="crDsu" data-id="${esc(c.id)}"><span><b>Je m’inscris à ce cours</b><small>ses infos et ses changements me parviennent, et il entre dans mon agenda</small></span><i></i></button><p class="prs">Personne ne voit la liste des inscrits.</p></section>`:''}${crvInf(c,t)}</div>
 <div class="dpst crst">${V.length?`<section class="cs prf"><h3>${c.w?'Les prochaines dates':'La date'}</h3>${t?'<p class="prs">Touchez une date pour la changer ou l’annuler.</p>':''}<div class="crls">${V.map(x=>crvLg(c,x,t)).join('')}</div></section>`:''}
 ${t?`<section class="cs prf"><h3>L’habitude</h3><p class="prs">${esc(agUp(crvHab(c)))}${c.w&&c.fin?', jusqu’au '+esc(fmtL(c.fin)):''}.${c.l?' '+esc(crvLi(c)):''}</p><button class="n2btn ol" data-a="crDwa" data-id="${esc(c.id)}">Envoyer sur WhatsApp</button><div class="evannb"><button class="dslk" data-a="crDm" data-id="${esc(c.id)}">Modifier le cours</button>${fini?`<button class="dslk" data-a="crDx" data-id="${esc(c.id)}">Retirer ce cours</button>`:`<button class="dslk" data-a="crDf" data-id="${esc(c.id)}">Arrêter ce cours</button>`}</div></section>`:''}<div class="evannb"><button class="dslk" data-a="regles" data-k="coursdates">Comment ça marche ?</button></div></div></div>`)}
A.crDsu=el=>dpCall(async()=>{const c=crvGet(el.dataset.id);if(!c)return;const on=!crvSuit(c);if(crReal()){if(!dmOn()){toast('Votre église doit d’abord vous accueillir dans l’application.');return}crvD.n++;try{await fsReq(on?'PATCH':'DELETE',crvP(c.id,'p/'+myUid()),on?gmF({at:Date.now()}):undefined)}catch(e){toast('Pas enregistré : vérifiez Internet.');return}finally{crvD.n++}}S.crvS=S.crvS||{};if(on){S.crvS[c.id]=Date.now();(S.crvVu=S.crvVu||{})[c.id]=Date.now()}else delete S.crvS[c.id];save();reRe();if(on&&crReal())crvPull(true);toast(on?'C’est noté : le cours est dans votre agenda.':'Ce cours n’est plus dans votre agenda.')});
/* ---------- Écrire aux inscrits : eux seuls lisent et sont prévenus ---------- */
A.crDi=el=>{const c=crvGet(el.dataset.id);if(!c||!crvTient(c))return;ui.crvN={id:c.id,m:'',pr:S.crvPr||'deux'};crvVa('crDi',c.id)};
const crvTxI=(c,m)=>crvTx(c,[m||'…']),crvNK=()=>ui.crvN&&crvLire(ui.crvN,[['cvn_m','m']]);
function vCrvI(){const N=ui.crvN,c=N&&crvGet(N.id);if(!c||!crvTient(c))return A.crs(),'';dsTitle(c.t,'Écrire aux inscrits','eux seuls sont prévenus');return crvW(`<div class="prg dpg2"><section class="cs prf"><h3><label for="cvn_m">Votre info</label></h3><textarea id="cvn_m" rows="5" maxlength="1000" placeholder="Apportez votre Bible et un cahier.">${esc(N.m)}</textarea><p class="prs">Une personne qui s’inscrit plus tard la retrouve sur la page du cours.</p></section>
 <section class="cs prf">${crvPr(N.pr,1)}<h3>Ce que l’on lira</h3><div class="crvpv" id="crvPv">${crvPvT(crvTxI(c,N.m.trim()))}</div><button class="n2btn nv" data-a="crDiOk">Envoyer</button><button class="dslk" data-a="crDv" data-id="${esc(c.id)}">Revenir sans envoyer</button></section></div>`)}
A.crDiOk=()=>dpCall(async()=>{crvNK();formClr();const N=ui.crvN,c=crvGet(N.id),m=N.m.trim();if(!c)return;if(!m){formErr('Écrivez votre info.','#cvn_m');return}const big=N.pr!=='wa',i={k:poId(),m,by:crReal()?dmMe():S.profile.pasteur||meFull(),at:Date.now(),u:crvMoi()};let ok=1;
 if(crReal()){crvD.n++;try{await fsReq('PATCH',crvP(c.id,'i/'+i.k),gmF({json:JSON.stringify({m:i.m,by:i.by}),at:i.at,uid:i.u}))}catch(e){crvNonE(e);return}finally{crvD.n++}const L=[i,...crvIs(c.id)];crvD.I[c.id]=L.slice(0,10);L.slice(10).forEach(x=>fsReq('DELETE',crvP(c.id,'i/'+x.k)).catch(()=>{}));if(big)ok=await crvAvis(c.id,'info')}else{S.crvI=S.crvI||{};S.crvI[c.id]=[i,...crvIs(c.id)].slice(0,10)}
 S.crvPr=N.pr;save();ui.crvN=null;ui.crvIT=0;crvVa('crD',c.id);crvFini(c,crvTxI(c,m),N.pr,ok,'')});
A.crDiX=el=>crMsg('Retirer cette info ?','Elle disparaît de la page du cours. Un message WhatsApp déjà envoyé reste dans le groupe.','Retirer','crDiXOk',el.dataset.id+' '+el.dataset.k);
A.crDiXOk=()=>dpCall(async()=>{const [id,k]=ui.modal.at.split(' ');if(crReal()){crvD.n++;try{await fsReq('DELETE',crvP(id,'i/'+k))}catch(e){crvNonE(e);return}finally{crvD.n++}crvD.I[id]=crvIs(id).filter(i=>i.k!==k)}else S.crvI[id]=crvIs(id).filter(i=>i.k!==k);save();ui.modal=null;modal();reRe();toast('L’info est retirée.')});
/* Le direct existe déjà : on y arrive avec le titre écrit */
A.crDdir=el=>{const c=crvGet(el.dataset.id);if(!c)return;ui.dirO='';ui.dirPq='egl';ui.dirT=c.t;ui.dirK='mes';A.dir()};

/* ---------- Fixer le jour et l'heure ---------- */
A.crDn=()=>{const d=addD(T(),7);ui.crvB={id:'',t:'',by:crReal()?dmMe():S.profile.pasteur||meFull(),d,h:'20:00',w:1,fin:'',l:'',m:'',pr:S.crvPr||'deux'};crvVa('crDe','')};
A.crDm=el=>{const c=crvGet(el.dataset.id);if(!c||!crvTient(c))return;const n=crvAv(c,60).find(o=>crvEst(c,o.d0));ui.crvB={id:c.id,t:c.t,by:c.by,d:c.w&&n?n.d0:c.d,h:c.h,w:c.w,fin:c.fin,l:c.l,m:'',pr:S.crvPr||'deux'};crvVa('crDe',c.id)};
const crvLire=(N,P)=>P.forEach(([i,k])=>{const e=document.getElementById(i);if(e)N[k]=e.value}),crvBK=()=>ui.crvB&&crvLire(ui.crvB,[['cvb_t','t'],['cvb_b','by'],['cvb_d','d'],['cvb_h','h'],['cvb_l','l'],['cvb_f','fin'],['cvb_m','m']]);
const crvPvT=t=>esc(t).replace(/^\*(.*)\*/,'<b>$1</b>'),crvPr=(on,info)=>`<h3>Prévenir</h3><div class="dirq deq" role="radiogroup" aria-label="Comment prévenir">${[['deux','BIGGER et WhatsApp','Un seul texte, pour tout le monde.'],['big','BIGGER seulement','Un avis aux inscrits, et à eux seuls.'],['wa','WhatsApp seulement',info?'L’info reste sur la page du cours, sans avis.':'Le changement se lit ici, sans avis.']].map(([v,t,s])=>`<label><input type="radio" name="crv_pr" value="${v}" ${on===v?'checked':''}><span><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>`;
const crvCh=(a,L,on)=>L.map(([k,l])=>`<button data-a="${a}" data-k="${k}" class="${on(k)?'on':''}" aria-pressed="${!!on(k)}">${l}</button>`).join('');
/* Ce qui change l'habitude se dit ; une faute corrigée dans le titre, non */
const crvBD=(N,c)=>!!c&&(N.h!==c.h||N.w!==c.w||N.l.trim()!==c.l||(N.w?pd(N.d).getDay()!==pd(c.d).getDay():N.d!==c.d)),crvBc=N=>({...crvSafe({...N,t:N.t.trim()||'Votre cours',l:N.l.trim(),fin:N.w?N.fin:''}),n:null});
const crvPvB=()=>{const N=ui.crvB;return crvJ(N.d)&&crvH(N.h)?crvPvT(crvTxHab(crvBc(N),N.m.trim())):'Choisissez le jour et l’heure.'};
function vCrvE(){const N=ui.crvB,c=N&&N.id?crvGet(N.id):null;if(!N||N.id&&(!c||!crvTient(c))||!crEcr()&&!crPeut())return A.crs(),'';const ch=crvBD(N,c);dsTitle('Les cours',c?'Modifier le cours':'Un cours à heure fixe',c?c.t:'on le remplit une fois');
 return crvW(`<div class="prg dpg2"><section class="cs prf"><h3><label for="cvb_t">Le titre</label></h3><input id="cvb_t" maxlength="100" value="${esc(N.t)}" placeholder="Apprendre à prier"><h3><label for="cvb_b">La personne qui le donne</label></h3><input id="cvb_b" maxlength="110" value="${esc(N.by)}">
 <h3>Il revient</h3><div class="gmrx" role="group" aria-label="Il revient">${crvCh('crDw1',[[1,'Chaque semaine'],[0,'Une seule fois']],k=>k===N.w)}</div>
 <h3><label for="cvb_d">${c&&N.w?'À partir du':N.w?'La première fois':'Le jour'}</label></h3><input id="cvb_d" type="date" min="${T()}" value="${esc(N.d)}"><p class="prs" id="cvbJ">${N.w&&crvJ(N.d)?'Tous les '+JOURS[pd(N.d).getDay()].toLowerCase()+'s.':''}</p><h3><label for="cvb_h">L’heure</label></h3><input id="cvb_h" type="time" value="${esc(N.h)}">
 <h3><label for="cvb_l">Le lieu, ou le lien</label></h3><input id="cvb_l" maxlength="200" value="${esc(N.l)}" placeholder="Salle du premier étage, ou https://…" autocomplete="off">${N.w?`<h3><label for="cvb_f">Jusqu’au, si vous le savez</label></h3><input id="cvb_f" type="date" min="${T()}" value="${esc(N.fin)}">`:''}</section>
 <section class="cs prf" id="crvPx">${crvPxB()}</section></div>`)}
const crvPxB=()=>{const N=ui.crvB,c=N.id?crvGet(N.id):null,ch=crvBD(N,c);return `${ch?`<h3><label for="cvb_m">Un mot, si vous voulez</label></h3><textarea id="cvb_m" rows="3" maxlength="400">${esc(N.m)}</textarea>${crvPr(N.pr)}`:''}${!c||ch?`<h3>${c?'Ce que l’on lira':'Le texte pour WhatsApp'}</h3><div class="crvpv" id="crvPv">${crvPvB()}</div>`:''}<button class="n2btn nv" data-a="crDs">Enregistrer</button>${c?'<p class="prs">Pour une seule date, touchez-la plutôt sur la page du cours : l’habitude ne bouge pas.</p>':'<p class="prs">Le cours paraît dans « Les cours » pour toute l’église. Vous pourrez envoyer le texte sur WhatsApp juste après.</p>'}`};
A.crDw1=el=>{crvBK();ui.crvB.w=+el.dataset.k;reRe()};
A.crDs=()=>dpCall(async()=>{crvBK();formClr();const N=ui.crvB,c=N.id?crvGet(N.id):null;N.pr=(document.querySelector('[name=crv_pr]:checked')||{}).value||N.pr;if(!N.t.trim()){formErr('Donnez un titre au cours.','#cvb_t');return}if(!crvJ(N.d)||N.d<T()&&!(c&&!N.w&&N.d===c.d)){formErr('Choisissez un jour à venir.','#cvb_d');return}if(!crvH(N.h)){formErr('Indiquez l’heure.','#cvb_h');return}if(N.w&&N.fin&&N.fin<N.d){formErr('Cette date est avant le premier cours.','#cvb_f');return}
 const ch=crvBD(N,c),v={t:N.t.trim(),by:N.by.trim(),h:N.h,w:N.w,fin:N.w?N.fin:'',l:N.l.trim()},big=ch&&N.pr!=='wa';let r,ok=1;
 if(!c){r={id:poId(),uid:crvMoi(),...crvSafe({...v,d:N.d})};if(crReal()){if(!dmOn()){toast('Votre église doit d’abord vous accueillir dans l’application.');return}crvD.n++;try{await fsReq('PATCH',crvP(r.id)+'?currentDocument.exists=false',gmF({json:crvJs(r),at:Date.now(),uid:r.uid}))}catch(e){crvNonE(e);return}finally{crvD.n++}crvD.L.push(r)}else{crvEx().push(r);save()}}
 else{try{r=await crvMut(c.id,x=>{const meme=x.w&&v.w&&pd(x.d).getDay()===pd(N.d).getDay();/* Le même jour de la semaine : ce qui était prévu date par date reste */Object.assign(x,v,{d:meme&&N.d>x.d&&crvEst(x,N.d)?x.d:N.d});Object.keys(x.X).forEach(d=>{if(!crvEst(x,d))delete x.X[d]});if(ch)x.n={k:'hab',at:Date.now(),m:N.m.trim(),b:big?1:0,u:crvMoi()}})}catch(e){crvNonE(e);return}if(!r){toast('Ce cours n’est plus là.');A.crs();return}if(big)ok=await crvAvis(r.id)}
 const m=N.m.trim();if(ch){S.crvPr=N.pr;save()}ui.crvB=null;crvVa('crD',r.id);crvFini(r,crvTxHab(r,ch?m:''),!c?'wa':ch?N.pr:'',ok,!c?'Le cours est fixé.':'')});
A.crDf=el=>{const c=crvGet(el.dataset.id);if(c){ui.modal={type:'crDf',id:c.id};modal()}};
A.crDfOk=()=>dpCall(async()=>{const id=ui.modal.id;let r;try{r=await crvMut(id,x=>{const h=addD(T(),-1);if(x.w&&x.d<=h)x.fin=h;else{x.w=0;x.fin='';x.d=h}x.X={};x.n={k:'fin',at:Date.now(),m:'',b:1,u:crvMoi()}})}catch(e){crvNonE(e);return}if(!r)return;const ok=await crvAvis(id);ui.modal=null;crvVa('crD',id);crvFini(r,crvTxHab(r,''),'deux',ok,'')});
A.crDx=el=>crMsg('Retirer ce cours ?','Il disparaît de la liste pour toute l’église.','Retirer','crDxOk',el.dataset.id);
A.crDxOk=()=>dpCall(async()=>{const id=ui.modal.at;if(crReal()){crvD.n++;try{for(const i of crvIs(id))await fsReq('DELETE',crvP(id,'i/'+i.k));await fsReq('DELETE',crvP(id))}catch(e){crvNonE(e);return}finally{crvD.n++}crvD.L=crvD.L.filter(c=>c.id!==id)}else S.crvX=crvEx().filter(c=>c.id!==id);save();ui.modal=null;A.crs();toast('Le cours est retiré.')});

/* ---------- Changer une date, ou l'annuler ---------- */
A.crDc=el=>{const c=crvGet(el.dataset.id);if(!c||!crvTient(c))return;const d0=crvEst(c,el.dataset.d)?el.dataset.d:(crvAv(c,1)[0]||{}).d0;if(!d0)return;const x=c.X[d0],k=el.dataset.k||(x&&x.k!=='ok'?x.k:'chg');ui.crvF={id:c.id,d0,k,nd:x?x.d:d0,h:x&&x.h||c.h,l:x&&x.l||c.l,n:1,fin:'',m:x&&x.k===k?x.m:'',pr:S.crvPr||'deux'};crvVa('crDc',c.id)};
const crvFK=()=>ui.crvF&&crvLire(ui.crvF,[['cvf_d','nd'],['cvf_h','h'],['cvf_l','l'],['cvf_f','fin'],['cvf_m','m']]);
const crvFz=N=>N.n===0?N.fin>N.d0?N.fin:N.d0:addD(N.d0,7*(N.n-1)),crvFD=(N,c)=>N.k==='ann'&&c.w?crvBase(c,N.d0,crvFz(N)).slice(0,52):[N.d0];
const crvFx=(N,c)=>({k:N.k,d:N.k==='chg'&&crvJ(N.nd)||N.d0,h:N.k==='chg'&&N.h!==c.h?crvH(N.h):'',l:N.k==='chg'&&N.l.trim()!==c.l?N.l.trim():'',m:N.m.trim()});
const crvPose=(c,N,o={})=>{const x=crvFx(N,c);crvFD(N,c).forEach(d=>{c.X[d]={...x,d:N.k==='ann'?d:x.d,...o}});return c};
function crvFt(N,c){const D=crvFD(N,c),y=crvPose({...c,X:{...c.X}},N);return crvTxD(y,N.d0,crvFx(N,c),D[D.length-1])}
function vCrvC(){const N=ui.crvF,c=N&&crvGet(N.id);if(!c||!crvTient(c))return A.crs(),'';const J=JOURS[pd(N.d0).getDay()].toLowerCase(),B=[...new Set([N.d0,...crvAv(c,8).filter(o=>crvEst(c,o.d0)).map(o=>o.d0)])].sort().slice(0,4),x=c.X[N.d0];dsTitle(c.t,N.k==='ann'?'Annuler un cours':N.k==='ok'?'Comme d’habitude':'Changer un cours','l’habitude ne bouge pas');
 return crvW(`<div class="prg dpg2"><section class="cs prf">${B.length>1?`<h3>Quel cours ?</h3><div class="gmrx" role="group" aria-label="Quel cours">${crvCh('crDcD',B.map(d=>[d,esc(agUp(pd(d).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})))]),k=>k===N.d0)}</div>`:''}
 <h3>${esc(agUp(fmtL(N.d0)))}</h3><div class="gmrx" role="group" aria-label="Ce jour-là">${crvCh('crDcK',[['chg','Changer'],['ann','Pas de cours'],...(x&&x.k!=='ok'?[['ok','Comme d’habitude']]:[])],k=>k===N.k)}</div>
 ${N.k==='chg'?`<p class="prs">Changez seulement ce qui est différent.</p><h3><label for="cvf_d">Le jour</label></h3><input id="cvf_d" type="date" min="${T()}" value="${esc(N.nd)}"><h3><label for="cvf_h">L’heure</label></h3><input id="cvf_h" type="time" value="${esc(N.h)}"><p class="prs">D’habitude : ${esc(hm(c.h))}.</p><h3><label for="cvf_l">Le lieu, ou le lien</label></h3><input id="cvf_l" maxlength="200" value="${esc(N.l)}" autocomplete="off">`:''}
 ${N.k==='ann'&&c.w?`<h3>Pour combien de ${J}s ?</h3><div class="gmrx" role="group" aria-label="Pour combien de temps">${crvCh('crDcN',[[1,'1'],[2,'2'],[3,'3'],[0,'Jusqu’à une date']],k=>k===N.n)}</div>${N.n?'':`<input id="cvf_f" type="date" min="${addD(N.d0,7)}" max="${addD(N.d0,357)}" value="${esc(N.fin)}" aria-label="Jusqu’à quelle date" class="cuinn">`}<p class="prs">Le cours reprend tout seul ensuite.</p>`:''}
 <h3><label for="cvf_m">${N.k==='ann'?'Pourquoi ? Si vous voulez':'Un mot, si vous voulez'}</label></h3><textarea id="cvf_m" rows="3" maxlength="400" placeholder="${N.k==='ann'?'Je serai en déplacement.':''}">${esc(N.m)}</textarea></section>
 <section class="cs prf">${crvPr(N.pr)}<h3>Ce que l’on lira</h3><div class="crvpv" id="crvPv">${crvPvF()}</div><button class="n2btn nv" data-a="crDcOk">${N.k==='ann'?'Annuler et prévenir':'Enregistrer et prévenir'}</button><button class="dslk" data-a="crDv" data-id="${esc(c.id)}">Revenir sans rien changer</button></section></div>`)}
const crvPvF=()=>{const N=ui.crvF,c=crvGet(N.id);return crvPvT(crvFt(N,c))};
A.crDcD=el=>{crvFK();const N=ui.crvF;A.crDc({dataset:{id:N.id,d:el.dataset.k,...((crvGet(N.id)||{X:{}}).X[el.dataset.k]||N.k==='ok'?{}:{k:N.k})}})};
A.crDcK=el=>{crvFK();ui.crvF.k=el.dataset.k;formClr();reRe()};A.crDcN=el=>{crvFK();const N=ui.crvF;N.n=+el.dataset.k;if(!N.n&&!(N.fin>N.d0))N.fin=addD(N.d0,21);reRe()};
/* Le texte suit ce que l'on écrit, sans redessiner la page */
document.addEventListener('input',e=>{const i=e.target&&e.target.id||'',v=ui.view&&ui.view.type;if(v==='crDi'&&i==='cvn_m'&&ui.crvN){crvNK();const p=document.getElementById('crvPv'),c=crvGet(ui.crvN.id);if(p&&c)p.innerHTML=crvPvT(crvTxI(c,ui.crvN.m.trim()))}
 if(v==='crDc'&&/^cvf_/.test(i)&&ui.crvF){crvFK();const p=document.getElementById('crvPv');if(p)p.innerHTML=crvPvF()}
 if(v==='crDe'&&/^cvb_/.test(i)&&ui.crvB){crvBK();const N=ui.crvB,b=document.getElementById('crvPx'),j=document.getElementById('cvbJ');if(j)j.textContent=N.w&&crvJ(N.d)?'Tous les '+JOURS[pd(N.d).getDay()].toLowerCase()+'s.':'';if(i==='cvb_m'){const p=document.getElementById('crvPv');if(p)p.innerHTML=crvPvB()}else if(b)b.innerHTML=crvPxB()}});
document.addEventListener('change',e=>{if(e.target&&e.target.name==='crv_pr'){const v=ui.view&&ui.view.type,N=v==='crDe'?ui.crvB:v==='crDi'?ui.crvN:ui.crvF;if(N)N.pr=e.target.value}});
A.crDcOk=()=>dpCall(async()=>{crvFK();formClr();const N=ui.crvF,c=crvGet(N.id);if(!c)return;if(N.k==='chg'){if(!crvJ(N.nd)||N.nd<T()){formErr('Choisissez un jour à venir.','#cvf_d');return}if(!crvH(N.h)){formErr('Indiquez l’heure.','#cvf_h');return}const x=crvFx(N,c);if(!crvDif(c,N.d0,x)&&!x.m){formErr('Changez le jour, l’heure ou le lieu, ou écrivez un mot.','#cvf_h');return}}
 if(N.k==='ann'&&!N.n&&!(N.fin>N.d0)){formErr('Choisissez la dernière date.','#cvf_f');return}
 const big=N.pr!=='wa',D=crvFD(N,c),x=crvFx(N,c);let r;try{r=await crvMut(N.id,y=>{crvPose(y,N,{at:Date.now(),b:big?1:0,u:crvMoi()});})}catch(e){crvNonE(e);return}if(!r){toast('Ce cours n’est plus là.');A.crs();return}
 const ok=big?await crvAvis(r.id):1;S.crvPr=N.pr;save();ui.crvF=null;crvVa('crD',r.id);crvFini(r,crvTxD(r,N.d0,x,D[D.length-1]),N.pr,ok,'')});

/* ---------- Le texte, prêt pour WhatsApp ---------- */
/* L'enregistrement est déjà fait quand WhatsApp s'ouvre : on n'annonce jamais ce qui n'est pas gardé */
function crvFini(c,tx,pr,ok,mot){const s=!ok?'C’est enregistré et visible ici, mais l’avis n’est pas parti : vérifiez Internet.':mot||(pr==='big'||pr==='deux'?'C’est enregistré. Les personnes inscrites sont prévenues.':'C’est enregistré.');if(pr!=='wa'&&pr!=='deux'){toast(s);return}ui.modal={type:'crDw',tx,s};modal()}
/* La dernière nouvelle encore utile, sinon le rendez-vous lui-même */
A.crDwa=el=>{const c=crvGet(el.dataset.id);if(!c)return;const o=crvAv(c,1)[0],x=o&&c.X[o.d0];ui.modal={type:'crDw',tx:x?crvTxD(c,o.d0,x):crvTxHab(c,''),s:''};modal()};
A.crDcp=async()=>{const t=(ui.modal||{}).tx;try{await navigator.clipboard.writeText(t);toast('Le texte est copié.')}catch(e){toast('Touchez longuement le texte pour le copier.')}};
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||!/^crD[wf]$/.test(M.type))return f.apply(this,arguments);if(M.type==='crDf')return fenN('Arrêter ce cours ?','<p class="lead">Il n’aura plus lieu. Les personnes inscrites sont prévenues, et il sort de leur agenda.</p><button class="n2btn nv" data-a="crDfOk">Arrêter ce cours</button><button class="n2btn ol" data-a="close">Le garder</button>');
 fenN('Envoyer sur WhatsApp',`${M.s?`<p class="lead" role="status">${esc(M.s)}</p>`:''}<div class="crvpv">${crvPvT(M.tx)}</div><p class="prs">WhatsApp s’ouvre avec ce texte. Choisissez votre groupe, puis envoyez.</p><a class="n2btn nv" href="https://wa.me/?text=${encodeURIComponent(M.tx)}" target="_blank" rel="noopener">Ouvrir WhatsApp</a><button class="n2btn ol" data-a="crDcp">Copier le texte</button>`)}}

/* ---------- Un cours ouvert à tous par un lien a déjà sa date (76) : même façon de prévenir ---------- */
const crvOuv=(o,l)=>{ui.modal={type:'crDw',tx:crvTx({t:o.t,by:o.by},l),s:''};modal()};
{const f=A.ouvXOk;A.ouvXOk=async function(){const o=ouvGet((ui.view||{}).id),vif=o&&o.ok===1&&!ouvVit(o)&&o.d>Date.now();await f.apply(this,arguments);if(vif&&!ouvGet(o.id))crvOuv(o,[`Le rendez-vous du ${fmtL(dsIso(o.d).slice(0,10))} est annulé.`])}}
{const f=A.ouvNOk;A.ouvNOk=async function(){const o=ui.view&&ui.view.id&&ouvGet(ui.view.id),av=o&&o.ok===1?o.d:0;await f.apply(this,arguments);if(av&&o.ok===1&&o.d!==av&&ui.view&&ui.view.type==='ouv'){const q=m=>fmtL(dsIso(m).slice(0,10))+' à '+hm(new Date(m).toTimeString().slice(0,5));crvOuv(o,[`Le rendez-vous du ${q(av)} est déplacé au ${q(o.d)}.`])}}}

/* ---------- Dans l'agenda, et sur l'Accueil ---------- */
const crvMiens=()=>crvOu()?crvL().filter(c=>crvSuit(c)||crvMien(c)):[];
{const f=calItems;calItems=function(a,b){const L=f.apply(this,arguments);let R=L;try{const long=diff(a,b)>120;crvMiens().forEach(c=>{let vu=0;crvOcc(c,a,b).forEach(o=>{if(long&&!o.k&&vu++)return;R=R===L?L.slice():R;R.push({d:o.d,time:/ann|mv/.test(o.k)?'':o.h,title:(o.k==='ann'?'Annulé : ':o.k==='mv'?'Déplacé au '+fmtL(o.vers)+' : ':'')+c.t,kind:'cours',id:c.id,src:'crv'})})})}catch(e){console.warn('cours',e)}return R===L?L:R.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')))}}
{const f=dsAct;dsAct=function(x){return x.src==='crv'?`data-a="crDv" data-id="${esc(x.id)}"`:f(x)}}
{const f=calRow;calRow=function(x){const h=f(x);return x.src==='crv'?h.replace(/data-a="calEv" data-id="[^"]*" data-k="[^"]*"/,`data-a="crDv" data-id="${esc(x.id)}"`):h}}
/* Ce que je n'ai pas encore lu, et qui ne vient pas de moi */
function crvNv(){const L=[],me=crvMoi();crvMiens().forEach(c=>{const vu=+(S.crvVu||{})[c.id]||+(S.crvS||{})[c.id]||0,n=c.n,nf=crvIs(c.id).find(i=>i.u!==me&&i.at>vu),bon=x=>x.b&&x.u!==me&&x.at>vu;if(nf)L.push({c,at:nf.at,t:c.t+' : '+(nf.m.length>90?nf.m.slice(0,88).trim()+'…':nf.m)});if(n&&bon(n)&&Date.now()-n.at<14*864e5){L.push({c,at:n.at,t:n.k==='fin'?'« '+c.t+' » est terminé':'« '+c.t+' » a lieu '+crvHab(c)});return}
  const X=Object.entries(c.X).filter(([d,x])=>crvEst(c,d)&&(d>=T()||x.d>=T())&&bon(x)).sort(([a],[b])=>a.localeCompare(b));if(X[0])L.push({c,at:X[0][1].at,t:c.t+' : '+crvMin(crvDit(c,X[0][0],X[0][1],X.length>1&&X.every(([,x])=>x.k==='ann'&&x.at===X[0][1].at)?X[X.length-1][0]:'').replace(/\.$/,''))})});return L.sort((a,b)=>b.at-a.at)}
{const f=dsAtt;dsAtt=function(R){let L=[];try{L=crvNv().slice(0,2).map(x=>({t:x.t,a:`data-a="crDv" data-id="${esc(x.c.id)}"`,l:'Lire'}))}catch(e){console.warn('cours',e)}return [...L,...f(R)]}}
{const f=srchMods;srchMods=function(){return [...f.apply(this,arguments),...(crvOu()?[['Les cours à heure fixe','inscrire inscription inscrits cours horaire jour heure annuler reporter changer pas de cours absent prevenir whatsapp','crs','',1]]:[])]}}
{const f=ntGo;ntGo=function(g){if(String(g)!=='cours'||!dmOn()||!estOuvert('cours'))return f(g);const go=()=>{const x=crvNv()[0];x?A.crDv({dataset:{id:x.c.id}}):A.crs()};crvPull(true).then(go,go)}}
{const f=ntConvs;ntConvs=function(){const L=f();if(crvOu()&&!L.some(x=>x.id==='cours'))L.push({id:'cours',ti:'Les infos et les changements de mes cours',f:'cul',g:'C',c:'bl',d:'toujours'});return L}}

/* ---------- Les pages ---------- */
{const f=render0;render0=function(){const t=(ui.view||{}).type;if(!/^crD[eci]?$/.test(t||'')||cpageParam())return f.apply(this,arguments);tabs();const h=t==='crD'?vCrv():t==='crDe'?vCrvE():t==='crDi'?vCrvI():vCrvC();if(ui.view.type!==t)return;document.getElementById('main').innerHTML=h;modal()}}
NAV.push('crDv','crDn','crDm','crDc','crDi','crDdir');
{const f=TRI.cours.v;TRI.cours.v=v=>f(v)||/^crD[eci]?$/.test(v.type)}TRI.cours.r.push('coursdates');
VRE.cours[0]=VRE.cours[0].replace('(crs|crp)','(crs|crp|crv)');

/* ---------- Comment et pourquoi ---------- */
{const i=REGLES.findIndex(x=>x[0]==='ecouter');REGLES.splice(i<0?1:i,0,['coursdates','Un cours à heure fixe','Il arrive qu’un cours change. On l’écrit une fois, et chacun le sait.',[
 ['Fixer le cours','Plus, « Les cours », puis « Fixer un jour et une heure ». Un ministre le remplit une seule fois.','Le rendez-vous revient tout seul, sans rien réécrire.'],
 ['Changer ou annuler','Ouvrez le cours, puis « Changer » ou « Annuler ». Une seule date, ou plusieurs semaines. La personne qui le donne ou le ministre principal peut le faire.','Un imprévu ne dérègle pas l’habitude : elle reprend toute seule.'],
 ['Prévenir','Écrivez votre mot une fois, puis choisissez BIGGER, WhatsApp ou les deux.','Personne ne se déplace pour rien, même sans l’application.'],
 ['Sur WhatsApp','WhatsApp s’ouvre avec le texte prêt. Vous choisissez le groupe et vous envoyez.','L’application n’écrit jamais seule dans vos groupes.'],
 ['Écrire aux inscrits','Sur la page du cours, « Écrire aux inscrits ». Eux seuls lisent l’info et sont prévenus.','Une personne qui s’inscrit plus tard retrouve les dernières infos.'],
 ['Je m’inscris','Le cours entre dans votre agenda, avec ses infos et ses changements. Personne ne voit la liste des inscrits.','Chacun reçoit ce qui le concerne, et seulement cela.']]])}
