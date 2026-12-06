// D3 experiment values, not measured retention or a guarantee of 180 minutes.
export const D3_BUILD = "d3-journey-13";
export const FTUE_STEPS = [
  "meet",
  "feed",
  "pet",
  "train",
  "race",
  "plant",
  "harvest",
  "choose",
  "done",
];
export const D3_BALANCE = {
  introTrainingMs: 8000,
  trainingMs: 25000,
  earlyTrainingMs: 25000,
  trainingEnergy: 20,
  initialCoins: 120,
  initialCarrots: 6,
  initialCapacity: 40,
  activeWoolMs: 600000,
  retiredWoolMs: 21600000,
  woolYield: 4,
  orderWool: 3,
  orderCoins: 180,
  childBase: 90,
  seedCosts: [0, 30, 150, 600],
};
export const UPGRADES = [
  {
    id: "beds",
    name: "More growing beds",
    icon: "item-seeds",
    cost: 900,
    detail: "3 → 6 beds. Grow two foods at once.",
  },
  {
    id: "pantry",
    name: "Bigger pantry",
    icon: "carrot-1",
    cost: 600,
    detail: "40 → 80 carrots. Keep food for your next plan.",
  },
  {
    id: "ring",
    name: "Training equipment",
    icon: "train-power",
    cost: 1600,
    detail: "+10% training gains for every generation.",
  },
];
const families = [
  [
    "sprint",
    "Quick off the line",
    "Grass",
    1200,
    "Front",
    [0, 2],
    "Speed + Power; an early lead",
  ],
  [
    "distance",
    "The long way home",
    "Grass",
    2200,
    "Pace",
    [1, 3],
    "Stamina + Guts; sustain the run",
  ],
  [
    "snow",
    "Snowbound",
    "Snow",
    1400,
    "Front",
    [0, 2],
    "Speed + Power; prepare for snow",
  ],
  [
    "mud",
    "Muddy boots",
    "Mud",
    1800,
    "Pace",
    [2, 3],
    "Power + Guts; push through mud",
  ],
  [
    "finish",
    "One last burst",
    "Grass",
    2000,
    "Late",
    [1, 0],
    "Stamina + Speed; finish from behind",
  ],
  [
    "corners",
    "Around the bend",
    "Snow",
    1600,
    "Pace",
    [4, 2],
    "Wit + Power; a different training plan",
  ],
];
export const TRIALS = [0, 1, 2].flatMap((tier) =>
  families.map(([id, name, ground, m, style, stats, detail], family) => ({
    id: `${id}-${tier + 1}`,
    family,
    tier: tier + 1,
    title: `${name} · ${tier + 1}`,
    ground,
    m: m + tier * 100,
    style,
    detail,
    need: stats.map((stat, index) => [
      stat,
      165 + tier * 70 + (index ? -15 : 0),
    ]),
    prize: [350 + tier * 250, 200 + tier * 150, 120 + tier * 100],
  })),
);
export const careerWins = (state) =>
  state.herd.reduce((n, a) => n + (a.career?.next || 0), 0);
export function progression(state) {
  const wins = careerWins(state),
    generations = Math.max(...state.herd.map((a) => a.generation || 1));
  const clears = Object.keys(state.d3.trials).length;
  return {
    farm: wins >= 1,
    wool: wins >= 2,
    upgrades: wins >= 2,
    trials: wins >= 2,
    drills: wins < 1 ? 1 : wins < 2 ? 2 : 5,
    trialTier:
      generations >= 3 && clears >= 9
        ? 3
        : generations >= 2 && clears >= 3
          ? 2
          : 1,
    beds: state.d3.upgrades.beds ? 6 : 3,
    activeStalls: wins >= 8 ? 3 : 2,
    wins,
    generations,
    clears,
  };
}
export const bangkokDay = (now) =>
  new Date(now + 7 * 3600000).toISOString().slice(0, 10);
export const spotlightTrial = (now) =>
  TRIALS[Math.floor((now + 7 * 3600000) / 86400000) % 6];
