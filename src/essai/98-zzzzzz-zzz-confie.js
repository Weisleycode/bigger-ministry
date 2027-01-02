/* ============ « À FAIRE » : UN SEUL ENDROIT ============ (2 janvier 2027)
   Le même nom paraissait à deux endroits : dans « Prier ensemble » (les confidences) et dans Planning (missions, rapports, culte), et une demande
   de service attendait encore ailleurs. Tantôt plein, tantôt vide, selon la porte. Il n'y a plus qu'une page, avec trois onglets :
   « Reste à faire » ( en attente de ma réponse, pas encore faites quand le jour est passé, avec une date, sans date ; les confidences restent à part),
   « Faites » (tout ce qui est fait, avec son jour, sans limite) et « Envoyé ». Mes tâches y sont aussi. Aucune demande n'est changée ni copiée. */
/* Ce qui attend ma réponse, hors confidences : culte, service, mission, rapport, rendez-vous */
function cfAttL(){const L=[];envL().forEach(x=>{if(x.k==='mod'?avModAtt(x):!x.v||x.rl)L.push({at:Math.max(x.at,x.rl||0),u:x.k==='inc'||x.pr==='Urgent'?1:0,a:`data-a="envO" data-id="${esc(x.id)}"`,t:x.k==='mod'?'Conduire le culte '+moDu(moVif(x).filter(l=>!l.moins&&moAttend(l.d)).map(l=>l.d)):x.ti,s:(x.k==='mod'?'':echTitre(x)+', ')+'de la part de '+x.n})});
 svL().filter(x=>!x.v||x.v==='ref').forEach(x=>L.push({at:+x.at||0,u:0,a:`data-a="svO" data-id="${esc(x.id)}"`,t:svLis(x),s:agUp(svQd(x))+(x.v==='ref'?', je réfléchis':', de la part de '+x.n)}));return L.sort((a,b)=>b.u-a.u||b.at-a.at)}
const cfAtt=()=>[...cfAttL(),...prWait()];
const cfOn=()=>envL().length||prGot().length||suL().length||svL().some(x=>!x.v||x.v==='ref')||prReal()&&envOut().length||cfMis().length;
/* Les confidences gardent leurs cartes et leurs gestes ; l'image du haut et « Rien n'attend » n'ont plus lieu d'être ici */
function cfConf(){if(!prGot().length)return '';const e=document.createElement('template');e.innerHTML=prRecu();e.content.querySelectorAll('.prpic').forEach(x=>x.remove());return `<div class="cfco">${dsH('Des confidences, pour vous seul(e)')}${e.innerHTML}</div>`}
/* Une ligne qui se coche : la même que celle des tâches. Cocher une mission ouvre « C'est fait » */
const cfLg=x=>`<div class="n2jr ck ${x.ok?'ok':''}"><button class="tkc" aria-label="Fait : ${esc(x.t)}" ${x.a}><i>${x.ok?N2(tkCk,15):''}</i></button><button class="tkt" ${x.a}><span>${esc(x.t)}<small>${esc(x.s)}</small></span><u>→</u></button></div>`;
/* Tout ce que je porte déjà : mes tâches, les missions acceptées, les cultes et les services où l'on compte sur moi. Une mission devenue tâche ne paraît qu'une fois */
function cfFaire(w){const t=T(),L=[];(S.actions||[]).filter(a=>!w||(w==='vie')===(a.w==='vie')).map(tkVu).forEach(a=>{const fin=!!a.done;if(!a.rp||!fin)L.push({d:a.d||'',h:a.h||'',fin,at:a.doneAt||'',r:tkRow(a)});if(a.rp)Object.keys(a.ok||{}).forEach(o=>{const x=tkLe(a,o);L.push({d:o,h:x.h||'',fin:true,at:x.doneAt||o,r:tkRow(x)})})});if(w==='vie')return L;
 suL().filter(x=>!(x.en&&msTache(x.en.id))).forEach(x=>{const e=x.en||{};L.push({d:e.d||'',h:e.h||'',r:cfLg(x)})});
 envL().filter(x=>x.k==='mod'&&x.v!=='non').forEach(x=>moVif(x).filter(l=>!l.moins&&!moAttend(l.d)).forEach(l=>L.push({d:l.d,h:'',r:csLn(`data-a="envO" data-id="${esc(x.id)}"`,'Conduire le culte','vous avez dit oui à '+x.n)})));
 svL().filter(x=>x.v==='ok'&&x.d!=='tous').forEach(x=>L.push({d:x.d,h:x.h1||'',r:csLn('data-a="sv"',svLis(x),'vous servez'+(x.h1?', '+hm(x.h1):''))}));
 const V=new Set();return L.filter(x=>{const k=x.d+x.r;if(V.has(k))return false;V.add(k);return true})}
/* Ce qui est fait garde son jour : on le retrouve après minuit */
const cfIso=n=>{const d=new Date(+n||0);return n?new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10):''};
/* Ce que j'ai confié ou envoyé : le seul endroit où le suivre. La page « Missions confiées » de « Gérer l'église » ne montrait que mes propres envois : elle faisait double emploi, et ses liens mènent ici.
   Une mission ouvre sa fenêtre complète (relancer, importance, faite, confier à une autre personne), y compris pour qui n'a pas de compte. */
function cfMis(){return misTri().filter(m=>{const E=envOut().filter(z=>z.ref==='m:'+m.id);return !E.length||!prReal()||E.some(z=>z.c===chCode())})}
function cfEnvoye(O,box,plus,env){const M=cfMis(),R=new Set(M.map(m=>'m:'+m.id)),A1=O.filter(x=>!R.has(x.ref)),A0=A1.filter(x=>x.k!=='mis'),N=A1.filter(x=>x.k==='mis'),T0=(S.tasks||[]).filter(t=>t.to==='assistant'&&!t.srv&&!isAsst()&&!O.some(x=>x.ref==='t:'+t.id)),
  re=(h,b)=>b?`<div class="cfre">${h}${b}</div>`:h,ln=m=>re(csLn(`data-a="misOpen" data-id="${esc(m.id)}"`,m.title||'Une mission',[m.cm?'Coup de main demandé':'Mission confiée',(m.to||[]).length?'à '+m.to.map(t=>t.name).join(' et '):'',m.status==='faite'?'':m.imp==='Urgent'?'urgente':m.imp==='Important'?'importante':'',msEt(m),m.status==='faite'?'':fmtS(m.date)].filter(Boolean).join(' · ')),m.status==='faite'?'':msRlB(m)),
  /* Confié à l'assistance depuis une fiche */
  as=x=>csLn(`data-a="envO" data-id="${esc(x.id)}" data-k="s"`,x.ti,echTitre(x,1)+' · '+x.to.map(t=>envQn(t)+' '+(t.rep==='non'?'ne peut pas':t.rep==='ok'?'l’a fait':t.rep==='pr'?msBlMot(t)||'s’en occupe':'n’a pas encore répondu')).join(' · ')),asf=x=>x.to.length>0&&x.to.every(t=>t.rep==='ok'),
  ta=t=>`<div class="csln"><i class="dot"></i><span>${t.status==='done'?'<b class="done" style="font-weight:400">'+esc(t.title)+'</b>':esc(t.title)}<small>${esc([(person(t.personId)||{}).name?'pour '+person(t.personId).name:'','à '+(t.qui||S.profile.assistant),t.status==='done'?'fait'+(t.retour?' : « '+t.retour+' »':''):'en attente'].filter(Boolean).join(' · '))}</small></span></div>`,
  o=M.filter(m=>m.status!=='faite'),f=M.filter(m=>m.status==='faite'),to=T0.filter(t=>t.status!=='done'),tf=T0.filter(t=>t.status==='done');if(!M.length&&!A1.length&&!T0.length)return '';
 return `<div class="cug">${o.length||to.length||N.some(x=>!asf(x))?box('En cours','hand','b',plus([...o.map(m=>()=>ln(m)),...N.filter(x=>!asf(x)).map(x=>()=>as(x)),...to.map(t=>()=>ta(t))],g=>g())):''}${A0.length?box('Mes autres envois','hand','y',plus(A0,env)):''}${f.length||tf.length||N.some(asf)?box('Terminé','leaf','g',plus([...f.map(m=>()=>ln(m)),...N.filter(asf).map(x=>()=>as(x)),...tf.map(t=>()=>ta(t))],g=>g())):''}</div>`}
/* Un ancien lien, un raccourci ou une page restée ouverte mène au bon endroit */
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='eq'&&ui.view.k==='missions'&&!isAsst())ui.view={type:'en',t:'s'};return f.apply(this,arguments)}}
/* Envoyer se fait dans Planning */
A.cfPlan=()=>{ui.modal=null;ui.cal={mode:'ma',d:T()};A.cal()};NAV.push('cfPlan');
/* Lue depuis la fenêtre complète : la nouvelle date n'est plus à annoncer */
{const f=A.misOpen;A.misOpen=function(el){const r=f.apply(this,arguments),x=(S.missions||[]).find(y=>y.id===el.dataset.id);let ch=0;if(x)msT(x).forEach(t=>{if(t.pn){delete t.pn;ch=1}});if(ch)save();return r}}
function vEn(){const s=ui.view.t==='s',f=ui.view.t==='f',w=s?'':ui.view.w||'',O=envOut().filter(x=>x.c===chCode()||!prReal()),A0=w==='vie'?[]:cfAttL(),W=w==='vie'?0:prWait().length,t=T();dsTitle('Planning','À faire','tout est ici');
 const tout=ui.envAll,plus=(X,f,n=6)=>X.slice(0,tout?200:n).map(f).join('')+(X.length>n&&!tout?'<button class="dslk n2all" data-a="envAll">Tout voir</button>':''),ln=x=>csLn(x.a,x.t,x.s),env=k=>x=>csLn(`data-a="envO" data-id="${esc(x.id)}" data-k="${k}"`,x.ti,echTitre(x,k)+', '+(k?envNms2(x)+(x.to.some(t=>t.rep)?', une réponse est là':''):'de la part de '+x.n)),
  box=(t,i,k,b)=>csC({c:'cubx',t,i,k,b}),K=cfFaire(w),tri=X=>X.sort((a,b)=>(a.d+(a.h||'99')).localeCompare(b.d+(b.h||'99'))),P=tri(K.filter(x=>!x.fin&&x.d&&x.d<t)),D=tri(K.filter(x=>!x.fin&&x.d>=t)),N=K.filter(x=>!x.fin&&!x.d),
  F=[...K.filter(x=>x.fin).map(x=>({at:x.at?pd(x.at).getTime():0,j:x.at,r:x.r})),...(w==='vie'?[]:envL()).filter(x=>x.k!=='mod'&&x.v==='ok'&&!x.rl&&!(S.actions||[]).some(a=>a.srv===x.id)).map(x=>({at:x.fa||x.at,j:cfIso(x.fa||x.at),r:cfLg({ok:1,t:x.ti,s:echTitre(x)+', de la part de '+x.n,a:`data-a="envO" data-id="${esc(x.id)}"`})}))].sort((a,b)=>b.at-a.at),
  jr=d=>d===addD(t,-1)?'Hier':d?erDay(d):'Plus tôt';let j0='';const dat=k=>(x,i)=>{if(!i)j0='';const j=jr(x[k]),h=j!==j0?`<h3 class="cfj">${esc(j)}</h3>`:'';j0=j;return h+x.r},
  tab=`<div class="n2tabs prtb" role="tablist">${[['','Reste à faire',A0.length+W],['f','Faites',0],['s','Envoyé',O.some(x=>x.nv)]].map(([k,l,d])=>`<button role="tab" aria-selected="${k===(ui.view.t||'')}" class="${k===(ui.view.t||'')?'on':''}" data-a="enTab" data-k="${k}">${l}${d?'<i class="n2d2"></i>':''}</button>`).join('')}</div>`;
 const seul=w?`<p class="prs cfw">${w==='vie'?'Seulement votre vie personnelle.':'Sans votre vie personnelle.'} <button class="dslk" data-a="en" data-k="${ui.view.t||''}">Tout voir</button></p>`:'';
 const h=s?cfEnvoye(O,box,plus,env('s'))||prPic('hall','Envoyé','Rien pour le moment','Une mission, un rapport ou une dépense que vous envoyez se suit ici.')
  :f?seul+(F.length?`<div class="cug cf1">${box('Ce qui est fait','leaf','g',plus(F,dat('j'),12))}</div>`:prPic('hall','Faites','Rien pour le moment','Ce que vous cochez vient ici, avec le jour où vous l’avez fait.'))
  :`${seul}<div class="cug">${A0.length||W?box('En attente de votre réponse','eye','y',A0.map(ln).join('')+(W?csLn('data-a="cfVa"',W>1?W+' confidences':'Une confidence','pour vous seul(e)'):'')):''}${P.length?box('Pas encore faites','eye','y','<p class="csno">Leur jour est passé. Cochez ce qui est fait, ou touchez pour choisir un autre jour.</p>'+plus(P,dat('d'),8)):''}${box('Avec une date','cal','b',D.length?plus(D,dat('d'),8):csNo('Rien de prévu.'))}${box('Sans date','hand','g',(N.length?plus(N,x=>x.r,8):csNo('Rien en attente d’une date.'))+'<button class="dslk n2all" data-a="tkNew">+ Ajouter une tâche</button>')}</div>${w==='vie'?'':cfConf()}`;
 return `<div class="n2full prw" data-keep="1">${tab}${h}</div>`}
A.cfVa=()=>{const e=document.querySelector('.cfco');if(e)e.scrollIntoView({block:'start'})};
/* « Toutes mes actions », « Ma liste » : la même page, pour tout le monde. Ouverte depuis Mon parcours ou Mon ministère, elle garde la séparation entre la vie personnelle et le ministère, et le dit */
{const f=A.openMod;A.openMod=function(el){return el&&el.dataset&&el.dataset.k==='actions'?A.en(0,miCtx()):f.apply(this,arguments)}}
A.en=(el,w)=>{const k=el&&el.dataset&&el.dataset.k,t=k==='s'||k==='f'?k:'';ui.modal=null;ui.view={type:'en',t,...(typeof w==='string'&&w?{w}:{})};if(t==='s')envOut().forEach(x=>{x.nv=0});save();render();scrollTo(0,0);if(prReal())prPull(true)};
A.enTab=el=>{const w=ui.view&&ui.view.w;ui.envAll=0;ui.view={type:'en',t:el.dataset.k,...(w?{w}:{})};if(el.dataset.k==='s')envOut().forEach(x=>{x.nv=0});save();render()};
/* Les anciennes portes mènent à la même page */
['pri','prTab'].forEach(k=>{const f=A[k];A[k]=function(el){if(el&&el.dataset&&el.dataset.k==='recu'){echVu('recu');return A.en()}return f.apply(this,arguments)}});

/* Dans Planning, juste à côté de « Mon agenda » */
RIVERS[1].L.splice(1,0,['en','À faire']);{const e=E5.find(x=>x.k==='planning5');if(!e.fam.includes('en'))e.fam.push('en')}

/* ---------- Cocher : la chose quitte « À faire » et va dans « Faites » ; on peut se reprendre aussitôt ---------- */
/* Les cases « À faire » de Mon ministère et de Mon parcours : ce qui reste, et une ligne pour ce qui est fait aujourd'hui */
function cfCarte(K){const R=K.filter(a=>!a.done),n=K.length-R.length;return (R.slice(0,3).map(tkRow).join('')||csNo(n?'Tout est fait pour aujourd’hui.':'Rien à faire aujourd’hui.'))+(n?csLn('data-a="enF"',n>1?n+' faites aujourd’hui':'1 faite aujourd’hui','dans « Faites »'):'')}
A.enF=()=>A.en({dataset:{k:'f'}},miCtx());NAV.push('enF');
let afDer=null;
const afFin=(id,d)=>{const a=(S.actions||[]).find(x=>x.id===id);return !!a&&(a.rp?!!(a.ok||{})[d]:!!a.done)};
{const f=A.togAct;A.togAct=function(el){const id=el.dataset.id,a=(S.actions||[]).find(x=>x.id===id),d=a&&a.rp?el.dataset.d||tkCur(a,T()):'',av=afFin(id,d),y=scrollY,vu=el.nodeType&&el.closest('.tkc'),r=f.apply(this,arguments);
 if(!vu||ui.modal)return r;scrollTo(0,y);document.querySelectorAll('.toast').forEach(e=>e.remove());if(!av&&afFin(id,d)){afDer={id,d};toast('C’est fait, et rangé dans « Faites ».');const t=[...document.querySelectorAll('.toast')].pop();if(t){t.classList.add('mstt');t.insertAdjacentHTML('beforeend','<button data-a="cfAnn">Annuler</button>')}}else if(av&&!afFin(id,d))toast('Remis dans « À faire »');return r}}
A.cfAnn=()=>{const c=afDer;afDer=null;document.querySelectorAll('.toast').forEach(e=>e.remove());if(!c||!afFin(c.id,c.d))return;const y=scrollY;A.togAct({dataset:{id:c.id,...(c.d?{d:c.d}:{})}});scrollTo(0,y)};
