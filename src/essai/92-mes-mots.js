/* ---------- Mes mots et mon suivi : ce que chaque responsable dit à son équipe, et quand ----------
   Le responsable de la louange n'a pas à dire la même chose que celui de l'accueil, ni au même moment.
   Mes mots : des messages pratiques à compléter, propres au service. L'application n'écrit aucune parole spirituelle : elle laisse la place.
   Un message peut attendre une réponse : c'est une question « Mon équipe seulement » (kind poll, rep:1), avec des réponses d'un geste.
   Le serveur ne la donne qu'à l'équipe (pub/{c}/anneq) ; la règle n'a pas changé.
   Mon suivi : quelques repères par jour. Ils ne sont lus que par la personne qui conduit ; rien n'est en retard, rien n'est compté. */
const MM_='____';
const MMW={
chant:{r:['Je suis prêt','J’ai besoin d’aide','Un chant est trop haut pour moi'],m:[['Les chants de dimanche','Bonjour à tous. Voici les chants de dimanche, dans l’ordre :\n{chants}\nCelui qui conduit : ____\nÉcoutez-les avant la répétition.'],['La répétition','Répétition ____ à ____, à ____.\nLe chant à travailler avant de venir : ____'],['Qui fait quelle voix','Voix principale : ____\nChœurs : ____\nInstruments : ____'],['La tenue et l’arrivée','Dimanche, tenue : ____\nArrivée à ____ pour prier et régler le son.']],
 s:[[1,'Remercier l’équipe','et noter ce qui est à reprendre'],[2,'Envoyer les chants','l’équipe a le temps d’écouter'],[4,'Regarder qui est prêt','et aider celui qui le demande'],[6,'Tout est prêt pour demain ?','voix, instruments, tonalités']]},
accueil:{r:['Je serai à mon poste','Je ne peux pas','J’ai une question'],m:[['Qui tient quel poste','Dimanche, à ____ :\nEntrée : ____\nSalle : ____\nPlaces réservées : ____'],['Les invités attendus','Nous recevons ____.\nIls arrivent à ____. ____ les accueille et les conduit à leur place.'],['La tenue et l’arrivée','Dimanche, tenue : ____\nArrivée à ____.'],['Les nouveaux à rappeler','Cette semaine, chacun prend des nouvelles des personnes qui lui ont été confiées. Dites-moi quand c’est fait.']],
 s:[[1,'Confier chaque nouveau à quelqu’un','un appel dans les deux jours, si possible'],[3,'Les nouveaux ont-ils été appelés ?','et qui aimerait être revu'],[6,'Postes et invités de demain','chacun sait où il se tient'],[0,'Remarquer la personne nouvelle ou seule','noter son nom, avec son accord']]},
ecodim:{r:['Ma leçon est prête','Je ne peux pas','J’ai besoin de matériel'],m:[['La leçon de dimanche','Leçon : ____\nPassage : ____\nMatériel à apporter : ____'],['Qui est avec quel groupe','Petits : ____ et ____\nGrands : ____ et ____\nToujours deux adultes par groupe.'],['Un point d’attention','Dimanche, soyons attentifs à ____. Pour ce qui touche à la santé ou à la famille d’un enfant, venez me voir, ne l’écrivez pas ici.']],
 s:[[1,'Prendre des nouvelles des absents','auprès de leurs parents'],[3,'Leçon et matériel','chacun sait ce qu’il apporte'],[6,'Deux adultes par groupe demain ?','personne n’est seul avec un enfant'],[0,'Chaque enfant est remis à la bonne personne','et parler aux parents si besoin']]},
intercession:{r:['Je prends cette heure','J’ai prié','Je ne peux pas'],m:[['Un temps de prière','Nous prions ____ de ____ à ____.\nLe sujet : ____'],['Qui prie à quelle heure','____ h : ____\n____ h : ____\n____ h : ____'],['Porter le culte','Avant le culte, nous portons ____ qui apporte le message. Rendez-vous à ____.']],
 s:[[1,'Reprendre les sujets de la semaine','lesquels continuer à porter ?'],[3,'Un temps de prière est-il prévu ?','l’heure, et qui veille'],[5,'Demander des nouvelles','à la personne qui a confié un sujet'],[6,'Porter le culte de demain','et la personne qui prêche']]},
media:{r:['C’est testé','Il manque un fichier','Du matériel est en panne'],m:[['Qui fait quoi dimanche','Son : ____\nImage : ____\nDirect : ____\nEssais à ____.'],['Les fichiers à projeter','Textes et vidéos à préparer : ____\nÀ recevoir avant ____.'],['Du matériel à réparer','____ ne fonctionne pas. En attendant, nous utilisons ____.']],
 s:[[1,'Garder l’enregistrement','et noter les pannes'],[4,'Demander les textes et les vidéos','au ministre et à la louange'],[6,'Tout est reçu et essayé ?','son, image, connexion'],[0,'Essais avant l’ouverture des portes','son, image, direct']]},
logistique:{r:['Je viens','Je ne peux pas','Il manque du matériel'],m:[['L’installation','____ à ____, nous installons ____.\nQui conduit le véhicule : ____'],['Le rangement','Après le culte, nous rangeons ____. ____ compte le matériel.']],
 s:[[1,'Compter ce qui est revenu','et noter ce qui manque'],[4,'Ce que les autres services attendent','chaises, tables, véhicule'],[6,'Tout est installé pour demain ?','et qui range ensuite']]},
restauration:{r:['C’est acheté','Je ne peux pas','J’ai une question'],m:[['Le repas','Repas du ____ pour ____ personnes.\nMenu : ____\nRégimes à prévoir (le nombre seulement, sans nom) : ____'],['Qui achète quoi','Courses : ____\nÀ garder au froid : ____\nTickets à me remettre.']],
 s:[[1,'Noter ce qui reste','et ce qui a manqué'],[3,'Combien de personnes attendues ?','et les régimes, sans les noms'],[5,'Les courses','qui achète, et où garder au froid']]},
entretien:{r:['C’est fait','Je ne peux pas','Un produit est fini'],m:[['Les pièces de la semaine','Cette semaine :\n____ : ____\n____ : ____\nÀ finir avant ____.'],['C’est urgent','____ est à nettoyer ou à réparer avant ____. Qui peut venir ?']],
 s:[[1,'Second passage après le culte','et produits à racheter'],[4,'Qui passe avant dimanche ?','salles, sanitaires, entrée'],[6,'Le lieu est prêt et sûr ?','sorties dégagées, rien de dangereux']]},
comm:{r:['Le visuel est prêt','À relire','Je ne peux pas'],m:[['Ce qui paraît cette semaine','À publier : ____\nLe ____, sur ____.\nQui prépare le visuel : ____'],['Pas encore','Nous n’annonçons pas encore ____. Attendons l’accord de ____.'],['Des photos','Dimanche, photos : ____\nDemandez l’accord de chaque personne. Pour un enfant, celui de ses parents.']],
 s:[[1,'Publier ce qui a été vécu','avec l’accord des personnes'],[2,'Demander aux services ce qu’ils veulent annoncer','et pour quelle date'],[5,'Les annonces de dimanche sont relues ?','dates, lieux, noms']]},
evenementiel:{r:['C’est fait','J’ai du retard','Il me faut une décision'],m:[['L’étape en cours','Événement : ____\nÉtape : ____\nQui s’en charge : ____\nAvant le ____.'],['Le jour même','Arrivée à ____.\nAccueil : ____\nSalle : ____\nEn cas d’imprévu, appelez ____.']],
 s:[[1,'Où en est chaque étape ?','et qui a besoin d’aide'],[4,'Ce qui attend une décision','du ministre ou de la trésorerie']]},
evang:{r:['Je viens','Je ne peux pas','Une personne veut être recontactée'],m:[['La sortie','Sortie ____ à ____.\nRendez-vous : ____\nNous partons deux par deux : ____'],['Garder le lien','Chacun reprend contact avec les personnes rencontrées qui l’ont demandé. Dites-moi si l’une d’elles aimerait venir.']],
 s:[[1,'Qui reprend contact avec qui ?','seulement les personnes d’accord'],[4,'La prochaine sortie','le lieu, l’heure, les binômes']]},
conduite:{r:['C’est bon pour moi','J’ai une question','Je ne peux pas'],m:[['Le déroulé de dimanche','Le déroulé est prêt dans Conducteur. Ce qui change : ____\nChacun vérifie son passage.'],['Avant le culte','Rendez-vous à ____ pour prier et revoir le déroulé.']],
 s:[[1,'Ce qu’on garde, ce qu’on change','un point rapide avec l’équipe'],[3,'Demander à chaque service ce qu’il prévoit','durées et besoins'],[6,'Chacun connaît son passage ?','ordre et heures']]}};
/* Un service ajouté par l'église : des mots simples, qu'elle remplace par les siens */
const MM0={r:['C’est bon','J’ai une question','Je ne peux pas'],m:[['Notre prochain service','Nous servons ____ à ____.\nQui fait quoi : ____'],['Une rencontre','L’équipe se retrouve ____ à ____.\nNous parlerons de ____.']],s:[[1,'Remercier l’équipe','et noter ce qui est à reprendre'],[4,'Chacun sait ce qu’il fait ?','qui sert, et quand']]};
const mmD=k=>MMW[k]||MM0,mmS=k=>{const a=S.mm||(S.mm={}),o=a[k]||(a[k]={});o.m=o.m||[];o.s=o.s||[];o.off=o.off||[];o.fait=o.fait||{};return o};
/* Les chants déjà choisis pour dimanche se placent tout seuls */
const mmTx=x=>x.replace('{chants}',()=>{const L=((S.setlists||{})[nextSunday()]||[]).map(i=>{const s=(S.songs||[]).find(s=>s.id===i.songId);return s&&{title:s.title,key:i.k||s.key}}).filter(Boolean);return L.length?L.map((s,i)=>(i+1)+'. '+s.title+(s.key?' ('+s.key+')':'')).join('\n'):'1. ____\n2. ____\n3. ____'});
const mmL=k=>[...mmS(k).m.map(x=>({id:x.id,t:x.t,x:x.x,mien:1})),...mmD(k).m.map((x,i)=>({id:'d'+i,t:x[0],x:x[1]}))];

/* ---------- Écrire ---------- */
const mmLn=(k,x)=>csLn(`data-a="mmO" data-k="${esc(k)}" data-id="${esc(x.id)}"`,x.t,x.mien?'mes propres mots':'');
A.mmO=el=>{const k=el.dataset.k,x=mmL(k).find(x=>x.id===el.dataset.id);if(!x||!dCanEdit(k))return;ui.modal={type:'mmO',k,id:x.id,mien:x.mien,t:x.t,tx:mmTx(x.x),re:1,garde:0};modal()};
const mmGarde=()=>{const M=ui.modal,e=document.getElementById('mm_t'),n=document.getElementById('mm_n');if(M&&e)M.tx=e.value;if(M&&n)M.n=n.value};
A.mmRe=el=>{mmGarde();ui.modal.re=+el.dataset.v;modal()};
A.mmGar=()=>{mmGarde();ui.modal.garde=ui.modal.garde?0:1;modal();if(ui.modal.garde){const n=document.getElementById('mm_n');if(n)n.focus()}};
A.mmDel=()=>{const M=ui.modal;if(!confirm('Effacer ce message de Mes mots ?'))return;const o=mmS(M.k);o.m=o.m.filter(x=>x.id!==M.id);save();ui.modal=null;modal();render()};
A.mmOk=()=>{const M=ui.modal;if(!M||M.type!=='mmO'||!dCanEdit(M.k))return;mmGarde();formClr();const t=String(M.tx||'').trim();
 if(t.length<3){formErr('Écrivez au moins une phrase.','#mm_t');return}
 if(t.includes(MM_)){formErr('Il reste un blanc à compléter. Remplissez-le, ou effacez la ligne.','#mm_t');const e=document.getElementById('mm_t'),i=e.value.indexOf(MM_);e.focus();e.setSelectionRange(i,i+MM_.length);return}
 if(M.garde){const n=String(M.n||'').trim();if(!n){formErr('Donnez un nom à ce message.','#mm_n');return}const o=mmS(M.k);o.m=[{id:'m'+uid(),t:n.slice(0,60),x:t.slice(0,1500)},...o.m].slice(0,12)}
 if(!M.re){A.msDire({dataset:{k:M.k}});const e=document.getElementById('ms_t');e.value=t.slice(0,1500);A.msOk();return}
 pollSeed();const o=mmD(M.k).r,p={id:'po'+uid(),q:t.slice(0,1500),opts:o,votes:o.map(()=>0),my:null,aud:'dept:'+M.k,anon:false,rep:1,until:addD(T(),7),by:myName(),bu:myUid()||'',at:T()};S.polls.unshift(p);jlog('Annonces','Message pour l’équipe '+DEPTS[M.k]);save();ui.modal=null;render();
 if(ME&&ME.real){cloud.shareErr='';feedPut('poll',p.id,stripPoll(p)).finally(()=>toast(cloud.shareErr?'Gardé chez vous. Ce sera envoyé tout seul au retour du réseau.':'Envoyé à l’équipe'))}else toast('Écrit pour l’équipe')};

/* ---------- Les réponses ---------- */
const mmPolls=k=>{pollSeed();return S.polls.filter(p=>p.rep&&p.aud==='dept:'+k&&!p.closed&&(p.until||'')>=addD(T(),-3))};
const mmMien=p=>p.bu?p.bu===myUid():p.by===myName();
const mmTi=p=>{const l=String(p.q).split('\n')[0];return l.length>70?l.slice(0,68)+'…':l};
/* Pour qui attend une réponse : le message entier, et trois gestes */
function mmRep(p){const f=p.my!=null;return `<div class="msan mmr"><p>${esc(p.q)}</p><small>${esc(p.by||'')}</small>${f?`<p class="mmv">Votre réponse : <b>${esc(p.opts[p.my])}</b> <button class="dslk" data-a="pollUndo" data-id="${esc(p.id)}">Changer</button></p>`:`<div class="mmb">${p.opts.map((o,i)=>`<button class="btn2" data-a="pollVote" data-id="${esc(p.id)}" data-k="${i}">${esc(o)}</button>`).join('')}</div>`}<small class="mmq">Votre réponse et votre nom restent dans l’équipe.</small></div>`}
/* Pour qui conduit : qui a répondu quoi, et qui n'a pas encore vu le message. Aucun pourcentage */
function mmVu(k,p){const Q=p.qui||[],E=teamOf(k),nom=q=>q.n||(E.find(x=>x.uid&&x.uid===q.u)||{}).n||(q.u&&reNom(q.u))||'Une personne',mo=myUid(),W=E.filter(x=>(x.uid?x.uid!==p.bu&&x.uid!==mo:norm(x.n)!==norm(meFull()))&&!Q.some(q=>q.u?q.u===x.uid:norm(q.n)===norm(x.n)));
 return `<div class="msan mmr"><p>${esc(mmTi(p))}</p>${p.opts.map((o,i)=>{const L=Q.filter(q=>q.k===i);return L.length?`<p class="mmv"><b>${esc(o)}</b><br>${L.map(q=>i&&q.u&&q.u!==mo?`<button class="dslk" data-a="reMsg" data-u="${esc(q.u)}">${esc(nom(q))}, lui écrire</button>`:esc(nom(q))).join(', ')}</p>`:''}).join('')}<small>${Q.length?W.length?'Pas encore de réponse : '+W.slice(0,8).map(x=>esc(x.n)).join(', ')+(W.length>8?' et d’autres':''):'Toute l’équipe a répondu.':'Aucune réponse pour l’instant.'}</small><button class="dslk" data-a="mmFin" data-id="${esc(p.id)}">C’est réglé</button></div>`}
A.mmFin=el=>{const p=S.polls.find(x=>x.id===el.dataset.id);if(!p||!mmMien(p))return;p.closed=true;p.until=addD(T(),-1);save();render();if(ME&&ME.real)feedPut('poll',p.id,stripPoll(p))};

/* ---------- Mon suivi ---------- */
const mmJ=()=>pd(T()).getDay(),mmSem=()=>wkStart(T()),mmFait=k=>{const o=mmS(k),w=mmSem();if(o.fait.w!==w)o.fait={w,l:{}};return o.fait.l};
const mmSu=k=>{const o=mmS(k);return [...mmD(k).s.map((x,i)=>({id:'d'+i,j:x[0],t:x[1],s:x[2]})).filter(x=>!o.off.includes(x.id)),...o.s.map(x=>({...x,mien:1}))].sort((a,b)=>(a.j+6)%7-(b.j+6)%7)};
/* Aujourd'hui : ce qui est du jour. S'il n'y a rien, le prochain repère, sans insister */
function mmCarte(k){const L=mmSu(k),j=mmJ(),F=mmFait(k),A1=L.filter(x=>x.j===j),n=L.find(x=>(x.j+6)%7>(j+6)%7)||L[0];
 return csC({c:'erg',i:'cal',k:'y',t:'Mon suivi',b:A1.length?A1.map(x=>csCk(!!F[x.id],`data-a="mmTk" data-k="${esc(x.id)}" data-dep="${esc(k)}"`,x.t,'',x.s||'')).join(''):n?`<div class="msan"><p>${esc(n.t)}</p><small>${JOURS[n.j].toLowerCase()}${n.s?' · '+esc(n.s):''}</small></div>`:csNo('Aucun repère choisi.'),f:csL('Toute ma semaine',`data-a="mmSem" data-k="${esc(k)}"`)})}
A.mmTk=el=>{const k=el.dataset.dep;if(!dCanEdit(k))return;const F=mmFait(k),i=el.dataset.k;if(F[i])delete F[i];else F[i]=1;save();const y=scrollY;render();scrollTo(0,y)};
A.mmSem=el=>miOuvre('mmSem',{k:el.dataset.k});
A.mmPl=el=>{ui.modal={type:'mmPl',k:el.dataset.k,f:{j:String(mmJ()),t:''}};modal()};
A.mmPlOk=()=>{fmGarde();formClr();const M=ui.modal,t=String(M.f.t||'').trim();if(!dCanEdit(M.k))return;if(!t){formErr('Écrivez ce repère.','#fm_t');return}mmS(M.k).s.push({id:'s'+uid(),j:+M.f.j,t:t.slice(0,120),s:''});save();ui.modal=null;modal();render()};
A.mmOt=el=>{const k=el.dataset.k,i=el.dataset.id,o=mmS(k);if(i[0]==='d')o.off.push(i);else o.s=o.s.filter(x=>x.id!==i);save();const y=scrollY;render();scrollTo(0,y)};
A.mmTous=el=>{mmS(el.dataset.k).off=[];save();render()};
miPage('mmSem',()=>{const k=ui.view.k;if(!DEPTS[k]||!dCanEdit(k)){ui.view=null;dsTitle('','Mon suivi','');return csNo('Cette page est pour la personne qui conduit le service.')}dsTitle(n2DeptN(k),'Mon suivi','la bonne chose, au bon moment');const L=mmSu(k),F=mmFait(k),j=mmJ();
 return `<div class="cuw prw mbw"><div class="cug">${[1,2,3,4,5,6,0].filter(d=>L.some(x=>x.j===d)).map(d=>csC({c:'cubx',i:'cal',k:d===j?'y':'b',t:JOURS[d]+(d===j?', aujourd’hui':''),b:L.filter(x=>x.j===d).map(x=>`<div class="mmo">${csCk(!!F[x.id],`data-a="mmTk" data-k="${esc(x.id)}" data-dep="${esc(k)}"`,x.t,'',x.s||'')}<button class="dslk" data-a="mmOt" data-k="${esc(k)}" data-id="${esc(x.id)}" aria-label="Retirer : ${esc(x.t)}">Retirer</button></div>`).join('')})).join('')||csC({c:'cubx',i:'cal',k:'b',t:'Ma semaine',b:csNo('Aucun repère. Ajoutez le vôtre.')})}</div><button class="n2btn nv" data-a="mmPl" data-k="${esc(k)}">Ajouter un repère</button>${mmS(k).off.length?`<div class="evannb"><button class="dslk" data-a="mmTous" data-k="${esc(k)}">Remettre les repères proposés</button></div>`:''}<p class="prs">Vous seul voyez cette page. Ce sont des repères : rien n’est compté, et tout repart à neuf le lundi.</p></div>`});

/* ---------- Les fenêtres ---------- */
{const f=modal0;modal0=function(){const M=ui.modal;if(M&&M.type==='mmPl')return fenN('Un repère de plus',fmPu('j','Quel jour',[1,2,3,4,5,6,0].map(j=>[String(j),JOURS[j]]),M.f.j)+fmIn('t','Ce que je veux suivre',M.f.t,'placeholder="Appeler les choristes absents"')+'<button class="n2btn nv" data-a="mmPlOk">Ajouter</button>');
 if(!M||M.type!=='mmO')return f.apply(this,arguments);const R=mmD(M.k).r;
 fenN(M.t,`<label class="n2in2">Complétez les blancs, changez ce que vous voulez<textarea id="mm_t" rows="8" maxlength="1500">${esc(M.tx||'')}</textarea></label><h3>L’équipe répond ?</h3><div class="gmrx" role="group" aria-label="L’équipe répond">${[[1,'Oui, d’un geste'],[0,'Non, c’est une nouvelle']].map(([v,l])=>`<button data-a="mmRe" data-v="${v}" class="${M.re===v?'on':''}" aria-pressed="${M.re===v}">${l}</button>`).join('')}</div>${M.re?`<p class="prs">Réponses proposées : ${R.map(esc).join(' · ')}</p>`:''}
 <button class="ntsw" role="switch" aria-checked="${!!M.garde}" data-a="mmGar"><span><b>Garder dans mes mots</b><small>pour le retrouver la prochaine fois</small></span><i></i></button>${M.garde?`<label class="f" for="mm_n">Son nom</label><input id="mm_n" maxlength="60" value="${esc(M.n||'')}" placeholder="Répétition du jeudi">`:''}
 <button class="n2btn nv" data-a="mmOk">Envoyer à l’équipe</button><p class="tkn">Seule l’équipe ${esc(n2DeptN(M.k))} le lit. Un reproche, une tension, une fatigue : mieux vaut en parler de vive voix, à la personne seule.</p>${M.mien?'<div class="evannb"><button class="dslk" data-a="mmDel">Effacer de mes mots</button></div>':''}`)}}

/* ---------- Dans l'espace du service ---------- */
{const f=msJour;msJour=function(k,at,L){let h=f.apply(this,arguments);const ed=dCanEdit(k),P=mmPolls(k),Q=P.filter(p=>!mmMien(p)&&p.my==null);
 const x=(Q.length?csC({c:'erg mmc',i:'msg',k:'r',t:Q.length>1?'On attend votre réponse':'On attend votre réponse',b:Q.slice(0,3).map(mmRep).join('')}):'')+(ed?mmCarte(k):'');
 const i=h.indexOf('<section class="cs erg"');return x?i<0?h+x:h.slice(0,i)+x+h.slice(i):h}}
{const f=msEns;msEns=function(k){const h=f.apply(this,arguments),ed=dCanEdit(k),P=mmPolls(k),A1=P.filter(mmMien),B=P.filter(p=>!mmMien(p)),L=ed?mmL(k):[];
 const x=(ed?csC({c:'erg',i:'pen',k:'v',t:'Mes mots',b:L.slice(0,ui.mmA?20:4).map(x=>mmLn(k,x)).join(''),f:L.length>4&&!ui.mmA?csL('Tous mes mots','data-a="mmTout"'):''}):'')+(A1.length?csC({c:'erg',i:'who',k:'g',t:'Les réponses de l’équipe',b:A1.slice(0,4).map(p=>mmVu(k,p)).join('')}):'')+(B.length?csC({c:'erg',i:'msg',k:'r',t:'On vous demande de répondre',b:B.slice(0,4).map(mmRep).join('')}):'');
 return x?h.replace('<div class="ercs">',()=>'<div class="ercs">'+x):h}}
A.mmTout=()=>{ui.mmA=1;const y=scrollY;render();scrollTo(0,y)};
{const f=A.msT;A.msT=function(){ui.mmA=0;return f.apply(this,arguments)}}
{const f=msDemo;msDemo=function(k){f.apply(this,arguments);if(!n2Demo()||(S.mmDx||(S.mmDx={}))[k])return;S.mmDx[k]=1;const ed=dCanEdit(k),E=teamOf(k).filter(x=>norm(x.n)!==norm(meFull())),R=mmD(k).r,q=mmD(k).m[0];pollSeed();
 S.polls.push({id:'mmx'+k,q:q[0]+'. Tout est dans le planning de l’équipe, dites-moi où vous en êtes.',opts:R,votes:R.map(()=>0),my:null,aud:'dept:'+k,anon:false,rep:1,until:addD(T(),5),by:ed?myName():'Frère Éloi',at:T(),qui:ed?E.slice(0,Math.max(1,E.length-1)).map((x,i)=>({n:x.n,k:i===1?1:0})):[]});save()}}
{const f=REGLES.findIndex(x=>x[0]==='espaces');REGLES.splice(f<0?1:f+1,0,['mots','Mes mots et mon suivi','Chaque responsable a ses mots, et son moment.',[
 ['Mes mots','Dans l’espace du service, « Ensemble ». Des messages pratiques déjà commencés, propres à votre service. Complétez les blancs, puis envoyez.','Le responsable de la louange n’a pas à dire la même chose que celui de l’accueil.'],
 ['Une réponse d’un geste','L’équipe touche une réponse, par exemple « Je suis prêt » ou « J’ai besoin d’aide ». Vous voyez qui a répondu, et vous pouvez lui écrire.','On sait où en est chacun sans relire toute une conversation.'],
 ['Mon suivi','Dans « Aujourd’hui ». Les repères arrivent le bon jour : les chants en début de semaine, les nouveaux à rappeler dès le lundi. Vous pouvez en retirer et ajouter les vôtres.','Le suivi de chaque service n’arrive pas au même moment.'],
 ['Qui voit quoi ?','Un message et ses réponses restent dans l’équipe. Mon suivi n’est vu que par vous.','La confiance de l’équipe se garde.'],
 ['De vive voix','Un reproche, une tension, une fatigue ne s’écrivent pas au groupe. Parlez-en à la personne seule.','On reprend un frère ou une sœur en privé.']]])}
