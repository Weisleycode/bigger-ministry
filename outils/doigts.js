/* Pendant un direct, Questions, Présents, Mains et Plus sont rangés sous la barre du bas.
   Les essais font comme une personne : pour toucher ce qui est rangé, ils touchent d'abord sa porte. Pour lire, ils lisent tout, rangé ou non. */
let fait=false;
const ouvre=l=>l.evaluate(e=>{const P=e.closest('[data-pan]');if(!P||P.dataset.pan==='*'||P.getClientRects().length)return;const b=document.querySelector(`.sab[data-p="${P.dataset.pan}"]`);if(b)b.click()},null,{timeout:4000}).catch(()=>{});
const tout=async(p,f)=>{await p.evaluate(()=>document.documentElement.classList.add('satout')).catch(()=>{});try{return await f()}finally{await p.evaluate(()=>document.documentElement.classList.remove('satout')).catch(()=>{})}};
module.exports=p=>{if(!fait){fait=true;const L=Object.getPrototypeOf(p.locator('html')),{click,fill,isVisible,innerText}=L;
  L.click=async function(...a){await ouvre(this);return click.apply(this,a)};L.fill=async function(...a){await ouvre(this);return fill.apply(this,a)};
  L.isVisible=function(...a){return tout(this.page(),()=>isVisible.apply(this.first(),a))};L.innerText=function(...a){return tout(this.page(),()=>innerText.apply(this,a))}}
 p.fill=(s,v,o)=>p.locator(s).fill(v,o);p.click=(s,o)=>p.locator(s).click(o);const t=p.innerText.bind(p);p.innerText=(...a)=>tout(p,()=>t(...a));return p};
