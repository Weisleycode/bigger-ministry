/* ============ LE POINT DORÉ : LE CHEMIN JUSQU'À CE QUI ATTEND MA RÉPONSE (2 janvier 2027) ============
   Il ne veut dire qu'une chose : « votre réponse est attendue ici ». Jamais une simple information.
   Une seule liste, gdAtt() : conduire un culte, une mission, un service, un rendez-vous demandé ou proposé.
   - avec une date à venir : Planning, Mon agenda, Mois (ou la flèche, ou le mois dans l'année), le jour, la ligne ;
   - sans date, ou date passée : Accueil, où la demande est écrite.
   La réponse donnée, la liste se vide et le point s'en va partout. Une nouvelle sorte de demande n'a qu'à entrer dans gdAtt.
   Les autres points de l'agenda disent seulement qu'il y a quelque chose ce jour-là : ils ne sont plus dorés. */
const GDT='Votre réponse est attendue';
function gdAtt(){const t=T(),L=[],V=(d,o)=>L.push({...o,d:d&&d>=t?d:''}),E=f=>{try{f()}catch(e){console.warn('point doré',e)}};
 E(()=>moMiens().forEach(d=>{if(['att','appel'].includes(moSt(d,myUid())))V(d,{s:`[data-a=moMoi][data-k="${d}"]`})}));
 E(()=>envAtt().forEach(x=>{if(x.k==='mod'||x.k==='rap')return;/* un rapport s'est déjà dit : ce n'est qu'à lire */const o={s:`[data-a=envO][data-id="${CSS.escape(x.id)}"]`};if(x.k==='rdv')V(x.d,{...o,n:1,h:x.h,t:(x.n||'Quelqu’un')+(x.pp?' vous propose un moment':' demande un rendez-vous'),at:['envO',x.id]});else V(x.k==='mis'?x.d:'',o)}));
 E(()=>svAtt().forEach(x=>{let d=x.d==='tous'?x.de||t:x.d;if(x.d==='tous'&&x.dow>=0){if(d<t)d=t;for(let i=0;i<7&&pd(d).getDay()!==x.dow;i++)d=addD(d,1)}V(d,{n:1,h:x.h1,t:'On vous demande : '+svLis(x),at:['svO',x.id],s:`[data-a=svO][data-id="${CSS.escape(x.id)}"]`})}));
 E(()=>{if(!isAsst())asPr().forEach(x=>V(x.d,{n:1,h:x.h,t:'On vous propose : '+x.t,at:['asst',x.id],s:`[data-a=asst][data-id="${CSS.escape(x.id)}"]`}))});
 E(()=>prWait().forEach(()=>V('',{})));
 return L}
/* Dans Mon agenda seulement : la demande est écrite à sa date, avant même la réponse */
{const f=dsAgenda;dsAgenda=function(a,b){const L=f.apply(this,arguments);if(!ui.view||ui.view.type!=='cal')return L;const X=gdAtt().filter(x=>x.n&&x.d&&x.d>=a&&x.d<=b).map(x=>({d:x.d,time:x.h||'',title:x.t,kind:'dept',src:'att',id:x.at[1],at:x.at}));return X.length?[...L,...X].sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||''))):L}}
{const f=dsAct;dsAct=function(x){return x&&x.src==='att'?`data-a="${x.at[0]}" data-id="${esc(x.at[1])}"`:f.apply(this,arguments)}}
{const f=aqCh;aqCh=function(){return f.apply(this,arguments).filter(x=>x.src!=='att')}}
{const f=csKd;csKd=function(x){return x&&x.src==='att'?GDT.toLowerCase():f.apply(this,arguments)}}

/* Poser le point, sans jamais le poser deux fois */
function gdMet(b,o){if(!b||b.querySelector('gd-p'))return;const p=document.createElement('gd-p');p.className=o||'';p.setAttribute('aria-hidden','true');b.classList.add('gdb');b.append(p);const l=b.getAttribute('aria-label');if(l)b.setAttribute('aria-label',l+', '+GDT.toLowerCase());else b.insertAdjacentHTML('beforeend',`<gd-t>, ${GDT.toLowerCase()}</gd-t>`)}
function gdPose(){document.querySelectorAll('gd-p,gd-t').forEach(x=>x.remove());if(FICHE||INSCR)return;const W=gdAtt(),J=W.filter(x=>x.d).map(x=>x.d),$=(q,o,r)=>(r||document).querySelectorAll(q).forEach(b=>gdMet(b,o)),nav='#tabs>button';
 const pl=document.querySelector(nav+'[data-k=planning5]');if(J.length&&pl)gdMet(pl,'na');if(W.length>J.length||J.length&&!pl)$(nav+'[data-k=jour]','na');
 if(!J.length)return;$('#main .rivers [data-k=cal],nav.tabs .dsk [data-k=cal]','li');const m=document.getElementById('main'),v=ui.view;
 J.forEach(d=>$(`.dsweek [data-k="${d}"],.agm [data-k="${d}"]`,'jo',m));
 if(!v||v.type!=='cal')return;const c=agC(),ws=wkStart(c.d),mo=c.d.slice(0,7);
 if(c.mode==='ma'){if(J.some(d=>d<ws||d>addD(ws,6)))$('.ags [data-k=mois]','li');m.querySelectorAll('.cswk .hd span').forEach((s,i)=>{if(i&&J.includes(addD(ws,i-1)))gdMet(s,'li')})}
 else if(c.mode==='mois'){if(J.some(d=>d.slice(0,7)>mo))$('.agb[data-k="1"]','co',m);if(J.some(d=>d.slice(0,7)<mo))$('.agb[data-k="-1"]','co',m)}
 else{J.forEach(d=>{if(d.slice(0,4)===mo.slice(0,4))m.querySelectorAll('.aga>button').forEach(b=>{if(b.dataset.k.slice(0,7)===d.slice(0,7))gdMet(b.querySelector('b'),'li')})});if(J.some(d=>d.slice(0,4)>mo.slice(0,4)))$('.agb[data-k="1"]','co',m)}
 W.forEach(x=>x.d&&x.s&&m.querySelectorAll(x.s).forEach(b=>{gdMet(b,'co');const e=b.querySelector('b')||b.querySelector('span'),e0=e&&e.firstChild;if(e0&&e0.nodeType===3&&b.matches('.dsslot,.csln'))e0.data=e0.data.replace(/\s\(votre\sréponse\sest\sattendue\)$/,'');if(b.matches('.dsslot,.csln')){const s=b.querySelector('small'),v=b.querySelector('gd-t');if(v)v.remove();if(s&&!/réponse est attendue/i.test(s.textContent))s.append(' · '+GDT)}}));
 const l=m.querySelector('div.agl');if(l&&!l.querySelector('.gdl'))l.insertAdjacentHTML('afterbegin',`<span class="gdl"><i class="agd"></i>${GDT}</span>`)}
{const f=postRender;postRender=function(){const r=f.apply(this,arguments);try{gdPose()}catch(e){console.warn('point doré',e)}return r}}
{const g=REGLES.find(x=>x[0]==='agenda');if(g)g[3].push(['Le point doré','Il montre le chemin jusqu’à ce qui attend votre réponse : Planning, Mon agenda, le mois, le jour, puis la ligne. Une demande sans date vous attend sur l’Accueil. Dès que vous avez répondu, il s’en va.','On suit le point, sans chercher. Il ne paraît jamais pour une simple information.'])}
