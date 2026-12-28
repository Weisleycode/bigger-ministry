// Le budget d'un ministère : qui le lit, qui l'écrit. Tests serveur (émulateur Firestore, port 8085). Lancer : node firebase/tests-budget-ministere.js
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const tok=(u,an)=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:u+'@x.com',email_verified:false,firebase:{sign_in_provider:an?'anonymous':'password'}})+'.'};
const B='http://127.0.0.1:8085/v1/projects/bigger-ministry/databases/(default)/documents/';
const V=v=>Array.isArray(v)?{arrayValue:{values:v.map(V)}}:typeof v==='number'?{integerValue:String(v)}:{stringValue:String(v)};
const F=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V(v)]));
const go=async(m,path,u,body)=>{const x=await fetch(B+path,{method:m,headers:{'content-type':'application/json',...(u?{authorization:'Bearer '+(u==='OWNER'?'owner':tok(u))}:{})},body:body?JSON.stringify(body):undefined});return [x.status,await x.json().catch(()=>({}))]};
const req=async(m,p,u,o)=>(await go(m,p,u,o&&{fields:F(o)}))[0],put=(p,o)=>req('PATCH',p,'OWNER',o);
const C='BM'+Math.floor(Math.random()*1e6),at=Date.now();
(async()=>{const r=[],t=(k,e,v)=>r.push([k,e,v]);
 const eglise=async(C,mp,acl=1)=>{await put(`churches/${C}`,{owner:'uAdm',staff:[],staffUids:['uTech']});await put(`org/${C}`,{owner:'uAdm',model:'A',name:'Essai'});if(acl)await put(`pub/${C}/acl/aud`,{min:['uMin','uMin2','uMp','uTresMin'],mr:['uResp'],mp,by:'uAdm',at});
  for(const u of ['uMp','uAdm','uTech','uMin','uMin2','uResp','uTres','uTresMin','uFid','uFini','uTresFini']){await put(`pub/${C}/members/${u}`,{name:u,at});await put(`pub/${C}/events/join_${u}`,{json:'{"ok":1}',at})}
  for(const [k,u,l,st] of [['chant','uResp','resp'],['finances','uTres','resp'],['tresorier','uTresMin','equipe'],['tresorier','uTresFini','resp','ended']])await put(`org/${C}/place/${k}__${u}`,{k,u,l,st:st||'active',by:'uAdm',at})};
 await eglise(C,['uMp']);
 const w=(u,z,m,x={},id)=>req('PATCH',`pub/${C}/mbud/${id||z+'_'+m+'__'+u}`,u,{json:'{}',at,uid:u,m,z,...x}),g=(u,i)=>req('GET',`pub/${C}/mbud/${i}`,u);
 const q=async(u,f,v)=>(await go('POST',`pub/${C}:runQuery`,u,{structuredQuery:{from:[{collectionId:'mbud'}],where:{fieldFilter:{field:{fieldPath:f},op:'EQUAL',value:V(v)}}}}))[0],tout=u=>go('GET',`pub/${C}/mbud?pageSize=300`,u).then(x=>x[0]);
 t('un ministre demande',200,await w('uMin','dem','uMin'));t('le ministre principal aussi',200,await w('uMp','dem','uMp'));t('et le trésorier qui est ministre',200,await w('uTresMin','dem','uTresMin'));
 for(const u of ['uFid','uResp','uTres','uAdm','uTech','uX'])t(u+' n’a pas de budget de ministère',403,await w(u,'dem',u));
 t('pas à la place d’un autre ministre',403,await w('uMin','dem','uMin2'));t('même la trésorerie ne demande pas pour lui',403,await w('uTres','dem','uMin'));t('ni le ministre principal',403,await w('uMp','dem','uMin'));
 for(const u of ['uTres','uTresMin','uMp'])t(u+' donne un accord',200,await w(u,'acc','uMin'));
 for(const u of ['uMin','uTresMin','uMp'])t(u+' ne s’accorde rien à soi-même',403,await w(u,'acc',u));
 t('la trésorerie répond au ministre principal',200,await w('uTres','acc','uMp'));
 for(const u of ['uMin2','uResp','uFid','uAdm','uTech','uTresFini','uX'])t(u+' ne donne pas d’accord',403,await w(u,'acc','uMin'));
 t('pas au nom d’un autre',403,await w('uTres','acc','uMin',{uid:'uMp'}));t('pas sous un autre nom de fiche',403,await w('uMin','dem','uMin',{},'acc_uMin__uTres'));t('pas une fiche de demande déguisée en accord',403,await w('uMin','acc','uMin',{},'dem_uMin__uMin'));t('pas un champ en plus',403,await w('uMin','dem','uMin',{x:'1'}));t('pas une autre sorte',403,await w('uMin','zzz','uMin'));t('pas un texte immense',403,await w('uMin','dem','uMin',{json:'x'.repeat(60001)}));t('pas une date à venir',403,await w('uMin','dem','uMin',{at:Date.now()+9e7}));
 for(const u of ['uMin','uTres','uTresMin','uMp'])t(u+' lit la demande',200,await g(u,'dem_uMin__uMin'));t('le ministre lit l’accord',200,await g('uMin','acc_uMin__uTres'));
 for(const u of ['uMin2','uResp','uFid','uAdm','uTech','uTresFini','uX',null]){t((u||'sans compte')+' ne lit pas la demande',403,await g(u,'dem_uMin__uMin'));t((u||'sans compte')+' ne lit pas l’accord',403,await g(u,'acc_uMin__uTres'))}
 t('le ministre retrouve son budget',200,await q('uMin','m','uMin'));t('pas celui d’un autre',403,await q('uMin2','m','uMin'));
 for(const u of ['uTres','uTresMin','uMp'])t(u+' liste tout',200,await tout(u));for(const u of ['uMin','uFid','uAdm','uTech'])t(u+' ne liste pas tout',403,await tout(u));
 t('chacun retrouve ce qu’il a écrit, pour l’effacer',200,await q('uMin','uid','uMin'));t('un autre n’efface pas',403,await req('DELETE',`pub/${C}/mbud/dem_uMin__uMin`,'uTres'));t('l’auteur efface',200,await req('DELETE',`pub/${C}/mbud/dem_uMin__uMin`,'uMin'));
 await req('DELETE',`pub/${C}/events/join_uMin`,'OWNER');t('retiré de l’église : plus de demande',403,await w('uMin','dem','uMin'));t('ni de lecture',403,await g('uMin','acc_uMin__uTres'));
 await put(`org/${C}/place/finances__uTres`,{k:'finances',u:'uTres',l:'resp',st:'ended',by:'uMp',at});t('place de trésorerie retirée : il ne lit plus',403,await g('uTres','dem_uMp__uMp'));t('et n’accorde plus',403,await w('uTres','acc','uMin2'));
 const D=C+'S';await eglise(D,[],0);const d=(u,z,m)=>req('PATCH',`pub/${D}/mbud/${z}_${m}__${u}`,u,{json:'{}',at,uid:u,m,z});t('sans liste de ministres, la personne qui a créé l’espace demande',200,await d('uAdm','dem','uAdm'));t('mais ne s’accorde rien',403,await d('uAdm','acc','uAdm'));t('et un inconnu de la liste non',403,await d('uMin','dem','uMin'));
 const b=r.filter(x=>x[1]!==x[2]);b.forEach(x=>console.log('✗',x[0],'attendu',x[1],'reçu',x[2]));console.log(`${r.length-b.length} sur ${r.length}`);process.exit(b.length?1:0)})();
