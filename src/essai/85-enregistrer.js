/* ============ ENREGISTRER EN COURS DE ROUTE ============
   La personne qui anime peut commencer l'enregistrement après l'ouverture. Tout le monde est prévenu, elle aussi, et a dix secondes pour sortir.
   Sur le direct ou la réunion : en = l'heure où cela commence (0 = non, 1 = arrêté). Le serveur refuse une heure trop proche : on ne peut pas enregistrer sans prévenir.
   Chaque appareil relit toutes les cinq à dix secondes : l'heure est posée vingt secondes plus loin, pour que chacun ait ses dix secondes.
   Pendant l'enregistrement, un petit signe reste sur le bord de l'écran. */
const ENAV=2e4,ENDIX=10;
{const f=dgDebut;dgDebut=function(){const C=dirC;if(C&&C.h&&C.o.en>Date.now())return;return f.apply(this,arguments)}}
/* Un direct que cet appareil vient d'ouvrir : le choix fait avant d'ouvrir ne change plus */
{const f=dirEntre;dirEntre=function(o){if(o.r0===undefined){o.r0=o.r?1:0;o.en=0}return f.apply(this,arguments)}}
const enMaj=async o=>{const C=dirC;await(C.k==='reu'?reuMaj:dirMaj)(o);C.o.r=C.o.r0||o.en>1?1:0;if(!C.k&&ouvC&&ouvC.id===C.id)await ouvMaj({en:o.en,r:C.o.r});if(C.k==='reu'&&C.o.ln&&dirReal())fsReq('PATCH',dirP(C.id,'i/carte'),gmF({json:JSON.stringify({t:C.o.t,by:C.o.by,...(C.o.r?{r:1}:{})}),at:Date.now()})).catch(()=>{})};
const enLe=C=>C.k==='reu'&&!C.o.cr?'Cette réunion':C.k==='reu'?'Ce cours':'Ce direct';
A.enVa=()=>dpCall(async()=>{const C=dirC;if(!C||!C.h||C.o.r)return;if(!C.P){toast('Ouvrez d’abord votre micro : c’est lui qui lance l’enregistrement.');return}deCtx();try{await enMaj({en:Date.now()+ENAV})}catch(e){toast(dmDenied(e)?'Le serveur a refusé. Vérifiez l’heure de cet appareil, puis réessayez.':'L’enregistrement ne commence pas : vérifiez Internet.');return}enTic();dirRe()});
A.enStop=()=>dpCall(async()=>{const C=dirC;if(!C||!C.h||!C.o.en)return;const fait=Date.now()>=C.o.en;try{await enMaj({en:fait?1:0})}catch(e){toast('Rien n’a changé : vérifiez Internet.');return}if(fait&&C.eg)await dgFin();C.eg=0;enTic();dirRe()});
A.enReste=()=>{const C=dirC;if(C)C.eok=C.o.en;enBanX()};
A.enSort=()=>{enBanX();if(poPage()&&dirC&&dirC.k!=='reu')return A.poOpart();return dirC&&dirC.k==='reu'?A.reuPart():A.dirSort()};
/* ---------- Le compte à rebours, puis le signe ---------- */
const enBanX=()=>{const d=document.getElementById('enban');if(d)d.remove()};
function enBan(C,n){let d=document.getElementById('enban');const k=C.id+C.o.en+(n?'a':'b');if(!d||d.dataset.k!==k){enBanX();d=document.createElement('div');d.id='enban';d.dataset.k=k;d.setAttribute('role','alertdialog');d.setAttribute('aria-label','Enregistrement');
  d.innerHTML=(n?`<i aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><circle cx="32" cy="32" r="28" pathLength="100"/></svg><b></b></i>`:'')+`<span role="alert"><b>${n?'L’enregistrement va commencer':enLe(C)+' est maintenant enregistré'+(C.k==='reu'&&!C.o.cr?'e':'')}</b><small>${C.h?'Tout le monde est prévenu et peut sortir.':'Vous pouvez rester ou sortir. Si vous parlez, votre voix sera gardée. Votre nom, jamais.'}</small></span><div>${C.h?'<button data-a="enStop">Annuler</button>':'<button data-a="enReste">Je reste</button><button class="ol" data-a="enSort">Je sors</button>'}</div>`;document.body.append(d)}
 if(n){const s=String(Math.min(ENDIX,n)),b=d.querySelector('i b');if(b.textContent!==s){b.textContent=s;d.querySelector('circle+circle').style.strokeDashoffset=100-10*s}}}
function enSigne(on){let s=document.getElementById('ensig');if(!on){if(s)s.remove();return}if(s)return;s=document.createElement('div');s.id='ensig';s.setAttribute('role','img');s.setAttribute('aria-label','Enregistrement en cours');s.innerHTML='<i></i><span aria-hidden="true">Enregistré</span>';document.body.append(s)}
function enTic(){const C=dirC,o=C&&C.o;if(!o){enBanX();return enSigne(0)}const v=C.k==='ouv'?poO.o||o:o,en=v.en||0,now=Date.now();if(C.k==='ouv'){o.en=en;o.r=v.r}
 if(C.e0===undefined){C.e0=en;if(en>1&&en<=now)C.eok=en}
 if(C.ex!==en){const av=C.ex;C.ex=en;if(av>1&&en<2){enBanX();toast(en?'L’enregistrement est arrêté.':'L’enregistrement n’aura pas lieu.')}if(av!==undefined)dirRe()}
 const va=en>now,on=!!o.r&&!va;
 if(va&&C.eok!==en){C.eva=en;enBan(C,Math.ceil((en-now)/1000))}
 else if(on&&en>1&&C.eok!==en){if(C.eva===en||C.h){C.eok=en;enBanX();toast('L’enregistrement a commencé.')}else enBan(C,0)}
 enSigne(on);
 if(on&&en>1&&C.eg!==en){C.eg=en;if(C.h&&C.P)dgFin().then(()=>{if(dirC===C&&C.P)dgDebut(C.P.st)}).then(()=>dirRe());else dirRe()}}
setInterval(()=>{try{enTic()}catch(e){}},400);
/* ---------- Chez la personne qui anime ---------- */
function enBloc(C){const o=C.o;if(o.r0||!voPeut()&&dirReal())return '';const va=o.en>Date.now();return `<section class="cs prf enrs"><h3>${o.en>1?va?'L’enregistrement va commencer':enLe(C)+' est enregistré'+(C.k==='reu'&&!o.cr?'e':''):'Enregistrer'}</h3><p class="prs">${o.en>1?va?'Chacun a dix secondes pour sortir.':dgR||!dirReal()?'Il est gardé sur cet appareil depuis que vous l’avez lancé, avec la voix des personnes qui parlent.':'Votre micro est fermé : ouvrez-le pour que l’enregistrement reprenne.':'Tout le monde est prévenu, et chacun a dix secondes pour sortir.'}</p>${o.en>1?`<button class="n2btn ol" data-a="enStop">${va?'Annuler':'Arrêter l’enregistrement'}</button>`:'<button class="n2btn nv" data-a="enVa">Commencer l’enregistrement</button>'}</section>`}
const enMet=(h,b)=>h.replace('<section class="cs prf dirf reuqs">',x=>b+x);
/* Pendant le compte à rebours, rien n'est encore enregistré : le titre ne le dit pas */
const enPas=h=>dirC&&dirC.o.en>Date.now()?h.replace(/(<small class="dirpt">[^<]*?), enregistrée?</,'$1<'):h;
{const f=vDir;vDir=function(){const h=enPas(f.apply(this,arguments)),C=dirC;if(!C||!C.h||C.o.r0||C.k)return h;const b=enBloc(C);return b?enMet(h.replace(/<section class="cs prf"><h3>(?:Bon à savoir|Ce direct est enregistré)<\/h3>[\s\S]*?<\/section>/,()=>ui.dgN&&!C.o.r?`<section class="cs prf">${dgSw()}</section>`:''),b):h}}
{const f=reuDedans;reuDedans=function(){const h=enPas(f.apply(this,arguments)),C=dirC;return C&&C.h?enMet(h,enBloc(C)):h}}
