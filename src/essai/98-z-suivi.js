/* ---------- « Je m'en occupe », puis « C'est fait » ----------
   Ce que l'on a pris en charge reste visible jusqu'au bout : une ligne sur l'Accueil, tout au même endroit dans « Ce que l'on me confie ». */
const suN=k=>DEPTS[k]?n2DeptN(k):'';
/* Une demande acceptée entre services : la fin s'écrit au début de la réponse, seul champ que le serveur ouvre au responsable */
const SUF='✓ C’est fait.',suFait=x=>x.st==='oui'&&String(x.rep||'').startsWith(SUF);
function suL(){const L=[],P=(t,s,a,en)=>L.push({t,s,a,en});
 try{envL().filter(x=>x.v==='pr'&&!x.rl).forEach(x=>P(x.ti,(x.k==='inc'?'incident signalé par ':'confié par ')+x.n,`data-a="envO" data-id="${esc(x.id)}"`,x))}catch(e){}
 try{if(alStaff())(S.urgIn||[]).filter(u=>{const s=(S.urgSt||{})[u.id];return s&&s.by===meFull()&&!s.done}).forEach(u=>P('Urgence pastorale, '+(u.by||''),'vous avez prévenu les autres','data-a="alerts"'))}catch(e){}
 try{[...new Set(mySvc().map(x=>x.k))].filter(lsIn).forEach(k=>lsAct(k).forEach(l=>l.L.filter(x=>{const m=((S.lsM||{})[l.o]||{f:{}}).f[x.i];return m&&m.e==='pr'&&!lsOk(l.o,x.i)}).forEach(x=>P(x.t,'dans la liste, '+suN(k),`data-a="ls" data-k="${esc(k)}" data-o="${esc(l.o)}"`))))}catch(e){}
 try{if(nvIn())nvL().filter(x=>{const s=nvSt(x.id);return s&&s.moi&&s.e==='pr'}).forEach(x=>P('Appeler '+x.n,'nouveaux venus',`data-a="nvO" data-id="${esc(x.id)}"`))}catch(e){}
 try{sdL().filter(x=>x.st==='oui'&&sdRe(x.k)&&!suFait(x)&&(!x.ru||x.ru===sdMoi())).forEach(x=>P(x.o.t,'pour '+sdN(x.de),`data-a="sdO" data-id="${esc(x.id)}"`))}catch(e){}
 return L}
/* Sur l'Accueil : une ligne calme, sous ce qui attend une réponse */
/* Une mission qui a déjà sa ligne dans « Ma journée » n'en prend pas une deuxième */
const suLigne=()=>{const L=suL().filter(x=>!msVuJ(x.en));return L.length?`<button class="dsl sulg" ${L.length===1?L[0].a:'data-a="en"'}><span class="d"></span><span class="t">${L.length===1?'Vous vous en occupez : '+esc(L[0].t):'Vous vous occupez de '+L.length+' choses'}</span><span class="go">${L.length===1?'C’est fait ?':'Voir'} →</span></button>`:''};
{const f=dsPourTel;dsPourTel=function(){const h=f.apply(this,arguments),l=suLigne(),i=h.lastIndexOf('</section>');return l&&i>0?h.slice(0,i)+l+h.slice(i):h}}
/* Dire à l'autre service que c'est fait */
A.suSd=async()=>{fmGarde();const M=ui.modal,x=M&&sdD.m[M.id];if(!x||!sdRe(x.k)||x.st!=='oui')return;const r=(SUF+' '+M.f.r.trim()).trim().slice(0,300);ui.modal=null;modal();const y={...x,rep:r,rn:lsMoi(),ru:sdMoi()},p=sdPut(y,{st:'oui',rep:r,rn:y.rn,ru:y.ru,at:Date.now()});render();if(await p===1)toast('C’est noté, et '+sdN(x.de)+' le voit.');render()};
