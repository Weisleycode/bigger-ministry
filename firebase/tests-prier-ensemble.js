/* Prier tous ensemble : tous les micros ouverts, douze voix à la fois, et elles s'alternent. Émulateur (port 8085).
   Lancer : node firebase/tests-prier-ensemble.js [dossier de captures] */
const fs=require('fs'),{banc,req,at,W}=require('./banc.js'),OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
let n=0,bad=0;const t=(k,ok,v)=>{n++;if(!ok)bad++;console.log(ok?'✓':'✗',k,ok?'':'→ '+String(JSON.stringify(v)).slice(0,500))};
const Z=Math.random().toString(36).slice(2,7).replace(/\d/g,'z'),C='PE-'+Math.floor(Math.random()*9000+1000)+'A',P='pa'+Z,R='ru'+Z,M='ma'+Z,NM={[P]:['Paul','Berger',C,1],[R]:['Ruth','Garnier',C],[M]:['Marc','Aubin',C]},now=()=>Date.now();
(async()=>{const K=await banc(NM,t),{D,go,main}=K,st=async(...a)=>(await req(...a)).s;
 try{await K.eglise(C,{min:[P],mp:[P]});const [p,r,m]=await Promise.all([K.compte(P),K.compte(R),K.compte(M)]);
  /* La règle du tour, sur dix minutes de prière à quarante */
  const S=JSON.parse(await D(p,`(()=>{const L=[...Array(40)].map((_,i)=>({u:'u'+i,f:i<30?2+i%2:i<35?1:0})),D={},ent={},T=[];let on=[],max=0,ch=0;for(let s=0;s<600;s+=5){const av=on.slice();on=prTour(on,L,D,11,1e12+s*1000);max=Math.max(max,on.length);ch=Math.max(ch,on.filter(u=>!av.includes(u)).length*(s>0));on.forEach(u=>ent[u]=(ent[u]||0)+5)}
   const vide=prTour([],L.slice(0,11),{},11,1e12);const D2={},a=prTour([],L.slice(0,12).map(x=>({...x,f:2})),D2,11,1e12),bas=a[3],b=prTour(a,L.slice(0,12).map(x=>({...x,f:x.u===bas?0:3})),D2,11,1e12+11000);return JSON.stringify({max,ch,forts:Object.keys(ent).filter(u=>+u.slice(1)<30).length,min:Math.min(...[...Array(30)].map((_,i)=>ent['u'+i]||0)),muets:ent.u39||0,vide,bas:b.includes(bas),b:b.length})})()`));
  t('jamais plus de onze voix en plus de l’organisateur',S.max===11,S);t('les trente qui prient à voix claire sont tous entendus',S.forts===30&&S.min>=30,S);t('un micro silencieux ne prend pas de place',S.muets===0,S);t('au plus quatre voix changent à la fois',S.ch<=4,S);t('à douze ou moins, tout le monde s’entend : pas de tour',S.vide.length===0,S);t('qui se tait laisse sa place à qui prie fort',S.bas===false&&S.b===11,S);
  /* Un vrai direct */
  await D(p,"dpEqVoir().then(()=>dirPull(true)).then(()=>{A.dir();ui.dirR=0;reRe();return 1})");await at(400);await p.fill('#dir_t','Nuit de prière');await go(p,'[data-a=dirOuvre]');await W(()=>D(p,'!!(dirC&&dirC.P&&dirC.P.e==="ok")'),25000);const id=await D(p,'dirC.id'),dir=`pub/${C}/dir/${id}`;
  for(const x of [r,m]){await D(x,'dirPull(true).then(()=>{A.dir();return 1})');await go(x,'[data-a=dirEcoute]')}await p.locator('[data-a=dirLibres]').click();
  const U=[...Array(14)].map((_,i)=>'px'+i+Z),dit=(u,i,f)=>req('PATCH',dir+'/v/'+u,'OWNER',{s:'ses'+i,n:'Personne '+i,mi:0,at:now(),f});await Promise.all(U.map((u,i)=>dit(u,i,i<3?0:2)));
  await W(()=>r.locator('[data-a=dirPrend]').isVisible(),20000);await go(r,'[data-a=dirPrend]');t('le quinzième micro s’ouvre sans refus',await W(()=>D(r,'!!(dirC.P&&dirC.P.e==="ok")'),20000));
  const on=async()=>((((await req('GET',dir,'OWNER')).j.fields.on||{}).arrayValue||{}).values||[]).map(x=>x.stringValue);t('l’appareil de Paul choisit onze voix',await W(async()=>(await on()).length===11,30000),await on());
  await at(12000);let o=await on();t('les silencieux n’y sont pas',!U.slice(0,3).some(u=>o.includes(u)),o);
  t('Marc entend Paul et onze voix, pas plus',await W(async()=>{const L=JSON.parse(await D(m,'JSON.stringify(dirC.V.map(x=>x.u))'));return L.length===12&&L.includes(P)},20000),await D(m,'JSON.stringify(dirC.V.map(x=>x.u))'));t('le son de Paul arrive toujours',await K.entend(m,P,25000));
  await dit(U[5],5,0);await dit(U[0],0,3);t('celle qui se tait laisse sa place, l’autre prend le relais',await W(async()=>{o=await on();return !o.includes(U[5])&&o.includes(U[0])},35000),[o,U[5],U[0]]);
  const e=await D(r,'prMoi(dirC)'),tx=await main(r);t('Ruth lit si on l’entend ou si son tour revient',e===1?/On vous entend en ce moment/.test(tx):/votre tour revient/.test(tx),[e,tx]);if(OUT){await r.screenshot({path:OUT+'/ruth.png'});await p.screenshot({path:OUT+'/paul.png'});await m.screenshot({path:OUT+'/marc.png'})}
  t('Ruth ne choisit pas qui l’on entend',await st('PATCH',dir+'?updateMask.fieldPaths=on',R,{on:[R]})===403);t('une force inventée est refusée',await st('PATCH',dir+'/v/'+R,R,{s:'a',n:'Ruth',mi:0,at:now(),f:9})===403);t('Paul n’en met pas treize',await st('PATCH',dir+'?updateMask.fieldPaths=on',P,{on:[...Array(13)].map((_,i)=>'x'+i)})===403);
  await p.locator('[data-a=dirMuets]').click();t('« Fermer tous les micros » : on n’entend plus que Paul',await W(async()=>!(await on()).length&&await D(m,'dirC.V.length')===1&&!await D(r,'!!dirC.P'),25000),[await on(),await D(m,'JSON.stringify(dirC.V)')]);
  for(const x of [p,r,m])t('rien ne déborde',await K.deborde(x)<=1)}
 catch(e){t('déroulé sans incident',false,e.stack)}finally{console.log(n-bad+' sur '+n);await K.fin();process.exit(bad?1:0)}})();
