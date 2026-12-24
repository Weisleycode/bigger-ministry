/* ===== Accueil « journal » (maquette écran 1) : construit, pas habillé ===== */
const DSG=['dawn','night','hall','green','sea'];
function dsGrad(id){let h=0;for(const c of String(id||''))h=(h*31+c.charCodeAt(0))>>>0;return DSG[h%DSG.length]}
const DSHILLS='<svg class="dshl" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 Q60 30 120 60 T240 45 T300 55 V120 H0Z" fill="rgba(30,40,60,.35)"/><path d="M0 90 Q80 60 160 85 T300 80 V120 H0Z" fill="rgba(20,30,45,.55)"/></svg>';
function dsDays(a,b){return Math.round((pd(b)-pd(a))/864e5)}
function dsWhen(d){const n=dsDays(T(),d);return n<=0?'Aujourd’hui':n===1?'Demain':'Dans '+n+' jours'}
function dsUne(){const L=(S.progs||[]).filter(e=>e.date&&(e.end_date||e.date)>=T()).sort((a,b)=>a.date.localeCompare(b.date));const e=L[0];if(!e)return '';
 const mine=(S.myRegs||[]).some(x=>x.ev===e.id&&x.status!=='annulée');
 return `<div class="dssec"><b>À la une</b><button class="dslk" data-a="menuGo" data-k="prog">Tout voir →</button></div>
 <button class="dsune dsimg ${dsGrad(e.id)}" data-a="evOpen" data-id="${e.id}" aria-label="${esc(e.name)}">${e.img?`<img data-img="${e.img}" alt="">`:DSHILLS}<span class="dsov"></span>
 <span class="dspill"><span class="dot g"></span>${esc(dsWhen(e.date))}${mine?' · inscrit(e)':''}</span>
 <span class="dsin"><span class="dstt">${esc(e.name)}</span><span class="dsst">${esc(fmtL(e.date))}${e.lieu?' · '+esc(e.lieu):''}</span></span></button>`}
function dsWeek(){const t=pd(T());const dow=(t.getDay()+6)%7;const mon=new Date(t);mon.setDate(t.getDate()-dow);const D=[];for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);D.push(d)}
 const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 let it=[];try{it=calItems(iso(D[0]),iso(D[6]))}catch(e){}(S.progs||[]).forEach(e=>{if(e.date>=iso(D[0])&&e.date<=iso(D[6]))it.push({d:e.date})});
 const has=new Set(it.map(x=>x.d));const N=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
 return `<div class="dssec"><b>Ma semaine</b>${document.querySelector('.seg[aria-label="Vue"]')?'<button class="dslk" data-a="mode" data-k="dim">Bilan de la semaine →</button>':'<button class="dslk" data-a="menuGo" data-k="cal">Planning →</button>'}</div>
 <div class="dsweek">${D.map((d,i)=>`<button data-a="calGo" data-m="jour" data-k="${iso(d)}" class="${iso(d)===T()?'on':''}" aria-label="${N[i]} ${d.getDate()}">${N[i]}<b>${d.getDate()}</b>${has.has(iso(d))?'<i></i>':'<i class="no"></i>'}</button>`).join('')}</div>`}
function dsForm(){const T4=[['sea','Prière','menuGo','alerts'],['hall','Bible','tab','bible'],['green','Servir','hats',''],['night','Ma cellule','menuGo','cells']];
 return `<div class="dssec"><b>Grandir</b></div><div class="dscats">${T4.map(([g,l,a,k])=>`<button data-a="${a}" data-k="${k}"><span class="dsimg ${g}"></span>${l}</button>`).join('')}</div>`}
function dsJournal(){const m=document.getElementById('main');if(!m||FICHE||INSCR||ui.view||ui.tab!=='jour'||m.querySelector('#dsJr'))return;
 if(ui.mode==='dim')return;const vseg=document.querySelector('#top .seg[aria-label="Vue"],#main .seg[aria-label="Vue"]');if(vseg)vseg.classList.add('dshide');
 const top=document.getElementById('top');const h1=top&&top.querySelector('h1');
 if(h1&&!top.querySelector('.dsvz')){try{const g=greetW();let tx=h1.textContent.trim();if(tx==='Bienvenue')tx=g+'.';else{const m2=tx.match(/^(Bonjour|Bonsoir)\s+(.+?)\.?$/);if(m2)tx=m2[1]+', '+m2[2]+'.'}h1.textContent=tx}catch(e){}let vr,vt;const c=cverse();if(c){vr=c.ref;vt=c.text}else{[vr,vt]=verseOfDay()}const sh=String(vt||'').length>110?String(vt).slice(0,105).replace(/\s+\S*$/,'')+'…':vt;h1.insertAdjacentHTML('afterend',`<div class="dsvz">« ${esc(sh)} » <span>${esc(vr)}</span></div>`)}
 const today=m.querySelector('#dsToday');const pins=m.querySelector('#p5pins,.pins');const pinBox=pins?(pins.closest('section')||pins):null;
 const rest=[...m.children].filter(c=>c!==today&&c!==pinBox&&!c.matches('.gfoot,footer'));
 const att=ui._dsAtt||new Set();
 const jr=document.createElement('div');jr.id='dsJr';jr.innerHTML=`<div class="dsc1">${dsUne()}</div><div class="dsc2">${dsWeek()+dsForm()}</div>`;
 m.insertBefore(jr,m.firstChild);if(today)m.insertBefore(today,jr);
 if(pinBox){pinBox.classList.add('dspins');jr.appendChild(pinBox)}
 /* le reste de l'accueil : une seule porte, ouverte si on l'a ouverte */
 const fold=rest.filter(c=>!/^Verset du jour|^Le verset de votre pasteur/.test((c.querySelector('h2')||{}).textContent||''));
 rest.filter(c=>/^Verset du jour|^Le verset de votre pasteur/.test((c.querySelector('h2')||{}).textContent||'')).forEach(c=>c.remove());
 if(!fold.length)return;const open=!!(ui.fo&&ui.fo['dsRest:'+ui.role]);
 const box=document.createElement('div');box.id='dsRest';box.hidden=!open;fold.forEach(c=>box.appendChild(c));
 const bt=document.createElement('button');bt.className='dsmorebtn';bt.dataset.a='dsRest';bt.innerHTML=(open?'Replier':'Tout mon accueil')+` <span>${fold.length} rubrique${fold.length>1?'s':''}</span>`;
 const gf=m.querySelector(':scope > .gfoot');m.insertBefore(bt,gf);m.insertBefore(box,gf)}
A.dsRest=()=>{ui.fo=ui.fo||{};const k='dsRest:'+ui.role;ui.fo[k]=!ui.fo[k];const b=document.getElementById('dsRest'),bt=document.querySelector('.dsmorebtn');if(b){b.hidden=!ui.fo[k];if(bt)bt.firstChild.textContent=ui.fo[k]?'Replier ':'Tout mon accueil ';if(!b.hidden)b.scrollIntoView({behavior:'smooth',block:'start'})}};
dsFoldHome=function(){try{dsJournal()}catch(e){console.warn(e)}};

/* ===== Événements (maquette écrans 4, 2, 3, 5) ===== */
function dsEvSt(e){const end=e.end_date||e.date;return e.st==='prop'?'draft':end<T()?'past':e.date<=T()?'now':'next'}
function dsEvMine(e){const my=(S.myRegs||[]).find(x=>x.ev===e.id&&x.status!=='annulée');if(my)return my.status==='inscrite'?['ok','Inscrit(e)']:['g','En attente'];if(evRole(e))return ['g','Je sers'];return null}
function dsEvN(e){return (e.regs||[]).filter(r=>r.status==='inscrite').reduce((a,r)=>a+(+r.n||1),0)}
function dsEvCard(e){const m=dsEvMine(e);return `<button class="dsev" data-a="evOpen" data-id="${e.id}"><span class="dsimg ${dsGrad(e.id)}">${e.img?`<img data-img="${e.img}" alt="">`:DSHILLS}</span><span class="m"><b>${esc(e.name)}</b>${esc(fmtS?fmtS(e.date):e.date)}<br>${m?`<span class="dsst ${m[0]}">● ${m[1]}</span>`:`<span>${e.prix||e.places?'Sur inscription':'Tout le monde'}</span>`}</span></button>`}
function dsProgList(){const m=document.getElementById('main');if(!m||ui.view?.type!=='prog'||(ui.ptab||'ev')!=='ev'||m.querySelector('#dsEvL'))return;
 const old=[...m.querySelectorAll(':scope > button.evc')];const L=(S.progs||[]).filter(e=>!(e.st==='prop'&&!evCan(evS(e)))).sort((a,b)=>a.date.localeCompare(b.date));
 const F=[['all','Tous'],['next','À venir'],['now','En cours'],['past','Terminés']];if(L.some(e=>dsEvSt(e)==='draft'))F.push(['draft','Brouillons']);const f=ui.evf||'all';
 const V=L.filter(e=>f==='all'?dsEvSt(e)!=='draft'||evCan(e):dsEvSt(e)===f);
 const crt=m.querySelector('[data-a="evNew"]');const crtRow=crt&&crt.closest('.row2');const how=crtRow&&crtRow.querySelector('[data-a="regles"]');
 const sg=m.querySelector(':scope > .seg.light');let inv='';if(sg){const ib=sg.querySelector('[data-k="in"]'),ob=sg.querySelector('[data-k="out"]');inv=(ib?`<button data-a="ptab" data-k="in">${esc(ib.textContent)}</button>`:'')+(ob?`<button data-a="ptab" data-k="out">Invitations envoyées</button>`:'');sg.remove()}const h=`<div id="dsEvL"><div class="dsital">Ce que nous vivons ensemble.</div><div class="dschips">${F.map(([k,l])=>`<button data-a="dsEvF" data-k="${k}" class="${f===k?'on':''}">${l}</button>`).join('')}${inv}</div>
 <div class="dsgrid">${V.map(dsEvCard).join('')||'<div class="muted" style="grid-column:1/-1;padding:20px 4px">Rien ici pour le moment.</div>'}</div>
 ${canProg()?`<button class="dsempty" data-a="evNew"><b>+ Créer un événement</b>Du programme aux billets, pas à pas.</button>`:''}${how?'<div style="text-align:center;margin-top:10px"><button class="btn3" data-a="regles" data-k="evenements">Comment ça marche ?</button></div>':''}</div>`;
 old.forEach(b=>b.remove());if(crtRow)crtRow.remove();const gf=m.querySelector(':scope > .gfoot');if(gf)gf.insertAdjacentHTML('beforebegin',h);else m.insertAdjacentHTML('beforeend',h);hydrate&&hydrate()}
A.dsEvF=el=>{ui.evf=el.dataset.k;render()};
/* Page d'un événement : grande photo, onglets Programme · Journal · Photos · Lieu (+ Organiser) */
function dsEvHero(e){const st=dsEvSt(e);const pl={next:'À venir · '+dsWhen(e.date).toLowerCase(),now:'En cours',past:'Terminé',draft:'Brouillon'}[st];const n=dsEvN(e);
 return `<div class="dsevh dsimg ${dsGrad(e.id)}">${e.img?`<img data-img="${e.img}" alt="">`:DSHILLS}<span class="dsov"></span><div class="dsin"><span class="dspill" style="position:static"><span class="dot"></span>${esc(pl)}</span><span class="dstt">${esc(e.name)}</span><span class="dsst">${esc(fmtL(e.date))}${e.time?' · '+esc(e.time):''}${n?' · '+n+' inscrit'+(n>1?'s':''):''}</span></div></div>`}
function dsEvProg(e,cta){const d=pd(e.date);const mo=d.toLocaleDateString('fr-FR',{month:'short'}).replace('.','');const left=e.places?Math.max(0,e.places-dsEvN(e)):null;
 const sp=(e.speakers||[]);let mine='';try{mine=evMineCard(e)}catch(x){}
 return `<div class="dssec" style="margin-top:4px"><b>Le programme</b></div>
 <div class="dsday"><span class="dd">${esc(mo)}<b>${d.getDate()}</b></span><span class="tx"><b>${esc(e.type||e.name)}</b><span>${esc(e.time||'')}${e.end?' – '+esc(e.end):''}${e.lieu?' · '+esc(e.lieu):''}</span></span><span class="th dsimg ${dsGrad(e.id+'p')}"></span></div>
 ${e.desc?`<p class="dsdesc">${esc(e.desc)}</p>`:''}
 <div class="dskv"><div><span>Participation</span><b>${e.prix?eur(e.prix):'Gratuit'}</b></div><div><span>Places</span><b>${e.places?left+' sur '+e.places:'Sans limite'}</b></div></div>${cta||''}
 ${sp.length?`<div class="dssec"><b>Intervenants</b></div>${sp.map(x=>`<div class="dsday">${spAv(x,44)}<span class="tx"><b>${esc(x.name)}</b><span>${esc(x.role||'')}</span></span></div>`).join('')}`:''}${mine}`}
function dsEvTabsH(e,t){const T5=[['prog','Programme'],['jr','Journal'],['ph','Photos'],['lieu','Lieu']];if(evCan(e))T5.push(['org','Organiser']);return `<div class="dsevtabs">${T5.map(([k,l])=>`<button data-a="dsEvT" data-k="${k}" class="${t===k?'on':''}">${l}</button>`).join('')}</div>`}
function dsJr(e){return (e.journal=e.journal||[])}
function dsEvJournal(e){const J=dsJr(e).filter(x=>x.ok||x.by===meFull()||evCan(e)).sort((a,b)=>(a.d||'').localeCompare(b.d||''));const mine=(S.myRegs||[]).some(x=>x.ev===e.id&&x.status==='inscrite')||evRole(e)||evCan(e);
 const items=J.map((x,i)=>`<div class="dstl-i"><span class="pt"></span><b>${esc(x.t||'Jour '+(i+1))}</b><div class="small">${esc(fmtL(x.d||e.date))} · ${esc(x.by)}${x.aud==='eglise'?(x.ok?' · partagé à toute l’église':' · en relecture avant d’être partagé'):' · pour les participants'}</div>${x.img?`<img class="dstl-img" data-img="${x.img}" alt="">`:`<span class="dstl-img dsimg ${dsGrad(x.id)}">${DSHILLS}</span>`}<p>${esc(x.txt)}</p>${!x.ok&&x.aud==='eglise'&&(ui.role==='pasteur'||isAdm())?`<button class="btn2 mini" data-a="dsJrOk" data-id="${e.id}" data-k="${x.id}">Partager à toute l’église</button>`:''}</div>`).join('');
 return `<div class="dstl">${items||`<div class="muted" style="padding:6px 0 14px">Le journal raconte, jour après jour, ce que Dieu a fait. Chacun écrit avec ses mots.</div>`}</div>${mine?`<button class="dscta g" data-a="dsJrNew" data-id="${e.id}">+ Ajouter un témoignage</button>`:''}`}
function dsEvPhotos(e){const P=dsJr(e).filter(x=>x.img&&(x.ok||x.aud!=='eglise'));return P.length?`<div class="dsph">${P.map(x=>`<img data-img="${x.img}" alt="">`).join('')}</div>`:`<div class="muted" style="padding:6px 0">Les photos ajoutées au journal apparaîtront ici.</div>`}
function dsEvLieu(e){const q=encodeURIComponent(e.lieu||'');return `<section class="card"><h2>${esc(e.lieu||'Lieu à préciser')}</h2><div class="small">${esc(fmtL(e.date))}${e.time?' · '+esc(e.time):''}${e.end?' à '+esc(e.end):''}</div>${e.lieu?`<div class="row2" style="margin-top:10px"><a class="btn btn2" target="_blank" rel="noopener" href="https://www.openstreetmap.org/search?query=${q}">Voir sur le plan</a></div>`:''}</section>`}
{const f=vEv;vEv=function(e){evS(e);const can=evCan(e);let t=ui.dsEvT&&ui.dsEvT[0]===e.id?ui.dsEvT[1]:'prog';if(t==='org'&&!can)t='prog';
 let body='';if(t==='org'){if(!ui.evTab||ui.evTab==='info')ui.evTab='prep';body=f(e)}else if(t!=='prog')body=t==='jr'?dsEvJournal(e):t==='ph'?dsEvPhotos(e):dsEvLieu(e);
 const my=(S.myRegs||[]).find(x=>x.ev===e.id&&x.status!=='annulée');const left=e.places?Math.max(0,e.places-dsEvN(e)):null;const cta=t==='prog'&&dsEvSt(e)!=='past'?(my?`<button class="dscta" data-a="dsTicket" data-id="${e.id}">Mon billet</button>`:`<button class="dscta" data-a="evReg" data-id="${e.id}" ${left===0?'disabled':''}>${left===0?'Complet':e.prix?'Je m’inscris · '+eur(e.prix):'Je m’inscris'}</button>`):'';
 if(t==='prog')body=dsEvProg(e,cta);return `<div class="dsev-page" data-t="${t}">${dsEvHero(e)}<div class="dsevb">${dsEvTabsH(e,t)}${body}</div></div>`}}
A.dsEvT=el=>{ui.dsEvT=[ui.view.id,el.dataset.k];if(el.dataset.k==='org'&&(!ui.evTab||ui.evTab==='info'))ui.evTab='prep';render()};
A.dsJrNew=el=>{ui.modal={type:'dsJr',id:el.dataset.id};modal()};
A.dsJrSave=()=>{const e=(S.progs||[]).find(x=>x.id===ui.modal.id);const txt=val('dsj_x');if(!e||!txt){toast('Écrivez quelques mots');return}const aud=(document.querySelector('[name=dsj_a]:checked')||{}).value||'part';dsJr(e).push({id:'j'+uid(),t:val('dsj_t'),txt,d:T(),by:meFull(),aud,ok:aud!=='eglise'});ui.modal=null;ui.dsEvT=[e.id,'jr'];save();render();toast(aud==='eglise'?'Merci ! Il sera relu avant d’être partagé à toute l’église':'Merci pour votre témoignage')};
A.dsJrOk=el=>{const e=(S.progs||[]).find(x=>x.id===el.dataset.id);const x=e&&dsJr(e).find(y=>y.id===el.dataset.k);if(x){x.ok=true;save();render();toast('Partagé à toute l’église')}};
/* Le billet */
A.dsTicket=el=>{ui.modal={type:'dsTicket',id:el.dataset.id};modal()};
function dsTicketH(e){const my=(S.myRegs||[]).find(x=>x.ev===e.id&&x.status!=='annulée');if(!my)return '';const r=(e.regs||[]).find(x=>x.id===my.id)||{};const num=(String(S.churchCode||'EGL').slice(0,4).toUpperCase())+'-EVT-'+String(my.id).replace(/\W/g,'').slice(-6).toUpperCase();
 return `<div class="dstk-wrap"><div class="dstk-ok">✓</div><div class="dstk-h">${my.status==='inscrite'?'Vous êtes inscrit(e)':'Demande envoyée'}</div><div class="dstk-s">${my.status==='inscrite'?'Votre place est réservée. À bientôt !':'Vous recevrez la confirmation ici.'}</div>
 <div class="dstk"><div class="row2" style="justify-content:space-between"><span class="dsb" style="font-size:14px">BIGGER<i>·</i>MINISTRY</span><span class="small">Billet</span></div><div class="dstt2">${esc(e.name)}</div><div class="small">${esc(fmtL(e.date))}${e.lieu?' · '+esc(e.lieu):''}</div><div class="cut"></div>
 <div class="kv"><span>Participant</span><b>${esc(r.name||meFull())}</b></div><div class="kv"><span>Places</span><b>${+r.n||1}</b></div><div class="kv"><span>Participation</span><b>${e.prix?eur(e.prix*(+r.n||1)):'Gratuit'}</b></div>${e.prix?`<div class="kv"><span>${r.paid?'Réglé le':'Reste à régler'}</span><b>${r.paid?esc(fmtS(r.at||T())):eur(e.prix*(+r.n||1))}</b></div>`:''}<div class="kv"><span>Numéro</span><b>${esc(num)}</b></div>
 <div class="qrbox">${qrSvg('BM-'+e.id+'-'+my.id,4)}</div></div>
 <div class="row2 dstk-b"><button class="btn2" data-a="dsTkSave">Enregistrer</button><button data-a="close">Terminé</button></div></div>`}
A.dsTkSave=()=>{try{window.print()}catch(e){}};
{const f=modal0;modal0=function(){const M=ui.modal;if(M&&M.type==='dsTicket'){const e=(S.progs||[]).find(x=>x.id===M.id);document.getElementById('modal').innerHTML=`<div class="ov dstk-ov" data-a="ovClose"><div class="sheet dstk-sheet" role="dialog" aria-modal="true" aria-label="Mon billet">${e?dsTicketH(e):''}</div></div>`;return}
 if(M&&M.type==='dsJr'){document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet" role="dialog" aria-modal="true" aria-label="Ajouter un témoignage"><h2>Ajouter un témoignage</h2><label class="f" for="dsj_t">Titre (facultatif)</label><input id="dsj_t" placeholder="Jour 1 · L’arrivée"><label class="f" for="dsj_x">Ce que Dieu a fait</label><textarea id="dsj_x" rows="4" placeholder="Avec vos mots, simplement."></textarea><label class="f">Qui le voit ?</label><label class="row2"><input type="radio" name="dsj_a" value="part" checked> Les participants</label><label class="row2"><input type="radio" name="dsj_a" value="eglise"> Toute l’église (relu avant d’être partagé)</label><div class="row2" style="margin-top:12px"><button data-a="dsJrSave">Ajouter</button><button class="btn3" data-a="close">Annuler</button></div></div></div>`;return}
 f()}}

/* ===== Ma semaine (maquette écran 6) ===== */
function dsSlotRow(x){const act=x.src==='mis'?`data-a="misOpen" data-id="${x.id}"`:x.src==='rdv'?`data-a="openRdv" data-id="${x.id}"`:x.src==='ser'?`data-a="openSermon" data-id="${x.id}"`:x.src==='p'?`data-a="openPerson" data-id="${x.id}"`:x.src==='prog'?`data-a="evOpen" data-id="${x.id}"`:`data-a="calEv" data-id="${x.id}" data-k="${x.d}"`;
 const col=x.kind==='perso'&&/repos|famille|protég/i.test(x.title)?'r':['repet','mission','sermon'].includes(x.kind)?'g':'n';
 return `<button class="dsslot ${col}" ${act}><b>${esc(x.title)}</b><small>${x.time?esc(x.time)+' · ':''}${esc((KINDS[x.kind]||KINDS.perso)[0])}</small></button>`}
function dsMaSemaine(){const c=ui.cal;const t=T();const d=c.d;const ws=wkStart(d);const we=addD(ws,6);const L=calItems(ws,we);(S.progs||[]).forEach(e=>{if(e.date>=ws&&e.date<=we)L.push({d:e.date,time:e.time,title:e.name,kind:'evt',id:e.id,src:'prog'})});
 const N=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];const I=L.filter(x=>x.d===d).sort((a,b)=>String(a.time||'').localeCompare(String(b.time||'')));
 return `<div class="dsweek dsweek2">${[...Array(7)].map((_,i)=>{const dd=addD(ws,i);return `<button data-a="calSel" data-k="${dd}" class="${dd===d?'on':''}${dd===t?' td':''}" aria-label="${esc(fmtL(dd))}">${N[i]}<b>${+dd.slice(8)}</b>${L.some(x=>x.d===dd)?'<i></i>':'<i class="no"></i>'}</button>`}).join('')}</div>
 <div class="dsdayh">${esc(dayLbl(d)==="Aujourd'hui"?"Aujourd’hui":fmtL(d))}</div>
 <div class="dsslots">${I.map(dsSlotRow).join('')||'<div class="muted" style="padding:10px 2px">Rien de prévu. Un temps libre est aussi un don.</div>'}</div>
 <div class="dslinks"><button data-a="calStep" data-k="-1">‹ Semaine d’avant</button><button data-a="calMode" data-k="mois">Le mois</button><button data-a="calStep" data-k="1">Semaine d’après ›</button></div><button class="dsfab" data-a="calAdd" data-k="${d}" aria-label="Ajouter à mon planning le ${esc(fmtS(d))}">+</button>`}
{const f=vCal;vCal=function(){const c=ui.cal||(ui.cal={mode:'ma',d:T()});if(c.mode!=='ma'){const h=f();try{const sg=document.querySelector('#top .seg[aria-label="Échelle"]');if(sg&&!sg.querySelector('[data-k="ma"]'))sg.insertAdjacentHTML('afterbegin','<button data-a="calMode" data-k="ma">Ma semaine</button>')}catch(e){}return h}
 const h=f.call(this);/* garde l'en-tête d'origine (onglets Planning), remplace le contenu */
 try{const top=document.getElementById('top');const sg=top&&top.querySelector('.seg[aria-label="Échelle"]');if(sg){sg.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));if(!sg.querySelector('[data-k="ma"]'))sg.insertAdjacentHTML('afterbegin','<button data-a="calMode" data-k="ma" class="on">Ma semaine</button>')}
  const nav=top&&top.querySelector('.calnav b');if(nav)nav.textContent='Semaine du '+fmtS(wkStart(c.d))+' au '+fmtS(addD(wkStart(c.d),6));const h1=top&&top.querySelector('h1');if(h1)h1.textContent='Ma semaine';const kk=top&&top.querySelector('.sub');if(kk)kk.textContent=monLbl(c.d);if(sg)sg.classList.add('dshide');const cn=top&&top.querySelector('.calnav');if(cn)cn.classList.add('dshide');}catch(e){}
 return dsMaSemaine()}}

/* ===== Mon profil (maquette écran 9) : qui je suis, sans rien compter ===== */
function dsProfil(){const ph=(S.profile||{}).photo;const n=dsMe();const gen=/^(Un |Une |Le\/la |Le |La |Moi$)/.test(n);
 let H=[];try{H=hats()}catch(e){}let SV=[];try{SV=mySvc()}catch(e){}let C=[];try{C=cellsS().filter(cellIsIn)}catch(e){}
 const lv={resp:'Responsable',adj:'Adjoint(e)',equipe:'Équipier(ère)'};
 const av=ph?`<img src="${ph}" alt="">`:gen?'<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2"/></svg>':esc(dsInitials(n));
 return `<div class="dspwrap"><div class="dsprof"><button class="dsav dsavl" data-a="dsMoi" aria-label="Changer ma photo">${av}</button><div><div class="nm">${esc(n)}</div><div class="small">${esc(S.profile.eglise||'')}</div></div></div>
 ${H.length?`<div class="dshats">${H.map(h=>`<span>${esc(h.t)}</span>`).join('')}</div>`:''}
 <div class="dssec"><b>Où je sers</b><button class="dslk" data-a="hats">Mes espaces →</button></div>
 ${SV.length?`<div class="dsgrid">${SV.map(x=>`<button class="dsev" data-a="mdept" data-k="${esc(x.k)}"><span class="dsimg ${dsGrad(x.k)}" style="height:74px"></span><span class="m"><b>${esc(deptLbl(x.k))}</b>${lv[x.l]||''}</span></button>`).join('')}</div>`:H.length>1||ui.role==='pasteur'?'<div class="muted" style="padding:4px 2px">Vos responsabilités sont dans Mes espaces.</div>':`<button class="dsempty" data-a="hats"><b>Servir</b>Demander une place dans un service.</button>`}
 <div class="dssec"><b>Mes groupes</b><button class="dslk" data-a="menuGo" data-k="cells">Tout →</button></div>
 ${C.length?C.map(c=>`<button class="dsrow" data-a="cellOpen" data-id="${c.id}"><span class="dsimg ${dsGrad(c.id)}"></span><span><b>${esc(c.name)}</b><small>Responsable : ${esc(c.resp||'')}</small></span></button>`).join(''):`<button class="dsrow" data-a="menuGo" data-k="cells"><span class="dsimg sea"></span><span><b>Trouver une cellule</b><small>Prier et grandir près de chez soi</small></span></button>`}
 <div class="dssec"><b>Mon compte</b></div>
 <button class="dsrow" data-a="dsBarre"><span class="dsimg green"></span><span><b>Ma barre du bas</b><small>Mes raccourcis, de 4 à 6</small></span></button><button class="dsrow" data-a="dsMoi"><span class="dsimg hall"></span><span><b>Ma photo et mon affichage</b><small>Taille du texte, apparence, nuit</small></span></button>
 ${typeof vMoi==='function'?`<button class="dsrow" data-a="dsMoiAll"><span class="dsimg night"></span><span><b>Réglages et raccourcis</b><small>Compte, sauvegarde, aide</small></span></button>`:''}</div>`}
A.dsProfil=()=>{ui.view={type:'dsProfil'};render();scrollTo(0,0)};
A.dsMoiAll=()=>{ui.view=null;ui.tab='moi';if(!simpleRole()){ui.modal={type:'dsMoi'};render();modal();return}render();scrollTo(0,0)};
{const f=render0;render0=function(){if(ui.view?.type==='dsProfil'){tabs();header('Mon profil','');document.getElementById('main').innerHTML=dsProfil();modal();try{hydrate()}catch(e){}return}f()}}

/* ===== Ma barre (maquette écran 7) : 4 à 6 entrées, Accueil et Plus fixes ===== */
ICON.evts='<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>';
ICON.priere='<path d="M12 3c-1 3-4 6-4 10v6h8v-6c0-4-3-7-4-10z"/>';
{const fP=barPool;barPool=function(){const P=fP();[{k:'evts',l:'Événements',a:'prog',fam:['prog','ev']},{k:'priere',l:'Prière',a:'alerts',fam:['alerts']}].forEach(x=>{if(!P.some(y=>y.k===x.k))P.push(x)});return P}}
{const fI=barItems;barItems=function(){const b=S.profile.bar||{};if(b.m!=='perso')return fI();const P=barPool();let L=(b.L||[]).filter((k,i,a)=>a.indexOf(k)===i&&P.some(x=>x.k===k)&&k!=='jour'&&k!=='plus').slice(0,4);return ['jour',...L,'plus'].map(k=>P.find(x=>x.k===k)).filter(Boolean)}}
ICON.agenda='<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>';
{const fT=tabs;tabs=function(){fT();try{const T=document.getElementById('tabs');const ev=T.querySelector('[data-k="evts"]');const cur=ui.view&&ui.view.type;if(ev){const o=['prog','ev'].includes(cur);ev.classList.toggle('on',o);if(o)T.querySelectorAll('.on').forEach(b=>{if(b!==ev)b.classList.remove('on')})}const pr=T.querySelector('[data-k="priere"]');if(pr&&cur==='alerts'){T.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));pr.classList.add('on')}}catch(e){}}}
function dsBarL(){const b=S.profile.bar||{};if(b.m==='perso')return (b.L||[]).filter(k=>k!=='jour'&&k!=='plus');return barItems().map(x=>x.k).filter(k=>k!=='jour'&&k!=='plus')}
function dsBarre(){const P=barPool();const L=dsBarL();const cur=['jour',...L,'plus'].map(k=>P.find(x=>x.k===k)).filter(Boolean);
 const ic=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]||ICON.jour}</svg>`;
 const avail=P.filter(x=>!['jour','plus'].includes(x.k)&&!L.includes(x.k)&&x.k!==barLock());
 return `<div class="dspwrap"><div class="dsital" style="margin-top:-6px">Gardez à portée de main ce qui vous sert le plus.</div>
 <div class="dscap">Aperçu · ${cur.length} sur 6</div>
 <div class="dsdock">${cur.map(x=>`<div class="${['jour','plus'].includes(x.k)?'lock':''}"><span class="b">${ic(x.k)}</span>${esc(x.l)}${['jour','plus'].includes(x.k)?'':`<button class="rm" data-a="dsBarRm" data-k="${x.k}" aria-label="Retirer ${esc(x.l)}">−</button>`}</div>`).join('')}</div>
 <div class="small" style="margin:8px 2px 0">Accueil et Plus restent fixes. Touchez − pour retirer, + pour ajouter.${L.length>1?' Les flèches changent l’ordre.':''}</div>
 ${L.length>1?`<div class="dschips" style="margin-top:10px">${L.map((k,i)=>i?`<button data-a="dsBarUp" data-k="${k}">↑ ${esc((P.find(x=>x.k===k)||{}).l||k)}</button>`:'').join('')}</div>`:''}
 <div class="dscap" style="margin-top:18px">Ajouter</div>
 ${avail.map(x=>`<button class="dsopt" data-a="dsBarAdd" data-k="${x.k}"><span class="b">${ic(x.k)}</span><span class="grow">${esc(x.l)}</span><span class="add">+</span></button>`).join('')}
 <button class="dsmorebtn" data-a="dsBarReset" style="margin-top:18px">Revenir à la barre de départ <span></span></button></div>`}
function dsBarSet(L){const b=S.profile.bar=S.profile.bar||{};b.m='perso';b.L=['jour',...L.slice(0,4),'plus'];save();render()}
A.dsBarre=()=>{ui.view={type:'dsBarre'};render();scrollTo(0,0)};
A.dsBarAdd=el=>{const L=dsBarL();if(L.length>=4){toast('6 entrées au plus : retirez-en une d’abord');return}dsBarSet([...L,el.dataset.k])};
A.dsBarRm=el=>{const L=dsBarL().filter(k=>k!==el.dataset.k);if(L.length<2){toast('Gardez au moins 4 entrées');return}dsBarSet(L)};
A.dsBarUp=el=>{const L=dsBarL();const i=L.indexOf(el.dataset.k);if(i>0){[L[i-1],L[i]]=[L[i],L[i-1]];dsBarSet(L)}};
A.dsBarReset=()=>{S.profile.bar={m:'cinq'};save();render();toast('Barre de départ')};
{const f=render0;render0=function(){if(ui.view?.type==='dsBarre'){tabs();header('Ma barre','');document.getElementById('main').innerHTML=dsBarre();modal();return}f()}}
barSeg=function(){return `<label class="f">Ma barre du bas</label><button class="dsrow" data-a="dsBarre"><span class="dsimg green"></span><span><b>Choisir mes raccourcis</b><small>De 4 à 6 entrées, Accueil et Plus fixes</small></span></button>`};
document.addEventListener('click',e=>{const sm=e.target.closest('#main section.card>h2+.small');if(sm&&!e.target.closest('a,button,input'))sm.classList.toggle('dsopen')});
/* ===== Communauté à trois fils (maquette 23 déc.) : Mon église · Réseau · BIGGER ===== */
const CPI={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',pray:'<path d="M12 21V11"/><path d="M12 11c0-4 1.5-7 3-8 .6 3 .5 6-1 8"/><path d="M12 11c0-4-1.5-7-3-8-.6 3-.5 6 1 8"/><path d="M7 21h10"/>',heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',cam:'<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M9 7l1.5-3h3L15 7"/>',hand:'<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5"/><path d="M10 11V4.5a1.5 1.5 0 0 1 3 0V11"/><path d="M13 11V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M16 12V8.5a1.5 1.5 0 0 1 3 0V14c0 4-2.7 7-6.5 7S6 18.5 5 16l-1.5-3.5a1.4 1.4 0 0 1 2.5-1.2L7 13"/>',msg:'<path d="M4 5h16v11H9l-5 4z"/>',check:'<path d="M5 12.5l4.5 4.5L19 7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',relay:'<path d="M4 9h12l-3-3M20 15H8l3 3"/>',star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',mega:'<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M17 9a4 4 0 0 1 0 6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'};
const cpi=(k,s=16)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${CPI[k]||''}</svg>`;
const CPT={dieu:['Ce que Dieu a fait','sun','Un miracle, une prière exaucée'],vis:['Ce que je vis','pen','Un chemin, une épreuve traversée'],prie:['Prions pour','pray','Un sujet de prière'],merci:['Merci','heart','Remercier une équipe, un frère, une sœur'],moment:['Un moment de l’église','cam','Une photo d’un culte, d’une sortie'],aide:['Entraide','hand','Je cherche ou je propose']};
const CPSUB={dieu:['Guérison','Prière exaucée','Délivrance','Provision','Salut','Famille restaurée'],aide:['Je cherche','Je propose']};
const CPMODE={ouvert:['Ouvert','Chacun publie, les veilleurs peuvent masquer après coup.'],relu:['Relu avant','Un veilleur lit chaque publication avant qu’elle paraisse.'],ministres:['Réservé aux ministres','Les fidèles réagissent et envoient des alertes prière.']};
function cpMode(){return (S.cpCfg&&S.cpCfg.mode)||'ouvert'}
function cpCanVeille(){return ui.role==='pasteur'||isAdm()}
function cpCanPost(){return !isMem()||cpMode()!=='ministres'}
function cpSeed(){if(S.cposts)return;const t=T();
 S.cposts=[{id:'cp1',t:'dieu',sub:'Guérison',by:'Sœur Ruth',at:t+' 08:40',txt:'Il y a un mois, vous avez prié pour mes examens. Les derniers résultats sont revenus : plus rien. Je veux juste dire merci au Seigneur, et merci à vous d’avoir porté ce combat avec moi.',ok:true,mine:{},words:[]},
 {id:'cp2',t:'prie',by:'Frère Daniel',at:addD(t,-1)+' 19:10',txt:'Priez pour mon entretien d’embauche de mardi, j’en ai vraiment besoin.',ans:{txt:'J’ai signé mon contrat ce matin.',at:t+' 07:55'},ok:true,mine:{},words:[{by:'Maman Odile',text:'Gloire à Dieu, félicitations !',at:t+' 08:10'}]},
 {id:'cp3',t:'moment',by:'Équipe jeunesse',at:addD(t,-3)+' 16:30',txt:'Sortie au bord du lac après le culte. Merci à tous les parents !',img:'dawn',ok:true,mine:{},words:[]},
 {id:'cp4',t:'aide',sub:'Je propose',by:'Sœur Anne',at:addD(t,-4)+' 12:00',txt:'Un trajet le dimanche depuis Lomme, trois places libres.',ok:true,mine:{},words:[]},
 {id:'cp5',t:'merci',by:'Frère Paul',at:addD(t,-5)+' 21:00',txt:'Merci à l’équipe d’accueil pour la soirée de Noël des enfants. Tout était prêt, chaque famille s’est sentie attendue.',ok:true,mine:{},words:[]}]}
function cpNet(){const t=T();return [
 {id:'rn1',kind:'mot',by:'Pasteur Thierry',ch:'Église de Lille (exemple)',at:t+' 07:30',verse:'« Ne vous lassez pas de faire le bien ; car nous moissonnerons au temps convenable. »',ref:'Galates 6.9',txt:'Un mot pour toutes nos églises avant la fin de l’année.'},
 {id:'rn2',kind:'relay',relay:'Église de Bruxelles (exemple)',t:'dieu',sub:'Famille restaurée',by:'Frère Jonathan',at:addD(t,-3)+' 20:00',txt:'Après deux ans sans nous parler, mon père est venu au culte de Noël. Nous avons prié ensemble pour la première fois.'},
 {id:'rn3',kind:'annonce',by:'Le réseau',at:addD(t,-4)+' 10:00',title:'Convention des églises · 14 et 15 février',txt:'Toutes les églises du réseau, à Bruxelles. On s’inscrit dans Événements.'}]}
function cpBig(){const t=T();return [
 {id:'bg1',kind:'mot',at:t+' 06:00',big:'Joyeux Noël à toutes les églises qui vivent avec BIGGER.',txt:'Cette semaine, pensez à vous reposer aussi. Le berger a besoin de repos.'},
 {id:'bg2',kind:'aide',at:addD(t,-1)+' 09:00',ch:'Église de Kinshasa (exemple)',txt:'Reconstruire le toit de la salle de culte après les pluies de novembre.',steps:[['Charpente','versée, photos reçues',1],['Tôles','versée quand l’étape 1 est prouvée',0]]},
 {id:'bg3',kind:'temoin',at:addD(t,-2)+' 18:00',t:'dieu',sub:'Salut',by:'Sœur Grâce',ch:'Église d’Abidjan (exemple)',txt:'Ma voisine est venue chercher un trajet pour le culte. Dimanche, elle s’est donnée au Seigneur.'},
 {id:'bg4',kind:'nouv',at:addD(t,-6)+' 10:00',big:'Nouveau : Communauté a trois fils.',txt:'Mon église, Réseau et BIGGER. Dans Mon église, chacun peut partager ce que Dieu a fait, selon le choix de son église.'}]}
function cpAv(n,c=''){const i=String(n||'?').replace(/^(Sœur|Frère|Pasteur|Maman|Papa|Apôtre|Prophète|Équipe|Le|La)\s+/i,'').split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();return `<span class="cpav ${c}" aria-hidden="true">${esc(i||'?')}</span>`}
function cpTag(t,sub){const T0=CPT[t];if(!T0)return '';return `<span class="cptag ${t}">${cpi(T0[1],13)}${esc(T0[0])}</span>`}
function cpMine(x){x.mine=x.mine||{};return x.mine}
function cpPost(x){const hz=modOf(x.id);if(hz)return `<article class="cpp cphid"><div class="small"><b>Publication masquée par la veille</b> · ${esc(hz.why||'')}</div>${cpCanVeille()?`<button class="mini btn3" data-a="modUndo" data-id="${x.id}">Rétablir</button>`:''}</article>`;
 const m=cpMine(x);const me=x.by===meFull()||x.by===myName();const w=x.words||[];const ow=ui.open['cpw'+x.id];
 const acts=[];
 if(x.t==='prie'&&!x.ans)acts.push(`<button class="cpa ${m.pray?'on':''}" data-a="cpReact" data-k="pray" data-id="${x.id}">${cpi('pray')}${m.pray?'Je prie ✓':'Je prie'}</button>`);
 else acts.push(`<button class="cpa ${m.amen?'on':''}" data-a="cpReact" data-k="amen" data-id="${x.id}">${cpi('heart')}${m.amen?'Amen ✓':'Amen'}</button>`);
 if(x.t==='dieu'||x.ans)acts.push(`<button class="cpa ${m.glo?'on':''}" data-a="cpReact" data-k="glo" data-id="${x.id}">${cpi('sun')}${m.glo?'Gloire à Dieu ✓':'Gloire à Dieu'}</button>`);
 if(x.t==='aide'&&!me)acts.push(`<button class="cpa" data-a="cpWord" data-id="${x.id}" data-k="priv">${cpi('msg')}${x.sub==='Je cherche'?'Je peux aider':'Je suis intéressé(e)'}</button>`);
 else acts.push(`<button class="cpa" data-a="cpWord" data-id="${x.id}">${cpi('pen')}Écrire un mot</button>`);
 const tools=[];if(me&&x.t==='prie'&&!x.ans)tools.push(`<button class="mini btn2" data-a="cpAns" data-id="${x.id}">Dieu a répondu</button>`);
 if(cpCanVeille()&&!me&&x.ok!==false)tools.push(`<button class="mini btn3" data-a="cpHide" data-id="${x.id}">Masquer</button>`);
 if(x.ok===false&&cpCanVeille())tools.push(`<button class="mini" data-a="cpOk" data-id="${x.id}">Publier</button><button class="mini btn3" data-a="cpHide" data-id="${x.id}">Ne pas publier</button>`);
 return `<article class="cpp ${x.t==='dieu'||x.ans?'gold':''}">
 ${x.ok===false?`<div class="cpwait">${cpi('lock',14)} En attente de relecture${me?' : seuls toi et les veilleurs la voient.':''}</div>`:''}
 <div class="cpwho">${cpAv(x.by,x.t==='dieu'?'g':'')}<div class="grow"><b>${esc(x.by)}</b><small>${esc(fmtAt(x.at))}</small></div>${cpTag(x.ans?'dieu':x.t)}</div>
 ${x.sub?`<div><span class="cpsub">${esc(x.sub)}</span></div>`:''}
 ${x.ans?`<div class="cpans">${cpi('check',16)}<span>Dieu a répondu : ${esc(x.ans.txt)}</span></div>`:''}
 ${x.img?`<div class="cpimg dsimg ${dsGrad(x.img)}"></div>`:''}
 <p class="cptx ${x.ans?'old':''}">${esc(x.txt)}</p>
 ${x.sub==='Guérison'?`<div class="cpmed">${cpi('info',15)}<span>Ce témoignage raconte ce que Dieu a fait. Ce n’est pas un conseil médical.</span></div>`:''}
 ${x.ans&&me?`<div class="small">Ceux qui ont prié pour toi ont été prévenus.</div>`:x.ans?`<div class="small">Ceux qui ont prié ont été prévenus.</div>`:''}
 <div class="cpacts">${acts.join('')}</div>
 ${w.length?`<div class="cpwords">${(ow?w:w.slice(-2)).map(v=>`<div><b>${esc(v.by)}</b> ${esc(v.text)}</div>`).join('')}${w.length>2?`<button class="more" data-a="fold" data-k="cpw${x.id}">${ow?'Réduire':'Voir les '+w.length+' mots'}</button>`:''}</div>`:''}
 ${tools.length?`<div class="row2">${tools.join('')}</div>`:''}</article>`}
function cpNews(x){const hz=modOf(x.id);if(hz)return newsItem(x);const m=x.mine||{};
 return `<article class="cpp"><div class="cpwho">${cpAv(x.by,'n')}<div class="grow"><b>${esc(x.by)}</b><small>${esc(fmtAt(x.at))}${x.accord?' · avec l’accord de la famille':''}</small></div><span class="cptag ann">${cpi('mega',13)}${esc(x.type||'Annonce')}</span></div>
 <p class="cptx">${esc(x.text)}</p>
 <div class="cpacts"><button class="cpa ${m.pray?'on':''}" data-a="newsPray" data-id="${x.id}">${cpi('pray')}${m.pray?'Je prie ✓':'Je prie'}</button>${x.ev?`<button class="cpa ${m.pres?'on':''}" data-a="newsPres" data-id="${x.id}">${m.pres?'Je serai là ✓':'Je serai là'}</button>`:''}<button class="cpa" data-a="newsWord" data-id="${x.id}">${cpi('pen')}Écrire un mot</button>${x.fund?`<button class="cpa" data-a="give" data-k="${esc(x.fund)}">Faire un don</button>`:''}</div>
 ${(x.words||[]).length?`<div class="cpwords">${x.words.slice(-2).map(v=>`<div><b>${esc(v.by)}</b> ${esc(v.text)}</div>`).join('')}</div>`:''}</article>`}
function cpTabs(on){return `<div class="cptabs" role="tablist" aria-label="Fils de Communauté">${[['e','Mon église'],['r','Réseau'],['b','BIGGER']].map(([k,l])=>`<button role="tab" aria-selected="${k===on}" class="${k===on?'on':''}" data-a="cpTab" data-k="${k}">${l}</button>`).join('')}</div>`}
function cpChurch(){cpSeed();const f=ui.cpf||'all';const me=meFull();
 const P=S.cposts.filter(x=>x.ok!==false||cpCanVeille()||x.by===me||x.by===myName()).map(x=>({k:'p',at:x.at,x}));
 const N=(S.news||[]).filter(n=>seesAud(n.aud)&&n.aud!=='reseau').map(x=>({k:'n',at:x.at,x}));
 let L=[...P,...N].sort((a,b)=>String(b.at).localeCompare(String(a.at)));
 if(f!=='all')L=L.filter(o=>o.k==='p'&&(o.x.t===f||(f==='dieu'&&o.x.ans)));
 const n=ui.open.cpall?L.length:8;
 const comp=cpCanPost()?`<div class="cpcomp">${cpAv(me||myName())}<button class="grow" data-a="cpNew">Partager avec mon église…</button><button class="cpcam" data-a="cpNew" data-k="moment" aria-label="Partager une photo d’un moment">${cpi('cam',18)}</button></div>`:`<div class="cpnote">${cpi('info',15)}<span>Dans notre église, seuls les ministres publient ici. Tu peux réagir, écrire un mot et envoyer une alerte prière.</span></div>`;
 const ann=annPub();
 const tools=[`<button class="chip2" data-a="cpOpen">Page de l’église</button>`,ann.length?`<button class="chip2" data-a="fold" data-k="cpann">Annonces de l’église · ${ann.length}</button>`:'',canPostNews()?`<button class="chip2" data-a="newsNew">Annoncer à l’église</button>`:'',!isMem()&&!canPostNews()?`<button class="chip2" data-a="annPropM">Proposer une annonce</button>`:'',!isMem()?`<button class="chip2" data-a="pollNew">Lancer un sondage</button>`:'',cpCanVeille()?`<button class="chip2" data-a="cpCfg">${cpi('gear',14)}Qui publie : ${CPMODE[cpMode()][0]}</button>`:''].join('');
 const pend=cpCanVeille()?S.cposts.filter(x=>x.ok===false).length:0;
 return `${comp}<div class="cptools">${tools}</div>
 ${ui.open.cpann&&ann.length?`<section class="cpp"><b>Annonces de l’église</b>${ann.map(a=>`<div class="rrow"><span class="grow"><b>${esc(a.day||'')}</b> ${esc(a.text)}</span></div>`).join('')}</section>`:''}
 ${pend?`<div class="cpwait">${cpi('lock',14)} ${pend} publication${pend>1?'s':''} à relire, plus bas dans le fil.</div>`:''}
 <div class="cpchips" role="group" aria-label="Trier le fil">${[['all','Tout'],...Object.entries(CPT).map(([k,v])=>[k,v[0]])].map(([k,l])=>`<button class="${f===k?'on':''}" aria-pressed="${f===k}" data-a="cpF" data-k="${k}">${k!=='all'?cpi(CPT[k][1],14):''}${esc(l)}</button>`).join('')}</div>
 <div class="cplist">${L.slice(0,n).map(o=>o.k==='p'?cpPost(o.x):cpNews(o.x)).join('')||'<div class="cpempty">Rien ici pour le moment.</div>'}</div>
 ${L.length>8?`<button class="more" data-a="fold" data-k="cpall">${ui.open.cpall?'Réduire':'Voir plus ('+(L.length-8)+')'}</button>`:''}${pollsHtml()}${shareCard()}`}
function cpReseau(){const net=(S.news||[]).filter(n=>n.aud==='reseau').map(x=>({k:'n',at:x.at,x}));const L=[...cpNet().map(x=>({k:'r',at:x.at,x})),...net].sort((a,b)=>String(b.at).localeCompare(String(a.at)));
 const it=o=>{if(o.k==='n')return cpNews(o.x);const x=o.x;const m=(S.cpR=S.cpR||{})[x.id]||{};
  if(x.kind==='mot')return `<article class="cpp"><div class="cpwho">${cpAv(x.by,'n')}<div class="grow"><b>${esc(x.by)}</b> <small style="display:inline">· ${esc(x.ch)}</small><small>${esc(fmtAt(x.at))}</small></div></div><p class="cpverse">${esc(x.verse)}</p><div class="small">${esc(x.ref)} · ${esc(x.txt)}</div><div class="cpacts"><button class="cpa ${m.amen?'on':''}" data-a="cpRR" data-k="amen" data-id="${x.id}">${cpi('heart')}${m.amen?'Amen ✓':'Amen'}</button></div></article>`;
  if(x.kind==='relay')return `<article class="cpp gold"><div class="cprel">${cpi('relay',14)}Relayé par ${esc(x.relay)}</div><div class="cpwho">${cpAv(x.by,'g')}<div class="grow"><b>${esc(x.by)}</b><small>${esc(fmtAt(x.at))}</small></div>${cpTag(x.t)}</div><div><span class="cpsub">${esc(x.sub)}</span></div><p class="cptx">${esc(x.txt)}</p><div class="cpacts"><button class="cpa ${m.amen?'on':''}" data-a="cpRR" data-k="amen" data-id="${x.id}">${cpi('heart')}${m.amen?'Amen ✓':'Amen'}</button><button class="cpa ${m.glo?'on':''}" data-a="cpRR" data-k="glo" data-id="${x.id}">${cpi('sun')}${m.glo?'Gloire à Dieu ✓':'Gloire à Dieu'}</button></div></article>`;
  return `<article class="cpp cpann"><div class="cpimg dsimg ${dsGrad('night')}"></div><div class="dsk">Annonce du réseau</div><h3 class="cph">${esc(x.title)}</h3><div class="small">${esc(x.txt)}</div><button class="dslk" data-a="prog">Voir les événements →</button></article>`};
 return `<div class="cpnote">${cpi('info',15)}<span>Ici publient les églises et les ministres du réseau. Ton église peut relayer ton témoignage, avec ton accord.</span></div><div class="cplist">${L.map(it).join('')}</div>`}
function cpBigger(){const it=x=>{const m=(S.cpR=S.cpR||{})[x.id]||{};const amen=`<button class="cpa ${m.amen?'on':''}" data-a="cpRR" data-k="amen" data-id="${x.id}">${cpi('heart')}${m.amen?'Amen ✓':'Amen'}</button>`;
  const hd=(sub)=>`<div class="cpwho"><span class="cpav big" aria-hidden="true">${cpi('star',18)}</span><div class="grow"><b>BIGGER</b><small>${sub?esc(sub)+' · ':''}${esc(fmtAt(x.at))}</small></div></div>`;
  if(x.kind==='mot'||x.kind==='nouv')return `<article class="cpp cpbig">${hd(x.kind==='nouv'?'Nouveauté':'')}<p class="cpverse" style="font-style:normal">${esc(x.big)}</p><p class="cptx old">${esc(x.txt)}</p><div class="cpacts">${amen}</div></article>`;
  if(x.kind==='aide')return `<article class="cpp cpbig"><div class="cpwho"><span class="cpav ai" aria-hidden="true">${cpi('hand',18)}</span><div class="grow"><b>Entraide · ${esc(x.ch)}</b><small>identité et projet vérifiés par BIGGER</small></div></div><p class="cptx">${esc(x.txt)}</p>${x.steps.map((s,i)=>`<div class="cpstep ${s[2]?'ok':''}">${cpi(s[2]?'check':'lock',15)}<span>Étape ${i+1} · ${esc(s[0])} : ${esc(s[1])}</span></div>`).join('')}<div class="cpacts"><button class="cpa dark" data-a="give" data-k="${esc('Entraide · '+x.ch)}">Aider ce projet</button><button class="cpa ${m.pray?'on':''}" data-a="cpRR" data-k="pray" data-id="${x.id}">${cpi('pray')}${m.pray?'Je prie ✓':'Je prie'}</button></div></article>`;
  return `<article class="cpp cpbig gold"><div class="cprel">${cpi('star',14)}Témoignage choisi, avec l’accord de l’auteur et de son église</div><div class="cpwho">${cpAv(x.by,'g')}<div class="grow"><b>${esc(x.by)}</b><small>${esc(x.ch)}</small></div>${cpTag(x.t)}</div><div><span class="cpsub">${esc(x.sub)}</span></div><p class="cptx">${esc(x.txt)}</p><div class="cpacts"><button class="cpa ${m.glo?'on':''}" data-a="cpRR" data-k="glo" data-id="${x.id}">${cpi('sun')}${m.glo?'Gloire à Dieu ✓':'Gloire à Dieu'}</button></div></article>`};
 return `<div class="cpnote">${cpi('info',15)}<span>Ici publie BIGGER. Un témoignage n’y vient qu’avec l’accord de son auteur et de son église. Jamais de publicité.</span></div><div class="cplist">${cpBig().map(it).join('')}</div>`}
function cpAside(){return `<aside class="cpside"><section class="cpp"><h3 class="cph">Trois fils, trois cercles</h3><div><b>Mon église :</b> chacun partage, selon le choix de l’église.</div><div><b>Réseau :</b> les églises et les ministres. Un témoignage y arrive si l’église le relaie.</div><div><b>BIGGER :</b> BIGGER, l’entraide vérifiée, des témoignages choisis avec accord.</div><div class="small" style="border-top:1px solid var(--line,#E6DFD2);padding-top:8px">Pas de compteur de « j’aime » ni d’abonnés. Ordre chronologique, sans publicité. Rien ne sonne la nuit.</div></section>${cpCanVeille()?cpCfgBox():''}</aside>`}
function cpCfgBox(){return `<section class="cpp"><h3 class="cph">Qui publie dans notre fil ?</h3><div class="small">Réglage du ministre principal. BIGGER conseille, l’église décide.</div>${Object.entries(CPMODE).map(([k,v])=>`<button class="cpopt ${cpMode()===k?'on':''}" aria-pressed="${cpMode()===k}" data-a="cpMode" data-k="${k}"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')}</section>`}
vEglise=(function(f){return function(){feedMaybe();const tab=ui.cpt||'e';const sub=tab==='e'?S.profile.eglise:tab==='r'?((S.org&&S.org.nom)||'Mon réseau'):'Toutes les églises';
 header('Communauté',sub||'',`<button class="btn bell" data-a="cpHelp" aria-label="Aide sur Communauté">?</button>`,cpTabs(tab));
 const body=tab==='r'?cpReseau():tab==='b'?cpBigger():cpChurch();
 return `<div class="cpwrap"><div class="cpmain">${body}</div>${cpAside()}</div>`}})(vEglise);
A.cpTab=el=>{ui.cpt=el.dataset.k;render();scrollTo(0,0)};
A.cpF=el=>{ui.cpf=el.dataset.k;render()};
A.cpReact=el=>{const x=(S.cposts||[]).find(y=>y.id===el.dataset.id);if(!x)return;const m=cpMine(x);const k=el.dataset.k;m[k]=!m[k];save();render();if(m[k])toast(k==='pray'?'Merci de prier pour cela':k==='glo'?'Gloire à Dieu !':'Amen')};
A.cpRR=el=>{S.cpR=S.cpR||{};const o=S.cpR[el.dataset.id]=S.cpR[el.dataset.id]||{};o[el.dataset.k]=!o[el.dataset.k];save();render()};
A.cpNew=el=>{if(!cpCanPost())return toast('Dans votre église, seuls les ministres publient ici.');const k=el&&el.dataset&&el.dataset.k;ui.cpd={t:k||'dieu',sub:k?'':'Prière exaucée'};ui.modal={type:'cpNew'};modal()};
A.cpT=el=>{const v=(document.getElementById('cp_x')||{}).value;ui.cpd={t:el.dataset.k,sub:(CPSUB[el.dataset.k]||[])[0]||'',txt:v};modal()};
A.cpS=el=>{const v=(document.getElementById('cp_x')||{}).value;ui.cpd.sub=el.dataset.k;ui.cpd.txt=v;modal()};
A.cpSend=()=>{const v=((document.getElementById('cp_x')||{}).value||'').trim();if(v.length<3){toast('Écris quelques mots avant de partager.');return}cpSeed();const d=ui.cpd||{t:'dieu'};const ok=cpMode()!=='relu'||cpCanVeille();
 S.cposts.unshift({id:'cp'+Date.now(),t:d.t,sub:d.sub||'',by:meFull()||myName(),at:T()+' '+new Date().toTimeString().slice(0,5),txt:v,ok,mine:{},words:[]});ui.modal=null;ui.cpt='e';ui.cpf='all';save();render();toast(ok?'Partagé avec ton église':'Envoyé : un veilleur le relit avant qu’il paraisse')};
A.cpWord=el=>{ui.modal={type:'cpWord',id:el.dataset.id,priv:el.dataset.k==='priv'};modal()};
A.cpWordSave=()=>{const v=((document.getElementById('cpw_x')||{}).value||'').trim();if(!v)return;const M=ui.modal;const x=S.cposts.find(y=>y.id===M.id);if(!x)return;if(M.priv){ui.modal=null;save();render();toast('Ton message est parti chez '+x.by);return}x.words=x.words||[];x.words.push({by:meFull()||myName(),text:v,at:T()});ui.modal=null;save();render();toast('Ton mot est ajouté')};
A.cpAns=el=>{ui.modal={type:'cpAns',id:el.dataset.id};modal()};
A.cpAnsSave=()=>{const v=((document.getElementById('cpa_x')||{}).value||'').trim();if(!v)return;const x=S.cposts.find(y=>y.id===ui.modal.id);x.ans={txt:v,at:T()};ui.modal=null;save();render();toast('Gloire à Dieu ! Ceux qui ont prié sont prévenus.')};
A.cpHide=el=>{admSeed();S.modH[el.dataset.id]={why:'masqué par la veille des publications',by:myName(),at:Date.now()};const x=S.cposts.find(y=>y.id===el.dataset.id);if(x)x.ok=true;try{jlog('Veille des publications','Publication masquée')}catch(e){}save();render();toast('Publication masquée. Rien n’est effacé.')};
A.cpOk=el=>{const x=S.cposts.find(y=>y.id===el.dataset.id);if(x)x.ok=true;save();render();toast('Publiée dans le fil de l’église')};
A.cpCfg=()=>{ui.modal={type:'cpCfg'};modal()};
A.cpMode=el=>{S.cpCfg=S.cpCfg||{};S.cpCfg.mode=el.dataset.k;try{jlog('Communauté','Qui publie : '+CPMODE[el.dataset.k][0])}catch(e){}save();if(ui.modal&&ui.modal.type==='cpCfg')ui.modal=null;render();toast('Réglage enregistré : '+CPMODE[el.dataset.k][0])};
A.cpHelp=()=>{ui.modal={type:'cpHelp'};modal()};
{const f=modal0;modal0=function(){const M=ui.modal;const box=(lbl,h)=>{document.getElementById('modal').innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet cpsheet" role="dialog" aria-modal="true" aria-label="${lbl}">${h}</div></div>`};
 if(M&&M.type==='cpNew'){const d=ui.cpd||{t:'dieu'};const subs=CPSUB[d.t]||[];
  const info=cpMode()==='relu'&&!cpCanVeille()?'Visible par ton église après relecture par un veilleur.':'Visible par ton église. Les veilleurs peuvent masquer après coup.';
  box('Partager',`<h2 class="dsh2">Que veux-tu partager ?</h2><div class="cptypes">${Object.entries(CPT).map(([k,v])=>`<button class="${d.t===k?'on':''}" aria-pressed="${d.t===k}" data-a="cpT" data-k="${k}">${cpi(v[1],20)}<b>${v[0]}</b><small>${v[2]}</small></button>`).join('')}</div>
  ${subs.length?`<div class="cplbl">${d.t==='dieu'?'Ce que Dieu a fait, précisément':'Tu cherches ou tu proposes ?'}</div><div class="cpchips wrap">${subs.map(s=>`<button class="${d.sub===s?'on':''}" aria-pressed="${d.sub===s}" data-a="cpS" data-k="${esc(s)}">${esc(s)}</button>`).join('')}</div>`:''}
  <label class="cplbl" for="cp_x">${d.t==='prie'?'Ton sujet de prière':d.t==='merci'?'Ton merci':d.t==='aide'?'Ta demande ou ton offre':'Ton témoignage'}</label><textarea id="cp_x" rows="4" placeholder="Avec tes mots, simplement.">${esc(d.txt||'')}</textarea>
  ${d.sub==='Guérison'?`<div class="cpmed">${cpi('info',15)}<span>Sous ton témoignage, les lecteurs verront : « Ce n’est pas un conseil médical. »</span></div>`:''}
  <div class="cpmed">${cpi('info',15)}<span>${info} Ne nomme pas un enfant et ne montre pas son visage sans l’accord de ses parents.</span></div>
  <div class="row2" style="margin-top:12px"><button data-a="cpSend">Partager avec mon église</button><button class="btn3" data-a="close">Annuler</button></div>`);return}
 if(M&&M.type==='cpWord'){const x=(S.cposts||[]).find(y=>y.id===M.id)||{};box('Écrire',`<h2 class="dsh2">${M.priv?'Écrire à '+esc(x.by):'Écrire un mot'}</h2><div class="small">${M.priv?'Seul(e) '+esc(x.by)+' le lira.':'Ton mot sera visible sous la publication.'}</div><textarea id="cpw_x" rows="3" placeholder="${M.priv?'Bonjour, je peux…':'Que Dieu te bénisse…'}"></textarea><div class="row2" style="margin-top:12px"><button data-a="cpWordSave">Envoyer</button><button class="btn3" data-a="close">Annuler</button></div>`);return}
 if(M&&M.type==='cpAns'){box('Dieu a répondu',`<h2 class="dsh2">Dieu a répondu</h2><div class="small">Ta publication deviendra « Ce que Dieu a fait ». Ceux qui ont prié seront prévenus.</div><label class="cplbl" for="cpa_x">Ce qui s’est passé</label><textarea id="cpa_x" rows="3" placeholder="J’ai signé mon contrat ce matin."></textarea><div class="row2" style="margin-top:12px"><button data-a="cpAnsSave">Partager la réponse</button><button class="btn3" data-a="close">Annuler</button></div>`);return}
 if(M&&M.type==='cpCfg'){box('Qui publie',`${cpCfgBox()}<div class="row2" style="margin-top:10px"><button class="btn3" data-a="close">Fermer</button></div>`);return}
 if(M&&M.type==='cpHelp'){box('Aide Communauté',`<h2 class="dsh2">Communauté</h2><p><b>Mon église :</b> la vie de l’église. Chacun peut partager ce que Dieu a fait, un sujet de prière, un merci, un moment, une entraide, selon le choix de l’église.</p><p><b>Réseau :</b> les églises et les ministres du réseau. Ton église peut y relayer ton témoignage, avec ton accord.</p><p><b>BIGGER :</b> les nouvelles de BIGGER, l’entraide vérifiée et des témoignages choisis avec accord.</p><p class="small">Pas de compteur de « j’aime », pas d’abonnés, pas de publicité. Les veilleurs peuvent masquer une publication, jamais la réécrire.</p><div class="row2"><button data-a="close">Compris</button></div>`);return}
 f()}}
function dsEvPost(){const top=document.getElementById('top');if(!top)return;top.classList.toggle('dsevtop',ui.view?.type==='ev');const m=document.getElementById('main');const pg=m&&m.querySelector('.dsev-page');if(!pg)return;const b=pg.querySelector('.dsevb');const p=b&&b.querySelector('.poster,img[alt="Affiche"]');if(p&&pg.querySelector('.dsevh'))p.remove()}
setTimeout(()=>{try{render()}catch(e){}},0);
}
