/* ---------- La modération : le délai pour répondre, la tuile et l'agenda (1er janvier 2027) ----------
   Le délai est posé une seule fois, à l'envoi, dans la désignation du jour : c.ra (rappel) et c.fi (fin). Tous les appareils et la fonction Google lisent donc la même heure.
   Culte dans 4 jours ou plus : 48 h, rappel à 24 h. Moins de 4 jours : 16 h, rappel à 8 h. Moins de 24 h : ni délai ni accord automatique, on appelle.
   Rien ne tombe entre 22 h et 7 h, et l'accord automatique n'arrive jamais le jour même du culte.
   « Accepté automatiquement » n'est pas un oui : il se déduit de c.fi et de l'absence de réponse, et la personne peut toujours dire non. */
const MOPH='Soyez à l’heure, car notre Dieu est un Dieu d’ordre.';
const moMatin=t=>{const d=new Date(t);if(d.getHours()>=22)d.setDate(d.getDate()+1);else if(d.getHours()>=7)return t;d.setHours(7,0,0,0);return +d};
const moH=d=>cuHs(d,cuInfK(d))[0]||'',moHr=d=>moH(d)?hm(moH(d)):'';
function moLim(d,c,at=Date.now()){const h=moH(d),U=moUs(c),o=h?{h}:{};if(!U.length||U.includes(myUid()))return o;const cu=+new Date(d+'T'+(h||'10:00')),j=36e5;if(cu-at<24*j)return o;const loin=diff(ds(new Date(at)),d)>=4;let fi=moMatin(at+(loin?48:16)*j);if(ds(new Date(fi))>=d)fi=+new Date(addD(d,-1)+'T21:00');let ra=moMatin(at+(loin?24:8)*j);return {...o,fi,...(ra<fi-j?{ra}:{})}}
/* Où en est la réponse de u : oui, non, auto, att (on attend), appel (trop tard pour attendre) */
const moR=(d,u)=>{const r=((S.moR||{})[d]||{})[u],c=(S.condDay||{})[d];return r&&r.at>=(+(c||{}).at||0)?r:null};
function moSt(d,u){const c=(S.condDay||{})[d];if(!c||!c.pv)return '';const r=moR(d,u);if(r&&r.v!=='vu'&&!(c.rpa>r.at))return r.v;return c.rp||(!c.fi?'appel':Date.now()>=c.fi?'auto':'att')}
/* La personne n'a pas encore répondu, et sa réponse compte encore */
const moAttend=d=>{const c=(S.condDay||{})[d];return !c||!condDayMe(d)||['','att','appel'].includes(moSt(d,myUid()))};
const moQd=t=>{const d=ds(new Date(t)),n=diff(T(),d);return (n===0?'aujourd’hui':n===1?'demain':fmtL(d))+' à '+hm(pad(new Date(t).getHours())+':'+pad(new Date(t).getMinutes()))};
const moQc=t=>{const n=diff(T(),ds(new Date(t)));return n<2?moQd(t):moQd(t).replace(/^.* à /,pd(ds(new Date(t))).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})+' à ')};
const moStT=(d,u,s)=>{const c=(S.condDay||{})[d],v=moR(d,u)?'':', pas encore ouvert';return s==='auto'?'accepté automatiquement'+v:s==='att'?'réponse avant '+moQc(c.fi)+v:s==='appel'?'pas encore de réponse, appelez'+v:'prévenu(e)'};
const moAv=d=>{const c=(S.condDay||{})[d]||{},s=moSt(d,myUid());return s==='att'?'réponse avant '+moQd(c.fi):s==='appel'?'répondez dès maintenant':s==='auto'?'accepté automatiquement':''};
const moSans=O=>O.some(l=>moSt(l.d,myUid())==='att')?'<p class="prs">Sans réponse de votre part, c’est accepté automatiquement. Vous pourrez encore dire « Je ne peux plus ».</p>':'';
/* Ouvrir la demande : qui a choisi sait qu'elle est lue */
{const f=A.envO;A.envO=function(el){const r=f.apply(this,arguments),M=ui.modal;if(M&&M.type==='en'&&!M.s&&M.x&&M.x.k==='mod'&&!M.x.v&&ppIn())moLg(M.x.w).filter(l=>!l.moins&&l.d>=T()&&condDayMe(l.d)&&!moR(l.d,myUid())).forEach(l=>mdRep(l.d,'vu'));return r}}

/* ---------- Mes dates : la tuile défilante et l'agenda ---------- */
/* On attend ma réponse : elle se montre aussitôt, même pour une date lointaine */
const moDoit=d=>['att','appel'].includes(moSt(d,myUid()));
const moMiens=()=>{const t=T();return [...new Set([...Object.keys(S.condDay||{}),...[0,7,14,21].map(n=>addD(nextSunday(),n))])].filter(d=>d>=t&&!moPas(d)&&condDayMe(d)&&!siNon(d)&&(moDoit(d)||d<=addD(t,(S.condDay||{})[d]?62:28))).sort()};
/* Une fois acceptée, une date reste dans l'agenda et ne revient sur l'Accueil que trois jours avant, à 18 h, comme le culte habituel : le jeudi pour un dimanche */
const moMontre=()=>moMiens().filter(d=>moDoit(d)||cuJeu(d));
function moSlide(d){const s=moSt(d,myUid()),c=(S.condDay||{})[d]||{},x=['att','appel'].includes(s)&&envL().find(x=>x.k==='mod'&&!x.v&&moLg(x.w).some(l=>!l.moins&&l.d===d)),a=cuAdr(cuInfK(d)),q=s==='att'?'Votre réponse est attendue avant '+moQd(c.fi)+'.':s==='appel'?'Votre réponse est attendue dès maintenant.':(s==='auto'?'Accepté automatiquement. ':'')+MOPH;
 return {d,h:dsPic('dawn','',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>${esc(agUp(cuJ(d)))}${moSpe(d)?' · '+esc(moSpe(d)):''}</span><span class="dstt">${x?'Pouvez-vous conduire le culte ?':'Vous conduisez le culte'}</span><span class="dsst mtt">${esc(agUp(fmtL(d))+(moHr(d)?' à '+moHr(d):''))}${a?`<small class="cuix">${esc(a)}</small>`:''}<small class="cuix">${esc(q)}</small></span></span>`,'n2une n2jour cusl',x?`data-a="envO" data-id="${esc(x.id)}"`:`data-a="condGo2" data-k="${d}"`)}}
/* Elle passe devant. Le culte habituel du même jour ne se répète pas, sauf la veille et le jour même, où il dit quand partir */
{const f=cuSl;cuSl=function(){const r=f.apply(this,arguments);let M=[];try{M=moMontre().filter(d=>d!==T()||cuFen(d,cuInfK(d)));const a=M.find(moDoit),b=M[0];/* d'abord celle qui attend ma réponse, puis ma prochaine date */M=[...new Set([a||b,b])].filter(Boolean).map(moSlide)}catch(e){console.warn('modération',e);M=[]}if(!M.length)return r;const h0=M.map(m=>m.h);if(!r)return {d:M[0].d,h0,h:'',h2:''};return {...r,h0,h:M.some(m=>m.d===r.d)&&!cuDiff(r.d)&&diff(T(),r.d)>1?'':r.h}}}
/* Une demande arrive par les envois : les noms se relisent aussitôt, sans attendre le prochain passage */
{const f=prPull;prPull=async function(){const r=await f.apply(this,arguments);try{if(ppIn()&&Date.now()-mdS.at>15000&&envL().some(x=>x.k==='mod'&&!x.v&&moLg(x.w).some(l=>{const c=(S.condDay||{})[l.d];return l.d>=T()&&!!l.moins===condDayMe(l.d)&&!(c&&c.at>x.at)})))await mdPull(1);else if(ppIn()&&moVoit())await mdPull()}catch(e){console.warn('modération',e)}return r}}
{const f=calItems;calItems=function(a,b){const L=f.apply(this,arguments);/* la liste des cultes lit l'agenda : ne pas tourner en rond */if(cuAgN)return L;try{const P=Object.keys(S.condDay||{}).filter(d=>d<T()&&!moPas(d)&&condDayMe(d)&&!siNon(d));[...P,...moMiens()].filter(d=>d>=a&&d<=b).forEach(d=>L.push({d,time:moH(d),title:'Vous conduisez le culte'+(['att','appel'].includes(moSt(d,myUid()))?' (votre réponse est attendue)':''),kind:'dept',id:d,src:'mod'}))}catch(e){}return L.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')))}}
A.moMoi=el=>{const d=el.dataset.k,x=envL().find(x=>x.k==='mod'&&!x.v&&moLg(x.w).some(l=>!l.moins&&l.d===d));if(x&&moAttend(d))A.envO({dataset:{id:x.id,k:''}});else A.condGo2({dataset:{k:d}})};
{const f=dsAct;dsAct=function(x){return x&&x.src==='mod'?`data-a="moMoi" data-k="${esc(x.id)}"`:f.apply(this,arguments)}}
{const f=calRow;calRow=function(x){const h=f.apply(this,arguments);return x&&x.src==='mod'?h.replace(/data-a="calEv" data-id="[^"]*" data-k="[^"]*"/,`data-a="moMoi" data-k="${esc(x.id)}"`):h}}
/* L'avis « accepté automatiquement » ouvre son culte, dans le Conducteur */
/* Chez qui choisit : à moins de 24 h, sans réponse, on appelle */
{const f=dsAtt;dsAtt=function(){const L=f.apply(this,arguments);try{if(canMod())Object.keys(S.condDay||{}).filter(d=>d>=T()&&diff(T(),d)<=1&&!moPas(d)&&!siNon(d)).forEach(d=>{const c=S.condDay[d],U=moUs(c);if(c.n&&!U.includes(myUid())&&(U.length===1?moSt(d,U[0])==='appel':!U.length&&c.pv&&!c.rp))L.unshift({t:c.n+' n’a pas encore répondu pour le culte '+(d===T()?'d’aujourd’hui':'de demain')+' : appelez',a:`data-a="modPlan" data-k="${d.slice(0,7)}"`,l:'Voir'})})}catch(e){}return L}}

/* ---------- Sans l'application : écrire en privé, puis noter la réponse ---------- */
const moPriv=(d,c)=>`Bonjour ${c.n},\nVous êtes attendu(e) pour conduire le culte du ${fmtL(d)}${moHr(d)?' à '+moHr(d):''}${S.profile.eglise?', '+S.profile.eglise:''}.\nMerci de me répondre : oui, ou je ne suis pas libre.\n${MOPH}\n${actorName()}`;
const moTel=c=>{const p=(S.people||[]).find(p=>p.phone&&(c.uid&&p.uid===c.uid||norm(p.name||'')===norm(c.n)));return p?waN(p.phone):''};
function moVoix(d,c){if(!c||c.br||c.tour||moBr()[d])return '';const U=moUs(c),s=U.length===1?moSt(d,U[0]):'';if(U.length>1||U.includes(myUid())||s==='oui'&&c.rp!=='oui')return '';const sans=!U.length,t=moTel(c),b=(k,l)=>`<button class="n2pl${c.rp===k?' nv':''}" data-a="moDit" data-k="${k}" aria-pressed="${c.rp===k}">${l}</button>`;
 return `<h3>Sa réponse</h3><p class="prs">${sans?esc(c.n)+' n’a pas de compte ici. Écrivez-lui en privé, puis notez sa réponse.':'Si vous vous êtes parlé, notez sa réponse ici.'}</p><div class="dpwa">${sans||s==='appel'||s==='att'?`<a class="n2pl nv dpgo" id="mo_pr" target="_blank" rel="noopener" href="https://wa.me/${t}?text=${encodeURIComponent(moPriv(d,c))}">Lui écrire sur WhatsApp</a>`:''}${b('oui','A dit oui')}${b('non','Ne peut pas')}</div><h3>Changer de personne</h3>`}
A.moDit=el=>dpCall(async()=>{const M=ui.modal,k=el.dataset.k;if(!M||M.type!=='moQ'||!canMod()||!['oui','non'].includes(k))return;const d=M.d,c=(S.condDay||{})[d];if(!c||!c.n)return;const n={...c,rp:k,rpa:Date.now()};el.disabled=true;if(ppIn()&&!await mdEcrit(d.slice(0,7),{[d]:n})){el.disabled=false;toast('Pas enregistré : vérifiez Internet, puis recommencez.');return}S.condDay[d]=n;save();if(ui.modal===M)ui.modal=null;const y=scrollY;render();scrollTo(0,y);toast(k==='oui'?'C’est noté : '+c.n+' a dit oui.':'C’est noté. Choisissez une autre personne.')});
