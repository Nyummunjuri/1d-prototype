import { createOriginalPlayer } from "./original-player.js";
import { ir } from "../data/catalog.js";

// FTUE start (agreed 6 Dec 2026): Clover is a veteran who has already won
// Debut, Snow Peak and Meadow Mile. Only the Mud Run is left (Power 200, Guts 180).
// Prototype tonight: Guts already meets 180 and one Power session (+18) reaches 200,
// so the existing one-training lesson flow fits. Plan target: 2 Power + 1 Guts.
export function createFtuePlayer(now = Date.now()) {
  const state = createOriginalPlayer(now);
  const day = 864e5;
  const clover = ir("clover", "Clover", 2, [246, 192, 185, 180, 135], {
    sex: "f",
    wool: "cream",
    stars: 2,
    generation: 1,
    energy: 0.6,
    mood: 70,
    moodT: now,
    bond: 0,
    ftueWin: true,
    career: {
      next: 3,
      opens: 0,
      results: [
        { cup: 0, place: 1, at: now - 3 * day },
        { cup: 1, place: 1, at: now - 2 * day },
        { cup: 2, place: 1, at: now - day },
      ],
    },
  });
  state.herd = [clover];
  state.coins = 300;
  state.career.who = clover.id;
  // Farming is not part of the first 30 minutes; skip those lessons.
  state.original.lessons = { planted: true, harvested: true };
  state.original.ftue = true;
  return state;
}

export function createStarry(now = Date.now()) {
  return ir("starry", "Starry", 4, [138, 132, 128, 124, 120], {
    sex: "f",
    wool: "lilac",
    stars: 2,
    generation: 1,
    energy: 1,
    mood: 80,
    moodT: now,
    bond: 0,
    career: { next: 0, opens: 0, results: [] },
  });
}
