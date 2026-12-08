import {pic,liveStyle,openOffer,OFFERS,confirmPurchase,refreshWallet} from './live-ui.js';
import {offerState,DAY,grant} from '../systems/live-rewards.js';
import {studBoard} from '../systems/stud-board.js';
import {$p} from '../systems/breeding-rank.js';
import {fmtLeft} from '../systems/live-events.js';
export function renderShop(ctx){
 liveStyle();const root=document.createElement('div');root.className='dg-shop';ctx.root.append(root);let tab='Offers';
 const st=ctx.st,validOffer=id=>id==='starter'?!st.offers.starterBought&&Date.now()<st.offers.starterStart+2*DAY:id==='stall'?!$p(st,'D')&&!st.extraRacingStall:!!studBoard(st).strong;
 const draw=()=>{
  offerState(st);const gemPacks=[[30,'0.99'],[160,'4.99'],[340,'9.99'],[720,'19.99']];
  const offers=Object.keys(OFFERS).filter(validOffer),items=[['Golden Carrots ×2','+40 Energy, +5 SP each','feature/carrot-3',800],['Star Collar','Coming soon','feature/item-collar',null],['Lucky Bell','Mood +20','feature/item-bell',1200],['Snow Boots','+20 SP','feature/item-boots',2000]];
  const cards=tab==='Offers'?offers.map(id=>{const o=OFFERS[id];return `<article class="dg-shop-card ${id==='starter'?'hot':''}"><small>${id==='starter'?fmtLeft(st.offers.starterStart+2*DAY-Date.now()):id==='stall'?'Until Rank D':'Today’s Strong sire'}</small><div class="art">${pic(o.art)}</div><h3>${o.title}</h3><p>${o.contents}</p><button class="dg-btn" data-offer="${id}">$${o.price}</button></article>`;}).join(''):tab==='Gems'?gemPacks.map(([n,p],j)=>`<article class="dg-shop-card"><div class="art">${pic(j>1?'feature/bundle-rainbow':'ui/gem')}</div><h3>${n} gems</h3><p>${['Handful','Pouch','Basket','Cart'][j]}</p><button class="dg-btn" data-gems="${j}">$${p}</button></article>`).join(''):items.map(([name,desc,art,cost],j)=>`<article class="dg-shop-card"><div class="art">${pic(art)}</div><h3>${name}</h3><p>${desc}</p><button class="dg-btn light" data-item="${j}" ${cost===null?'disabled':''}>${cost===null?'Coming soon':pic('ui/coin')+cost.toLocaleString()}</button></article>`).join('');
  root.innerHTML=`<div class="dg-shop-wallet">${pic('ui/coin')}${st.coins.toLocaleString()} ${pic('ui/gem')}${st.gems.toLocaleString()}</div><div class="dg-shop-tabs">${['Offers','Gems','Ranch items'].map(x=>`<button class="${x===tab?'on':''}" data-tab="${x}">${x}</button>`).join('')}</div><div class="dg-shop-grid" style="grid-template-columns:repeat(${tab==='Offers'?Math.max(1,offers.length):4},1fr)">${cards||'<article class="dg-shop-card"><h3>All offers collected</h3></article>'}</div><button class="dg-shop-member">${pic('home-widgets/member-crest')}<span><b>Breeders’ Card</b><small>Gems every day + perks</small></span><b>View membership</b></button><small class="dg-shop-proto">Prototype purchase · No real money is charged</small><button class="dg-btn light dg-shop-back">Back</button>`;
  root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;draw();});
  root.querySelectorAll('[data-offer]').forEach(b=>b.onclick=()=>openOffer(ctx,b.dataset.offer,()=>validOffer(b.dataset.offer)));
  root.querySelectorAll('[data-gems]').forEach(b=>b.onclick=()=>{const [n,price]=gemPacks[+b.dataset.gems];confirmPurchase(ctx,{title:n+' gems',price,contents:n+' gems',onConfirm:()=>{grant(st,['gem',n]);draw();}});});
  root.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const j=+b.dataset.item,cost=items[j][3];if(cost==null||!ctx.pay(cost))return;if(j===0)st.carrots[2]+=2;if(j===2)st.career.mood=Math.min(100,st.career.mood+20);if(j===3)st.career.sp+=20;refreshWallet(ctx);draw();});
  root.querySelector('.dg-shop-member').onclick=()=>ctx.openMember?.();root.querySelector('.dg-shop-back').onclick=()=>ctx.back();
 };
 draw();ctx.onCoins=draw;const tick=setInterval(()=>{if(!root.isConnected){clearInterval(tick);return;}const text=root.querySelector('[data-offer="starter"]')?.closest('article')?.querySelector('small');if(text)text.textContent=fmtLeft(st.offers.starterStart+2*DAY-Date.now());},1000);return()=>clearInterval(tick);
}
