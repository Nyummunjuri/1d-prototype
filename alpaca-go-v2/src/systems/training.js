import { statCap, takeWhistle } from "../data/balance-v2.js";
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
  state.missions.train++;
  return true;
}
