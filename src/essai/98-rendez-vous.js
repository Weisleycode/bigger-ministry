
/* ---------- Prendre rendez-vous, pour de vrai (29 déc. 2026) ----------
   Un ministre ouvre des heures : toute l'église les lit (la date, l'heure, le lieu, rien d'autre). Une personne en choisit une :
   sa demande, avec son motif, part au ministre seul, par le chemin privé des envois (61). Il répond ; l'heure prise disparaît pour les autres.
   L'un ou l'autre peut encore se retirer, et l'heure se libère. */
ENK.rdv=['Rendez-vous demandé','cal','b','C’est d’accord'];envNon.rdv='Pas à cette heure';
let rvO=[],rvT=0;
const rvMin=()=>ME&&((ME.roles||[ME.role]).includes('pasteur'));
const rvLoc=slotsGet;
slotsGet=function(){const L=rvLoc();return ppIn()&&rvO.length?[...(L||[]),...rvO]:L};
{const f=slotsSet;slotsSet=function(L){f((L||[]).filter(x=>!x._u));if(ppIn())rvPub()}}
/* Ce que l'église peut lire de mes heures : celles qui restent libres */
async function rvPub(){if(!ppIn()||!rvMin())return true;const L=(rvLoc()||[]).filter(x=>x.date>=T()&&!x.taken).slice(0,120).map(x=>({id:x.id,date:x.date,time:x.time,dur:+x.dur||45,lieu:envS(x.lieu,80)})),k='bm-rv-'+chCode()+'-'+myUid(),j=JSON.stringify(L);if((localStorage.getItem(k)||'[]')===j)return true;
 if(!shareOn())return false;cloud.shareErr='';await feedPut('slots','slots_'+myUid(),{L});if(cloud.shareErr)return false;try{localStorage.setItem(k,j)}catch(e){}return true}
{const f=feedList;feedList=async function(){const L=await f.apply(this,arguments);if(!ppIn())return L;try{const me=myUid(),D=/^\d{4}-\d\d-\d\d$/,H=/^\d\d:\d\d$/,N=[];
 L.filter(x=>x&&x.kind==='slots'&&x.uid!==me&&quA(x.uid,'mp','ps')&&x.o&&Array.isArray(x.o.L)).forEach(x=>x.o.L.slice(0,120).forEach(s=>{if(s&&D.test(s.date||'')&&H.test(s.time||'')&&s.date>=T())N.push({id:envS(s.id,30)+'@'+x.uid,date:s.date,time:s.time,dur:Math.min(600,+s.dur||45),lieu:envS(s.lieu,80),by:envNm(x.uid)||'Un ministre',_u:x.uid,taken:null})}));
 const ch=JSON.stringify(N)!==JSON.stringify(rvO);rvO=N;if(ch)envRe();await rvPub()}catch(e){console.warn('rendez-vous',e)}return L}}
/* Mes demandes : celles qui comptent encore */
const rvMes=()=>envOut().filter(x=>x.k==='rdv'&&x.c===chCode()&&x.d>=T()&&!x.fin);
const rvEt=x=>{const t=x.to[0]||{};return t.rep==='ok'?'ok':t.rep==='non'?'non':t.ok===1?'att':t.ok===-1?'ref':'loc'};
{const f=A.slBookOk;A.slBookOk=function(){if(!ppIn())return f.apply(this,arguments);const M=ui.modal,x=slotsGet().find(y=>y.id===(M||{}).id);if(!x||!x._u||x.taken){toast('Cette heure vient d’être prise.');ui.modal=null;render();return}
 if(rvMes().some(y=>y.ref==='rv:'+x.id&&rvEt(y)!=='non')){toast('Vous l’avez déjà demandée.');ui.modal=null;render();return}const mo=val('sb_m')||'Rendez-vous';ui.modal=null;render();
 return envEnv('rdv',[x._u],{ti:mo,w:x.lieu?'Lieu : '+x.lieu:'',d:x.date,h:x.time,ref:'rv:'+x.id}).then(p=>{toast(p===1?'Demande envoyée à '+x.by+'. Vous lirez la réponse ici.':p===0?'Pas encore partie : elle partira dès que le réseau revient.':'Le serveur a refusé cette demande.');render()})}}
{const f=A.slAdd;A.slAdd=function(){if(!ppIn())return f.apply(this,arguments);if(!/^\d{4}-\d\d-\d\d$/.test(val('sl_d'))||val('sl_d')<T()||!/^\d\d:\d\d$/.test(val('sl_h'))){toast('Choisissez une date à venir et une heure.');return}
 const t0=toast;toast=()=>{};try{f.apply(this,arguments)}finally{toast=t0}rvPub().then(ok=>toast(ok?'Vos heures sont ouvertes. Toute l’église les voit.':'Gardé chez vous. Pas encore envoyé : vérifiez Internet.'))}}
/* Le ministre dit oui : l'heure est prise, chez lui et pour tous. Une heure déjà donnée ne l'est pas deux fois. */
const rvA=x=>(rvLoc()||[]).find(s=>s.date===x.d&&s.time===x.h);
{const f=envRep;envRep=async function(id,v,m){const x=envL().find(y=>y.id===id);if(!x||x.k!=='rdv'||x.pp)return f.apply(this,arguments);const s=rvA(x);if(v==='ok'&&s&&s.taken&&s.taken.srv!==id){toast('Cette heure est déjà donnée à '+s.taken.name+'. Proposez-en une autre avec un mot.');return false}
 const ok=await f.apply(this,arguments);if(!ok)return ok;const L=(rvLoc()||[]).slice(),i=L.findIndex(y=>y.date===x.d&&y.time===x.h);
 if(v==='ok'){const tk={name:x.n,motif:x.ti,at:T(),srv:id,u:x.uid};if(i>=0)L[i]={...L[i],taken:tk};else L.push({id:'sl'+uid(),by:dmMe(),date:x.d,time:x.h,dur:45,lieu:x.w.replace(/^Lieu : /,''),taken:tk})}else if(i>=0&&L[i].taken&&L[i].taken.srv===id)L[i]={...L[i],taken:null};slotsSet(L);return ok}}
/* Se retirer : la personne reprend sa demande, le ministre annule avec un mot */
A.rvFin=async el=>{const x=envOut().find(y=>y.id===el.dataset.id);if(!x||el.disabled)return;el.disabled=true;if(ppIn()&&(x.to[0]||{}).ok===1)try{await fsReq('DELETE',svPath(x.to[0].u,x.id))}catch(e){if(e.code!==404){el.disabled=false;toast('Pas retiré : vérifiez Internet.');return}}x.fin=1;save();render();toast('C’est retiré. L’heure est libre de nouveau.')};
A.rvAn=el=>{ui.modal={type:'rvAn',id:el.dataset.id};modal()};
A.rvAnOk=async()=>{const M=ui.modal,s=(rvLoc()||[]).find(y=>y.id===(M||{}).id),m=val('rv_m').trim();if(!s||!s.taken||M.busy)return;if(!m){formErr('Écrivez en quelques mots pourquoi.','rv_m');return}M.busy=1;if(ppIn()&&s.taken.srv){const ok=await envRep(s.taken.srv,'non',m);M.busy=0;if(!ok)return}else slotsSet((slotsGet()||[]).map(y=>y.id===s.id?{...y,taken:null}:y));ui.modal=null;render();toast(ppIn()?s.taken.name+' le lira.':'Le rendez-vous est annulé.')};
/* À chaque lecture : une réponse a pu changer, une personne a pu se retirer */
async function rvSuivi(){if(Date.now()-rvT<20000)return;rvT=Date.now();let ch=0;for(const x of rvMes().slice(0,12)){const t=x.to[0];if(!t||t.ok!==1)continue;try{const y=envRd(await fsReq('GET',svPath(t.u,x.id)));if(y&&y.v&&y.v!==t.rep){t.rep=y.v;t.m=y.m;t.ct=y.ct||null;x.nv=1;ch=1}}catch(e){}}
 const L=(rvLoc()||[]).slice();for(const s of L.filter(s=>s.taken&&s.taken.srv&&s.date>=T()).slice(0,20))try{if(!await fsReq('GET',svPath(myUid(),s.taken.srv))){const n=s.taken.name;L[L.indexOf(s)]={...s,taken:null};slotsSet(L);(S.rvLib=S.rvLib||[]).push({id:s.id,n,d:s.date,h:s.time});ch=1}}catch(e){}
 if(ch){save();envRe()}}
{const f=prPull;prPull=async function(){const r=await f.apply(this,arguments);if(prReal())try{await rvSuivi()}catch(e){console.warn('rendez-vous',e)}return r}}
A.rvVu=el=>{S.rvLib=(S.rvLib||[]).filter(x=>x.id!==el.dataset.id);save();render()};
{const f=dsAtt;dsAtt=function(R){const L=(S.rvLib||[]).filter(x=>x.d>=T()).slice(0,1).map(x=>({t:x.n+' ne viendra pas le '+fmtS(x.d)+' à '+hm(x.h)+'. L’heure est libre de nouveau.',a:`data-a="rvVu" data-id="${esc(x.id)}"`,l:'C’est lu'}));return [...L,...f(R)]}}
/* Dans l'agenda de la personne aussi */
{const f=calItems;calItems=function(a,b){const L=f.apply(this,arguments);if(!ppIn())return L;rvMes().filter(x=>rvEt(x)==='ok'&&x.d>=a&&x.d<=b).forEach(x=>L.push({d:x.d,time:x.h,title:'Rendez-vous avec '+x.to[0].n,kind:'rdv',id:x.id,src:x.pp?'ec':'rv'}));return L.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')))}}
{const f=dsAct;dsAct=function(x){return x.src==='rv'?'data-a="memGo" data-k="rdv"':x.src==='slot'?'data-a="rvMes"':f.apply(this,arguments)}}
A.rvMes=()=>{ui.pltab='slots';ui.view={type:'planning'};render();scrollTo(0,0)};NAV.push('rvMes');
/* Les deux pages */
memSlots=(f=>function(){if(!ppIn())return f();const M=rvMes().filter(x=>!x.pp),L=slotsGet()||[],Z=L.filter(x=>x._u&&!M.some(y=>y.ref==='rv:'+x.id&&rvEt(y)!=='non')).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)),W={ok:'c’est d’accord',non:'pas à cette heure',att:'on attend la réponse',ref:'refusé par le serveur',loc:'partira dès que le réseau revient'};
 return `${M.length?`<section class="card" data-keep="1"><h2>Mes rendez-vous</h2>${M.map(x=>`<div class="rrow"><span class="grow"><b>${fmtS(x.d)} · ${hm(x.h)}</b> avec ${esc(x.to[0].n)}<span class="small" style="display:block">${W[rvEt(x)]}${x.to[0].m?'. « '+esc(x.to[0].m)+' »':''}</span></span>${rvEt(x)==='ok'?`<a class="btn btn2 mini" download="rdv.ics" href="${icsHref({date:x.d,time:x.h,dur:45,lieu:x.w.replace(/^Lieu : /,''),by:x.to[0].n})}">Agenda</a>`:''}<button class="btn3 mini" data-a="rvFin" data-id="${esc(x.id)}">${rvEt(x)==='ok'?'Je ne peux plus':'Retirer'}</button></div>`).join('')}</section>`:''}
 <section class="card" data-keep="1"><h2>Prendre rendez-vous</h2><div class="small">Votre motif n’est lu que par la personne que vous rencontrez.</div>${Z.map(x=>`<button class="item" style="margin-top:6px" data-a="slBook" data-id="${esc(x.id)}"><div class="t">${agUp(fmtL(x.date))} · ${hm(x.time)}</div><div class="m">${esc([x.by,x.lieu,x.dur+' min'].filter(Boolean).join(' · '))}</div></button>`).join('')||'<div class="muted" style="margin-top:6px">Aucune heure libre pour l’instant.</div>'}</section>`})(memSlots);
slotsAdmin=(f=>function(){let h=f();const L=(rvLoc()||[]);h=h.replace(/<input data-f="slnote:([^"]*)"[^>]*>/g,(m,id)=>m+`<div class="row2" style="margin-top:4px"><button class="btn3 danger mini" data-a="rvAn" data-id="${id}">Annuler ce rendez-vous</button></div>`);
 if(ppIn()){const W=envAtt().filter(x=>x.k==='rdv');if(W.length)h=`<section class="card" data-keep="1"><h2>On vous demande</h2>${W.map(x=>`<button class="item" style="margin-top:6px" data-a="envO" data-id="${esc(x.id)}"><div class="t">${esc(x.n)} · ${esc(x.ti)}</div><div class="m">${agUp(envQd(x))}</div></button>`).join('')}</section>`+h}return h})(slotsAdmin);
{const f=modal0;modal0=function(){const M=ui.modal;if(M&&M.type==='rvAn'){const s=(rvLoc()||[]).find(y=>y.id===M.id)||{},n=(s.taken||{}).name||'';document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet" role="dialog" aria-modal="true" aria-label="Annuler ce rendez-vous"><span class="n2grip"></span><h2 class="n2t">Annuler ce rendez-vous</h2><div class="svt"><b>${esc(n)}</b><span>${s.date?agUp(fmtL(s.date)):''}, ${s.time?hm(s.time):''}</span></div><label class="f" for="rv_m">Un mot pour ${esc(n)}</label><textarea id="rv_m" rows="3" maxlength="900"></textarea><button class="n2btn nv" data-a="rvAnOk">Annuler le rendez-vous</button><button class="dslk n2all" data-a="close">Le garder</button></div></div>`;return}return f.apply(this,arguments)}}
