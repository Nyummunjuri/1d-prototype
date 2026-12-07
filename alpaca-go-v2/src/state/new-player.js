import { createInitialState } from "./initial-state.js";
import { ir } from "../data/catalog.js";
import { D3_BALANCE, D3_BUILD } from "../data/progression.js";

export function createNewPlayer(now = Date.now()) {
  const state = createInitialState();
  Object.assign(state, {
    coins: D3_BALANCE.initialCoins,
    gems: 0,
    ranchLvl: 1,
    wool: { cream: 0, cocoa: 0, lilac: 0 },
    carrots: [D3_BALANCE.initialCarrots, 0, 0, 0],
    cap: D3_BALANCE.initialCapacity,
    herd: [
      ir("clover", "Clover", 2, [132, 130, 112, 106, 100], {
        sex: "f",
        wool: "cream",
        stars: 1,
        generation: 1,
        energy: 0.6,
        mood: 75,
        bond: 0,
        moodT: now,
        career: { next: 0, opens: 0, results: [], continuous: true },
      }),
    ],
    career: {
      who: "clover",
      energy: 0.6,
      mood: 75,
      sp: 0,
      lvl: [1, 1, 1, 1, 1],
      done: 0,
      turns: 0,
    },
    careerSeeded: true,
    d3: {
      build: D3_BUILD,
      playerId:
        globalThis.crypto?.randomUUID?.() ||
        `player-${now}-${Math.random().toString(36).slice(2)}`,
      createdAt: now,
      started: false,
      entered: false,
      lastNow: now,
      lastSeen: now,
      ftue: "meet",
      selected: "clover",
      upgrades: {},
      trials: {},
      daily: {},
      care: {},
      crop: 0,
      target: "career",
      sequence: 0,
      pendingRace: null,
      lastResult: null,
      events: [],
      activeMs: 0,
    },
  });
  return state;
}
