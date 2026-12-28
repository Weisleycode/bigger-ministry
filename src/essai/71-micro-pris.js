/* ============ UN APPEL PENDANT LE DIRECT ============
   Un appel, ou un passage dans une autre application, peut prendre le micro. On le dit au retour, et combien de temps. */
{const f=dirParle;dirParle=function(st){const tk=st&&st.getAudioTracks&&st.getAudioTracks()[0];
 if(tk&&!tk._suivi){tk._suivi=1;let t0=0;const moi=()=>dirC&&dirC.P&&dirC.P.st===st&&!dirC.P.mi;
  tk.addEventListener('mute',()=>{t0=moi()?Date.now():0});
  tk.addEventListener('unmute',()=>{const s=t0?Math.round((Date.now()-t0)/1000):0;t0=0;if(s<3||!moi())return;const d=s<90?s+' secondes':Math.round(s/60)+' minutes';const dit=()=>toast('Votre micro a été pris ailleurs pendant '+d+'. Il est revenu : reprenez là où vous étiez.');if(document.hidden)document.addEventListener('visibilitychange',dit,{once:true});else dit()})}
 return f.apply(this,arguments)}}
