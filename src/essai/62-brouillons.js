/* ---------- Ce qui est commencé n'est jamais perdu ----------
   Toucher à côté d'une fenêtre, ou la fermer, garde les mots déjà écrits sur cet appareil ; on les retrouve en rouvrant. Une fois envoyé, plus rien. */
const BRT=['calAdd','evNew','misNew','tk','cpNew','avis'];
const brK=M=>M&&BRT.includes(M.type)&&!M.id&&!(M.type==='tk'&&M.x&&M.x.id)?M.type:'';
const brL=()=>S.brou||(S.brou={});
const brF=()=>[...document.querySelectorAll('#modal textarea[id],#modal input[id]')].filter(e=>e.tagName==='TEXTAREA'||['text','search',''].includes(e.type)&&e.getAttribute('type')!=='hidden');
function brGarde(){const M=ui.modal,k=brK(M);if(!k)return;const v={};brF().forEach(e=>{if(e.value.trim()&&e.value!==(e.dataset.br0||''))v[e.id]=e.value});const o=M.type==='misNew'&&(M.to||[]).length?{to:M.to,about:M.about||''}:null;
 if(Object.keys(v).length){brL()[k]={v,o,at:Date.now()};save()}else if(brL()[k]){delete S.brou[k];save()}}
['close','ovClose'].forEach(k=>{const f=A[k];A[k]=function(el,e){if(k==='close'||e&&e.target===el)try{brGarde()}catch(x){}return f.apply(this,arguments)}});
{const f=modal0;modal0=function(){const r=f.apply(this,arguments),M=ui.modal,k=brK(M);if(!k||M.br)return r;M.br=1;brF().forEach(e=>{e.dataset.br0=e.value});const b=brL()[k];if(!b)return r;
 delete S.brou[k];save();if(b.o&&!(M.to||[]).length){Object.assign(M,b.o);f.apply(this,arguments)}let n=0;Object.entries(b.v).forEach(([id,v])=>{const e=document.querySelector('#modal #'+CSS.escape(id));if(e){e.value=v;n++}});
 if(n){const s=document.querySelector('#modal .hd,#modal .n2t,#modal h2');if(s)s.insertAdjacentHTML('afterend','<p class="prs brk" role="status">Vos mots de la dernière fois sont là. <button class="dslk" data-a="brVide">Recommencer</button></p>')}return r}}
A.brVide=()=>{brF().forEach(e=>{e.value=e.dataset.br0||''});const p=document.querySelector('#modal .brk');if(p)p.remove();const e=brF()[0];if(e)e.focus()};
