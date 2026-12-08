import { migrateTickets, memberActive, dayId } from "./live-rewards.js";
const ids = ['stud-sirfluff', 'stud-duke', 'stud-thunder'];
const dayKey = now => { const d = new Date(now); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
export function studBoard(st, {now = Date.now(), reroll = false, random = Math.random} = {}) {
  const day = dayKey(now);
  if (!st.studBoard || st.studBoard.day !== day || reroll) {
    const roll = random();
    st.studBoard = {day, strong: ids[roll < .7 ? 0 : roll < .95 ? 1 : 2]};
  }
  return st.studBoard;
}
export const sireAvailable = (st, sire) => sire?.tier !== 'Strong' || studBoard(st).strong === sire.id;
export const useStudTicket = (st, sire) => sire?.tier === 'Strong' && migrateTickets(st) > 0;

export function refreshKind(st,now=Date.now()) {return memberActive(st,now)&&st.member.refreshDay!==dayId(now)?'member':st.studRefreshes>0?'credit':'gems';}
export function refreshStud(ctx) {const st=ctx.st,kind=refreshKind(st);if(kind==='member')st.member.refreshDay=dayId();else if(kind==='credit')st.studRefreshes--;else if(!ctx.addGems(-10))return false;studBoard(st,{reroll:true});ctx.original?.save(true);return true;}
