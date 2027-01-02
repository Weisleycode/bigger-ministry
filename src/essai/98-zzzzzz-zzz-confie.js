/* ============ « ON ME CONFIE » : UN SEUL ENDROIT ============ (2 janvier 2027)
   Le même nom paraissait à deux endroits : dans « Prier ensemble » (les confidences) et dans Planning (missions, rapports, culte), et une demande
   de service attendait encore ailleurs. Tantôt plein, tantôt vide, selon la porte. Il n'y a plus qu'une page, avec deux onglets :
   « On me confie » (ce qui attend ma réponse, ce que je suis, ce qui est fini) et « J'ai confié ». Aucune demande n'est changée ni copiée. */
/* Ce qui attend ma réponse, hors confidences : culte, service, mission, rapport, rendez-vous */
function cfAttL(){const L=[];envL().forEach(x=>{if(x.k==='mod'?avModAtt(x):!x.v||x.rl)L.push({at:Math.max(x.at,x.rl||0),u:x.k==='inc'||x.pr==='Urgent'?1:0,a:`data-a="envO" data-id="${esc(x.id)}"`,t:x.k==='mod'?'Conduire le culte '+moDu(moVif(x).filter(l=>!l.moins&&moAttend(l.d)).map(l=>l.d)):x.ti,s:(x.k==='mod'?'':echTitre(x)+', ')+'de la part de '+x.n})});
 svL().filter(x=>!x.v||x.v==='ref').forEach(x=>L.push({at:+x.at||0,u:0,a:`data-a="svO" data-id="${esc(x.id)}"`,t:svLis(x),s:agUp(svQd(x))+(x.v==='ref'?', je réfléchis':', de la part de '+x.n)}));return L.sort((a,b)=>b.u-a.u||b.at-a.at)}
const cfAtt=()=>[...cfAttL(),...prWait()];
const cfOn=()=>envL().length||prGot().length||suL().length||svL().some(x=>!x.v||x.v==='ref')||prReal()&&envOut().length;
/* Les confidences gardent leurs cartes et leurs gestes ; l'image du haut et « Rien n'attend » n'ont plus lieu d'être ici */
function cfConf(){if(!prGot().length)return '';const e=document.createElement('template');e.innerHTML=prRecu();e.content.querySelectorAll('.prpic').forEach(x=>x.remove());return `<div class="cfco">${dsH('Des confidences, pour vous seul(e)')}${e.innerHTML}</div>`}
function vEn(){const s=ui.view.t==='s',O=envOut().filter(x=>x.c===chCode()||!prReal()),A0=cfAttL();dsTitle('Planning','On me confie','tout ce qui attend votre réponse, au même endroit');
 const plus=(X,f)=>X.slice(0,ui.envAll?200:6).map(f).join('')+(X.length>6&&!ui.envAll?'<button class="dslk n2all" data-a="envAll">Voir les plus anciens</button>':''),ln=x=>csLn(x.a,x.t,x.s),env=k=>x=>csLn(`data-a="envO" data-id="${esc(x.id)}" data-k="${k}"`,x.ti,echTitre(x,k)+', '+(k?envNms2(x)+(x.to.some(t=>t.rep)?', une réponse est là':''):'de la part de '+x.n)),
  F=envL().filter(x=>x.v&&x.v!=='pr'&&!x.rl).sort((a,b)=>b.at-a.at),C=suL(),box=(t,i,k,b)=>csC({c:'cubx',t,i,k,b}),
  tab=`<div class="n2tabs prtb" role="tablist">${[['','On me confie',cfAtt().length],['s','J’ai confié',O.some(x=>x.nv)]].map(([k,l,d])=>`<button role="tab" aria-selected="${(k==='s')===s}" class="${(k==='s')===s?'on':''}" data-a="enTab" data-k="${k}">${l}${d?'<i class="n2d2"></i>':''}</button>`).join('')}</div>`;
 const h=s?O.length?`<div class="cug">${box('Ce que j’ai confié','hand','b',plus(O,env('s')))}</div>`:prPic('hall','J’ai confié','Rien pour le moment','Une mission, un rapport ou une dépense que vous envoyez se suit ici.')
  :[A0.length?`<div class="cug">${box(A0.length>1?A0.length+' demandes attendent votre réponse':'On attend votre réponse','eye','y',A0.map(ln).join(''))}</div>`:!prWait().length?prPic('hall','On me confie','Rien n’attend votre réponse','Un culte à conduire, un service, une mission, une prière : tout arrive ici.'):'',cfConf(),C.length||F.length?`<div class="cug">${C.length?box('Vous vous en occupez','hand','b',C.map(ln).join('')+'<p class="prs">Touchez une ligne pour dire que c’est fait.</p>'):''}${F.length?box('C’est fait','leaf','g',plus(F,env(''))):''}</div>`:''].join('');
 return `<div class="n2full prw" data-keep="1">${tab}${h}</div>`}
A.en=el=>{const t=el&&el.dataset&&el.dataset.k==='s'?'s':'';ui.modal=null;ui.view={type:'en',t};if(t)envOut().forEach(x=>{x.nv=0});save();render();scrollTo(0,0);if(prReal())prPull(true)};
A.enTab=el=>{ui.view={type:'en',t:el.dataset.k};if(el.dataset.k==='s')envOut().forEach(x=>{x.nv=0});save();render()};
/* Les anciennes portes mènent à la même page */
['pri','prTab'].forEach(k=>{const f=A[k];A[k]=function(el){if(el&&el.dataset&&el.dataset.k==='recu'){echVu('recu');return A.en()}return f.apply(this,arguments)}});
