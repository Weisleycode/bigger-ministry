/* ============ TROUVER SANS CHERCHER ============
   « Gérer l'église » a une porte dans Mes espaces et dans la barre de gauche. « Mes dons » appartient à la vie de chacun, quelle que soit sa casquette. */
const chDir=()=>{const R=(ME&&ME.roles)||[ui.homeR?ui.homeR[0]:ui.role];return R.includes('pasteur')&&gereE()?'pasteur':''};
/* Sans la charge de toute l'église, la page « Gérer l'église » n'existe pas : ni dans la barre, ni par un ancien lien. Restent les pages qui servent à soi. */
const chFer=()=>ui.role==='pasteur'&&!gereE(),CHM=['aide','test','abo','reglages'];
{const f=barBase;barBase=function(){const L=f();return chFer()?L.filter(x=>x[0]!=='equipe'):isAsst()?L.map(x=>x[0]==='equipe'?['equipe','Mes missions']:x):L}}
{const f=barLock;barLock=function(){return chFer()?'jour':f()}}
/* La recherche ne propose pas une page de la direction à qui serait ramené à l'Accueil */
{const f=srchMods;srchMods=function(){const L=f.apply(this,arguments);return chFer()?L.filter(x=>x[2]!=='eqGo'||x[3]==='groups'||CHM.includes(x[3])):L}}
{const f=render;render=function(){const v=ui.view;if(chFer()){if(v&&v.type==='eq'&&!CHM.includes(v.k))ui.view=null;if(!ui.view&&ui.tab==='equipe')ui.tab='jour'}if(v&&v.type==='treso'&&!canTreso()&&!finOk())ui.view=null;return f.apply(this,arguments)}}
{const f=dsEspaces;dsEspaces=function(){const L=f(),r=chDir();if(!r||L.some(x=>x.id==='gere'))return L;const O=((S.profile.esp||{}).ord)||[],E=S.profile.esp||{},x={id:'gere',t:'Gérer l’église',e:'Direction',s:'décider, organiser, les comptes',g:(E.g||{}).gere||'dawn',i:(mz().img||{}).gere,a:'gere'};
 const p=O.indexOf('gere'),i=L.findIndex(y=>y.id==='r:'+r);L.splice(p>=0?Math.min(p,L.length):i+1,0,x);return L}}
A.gere=()=>{const r=chDir();if(ui.homeR){[ui.role,ui.space]=ui.homeR;ui.homeR=null}if(r)ui.role=r;ui.space='service';ui.modal=null;ui.view=null;ui.mode=null;ui.tab='equipe';render();scrollTo(0,0)};
NAV.push('gere','mesDons');
/* Mes dons : le même endroit pour le fidèle, la trésorerie et le ministre principal */
A.mesDons=()=>{ui.modal=null;ui.view={type:'mesdons',k:'give'};render();scrollTo(0,0)};
E5.find(x=>x.k==='plus').fam.push('mesdons');
{const f=vMemView;vMemView=function(k){const h=f(k);if(k==='give'){const s=document.querySelector('#top .sub');if(s)s.textContent='Mon parcours'}return h}}
function mdSt(){return ME&&ME.real?'ce que j’ai donné':'donner, mes reçus'}
const mdAn=()=>T().slice(0,4),mdL=()=>(S.myGifts||[]).slice().sort((a,b)=>String(b.at).localeCompare(String(a.at)));
memGiveCard=function(){const L=mdL(),y=mdAn(),Y=L.filter(x=>String(x.at).startsWith(y)),tot=Y.reduce((a,x)=>a+(+x.amount||0),0),vr=!!(ME&&ME.real);
 const li=x=>`<div class="sl"><span style="flex:1;min-width:0"><b>${esc(x.fund)}</b><span class="small" style="display:block">${fmtS(x.at)} · ${esc(x.method)}${x.note?' · noté par moi':''}</span></span><b style="white-space:nowrap">${eur(x.amount)}</b>${x.note?`<button class="btn3 mini" data-a="mdnDel" data-k="${esc(x.id)}" aria-label="Retirer ce don noté : ${esc(x.fund)}">Retirer</button>`:''}</div>`;
 return `<section class="card bdr" data-noclip="1">${tot?`<div class="bdk">Ce que j’ai donné en ${y}</div><div class="bdn">${eur(tot)}</div>`:`<div class="bdk">Mes dons de ${y}</div>`}<div class="small">${vr?'Cette page est à vous. Ce que vous notez ici ne part ni à la trésorerie, ni aux responsables.':'Visible par vous et la trésorerie de l’église.'}</div>
 <div class="row2" style="margin-top:14px">${vr?'<button data-a="mdnNew">Noter un don</button>':`<button data-a="give">Faire un don</button>${Y.length?'<button class="btn2" data-a="myRecu">Mon reçu fiscal</button>':''}`}</div>${vr?'<div class="small" style="margin-top:10px">Donner directement dans l’application n’est pas encore ouvert.</div>':''}</section>
 <section class="card" data-noclip="1"><h2>Mes derniers dons</h2>${L.slice(0,ui.mdTout?999:6).map(li).join('')||'<div class="muted">Dîme, offrande, soutien, projet : vos dons apparaîtront ici.</div>'}${L.length>6&&!ui.mdTout?'<div class="row2" style="margin-top:8px"><button class="btn2" data-a="mdnTout">Tout voir</button></div>':''}</section>
 ${!vr&&memProgCard()?`<section class="card" data-noclip="1"><h2>Mes cotisations</h2>${memProgCard()}</section>`:''}`};
A.mdnTout=()=>{ui.mdTout=1;render()};
A.mdnNew=()=>{ui.modal={type:'mdn'};modal()};
A.mdnOk=()=>{formClr();const a=evNum(val('mdn_a'));if(!(a>0)){formErr('Écrivez un montant, par exemple 20.','mdn_a');return}(S.myGifts||(S.myGifts=[])).unshift({id:uid(),fund:val('mdn_f'),amount:a,method:val('mdn_m'),at:val('mdn_d')||T(),note:1});ui.modal=null;save();modal();render();toast('Noté, pour vous seulement')};
A.mdnDel=el=>{const x=(S.myGifts||[]).find(y=>y.id===el.dataset.k&&y.note);if(!x)return;S.myGifts=S.myGifts.filter(y=>y!==x);save();render();toast('Retiré de vos notes')};
{const f=modal0;modal0=function(){const m=ui.modal,e=document.getElementById('modal');if(!m||m.type!=='mdn'||!e)return f.apply(this,arguments);
 const h=`<div class="hd"><b>Noter un don</b><button class="btn3" data-a="close">Fermer</button></div><div class="small">Pour vous souvenir de ce que vous avez donné. Personne d’autre ne le lit.</div><label class="f" for="mdn_f">Pour</label><select id="mdn_f">${['Dîme','Offrande','Contribution','Soutien','Projet','Cotisation','Action de grâce'].map(x=>`<option>${x}</option>`).join('')}</select><label class="f" for="mdn_a">Montant (€)</label><input id="mdn_a" inputmode="decimal" placeholder="20"><label class="f" for="mdn_m">Comment</label><select id="mdn_m">${['Au culte','Virement','Chèque','Carte','Téléphone','Autre'].map(x=>`<option>${x}</option>`).join('')}</select><label class="f" for="mdn_d">Quand</label><input id="mdn_d" type="date" value="${T()}" max="${T()}"><div class="row2" style="margin-top:14px"><button data-a="mdnOk">Garder</button></div>`;e.innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet" role="dialog" aria-modal="true" aria-label="Noter un don">${h}</div></div>`}}
/* Dans Mon parcours et dans Plus › Moi, pour tout le monde */
const mdTile=()=>`<button class="tile" data-a="mesDons" data-k="give"><span class="bar"></span><span>Mes dons</span><span class="ts">${mdSt()}</span></button>`;
{const f=menuSheet;menuSheet=function(){const h=f();if(h.includes('data-a="mesDons"'))return h;const i=h.indexOf('<div class="mgrp2">Moi</div><div class="mgrid">');if(i<0)return h;const j=i+'<div class="mgrp2">Moi</div><div class="mgrid">'.length;return h.slice(0,j)+`<button class="mtile" data-a="mesDons" data-k=""><span class="mti">${SVG(ERI.coin)}</span><span class="mtl">Mes dons</span></button>`+h.slice(j)}}
{const f=vSemaine;vSemaine=function(){const h=f.apply(this,arguments);return inPerso()&&!ui.view?h.replace('<div class="tiles">',()=>'<div class="tiles">'+mdTile()):h}}
/* La personne qui a ouvert l'espace n'est pas toujours celle qui dirige l'église : elle peut garder seulement ses services. Elle accueille encore les arrivées, tant que le ministre principal n'est pas là. */
{const f=vHats;vHats=function(){const h=f();if(!(ME&&ME.real)||!iAmMp())return h;const g=!S.profile.gSvc;
 const b=(k,on,t)=>`<button data-a="chCharge" data-k="${k}" aria-pressed="${on}" class="${on?'':'btn2'}">${t}</button>`;
 return `<section class="card" id="chCharge" data-noclip="1"><h2>Ma charge dans l’église</h2><div class="small">${g?'Vous dirigez toute l’église : décisions, nominations, trésorerie.':'Vous gérez seulement vos services. « Gérer l’église » et la trésorerie sont fermées pour vous. En attendant le ministre principal, vous acceptez encore les personnes qui arrivent.'}</div><div class="row2" style="margin-top:12px">${b('tout',g,'Je gère toute l’église')}${b('svc',!g,'Je gère seulement mes services')}</div></section>`+h}}
A.chCharge=el=>{const v=el.dataset.k==='svc';if(!!S.profile.gSvc===v)return;S.profile.gSvc=v?1:0;save();render();toast(v?'C’est noté : vos services seulement':'C’est noté : toute l’église')};
/* Dans l'espace d'un service, seulement ce qui attend ce service. Dans Mon parcours, rien de ce que l'on gère pour les autres. */
const chIci=k=>{const v=ui.inEsp;return !v||v.k!=='moi'&&!(DEPTS[v.r]&&v.r!==k)&&!(v.r==='pasteur'&&!gereE())};
{const f=canAcc;canAcc=function(k,l){return chIci(k)&&f(k,l)}}
{const f=iRespOf;iRespOf=function(k){return chIci(k)&&f(k)}}
{const f=n2Inside;n2Inside=function(v,t){if(v&&v.type==='dsEsp'&&v.k==='moi'){document.querySelectorAll('#main>#fnReqs,#main>#fnDue,#main>#fnGone,#main>#finfo,#main>#propMp,#main>#propResp,#main>#plMig,#main>#apNeuf,#main>.deptban').forEach(x=>x.remove());
  const r=v.r;v.r='';try{return f.call(this,v,t)}finally{v.r=r}}return f.apply(this,arguments)}}
/* La gouvernance se tient chez ceux qui en ont la charge */
{const f=menuSheet;menuSheet=function(){const h=f();return rgGere()||govCan()?h:h.replace(/<button class="mtile" data-a="menuGo" data-k="gov">(?:(?!<\/button>)[\s\S])*<\/button>/,'')}}
