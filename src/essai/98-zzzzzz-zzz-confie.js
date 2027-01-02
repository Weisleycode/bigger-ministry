/* ============ « À FAIRE » : UN SEUL ENDROIT ============ (2 janvier 2027)
   Le même nom paraissait à deux endroits : dans « Prier ensemble » (les confidences) et dans Planning (missions, rapports, culte), et une demande
   de service attendait encore ailleurs. Tantôt plein, tantôt vide, selon la porte. Il n'y a plus qu'une page, avec deux onglets :
   « Pour moi » (en attente de ma réponse, pas encore faites quand le jour est passé, avec une date, sans date, faites avec leur jour ; les confidences restent à part) et « Envoyé ». Mes tâches y sont aussi. Aucune demande n'est changée ni copiée. */
/* Ce qui attend ma réponse, hors confidences : culte, service, mission, rapport, rendez-vous */
function cfAttL(){const L=[];envL().forEach(x=>{if(x.k==='mod'?avModAtt(x):!x.v||x.rl)L.push({at:Math.max(x.at,x.rl||0),u:x.k==='inc'||x.pr==='Urgent'?1:0,a:`data-a="envO" data-id="${esc(x.id)}"`,t:x.k==='mod'?'Conduire le culte '+moDu(moVif(x).filter(l=>!l.moins&&moAttend(l.d)).map(l=>l.d)):x.ti,s:(x.k==='mod'?'':echTitre(x)+', ')+'de la part de '+x.n})});
 svL().filter(x=>!x.v||x.v==='ref').forEach(x=>L.push({at:+x.at||0,u:0,a:`data-a="svO" data-id="${esc(x.id)}"`,t:svLis(x),s:agUp(svQd(x))+(x.v==='ref'?', je réfléchis':', de la part de '+x.n)}));return L.sort((a,b)=>b.u-a.u||b.at-a.at)}
const cfAtt=()=>[...cfAttL(),...prWait()];
const cfOn=()=>envL().length||prGot().length||suL().length||svL().some(x=>!x.v||x.v==='ref')||prReal()&&envOut().length;
/* Les confidences gardent leurs cartes et leurs gestes ; l'image du haut et « Rien n'attend » n'ont plus lieu d'être ici */
function cfConf(){if(!prGot().length)return '';const e=document.createElement('template');e.innerHTML=prRecu();e.content.querySelectorAll('.prpic').forEach(x=>x.remove());return `<div class="cfco">${dsH('Des confidences, pour vous seul(e)')}${e.innerHTML}</div>`}
/* Une ligne qui se coche : la même que celle des tâches. Cocher une mission ouvre « C'est fait » */
const cfLg=x=>`<div class="n2jr ck ${x.ok?'ok':''}"><button class="tkc" aria-label="Fait : ${esc(x.t)}" ${x.a}><i>${x.ok?N2(tkCk,15):''}</i></button><button class="tkt" ${x.a}><span>${esc(x.t)}<small>${esc(x.s)}</small></span><u>→</u></button></div>`;
/* Tout ce que je porte déjà : mes tâches, les missions acceptées, les cultes et les services où l'on compte sur moi. Une mission devenue tâche ne paraît qu'une fois */
function cfFaire(w){const t=T(),L=[];(S.actions||[]).filter(a=>!w||(w==='vie')===(a.w==='vie')).map(tkVu).forEach(a=>{const fin=!!a.done;L.push({d:a.rp&&fin&&a.fin&&a.fin<t?'':a.d||'',h:a.h||'',fin,at:a.doneAt||'',r:tkRow(a)})});if(w==='vie')return L;
 suL().filter(x=>!(x.en&&msTache(x.en.id))).forEach(x=>{const e=x.en||{};L.push({d:e.d||'',h:e.h||'',r:cfLg(x)})});
 envL().filter(x=>x.k==='mod'&&x.v!=='non').forEach(x=>moVif(x).filter(l=>!l.moins&&!moAttend(l.d)).forEach(l=>L.push({d:l.d,h:'',r:csLn(`data-a="envO" data-id="${esc(x.id)}"`,'Conduire le culte','vous avez dit oui à '+x.n)})));
 svL().filter(x=>x.v==='ok'&&x.d!=='tous').forEach(x=>L.push({d:x.d,h:x.h1||'',r:csLn('data-a="sv"',svLis(x),'vous servez'+(x.h1?', '+hm(x.h1):''))}));
 const V=new Set();return L.filter(x=>{const k=x.d+x.r;if(V.has(k))return false;V.add(k);return true})}
/* Ce qui est fait garde son jour : on le retrouve après minuit */
const cfIso=n=>{const d=new Date(+n||0);return n?new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10):''};
function vEn(){const s=ui.view.t==='s',w=s?'':ui.view.w||'',O=envOut().filter(x=>x.c===chCode()||!prReal()),A0=w==='vie'?[]:cfAttL(),W=w==='vie'?0:prWait().length,t=T();dsTitle('Planning','À faire','tout est ici');
 const tout=ui.envAll,plus=(X,f,n=6)=>X.slice(0,tout?200:n).map(f).join('')+(X.length>n&&!tout?'<button class="dslk n2all" data-a="envAll">Tout voir</button>':''),ln=x=>csLn(x.a,x.t,x.s),env=k=>x=>csLn(`data-a="envO" data-id="${esc(x.id)}" data-k="${k}"`,x.ti,echTitre(x,k)+', '+(k?envNms2(x)+(x.to.some(t=>t.rep)?', une réponse est là':''):'de la part de '+x.n)),
  box=(t,i,k,b)=>csC({c:'cubx',t,i,k,b}),K=cfFaire(w),tri=X=>X.sort((a,b)=>(a.d+(a.h||'99')).localeCompare(b.d+(b.h||'99'))),P=tri(K.filter(x=>!x.fin&&x.d&&x.d<t)),D=tri(K.filter(x=>!x.fin&&x.d>=t)),N=K.filter(x=>!x.fin&&!x.d),
  F=[...K.filter(x=>x.fin).map(x=>({at:x.at?pd(x.at).getTime():0,j:x.at,r:x.r})),...(w==='vie'?[]:envL()).filter(x=>x.k!=='mod'&&x.v==='ok'&&!x.rl&&!(S.actions||[]).some(a=>a.srv===x.id)).map(x=>({at:x.up||x.at,j:cfIso(x.up||x.at),r:cfLg({ok:1,t:x.ti,s:echTitre(x)+', de la part de '+x.n,a:`data-a="envO" data-id="${esc(x.id)}"`})}))].sort((a,b)=>b.at-a.at),
  jr=d=>d===addD(t,-1)?'Hier':d?erDay(d):'Plus tôt';let j0='';const dat=k=>(x,i)=>{if(!i)j0='';const j=jr(x[k]),h=j!==j0?`<h3 class="cfj">${esc(j)}</h3>`:'';j0=j;return h+x.r},
  tab=`<div class="n2tabs prtb" role="tablist">${[['','Pour moi',A0.length+W],['s','Envoyé',O.some(x=>x.nv)]].map(([k,l,d])=>`<button role="tab" aria-selected="${(k==='s')===s}" class="${(k==='s')===s?'on':''}" data-a="enTab" data-k="${k}">${l}${d?'<i class="n2d2"></i>':''}</button>`).join('')}</div>`;
 const h=s?O.length?`<div class="cug">${box('Ce que j’ai envoyé','hand','b',plus(O,env('s')))}</div>`:prPic('hall','Envoyé','Rien pour le moment','Une mission, un rapport ou une dépense que vous envoyez se suit ici.')
  :`${w?`<p class="prs cfw">${w==='vie'?'Seulement votre vie personnelle.':'Sans votre vie personnelle.'} <button class="dslk" data-a="en">Tout voir</button></p>`:''}<div class="cug">${A0.length||W?box('En attente de votre réponse','eye','y',A0.map(ln).join('')+(W?csLn('data-a="cfVa"',W>1?W+' confidences':'Une confidence','pour vous seul(e)'):'')):''}${P.length?box('Pas encore faites','eye','y','<p class="csno">Leur jour est passé. Cochez ce qui est fait, ou touchez pour choisir un autre jour.</p>'+plus(P,dat('d'),8)):''}${box('Avec une date','cal','b',D.length?plus(D,dat('d'),8):csNo('Rien de prévu.'))}${box('Sans date','hand','g',(N.length?plus(N,x=>x.r,8):csNo('Rien en attente d’une date.'))+'<button class="dslk n2all" data-a="tkNew">+ Ajouter une tâche</button>')}${F.length?box('Faites','leaf','g',plus(F,dat('j'),4)):''}</div>${w==='vie'?'':cfConf()}`;
 return `<div class="n2full prw" data-keep="1">${tab}${h}</div>`}
A.cfVa=()=>{const e=document.querySelector('.cfco');if(e)e.scrollIntoView({block:'start'})};
/* « Toutes mes actions », « Ma liste » : la même page, pour tout le monde. Ouverte depuis Mon parcours ou Mon ministère, elle garde la séparation entre la vie personnelle et le ministère, et le dit */
{const f=A.openMod;A.openMod=function(el){return el&&el.dataset&&el.dataset.k==='actions'?A.en(0,miCtx()):f.apply(this,arguments)}}
A.en=(el,w)=>{const t=el&&el.dataset&&el.dataset.k==='s'?'s':'';ui.modal=null;ui.view={type:'en',t,...(typeof w==='string'&&w?{w}:{})};if(t)envOut().forEach(x=>{x.nv=0});save();render();scrollTo(0,0);if(prReal())prPull(true)};
A.enTab=el=>{ui.view={type:'en',t:el.dataset.k};if(el.dataset.k==='s')envOut().forEach(x=>{x.nv=0});save();render()};
/* Les anciennes portes mènent à la même page */
['pri','prTab'].forEach(k=>{const f=A[k];A[k]=function(el){if(el&&el.dataset&&el.dataset.k==='recu'){echVu('recu');return A.en()}return f.apply(this,arguments)}});

/* Dans Planning, juste à côté de « Mon agenda » */
RIVERS[1].L.splice(1,0,['en','À faire']);{const e=E5.find(x=>x.k==='planning5');if(!e.fam.includes('en'))e.fam.push('en')}
