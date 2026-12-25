/* ==========================================================================
   Nouveau design, suite (24 déc. 2026) : Accueil qui tient sur un écran,
   Mes espaces, Ma Maison, menu de la photo, Planning, volet « Ajouter ».
   ========================================================================== */
const N2=(s,z=22)=>`<svg aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const N2I={home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',send:'<path d="M20 4L3 11l7 3 3 7z"/>',dots:'<circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/>',up:'<path d="M12 19V6M6 11l6-6 6 6"/>',img:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 16l5-4 4 3 3-2 4 3"/>'};
const N2TOOL={'tab|bible':'<path d="M12 6c-2-1.6-5-2-8-1.6v14c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6v-14c-3-.4-6 0-8 1.6zM12 6v14"/>','tab|sermons':'<path d="M6 4h9l3 3v13H6zM9 11h6M9 15h6"/>','tab|carnet':'<circle cx="9" cy="9" r="3.2"/><circle cx="17" cy="10" r="2.6"/><path d="M3 20c.8-3.4 3.2-5 6-5s5.2 1.6 6 5"/>','tab|equipe':'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>','alerts|':'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>','cells|':'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><circle cx="12" cy="14" r="2"/>','prog|':'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>','cal|':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>','search|':'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>','treso|':'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>','evg|':'<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a3 3 0 0 1 0 6"/>','settings|':'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>','disc|':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>','cpOpen|':'<path d="M12 3v4M10 5h4M5 21V11l7-4 7 4v10M10 21v-5h4v5"/>','planning|':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 11h3M8 15h3M14 11h3M14 15h3"/>'};
const dsPic=(g,img,inner,cls='',attr='')=>`<${attr?'button '+attr:'div'} class="n2pic dsimg ${g} ${cls}">${img?`<img src="${img}" alt="">`:''}${DSHILLS}<span class="dsov"></span>${inner}</${attr?'button':'div'}>`;
const dsH=(t,l,a)=>`<div class="dssec"><b>${t}</b>${l?`<button class="dslk" ${a}>${l} →</button>`:''}</div>`;
const dsRow=(d,t,s,a='',x='')=>`<${a?'button '+a:'div'} class="dsday n2row"><span class="dd">${d.length===10?`${esc(pd(d).toLocaleDateString('fr-FR',{month:'short'}).replace('.',''))}<b>${+d.slice(8)}</b>`:`<b>${esc(d)}</b>`}</span><span class="tx"><b>${esc(t)}</b><span>${esc(s)}</span></span>${x}</${a?'button':'div'}>`;
function dsTitle(k,t,it){header(t,k||'');const top=document.getElementById('top');const h=top.querySelector('h1');if(it&&h)h.insertAdjacentHTML('afterend',`<div class="dsvz">${esc(it)}</div>`);return top}
const hm=x=>String(x||'').replace(/^0?(\d+):00$/,'$1\u00a0h').replace(/^0?(\d+):(\d\d)$/,'$1\u00a0h\u00a0$2');

/* ---------- Ce qui est privé sur ce téléphone (Maison, photos des espaces) ----------
   Rangé à part de S : rien de la Maison ne part dans la synchronisation de l'église. */
const MZB='bm-prive-'+(WHOK||'libre');let MZ0=null,MZ1='';
/* Sur un téléphone partagé, chaque compte a sa propre Maison */
function mzKey(){let u='';if(ME&&ME.real)try{u=myUid()||''}catch(e){}const k=MZB+(u?'-'+u:'');if(k!==MZ1){if(u&&!localStorage.getItem(k)&&localStorage.getItem(MZB)){localStorage.setItem(k,localStorage.getItem(MZB));localStorage.removeItem(MZB)}MZ1=k;MZ0=null}return k}
function mz(){const MZK=mzKey();if(MZ0)return MZ0;try{MZ0=JSON.parse(localStorage.getItem(MZK)||'null')}catch(e){}if(!MZ0){MZ0={img:{}};if(!(ME&&ME.real)&&isMem()&&WHOK!=='brebis')MZ0.m=mzSeed()}MZ0.img=MZ0.img||{};return MZ0}
function mzSave(){try{const d=mz();localStorage.setItem(mzKey(),JSON.stringify(d));return true}catch(e){toast('Plus de place sur ce téléphone pour cette photo');return false}}
function mzSeed(){const t=T();const sat=addD(t,((6-pd(t).getDay()+7)%7)||7);return {nom:'Famille Kabongo',g:'night',ex:1,
 who:[{id:'d',n:'Daniel',a:16,g:'green'},{id:'g',n:'Grâce',a:12,g:'sea'}],
 msg:[{id:'m1',by:'Grâce',h:'16 h 02',t:'Tu viens me chercher ?'},{id:'m2',me:1,h:'16 h 04',t:'J’arrive à 16 h 30, ma chérie.'},{id:'m3',by:'Daniel',h:'18 h 41',t:'Je suis bien arrivé à la répétition.',ok:1},{id:'m4',me:1,h:'18 h 43',t:'Merci mon fils. Je prie pour toi ce soir.'},{id:'m5',mo:'mo1'}],
 mom:[{id:'mo1',d:t,h:'21:00',t:'Prière en famille',s:'Psaume 121'},{id:'mo2',d:addD(t,2),h:'',t:'Repos en famille',s:'toute la journée'}],
 sig:[{id:'s1',who:'Grâce',t:'Sortie au jardin des plantes',d:sat,s:'10 h – 16 h · école du dimanche'}],seen:0}}
const mzM=()=>mz().m||null;
const mzSig=()=>((mzM()||{}).sig||[]).filter(x=>!x.r&&x.d>=T());
const mzNew=()=>{const m=mzM();return !!m&&(mzSig().length>0||!m.seen&&(m.msg||[]).some(x=>x.by))};
const mzMom=()=>((mzM()||{}).mom||[]).filter(x=>x.d>=T()).sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h));
{const f=A.reset;if(f)A.reset=function(){f.apply(this,arguments);const p=pending;if(p)pending=()=>{try{localStorage.removeItem(mzKey())}catch(e){}MZ0=null;return p()}}}
/* Les moments de la famille sont dans mon agenda ; ils n'en sortent pas */
function dsAgenda(a,b){let L=[];try{L=calItems(a,b)}catch(e){}(S.progs||[]).forEach(e=>{if(e.st!=='prop'&&e.date>=a&&e.date<=b)L.push({d:e.date,time:e.time,title:e.name,kind:'evt',id:e.id,src:'prog'})});((mzM()||{}).mom||[]).forEach(x=>{if(x.d>=a&&x.d<=b)L.push({d:x.d,time:x.h,title:x.t,kind:'mz',id:x.id,src:'mz'})});return L.sort((x,y)=>(x.d+(x.time||'')).localeCompare(y.d+(y.time||'')))}
function dsAct(x){return x.src==='mz'?'data-a="mzOpen"':x.src==='mis'?`data-a="misOpen" data-id="${x.id}"`:x.src==='rdv'?`data-a="openRdv" data-id="${x.id}"`:x.src==='ser'?`data-a="openSermon" data-id="${x.id}"`:x.src==='p'?`data-a="openPerson" data-id="${x.id}"`:x.src==='prog'?`data-a="evOpen" data-id="${x.id}"`:x.src==='evg'?'data-a="evg"':`data-a="calEv" data-id="${x.id}" data-k="${x.d}"`}

/* ---------- Mes espaces : un lieu né d'une appartenance ---------- */
const ESPG={maison:'night',pasteur:'sea',admin:'dawn',tresorier:'hall',assistant:'hall',vie:'green',cell:'green',evg:'dawn',ev:'dawn'};
function dsEspaces(){const L=[];const add=o=>{if(!L.some(x=>x.id===o.id))L.push(o)};const P={resp:'Responsable',adj:'Adjoint(e)',equipe:'Équipier(ère)'};
 const m=mzM();if(m){const la=[...(m.msg||[])].reverse().find(x=>x.by);add({id:'maison',t:'Maison',e:m.nom||'Ma famille',s:mzSig().length>1?'des autorisations à signer':mzSig().length?'une autorisation à signer':la&&!m.seen?la.by+' a écrit':m.nom,g:m.g||'night',i:mz().img.maison,n:mzNew(),a:'mzOpen'})}
 const R=(ME&&ME.roles)||[ui.role];const r1=(r,t,e,s,g)=>add({id:'r:'+r,t,e,s,g,a:'dsEsp',r});
 if(R.includes('pasteur'))r1('pasteur','Mon ministère',ME&&ME.fonction&&ME.fonction.length<22?ME.fonction:'Ministre','carnet, sermons, visites',ESPG.pasteur);
 if(R.includes('assistant'))r1('assistant','Assistance','Assistant(e)','ce que le ministre confie',ESPG.assistant);
 if(R.includes('admin'))r1('admin','Administration','Église','accès, réglages, départements',ESPG.admin);
 if(R.includes('tresorier')||isTres())r1('tresorier','Trésorerie','Trésorier(ère)','collecte, dépenses, clôture',ESPG.tresorier);else if(((S.account||{}).roles||[]).includes('srv_finances'))add({id:'treso',t:'Trésorerie',e:'Trésorier(ère)',s:'collecte, dépenses, clôture',g:ESPG.tresorier,a:'treso'});
 let SV=[];try{SV=mySvc()}catch(e){}
 R.filter(r=>DEPTS[r]&&!['tresorier'].includes(r)).forEach(r=>{const x=SV.find(y=>y.k===r);let N={n:0,mine:0};try{N=dNew(r)}catch(e){}r1(r,r==='ecodim'?'École du dimanche':(RSH[r]||DEPTS[r]),P[(x||{}).l||'resp'],N.mine?'une tâche pour vous':'mon service','hall');L[L.length-1].n=N.n+N.mine>0});
 SV.filter(x=>DEPTS[x.k]&&x.k!=='evang'&&!R.includes(x.k)).forEach(x=>{let N={n:0,mine:0};try{N=dNew(x.k)}catch(e){}add({id:'r:'+x.k,t:x.k==='ecodim'?'École du dimanche':(RSH[x.k]||DEPTS[x.k]),e:P[x.l]||'Service',s:N.mine?'une tâche pour vous':'mon service',g:'hall',n:N.n+N.mine>0,a:'mdept',k:x.k})});
 try{cellsS().filter(c=>c.status!=='fermee'&&cellIsIn(c)).forEach(c=>add({id:'c:'+c.id,t:c.name,e:cellIsLead(c)?'Responsable':'Cellule',s:(c.dow!=null?pd(addD('2026-01-04',+c.dow)).toLocaleDateString('fr-FR',{weekday:'long'}):'cellule')+(c.heure?' '+hm(c.heure):''),g:'green',a:'cellOpen',i0:c.id}))}catch(e){}
 try{if(isEvangeliste()||SV.some(x=>x.k==='evang'))add({id:'evg',t:'Évangélisation',e:'Service',s:'sorties, contacts, cours',g:'dawn',a:'evg'})}catch(e){}
 (S.progs||[]).filter(e=>(e.end_date||e.date)>=T()&&evRole(e)).forEach(e=>add({id:'e:'+e.id,t:e.name,e:'Événement',s:'je prépare · '+fmtS(e.date),g:'dawn',a:'evOpen',i0:e.id}));
 if(isMem()||R.some(r=>r!=='pasteur'))add({id:'vie',t:'Ma vie',e:'Parcours',s:'grandir, servir, donner',g:ESPG.vie,a:'dsEsp',k:'moi',r:isMem()?'':(R.find(r=>r!=='pasteur')||'')});
 add({id:'quot',t:'Mon quotidien',e:'Chaque jour',s:'Bible, prière, agenda',g:'sea',a:'dsQuot'});
 if(!L.some(x=>x.a==='dsEsp'))add({id:'r:'+ui.role,t:'Mon service',e:'Service',s:'mes outils',g:'hall',a:'dsEsp',r:ui.role});
 const E=S.profile.esp||{};const im=mz().img;L.forEach(x=>{if((E.g||{})[x.id])x.g=E.g[x.id];if(im[x.id])x.i=im[x.id]});
 const O=E.ord||[];const ix=x=>{const i=O.indexOf(x.id);return i<0?99:i};return L.map((x,i)=>[x,i]).sort((a,b)=>ix(a[0])-ix(b[0])||a[1]-b[1]).map(x=>x[0])}
const dsEspOn=()=>{const off=((S.profile.esp||{}).off)||[];return dsEspaces().filter(x=>!off.includes(x.id))};
const dsEspAt=x=>`data-a="${x.a}" ${x.r?`data-r="${x.r}"`:''} ${x.k?`data-k="${esc(x.k)}"`:''} ${x.i0?`data-id="${esc(x.i0)}"`:''} data-esp="${esc(x.id)}"`;
const dsTile=(x,big)=>dsPic(x.g,x.i,`${x.n?'<span class="dspill"><span class="dot"></span>Nouveau</span>':big?`<span class="n2eb">${esc(x.e)}</span>`:''}<span class="dsin"><span class="dstt">${esc(x.t)}</span><span class="dsst">${esc(big?x.s:x.n?x.s:x.e)}</span></span>`,big?'n2tb':'n2ti',dsEspAt(x));
/* Un espace de rôle : ce que l'ancien accueil montrait, à sa place */
{const f=render;render=function(){const v=ui.view;
 if(!v&&ui.tab==='jour'||v&&['cal','eglise','plus','dm','dm0','prog','hats','dsRang','dsMz','dsProfil','dsBarre'].includes(v.type)){if(ui.homeR){[ui.role,ui.space]=ui.homeR;ui.homeR=null;ui.mode=null}else if(!v&&ME&&ME.roles&&ME.roles.length>1&&ME.role&&ui.role!==ME.role&&ME.roles.includes(ME.role)){ui.role=ME.role;ui.space='service'}else if(!v&&ui.space==='moi'&&!isMem())ui.space='service'}
 if(!v||v.type!=='dsEsp'){ui.inEsp=null;return f()}
 if(!ui.homeR)ui.homeR=[ui.role,ui.space];if(v.r)ui.role=v.r;ui.space=v.k==='moi'?'moi':'service';ui.tab='jour';ui.view=null;ui.inEsp=v;
 try{f()}finally{if(!ui.view&&ui.tab==='jour'){ui.view=v;try{dsEspTop(v)}catch(e){console.warn(e)}}ui.inEsp=null}}}
{const f=postRender;postRender=function(){f.apply(this,arguments);const v=ui.view&&ui.view.type;if(v==='hats'){const m=document.getElementById('main'),g=m&&m.querySelector('.n2grid');if(g)m.prepend(g.parentElement)}if(v==='prog'&&!ui.view.id){const m=document.getElementById('main'),b=m&&m.querySelector('[data-k="evtres"]');let c=b;while(c&&c.parentElement!==m)c=c.parentElement;const L=m&&m.querySelector('#dsEvL');if(c&&L&&L.parentElement===m)L.after(c)}if(v==='eglise')document.querySelectorAll('.rivers').forEach(r=>r.classList.add('n2off'))}}
function dsEspTop(v){const top=document.getElementById('top');const h=top.querySelector('h1'),s=top.querySelector('.sub');if(h)h.textContent=v.t||'Mon espace';if(s)s.textContent='Mes espaces';if(!top.querySelector('.hb'))top.insertAdjacentHTML('afterbegin','<button class="hb" data-a="back" aria-label="Revenir à l’écran précédent">‹ Retour</button>');top.querySelectorAll('.seg[aria-label="Mes espaces"],.seg[aria-label="Espace"],.dsvz').forEach(x=>x.classList.add('dshide'))}
A.dsEsp=el=>{const d=el.dataset;const x=dsEspaces().find(y=>y.id===d.esp)||{};ui.modal=null;ui.mode=null;ui.view={type:'dsEsp',r:d.r||'',k:d.k||'',t:x.t||(d.k==='moi'?'Ma vie':RSH[d.r]||'Mon espace')};render();scrollTo(0,0)};
A.space=el=>{pushNav();A.dsEsp({dataset:{r:el.dataset.r||'',k:el.dataset.k==='moi'?'moi':'',esp:el.dataset.k==='moi'?'vie':'r:'+(el.dataset.r||ui.role)}})};
{const f=A.hats;A.hats=function(){ui.modal=null;return f.apply(this,arguments)}}
NAV.push('dsQuot','dsEsp','dsRang','mzOpen','mzMsg','mzAdd','mzNewGo','dsProfil','mdept');

/* ---------- L'Accueil : un seul écran ---------- */
function dsShort(v){v=String(v||'').replace(/^[A-ZÉ][^.]{2,24}\. (?=[A-ZÉ])/,'').trim();if(v.length<=50)return v.replace(/[;:,]$/,'');const c=v.slice(0,50);const i=Math.max(c.lastIndexOf('.'),c.lastIndexOf(';'),c.lastIndexOf('!'),c.lastIndexOf('?'),c.lastIndexOf(':'),c.lastIndexOf(','));return i>18?c.slice(0,i+(/[.!?]/.test(c[i])?1:0))+(/[.!?]/.test(c[i])?'':'…'):c.replace(/\s+\S*$/,'')+'…'}
/* « Pour vous aujourd'hui » : ce qui attend + ce qui est prévu ce jour. Pas de nombre. */
function dsPour(m){const L=[];const t=m.querySelector('#dsToday');
 const ban=(q,lb,a)=>{const b=m.querySelector(q);if(b)L.push({t:lb||(b.querySelector('b')||b.querySelector('.grow')||b).textContent.replace(/^[^\wÀ-ÿ]+/,'').trim(),a:a||`data-a="${b.dataset.a}" data-k="${esc(b.dataset.k||'')}"`,l:'Voir',u:/alban/.test(q)})};
 const al=m.querySelector('.alban');if(al)L.push({t:/urgence/i.test(al.textContent)?'Une urgence pastorale':'Une alerte de prière',a:'data-a="alerts"',l:/urgence/i.test(al.textContent)?'Voir':'Prier',u:1});
 ban('.dmban','Un message pour vous','data-a="dm"');ban('.regtodo');
 if(t)t.querySelectorAll('.dsl').forEach(b=>L.push({t:b.querySelector('.t').textContent,a:`data-a="dsGo" data-k="${esc(b.dataset.k)}"`,l:'Voir',u:!!b.querySelector('.u')}));
 const now=new Date().toTimeString().slice(0,5);dsAgenda(T(),T()).filter(x=>!x.time||x.time>=now).filter((x,i)=>i<2||innerWidth<1000&&['culte','evt'].includes(x.kind)).forEach(x=>L.push({ti:x.title,eg:['culte','evt'].includes(x.kind),p:(x.time||'')>='17:00'?'Ce soir':'Aujourd’hui',s:x.time?hm(x.time):'Dans mon agenda',g:(x.time||'')>='17:00'?'night':'dawn',t:x.title+(x.time?(x.time>='17:00'?', ce soir ':', ')+hm(x.time):''),a:dsAct(x),l:'Voir'}));
 if(innerWidth<1000)return dsPourTel(L);
 if(!L.length)return '';const V=L.slice(0,3);const more=L.length>3;
 return `<section class="n2pour" id="dsToday"><h2><span>Pour vous aujourd’hui</span>${more?`<button class="dslk" data-a="dsEsp" data-r="${isMem()?'':ui.role}" data-k="${isMem()?'moi':''}" data-esp="${isMem()?'vie':'r:'+ui.role}">La suite →</button>`:''}</h2>${V.map(x=>`<button class="dsl" ${x.a}><span class="d${x.u?' u':''}"></span><span class="t">${esc(x.t)}</span><span class="go">${x.l} →</span></button>`).join('')}</section>`}
/* Téléphone : la grande case montre tour à tour l'urgence, ce qui vient et le verset du jour ; l'urgence passe en premier et reste plus longtemps.
   Ce qui attend une réponse est en lignes dessous : trois au plus, une par sujet ; la dernière déplie tout le reste sur place. Les rendez-vous sont dans « Ma journée ». */
const dsVers=()=>{const v=verseOfDay();return dsPic('green','',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>Verset du jour</span><span class="dstt">«\u00a0${esc(v[1].trim())}\u00a0»</span><span class="dsst">${esc(v[0])}</span></span>`,'n2une n2jour n2vers','data-a="tab" data-k="bible"')};
function dsPourTel(L){const ug=L.find(y=>y.u&&!y.ti);const W=dsAtt(L.filter(y=>!y.ti&&y!==ug));
 const pic=x=>dsPic(x.g||'dawn','',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>${esc(x.p||'À voir maintenant')}</span><span class="dstt">${esc(x.ti||x.t)}</span><span class="dsst">${esc(x.s||'Touchez pour ouvrir')}</span></span>`,'n2une n2jour',x.a);
 const SL=[];if(ug)SL.push(pic(ug));{const x=L.find(y=>y.ti&&y.eg)||L.find(y=>y.ti);if(x)SL.push(pic(x));const e=dsUne2();if(e&&!(x&&e.includes('>'+esc(x.ti)+'<')))SL.push(e);if(SL.length>2)SL.length=2;SL.push(dsVers())}
 const i=(ui.slI||0)%SL.length;const gr=[];W.forEach(y=>{const z=y.mz&&gr.find(q=>q.mz);if(z)z.L.push(y);else gr.push({...y,L:[y]})});gr.forEach(z=>{if(z.L.length>1){const N=[...new Set(z.L.map(y=>y.w))];z.t=N.length>1?'À signer pour '+N.slice(0,-1).join(', ')+' et '+N[N.length-1]:z.t}});
 const all=ui.dsAll&&gr.length>3;const V=all?W:gr.slice(0,gr.length>3?2:3);const re=all?[]:gr.slice(V.length);
 return `<section id="dsToday"><h2 class="n2ph"><span>Pour vous aujourd’hui</span></h2>
 <div class="n2sl"${ug?' data-u="1"':''}>${SL.map((h,n)=>`<div class="${n===i?'on':''}" ${n===i?'':'inert'}>${h}</div>`).join('')}</div>${SL.length>1?`<div class="n2dt" role="group" aria-label="Choisir ce qui s’affiche">${SL.map((h,n)=>`<button data-a="dsSl" data-k="${n}" class="${n===i?'on':''}" aria-pressed="${n===i}" aria-label="Voir ${n+1} sur ${SL.length}"><i></i></button>`).join('')}</div>`:''}
 ${V.map(y=>`<button class="dsl" ${y.a}>${y.mz?`<span class="n2mzi">${N2(N2I.home,18)}</span>`:`<span class="d${y.u?' u':''}"></span>`}<span class="t">${esc(y.t)}</span><span class="go">${y.l} →</span></button>`).join('')}${all?'<button class="dslk n2all" data-a="dsAll" aria-expanded="true">Réduire</button>':re.length?`<button class="dsl n2et" data-a="dsAll" aria-expanded="false"><span class="d"></span><span class="t"><b>Et aussi</b> ${esc(re.map(z=>z.t.replace(/^(Une?|Des|Le|La|Les) /,x=>x.toLowerCase())).join(' · '))}</span><span class="go">Tout voir</span></button>`:''}</section>`}
/* Tout ce qui attend, dans l'ordre : la Maison, une place proposée, la consigne d'une équipe pas encore lue, puis le reste */
function dsAtt(R){const G=mzSig().map(x=>({mz:1,w:x.who,t:(mzSig().length>1&&mzSig().filter(y=>y.who===x.who).length>1?x.who+' : '+x.t:'À signer pour '+x.who),a:`data-a="mzOpen" data-id="${esc(x.id)}"`,l:'Voir'}));
 let C=[];try{C=n2Convs().filter(c=>c.men&&(!n2Demo()||c.un)||c.pin&&(c.pna||n2Demo()&&c.un))}catch(e){}
 let n=0;try{n=dmUnread()}catch(e){}if(C.length&&dmOn()&&n<=C.length)R=R.filter(y=>y.a!=='data-a="dm"');
 const pl=y=>/place vous/.test(y.t);return [...G,...R.filter(pl),...C.map(c=>({t:c.ti.replace(/^Équipe (.)/,(m,x)=>x.toUpperCase())+' : '+(c.pna||!c.men?c.pin:c.men+' vous appelle'),a:`data-a="n2dm" data-k="${esc(c.id)}"`,l:'Lire'})),...R.filter(y=>!pl(y))]}
A.dsAll=()=>{ui.dsAll=!ui.dsAll;const y=scrollY;render();scrollTo(0,y)};
let slAt=Date.now(),slTo=0;
function dsSlGo(n){const S0=[...document.querySelectorAll('.n2sl>div')];if(!S0.length)return;n=(n+S0.length)%S0.length;ui.slI=n;slAt=Date.now();S0.forEach((d,i)=>{d.classList.toggle('on',i===n);d.toggleAttribute('inert',i!==n)});document.querySelectorAll('.n2dt button').forEach((b,i)=>{b.classList.toggle('on',i===n);b.setAttribute('aria-pressed',i===n)})}
/* Dès que la personne choisit elle-même, la case ne bouge plus toute seule */
A.dsSl=el=>{slTo=1;dsSlGo(+el.dataset.k)};
setInterval(()=>{const b=document.querySelector('.n2sl');if(!b||slTo||b.children.length<2||document.visibilityState!=='visible'||ui.modal||matchMedia('(prefers-reduced-motion:reduce)').matches||b.contains(document.activeElement)||b.getBoundingClientRect().bottom<120){slAt=Date.now();return}if(Date.now()-slAt>=(b.dataset.u&&!((ui.slI||0)%b.children.length)?16000:9000))dsSlGo((ui.slI||0)%b.children.length+1)},500);
{let x0=null,y0=0;document.addEventListener('touchstart',e=>{const t=e.touches[0];x0=e.target.closest&&e.target.closest('.n2sl')?t.clientX:null;y0=t.clientY;if(x0!==null)slAt=Date.now()},{passive:true});
document.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(t.clientY-y0)*1.4){slTo=1;dsSlGo((ui.slI||0)+(dx<0?1:-1))}x0=null},{passive:true})}
/* « Ma journée » : la semaine en haut pour choisir le jour, et juste dessous ce qu'il y a à faire ce jour-là */
A.dsDay=el=>{ui.dsD={t:T(),d:el.dataset.k};const y=scrollY;render();scrollTo(0,y)};
function dsJour(){const t=T(),d=ui.dsD&&ui.dsD.t===t?ui.dsD.d:t;const now=new Date().toTimeString().slice(0,5);const ws=wkStart(t);const all=dsAgenda(ws,addD(ws,6));
 const G=dsAgenda(d,d).filter((x,i,a)=>a.findIndex(y=>y.title===x.title&&y.time===x.time)===i);const T0=d===t?(S.actions||[]).filter(a=>!a.done||a.doneAt===t):[];
 const nx=G.find(x=>x.time&&x.time>=now);const past=x=>d<t||d===t&&x.time&&x.time<now;const V=G.length>5?[...G.filter(x=>!past(x)),...G.filter(past)].slice(0,5).sort((a,b)=>(a.time||'').localeCompare(b.time||'')):G;
 const wd=[...Array(7)].map((_,i)=>addD(ws,i));
 return `<div class="dssec"><b>${d===t?'Ma journée':esc(fmtL(d).replace(/^./,c=>c.toUpperCase()))}</b><button class="dslk" data-a="menuGo" data-k="cal">Planning →</button></div>
 <div class="dsweek">${wd.map(x=>`<button data-a="dsDay" data-k="${x}" class="${x===d?'on':x===t?'td':''}" aria-pressed="${x===d}" aria-label="${esc(fmtL(x))}">${pd(x).toLocaleDateString('fr-FR',{weekday:'short'}).replace('.','').replace(/^./,c=>c.toUpperCase())}<b>${+x.slice(8)}</b><i class="${all.some(y=>y.d===x)?'':'no'}"></i></button>`).join('')}</div>
 <div class="n2jl">${V.map(x=>`<button class="n2jr ${past(x)?'ps':d===t&&x===nx?'nx':''}" ${dsAct(x)}><em>${x.time?hm(x.time):'jour'}</em><span>${esc(x.title)}</span><u>→</u></button>`).join('')}${T0.slice(0,3).map(a=>`<button class="n2jr ck ${a.done?'ok':''}" aria-pressed="${!!a.done}" data-a="togAct" data-id="${esc(a.id)}"><i>${a.done?N2('<path d="M5 12.5l4.5 4.5L19 7"/>',15):''}</i><span>${esc(a.title)}</span></button>`).join('')}${V.length||T0.length?'':`<div class="dsital">${d===t?'Rien de prévu. Un temps libre est aussi un don.':'Rien de prévu ce jour-là.'}</div>`}
 ${G.length>V.length||T0.length>3?'<button class="dslk" data-a="menuGo" data-k="cal">Tout voir →</button>':d>=t?`<button class="dslk" data-a="calAdd" data-k="${d}">+ Ajouter</button>`:''}</div>`}
function dsUne2(){const L=(S.progs||[]).filter(e=>e.date&&e.st!=='prop'&&(e.end_date||e.date)>=T()&&dsDays(T(),e.date)<=21).sort((a,b)=>a.date.localeCompare(b.date));const e=L[0];if(!e)return '';
 return dsPic(dsGrad(e.id),'',`${e.img?`<img data-img="${e.img}" alt="">`:''}<span class="dsin"><span class="dspill n2in"><span class="dot"></span>${esc(dsWhen(e.date))}</span><span class="dstt">${esc(e.name)}</span><span class="dsst">${esc(fmtL(e.date))}${e.time?' · '+hm(e.time):''}${e.lieu?' · '+esc(e.lieu):''}</span></span>`,'n2une',`data-a="evOpen" data-id="${e.id}"`)}
function dsBas(){const E=S.profile.esp||{};if(E.hide)return '';const t=ui.dsBas||'esp';const L=dsEspOn();const P=pinList().slice(0,6);
 return `<div class="n2bas"><div class="n2tabs" role="tablist"><button role="tab" aria-selected="${t==='esp'}" class="${t==='esp'?'on':''}" data-a="dsBasT" data-k="esp">Mes espaces</button><button role="tab" aria-selected="${t==='rac'}" class="${t==='rac'?'on':''}" data-a="dsBasT" data-k="rac">Mes raccourcis</button><button class="dslk" data-a="dsRang" data-k="${t}">Ranger →</button></div>
 ${t==='esp'?`<div class="n2car">${L.map(x=>dsTile(x)).join('')||'<button class="dsempty" data-a="dsRang" data-k="esp">Choisir mes espaces</button>'}${L.length===1&&!mzM()?'<button class="dsempty n2add3" data-a="mzAdd"><b>Ma Maison</b>relier ma famille</button>':''}</div><div class="n2chips">${L.map(x=>`<button ${dsEspAt(x)}>${esc(x.t)}${x.n?'<i></i>':''}</button>`).join('')}</div>`
 :innerWidth<1000?`<div class="dsgrid n2rt">${P.map((p,i)=>`<button class="dsev" data-a="pinGo" data-i="${i}"><span class="dsimg ${dsGrad(p.id)}">${DSHILLS}<i>${N2(N2TOOL[p.id]||ICON[p.k]||ICON[p.a]||ICON.evts,26)}</i></span><span class="m"><b>${esc(p.l.replace(/ \(.*\)$/,''))}</b></span></button>`).join('')}${P.length<6?`<button class="dsempty" data-a="dsRang" data-k="rac"><b>+</b>Ajouter</button>`:''}</div>`
 :`<div class="n2rac">${P.map((p,i)=>`<button data-a="pinGo" data-i="${i}"><span>${N2(N2TOOL[p.id]||ICON[p.k]||ICON[p.a]||ICON.evts,24)}</span>${esc(p.l.replace(/ \(.*\)$/,''))}</button>`).join('')}${P.length<6?`<button data-a="dsRang" data-k="rac"><span class="n2add">+</span>Ajouter</button>`:''}</div>`}</div>`}
A.dsBasT=el=>{ui.dsBas=el.dataset.k;const y=scrollY;render();scrollTo(0,y)};
dsJournal=function(){const m=document.getElementById('main');if(!m||FICHE||INSCR||ui.view||ui.tab!=='jour')return;
 if(ui.inEsp){m.querySelectorAll('#dsToday,.pins').forEach(x=>x.remove());const rk=ui.inEsp.r;if(DEPTS[rk]&&!m.querySelector('.dstrip')&&ui.space!=='moi')try{m.insertAdjacentHTML('afterbegin',deptStrip(rk))}catch(e){}return}
 if(ui.mode==='dim'||m.querySelector('#dsJr'))return;
 const top=document.getElementById('top');const h1=top.querySelector('h1');top.querySelectorAll('.seg').forEach(s=>s.classList.add('dshide'));
 {const b=top.lastElementChild;if(b&&!b.className&&![...b.querySelectorAll('button')].some(x=>!x.closest('.dshide')))b.classList.add('dshide')}const sub=top.querySelector('.sub');if(sub)sub.textContent=fmtL(T());
 if(h1&&!top.querySelector('.dsvz')){let n='';const m2=h1.textContent.trim().match(/^(?:Bonjour|Bonsoir|Bon après-midi)\s+(.+?)\.?$/);if(m2)n=m2[1];else if(ME&&(ME.titre||ME.prenom))n=[ME.titre,ME.prenom].filter(Boolean).join(' ');h1.textContent=greetW()+(n?', '+n:'')+'.';h1.classList.toggle('n2long',h1.textContent.length>20);
  let vr,vt;const c=cverse();if(c){vr=c.ref;vt=c.text}else{[vr,vt]=verseOfDay()}h1.insertAdjacentHTML('afterend',`<div class="dsvz">« ${esc(dsShort(vt))} » <span>${esc(vr)}</span></div>`)}
 const pour=dsPour(m);const sg=mzSig()[0];const mzc=sg&&innerWidth>=1000?`<button class="n2mz" data-a="mzOpen"><span class="ic">${N2(N2I.home)}</span><span><b>Maison <small>· à signer</small></b><span>${esc(sg.who)} : ${esc(sg.t.replace(/^./,c=>c.toLowerCase()))}</span></span></button>`:'';
 [...m.children].forEach(c=>c.remove());const jr=document.createElement('div');jr.id='dsJr';jr.className='n2j';
 jr.innerHTML=`<div class="n2a">${mzc}${pour}${innerWidth<1000?'':dsUne2()}</div><div class="n2b">${innerWidth<1000?dsJour():dsWeek().replace(/data-a="mode" data-k="dim">Bilan de la semaine/,'data-a="menuGo" data-k="cal">Planning')}</div>${dsBas()}`;m.appendChild(jr);
 dsFit(jr);const again=()=>{if(jr.isConnected)dsFit(jr)};requestAnimationFrame(again);setTimeout(again,250)};
/* Petit écran : les cases se resserrent un peu, rien ne disparaît */
function dsFit(jr){if(innerWidth>=1000)return;jr.classList.toggle('nz',innerHeight<780)}
addEventListener('resize',()=>{const j=document.getElementById('dsJr');if(j)dsFit(j)});
try{document.fonts&&document.fonts.ready.then(()=>{const j=document.getElementById('dsJr');if(j)dsFit(j)})}catch(e){}
/* « Voir » : ouvre l'espace où se trouve la chose, à la bonne place */
{const f=A.dsGo;A.dsGo=b=>{const id=b.dataset.k;const el=document.getElementById(id)||document.querySelector(`[data-dsk="${id}"]`);if(!el){pushNav();A.dsEsp({dataset:{r:isMem()?'':ui.role,k:isMem()?'moi':'',esp:isMem()?'vie':'r:'+ui.role}})}f(b)}}

/* ---------- Mon quotidien : ce qu'on ouvre chaque jour, au même endroit ---------- */
A.dsQuot=()=>{ui.view={type:'dsQuot'};render();scrollTo(0,0)};
function dsQuot(){dsTitle('Mes espaces','Mon quotidien','ce qui m’accompagne chaque jour');const v=verseOfDay();const w=dsAgenda(T(),addD(T(),1)).filter(x=>x.d>T()||!x.time||x.time>=new Date().toTimeString().slice(0,5))[0];
 return `<div class="n2full">${dsPic('dawn','',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>Verset du jour</span><span class="dstt">«\u00a0${esc(v[1].trim())}\u00a0»</span><span class="dsst">${esc(v[0])}</span></span>`,'n2hero n2vers','data-a="tab" data-k="bible"')}
 ${n2Row('data-a="tab" data-k="bible"','Lire la Bible','reprendre ma lecture')}${n2Row('data-a="alerts"','Prier','les sujets de l’église')}${n2Row('data-a="p5plan"','Mon agenda',w?w.title+(w.time?' · '+(w.d===T()?'':'demain, ')+hm(w.time):''):'ma semaine')}${mzM()?n2Row('data-a="mzOpen"','Ma Maison',mzM().nom||''):''}</div>`}
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='dsQuot'){tabs();document.getElementById('main').innerHTML=dsQuot();modal();return}f()}}

/* ---------- Ranger ---------- */
function dsRang(){const t=ui.view.k||'esp';const E=S.profile.esp||{};const off=E.off||[];
 dsTitle('Accueil',t==='esp'?'Mes espaces':'Mes raccourcis',t==='esp'?'ce qui défile en bas de mon Accueil':'mes outils, six au plus');
 const tb=`<div class="n2tabs"><button class="${t==='esp'?'on':''}" data-a="dsRangT" data-k="esp">Mes espaces</button><button class="${t==='rac'?'on':''}" data-a="dsRangT" data-k="rac">Mes raccourcis</button></div>`;
 const ck=(on,a,l,x='')=>`<div class="n2opt"><button class="n2ck ${on?'on':''}" aria-pressed="${on}" ${a}><i>${on?N2('<path d="M5 12.5l4.5 4.5L19 7"/>',15):''}</i><span>${l}</span></button>${x}</div>`;
 if(t==='esp'){const L=dsEspaces();return `<div class="dspwrap">${tb}${L.map((x,i)=>ck(!off.includes(x.id),`data-a="dsRgOn" data-k="${esc(x.id)}"`,`${esc(x.t)} <small>${esc(x.e)}</small>`,`<button class="n2ib" data-a="dsPh" data-k="${esc(x.id)}" aria-label="Changer la photo : ${esc(x.t)}">${N2(N2I.img,20)}</button>${i?`<button class="n2ib" data-a="dsRgUp" data-k="${esc(x.id)}" aria-label="Monter ${esc(x.t)}">${N2(N2I.up,20)}</button>`:'<span class="n2ib"></span>'}`)).join('')}
  <button class="n2sw" data-a="dsRgHide" aria-pressed="${!E.hide}"><span>Afficher sur mon Accueil</span><b>${E.hide?'non':'oui'}</b></button></div>`}
 const ids=pinIds();const C=e5Cat().filter(x=>!(x.a==='tab'&&x.k==='jour')&&x.a!=='plus');const on=ids.slice(0,6).map(id=>C.find(x=>x.a+'|'+x.k===id)).filter(Boolean);const rest=C.filter(x=>!on.includes(x));const nm=x=>esc(x.l.replace(/ \(.*\)$/,''));
 return `<div class="dspwrap">${tb}${on.map((x,i)=>ck(true,`data-a="pinTog" data-k="${esc(x.a+'|'+x.k)}"`,nm(x),i?`<button class="n2ib" data-a="pinUp" data-k="${esc(x.a+'|'+x.k)}" aria-label="Monter ${nm(x)}">${N2(N2I.up,20)}</button>`:'')).join('')}
 <div class="dscap">Ajouter</div>${rest.map(x=>ck(false,`data-a="dsPinAdd" data-k="${esc(x.a+'|'+x.k)}"`,nm(x))).join('')}</div>`}
A.dsRang=el=>{ui.view={type:'dsRang',k:el.dataset.k||'esp'};render();scrollTo(0,0)};
A.dsRangT=el=>{ui.view.k=el.dataset.k;render()};
A.dsPinAdd=el=>{if(pinIds().length>=6){toast('Six raccourcis au plus : retirez-en un d’abord');return}A.pinTog(el)};
const espP=()=>S.profile.esp||(S.profile.esp={});
A.dsRgOn=el=>{const E=espP();const L=E.off||(E.off=[]);const i=L.indexOf(el.dataset.k);if(i>=0)L.splice(i,1);else L.push(el.dataset.k);save();render()};
A.dsRgUp=el=>{const E=espP();const L=dsEspaces().map(x=>x.id);const i=L.indexOf(el.dataset.k);if(i>0){[L[i-1],L[i]]=[L[i],L[i-1]];E.ord=L;save();render()}};
A.dsRgHide=()=>{const E=espP();E.hide=E.hide?0:1;save();render()};
/* La photo d'un espace : pour moi seulement */
A.dsPh=el=>{const x=dsEspaces().find(y=>y.id===el.dataset.k);if(!x)return;ui.modal={type:'dsPh',id:x.id};modal()};
A.dsPhG=el=>{const id=ui.modal.id;const E=espP();E.g=E.g||{};E.g[id]=el.dataset.k;delete mz().img[id];const m=mzM();if(id==='maison'&&m)m.g=el.dataset.k;mzSave();save();ui.modal=null;render();toast('Photo changée')};
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.a2!=='dsPhF'||!t.files||!t.files[0])return;const id=ui.modal&&ui.modal.id;if(!id)return;imgResize(t.files[0],720,u=>{mz().img[id]=u;if(!mzSave()){delete mz().img[id];return}ui.modal=null;render();toast('Photo changée')})});
{let tm=0,st=null;const end=()=>{clearTimeout(tm);tm=0};
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.n2pic[data-esp]');if(!b)return;st=[e.clientX,e.clientY];ui.dsLong=0;clearTimeout(tm);tm=setTimeout(()=>{ui.dsLong=Date.now();A.dsPh({dataset:{k:b.dataset.esp}})},550)});
 document.addEventListener('pointermove',e=>{if(tm&&st&&Math.abs(e.clientX-st[0])+Math.abs(e.clientY-st[1])>9)end()});['pointerup','pointercancel','scroll'].forEach(k=>document.addEventListener(k,end,true));
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.n2pic[data-esp]'))e.preventDefault()});
 document.addEventListener('click',e=>{if(ui.dsLong&&Date.now()-ui.dsLong<900){ui.dsLong=0;e.stopPropagation();e.preventDefault()}},true)}

/* ---------- La page « Mes espaces » ---------- */
{const f=vHats;vHats=function(){const h=f();const i=h.lastIndexOf('<section class="card"');const place=i>0?h.slice(i).replace('<h2>Ma place dans chaque service</h2>','<h2>Ma place</h2>'):'';dsTitle('',"Mes espaces",'là où je vis, là où je sers');const L=dsEspaces();
 return `<div class="n2full"><div class="n2grid">${L.map(x=>dsTile(x,1)).join('')}${mzM()?'':`<button class="dsempty n2add2" data-a="mzAdd"><b>Ma Maison</b>relier ma famille</button>`}</div><div class="n2two"><button class="n2pl" data-a="dsRang" data-k="esp">Ranger mon Accueil</button><button class="n2pl" data-a="fold" data-k="n2serv" aria-expanded="${!!ui.open.n2serv}">Servir dans un service</button></div></div>${ui.open.n2serv?place:''}`}}

/* ---------- La photo ouvre un petit menu ---------- */
{const f=dsAvatar;dsAvatar=function(){let h=f().replace('data-a="dsProfil" aria-label="Mon profil"','data-a="dsAvm" aria-label="Moi : ma Maison, mon profil"');if(mzNew())h=h.replace('class="dsav"','class="dsav n2h"').replace('</button>',`<span class="n2hb">${N2(N2I.home,12)}</span></button>`);return h}}
A.dsAvm=()=>{ui.modal={type:'dsAvm'};modal()};
{const f=modal0;modal0=function(){const M=ui.modal;const el=document.getElementById('modal');const box=(l,h,c='')=>{el.innerHTML=`<div class="ov" data-a="ovClose"><div class="sheet n2sheet ${c}" role="dialog" aria-modal="true" aria-label="${l}"><span class="n2grip"></span>${h}</div></div>`};
 if(M&&M.type==='dsAvm'){const n=dsMe();const ph=(S.profile||{}).photo;const m=mzM();const sg=mzSig()[0];const la=m&&[...(m.msg||[])].reverse().find(x=>x.by);
  const row=(a,t,s,d)=>`<button class="n2l" ${a}><span><b>${t}</b><small>${s}</small></span>${d?'<i class="dot"></i>':'<span class="ar">→</span>'}</button>`;
  box('Moi',`<div class="n2me"><span class="n2face dsimg dawn">${ph?`<img src="${ph}" alt="">`:DSHILLS+`<b>${esc(/^(Un |Une |Moi)/.test(n)?'':dsInitials(n))}</b>`}</span><div><b class="n2f">${esc(n)}</b><small>${esc(S.profile.eglise||'')}</small></div></div>
  ${m?row('data-a="mzOpen"','Ma Maison',esc([la&&!m.seen?la.by+' a écrit':'',sg?(mzSig().length>1?'des autorisations à signer':'une autorisation à signer'):''].filter(Boolean).join(' · ')||m.nom),mzNew()):row('data-a="mzAdd"','Ma Maison','relier mon époux, mon épouse, mes enfants')}
  ${row('data-a="dsProfil"','Mon profil','où je sers, mes groupes')}${row('data-a="dsMoi"','Ma photo et mon style','photo, taille du texte, apparence, nuit')}${row('data-a="hats"','Mes espaces','tous mes lieux')}`);return}
 if(M&&M.type==='dsPh'){const x=dsEspaces().find(y=>y.id===M.id)||{g:'night',t:''};box('Changer la photo',`<h2 class="n2t">${esc(x.t)}</h2><div class="dsital">${M.id==='maison'?'La photo de votre Maison.':'Cette photo change pour vous seulement.'}</div><div class="n2gs">${['dawn','hall','night','green','sea'].map(g=>`<button class="dsimg ${g} ${!x.i&&x.g===g?'on':''}" data-a="dsPhG" data-k="${g}" aria-label="Illustration ${g}">${DSHILLS}</button>`).join('')}</div><label class="n2btn ol">Ma galerie<input type="file" accept="image/*" data-a2="dsPhF" hidden></label>`);return}
 if(M&&M.type==='mzMom'){box('Un moment en famille',`<h2 class="n2t">Un moment en famille</h2><div class="dsital">Il reste entre vous. Pour l’église, vous êtes simplement occupé(e).</div><label class="n2in2">Quoi<input id="mm_t" placeholder="Prière, repas, film…" value="${esc(M.t||'')}"></label><div class="grid2"><label class="n2in2">Jour<input id="mm_d" type="date" value="${T()}"></label><label class="n2in2">Heure<input id="mm_h" type="time"></label></div><button class="n2btn nv" data-a="mzMomOk">Envoyer à la famille</button>`);return}
 if(M&&M.type==='calAdd'){const ks=canAddKinds();const mis=ui.role==='pasteur'||ui.role==='assistant';let pl=false;try{pl=canPlan()}catch(e){}const sel=(id,L)=>`<select id="${id}">${L.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select>`;
  box('Ajouter à mon planning',`<h2 class="n2t">Ajouter à mon planning</h2><div class="dschips n2pq"><button class="on" aria-pressed="true">Pour moi</button>${pl?'<button data-a="n2team">Mon équipe</button>':''}${mis?`<button data-a="misNew" data-k="${M.d}">Une personne</button>`:''}${mzM()?`<button data-a="mzMomNew">Ma famille</button>`:''}</div>
  <label class="n2in2">Quoi<input id="ca_t" placeholder="Visite, répétition, rendez-vous…"></label><div class="grid2"><label class="n2in2">Jour<input id="ca_d" type="date" value="${M.d}"></label><label class="n2in2">Heure<input id="ca_h" type="time"></label></div>
  <div class="grid2"><label class="n2in2">Type${sel('ca_k',ks.map(k=>[k,KINDS[k][0]]))}</label><label class="n2in2">Revient${sel('ca_r',Object.entries(RECL))}</label></div>${ks.length>1?'<div class="small" style="margin:2px 4px 0">Un rappel personnel reste visible par vous seul(e).</div>':''}<button class="n2btn nv" data-a="calSave">Ajouter</button>`);return}
 f()}}
A.n2team=()=>{ui.modal=null;pushNav();A.planning({dataset:{}})};
['dsMoi','misNew'].forEach(k=>{});

/* ---------- Ma Maison ---------- */
const mzFace=(p,z=58)=>`<span class="n2face dsimg ${p.g||'dawn'}" style="width:${z}px;height:${z}px">${p.ph?`<img src="${p.ph}" alt="">`:DSHILLS+`<b>${esc((p.n||'M')[0])}</b>`}</span>`;
const mzLock=()=>`<span class="n2lock">${N2(N2I.lock,15)}Seulement la famille</span>`;
function vMaison(){const m=mzM();const k=ui.view.k||'home';
 if(k==='add'||!m&&k!=='new'&&k!=='code')return mzAddV();if(k==='new')return mzNewV();if(k==='code')return mzCodeV();if(k==='ok')return mzOkV();if(k==='msg')return mzMsgV(m);
 const top=dsTitle('','','');top.classList.add('n2mt');const sg=mzSig().find(x=>x.id===ui.mzS)||mzSig()[0];const lm=[...(m.msg||[])].reverse().find(x=>x.t);const nx=mzMom().slice(0,sg?2:4);
 return `<div class="n2full n2mzp">${dsPic(m.g||'night',mz().img.maison,`<span class="dsin"><span class="n2k">Maison</span><span class="dstt">${esc(m.nom)}</span></span>`,'n2cov')}<button class="n2chg" data-a="dsPh" data-k="maison">Changer la photo</button>
 <div class="n2faces">${mzFace({n:pfirst(meFull()).replace(/^(Un|Une)$/,'M')||'M',g:'dawn',ph:(S.profile||{}).photo})}${m.who.map(p=>mzFace(p)).join('')}<button class="n2addf" data-a="mzAdd" aria-label="Ajouter quelqu’un">+</button></div><div class="n2nm">Moi${m.who.map(p=>' · '+esc(p.n)+(p.a?', '+p.a+' ans':'')).join('')}</div>
 ${sg?`${dsPic('dawn','',`<span class="dsin"><span class="dspill n2in"><span class="dot"></span>À signer</span><span class="dstt">${esc(sg.who)} demande : ${esc(sg.t.replace(/^./,c=>c.toLowerCase()))}</span><span class="dsst">${esc(fmtL(sg.d))} · ${esc(sg.s)}</span></span>`,'n2sig')}<div class="n2two"><button class="n2btn nv" data-a="mzYes" data-id="${sg.id}">J’autorise</button><button class="n2btn ol" data-a="mzNo" data-id="${sg.id}">Pas cette fois</button></div>${mzSig().filter(x=>x!==sg).map(x=>`<button class="n2jr" data-a="mzPick" data-id="${esc(x.id)}"><em>${esc(x.who)}</em><span>${esc(x.t)}</span><u>→</u></button>`).join('')}`:''}
 ${dsH('Entre nous','Ouvrir','data-a="mzMsg"')}${lm?`<button class="n2last" data-a="mzMsg"><small>${lm.me?'Moi':esc(lm.by)}</small><span class="n2bb ${lm.me?'me':''}">${esc(lm.t)}</span></button>`:'<button class="n2last" data-a="mzMsg"><span class="n2bb">Écrire le premier mot</span></button>'}
 ${dsH('En famille','Ajouter','data-a="mzMomNew"')}${nx.map(x=>dsRow(x.d,x.t,[hm(x.h),x.s].filter(Boolean).join(' · '))).join('')||'<div class="muted n2pad">Aucun moment prévu.</div>'}</div>`}
function mzMsgV(m){dsTitle('Maison','Entre nous',m.who.map(p=>p.n).join(', ').replace(/, ([^,]*)$/,' et $1'));document.getElementById('top').insertAdjacentHTML('beforeend',mzLock());m.seen=1;mzSave();let lb='';
 return `<div class="n2full n2conv">${(m.msg||[]).map(x=>{if(x.mo){const o=(m.mom||[]).find(y=>y.id===x.mo);if(!o)return '';lb='';return dsPic('sea','',`<span class="dsin"><span class="n2k">${esc(o.t)}</span><span class="dstt">${esc(o.d===T()?'Ce jour':fmtL(o.d))}${o.h?', '+hm(o.h):''}${o.s?' · '+esc(o.s):''}</span></span>`,'n2momc')}const w=!x.me&&lb!==x.by?`<small class="n2w">${esc(x.by)} · ${esc(x.h||'')}</small>`:'';lb=x.me?'':x.by;return w+`<span class="n2bb ${x.me?'me':''}">${x.ok?`<i class="n2ok">${N2('<path d="M5 12.5l4.5 4.5L19 7"/>',14)}</i>`:''}${esc(x.t)}</span>`}).join('')}</div>
 <div class="n2comp"><div class="n2qk">${['J’arrive','Bien arrivé(e)','Je prie pour toi'].map(t=>`<button data-a="mzSay" data-k="${t}">${t}</button>`).join('')}<button data-a="mzMomNew">+ Un moment</button></div><form class="nosub" data-a2="mzF"><input id="mz_t" autocomplete="off" placeholder="Écrire à la famille…" aria-label="Écrire à la famille"><button data-a="mzSend" aria-label="Envoyer">${N2(N2I.send,22)}</button></form></div>`}
const MZO=[['conj','Mon époux ou mon épouse'],['tel','Un enfant qui a son téléphone'],['sans','Un enfant sans téléphone']];
function mzAddV(){dsTitle('Ma famille',mzM()?'Ajouter quelqu’un':'Ma Maison',mzM()?'Qui rejoint la Maison ?':'Un lieu pour la famille, et pour elle seule.');const c=ui.mzc||'sans';
 return `<div class="n2full"><div class="n2box">Avez-vous de la famille dans l’église, ou des enfants à inscrire ?</div>${MZO.map(([k,l])=>`<div class="n2opt"><button class="n2ck ${c===k?'on':''}" aria-pressed="${c===k}" data-a="mzC" data-k="${k}"><i>${c===k?N2('<path d="M5 12.5l4.5 4.5L19 7"/>',15):''}</i><span>${l}</span></button></div>`).join('')}<button class="n2btn gd" data-a="mzNewGo" data-k="${c==='sans'?'new':'code'}">Continuer</button></div>`}
function mzNewV(){dsTitle('Ma famille','Un enfant sans téléphone','Vous gérez son profil depuis le vôtre.');return `<div class="n2full"><label class="n2in2">Son prénom<input id="mz_n" placeholder="Prénom"></label><label class="n2in2">Son âge<input id="mz_a" type="number" min="0" max="17" inputmode="numeric" placeholder="7"></label><button class="n2btn nv" data-a="mzKid">Ajouter à la Maison</button><div class="n2note">${N2(N2I.lock,15)} Son prénom et son âge restent sur ce téléphone.</div></div>`}
function mzCodeV(){const cj=ui.mzc==='conj';dsTitle('Ma famille',cj?'Relier mon conjoint':'Ajouter mon enfant','Trois gestes, et vous êtes reliés.');ui.mzCode=ui.mzCode||('MZN·'+String(Math.floor(1000+Math.random()*9000)));const st=(a,b)=>`<div class="n2st"><i></i><span><b>${a}</b><small>${b}</small></span></div>`;
 return `<div class="n2full"><div class="n2box n2code">${qrSvg('BM-MAISON-'+ui.mzCode.replace('·',''),4)}<div><small>Code à saisir</small><b>${ui.mzCode}</b><small>Valable 24 h</small></div></div><div class="n2sts">${st(cj?'Votre conjoint ouvre BIGGER':'Votre enfant ouvre BIGGER','À son inscription, ou en touchant sa photo.')}${st('Il scanne ce code','ou il le tape.')}${st('Vous confirmez tous les deux',cj?'La Maison s’ouvre pour vous deux.':'Avant 15 ans, votre accord est demandé.')}</div><div class="n2note">Version d’essai : le lien entre deux téléphones n’est pas encore branché.</div>${cj?'':`<button class="n2btn ol" data-a="mzNewGo" data-k="new">Mon enfant n’a pas de téléphone</button>`}</div>`}
function mzOkV(){const m=mzM();dsTitle('Ma famille','Votre Maison est créée','Bienvenue chez vous.');return `<div class="n2full"><div class="n2faces n2fl">${m.who.map(p=>mzFace(p)).join('')}</div><div class="n2box"><label class="n2kv">Nom<input id="mz_nom" value="${esc(m.nom)}" aria-label="Nom de la Maison"></label><button class="n2kv" data-a="dsPh" data-k="maison">Photo<b>Choisir →</b></button></div><div class="n2box n2gold"><b>Qui voit la Maison ?</b><br>Seulement les membres de la famille. Ni le pasteur, ni les responsables. Un responsable qui envoie une autorisation voit seulement la réponse.</div><button class="n2btn gd" data-a="mzEnter">Entrer dans ma Maison</button></div>`}
const mzGo=k=>{ui.modal=null;ui.view={type:'dsMz',k};render();scrollTo(0,0)};
const mzT=()=>new Date().toTimeString().slice(0,5);
Object.assign(A,{mzOpen:el=>{ui.mzS=(el&&el.dataset&&el.dataset.id)||'';mzGo('home')},mzPick:el=>{ui.mzS=el.dataset.id;render();scrollTo(0,0)},mzMsg:()=>{mzGo('msg');scrollTo(0,document.documentElement.scrollHeight)},mzAdd:()=>mzGo('add'),mzC:el=>{ui.mzc=el.dataset.k;render()},mzNewGo:el=>mzGo(el.dataset.k),
 mzKid:()=>{const n=val('mz_n'),a=parseInt(val('mz_a'),10);if(!n){toast('Écrivez son prénom');return}const P=mz();const born=!P.m;if(born){const f=(ME&&ME.nom)||'';P.m={nom:f?'Famille '+f:'Ma Maison',g:'night',who:[],msg:[],mom:[],sig:[],seen:1}}P.m.who.push({id:uid(),n,a:a>=0?a:'',g:['green','sea','hall','dawn'][P.m.who.length%4],sans:1});mzSave();ui.stack=[];ui.hdepth=0;mzGo(born?'ok':'home');toast(n+' est dans la Maison')},
 mzEnter:()=>{const n=val('mz_nom');if(n)mzM().nom=n;mzSave();mzGo('home')},
 mzYes:el=>{const s=mzM().sig.find(x=>x.id===el.dataset.id);if(!s)return;s.r='oui';s.at=Date.now();mzM().mom.push({id:uid(),d:s.d,h:'',t:s.t,s:s.who+' · autorisé'});mzSave();render();toast('Autorisation donnée')},
 mzNo:el=>{const s=mzM().sig.find(x=>x.id===el.dataset.id);if(!s)return;s.r='non';s.at=Date.now();mzSave();render();toast('Réponse enregistrée : pas cette fois')},
 mzSay:el=>{const t=el.dataset.k;if(!t)return;mzM().msg.push({id:uid(),me:1,h:hm(mzT()),t});mzSave();render();scrollTo(0,document.documentElement.scrollHeight)},
 mzSend:()=>{const t=val('mz_t');if(t)A.mzSay({dataset:{k:t}});const i=document.getElementById('mz_t');if(i)i.focus()},
 mzMomNew:()=>{ui.modal={type:'mzMom'};modal()},
 mzMomOk:()=>{const t=val('mm_t'),d=val('mm_d');if(!t||!d){toast('Écrivez quoi, et quel jour');return}const o={id:uid(),d,h:val('mm_h'),t,s:''};const m=mzM();m.mom.push(o);m.msg.push({id:uid(),mo:o.id});mzSave();ui.modal=null;render();toast('Ajouté, entre vous')}});
document.addEventListener('submit',e=>{if(e.target&&e.target.dataset&&e.target.dataset.a2==='mzF'){e.preventDefault();A.mzSend()}});
{const f=render0;render0=function(){const v=ui.view&&ui.view.type;if(v==='dsMz'||v==='dsRang'){tabs();const top=document.getElementById('top');const h=v==='dsMz'?vMaison():dsRang();document.getElementById('main').innerHTML=h;modal();try{hydrate()}catch(e){}return}f()}}
{const f=header;header=function(){const t=document.getElementById('top');if(t)t.classList.remove('n2mt');return f.apply(this,arguments)}}
{const f=tabs;tabs=function(){f();const v=ui.view&&ui.view.type;if(['dsMz','dsRang','dsProfil','hats'].includes(v)){const T=document.getElementById('tabs');T.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));const j=T.querySelector('[data-k="jour"]');if(j)j.classList.add('on')}document.documentElement.classList.toggle('n2cinq',['cinq','perso'].includes(e5Mode()))}}
/* Mon profil : la photo ouvre déjà ma Maison et mon style ; ici, qui je suis */

/* ---------- Ma semaine ---------- */
dsSlotRow=function(x){const col=x.src==='mz'||x.kind==='perso'&&/repos|famille|protég/i.test(x.title)?'r':['repet','mission','sermon'].includes(x.kind)?'g':'n';return `<button class="dsslot ${col}" ${dsAct(x)}><b>${esc(x.title)}</b><small>${x.time?hm(x.time)+' · ':''}${x.src==='mz'?'En famille':esc((KINDS[x.kind]||KINDS.perso)[0])}</small></button>`};
dsMaSemaine=function(){const c=ui.cal;const t=T();const d=c.d;const ws=wkStart(d),we=addD(ws,6);const L=dsAgenda(ws,we);const N=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];const I=L.filter(x=>x.d===d);const same=wkStart(t)===ws;
 const nx=dsAgenda(addD(d,1),addD(d,21)).filter((x,i,a)=>a.findIndex(y=>y.title===x.title)===i).slice(0,Math.max(2,5-I.length));
 return `<div class="n2wk"><button class="n2ib" data-a="calStep" data-k="-1" aria-label="Semaine d’avant">${N2('<path d="M15 5l-7 7 7 7"/>',20)}</button><span>${same?'Cette semaine':'Du '+esc(fmtS(ws))+' au '+esc(fmtS(we))}</span><button class="n2ib" data-a="calStep" data-k="1" aria-label="Semaine d’après">${N2('<path d="M9 5l7 7-7 7"/>',20)}</button><button class="dslk" data-a="calMode" data-k="mois">Le mois →</button></div>
 <div class="dsweek dsweek2">${N.map((n,i)=>{const dd=addD(ws,i);return `<button data-a="calSel" data-k="${dd}" class="${dd===d?'on':''}${dd===t?' td':''}" aria-label="${esc(fmtL(dd))}">${n}<b>${+dd.slice(8)}</b>${L.some(x=>x.d===dd)?'<i></i>':'<i class="no"></i>'}</button>`}).join('')}</div>
 <div class="dsdayh">${d===t?'Aujourd’hui':esc(fmtL(d))}</div><div class="dsslots">${I.map(dsSlotRow).join('')||'<div class="dsital n2pad">Rien de prévu. Un temps libre est aussi un don.</div>'}</div>
 ${nx.length?`<div class="n2full">${dsH('Ensuite')}${nx.map(x=>dsRow(x.d,x.title,(x.time?hm(x.time)+' · ':'')+(x.src==='mz'?'en famille':(KINDS[x.kind]||KINDS.perso)[0].toLowerCase()),dsAct(x))).join('')}</div>`:''}
 <button class="dsfab" data-a="calAdd" data-k="${d}" aria-label="Ajouter à mon planning le ${esc(fmtS(d))}">+</button>`};
