/* ---------- Ce qui est commencé n'est jamais perdu ----------
   Toucher à côté d'une fenêtre, ou la fermer, garde les mots déjà écrits sur cet appareil ; on les retrouve en rouvrant. Une fois envoyé, plus rien. */
const BRT=['calAdd','evNew','misNew','tk','cpNew','avis','incident','newsNew','pollNew','prayNew','propForm','cvNew','plNew'];
/* Rattachées à un événement : un brouillon par événement. Fenêtres courtes : les choix et les cases cochées sont gardés avec les mots. */
const BRE=['invNew','dsJr'],BRC=[...BRE,'incident','newsNew','pollNew','prayNew','propForm','cvNew','plNew'];
const brK=M=>!M?'':BRE.includes(M.type)?M.type+':'+(M.id||''):BRT.includes(M.type)&&!M.id&&!(M.type==='tk'&&M.x&&M.x.id)?M.type+(M.type==='prayNew'&&M.urgent?':urgent':''):'';
const brL=()=>S.brou||(S.brou={});
const brF=()=>[...document.querySelectorAll('#modal textarea[id],#modal input[id]')].filter(e=>e.tagName==='TEXTAREA'||['text','search',''].includes(e.type)&&e.getAttribute('type')!=='hidden');
const brC=M=>BRC.includes((M||{}).type)?[...document.querySelectorAll('#modal select[id],#modal input[type=checkbox][id],#modal input[type=date][id],#modal input[type=time][id]')]:[];
const brV=e=>e.type==='checkbox'?(e.checked?'1':''):e.value,brP=(e,v)=>{if(e.type==='checkbox')e.checked=v==='1';else e.value=v};
function brGarde(){const M=ui.modal,k=brK(M);if(!k)return;const v={};brF().forEach(e=>{if(e.value.trim()&&e.value!==(e.dataset.br0||''))v[e.id]=e.value});if(Object.keys(v).length)brC(M).forEach(e=>{if(brV(e)!==(e.dataset.br0||''))v[e.id]=brV(e)});const o=M.type==='misNew'&&(M.to||[]).length?{to:M.to,about:M.about||''}:null;
 if(Object.keys(v).length){brL()[k]={v,o,at:Date.now()};save()}else if(brL()[k]){delete S.brou[k];save()}}
['close','ovClose'].forEach(k=>{const f=A[k];A[k]=function(el,e){if(k==='close'||e&&e.target===el)try{brGarde()}catch(x){}return f.apply(this,arguments)}});
{const f=modal0;modal0=function(){const r=f.apply(this,arguments),M=ui.modal,k=brK(M);if(!k||M.br)return r;M.br=1;brF().concat(brC(M)).forEach(e=>{e.dataset.br0=brV(e)});const b=brL()[k];if(!b)return r;
 delete S.brou[k];save();if(b.o&&!(M.to||[]).length){Object.assign(M,b.o);f.apply(this,arguments)}let n=0;Object.entries(b.v).forEach(([id,v])=>{const e=document.querySelector('#modal #'+CSS.escape(id));if(e){brP(e,v);n++}});
 if(n){const s=document.querySelector('#modal .hd,#modal .n2t,#modal h2');if(s)s.insertAdjacentHTML('afterend','<p class="prs brk" role="status">Vos mots de la dernière fois sont là. <button class="dslk" data-a="brVide">Recommencer</button></p>')}return r}}
A.brVide=()=>{brF().concat(brC(ui.modal)).forEach(e=>brP(e,e.dataset.br0||''));const p=document.querySelector('#modal .brk');if(p)p.remove();const e=brF()[0];if(e)e.focus()};
