/* ============ ÉCOUTER : UNE SEULE PORTE, UN REPLAY PAR JOUR, UN REPLAY DEVIENT UN COURS (30 déc. 2026) ============
   1. Plus › « Écouter » rassemble le direct, les replays et les cours. Un outil fermé n'y paraît pas.
   2. Un seul replay par jour, dans la tuile de l'Accueil qui défile, au moment que la personne a choisi. L'application ne devine rien.
   3. Un replay devient un cours sans être enregistré deux fois. Pour soi : aucune autorisation, rien ne part. Pour l'église : le ministre principal publie. */

/* ---------- Les replays ---------- */
/* Un message que l'on peut réécouter : il a un son, et ce n'est pas un direct à venir */
function rjOk(o){return !!(o&&o.so&&!reDirectOn(o.so)&&!reFini(o.so))}
const rjTri=L=>L.filter(rjOk).sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))||(b.at||0)-(a.at||0));
/* Ceux que j'ai partagés, puis ceux que l'on m'a partagés */
const rjTous=()=>rjTri([...(dpReal()||ui.role==='pasteur'?dpMine().filter(s=>s.share&&s.share.so).map(s=>({id:s.share.pid,me:1,at:s.share.sent,...dpOut(s)})):[]),...dpGot()]);
const rjAt=o=>o.me?`data-a="deOuvre" data-id="${esc(o.id)}" data-k="me"`:`data-a="deOuvre" data-id="${esc(o.id)}"`;

/* ---------- Le replay du jour ---------- */
const RJH=[['tout','À tout moment','Il reste là toute la journée',0,24,'À réécouter aujourd’hui'],['matin','Le matin','7 h à 9 h',7,9,'Ce matin, à réécouter'],['midi','À midi','12 h à 14 h',12,14,'Ce midi, à réécouter'],['retour','Au retour','17 h à 19 h',17,19,'Sur le retour, à réécouter'],['soir','Le soir','21 h à 23 h',21,23,'Ce soir, à réécouter'],['jamais','Jamais','Les replays restent dans Écouter',0,0,'']];
const rjH=()=>RJH.find(x=>x[0]===S.rjH)||RJH[0];
const rjLa=()=>{const [,,,a,b]=rjH(),h=new Date().getHours();return h>=a&&h<b};
/* Un message partagé depuis moins de deux jours passe d'abord ; ensuite, un autre chaque jour, à tour de rôle */
function rjJour(){const L=rjTri(dpGot()),n=L.find(o=>Date.now()-(o.at||0)<1728e5);if(n)return n;const j=Math.round(Date.parse(T()+'T12:00:00Z')/864e5);return L[j%L.length]||null}
function rjSlide(){try{if(!rjLa())return null;const o=rjJour();if(!o||reP.k===reKey(o.so))return null;const m=rjH()[0]!=='tout';
 return {m,h:dsPic(dsGrad(o.t),'',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>${rjH()[5]}</span><span class="dstt">${esc(o.t)}</span><span class="dsst">${esc([o.by,o.so.du?reDit(o.so.du):''].filter(Boolean).join(', '))}</span></span>`,'n2une n2jour rjsl',rjAt(o))}}catch(e){return null}}
/* L'heure choisie arrive ou passe pendant que l'Accueil est ouvert */
{let av=null;setInterval(()=>{let k;try{k=rjLa()+T()}catch(e){return}if(av===null||av===k){av=k;return}const a=document.activeElement;if(document.visibilityState!=='visible'||ui.modal||a&&/INPUT|TEXTAREA/.test(a.tagName))return;av=k;if(!ui.view&&ui.tab==='jour'&&!ui.inEsp&&!cpageParam())reRe()},30000)}
A.rjQ=()=>{ui.modal={type:'rjQ'};modal()};
A.rjQOk=el=>{S.rjH=el.dataset.k;save();ui.modal=null;reRe();toast(S.rjH==='jamais'?'Aucun replay sur votre Accueil.':'C’est choisi : '+rjH()[1].toLowerCase()+'.')};

/* ---------- La page ---------- */
A.eco=()=>{ui.modal=null;ui.view={type:'eco'};render();scrollTo(0,0);if(estOuvert('direct')&&dirOk())dirPull(true);dpPull()};
A.ecoR=()=>{ui.modal=null;ui.view={type:'ecoR'};render();scrollTo(0,0);dpPull()};
const ecoLn=(a,i,c,t,s,b='')=>`<button class="prx ecol" data-a="${a}"><i class="${c}">${N2(i,22)}</i><span><b>${esc(t)}</b><small>${esc(s)}</small></span>${b||'<em class="f" aria-hidden="true">→</em>'}</button>`;
const ecoDir=()=>estOuvert('direct')&&dirOk(),ecoIci=()=>ecoDir()||estOuvert('cours')||estOuvert('radio')||rjTous().length>0;
const RJI='<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4"/><path d="M10.500 9v6l4.500-3z" fill="currentColor"/>';
function vEco(){dsTitle('Plus','Écouter','');const o=ecoDir()?dirC?dirC.o:dirNow():null,R=rjTous(),r=estOuvert('cours')?crReprend():null;
 return `<div class="n2full prw" data-keep="1"><div class="cs prf ecop"><div class="prol">${ecoDir()?ecoLn('dir',DIRI.onde,'b','En direct',o?[o.t,o.by].filter(Boolean).join(', '):'Rien pour le moment. On peut commencer ici.',o?'<em>Maintenant</em>':''):''}${estOuvert('radio')?ecoLn('rad',RADI,'v','La radio de l’église',radL().length?'Chants et prédications, quand vous voulez':'Elle se prépare'):''}${ecoLn('ecoR',RJI,'y','Les replays',R[0]?'Le dernier : '+R[0].t:'Les prédications à réécouter')}${estOuvert('cours')?ecoLn('crs',ERI.book,'g','Les cours',r?'Reprendre : '+r.t:'Ceux de l’église, et les miens'):''}</div></div>
 <div class="cs prf ecop"><h3>Un replay par jour, sur l’Accueil</h3><div class="prol">${ecoLn('rjQ',ERI.sun,'y',rjH()[1],rjH()[2])}</div></div></div>`}
function vEcoR(){dsTitle('Écouter','Les replays','');const L=rjTous();return `<div class="n2full prw" data-keep="1">${L.length?`<div class="cs prf ecop"><div class="prol ecls">${ecTour(L,'rj',o=>`<button class="prx ecol" ${rjAt(o)}><i class="y">${N2(VOI.play,22)}</i><span><b>${esc(o.t)}</b><small>${esc([o.me?'le mien':o.by,o.d?fmtS(o.d):'',o.so.du?reDit(o.so.du):''].filter(Boolean).join(' · '))}</small></span><em class="f" aria-hidden="true">→</em></button>`)}</div></div>`:prPic('hall','Les replays','Rien à réécouter pour le moment','Quand un ministre partage une prédication avec le son, elle vient ici.')}</div>`}
{const f=render0;render0=function(){const v=ui.view&&ui.view.type;if(v!=='eco'&&v!=='ecoR'||cpageParam())return f.apply(this,arguments);tabs();const h=v==='eco'?vEco():vEcoR();document.getElementById('main').innerHTML=h;modal()}}
NAV.push('eco','ecoR');
/* Plus : « Écouter » prend la place de « En direct », qui est sa première ligne */
{const f=vPlus;vPlus=function(){const h=f.apply(this,arguments).replace(/<button data-a="dir" data-k=""><span>(?:(?!<\/button>)[\s\S])*?<\/span>En direct<\/button>/,'');if(!ecoIci())return h;const b=`<button data-a="eco" data-k=""><span>${N2(DIRI.onde,24)}</span>Écouter</button>`,i=h.indexOf('<b>Mes outils</b>');if(i<0)return h;const j=h.indexOf('</div>',h.indexOf('<div class="n2rac">',i));return h.slice(0,j)+b+h.slice(j)}}
{const f=srchMods;srchMods=function(){return [...f.apply(this,arguments),...(ecoIci()?[['Écouter','ecouter audio son replay reecouter predication message direct','eco','',1],['Les replays','replay reecouter predication message audio son','ecoR','',1]]:[])]}}

/* ---------- Un replay devient un cours ---------- */
/* Mes cours à moi : seulement ici, jamais envoyés à l'église. Leur son reste celui de la prédication : si elle n'est plus partagée, il s'arrête. */
function crMoi(){return (S.crsM||[]).map(c=>({id:c.id,uid:c.uid,at:c.at,moi:1,...crSafe(c)}))}
{const f=crGet;crGet=v=>f(v)||!v.rl&&!v.br&&crMoi().find(c=>c.id===v.id)||undefined}
{const f=crReprend;crReprend=()=>{const a=f(),b=crMoi().filter(c=>crVu(c)&&!crFini(c)).sort((x,y)=>crV(y.id).at-crV(x.id).at)[0];return !b?a:!a||crV(b.id).at>crV(a.id).at?b:a}}
const rjMo=so=>so.k==='fic'?reMo(so.mo):[],rjEst=o=>o&&(o.mien||o.me);
/* Les leçons : une par moment, ou tout le message */
function rjLec(o,f){const so=o.so,M=rjMo(so),nu=x=>{const y={...so,mo:[],...x};return y};
 if(f!=='mo'||M.length<2)return [{i:crNo(),t:o.t,x:'',rf:o.vr||'',so:{...so,mo:rjMo(so)}}];
 return M.map(([s,t],i)=>{const a=i?s:0,b=M[i+1]?M[i+1][0]:so.du||0;return {i:crNo()+i,t,x:'',rf:i?'':o.vr||'',so:nu({s0:a,...(b>a?{s1:b,du:b-a}:{du:0})})}}).filter((l,i,L)=>!L[i+1]||L[i+1].so.s0>l.so.s0)}
const rjBr=q=>q==='egl'?crBr().filter(b=>(b.L||[]).length<30):S.crsM||[];
A.crRj=()=>{const o=dpCur();if(!o||!rjOk(o))return;const n=rjMo(o.so).length>1;ui.modal={type:'crRj',e:crEcr()?1:2,q:'moi',f:n?'mo':'un',o};modal()};
A.crRjQ=el=>{ui.modal.q=el.dataset.k;ui.modal.f=rjMo(ui.modal.o.so).length>1?'mo':'un';modal()};
A.crRjS=()=>{ui.modal.e=2;modal()};A.crRjR=()=>{ui.modal.e=1;modal()};
A.crRjF=el=>{ui.modal.f=el.dataset.k;ui.modal.aj=el.dataset.id||'';modal()};
A.crRjA=()=>{ui.modal.ac=!ui.modal.ac;modal()};
A.crRjOk=()=>dpCall(async()=>{const M=ui.modal,o=M.o,egl=M.q==='egl',R=dpReal();formClr();if(egl&&!rjEst(o)&&!M.ac){formErr('Demandez d’abord son accord à la personne qui a prêché.','[data-a=crRjA]');return}
 if(egl&&R&&!dmOn()){toast('Connectez-vous à votre église.');return}if(egl&&reE){toast('Un autre enregistrement est en route.');return}
 const L=rjLec(o,M.f==='aj'?(rjMo(o.so).length>1?'mo':'un'):M.f),B=egl?crBr():S.crsM||(S.crsM=[]);let b=M.f==='aj'?B.find(x=>x.id===M.aj):null;const neuf=!b;
 if(b&&b.L.length+L.length>30){toast('Ce cours aurait plus de trente leçons.');return}
 if(b&&b.L.length===1&&!b.L[0].t&&!b.L[0].x&&!b.L[0].so)b.L=[];
 if(neuf){b={id:prId(),t:o.t,d:'',by:o.by||'',at:Date.now(),L:[],...(egl?{}:{uid:R?myUid():'moi'})};B.push(b)}
 if(egl){/* u = le compte de la personne qui a prêché : elle répondra elle-même si le cours s'ouvre au réseau */const v=b.rp&&b.rp.q==='dit'?b.rp:null,n=rjEst(o)?null:{by:o.by||'',u:R&&o.uid||''};b.rp=!v&&!n?{by:o.by||'',q:'moi'}:v&&n&&(v.u||'')!==n.u?{by:[...new Set([v.by,n.by])].filter(Boolean).join(' et '),q:'dit'}:{...(v||n),q:'dit'}}
 b.L.push(...L);b.at=Date.now();ui.modal=null;
 if(!egl){save();pushNav();A.crP({dataset:{id:b.id}});toast(neuf?'Votre cours est prêt. Vous seul le voyez.':'Ajouté à votre cours.');return}
 /* Pour l'église, le son est copié dans le cours : retirer la prédication ne coupe pas le cours, et chacun peut l'entendre */
 const cop=R&&o.so.k==='fic'&&!o.so.dem;if(cop)L.forEach(l=>{l.so0=l.so;delete l.so});save();pushNav();ui.view={type:'crE',id:b.id,l:L[0].i};render();scrollTo(0,0);if(!cop){toast(crPeut()?"Relisez-le, puis publiez-le.":"Relisez-le, puis proposez-le.");return}
 const E=reE={s:b.id+L[0].i,r:(o.so.n||1)*REPART,x:0},id=prId().replace(/[^a-z0-9]/g,'').slice(0,16);reRe();let er=0,f=null;
 try{f=await reBlob({so:o.so,c:chCode()});E.r=f.size;er=await reMonte('pub/'+chCode()+'/crs/'+b.id+'/s/'+id+'_',{b:f},E)}catch(e){er=e||1}reE=null;
 if(er){b.L=b.L.filter(l=>!L.includes(l));if(neuf)S.crsD=crBr().filter(x=>x!==b);save();if(ui.view&&ui.view.type==='crE'&&ui.view.id===b.id)neuf?A.crs():reRe();toast(er==='x'?'C’est annulé.':'Le son n’a pas pu être copié. Le cours n’est pas créé : recommencez avec Internet.');return}
 L.forEach(l=>{const {s0,s1}=l.so0;l.so={k:'fic',f:'crs',p:b.id,id,n:Math.ceil(f.size/REPART),ty:o.so.ty,du:l.so0.du,mo:l.so0.mo||[],...reSeg({s0,s1})};delete l.so0});save();reRe();toast('Le cours est prêt à relire.')});
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||!/^(rjQ|crRj)$/.test(M.type))return f.apply(this,arguments);
 const rad=(a,on,t,s,at='')=>`<button class="prx ${on?'on':''}" role="radio" aria-checked="${!!on}" data-a="${a}" ${at}><span><b>${esc(t)}</b><small>${esc(s)}</small></span>${on?N2(CRI.ok,20):''}</button>`,G=(l,h)=>`<div class="prol" role="radiogroup" aria-label="${l}">${h}</div>`;
 if(M.type==='rjQ')return fenN('Quand vous proposer un replay ?','<p class="lead">Un seul par jour, sur l’Accueil. Vous choisissez.</p>'+G('Le moment',RJH.map(x=>rad('rjQOk',rjH()[0]===x[0],x[1],x[2],`data-k="${x[0]}"`)).join('')));
 const o=M.o,n=rjMo(o.so).length,egl=M.q==='egl';
 if(M.e===1)return fenN('En faire un cours',G('Pour qui',rad('crRjQ',!egl,'Pour moi','Il va dans mes cours. Personne d’autre ne le voit.','data-k="moi"')+rad('crRjQ',egl,'Pour l’église',crPeut()?'Vous le relisez, puis vous le publiez.':'Vous le proposez, le ministre principal l’autorise.','data-k="egl"'))+'<button class="n2btn nv" data-a="crRjS">Continuer</button>');
 const J=rjBr(M.q).slice().sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,3);
 fenN(egl?'Un cours pour l’église':'Un cours pour moi',G('Sa forme',(n>1?rad('crRjF',M.f==='mo','Une leçon par moment',rjMo(o.so).map(x=>x[1]).join(', '),'data-k="mo"'):'')+rad('crRjF',M.f==='un','Une seule leçon','Tout le message, d’un seul tenant','data-k="un"')+J.map(b=>rad('crRjF',M.f==='aj'&&M.aj===b.id,'L’ajouter à un cours',b.t||'Sans titre',`data-k="aj" data-id="${esc(b.id)}"`)).join(''))
  +(egl&&!rjEst(o)?`<button class="ntsw" role="switch" aria-checked="${!!M.ac}" data-a="crRjA"><span><b>${esc(o.by||'La personne qui a prêché')} est d’accord</b><small>je lui ai demandé si l’on peut en faire un cours</small></span><i></i></button>`:'')
  +(!crEcr()?'<p class="tkn">Vous seul le voyez. Pour toute l’église, un ministre le propose et le ministre principal l’autorise.</p>':'')
  +`<button class="n2btn nv" data-a="crRjOk">${egl?'Préparer le cours':'Créer mon cours'}</button>${crEcr()?'<button class="dslk" data-a="crRjR">Revenir</button>':''}`)}}
/* Sous le lecteur d'un message */
{const f=vDpage;vDpage=function(){const h=f.apply(this,arguments),o=dpCur();if(!o||o.no||!rjOk(o)||!estOuvert('cours')||dpD.pub)return h;const i=h.indexOf('<section class="rec'),j=i<0?-1:h.indexOf('</section>',i);if(j<0)return h;return h.slice(0,j+10)+`<button class="prx rjco" data-a="crRj"><i class="g">${N2(ERI.book,21)}</i><span><b>En faire un cours</b><small>sans l’enregistrer une deuxième fois</small></span><em class="f" aria-hidden="true">→</em></button>`+h.slice(j+10)}}
/* Celui qui relit sait d'où vient le son */
{const f=vCourP;vCourP=function(){let h=f.apply(this,arguments);const v=ui.view||{},c=crGet(v);if(!c)return h;
 if(v.rl&&c.rp)h=h.replace('<section class="cs prf"><h3>Votre réponse à',x=>`<section class="cs prf"><h3>Tiré d’un replay</h3><p class="prs">${c.rp.q==='moi'?'C’est la personne qui a prêché qui le propose.':`Message de ${esc(c.rp.by||'une autre personne')}. Son accord a été demandé, d’après la personne qui propose ce cours.`}</p></section>`+x);
 if(!v.br&&!v.rl&&c.moi){const i=h.lastIndexOf('</div></div></div>');h=h.slice(0,i)+`<p class="prs crmv">Vous seul voyez ce cours.</p><button class="dslk" data-a="crMoiX" data-id="${esc(c.id)}">Supprimer ce cours</button>`+h.slice(i)}return h}}
A.crMoiX=el=>crMsg('Supprimer ce cours ?','Vos notes sur ce cours sont effacées aussi. La prédication reste dans les replays.','Supprimer','crMoiOk',`data-id="${esc(el.dataset.id)}"`);
A.crMoiOk=el=>{const id=el.dataset.id;S.crsM=(S.crsM||[]).filter(c=>c.id!==id);if(S.crsV)delete S.crsV[id];ui.modal=null;save();ui.crT='moi';A.crs();toast('Le cours est supprimé.')};
/* Les cours : ceux de l'église, et les miens */
A.crOng=el=>{ui.crT=el.dataset.k;reRe()};
{const f=vCours;vCours=function(){const h=f.apply(this,arguments),moi=ui.crT==='moi',tb=`<div class="ecot" role="group" aria-label="Quels cours">${[['egl','Ceux de l’église'],['moi','Mes cours']].map(([k,t])=>`<button data-a="crOng" data-k="${k}" class="${moi===(k==='moi')?'on':''}" aria-pressed="${moi===(k==='moi')}">${t}</button>`).join('')}</div>`;
 if(!moi)return h.replace(/^(\s*<div class="n2full[^>]*>)/,(m,a)=>a+tb);
 const P=crMoi().sort((a,b)=>(b.at||0)-(a.at||0)),Su=[...crPub(),...Object.values(suiD.C).filter(c=>c.ch)].filter(crVu),L=[...P,...Su];
 return `<div class="n2full prw" data-keep="1">${tb}${L.length?`<div class="cs prf ecop"><div class="prol ecls">${ecTour(L,'crm',c=>`<button class="prx ecol" data-a="crP" data-id="${esc(c.id)}"><i class="g">${N2(ERI.book,22)}</i><span><b>${esc(c.t||'Sans titre')}</b><small>${esc(crEt(c)+(c.moi?' · visible de vous seul':' · '+(c.ch?c.en:'cours de l’église')))}</small></span><em class="f" aria-hidden="true">→</em></button>`)}</div></div>`:prPic('green','Mes cours','Rien ici pour le moment','Un cours commencé vient ici tout seul. Vous pouvez aussi en faire un à partir d’un replay.')}${rjTous().length?'<button class="n2btn ol" data-a="ecoR">Choisir un replay</button>':''}</div>`}}

/* ---------- Comment et pourquoi ---------- */
{const i=REGLES.findIndex(x=>x[0]==='ecrire');REGLES.splice(i<0?1:i+1,0,['ecouter','Écouter','Une seule porte pour tout ce qui s’écoute.',[
 ['Où','Plus, puis « Écouter » : les replays, et ce que votre église a ouvert.','On ne cherche pas dans trois endroits.'],
 ['La petite barre','Elle suit l’écoute partout. En haut de l’Accueil, une tuile prend sa place.','On continue ce que l’on fait sans perdre le message.'],
 ['Un replay par jour','Un seul, dans la tuile de l’Accueil qui défile. Vous choisissez le moment, ou jamais.','L’application propose sans insister, et ne devine pas vos habitudes.'],
 ['Un replay devient un cours','Sous le message, « En faire un cours ». Pour vous seul, tout de suite. Pour l’église, un ministre le propose et le ministre principal l’autorise.','Rien n’est enregistré deux fois, et rien ne paraît sans autorité.'],
 ['L’accord de la personne qui a prêché','Si c’est une autre personne, son accord est demandé avant.','Une parole appartient d’abord à celui qui l’a portée.']]])}
