/* ---------- Chaque boîte a ses notes, et « Toutes mes notes » les réunit ----------
   Une boîte (budget, déplacement, personne que je forme, service) ne montre que ses notes à elle.
   n.bx = {k, r} : la boîte, et la page précise. La note est aussi rangée dans un dossier du même nom, créé tout seul :
   on la retrouve donc dans « Toutes mes notes », au bon endroit. Changer son dossier ne la retire pas de sa boîte.
   Les notes d'entretien du carnet n'y viennent pas : elles restent dans la fiche de la personne, fermées à clé. */
const BX={budget:{n:'Budget de mon ministère',a:()=>'data-a="mb"',ok:()=>miMin()},
 dep:{n:'Mes déplacements',s:r=>{const d=dpGet(r);return d?dpTi(d)+', '+fmtS(d.d1):''},a:r=>dpGet(r)?`data-a="dpVoir" data-id="${esc(r)}"`:'',ok:()=>miMin()},
 forme:{n:'Ceux que je forme',s:r=>(foGet(r)||{}).n||'',a:r=>foGet(r)?`data-a="foVoir" data-id="${esc(r)}"`:'',ok:()=>miMin()},
 svc:{n:'Mes services',s:r=>DEPTS[r]?n2DeptN(r):'',a:r=>DEPTS[r]?`data-a="bxSvc" data-k="${esc(r)}"`:'',ok:()=>true}};
const bxL=(k,r='')=>(S.notes||[]).filter(n=>n.bx&&n.bx.k===k&&(n.bx.r||'')===r).sort((a,b)=>String(b.updated).localeCompare(String(a.updated))||String(b.id).localeCompare(String(a.id)));
function bxDos(k,r=''){const F=S.folders||(S.folders=[]),B=BX[k];let f=F.find(x=>x.bx===k&&!x.bxr);if(!f){f={id:uid(),name:B.n,parent:'',bx:k};F.push(f)}const s=r&&B.s?B.s(r):'';if(!s)return f.id;let g=F.find(x=>x.bx===k&&x.bxr===r);if(!g){g={id:uid(),name:s,parent:f.id,bx:k,bxr:r};F.push(g)}return g.id}
function bxCree(k,r,t,b,x){if(!BX[k]||isAsst()||!BX[k].ok())return null;let n;if(miMin()){bxRole();const I=new Set(S.notes.map(n=>n.id));A.newNote({dataset:{}});n=S.notes.find(y=>!I.has(y.id));if(!n)return null}
 /* Qui n'est pas ministre garde ses notes dans Mon parcours : même feuille, même dossier du service */
 else{n={id:uid(),title:'',body:'',folder:'',imgs:[],sermonId:'',created:T(),updated:T()};S.notes.push(n);ui.modal=null;ui.view={type:'mpNote',id:n.id}}Object.assign(n,{bx:{k,r:r||''},folder:bxDos(k,r),title:t||'',body:b||''},x||{});if(miMin())n.w='min';save();render();scrollTo(0,0);const e=t?document.querySelector('#main textarea[data-f$=":body"]'):document.getElementById('n_title');if(e)e.focus();return n}
/* Les feuilles d'un ministre s'ouvrent dans Mon ministère, même quand il vient d'un service */
const bxRole=()=>{if(miMin()){ui.role='pasteur';ui.space='service'}};
A.bxO=el=>{bxRole();A.openNote(el)};NAV.push('bxO');
A.bxNew=el=>{bxCree(el.dataset.k,el.dataset.r||'')};NAV.push('bxNew');
A.bxSvc=el=>{ui.modal=null;ui.view={type:'mdept',k:el.dataset.k};ui.msK=el.dataset.k;ui.msV='ens';render();scrollTo(0,0)};NAV.push('bxSvc');
A.bxTout=el=>{if(!miMin()){ui.modal=null;ui.view={type:'mpNotes'};render();scrollTo(0,0);return}bxRole();const id=bxDos(el.dataset.k,el.dataset.r||'');ui.modal=null;ui.view=null;ui.q.notes='';ui.nw='';ui.tab='sermons';ui.stab='notes';ui.folder=id;save();render();scrollTo(0,0)};NAV.push('bxTout');
/* La case « Mes notes » d'une boîte */
function bxCase(k,r,t,vide,plus=''){const L=bxL(k,r);return csC({c:'cubx',i:'pen',k:'v',t,b:L.slice(0,4).map(nzV).map(n=>csLn(`data-a="${miMin()?'bxO':'mpNote'}" data-id="${esc(n.id)}"`,n.title||'Sans titre',firstLine(n)||dayLbl(n.updated))).join('')||csNo(vide),f:csL('Écrire une note',`data-a="bxNew" data-k="${k}" data-r="${esc(r||'')}"`)+plus+(L.length>4?csL('Toutes ces notes',`data-a="bxTout" data-k="${k}" data-r="${esc(r||'')}"`):'')})}
/* Dans la note : de quelle boîte elle vient, et le chemin pour y revenir */
{const f=vNote;vNote=function(n){let h=f.apply(this,arguments);const B=n.bx&&BX[n.bx.k];if(!B||!B.ok())return h;const s=B.s&&n.bx.r?B.s(n.bx.r):'',a=B.a(n.bx.r||''),o=n.x?'':`<button class="btn2" style="margin-top:10px" data-a="bxCop" data-id="${esc(n.id)}">Copier le texte</button>`;
 /* Un budget ou un service n'a pas de sermon à lier : cette case reste aux notes de prédication */
 if(['budget','svc'].includes(n.bx.k)&&!n.sermonId)h=h.replace(/<label class="f">Lier à une prédication<\/label><select[\s\S]*?<\/select>/,'');
 const c=`<section class="card bxo"><small>Cette note vit dans</small>${a?csLn(a,B.n,s):`<p class="soin">${esc(B.n)}</p>`}${o}</section>`,i=h.indexOf('<section class="card">',h.indexOf('</section>'));return i<0?h+c:h.slice(0,i)+c+h.slice(i)}}
A.bxCop=async el=>{const n=S.notes.find(x=>x.id===el.dataset.id);if(!n)return;try{await navigator.clipboard.writeText([n.title,n.body].filter(Boolean).join('\n\n'));toast('Copié. Vous pouvez le coller dans un message.')}catch(e){toast('La copie n’a pas marché. Sélectionnez le texte à la main.')}};

/* ---------- Le budget, complet : son historique, sa calculatrice, son compte rendu, ses notes ---------- */
const mbMois=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function mbHist(u){const D=mbS(u),st=x=>x._o?'ok':(D.dec[x.id]||{}).st,E=[...dLive(D.exp),...dLive(D.ops).filter(x=>x.t==='d').map(x=>({...x,_o:1}))].filter(x=>st(x)==='ok'&&!mbHors(D,x)),I=[...dLive(D.inc),...dLive(D.ops).filter(x=>x.t==='r').map(x=>({...x,_o:1}))].filter(x=>st(x)==='ok');
 const par=(n,G)=>{const o={};G.forEach(([L,c])=>L.forEach(x=>{const k=String(x.d||'').slice(0,n);if(!k)return;(o[k]||(o[k]={d:0,r:0}))[c]+=+x.m||0}));return o},y=mbY(),h=(D.alloc||{}).h||{};
 const M=par(7,[[E,'d'],[I,'r']]),Y=par(4,[[E,'d'],[I,'r']]);Object.keys(h).forEach(k=>{Y[k]=Y[k]||{d:0,r:0}});const an=D.alloc&&D.alloc.y;if(an&&an<y){h[an]===undefined&&(h[an]=D.alloc.m);Y[an]=Y[an]||{d:0,r:0}}
 return {mois:Object.entries(M).filter(([k])=>k.startsWith(y)).sort((a,b)=>b[0].localeCompare(a[0])),ans:Object.entries(Y).filter(([k])=>k<y).sort((a,b)=>b[0].localeCompare(a[0])).map(([k,v])=>[k,{...v,al:h[k]}])}}
const mbHl=(t,v,s)=>`<div class="mbr"><div><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:''}</div><span>${v.d?`<strong>− ${evE(v.d)}</strong>`:''}${v.r?`<strong>+ ${evE(v.r)}</strong>`:''}</span></div>`;
function mbHistC(u){const H=mbHist(u);return csC({c:'cubx',i:'cal',k:'b',t:'Historique',b:(H.mois.map(([k,v])=>mbHl(mbMois[+k.slice(5)-1].replace(/^./,c=>c.toUpperCase()),v)).join('')+H.ans.map(([k,v])=>mbHl('Année '+k,v,v.al!==undefined?evE(+v.al)+' accordés':'')).join(''))||csNo('Les mois, puis les années, se garderont ici.')})}
/* Changer d'année garde le montant de l'année d'avant */
{const f=A.mbAl;A.mbAl=function(){const u=ui.view&&ui.view.u,a=u&&(mbS(u).alloc||null),r=f.apply(this,arguments),b=u&&mbS(u).alloc;if(a&&b&&a!==b){const h={...(a.h||{})};if(a.y<b.y)h[a.y]=a.m;if(Object.keys(h).length){b.h=h;save();mbPush()}}return r}}
/* Le compte rendu : les chiffres sont déjà écrits, le ministre ajoute ses mots */
A.mbCr=()=>{const B=mbBud(mbMoi()),L=B.E.filter(x=>B.st(x)==='ok'&&!mbHors(B.D,x));bxCree('budget','','Compte rendu du budget, '+fmtL(T()),[`Accordé par l’église : ${evE(B.al)}`,`Entrées reçues : ${evE(B.inc)}`,`Sorties : ${evE(B.dep)}`,`Demandes en attente : ${evE(B.pend)}`,`Il reste : ${evE(B.reste)}`,'',L.length?'Ce qui a été dépensé :':'',...L.slice(0,30).map(x=>`- ${x.l}, ${evE(+x.m)}, ${fmtS(x.d)}`),L.length?'':null,'Ce que cela a permis : ','Ce qu’il faudra ensuite : '].filter(x=>x!==null).join('\n').replace(/\n{3,}/g,'\n\n'),{cr:1})};NAV.push('mbCr');
{const f=vMb;vMb=function(){let h=f.apply(this,arguments);const u=ui.view&&ui.view.u;if(!h||!u||ui.view.type!=='mb')return h;const moi=u===mbMoi(),i=h.indexOf('</section>');
 if(i>0)h=h.slice(0,i)+`<div class="csf">${csL('Calculatrice','data-a="calc"')}</div>`+h.slice(i);
 const j=h.lastIndexOf('</div>\n <p class="prs">');return j<0?h:h.slice(0,j)+mbHistC(u)+(moi&&miMin()&&!isAsst()?bxCase('budget','','Mes notes sur le budget','Une idée, un achat à prévoir, une question pour la trésorerie. Vous seul les lisez.',csL('Écrire mon compte rendu','data-a="mbCr"')):'')+h.slice(j)}}

/* ---------- Les autres boîtes ---------- */
{const f=miPages.dp1;miPages.dp1=function(){const h=f.apply(this,arguments),d=ui.view&&ui.view.type==='dp1'&&dpGet(ui.view.id);if(!d||d.st==='non'&&!bxL('dep',d.id).length)return h;const i=h.lastIndexOf('<p class="prs">Vous seul lisez cette page.');return i<0?h:h.slice(0,i)+bxCase('dep',d.id,'Mes notes de ce voyage','L’adresse, une rencontre, ce que l’église vit là-bas.')+h.slice(i)}}
{const f=miPages.fo1;miPages.fo1=function(){const h=f.apply(this,arguments),x=ui.view&&ui.view.type==='fo1'&&foGet(ui.view.id);if(!x)return h;const i=h.lastIndexOf('<p class="prs">Vous seul lisez cette page.');return i<0?h:h.slice(0,i)+bxCase('forme',x.id,'Mes notes','Ce que vous voulez lui transmettre, et ce que vous voyez grandir.')+h.slice(i)}}
{const f=msEns;msEns=function(k){const h=f.apply(this,arguments);if(isAsst())return h;const i=h.indexOf('<div class="ergr">'),c=bxCase('svc',k,'Mes notes du service','Une idée, un point à revoir. Vous seul les lisez.').replace('cs cubx','cs erg');
 const j=h.indexOf('</section></div>');return j<0?h+c:h.slice(0,j+10)+c+h.slice(j+10)}}
/* « Toutes mes notes » : chaque note dit de quel dossier elle vient */
{const f=vNotes;vNotes=function(){const w=ui.nw||'';if(!w||!miMin()||ui.q.notes)return f.apply(this,arguments);const g=nRow;nRow=n=>g(n,true);try{return f.apply(this,arguments)}finally{nRow=g}}}
{const r=REGLES.find(x=>x[0]==='ministere');if(r)r[3].splice(1,0,['Chaque chose dans sa boîte','Le budget garde ses montants, son historique, son compte rendu et ses notes. Un déplacement garde les siennes. « Toutes mes notes » les réunit, chacune dans son dossier.','Les outils se parlent sans se mélanger.'])}
