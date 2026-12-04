import { icon } from './icons.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/** Rewards are saved before presentation. Continue only dismisses the receipt. */
export function createRewardReveal({root,meta,save,sound}) {
 let active=null,host=null,timers=[],previousFocus=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function clear(){timers.forEach(clearTimeout);timers=[];host?.remove();host=null;active=null;root.inert=false;previousFocus?.isConnected&&previousFocus.focus({preventScroll:true});}
 function ready() {
  if (!host) return;
  host.classList.add('reward-ready');
  host.querySelector('[data-reward-continue]').disabled=false;
  host.querySelector('[data-reward-skip]').hidden=true;
  host.querySelector('[data-reward-continue]').focus({preventScroll:true});
 }
 function showItems(instant) {
  if (!host) return;
  if (!host.classList.contains('revealed')) sound.play('coin',.3);
  host.classList.add('revealed');
  if (instant) { host.classList.add('instant'); ready(); }
  else timers.push(setTimeout(ready,350+(host.querySelectorAll('.reward-items article').length-1)*90));
 }
 function reveal(immediate=false) {
  if (!host||host.classList.contains('reward-ready')) return;
  if (immediate||reduced) {
   timers.forEach(clearTimeout); timers=[];
   host.classList.add('opening'); showItems(true); return;
  }
  if (host.classList.contains('opening')) return;
  host.classList.add('opening'); timers.push(setTimeout(()=>showItems(false),650));
 }
 function finish(){if(!host?.classList.contains('reward-ready')){reveal(true);return;}meta.dismissReward(active);save();clear();pump();}
 function pump(){if(active||!meta.data.rewardReveals.length||root.querySelector('#loading'))return;
  const r=meta.data.rewardReveals[0];save();active=r.id;previousFocus=document.activeElement;root.inert=true;
  host=document.createElement('div');host.className='reward-backdrop';host.innerHTML=`<section class="reward-dialog" role="dialog" aria-modal="true" aria-labelledby="reward-title"><p class="reward-eyebrow">A LITTLE ZOO MAGIC</p><h2 id="reward-title">${esc(r.title)}</h2><div class="reward-stage"><div class="reward-halo"></div><img class="reward-chest-open" src="./assets/icons/clay/chest${r.chest}-open.webp" alt=""><img class="reward-chest-base" src="./assets/icons/clay/chest${r.chest}-base.webp" alt=""><img class="reward-chest-lid" src="./assets/icons/clay/chest${r.chest}-lid.webp" alt=""><div class="reward-beam"></div><div class="reward-float">${r.items.slice(0,3).map((item,i,a)=>`<span style="--i:${i};--x:${i-(a.length-1)/2}">${icon(item.art)}</span>`).join('')}</div><div class="reward-sparks">${Array.from({length:12},(_,i)=>`<i style="--i:${i}">${icon(i%3?'star':'coin')}</i>`).join('')}</div></div><div class="reward-items">${r.items.map((item,i)=>`<article style="--i:${i}">${icon(item.art)}<b>${typeof item.value==='number'?'+':''}${esc(item.value)}</b><small>${esc(item.label)}</small></article>`).join('')}</div><button class="reward-continue" data-reward-continue disabled>Continue</button><button class="reward-skip" data-reward-skip>Skip animation</button><p class="reward-saved">Rewards added to your zoo</p></section>`;
  document.body.append(host);host.querySelector('[data-reward-skip]').focus();host.addEventListener('click',e=>{if(e.target.closest('[data-reward-skip]'))reveal(true);if(e.target.closest('[data-reward-continue]'))finish();});
  host.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish()}if(e.key==='Tab'){const b=[...host.querySelectorAll('button')].filter(x=>!x.disabled&&!x.hidden);if(b.length){e.preventDefault();b[(b.indexOf(document.activeElement)+(e.shiftKey?-1:1)+b.length)%b.length].focus()}}});
  sound.play('place',.2);timers.push(setTimeout(reveal,reduced?0:500));
 }
 return {pump,destroy:clear};
}
