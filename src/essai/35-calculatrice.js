/* ---------- La calculatrice ----------
   En petit : une carte posée au-dessus de l'écran en cours, qui reste ouverte quand on change de page.
   En grand : son propre écran, avec les aides (HT et TTC, répartir, euros et francs CFA) et les derniers calculs.
   Brouillon personnel : rien ne part sur le serveur ni dans les comptes ; les calculs s'effacent à la fermeture de l'app. */
const CXI='<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7h7M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 14.5v3M8.5 18h.01M12 18h.01"/>',CXG='<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',CXS='<path d="M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6"/>';
const CX={e:'',r:'0',ok:0,on:0,mem:0,ht:['','20'],re:['','2'],cf:['','e'],in:'',fresh:0};
let CXL=[];try{CXL=JSON.parse(sessionStorage.getItem('bm-calc')||'[]')}catch(e){}if(!Array.isArray(CXL))CXL=[];
const cxR=n=>Math.round((n+Number.EPSILON*Math.sign(n)*Math.abs(n))*100)/100;
const cxF=n=>{const v=cxR(n);return v.toLocaleString('fr-FR',{minimumFractionDigits:Number.isInteger(v)?0:2,maximumFractionDigits:2}).replace(/\u202f/g,'\u00a0')};
const cxE=n=>cxR(n).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/\u202f/g,'\u00a0');
const cxN=s=>parseFloat(String(s).replace(/\s/g,'').replace(',','.'))||0;
const cxShow=e=>e.replace(/\*/g,' × ').replace(/\//g,' ÷ ').replace(/\+/g,' + ').replace(/(?<=[\d)%])-/g,' − ').replace(/\./g,',');
/* Le calcul : priorité de × et ÷, parenthèses, et « 200 + 10 % » qui ajoute dix pour cent de 200 */
function cxCalc(s){let i=0;
 const num=()=>{let g=1;while(s[i]==='-'){g=-g;i++}let v;if(s[i]==='('){i++;v=add();if(s[i]!==')')throw 0;i++}else{const m=/^\d+(\.\d*)?|^\.\d+/.exec(s.slice(i));if(!m)throw 0;v=+m[0];i+=m[0].length}let p=0;if(s[i]==='%'){p=1;i++}return {v:g*v,p}};
 const mul=()=>{const a=num();let v=a.p?a.v/100:a.v,n=0;while(s[i]==='*'||s[i]==='/'){n++;const o=s[i++],b=num(),w=b.p?b.v/100:b.v;if(o==='/'&&!w)throw 'zero';v=o==='*'?v*w:v/w}return {v,p:a.p&&!n,b:a.v}};
 const add=()=>{let v=mul().v;while(s[i]==='+'||s[i]==='-'){const o=s[i++],b=mul(),w=b.p?v*b.b/100:b.v;v=o==='+'?v+w:v-w}return v};
 const r=add();if(i<s.length||!isFinite(r))throw 0;return r}
const cxTry=()=>{try{return cxCalc(CX.e)}catch(e){return null}};
function cxPress(v){let e=CX.e;const last=e.split(/[^\d.]/).pop()||'';
 if(CX.fresh){if(/^[\d(.]/.test(v))e='';CX.fresh=0}
 if(v==='c')e='';
 else if(v==='bs')e=e.slice(0,-1);
 else if(v==='='){if(!e)return cxUp();try{const r=cxCalc(e),op=/[+\-*/%]/.test(e.slice(1));CX.r=cxF(r);CX.l=cxShow(e)+' =';if(op){CXL=[{c:cxShow(e),r:cxR(r)},...CXL].slice(0,20);try{sessionStorage.setItem('bm-calc',JSON.stringify(CXL))}catch(x){}}CX.e=String(cxR(r));CX.fresh=1;cxUp(1)}catch(x){CX.l=cxShow(e);CX.r=x==='zero'?'On ne divise pas par zéro':'Calcul incomplet';cxUp(1)}return}
 else if(v==='m+'){const r=cxTry();if(r!==null){CX.mem=cxR(CX.mem+r);CX.fresh=1;toast('Gardé en mémoire : '+cxF(CX.mem))}return cxUp()}
 else if(v==='mr'){if(!/[\d)%]$/.test(e))e+=CX.mem<0?'('+CX.mem+')':String(CX.mem)}
 else if(v==='mc')CX.mem=0;
 else if(v==='.'){const w=e.split(/[^\d.]/).pop()||'';if(!w.includes('.')&&!/[)%]$/.test(e))e+=(w?'':'0')+'.'}
 else if(v==='()'){const o=(e.match(/\(/g)||[]).length-(e.match(/\)/g)||[]).length;if(/[\d)%]$/.test(e)){if(o>0)e+=')';else if(e)e+='*('}else e+='('}
 else if(v==='%'){if(/[\d)]$/.test(e))e+='%'}
 else if('+-*/'.includes(v)){if(!e){if(v==='-')e='-'}else if(v==='-'&&/[*\/]$/.test(e))e+='-';else if(!/\($/.test(e)||v==='-')e=e.replace(/[+\-*/]+$/,'')+v}
 else if(/^\d+$/.test(v)){if(/[)%]$/.test(e))e+='*';if(last.replace('.','').length<13)e+=v==='00'&&!/\d$/.test(e)?'0':v}
 e=e.replace(/(^|[^\d.])0+(?=\d)/g,'$1');CX.e=e.slice(0,120);CX.l='';const r=CX.e?cxTry():0;CX.r=r===null?CX.r:cxF(r);if(!CX.e)CX.r='0';cxUp()}
/* Seuls les chiffres changent : l'écran n'est pas redessiné à chaque touche */
function cxUp(say){document.querySelectorAll('.cx').forEach(b=>{const l=b.querySelector('.cxl'),r=b.querySelector('.cxr');if(!l)return;l.textContent=CX.l||cxShow(CX.e)||'\u00a0';r.textContent=CX.r;r.classList.toggle('lg',CX.r.length>11);r.classList.toggle('tx',/[a-z]{4}/i.test(CX.r));const m=b.querySelector('.cxm');if(m)m.textContent=CX.mem?'En mémoire : '+cxF(CX.mem):''});if(say){const s=document.getElementById('cxSay');if(s)s.textContent=CX.r}
 const h=document.getElementById('cxHist');if(h)h.innerHTML=cxHist()}
const CXK=[['C','c','k','Tout effacer'],['( )','()','k','Parenthèse'],['%','%','k','Pour cent'],['÷','/','o','Divisé par'],['7'],['8'],['9'],['×','*','o','Multiplié par'],['4'],['5'],['6'],['−','-','o','Moins'],['1'],['2'],['3'],['+','+','o','Plus'],['0'],[',','.','','Virgule'],['⌫','bs','','Effacer le dernier chiffre'],['=','=','e','Égale']];
const cxPad=g=>`<div class="cxs"><div class="cxl">${esc(CX.l||cxShow(CX.e)||'\u00a0')}</div><div class="cxr${CX.r.length>11?' lg':''}${/[a-z]{4}/i.test(CX.r)?' tx':''}">${esc(CX.r)}</div></div>${g?`<div class="cxmm"><button data-a="cxK" data-k="m+">Garder</button><button data-a="cxK" data-k="mr">Reprendre</button><button data-a="cxK" data-k="mc">Vider</button><span class="cxm">${CX.mem?'En mémoire : '+cxF(CX.mem):''}</span></div>`:''}<div class="cxk">${CXK.map(([l,v,c,n])=>`<button data-a="cxK" data-k="${v||l}" class="${c||''}"${n?` aria-label="${n}"`:''}>${l}</button>`).join('')}</div>`;
A.cxK=el=>cxPress(el.dataset.k);
const cxTre=()=>isTres()||((S.account||{}).roles||[]).includes('srv_finances')||mySvc().some(x=>x.k==='finances');

/* ---------- En petit ---------- */
function cxBox(){let b=document.getElementById('cxBox');if(!CX.on){if(b)b.remove();return}if(!b){b=document.createElement('section');b.id='cxBox';b.className='cx';b.setAttribute('role','dialog');b.setAttribute('aria-label','Calculatrice');document.body.append(b)}
 const f=CX.to&&document.getElementById(CX.to);b.innerHTML=`<div class="cxh1"><b>Calculatrice</b><button data-a="cxBig" aria-label="Agrandir la calculatrice">${N2(CXG,20)}</button><button data-a="cxOff" aria-label="Fermer la calculatrice">✕</button></div>${cxPad()}${f?'<button class="cxin" data-a="cxPut">Mettre ce montant</button>':''}<span id="cxSay" class="cxsay" aria-live="polite"></span>`}
A.calc=el=>{if(cxTre()&&!(el&&el.dataset&&el.dataset.k==='mini'))return A.cxBig(el);CX.on=1;CX.to='';ui.modal=null;modal();cxBox()};
A.cxOff=()=>{CX.on=0;CX.to='';CX.fresh=1;cxBox()};
A.cxBig=()=>{if(!(ui.view&&ui.view.type==='calc'))pushNav();CX.on=0;CX.to='';cxBox();ui.modal=null;ui.view={type:'calc',t:'calc'};render();scrollTo(0,0)};
A.cxMini=()=>{CX.on=1;A.back({dataset:{}});cxBox()};
/* Depuis un montant à écrire : le résultat se pose dans le champ */
A.cxFor=el=>{const i=document.getElementById(el.dataset.k);if(!i)return;const v=cxN(i.value);CX.e=v?String(v):'';CX.r=cxF(v);CX.l='';CX.fresh=1;CX.to=el.dataset.k;CX.on=1;if(document.activeElement)document.activeElement.blur();cxBox()};
A.cxPut=()=>{const i=document.getElementById(CX.to),r=CX.e?cxTry():null;if(!i)return A.cxOff();if(r===null||r<0){toast('Terminez d’abord le calcul');return}i.value=String(cxR(r)).replace('.',i.type==='number'?'.':',');i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));A.cxOff();const n=document.getElementById(i.id);if(n)n.focus({preventScroll:true})};
function cxFields(){document.querySelectorAll('#main input[id][inputmode=decimal],#modal input[id][inputmode=decimal]').forEach(i=>{if(i.closest('.cxw')||i.closest('.cxv')||['bu_q','en_n'].includes(i.id))return;const w=document.createElement('span');w.className='cxw';const fl=i.style.flex;if(fl){w.style.flex=fl;w.style.minWidth='0'}i.before(w);w.append(i);w.insertAdjacentHTML('beforeend',`<button type="button" data-a="cxFor" data-k="${esc(i.id)}" aria-label="Calculer ce montant">${N2(CXI,21)}</button>`)});
 if(CX.on&&CX.to&&!document.getElementById(CX.to)){CX.to='';cxBox()}}

/* ---------- En grand ---------- */
const cxHist=()=>CXL.length?CXL.map((x,i)=>`<button class="cxhl" data-a="cxRe" data-k="${i}"><span>${esc(x.c)}</span><b>${cxF(x.r)}</b></button>`).join(''):csNo('Vos calculs apparaîtront ici. Touchez-en un pour repartir de son résultat.');
A.cxRe=el=>{const x=CXL[+el.dataset.k];if(!x)return;CX.e=String(x.r);CX.r=cxF(x.r);CX.l=x.c+' =';CX.fresh=1;if(ui.view.t!=='calc'){ui.view.t='calc';render()}cxUp()};
A.cxClr=()=>{CXL=[];try{sessionStorage.removeItem('bm-calc')}catch(e){}render()};
A.cxT=el=>{ui.view={...ui.view,t:el.dataset.k};render()};
function cxOut(t){if(t==='ht'){const v=cxN(CX.ht[0]),q=cxN(CX.ht[1]);return `<div><small>Si c’est un prix hors taxe</small><b>${cxE(v*(1+q/100))} €</b><span>TTC, dont ${cxE(v*q/100)} € de TVA</span></div><div><small>Si c’est un prix TTC</small><b>${cxE(v/(1+q/100))} €</b><span>hors taxe, dont ${cxE(v-v/(1+q/100))} € de TVA</span></div>`}
 if(t==='rep'){const a=cxN(CX.re[0]),n=Math.min(9999,Math.max(1,Math.round(cxN(CX.re[1])))),p=Math.floor(Math.round(a*100)/n)/100,z=cxR(a-p*n);return `<div class="un"><small>Chaque personne</small><b>${cxE(p)} €</b><span>${z>0?`il reste ${cxE(z)} € à ajouter pour l’une d’elles`:'le compte est juste'}</span></div>`}
 const c=cxN(CX.cf[0]);return `<div class="un"><small>${CX.cf[1]==='e'?'En francs CFA':'En euros'}</small><b>${CX.cf[1]==='e'?Math.round(c*655.957).toLocaleString('fr-FR').replace(/\u202f/g,'\u00a0')+' F':cxE(c/655.957)+' €'}</b><span>1 € = 655,957 F CFA, taux fixe</span></div>`}
function vCalc(){const t=ui.view.t||'calc';header('Calculatrice','','<button class="btn dslk cxmi" data-a="cxMini">Réduire</button>');
 const inp=(id,l,v)=>`<label class="f" for="${id}">${l}</label><input id="${id}" class="cxv" inputmode="decimal" autocomplete="off" value="${esc(v)}">`,ch=(k,L)=>`<div class="cxch">${L.map(([v,l])=>`<button data-a="cxCh" data-k="${k}" data-v="${v}" class="${CX[k][1]===v?'on':''}" aria-pressed="${CX[k][1]===v}">${l}</button>`).join('')}</div>`;
 const F={ht:()=>inp('cx_ht','Le prix (€)',CX.ht[0])+'<div class="f">Taux de TVA</div>'+ch('ht',[['20','20 %'],['10','10 %'],['5.5','5,5 %'],['2.1','2,1 %']]),rep:()=>inp('cx_re','La somme (€)',CX.re[0])+inp('cx_rn','Entre combien de personnes ?',CX.re[1]),cfa:()=>ch('cf',[['e','Euros vers francs CFA'],['f','Francs CFA vers euros']])+inp('cx_cf',CX.cf[1]==='e'?'La somme en euros':'La somme en francs CFA',CX.cf[0])};
 return `<div class="n2full cxp" data-keep="1"><div class="n2tabs" role="tablist">${[['calc','Calculer'],['ht','TVA'],['rep','Répartir'],['cfa','Francs CFA']].map(([k,l])=>`<button role="tab" aria-selected="${k===t}" class="${k===t?'on':''}" data-a="cxT" data-k="${k}">${l}</button>`).join('')}</div>
 <div class="cxg"><section class="cs cx cxl1">${t==='calc'?cxPad(1):F[t]()+`<div class="cxo" id="cxOut" aria-live="polite">${cxOut(t)}</div>`}</section><section class="cs cxhs"><div class="dprow"><h3>Derniers calculs</h3>${CXL.length?'<button class="dslk" data-a="cxClr">Effacer</button>':''}</div><div id="cxHist">${cxHist()}</div><p class="prs">Un brouillon pour vous seul(e) : rien n’est envoyé ni écrit dans les comptes. Il s’efface quand vous fermez l’app.</p></section></div><span id="cxSay" class="cxsay" aria-live="polite"></span></div>`}
A.cxCh=el=>{CX[el.dataset.k][1]=el.dataset.v;render()};
document.addEventListener('input',e=>{const m={cx_ht:['ht',0],cx_re:['re',0],cx_rn:['re',1],cx_cf:['cf',0]}[e.target.id];if(!m)return;CX[m[0]][m[1]]=e.target.value;const o=document.getElementById('cxOut');if(o)o.innerHTML=cxOut(ui.view.t)});
/* Le clavier de l'ordinateur, quand la calculatrice est devant soi */
document.addEventListener('keydown',e=>{const big=ui.view&&ui.view.type==='calc'&&(ui.view.t||'calc')==='calc'&&!ui.modal;if(!big&&!CX.on||e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;const inn=e.target.closest&&e.target.closest('.cx');if(!big&&!inn&&e.target!==document.body)return;
 if(e.key==='Escape'&&CX.on){A.cxOff();return}const k={',':'.','Enter':'=','Backspace':'bs','Delete':'c','x':'*',':':'/','(':'()',')':'()'}[e.key]||e.key;if(e.key==='Enter'&&inn&&e.target.tagName==='BUTTON'&&!/^(cxK)$/.test(e.target.dataset.a))return;if(/^(\d|[-+*/%.=]|bs|c|\(\))$/.test(k)){e.preventDefault();cxPress(k)}});
{const f=render0;render0=function(){if(ui.view&&ui.view.type==='calc'&&!cpageParam()){tabs();document.getElementById('main').innerHTML=vCalc();modal();return}return f.apply(this,arguments)}}

/* ---------- Les chemins : l'Accueil, Plus, la recherche, chaque montant à écrire ---------- */
{const f=postRender;postRender=function(){f.apply(this,arguments);try{cxFields();const a=document.querySelector('#top .row2 .dsav');if(a&&innerWidth<1000&&!cpageParam()&&!FICHE&&!INSCR&&(ui.view||ui.tab!=='bible')&&!document.querySelector('.bihb'))a.insertAdjacentHTML('beforebegin',biBt())}catch(e){console.warn('cx',e)}}}
{const f=modal;modal=function(){const r=f.apply(this,arguments);try{cxFields()}catch(e){}return r}}
/* Au téléphone, la calculatrice reste avec la trésorerie ; à l'ordinateur, tout le monde l'a */
const cxPour=()=>innerWidth>=1000||cxTre();
{const f=vPlus;vPlus=function(){const h=f();if(!cxPour())return h;const b=`<button data-a="calc" data-k=""><span>${N2(CXI,24)}</span>Calculatrice</button>`;const i=h.indexOf('<b>Mes outils</b>');if(i<0)return h;const j=h.indexOf('</div>',h.indexOf('<div class="n2rac">',i));return h.slice(0,j)+b+h.slice(j)}}
/* La Trésorerie garde la calculatrice à portée de main ; en haut de l'Accueil, c'est la Bible */
const cxLigne=()=>csLn('data-a="calc"','Calculatrice','compter, convertir, partager une somme');
{const f=n2Money;n2Money=function(){const h=f.apply(this,arguments);return h?h+`<div class="n2grp cxtr">${cxLigne()}</div>`:h}}
{const f=srchMods;srchMods=function(){const L=f();if(cxPour())L.push(['Calculatrice','calculer compter addition pourcentage tva ht ttc repartir partager euros francs cfa monnaie','calc','',1]);return L}}
