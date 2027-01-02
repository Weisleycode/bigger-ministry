/* ============ PAS PU CETTE FOIS ============ (2 janvier 2027)
   Une mission commencée n'est pas toujours faite ni refusée : il manquait un papier, le bureau était fermé. La personne raconte ce qui a bloqué
   et choisit quand y retourner, ou dit qu'elle ne le sait pas encore. La mission reste ouverte : ni faite, ni refusée.
   Tout tient dans la réponse déjà prévue (mot) : v reste 'pr', et bl garde les cinq derniers essais { at, m, d, h }. Aucune règle du serveur ne change.
   Qui a confié reçoit un avis (fiche en:'nou') et répond par la fiche de relance (en:'rel', rp : 'ok' ou 'vu' d'accord, 'date' autre date). */
const msJ=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')?d:'',msH=h=>/^\d\d:\d\d$/.test(h||'')?h:'';
const msBlNet=L=>(Array.isArray(L)?L:[]).slice(-5).map(b=>({at:+(b||{}).at||0,m:envS((b||{}).m,400),d:msJ((b||{}).d),h:msH((b||{}).h),...((b||{}).p?{p:1}:{})})).filter(b=>b.at);
const msBlD=t=>(t&&t.bl&&t.bl[t.bl.length-1])||null;
const msQd=b=>b&&b.d?fmtL(b.d)+(b.h?' à '+hm(b.h):''):'';
/* Le jour choisi par la personne (pd) : il suit aussi un simple changement de date, sans compte rendu */
const msPdNet=p=>p&&typeof p==='object'?{d:msJ(p.d),h:msJ(p.d)?msH(p.h):''}:null,msPdA=(a,b)=>JSON.stringify(a||null)===JSON.stringify(b||null);
const msPdMot=t=>t&&t.rep==='pr'&&t.pd&&t.pd.d?'s’en occupe, prévu le '+msQd(t.pd):'';
/* En un mot, tant que ce n'est pas fini */
const msBlMot=t=>{const b=t&&(!t.rep||t.rep==='pr')&&msBlD(t),d=b&&(t.pd?t.pd.d:b.d);return b&&b.p?'oui, mais plutôt le '+(t.pd&&t.pd.d?msQd(t.pd):msQd(b)):b?'pas pu cette fois'+(d?', reporté au '+fmtS(d):', pas encore de date'):msPdMot(t)};
/* La même mission, déjà montrée ce jour-là comme tâche faite : une seule ligne */
const msDouble=(x,d)=>x.src==='en'&&tkOn(d).some(a=>a.srv===x.id);
/* Qui a confié n'a pas encore réagi au dernier compte rendu */
const msBlLire=t=>{const b=t&&t.rep==='pr'&&msBlD(t);return !!b&&t.blv!==b.at};
const msBlNeuf=(t,y)=>JSON.stringify(t.bl||[])!==JSON.stringify(y.bl||[])||!msPdA(t.pd,y.pd);
/* Seul le jour a changé */
const msPdSeul=(t,y)=>y.v===t.rep&&JSON.stringify(t.bl||[])===JSON.stringify(y.bl||[])&&!msPdA(t.pd,y.pd);
/* Chez qui a confié : la nouvelle date rejoint la mission, s'il n'y a qu'une personne */
function msBlPrend(x,t,y){const a=t.pd||null,b=y.pd||null;if(msPdSeul(t,y)&&a&&!t.dd)t.pn=1;t.bl=y.bl||[];t.pd=b;if(!b||!b.d||msPdA(a,b))return;const z=(S.missions||[]).find(q=>'m:'+q.id===x.ref);if(z&&z.to.length===1&&z.status!=='faite'){z.date=b.d;z.time=b.h}}
/* L'histoire des essais, la même des deux côtés */
function msHist(L){return L&&L.length?`<ul class="msbl">${L.map((b,i)=>`<li><small>${esc(agUp(fmtL(dsIso(b.at).slice(0,10))))}</small><span>« ${esc(b.m)} »</span><small>${b.p?'Date proposée : '+esc(msQd(b)):b.d?(i===L.length-1?'Reporté au ':'Était reporté au ')+esc(msQd(b)):i===L.length-1?'Pas encore de date':'Sans date ce jour-là'}</small></li>`).join('')}</ul>`:''}

/* ---------- Lire et écrire ---------- */
{const f=envRd;envRd=function(d){const x=f.apply(this,arguments);if(!x||x.k!=='mis'&&x.k!=='rel')return x;const o=gmU(d),J=s=>{try{return JSON.parse(s||'{}')||{}}catch(e){return {}}};
 if(x.k==='mis'){const r=J(o.mot),L=msBlNet(r.bl),q=msPdNet(r.pd);if(L.length)x.bl=L;if(q)x.pd=q}else{const j=J(o.json);if(['ok','vu','date'].includes(j.rp))x.rp={v:j.rp,d:msJ(j.d),h:msH(j.h),w:envS(j.w,300)}}return x}}
/* La réponse de qui a confié compte tant que la personne n'a rien dit depuis */
{const f=msRange;msRange=function(L){const R=L.filter(x=>x.k==='rel'),T1=f.apply(this,arguments);T1.forEach(x=>{const r=R.filter(r=>r.re===x.id&&r.uid===x.uid).sort((a,b)=>b.cr-a.cr)[0];if(r&&r.rp&&x.k==='mis'&&x.v==='pr'&&r.cr>x.up)x.rp=r.rp});return T1}}
/* Une réponse suivante garde l'histoire. La fiche du serveur tient en 2 000 signes : les plus anciens essais raccourcissent d'abord. */
{const f=envRep;envRep=async function(id,v,m,ct){const x=envL().find(y=>y.id===id);if(!x||x.k!=='mis')return f.apply(this,arguments);const L=msBlNet((ct&&ct.bl)||x.bl),pd=msPdNet((ct&&ct.pd)||x.pd);if(!L.length&&!pd)return f.apply(this,arguments);
 const long=()=>JSON.stringify({v,m:envS(m,900),f:1,bl:L,pd}).length>1900;if(long())L.slice(0,-1).forEach(b=>{b.m=b.m.slice(0,150)});while(L.length>1&&long())L.shift();
 const ok=await f.call(this,id,v,m,{...(ct||{}),...(L.length?{bl:L}:{}),...(pd?{pd}:{})});if(ok){const y=envL().find(y=>y.id===id);if(y){if(L.length)y.bl=L;if(pd)y.pd=pd;if(!(ct&&ct.garde))delete y.rp}if(v!=='pr')msNou(x,0);save()}return ok}}
/* L'avis chez qui a confié : une seule fiche à la fois, sans rien de privé */
async function msNou(x,neuf,r='bl'){if(!prReal())return;const V=S.msNou=S.msNou||{},av=V[x.id],id='en'+envNow();try{if(neuf){await fsReq('PATCH',svPath(x.uid,id)+'?currentDocument.exists=false',gmF({json:JSON.stringify({en:'nou',r,re:x.id,w:'Des nouvelles'}),at:Date.now(),uid:myUid(),st:'env'}));V[x.id]=id}else delete V[x.id];save();if(av)fsReq('DELETE',svPath(x.uid,av)).catch(()=>{})}catch(e){}}

/* ---------- Chez qui s'en occupe ---------- */
const msDateH=F=>`<div class="grid2 msbd"><div><label class="f" for="ms_d">Le jour</label><input id="ms_d" type="date" min="${T()}" value="${esc(F.d)}"${F.sd?' disabled':''}></div><div><label class="f" for="ms_h">L’heure (facultatif)</label><input id="ms_h" type="time" value="${esc(F.h)}"${F.sd?' disabled':''}></div></div>`;
function msBlForm(M){const x=M.x,F=M.bl;return `<div class="svt"><b>${esc(x.ti)}</b></div><h3><label for="ms_m">Qu’est-ce qui a bloqué ?</label></h3><textarea id="ms_m" rows="3" maxlength="400" placeholder="Ex. J’y suis allé(e). Il fallait un papier, il n’arrive que dans trois semaines.">${esc(F.m)}</textarea><h3>Quand y retourner ?</h3>${msDateH(F)}<div class="gmrx msch"><button class="${F.sd?'on':''}" data-a="msBlSd" aria-pressed="${!!F.sd}">Je ne sais pas encore</button></div><p class="prs">${esc(x.n)} lira votre compte rendu. La mission reste ouverte, et le rappel suit la nouvelle date.</p><div class="svc"><button class="n2btn nv" data-a="msBlOk">Envoyer à ${esc(x.n)}</button><button class="n2btn ol" data-a="msBlNon">Retour</button></div>`}
const msBlGarde=()=>{const F=(ui.modal||{}).bl||(ui.modal||{}).dt;if(!F)return F;const g=i=>document.getElementById(i);if(g('ms_m'))F.m=g('ms_m').value;if(g('ms_d'))F.d=g('ms_d').value;if(g('ms_h'))F.h=g('ms_h').value;return F};
A.msBl=()=>{const M=ui.modal;if(!M||M.type!=='en'||!M.x)return;M.bl={m:val('en_m').trim().slice(0,400),d:'',h:''};modal()};
A.msBlSd=()=>{const F=msBlGarde();if(!F)return;F.sd=!F.sd;if(F.sd){F.d='';F.h=''}modal()};
A.msBlNon=()=>{const M=ui.modal;if(M){delete M.bl;delete M.dt;modal()}};
/* Le jour et l'heure choisis sont-ils à venir ? */
function msDateOk(F,sd){if(sd&&F.sd)return true;if(!msJ(F.d)){formErr(sd?'Choisissez un jour, ou « Je ne sais pas encore ».':'Choisissez un jour.','ms_d');return false}if(F.d<T()||F.d===T()&&msH(F.h)&&F.h<=mzT()){formErr('Choisissez un moment à venir.',F.d<T()?'ms_d':'ms_h');return false}return true}
/* La tâche suit la nouvelle date, avec le rappel habituel ; sans tâche encore, elle est créée */
/* ab : le dernier essai, pour le dire sur la ligne de la tâche */
function msTaDate(x,d,h,m){let a=msTache(x.id);if(a&&a.rp)return;if(!a){a={id:uid(),title:x.ti.slice(0,200),prio:x.pr||'Normal',done:false,who:[],srv:x.id,de:x.n,sc:chCode()};(S.actions=S.actions||[]).push(a)}Object.assign(a,{d:d||'',h:d?h||'':'',rem:d?tkPro({d,h:h||''}):[],vu:Date.now(),sn:0,...(m?{ab:{m:m.slice(0,200),d:T(),h:mzT()}}:{})})}
async function msReporte(x,m,bl,d,h,neuf){const ok=await envRep(x.id,'pr',m,{bl,pd:{d,h}});if(!ok)return false;msTaDate(x,d,h,neuf?m:'');save();return true}
A.msBlOk=async()=>{const M=ui.modal,F=msBlGarde();if(!F||M.busy)return;formClr();const m=F.m.trim();if(m.length<3){formErr('Écrivez en quelques mots ce qui a bloqué.','ms_m');return}if(!msDateOk(F,1))return;M.busy=1;
 const x=M.x,d=F.sd?'':F.d,h=F.sd?'':msH(F.h),ok=await msReporte(x,m,[...msBlNet(x.bl),{at:Date.now(),m,d,h}],d,h,1);M.busy=0;if(!ok)return;msNou(x,1);if(ui.modal===M)ui.modal=null;modal();render();toast(x.n+' lira votre compte rendu.'+(d?' C’est reporté au '+msQd({d,h})+'.':' Dites le jour quand vous le saurez.'))};
/* Le jour de la tâche est choisi, ou change : qui a confié le lit. Seul un changement le prévient. */
async function msPd(x,a){const p={d:a.d||'',h:a.d?a.h||'':''},av=x.pd;if(x.v!=='pr'||x.cl||msPdA(av,p))return;if(!await envRep(x.id,'pr',x.m||'',{pd:p}))return;if(av)msNou(x,1,'dt')}
{const f=A.tkOk;A.tkOk=function(){const M=ui.modal,r=f.apply(this,arguments);if(!M||ui.modal===M)return r;const a=(S.actions||[]).find(y=>M.id?y.id===M.id:M.srv&&y.srv===M.srv.srv&&!y.done),x=a&&a.srv&&!a.rp&&!a.done&&msSrv(a.srv);if(x)msPd(x,a).catch(()=>{});return r}}
/* L'autre date proposée par qui a confié : elle prend sa place */
A.msDOk=async()=>{const M=ui.modal,x=M&&M.x,r=x&&x.rp;if(!r||r.v!=='date'||M.busy)return;M.busy=1;const L=msBlNet(x.bl),b=L[L.length-1];if(b)Object.assign(b,{d:r.d,h:r.h});const ok=await msReporte(x,'D’accord pour le '+msQd(r)+'.',L,r.d,r.h);M.busy=0;if(!ok)return;msNou(x,1,'dt');if(ui.modal===M)ui.modal=null;modal();render();toast('C’est noté pour le '+msQd(r)+'.')};
{const f=envSh;envSh=function(M){const x=M.x;if(!x||x.k!=='mis')return f.apply(this,arguments);const dep=(h,L)=>L&&L.length&&envQd(x)?h.replace('<span>'+esc(agUp(envQd(x)))+'</span>',()=>'<span>Au départ : '+esc(envQd(x))+'</span>'):h;
 if(M.s)return M.dt?msDtForm(M):dep(f.apply(this,arguments),(x.to.find(t=>t.bl&&t.bl.length)||{}).bl);if(M.bl)return msBlForm(M);let h=dep(f.apply(this,arguments),x.bl);const r=x.rp,ouv=!x.cl&&(!x.v||x.v==='pr'||x.rl);
 if(r){const dit=r.v==='date'?`<p class="prs msrl">${esc(x.n)} propose une autre date\u00a0: <b>${esc(msQd(r))}</b>.${r.w?' « '+esc(r.w)+' »':''}</p><button class="n2btn nv" data-a="msDOk">D’accord pour cette date</button>`:`<p class="prs msrl">${esc(x.n)} ${(x.bl||[]).some(b=>b.p)&&x.bl[x.bl.length-1].p?'est d’accord pour cette date':'a lu votre compte rendu : c’est d’accord'}.</p>`;h=/<p class="prs msrl">[^]*?<\/p>/.test(h)?h.replace(/<p class="prs msrl">[^]*?<\/p>/,()=>dit):h.replace('<p class="prs">Vous vous en occupez.',()=>dit+'<p class="prs">Vous vous en occupez.')}
 if(r&&r.v==='date')h=h.replace(/<button class="n2btn nv" data-a="envOk" data-k="pr">[^<]*<\/button>/,'');
 if(x.bl&&x.bl.length)h=h.replace(/(<h3><label for="en_m">|$)/,z=>msHist(x.bl)+z);
 if(ouv)h=h.replace(/<button class="n2btn ol" data-a="(envOk|rfMis)" data-k="non">/,z=>'<button class="n2btn ol" data-a="msBl">Pas pu cette fois</button>'+z);return h}}

/* ---------- Chez qui a confié ---------- */
/* Le compte rendu, l'histoire, et trois suites : d'accord, autre date, écrire */
function msSuiteH(z,t){const b=msBlD(t),at=`data-id="${esc(z.id)}" data-u="${esc(t.u)}"`,lire=msBlLire(t),ouv=t.rep==='pr';
 return `<div class="mssu"><p class="prs"><b>${esc(envQn(t))}</b> : ${esc(ouv?msBlMot(t):t.rep==='ok'?'c’est fait':'ne peut pas').replace(/\.$/,'')}.${!ouv&&t.m?' « '+esc(t.m)+' »':''}</p>${msHist(t.bl)}${ouv&&t.dd?`<p class="prs">Vous avez proposé le ${esc(msQd(t.dd))}. Pas encore de réponse.</p>`:ouv&&!lire?'<p class="prs">Vous avez répondu : c’est vu.</p>':''}${ouv?`<div class="svc">${lire?`<button class="n2btn nv" data-a="msVuOk" ${at}>D’accord</button>`:''}<button class="n2btn ol" data-a="msDt" ${at}>${b&&b.d?'Changer la date':'Proposer une date'}</button><button class="n2btn ol" data-a="reMsg" data-u="${esc(t.u)}">Écrire</button></div>`:''}</div>`}
const msDeB=el=>{const z=envOut().find(y=>y.id===el.dataset.id),t=z&&z.to.find(y=>y.u===el.dataset.u);return t&&msBlD(t)?{z,t}:null};
A.msVuOk=async el=>{const o=msDeB(el);if(!o||el.disabled)return;el.disabled=true;const b=msBlD(o.t);try{await msFiche(o.z,o.t,0,msImpDe(o.z),'C’est d’accord.',{rp:b.d?'ok':'vu'});o.t.blv=b.at;save();if(ui.modal)modal();render();toast(envQn(o.t)+' sait que vous êtes d’accord.')}catch(e){el.disabled=false;toast('Pas envoyé : vérifiez Internet.')}};
A.msDt=el=>{const o=msDeB(el);if(!o)return;const b=msBlD(o.t);ui.modal={type:'en',s:1,x:o.z,dt:{u:o.t.u,m:'',d:b.d>=T()?b.d:'',h:b.h}};modal()};
function msDtForm(M){const F=M.dt,t=M.x.to.find(y=>y.u===F.u);return `<div class="svt"><b>${esc(M.x.ti)}</b></div>${msDateH(F)}<h3><label for="ms_m">Un mot, si vous le souhaitez</label></h3><textarea id="ms_m" rows="2" maxlength="300">${esc(F.m)}</textarea><div class="svc"><button class="n2btn nv" data-a="msDtOk">Proposer à ${esc(envQn(t))}</button><button class="n2btn ol" data-a="msBlNon">Retour</button></div>`}
A.msDtOk=async()=>{const M=ui.modal,F=msBlGarde();if(!F||M.busy)return;formClr();if(!msDateOk(F))return;const t=M.x.to.find(y=>y.u===F.u),b=msBlD(t);M.busy=1;try{await msFiche(M.x,t,1,msImpDe(M.x),F.m.trim()||'Une autre date',{rp:'date',d:F.d,h:msH(F.h)});t.blv=b.at;M.busy=0;save();if(ui.modal===M)ui.modal=null;modal();render();toast(envQn(t)+' reçoit votre proposition.')}catch(e){M.busy=0;toast('Pas envoyé : vérifiez Internet.')}};
const msPdLire=t=>!!t.pn&&t.rep==='pr'&&!!t.pd&&!msBlLire(t);
{const f=A.envO;A.envO=function(el){const r=f.apply(this,arguments),M=ui.modal;if(M&&M.type==='en'&&M.s&&M.x.to.some(t=>t.pn)){M.x.to.forEach(t=>{delete t.pn});save()}return r}}
/* Sur l'Accueil de qui a confié, jusqu'à ce qu'il réponde ; chez qui s'en occupe, l'autre date se dit */
{const f=dsAtt;dsAtt=function(R){const L=[];try{if(prReal()){envOut().filter(x=>x.c===chCode()&&x.to.some(msBlLire)).slice(0,2).forEach(x=>L.push({t:envQn(x.to.find(msBlLire))+(msBlD(x.to.find(msBlLire)).p?' peut, mais plutôt le '+msQd(msBlD(x.to.find(msBlLire)))+' : ':' n’a pas pu cette fois : ')+x.ti,a:`data-a="envO" data-id="${esc(x.id)}" data-k="s"`,l:'Lire'}));envOut().filter(x=>x.c===chCode()&&x.to.some(msPdLire)).slice(0,1).forEach(x=>{const t=x.to.find(msPdLire);L.push({t:envQn(t)+(t.pd.d?' a choisi un autre jour, '+msQd(t.pd):' n’a plus de date')+' : '+x.ti,a:`data-a="envO" data-id="${esc(x.id)}" data-k="s"`,l:'Lire'})})}}catch(e){console.warn('suite',e)}
 const r=f.apply(this,arguments);r.forEach(y=>{const x=y.a&&envL().find(x=>x.rl&&x.rp&&x.rp.v==='date'&&y.a.includes(`data-id="${esc(x.id)}"`));if(x)y.t=x.n+' propose une autre date : '+x.ti});return [...L,...r]}}
/* Toucher l'avis ouvre le compte rendu lui-même */
{const f=ntGo;ntGo=function(g){const m=/^envoi:(.*)$/.exec(String(g||''));if(!m||!dmOn())return f.apply(this,arguments);const me=++ntGoN;avAuj();const v=ui.view;(async()=>{await avLire(()=>prD,()=>prPull(true));if(me!==ntGoN||ui.modal||ui.view!==v)return;const x=envOut().find(y=>y.id===m[1])||envOut().find(y=>y.to.some(msBlLire));pushNav();A.en();if(x)A.envO({dataset:{id:x.id,k:'s'}})})()}}
{const r=REGLES.find(x=>x[0]==='missions');if(r&&Array.isArray(r[4]))r[4].push(['Pas pu cette fois','Racontez ce qui a bloqué, puis choisissez quand y retourner, ou dites que vous ne le savez pas encore. Qui a confié peut dire d’accord, changer la date ou vous écrire.','Essayer sans y arriver n’est ni un refus, ni un échec : la mission reste ouverte.'])}
