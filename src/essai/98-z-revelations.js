/* ============ CE QUE LE SEIGNEUR M'A MONTRÉ ============
   Une seule sorte de note, écrite dans la Bible ou librement. Tout est facultatif sauf le texte : passages (refs), prédications (sids),
   moment (src). Une note reliée paraît toute seule sous ses versets et dans ses messages : la même, jamais une copie.
   ref et sermonId restent remplis avec le premier passage et le premier message, pour ce qui a été écrit avant. */
const RVSRC=[['lis','en lisant'],['preche','en écoutant une prédication'],['prie','en priant'],['jour','dans la journée']];
function rvR(v){return Array.isArray(v.refs)?v.refs:v.ref?[v.ref]:[]}
function rvS(v){return Array.isArray(v.sids)?v.sids:v.sermonId?[v.sermonId]:[]}
function rvPose(v,R,L){if(R){v.refs=[...new Set(R)];v.ref=v.refs[0]||''}if(L){v.sids=[...new Set(L)];v.sermonId=v.sids[0]||''}return v}
const rvSrcN=v=>(RVSRC.find(x=>x[0]===v.src)||[])[1]||'';
/* Un passage comme on le dirait : « jean 10 3 », « 1 cor 13:4-7 », « ps 23 ». Rien si le livre, le chapitre ou le verset n'existe pas. */
function rvN(q){const m=String(q||'').trim().match(/^([1-3]?\s*[^\d:.,;]+?)\.?\s*(\d+)(?:\s*(?:[:.,v]|\s)\s*(\d+)(?:\s*(?:-|à)\s*(\d+))?)?$/i);if(!m)return null;const b=bookOf(m[1]);if(!b)return null;
 let c=+m[2],a=m[3]?+m[3]:0,z=m[4]?+m[4]:a;const B=BIBLE[b]||{};if(BFULL){const n=Object.keys(B).length;if(!a&&n===1&&c>1){a=z=c;c=1}if(!B[c]||a&&(!B[c][a]||!B[c][z]||z<a))return null}
 return {b,c,a:a||1,z:a?z:999,label:b+' '+c+(a?':'+a+(z>a?'-'+z:''):'')}}
const rvPar=(a,b)=>{const i=x=>BOOKS.findIndex(y=>y[0]===x.b);return i(a)-i(b)||a.c-b.c||a.a-b.a};
const rvRefs=s=>String(s||'').split(/[;\n]/).map(rvN).filter(Boolean);
function rvL(){return (S.revel||[]).filter(v=>!v.vide).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)))}
const rvTouche=(v,R)=>rvR(v).some(r=>{const k=rvN(r);return R.some(x=>overlap(x,k))});
const rvMsg=()=>miMin()&&!isAsst()?S.sermons.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))):[];
/* Tout ce qui, chez moi, parle de ces passages */
function rvSur(refs){const R=refs.map(rvN).filter(Boolean);return {v:rvL().filter(v=>rvTouche(v,R)),s:rvMsg().filter(s=>rvRefs(s.refs).some(k=>R.some(x=>overlap(x,k)))),n:rvNotes().filter(n=>rvPre(n)&&rvTouche(n,R))}}
/* Deux mondes : les notes de tous les jours (courses, choses à faire, pensées) restent dans « Mes notes », sans étoile et hors de la Bible ;
   les paroles reçues et ce qui prépare une prédication se retrouvent depuis un verset. « Pour une prédication » : liée à un message, ou rangée dans le dossier Prédications. */
const rvNotes=()=>(isAsst()?[]:miMin()?S.notes||[]:mpN()).filter(n=>!n.bx&&!n.vide);
const rvPre=n=>n.so==='pred'||n.so!=='cours'&&(!!(n.sermonId&&sermon(n.sermonId))||fpath(n.folder||'').some(f=>f.name==='Prédications'));
const rvNo=n=>n.x?'Fermé à clé':[n.title,n.body].filter(Boolean).join(' : ')||'Sans titre';
const rvNi=(n,a)=>{const s=n.sermonId&&sermon(n.sermonId);return `<button class="rvi" ${a||`data-a="${miMin()?'openNote':'mpNote'}"`} data-id="${esc(n.id)}"><span class="rvt">${esc(bbCourt(rvNo(n),200))}</span>${rvR(n).length&&!a?`<span class="rvc">${rvR(n).map(r=>`<i>${esc(r)}</i>`).join('')}</span>`:''}<small>${esc([dayLbl(n.updated),s?'«\u00a0'+(s.title||'Sans titre')+'\u00a0»':'',n.bx?fpath(n.folder).map(f=>f.name).join(' › '):''].filter(Boolean).join(' · '))}</small></button>`};
/* Trois sortes, trois titres, partout les mêmes */
const rvDeux=(N,a)=>[['Pour une prédication',N.filter(rvPre)],['Mes notes',N.filter(n=>!rvPre(n))]].map(([t,L])=>L.length?`<h3 class="rvg">${t}</h3>${L.map(n=>rvNi(n,a)).join('')}`:'').join('');
const rvTx=v=>{if(!v.x)return v.text||'';const d=nzLit(v);return d&&d.b||''};
const rvClos=v=>!!v.x&&!rvTx(v);
const rvBib=()=>{if(!BFULL){const p=bibleLoad();if(p)p.then(()=>{if(ui.view&&/^(nzr|rv[vql])$/.test(ui.view.type)&&!document.activeElement.matches('input,textarea'))render()})}};

/* ---------- Une note dans une liste : on la touche, elle s'ouvre ---------- */
revItem=function(v){const L=rvS(v).map(sermon).filter(Boolean),t=rvTx(v);return `<button class="rvi" data-a="nzRev" data-id="${esc(v.id)}"><span class="rvt">${rvClos(v)?'Fermé à clé':esc(bbCourt(t,230))}</span>${rvR(v).length?`<span class="rvc">${rvR(v).map(r=>`<i>${esc(r)}</i>`).join('')}</span>`:''}<small>${esc([dayLbl(v.date),rvSrcN(v),L.length?'«\u00a0'+(L[0].title||'Sans titre')+'\u00a0»':'',v.x&&!rvClos(v)?'fermé à clé':''].filter(Boolean).join(' · '))}</small></button>`};

/* ---------- La liste, rangée de trois façons ---------- */
const rvCh=(ph)=>`<label class="n2find bbfi">${N2(BBI.loup,20)}<input type="search" data-q="rv" enterkeyhint="search" autocomplete="off" value="${esc(ui.q.rv||'')}" placeholder="${ph}" aria-label="${ph}"></label>`;
const rvQui=(v,q)=>{const t=norm([rvTx(v),...rvR(v),rvSrcN(v),...rvS(v).map(sermon).filter(Boolean).map(s=>s.title)].join(' '));return q.split(/\s+/).filter(Boolean).every(w=>t.includes(norm(w)))};
function rvListe(){const q=(ui.q.rv||'').trim(),k=ui.rvT==='s'&&!rvMsg().length?'d':ui.rvT||'d',T0=rvL(),L=q?T0.filter(v=>rvQui(v,q)):T0,G=(t,W)=>W.length?`<h3 class="rvg">${t}</h3>${W.map(v=>revItem(v)).join('')}`:'';let h='';
 if(!T0.length)return `<div class="bbvi"><b>Rien d’écrit pour l’instant.</b><p>Dans la Bible, touchez un verset, puis « Noter ». Ou écrivez librement : le passage peut venir plus tard.</p></div>`;
 if(T0.length||q)h+=rvCh('Un mot dont je me souviens');
 h+=`<div class="bbsg" role="group" aria-label="Ranger par">${[['d','Date'],['p','Passage'],...(rvMsg().length?[['s','Prédication']]:[])].map(([a,l])=>`<button data-a="rvT" data-k="${a}" class="${k===a?'on':''}" aria-pressed="${k===a}">${l}</button>`).join('')}</div>`;
 if(!L.length)h+=`<div class="bbvi"><p>Aucune note avec ces mots.${T0.some(rvClos)?' Celles fermées à clé se cherchent après votre code.':''}</p></div>`;
 else if(k==='p'){const M=new Map();L.forEach(v=>rvR(v).forEach(r=>{const x=rvN(r)||{b:'',c:0,a:0,label:r};if(!M.has(x.label))M.set(x.label,{x,W:[]});M.get(x.label).W.push(v)}));h+=[...M.values()].sort((a,b)=>rvPar(a.x,b.x)).map(g=>G(esc(g.x.label),g.W)).join('')+G('Sans passage pour l’instant',L.filter(v=>!rvR(v).length))}
 else if(k==='s')h+=rvMsg().map(s=>G('« '+esc(s.title||'Sans titre')+' »',L.filter(v=>rvS(v).includes(s.id)))).join('')+G('Pas encore dans une prédication',L.filter(v=>!rvS(v).some(sermon)));
 else h+=`<div class="ecls">${ecTour(L,'rv'+q,v=>revItem(v))}</div>`;
 return `<div class="rvls">${h}</div>`}
A.rvT=el=>{ui.rvT=el.dataset.k;const y=scrollY;render();scrollTo(0,y)};
const RVN='Ce que le Seigneur m’a montré',rvLieu=()=>ui.tab==='bible'?'La Bible':miMin()?'Mes révélations':'Mon parcours';
function vRvs(){dsTitle(rvLieu(),RVN,'');return `<div class="cuw prw rvw"><button class="n2btn nv prgo" data-a="rvNew">Écrire ce que je reçois</button>${rvListe()}<p class="prs">Visible de vous seul.</p></div>`}
A.rvs=()=>{ui.modal=null;ui.q.rv='';ui.ecT=null;ui.rvO='';ui.view={type:'rvs'};render();scrollTo(0,0)};

/* ---------- Écrire, relire, relier : une seule feuille ---------- */
A.rvNew=el=>{const d=(el&&el.dataset)||{},v=rvPose({id:uid(),text:'',date:T(),src:d.k?'lis':'',vide:1},d.k?d.k.split(' ; '):[],d.s?[d.s]:[]);S.revel.push(v);ui.modal=null;ui.rvA='';ui.view={type:'nzr',id:v.id,neuf:1};render();scrollTo(0,0);const e=document.getElementById('nz_b');if(e)e.focus({preventScroll:true})};
function vNzr(v){const w=ui.view,n=w.neuf;dsTitle(rvLieu(),n?'J’écris':'Ma note',n?'':[dayLbl(v.date),rvSrcN(v)].filter(Boolean).join(' · '));
 if((v.x||ui.nzw===v.id)&&nzPorte())return `<div class="cuw prw">${nzClos(v)}</div>`;const d=v.x?nzLit(v):{b:v.text};if(!d)return `<div class="cuw prw">${nzRien(v,d)}</div>`;rvBib();
 const R=rvR(v),L=rvS(v).map(sermon).filter(Boolean),M=rvMsg().filter(s=>!L.includes(s)),pu=(a,l,x,o)=>`<span class="rvp"><button ${a}>${esc(l)}</button><button class="x" ${x} aria-label="Retirer ${esc(o||l)}">✕</button></span>`;
 return `<div class="cuw prw rvw"><section class="card" data-keep="1" data-noclip="1"><label class="f" for="nz_b" style="margin-top:0">Ce que j’ai reçu</label><textarea id="nz_b" rows="${n?5:7}" ${v.x?`data-nz="${esc(v.id)}:b"`:`data-f="revel:${esc(v.id)}:text"`} placeholder="Une parole, une pensée, une phrase…">${esc(d.b)}</textarea></section>${n?'<button class="n2btn nv prgo" data-a="rvGarde">Enregistrer</button><p class="prs">Le reste est facultatif et peut attendre.</p>':''}
 <section class="card" data-keep="1" data-noclip="1"><h2>${R.length>1?'Passages':'Passage'}</h2>${R.length?`<div class="rvps">${R.map((r,i)=>pu(`data-a="goVerse" data-k="${esc(r)}" data-v="${esc(r)}"`,r,`data-a="rvPx" data-i="${i}"`)).join('')}</div>`:''}<label class="f" for="rvAd">${R.length?'Un autre passage':'Si vous en avez un, maintenant ou plus tard'}</label><input id="rvAd" autocomplete="off" enterkeyhint="done" value="${esc(ui.rvA||'')}" placeholder="jean 10 3"><div id="rvPv">${rvVoir(ui.rvA)}</div></section>
 ${rvMsg().length?`<section class="card" data-keep="1" data-noclip="1"><h2>Prédications</h2>${L.length?`<div class="rvps">${L.map(s=>pu(`data-a="openSermon" data-id="${esc(s.id)}"`,s.title||'Sans titre',`data-a="rvSx" data-s="${esc(s.id)}"`)).join('')}</div>`:''}<label class="f" for="rvAs">Relier à une prédication</label><select id="rvAs"><option value="">Choisir…</option>${M.map(s=>`<option value="${esc(s.id)}">${esc(s.title||'Sans titre')} (${fmtS(s.date)})</option>`).join('')}</select></section>`:''}
 <section class="card" data-keep="1" data-noclip="1"><h2>C’est venu…</h2><div class="rvcs" role="group" aria-label="C’est venu">${RVSRC.map(([k,l])=>`<button class="chip ${v.src===k?'on':''}" data-a="rvSr" data-k="${k}" aria-pressed="${v.src===k}">${l}</button>`).join('')}</div></section>
 ${n?'<p class="prs">Visible de vous seul.</p>':`${miMin()||v.x?nzCase(v):'<p class="prs">Visible de vous seul.</p>'}<div class="row2"><button class="danger" data-a="nzDel" data-id="${esc(v.id)}">Supprimer</button></div>`}</div>`}
let rvIci=()=>(S.revel||[]).find(v=>v.id===(ui.view||{}).id);
const rvRe=()=>{const y=scrollY;save();render();scrollTo(0,y)};
function rvVoir(q){q=String(q||'').trim();if(!q)return '';const r=rvN(q);if(!r)return /\d/.test(q)?'<p class="prs">Ce passage n’existe pas. Essayez par exemple « jean 10 3 ».</p>':'';const t=vtext(r.label);return `<div class="rvv"><b>${esc(r.label)}</b>${t?`<div class="scripture">${esc(bbCourt(t,260))}</div>`:''}<button class="n2btn nv" data-a="rvAdd">Relier à ${r.z<900?'ce verset':'ce chapitre'}</button></div>`}
document.addEventListener('input',e=>{if(e.target.id!=='rvAd')return;ui.rvA=e.target.value;document.getElementById('rvPv').innerHTML=rvVoir(ui.rvA)});
document.addEventListener('keydown',e=>{if(e.target.id==='rvAd'&&e.key==='Enter'){e.preventDefault();A.rvAdd()}});
document.addEventListener('change',e=>{if(e.target.id!=='rvAs'||!e.target.value)return;const v=rvIci();if(!v)return;rvPose(v,null,[...rvS(v),e.target.value]);rvRe();toast('Reliée à cette prédication')});
A.rvAdd=()=>{const v=rvIci(),r=rvN(ui.rvA);if(!v||!r)return;rvPose(v,[...rvR(v),r.label]);ui.rvA='';rvRe();toast('Reliée à '+r.label)};
A.rvPx=el=>{const v=rvIci();if(!v)return;rvPose(v,rvR(v).filter((_,i)=>i!==+el.dataset.i));rvRe()};
A.rvSx=el=>{const v=rvIci();if(!v)return;rvPose(v,null,rvS(v).filter(x=>x!==el.dataset.s));rvRe()};
A.rvSr=el=>{const v=rvIci();if(!v)return;v.src=v.src===el.dataset.k?'':el.dataset.k;rvRe()};
A.rvGarde=()=>{const v=rvIci(),e=document.getElementById('nz_b');if(v&&!v.x&&!String(v.text).trim()){if(e)e.focus();toast('Écrivez d’abord quelques mots');return}save();A.back();toast('Enregistré')};
{const f=A.nzRev;A.nzRev=el=>{ui.rvA='';f(el)}}
/* Une feuille laissée vide disparaît ; ce qui était écrit dans « Mon parcours » rejoint la même liste, sans rien effacer */
let rvVu=null;
{const f=render0;render0=function(){if(S&&S.revel){const id=(ui.view||{}).id;if(S.revel.some(v=>v.vide&&v.id!==id))S.revel=S.revel.filter(v=>!v.vide||v.id===id);
  if(rvVu!==S&&S.days){rvVu=S;let n=0;Object.entries(S.days).forEach(([d,x])=>{const t=x&&String(x.revelation||'').trim();if(!t||x.rvj)return;x.rvj=1;n=1;if(!S.revel.some(v=>v.id==='j'+d))S.revel.push(rvPose({id:'j'+d,text:t,date:d,src:''},[],[]))});if(n)save()}}
 const w=ui.view,g=w&&{rvs:vRvs,rvv:vRvv,rvq:vRvq,rvl:vRvl,nzr:()=>{const v=rvIci();return v&&vNzr(v)}}[w.type];if(!g)return f.apply(this,arguments);tabs();const h=g(w);if(h){document.getElementById('main').innerHTML=h;modal();hydrate();postRender();return}ui.view=null;return f.apply(this,arguments)}}

/* ---------- Depuis un verset : tout ce que j'ai dessus ---------- */
const rvSel=K=>bbNom(K).split(' ; ').flatMap(x=>{const L=x.split(', ');const c=L[0].replace(/:.*/,'');return L.map((y,i)=>i?c+':'+y:y)}).filter(Boolean);
function rvLigne(K){const R=rvSel(K),o=rvSur(R),n=o.v.length+o.n.length,m=o.s.length,l=(a,b,c)=>`<button class="rvln" data-a="${a}"><span>${b}<small>${c}</small></span><u aria-hidden="true">→</u></button>`;
 return n||m?l('rvVa',K.length>1?'Ce que j’ai sur ces versets':'Ce que j’ai sur ce verset',[n?'mes notes':'',m?m>1?'mes prédications':'une prédication':''].filter(Boolean).join(', ')):rvL().length||(S.notes||[]).length?l('rvVq','Retrouver une note',K.length>1?'et la relier à ces versets':'et la relier à ce verset'):''}
A.rvVa=()=>{const r=rvSel(bbTri());A.bbShX();ui.view={type:'rvv',refs:r};render();scrollTo(0,0)};
A.rvVq=()=>{const r=rvSel(bbTri());A.bbShX();rvCherche({refs:r})};
A.rvQ=el=>rvCherche(el.dataset.s?{s:el.dataset.s}:{refs:el.dataset.k.split(' ; ')});
function rvCherche(o){ui.modal=null;ui.q.rv='';ui.rvF='';ui.rvMo='';ui.rvMn=0;ui.view={type:'rvq',...o};render();scrollTo(0,0);const e=document.querySelector('[data-q=rv]');if(e)e.focus({preventScroll:true})}
const rvMs=s=>`<button class="rvi" data-a="openSermon" data-id="${esc(s.id)}"><b>${esc(s.title||'Sans titre')}</b><small>${s.preached?'prêché le':'pour le'} ${esc(fmtS(s.date))}</small></button>`;
function vRvv(w){rvBib();const o=rvSur(w.refs),n=w.refs.join(' ; '),un=w.refs.length===1&&(rvN(w.refs[0])||{}).a===(rvN(w.refs[0])||{}).z;dsTitle('La Bible',un?'Ce que j’ai sur ce verset':'Ce que j’ai sur ces versets',n);
 const K=w.refs.map(rvN).filter(Boolean).flatMap(r=>r.z<900?[...Array(r.z-r.a+1)].map((_,i)=>r.b+' '+r.c+':'+(r.a+i)):[]),h=K.map(k=>(S.hl||{})[k]).find(Boolean),F=w.refs.some(r=>S.favs.some(f=>f.ref===r)),inf=[h?'surligné le '+fmtS(ds(new Date(h.at))):'',F?'dans mes favoris':''].filter(Boolean).join(' · ');
 return `<div class="cuw prw rvw"><button class="rvver" data-a="goVerse" data-k="${esc(w.refs[0])}" data-v="${esc(w.refs[0])}"><span class="${h?'rvh hl-'+h.c:''}">${esc(w.refs.map(r=>vtext(r)).join(' ')||'…')}</span></button>${inf?`<p class="prs">${esc(inf.replace(/^./,c=>c.toUpperCase()))}</p>`:''}
 ${o.v.length?`<h3 class="rvg">${RVN}</h3>${o.v.map(v=>revItem(v)).join('')}`:''}${o.s.length?`<h3 class="rvg">Mes prédications</h3>${o.s.map(rvMs).join('')}`:''}${rvDeux(o.n)}${!o.v.length&&!o.s.length&&!o.n.length?'<p class="prs">Rien d’écrit ici pour l’instant.</p>':''}
 <button class="n2btn nv prgo" data-a="rvNew" data-k="${esc(n)}">${o.v.length?'Noter autre chose':'Noter'}</button><button class="n2btn ol rv2" data-a="rvQ" data-k="${esc(n)}">Retrouver une note et la relier</button></div>`}

/* ---------- Je me souviens d'une note : la retrouver, la relire, la relier ---------- */
const rvDit=w=>w.s?'« '+((sermon(w.s)||{}).title||'cette prédication')+' »':w.refs.join(' ; ');
const rvDeja=(v,w)=>w.s?rvS(v).includes(w.s):w.refs.every(r=>rvR(v).includes(r));
/* Les notes ordinaires aussi : c'est là que beaucoup de paroles reçues ont été écrites */
const rvLibres=()=>rvNotes().filter(n=>!n.x&&(n.title||n.body));
const rvMois=d=>{const [y,m]=String(d).split('-');return new Date(+y,+m-1,1).toLocaleDateString('fr-FR',{month:'long',year:'numeric'})};
function vRvq(w){dsTitle(w.s?'Mes prédications':'La Bible','Retrouver une note','Pour '+rvDit(w));const q=(ui.q.rv||'').trim(),T0=rvL().filter(v=>!rvDeja(v,w)),Mo=[...new Set(T0.map(v=>String(v.date).slice(0,7)))],Sr=RVSRC.filter(([k])=>T0.some(v=>v.src===k)),L=T0.filter(v=>(!q||rvQui(v,q))&&(!ui.rvF||v.src===ui.rvF)&&(!ui.rvMo||String(v.date).startsWith(ui.rvMo))),mots=q.split(/\s+/).filter(Boolean),N=ui.rvF||ui.rvMo?[]:rvLibres().filter(n=>q&&(rvPre(n)||ui.rvMn&&(w.s||!(n.imgs||[]).length))&&!(w.s?n.sermonId===w.s:w.refs.every(r=>rvR(n).includes(r)))&&mots.every(x=>norm(n.title+' '+n.body).includes(norm(x)))).slice(0,20),va=(h,id,n)=>h.replace('data-a="nzRev"',`data-a="rvOu"${n?' data-n="1"':''}`);
 return `<div class="cuw prw rvw">${rvCh('Un mot suffit')}${Sr.length>1||Mo.length>1?`<div class="rvcs">${Sr.length>1?Sr.map(([k,l])=>`<button class="chip ${ui.rvF===k?'on':''}" data-a="rvFi" data-k="${k}" aria-pressed="${ui.rvF===k}">${l}</button>`).join(''):''}${Mo.length>1?`<select id="rvMo" aria-label="Quand"><option value="">Tous les mois</option>${Mo.map(m=>`<option value="${m}"${ui.rvMo===m?' selected':''}>${esc(rvMois(m))}</option>`).join('')}</select>`:''}</div>`:''}
 <div class="rvls">${L.length&&N.length?`<h3 class="rvg">${RVN}</h3>`:''}${L.slice(0,30).map(v=>va(revItem(v))).join('')}${rvDeux(N,'data-a="rvOu" data-n="1"')}
 ${q&&!ui.rvMn&&!ui.rvF&&!ui.rvMo&&rvLibres().some(n=>!rvPre(n))?`<button class="n2btn ol rv2" data-a="rvMn">Chercher aussi dans mes notes de tous les jours</button>`:''}${!L.length&&!N.length?`<div class="bbvi"><p>${q||ui.rvF||ui.rvMo?'Rien avec ces mots. Essayez un autre mot, plus court.':rvLibres().length?'Tapez un mot dont vous vous souvenez.':'Vous n’avez pas encore d’autre note.'}</p></div>`:''}</div>${rvL().some(rvClos)?`<p class="prs">Les notes fermées à clé se cherchent après votre code.</p>${csL('Ouvrir avec mon code','data-a="cfPage"')}`:''}</div>`}
A.rvMn=()=>{ui.rvMn=1;render()};
A.rvFi=el=>{ui.rvF=ui.rvF===el.dataset.k?'':el.dataset.k;render()};
document.addEventListener('change',e=>{if(e.target.id==='rvMo'){ui.rvMo=e.target.value;render()}});
A.rvOu=el=>{const w=ui.view;ui.view={type:'rvl',id:el.dataset.id,n:el.dataset.n||'',refs:w.refs,s:w.s};render();scrollTo(0,0)};
function vRvl(w){rvBib();const n=w.n&&rvLibres().find(x=>x.id===w.id),au=n&&w.s&&n.sermonId&&sermon(n.sermonId),v=n?{date:n.created||n.updated}:rvIci();if(!v)return '';dsTitle(w.s?'Mes prédications':'La Bible','Ma note',[n?(rvPre(n)?'Pour une prédication':'Mes notes'):'',dayLbl(v.date),n?'':rvSrcN(v)].filter(Boolean).join(' · '));
 const t=n?[n.title,n.body].filter(Boolean).join('\n\n'):rvClos(v)?'Fermé à clé':rvTx(v),R=rvR(n||v);
 return `<div class="cuw prw rvw"><section class="card" data-keep="1" data-noclip="1"><p class="rvlu">${esc(t)}</p>${R.length?`<span class="rvc">${R.map(r=>`<i>${esc(r)}</i>`).join('')}</span>`:''}</section>${au?`<p class="prs">Cette note est déjà pour « ${esc(au.title||'Sans titre')} ».</p><button class="n2btn ol rv2" data-a="openNote" data-id="${esc(n.id)}">Ouvrir la note</button>`:`<h3 class="rvg">Je la relie à</h3><section class="card" data-keep="1" data-noclip="1"><b>${esc(rvDit(w))}</b>${w.s?'':`<div class="scripture">${esc(bbCourt(w.refs.map(r=>vtext(r)).join(' '),260))}</div>`}</section><button class="n2btn nv prgo" data-a="rvLi">Relier à ${w.s?'cette prédication':w.refs.length>1||/-/.test(w.refs[0])?'ces versets':'ce verset'}</button>${n?`<p class="prs">${w.s?'Elle paraîtra dans les notes liées de cette prédication.':rvPre(n)?'Elle reste avec sa prédication.':'Elle quittera vos notes de tous les jours pour « '+RVN+' ».'}</p>`:''}`}</div>`}
/* Sur demande seulement : une note simple devient une parole reçue */
function rvPrend(n){const v=rvPose({id:uid(),text:[n.title,n.body].filter(Boolean).join('\n\n'),date:n.created||n.updated||T(),src:''},rvR(n),[]);S.revel.push(v);S.notes=S.notes.filter(x=>x.id!==n.id);return v}
A.rvLi=()=>{const w=ui.view,n0=w.n&&rvLibres().find(x=>x.id===w.id),pr=n0&&!w.s&&!rvPre(n0),n=pr?null:n0,v=n||(pr?rvPrend(n0):rvIci());if(!v)return;const R=rvR(v),L=rvS(v),av=v.sermonId||'';if(n){if(w.s){if(av&&sermon(av))return;n.sermonId=w.s}else n.refs=[...new Set([...R,...w.refs])]}else rvPose(v,w.s?null:[...R,...w.refs],w.s?[...L,w.s]:null);save();
 const dans=t=>t&&t.view&&/^rv[vql]$/.test(t.view.type);while(ui.stack.length&&dans(ui.stack[ui.stack.length-1]))popNav();popNav();if(!w.s&&ui.tab==='bible'&&!ui.view)BB.saut=w.refs[0];render();
 rvAnn('Reliée à '+rvDit(w),()=>{if(pr){S.revel=S.revel.filter(x=>x.id!==v.id);S.notes.push(n0)}else if(n){const x=S.notes.find(y=>y.id===n.id);if(x){x.refs=R;x.sermonId=av}}else{const x=S.revel.find(y=>y.id===v.id);if(x)rvPose(x,R,L)}})};
/* Ce qui vient d'être fait se défait d'un geste, pendant quelques secondes */
let rvDe=null,rvTo=0,rvOuA='';
const rvSig=()=>[ui.tab,(ui.view||{}).type,(ui.view||{}).id,ui.q.bible].join('|');
/* On passe à autre chose : la proposition d'annuler s'en va */
{const f=postRender;postRender=function(){const e=document.getElementById('rvAn');if(e&&rvSig()!==rvOuA){e.remove();rvDe=null}return f.apply(this,arguments)}}
function rvAnn(t,f){const o=document.getElementById('rvAn');if(o)o.remove();const e=document.createElement('div');e.id='rvAn';e.setAttribute('role','status');e.innerHTML=`<span>${esc(String(t).replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»'))}</span><button data-a="rvAnn">Annuler</button>`;document.body.append(e);rvDe=f;rvOuA=rvSig();clearTimeout(rvTo);rvTo=setTimeout(()=>{e.remove();rvDe=null},8000)}
A.rvAnn=()=>{const f=rvDe,e=document.getElementById('rvAn');rvDe=null;if(e)e.remove();if(!f)return;f();const y=scrollY;save();render();scrollTo(0,y)};
A.rvRg=el=>{const n=rvLibres().find(x=>x.id===el.dataset.id);if(!n)return;rvPrend(n);save();const y=popNav();render();scrollTo(0,y||0);const id=S.revel[S.revel.length-1].id;rvAnn('Rangée dans « '+RVN+' »',()=>{S.revel=S.revel.filter(x=>x.id!==id);S.notes.push(n)})};
{const f=vNote;vNote=function(n){const h=f(n),R=rvR(n),k='<section class="card"><label class="f" style="margin-top:0">Dossier',i=h.indexOf(k);if(i<0||!rvNotes().includes(n))return h;
 return h.slice(0,i)+(R.length?`<section class="card rvw" data-keep="2" data-noclip="1"><h2>${R.length>1?'Passages':'Passage'}</h2><div class="rvps">${R.map((r,j)=>`<span class="rvp"><button data-a="goVerse" data-k="${esc(r)}" data-v="${esc(r)}">${esc(r)}</button><button class="x" data-a="rvNx" data-id="${esc(n.id)}" data-i="${j}" aria-label="Retirer ${esc(r)}">✕</button></span>`).join('')}</div></section>`:'')+(rvLibres().includes(n)&&!rvPre(n)&&!(n.imgs||[]).length?`<section class="card" data-keep="1" data-noclip="1"><button class="btn2" style="width:100%" data-a="rvRg" data-id="${esc(n.id)}">Ranger dans « ${RVN} »</button><p class="prs">Pour une parole reçue. Vous pourrez la relier à des versets et à vos messages.</p></section>`:'')+h.slice(i)}}
A.rvNx=el=>{const n=S.notes.find(x=>x.id===el.dataset.id);if(!n)return;n.refs=rvR(n).filter((_,i)=>i!==+el.dataset.i);rvRe()};

/* ---------- En préparant un message ---------- */
function rvSer(s){const R=rvRefs(s.refs),D=rvL().filter(v=>rvS(v).includes(s.id)),P=R.length?rvL().filter(v=>!D.includes(v)&&rvTouche(v,R)):[],N=R.length?rvNotes().filter(n=>rvPre(n)&&n.sermonId!==s.id&&rvTouche(n,R)):[],M=R.length?rvMsg().filter(x=>x.id!==s.id&&rvRefs(x.refs).some(k=>R.some(y=>overlap(y,k)))):[],it=(v,on)=>`<div class="rvse">${revItem(v)}<button class="chip ${on?'on':''}" data-a="rvPr" data-id="${esc(v.id)}" data-s="${esc(s.id)}" aria-pressed="${on}">${on?'Prise dans cette prédication':'Prendre dans cette prédication'}</button></div>`;
 return `${D.length?`<h3 class="rvg">${RVN}</h3>${D.map(v=>it(v,true)).join('')}`:''}${P.length?`<h3 class="rvg">J’ai déjà noté sur ces passages</h3>${P.map(v=>it(v,false)).join('')}`:''}${rvDeux(N)}${M.length?`<h3 class="rvg">Sur ces passages, dans d’autres prédications</h3>${M.slice(0,5).map(rvMs).join('')}`:''}${rvL().length||(S.notes||[]).length?`<button class="btn2" style="width:100%;margin-top:10px" data-a="rvQ" data-s="${esc(s.id)}">Retrouver une note</button>`:''}`}
function rvSerMaj(id){const e=document.getElementById('rvSer'),s=sermon(id);if(e&&s)e.innerHTML=rvSer(s)}
A.rvPr=el=>{const v=S.revel.find(x=>x.id===el.dataset.id),i=el.dataset.s;if(!v)return;const L=rvS(v);rvPose(v,null,L.includes(i)?L.filter(x=>x!==i):[...L,i]);save();rvSerMaj(i)};
NAV.push('rvs','rvNew','rvVa','rvVq','rvQ','rvOu','biSur');
/* Depuis la petite fenêtre de la Bible */
A.biSur=()=>{const r=rvSel([...BIW.sel].sort((a,b)=>a-b).map(n=>BIW.ref+':'+n));A.biOff();ui.modal=null;ui.view={type:'rvv',refs:r};render();scrollTo(0,0)};

/* ---------- La loupe : un mot, et l'on retrouve sa note sans savoir où elle est ---------- */
A.loupe=()=>{ui.modal=null;ui.q.glob='';ui.sAll='';A.search()};NAV.push('loupe');
{const f=postRender;postRender=function(){f.apply(this,arguments);if(innerWidth>=1000)return;const a=document.querySelector('#top .bihb')||ui.tab==='bible'&&!ui.view&&document.querySelector('#top .row2 .dsav');const o=document.getElementById('top'),l=!!a&&!document.querySelector('#top .hb');if(o)o.classList.toggle('alp',l);if(l&&!document.querySelector('.lphb'))a.insertAdjacentHTML('beforebegin',`<button class="cxhb lphb" data-a="loupe" aria-label="Rechercher">${N2(BBI.loup,22)}</button>`)}}
{const f=dskNav;dskNav=function(){f.apply(this,arguments);const c=document.querySelector('nav.tabs .dsk .bidk');if(c&&!c.querySelector('.lpdk'))c.insertAdjacentHTML('afterbegin',`<button class="lpdk" data-a="loupe">${N2(BBI.loup,20)}<span>Rechercher</span></button>`)}}
