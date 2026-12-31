/* ---------- Les premières pages, quand tout est encore vide (27 déc. 2026) ----------
   Ma Maison sans proche, et Messages sans conversation : ce sont les pages que chacun voit le premier jour.
   Elles suivent le même dessin que les pages remplies : une grande image, puis des cases où un seul geste suffit. */
const PMZ=[['conj','Mon époux ou mon épouse','Vous vous reliez avec un code.','dawn','heart'],['tel','Un enfant qui a son téléphone','Il garde son compte, et vous gardez le lien.','sea','who'],['sans','Un enfant sans téléphone','Son prénom et son âge, dans votre Maison.','green','leaf']];
const pmHero=(t,s)=>{const m=mzM();return dsPic(m&&m.g||'hall',mz().img.maison,`<span class="dsin"><span class="dspill n2in">${N2(N2I.lock,15)} Seulement la famille</span><span class="dstt">${esc(t)}</span><span class="dsst">${esc(s)}</span></span>`,'pmh')};
mzAddV=function(){const m=mzM();dsTitle('Ma famille',m?'Ajouter quelqu’un':'Ma Maison','');
 return `<div class="n2full pmz" data-keep="1">${pmHero(m?'Qui rejoint la Maison ?':'Un lieu pour la famille','Ni le pasteur, ni les responsables ne la voient.')}
 ${m?'':dsH('Qui vit avec vous ?')}<div class="pmg">${PMZ.map(([k,t,s,g,i])=>`<button class="pmc" data-a="pmVa" data-k="${k}"><span class="pmi dsimg ${g}" aria-hidden="true">${DSHILLS}<i>${N2(ERI[i],26)}</i></span><span class="pmt"><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>
 ${m?'':`${dsH('Ce que vous y ferez')}<div class="pmf">${[['msg','b','Vous écrire','« J’arrive », « Bien arrivé », et tout le reste.'],['cal','y','Noter vos moments','Un repas, un départ, une prière du soir.'],['pen','v','Donner votre accord','Quand un responsable demande une autorisation pour votre enfant.']].map(([i,c,t,s])=>`<div class="pml"><i class="ouic ${c}">${N2(ERI[i],22)}</i><span><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>`}</div>`};
A.pmVa=el=>{ui.mzc=el.dataset.k;mzGo(ui.mzc==='sans'?'new':'code')};NAV.push('pmVa');
/* Les deux pages qui suivent : ce que l'on fait d'un côté, comment cela se passe de l'autre */
{const f=mzCodeV;mzCodeV=function(){return f().replace('class="n2full"','class="n2full pmz pmk"')}}
{const f=mzNewV;mzNewV=function(){return f().replace('<div class="n2full">',`<div class="n2full pmz pmn" data-keep="1">${pmHero('Il a sa place ici','Son prénom et son âge suffisent.')}<section class="cs">`).replace(/<\/div>$/,'</section></div>')}}
/* Messages, avant la première conversation */
{const f=csMsg;csMsg=function(m){f(m);const v=m.querySelector('.csvide');if(!v||m.querySelector('.n2cv')||!(dmOn()||n2Demo()))return;v.className='pmv';
 v.innerHTML=`${dsPic('dawn','',`<span class="dsin"><span class="dstt">Commencez une conversation</span><span class="dsst">Seules les personnes que vous choisissez la lisent.</span></span>`,'pmh','data-a="pmEcrire"')}<div class="pmf">${[['data-a="pmEcrire"','pen','b','Écrire à quelqu’un','Cherchez son nom dans votre église.'],['data-a="n2grp"','who','g','Créer un groupe','Votre équipe, votre famille, vos amis.'],['data-a="pri" data-k="new"','pray','y','Demander la prière','Vous choisissez qui la lit.']].map(([a,i,c,t,s])=>`<button class="pml" ${a}><i class="ouic ${c}">${N2(ERI[i],22)}</i><span><b>${t}</b><small>${s}</small></span><u aria-hidden="true">→</u></button>`).join('')}</div>`}}
A.pmEcrire=()=>{const i=document.querySelector('#main [data-q=dm]');if(i)i.focus()};
