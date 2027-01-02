/* ============ QUI CONFIE À QUI ============ (2 janvier 2027)
   Un ministre et un assistant confient à toute l'église ; un responsable, à son équipe seulement ; un fidèle demande, il ne confie pas.
   À un ministre, on ne confie pas une mission : on lui demande un coup de main. Il dit oui, propose une autre date, ou dit qu'il ne peut pas.
   La demande porte cm:1. Une autre date est un essai de plus dans bl, marqué p:1 (98-zzzzz-missions-suite.js) : même réponse, même suite.
   Une mission fabriquée par quelqu'un qui n'en confie pas s'affiche comme une simple demande, avec son nom : ni mission, ni coup de main.
   Une seule porte dans Planning : on choisit la personne, et les mots se règlent seuls.
   Les charges viennent du serveur (qui, acl, places), jamais d'un nom écrit. Des fonctions, pas des const : d'autres fichiers s'en servent. */
function cmAcl(k,u){return (((S.acl||{})[k])||[]).includes(u)}
function cmMin(u){return !!u&&(quA(u,'mp','ps')||cmAcl('min',u)||cmAcl('mp',u))}
/* Les services que cette personne conduit, et ceux où elle a sa place */
function cmPl(u,resp){return Object.values(S.places||{}).filter(p=>p.u===u&&p.st==='active'&&(!resp||p.l==='resp')).map(p=>p.k)}
function cmEq(){if(!prReal()||dvSus())return [];const me=myUid(),K=cmPl(me,1);return [...new Set(Object.values(S.places||{}).filter(p=>p.st==='active'&&p.u!==me&&K.includes(p.k)).map(p=>p.u))]}
/* 2 : toute l'église ; 1 : mon équipe ; 0 : je demande, je ne confie pas */
function cmDroit(){const R=[ui.role,...(ME&&ME.real?ME.roles||[ME.role]:[])];return R.includes('pasteur')||R.includes('assistant')?2:prReal()&&!dvSus()&&cmPl(myUid(),1).length?1:0}
/* Chez qui reçoit : cette personne peut-elle me confier quelque chose ? Tant que les charges ne sont pas lues, on ne change rien */
function cmDem(x){if(x.k!=='mis'||!prReal()||!S.acl||!S.places||!quT0||!x.uid||quT(x.uid)||cmMin(x.uid))return false;const K=cmPl(x.uid,1);return !(K.length&&cmPl(myUid()).some(k=>K.includes(k)))}
function cmNom(x){return cmDem(x)?'Demande':x.cm?'Coup de main':'Mission'}
/* Le bouton, le même partout */
function cmBt(){return cmDroit()===1?'Confier à mon équipe':prReal()?'Confier ou demander':'Confier une mission'}
function cmVerbe(x){return cmDem(x)?' vous demande : ':x.cm?' vous demande un coup de main : ':' vous confie : '}
function cmEnvoi(x){return x.cm?'Demande':'Mission'}
const cmTous=L=>prReal()&&L.length>0&&L.every(t=>cmMin(envQui(t)));
/* Le message suit : on demande, on n'annonce pas */
{const f=misMsg;misMsg=function(m){const h=f.apply(this,arguments);if(cmTous(m.to||[]))m.cm=1;else delete m.cm;return m.cm?h.replace('je vous confie une mission pour ','j’aurais besoin d’un coup de main pour ').replace('Merci de me faire un retour.','Dites-moi simplement si cela vous est possible.'):h}}
/* Ministres et fidèles dans la même demande : chacun lit les mots qui lui vont */
function cmMsg(x,t){return x.to.length>1&&cmMin(envQui(t))!==!!x.cm?misMsg({...x,to:[t]}):x.msg||''}

/* ---------- La fenêtre où l'on confie ---------- */
{const f=A.misNew;A.misNew=function(){if(prReal()&&!cmDroit()){toast('Pour demander quelque chose à un ministre, touchez « Demander la prière » sur votre Accueil.');return}return f.apply(this,arguments)}}
const cmUid=v=>/^u:/.test(v)?v.slice(2):v?envQui({pid:v,name:(person(v)||{}).name||''}):'';
function cmForme(){const M=ui.modal,m=document.getElementById('modal');if(!M||M.type!=='misNew'||!m||!prReal())return;const s=m.querySelector('#mi_p');if(!s)return;
 const u=cmUid(s.value),L=[...(M.to||[]).map(t=>envQui(t)),...(s.value?[u]:[])],tous=L.length>0&&L.every(cmMin),un=L.some(cmMin),T1=tous?'Demander un coup de main':L.length||cmDroit()===1?'Confier une mission':cmBt();
 const h=m.querySelector('.hd b'),b=m.querySelector('[data-a=misOk]'),l=m.querySelector('#mi_t').previousElementSibling;h.textContent=T1;b.textContent=tous?'Envoyer ma demande':'Confier';if(l&&l.matches('label'))l.textContent=tous?'De quoi avez-vous besoin ?':'La mission';
 let n=m.querySelector('#cm_n');if(!n){n=document.createElement('p');n.id='cm_n';n.className='prs';n.setAttribute('role','status');s.closest('.row2').after(n)}
 n.textContent=tous?'À un ministre, on demande. Il répond oui, propose une autre date, ou dit qu’il ne peut pas.':!L.length&&cmDroit()===2?'Choisissez d’abord la personne. À un ministre, on demande un coup de main ; aux autres, on confie une mission.':un?'Le ministre choisi reçoit une demande de coup de main ; les autres, une mission.':cmDroit()===1?'Vous confiez à votre équipe. Pour un ministre, passez par « Demander la prière » sur l’Accueil.':'';n.hidden=!n.textContent}
{const f=modal0;modal0=function(){f.apply(this,arguments);try{const M=ui.modal,s=M&&M.type==='misNew'&&prReal()&&document.querySelector('#modal #mi_p');if(!s||s.dataset.cm)return;s.dataset.cm=1;
  /* La personne d'abord : les mots en dépendent */const r=s.closest('.row2'),q=r.previousElementSibling,lb=q.previousElementSibling,gr=document.querySelector('#modal .grid2');if(gr&&lb&&lb.matches('label'))gr.before(lb,q,r);
  const O=[...s.options].slice(1),v=s.value,g=(l,L)=>{if(!L.length)return;const e=document.createElement('optgroup');e.label=l;e.append(...L);s.append(e)};
  if(cmDroit()===1){const E=cmEq(),L=O.filter(o=>E.includes(cmUid(o.value)));s.querySelectorAll('optgroup').forEach(e=>e.remove());O.forEach(o=>o.remove());s.append(...L);s.options[0].textContent=L.length?'Choisir dans mon équipe…':'Personne d’autre dans votre équipe'}
  else{g('Ministres : demander un coup de main',O.filter(o=>cmMin(cmUid(o.value))));s.querySelectorAll('optgroup').forEach(e=>{if(!e.children.length)e.remove()})}
  s.value=v;cmForme()}catch(e){console.warn('coup de main',e)}}}
document.addEventListener('change',e=>{if(e.target.id==='mi_p')try{cmForme()}catch(x){console.warn('coup de main',x)}});
{const f=A.misOk;A.misOk=function(){const M=ui.modal;if(prReal()&&M&&M.type==='misNew'&&cmDroit()<2){const E=cmEq(),v=val('mi_p'),L=[...(M.to||[]).map(t=>envQui(t)),...(v?[cmUid(v)]:[])];if(!cmDroit()||L.some(u=>!E.includes(u))){toast('Vous pouvez confier une mission à votre équipe.');return}}return f.apply(this,arguments)}}

/* ---------- Chez le ministre : oui, une autre date, ou non ---------- */
{const f=envRd;envRd=function(d){const x=f.apply(this,arguments);if(x&&x.k==='mis')try{if(JSON.parse(gmU(d).json||'{}').cm)x.cm=1}catch(e){}return x}}
{const f=echTitre;echTitre=function(x){return x.k!=='mis'?f.apply(this,arguments):cmDem(x)?'Demande':x.cm?'Coup de main demandé':f.apply(this,arguments)}}
function cmDtForm(M){const F=M.dt,x=M.x;return `<div class="svt"><b>${esc(x.ti)}</b><span>${esc(x.n+(envQd(x)?' a demandé le '+envQd(x):''))}</span></div><h3>Quand pourriez-vous ?</h3>${msDateH(F)}<h3><label for="ms_m">Un mot, si vous le souhaitez</label></h3><textarea id="ms_m" rows="2" maxlength="300">${esc(F.m)}</textarea><div class="svc"><button class="n2btn nv" data-a="cmDtOk">Proposer à ${esc(x.n)}</button><button class="n2btn ol" data-a="msBlNon">Retour</button></div>`}
{const f=envSh;envSh=function(M){const x=M.x;if(!x||x.k!=='mis'||!x.cm&&!cmDem(x)||M.s||M.rf||M.bl)return f.apply(this,arguments);if(M.dt)return cmDtForm(M);const h=f.apply(this,arguments);if(x.v||x.cl)return h;
 return h.replace(/(data-a="envOk" data-k="pr">)[^<]*/,(z,a)=>a+'Oui, je peux').replace(/<button class="n2btn ol" data-a="envOk" data-k="ok">[^<]*<\/button>/,()=>'<button class="n2btn ol" data-a="cmDt">Proposer une autre date</button>').replace(/<button class="n2btn ol" data-a="msBl">[^<]*<\/button>/,'').replace('Ce qui s’est passé, ce qu’il faut savoir','Ex. Avec joie. Je peux arriver dès 18 h.')}}
A.cmDt=()=>{const M=ui.modal;if(!M||M.type!=='en'||!M.x)return;M.dt={m:val('en_m').trim().slice(0,300),d:'',h:''};modal()};
A.cmDtOk=async()=>{const M=ui.modal,F=msBlGarde();if(!F||M.busy)return;formClr();if(!msDateOk(F))return;const x=M.x,d=F.d,h=msH(F.h),m=F.m.trim()||'Je peux vous aider, plutôt ce jour-là.';M.busy=1;const ok=await msReporte(x,m,[...msBlNet(x.bl),{at:Date.now(),m,d,h,p:1}],d,h,0);M.busy=0;if(!ok)return;msNou(x,1,'dt');if(ui.modal===M)ui.modal=null;modal();render();toast(x.n+' reçoit votre proposition : '+msQd({d,h})+'.')};

/* ---------- Ce que j'ai envoyé se retire aussi depuis « À faire », « Envoyé » ---------- */
{const f=envSh;envSh=function(M){const h=f.apply(this,arguments),x=M.x;if(!M.s||M.dt||!x||x.k!=='mis')return h;const z=(S.missions||[]).find(q=>'m:'+q.id===x.ref);return z&&z.status!=='faite'?h+`<button class="dslk n2all danger" data-a="misDel" data-id="${esc(z.id)}">${z.cm?'Retirer la demande':'Retirer la mission'}</button>`:h}}
{const r=REGLES.find(x=>x[0]==='missions');if(r&&Array.isArray(r[4]))r[4].push(['Qui confie à qui','Un ministre et un assistant confient à toute l’église. Un responsable confie à son équipe. Un fidèle demande : la prière, un moment, un besoin concret.','Chacun sait ce qu’il peut attendre de l’autre.'],['Demander un coup de main','Choisissez la personne : vers un ministre, le même bouton envoie une demande. Il répond oui, propose une autre date, ou dit qu’il ne peut pas.','Entre ministres on s’entraide, on ne se donne pas d’ordres.'])}
