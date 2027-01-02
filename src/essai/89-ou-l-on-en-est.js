/* ============ OÙ L'ON EN EST ============
   La personne qui anime écrit le titre du moment (« Chapitre 2 : La persévérance ») ; il se lit chez tout le monde, et chez qui arrive en retard.
   tc = le titre, sur la fiche du direct ou de la réunion. Pendant un moment réservé, les personnes venues par le lien gardent l'ancien : la page publique attend la fin.
   Si c'est enregistré, chaque titre devient un moment de l'enregistrement, pour y aller d'une touche. */
const CHN=80,chLu=o=>String((o||{}).tc||'').slice(0,CHN),chO=C=>C.k==='ouv'?poO.o||C.o:C.o;
/* Le titre suivant se prépare seul : après « Chapitre 2 », « Chapitre 3 : » */
const chSuite=t=>{const m=/^(\D{2,20}?)\s*(\d{1,3})\b/.exec(t||'');return m?m[1]+' '+(+m[2]+1)+' : ':''};
function chMoment(C,t){const G=dgR;if(!t||!C.h||!G||G.d!==C.id)return;const s=Math.round(G.s0+(G.r.state==='recording'?(Date.now()-G.t0)/1000:0)),L=G.m.mo=(G.m.mo||[]).filter(x=>s-x[0]>4);if((L[L.length-1]||[])[1]!==t)L.push([L.length?s:s<20?0:s,t]);dgMeta(G.m).catch(()=>{})}
{const f=dgDebut;dgDebut=function(){const av=dgR,r=f.apply(this,arguments),C=dirC;if(C&&dgR&&dgR!==av)chMoment(C,chLu(C.o));return r}}
const chPub=async C=>{if(!C.k&&ouvC&&ouvC.id===C.id&&!C.o.res&&chLu(ouvC.o)!==chLu(C.o))await ouvMaj({tc:chLu(C.o)})};
const chMaj=t=>dpCall(async()=>{const C=dirC;if(!C||!C.h)return;try{await(C.k==='reu'?reuMaj:dirMaj)({tc:t})}catch(e){toast('Le titre n’est pas parti : vérifiez Internet.');return}
 C.tcv=undefined;/* le titre est parti : la case se prépare pour le suivant, sans garder l'ancien */delete caM.P.d.ch_t;delete caM.F.d.ch_t;if(t){C.tl=(C.tl||[]).filter(x=>x!==t);C.tl.push(t);chMoment(C,t)}const a=document.activeElement;if(a&&a.id==='ch_t')a.blur();chPub(C).catch(()=>{});toast(t?'Tout le monde lit ce titre.':'Le titre est retiré.');dirRe();chTic()});
A.chOk=()=>{formClr();const t=val('ch_t').trim().replace(/\s*:$/,'').slice(0,CHN);if(t.length<2){formErr('Écrivez le titre.','#ch_t');return}return chMaj(t)};
A.chX=()=>chMaj('');
document.addEventListener('input',e=>{if(e.target.id==='ch_t'&&dirC)dirC.tcv=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ch_t'){e.preventDefault();A.chOk()}});
function chBloc(C){const t=chLu(C.o),v=C.tcv===undefined?chSuite(t):C.tcv,av=(C.tl||[]).filter(x=>x!==t);return `<section class="cs prf chs"><h3>Où l’on en est</h3><label class="n2in2" for="ch_t">${t?'Le titre suivant':'Le titre du moment'}</label><input id="ch_t" maxlength="${CHN}" value="${esc(v)}" placeholder="Chapitre 2 : La persévérance" autocomplete="off" enterkeyhint="done"><button class="n2btn nv" data-a="chOk">Afficher à tout le monde</button>${t?`<p class="prs">Affiché : <b>${esc(t)}</b></p><button class="n2btn ol" data-a="chX">Retirer ce titre</button>`:''}${av.length?`<p class="prs">Déjà vus : ${av.map(esc).join(', ')}</p>`:''}${C.o.r?'<p class="prs">Dans l’enregistrement, chaque titre permettra d’aller droit à ce moment.</p>':''}</section>`}
const chMet=h=>{if(!dirC||!dirC.h)return h;const k='<div class="dpst crst">',b=chBloc(dirC);return h.includes(k)?h.replace(k,()=>k+b):enMet(h,b)};
{const f=vDir;vDir=function(){return chMet(f.apply(this,arguments))}}
{const f=reuDedans;reuDedans=function(){return chMet(f.apply(this,arguments))}}
/* Le titre se pose en haut de l'écran, au-dessus des personnes qui parlent */
function chTic(){const C=dirC,s=C&&document.querySelector('#main .dppg .dirs');if(!s)return;const o=chO(C),t=o.res&&C.k==='ouv'?'':chLu(o);let e=s.querySelector('.chti');if(!t){if(e)e.remove();return}
 if(!e){e=document.createElement('p');e.className='chti';e.setAttribute('role','status');s.prepend(e)}if(e.textContent!==t)e.textContent=t;
 if(C.h)chPub(C).catch(()=>{})}
{const f=render;render=function(){const r=f.apply(this,arguments);try{chTic()}catch(e){}return r}}
{const f=reuPeu;reuPeu=function(){const r=f.apply(this,arguments);try{chTic()}catch(e){}return r}}
setInterval(()=>{try{chTic()}catch(e){}},1000);
