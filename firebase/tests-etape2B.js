// Étape 2B — tests serveur des places dans un service (émulateur Firestore).
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const tok=u=>{const n=Math.floor(Date.now()/1000);return b64({alg:'none'})+'.'+b64({sub:u,user_id:u,aud:'bigger-ministry',iss:'https://securetoken.google.com/bigger-ministry',iat:n,exp:n+3600,auth_time:n,email:u+'@x.com',email_verified:false,firebase:{sign_in_provider:'password'}})+'.'};
const B='http://127.0.0.1:8085/v1/projects/bigger-ministry/databases/(default)/documents/';
const V=v=>v===null?{nullValue:null}:Array.isArray(v)?{arrayValue:{values:v.map(V)}}:typeof v==='number'?{integerValue:String(v)}:typeof v==='boolean'?{booleanValue:v}:typeof v==='object'?{mapValue:{fields:F(v)}}:{stringValue:String(v)};
const F=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,V(v)]));
const req=async(m,path,u,body)=>(await fetch(B+path,{method:m,headers:{'content-type':'application/json',...(u?{authorization:'Bearer '+(u==='OWNER'?'owner':tok(u))}:{})},body:body?JSON.stringify({fields:F(body)}):undefined})).status;
const put=(p,o)=>req('PATCH',p,'OWNER',o);
const C='T2B'+Math.floor(Math.random()*1e6);const at=1;
const P=(k,u)=>`org/${C}/place/${k}__${u}`;
const pl=(k,u,l,by,x={})=>Object.assign({k,u,l,st:'active',by,at,src:'demande',n:u},x);
(async()=>{const r={},exp={};const t=(k,e,v)=>{r[k]=v;exp[k]=e};
 // Église : propriétaire uMp ; Père uPere ; membres approuvés
 await put(`churches/${C}`,{owner:'uMp',staff:[]});
 for(const u of ['uMp','uPere','uResp','uResp2','uMarie','uAda','uRuth','uJonas','uX']){await put(`pub/${C}/members/${u}`,{name:u,at});await put(`pub/${C}/events/join_${u}`,{json:'{"ok":1}',at})}
 t('demarrage_structure',200,await req('PATCH',`org/${C}`,'uMp',{owner:'uMp',father:'uPere',model:'A',name:'Témoin'}));
 t('demarrage_mp',200,await req('PATCH',`org/${C}/roles/uMp`,'uMp',{f:['mp'],state:'active',at,by:'uMp'}));
 // 1. Demander ne donne rien ; se donner une place est refusé
 t('T01_membre_se_donne_equipier',403,await req('PATCH',P('accueil','uMarie'),'uMarie',pl('accueil','uMarie','equipe','uMarie')));
 t('T02_membre_se_donne_resp',403,await req('PATCH',P('accueil','uMarie'),'uMarie',pl('accueil','uMarie','resp','uMarie')));
 t('T03_faux_by',403,await req('PATCH',P('accueil','uMarie'),'uMarie',pl('accueil','uMarie','equipe','uMp')));
 // 2. Le ministre principal nomme un responsable ; il peut se nommer lui-même
 t('T04_mp_nomme_resp',200,await req('PATCH',P('accueil','uResp'),'uMp',pl('accueil','uResp','resp','uMp')));
 t('T05_mp_se_nomme',200,await req('PATCH',P('media','uMp'),'uMp',pl('media','uMp','resp','uMp',{src:'self'})));
 t('T06_pere_nomme_resp',200,await req('PATCH',P('chant','uResp2'),'uPere',pl('chant','uResp2','resp','uPere')));
 t('T07_id_incoherent',403,await req('PATCH',P('accueil','uJonas'),'uMp',pl('accueil','uX','equipe','uMp')));
 // 3. Le responsable compose son équipe (équipier, adjoint), seulement dans SON service
 t('T08_resp_accueille_equipier',200,await req('PATCH',P('accueil','uMarie'),'uResp',pl('accueil','uMarie','equipe','uResp')));
 t('T09_resp_nomme_adjoint',200,await req('PATCH',P('accueil','uAda'),'uResp',pl('accueil','uAda','adj','uResp')));
 t('T10_resp_nomme_resp',403,await req('PATCH',P('accueil','uJonas'),'uResp',pl('accueil','uJonas','resp','uResp')));
 t('T11_resp_autre_service',403,await req('PATCH',P('chant','uJonas'),'uResp',pl('chant','uJonas','equipe','uResp')));
 t('T12_resp_se_change_lui_meme',403,await req('PATCH',P('chant','uResp'),'uResp',pl('chant','uResp','adj','uResp')));
 t('T13_resp_retrograde_autre_resp',403,await req('PATCH',P('chant','uResp2'),'uResp',pl('chant','uResp2','equipe','uResp')));
 t('T14_equipier_ajoute_quelquun',403,await req('PATCH',P('accueil','uJonas'),'uMarie',pl('accueil','uJonas','equipe','uMarie')));
 t('T15_adjoint_ajoute_quelquun',403,await req('PATCH',P('accueil','uJonas'),'uAda',pl('accueil','uJonas','equipe','uAda')));
 // 4. Lecture : membres oui, étrangers non
 t('T16_membre_lit_equipe',200,await req('GET',P('accueil','uMarie'),'uJonas'));
 t('T17_etranger_lit_equipe',403,await req('GET',P('accueil','uMarie'),'uEtranger'));
 // 5. Retrait : motif + justification, jamais effacé, jamais par-dessus le responsable
 const end=(k,u,l,by,motif,why)=>pl(k,u,l,by,{st:'ended',motif,why});
 t('T18_retrait_sans_justif',403,await req('PATCH',P('accueil','uMarie'),'uResp',end('accueil','uMarie','equipe','uResp','nom','')));
 t('T19_retrait_justif_courte',403,await req('PATCH',P('accueil','uMarie'),'uResp',end('accueil','uMarie','equipe','uResp','nom','absente')));
 t('T20_retrait_motif_inconnu',403,await req('PATCH',P('accueil','uMarie'),'uResp',end('accueil','uMarie','equipe','uResp','humeur','Je ne la sens pas dans l’équipe.')));
 t('T21_mp_retire_equipier_par_dessus_resp',403,await req('PATCH',P('accueil','uMarie'),'uMp',end('accueil','uMarie','equipe','uMp','nom','Jamais présente depuis trois mois.')));
 t('T22_effacer_place',403,await req('DELETE',P('accueil','uMarie'),'uResp'));
 t('T23_resp_retire_justifie',200,await req('PATCH',P('accueil','uMarie'),'uResp',end('accueil','uMarie','equipe','uResp','nom','Absente sans prévenir aux six derniers services.')));
 t('T24_place_fermee_reste_lisible',200,await req('GET',P('accueil','uMarie'),'uMarie'));
 t('T25_personne_part_elle_meme',200,await req('PATCH',P('accueil','uAda'),'uAda',end('accueil','uAda','adj','uAda','depart','Je déménage à Lyon en janvier.')));
 t('T26_personne_se_retire_motif_faute',403,await req('PATCH',P('chant','uResp2'),'uResp2',end('chant','uResp2','resp','uResp2','faute','Je me retire pour une faute.')));
 t('T27_mp_met_fin_resp',200,await req('PATCH',P('chant','uResp2'),'uMp',end('chant','uResp2','resp','uMp','fin','Fin de son temps de service, merci.')));
 t('T28_ex_resp_perd_ses_droits',403,await req('PATCH',P('chant','uJonas'),'uResp2',pl('chant','uJonas','equipe','uResp2')));
 // 6. Proposition du ministre principal : accord du responsable, puis oui de la personne
 const prop=(u,k,l,x={})=>Object.assign({u,k,l,n:u,mot:'Je pense à toi pour ce service.',by:'uMp',at},x);
 t('T29_membre_propose',403,await req('PATCH',`org/${C}/prop/p0`,'uJonas',Object.assign(prop('uRuth','accueil','adj'),{by:'uJonas'})));
 t('T30_mp_propose',200,await req('PATCH',`org/${C}/prop/p1`,'uMp',prop('uRuth','accueil','adj')));
 t('T31_mp_se_donne_accord_resp',403,await req('PATCH',`org/${C}/prop/p2`,'uMp',prop('uJonas','accueil','equipe',{ok:{by:'uMp',st:'oui',at}})));
 t('T32_personne_repond_avant_accord',403,await req('PATCH',`org/${C}/prop/p1?updateMask.fieldPaths=rep&updateMask.fieldPaths=repAt`,'uRuth',{rep:'oui',repAt:2}));
 t('T33_personne_se_place_sans_accord',403,await req('PATCH',P('accueil','uRuth'),'uRuth',pl('accueil','uRuth','adj','uRuth',{src:'proposition',prop:'p1'})));
 t('T34_autre_resp_donne_accord',403,await req('PATCH',`org/${C}/prop/p1?updateMask.fieldPaths=ok`,'uResp2',{ok:{by:'uResp2',st:'oui',at}}));
 t('T35_resp_donne_accord',200,await req('PATCH',`org/${C}/prop/p1?updateMask.fieldPaths=ok`,'uResp',{ok:{by:'uResp',st:'oui',at}}));
 t('T36_resp_change_le_mot',403,await req('PATCH',`org/${C}/prop/p1?updateMask.fieldPaths=mot`,'uResp',{mot:'Autre chose'}));
 t('T37_autre_repond_a_sa_place',403,await req('PATCH',`org/${C}/prop/p1?updateMask.fieldPaths=rep&updateMask.fieldPaths=repAt`,'uJonas',{rep:'oui',repAt:2}));
 t('T38_personne_prend_le_temps',200,await req('PATCH',`org/${C}/prop/p1?updateMask.fieldPaths=rep&updateMask.fieldPaths=repAt`,'uRuth',{rep:'prier',repAt:2}));
 t('T39_se_place_pendant_priere',403,await req('PATCH',P('accueil','uRuth'),'uRuth',pl('accueil','uRuth','adj','uRuth',{src:'proposition',prop:'p1'})));
 t('T40_personne_dit_oui',200,await req('PATCH',`org/${C}/prop/p1?updateMask.fieldPaths=rep&updateMask.fieldPaths=repAt`,'uRuth',{rep:'oui',repAt:3}));
 t('T41_place_autre_que_proposee',403,await req('PATCH',P('accueil','uRuth'),'uRuth',pl('accueil','uRuth','resp','uRuth',{src:'proposition',prop:'p1'})));
 t('T42_place_proposee_ouverte',200,await req('PATCH',P('accueil','uRuth'),'uRuth',pl('accueil','uRuth','adj','uRuth',{src:'proposition',prop:'p1'})));
 t('T43_resp_refuse_proposition',200,await req('PATCH',`org/${C}/prop/p3`,'uMp',prop('uJonas','accueil','equipe')).then(()=>req('PATCH',`org/${C}/prop/p3?updateMask.fieldPaths=ok`,'uResp',{ok:{by:'uResp',st:'non',at}})));
 t('T44_oui_apres_refus_resp',403,await req('PATCH',`org/${C}/prop/p3?updateMask.fieldPaths=rep&updateMask.fieldPaths=repAt`,'uJonas',{rep:'oui',repAt:2}));
 t('T45_proposition_resp_sans_accord_resp',200,await req('PATCH',`org/${C}/prop/p4`,'uMp',prop('uJonas','chant','resp')).then(()=>req('PATCH',`org/${C}/prop/p4?updateMask.fieldPaths=rep&updateMask.fieldPaths=repAt`,'uJonas',{rep:'oui',repAt:2})).then(()=>req('PATCH',P('chant','uJonas'),'uJonas',pl('chant','uJonas','resp','uJonas',{src:'proposition',prop:'p4'}))));
 t('T46_proposition_lue_par_etranger',403,await req('GET',`org/${C}/prop/p1`,'uMarie'));
 t('T47_proposition_effacee',403,await req('DELETE',`org/${C}/prop/p1`,'uMp'));
 // 7. Historique : ajouté par un responsable, jamais modifié
 t('T48_hist_par_resp',200,await req('PATCH',`org/${C}/hist/h1?currentDocument.exists=false`,'uResp',{nature:'place',by:'uResp',k:'accueil',at}));
 t('T48b_hist_autre_service',403,await req('PATCH',`org/${C}/hist/h1b?currentDocument.exists=false`,'uResp',{nature:'place',by:'uResp',k:'chant',at}));
 t('T48c_membre_sur_soi',200,await req('PATCH',`org/${C}/hist/h1c?currentDocument.exists=false`,'uRuth',{nature:'retrait',txt:'Ruth quitte l’accueil',who:'uRuth',src:'moi',by:'uRuth',at}));
 t('T48d_membre_sans_dire_moi',403,await req('PATCH',`org/${C}/hist/h1d?currentDocument.exists=false`,'uRuth',{nature:'place',txt:'Ruth, ministre principale',who:'uRuth',by:'uRuth',at}));
 t('T48e_membre_nature_direction',403,await req('PATCH',`org/${C}/hist/h1e?currentDocument.exists=false`,'uRuth',{nature:'direction',txt:'x',who:'uRuth',src:'moi',by:'uRuth',at}));
 t('T48f_membre_sur_un_autre',403,await req('PATCH',`org/${C}/hist/h1f?currentDocument.exists=false`,'uRuth',{nature:'place',txt:'x',who:'uJonas',src:'moi',by:'uRuth',at}));
 // Liste des ministres principaux : l'équipe tient les ministres et responsables, jamais les ministres principaux
 const ac=(min,mr,mp,by)=>({min,mr,mp,by,at}),AU=`pub/${C}/acl/aud`;
 const ch0=await req('PATCH',`churches/${C}?updateMask.fieldPaths=staffUids`,'OWNER',{staffUids:['uAdj']});t('T60_prep',200,ch0);
 await req('PATCH',`pub/${C}/members/uAdj`,'OWNER',{name:'Adjointe',at:1});await req('PATCH',AU,'OWNER',ac(['uMp'],[],['uMp'],'uMp'));
 t('T61_equipe_ajoute_un_ministre',200,await req('PATCH',AU,'uAdj',ac(['uMp','uRuth'],['uJonas'],['uMp'],'uAdj')));
 t('T62_equipe_inscrit_une_complice',403,await req('PATCH',AU,'uAdj',ac(['uMp','uRuth'],[],['uMp','uRuth'],'uAdj')));
 t('T63_equipe_retire_le_ministre_principal',403,await req('PATCH',AU,'uAdj',ac(['uRuth'],[],[],'uAdj')));
 t('T64_equipe_s_inscrit',403,await req('PATCH',AU,'uAdj',ac(['uMp'],[],['uMp','uAdj'],'uAdj')));
 t('T66_equipe_se_dit_ministre_principal',403,await req('PATCH',`pub/${C}/qui/uAdj`,'uAdj',{n:'Adjointe',r:['ad','mp'],by:'uAdj',at}));
 t('T67_equipe_se_dit_administratrice',200,await req('PATCH',`pub/${C}/qui/uAdj`,'uAdj',{n:'Adjointe',r:['ad'],by:'uAdj',at}));
 t('T65_ministre_principal_en_ajoute_un',200,await req('PATCH',AU,'uMp',ac(['uMp','uRuth'],[],['uMp','uRuth'],'uMp')));
 t('T49_hist_modifie',403,await req('PATCH',`org/${C}/hist/h1`,'uResp',{nature:'autre',by:'uResp',at}));
 t('T50_hist_par_etranger',403,await req('PATCH',`org/${C}/hist/h2?currentDocument.exists=false`,'uEtranger',{nature:'place',by:'uEtranger',at}));
 // 8. Champs en trop refusés (ex. une « attestation » qui donnerait une place)
 t('T51_champ_inconnu',403,await req('PATCH',P('accueil','uJonas'),'uResp',Object.assign(pl('accueil','uJonas','equipe','uResp'),{attestation:'ok'})));
 const bad=Object.keys(r).filter(k=>r[k]!==exp[k]);
 for(const k of bad)console.log('  ✗',k,'attendu',exp[k],'obtenu',r[k]);
 console.log(bad.length?`ÉCHECS ${bad.length}/${Object.keys(r).length}`:'TOUT OK '+Object.keys(r).length)})();
