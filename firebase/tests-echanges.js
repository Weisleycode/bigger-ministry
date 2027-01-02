/* Les deux côtés de chaque échange, entre vrais comptes, l'application laissée ouverte sur l'Accueil sans que personne n'y touche.
   1. Qui reçoit la demande la voit sur son Accueil, toute seule, et une seule fois.
   2. Qui a demandé apprend la réponse de la même façon.
   Lancer : node firebase/tests-echanges.js [390|1440] [attente en secondes, 100] ; TOUT=1 montre aussi ce qui est bon. */
const {vraie}=require('./vraie-eglise.js');const {at}=require('./banc.js');const LA=+process.argv[2]||390,ATT=(+process.argv[3]||100)*1000;let n=0,ko=0;
const t=(k,v,x)=>{n++;if(!v){ko++;console.log('✗',k,'→',String(x===undefined?'':typeof x==='string'?x:JSON.stringify(x)).slice(0,700).replace(/\n/g,' / '))}else if(process.env.TOUT)console.log('✓',k)};
(async()=>{const B=await vraie('ECH-'+Math.floor(Math.random()*9000+1000),t),{D,id}=B,P={},KS=['pas','min','res','equ','tre','fid'];await Promise.all(KS.map(async k=>{P[k]=await B.ouvre(k,LA,LA>999?900:844)}));await Promise.all(KS.map(k=>P[k].recharge()));
 const X=async(k,c,ms=700)=>{await D(P[k],'(async()=>{'+c+'})().then(()=>1)');await at(ms)},F=(k,s,v)=>P[k].locator(s).first().fill(v);
 const acc=k=>X(k,"ui.dsAll=true;ui.aqO=true;ui.modal=null;modal();ui.view=null;ui.stack=[];ui.inEsp=null;ui.tab='jour';render();scrollTo(0,0)",150);
 /* Tout l'Accueil, la grande case dépliée, une entrée par bouton */
 const maison=k=>D(P[k],`(()=>{const m=document.getElementById('main'),L=[...m.querySelectorAll('#dsToday button:not(.n2et),.csln,.n2jr,.n2sl>div>*')].filter((e,i,T)=>!T.some(o=>o!==e&&o.contains(e))).filter(e=>!/Verset du jour/.test(e.textContent)).map(e=>e.textContent.replace(/\\s+/g,' ').trim()).filter(Boolean);return {L,tx:m.textContent.replace(/\\s+/g,' '),v:!!ui.view,m:!!ui.modal}})()`);
 const fois=(h,re)=>h.L.filter(x=>re.test(x)).length;
 const E=async(nom,f)=>{try{await f();return true}catch(e){t(nom+' : arrêt',false,e.message.split('\n')[0]);return false}};
 /* nom, qui demande, le geste, qui reçoit, ce qui se lit, qui répond et comment, ce que lit la personne qui a demandé */
 const J=await D(P.pas,'addD(T(),9)');
 const EX=[
  {n:'demander à servir',de:'fid',a:"ui.modal={type:'fnForm',k:'accueil',l:'equipe'};modal();await A.fnSend({dataset:{}})",vers:'res',re:/demandes? de place/i,
   ret:/place est ouverte/,ui:async()=>{await X('res',"ui.stack=[];ui.view=null;ui.tab='jour';render()");await P.res.locator('button:visible').filter({hasText:/demandes? de place/i}).first().click();await at(500);await P.res.locator('#main [data-a=fnDos]:visible').first().click();await at(300);await P.res.locator('#modal label:has(input[name=fn_d]),#modal input[name=fn_d]').first().click();await P.res.locator('#modal [data-a=fnDecSave]').first().click();await at(900)}},
  {n:'proposer une place',de:'pas',a:`await memberSync();ui.modal={type:'propForm',u:'${id('equ')}',k:'logistique',l:'equipe'};modal();await A.propSend();if(!/pas encore de responsable/.test(document.getElementById('modal').innerText))throw Error('une place sans personne pour l’accorder');await A.propSend()`,vers:'equ',re:/place vous est propos/i,ret:/propositions ont avancé/i,ui:async()=>{await P.equ.locator('button:visible').filter({hasText:/place vous est propos/i}).first().click();await at(600);await P.equ.locator('[data-a=propRep][data-v=oui]:visible').first().click();await at(900);const b=P.equ.locator('#modal .n2btn.nv:visible,#modal .btn:visible').first();if(await b.count())await b.click();await at(900)}},
  {n:'demander la prière à une personne',de:'fid',a:`await prPull(true);A.pri({dataset:{k:'new'}});Object.assign(prN(),{to:'p',u:'${id('min')}',un:'Rose Martel'});render();document.getElementById('pr_w').value='Entretien Zulma';await A.prSend()`,vers:'min',re:/vous confie une demande/,non:1},
  {n:'demander une dépense',de:'res',a:"A.mdGo({dataset:{k:'chant',t:'budget'}});document.getElementById('mx_l').value='Cordes Zorba';document.getElementById('mx_m').value='24';A.mdExp()",vers:'tre',re:/dépense/i,ret:/acceptée : Cordes Zorba/,ui:async()=>{const d=await D(P.tre,"JSON.stringify((dptS('chant').exp||[]).map(x=>x.id))");await X('tre',`A.mdDec({dataset:{k:'chant',id:${JSON.stringify(JSON.parse(d)[0])},v:'ok'}})`)}},
  {n:'proposer un événement',de:'min',a:`ui.modal={type:'evNew'};modal();document.getElementById('en_n').value='Concert Zamba';document.getElementById('en_d').value='${J}';A.evSave()`,vers:'pas',re:/Zamba/,ret:/Zamba/,ui:()=>X('pas',"A.evApprove({dataset:{id:S.progs.find(e=>/Zamba/.test(e.name)).id}})")},
  {n:'demander un rendez-vous',av:async()=>{await X('min',"A.rvMes()");await F('min','#sl_d',J);await F('min','#sl_h','14:00');await X('min','A.slAdd()',1200);await X('fid',"await feedPull(true)")},de:'fid',a:"A.memGo({dataset:{k:'rdv'}});ui.modal={type:'slBook',id:slotsGet().find(x=>x._u).id};modal();await A.slBookOk()",vers:'min',re:/Rendez-vous demand/,ret:/Rose Martel vous/,ui:()=>X('min',"const x=envAtt().find(x=>x.k==='rdv');await A.envO({dataset:{id:x.id}});await A.envOk({dataset:{v:'oui',k:'oui'}})")},
  {n:'écrire un premier message',de:'equ',a:`await memberSync();A.dmWith({dataset:{k:'${id('min')}',n:'Rose Martel'}});await new Promise(r=>setTimeout(r,500));const a=document.getElementById('dm_t');a.value='Bonjour Zibeline';await A.dmSend()`,vers:'min',re:/message pour vous|Zibeline/},
  {n:'demander à un autre service',de:'res',a:`A.sd({dataset:{k:'accueil'}});A.sdN({dataset:{v:'ecodim'}});ui.modal.f.t='Chaises Zanzi';modal();await A.sdNOk()`,vers:'min',re:/Zanzi/,ret:/dit oui : Chaises Zanzi/,ui:()=>X('min',"await sdPull(true);const x=Object.values(sdD.m)[0];A.sdO({dataset:{id:x.id}});await A.sdR({dataset:{e:'oui'}})")},
  {n:'planifier quelqu’un',de:'res',a:"await memberSync();const pl={id:'pl'+uid(),dept:'chant',name:'Louange Zoulou',type:'ponctuel',from:addD(T(),9),until:addD(T(),9),dow:pd(addD(T(),9)).getDay(),postes:[{p:'Guitare',who:['Theo Lambert']}],discreet:0,h1:'09:00',h2:'12:00',check:[],done:{},pres:{},st:{tous:{'Theo Lambert':'dem'}}};S.plannings.push(pl);save();await planPush(pl)",vers:'equ',re:/Zoulou|Guitare|servir|disponible/i,ret:/Theo|Zoulou/,ui:()=>X('equ',"const x=prD.sv[0];A.svO({dataset:{id:x.id}});await A.svOk({dataset:{v:'non'}})")},
  {n:'dire son appel',de:'fid',a:"await apPull(true);A.apSay();document.getElementById('ap_w').value='Je me sens appelee Zenon';await A.apSend()",vers:'pas',re:/appel ou un ministre/i},
  {n:'confier une mission',de:'pas',a:`await memberSync();A.misNew({dataset:{}})`,vers:'min',re:/Zephyrin/,ret:/Zephyrin/,go:async()=>{await X('pas',`await envEnv('mis',['${id('min')}'],{ti:'Visiter Zephyrin',w:'',d:'${J}',h:''})`)},ui:()=>X('min',"const x=envAtt().find(x=>/Zephyrin/.test(x.ti));await A.envO({dataset:{id:x.id}});await A.envOk({dataset:{v:'pr',k:'pr'}})")},
  {n:'annonce à toute l’église',de:'pas',a:"S.annonces.push({id:'a'+uid(),day:'',text:'Repas Zinzolin',from:T(),status:'publiée',auto:false,cat:'',avis:false,by:myName(),byRole:roleLbl(),aud:'eglise'});save();await feedPut('ann',S.annonces.at(-1).id,S.annonces.at(-1))",vers:'fid',re:/Zinzolin/},
 ];
 const SEUL=process.env.SEUL;const L=SEUL?EX.filter(x=>x.n.includes(SEUL)):EX;
 for(const x of L){await E(x.n,async()=>{if(x.av)await x.av();if(x.go)await x.go();else await X(x.de,x.a,900);x.ok=1;if(process.env.TOUT)console.log('  parti :',x.n,await D(P[x.de],"[...document.querySelectorAll('.toast')].map(e=>e.textContent).join(' | ')+' / '+((document.querySelector('#modal .ferrm,#modal .ferr')||{}).textContent||'')"));await X(x.de,'ui.modal=null;modal()',100)})}
 const lit=async(quoi,cote)=>{/* deux minutes sans rien toucher, puis au pire un rechargement */
  const H={};for(const k of KS)H[k]=await maison(k);return H};
 /* Les pages ont été remises sur l'Accueil AVANT l'attente ; après, plus personne n'y touche */
 const attend=async()=>{for(const k of KS)await acc(k);await at(ATT)};
 const juge=async(champ,qui)=>{const H=await lit();const re2={};const M=[];for(const x of L){if(!x.ok||!x[champ])continue;const k=qui(x),f=fois(H[k],x[champ]);if(f)t(`${x.n} : ${champ==='re'?'la demande':'la réponse'} se lit une seule fois`,f===1,H[k].L.filter(y=>x[champ].test(y)));else M.push(x)}
  if(M.length){await Promise.all([...new Set(M.map(qui))].map(async k=>{await P[k].recharge();await at(3500);await acc(k);await X(k,'ui.dsAll=true;ui.aqO=true;render()',300);re2[k]=await maison(k)}));for(const x of M){const k=qui(x),v=fois(re2[k],x[champ]);t(`${x.n} : ${champ==='re'?'la demande':'la réponse'} arrive sur l’Accueil sans y toucher`,false,v?'seulement après un rechargement ou dépliée : '+re2[k].L.filter(y=>x[champ].test(y)).join(' | '):'jamais sur l’Accueil : '+re2[k].tx.slice(0,500))}}};
 await attend();if(process.env.VOIR)for(const k of KS)console.log('##',k,(await maison(k)).tx.slice(0,1500));
 await juge('re',x=>x.vers);
 for(const x of L)if(x.ok&&x.ui&&x.ret)await E(x.n+', répondre',async()=>{await x.ui();x.rp=1});
 await attend();if(process.env.VOIR)for(const k of KS)console.log('## après',k,(await maison(k)).tx.slice(0,1500));
 L.forEach(x=>{if(!x.rp)x.ok=0});await juge('ret',x=>x.de);
 /* La relance : la même demande, vieille de quatre jours, sans réponse */
 await E('relancer',async()=>{await X('res',"Object.values(sdD.m).forEach(x=>{if(x.uid===sdMoi()){x.st='dem';x.at=Date.now()-4*864e5}});ui.view=null;ui.tab='jour';render()",400);
  t('sans réponse depuis quatre jours : l’Accueil propose de relancer, une fois',await D(P.res,"dsAtt([]).filter(x=>x.l==='Relancer').length")===1);
  await X('res',"A.rpRel({dataset:{id:rpDort()[0].id}})",300);t('la fenêtre dit à qui et montre les mots',/message privé à (?!la personne)/.test(await P.res.innerText('#modal'))&&/Chaises Zanzi/.test(await P.res.inputValue('#fm_w')),await P.res.innerText('#modal'));
  await X('res','A.rpRelOk()',1200);t('le message est prêt, rien n’est parti seul',/Chaises Zanzi/.test(await D(P.res,"(document.getElementById('dm_t')||{}).value||''")));
  t('relancée, la ligne se tait trois jours',await D(P.res,"dsAtt([]).filter(x=>x.l==='Relancer').length")===0);
  await X('res',"ui.view=null;ui.tab='jour';S.rpVu={};render()",300)});
 for(const k of KS)if(P[k].er.length)t('aucune erreur chez '+k,false,[...new Set(P[k].er)]);
 console.log(ko?'✗':'✓',`${n-ko}/${n} les deux côtés de chaque échange`,LA);await B.fin();process.exit(ko?1:0)})();
