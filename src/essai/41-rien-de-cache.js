/* ---------- Rien de caché dans ce qui vient des autres ----------
   Trois protections : 1) essai/index.html interdit tout programme qui ne vient pas de l'application (Content-Security-Policy) ;
   2) tout ce que le serveur donne passe par ici avant d'entrer dans l'application ; 3) les écrans affichent du texte, jamais du code (esc). */
const RC_REP=/^(id|ids|uid|u|k|c|w|ev|sid|gid|cid|t|h|h1|h2|end|time|date|dates|from|until|d|dow|a|by?u|color|colors|places|prix|n[bw]|status|st|prio|aud|kind|type|poll|news|ann|pl|cell|dept|l|dur|min|code)$/,RC_ID=/^(id|ids|uid|u|k|ev|sid|gid|cid|poll|news|ann|pl|color|colors)$/,RC_MAX=200000;
function rcTexte(s,rep,id){if(s.length>RC_MAX)return s;
 if(/^\s*(javascript|vbscript|data\s*:\s*text\/html)\s*:?/i.test(s)&&/^\s*(javascript|vbscript|data)\s*:/i.test(s))return '';
 if(id||(rep&&s.length<=80&&!/\s/.test(s.trim())))return s.replace(/["<>`]/g,'');
 return s.replace(/<(?=[a-z\/!?])/gi,'‹')}
function rcPropre(v,k,n){n=n||0;if(n>40)return null;if(typeof v==='string')return rcTexte(v,RC_REP.test(k||''),RC_ID.test(k||''));if(Array.isArray(v))return v.map(x=>rcPropre(x,k,n+1));
 if(v&&typeof v==='object'){const o={};Object.keys(v).forEach(c=>{const c2=c.replace(/["'<>`\\]/g,'');if(c2!=='__proto__')o[c2]=rcPropre(v[c],c,n+1)});return o}return v}
/* Un document du serveur : son nom, puis ses champs ; « json » contient lui-même des données */
function rcChamp(f,k){if(!f||typeof f!=='object')return f;if('stringValue' in f){const s=f.stringValue;if((k==='json'||/^\s*[[{]/.test(s))&&typeof s==='string'){try{const x=JSON.parse(s);if(x&&typeof x==='object')return {stringValue:JSON.stringify(rcPropre(x,k))}}catch(e){}}return {stringValue:rcTexte(String(s),RC_REP.test(k),RC_ID.test(k))}}
 if(f.arrayValue)return {arrayValue:{values:(f.arrayValue.values||[]).map(x=>rcChamp(x,k))}};
 if(f.mapValue)return {mapValue:{fields:rcChamps(f.mapValue.fields)}};return f}
function rcChamps(F){const o={};Object.keys(F||{}).forEach(k=>{o[k.replace(/["'<>`\\]/g,'')]=rcChamp(F[k],k)});return o}
function rcNomOk(n){let s=String(n||'').split('/').pop();try{s=decodeURIComponent(s)}catch(e){return false}return !/["<>`]/.test(s)}
function rcDoc(d){return d&&d.fields?{...d,fields:rcChamps(d.fields)}:d}
function rcRep(j){if(!j||typeof j!=='object')return j;if(Array.isArray(j))return j.filter(x=>!x||!x.document||rcNomOk(x.document.name)).map(x=>x&&x.document?{...x,document:rcDoc(x.document)}:x);
 if(j.documents)return {...j,documents:j.documents.filter(d=>rcNomOk(d.name)).map(rcDoc)};return j.fields?(rcNomOk(j.name)?rcDoc(j):null):j}
/* L'espace personnel (users/…) n'est écrit que par la personne elle-même : on n'y touche pas */
{const f=fsReq;fsReq=async function(method,path,body,anon){const j=await f(method,path,body,anon);return /^users\//.test(path)?j:rcRep(j)}}
