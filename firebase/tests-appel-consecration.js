// Bloc 3 — tests serveur : appel, consécration, Père de la vision (émulateur Firestore).
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const tok=u=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:u+'@x.com',email_verified:false,firebase:{sign_in_provider:'password'}})+'.'};
const B='http://127.0.0.1:8085/v1/projects/bigger-ministry/databases/(default)/documents/';
const V=v=>v===null?{nullValue:null}:Array.isArray(v)?{arrayValue:{values:v.map(V)}}:typeof v==='number'?{integerValue:String(v)}:typeof v==='boolean'?{booleanValue:v}:typeof v==='object'?{mapValue:{fields:F(v)}}:{stringValue:String(v)};
const F=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V(v)]));
const req=async(m,path,u,body)=>(await fetch(B+path,{method:m,headers:{'content-type':'application/json',...(u?{authorization:'Bearer '+(u==='OWNER'?'owner':tok(u))}:{})},body:body?JSON.stringify({fields:F(body)}):undefined})).status;
const put=(p,o)=>req('PATCH',p,'OWNER',o);
const C='T3'+Math.floor(Math.random()*1e6),C2=C+'I';const at=1;
(async()=>{const r=[];const t=(k,e,v)=>r.push([k,e,v]);
 for(const c of [C,C2]){await put(`churches/${c}`,{owner:'uMp',staff:[]});for(const u of ['uMp','uPere','uAdm','uMarie','uJoel','uRuth']){await put(`pub/${c}/members/${u}`,{name:u,at});await put(`pub/${c}/events/join_${u}`,{json:'{"ok":1}',at})}}
 await put(`org/${C}`,{owner:'uMp',model:'A',name:'Réseau'});await put(`org/${C2}`,{owner:'uMp',model:'C',name:'Seule'});
 for(const c of [C,C2]){await put(`org/${c}/roles/uMp`,{f:['mp'],state:'active',at,by:'uMp'});await put(`org/${c}/roles/uAdm`,{f:['admin'],state:'active',at,by:'uMp'})}
 // Le Père de la vision
 const O=(x)=>({owner:'uMp',model:'A',name:'Réseau',...x});
 t('admin ne désigne pas le Père',403,await req('PATCH',`org/${C}`,'uAdm',O({father:'uAdm'})));
 t('membre non plus',403,await req('PATCH',`org/${C}`,'uMarie',O({father:'uMarie'})));
 t('le ministre principal le reconnaît',200,await req('PATCH',`org/${C}`,'uMp',O({father:'uPere'})));
 t('ensuite il ne le change plus',403,await req('PATCH',`org/${C}`,'uMp',O({father:'uMp'})));
 // Appel
 const K=(u,x={})=>({u,n:u,m:'pasteur',w:'Depuis longtemps.',st:'dit',by:u,at,...x});const cp=(u,c=C)=>`org/${c}/call/${u}`;
 t('Marie exprime un appel',200,await req('PATCH',cp('uMarie'),'uMarie',K('uMarie')));
 t('pas au nom d’un autre',403,await req('PATCH',cp('uJoel'),'uMarie',K('uJoel',{by:'uMarie'})));
 t('étranger refusé',403,await req('PATCH',cp('uX'),'uX',K('uX')));
 t('le ministre principal le lit',200,await req('GET',cp('uMarie'),'uMp'));t('le Père le lit',200,await req('GET',cp('uMarie'),'uPere'));t('Marie le lit',200,await req('GET',cp('uMarie'),'uMarie'));
 t('l’administrateur ne le lit pas',403,await req('GET',cp('uMarie'),'uAdm'));t('un membre non plus',403,await req('GET',cp('uMarie'),'uJoel'));
 t('un membre ne peut pas lister',403,await req('GET',`org/${C}/call`,'uJoel'));t('l’administrateur non plus',403,await req('GET',`org/${C}/call`,'uAdm'));t('le ministre principal liste',200,await req('GET',`org/${C}/call`,'uMp'));
 t('sans appel : vide, pas refusé',404,await req('GET',cp('uJoel'),'uJoel'));
 t('Marie ne s’accorde pas un accompagnement',403,await req('PATCH',cp('uMarie'),'uMarie',K('uMarie',{st:'chemin',who:'Moi'})));
 t('le ministre principal accompagne',200,await req('PATCH',cp('uMarie'),'uMp',K('uMarie',{st:'chemin',who:'Ruth',mot:'Avançons.',by:'uMp'})));
 t('il ne change pas ses mots',403,await req('PATCH',cp('uMarie'),'uMp',K('uMarie',{w:'Autre',st:'chemin',who:'Ruth',mot:'Avançons.',by:'uMp'})));
 t('l’administrateur ne répond pas',403,await req('PATCH',cp('uMarie'),'uAdm',K('uMarie',{st:'chemin',who:'Ruth',mot:'Avançons.',by:'uAdm'})));
 t('personne d’autre n’efface',403,await req('DELETE',cp('uMarie'),'uMp'));t('Marie peut effacer',200,await req('DELETE',cp('uMarie'),'uMarie'));
 // Consécration
 const Z=(u,by,x={})=>({u,n:u,m:'pasteur',t:'Pasteur',etat:'confirme',by,at,...x});const z=(u,c=C)=>`org/${c}/consec/${u}`;
 t('le ministre principal ne consacre pas',403,await req('PATCH',z('uMarie'),'uMp',Z('uMarie','uMp')));t('ni ne déclare en réseau apostolique',403,await req('PATCH',z('uMarie'),'uMp',Z('uMarie','uMp',{etat:'declare'})));
 t('l’administrateur ne consacre pas',403,await req('PATCH',z('uMarie'),'uAdm',Z('uMarie','uAdm')));t('personne ne se consacre',403,await req('PATCH',z('uMarie'),'uMarie',Z('uMarie','uMarie')));
 t('on peut se dire consacré ailleurs',200,await req('PATCH',z('uJoel'),'uJoel',Z('uJoel','uJoel',{etat:'declare'})));t('pas pour un autre',403,await req('PATCH',z('uRuth'),'uJoel',Z('uRuth','uJoel',{etat:'declare'})));
 t('le Père consacre',200,await req('PATCH',z('uMarie'),'uPere',Z('uMarie','uPere')));t('le Père confirme',200,await req('PATCH',z('uJoel'),'uPere',Z('uJoel','uPere')));
 t('confirmé : Joël ne le change plus',403,await req('PATCH',z('uJoel'),'uJoel',Z('uJoel','uJoel',{etat:'declare',m:'apotre'})));t('ministère inconnu refusé',403,await req('PATCH',z('uRuth'),'uPere',Z('uRuth','uPere',{m:'intercession'})));
 t('jamais effacé',403,await req('DELETE',z('uMarie'),'uPere'));t('un membre lit les ministres',200,await req('GET',`org/${C}/consec`,'uRuth'));t('un étranger non',403,await req('GET',`org/${C}/consec`,'uX'));
 t('une personne sans compte',200,await req('PATCH',z('xabc12345'),'uPere',Z('','uPere',{n:'Pasteur Élie'})));t('identifiant faux refusé',403,await req('PATCH',z('abc'),'uPere',Z('','uPere')));
 t('église indépendante : déclaration',200,await req('PATCH',z('uMarie',C2),'uMp',Z('uMarie','uMp',{etat:'declare'})));t('mais pas de confirmation',403,await req('PATCH',z('uRuth',C2),'uMp',Z('uRuth','uMp')));
 const DD=by=>({par:'Pasteur X',d:'2020-01-01',lieu:'',by,at}),dd=(u,c=C)=>`org/${c}/consecd/${u}`;
 t('le Père écrit par qui',200,await req('PATCH',dd('uMarie'),'uPere',DD('uPere')));t('un membre ne le lit pas',403,await req('GET',dd('uMarie'),'uJoel'));t('l’administrateur non plus',403,await req('GET',dd('uMarie'),'uAdm'));t('Marie le lit',200,await req('GET',dd('uMarie'),'uMarie'));t('confirmé : elle ne le change plus',403,await req('PATCH',dd('uMarie'),'uMarie',DD('uMarie')));t('Ruth écrit le sien avant de déclarer',200,await req('PATCH',dd('uRuth'),'uRuth',DD('uRuth')));t('pas celui d’un autre',403,await req('PATCH',dd('uAdm'),'uRuth',DD('uRuth')));t('le ministre principal liste',200,await req('GET',`org/${C}/consecd`,'uMp'));t('un membre ne liste pas',403,await req('GET',`org/${C}/consecd`,'uJoel'));
 // Note privée du Père sur un ministre
 const M='people/uMarie/ministry/'+C;t('le Père écrit la fiche',200,await req('PATCH',M,'uPere',{father:'uPere',note:'Avancer doucement.',allow:[]}));t('le ministre principal ne la lit pas',403,await req('GET',M,'uMp'));t('Marie la lit',200,await req('GET',M,'uMarie'));
 t('un membre n’ouvre pas de fiche',403,await req('PATCH','people/uRuth/ministry/'+C,'uJoel',{father:'uJoel',note:'x',allow:[]}));
 const b=r.filter(x=>x[1]!==x[2]);b.forEach(x=>console.log('✗',x[0],'attendu',x[1],'reçu',x[2]));console.log(b.length?`ÉCHECS ${b.length}/${r.length}`:'TOUT OK '+r.length);process.exit(b.length?1:0)})();
