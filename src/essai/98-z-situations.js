/* ---------- Ce que l'entraînement a montré (29 déc. 2026) ----------
   Huit situations jouées entre plusieurs comptes : ce qui semblait envoyé l'est vraiment, et une réponse revient toujours à qui l'attend. */
/* 1. La fiche de bienvenue écrite par l'accueil rejoint l'équipe pastorale, par la même boîte que la fiche remplie par la personne elle-même.
   Sans réseau, elle attend ici. Une fois partie, la prière ne reste pas sur le téléphone de l'accueil. */
function siFiche(o){if(!ppIn()){inboxPush(o);return}(S.ficheAtt=S.ficheAtt||[]).push({...o,c:chCode()});siFicheGo()}
let siFB=0;async function siFicheGo(){if(siFB||!ppIn()||!(S.ficheAtt||[]).length)return;siFB=1;let ch=0;try{for(const o of S.ficheAtt.slice()){if(o.c!==chCode())continue;const {c,...x}=o;if(!await pubSend('inbox',x))break;S.ficheAtt=S.ficheAtt.filter(y=>y.id!==o.id);ch=1;
  if(!(gP()||isAsst())){const p=person(o.id),v=(S.visitors||[]).find(y=>y.id===o.id);if(p)p.prayers=[];if(v)v.prayer=''}}}finally{siFB=0}if(ch)save()}
{const f=feedPull;feedPull=async function(){const r=await f.apply(this,arguments);siFicheGo().catch(()=>{});return r}}
addEventListener('online',()=>setTimeout(()=>siFicheGo().catch(()=>{}),1500));

/* 2. Qui conduit le culte : une personne désignée pour un jour, sinon le tour de rôle. Le choix est le même sur tous les téléphones, et la personne peut dire non. */
let siTT=0;const siTour=()=>{S.moder.at=Date.now();S.moder.by=actorName();clearTimeout(siTT);siTT=setTimeout(()=>{if(ppIn()&&canMod())mdTourPut()},900)};
const siNon=d=>{const x=(S.condNon||{})[d],c=(S.condDay||{})[d];/* répondu de vive voix, noté par qui choisit */if(c&&c.n&&c.rp==='non'&&!(x&&x.at>c.rpa))return {u:c.uid||'',n:c.n,at:c.rpa};return x&&(!c||!c.n||x.at>(+c.at||0))?x:null};
const siMoi=d=>siNon(d)?'<p class="prs cuno">Vous avez dit que vous ne pouvez pas conduire ce culte.</p>':`<p class="prs cuno">Vous conduisez ce culte. <button class="dslk" data-a="siNonO" data-k="${d}">${['auto','oui'].includes(moSt(d,myUid()))?'Je ne peux plus':'Je ne peux pas ce jour-là'}</button></p>`;
const siQui=d=>{const c=condDay(d)||mdProuve(d);return !canMod()&&c&&!siNon(d)&&(d<=cuNext().d||moVoit())?`<p class="prs cuno">${esc(c.n)} ${(c.L||[]).length>1?'conduisent':'conduit'} ce culte.</p>`:''};
/* Une demande reçue se refuse au même endroit qu'elle s'accepte, avec son petit mot ; un tour de rôle n'a pas de demande */
A.siNonO=el=>{const d=el.dataset.k,q=[...envL(),...(prD.moA||[])].find(x=>x.k==='mod'&&moVif(x).some(l=>!l.moins&&l.d===d));if(q&&ppIn()){ui.modal={type:'en',x:q,re:1,non:[d]};modal();return}ui.modal={type:'siNon',d:el.dataset.k};modal()};
A.siNonOk=()=>{const d=(ui.modal||{}).d;ui.modal=null;modal();if(!d||!condDayMe(d))return;(S.condNon=S.condNon||{})[d]={u:myUid(),n:lsMoi(),at:Date.now()};save();render();const q=envL().find(x=>x.k==='mod'&&moLg(x.w).some(l=>!l.moins&&l.d===d));mdNon(d).then(ok=>{if(ok&&q)moPrev(q.uid);toast(ok?'C’est noté. La personne qui choisit le verra.':'Pas envoyé : vérifiez Internet, puis recommencez.')})};
{const f=modal0;modal0=function(){const M=ui.modal;if(!M||M.type!=='siNon')return f.apply(this,arguments);return fenN('Je ne peux pas ce jour-là',`<p>Le ministre principal verra que vous ne pouvez pas conduire le culte du ${esc(fmtP(M.d))} Vous n’avez pas à dire pourquoi.</p><button class="n2btn nv" data-a="siNonOk">Prévenir</button><button class="n2btn ol" data-a="close">Finalement, je peux</button>`)}}
{const f=svcApply;svcApply=function(L){f.apply(this,arguments);try{const D=canDesig()||isAdm()?(L||[]).filter(x=>x.kind==='condd'&&x.o):[];
 D.filter(x=>x.o.mod&&Array.isArray(x.o.mod.list)&&condDesigTrust(x.uid,condWho())).forEach(x=>{const m=x.o.mod,at=+x.o.at||0;if(at>(+S.moder.at||0))Object.assign(S.moder,{mode:['fixe','tour','manuel'].includes(m.mode)?m.mode:'manuel',fixe:lsT(m.fixe,300),list:m.list.slice(0,60).map(n=>lsT(n,80)).filter(Boolean),per:Math.min(3,Math.max(1,+m.per||1)),at,by:lsT(x.o.by,80)})});
 D.filter(x=>x.o.non&&lsJ(x.o.d)&&x.uid!==myUid()&&condDayU(x.o.d,x.uid)).forEach(x=>{const at=+x.o.at||0,N=S.condNon=S.condNon||{};if(!N[x.o.d]||at>N[x.o.d].at)N[x.o.d]={u:x.uid,n:envNm(x.uid)||lsT(x.o.n,60)||'La personne désignée',at}})}catch(e){}}}

/* 3. La trésorerie : une demande d'un service ou d'un ministre se compte avec les autres. moi : je peux décider ; mp : elle attend le ministre principal */
function siDem(){const L=[];if(!S.fin||!(isTres()||((ME&&ME.roles)||[]).includes('tresorier')||gP()||ppIn()&&dbTete()))return L;const add=(k,x,t,a)=>{const haut=+x.m>S.fin.seuil,sien=selfReq(x.by,x.ub);L.push({k,m:+x.m||0,t:x.l||'Dépense',de:t,a,mp:haut||sien,moi:!sien&&(!haut||gP())})};
 try{Object.keys(S.dpt||{}).filter(k=>DEPTS[k]).forEach(k=>{const B=dBud(k);B.E.filter(x=>!x._c&&B.st(x)==='dem').forEach(x=>add(k,x,n2DeptN(k),`data-a="mdGo" data-k="${esc(k)}" data-t="budget"`))})}catch(e){}
 try{if(mbTete())mbGens().forEach(u=>mbAtt(u).forEach(x=>add('min',x,nlNom(u),'data-a="mbTous"')))}catch(e){}return L}
function siDemL(){const L=siDem();return L.length?`${L.slice(0,4).map(x=>n2Row(x.a,x.t+' · '+evE(x.m),x.de+(x.moi?' attend votre accord':' · attend le ministre principal'),{dot:1})).join('')}${L.length>4?`<p class="prs">Et ${L.length-4} autre${L.length>5?'s':''}.</p>`:''}`:''}

/* 4. Un « non » d'un autre service revient jusqu'à qui a demandé : le point s'éteint une fois la réponse lue */
const siSdN=k=>sdDe(k).filter(x=>x.st==='non'&&(S.sdVu||{})[x.id]!==x.at);
{const f=ptQ;ptQ=function(k){const R=f.apply(this,arguments);try{if(sdPeut(k)&&siSdN(k).length)R.add('sd')}catch(e){}return R}}
{const f=A.sdO;A.sdO=function(el){const x=sdD.m[el.dataset.id];if(x&&x.st==='non'&&!sdRe(x.k)){(S.sdVu=S.sdVu||{})[x.id]=x.at;save()}return f.apply(this,arguments)}}
/* Sur l'Accueil : ces quatre nouvelles, et rien de plus */
{const f=dsAtt;dsAtt=function(R){const L=[];try{
 if(isTres()||((ME&&ME.roles)||[]).includes('tresorier')){const n=siDem().filter(x=>x.moi).length;if(n)L.push({t:n>1?n+' demandes de dépense attendent votre accord':'Une demande de dépense attend votre accord',a:'data-a="treso"',l:'Voir'})}
 mySvc().filter(x=>sdPeut(x.k)).flatMap(x=>siSdN(x.k)).filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i).slice(0,2).forEach(x=>L.push({t:sdN(x.k)+' ne peut pas : '+x.o.t,a:`data-a="sdO" data-id="${esc(x.id)}"`,l:'Lire'}));
 sdSans().slice(0,2).forEach(x=>L.push({t:n2DeptN(x.k)+' n’a pas de responsable, et on lui demande : '+x.o.t,a:`data-a="sdO" data-id="${esc(x.id)}"`,l:'Lire'}));
 if(canDesig())Object.keys(S.condNon||{}).filter(d=>d>=T()&&siNon(d)&&siNon(d).u!==myUid()).slice(0,2).forEach(d=>{const r=rfRep(d);L.push({t:siNon(d).n+' ne peut pas conduire le culte du '+fmtL(d)+(r&&r.pd?', et propose le '+fmtL(r.pd):''),a:`data-a="siCond" data-k="${d}"`,l:r&&r.pd?'Répondre':r?'Lire':'Choisir'})})}catch(e){}return [...L,...f(R)]}}
A.siCond=el=>{A.condGo2(el);if(ui.view){ui.view.t='prep';render()}if(rfRep(el.dataset.k))A.moQ(el)};

/* 5. Prévenir l'équipe d'un planning : dans l'application d'abord. Une personne qui a refusé n'est jamais nommée. */
const siPlan=pl=>{const D=occ(pl,4),d=ui.pld&&D.includes(ui.pld)?ui.pld:D[0],t=pl.name+', '+fmtL(d)+'\n'+pl.postes.map(x=>x.p+' : '+(x.who.filter(w=>plSt(pl,d,w)!=='non').join(', ')||'à trouver')).join('\n');return (DEPTS[pl.dept]&&dCanEdit(pl.dept)?`<button class="btn2" data-a="siDire" data-id="${esc(pl.id)}">Écrire à l’équipe</button>`:'')+`<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">Partager sur WhatsApp</a>`};
A.siDire=el=>{const pl=S.plannings.find(x=>x.id===el.dataset.id);if(!pl||!dCanEdit(pl.dept))return;const D=occ(pl,4),d=ui.pld&&D.includes(ui.pld)?ui.pld:D[0];ui.modal={type:'msDire',k:pl.dept,dec:0,tx:pl.name+', '+fmtL(d)+'\n'+pl.postes.map(x=>x.p+' : '+(x.who.filter(w=>plSt(pl,d,w)!=='non').join(', ')||'à trouver')).join('\n')};modal()};
