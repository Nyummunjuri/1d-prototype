import { createInitialState } from "./initial-state.js";
import { ir } from "../data/catalog.js";

// Only the starting inventory/herd and lesson checkpoints are new. The native
// screens retain the original costs, rank rules, calendar and action timings.
export function createOriginalPlayer(now = Date.now()) {
  const state = createInitialState();
  const clover = ir("clover", "Clover", 2, [132, 130, 112, 106, 100], {
    sex: "f",
    wool: "cream",
    stars: 1,
    generation: 1,
    energy: 0.6,
    mood: 70,
    moodT: now,
    bond: 0,
    career: { next: 0, opens: 0, results: [] },
  });
  return Object.assign(state, {
    coins: 120,
    gems: 0,
    herd: [clover],
    wool: { cream: 0, cocoa: 0, lilac: 0 },
    carrots: [6, 0, 0, 0],
    careerSeeded: true,
    plots: {},
    career: {
      who: clover.id,
      turns: 0,
      energy: 0.6,
      mood: 70,
      sp: 0,
      lvl: [1, 1, 1, 1, 1],
      done: 0,
      raced: false,
    },
    original: {
      started: false,
      createdAt: now,
      lastNow: now,
      lessons: {},
      hints: true,
    },
  });
}
