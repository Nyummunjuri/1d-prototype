import {
  CONTENT_VERSION,
  MILESTONES,
  FAMILY_PLANS,
  SHOWCASE,
} from "../data/content.js";
import { bangkokDay, progression, TRIALS } from "../data/progression.js";

const colors = ["cream", "cocoa", "lilac"];
const ownedColors = (st) =>
  colors
    .filter(
      (color) => st.herd.some((a) => a.wool === color) || st.wool[color] > 0,
    )
    .sort(
      (a, b) => (st.wool[b] || 0) - (st.wool[a] || 0) || a.localeCompare(b),
    );
export function ensureContent(st, now) {
  const d = st.d3;
  d.content ??= {
    version: CONTENT_VERSION,
    claimed: {},
    flags: {},
    familyPlans: {},
    mail: [],
    orders: { day: "", cards: [] },
    showcase: { sequence: 0, run: null, history: [], completedAt: null },
  };
  // Existing D3 ownership is authoritative. Never infer ownership from ranchLvl,
  // which also increases for unrelated upgrades in old saves.
  if (d.upgrades.pantry) st.cap = Math.max(st.cap, 80);
  if (st.built?.field2 || st.built?.field3) d.upgrades.beds = true;
  refreshOrders(st, now);
  return d.content;
}
function makeOrder(st, day, slot, revision = 0) {
  const available = ownedColors(st);
  const color = available[0] || "cream";
  const variant = (Number(day.replaceAll("-", "")) + revision) % 2;
  let needs, title, extra;
  if (slot === 0) {
    needs = [[color, 3 + variant]];
    title = variant ? "A soft parcel" : "Rosa's quick delivery";
    extra = 20;
  } else if (slot === 1 && available.length > 1) {
    needs = [
      [available[0], 2 + variant],
      [available[1], 2],
    ];
    title = variant ? "Two colours for Rosa" : "A colourful parcel";
    extra = 40;
  } else if (slot === 1) {
    needs = [[color, 4]];
    title = "A whole fleece";
    extra = 30;
  } else {
    needs = [[color, 6 + variant * 2]];
    title = variant ? "Rosa's large parcel" : "Save for a bigger order";
    extra = 60;
  }
  return {
    id: `${day}:${slot}:${revision}`,
    day,
    slot,
    revision,
    title,
    needs,
    coins: needs.reduce((n, [, count]) => n + count * 60, extra),
    acceptedAt: null,
    deliveredAt: null,
  };
}
export function refreshOrders(st, now) {
  const board = st.d3.content.orders,
    day = bangkokDay(now);
  if (board.day === day) return false;
  board.cards = [0, 1, 2].map((slot) => {
    const held = board.cards.find(
      (c) => c.slot === slot && c.acceptedAt != null && c.deliveredAt == null,
    );
    return held || makeOrder(st, day, slot);
  });
  board.day = day;
  return true;
}
export function orderReady(st, order) {
  return (
    order.deliveredAt == null &&
    order.needs.every(([color, count]) => (st.wool[color] || 0) >= count)
  );
}
export function changeOrder(st, id, action, now) {
  if (!progression(st).wool) return false;
  refreshOrders(st, now);
  const board = st.d3.content.orders,
    card = board.cards.find((c) => c.id === id);
  if (!card || card.deliveredAt != null) return false;
  if (action === "accept") {
    if (card.acceptedAt != null) return false;
    card.acceptedAt = now;
  } else if (action === "replace" || action === "cancel") {
    if (action === "replace" && card.acceptedAt != null) return false;
    board.cards[card.slot] = makeOrder(
      st,
      board.day,
      card.slot,
      card.revision + 1,
    );
  } else if (action === "deliver") {
    if (card.acceptedAt == null || !orderReady(st, card)) return false;
    for (const [color, count] of card.needs) st.wool[color] -= count;
    st.coins += card.coins;
    card.deliveredAt = now;
    st.d3.ordersDelivered++;
    addLetter(
      st,
      `order:${id}`,
      "Rosa received your parcel",
      `${card.title}: ${card.needs.map(([color, n]) => `${n} ${color} wool`).join(" + ")}. ${card.coins} coins were added.`,
      now,
    );
  } else return false;
  return true;
}
export function completedMilestones(st) {
  const c = st.d3.content;
  const groups = new Set(
    Object.keys(st.d3.trials).map((id) => id.replace(/-\d+$/, "")),
  );
  return {
    harvest: st.missions.harvest > 0,
    prepare: !!c.flags.prepared,
    upgrade: Object.values(st.d3.upgrades).some(Boolean),
    variety: groups.size >= 2,
    inheritance: !!c.flags.inheritedTraining,
    showcase: c.showcase.completedAt != null,
  };
}
export function claimMilestone(st, id, now) {
  const item = MILESTONES.find((m) => m.id === id),
    c = st.d3.content;
  if (!item || c.claimed[id] != null || !completedMilestones(st)[id])
    return false;
  c.claimed[id] = now;
  st.coins += item.reward;
  addLetter(
    st,
    `milestone:${id}`,
    item.title,
    `Milestone completed. ${item.reward} coins were added to your ranch.`,
    now,
  );
  return true;
}
export function addLetter(st, id, title, copy, now) {
  const mail = st.d3.content.mail;
  if (mail.some((m) => m.id === id)) return;
  mail.push({ id, title, copy, at: now });
  if (mail.length > 20) mail.splice(0, mail.length - 20);
}
export function familyPlan(st, id, plan) {
  if (
    !st.herd.some((a) => a.id === id) ||
    !FAMILY_PLANS.some((p) => p.id === plan)
  )
    return false;
  st.d3.content.familyPlans[id] = plan;
  return true;
}
export function showcaseStatus(st) {
  const p = progression(st),
    active = st.herd.filter((a) => !a.retired);
  return {
    ready: p.generations >= 3 && p.clears >= 9 && active.length >= 2,
    generations: p.generations,
    clears: p.clears,
    active: active.length,
  };
}
export function showcaseSpec(st) {
  const run = st.d3.content.showcase.run;
  if (!run || run.finishedAt != null) return null;
  const spec = TRIALS.find((t) => t.id === SHOWCASE.rounds[run.results.length]);
  return spec
    ? {
        ...spec,
        title: `Family Showcase · Round ${run.results.length + 1} / 3`,
        prize: [0, 0, 0],
      }
    : null;
}
export function startShowcase(st, now) {
  const s = st.d3.content.showcase;
  if (
    !showcaseStatus(st).ready ||
    (s.run && s.run.finishedAt == null) ||
    st.d3.pendingRace
  )
    return false;
  s.run = { id: ++s.sequence, startedAt: now, results: [], finishedAt: null };
  st.d3.target = "showcase";
  return true;
}
export function cancelShowcase(st, now) {
  const s = st.d3.content.showcase;
  if (!s.run || s.run.finishedAt != null || st.d3.pendingRace) return false;
  s.run.finishedAt = now;
  s.run.cancelled = true;
  s.run.passed = false;
  st.d3.target = "career";
  return true;
}
export function canEnterShowcase(st, who) {
  const run = st.d3.content.showcase.run,
    a = st.herd.find((x) => x.id === who);
  if (
    !showcaseSpec(st) ||
    !a ||
    a.retired ||
    st.herd.filter((x) => !x.retired).length < 2
  )
    return false;
  // Make the two-runner requirement actionable before the last race.
  const used = new Set(run.results.map((r) => r.who));
  return run.results.length < 2 || used.size > 1 || !used.has(who);
}
export function settleShowcase(st, pending, place, now) {
  const s = st.d3.content.showcase,
    run = s.run;
  if (
    !run ||
    run.id !== pending.series ||
    run.finishedAt != null ||
    run.results.length !== pending.round
  )
    return false;
  run.results.push({
    who: pending.who,
    place,
    points: SHOWCASE.points[place - 1] || 0,
    at: now,
  });
  if (run.results.length < SHOWCASE.rounds.length) return 0;
  run.score = run.results.reduce((n, r) => n + r.points, 0);
  run.passed =
    run.score >= SHOWCASE.pass &&
    new Set(run.results.map((r) => r.who)).size >= 2;
  run.finishedAt = now;
  let coins = 0;
  if (run.passed && s.completedAt == null) {
    s.completedAt = now;
    coins = SHOWCASE.firstReward;
  }
  s.history.push(JSON.parse(JSON.stringify(run)));
  if (s.history.length > 12) s.history.shift();
  addLetter(
    st,
    `showcase:${run.id}`,
    run.passed
      ? "Your family's first-class finish"
      : "A new plan for the next series",
    `${run.score} points across three races. ${run.passed ? "Your family earned its Showcase trophy." : "Choose your runners and prepare for another try."}${coins ? ` ${coins} coins were added.` : ""}`,
    now,
  );
  st.d3.target = "career";
  return coins;
}

export function validContent(c, ids) {
  if (c == null) return true; // Additive migration from 0.3.0.
  const object = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  if (
    !object(c) ||
    c.version !== CONTENT_VERSION ||
    !object(c.claimed) ||
    !object(c.flags) ||
    !object(c.familyPlans) ||
    !Array.isArray(c.mail) ||
    c.mail.length > 20 ||
    !object(c.orders) ||
    !Array.isArray(c.orders.cards) ||
    c.orders.cards.length > 3 ||
    !object(c.showcase)
  )
    return false;
  if (
    Object.entries(c.claimed).some(
      ([id, at]) =>
        !MILESTONES.some((m) => m.id === id) || !Number.isFinite(at),
    )
  )
    return false;
  if (
    Object.entries(c.familyPlans).some(
      ([id, plan]) => !ids.has(id) || !FAMILY_PLANS.some((p) => p.id === plan),
    )
  )
    return false;
  if (
    c.mail.some(
      (m) =>
        !object(m) ||
        typeof m.id !== "string" ||
        typeof m.title !== "string" ||
        typeof m.copy !== "string" ||
        !Number.isFinite(m.at),
    )
  )
    return false;
  const cards = c.orders.cards;
  if (cards.some((x) => !object(x))) return false;
  if (
    new Set(cards.map((x) => x.slot)).size !== cards.length ||
    cards.some(
      (x) =>
        !object(x) ||
        !Number.isInteger(x.slot) ||
        x.slot < 0 ||
        x.slot > 2 ||
        typeof x.id !== "string" ||
        typeof x.title !== "string" ||
        typeof x.day !== "string" ||
        !Number.isInteger(x.revision) ||
        x.revision < 0 ||
        !Number.isFinite(x.coins) ||
        x.coins < 0 ||
        !Array.isArray(x.needs) ||
        !x.needs.length ||
        x.needs.length > 3 ||
        x.needs.some(
          (n) =>
            !Array.isArray(n) ||
            !colors.includes(n[0]) ||
            !Number.isInteger(n[1]) ||
            n[1] < 1 ||
            n[1] > 8,
        ) ||
        [x.acceptedAt, x.deliveredAt].some(
          (t) => t != null && !Number.isFinite(t),
        ),
    )
  )
    return false;
  const s = c.showcase;
  const validRun = (r) =>
    object(r) &&
    Number.isInteger(r.id) &&
    r.id > 0 &&
    Array.isArray(r.results) &&
    r.results.length <= 3 &&
    r.results.every(
      (x) =>
        ids.has(x.who) &&
        Number.isInteger(x.place) &&
        x.place >= 1 &&
        x.place <= 10 &&
        x.points === (SHOWCASE.points[x.place - 1] || 0) &&
        Number.isFinite(x.at),
    ) &&
    Number.isFinite(r.startedAt) &&
    (r.finishedAt == null || Number.isFinite(r.finishedAt));
  return (
    Number.isInteger(s.sequence) &&
    s.sequence >= 0 &&
    (s.completedAt == null || Number.isFinite(s.completedAt)) &&
    Array.isArray(s.history) &&
    s.history.length <= 12 &&
    s.history.every(validRun) &&
    (s.run == null || (validRun(s.run) && s.run.id <= s.sequence))
  );
}
