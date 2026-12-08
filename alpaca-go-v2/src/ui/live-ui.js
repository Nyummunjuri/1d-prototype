import {dayId,AD_CAPS,adAvailable,adState,consumeAd,offerState,buyOffer,RUSH_REWARDS,rushState,startRush,claimRush,rushClaimable,settleTrainingProgress} from '../systems/live-rewards.js';
import {fmtLeft} from '../systems/live-events.js';
import {WHITE_GLOVE} from './tutorial-guide.js';
export const pic=(p,cls='')=>`<img class="${cls}" src="./img/${p}.webp" alt="" draggable="false">`;
export const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let styled=false;
export function liveStyle(){if(styled)return;styled=true;const link=document.createElement('link');link.rel='stylesheet';link.href='./css/live-ui.css';document.head.append(link);}
export function fitCanvas(canvas){const resize=()=>canvas.style.transform=`translate(-50%,-50%) scale(${Math.min(innerWidth/1844,innerHeight/852)})`;resize();addEventListener('resize',resize);return()=>removeEventListener('resize',resize);}
export function liveOverlay(cls=''){
 liveStyle();const root=document.createElement('div');root.className='dg-layer '+cls;const canvas=document.createElement('div');canvas.className='dg-canvas';root.append(canvas);document.body.append(root);const unfit=fitCanvas(canvas);let timer;
 const close=()=>{clearInterval(timer);unfit();root.remove();};return {root,canvas,close,tick(fn){timer=setInterval(fn,1000);}};
}
export const refreshWallet=ctx=>{ctx.addGems(0);ctx.onCoins?.();ctx.original?.save(true);};
export function confirmPurchase(ctx,{title,price,contents,art='ui/gem',onConfirm,offerId,expires}){
 if(document.querySelector('.dg-purchase'))return;
 const v=liveOverlay('dg-purchase');v.canvas.innerHTML=`<section class="dg-pack"><header><div><small>PROTOTYPE OFFER</small><h1>${title}</h1></div><button class="dg-x">×</button></header><div class="dg-pack-body"><div class="dg-pack-hero">${pic(art)}${pic('ui/coin','dg-hero-coin')}${pic('ui/gem','dg-hero-gem')}</div><div><h2>Made for your ranch</h2><p>${contents}</p><div class="dg-loot">${pic(art)}<span>${contents}</span></div></div></div><footer><p>No real money is charged.</p><button class="dg-btn light" data-cancel>Not now</button><button class="dg-btn" data-confirm>Confirm · $${price}</button><small>Prototype purchase</small></footer></section>`;
 v.canvas.querySelector('.dg-x').onclick=v.canvas.querySelector('[data-cancel]').onclick=v.close;
 if(expires){const timer=document.createElement('div');timer.className='dg-offer-clock';v.canvas.querySelector('header').append(timer);const tick=()=>timer.textContent='Offer ends in '+fmtLeft(expires-Date.now());tick();v.tick(tick);}
 const details=v.canvas.querySelector('.dg-pack-body>div:last-child');
 if(offerId==='starter')details.innerHTML=`<h2>Clover won. What's next?</h2><p>A crown for your champion.<br>A little extra for the road ahead.</p><div class="dg-pack-rewards"><div>${pic('ui/gem')}<span>100<small>Gems</small></span></div><div>${pic('ui/coin')}<span>5,000<small>Coins</small></span></div></div><div class="dg-pack-highlight">${pic('gear/crown')}Carrot Crown included</div>`;
 if(offerId==='breeder')details.innerHTML=`<h2>Start with a strong sire.</h2><p>One ticket, plus more chances to browse.</p><div class="dg-loot">${pic('feature/breed-heart')}<span>1 Strong-sire ticket</span></div><div class="dg-pack-highlight">${pic('ui/clipboard')}3 board refreshes</div>`;
 if(offerId==='stall'){v.canvas.querySelector('.dg-pack-body').classList.add('dg-stall-body');v.canvas.querySelector('.dg-pack-body').innerHTML=`<div><h2>2 racing stalls → 3 racing stalls</h2><div class="dg-stall-slots">${[1,2,3].map((n)=>`<div>${pic(n===3?'feature/icon-stable':'feature/head-'+(n===1?1:4))}<span>${n===3?'+ Stall 3 · Permanent':'Stall '+n}</span></div>`).join('')}</div><p>A permanent place for your third racer.</p></div><div class="dg-stall-gems"><p>Also included</p>${pic('ui/gem')}<h2>200 gems</h2></div>`;}
 v.canvas.querySelector('[data-confirm]').onclick=()=>{const ok=onConfirm();if(ok!==false){refreshWallet(ctx);ctx.toast('Prototype purchase');}v.close();};return v;
}
export function mockAd(ctx,kind,title,art,grant,valid=()=>true){
 if(document.querySelector('.dg-ad'))return;
 const v=liveOverlay('dg-ad'),available=adAvailable(ctx.st,kind)&&valid();
 v.canvas.innerHTML=`<section class="dg-ad-card"><button class="dg-x">×</button><h1>${title}</h1>${pic(art)}<p>Watch an ad to get this reward.</p><p>${adState(ctx.st).uses[kind]||0}/${AD_CAPS[kind]} used today</p><div><button class="dg-btn light" data-cancel>No thanks</button><button class="dg-btn" data-watch ${available?'':'disabled'}>AD · Watch ad</button></div><small>Optional · No gems needed</small></section>`;
 v.canvas.querySelector('.dg-x').onclick=v.canvas.querySelector('[data-cancel]').onclick=v.close;
 v.canvas.querySelector('[data-watch]').onclick=()=>{
   if(!adAvailable(ctx.st,kind)||!valid())return;
   v.canvas.innerHTML='<section class="dg-ad-card"><h1>Ad</h1><p>Prototype rewarded ad · 2 seconds</p></section>';
   setTimeout(()=>{if(valid()&&consumeAd(ctx.st,kind)){grant();refreshWallet(ctx);}v.close();},2000);
 };return v;
}
export const OFFERS={starter:{title:'Starter Pack',price:'0.99',contents:'100 gems + 5,000 coins + Carrot Crown',art:'gear/crown'},stall:{title:'Stall Pack',price:'4.99',contents:'Permanent 3rd racing stall + 200 gems',art:'feature/icon-stable'},breeder:{title:'Breeder Pack',price:'2.99',contents:'1 Strong-sire stud ticket + 3 Stud Board refreshes',art:'feature/breed-heart'}};
export function openOffer(ctx,id,valid=()=>true){const o=OFFERS[id];return confirmPurchase(ctx,{...o,offerId:id,expires:id==='starter'?offerState(ctx.st).starterStart+2*864e5:null,onConfirm:()=>valid()&&buyOffer(ctx.st,id)});}
export function openTrainingRing(ctx,onUpgrade){
 const v=liveOverlay('dg-ring v2-ring'),st=ctx.st;
 const draw=()=>{const slots=st.trainSlots||1;v.canvas.innerHTML=`<h1 class="dg-title">${pic('feature/tr-cone')}Training Ring</h1>${pic('feature/icon-ring','dg-ring-art')}<section class="dg-ring-panel"><h2>Training slots <small>train more alpacas at once</small></h2>${[1,2,3].map(n=>{const owned=slots>=n,locked=n===3&&st.ranchLvl<4,cost=n===2?1500:6000;return `<div class="dg-slot ${!owned&&!locked?'selected':''} ${locked?'locked':''}"><b>${n}</b><div><h3>Slot ${n}</h3><p>${owned?(n===1?'Starts open':'Unlocked'):locked?'Needs Ranch Lv 4':n===2?'Train both racers at the same time':'Train three racers at the same time'}</p></div>${owned?pic('feature/check'):`<button class="dg-btn" data-slot="${n}" ${locked||slots!==n-1||st.coins<cost?'disabled':''}>${pic('ui/coin')}${cost.toLocaleString()}</button>`}</div>`;}).join('')}</section><div class="dg-rosa"><b>Rosa:</b> Spend Clover's Mud Run prize here — two racers need two slots!</div><button class="dg-btn light dg-back">Back</button>`;
 v.canvas.querySelector('.dg-back').onclick=()=>{v.close();onUpgrade?.(false);};
 v.canvas.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{const n=+b.dataset.slot,cost=n===2?1500:6000;if((st.trainSlots||1)!==n-1||(n===3&&st.ranchLvl<4)||!ctx.pay(cost))return;st.trainSlots=n;refreshWallet(ctx);if(onUpgrade){v.close();onUpgrade(true);}else draw();});
 if(!st.original?.ftueDone){const b=v.canvas.querySelector('[data-slot="2"]');if(b){b.classList.add('og-focus');const hand=document.createElement('span');hand.className='dg-ring-guide';hand.innerHTML=WHITE_GLOVE;b.append(hand);}}
 };draw();return v;
}
export function trainingSlotsColumn(ctx,main){
 if(!ctx.st.original?.ftueDone)return;
 liveStyle();const col=document.createElement('div');col.className='dg-training-slots';
 const draw=()=>{const st=ctx.st,racers=[main,...st.herd.filter(a=>!a.retired&&a.id!==main?.id)].filter(Boolean),t=st.training;col.innerHTML='<b>Training slots</b>'+[1,2,3].map((n)=>{const id=n===1?t?.who:n===2?t?.who2:t?.who3,a=st.herd.find(a=>a.id===id)||racers[n-1];return `<button data-ring><span>Slot ${n}</span><b>${n>(st.trainSlots||1)?'Locked':a?safe(a.name):'Open'}</b></button>`;}).join('');col.querySelectorAll('button').forEach(b=>b.onclick=()=>openTrainingRing(ctx,draw));};col.onclick=event=>{if(!event.target.closest('button'))openTrainingRing(ctx,draw);};draw();ctx.root.append(col);return col;
}
export function openRush(ctx){
 const v=liveOverlay('dg-rush'),st=ctx.st;
 const draw=()=>{settleTrainingProgress(st);const r=rushState(st),running=r.start&&Date.now()<r.end,canStart=!r.start||(!running&&r.day!==dayId());
 v.canvas.innerHTML=`<h1 class="dg-title">${pic('feature/tr-cone')}Training Rush</h1><div class="dg-rush-hero"><img src="./panels/art/training-rush-champion-2d-v1.webp" alt=""><h2>Train together.<br>Win something special.</h2></div><section class="dg-rush-panel"><button class="dg-x">×</button><h1>Training Rush</h1><div class="dg-rush-progress"><b>${r.count}/30 <small>finished</small></b><span class="dg-rush-meter"><i style="width:${Math.min(100,r.count/30*100)}%"></i></span><strong>${r.start?running?fmtLeft(r.end-Date.now()):'Finished':'60:00'}</strong></div><div class="dg-rush-grand">${pic('gear/crown')}<div><b>GRAND PRIZE · 30 FINISHES</b><h2>Rare accessory + 20 gems</h2></div></div><div class="dg-rush-rewards">${RUSH_REWARDS.map(x=>`<div>${pic(x.art)}<b>${x.at} finishes</b><span>${x.name}</span><button class="dg-btn" data-claim="${x.at}" ${r.count<x.at||r.claimed.includes(x.at)?'disabled':''}>${r.claimed.includes(x.at)?'Collected':r.count>=x.at?'Claim':'Locked'}</button></div>`).join('')}</div><footer><p>${r.start?'Finish training sessions during your hour.':'Available all day. Your hour starts when you tap Start.'}</p><button class="dg-btn" data-start>${canStart?'Start · 1 hour':'Open Training'}</button></footer></section>`;
 v.canvas.querySelector('.dg-x').onclick=v.close;v.canvas.querySelector('[data-start]').onclick=()=>{if(canStart){startRush(st);refreshWallet(ctx);draw();}else{v.close();ctx.go('train');}};
 v.canvas.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{claimRush(st,+b.dataset.claim);refreshWallet(ctx);draw();});};draw();v.tick(draw);return v;
}
export function createRushEntry(ctx){
 // 9 Dec: a left-column Home banner (under Wool Orders) instead of a card in the middle of the ranch.
 // Shown only while today's event is still playable: not started, running, or a tier waiting to be claimed.
 liveStyle();let el=null,lastHTML="";
 const build=()=>{const host=ctx.home?.root;if(!host)return null;const w=document.createElement('div');w.className='hw hw-rush';Object.assign(w.style,{left:'10px',top:'472px',width:'234px',height:'78px'});w.innerHTML='<div class="hw-in" style="transform:scale(.77);transform-origin:0 0"></div><i class="hw-rush-dot"></i>';w.onclick=()=>openRush(ctx);host.append(w);return w;};
 return show=>{const r=show?rushState(ctx.st):null,running=!!(r?.start&&Date.now()<r.end),claim=!!r&&rushClaimable(ctx.st),open=!!r&&(!r.start||running||claim);
  if(!el||!el.isConnected)el=build();if(!el)return;el.style.display=open?'':'none';if(!open)return;
  el.classList.toggle('ready',claim);
  const html=`<div class="rush-plank"></div>${pic('feature/tr-cone','rush-cone')}<div class="rush-t">TRAINING<br>RUSH</div><div class="rush-time">${running?fmtLeft(r.end-Date.now()):r.start?'Claim':'1 hour'}</div>`;
  if(html!==lastHTML){lastHTML=html;el.firstChild.innerHTML=html;}};
}

