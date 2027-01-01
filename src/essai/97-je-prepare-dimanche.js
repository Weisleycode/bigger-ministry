/* ---------- Je prépare dimanche : la louange, de la liste à la scène ----------
   Qui conduit choisit les chants du prochain culte : tonalité, qui fait quoi, son mot, la grille d'accords. Un seul envoi à l'équipe.
   La liste voyage dans le message d'équipe qui existe déjà (kind poll, rep:1, champ ch) : le serveur ne la donne qu'à l'équipe, aucune règle ne change.
   Le musicien prépare sa part : ses repères, sa tonalité et ses notes restent dans son compte (S.jp). Il dit où il en est s'il le veut.
   Les paroles ne sont pas gardées ici : elles appartiennent à leurs auteurs. Seulement les accords et la structure. */
const JPK='chant',jpEd=()=>dCanEdit(JPK),jpIn=()=>jpEd()||mySvc().some(x=>x.k===JPK);
const jpMs=()=>S.jp||(S.jp={});
const jpU=u=>/^https:\/\/[^\s"'<>]{4,400}$/i.test(String(u||'').trim())?String(u).trim():'';
const jpT=(x,n)=>String(x==null?'':x).slice(0,n);
const jpB=b=>{b=Math.round(+b||0);return b>=30&&b<=220?b:0};
/* Une liste reçue n'est jamais crue telle quelle */
function jpLis(p){const c=p&&p.ch;if(!c||!/^\d{4}-\d\d-\d\d$/.test(c.d||'')||!Array.isArray(c.L))return null;const r=c.r||{};return {d:c.d,u:+c.u||0,r:/^\d{4}-\d\d-\d\d$/.test(r.d||'')?{d:r.d,h:/^\d\d:\d\d$/.test(r.h||'')?r.h:'',l:jpT(r.l,120)}:null,L:c.L.slice(0,20).map(x=>({t:jpT(x.t,120),k:jpT(x.k,12),q:jpT(x.q,160),te:jpT(x.te,40),m:jpT(x.m,400),l:jpU(x.l),ac:jpT(x.ac,1500),b:jpB(x.b),s:JPM[x.s]?x.s:'',pt:jpU(x.pt)})).filter(x=>x.t)}}
const jpEnv=d=>{pollSeed();return S.polls.filter(p=>p.aud==='dept:'+JPK&&p.ch&&p.ch.d===d&&!p.closed).sort((a,b)=>(+b.ch.u||0)-(+a.ch.u||0))[0]||null};
/* Les prochains cultes ; sans calendrier, le prochain dimanche */
const jpDs=()=>{const L=[...new Set(cuList().map(x=>x.d))].slice(0,4);return L.length?L:[nextSunday()]};
const jpJ=()=>{const v=ui.view||{},L=jpDs();if(v.type==='jp'&&v.d)return v.d;if(!jpEd())return L.find(d=>jpEnv(d))||L[0];return L[0]};
/* ---------- La liste de qui conduit : S.setlists, déjà lue par le conducteur du culte ---------- */
const jpSl=d=>(S.setlists||(S.setlists={}))[d]||(S.setlists[d]=[]),jpSo=id=>(S.songs||[]).find(x=>x.id===id)||{};
const jpRe=d=>((S.jpR||{})[d])||null;
/* Un adjoint reprend la liste déjà envoyée au lieu d'une page vide */
function jpReprend(d){const p=jpEnv(d),c=p&&jpLis(p);if(!c||jpSl(d).length||(S.jpR||{})[d+'v'])return;c.L.forEach(x=>{let s=(S.songs||(S.songs=[])).find(y=>norm(y.title)===norm(x.t));if(!s){s={id:'s'+uid(),title:x.t,key:x.k,author:'',notes:''};S.songs.push(s)}jpSl(d).push({songId:s.id,lead:x.q,k:x.k,te:x.te,m:x.m,l:x.l,ac:x.ac,b:x.b,s:x.s,pt:x.pt})});if(c.r)(S.jpR||(S.jpR={}))[d]={...c.r}}
const jpRow=x=>{const s=jpSo(x.songId);return {t:s.title||'',k:x.k==null?s.key||'':x.k,q:x.lead||'',te:x.te||'',m:x.m||'',l:jpU(x.l==null?s.url:x.l),ac:x.ac==null?s.ac||'':x.ac,b:jpB(x.b==null?s.b:x.b),s:x.s==null?s.s||'':x.s,pt:jpU(x.pt==null?s.pt:x.pt)}};
const jpCh=d=>({L:jpSl(d).map(jpRow).filter(x=>x.t),r:jpRe(d)});
const jpSg=c=>JSON.stringify([c.L,c.r&&c.r.d?[c.r.d,c.r.h||'',c.r.l||'']:0]);
const jpPareil=d=>{const p=jpEnv(d);return !!p&&jpSg(jpLis(p))===jpSg(jpCh(d))};
const jpQ=c=>[`Les chants du ${fmtL(c.d)} :`,...c.L.map((x,i)=>(i+1)+'. '+x.t+(x.k?' ('+x.k+')':'')+(x.q?', '+x.q:'')),c.r?`Répétition : ${fmtL(c.r.d)}${c.r.h?' à '+hm(c.r.h):''}${c.r.l?', '+c.r.l:''}`:''].filter(Boolean).join('\n').slice(0,1500);
A.jp=el=>miOuvre('jp',{d:(el&&el.dataset&&el.dataset.d)||''});
A.jpD=el=>{ui.view={...ui.view,d:el.dataset.d};render()};
A.jpE=el=>{if(!jpEd())return;const d=jpJ(),i=el.dataset.i,x=i==null||i===''?null:jpSl(d)[+i],r=x?jpRow(x):{};ui.modal={type:'jpE',d,i:x?+i:-1,f:{t:r.t||'',k:r.k||'',q:r.q||'',te:r.te||'',m:r.m||'',l:r.l||'',ac:r.ac||'',b:r.b||'',s:r.s||'',pt:r.pt||''}};modal()};
A.jpEOk=()=>{fmGarde();formClr();const M=ui.modal,F=M.f,t=String(F.t||'').trim(),l=String(F.l||'').trim(),pt=String(F.pt||'').trim(),b=jpB(F.b);if(!jpEd())return;if(!t){formErr('Écrivez le titre du chant.','fm_t');return}if(l&&!jpU(l)){formErr('Le lien commence par https://','fm_l');return}if(pt&&!jpU(pt)){formErr('Le lien commence par https://','fm_pt');return}if(String(F.b||'').trim()&&!b){formErr('Entre 30 et 220 battements par minute.','fm_b');return}
 let s=(S.songs||(S.songs=[])).find(x=>norm(x.title)===norm(t));if(!s){s={id:'s'+uid(),title:t.slice(0,120),key:F.k.trim(),author:'',notes:''};S.songs.push(s)}if(!s.key)s.key=F.k.trim();
 /* Le répertoire se souvient de la grille et du lien, pour la prochaine fois */
 if(F.ac.trim())s.ac=F.ac.trim();if(l)s.url=l;if(b)s.b=b;if(F.s)s.s=F.s;if(pt)s.pt=pt;const x={b,s:F.s||'',pt,songId:s.id,lead:F.q.trim(),k:F.k.trim(),te:F.te.trim(),m:F.m.trim(),l,ac:F.ac.trim()},L=jpSl(M.d);if(M.i<0)L.push(x);else L[M.i]=x;save();ui.modal=null;modal();render()};
A.jpMv=el=>{fmGarde();const M=ui.modal,L=jpSl(M.d),j=M.i+ +el.dataset.k;if(j<0||j>=L.length)return;[L[M.i],L[j]]=[L[j],L[M.i]];save();ui.modal=null;modal();render()};
A.jpX=()=>{const M=ui.modal;jpSl(M.d).splice(M.i,1);(S.jpR||(S.jpR={}))[M.d+'v']=1;save();ui.modal=null;modal();render()};
/* Choisir dans le répertoire remplit ce que l'on sait déjà */
document.addEventListener('change',e=>{if(e.target.id!=='fm_t'||!ui.modal||ui.modal.type!=='jpE')return;fmGarde();const F=ui.modal.f,s=(S.songs||[]).find(x=>norm(x.title)===norm(F.t));if(!s)return;[['k','key'],['ac','ac'],['l','url'],['b','b'],['s','s'],['pt','pt']].forEach(([a,b])=>{if(!F[a]&&s[b]){F[a]=s[b];const i=document.getElementById('fm_'+a);if(i)i.value=s[b]}})});
A.jpR=()=>{if(!jpEd())return;const d=jpJ(),r=jpRe(d)||{};ui.modal={type:'jpR',d,f:{d:r.d||'',h:r.h||'',l:r.l||''}};modal()};
A.jpROk=()=>{fmGarde();formClr();const M=ui.modal,F=M.f;if(!jpEd())return;if(!F.d){formErr('Choisissez le jour de la répétition.','fm_d');return}if(F.d>M.d){formErr('La répétition vient avant le culte.','fm_d');return}(S.jpR||(S.jpR={}))[M.d]={d:F.d,h:F.h||'',l:String(F.l||'').trim()};save();ui.modal=null;modal();render()};
A.jpRx=()=>{const M=ui.modal;if(S.jpR)S.jpR[M.d]=null;save();ui.modal=null;modal();render()};
/* La répétition entre dans l'agenda de l'équipe, comme les autres dates du service */
function jpAge(d,r){const D=dptS(JPK),id='jpr'+d,x=D.prods.find(p=>p.id===id);if(!r&&!x)return;const o={id,t:'Répétition',d:r?r.d:x.d,h:r?r.h:'',type:'repet',lieu:r?r.l:'',tasks:x?x.tasks||[]:[],u:dNow(),ub:myUid()};if(!r)o.del=true;if(x){delete x.del;Object.assign(x,o)}else D.prods.push(o)}
A.jpOk=()=>{if(!jpEd())return;const d=jpJ(),c=jpCh(d);if(!c.L.length){toast('Ajoutez d’abord un chant.');return}const o={d,u:Date.now(),L:c.L,r:c.r};if(JSON.stringify(o).length+jpQ(o).length>10500){toast('La liste est trop longue pour un seul envoi. Raccourcissez une grille ou un mot.');return}pollSeed();let p=S.polls.find(x=>x.ch&&x.ch.d===d&&x.aud==='dept:'+JPK&&!x.closed&&mmMien(x)&&!x._sh);const neuf=!p;
 if(neuf){const R=mmD(JPK).r;p={id:'po'+uid(),opts:R,votes:R.map(()=>0),my:null,aud:'dept:'+JPK,anon:false,rep:1,by:myName(),bu:myUid()||'',at:T()};S.polls.unshift(p)}
 p.q=jpQ(o);p.ch=o;p.until=d;jpAge(d,c.r);jlog('Annonces','Chants du '+fmtS(d)+' envoyés à l’équipe');save();render();
 /* Le conducteur du culte montre les mêmes titres, s'il existe déjà et n'est pas validé */
 try{if((S.conducteurs||{})[d]&&canCond()&&!condOk(d)){condTouch(d);condShare()}}catch(e){}
 if(ME&&ME.real){cloud.shareErr='';feedPut('poll',p.id,stripPoll(p)).finally(()=>{toast(cloud.shareErr?'Gardé chez vous. Ce sera envoyé tout seul au retour du réseau.':neuf?'Envoyé à l’équipe':'L’équipe a la nouvelle liste')});try{dptShare()}catch(e){}}else toast(neuf?'Écrit pour l’équipe':'L’équipe a la nouvelle liste')};
/* ---------- Changer de tonalité ----------
   Seulement les morceaux de ligne qui ne contiennent que des accords : « Refrain : Sol Do Ré » bouge, une consigne écrite ne bouge pas. */
const JPB={do:0,'ré':2,re:2,mi:4,fa:5,sol:7,la:9,si:11,c:0,d:2,e:4,f:5,g:7,a:9,b:11};
const JPA=/^(Do|Ré|Re|Mi|Fa|Sol|La|Si|[A-G])([♯#♭b]?)((?:maj|min|sus|dim|aug|add|m|M|°|ø|\+|-|\d|[♯#♭b](?=\d)|\(|\))*)(?:\/(Do|Ré|Re|Mi|Fa|Sol|La|Si|[A-G])([♯#♭b]?))?$/;
/* Le calcul, l'écriture juste, le capodastre et les doigtés sont dans 97-k-chant-grille.js */
/* ---------- Ma part, pour moi seul ---------- */
const jpMe=t=>jpMs()[nmN(t)]||{},jpMet=(t,o)=>{const k=nmN(t);jpMs()[k]={...jpMs()[k],...o};save()};
const JPE={pret:['prêt','g'],trav:['à travailler','y']},jpTag=t=>{const e=JPE[jpMe(t).e];return e?`<em class="jpt ${e[1]}">${e[0]}</em>`:''};
const jpLi=(x,at,plus='')=>`<button class="jpl" ${at}><i class="jpk">${esc(jpKl(x,jpSon(x.t))||'?')}</i><span><b>${esc(x.t)}</b><small>${esc([x.te,x.q].filter(Boolean).join(' · '))}</small></span>${plus}<u>→</u></button>`;
const jpDit=p=>p.my!=null?`<p class="mmv">Vous avez dit : <b>${esc(p.opts[p.my])}</b> <button class="dslk" data-a="pollUndo" data-id="${esc(p.id)}">Changer</button></p>`:`<div class="mmb">${p.opts.map((o,i)=>`<button class="btn2" data-a="pollVote" data-id="${esc(p.id)}" data-k="${i}">${esc(o)}</button>`).join('')}</div>`;
const jpRp=r=>r?`${agUp(fmtL(r.d))}${r.h?' à '+hm(r.h):''}${r.l?', '+r.l:''}`:'';
miPage('jp',()=>{if(!jpIn()){ui.view=null;dsTitle('','Je prépare dimanche','');return csNo('Cette page est pour l’équipe de louange.')}const ed=jpEd(),d=jpJ(),D=jpDs();if(ed)jpReprend(d);const p=jpEnv(d),c=ed?jpCh(d):jpLis(p);dsTitle(n2DeptN(JPK),'Je prépare dimanche','culte du '+fmtL(d));
 const ch=D.length>1?`<div class="jpd" role="group" aria-label="Quel culte">${D.map(x=>`<button class="${x===d?'on':''}" aria-pressed="${x===d}" data-a="jpD" data-d="${x}">${esc(agUp(fmtS(x)))}</button>`).join('')}</div>`:'';
 const st=c&&c.L.length?`<button class="n2btn ol" data-a="jpSc" data-d="${esc(d)}">Mode scène</button>`:'';
 if(!ed)return `<div class="cuw prw mbw">${ch}${c?`<div class="cug">${csC({c:'cubx',i:'star',k:'v',t:'Mes chants',b:c.L.map((x,i)=>jpLi(x,`data-a="jpF" data-d="${esc(d)}" data-i="${i}"`,jpTag(x.t))).join('')+'<p class="prs">« Prêt » et « à travailler » restent pour vous.</p>'})}
 ${csC({c:'cubx',i:'msg',k:'g',t:'Dire où j’en suis',b:jpDit(p)+`<p class="prs">Seulement si vous le voulez. ${esc(p.by||'Le responsable')} le lira, avec votre nom.</p>`})}${c.r?csC({c:'cubx',i:'cal',k:'b',t:'La répétition',b:`<p class="cusa">${esc(jpRp(c.r))}</p><p class="prs">Elle est dans votre planning.</p>`}):''}</div>${st}`:csC({c:'cubx',i:'star',k:'v',t:'Les chants',b:csNo('La liste n’est pas encore arrivée. Vous la trouverez ici dès que le responsable l’enverra.')})}</div>`;
 const sent=!!p,same=sent&&jpPareil(d);
 return `<div class="cuw prw mbw">${ch}<div class="cug">${csC({c:'cubx',i:'star',k:'v',t:'Les chants, dans l’ordre',b:c.L.map((x,i)=>jpLi(x,`data-a="jpE" data-i="${i}"`)).join('')||csNo('Choisissez le premier chant.'),f:csL('Ajouter un chant','data-a="jpE"')})}
 ${csC({c:'cubx',i:'cal',k:'b',t:'La répétition',b:c.r?`<p class="cusa">${esc(jpRp(c.r))}</p>`:csNo('Le jour, l’heure et le lieu. Elle entrera dans le planning de l’équipe.'),f:csL(c.r?'Changer':'Choisir le jour','data-a="jpR"')})}
 ${sent?csC({c:'cubx',i:'who',k:'g',t:'Où en est l’équipe',b:mmVu(JPK,{...p,q:'Chacun dit ce qu’il veut.'}).replace(/<button class="dslk" data-a="mmFin"[^>]*>[^<]*<\/button>/,'')}):''}</div>
 ${c.L.length?`<button class="n2btn nv" data-a="jpOk" ${same?'disabled':''}>${same?'L’équipe a cette liste':sent?'Envoyer les changements':'Envoyer à l’équipe'}</button>`:''}${st}<p class="prs">Un seul envoi : la liste, vos mots et la répétition. Seule l’équipe les lit.</p></div>`});
/* La fiche d'un chant, en trois lieux : lire, répéter, sa partition. Qui conduit l'ouvre aussi : il joue souvent lui-même. */
const jpCur=()=>{const v=ui.view||{};if(v.type!=='jpF')return null;const c=jpEd()?jpCh(v.d):jpLis(jpEnv(v.d));return c&&c.L[v.i]||null};
A.jpF=el=>miOuvre('jpF',{d:el.dataset.d,i:+el.dataset.i,o:''});
const JPO=[['','Accords'],['rep','Répéter'],['par','Partition']];
A.jpO=el=>{if(jpX.on)jpArret();ui.view={...ui.view,o:el.dataset.k};render();scrollTo(0,0)};
miPage('jpF',()=>{const x=jpIn()&&jpCur();if(!x){dsTitle('','Ce chant','');return csNo('Ce chant n’est plus dans la liste.')}const m=jpMe(x.t),o=ui.view.o||'';dsTitle(n2DeptN(JPK),x.t,[x.k?'en '+jpKl(x,jpSon(x.t)):'',x.te,x.b?x.b+' à la minute':''].filter(Boolean).join(' · '));
 const mot=x.m?`<section class="cs cubx jpm"><b>${jpEd()?'Mon mot pour l’équipe':'Le mot du responsable'}</b><p>${esc(x.m)}</p></section>`:'';
 return `<div class="cuw prw mbw jpfw"><div class="ecot" role="group" aria-label="Ce chant">${JPO.map(([k,t])=>`<button data-a="jpO" data-k="${k}" class="${o===k?'on':''}" aria-pressed="${o===k}">${t}</button>`).join('')}</div>${o==='rep'?`<div class="jp2">${jpOngR(x)}</div>`:o==='par'?jpOngP(x):`${mot}<div class="jp2"><div>${jpOngA(x)}</div><div>${csC({c:'cubx',i:'sun',k:'y',t:'Où j’en suis',b:`<div class="mmb">${Object.entries(JPE).map(([k,[l]])=>`<button class="btn2 ${m.e===k?'on':''}" aria-pressed="${m.e===k}" data-a="jpS" data-k="${k}">${agUp(l)}</button>`).join('')}</div><label class="f" for="jp_n">Ma note</label><textarea id="jp_n" rows="3" maxlength="600" placeholder="Reprendre le pont lentement">${esc(m.n||'')}</textarea><p class="prs">Vous seul lisez cette case.</p>`})}</div></div>`}<button class="n2btn ol" data-a="jpSc" data-d="${esc(ui.view.d)}" data-i="${ui.view.i}">Mode scène</button></div>`});
A.jpN=el=>{const x=jpCur();if(!x)return;const k=+el.dataset.k;let n=k?(jpMe(x.t).tr||0)+k:0;if(n>6)n-=12;if(n<-6)n+=12;jpMet(x.t,{tr:n});const y=scrollY;render();scrollTo(0,y)};
A.jpS=el=>{const x=jpCur();if(!x)return;jpMet(x.t,{e:jpMe(x.t).e===el.dataset.k?'':el.dataset.k});const y=scrollY;render();scrollTo(0,y)};
document.addEventListener('input',e=>{if(e.target.id!=='jp_n')return;const x=jpCur();if(x)jpMet(x.t,{n:e.target.value})});
/* ---------- Les fenêtres ---------- */
{const f=modal0;modal0=function(){const M=ui.modal,F=M&&M.f;if(M&&M.type==='jpE'){const n=jpSl(M.d).length;return fenN(M.i<0?'Ajouter un chant':'Ce chant',`${fmIn('t','Le chant',F.t,'list="jp_l" autocomplete="off" placeholder="Choisir dans le répertoire, ou écrire"')}<datalist id="jp_l">${(S.songs||[]).map(s=>`<option value="${esc(s.title)}">`).join('')}</datalist>
 <div class="grid2"><div>${fmIn('k','Tonalité',F.k,'placeholder="Ré"')}</div><div>${fmIn('te','Allure',F.te,'placeholder="lent"')}</div></div><div class="grid2"><div>${fmIn('b','Battements par minute',F.b,'inputmode="numeric" placeholder="72"')}<button class="dslk" data-a="jpTaE">Taper le tempo</button></div><div><label class="f" for="fm_s">Mesure</label><select id="fm_s" data-f1="s">${['','4/4','3/4','2/4','6/8'].map(v=>`<option value="${v}" ${F.s===v?'selected':''}>${v||'Non précisée'}</option>`).join('')}</select></div></div>${fmIn('q','Qui fait quoi',F.q,'placeholder="Voix : Ruth, clavier : David"')}${fmTx('m','Mon mot pour ce chant',F.m,'placeholder="On ralentit au dernier refrain"')}
 <details ${F.ac||F.l||F.pt?'open':''}><summary>Accords, partition et lien pour écouter</summary><label class="f" for="fm_ac">Les accords, une partie par ligne</label><textarea id="fm_ac" data-f1="ac" rows="4" maxlength="1500" placeholder="Couplet : Sol Do Sol Ré">${esc(F.ac)}</textarea><p class="prs">Vous pouvez coller une grille trouvée ailleurs : les accords sont gardés, pas les paroles, qui appartiennent à leurs auteurs. Une barre « | » sépare les mesures, « x2 » répète la partie.</p>${fmIn('l','Lien pour écouter',F.l,'inputmode="url" placeholder="https://"')}${fmIn('pt','Lien vers la partition',F.pt,'inputmode="url" placeholder="https://"')}<p class="prs">Une partition se partage si elle est de votre église, du domaine public, ou couverte par votre licence.</p></details>
 <button class="n2btn nv" data-a="jpEOk">Enregistrer</button>${M.i>=0&&F.ac?`<button class="n2btn ol" data-a="jpF" data-d="${esc(M.d)}" data-i="${M.i}">Ouvrir ce chant et le répéter</button>`:''}${M.i>=0?`<div class="evannb">${M.i?'<button class="dslk" data-a="jpMv" data-k="-1">Monter</button>':''}${M.i<n-1?'<button class="dslk" data-a="jpMv" data-k="1">Descendre</button>':''}<button class="dslk" data-a="jpX">Retirer</button></div>`:''}`)}
 if(M&&M.type==='jpR')return fenN('La répétition',`<label class="f" for="fm_d">Le jour</label><input id="fm_d" type="date" data-f1="d" min="${T()}" max="${esc(M.d)}" value="${esc(F.d)}"><label class="f" for="fm_h">L’heure</label><input id="fm_h" type="time" data-f1="h" value="${esc(F.h)}">${fmIn('l','Le lieu',F.l,'placeholder="Salle 2"')}<button class="n2btn nv" data-a="jpROk">Enregistrer</button>${jpRe(M.d)?'<div class="evannb"><button class="dslk" data-a="jpRx">Retirer la répétition</button></div>':''}`);
 return f.apply(this,arguments)}}
/* ---------- Les portes ---------- */
{const f=vmLieux;vmLieux=function(k){const h=f.apply(this,arguments);if(k!==JPK)return h;const d=jpJ(),ed=jpEd(),p=jpEnv(d),n=ed?jpSl(d).length:p?(jpLis(p)||{L:[]}).L.length:0,s=n?(n>1?n+' chants':'un chant')+(ed&&!p?' à envoyer':', '+fmtS(d)):ed?'choisir les chants':'la liste arrivera ici';
 /* « Ensemble » reste un onglet : son panneau laisse la place */
 const a=viP('star','v','data-a="jp"','Je prépare dimanche',s),i=h.indexOf('<button class="vip" data-a="msL" data-k="ens"');if(i<0)return h;return h.slice(0,i)+a+h.slice(h.indexOf('</button>',i)+9)}}
{const f=mmRep;mmRep=function(p){const h=f.apply(this,arguments);return jpLis(p)?h.replace(/<div class="mmb">|<p class="mmv">/,x=>`<button class="dslk" data-a="jp" data-d="${esc(p.ch.d)}">Préparer ces chants →</button>`+x):h}}
{const f=srchMods;srchMods=function(){const L=f();if(jpIn())L.push(['Je prépare dimanche','chants louange accords tonalite repetition scene partition musicien choriste liste','jp','',1]);return L}}
OU.unshift([/^je prepare dimanche$/,'star','dawn','Chacun sa part, ensemble']);
/* L'exemple : trois chants du domaine public, et leur grille */
{const f=msDemo;msDemo=function(k){f.apply(this,arguments);if(k!==JPK||!n2Demo()||S.jpDx)return;S.jpDx=1;const d=jpDs()[0],L=jpSl(d),so=t=>(S.songs||[]).find(x=>norm(x.title)===norm(t));
 if(!L.length)[['Saint, saint, saint','Ré','lent','Voix : Ruth, clavier : David','On ralentit au dernier refrain, on laisse l’assemblée chanter.','Couplet : Ré Sim La Ré Sol Ré\nFin : La Ré',66,'4/4'],['À toi la gloire','Ré','vif','Tous','','Couplet : Ré Sol Ré La Ré\nRefrain : Sim Fa♯m Sol La Ré',96,'4/4'],['Grâce infinie','Sol','lent','Voix : Marc','','Couplet : Sol Do Sol Ré\nFin : Sol Do Sol Ré Sol',80,'3/4']].forEach(([t,k,te,lead,m,ac,b,ms])=>{const s=so(t);if(s)L.push({songId:s.id,lead,k,te,m,l:'',ac,b,s:ms,pt:''})});
 const p=S.polls.find(x=>x.id==='mmx'+k);if(p&&L.length&&!jpRe(d)){const r={d:addD(d,-3)<T()?T():addD(d,-3),h:'20:00',l:'salle 2'};(S.jpR||(S.jpR={}))[d]=r;p.ch={d,u:Date.now(),L:jpCh(d).L,r};p.q=jpQ(p.ch);p.until=d}save()}}
{const i=REGLES.findIndex(x=>x[0]==='veiller');REGLES.splice(i<0?1:i,0,['dimanche','Je prépare dimanche','La louange, de la liste à la scène.',[
 ['Choisir les chants','Dans l’espace Louange, « Je prépare dimanche ». Le responsable choisit les chants, la tonalité, qui fait quoi, et écrit son mot.','Chacun sait ce qui l’attend avant la répétition.'],
 ['Un seul envoi','La liste, les mots et la répétition partent ensemble. La répétition entre dans le planning de l’équipe.','Rien ne se perd entre plusieurs conversations.'],
 ['Préparer ma part','Le musicien ouvre chaque chant : les accords, le mot du responsable, un lien pour écouter. Il change la tonalité pour lui seul.','Chacun prépare à son rythme, avec sa voix et son instrument.'],
 ['Répéter','L’application joue les accords au tempo choisi, avec un clic. On ralentit, on tourne sur une seule partie, ou elle attend que l’on touche « Continuer ». Un son de son appareil se ralentit aussi, sans changer de hauteur.','On travaille le passage difficile, sans dépendre des autres. Rien ne compte les essais.'],
 ['Ma partition','Une photo ou un PDF, rangé avec le chant. On écrit dessus au doigt. Elle reste sur l’appareil, pour soi seul.','Plus de feuilles à retrouver le dimanche matin.'],
 ['Dire où j’en suis','« Je suis prêt », « J’ai besoin d’aide » : d’un geste, si on le veut. Les repères « prêt » et « à travailler » de chaque chant restent privés.','On demande de l’aide sans être noté.'],
 ['Le mode scène','Écran sombre, grands accords ou partition. On tourne d’un geste ou avec une pédale Bluetooth. Qui conduit peut entraîner les écrans de l’équipe : le chant et la partie en cours se montrent chez ceux qui suivent.','Le regard reste sur l’assemblée.'],
 ['Et les paroles ?','L’application garde les accords et la structure, pas les paroles.','Les paroles appartiennent à leurs auteurs. Il faut une licence pour les projeter ou les copier.']]])}
