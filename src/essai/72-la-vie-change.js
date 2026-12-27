/* ============ QUAND LA VIE CHANGE LE PLAN ============
   Un événement s'annule sans disparaître : chacun lit pourquoi, et peut le voir maintenu si tout s'arrange.
   Une personne qui sert chaque semaine peut manquer une seule date, sans quitter le service. */

/* ---------- Annuler un événement ---------- */
const evPeutAnn=e=>e.st!=='prop'&&(e.end_date||e.date)>=T()&&(evEditOk(e)||gP());
function evAnnDit(e,on,note){e.st=on?'ann':'ok';e.okNote=on?note:'';
 if(on)(e.regs||[]).forEach(r=>{if(r.paid&&+e.prix&&r.status==='inscrite'&&!r.refund)r.refund={a:Math.round(+e.prix*(+r.n||1)*100)/100,st:'à faire',ann:1}});else (e.regs||[]).forEach(r=>{if(r.refund&&r.refund.ann&&r.refund.st!=='fait')r.refund=null});
 jlog('Programme',(on?'Événement annulé : ':'Événement maintenu : ')+e.name);if(gP()&&ME&&ME.real)feedPut('evok','evok_'+e.id,{ev:e.id,ann:on?1:0,note:e.okNote,by:meFull(),at:Date.now()});evShareSoon();pubEvents();save()}
A.evAnn=el=>{ui.modal={type:'evAnn',id:el.dataset.id};modal()};
A.evAnnM=el=>{const x=document.getElementById('ea_m');if(x)x.value=el.dataset.k};
A.evAnnOk=()=>{const e=(S.progs||[]).find(x=>x.id===ui.modal.id);if(!e||!evPeutAnn(e))return;evAnnDit(e,1,val('ea_m').trim().slice(0,300));ui.modal=null;render();toast('Annulé. Chacun le lira sur son Accueil.')};
A.evMain=el=>{const e=(S.progs||[]).find(x=>x.id===el.dataset.id);if(!e||!evPeutAnn(e))return;evAnnDit(e,0,'');render();toast('L’événement est maintenu.')};
{const f=modal0;modal0=function(){const M=ui.modal;if(M&&M.type==='evAnn'){const e=(S.progs||[]).find(x=>x.id===M.id);if(!e)return f.apply(this,arguments);
 document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="Annuler l’événement"><span class="n2grip"></span><h2 class="n2t">Annuler l’événement</h2><p class="lead">« ${esc(e.name)} », ${esc(fmtL(e.date))}. Toute l’église le lira sur son Accueil. Rien n’est effacé, et vous pourrez le maintenir plus tard.</p><label class="f" for="ea_m">Un mot pour expliquer, si vous le souhaitez</label><div class="gmrx" role="group">${['La salle n’est plus disponible','La météo ne le permet pas','Nous le ferons à une autre date'].map(t=>`<button data-a="evAnnM" data-k="${esc(t)}">${t}</button>`).join('')}</div><textarea id="ea_m" rows="2" maxlength="300"></textarea>${+e.prix&&(e.regs||[]).some(r=>r.paid)?'<p class="prs">Les places payées passent dans les remboursements à faire.</p>':''}<button class="n2btn nv" data-a="evAnnOk">Annuler l’événement</button><button class="n2btn ol" data-a="close">Le garder</button></div></div>`;return}return f.apply(this,arguments)}}
{const f=vEv;vEv=function(e){let h=f(e);const p=evPeutAnn(e);if(e.st==='ann')h=h.replace(/<div class="dsevb">/,m=>`${m}<section class="evann" role="status"><b>Cet événement est annulé</b>${e.okNote?`<p>${esc(e.okNote)}</p>`:''}${p?`<button class="n2pl" data-a="evMain" data-id="${esc(e.id)}">Le maintenir finalement</button>`:''}</section>`);
 else if(p)h=h.replace(/<\/div><\/div>\s*$/,m=>`<div class="evannb"><button class="dslk" data-a="evAnn" data-id="${esc(e.id)}">Annuler l’événement</button></div>${m}`);return h}}
{const f=dsTicketH;dsTicketH=function(e){return e.st==='ann'?`<div class="dstk-wrap"><div class="dstk-h">Événement annulé</div><div class="dstk-s">${esc(e.okNote||'Votre billet ne sert plus.')}</div><div class="row2 dstk-b"><button data-a="close">Fermer</button></div></div>`:f(e)}}
{const f=evMineCard;evMineCard=function(e){return e.st==='ann'?'':f(e)}}
A.evAnnVu=el=>{(S.annVu=S.annVu||{})[el.dataset.id]=1;save();A.evOpen(el)};NAV.push('evAnnVu');

/* ---------- Une date en moins, le service continue ---------- */
const svNon=x=>((S.svX||{})[x.id]||[]).filter(d=>d>=T());
const svDates=x=>{if(!(x.dow>=0))return [];const L=[];let d=x.de>T()?x.de:T();for(let n=0;n<40&&L.length<5;n++,d=addD(d,1))if(pd(d).getDay()===x.dow)L.push(d);return L};
A.svAbs=el=>{const M=ui.modal,x=M&&M.x,d=el.dataset.k;if(!x||!svDates(x).includes(d))return;const X=S.svX=S.svX||{},L=X[x.id]||[],on=!L.includes(d);const pl=(S.plannings||[]).find(p=>p.id===x.pl);
 if(svReal()&&!pl){toast('Ce planning n’est pas encore arrivé ici. Réessayez dans un instant.');feedPull(true);return}
 X[x.id]=on?[...L,d].sort():L.filter(y=>y!==d);if(pl&&x.wn){((pl.st=pl.st||{})[d]=pl.st[d]||{})[x.wn]=on?'non':'ok';planAnsPush(pl,d,x.wn,on?'non':'ok')}
 save();modal();render();toast(on?x.n+' le saura. Vous servez toujours les autres fois.':'Noté : vous serez là.')};
{const f=svSh;svSh=function(M){const h=f(M),x=M.x;if(x.v!=='ok'||M.k||!(x.dow>=0))return h;const N=svNon(x);
 return h.replace('<div class="svc">',m=>`<h3>Absent une seule fois ?</h3><p class="prs">Touchez la date. Vous gardez votre place pour les autres.</p><div class="gmrx svab" role="group" aria-label="Mes absences">${svDates(x).map(d=>`<button data-a="svAbs" data-k="${d}" class="${N.includes(d)?'on':''}" aria-pressed="${N.includes(d)}">${esc(fmtS(d))}</button>`).join('')}</div>${m}`)}}
{const f=calItems;calItems=function(a,b){const X=S.svX||{};return f(a,b).filter(x=>!(x.src==='sv'&&(X[x.id]||[]).includes(x.d)))}}
/* Chez la personne qui prépare le planning : qui manquera, et quand */
const svAbsL=()=>{const L=[];(S.plannings||[]).forEach(pl=>{if(pl._sh||pl.type!=='permanent')return;Object.entries(pl.st||{}).forEach(([d,o])=>{if(d==='tous'||d<T()||d>addD(T(),35))return;Object.entries(o).forEach(([w,v])=>{if(v==='non'&&pl.postes.some(p=>p.who.includes(w)))L.push({pl,d,w,k:pl.id+'|'+d+'|'+w})})})});return L.sort((a,b)=>a.d.localeCompare(b.d))};
A.svAbsVu=el=>{(S.absVu=S.absVu||{})[el.dataset.k]=1;save();A.plOpen(el)};NAV.push('svAbsVu');
{const f=dsAtt;dsAtt=function(R){const L=[];try{(S.progs||[]).filter(e=>e.st==='ann'&&e.date>=T()&&!(S.annVu||{})[e.id]&&!(!e._sh&&evEditOk(e))).slice(0,2).forEach(e=>L.push({t:'« '+e.name+' » est annulé',a:`data-a="evAnnVu" data-id="${esc(e.id)}"`,l:'Lire'}));
 svAbsL().filter(x=>!(S.absVu||{})[x.k]).slice(0,2).forEach(x=>L.push({t:x.w+' ne pourra pas servir le '+fmtL(x.d),a:`data-a="svAbsVu" data-id="${esc(x.pl.id)}" data-k="${esc(x.k)}"`,l:'Voir'}))}catch(e){}return [...L,...f(R)]}}

/* ---------- La date, l'heure ou le lieu ont changé : la personne inscrite l'apprend ---------- */
const evOu=e=>[e.date,e.time||'',e.lieu||''].join('|');
const evInsc=e=>e._sh&&evOuv(e)&&e.date>=T()&&(S.myRegs||[]).some(x=>x.ev===e.id&&x.status!=='annulée');
{const f=progApply;progApply=function(L){const r=f.apply(this,arguments);let ch=0;(S.progs||[]).filter(evInsc).forEach(e=>{const V=S.evLu=S.evLu||{};if(!V[e.id]){V[e.id]=evOu(e);ch=1}});if(ch)save();return r}}
{const f=A.evRegOk;A.evRegOk=function(){const id=ui.modal&&ui.modal.id,r=f.apply(this,arguments),e=(S.progs||[]).find(x=>x.id===id);if(e){(S.evLu=S.evLu||{})[id]=evOu(e);save()}return r}}
const evChg=e=>{const a=String((S.evLu||{})[e.id]||'').split('|'),b=evOu(e).split('|');if(a.length<3||a.join()===b.join())return '';return a[0]!==b[0]?'aura lieu le '+fmtL(e.date):a[1]!==b[1]?'commence maintenant à '+hm(e.time):'change de lieu : '+e.lieu};
A.evChgVu=el=>{const e=(S.progs||[]).find(x=>x.id===el.dataset.id);if(e){(S.evLu=S.evLu||{})[e.id]=evOu(e);save()}A.evOpen(el)};NAV.push('evChgVu');
{const f=dsAtt;dsAtt=function(R){const L=[];try{(S.progs||[]).filter(e=>evInsc(e)&&evChg(e)).slice(0,2).forEach(e=>L.push({t:'« '+e.name+' » '+evChg(e),a:`data-a="evChgVu" data-id="${esc(e.id)}"`,l:'Voir'}))}catch(x){}return [...L,...f(R)]}}

/* Compte supprimé : ses inscriptions à venir sont annulées, la place revient à quelqu'un d'autre */
{const f=accVide;accVide=async function(c,u){for(const x of (S.myRegs||[]).filter(x=>x.status!=='annulée')){const e=(S.progs||[]).find(p=>p.id===x.ev);if(e&&e.date>=T())await pubSend('evreg',{kind:'cancel',id:'c'+uid(),tk:x.id,ev:x.ev,at:T()})}return f(c,u)}}
