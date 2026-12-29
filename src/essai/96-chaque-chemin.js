/* ---------- Chaque chemin reste dans son espace ----------
   Une page ouverte depuis un espace porte le nom de cet espace, et la flèche y ramène, à l'onglet que l'on a quitté.
   Un panneau est un déplacement (miL, msL) : le retour revient aux panneaux. Un onglet (miT, msT) ne l'est pas.
   Contrôle : outils/essai-chemins.js suit chaque bouton et son retour. */
A.miL=el=>{ui.minT=el.dataset.k;render();scrollTo(0,0)};A.msL=el=>A.msT(el);
A.miBi=()=>{ui.modal=null;ui.view=null;ui.q.bible='';ui.tab='bible';render();scrollTo(0,0)};NAV.push('miL','msL','miBi');
/* L'espace d'où l'on vient : le dernier traversé, tant que l'on n'est pas repassé par une page générale */
function chOu(){for(let i=ui.stack.length-1;i>=0;i--){const s=ui.stack[i],v=s.view;if(!v){if(s.minB)return s.minB;return ''}if(v.type==='dsEsp')return v.r==='pasteur'?'Mon ministère':v.k==='moi'?'Mon parcours':DEPTS[v.r]?n2DeptN(v.r):v.t||'';if(v.type==='mdept'&&!v.tab&&v.k&&DEPTS[v.k])return n2DeptN(v.k)}return ''}
{const f=agTop;agTop=function(){const v=ui.view,top=document.getElementById('top'),ser=!v&&ui.tab==='sermons'&&miMin()&&!isAsst();
 /* Ouvert par un raccourci : la flèche mène quand même à Mon ministère */
 if(ser&&top&&!cpageParam()&&!top.querySelector('.hb'))top.insertAdjacentHTML('afterbegin','<button class="hb" data-a="viVa" data-k="recevoir" aria-label="Aller à Mon ministère">‹ Retour</button>');
 f.apply(this,arguments);if(!top||cpageParam()||v&&(v.type==='dsEsp'||v.type==='mdept'&&!v.tab))return;const n=chOu()||(ser?'Mon ministère':''),s=top.querySelector('.sub');if(!n||!s)return;
 if([S.profile.eglise||'','Ma journée','Apprendre'].some(x=>norm(x)===norm(s.textContent))){s.textContent=n;top.querySelectorAll('.dsvz').forEach(z=>{if(norm(z.textContent)===norm(n))z.remove()})}}}
