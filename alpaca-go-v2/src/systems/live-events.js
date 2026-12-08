import { memberDaily, migrateTickets, passState, rushState, settleTrainingProgress } from "./live-rewards.js";
import { scoutState } from "./scout-goals.js";
// Live events for the Home widgets (8 Dec 2026): Ranch Scout Goals, Ranch Pass, Breeders' membership.
// Times live in the save (st.events, st.member) and are never restarted on load.
//
// Agreed with Earth (8 Dec 2026):
// - The Scout clock (7 days) and the Pass clock (14 days) start once, when the FTUE ends.
// - Scout Day N opens at start + (N - 1) days, so Day 7 opens at start + 6 days: a full day before the end.
// - Scout and Pass claims/progress live in their event records.
// - The existing settlement forwards any explicitly owed event items to Mail.
// - Membership uses confirmed prototype purchases, with real saved rewards and perks.
export const DAY = 864e5;
export const SCOUT_DAYS = 7;
export const PASS_DAYS = 14;

export function ensureEvents(st, now = Date.now()) {
  const ev = (st.events ||= {});
  if (!st.original?.ftueDone) return ev;
  ev.scout ||= { start: now, end: now + SCOUT_DAYS * DAY, owed: [] };
  ev.pass ||= { start: now, end: now + PASS_DAYS * DAY, owed: [] };
  scoutState(st, now);
  migrateTickets(st); memberDaily(st,now);passState(st);settleTrainingProgress(st,now);rushState(st,now);
  settle(st, now);
  return ev;
}

// Mark ended events once. Explicitly owed rewards go to Mail.
function settle(st, now) {
  for (const key of ["scout", "pass"]) {
    const e = st.events[key];
    if (!e || e.endedAt || now < e.end) continue;
    e.endedAt = now;
    if (e.owed?.length) {
      (st.mailbox ||= []).push({ from: key === "scout" ? "Ranch Scout Goals" : "Ranch Pass", items: e.owed, at: now });
      e.owed = [];
    }
  }
}

export const scoutDay = (e, now = Date.now()) =>
  e ? Math.min(SCOUT_DAYS, Math.max(1, Math.floor((now - e.start) / DAY) + 1)) : 1;

export const memberActive = (st, now = Date.now()) => (st.member?.exp || 0) > now;

// Mock buy: no money, no gems. A new plan starts when the current one ends.
export function buyMember(st, days, now = Date.now()) {
  const base = Math.max(now, st.member?.exp || 0);
  st.member = { plan: days, exp: base + days * DAY, since: memberActive(st, now) ? st.member.since : now };
  return st.member;
}

// d/h above a day, h/m below a day, m:ss below an hour; zero or less = "Ended".
export function fmtLeft(ms) {
  if (!(ms > 0)) return "Ended";
  const s = Math.ceil(ms / 1000);
  if (s >= 86400) return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h`;
  if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
