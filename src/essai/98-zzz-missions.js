/* ============ UNE MISSION, DU DÉBUT À LA FIN ============ (30 déc. 2026)
   Confier à un membre de l'église, même s'il n'est pas dans mon carnet. Il répond : je m'en occupe, c'est fait, ou je ne peux pas (sans devoir dire pourquoi).
   Sa date paraît dans son agenda. Retirer ou finir une mission le dit aussi à qui l'a reçue. */
const msEnv=x=>envOut().filter(z=>z.ref==='m:'+x.id&&z.c===chCode()),msT=x=>msEnv(x).flatMap(z=>z.to),msNon=x=>msT(x).filter(t=>t.rep==='non');
const msMem=()=>prReal()?(S.memList||[]).filter(m=>m.uid&&m.uid!==myUid()&&m.name&&!S.people.some(p=>p.uid===m.uid||nmN(p.name)===nmN(m.name))).sort((a,b)=>a.name.localeCompare(b.name,'fr')):[];
/* Où elle en est, en trois mots */
const msEt=x=>{if(x.status==='faite')return 'faite';const T1=msT(x);if((x.to||[]).length===1&&T1.length){const r=T1[0].rep;if(r)return r==='non'?'ne peut pas':r==='pr'?'s’en occupe':'c’est fait'}const n=T1.filter(t=>t.rep==='non'),f=T1.filter(t=>t.rep==='ok'),p=T1.filter(t=>t.rep==='pr');return n.length?n.map(t=>t.n).join(', ')+' ne peut pas':p.length?p.map(t=>t.n).join(', ')+(p.length>1?' s’en occupent':' s’en occupe'):f.length?'faite par '+f.map(t=>t.n).join(', '):T1.some(t=>t.ok===1)?'envoyée, pas encore de réponse':T1.some(t=>!t.ok)?'partira dès que le réseau revient':x.sent?'envoyée':'à envoyer'};
{const f=misCard;misCard=function(){let i=0;const L=(S.missions||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));return f().replace(/ · (faite|envoyée|à envoyer)<\/div>/g,()=>' · '+esc(msEt(L[i++]||{}))+'</div>')}}
/* Choisir une personne : mon carnet, puis les membres qui ont un compte */
const msAj=()=>{const v=val('mi_p');if(!/^u:/.test(v))return 0;const m=msMem().find(x=>'u:'+x.uid===v),M=ui.modal;if(!m)return 0;if(!M.to.some(t=>t.uid===m.uid))M.to.push({pid:'',uid:m.uid,name:m.name});return 1};
{const f=A.misAddTo;A.misAddTo=function(){A.misKeep();if(msAj())return modal();return f.apply(this,arguments)}}
{const f=envQui;envQui=function(t){return t.uid?((S.memList||[]).some(m=>m.uid===t.uid)?t.uid:''):f(t)}}
{const f=A.misOk;A.misOk=function(){A.misKeep();const M=ui.modal;msAj();
 if(!String(M.t||'').trim()&&!M.about){toast('Écrivez ce que vous confiez.');const e=document.getElementById('mi_t');if(e)e.focus();return}
 if(M.d<T()){toast('Cette date est passée. Choisissez aujourd’hui ou un jour à venir.');return}
 const n=(S.missions||[]).length,r=f.apply(this,arguments),re=M.re;if((S.missions||[]).length>n&&re){const x=S.missions.find(y=>y.id===re);if(x){const N=msNon(x).map(t=>t.u);x.to=x.to.filter(t=>!N.includes(envQui(t)));if(!x.to.length)S.missions=S.missions.filter(y=>y!==x);S.envSor=envOut().filter(z=>!(z.ref==='m:'+re&&z.to.every(t=>t.rep==='non')));save();render()}}return r}}
A.msAutre=el=>{const x=(S.missions||[]).find(y=>y.id===el.dataset.id);if(!x)return;ui.modal={type:'misNew',d:x.date<T()?T():x.date,h:x.time||'',to:[],about:x.about||'',t:x.title,n:x.note||'',re:x.id};modal()};
/* Chez l'autre : retirée, ou close */
async function msFerme(x,geste){let ko=0;for(const z of msEnv(x)){for(const t of z.to){if(t.ok!==1){t.ok=-1;continue}if(geste==='clore'&&t.rep&&t.rep!=='pr')continue;
  try{if(geste==='clore'){const o={st:'exau',rat:Date.now()};await fsReq('PATCH',svPath(t.u,z.id)+gmMask(o)+'&currentDocument.exists=true',gmF(o));t.rep='ok'}else await fsReq('DELETE',svPath(t.u,z.id))}catch(e){if(e.code!==404){ko=1}}}}
 if(geste==='retirer'&&!ko)S.envSor=envOut().filter(z=>z.ref!=='m:'+x.id);save();return !ko}
{const f=A.misDel;A.misDel=function(el){const a=arguments,x=(S.missions||[]).find(y=>y.id===el.dataset.id);if(!x||!prReal()||!msEnv(x).length)return f.apply(this,a);if(el.disabled)return;el.disabled=true;const N=msT(x).filter(t=>t.ok===1).map(t=>t.n);
 return msFerme(x,'retirer').then(ok=>{if(!ok){el.disabled=false;toast('Pas retirée chez '+N.join(' et ')+' : vérifiez Internet, puis touchez de nouveau.');return}f.apply(this,a);toast(N.length?'Mission retirée, aussi chez '+N.join(' et ')+'.':'Mission supprimée')})}}
/* « Mission faite », dit par qui l'a confiée. Sans réseau, l'annonce attend. */
{const f=A.misDone;A.misDone=function(el){const x=(S.missions||[]).find(y=>y.id===el.dataset.id),r=f.apply(this,arguments);if(x&&prReal()&&msEnv(x).length)msFerme(x,'clore').then(ok=>{x.clo=ok?0:1;save()});return r}}
{const f=envSuivi;envSuivi=async function(){const r=await f.apply(this,arguments);for(const x of (S.missions||[]).filter(x=>x.clo))if(await msFerme(x,'clore')){x.clo=0;save()}return r}}
/* La fenêtre où l'on choisit, et celle d'une mission */
{const f=modal0;modal0=function(){f.apply(this,arguments);try{const M=ui.modal,m=document.getElementById('modal');if(!M||!m)return;
 if(M.type==='misNew'){const s=m.querySelector('#mi_p'),L=msMem().filter(x=>!(M.to||[]).some(t=>t.uid===x.uid));if(s&&L.length&&!s.querySelector('optgroup')){const g=(l,O)=>{const e=document.createElement('optgroup');e.label=l;e.append(...O);return e},c=[...s.options].slice(1);if(c.length)s.append(g('Dans mon carnet',c));s.append(g('Membres de l’église',L.map(x=>new Option(x.name,'u:'+x.uid))))}
  const d=m.querySelector('#mi_d');if(d)d.min=T()}
 if(M.type==='misView'){const x=(S.missions||[]).find(y=>y.id===M.id);if(!x)return;const s=m.querySelector('.hd~.small');if(s&&x.status!=='faite')s.textContent=s.textContent.replace(/(pas encore envoyée|envoyée)$/,msEt(x));
  const t=m.querySelector('textarea[data-f$=":msg"]');if(t&&msT(x).some(q=>q.ok===1))t.insertAdjacentHTML('afterend','<p class="prs">Ce qui est déjà parti dans BIGGER ne change plus. Pour corriger, retirez la mission et confiez-la de nouveau.</p>');
  if(msNon(x).length&&x.status!=='faite'){const h=m.querySelector('.hd');if(h&&!m.querySelector('[data-a=msAutre]'))(s||h).insertAdjacentHTML('afterend',`<div class="row2" style="margin-top:10px"><button data-a="msAutre" data-id="${esc(x.id)}">Confier à une autre personne</button></div>`)}}}catch(e){console.warn('missions',e)}}}
/* Dans l'agenda de qui la reçoit */
{const f=calItems;calItems=function(a,b){const L=f(a,b);try{envL().filter(x=>x.k==='mis'&&x.v!=='non'&&x.d&&x.d>=a&&x.d<=b).forEach(x=>L.push({d:x.d,time:x.h||'',title:(x.v==='ok'?'✓ ':'')+'Mission : '+x.ti,kind:'mission',id:x.id,src:'en'}))}catch(e){}return L.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')))}}
{const f=dsAct;dsAct=function(x){return x&&x.src==='en'?`data-a="envO" data-id="${esc(x.id)}"`:f.apply(this,arguments)}}
{const f=calRow;calRow=function(x){const h=f.apply(this,arguments);return x&&x.src==='en'?h.replace(/data-a="calEv" data-id="[^"]*" data-k="[^"]*"/,`data-a="envO" data-id="${esc(x.id)}"`):h}}
/* L'assistant ou l'assistante répond aussi « Je m'en occupe » ou « Je ne peux pas » ; et qui a confié le lit au même endroit */
{const f=vEquipe;vEquipe=function(){let h=f.apply(this,arguments);if(typeof h!=='string')return h;(S.tasks||[]).filter(t=>t.status==='todo').forEach(t=>{const id=esc(t.id);if(isAsst()&&t.srv)h=h.replace(`<button data-a="taskDone" data-id="${id}">Marquer comme fait</button>`,m=>m+`<button class="btn2" data-a="envO" data-id="${esc(t.srv)}">Répondre autrement</button>`)});return h}}
/* Chez qui confie : deux listes, deux noms ; une liste vide ne se montre pas */
{const f=vEquipe;vEquipe=function(part){let h=f.apply(this,arguments);if(typeof h!=='string'||isAsst()||part!=='missions')return h;const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('section.card').forEach(s=>{const t=s.querySelector('h2');if(!t)return;const v=/^Missions en cours/.test(t.textContent),z=/^Missions terminées/.test(t.textContent);if(!v&&!z)return;if(!s.querySelector('.pn')){s.remove();return}t.firstChild.textContent=v?'Confiées à l’assistance ':'Faites par l’assistance ';const q=t.querySelector('.qm,button');if(q)q.remove()});return d.innerHTML}}
