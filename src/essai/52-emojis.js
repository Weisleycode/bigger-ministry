/* ---------- Les émojis dans les conversations ----------
   Un bouton dans la barre d'écriture, le même au téléphone et à l'ordinateur, pour les groupes, les personnes et la Maison.
   Ils s'ajoutent là où l'on écrit. Les derniers choisis restent en tête, sur cet appareil. */
const EMO=[['Foi et cœur','🙏 🙌 ❤️ 💛 🕊️ ✝️ ✨ 🔥 📖 ⛪ 👑 🌿'],['Visages','😊 😀 😂 🥹 😍 🥰 😇 😉 🤗 🤔 😮 😴 😢 😭 😔 🤒'],['Gestes','👍 👏 👋 🤝 💪 ✅ ❌ 👀 🙋 🤲 ☝️ 👌'],['Fête et quotidien','🎉 🎂 🎁 🎶 🎤 🌸 ☀️ 🌧️ 🍞 ☕ 🏠 🚗 🚆 ⏰ 📍 📞']].map(([t,l])=>[t,l.split(' ')]);
const EMOI='<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.4 4.4 0 0 0 7 0M9 9.6v.1M15 9.6v.1"/>',emoTous=new Set(EMO.flatMap(x=>x[1]));
const emoDer=()=>{try{const L=JSON.parse(localStorage.getItem('bm-emo')||'[]');return (Array.isArray(L)?L:[]).filter(x=>emoTous.has(x)).slice(0,8)}catch(e){return []}};
const emoBar=h=>h.replace(/<form class="nosub" data-a2="(?:n2F|dmF|mzF)">/,m=>`<div id="emoP" class="emop" role="group" aria-label="Émojis" hidden></div>${m}<button type="button" class="emob" data-a="emo" aria-label="Émojis" aria-expanded="false">${N2(EMOI,24)}</button>`);
{const f=vN2Dm;vN2Dm=function(){return emoBar(f.apply(this,arguments))}}{const f=vDmc;vDmc=function(){return emoBar(f.apply(this,arguments))}}{const f=mzMsgV;mzMsgV=function(){return emoBar(f.apply(this,arguments))}}
const emoCh=()=>document.querySelector('.n2comp form :is(input,textarea)');
Object.assign(A,{
 emo:()=>{const p=document.getElementById('emoP'),b=document.querySelector('.emob');if(!p)return;p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden));if(p.hidden)return;const D=emoDer();
  p.innerHTML=[...(D.length?[['Les derniers',D]]:[]),...EMO].map(([t,L])=>`<b>${t}</b><div>${L.map(x=>`<button type="button" data-a="emoMet" data-k="${x}">${x}</button>`).join('')}</div>`).join('');p.scrollTop=0},
 emoMet:el=>{const c=emoCh(),x=el.dataset.k;if(!c||!emoTous.has(x))return;const a=c.selectionStart??c.value.length,z=c.selectionEnd??a;if(c.maxLength>0&&c.value.length+x.length>c.maxLength)return;c.setRangeText(x,a,z,'end');c.dispatchEvent(new Event('input',{bubbles:true}));
  localStorage.setItem('bm-emo',JSON.stringify([x,...emoDer().filter(y=>y!==x)].slice(0,8)));if(matchMedia('(pointer:fine)').matches)c.focus()}});
document.addEventListener('keydown',e=>{const p=document.getElementById('emoP');if(e.key==='Escape'&&p&&!p.hidden){A.emo();const c=emoCh();if(c)c.focus()}});
/* Répondre d'un geste à un message : les mots, puis quatre émojis */
GMX.push('🙏','❤️','🙌','😊');
