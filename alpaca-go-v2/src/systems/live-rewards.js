// Persistent prototype rewards. No payment SDK or real-money charge is involved.
export const DAY = 864e5;
export const dayId = (now = Date.now()) => new Date(now).toDateString();
export const memberActive = (st, now = Date.now()) => (st.member?.exp || 0) > now;
export const hopHold = (st, now = Date.now()) => memberActive(st, now) ? 5 : 3;
export function migrateTickets(st) {
  st.studTickets ||= 0;
  const scout = st.events?.scout;
  if (scout?.studTickets) { st.studTickets += scout.studTickets; scout.studTickets = 0; }
  return st.studTickets;
}
export function grant(st, reward, inventory = st) {
  migrateTickets(st);
  const [kind, value] = reward;
  if (kind === 'coin') st.coins += value;
  else if (kind === 'gem') st.gems += value;
  else if (kind === 'carrot') st.carrots[0] += value;
  else if (kind === 'golden') st.carrots[2] += value;
  else if (kind === 'ticket') st.studTickets += value;
  else (inventory.accessories ||= []).push({id:kind, name:value, rare:kind==='crown', at:Date.now()});
}
export const MEMBER_PLANS = {7:{now:50,daily:30,price:'1.99'},15:{now:100,daily:30,price:'3.99'},30:{now:200,daily:35,price:'6.99'}};
export function joinMember(st, days, now = Date.now()) {
  if (!MEMBER_PLANS[days] || memberActive(st,now)) return false;
  st.member = {...st.member, plan:days, claims:0, since:now, exp:now+days*DAY};
  grant(st,['gem',MEMBER_PLANS[days].now]); memberDaily(st,now); return true;
}
export function memberDaily(st, now = Date.now()) {
  if (!memberActive(st,now)) return;
  const m=st.member, day=dayId(now);
  st.hop ||= {tickets:3,at:now,runs:{},whistles:0,shoes:0};
  if (m.ticketDay !== day) { st.hop.tickets=Math.min(5,st.hop.tickets+2); m.ticketDay=day; }
}
export function claimMember(st, now = Date.now()) {
  memberDaily(st,now);
  if (!memberActive(st,now) || st.member.claimDay===dayId(now) || (st.member.claims||0)>=st.member.plan) return false;
  st.member.claimDay=dayId(now);st.member.claims=(st.member.claims||0)+1;grant(st,['gem',MEMBER_PLANS[st.member.plan].daily]);return true;
}
export function memberHeadline(st, headline, now=Date.now()) {
  if(memberActive(st,now) && st.member.headlineDay!==dayId(now)) {headline.left++;st.member.headlineDay=dayId(now);}
}
export function passState(st) {
  const p=st.events?.pass;if(!p)return null;
  p.xp ||= 0;p.free ||= [];p.premium ||= [];return p;
}
export const passTier = st => Math.min(20,Math.floor((passState(st)?.xp||0)/100));
export function passXP(st, amount, at=Date.now()) {
  const p=passState(st);if(p && at>=p.start && at<p.end)p.xp+=amount;
}
export function passReady(st, track, tier, now=Date.now()) {
  const p=passState(st);return !!p && now<p.end && ['free','premium'].includes(track) && Number.isInteger(tier) && tier>=1 && tier<=passTier(st) && (track==='free'||p.paid) && !p[track].includes(tier);
}
export function claimPass(st, track, tier, rewards, now=Date.now()) {
  if(!passReady(st,track,tier,now))return false;
  const p=passState(st);p[track].push(tier);grant(st,rewards[track][tier-1],p);return true;
}
export const passClaimable = st => Array.from({length:20},(_,i)=>i+1).some(t=>passReady(st,'free',t)||passReady(st,'premium',t));
export const RUSH_REWARDS = [
  {at:5,name:'300 coins',loot:[['coin',300]],art:'ui/coin'},
  {at:10,name:'800 coins',loot:[['coin',800]],art:'ui/coin'},
  {at:15,name:'2 Golden Carrots',loot:[['golden',2]],art:'feature/carrot-3'},
  {at:20,name:'Accessory',loot:[['wizard','Wizard Hat']],art:'gear/wizard'},
  {at:30,name:'Rare accessory + 20 gems',loot:[['crown','Carrot Crown'],['gem',20]],art:'gear/crown'},
];
export function rushState(st, now=Date.now()) {
  if(!st.original?.ftueDone)return null;
  const ev=st.events ||= {},day=dayId(now);
  ev.rush ||= {day,count:0,claimed:[],history:[]};
  const r=ev.rush;
  // A started hour can cross midnight; settle its real completions before resetting.
  if(r.day!==day && !r.start) {
    (r.history ||= []).push({day:r.day,count:r.count,claimed:r.claimed,start:r.start,end:r.end});
    Object.assign(r,{day,count:0,claimed:[],start:null,end:null});
  }
  return r;
}
export function startRush(st,now=Date.now()) {
  settleTrainingProgress(st,now);
  const r=rushState(st,now);if(!r||(r.start&&(r.day===dayId(now)||now<r.end)))return false;
  if(r.start){(r.history ||= []).push({day:r.day,count:r.count,claimed:r.claimed,start:r.start,end:r.end});Object.assign(r,{day:dayId(now),count:0,claimed:[],start:null,end:null});}
  r.start=now;r.end=now+36e5;return true;
}
export function claimRush(st,at,now=Date.now()) {
  settleTrainingProgress(st,now);const r=rushState(st,now),reward=RUSH_REWARDS.find(x=>x.at===at);
  if(!r||!reward||r.count<at||r.claimed.includes(at))return false;
  r.claimed.push(at);reward.loot.forEach(x=>grant(st,x,r));return true;
}
export const rushClaimable = st => {const r=st.events?.rush;return !!r&&RUSH_REWARDS.some(x=>r.count>=x.at&&!r.claimed.includes(x.at));};
export function settleTrainingProgress(st,now=Date.now()) {
  const tr=st.training;if(!tr||tr.progressPaid||tr.paid)return;
  const at=tr.start+tr.ms;if(at>now)return;
  tr.progressPaid=true;passXP(st,10,at);
  const r=st.events?.rush;
  if(r?.start && at>=r.start && at<=r.end)r.count++;
}
export const AD_CAPS = {race:2,stud:1,headline:1,order:1};
export function adState(st,now=Date.now()) {
  if(st.ads?.day!==dayId(now))st.ads={day:dayId(now),uses:{}};return st.ads;
}
export const adAvailable=(st,kind,now=Date.now())=>(adState(st,now).uses[kind]||0)<(AD_CAPS[kind]||0);
export function consumeAd(st,kind,now=Date.now()) {
  if(!adAvailable(st,kind,now))return false;const a=adState(st,now);a.uses[kind]=(a.uses[kind]||0)+1;return true;
}
export function offerState(st,now=Date.now()) {
  st.offers ||= {};if(st.original?.ftueDone && !st.offers.starterStart)st.offers.starterStart=now;
  return st.offers;
}
export function buyOffer(st,id,now=Date.now()) {
  const o=offerState(st,now);
  if(id==='starter') {if(o.starterBought||now>=o.starterStart+2*DAY)return false;o.starterBought=true;grant(st,['gem',100]);grant(st,['coin',5000]);grant(st,['crown','Carrot Crown']);}
  else if(id==='stall') {if(st.extraRacingStall)return false;st.extraRacingStall=true;grant(st,['gem',200]);}
  else if(id==='breeder') {grant(st,['ticket',1]);st.studRefreshes=(st.studRefreshes||0)+3;}
  else return false;return true;
}
