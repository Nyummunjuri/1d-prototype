import { migrateTickets } from "./live-rewards.js";
// Scout progress is owned by the save, never by the embedded panel.
export const SCOUT_RATES = [0, 20, 30, 30, 40, 40, 50, 50];
const login = n => ['login', `Log in ${n} day${n === 1 ? '' : 's'}`, 'logins', n, 'ui/nav-home'];
const train = n => ['train', `Train ${n} times`, 'trains', n, 'feature/btn-training'];
const race = n => ['race', `Win ${n} race${n === 1 ? '' : 's'}`, 'wins', n, 'ui/nav-race'];
const headline = n => ['headline', `Headline top 3 ×${n}`, 'headline', n, 'feature/club-cup'];
const orders = n => ['orders', `Deliver ${n} wool orders`, 'orders', n, 'feature/wool-cream'];
const feed = n => ['feed', `Feed ${n} carrots`, 'feeds', n, 'feature/tub'];
const shear = n => ['shear', `Shear ${n} alpaca${n === 1 ? '' : 's'}`, 'shears', n, 'feature/sack'];
const spend = n => ['spend', `Spend ${n} gems`, 'spentGems', n, 'ui/gem'];
export const SCOUT_TASKS = {
  1: [login(1), feed(5), train(3), race(1), shear(1)],
  2: [login(2), train(10), headline(2), orders(2), ['care', 'Care 10 times', 'care', 10, 'feature/heart']],
  3: [login(3), race(4), train(18), spend(20), ['harvest', 'Harvest 20 plots', 'harvests', 20, 'feature/carrot-1']],
  4: [login(4), train(25), headline(5), orders(5), ['breed', 'Breed 1 foal', 'breeds', 1, 'feature/breed-heart']],
  5: [login(5), train(32), ['hop', 'Hurdle Hop runs ×6', 'hopRuns', 6, 'ui/nav-race'], shear(8), feed(40)],
  6: [login(6), train(40), headline(8), orders(8), race(8)],
  7: [login(7), train(50), ['hopFirst', 'Hurdle Hop 1st ×3', 'hopFirst', 3, 'feature/club-cup'], ['retire', 'Retire 1 champion', 'retires', 1, 'feature/club-cup'], spend(60)],
};
export const SCOUT_REWARDS = [
  {at:100,title:'20 gems',art:'ui/gem',gems:20},
  {at:250,title:'1,500 coins',art:'ui/coin',coins:1500},
  {at:500,title:'Stud ticket',detail:'Strong-sire',illustration:'illustration_strong_sire_ticket',tickets:1},
  {at:800,title:'Accessory',art:'gear/wizard',accessory:'wizard'},
  {at:1050,title:'Big chest',detail:'50 gems + rare accessory',illustration:'illustration_scout_big_chest',gems:50,accessory:'crown',rare:true},
];
const DAY = 864e5;
export const scoutDayAt = (e, now = Date.now()) => Math.min(7, Math.max(1, Math.floor((now-e.start)/DAY)+1));
export function scoutState(st, now = Date.now()) {
  const e = st.events?.scout;
  if (!e) return null;
  e.counters ||= {}; e.taken ||= []; e.rewardTaken ||= []; e.loginDays ||= [];
  e.accessories ||= []; e.studTickets ||= 0;
  if (now >= e.start && now < e.end) {
    const day = scoutDayAt(e, now);
    if (!e.loginDays.includes(day)) e.loginDays.push(day);
    e.counters.logins = e.loginDays.length;
  }
  return e;
}
export function scoutAction(st, counter, amount = 1, now = Date.now()) {
  const e = scoutState(st, now);
  if (!e || now < e.start || now >= e.end || !(amount > 0)) return;
  e.counters[counter] = (e.counters[counter] || 0) + amount;
}
export const scoutPoints = e => (e?.taken || []).reduce((n,k) => n + (SCOUT_RATES[Number(k.split(':')[0])] || 0), 0);
export function scoutTaskReady(e, day, task, now = Date.now()) {
  return !!e && now >= e.start && now < e.end && day <= scoutDayAt(e, now) &&
    (e.counters[task[2]] || 0) >= task[3] && !e.taken.includes(`${day}:${task[0]}`);
}
export function claimScoutTask(st, day, id, now = Date.now()) {
  const e = scoutState(st, now), task = SCOUT_TASKS[day]?.find(t => t[0] === id);
  if (!task || !scoutTaskReady(e, day, task, now)) return false;
  e.taken.push(`${day}:${id}`); return true;
}
export function claimScoutReward(st, threshold, now = Date.now()) {
  const e = scoutState(st, now), r = SCOUT_REWARDS.find(r => r.at === threshold);
  if (!e || !r || now < e.start || now >= e.end || e.rewardTaken.includes(threshold) || scoutPoints(e) < threshold) return false;
  migrateTickets(st);
  e.rewardTaken.push(threshold);
  st.gems += r.gems || 0; st.coins += r.coins || 0; st.studTickets += r.tickets || 0;
  if (r.accessory) e.accessories.push({id:r.accessory, rare:!!r.rare, at:now});
  return true;
}
export function scoutClaimable(st, now = Date.now()) {
  const e = scoutState(st, now);
  return !!e && now >= e.start && now < e.end && (Object.entries(SCOUT_TASKS).some(([d,ts]) => ts.some(t => scoutTaskReady(e,+d,t,now))) ||
    SCOUT_REWARDS.some(r => scoutPoints(e) >= r.at && !e.rewardTaken.includes(r.at)));
}
export function spendScoutGems(st, amount) {
  if (!(amount > 0) || st.gems < amount) return false;
  st.gems -= amount; scoutAction(st, 'spentGems', amount); return true;
}
