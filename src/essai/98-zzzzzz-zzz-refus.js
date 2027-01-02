/* ============ UN REFUS N'EST JAMAIS SEC ============ (2 janvier 2027)
   « Je ne peux pas » partait seul : froid, et sans suite. Un petit mot est maintenant déjà écrit ; la personne le lit, le change si elle veut, et l'envoie.
   Il ne donne jamais de raison à sa place. Pour le culte, elle peut proposer un autre dimanche, une seule fois : qui a choisi dit « C'est d'accord » ou lui écrit.
   La réponse porte no = les dates refusées, pd = le dimanche proposé (dans mot, lu par la seule personne qui a demandé). La demande porte li = les dimanches encore libres.
   Des fonctions, pas des const : d'autres fichiers s'en servent au premier affichage. */
/* Vous ou tu : « vous » par défaut, jamais deviné. Le choix est retenu pour cette personne, seulement ici, chez qui écrit. Les phrases de l'application restent au « vous » */
function rfTu(u){return !!(u&&(S.tuD||{})[u])}
function rfTv(u){return u?`<div class="rftv" role="group" aria-label="Vous ou tu"><button data-a="rfTv" data-u="${esc(u)}" data-k="" aria-pressed="${!rfTu(u)}" class="${rfTu(u)?'':'on'}">Vous</button><button data-a="rfTv" data-u="${esc(u)}" data-k="1" aria-pressed="${rfTu(u)}" class="${rfTu(u)?'on':''}">Tu</button></div>`:''}
/* L'étiquette du mot, et le choix juste à côté */
function rfLab(id,x){return `<div class="rfla"><h3><label for="${id}" aria-label="Votre mot pour ${esc(x.n)}">Votre mot</label></h3>${rfTv(x.uid)}</div>`}
function rfCulte(N,pd0,u){const t=rfTu(u);return 'Merci de '+(t?'ta':'votre')+' confiance. Je ne peux malheureusement pas conduire le culte '+moDu(N.slice().sort())+'.'+(pd0?' Je peux conduire celui du '+fmtL(pd0)+', si cela '+(t?'te':'vous')+' convient.':' Que le Seigneur '+(t?'te':'vous')+' bénisse.')}
function rfMis(u){return 'Merci de '+(rfTu(u)?'ta':'votre')+' confiance. Je ne peux malheureusement pas m’en occuper cette fois.'}
function rfSv(x,ra){return 'Merci d’avoir pensé à moi. Je ne peux malheureusement pas '+(x.d==='tous'?'prendre ce service.':'servir ce jour-là.')+(ra?' '+ra:'')+' Que le Seigneur '+(rfTu(x.uid)?'te':'vous')+' bénisse.'}
function rfRdv(x){const t=rfTu(x.uid);return x.oui||x.v==='ok'?'Je ne suis malheureusement plus libre à ce moment-là. Merci de '+(t?'ta':'votre')+' compréhension.':'Merci de '+(t?'ta':'votre')+' proposition. Je ne suis malheureusement pas libre à ce moment-là.'}
/* Une relance déjà écrite (98-zzzzzz-reponses.js) : les mêmes mots, au « tu » */
function rfRel(w,u){return rfTu(u)?String(w||'').replace(/reviens vers vous/g,'reviens vers toi').replace(/Avez-vous/g,'As-tu').replace(/avez-vous/g,'as-tu').replace(/je vous propose/g,'je te propose').replace(/vous irait/g,'t’irait'):String(w||'')}
/* Le mot suit les choix tant que la personne n'y a pas touché ; ce qu'elle a écrit n'est jamais remplacé */
function rfMot(M,neuf){const v=(M.mm||'').trim();if(!v||v===M.auto)M.mm=neuf;M.auto=neuf;return M.mm}
/* Les dimanches que l'on peut proposer : libres quand la demande est partie, et toujours libres pour ce que je sais */
function rfLibres(){const L=[],m=T().slice(0,7);for(let i=0;i<4;i++)L.push(...moDates(moAdd(m,i)).filter(d=>d>T()&&!moPas(d)&&!moCh(d)));return L.slice(0,8)}
function rfChoix(x){const moi=new Set(moLg(x.w).filter(l=>!l.moins).map(l=>l.d)),m=T().slice(0,7),B=(x.li||[]).length?x.li:[0,1,2].flatMap(i=>moDates(moAdd(m,i)));return B.filter(d=>{const c=(S.condDay||{})[d];return d>T()&&!moi.has(d)&&!moPas(d)&&!condDayMe(d)&&!(c&&c.n)}).slice(0,6)}
function rfCulteH(M){const x=M.x,N=M.non||[],L=rfChoix(x);if(M.pd&&!L.includes(M.pd))M.pd='';return `${L.length?`<h3>Un autre dimanche vous irait ?</h3><div class="gmrx rfdi" role="group" aria-label="Un autre dimanche">${L.map(d=>`<button class="${M.pd===d?'on':''}" aria-pressed="${M.pd===d}" data-a="rfPd" data-k="${d}">${esc(agUp(moD3(d)))}</button>`).join('')}</div>${M.pd?jlLi({d:M.pd,h:moH(M.pd)||'',ex:['mod:'+M.pd],culte:1}):''}`:''}${rfLab('en_m',x)}<textarea id="en_m" rows="6" maxlength="900">${esc(rfMot(M,rfCulte(N,M.pd,x.uid)))}</textarea><p class="prs">Vous pouvez le changer. Vous n’avez pas à dire pourquoi.</p>`}
function moD3(d){const j=pd(d);return j.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'')}
const rfRe=f=>{const M=ui.modal;if(!M)return;const e=document.querySelector('#modal #en_m,#modal #sv_m,#modal #fm_w');fmGarde();if(e)M.mm=e.value;f(M);const s=document.querySelector('#modal .sheet'),y=s?s.scrollTop:0;modal();const z=document.querySelector('#modal .sheet');if(z)z.scrollTop=y};
A.rfTv=el=>{const T0=S.tuD=S.tuD||{},u=el.dataset.u;if(el.dataset.k)T0[u]=1;else delete T0[u];save();rfRe(()=>{})};
A.rfPd=el=>rfRe(M=>{M.pd=M.pd===el.dataset.k?'':el.dataset.k});
/* Un refus porte au moins quelques mots : effacés, ils reviennent, et la personne décide */
function rfVide(id,auto){const e=document.getElementById(id);if(!e||e.value.trim())return false;e.value=auto;formClr();formErr('Laissez au moins quelques mots. Nous avons remis les nôtres : changez-les comme vous voulez.','#'+id);return true}

/* ---------- Une mission, un rendez-vous, un service ---------- */
A.rfMis=()=>rfRe(M=>{M.rf=1;M.auto=''});
A.rfMoins=()=>{const M=ui.modal;M.rf=0;M.mm='';modal()};
{const f=envSh;envSh=function(M){if(!M.rf||M.x.k!=='mis'||M.s)return f.apply(this,arguments);const x=M.x;return `<div class="dsital">De la part de ${esc(x.n)}</div><div class="svt"><b>${esc(x.ti)}</b><span>${esc(agUp(envQd(x)))}</span></div>${rfLab('en_m',x)}<textarea id="en_m" rows="4" maxlength="900">${esc(rfMot(M,rfMis(x.uid)))}</textarea><p class="prs">Vous pouvez le changer. Vous n’avez pas à dire pourquoi.</p><button class="n2btn nv" data-a="envOk" data-k="non">Envoyer ma réponse</button><button class="dslk n2all" data-a="rfMoins">Revenir</button>`}}
{const f=A.envOk;A.envOk=function(el){const M=ui.modal;if(M&&M.rf&&el.dataset.k==='non'&&rfVide('en_m',rfMis(M.x.uid)))return;return f.apply(this,arguments)}}
{const f=A.svOk;A.svOk=function(el){const M=ui.modal;if(M&&M.type==='sv'&&el.dataset.v==='non'&&rfVide('sv_m',rfSv(M.x,M.ra)))return;return f.apply(this,arguments)}}

/* ---------- Chez qui a choisi : le mot, et le dimanche proposé ---------- */
function rfRep(d){const no=siNon(d);if(!no||!no.u)return null;const x=moEnvDe(d,no.u),t=x&&x.to.find(t=>t.u===no.u);if(!t||!(t.no||[]).includes(d))return null;const p=t.dpd&&t.dpd>T()&&t.pdo!==t.dpd?t.dpd:'',c=p&&moCh(p);return {x,t,m:t.m||'',pd:p,pris:c&&!siNon(p)?c.n:'',n:no.n,u:no.u}}
/* Une réponse changée après coup (« Je ne peux plus ») se relit aussi */
async function rfLit(){let ch=0;const V=new Map();Object.keys(S.condNon||{}).filter(d=>d>=T()&&siNon(d)).forEach(d=>{const u=siNon(d).u,x=u&&u!==myUid()&&moEnvDe(d,u),t=x&&x.to.find(t=>t.u===u);if(t&&t.ok===1&&!(t.no||[]).includes(d)&&(t.rfn||0)<8)V.set(x.id+u,[x,t])});
 await Promise.all([...V.values()].map(async([x,t])=>{let o,r;try{o=await fsReq('GET',svPath(t.u,x.id));if(!o)return;r=JSON.parse(gmU(o).mot||'{}')||{}}catch(e){return}t.rfn=(t.rfn||0)+1;const N=(Array.isArray(r.no)?r.no:[]).filter(mdD).slice(0,10);if(N.length){t.no=N;t.dpd=mdD(r.pd)?r.pd:'';t.m=envS(r.m,900);t.rep=r.v==='non'?'non':'ok';t.rfn=0;ch=1}}));if(ch){save();envRe()}}
{const f=prPull;prPull=async function(){const r=await f.apply(this,arguments);try{if(prReal()&&canMod())await rfLit()}catch(e){console.warn('refus',e)}return r}}
function rfBloc(d){const r=rfRep(d);if(!r)return '';return `${r.m?`<p class="rfmo">« ${esc(r.m)} »</p>`:''}${r.pd?`<p class="prs">${esc(r.n)} propose le <b>${esc(fmtL(r.pd))}</b>. ${r.pris?'Ce jour-là, c’est déjà '+esc(r.pris)+'.':'Personne n’est encore choisi ce jour-là.'}</p>`:''}<div class="csf">${r.pd&&!r.pris?`<button class="n2pl nv" data-a="rfOui" data-k="${d}">C’est d’accord</button>`:''}<button class="n2pl" data-a="rfEcr" data-k="${d}">Lui écrire</button></div>`}
A.rfEcr=el=>{const r=rfRep(el.dataset.k);if(!r)return;ui.modal=null;modal();pushNav();A.dmWith({dataset:{k:r.u,n:r.n}})};
/* D'accord : son nom va sur le dimanche proposé, et la personne n'a plus rien à confirmer */
A.rfOui=el=>dpCall(async()=>{const d=el.dataset.k,M=ui.modal;if(el.disabled||!canMod())return;el.disabled=true;await mdPull(1);const r=rfRep(d);if(!r||!r.pd||r.pris){if(ui.modal===M)modal();return toast(r&&r.pris?'Ce dimanche vient d’être confié à '+r.pris+'.':'Cette proposition n’est plus valable.')}
 const p=r.pd,at=Date.now(),c={n:r.n,uid:r.u,by:actorName(),at,pv:1,rp:'oui',rpa:at,...(moH(p)?{h:moH(p)}:{})};if(!await mdEcrit(p.slice(0,7),{[p]:c})){el.disabled=false;return toast('Pas enregistré : vérifiez Internet, puis recommencez.')}
 (S.condDay=S.condDay||{})[p]={...c,sv:1};delete moBr()[p];r.t.pdo=p;(S.moVuR=S.moVuR||{})['oui_'+p+'_'+r.u+'_'+at]=1;save();const e=await envEnv('mod',[r.u],{ti:moTi([p]),w:p,d:p,ref:'mo:'+p.slice(0,7),oui:1});if(ui.modal===M)ui.modal=null;modal();render();toast(r.n+' conduira le culte '+moDu([p])+(e===1?', et le sait.':'. À lui dire de vive voix.')+' Il reste à choisir pour le '+fmtL(d)+'.')});
/* Chez la personne : l'accord revient sur l'Accueil, une fois */
{const f=dsAtt;dsAtt=function(){const L=f.apply(this,arguments);try{if(ppIn())envL().filter(y=>y.k==='mod'&&y.oui&&y.v==='ok'&&y.d>=T()&&rpVu()['o'+y.id]!==1).slice(0,1).forEach(y=>L.unshift({t:y.n+' est d’accord : vous conduisez le culte '+moDu([y.d]),a:`data-a="rfLu" data-id="${esc(y.id)}"`,l:'Voir'}))}catch(e){}return L}}
A.rfLu=el=>{const y=envL().find(z=>z.id===el.dataset.id);if(!y)return;rpLu('o'+y.id,1);render();A.envO({dataset:{id:y.id,k:''}})};
{const i=REGLES.findIndex(x=>x[0]==='echange');REGLES.splice(i<0?1:i+1,0,['refus','Dire non, avec douceur','On est libre de refuser, et personne ne reçoit un refus sec.',[
 ['Un mot déjà écrit','Il remercie et dit que l’on ne peut pas. Vous le lisez, vous le changez si vous voulez, puis vous l’envoyez. Il ne donne jamais de raison à votre place.','Un « non » seul peut blesser, même sans le vouloir.'],
 ['Vous ou Tu','« Vous » au départ. Touchez « Tu » à côté du mot : BIGGER le retient pour cette personne, seulement chez vous.','Chacun parle à l’autre comme dans la vie.'],
 ['Un autre dimanche','Pour conduire le culte, touchez un dimanche encore libre. La personne qui choisit répond « C’est d’accord » ou vous écrit.','Le culte trouve quelqu’un plus vite, sans longs échanges.']]])}
