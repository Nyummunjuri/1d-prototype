import { motherOf, pairMate, statCap, takeWhistle } from "../data/balance-v2.js";
// These functions retain v1's costs, rounding, timestamps and one-time payout.
export function trainingGains(
  drill,
  multiplier = 1,
  statCount = 5,
  mainGain = 18,
  sideGain = 7,
) {
  return Array.from({ length: statCount }, (_, index) =>
    index === drill.main
      ? Math.round(mainGain * multiplier)
      : index === drill.side
        ? Math.round(sideGain * multiplier)
        : 0,
  );
}

export function startTraining(
  state,
  career,
  alpacaId,
  drillId,
  multiplier,
  now,
  duration,
  energyCost,
) {
  const energy = Math.round(career.energy * 100) - energyCost;
  career.energy = energy / 100;
  // v2: a Coach Whistle from the Hurdle Hop triples this session.
  const whistle = takeWhistle(state);
  state.training = {
    who: alpacaId,
    item: drillId,
    start: now,
    ms: duration,
    k: multiplier * whistle,
    whistle: whistle > 1,
  };
  // v2 slot 2: the other racer trains the same drill; with its mother as partner it gets +10%.
  const main = (state.herd || []).find((a) => a.id === alpacaId);
  const mainMom = motherOf(state, main);
  if (mainMom) Object.assign(state.training, { k: state.training.k * 1.1, mom: mainMom.id, momKid: alpacaId });
  const mate = pairMate(state, alpacaId);
  if (mate) {
    const mom = motherOf(state, mate);
    state.training.who2 = mate.id;
    state.training.k2 = multiplier * whistle * (mom ? 1.1 : 1);
    if (mom) Object.assign(state.training, { mom: mom.id, momKid: mate.id });
  }
  return energy;
}

export function completeTraining(
  state,
  alpaca,
  training,
  gains,
  displayedStats,
) {
  if (training.paid) return false;
  training.paid = true;
  training.before = displayedStats;
  // v2: training stops at the alpaca's cap (stars + Golden Horseshoes).
  gains.forEach((gain, index) => {
    const cap = Math.max(alpaca.st[index], statCap(alpaca, index));
    alpaca.st[index] = Math.min(cap, alpaca.st[index] + gain);
  });
  // v2 slot 2: the mate gets the same drill, scaled by its own multiplier.
  if (training.who2 && !training.paid2) {
    const mate = (state.herd || []).find((a) => a.id === training.who2);
    if (mate) {
      const r = (training.k2 || training.k || 1) / (training.k || 1);
      training.gains2 = gains.map((g) => Math.round(g * r));
      training.gains2.forEach((gain, index) => {
        const cap = Math.max(mate.st[index], statCap(mate, index));
        mate.st[index] = Math.min(cap, mate.st[index] + gain);
      });
    }
    training.paid2 = true;
  }
  state.missions.train++;
  return true;
}
