/** ราคา การปลดล็อกและค่าทดลอง economy
 * Extracted from baseline/index.html:1325-1340.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.config, {
    SEQ: { enumerable: true, get: () => SEQ },
    PRICE: { enumerable: true, get: () => PRICE },
    VEG: { enumerable: true, get: () => VEG },
    unlockedVeg: { enumerable: true, get: () => unlockedVeg },
    vegAt: { enumerable: true, get: () => vegAt },
    RARE: { enumerable: true, get: () => RARE },
    DROP: { enumerable: true, get: () => DROP },
    WELL_X: { enumerable: true, get: () => WELL_X },
    EXPANSIONS: { enumerable: true, get: () => EXPANSIONS },
    STALLS: { enumerable: true, get: () => STALLS },
    ENERGY_START: { enumerable: true, get: () => ENERGY_START },
    LV_ENERGY: { enumerable: true, get: () => LV_ENERGY },
    ENERGY_MAX: { enumerable: true, get: () => ENERGY_MAX },
    ENERGY_REGEN_MS: { enumerable: true, get: () => ENERGY_REGEN_MS },
    xpNeed: { enumerable: true, get: () => xpNeed },
    WHEEL_MS: { enumerable: true, get: () => WHEEL_MS },
    DAY: { enumerable: true, get: () => DAY },
  });
  // ================= META v4: market home, real stock, grandma requests, seed swaps, upgrades, quests & pass =================
  const SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const PRICE = {
    carrot: 4,
    lettuce: 4,
    tomato: 6,
    marigold: 5,
    barrel: 8,
    potato: 10,
    cucumber: 12,
    radish: 10,
    chamomile: 10,
    sage: 12,
    corn: 6,
    eggplant: 8,
    cauliflower: 7,
    sunflower: 9,
    blueberry: 11,
    watermelon: 14,
  };
  // new vegetables unlock with player level and then show up in plots in place of a plant with the same soil, size and rule
  const VEG = [
    ["corn", 2],
    ["eggplant", 3],
    ["cauliflower", 4],
    ["sunflower", 5],
    ["blueberry", 6],
    ["watermelon", 7],
  ];
  const unlockedVeg = () => VEG.filter(([k, l]) => game.save.S.lvl >= l).map((a) => a[0]),
    vegAt = (l) => (VEG.find((a) => a[1] === l) || [])[0];
  const RARE = ["radish", "chamomile", "sage"];
  const DROP = {
    carrot: ["radish", 0.12],
    lettuce: ["chamomile", 0.12],
    tomato: ["sage", 0.1],
  };
  // builds, in order: A grandma's stall (repair) → the well (energy) → B → C mixed veg → D grandma's second branch (salad), left of A
  const WELL_X = 330;
  const EXPANSIONS = [
    {
      id: "gstall",
      cost: 3,
      at: [200, 382],
    },
    {
      id: "well",
      cost: 6,
      at: [WELL_X, 360],
    },
    {
      id: "stallA",
      cost: 10,
      at: [460, 382],
    },
    {
      id: "stallB",
      cost: 13,
      at: [590, 382],
    },
    {
      id: "gstall2",
      cost: 16,
      at: [80, 382],
    },
  ];
  // one = a single vegetable on its sign (picked, changeable, upgradable) · mix = leftovers, no sign veg, no upgrade · salad = grandma turns 3 leftover veg into a salad
  const STALLS = [
    {
      x: 80,
      y: 430,
      c: "red",
      type: "salad",
      exp: "gstall2",
    },
    {
      x: 200,
      y: 430,
      c: "red",
      type: "one",
      exp: "gstall",
    },
    {
      x: 460,
      y: 430,
      c: "green",
      type: "one",
      exp: "stallA",
    },
    {
      x: 590,
      y: 430,
      c: "blue",
      type: "mix",
      exp: "stallB",
    },
  ];
  // energy: a honeymoon first — watering is free until the mixed stall (C) is built, while energy keeps piling up;
  // from then on watering costs 10 and the bank lasts an average player about 6-7 more plots (simulated)
  const ENERGY_START = 40,
    LV_ENERGY = 5,
    ENERGY_MAX = 100,
    ENERGY_REGEN_MS = 180000,
    xpNeed = (l) => (l === 1 ? 5 : l === 2 ? 9 : l === 3 ? 20 : 25 + 5 * (l - 4)),
    WHEEL_MS = 30 * 6e4,
    DAY = 864e5;
}
