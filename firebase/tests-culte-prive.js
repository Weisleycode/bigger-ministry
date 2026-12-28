// Bloc 5 : le culte, les annonces d'équipe, les moments occupés. Tests serveur (émulateur Firestore, port 8085).
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const tok=u=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:u+'@x.com',email_verified:false,firebase:{sign_in_provider:'password'}})+'.'};
const B='http://127.0.0.1:8085/v1/projects/bigger-ministry/databases/(default)/documents/';
const V=v=>v instanceof Date?{timestampValue:v.toISOString()}:Array.isArray(v)?{arrayValue:{values:v.map(V)}}:typeof v==='number'?{integerValue:String(v)}:v&&typeof v==='object'?{mapValue:{fields:F(v)}}:{stringValue:String(v)};
const F=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V(v)]));
const go=async(m,path,u,body)=>{const x=await fetch(B+path,{method:m,headers:{'content-type':'application/json',...(u?{authorization:'Bearer '+(u==='OWNER'?'owner':tok(u))}:{})},body:body?JSON.stringify(body):undefined});return [x.status,await x.json().catch(()=>({}))]};
const req=async(m,p,u,o)=>(await go(m,p,u,o&&{fields:F(o)}))[0],put=(p,o)=>req('PATCH',p,'OWNER',o);
const mk=o=>'?'+Object.keys(o).map(k=>'updateMask.fieldPaths='+k).join('&'),up=(p,u,o)=>req('PATCH',p+mk(o),u,o);
const C='B5'+Math.floor(Math.random()*1e6),at=Date.now(),J='2026-12-27';
const lst=async(u,col,f,op,v)=>(await go('POST',`pub/${C}:runQuery`,u,{structuredQuery:{from:[{collectionId:col}],where:{fieldFilter:{field:{fieldPath:f},op,value:V(v)}}}}))[0];
(async()=>{const r=[],t=(k,e,v)=>r.push([k,e,v]);
 // uMp ministre principal · uMin ministre · uCond conduite du culte · uChant responsable louange · uCho choriste · uSon média · uFid fidèle · uAsst assistant de uMin
 await put(`churches/${C}`,{owner:'uAdm',staff:[]});
 for(const u of ['uMp','uAdm','uMin','uCond','uChant','uCho','uSon','uFid','uAsst']){await put(`pub/${C}/members/${u}`,{name:u,at});await put(`pub/${C}/events/join_${u}`,{json:'{"ok":1}',at})}
 await put(`org/${C}`,{owner:'uAdm',model:'A',name:'Essai'});await put(`org/${C}/roles/uMp`,{f:['mp'],state:'active',at,by:'uMp'});
 await put(`pub/${C}/acl/aud`,{min:['uMp','uMin'],mr:['uCond','uChant'],mp:['uMp'],by:'uMp',at});
 for(const [k,u,l] of [['conduite','uCond','resp'],['chant','uChant','resp'],['chant','uCho','equipe'],['media','uSon','resp']])await put(`org/${C}/place/${k}__${u}`,{k,u,l,st:'active',by:'uMp',at});
 const L=(uid,fr,z,x={})=>({json:'{"q":"Un mot"}',at,uid,d:J,z,pv:0,fr,...x}),p=i=>`pub/${C}/cul/${i}`,w=(i,u,o)=>req('PATCH',p(i),u,o);
 // Écrire sa partie
 t('la louange écrit pour son équipe',200,await w('a_1','uChant',L('uChant','s_chant','s_chant')));
 t('et pour une autre équipe',200,await w('a_2','uChant',L('uChant','s_chant','s_media')));
 t('et pour les ministres',200,await w('a_3','uChant',L('uChant','s_chant','min')));
 t('« pour tous » attend un accord',200,await w('a_4','uChant',L('uChant','s_chant','att')));
 t('elle ne publie pas seule pour tous',403,await w('a_5','uChant',L('uChant','s_chant','all')));
 t('elle n’écrit pas au nom du média',403,await w('a_6','uChant',L('uChant','s_media','s_media')));
 t('ni au nom des ministres',403,await w('a_7','uChant',L('uChant','min','min')));
 t('un choriste n’écrit pas la partie de l’équipe',403,await w('a_8','uCho',L('uCho','s_chant','s_chant')));
 t('un fidèle n’écrit rien',403,await w('a_9','uFid',L('uFid','s_chant','att')));
 t('pas au nom d’un autre',403,await w('a_10','uChant',L('uMp','s_chant','s_chant')));
 t('un ministre écrit',200,await w('b_1','uMin',L('uMin','min','att')));
 t('la conduite écrit pour tous',200,await w('c_1','uCond',L('uCond','s_conduite','all')));
 t('mot privé à une personne',200,await w('b_2','uMin',L('uMin','min','u_uFid',{pv:1})));
 t('un mot privé ne part pas à un groupe',403,await w('b_3','uMin',L('uMin','min','min',{pv:1})));
 t('mission nommée (visible de la conduite)',200,await w('c_2','uCond',L('uCond','s_conduite','u_uSon')));
 // Lire
 const see=async(i,yes,no)=>{for(const u of yes)t(`${i} lu par ${u}`,200,await req('GET',p(i),u));for(const u of no)t(`${i} fermé à ${u||'un inconnu'}`,403,await req('GET',p(i),u))};
 await see('a_1',['uCho','uChant','uMp','uCond'],['uSon','uFid','uMin','uAdm','uX','']);
 await see('a_2',['uSon','uChant','uMp'],['uCho','uMin','uFid']);
 await see('a_3',['uMin','uMp'],['uCho','uSon','uFid']);
 await see('a_4',['uChant','uMp','uCond'],['uFid','uCho','uMin']);
 await see('b_2',['uFid','uMin'],['uMp','uCond','uAdm']);
 await see('c_1',['uFid','uCho'],['uX','']);
 // Listes, comme l'application les demande
 t('le fidèle liste ce qui est pour tous',200,await lst('uFid','cul','z','IN',['all','u_uFid']));t('mais pas ce qui attend',403,await lst('uFid','cul','z','IN',['all','att']));
 t('le choriste liste son équipe',200,await lst('uCho','cul','z','IN',['all','u_uCho','s_chant']));t('pas celle du média',403,await lst('uCho','cul','z','IN',['s_media']));
 t('le ministre liste les ministres',200,await lst('uMin','cul','z','IN',['all','min']));t('la conduite liste tout le culte',200,await lst('uCond','cul','pv','EQUAL',0));t('jamais les mots privés',403,await lst('uMp','cul','pv','EQUAL',1));t('chacun liste ses écrits',200,await lst('uChant','cul','uid','EQUAL','uChant'));
 // Valider
 t('le fidèle ne valide pas',403,await up(p('a_4'),'uFid',{z:'all',ok:'uFid'}));t('l’auteur non plus',403,await up(p('a_4'),'uChant',{z:'all',ok:'uChant'}));
 t('valider sans changer les mots',403,await up(p('a_4'),'uMp',{z:'all',ok:'uMp',json:'{}'}));t('le ministre principal valide',200,await up(p('a_4'),'uMp',{z:'all',ok:'uMp'}));t('le fidèle lit alors',200,await req('GET',p('a_4'),'uFid'));
 t('l’auteur corrige : cela attend de nouveau',200,await w('a_4','uChant',L('uChant','s_chant','att')));t('et le fidèle ne lit plus',403,await req('GET',p('a_4'),'uFid'));
 t('la conduite valide par délégation',200,await up(p('b_1'),'uCond',{z:'all',ok:'uCond'}));t('et revient dessus',200,await up(p('b_1'),'uMp',{z:'att',ok:'uMp'}));t('on n’ouvre pas une ligne d’équipe à tous',403,await up(p('a_1'),'uMp',{z:'all',ok:'uMp'}));
 t('le ministre principal n’efface pas la ligne d’un autre',403,await req('DELETE',p('a_1'),'uMp'));t('l’auteur l’efface',200,await req('DELETE',p('a_1'),'uChant'));
 t('demande de modification, privée',200,await w('m_1','uMp',L('uMp','min','u_uChant',{pv:1})));t('lue par l’auteur seul',200,await req('GET',p('m_1'),'uChant'));t('pas par la conduite',403,await req('GET',p('m_1'),'uCond'));
 // Assistant d'un ministre
 t('sans délégation, rien',403,await w('d_1','uAsst',L('uAsst','d_uMin','min')));
 await put(`org/${C}/deleg/uMin_uAsst`,{dom:{culte:'preparer'},until:new Date(at+864e5)});t('avec délégation, prépare',200,await w('d_1','uAsst',L('uAsst','d_uMin','min')));
 t('et corrige sa ligne',200,await w('d_1','uAsst',L('uAsst','d_uMin','u_uSon')));t('un ministre corrige la sienne',200,await w('b_2','uMin',L('uMin','min','min')));t('la conduite corrige la sienne, pour tous',200,await w('c_1','uCond',L('uCond','s_conduite','all')));t('la louange corrige pour une autre équipe',200,await w('a_2','uChant',L('uChant','s_chant','s_media')));
 await put(`org/${C}/deleg/uMin_uAsst`,{dom:{culte:'voir'},until:new Date(at+864e5)});t('« voir » n’écrit pas',403,await w('d_2','uAsst',L('uAsst','d_uMin','min')));
 await put(`org/${C}/deleg/uMin_uAsst`,{dom:{culte:'modifier'},until:new Date(at-864e5)});t('date passée : fini',403,await w('d_3','uAsst',L('uAsst','d_uMin','min')));
 // Page d'invité
 const I='abcdefgh12345678',iv=`pub/${C}/culi/${I}`,G=(u,fr,fin,x={})=>({json:'{"n":"Invité"}',at,uid:u,d:J,fin,fr,...x});
 await put(`org/${C}/place/accueil__uSon`,{k:'accueil',u:'uSon',l:'resp',st:'active',by:'uMp',at});await put(`org/${C}/place/accueil__uCho`,{k:'accueil',u:'uCho',l:'equipe',st:'active',by:'uMp',at});
 t('le ministre principal ouvre une page d’invité',200,await req('PATCH',iv,'uMp',G('uMp','min',at+6e5)));t('l’invité la lit sans compte',200,await req('GET',iv,''));t('mais pas la liste',403,await req('GET',`pub/${C}/culi`,''));t('un fidèle ne liste pas',403,await req('GET',`pub/${C}/culi`,'uFid'));
 t('le responsable accueil et protocole aussi',200,await req('PATCH',iv+'2','uSon',G('uSon','s_accueil',at+6e5)));t('et il voit la liste',200,await req('GET',`pub/${C}/culi`,'uSon'));t('pas un équipier de l’accueil',403,await req('PATCH',iv+'3','uCho',G('uCho','s_accueil',at+6e5)));
 t('ni un autre responsable',403,await req('PATCH',iv+'4','uChant',G('uChant','s_chant',at+6e5)));t('ni la conduite',403,await req('PATCH',iv+'5','uCond',G('uCond','s_conduite',at+6e5)));t('ni un autre ministre',403,await req('PATCH',iv+'6','uMin',G('uMin','min',at+6e5)));
 await put(`org/${C}/deleg/uMp_uAsst`,{dom:{culte:'preparer'},until:new Date(at+864e5)});t('l’assistant du ministre principal, oui',200,await req('PATCH',iv+'7','uAsst',G('uAsst','d_uMp',at+6e5)));await put(`org/${C}/deleg/uMin_uAsst`,{dom:{culte:'preparer'},until:new Date(at+864e5)});t('l’assistant d’un autre ministre, non',403,await req('PATCH',iv+'8','uAsst',G('uAsst','d_uMin',at+6e5)));
 t('un fidèle n’en ouvre pas',403,await req('PATCH',iv+'9','uFid',G('uFid','min',at+6e5)));t('adresse trop simple refusée',403,await req('PATCH',`pub/${C}/culi/noel`,'uMp',G('uMp','min',at+6e5)));await put(iv,G('uMp','min',at-1000));t('après le culte, elle se ferme',403,await req('GET',iv,''));
 // Être demandé pour un service : la réponse, raison comprise, entre deux personnes
 const dm=`pub/${C}/dem/uCho/m/service1`;t('un responsable demande',200,await req('PATCH',dm,'uChant',{json:'{"sv":1}',at,uid:'uChant',st:'env'}));t('la personne répond',200,await up(dm,'uCho',{st:'rep',mot:'{"v":"non","m":"En voyage"}',rat:at}));t('celui qui demande lit la raison',200,await req('GET',dm,'uChant'));for(const u of ['uMp','uMin','uSon','uFid'])t('fermé à '+u,403,await req('GET',dm,u));t('elle peut changer d’avis',200,await up(dm,'uCho',{st:'rep',mot:'{"v":"ok"}',rat:at}));t('on ne répond pas à sa place',403,await up(dm,'uChant',{st:'rep',mot:'{"v":"ok"}',rat:at}));
 // Annonces d'équipe
 const q=i=>`pub/${C}/anneq/${i}`,N=(u,k,kind='ann')=>({json:'{"text":"Répétition"}',at,uid:u,kind,k});
 t('le responsable annonce à son équipe',200,await req('PATCH',q('1'),'uChant',N('uChant','chant')));t('un choriste ne publie pas d’annonce',403,await req('PATCH',q('2'),'uCho',N('uCho','chant')));t('mais il répond',200,await req('PATCH',q('3'),'uCho',N('uCho','chant','react')));t('une autre équipe non',403,await req('PATCH',q('4'),'uSon',N('uSon','chant','react')));
 for(const u of ['uCho','uMp'])t('annonce lue par '+u,200,await req('GET',q('1'),u));for(const u of ['uSon','uFid','uMin','uAdm',''])t('annonce fermée à '+(u||'un inconnu'),403,await req('GET',q('1'),u));
 t('le choriste liste son équipe',200,await lst('uCho','anneq','k','EQUAL','chant'));t('le fidèle non',403,await lst('uFid','anneq','k','EQUAL','chant'));
 // Moments occupés
 const o=i=>`pub/${C}/occ/${i}`,O=(u,a,who=[])=>({json:'{"h":"14:00"}',at,uid:u,d:J,a,who});
 t('« Occupé » pour les responsables',200,await req('PATCH',o('1'),'uMin',O('uMin','resp')));t('lu par un ministre',200,await req('GET',o('1'),'uMp'));t('lu par un responsable',200,await req('GET',o('1'),'uChant'));t('fermé au fidèle',403,await req('GET',o('1'),'uFid'));
 t('le détail pour une personne',200,await req('PATCH',o('2'),'uMin',O('uMin','pers',['uAsst'])));t('elle le lit',200,await req('GET',o('2'),'uAsst'));t('pas le ministre principal',403,await req('GET',o('2'),'uMp'));t('« recevoir les fidèles » pour tous',200,await req('PATCH',o('3'),'uMin',O('uMin','tous')));t('lu par le fidèle',200,await req('GET',o('3'),'uFid'));t('pas au nom d’un autre',403,await req('PATCH',o('4'),'uFid',O('uMin','tous')));
 t('listes : pour tous',200,await lst('uFid','occ','a','EQUAL','tous'));t('listes : responsables',200,await lst('uChant','occ','a','EQUAL','resp'));t('fermée au fidèle',403,await lst('uFid','occ','a','EQUAL','resp'));t('listes : à moi',200,await lst('uAsst','occ','who','ARRAY_CONTAINS','uAsst'));
 // Les assistants : un membre confie, une personne à la fois, avec une fin ; l'agenda suit ce qui est coché
 const dl=(from,to,x={})=>({from,to,fromN:from,toN:to,until:new Date(at+864e5*30),dom:{agenda:'voir'},...x}),D=(f,to)=>`org/${C}/deleg/${f}_${to}`;
 t('une responsable confie son agenda',200,await req('PATCH',D('uChant','uAsst'),'uChant',dl('uChant','uAsst')));
 t('pas au nom d’un autre',403,await req('PATCH',D('uMp','uAsst'),'uAsst',dl('uMp','uAsst')));
 t('pas à soi-même',403,await req('PATCH',D('uChant','uChant'),'uChant',dl('uChant','uChant')));
 t('pas pour toujours',403,await req('PATCH',D('uChant','uSon'),'uChant',dl('uChant','uSon',{until:new Date(at+864e5*500)})));
 t('pas depuis l’extérieur',403,await req('PATCH',D('uX','uAsst'),'uX',dl('uX','uAsst')));
 const II=(id)=>`org/${C}/agenda/uChant/items/${id}`,B1={booleanValue:false},it=(by,x={},pv=false)=>({fields:{...F({json:'{"t":"Réunion"}',d:J,status:'prévu',at,by,...x}),priv:{booleanValue:pv}}}),pi=async(id,u,b)=>(await go('PATCH',II(id),u,b))[0];
 t('elle ouvre un rendez-vous',200,await pi('i1','uChant',it('uChant')));t('elle garde l’autre',200,await pi('i2','uChant',it('uChant',{},true)));
 const li=async(u,f)=>(await go('POST',`org/${C}/agenda/uChant:runQuery`,u,{structuredQuery:{from:[{collectionId:'items'}],...(f?{where:{fieldFilter:{field:{fieldPath:'priv'},op:'EQUAL',value:B1}}}:{})}}))[0];
 t('l’assistant lit la liste ouverte',200,await li('uAsst',1));t('jamais la liste entière',403,await li('uAsst',0));t('ni le rendez-vous gardé',403,await req('GET',II('i2'),'uAsst'));t('un autre ne lit rien',403,await li('uSon',1));t('« voir » ne propose pas',403,await pi('i3','uAsst',it('uAsst',{status:'brouillon'})));
 await req('PATCH',D('uChant','uAsst'),'uChant',dl('uChant','uAsst',{dom:{agenda:'preparer'}}));t('« proposer » propose',200,await pi('i3','uAsst',it('uAsst',{status:'brouillon'})));t('sans l’inscrire lui-même',403,await pi('i4','uAsst',it('uAsst')));t('ni changer',403,await pi('i1','uAsst',it('uAsst',{d:'2026-12-28'})));t('ni au nom d’une autre',403,await pi('i5','uAsst',it('uChant',{status:'brouillon'})));t('ni trop long',403,await pi('i6','uAsst',it('uAsst',{status:'brouillon',json:'x'.repeat(3100)})));
 await req('PATCH',D('uChant','uAsst'),'uChant',dl('uChant','uAsst',{dom:{agenda:'modifier'}}));t('« modifier » change',200,await pi('i1','uAsst',it('uAsst',{d:'2026-12-28'})));t('pas ce qui est gardé',403,await pi('i2','uAsst',it('uAsst')));t('n’efface pas',403,await req('DELETE',II('i1'),'uAsst'));
 t('elle retire tout',200,await req('DELETE',D('uChant','uAsst'),'uChant'));t('l’assistant ne lit plus rien',403,await li('uAsst',1));
 // « Une information du culte change » : seul celui qui valide prévient toute l'église, sans aucun mot dedans
 const av=(u,i,j='{"t":"culte"}',d=J)=>req('PATCH',`pub/${C}/cula/${d}/m/${i}`,u,{json:j,at,uid:u});
 t('le ministre principal prévient',200,await av('uMp','v1'));t('la conduite du culte prévient',200,await av('uCond','v2'));for(const u of ['uMin','uChant','uFid','uAsst','uX'])t('ne prévient pas : '+u,403,await av(u,'v3'+u));
 t('aucun texte ne passe',403,await av('uMp','v4','{"t":"Bonjour"}'));t('un avis ne se change pas',403,await av('uMp','v1'));t('ni ne se lit',403,await req('GET',`pub/${C}/cula/${J}/m/v1`,'uFid'));
 const inf=(u,z)=>w('info_'+u+z,u,{json:'{"ty":"info","i":{"spe":"Fête"}}',at,uid:u,d:J,z,pv:0,fr:'min'});t('la fiche du culte par le ministre principal',200,await inf('uMp','all'));t('et par la conduite',200,await inf('uCond','all'));t('pas par un ministre',403,await inf('uMin','all'));t('il la propose',200,await inf('uMin','att'));t('un fidèle la lit',200,await req('GET',p('info_uMpall'),'uFid'));t('mais pas une proposition',403,await req('GET',p('info_uMinatt'),'uFid'));
 // Rien ne sort de l'église
 for(const c of ['cul','anneq','occ'])t(c+' fermé à l’extérieur',403,await req('GET',`pub/${C}/${c}`,'uX'));
 // Le ministre principal retire la place : le droit de publier pour tous s'arrête aussitôt
 t('la conduite publie encore',200,await w('z_1','uCond',L('uCond','s_conduite','all')));await put(`org/${C}/place/conduite__uCond`,{k:'conduite',u:'uCond',l:'resp',st:'ended',by:'uMp',at});t('place retirée : elle ne publie plus pour tous',403,await w('z_2','uCond',L('uCond','s_conduite','all')));
 const b=r.filter(x=>x[1]!==x[2]);b.forEach(x=>console.log('✗',x[0],'attendu',x[1],'reçu',x[2]));console.log(`${r.length-b.length} sur ${r.length}`);process.exit(b.length?1:0)})();
