// v1 training configuration. Change values here in an explicitly scoped balance task.
export const TRAINING_DURATION_MS = 108000;
// Original-mode prototype pacing, approved for playtesting; demo retains v1.
export const ORIGINAL_FIRST_TRAINING_MS = 15000;
export const ORIGINAL_REPEAT_TRAINING_MS = 30000;
import { inFtue } from "./balance-v2.js";
// v2: the FTUE keeps the fast timers; after Rosa gives Starry it is 108 s.
export function trainingDurationMs(state) {
  return inFtue(state)
    ? state.missions.train > 0
      ? ORIGINAL_REPEAT_TRAINING_MS
      : ORIGINAL_FIRST_TRAINING_MS
    : TRAINING_DURATION_MS;
}
export const TRAINING_ENERGY_COST = 20;
export const TRAINING_SKIP_GEMS = 5;
export const TRAINING_MAIN_GAIN = 18;
export const TRAINING_SIDE_GAIN = 7;
export const TRAINING_DRILLS = [
  {
    id: "speed",
    drill: "Ring sprints",
    main: 0,
    side: 2,
    pace: 2.3,
    gait: 1.2,
    dust: 1,
  },
  {
    id: "stamina",
    drill: "Long laps",
    main: 1,
    side: 3,
    pace: 1.55,
    gait: 0.8,
    dust: 0.6,
  },
  {
    id: "power",
    drill: "Sack haul",
    main: 2,
    side: 1,
    pace: 0.85,
    gait: 0.42,
    dust: 0.75,
    sack: 1.25,
  },
  {
    id: "guts",
    drill: "Hurdle run",
    main: 3,
    side: 0,
    pace: 1.9,
    gait: 1,
    dust: 0.8,
    hops: 4,
  },
  {
    id: "wit",
    drill: "Cone weave",
    main: 4,
    side: 0,
    pace: 1.3,
    gait: 0.72,
    dust: 0.5,
    weave: 0.34,
  },
];
