// L'argent d'un service : qui le lit, qui l'écrit. Tests serveur (émulateur Firestore, port 8085). Lancer : node firebase/tests-argent-service.js
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const tok=u=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:u+'@x.com',email_verified:false,firebase:{sign_in_provider:'password'}})+'.'};
const B='http://127.0.0.1:8085/v1/projects/bigger-ministry/databases/(default)/documents/';
const V=v=>v instanceof Date?{timestampValue:v.toISOString()}:Array.isArray(v)?{arrayValue:{values:v.map(V)}}:typeof v==='number'?{integerValue:String(v)}:v&&typeof v==='object'?{mapValue:{fields:F(v)}}:{stringValue:String(v)};
const F=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V(v)]));
const go=async(m,path,u,body)=>{const x=await fetch(B+path,{method:m,headers:{'content-type':'application/json',...(u?{authorization:'Bearer '+(u==='OWNER'?'owner':tok(u))}:{})},body:body?JSON.stringify(body):undefined});return [x.status,await x.json().catch(()=>({}))]};
const req=async(m,p,u,o)=>(await go(m,p,u,o&&{fields:F(o)}))[0],put=(p,o)=>req('PATCH',p,'OWNER',o);
const mk=o=>'?'+Object.keys(o).map(k=>'updateMask.fieldPaths='+k).join('&'),up=(p,u,o)=>req('PATCH',p+mk(o),u,o);
const C='AR'+Math.floor(Math.random()*1e6),at=Date.now();
(async()=>{const r=[],t=(k,e,v)=>r.push([k,e,v]);
 const eglise=async(C,mp)=>{await put(`churches/${C}`,{owner:'uAdm',staff:[],staffUids:['uTech']});await put(`org/${C}`,{owner:'uAdm',model:'A',name:'Essai'});await put(`pub/${C}/acl/aud`,{min:['uMin'],mr:['uResp'],mp,by:'uAdm',at});
  for(const u of ['uMp','uAdm','uTech','uMin','uResp','uAdj','uEq','uAutre','uTres','uTres2','uFid','uFini']){await put(`pub/${C}/members/${u}`,{name:u,at});await put(`pub/${C}/events/join_${u}`,{json:'{"ok":1}',at})}
  for(const [k,u,l,st] of [['chant','uResp','resp'],['chant','uAdj','adj'],['chant','uEq','equipe'],['media','uAutre','resp'],['finances','uTres','resp'],['tresorier','uTres2','equipe'],['chant','uFini','resp','ended']])await put(`org/${C}/place/${k}__${u}`,{k,u,l,st:st||'active',by:'uAdm',at})};
 await eglise(C,['uMp']);
 const L=(u,k,z,x={})=>({json:'{"exp":[]}',at,uid:u,k,z,...x}),w=(u,k,z,x,id)=>req('PATCH',`pub/${C}/dbud/${id||z+'_'+k+'__'+u}`,u,L(u,k,z,x)),g=(u,i)=>req('GET',`pub/${C}/dbud/${i}`,u);
 const q=async(u,f,v)=>(await go('POST',`pub/${C}:runQuery`,u,{structuredQuery:{from:[{collectionId:'dbud'}],where:{fieldFilter:{field:{fieldPath:f},op:'EQUAL',value:V(v)}}}}))[0],tout=u=>go('GET',`pub/${C}/dbud?pageSize=300`,u).then(x=>x[0]);
 t('le responsable demande',200,await w('uResp','chant','dem'));t('il ne fixe pas le montant ni ne valide',403,await w('uResp','chant','acc'));t('ni pour un autre service',403,await w('uResp','media','dem'));
 for(const u of ['uAdj','uEq','uFid','uMin','uTech','uAdm','uFini','uX'])t(u+' n’écrit pas',403,await w(u,'chant','dem'));
 for(const u of ['uTres','uTres2','uMp'])t(u+' écrit les accords',200,await w(u,'chant','acc'));
 t('pas au nom d’un autre',403,await w('uTres','chant','acc',{uid:'uMp'}));t('pas sous un autre nom de fiche',403,await w('uResp','chant','dem',{},'acc_chant__uTres'));t('pas un champ en plus',403,await w('uResp','chant','dem',{x:'1'}));
 for(const u of ['uResp','uTres','uTres2','uMp'])t(u+' lit',200,await g(u,'dem_chant__uResp'));
 for(const u of ['uAdj','uEq','uAutre','uFid','uMin','uTech','uAdm','uFini','uX',null])t((u||'sans compte')+' ne lit pas',403,await g(u,'dem_chant__uResp'));
 for(const u of ['uTres','uTres2','uMp'])t(u+' liste tout',200,await tout(u));for(const u of ['uResp','uAdj','uFid','uAdm'])t(u+' ne liste pas tout',403,await tout(u));
 t('le responsable liste son service',200,await q('uResp','k','chant'));t('pas un autre',403,await q('uResp','k','media'));t('l’adjoint non plus',403,await q('uAdj','k','chant'));t('chacun peut demander ce qu’il a écrit',200,await q('uAdj','uid','uAdj'));
 await put(`org/${C}/place/chant__uResp`,{k:'chant',u:'uResp',l:'resp',st:'ended',by:'uMp',at});t('place retirée : il ne lit plus le reste',403,await g('uResp','acc_chant__uMp'));t('et n’écrit plus',403,await w('uResp','chant','dem'));
 const D=C+'S';await eglise(D,[]);t('sans ministre principal inscrit, la personne qui a créé l’espace écrit',200,await req('PATCH',`pub/${D}/dbud/acc_chant__uAdm`,'uAdm',L('uAdm','chant','acc')));t('et liste',200,(await go('GET',`pub/${D}/dbud?pageSize=300`,'uAdm'))[0]);t('pas l’équipe technique',403,(await go('GET',`pub/${D}/dbud?pageSize=300`,'uTech'))[0]);
 const b=r.filter(x=>x[1]!==x[2]);b.forEach(x=>console.log('✗',x[0],'attendu',x[1],'reçu',x[2]));console.log(`${r.length-b.length} sur ${r.length}`);process.exit(b.length?1:0)})();
