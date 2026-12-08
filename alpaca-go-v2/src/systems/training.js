import { settleTrainingProgress } from "./live-rewards.js";
import { scoutAction } from "./scout-goals.js";
import { motherOf, pairMate, statCap, takeWhistle } from "../data/balance-v2.js";
export const motherTrainingMultiplier = (state, alpaca) => motherOf(state, alpaca) ? 1.1 : 1;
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
  use = null,
) {
  settleTrainingProgress(state,now);
  scoutAction(state, 'trains');
  const energy = Math.round(career.energy * 100) - energyCost;
  career.energy = energy / 100;
  // v2: a Coach Whistle from the Hurdle Hop triples a session.
  // 8 Dec 2026: the player turns it on per slot on the Training Ring (use = { main, mate });
  // without `use` (old callers) one whistle covers both, as before.
  const whistle = !use || use.main ? takeWhistle(state) : 1;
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
  if (mainMom) Object.assign(state.training, { k: state.training.k * motherTrainingMultiplier(state, main), mom: mainMom.id, momKid: alpacaId });
  const mate = pairMate(state, alpacaId);
  if (mate) {
    const mom = motherOf(state, mate);
    state.training.who2 = mate.id;
    const whistle2 = !use ? whistle : use.mate ? takeWhistle(state) : 1;
    state.training.k2 = multiplier * whistle2 * motherTrainingMultiplier(state, mate);
    if (whistle2 > 1) state.training.whistle = true;
    if (mom) Object.assign(state.training, { mom: mom.id, momKid: mate.id });
  }
  const third = (state.trainSlots||1)>=3 && (state.herd||[]).find(a=>!a.retired&&a.career&&a.id!==alpacaId&&a.id!==mate?.id);
  if(third){state.training.who3=third.id;state.training.k3=multiplier*motherTrainingMultiplier(state,third);}
  return energy;
}

export function completeTraining(
  state,
  alpaca,
  training,
  gains,
  displayedStats,
) {
  settleTrainingProgress(state);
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
  if(training.who3&&!training.paid3){const third=state.herd.find(a=>a.id===training.who3);if(third){training.gains3=gains.map(g=>Math.round(g*training.k3/training.k));training.gains3.forEach((g,j)=>third.st[j]=Math.min(Math.max(third.st[j],statCap(third,j)),third.st[j]+g));}training.paid3=true;}
  state.missions.train++;
  return true;
}
