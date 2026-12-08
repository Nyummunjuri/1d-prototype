// Alpaca Go v2 balance (agreed 7 Dec 2026). One place for the numbers that
// differ from the original game. The FTUE (until Rosa gives Starry) keeps the
// fast, generous values so the first minutes stay snappy.
let bound = null;
export const bindBalanceState = (state) => (bound = state);
export const boundState = () => bound;
export const inFtue = (state = bound) =>
  !!(state?.original && !state.original.ftueGift);

// Training
export const V2_TRAINING_MS = 108000;
export const trainMainGain = (state) => (inFtue(state) ? 18 : 10);
export const trainSideGain = (state) => (inFtue(state) ? 7 : 4);

// Training slots (FTUE v2 beat 10): the ring upgrade adds a 2nd slot, so two racers train together.
export const TRAIN_SLOT2_COST = 1500;
export const trainSlots = (state) => state?.trainSlots || 1;
// The racer that trains in slot 2 next to alpacaId (another active racer), or null.
export function pairMate(state, alpacaId) {
  if (trainSlots(state) < 2) return null;
  return (state.herd || []).find((a) => !a.retired && a.id !== alpacaId && a.career) || null;
}
// Mother & foal: a racer whose mother is retired on the ranch trains +10% with her.
export function motherOf(state, alpaca) {
  return (state.herd || []).find((a) => a.retired && alpaca?.parents?.includes(a.id)) || null;
}

// Stat cap from stars (1-3). Golden Horseshoes add +5 each on one stat.
export const STAR_CAPS = [350, 500, 650];
export const HORSESHOE_CAP = 5;
export const HORSESHOE_MAX = 10;
export function statCap(alpaca, statIndex) {
  const stars = Math.min(3, Math.max(1, alpaca?.stars || 1));
  const shoes = Math.min(HORSESHOE_MAX, alpaca?.shoes?.[statIndex] || 0);
  return STAR_CAPS[stars - 1] + shoes * HORSESHOE_CAP;
}

// Crops: [grow seconds, yield]. The FTUE keeps the original fast farm.
export const CROPS_FTUE = [[12, 4], [25, 3], [45, 2], [90, 1]];
export const CROPS_V2 = [[3600, 3], [7200, 2], [14400, 1], [28800, 1]];
export function applyCropBalance(cropTypes) {
  cropTypes.forEach((crop, index) => {
    Object.defineProperty(crop, "grow", {
      get: () => (inFtue() ? CROPS_FTUE : CROPS_V2)[index][0],
      enumerable: true,
    });
    Object.defineProperty(crop, "yield", {
      get: () => (inFtue() ? CROPS_FTUE : CROPS_V2)[index][1],
      enumerable: true,
    });
  });
}

// Wool
export const WOOL_PER_SHEAR = 12;
export const FTUE_WOOL_PER_SHEAR = 32;
export const woolPerShear = (state) =>
  inFtue(state) ? FTUE_WOOL_PER_SHEAR : WOOL_PER_SHEAR;
export const ACTIVE_WOOL_MS = 2 * 36e5;
export const RETIRED_WOOL_MS = 6 * 36e5;

// Rosa's starter gift with Starry
export const STARTER_CARROTS = 20;

// Retirement grade: stat total + 40 per skill
export const GRADE_STEPS = [
  [3250, "S"],
  [2900, "A"],
  [2200, "B"],
  [1500, "C"],
  [1000, "D"],
  [700, "E"],
  [0, "F"],
];
export const gradeScore = (alpaca) =>
  (alpaca?.st || []).reduce((a, b) => a + b, 0) +
  40 * (alpaca?.skills?.length || 0);
export const gradeFor = (alpaca) =>
  alpaca?.ftueWin ? "B" : GRADE_STEPS.find(([min]) => gradeScore(alpaca) >= min)[1];

// Foal stars: the lower parent's stars, with a chance of +1 from the lower grade.
export const STAR_UP_CHANCE = { S: 1, A: 0.6, B: 0.3 };
const ORDER = "SABCDEFG";
export function foalStars(mother, father, random = Math.random) {
  const base = Math.min(mother?.stars || 1, father?.stars || 1);
  const gm = mother?.grade || "F", gf = father?.grade || "F";
  const lower = ORDER.indexOf(gm) >= ORDER.indexOf(gf) ? gm : gf;
  const up = random() < (STAR_UP_CHANCE[lower] || 0) ? 1 : 0;
  return Math.min(3, base + up);
}
export const starUpChance = (mother, father) => {
  const gm = mother?.grade || "F", gf = father?.grade || "F";
  return STAR_UP_CHANCE[ORDER.indexOf(gm) >= ORDER.indexOf(gf) ? gm : gf] || 0;
};

// ---------- Headline Cup tiers and medals ----------
// Bands on the course's two key stats: [key 1, key 2].
export const MEDAL_BANDS = { 1: [680, 560], 2: [480, 400], 3: [330, 280] };
export const TIERS = { 1: "Star", 2: "Sprout", 3: "Fluff", 0: "Nappy" };
export const MEDAL_GEMS = { 1: 5, 2: 3, 3: 2 };
export const COURSE_SET_GEMS = 10;
export const BOOK_GEMS = 100;
// 1 = gold zone, 2 = silver, 3 = bronze, 0 = not ready.
export function tierFor(alpaca, course) {
  const [a, b] = course.keys.map(([stat]) => alpaca?.st?.[stat] || 0);
  for (const place of [1, 2, 3])
    if (a >= MEDAL_BANDS[place][0] && b >= MEDAL_BANDS[place][1]) return place;
  return 0;
}
// An alpaca inside a band usually finishes in that place, so players can
// send a weaker runner on purpose to earn 2nd or 3rd.
export function tierPlace(alpaca, course, random = Math.random) {
  const tier = tierFor(alpaca, course), r = random();
  if (tier === 1) return r < 0.8 ? 1 : 2;
  if (tier === 2) return r < 0.8 ? 2 : r < 0.9 ? 1 : 3;
  if (tier === 3) return r < 0.8 ? 3 : r < 0.9 ? 2 : 4;
  return 4 + Math.floor(r * 4);
}
// Records a medal the first time it is earned this season. Returns gems paid.
export function awardMedal(state, courseIndex, place) {
  if (!(place >= 1 && place <= 3)) return 0;
  const book = (state.medals ||= {});
  const row = (book[courseIndex] ||= {});
  if (row[place]) return 0;
  row[place] = true;
  let gems = MEDAL_GEMS[place];
  if (row[1] && row[2] && row[3]) gems += COURSE_SET_GEMS;
  const total = Object.values(book).reduce((n, r) => n + [1, 2, 3].filter((p) => r[p]).length, 0);
  if (total === 21) gems += BOOK_GEMS;
  state.gems = (state.gems || 0) + gems;
  state.medalNews = { courseIndex, place, gems, at: Date.now() };
  return gems;
}
export const medalCount = (state) =>
  Object.values(state?.medals || {}).reduce((n, r) => n + [1, 2, 3].filter((p) => r[p]).length, 0);

// ---------- Hurdle Hop ----------
export const HOP = {
  ticketMs: 4 * 36e5,
  ticketHold: 3,
  carrots: 3,
  runsPerAlpaca: 3,
  whistles: { 1: 3, 2: 2, 3: 1 },
  whistleBoost: 3,
  // 8 Dec 2026: a loop of 5 stages, easy to hard; every finished run moves to the next stage,
  // after stage 5 it starts again at 1 (no harder loop).
  stages: 5,
  // George shows up when he beat you last run; pass him for 1-3 carrots.
  georgeCarrots: [1, 3],
};
export const hopStage = (state) => hopState(state).stage || 1;
// After a finished run: next stage (5 -> 1) and George's state. Returns carrots won from George (0 if none).
export function hopAfterRun(state, beatGeorge, rand = Math.random) {
  const hop = hopState(state);
  hop.stage = (hopStage(state) % HOP.stages) + 1;
  const g = (hop.george ||= { ahead: true, tapped: false });
  let carrots = 0;
  if (g.ahead && beatGeorge) {
    const [lo, hi] = HOP.georgeCarrots;
    carrots = lo + Math.floor(rand() * (hi - lo + 1));
    state.carrots[0] = (state.carrots[0] || 0) + carrots;
  }
  // every run he wins is a new appearance: his icon can be tapped once more
  if (!beatGeorge) g.tapped = false;
  g.ahead = !beatGeorge;
  return carrots;
}
export const hopGeorge = (state) => (hopState(state).george ||= { ahead: true, tapped: false });
export function hopState(state, now = Date.now()) {
  const hop = (state.hop ||= { tickets: HOP.ticketHold, at: now, runs: {}, whistles: 0, shoes: 0 });
  if (hop.tickets >= HOP.ticketHold) hop.at = now;
  else {
    const gained = Math.floor((now - hop.at) / HOP.ticketMs);
    if (gained > 0) {
      hop.tickets = Math.min(HOP.ticketHold, hop.tickets + gained);
      hop.at = hop.tickets >= HOP.ticketHold ? now : hop.at + gained * HOP.ticketMs;
    }
  }
  return hop;
}
export function hopRunsLeft(state, alpacaId, day = new Date().toDateString()) {
  const run = hopState(state).runs[alpacaId];
  return HOP.runsPerAlpaca - (run && run.day === day ? run.n : 0);
}
export function hopCanEnter(state, alpaca) {
  const hop = hopState(state);
  if (!alpaca || alpaca.retired) return "Pick a racing alpaca";
  if (hopRunsLeft(state, alpaca.id) <= 0) return `${alpaca.name} has run 3 times today`;
  if (hop.tickets <= 0) return "No Hop Tickets. A new one comes every 4 hours";
  if ((state.carrots?.[0] || 0) < HOP.carrots) return "You need 3 carrots to enter";
  return null;
}
export function hopEnter(state, alpaca, day = new Date().toDateString()) {
  const hop = hopState(state);
  if (hop.tickets >= HOP.ticketHold) hop.at = Date.now();
  hop.tickets--;
  state.carrots[0] -= HOP.carrots;
  const run = hop.runs[alpaca.id];
  hop.runs[alpaca.id] = run && run.day === day ? { day, n: run.n + 1 } : { day, n: 1 };
}
export function hopReward(state, place) {
  const hop = hopState(state);
  const whistles = HOP.whistles[place] || 0;
  hop.whistles += whistles;
  const shoe = place === 1 ? 1 : 0;
  hop.shoes += shoe;
  return { whistles, shoe };
}
// Spend one Golden Horseshoe: +5 cap on one stat (max 10 per stat).
export function useHorseshoe(state, alpaca, statIndex) {
  const hop = hopState(state);
  const shoes = (alpaca.shoes ||= {});
  if (hop.shoes <= 0 || (shoes[statIndex] || 0) >= HORSESHOE_MAX) return false;
  hop.shoes--;
  shoes[statIndex] = (shoes[statIndex] || 0) + 1;
  return true;
}
// A Coach Whistle makes the next training session give x3.
export function takeWhistle(state) {
  if (inFtue(state) || !(state.hop?.whistles > 0)) return 1;
  state.hop.whistles--;
  return HOP.whistleBoost;
}

// FTUE (7 Dec): the first Headline Cup race after Starry always lands in the top 3,
// so the demo ends with a medal in the Medal Book. Real odds after that.
export function firstMedalPlace(state, place) {
  return state?.original?.ftueGift && !state.original.hlMedal && medalCount(state) === 0 ? Math.min(place, 3) : place;
}
