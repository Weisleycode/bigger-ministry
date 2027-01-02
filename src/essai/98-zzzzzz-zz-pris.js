/* ============ SUIS-JE LIBRE ? ============ (2 janvier 2027)
   Avant de dire oui, une seule ligne sous la demande : rien en conflit, déjà pris, trop juste, ou proche.
   Trop juste : rien ne se chevauche, mais la route et le temps de se préparer ne tiennent pas entre les deux.
   BIGGER prévient et conseille ; il ne bloque rien et ne déplace rien tout seul. Ces lignes ne se lisent que chez la personne : ce qu'elle a noté ne part dans aucun envoi.
   S.agT : pour une chose de l'agenda (même clé que S.rapp, voir aqK), f = se termine à, r = minutes de route, p = minutes pour se préparer, q = 'ap' si c'est en sortant.
   On ne devine jamais une durée : sans heure de fin ni route, on dit seulement que c'est proche.
   Une nouvelle fenêtre où l'on s'engage sur une date s'ajoute dans jlCx. */
const JLR=[10,15,30,45,60,90],JLP=[15,30,45,60],JLH=/^\d\d:\d\d$/,JLD=/^\d{4}-\d\d-\d\d$/;
function jlMn(n){return n<60?n+'\u00a0min':(n/60|0)+'\u00a0h'+(n%60?'\u00a0'+pad(n%60):'')}
/* Une demande garde sa route une fois acceptée, quelle que soit la ligne qu'elle devient dans l'agenda */
function jlK(x){if(x.src==='en'&&!(S.agT||{})['en:'+x.id]){const y=envL().find(y=>y.id===x.id);if(y&&y.oui&&y.re)return 're:'+y.re}if(x.src==='slot'){const s=(rvLoc()||[]).find(y=>y.id===x.id);if(s&&s.taken&&s.taken.srv)return 'en:'+s.taken.srv}if(x.src==='tk'){const a=(S.actions||[]).find(y=>y.id===x.id);if(a&&a.srv&&!(S.agT||{})['tk:'+a.id])return 'en:'+a.srv}return aqK(x)}
function jlMet(k,o){const A=S.agT||(S.agT={});if(o&&(o.f||o.r||o.p))A[k]={f:o.f||'',r:+o.r||0,p:+o.p||0,q:o.q==='ap'?'ap':''};else delete A[k];const K=Object.keys(A);if(K.length>300)delete A[K[0]];save()}
function jlFin(x,o){if(JLH.test(o.f||''))return o.f;if(x.src==='slot'){const s=(rvLoc()||[]).find(y=>y.id===x.id);return s&&+s.dur?cuHh(cuMn(x.time)+ +s.dur):''}if(x.src==='sv')return (svL().find(y=>y.id===x.id)||{}).h2||'';if(x.src==='prog')return (S.progs||[]).find(y=>y.id===x.id)?.end||'';return ''}
/* Ce qui est pris, à heure fixe : mon agenda, et les moments encore en attente d'une réponse. Pas les missions données à d'autres ni les préparations d'un service. */
function jlPris(a,b,c){const E=new Set(c.ex||[]),L=dsAgenda(a,b).filter(x=>!E.has(aqK(x))&&!/^(Annulé|✓)/.test(x.title)&&!['mis','p','ser'].includes(x.src)&&!(x.src==='dpt'&&isPastor())&&!(x.kind==='repet'&&ui.role!=='chant')&&!(c.culte&&(x.kind==='culte'||x.src==='cu'))&&!(x.src==='en'&&(envL().find(y=>y.id===x.id)||{}).v==='ok'&&x.kind==='mission'));
 envOut().filter(e=>e.k==='rdv'&&!e.fin&&(e.c===chCode()||!prReal())&&e.d>=a&&e.d<=b&&!(e.to[0]||{}).rep&&(e.to[0]||{}).ok!==-1&&!E.has('ec:'+e.id)).forEach(e=>L.push({d:e.d,time:e.h,src:e.pp?'ec':'rv',id:e.id,title:(e.pp?'le moment proposé à ':'votre demande à ')+(e.to[0]||{}).n,pend:1}));
 envL().filter(e=>e.k==='rdv'&&!e.v&&!e.cl&&e.d>=a&&e.d<=b&&!E.has('en:'+e.id)).forEach(e=>L.push({d:e.d,time:e.h,src:'en',id:e.id,title:'la demande de '+e.n,pend:1}));
 return L.map(x=>{const o=(S.agT||{})[jlK(x)]||{},m=x.time&&diff(a,x.d)*1440+cuMn(x.time),f=x.time&&jlFin(x,o),e=x.src==='prog'&&(S.progs||[]).find(y=>y.id===x.id);let z=f?diff(a,x.d)*1440+cuMn(f):null;if(z!==null&&z<=m)z=e&&f?null:z+1440;
  return {...x,s:m,e:z,r:+o.r||(x.kind==='culte'||x.src==='cu'?cuTr():0),av:o.q==='ap'?0:+o.p||0,ap:o.q==='ap'?+o.p||0:0,dou:!!(e&&!aqMien(e))}})}
/* Le jugement, pour un moment donné : non (pris), juste, proche, dou (l'église a prévu autre chose, sans que j'y sois attendu), ok */
function jlJuge(L,a,d,h,o){const J=diff(a,d)*1440,s=J+cuMn(h);let e=JLH.test(o.f||'')?J+cuMn(o.f):null;if(e!==null&&e<=s)e+=1440;const r=+o.r||0,av=o.q==='ap'?0:+o.p||0,ap=o.q==='ap'?+o.p||0:0,T0=L.filter(x=>x.time),R=[];
 for(const x of T0){if(x.s===s||x.s<s&&x.e!==null&&x.e>s||x.s>s&&e!==null&&e>x.s){R.push({k:x.dou?'dou':'non',x});continue}if(x.dou)continue;
  const A=x.s<s,tr=Math.max(r,x.r),pr=A?x.ap+av:ap+x.av,be=tr+pr,su=A?x.e!==null:e!==null,g=A?s-(su?x.e:x.s):x.s-(su?e:s);
  if(be>g)R.push({k:'juste',x,A,tr,pr,be,su,g});else if(su?!be&&g<60:g<=120)R.push({k:'proche',x,A,su,g})}
 const O=['non','juste','proche','dou'],b=R.sort((p,q)=>O.indexOf(p.k)-O.indexOf(q.k)||(p.g||0)-(q.g||0))[0];if(b){b.L=R.filter(y=>y.k===b.k);return b}
 const P=T0.filter(x=>x.d===d&&!x.dou).sort((p,q)=>Math.abs(p.s-s)-Math.abs(q.s-s))[0];return {k:'ok',x:P,S:L.filter(x=>!x.time&&x.d===d&&['ev','prog','crv','sv'].includes(x.src)&&!x.dou)}}
/* Une heure libre le même jour : la plus proche avant, la plus proche après */
function jlAutres(L,a,c,o){const m=cuMn(c.h),du=JLH.test(o.f||'')?(cuMn(o.f)-m+1440)%1440:0,ok=n=>{if(n<480||n>1230)return false;const h=cuHh(n);if(c.d===T()&&h<=nowHM())return false;return jlJuge(L,a,c.d,h,{...o,f:du?cuHh(n+du):''}).k==='ok'},B=Math.floor((m-1)/30)*30,C=Math.floor(m/30)*30+30,R=[];for(let n=B;n>=480;n-=30)if(ok(n)){R.push(cuHh(n));break}for(let n=C;n<=1230;n+=30)if(ok(n)){R.push(cuHh(n));break}return R}
/* Ce que je peux déplacer moi-même : ma tâche, mon rendez-vous, ce que j'ai écrit dans mon agenda */
function jlMien(x){if(!x)return '';if(x.src==='tk')return 'tk';if(x.src==='rdv'&&(S.rdv||[]).some(r=>r.id===x.id&&r.status==='prévu')&&!ocCache())return 'rdv';const e=x.src==='ev'&&(S.events||[]).find(y=>y.id===x.id);return e&&!e.pg&&e.owner===ui.role&&aqSerie(x)===''?'ev':''}
const jlQ=x=>x.pend?x.title:'«\u00a0'+x.title+'\u00a0»';
function jlH(x){return hm(x.time)+(x.e!==null&&x.e!==undefined&&x.e>x.s?' à '+hm(cuHh(x.e)):'')}
const jlJo=(x,d)=>x.d===d?'':x.d<d?' la veille':' le lendemain';
function jlTx(v,d){const x=v.x;if(v.k==='non')return ['Vous avez déjà',v.L.slice(0,2).map(y=>jlQ(y.x)+', '+(y.x.e!==null?'de ':'à ')+jlH(y.x)+jlJo(y.x,d)+(y.x.pend?' (sans réponse pour l’instant)':'')).join(' et ')+(v.L.length>2?', et autre chose encore':'')+'.'];
 if(v.k==='dou')return ['L’église a aussi prévu',jlQ(x)+', '+(x.e!==null?'de ':'à ')+jlH(x)+'.'];
 if(v.k==='juste')return ['C’est trop juste',(v.A?(v.su?agUp(jlQ(x))+' se termine à '+hm(cuHh(x.e)):agUp(jlQ(x))+' commence à '+hm(x.time))+jlJo(x,d):'Ensuite, '+jlQ(x)+' commence à '+hm(x.time)+jlJo(x,d))+'. '+(v.g>0?'Entre les deux, '+jlMn(v.g)+(v.su?'':' au plus'):'Rien entre les deux')+'. Il vous faut '+jlMn(v.be)+(v.tr&&v.pr?' : '+jlMn(v.tr)+' de route, '+jlMn(v.pr)+' pour vous préparer.':v.tr?' pour la route.':' pour vous préparer.')];
 if(v.k==='proche')return ['C’est proche',v.A?v.su?agUp(jlQ(x))+' se termine à '+hm(cuHh(x.e))+jlJo(x,d)+', '+(v.g?jlMn(v.g)+' avant.':'juste à ce moment-là.'):agUp(jlQ(x))+' commence à '+hm(x.time)+jlJo(x,d)+', '+jlMn(v.g)+' avant. Son heure de fin n’est pas notée.':agUp(jlQ(x))+' commence à '+hm(x.time)+jlJo(x,d)+', '+jlMn(v.g)+' après'+(v.su?' la fin':'')+'.'];
 return ['Rien en conflit ce jour-là',[x?'Le plus proche : '+jlQ(x)+', '+(x.e!==null?'de ':'à ')+jlH(x)+'.':'',v.S.length?'Sans heure, ce jour-là : '+v.S.slice(0,2).map(jlQ).join(', ')+'.':''].filter(Boolean).join(' ')]}
const JLI={ok:'<path d="M5 12.5l4.5 4.5L19 7"/>',al:'<path d="M12 8v5M12 16.5v.1"/><circle cx="12" cy="12" r="9"/>',h:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'};
/* L'état d'un moment. c : d, h, o (route…), ex (lui-même), culte:1 (un service : le culte n'est pas un conflit), D (plusieurs dates, pour un service de chaque semaine) */
function jlVoir(c){const D=(c.D||[c.d]).filter(d=>JLD.test(d||'')&&(d>T()||d===T()&&c.h>nowHM()));if(!D.length||!JLH.test(c.h||''))return null;const a=addD(D[0],-1),L=jlPris(a,addD(D[D.length-1],1),c);let b=null,O=['non','juste','proche'];for(const d of D){const v=jlJuge(L,a,d,c.h,c.o||{});v.d=d;if(!b||O.includes(v.k)&&(!O.includes(b.k)||O.indexOf(v.k)<O.indexOf(b.k)))b=v}b.a=a;b.P=L;return b}
function jlSt(c){const v=jlVoir(c);if(!v)return '';let [t,s]=jlTx(v,v.d);const N=c.D&&c.D.length>1;if(N){if(v.k==='ok'){t='Rien en conflit';s='Regardé sur les '+c.D.length+' prochaines semaines.'}else t+=' le '+fmtL(v.d)}
 const g=v.k==='non'||v.k==='juste',mi=g&&v.L.length===1?jlMien(v.x):'',au=g&&c.su&&!N?jlAutres(v.P,v.a,{d:v.d,h:c.h},c.o||{}):[],no=c.n&&!N?c.n:'',q=!no?jlQ(v.x||{title:''}):!mi?no:mi!=='tk'?'l’un des deux':no==='cette tâche'?'l’une des deux tâches':no+' ou cette tâche';
 const co=g&&(no||mi)?`<p class="jlco">Peut-être devriez-vous penser à décaler ${esc(q)}.</p>`:'';
 const B=[...au.map(h=>`<button data-a="jlH" data-k="${h}">${c.su==='mot'?'Proposer':'Prendre'} ${hm(h)}</button>`),mi?`<button data-a="jlDec" data-k="${mi}" data-id="${esc(v.x.id)}">Décaler ${mi==='tk'?'ma tâche':'«\u00a0'+esc(v.x.title.length>18?v.x.title.slice(0,17).trim()+'…':v.x.title)+'\u00a0»'}</button>`:''].filter(Boolean);
 return `<div class="jlv ${v.k}"><i>${N2(v.k==='ok'?JLI.ok:g?JLI.al:JLI.h,20)}</i><div><b>${esc(t)}</b>${s?`<span>${esc(s)}</span>`:''}${co}</div></div>${B.length?`<div class="gmrx jlb">${B.join('')}</div>`:''}`}
/* Une ligne simple, là où l'on n'a pas de place pour plus */
function jlLi(c){const v=jlVoir(c);if(!v)return '';const [t,s]=jlTx(v,v.d);return `<small class="jll ${v.k}">${esc(v.k==='ok'?t+'.':t+' : '+s)}</small>`}

/* ---------- Où l'on s'engage ---------- */
/* Les prochaines fois d'un service de chaque semaine */
const jlSem=x=>{const L=[];if(x.d!=='tous')return [x.d];if(!(x.dow>=0))return [x.de];for(let d=x.de>T()?x.de:T(),n=0;L.length<6&&n<50;d=addD(d,1),n++)if(pd(d).getDay()===x.dow)L.push(d);return L};
function jlCx(M){const i=s=>document.querySelector('#modal '+s),v=s=>(i(s)||{}).value||'';if(!M)return null;const ty=M.type,x=M.x;
 if(ty==='en'&&M.plus&&x&&x.pp&&!x.oui)return {d:v('#fm_d'),h:v('#fm_h'),cle:'re:'+x.re,ex:['en:'+x.id],n:'ce rendez-vous',su:'heure',fh:'#fm_h',at:i('.ecdh'),w:'afterend'};
 if(ty==='en'&&!M.s&&x&&!x.v&&!x.cl&&(x.k==='rdv'||x.k==='mis'))return {d:x.d,h:x.h,cle:'en:'+x.id,ex:['en:'+x.id],n:x.k==='mis'?'cette mission':'ce rendez-vous',su:'mot',at:i('h3:has([for=en_m])'),w:'beforebegin'};
 if(ty==='sv'&&!M.k&&x&&x.v!=='ok'){const D=jlSem(x);return {D,d:D[0],h:x.h1,f:x.h2,cle:'sv:'+x.id,ex:['sv:'+x.id],culte:1,at:i('.svc'),w:'beforebegin'}}
 if(ty==='slBook'){const s=(slotsGet()||[]).find(y=>y.id===M.id);return s&&{d:s.date,h:s.time,f:+s.dur?cuHh(cuMn(s.time)+ +s.dur):'',ex:[],at:i('#sb_m')&&i('#sb_m').previousElementSibling,w:'beforebegin'}}
 if(ty==='evReg'){const e=(S.progs||[]).find(y=>y.id===M.id);return e&&{d:e.date,h:e.time,f:e.end||'',ex:['prog:'+e.id,...(S.events||[]).filter(y=>y.pg===e.id).map(y=>'ev:'+y.id)],cle:'prog:'+e.id,at:i('#er_q')&&i('#er_q').previousElementSibling,w:'beforebegin'}}
 if(ty==='ech'){const q=prGot().find(y=>y.id===M.id),e=q&&echDe(q);return {d:M.f.d,h:M.f.h,ex:e?['ec:'+e.id]:[],n:'ce rendez-vous',su:'heure',fh:'#fm_h',at:i('#echJ'),w:'afterbegin'}}
 if(ty==='calAdd'){const g=i('#ca_h')&&i('#ca_h').closest('.grid2');return {d:v('#ca_d'),h:v('#ca_h'),fo:1,vk:M.mod?'ev:'+M.mod:'',ex:M.mod?['ev:'+M.mod]:[],n:'ce rendez-vous',su:'heure',fh:'#ca_h',at:g,w:'afterend'}}
 if(ty==='tk'){const g=i('.tkl:has(#tk_h)'),s=M.srv&&M.srv.srv;return M.done||!g?null:{d:M.d,h:M.h,fo:1,vk:M.id?'tk:'+M.id:s?'en:'+s:'',ex:['tk:'+M.id,...(s?['en:'+s]:[])],n:'cette tâche',su:'heure',fh:'#tk_h',at:g,w:'afterend'}}
 if(ty==='rdv'&&!ocCache()){const r=(S.rdv||[]).find(y=>y.id===M.id),g=i('[data-f$=":time"]');return r&&r.status==='prévu'&&g?{d:r.date,h:r.time,fo:1,cle:'rdv:'+r.id,ex:['rdv:'+r.id],n:'ce rendez-vous',su:'heure',fh:'[data-f$=":time"]',at:g.closest('.grid2'),w:'afterend'}:null}
 return null}
/* La route et la préparation : gardées tout de suite pour une demande, avec le reste pour un formulaire */
function jlO(M,c){if(c.cle)return {...((S.agT||{})[c.cle]||{})};if(!M.jl)M.jl={...((c.vk&&(S.agT||{})[c.vk])||{})};return M.jl}
function jlC(){const M=ui.modal,c=jlCx(M);if(!c)return null;const o=jlO(M,c);c.o=c.fo?o:{...o,f:c.f||''};return c}
const jlRes=o=>[o.f?'jusqu’à '+hm(o.f):'',o.r?jlMn(o.r)+' de route':'',o.p?jlMn(o.p)+' pour vous préparer':''].filter(Boolean).join(', ');
function jlOp(c){const o=c.o,M=ui.modal,ch=(k,L,l)=>`<div class="gmt">${l}</div><div class="gmrx" role="group" aria-label="${l}">${L.map(n=>`<button class="${+o[k]===n?'on':''}" aria-pressed="${+o[k]===n}" data-a="jlT" data-f="${k}" data-k="${n}">${jlMn(n)}</button>`).join('')}</div>`,re=jlRes(c.fo?o:{...o,f:''});
 return `<button class="dslk jlou" data-a="jlOu" aria-expanded="${!!M.jlo}">${re?esc(agUp(re))+' · Changer':(c.fo?'Ajouter la fin, la route, la préparation':'Ajouter la route et la préparation')}</button>${M.jlo?`<div class="jlop">${c.fo?`<label class="n2in2">Se termine à<input id="jl_f" type="time" value="${esc(o.f||'')}"></label>`:''}${ch('r',JLR,'Combien de route ?')}${ch('p',JLP,'Un moment pour vous préparer, vous changer ?')}${o.p?`<div class="gmrx" role="group" aria-label="Quand vous préparer">${[['','Avant d’y aller'],['ap','En sortant']].map(([k,l])=>`<button class="${(o.q||'')===k?'on':''}" aria-pressed="${(o.q||'')===k}" data-a="jlT" data-f="q" data-k="${k}">${l}</button>`).join('')}</div>`:''}<p class="prs">Facultatif, et pour vous seul(e).</p></div>`:''}`}
function jlIn(c){const s=jlSt(c),e=document.querySelector('#modal .jlbx');if(!e)return;e.innerHTML=`<div class="jlst" role="status">${s}</div>${!c.cle&&!c.fo&&c.su!=='heure'?'':c.fo&&!c.h||!c.fo&&!s?'':jlOp(c)}${s&&!c.fo&&c.su!=='heure'?'<p class="jlse">Vous seul(e) le voyez.</p>':''}`}
function jlPose(){const M=ui.modal;if(!M||document.querySelector('#modal .jlbx'))return;if(M.type==='en'&&M.x&&M.x.k==='mod'&&!M.s&&!M.x.v){document.querySelectorAll('#modal .mojr').forEach(e=>{const b=e.querySelector('[data-a=moJ]'),d=b&&b.dataset.k,s=e.querySelector('span');if(d&&s&&!(M.non||[]).includes(d))s.insertAdjacentHTML('beforeend',jlLi({d,h:moH(d)||(cuHs(d,cuInfo(d)||cuI0())||[])[0]||'',ex:['mod:'+d],culte:1,o:{r:cuTr()}}))});return}
 const c=jlC();if(!c||!c.at)return;if(c.at.id==='echJ')c.at.textContent='';c.at.insertAdjacentHTML(c.w,'<div class="jlbx"></div>');jlIn(c);if(M.jlMot!==undefined){const t=document.getElementById('en_m');if(t)t.value=M.jlMot;delete M.jlMot}}
/* Seul l'état se redessine quand on tape : la case de l'heure garde le doigt */
function jlMaj(){const c=jlC(),e=document.querySelector('#modal .jlbx .jlst');if(!c||!e)return;if(c.fo&&!document.querySelector('#modal .jlou')||c.fo&&!c.h)return jlIn(c);e.innerHTML=jlSt(c)}
/* Décaler autre chose depuis une demande, puis revenir à la demande là où l'on en était */
{const f=modal;modal=function(){if(!ui.modal&&ui.jlR){ui.modal=ui.jlR;ui.jlR=null}const r=f.apply(this,arguments);try{jlPose()}catch(e){console.warn('libre',e)}return r}}
{const f=render;render=function(){if(ui.jlR&&!ui.modal){ui.modal=ui.jlR;ui.jlR=null}return f.apply(this,arguments)}}
A.jlDec=el=>{const M=ui.modal,{k,id}=el.dataset,t=document.getElementById('en_m');fmGarde();if(t)M.jlMot=t.value;if(M.type==='tk')tkKeep(()=>{});
 if(M.type==='calAdd')M.jlCa=['ca_t','ca_d','ca_h','ca_k','ca_r','ca_im','ca_rp','ca_vu'].map(i=>[i,val(i)]);({tk:A.tkOpen,rdv:A.openRdv,ev:A.calMod})[k]({dataset:{id}});if(ui.modal!==M)ui.jlR=M};
{const f=jlPose;jlPose=function(){const M=ui.modal;if(M&&M.jlCa){M.jlCa.forEach(([i,v])=>{const e=document.getElementById(i);if(e&&v)e.value=v});delete M.jlCa}return f.apply(this,arguments)}}
A.jlOu=()=>{const M=ui.modal;M.jlo=!M.jlo;const c=jlC();if(c)jlIn(c);const b=document.querySelector('#modal .jlou');if(b)b.focus()};
A.jlT=el=>{const M=ui.modal,c=jlC();if(!c)return;const o=jlO(M,c),{f,k}=el.dataset;o[f]=f==='q'?k:+o[f]===+k?0:+k;if(c.cle)jlMet(c.cle,o);jlIn(jlC());const b=document.querySelector(`#modal [data-a=jlT][data-f="${f}"][data-k="${k}"]`);if(b)b.focus()};
/* Une autre heure, en un geste : dans le mot à la personne, ou dans la case de l'heure */
A.jlH=el=>{const h=el.dataset.k,c=jlC();if(!c)return;if(c.su==='mot'&&ui.modal.x.pp){A.echPlus();Object.assign(ui.modal.f,{d:c.d,h});modal();const b=document.querySelector('#modal [data-a=envOk]');if(b)b.focus();return}if(c.su==='mot'){const t=document.getElementById('en_m'),m='Je suis libre à '+hm(h)+' ce jour-là.';if(!t)return;t.value=/Je suis libre à .*? ce jour-là\./.test(t.value)?t.value.replace(/Je suis libre à .*? ce jour-là\./,m):[t.value.trim(),m].filter(Boolean).join(' ');const b=document.querySelector('#modal [data-a=envOk][data-k=non]');if(b){b.scrollIntoView({block:'nearest'});b.focus()}toast(`C’est écrit dans votre mot. Touchez « ${b?b.textContent:'Répondre'} » pour l’envoyer.`);return}
 const e=document.querySelector('#modal '+c.fh);if(!e)return;e.value=h;if(ui.modal.type==='tk')return A.tkHq({dataset:{k:h}});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));jlMaj()};
['input','change'].forEach(n=>document.addEventListener(n,e=>{const M=ui.modal,t=e.target;if(!M||!t.closest||!t.closest('#modal'))return;if(t.id==='jl_f'){const c=jlC();if(!c)return;const o=jlO(M,c);o.f=t.value;if(c.cle)jlMet(c.cle,o)}else if(!/^(ca_[dh]|fm_[dh])$/.test(t.id)&&!/^rdv:.*:(date|time)$/.test(t.dataset.f||''))return;setTimeout(()=>{if(ui.modal===M)jlMaj()},0)}));
/* Ce qu'on vient d'écrire garde sa route, sous sa nouvelle clé */
{const f=A.calSave;A.calSave=function(){const M=ui.modal||{},pl=M.jl,I=new Set([...(S.events||[]),...(S.rdv||[])].map(x=>x.id)),r=f.apply(this,arguments);if(!pl||ui.modal===M)return r;const e=M.mod?{id:M.mod}:(S.events||[]).find(x=>!I.has(x.id)),d=!e&&(S.rdv||[]).find(x=>!I.has(x.id));if(e||d)jlMet(e?'ev:'+e.id:'rdv:'+d.id,pl);return r}}
{const f=A.tkOk;A.tkOk=function(){const M=ui.modal||{},pl=M.jl,I=new Set((S.actions||[]).map(x=>x.id)),r=f.apply(this,arguments);if(!pl||ui.modal===M)return r;const a=M.id?{id:M.id}:(S.actions||[]).find(x=>!I.has(x.id));if(a)jlMet('tk:'+a.id,pl);return r}}
{const f=A.echOk;A.echOk=async function(){const M=ui.modal||{},pl=M.jl,r=await f.apply(this,arguments);if(pl&&ui.modal!==M){const x=prGot().find(y=>y.id===M.id),e=x&&echDe(x);if(e)jlMet('ec:'+e.id,pl)}return r}}
{const i=REGLES.findIndex(x=>x[0]==='agenda');REGLES.splice(i<0?1:i+1,0,['libre','Suis-je libre ?','Avant de répondre, vous savez si vous êtes déjà pris.',[
 ['Une ligne sous la demande','« Rien en conflit », « Vous avez déjà », « C’est trop juste » ou « C’est proche ». Pour un rendez-vous, une mission, un service, un culte à conduire, un événement, et quand vous écrivez vous-même dans votre agenda.','On s’engage en sachant, pas à l’aveugle.'],
 ['Trop juste','Notez la fin, la route, et le temps de vous préparer ou de vous changer. BIGGER compare avec ce qui vient avant et après.','Deux rendez-vous peuvent ne pas se chevaucher et vous mettre quand même en retard.'],
 ['Décaler','Il vous conseille de décaler et montre une heure libre. Rien ne bouge sans vous.','C’est vous qui décidez.'],
 ['Pour vous seul(e)','La personne qui demande ne voit ni cette ligne, ni ce que vous avez à cette heure.','Un rendez-vous chez le médecin ne regarde que vous.'],
 ['Ce que BIGGER ne sait pas','Il lit seulement votre agenda BIGGER. Sans heure de fin ni route notées, il dit que c’est proche, sans inventer de durée.','Mieux vaut le dire que de se tromper.']]])}
