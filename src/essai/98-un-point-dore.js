/* ---------- Le point doré (29 déc. 2026) : la brebis de notre logo. Il dit une seule chose : on vous attend ici ----------
   Un point, jamais un nombre, jamais de rouge. Il s'en va dès que l'on a répondu. Rien n'est envoyé ni gardé : il se lit dans ce que l'application connaît déjà. */
function ptQ(k){const R=new Set(),go=(n,f)=>{try{if(f())R.add(n)}catch(e){}},ed=dCanEdit(k),sert=mySvc().some(x=>x.k===k);if(!sert)return R;
 go('ls',()=>lsIn(k)&&lsAct(k).some(l=>l.d>=T()&&(l.L.some(x=>lsPour(x)&&!lsF(l.o,x.i).some(m=>m.moi)&&!lsOk(l.o,x.i))||ed&&(!lsEnv(k)[l.o]||l.L.some(x=>lsPb(l.o,x.i))))));
 go('nv',()=>k===NVK&&nvIn()&&nvL().some(x=>{const s=nvSt(x.id);return !s||s.e==='re'}));
 go('sd',()=>sdPeut(k)&&sdVers(k).some(x=>x.st==='dem'));
 go('ek',()=>k===EKS&&ekLead()&&ekKids().some(x=>x.st==='dem'));
 go('jp',()=>k===JPK&&jpEd()&&jpSl(jpJ()).length>0&&!jpEnv(jpJ()));
 go('contacts',()=>k==='evang'&&sgDu()>0);
 go('cond',()=>k==='conduite'&&cuWait(cuLs(cuNext().d)).length>0);return R}
{const f=vmLieux;vmLieux=function(k){const h=f.apply(this,arguments),Q=ptQ(k);if(!Q.size)return h;return h.replace(/<button class="vip" data-a="(\w+)"([^>]*)>/g,(m,a,r)=>Q.has(a==='evg'?(r.match(/data-k="(\w+)"/)||[])[1]:a)?m+'<em class="ptd" aria-hidden="true"></em>':m)}}
/* Le même point sur la porte de l'espace : dans Mes espaces, sur l'Accueil et dans le menu de l'ordinateur */
{const f=dsEspaces;dsEspaces=function(){const L=f.apply(this,arguments);L.forEach(x=>{const k=x.id==='evg'?'evang':/^r:/.test(x.id)?x.id.slice(2):'';if(!k||!DEPTS[k]||!ptQ(k).size)return;x.n=true;x.w=1});return L}}
/* Un responsable reçoit les demandes des autres services sans avoir à ouvrir le sien */
{const f=postRender;postRender=function(){f.apply(this,arguments);try{const v=ui.view&&ui.view.type;if((!v&&ui.tab==='jour'||v==='hats')&&Date.now()-sdD.at>3e5&&(mySvc().some(x=>sdRe(x.k))||iAmMp()&&SDS.some(sdSeul)))sdPull()}catch(e){}}}
{const i=REGLES.findIndex(x=>x[0]==='liste');REGLES.splice(i<0?1:i,0,['pointdore','Le point doré','La brebis de notre logo : on vous attend ici.',[
 ['Ce qu’il dit','Un point doré sur un espace ou sur un outil : quelqu’un, ou quelque chose, attend votre geste. Dans notre logo, ce point est la brebis.','Un berger regarde d’abord celle qui attend.'],
 ['Quand il s’en va','Dès que vous avez répondu, appelé, envoyé ou accepté. Il ne s’éteint pas parce qu’on a regardé.','Regarder n’est pas encore prendre soin.'],
 ['Ce qu’il ne fait pas','Pas de nombre, pas de rouge, pas de son. Une simple information n’en porte pas.','Si tout brille, plus rien n’appelle.'],
 ['Qui le voit','Seulement la personne qui peut agir. Le ministre principal ne le voit pas pour chaque service.','Chacun porte sa part.']]])}
