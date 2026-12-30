/* ============ LA BIBLE, UN ESPACE À PART (30 déc. 2026) ============
   Quatre lieux : Accueil (le verset, reprendre, ce que j'ai gardé), Bible (choisir, chercher, lire), Plans, Découvrir.
   On n'est jamais projeté dans un chapitre : on y entre en touchant un livre, un verset ou « Reprendre ».
   Un verset touché ouvre une seule barre, la même ici et dans la fenêtre : les couleurs d'abord, puis Favori, Noter, Copier, Partager, Comparer.
   Les plans et les sujets sont des listes de passages : aucun commentaire n'est écrit ici. Pas de nombre de jours d'affilée, pas de retard.
   ui.bT = le lieu, ui.bS = la page du lieu, ui.q.bible = le passage ouvert, ui.q.bch = ce que l'on cherche, ui.bPl = la lecture du plan en cours. */
const BBT=[['acc','Accueil'],['lire','Bible'],['plans','Plans'],['dec','Découvrir']];
const BB={saut:'',sh:'',err:0};
const BBI={note:CSI.pen,part:'<path d="M12 15V4M8 8l4-4 4 4M6 12v8h12v-8"/>',cop:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',cmp:'<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>',loup:N2TOOL['search|']};
const BBCOUR='<path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>';

/* ---------- Des listes de passages ---------- */
const BBTH=[
 ['paix','La paix','y','inquiet inquietude stress calme repos',['Jean 14:27','Philippiens 4:6-7','Ésaïe 26:3','Colossiens 3:15','Jean 16:33','Romains 5:1','Psaumes 4:8']],
 ['peur','Quand j’ai peur','b','crainte angoisse courage force',['Ésaïe 41:10','Josué 1:9','Psaumes 27:1','Psaumes 56:3-4','2 Timothée 1:7','1 Jean 4:18','Psaumes 23:4']],
 ['peine','Dans la peine','v','deuil tristesse pleurer consolation mort perte',['Psaumes 34:18','Matthieu 5:4','2 Corinthiens 1:3-4','Jean 11:25-26','Psaumes 147:3','1 Thessaloniciens 4:13-14','Apocalypse 21:4']],
 ['fatigue','Quand je suis fatigué','g','fatigue lassitude decouragement epuise faiblesse force',['Matthieu 11:28-30','Ésaïe 40:29-31','2 Corinthiens 12:9','Galates 6:9','Exode 33:14','Psaumes 73:26','Psaumes 62:1-2']],
 ['foi','La foi','y','croire confiance doute',['Hébreux 11:1','Romains 10:17','Hébreux 11:6','Marc 9:23-24','2 Corinthiens 5:7','Éphésiens 2:8-9','Marc 11:22-24']],
 ['amour','L’amour de Dieu','v','aimer charite pere',['Jean 3:16','Romains 5:8','Romains 8:38-39','1 Jean 4:9-10','Jérémie 31:3','Sophonie 3:17','1 Jean 3:1']],
 ['pardon','Le pardon','g','pardonner offense peche colere rancune reconciliation',['1 Jean 1:9','Éphésiens 4:32','Colossiens 3:13','Matthieu 6:14-15','Psaumes 103:12','Ésaïe 1:18','Matthieu 18:21-22']],
 ['priere','La prière','b','prier demander intercession',['Matthieu 6:9-13','1 Thessaloniciens 5:17-18','Jérémie 33:3','Matthieu 7:7-8','Jacques 5:16','Luc 18:1','Romains 8:26']],
 ['espoir','L’espérance','g','espoir avenir attendre promesse',['Jérémie 29:11','Romains 15:13','Lamentations 3:22-23','Hébreux 10:23','Psaumes 42:5','1 Pierre 1:3','Ésaïe 40:31']],
 ['sagesse','Choisir avec sagesse','y','decision choix direction conseil volonte',['Jacques 1:5','Proverbes 3:5-6','Psaumes 32:8','Psaumes 119:105','Proverbes 2:6','Proverbes 15:22','Romains 12:2']],
 ['famille','La famille','v','enfant mariage couple parent foyer maison',['Josué 24:15','Deutéronome 6:6-7','Genèse 2:24','Éphésiens 6:1-4','Psaumes 127:3','Proverbes 22:6','Psaumes 133:1']],
 ['servir','Servir','b','service ministere travail engagement',['Marc 10:45','1 Pierre 4:10','Galates 5:13','Colossiens 3:23-24','Jean 13:14-15','Matthieu 25:40','1 Corinthiens 15:58']],
 ['joie','La joie','y','rejouir allegresse fete',['Néhémie 8:10','Psaumes 118:24','Philippiens 4:4','Jean 15:11','Psaumes 16:11','Habacuc 3:17-18','Galates 5:22-23']],
 ['merci','Rendre grâce','g','merci gratitude reconnaissance louange louer',['Psaumes 103:1-2','1 Thessaloniciens 5:18','Psaumes 100:4-5','Colossiens 3:17','Psaumes 107:1','Éphésiens 5:20','Jacques 1:17']]];
const BBCH=[50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
const bbTous=a=>BOOKS.flatMap(([b],i)=>i<a?[]:Array.from({length:BBCH[i]},(_,c)=>b+' '+(c+1)));
const bbPart=(L,n)=>Array.from({length:n},(_,i)=>L.slice(Math.floor(i*L.length/n),Math.floor((i+1)*L.length/n)));
const bbUn=(b,n)=>()=>Array.from({length:n},(_,i)=>[b+' '+(i+1)]);
/* clé, nom, rythme, durée, famille, image, les lectures jour par jour */
const BBPL=[
 ['marc','L’Évangile de Marc','un chapitre par jour','16 jours','livre','dawn',bbUn('Marc',16)],
 ['jean','L’Évangile de Jean','un chapitre par jour','21 jours','livre','sea',bbUn('Jean',21)],
 ['actes','Les Actes des Apôtres','un chapitre par jour','28 jours','livre','green',bbUn('Actes',28)],
 ['prov','Les Proverbes','un chapitre par jour','un mois','livre','hall',bbUn('Proverbes',31)],
 ['psau','Tous les Psaumes','cinq psaumes par jour','un mois','livre','night',()=>bbPart(Array.from({length:150},(_,i)=>'Psaumes '+(i+1)),30)],
 ['nt','Le Nouveau Testament','trois chapitres par jour environ','trois mois','long','sea',()=>bbPart(bbTous(39),90)],
 ['tout','Toute la Bible','trois ou quatre chapitres par jour','un an','long','dawn',()=>bbPart(bbTous(0),365)],
 ['d-mont','Le sermon sur la montagne','un passage par jour','7 jours','defi','green',()=>['Matthieu 5:1-16','Matthieu 5:17-32','Matthieu 5:33-48','Matthieu 6:1-18','Matthieu 6:19-34','Matthieu 7:1-14','Matthieu 7:15-29'].map(x=>[x])],
 ['d-renc','Sept rencontres avec Jésus','une rencontre par jour','7 jours','defi','dawn',()=>['Jean 3:1-21','Jean 4:1-42','Jean 5:1-18','Jean 8:1-11','Jean 9:1-41','Jean 11:1-44','Luc 19:1-10'].map(x=>[x])],
 ['d-para','Sept paraboles','une parabole par jour','7 jours','defi','hall',()=>['Matthieu 13:1-23','Matthieu 13:24-43','Luc 10:25-37','Luc 15:1-10','Luc 15:11-32','Matthieu 18:21-35','Matthieu 25:14-30'].map(x=>[x])],
 ['d-psau','Sept psaumes','un psaume par jour','7 jours','defi','night',()=>[1,8,23,27,51,103,139].map(x=>['Psaumes '+x])]];
const bbTh=k=>BBTH.find(x=>x[0]===k);
/* Le message de dimanche : les passages choisis par celui qui a prêché */
function bbDim(){const s=(S.sermons||[]).filter(s=>s.preached||(s.share&&s.share.on)).sort((a,b)=>b.date.localeCompare(a.date))[0];if(!s)return null;const R=String(s.refs||'').split(/[;\n]/).map(x=>x.trim()).filter(x=>x&&rk0(x));return R.length?['m:'+s.id,'Revivre « '+(s.title||'le message')+' »','les passages du message de dimanche',R.length>1?'un par jour':'un passage','defi','dawn',()=>R.map(x=>[x])]:null}
const rk0=q=>{const m=String(q).trim().match(/^([1-3]?\s*[^\d:.,]+?)\s*(\d+)/);return !!(m&&bookOf(m[1]))};
function bbPlan(id){const t=/^t:/.test(id)&&bbTh(id.slice(2));if(t)return [id,t[1],'un passage par jour','7 jours','defi','sea',()=>t[4].map(x=>[x])];const m=/^m:/.test(id)&&(S.sermons||[]).find(s=>s.id===id.slice(2));if(m){const d=bbDim();if(d&&d[0]===id)return d;const R=String(m.refs||'').split(/[;\n]/).map(x=>x.trim()).filter(x=>x&&rk0(x));return R.length?[id,'Revivre « '+(m.title||'le message')+' »','les passages du message','un par jour','defi','dawn',()=>R.map(x=>[x])]:null}return BBPL.find(x=>x[0]===id)||null}
const bbMes=()=>Object.keys(S.bplan||{}).filter(id=>bbPlan(id)&&S.bplan[id].at).sort((a,b)=>(S.bplan[a].z?1:0)-(S.bplan[b].z?1:0)||String(S.bplan[b].vu||S.bplan[b].at).localeCompare(String(S.bplan[a].vu||S.bplan[a].at)));
const bbSuit=(id,J)=>{const d=(S.bplan[id]||{}).d||{};const i=J.findIndex((x,i)=>!d[i]);return i<0?J.length:i};
/* « Jean 3 et 4 », « Matthieu 28 à Marc 2 » */
function bbDit(L){if(L.length<2)return L[0]||'';const c=L.map(biCut),a=c[0],z=c[c.length-1];return a.b===z.b?a.b+' '+a.c+(L.length===2?' et ':' à ')+z.c:L[0]+' à '+L[L.length-1]}

/* ---------- Aller d'un lieu à l'autre ---------- */
function bbRaz(){ui.bT='acc';ui.bS='';ui.q.bible='';ui.q.bch='';ui.bPl=null;ui.bsel=[];BB.saut='';bbShOff()}
{const f=go;go=function(tab){if(tab==='bible')bbRaz();return f.apply(this,arguments)}}
{const f=A.tab;A.tab=function(el){if(el&&el.dataset&&el.dataset.k==='bible'&&ui.tab!=='bible')bbRaz();return f.apply(this,arguments)}}
A.miBi=()=>{ui.modal=null;ui.view=null;bbRaz();ui.tab='bible';render();scrollTo(0,0)};
const bbOu=()=>ui.bT||(ui.q.bible?'lire':'acc');
A.bbT=el=>{bbRaz();ui.bT=el.dataset.k;render();scrollTo(0,0)};
A.bbS=el=>{ui.bS=el.dataset.k;ui.bsel=[];bbShOff();render();scrollTo(0,0)};
/* Choisir un livre depuis une lecture : on revient à la page Bible, au bon livre */
A.bbLiv=el=>{const c=biCut(ui.q.bible);ui.bPl=null;ui.q.bible='';ui.q.bch='';ui.bT='lire';ui.bS='';ui.bsel=[];bbShOff();ui.bBook=el.dataset.k||'';if(!ui.bBook&&c)ui.bTe=bookIdx(c.b)<OT?'at':'nt';render();scrollTo(0,0)};
A.bbTe=el=>{ui.bTe=el.dataset.k;const y=scrollY;render();scrollTo(0,y)};
A.bbBk=el=>{ui.bBook=el.dataset.k||'';if(ui.bBook&&biChaps(ui.bBook)===1)return A.goRef({dataset:{k:ui.bBook+' 1'}});render();scrollTo(0,0)};
function bbOuvre(ref,pl){ui.bsel=[];bbShOff();ui.modal=null;ui.view=null;ui.tab='bible';ui.bT='lire';ui.bS='';ui.bPl=pl||null;const r=lookup(ref),q=r&&r.label&&biCut(r.label)?r.label:'';if(!q||!bookOf((biCut(q)||{}).b||'')){ui.q.bible='';ui.q.bch=ref;render();scrollTo(0,0);return}
 ui.q.bible=q;BB.saut=biCut(q).v&&!pl?q:'';if(!BB.saut)scrollTo(0,0);render();if(!BB.saut)scrollTo(0,0)}
A.goRef=el=>bbOuvre(el.dataset.k);
A.goVerse=el=>bbOuvre(el.dataset.v||el.dataset.k);
A.hlGo=A.goRef;A.bibleNow=()=>bbOuvre(verseOfDay()[0]);
/* Chapitre d'avant ou d'après : on tourne la page, sans allonger le chemin du retour */
A.bbTour=el=>bbOuvre(el.dataset.k);
NAV.push('bbS','goVerse','bbPlVa','hlGo');

/* ---------- Les pages ---------- */
const bbTabs=()=>`<div class="n2tabs mitb bbtb" role="group" aria-label="La Bible">${BBT.map(([a,b])=>`<button class="${a===bbOu()?'on':''}" aria-pressed="${a===bbOu()}" data-a="bbT" data-k="${a}">${b}</button>`).join('')}</div>`;
const bbCh=ph=>`<label class="n2find bbfi">${N2(BBI.loup,20)}<input type="search" data-q="bch" enterkeyhint="search" autocomplete="off" value="${esc(ui.q.bch||'')}" placeholder="${ph}" aria-label="Chercher dans la Bible"></label>`;
const bbTx=ref=>{const v=verVerses(bVer(),ref);if(v&&v.length)return v.map(x=>String(x[1]).trim()).join(' ');return vtext(ref).replace(/(^|\s)\d+ (?=\S)/g,'$1')};
const bbCourt=(t,n=74)=>t.length>n?t.slice(0,n).replace(/\s+\S*$/,'')+'…':t;
const bbLn=(at,t,s,ic,c)=>`<button class="bbln" ${at}><i class="${c||'b'}">${N2(ic,20)}</i><span><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:''}</span><u aria-hidden="true">→</u></button>`;
function vBible(){const k=bVer();if(k!=='ls1910')verLoad(k);if(!BFULL&&!BB.err)bbCharge();const t=bbOu(),s=ui.bS||'';
 if(t==='lire'&&ui.q.bible&&!s){header('La Bible','');return bbLit()}
 if(s){const h=s==='garde'?bbGarde():s.startsWith('pl:')?bbPlPage(s.slice(3)):s.startsWith('th:')?bbThPage(s.slice(3)):'';if(h)return `<div class="bb bbpg">${h}</div>`;ui.bS=''}
 header('La Bible','');return `<div class="bb">${bbTabs()}${t==='lire'?bbLire():t==='plans'?bbPlans():t==='dec'?bbDec():bbAcc()}</div>`}
/* La première fois, la Bible se télécharge ; sans réseau, on le dit et on propose de réessayer */
function bbCharge(){const p=bibleLoad();if(p&&!BB.p){BB.p=1;p.then(()=>{BB.p=0;if(!BFULL){BB.err=1;if(ui.tab==='bible')render()}})}}
A.bbRe=()=>{BB.err=0;render()};
const bbAtt=()=>BB.err&&!BFULL?`<div class="bbvi"><p>La Bible n’est pas encore sur cet appareil, et le réseau ne répond pas.</p><button class="n2btn nv" data-a="bbRe">Réessayer</button></div>`:'<p class="bbvi">La Bible se charge…</p>';

function bbAcc(){const [vr,vt]=verseOfDay(),re=S.profile.bre,P=bbMes().filter(id=>!S.bplan[id].z)[0],F=S.favs.some(f=>f.ref===vr);let L='';
 if(re&&biCut(re))L+=bbLn(`data-a="goRef" data-k="${esc(re)}"`,'Reprendre '+re,'là où je me suis arrêté',ERI.book,'b');else L+=bbLn('data-a="goRef" data-k="Marc 1"','Commencer par Marc 1','l’Évangile le plus court',ERI.book,'b');
 if(P){const J=bbPlan(P)[6](),i=bbSuit(P,J);L+=bbLn(`data-a="bbS" data-k="pl:${esc(P)}"`,bbPlan(P)[1],i<J.length?'prochaine lecture : '+bbDit(J[i]):'tout est lu',ERI.leaf,'g')}else L+=bbLn('data-a="bbT" data-k="plans"','Choisir un plan de lecture','sept jours, un livre, ou toute la Bible',ERI.leaf,'g');
 const H=bbHl()[0],f=favSorted()[0],R=[...(S.revel||[])].sort((a,b)=>b.date.localeCompare(a.date))[0];
 return `<div class="bbac"><div class="bbvj">${erHero('dawn','Verset du jour','«\u00a0'+bbCourt(vt,190).replace(/[;:,]$/,'')+'\u00a0»',vr,`data-a="goRef" data-k="${esc(vr)}"`)}<div class="bbvb"><button data-a="bbFa" data-k="${esc(vr)}" aria-pressed="${F}" class="${F?'on':''}">${N2(BBCOUR,20)}<span>${F?'Gardé':'Garder'}</span></button><button data-a="bbPa" data-k="${esc(vr)}">${N2(BBI.part,20)}<span>Partager</span></button></div></div>
 <div class="bbls">${L}</div>
 <section class="bbsc"><h2>Ce que j’ai gardé</h2><div class="bbls">${bbLn('data-a="bbG" data-k="hl"','Mes versets surlignés',H?bbNom(H.L)+' · '+bbCourt(bbTx(H.L[0]),40):'touchez un verset, puis une couleur',CSI.pen,'y')}${bbLn('data-a="bbG" data-k="fav"','Mes favoris',f?f.ref+' · '+bbCourt(bbTx(f.ref),40):'les passages que je veux retrouver vite',BBCOUR,'r')}${bbLn('data-a="bbG" data-k="rev"','Ce que le Seigneur m’a montré',R?R.ref+' · '+(R.x?'fermé à clé':bbCourt(R.text||'',40)):'à écrire à côté d’un verset, pour moi seul',CSI.star,'v')}</div></section></div>`}

/* Bible : chercher, reprendre, choisir un livre puis un chapitre */
function bbLire(){const q=(ui.q.bch||'').trim();let h=bbCh('Jean 3:16, berger, paix…');if(q)return h+bbRes(q);if(ui.bBook&&biChaps(ui.bBook)){const b=ui.bBook,n=biChaps(b);
  return h+`<div class="bbhd"><button class="dslk" data-a="bbBk" data-k="">‹ Tous les livres</button><h2>${esc(b)}</h2></div><div class="bbcp">${Array.from({length:n},(_,i)=>`<button data-a="goRef" data-k="${esc(b+' '+(i+1))}" aria-label="${esc(b)}, chapitre ${i+1}">${i+1}</button>`).join('')}</div>${bbApr(b)}`}
 if(!BFULL)return h+bbAtt();const re=S.profile.bre,L=biLivres(),nt=(ui.bTe||'nt')==='nt',N=L.filter(b=>bookIdx(b)>=OT&&bookIdx(b)<99),V=L.filter(b=>bookIdx(b)<OT),X=L.filter(b=>bookIdx(b)===99),un=!N.length||!V.length,W=un?N.concat(V):nt?N:V;
 return h+(re&&biCut(re)?`<button class="bbrp" data-a="goRef" data-k="${esc(re)}">${N2(ERI.book,20)}<span>Reprendre <b>${esc(re)}</b></span><u aria-hidden="true">→</u></button>`:'')+(un?'':`<div class="bbsg" role="group" aria-label="Testament">${[['nt','Nouveau Testament'],['at','Ancien Testament']].map(([k,l])=>`<button data-a="bbTe" data-k="${k}" aria-pressed="${nt===(k==='nt')}" class="${nt===(k==='nt')?'on':''}">${l}</button>`).join('')}</div>`)+`<div class="bblv">${W.map(b=>`<button data-a="bbBk" data-k="${esc(b)}">${esc(b)}</button>`).join('')}</div>${X.length&&(!nt||un)?`<h2 class="bbh">Livres deutérocanoniques</h2><div class="bblv">${X.map(b=>`<button data-a="bbBk" data-k="${esc(b)}">${esc(b)}</button>`).join('')}</div>`:''}`}
const bbApr=b=>CTX[b]?`<details class="bbap"><summary>À propos de ce livre</summary><p>${esc(CTX[b])}</p><p class="prs">Repères d’histoire, à compléter par des commentaires publiés et cités.</p></details>`:'';

/* Une seule recherche : un passage, un livre, un sujet, un plan, puis les versets */
function bbCher(q){const sc=ui.bScope||'tout',L=searchAll(q,bVer(),sc);if(L.length)return {L};const M=erN(q).split(/[^a-z0-9]+/).filter(x=>x.length>2);if(M.length<2)return {L:[]};const S0=M.map(m=>new Set());const base=searchAll(M.slice().sort((a,b)=>b.length-a.length)[0],bVer(),sc);return {L:base.filter(([l,t])=>{const n=norm(t);return M.every(m=>n.includes(m))}),M}}
function bbRes(q){const r0=q.replace(/^((?:[1-3]\s*)?[^\d]+?\s*\d+)\s+(\d+)(\s*-\s*\d+)?$/,'$1:$2$3'),r=lookup(r0),vr=(!r||r.missing)&&verLookup(r0),ok=r&&!r.missing?r:vr,n=erN(q);let h='';
 if(ok){const w=bbCourt(ok.verses.map(v=>v[1]).join(' '),120);h+=`<button class="bbpa" data-a="goRef" data-k="${esc(ok.label)}"><b>${esc(ok.label)}</b><span>${esc(w)}</span></button>`}
 const nl=norm(q),LV=/\d\s*$/.test(q)||nl.length<2?[]:biLivres().filter(b=>norm(b).startsWith(nl)||norm(b).replace(/^[1-3]/,'').startsWith(nl)).slice(0,4);
 if(LV.length)h+=`<div class="bblv">${LV.map(b=>`<button data-a="bbBkQ" data-k="${esc(b)}">${esc(b)}</button>`).join('')}</div>`;
 const TH=n.length>2?BBTH.filter(t=>erN(t[1]+' '+t[3]).split(/[^a-z]+/).some(w=>w.length>2&&w.startsWith(n))):[],PL=n.length>2?BBPL.filter(p=>erN(p[1]).split(/[^a-z]+/).some(w=>w.startsWith(n))):[];
 if(TH.length||PL.length)h+=`<div class="bbls">${TH.slice(0,3).map(t=>bbLn(`data-a="bbS" data-k="th:${t[0]}"`,t[1],'sept passages',ERI.sun,t[2])).join('')}${PL.slice(0,3).map(p=>bbLn(`data-a="bbS" data-k="pl:${p[0]}"`,p[1],'plan de lecture, '+p[3],ERI.leaf,'g')).join('')}</div>`;
 if(ok||nl.length<3)return h||'<p class="bbvi">Écrivez au moins trois lettres.</p>';if(!BFULL&&bVer()==='ls1910')return h+bbAtt();
 const {L,M}=bbCher(q),lim=ui.bLim||30,sc=ui.bScope||'tout';if(!L.length&&sc==='tout')return h+(h?'':`<p class="bbvi">Aucun verset avec « ${esc(q)} ». Essayez un seul mot, ou un passage comme « Jean 3 ».</p>`);
 return h+`<div class="bbsg s3" role="group" aria-label="Où chercher">${[['tout','Toute la Bible'],['at','Ancien'],['nt','Nouveau']].map(([k,l])=>`<button data-a="bScope" data-k="${k}" class="${sc===k?'on':''}" aria-pressed="${sc===k}">${l}</button>`).join('')}</div>${L.length?'':`<p class="bbvi">Aucun verset ici avec « ${esc(q)} ».</p>`}<div class="bbre">${L.slice(0,lim).map(([l,t])=>`<button data-a="goVerse" data-k="${esc(l)}" data-v="${esc(l)}"><b>${esc(l)}</b><span>${M?esc(t):markW(t,q)}</span></button>`).join('')}</div>${L.length>lim?'<button class="n2btn bbpl" data-a="bLimMore">Voir d’autres versets</button>':''}`}
A.bbBkQ=el=>{ui.q.bch='';ui.bT='lire';A.bbBk(el)};

/* ---------- Lire ---------- */
const bbCle=(b,c,v)=>b+' '+c+':'+v;
function bbLit(){const c=biCut(ui.q.bible),k=bVer(),ref=c.b+' '+c.c,V=VERS.find(v=>v[0]===k),rtl=V[2]==='he'||V[2]==='syr',P=ui.bPl,cou=P&&c.v&&!P.t,all=k==='ls1910'&&!BFULL?null:verVerses(k,ref),n=biChaps(c.b),z=P&&bbPlan(P.id);
 let tx;if(all===null)tx=bbAtt();else if(!all.length)tx=`<div class="bbvi"><p>Ce passage n’est pas dans cette version.</p><button class="n2btn nv" data-a="bVerSet" data-k="ls1910">Lire en Louis Segond</button></div>`;
 else{const W=cou?all.filter(v=>+v[0]>=c.v&&+v[0]<=c.z):all,H=S.hl||{},R=(S.revel||[]).map(v=>rk(v.ref)).filter(x=>x&&x.b===c.b&&x.c===c.c&&x.z<900);
  if(S.profile.bre!==ref&&!cou){S.profile.bre=ref;save()}const D=S.bibleDays||(S.bibleDays={});if(!D[T()]){D[T()]=1;save()}
  tx=`<article class="bbtx${S.profile.bln?' ln':''} z${S.profile.bsz||2}"${rtl?` dir="rtl" lang="${V[2]}"`:V[2]==='grc'?' lang="grc"':''}>${W.map(([v,t])=>{const q=bbCle(c.b,c.c,v),h=(H[q]||{}).c,s=(ui.bsel||[]).includes(q),nt=R.some(x=>+v>=x.a&&+v<=x.z);return `<span class="bbv${h?' hl-'+h:''}${s?' sel':''}" role="button" tabindex="0" aria-pressed="${s}" data-a="bbV" data-v="${v}" data-k="${esc(q)}"><sup>${v}</sup>${nt?`<em class="bbno" role="img" aria-label="J’ai écrit ici">${N2(CSI.star,13)}</em>`:''}${esc(String(t).trim())} </span>`}).join('')}</article>`}
 let bas='';if(P&&z&&all&&all.length){const J=z[6]()[P.i]||[],sv=J[P.k+1];bas=`<div class="bbfi2">${cou?`<button class="dslk" data-a="bbEnt">Lire tout le chapitre</button>`:''}${sv?`<button class="n2btn nv" data-a="bbPlVa" data-id="${esc(P.id)}" data-i="${P.i}" data-k="${P.k+1}">Suite : ${esc(sv)}</button>`:`<button class="n2btn nv" data-a="bbLu">J’ai lu</button>`}</div>`}
 else if(all&&all.length&&c.c<n)bas=`<div class="bbfi2"><button class="n2btn" data-a="bbTour" data-k="${esc(c.b+' '+(c.c+1))}">${esc(c.b+' '+(c.c+1))} →</button></div>`;
 const RV=revFor(cou?ui.q.bible:ref);
 return `<div class="bb bbrd" data-keep="1" data-noclip="1">${bbTabs()}<div class="bbbr">${P?'':`<button data-a="bbTour" data-k="${esc(c.b+' '+(c.c-1))}" aria-label="Chapitre précédent"${c.c<2?' disabled':''}>‹</button>`}<button class="bbpk" data-a="bbLiv" data-k="" aria-label="${esc(ref)}, choisir un autre livre">${esc(cou?c.b+' '+c.c+':'+c.v+(c.z>c.v?'-'+c.z:''):ref)}<i aria-hidden="true">▾</i></button>${P?'':`<button data-a="bbTour" data-k="${esc(c.b+' '+(c.c+1))}" aria-label="Chapitre suivant"${c.c>=n?' disabled':''}>›</button>`}<button class="bbve" data-a="bbSh" data-k="ver" aria-label="Version : ${esc(V[1])}">${esc(VSH[k])}</button><button class="bbaa" data-a="bbSh" data-k="aa" aria-label="Taille et présentation du texte">Aa</button></div>${tx}${bas}${RV.length?`<section class="bbsc"><h2>Ce que le Seigneur m’a montré</h2>${RV.map(revItem).join('')}</section>`:''}${all&&all.length?bbApr(c.b):''}</div>`}
A.bbEnt=()=>{const y=scrollY;ui.bPl={...ui.bPl,t:1};render();scrollTo(0,y)};

/* ---------- La barre du verset ---------- */
const bbSelN=()=>(ui.bsel||[]).length;
/* Même couleur, versets qui se suivent : une seule référence */
function bbNom(K){const g={};K.forEach(k=>{const m=k.match(/^(.+):(\d+)$/);if(m)(g[m[1]]=g[m[1]]||[]).push(+m[2])});return Object.entries(g).map(([c,v])=>{v.sort((a,b)=>a-b);const o=[];v.forEach(x=>{const d=o[o.length-1];if(d&&d[1]===x-1)d[1]=x;else o.push([x,x])});return c+':'+o.map(([a,z])=>a===z?a:a+'-'+z).join(', ')}).join(' ; ')}
const bbCoul=(K,act)=>{const H=S.hl||{},C=[...new Set(K.map(k=>(H[k]||{}).c||''))],u=C.length===1?C[0]:'';return `<div class="bbco" role="group" aria-label="Surligner">${HLC.map(([c,l])=>`<button class="c-${c}${u===c?' on':''}" data-a="${act}" data-k="${c}" aria-pressed="${u===c}" aria-label="${u===c?'Enlever le '+l.toLowerCase():'Surligner en '+l.toLowerCase()}">${u===c?'✕':''}</button>`).join('')}</div>`};
/* Surligner un verset déjà de cette couleur l'enlève */
function bbPeint(K,c){const H=S.hl||(S.hl={}),off=K.every(k=>(H[k]||{}).c===c),at=Date.now();K.forEach(k=>{if(off)delete H[k];else H[k]={c,at}});save();return !off}
function bbBarre(){const K=ui.bsel||[],nom=bbNom(K),F=S.favs.some(f=>f.ref===nom),b=(a,ic,l,on)=>`<button data-a="${a}"${on===undefined?'':` aria-pressed="${on}" class="${on?'on':''}"`}>${N2(ic,22)}<span>${l}</span></button>`;
 return `<div class="bbsh0"><b>${esc(nom)}</b><button class="bbx" data-a="bbShX" aria-label="Fermer">✕</button></div>${bbCoul(K,'bbHl')}<div class="bbac2">${b('bbFav',BBCOUR,F?'Gardé':'Favori',F)}${b('bbNote',BBI.note,'Noter')}${b('bbCop',BBI.cop,'Copier')}${b('bbPart',BBI.part,'Partager')}${b('bbCmp',BBI.cmp,'Comparer')}</div>`}
function bbSh(h,l,k){let e=document.getElementById('bbSh');const neuf=!e;if(!e){e=document.createElement('div');e.id='bbSh';e.setAttribute('role','region');document.body.append(e)}e.className=k==='v'?'v':'';e.setAttribute('aria-label',l);e.innerHTML=h;BB.sh=k;document.documentElement.classList.add('bbon');if(neuf&&typeof rtRepere==='function')rtRepere()}
function bbShOff(){const e=document.getElementById('bbSh');if(!e)return;e.remove();BB.sh='';document.documentElement.classList.remove('bbon');rtRange()}
/* Pour le geste retour (65) */
function bbOuv(){return !!document.getElementById('bbSh')}
function bbMarq(){document.querySelectorAll('.bbtx .bbv').forEach(x=>{const k=x.dataset.k,h=((S.hl||{})[k]||{}).c,s=(ui.bsel||[]).includes(k);x.className='bbv'+(h?' hl-'+h:'')+(s?' sel':'');x.setAttribute('aria-pressed',s)})}
A.bbV=el=>{const L=ui.bsel||(ui.bsel=[]),i=L.indexOf(el.dataset.k);if(i<0)L.push(el.dataset.k);else L.splice(i,1);bbMarq();if(!L.length)return bbShOff();bbSh(bbBarre(),'Verset choisi','v');
 /* Le verset touché reste visible au-dessus de la barre */
 const e=document.getElementById('bbSh').getBoundingClientRect(),r=el.getBoundingClientRect();if(innerWidth<1000&&r.bottom>e.top-8&&r.height<e.top-150)scrollBy({top:r.bottom-e.top+20,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})};
A.bbShX=()=>{ui.bsel=[];bbMarq();bbShOff()};
A.bbHl=el=>{bbPeint(ui.bsel||[],el.dataset.k);A.bbShX()};
const bbFavT=ref=>{const h=S.favs.some(f=>f.ref===ref);S.favs=h?S.favs.filter(f=>f.ref!==ref):[...S.favs,{ref,pin:false}];save();toast(h?'Retiré des favoris':'Gardé dans mes favoris');return !h};
A.bbFav=()=>{bbNom(ui.bsel).split(' ; ').forEach(x=>{const L=x.split(', ');if(L.length<2)return bbFavT(x);const c=L[0].replace(/:.*/,'');L.forEach((y,i)=>bbFavT(i?c+':'+y:y))});A.bbShX()};
A.bbFa=el=>{bbFavT(el.dataset.k);const y=scrollY;render();scrollTo(0,y)};
A.bbNote=()=>{const r=selRefs()[0];A.bbShX();A.revel({dataset:{k:r}})};
async function bbCopie(t){try{await navigator.clipboard.writeText(t);toast('Verset copié')}catch(e){toast('La copie n’est pas possible sur cet appareil')}}
async function bbPartage(t){if(navigator.share){try{await navigator.share({text:t})}catch(e){}return}window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}
const bbCite=K=>{const k=bVer(),L=K.map(x=>verVerses(k,x)||[]).flat().map(v=>String(v[1]).trim());return '« '+L.join(' ')+' »\n'+bbNom(K)+' ('+VSH[k]+')'};
const bbTri=()=>[...ui.bsel].sort((a,b)=>+a.split(':').pop()-+b.split(':').pop());
A.bbCop=()=>{const t=bbCite(bbTri());A.bbShX();bbCopie(t)};A.bbPart=()=>{const t=bbCite(bbTri());A.bbShX();bbPartage(t)};
A.bbPa=el=>bbPartage('« '+bbTx(el.dataset.k)+' »\n'+el.dataset.k);
/* Les autres versions du même verset, l'une sous l'autre */
const bbTete=t=>`<div class="bbsh0"><b>${t}</b><button class="bbx" data-a="bbShX" aria-label="Fermer">✕</button></div>`;
A.bbCmp=()=>{const K=bbTri(),L=VERS.filter(v=>v[3]==='Français'||bCmp().includes(v[0])),X=VERS.filter(v=>!L.includes(v));const des=()=>{if(BB.sh!=='cmp')return;const T0=L.map(v=>{const o=v[0]==='ls1910'?BFULL:VB[v[0]],t=o?K.map(k=>verVerses(v[0],k)||[]).flat().map(x=>x[1]).join(' '):null,he=v[2]==='he'||v[2]==='syr';return `<div class="bbcm"><b>${esc(v[1].replace(/ \(1923.*/,' (1923)').replace(/ · .*/,''))}</b><p${he?' dir="rtl"':''}>${t===null?'…':t?esc(t):'Ce passage n’est pas dans cette version.'}</p></div>`}).join('');document.querySelector('#bbSh .bbde').innerHTML=T0+`<div class="bbvs">${X.map(v=>`<button data-a="bbCmA" data-k="${v[0]}">+ ${esc(VSH[v[0]])}</button>`).join('')}</div>`};
 BB.des=des;BB.cmp=L;BB.cmx=X;bbSh(bbTete(esc(bbNom(K)))+'<div class="bbde"></div>','Comparer les versions','cmp');des();L.forEach(v=>verLoad(v[0])&&verLoad(v[0]).then(des,()=>{}))};
A.bbCmA=el=>{const v=VERS.find(x=>x[0]===el.dataset.k);BB.cmp.push(v);BB.cmx.splice(BB.cmx.indexOf(v),1);BB.des();const p=verLoad(v[0]);if(p)p.then(()=>BB.des())};
/* Version, et lecture sans Internet, au même endroit */
A.bbSh=el=>{ui.bsel=[];bbMarq();const k=el.dataset.k,D=bdlGet();
 if(k==='ver'){const g=n=>`<h3>${n}</h3>${VERS.filter(v=>v[3]===n).map(v=>`<button class="bbvr${v[0]===bVer()?' on':''}" data-a="bbVer" data-k="${v[0]}" aria-pressed="${v[0]===bVer()}"><span><b>${esc(v[1].replace(/ \(1923.*/,' (1923)').replace(/ \((Anc|Nouv).*/,''))}</b><small>${v[0]==='crampon'?'avec les livres deutérocanoniques · ':v[0]==='hebreu'?'Ancien Testament · ':v[3]!=='Français'?'Nouveau Testament · ':''}${D[v[0]]?'se lit sans Internet':'à télécharger, '+VSIZE[v[0]]}</small></span>${v[0]===bVer()?N2('<path d="M5 12.5l4.500 4.500L19 7"/>',20):''}</button>`).join('')}`;return bbSh(bbTete('Choisir une version')+`<div class="bbde">${g('Français')}${g('Langues originales')}<p class="prs">Une version choisie une fois reste sur cet appareil et se lit sans Internet. Toutes sont libres de droits.</p></div>`,'Choisir une version','ver')}
 const z=S.profile.bsz||2;bbSh(bbTete('Le texte')+`<div class="bbde"><div class="bbsg" role="group" aria-label="Taille du texte">${[[1,'Petit'],[2,'Normal'],[3,'Grand'],[4,'Géant']].map(([n,l])=>`<button data-a="bbSz" data-k="${n}" class="${z===n?'on':''}" aria-pressed="${z===n}">${l}</button>`).join('')}</div><div class="bbsg" role="group" aria-label="Présentation">${[['','À la suite'],['1','Un verset par ligne']].map(([n,l])=>`<button data-a="bbLnS" data-k="${n}" class="${!!S.profile.bln===!!n?'on':''}" aria-pressed="${!!S.profile.bln===!!n}">${l}</button>`).join('')}</div><button class="bbvr" data-a="bbSh" data-k="ver"><span><b>Version : ${esc(VERS.find(v=>v[0]===bVer())[1].replace(/ \(.*/,''))}</b></span><u aria-hidden="true">→</u></button></div>`,'Taille et présentation','aa')};
A.bbVer=el=>{bbShOff();A.bVerSet(el)};
{const f=A.bVerSet;A.bVerSet=el=>{const y=scrollY;f(el);scrollTo(0,y)}}
A.bbSz=el=>{S.profile.bsz=+el.dataset.k;save();const y=scrollY;render();scrollTo(0,y);A.bbSh({dataset:{k:'aa'}})};
A.bbLnS=el=>{S.profile.bln=el.dataset.k?1:0;save();const y=scrollY;render();scrollTo(0,y);A.bbSh({dataset:{k:'aa'}})};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bbOuv()&&!ui.modal&&!BIW.on){e.preventDefault();e.stopPropagation();A.bbShX()}},true);
/* Toucher à côté ferme les réglages ; un autre verset s'ajoute au choix */
document.addEventListener('click',e=>{if(!bbOuv()||e.target.closest('#bbSh,.bbv,[data-a=bbSh]'))return;if(e.target.closest('[data-a]')&&!e.target.closest('#main'))return;A.bbShX()},true);
/* Glisser d'un côté à l'autre pour tourner la page (pas depuis le bord : c'est le geste retour du téléphone) */
{let x=0,y=0,ok=0;document.addEventListener('touchstart',e=>{const t=e.touches[0];ok=e.touches.length===1&&!ui.bPl&&!!e.target.closest('.bbtx')&&t.clientX>32&&t.clientX<innerWidth-32;x=t.clientX;y=t.clientY},{passive:true});
document.addEventListener('touchend',e=>{if(!ok)return;ok=0;const t=e.changedTouches[0],dx=t.clientX-x;if(Math.abs(dx)<80||Math.abs(t.clientY-y)>45||String(getSelection()||''))return;const b=document.querySelector('.bbbr [aria-label="Chapitre '+(dx<0?'suivant':'précédent')+'"]');if(b&&!b.disabled)A.bbTour(b)},{passive:true})}

/* ---------- Ce que j'ai gardé ---------- */
function bbHl(){const H=S.hl||{},g={};Object.keys(H).forEach(k=>{const m=k.match(/^(.+):(\d+)$/);if(!m)return;const x=m[1]+'|'+H[k].c+'|'+H[k].at;(g[x]=g[x]||{L:[],c:H[k].c,at:H[k].at}).L.push(k)});return Object.values(g).sort((a,b)=>b.at-a.at).map(x=>({...x,L:x.L.sort((a,b)=>+a.split(':').pop()-+b.split(':').pop())}))}
A.bbG=el=>{ui.bG=el.dataset.k;ui.hlF='';ui.bS='garde';render();scrollTo(0,0)};NAV.push('bbG');
/* Depuis « Mes révélations » : les surlignés, les favoris et les notes, sans chercher dans la Bible */
A.bbGd=()=>{ui.modal=null;ui.view=null;bbRaz();ui.tab='bible';ui.bG='hl';ui.hlF='';ui.bS='garde';render();scrollTo(0,0)};NAV.push('bbGd');
A.bbGt=el=>{ui.bG=el.dataset.k;ui.hlF='';ui.hlN=0;render()};
A.hlFilt=el=>{ui.hlF=ui.hlF===el.dataset.k?'':el.dataset.k;render()};
function bbGarde(){header('Ce que j’ai gardé','');const g=ui.bG||'hl',vide=(a,b)=>`<div class="bbvi"><b>${a}</b><p>${b}</p><button class="n2btn nv" data-a="goRef" data-k="${esc(S.profile.bre||'Marc 1')}">Ouvrir ${esc(S.profile.bre||'Marc 1')}</button></div>`;
 let h=`<div class="bbsg s3 gd" role="group" aria-label="Ce que j’ai gardé">${[['hl','Surlignés'],['fav','Favoris'],['rev','Ce que le Seigneur m’a montré']].map(([k,l])=>`<button data-a="bbGt" data-k="${k}" class="${g===k?'on':''}" aria-pressed="${g===k}">${l}</button>`).join('')}</div>`;
 if(g==='hl'){const L=bbHl(),C=HLC.filter(([c])=>L.some(x=>x.c===c)),f=ui.hlF,W=L.filter(x=>!f||x.c===f),n=ui.hlN||30;if(!L.length)return h+vide('Rien de surligné pour l’instant.','Ouvrez un chapitre, touchez un verset, puis une couleur.');
  return h+(C.length>1?`<div class="bbco pt" role="group" aria-label="Choisir une couleur">${C.map(([c,l])=>`<button class="c-${c}${f===c?' on':''}" data-a="hlFilt" data-k="${c}" aria-pressed="${f===c}" aria-label="${l}"></button>`).join('')}</div>`:'')+`<div class="bbre">${W.slice(0,n).map(x=>{const r=bbNom(x.L);return `<button class="t-${x.c}" data-a="goVerse" data-k="${esc(r)}" data-v="${esc(r)}"><b>${esc(r)}</b><span>${esc(bbCourt(x.L.map(bbTx).join(' '),220))}</span></button>`}).join('')}</div>${W.length>n?'<button class="n2btn bbpl" data-a="hlMore">Voir la suite</button>':''}`}
 if(g==='fav'){const L=favSorted();return h+(L.length?`<div class="bbre">${L.map(f=>`<button data-a="goVerse" data-k="${esc(f.ref)}" data-v="${esc(f.ref)}"><b>${esc(f.ref)}${f.pin?' · épinglé':''}</b><span>${esc(bbCourt(bbTx(f.ref),220))}</span></button>`).join('')}</div><button class="n2btn bbpl" data-a="favAll">Ranger ou retirer</button>`:vide('Pas encore de favori.','Touchez un verset, puis « Favori ».'))}
 const R=[...(S.revel||[])].sort((a,b)=>b.date.localeCompare(a.date));return h+(R.length?`<p class="prs">Visible de vous seul.</p>${R.map(revItem).join('')}`:vide('Rien d’écrit pour l’instant.','Touchez un verset, puis « Noter » : gardez ce que Dieu vous enseigne à travers lui.'))}

/* ---------- Plans ---------- */
const bbPc=p=>{const s=(S.bplan||{})[p[0]],on=s&&s.at;return `<button class="bbpc" data-a="bbS" data-k="pl:${esc(p[0])}"><span class="dsimg ${p[5]}" aria-hidden="true">${DSHILLS}</span><b>${esc(p[1])}</b><small>${on?(s.z?'en pause':'en cours'):esc(p[3])}</small></button>`};
function bbPlans(){const M=bbMes(),d=bbDim(),G=(t,L)=>`<section class="bbsc"><h2>${t}</h2><div class="bbgl">${L.map(bbPc).join('')}</div></section>`,in7=BBPL.filter(p=>p[4]==='defi');
 return (M.length?`<section class="bbsc"><h2>Mes plans</h2><div class="bbls">${M.map(id=>{const p=bbPlan(id),J=p[6](),i=bbSuit(id,J);return bbLn(`data-a="bbS" data-k="pl:${esc(id)}"`,p[1],S.bplan[id].z?'en pause':i<J.length?'prochaine lecture : '+bbDit(J[i]):'tout est lu',ERI.leaf,S.bplan[id].z?'n':'g')}).join('')}</div></section>`:'<p class="bbin">Choisissez une lecture. Vous avancez à votre pas : un jour manqué n’est pas un retard.</p>')
 +G('Pour une semaine',(d&&!M.includes(d[0])?[d]:[]).concat(in7))+G('Un livre entier',BBPL.filter(p=>p[4]==='livre'))+G('Un long chemin',BBPL.filter(p=>p[4]==='long'))}
function bbPlPage(id){const p=bbPlan(id);if(!p)return '';header(p[1],'');const J=p[6](),s=(S.bplan||{})[id],on=s&&s.at,d=on&&s.d||{},i=on?bbSuit(id,J):0,fini=on&&i>=J.length,auj=on&&Object.values(d).includes(T()),tout=ui.bPt===id,a=tout?0:Math.min(i,Math.max(0,J.length-5)),W=J.map((x,n)=>[x,n]).slice(a,tout?J.length:a+5),lu=n=>`data-a="bbPlVa" data-id="${esc(id)}" data-i="${n}" data-k="0"`;
 return `<p class="bbin">${esc(p[2].replace(/^./,c=>c.toUpperCase()))}, ${esc(p[3])}.</p>${fini?`<div class="bbvi"><b>Vous avez tout lu.</b><p>Que cette parole demeure en vous.</p></div>`:`${auj?'<p class="bbok">C’est lu pour aujourd’hui. Vous pouvez vous arrêter là, ou continuer.</p>':''}<button class="n2btn nv bbgo" ${lu(i)}>${on?auj?'Continuer':'Lire':'Commencer'} : ${esc(bbDit(J[i]))}</button>`}
 <div class="bbjr">${W.map(([x,n])=>`<div class="${n===i&&!fini?'ici':''}"><button class="bbck${d[n]?' on':''}" data-a="bbCk" data-id="${esc(id)}" data-i="${n}" aria-pressed="${!!d[n]}" aria-label="${esc(bbDit(x))} : ${d[n]?'lu':'à lire'}">${d[n]?N2('<path d="M5 12.5l4.500 4.500L19 7"/>',16):''}</button><button class="bbjl" ${lu(n)}>${esc(bbDit(x))}</button></div>`).join('')}</div>${J.length>5?`<button class="dslk" data-a="bbPt" data-k="${tout?'':esc(id)}">${tout?'Réduire la liste':'Voir toutes les lectures'}</button>`:''}
 <div class="bbac2 pl"><button data-a="bbInv" data-k="${esc(id)}">${N2(BBI.part,22)}<span>Lire à plusieurs</span></button>${on&&!fini?`<button data-a="bbPz" data-k="${esc(id)}">${N2(s.z?'<path d="M8 5l11 7-11 7z"/>':'<path d="M8 5v14M16 5v14"/>',22)}<span>${s.z?'Reprendre':'Mettre en pause'}</span></button>`:''}${on?`<button data-a="bbAr" data-k="${esc(id)}">${N2('<path d="M6 6l12 12M18 6L6 18"/>',22)}<span>${fini?'Retirer':'Arrêter'}</span></button>`:''}</div>`}
A.bbPt=el=>{ui.bPt=el.dataset.k;const y=scrollY;render();scrollTo(0,y)};
const bbPS=id=>{const o=S.bplan||(S.bplan={}),s=o[id]||(o[id]={});if(!s.at)s.at=T();if(!s.d)s.d={};return s};
A.bbPlVa=el=>{const id=el.dataset.id,i=+el.dataset.i,k=+el.dataset.k,p=bbPlan(id);if(!p)return;const s=bbPS(id);s.z=0;s.vu=new Date().toISOString();save();bbOuvre(p[6]()[i][k],{id,i,k})};
/* La lecture finie ramène au plan, par le même chemin */
A.bbLu=()=>{const P=ui.bPl;if(!P)return;const s=bbPS(P.id);s.d[P.i]=T();s.vu=new Date().toISOString();save();while(ui.stack.length){const t=ui.stack[ui.stack.length-1];if(t.tab==='bible'&&!t.view&&t.bT==='lire'&&t.bPl)popNav();else break}const t=ui.stack[ui.stack.length-1];if(t&&t.tab==='bible'&&!t.view&&t.bS==='pl:'+P.id)popNav();else{bbRaz();ui.bT='plans';ui.bS='pl:'+P.id}ui.bPl=null;render();scrollTo(0,0)};
A.bbCk=el=>{const s=bbPS(el.dataset.id),i=el.dataset.i;if(s.d[i])delete s.d[i];else s.d[i]=T();save();const y=scrollY;render();scrollTo(0,y)};
A.bbPz=el=>{const s=bbPS(el.dataset.k);s.z=s.z?0:1;save();render()};
A.bbAr=el=>{const id=el.dataset.k;pending=()=>{delete S.bplan[id]};ui.modal={type:'confirm',title:'Arrêter ce plan ?',text:'Les lectures cochées seront oubliées. Vos versets surlignés, vos favoris et ce que vous avez écrit restent.',ok:'Arrêter'};modal()};
A.bbInv=el=>{const p=bbPlan(el.dataset.k);bbPartage('Je lis « '+p[1]+' » dans la Bible : '+p[2]+', '+p[3]+'. On le lit ensemble ? On commence par '+bbDit(p[6]()[0])+'.')};

/* ---------- Découvrir ---------- */
function bbDec(){const q=(ui.q.bch||'').trim(),h=bbCh('un sujet, un mot, un plan…');if(q)return h+bbRes(q);
 return h+`<section class="bbsc"><h2>Que dit la Bible sur…</h2><div class="bbth">${BBTH.map(t=>`<button class="${t[2]}" data-a="bbS" data-k="th:${t[0]}">${esc(t[1])}</button>`).join('')}</div></section><section class="bbsc"><h2>Un défi de sept jours</h2><div class="bbgl">${BBPL.filter(p=>p[4]==='defi').map(bbPc).join('')}</div></section><section class="bbsc"><h2>Par où commencer ?</h2><div class="bbls">${bbLn('data-a="goRef" data-k="Marc 1"','Marc','la vie de Jésus, en seize chapitres',ERI.book,'b')}${bbLn('data-a="goRef" data-k="Psaumes 23"','Les Psaumes','des prières pour chaque moment',ERI.pray,'y')}${bbLn('data-a="goRef" data-k="Proverbes 1"','Les Proverbes','la sagesse pour la vie de tous les jours',ERI.leaf,'g')}</div></section>`}
function bbThPage(k){const t=bbTh(k);if(!t)return '';header(t[1],'');return `<div class="bbre">${t[4].map(r=>`<button data-a="goVerse" data-k="${esc(r)}" data-v="${esc(r)}"><b>${esc(r)}</b><span>${esc(bbTx(r)||(BFULL?'':'…'))}</span></button>`).join('')}</div><button class="n2btn nv bbgo" data-a="bbS" data-k="pl:t:${k}">Les lire en sept jours</button>`}

/* ---------- La tête de page, et le verset cherché bien en vue ---------- */
{const f=agTop;agTop=function(){f.apply(this,arguments);const top=document.getElementById('top');if(!top)return;const ici=!ui.view&&ui.tab==='bible'&&!cpageParam();top.classList.toggle('bbtp',ici&&bbOu()==='lire'&&!!ui.q.bible&&!ui.bS);if(!ici)return;const s=top.querySelector('.sub');if(s&&(ui.bS||top.matches('.bbtp')))s.textContent='La Bible'}}
{const f=render;render=function(){const r=f.apply(this,arguments);if(bbOuv()&&(ui.tab!=='bible'||ui.view||ui.modal||!document.querySelector('.bbrd')))bbShOff();
 if(BB.saut&&!ui.view&&ui.tab==='bible'){const c=biCut(BB.saut.split(', ')[0]),x=c&&document.querySelector('.bbtx [data-v="'+c.v+'"]');if(x){const L=[...document.querySelectorAll('.bbtx .bbv')].filter(e=>+e.dataset.v>=c.v&&+e.dataset.v<=(c.z||c.v));BB.saut='';L.forEach(e=>e.classList.add('vu'));const va=()=>{if(x.isConnected)scrollTo(0,Math.max(0,x.getBoundingClientRect().top+scrollY-innerHeight*.28))};va();requestAnimationFrame(va);setTimeout(()=>L.forEach(e=>e.classList.remove('vu')),2600)}}
 return r}}
OU.splice(OU.findIndex(x=>x[0].test('la bible')),1);
/* Fenêtre : les mêmes couleurs, tout de suite sous la main */
A.biHl=el=>{const c=el.dataset.k;bbPeint(BIW.sel.map(n=>BIW.ref+':'+n),c);BIW.sel=[];const s=document.querySelector('#biBox .bico'),y=s.scrollTop;biDes();s.scrollTop=y};
A.biNote=()=>{const L=[...BIW.sel].sort((a,b)=>a-b),r=(biSelT()||{}).lab;if(!L.length||!r)return;const v=r.split(', ')[0];A.biOff();A.revel({dataset:{k:v}})};
