// Prototype tuning only. No value here is a measured retention/revenue result.
export const BALANCE = Object.freeze({
  daySeconds: 90,
  // ---- 2.6 week rhythm: seven in-game days, Monday to Sunday.
  firstDaySeconds: 45,
  prepSeconds: 15,
  trays: 2, // 2.10: start with two trays; the Trays upgrade adds up to two more
  week: [
    { name: "Monday", short: "Mon", seconds: 60, patience: 24, concurrency: 1, event: null },
    { name: "Tuesday", short: "Tue", seconds: 75, patience: 22, concurrency: 2, event: null },
    { name: "Wednesday", short: "Wed", seconds: 75, patience: 24, concurrency: 2, event: "festival" },
    { name: "Thursday", short: "Thu", seconds: 90, patience: 20, concurrency: 2, event: null },
    { name: "Friday", short: "Fri", seconds: 90, patience: 19, concurrency: 3, event: "family" },
    { name: "Saturday", short: "Sat", seconds: 100, patience: 18, concurrency: 3, event: "rush" },
    { name: "Sunday", short: "Sun", seconds: 90, patience: 21, concurrency: 2, event: "night" },
  ],
  // One more simultaneous order every two in-game weeks.
  concurrencyWeeks: 2,
  events: {
    festival: { name: "Festival", symbol: "🎈", detail: "Big crowd · patience +30% · coins ×1.5", patience: 1.3, coins: 1.5 },
    family: { name: "Family day", symbol: "👨‍👩‍👧", detail: "Families everywhere · tips ×2 · orders come faster", tip: 2, spawn: 0.5 },
    rush: { name: "Weekend rush", symbol: "⚡", detail: "Busiest day of the week", patience: 1, coins: 1 },
    night: { name: "Night zoo", symbol: "🏮", detail: "Lantern night · shows pay ×2 · giant chest", show: 2 },
  },
  // New dishes arrive one per day in the first week.
  menuDay: { chicken: 2, "smoothie-apple": 2, "smoothie-orange": 3, smoothie: 3, corn: 4, carrot: 5 }, // 2.10.3: banana smoothie from Mon, apple Tue, orange + mixed Wed
  diets: [
    ["steak", "chicken"],
    ["hay"],
    ["leaves", "smoothie-banana", "smoothie-apple", "smoothie-orange", "smoothie", "carrot"],
    ["vegetables", "smoothie"],
    ["salad"],
    ["fish", "chicken", "smoothie", "corn"],
  ],
  burn: { default: 7, chicken: 4.5, corn: 5 },
  // 2.9 · week-one verbs
  flipSeconds: 4.5, // corn waits this long for a flip before it burns
  chopTaps: 5, // taps on the board to chop carrots
  // 2.10.3 · every prep-board dish is tapped by hand (the Prep board upgrade takes one tap off per level, min 2)
  prepTaps: { leaves: 4, fillet: 4, vegetables: 5, salad: 5, carrot: 5 },
  // 2.10.3 · blender: tap fruit in, a needle sweeps the gauge, tap the blender inside the zone (miss = keep trying)
  fruits: { banana: 1, apple: 2, orange: 3 }, // day each fruit joins the shelf
  blendSweep: 0.9, // gauge widths per second
  blendZones: { "smoothie-banana": [0.12, 0.32], "smoothie-apple": [0.42, 0.6], "smoothie-orange": [0.68, 0.86], smoothie: [0.46, 0.58] },
  combo: { day: 6, chance: 0.45, patience: 1.6 }, // Saturday: two dishes in one order
  cookies: { day: 7, perDay: 3, coins: 10 }, // Sunday: a treat makes an idle animal show off
  travelSeconds: 0.6,
  burnSeconds: 7,
  spawnDelay: 0.22,
  cook: {
    steak: 1.7,
    chicken: 2.4,
    smoothie: 1.8,
    "smoothie-banana": 1.8,
    "smoothie-apple": 1.8,
    "smoothie-orange": 1.8,
    fillet: 1.3,
    fish: 1.9,
    leaves: 1.25,
    vegetables: 1.55,
    salad: 1.8,
    hay: 0,
    corn: 2.6,
    carrot: 1,
  },
  foodPrices: {
    steak: 12,
    chicken: 13,
    smoothie: 14, // mixed fruit: three fruits
    "smoothie-banana": 9,
    "smoothie-apple": 10,
    "smoothie-orange": 10,
    fish: 14,
    fillet: 0,
    leaves: 8,
    vegetables: 10,
    salad: 11,
    hay: 6,
    corn: 14,
    carrot: 12,
  },
  patience: [24, 21, 18, 20],
  concurrency: [1, 2, 3, 2],
  concurrencyEvery: 12,
  showThreshold: 0.65,
  happyThreshold: 0.3,
  tip: 3,
  festival: { every: 5, patience: 1.3, coins: 1.5 },
  upgradeGrowth: 1.35,
  upgradeBase: { trays: 60, grill: 90, tram: 70, prep: 80, timer: 140, launcher: 180 },
  upgradeLevels: { trays: 2, grill: 3, tram: 3, prep: 3, timer: 1, launcher: 1 },
  cookUpgradeFactor: 0.75,
  tramUpgradeFactor: 0.72,
  // Long-term habitat purchases: capybara, hyrax, then zebra by default; any order allowed.
  animalPrices: [0, 19000, 0, 1000, 5600, 0],
  populationBase: 0, // 2.10.1: +1 animal costs 80, 160, 240… (was 80, 115, 150)
  populationStep: 80,
  polar: { species: 6, stars: 60, coins: 500 },
  // 2.8.8 · Zoo Level: one long-term level that gates features and zones
  zooLevel: {
    xp: { served: 1, happy: 1, shows: 2, star: 3, goal: 5 },
    // XP to go from level n to n + 1
    need: (lv) => Math.round(25 + 20 * Math.pow(lv - 1, 1.3)),
    // 2.12: the cotton candy cart and the School trip open from day 1–2; Lv 3 opens the souvenir shop
    unlock: { souvenir: 3, boosts: 4, michelin: 5, race: 8, polar: 10, desert: 15, aquarium: 20, bird: 25 },
    unlockInfo: {
      souvenir: ["gift", "Souvenir shop"],
      boosts: ["bolt", "Boosts"],
      michelin: ["rat", "Michelin Chef"],
      race: ["race", "Zoo Race"],
      polar: ["snow", "Polar zone"],
      desert: ["lock", "Desert (soon)"],
      aquarium: ["lock", "Aquarium (soon)"],
      bird: ["lock", "Bird zone (soon)"],
    },
    // every level pays out; every 5th level adds a chest
    reward: (lv) => ({
      ...(lv % 2 ? { coins: 40 + lv * 20 } : { gems: 2 + Math.floor(lv / 4) }),
      ...(lv % 5 === 0 ? { chest: lv >= 15 ? "giant" : lv >= 10 ? "gold" : "silver" } : {}),
    }),
  },
  gemsStart: 10,
  questReward: { coins: 40, gems: 2 },
  weeklyGoals: [30, 60],
  weeklyGems: 20,
  dailyQuests: [
    { id: "shows", name: "Put on 3 animal shows", target: 3 },
    { id: "served", name: "Serve 10 meals", target: 10 },
    { id: "poop", name: "Clean up 15 piles", target: 15 },
    { id: "fish", name: "Serve 5 fish skewers", target: 5 },
    {
      id: "happyDay",
      name: "Finish with 2+ stars in every habitat",
      target: 1,
    },
  ],
  // 2.12 · poop robot: cleans every pile on its own (replaces the Golden broom boost).
  // The first chest gives a 15-minute trial (real time); the shop sells more days.
  robot: { trialMinutes: 15, cleanSeconds: 2, gemPrice: 25, gemDays: 1, pack: { id: "robot7", price: "$1.99", days: 7 } },
  boostEffects: { snack: 2, broom: 0.5, bell: 1.25, turbo: 0.7 },
  care: {
    water: false, // 2.12: water care is off (too busy for the first days); levels stay full
    pondSeconds: 1.1,
    refillSeconds: 0.65,
    waterPerMeal: 0.12,
    pondPerMeal: 0.06,
    raccoonPondPerMeal: 0.13,
    pondDrain: 0.001,
    poopPondDrain: 0.0015,
    waterDrain: 0.0015,
    pondMoodThreshold: 0.25,
    waterMoodThreshold: 0.1,
    poopStart: 27,
    firstDayPoop: 16, // 2.12: day 1 gets its first pile early, so the clean-up lesson lands before the fever
    firstDayVisitorLoss: 3, // 2.12: on day 1 the crowd leaves fast while poop lies there, so the player sees why
    poopStagger: 4,
    poopInterval: 38,
    maxPiles: 5,
    visitorLoss: 0.025,
    visitorRecovery: 0.1,
  },
  economy: {
    attendanceFloor: 0.4,
    attendanceVariable: 0.6,
    populationBonus: 0.12,
  },
  deliverySeconds: 0.22,
  feedingTimes: [
    { eat: 0.95, wash: 0, approach: 0 },
    { eat: 1, wash: 0, approach: 0 },
    { eat: 1.15, wash: 0, approach: 0.6 },
    { eat: 1.2, wash: 0, approach: 0 },
    { eat: 0.9, wash: 0, approach: 0 },
    { eat: 3.3, wash: 1.1, approach: 0.65 },
  ],
  chests: {
    wood: { minutes: 15, coins: 45, gems: 1, parts: 1 },
    silver: { minutes: 60, coins: 110, gems: 2, parts: 2 },
    gold: { minutes: 180, coins: 240, gems: 4, parts: 3 },
    giant: { minutes: 480, coins: 500, gems: 8, parts: 6 },
  },
  chestSlots: 4,
  gemMinutes: 10,
  adMinutes: 30,
  // 2.8.6: the very first chest unlocks in a few seconds; chest ads have their own daily quota
  tutorialChestSeconds: 7,
  tutorialChestCoins: 100, // 2.12: the first chest pays for the cotton candy cart (and brings the robot trial)
  chestAdsPerDay: 3,
  adsDaily: 5,
  adSeconds: 3,
  facilities: {
    cotton: {
      name: "Cotton candy cart",
      stars: 0, // 2.12: taught at the end of day 1 (was 15 stars, 200 coins)
      cost: 100,
      firstMinutes: 0, // the first cart opens at once
      minutes: 10,
      max: 3,
      offline: 30,
      income: 2,
    },
    souvenir: {
      name: "Souvenir shop",
      stars: 35,
      cost: 450,
      minutes: 30,
      max: 3,
      offline: 60,
      income: 3,
    },
  },
  facilityGrowth: 1.8,
  offlineHours: 4,
  facilityVisit: [8, 12],
  boosts: {
    snack: {
      name: "Show snack",
      symbol: "🍪",
      detail: "Show rewards ×2",
      price: 15,
    },
    bell: {
      name: "Patience bell",
      symbol: "🔔",
      detail: "Patience +25%",
      price: 15,
    },
    turbo: {
      name: "Turbo grill",
      symbol: "🔥",
      detail: "Cooking 30% faster",
      price: 15,
    },
  },
  accessories: [
    { id: "crown", species: 0, name: "Lion crown", symbol: "👑", price: 25 },
    {
      id: "raccoon-scarf",
      species: 5,
      name: "Raccoon scarf",
      symbol: "🧣",
      price: 20,
    },
    {
      id: "giraffe-scarf",
      species: 2,
      name: "Giraffe scarf",
      symbol: "🧣",
      price: 20,
    },
    { id: "yuzu", species: 3, name: "Yuzu hat", symbol: "🍊", price: 25 },
    { id: "bow", species: 1, name: "Zebra bow", symbol: "🎀", price: 20 },
    {
      id: "glasses",
      species: 4,
      name: "Hyrax glasses",
      symbol: "👓",
      price: 20,
    },
  ],
  accessoryParts: 6,
  packs: [
    { id: "gems30", gems: 30, price: "$2.99" },
    { id: "gems50", gems: 50, price: "$4.99" },
    { id: "gems110", gems: 110, price: "$9.99" },
    { id: "gems260", gems: 260, price: "$19.99" },
    { id: "gems550", gems: 550, price: "$39.99" },
  ],
  starter: { price: "$0.99", coins: 500, gems: 30 },
  removeAdsPrice: "$11.99",
  league: {
    unlockDay: 5,
    tiers: ["Bronze", "Silver", "Gold"],
    promote: 3,
    demote: 16,
    rewards: [20, 12, 6],
    botMin: 18,
    botMax: 100,
  },
  // ---- 2.7 · LiveOps: timed events stack on top of normal days ----
  live: {
    ads: { perDay: 5, perRound: 1, seconds: 60, offerAt: 10 },
    foodBox: { gems: 12, dishes: 3, pack: { id: "boxes5", count: 5, price: "$1.99" } }, // 2.10: one box serves 3 dishes
    michelin: {
      unlockDay: 4,
      minutes: 30,
      cooldownHours: 4,
      dishes: [1, 3, 7, 22, 26],
      rewards: [
        { coins: 150 },
        { gems: 5, foodBox: 1 },
        { coins: 400, foodBox: 1 },
        { gems: 15, foodBox: 2 },
        { costume: "chef", gems: 30 },
      ],
      dishPaws: 5,
      levelPaws: 10,
    },
    school: {
      unlockDay: 2, // 2.12: the lollipop event arrives with day 2
      hours: 24,
      restDays: 3,
      perFeed: 1,
      maxPile: 10,
      tiers: [
        { need: 8, reward: { stars: 2, coins: 100 } },
        { need: 20, reward: { stars: 3, foodBox: 1 } },
        { need: 35, reward: { stars: 4, gems: 10 } },
        { need: 55, reward: { stars: 6, coins: 500 } },
        { need: 80, reward: { stars: 8, costumeBox: 1 } },
        { need: 110, reward: { stars: 12, gems: 40, foodBox: 3 } },
      ],
      pack: { id: "candy2", price: "$2.99" },
    },
    race: {
      unlockDay: 5,
      days: 3,
      restHours: 12,
      targets: [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 80, 100],
      factors: [1.3, 1.12, 0.9, 0.78, 0.66],
      perOrder: 2.2,
      paws: { hay: 1, leaves: 1, vegetables: 1, salad: 2, steak: 2, fish: 3, chicken: 3, smoothie: 4, "smoothie-banana": 2, "smoothie-apple": 2, "smoothie-orange": 2 },
      showBonus: 1,
      // place 1, 2, 3 for each round; the last round is the big one
      rewards: (round) =>
        round === 13
          ? [
              { gems: 100, costumeBox: 2, foodBox: 3 },
              { gems: 60, costumeBox: 1, foodBox: 2 },
              { gems: 35, costumeBox: 1 },
            ]
          : [
              { gems: 5 + round, coins: 60 + round * 15 },
              { gems: 3 + Math.floor(round / 2), coins: 40 + round * 10 },
              { gems: 2 + Math.floor(round / 3) },
            ],
    },
    goals: {
      days: 7,
      track: [
        { need: 50, reward: { foodBox: 1, coins: 60 } }, // 2.10: any two day-1 goals reach it (each is worth 25+)
        { need: 250, reward: { costumeBox: 1 } },
        { need: 450, reward: { gems: 30 } },
        { need: 700, reward: { chest: "gold" } },
        { need: 1000, reward: { chest: "giant", costumeBox: 1 } },
      ],
      // Preserve in-progress events from 2.7; new events use the play-focused set below.
      legacyTasks: [
        [["login", 1, 20, { coins: 50 }], ["served", 15, 30, { coins: 80 }], ["shows", 3, 25, { gems: 2 }], ["poop", 10, 20, { coins: 60 }], ["stars", 5, 30, { foodBox: 1 }]],
        [["login", 2, 20, { coins: 60 }], ["served", 40, 35, { coins: 120 }], ["chests", 1, 25, { gems: 3 }], ["shows", 8, 30, { boost: "snack" }], ["poop", 25, 25, { coins: 80 }]],
        [["login", 3, 20, { coins: 80 }], ["served", 70, 35, { coins: 150 }], ["stars", 20, 35, { gems: 5 }], ["paws", 120, 35, { foodBox: 1 }], ["poop", 30, 25, { coins: 100 }]],
        [["login", 4, 20, { coins: 80 }], ["served", 100, 40, { coins: 180 }], ["shows", 20, 35, { boost: "turbo" }], ["chests", 3, 35, { gems: 5 }], ["gems", 30, 40, { foodBox: 1 }]],
        [["login", 5, 25, { coins: 100 }], ["served", 140, 40, { coins: 220 }], ["stars", 45, 40, { gems: 8 }], ["paws", 400, 45, { foodBox: 2 }], ["poop", 80, 35, { coins: 150 }]],
        [["login", 6, 25, { coins: 120 }], ["served", 180, 45, { coins: 260 }], ["shows", 40, 45, { boost: "bell" }], ["chests", 5, 40, { gems: 10 }], ["poop", 60, 35, { coins: 180 }]],
        [["login", 7, 30, { gems: 10 }], ["served", 230, 50, { coins: 320 }], ["stars", 80, 50, { gems: 15 }], ["paws", 800, 60, { foodBox: 3 }], ["gems", 80, 50, { costumeBox: 1 }]],
      ],
      // Prototype targets, cumulative over this event. Rewards/XP match the old set.
      tasks: [
        [["login", 1, 25, { coins: 20 }], ["served", 8, 30, { coins: 30 }], ["shows", 3, 25, { gems: 2 }], ["cooked", 15, 25, { coins: 30 }], ["coins", 500, 30, { foodBox: 1 }]],
        [["login", 2, 20, { coins: 60 }], ["served", 40, 35, { coins: 120 }], ["fish", 10, 25, { gems: 3 }], ["shows", 8, 30, { boost: "snack" }], ["poop", 25, 25, { coins: 80 }]],
        [["login", 3, 20, { coins: 80 }], ["served", 70, 35, { coins: 150 }], ["stars", 20, 35, { gems: 5 }], ["candy", 20, 35, { foodBox: 1 }], ["poop", 30, 25, { coins: 100 }]],
        [["login", 4, 20, { coins: 80 }], ["served", 100, 40, { coins: 180 }], ["shows", 20, 35, { boost: "turbo" }], ["cooked", 100, 35, { gems: 5 }], ["coins", 3000, 40, { foodBox: 1 }]],
        [["login", 5, 25, { coins: 100 }], ["served", 140, 40, { coins: 220 }], ["stars", 45, 40, { gems: 8 }], ["candy", 60, 45, { foodBox: 2 }], ["poop", 80, 35, { coins: 150 }]],
        [["login", 6, 25, { coins: 120 }], ["served", 180, 45, { coins: 260 }], ["shows", 40, 45, { boost: "bell" }], ["fish", 60, 40, { gems: 10 }], ["poop", 60, 35, { coins: 180 }]],
        [["login", 7, 30, { gems: 10 }], ["served", 230, 50, { coins: 320 }], ["stars", 80, 50, { gems: 15 }], ["candy", 100, 60, { foodBox: 3 }], ["coins", 7000, 50, { costumeBox: 1 }]],
      ],
    },
    costumes: {
      boxGems: 30,
      // copies needed to reach level 2 and 3 (MAX: unlocks the spin trick)
      levels: [0, 2, 4],
      items: [
        { id: "party", name: "Party hat", art: "party", odds: 22 },
        { id: "flower", name: "Flower crown", art: "flower", odds: 22 },
        { id: "bow", name: "Big bow", art: "bow", odds: 20 },
        { id: "glasses", name: "Round glasses", art: "glasses", odds: 16 },
        { id: "yuzu", name: "Yuzu hat", art: "yuzu", odds: 13 },
        { id: "crown", name: "Royal crown", art: "crown", odds: 7 },
        { id: "chef", name: "Chef hat", art: "chef", odds: 0 },
      ],
    },
  },
  simulation: {
    days: 90,
    success: 0.8,
    managementSeconds: 60,
    secondsPerDay: 150,
    actionSeconds: 1.25,
    seed: 78431,
  },
});
export const upgradePrices = Object.fromEntries(
  Object.entries(BALANCE.upgradeBase).map(([k, base]) => [
    k,
    Array.from({ length: BALANCE.upgradeLevels[k] }, (_, i) =>
      Math.round(base * BALANCE.upgradeGrowth ** i),
    ),
  ]),
);
export const weekday = (day) => (day - 1) % 7;
export const weekNumber = (day) => Math.floor((day - 1) / 7) + 1;
export const dayInfo = (day) => BALANCE.week[weekday(day)];
export const dayEvent = (day) => dayInfo(day).event;
export const isFestival = (day) => dayEvent(day) === "festival";
export const dayLength = (day) =>
  day === 1 ? BALANCE.firstDaySeconds : dayInfo(day).seconds;
export const prepLength = (day) => (day === 1 ? 0 : BALANCE.prepSeconds);
export const dayLabel = (day) => dayInfo(day).name + " · Week " + weekNumber(day);
