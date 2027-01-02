/* ============ UNE DEMANDE, UNE RÉPONSE : LES DEUX CÔTÉS LE SAVENT (2 janvier 2027) ============
   Trouvé en jouant douze échanges entre six comptes : certaines demandes n'étaient écrites que dans la page du service,
   certaines réponses ne revenaient jamais, et une application laissée ouverte ne montrait pas tout.
   1. Ce qu'un autre service me demande, sa réponse, celle de la trésorerie et l'accord pour une place se lisent sur l'Accueil, une fois.
   2. Sans réponse après trois jours, la personne qui a demandé peut relancer, au plus une fois tous les trois jours.
   3. L'application ouverte se tient à jour seule : elle relit, et ne redessine l'Accueil que si quelque chose a changé. */
const RPJ=864e5,rpVu=()=>S.rpVu||(S.rpVu={}),rpLu=(k,v)=>{const V=rpVu();if(V[k]===v)return 0;V[k]=v;const K=Object.keys(V);if(K.length>300)delete V[K[0]];save();return 1};
/* Ma dépense, décidée par quelqu'un d'autre il y a moins de deux semaines */
const rpDep=()=>{const L=[];mySvc().forEach(({k})=>{if(!DEPTS[k])return;const D=dptS(k);(D.exp||[]).forEach(x=>{const v=(D.dec||{})[x.id];if(v&&x.ub===myUid()&&v.u!==x.ub&&(v.st==='ok'||v.st==='no')&&Date.now()-(+v.at||0)<14*RPJ&&rpVu()['d'+x.id]!==+v.at)L.push({k,x,v})})});return L};
/* Ma place, accordée après ma demande */
const rpPl=()=>Object.values(S.places||{}).filter(p=>p.u===myUid()&&p.st==='active'&&p.src==='demande'&&p.by&&p.by!==p.u&&DEPTS[p.k]&&Date.now()-(+p.at||0)<14*RPJ&&rpVu()['p'+p.k+p.l]!==1);
const rpSdA=()=>[...new Set(mySvc().map(x=>x.k))].filter(sdRe).flatMap(sdVers).filter(x=>x.st==='dem');
/* Qui demande, de quel service, à lequel des miens, et quoi : on sait pourquoi la ligne est là */
const RPA={chant:'à la Louange',ecodim:'à l’École du dimanche',accueil:'au Protocole',comm:'à la Communication',logistique:'à la Logistique',restauration:'à la Restauration',entretien:'à l’Entretien',evenementiel:'à l’Événementiel',intercession:'à l’Intercession',media:'au Média'};
const rpQui=x=>{const n=pfirst(x.o.n||''),s=x.de==='min'?'ministre':n2DeptN(x.de);return (n?n+' ('+s+')':x.de==='min'?'Un ministre':s)+' demande '+(RPA[x.k]||'à '+n2DeptN(x.k))+' : '+x.o.t};
const rpSdR=()=>Object.values(sdD.m).filter(x=>x&&x.o.t&&x.uid===sdMoi()&&x.st==='oui'&&Date.now()-x.at<14*RPJ&&rpVu()['s'+x.id]!==x.at);
/* Ce que j'ai demandé, et qui dort depuis trois jours : à qui écrire, et quoi */
function rpDort(){const L=[],t=Date.now(),me=myUid(),vieux=at=>+at>0&&t-at>3*RPJ,resp=k=>(Object.values(S.places||{}).find(p=>p.k===k&&p.st==='active'&&p.l==='resp'&&p.u!==me)||Object.values(S.places||{}).find(p=>p.k===k&&p.st==='active'&&p.l==='adj'&&p.u!==me)||{}).u,mp=((S.acl||{}).mp||[]).find(u=>u!==me),P=(id,at,u,q,w)=>{if(vieux(at)&&u&&!(t-(+rpVu()['r'+id]||0)<3*RPJ))L.push({id,u,q,w})};
 Object.values(sdD.m).filter(x=>x&&x.uid===sdMoi()&&x.st==='dem'&&(!x.o.d||x.o.d>=T())).forEach(x=>P('s'+x.id,x.at,resp(x.k)||mp,x.o.t,'Bonjour, je reviens vers vous pour ma demande : '+x.o.t+'. Avez-vous pu la regarder ?'));
 (S.progs||[]).filter(e=>e.st==='prop'&&!e._sh&&!e.okNote&&e.date>=T()&&!gP()).forEach(e=>P('e'+e.id,rpNe('e'+e.id),mp,e.name,'Bonjour, je reviens vers vous pour l’événement « '+e.name+' » du '+fmtL(e.date)+'. Votre accord est attendu dans l’application.'));
 mySvc().forEach(({k})=>{if(!DEPTS[k])return;const D=dptS(k);(D.exp||[]).filter(x=>x.ub===me&&!(D.dec||{})[x.id]&&(x.d||'').slice(0,4)===T().slice(0,4)).forEach(x=>P('d'+x.id,+x.u||0,resp('finances')||mp,x.l,'Bonjour, je reviens vers vous pour ma demande de dépense : '+x.l+'. Avez-vous pu la regarder ?'))});
 myPend().filter(x=>!x.a).forEach(x=>P('p'+x.k+x.l,rpNe('p'+x.k+x.l),(x.l==='resp'?0:resp(x.k))||mp,'servir, '+n2DeptN(x.k),'Bonjour, j’ai demandé à servir dans '+n2DeptN(x.k)+'. Avez-vous pu regarder ma demande ?'));
 return L}
/* Les demandes sans heure d'envoi : on compte à partir du jour où l'on voit qu'elles attendent */
const rpNe=k=>{const V=rpVu(),z='n'+k;if(!V[z]){V[z]=Date.now();save()}return V[z]};
{const f=dsAtt;dsAtt=function(R){const L=[],F=[];try{if(ppIn()){
 const A1=rpSdA();A1.slice(0,2).forEach(x=>L.push({t:rpQui(x),a:`data-a="sdO" data-id="${esc(x.id)}"`,l:'Répondre'}));if(A1.length>2)L.push({t:'D’autres services vous attendent',a:`data-a="sd" data-k="${esc(A1[2].k)}"`,l:'Voir'});
 rpSdR().slice(0,2).forEach(x=>L.push({t:suFait(x)?sdN(x.k)+' l’a fait : '+x.o.t:sdN(x.k)+' dit oui : '+x.o.t,a:`data-a="sdO" data-id="${esc(x.id)}"`,l:'Lire'}));
 rpDep().slice(0,2).forEach(({k,x,v})=>L.push({t:'Dépense '+(v.st==='ok'?'acceptée':'refusée')+' : '+x.l,a:`data-a="rpDe" data-k="${esc(k)}"`,l:'Voir'}));
 rpPl().slice(0,1).forEach(p=>L.push({t:'Votre place est ouverte : '+n2DeptN(p.k)+', '+fnLc(LVLN[p.l]),a:`data-a="rpPla" data-k="${esc(p.k)}"`,l:'Entrer'}));
 rpDort().slice(0,1).forEach(x=>F.push({t:'Pas encore de réponse : '+x.q,a:`data-a="rpRel" data-id="${esc(x.id)}"`,l:'Relancer'}))}}catch(e){console.warn('réponses',e)}return [...L,...f(R),...F]}}
A.rpDe=el=>{rpDep().filter(x=>x.k===el.dataset.k).forEach(({x,v})=>rpLu('d'+x.id,+v.at));A.mdGo({dataset:{k:el.dataset.k,t:'budget'}})};
A.rpPla=el=>{rpPl().filter(p=>p.k===el.dataset.k).forEach(p=>rpLu('p'+p.k+p.l,1));A.mdept({dataset:{k:el.dataset.k}})};NAV.push('rpDe','rpPla');
{const f=A.sdO;A.sdO=function(el){const x=sdD.m[el.dataset.id];if(x&&x.st==='oui'&&x.uid===sdMoi())rpLu('s'+x.id,x.at);return f.apply(this,arguments)}}
A.rpRel=el=>{const x=rpDort().find(y=>y.id===el.dataset.id);if(!x)return;ui.modal={type:'rpRel',id:x.id,u:x.u,q:x.q,f:{w:x.w}};modal()};
A.rpRelOk=()=>{fmGarde();const M=ui.modal,t=String(M.f.w||'').trim();if(!t){formClr();formErr('Écrivez quelques mots.','fm_w');return}rpLu('r'+M.id,Date.now());ui.modal=null;modal();A.reMsg({dataset:{u:M.u}});setTimeout(()=>{const a=document.getElementById('dm_t');if(a&&!a.value){a.value=t;a.dispatchEvent(new Event('input',{bubbles:true}));toast('Relisez, puis envoyez.')}},250)};
A.rpTard=()=>{const M=ui.modal;rpLu('r'+M.id,Date.now());ui.modal=null;modal();render()};
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='rpRel')return f.apply(this,arguments);return fenN('Relancer',`<p class="prs">${esc(M.q)} : pas de réponse depuis trois jours. Votre mot part en message privé à ${esc(envNm(M.u)||'la personne qui décide')}.</p>${rfTv(M.u)}${fmTx('w','Votre mot',(M.mm=M.f.w,M.f.w=rfMot(M,rfRel(M.w0||(M.w0=M.f.w),M.u))))}<button class="n2btn nv" data-a="rpRelOk">Écrire</button><button class="n2btn ol" data-a="rpTard">Attendre encore</button>`)}}

/* Ce qu'un autre service me demande attend ma réponse : le point doré mène à l'Accueil */
{const f=gdAtt;gdAtt=function(){const L=f.apply(this,arguments);try{if(ppIn())rpSdA().forEach(x=>L.push({s:`[data-a=sdO][data-id="${CSS.escape(x.id)}"]`,d:''}))}catch(e){}return L}}

/* L'application ouverte, sans que personne n'y touche */
let rpS='',rpT={};
const rpSig=()=>{return JSON.stringify([dsAtt([]).map(x=>x.t),dsAgenda(T(),addD(T(),31)).map(x=>[x.d,x.time,x.title]),(S.progs||[]).map(e=>[e.id,e.st,e.date,e.time,e.lieu])])};
const rpIci=()=>ppIn()&&!document.hidden&&!ui.view&&ui.tab==='jour'&&!ui.inEsp&&!cpageParam()&&!FICHE&&!INSCR;
function rpTic(){if(!ppIn()||!dmOn()||document.hidden||cpageParam()||FICHE||INSCR)return;const q=(k,ms,f)=>{if(Date.now()-(rpT[k]||0)<ms)return;rpT[k]=Date.now();try{const r=f();if(r&&r.catch)r.catch(()=>{})}catch(e){}};
 q('fil',60000,feedMaybe);q('pl',60000,()=>placesPull());q('pro',90000,()=>propPull());q('ap',90000,()=>apPull());if([...new Set(mySvc().map(x=>x.k))].some(sdRe)||miMin())q('sd',60000,()=>sdPull());q('as',150000,()=>asPull());q('nl',6e5,()=>nlPull());q('mb',3e5,()=>mbPull());q('md',240000,()=>mdPull());
 if(!rpIci()||ui.modal||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))return;let s;try{s=rpSig()}catch(e){return}if(rpS&&s!==rpS){rpS=s;const y=scrollY;render();scrollTo(0,y)}rpS=s}
{const f=postRender;postRender=function(){const r=f.apply(this,arguments);if(rpIci())try{rpS=rpSig()}catch(e){}return r}}
setInterval(rpTic,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(rpTic,1200)});
