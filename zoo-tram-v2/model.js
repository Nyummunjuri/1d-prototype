import {
  BALANCE as B,
  upgradePrices,
  dayInfo,
  dayEvent,
  dayLength,
  prepLength,
  weekNumber,
  weekday,
} from "./balance.js";
import {
  DELIVERY_SECONDS,
  FEEDING,
  eatEnd,
  showLead,
  mealApproach,
} from "./feeding.js";
export const TRICK_SECONDS = 0.75;
const LIVE = B.live;
export const SPECIES_ORDER = [0, 5, 2, 3, 4, 1];
export const SPECIES = [
  {
    id: "lion",
    name: "Lion",
    emoji: "🦁",
    food: "steak",
    width: 5.2,
    capacity: 3,
    cost: 0,
    habitat: "Sand · resting rocks",
  },
  {
    id: "zebra",
    name: "Zebra",
    emoji: "🦓",
    food: "hay",
    width: 6.4,
    capacity: 5,
    cost: 80,
    habitat: "Grassland · waterhole",
  },
  {
    id: "giraffe",
    name: "Giraffe",
    emoji: "🦒",
    food: "leaves",
    width: 7.4,
    capacity: 2,
    cost: 0,
    habitat: "Tall trees · open space",
  },
  {
    id: "capybara",
    name: "Capybara",
    emoji: "🦫",
    food: "vegetables",
    width: 5.8,
    capacity: 4,
    cost: 110,
    habitat: "Pond · grassy banks",
  },
  {
    id: "hyrax",
    name: "Hyrax",
    emoji: "🐾",
    food: "salad",
    width: 4.6,
    capacity: 6,
    cost: 90,
    habitat: "Rock piles · shelters",
  },
  {
    id: "raccoon",
    name: "Raccoon",
    emoji: "🦝",
    food: "fish",
    width: 6.0,
    capacity: 7,
    cost: 130,
    habitat: "Forest · stream · logs",
  },
];
SPECIES.forEach((s, i) => {
  s.cost = B.animalPrices[i];
  s.diet = B.diets[i];
});
// Each machine on the counter and the timer field that tracks its progress.
export const STATIONS = { grill: "cook", binder: "bind", blender: "blend" };
const PLATE = /^plate-(\d+)$/;
export const FOODS = {
  steak: {
    name: "Grilled steak",
    raw: "raw",
    station: "grill",
    seconds: 1.7,
    price: 12,
    method: "Grill",
  },
  chicken: {
    name: "Grilled chicken",
    raw: "raw-chicken",
    station: "grill",
    seconds: 2.4,
    price: 13,
    method: "Grill · burns fast",
  },
  smoothie: {
    name: "Mixed fruit smoothie",
    raw: "fruit",
    station: "blender",
    seconds: 1.8,
    price: 14,
    method: "Banana + apple + orange · blend",
    fruits: ["banana", "apple", "orange"],
  },
  "smoothie-banana": { name: "Banana smoothie", raw: "banana", station: "blender", seconds: 1.8, price: 9, method: "Blend", fruits: ["banana"] },
  "smoothie-apple": { name: "Apple smoothie", raw: "apple", station: "blender", seconds: 1.8, price: 10, method: "Blend", fruits: ["apple"] },
  "smoothie-orange": { name: "Orange smoothie", raw: "orange", station: "blender", seconds: 1.8, price: 10, method: "Blend", fruits: ["orange"] },
  hay: {
    name: "Hay",
    raw: "hay",
    station: null,
    seconds: 0,
    price: 6,
    method: "Ready to serve",
  },
  leaves: {
    name: "Leaf bundle",
    raw: "leaves",
    station: "binder",
    seconds: 1.25,
    price: 8,
    method: "Bundle",
  },
  vegetables: {
    name: "Chopped vegetables",
    raw: "vegetables",
    station: "binder",
    seconds: 1.55,
    price: 10,
    method: "Chop",
  },
  salad: {
    name: "Leaf salad",
    raw: "salad",
    station: "binder",
    seconds: 1.8,
    price: 11,
    method: "Mix",
  },
  fillet: {
    name: "Raw fish skewer",
    raw: "fish",
    station: "binder",
    seconds: 1.3,
    price: 0,
    method: "Prep → grill",
  },
  corn: {
    name: "Grilled corn",
    raw: "raw-corn",
    station: "grill",
    seconds: 2.6,
    price: 14,
    method: "Grill · flip halfway",
  },
  carrot: {
    name: "Carrot sticks",
    raw: "raw-carrot",
    station: "binder",
    seconds: 1,
    price: 12,
    method: "Chop · tap fast",
  },
  fish: {
    name: "Grilled fish skewer",
    raw: "fish",
    station: "grill",
    seconds: 1.9,
    price: 14,
    method: "Prep → grill",
  },
};
for (const [food, recipe] of Object.entries(FOODS)) {
  recipe.seconds = B.cook[food];
  recipe.price = B.foodPrices[food];
}
export const RECIPES = SPECIES.map((s) => s.food);
export const ANIMAL_COUNTS = [1, 0, 1, 0, 0, 1];
export const SETTINGS = Object.freeze({
  ...B,
  cookSeconds: B.cook.steak,
  bindSeconds: B.cook.leaves,
  rounds: 3,
  basePrices: B.foodPrices,
  upgradePrices,
});
export const ingredientTarget = (food) =>
  food === "fish" ? "binder" : FOODS[food]?.station;
export const hasPond = (index) => [1, 3, 5].includes(index);
export const MOODS = ["angry", "bored", "happy", "show"];
const freshStats = () => ({
  served: 0,
  missed: 0,
  points: 0,
  earnings: 0,
  show: 0,
  happy: 0,
  bored: 0,
  angry: 0,
});
export const moodFor = (ratio) =>
  ratio <= 0
    ? "angry"
    : ratio >= SETTINGS.showThreshold
      ? "show"
      : ratio >= SETTINGS.happyThreshold
        ? "happy"
        : "bored";
export class ZooGame {
  constructor() {
    this.reset();
  }
  reset() {
    this.coins = 0;
    this.totalEarned = 0;
    this.stars = 0;
    this.upgrades = { trays: 0, grill: 0, tram: 0, prep: 0, timer: 0, launcher: 0 };
    this.animalCounts = [...ANIMAL_COUNTS];
    this.history = [];
    this.nextDay = 1;
    this.beginRound(1);
  }
  get owned() {
    return SPECIES_ORDER.filter((i) => this.animalCounts[i] > 0);
  }
  get displayCoins() {
    return (
      this.coins -
      this.orders.reduce(
        (sum, o) => sum + (o.feed && !o.feed.celebrated ? o.feed.reward : 0),
        0,
      )
    );
  }
  get day() {
    return dayInfo(this.round);
  }
  get week() {
    return weekNumber(this.round);
  }
  get concurrency() {
    if (this.prep > 0) return 0;
    // 2.8.23 · first-day fever: every animal is hungry at once
    if (this.fever) return this.owned.length;
    return Math.min(
      this.owned.length,
      this.day.concurrency +
        Math.floor((this.week - 1) / B.concurrencyWeeks),
    );
  }
  get inPrep() {
    return this.prep > 0 && this.mode === "playing";
  }
  menuUnlocked(food) {
    return (B.menuDay[food] || 1) <= this.round;
  }
  dietFor(index) {
    return SPECIES[index].diet.filter((f) => this.menuUnlocked(f));
  }
  // Every dish at least one owned animal can eat today: drives the counter.
  get availableFoods() {
    const foods = new Set();
    for (const i of this.owned) for (const f of this.dietFor(i)) foods.add(f);
    return [...foods];
  }
  servable(food) {
    return this.availableFoods.includes(food);
  }
  burnSeconds(food) {
    return B.burn[food] ?? B.burn.default;
  }
  random() {
    // Deterministic per day so tests and the balance simulation are repeatable.
    let t = (this.seed = (this.seed + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  chooseOrderFood(index) {
    const choices = this.dietFor(index),
      o = this.orders[index];
    if (choices.length < 2) return choices[0] || SPECIES[index].food;
    // On the day a dish is introduced, each animal that eats it asks for it first.
    const fresh = choices.find(
      (f) => B.menuDay[f] === this.round && !(o.tried || []).includes(f),
    );
    if (fresh) return fresh;
    const others = choices.filter((f) => f !== o.food);
    return this.random() < 0.65 ? others[Math.floor(this.random() * others.length)] : o.food;
  }
  get ended() {
    return this.mode !== "playing";
  }
  get active() {
    return !this.paused && !this.ended;
  }
  get cleaning() {
    return false;
  }
  get cookSeconds() {
    return this.foodSeconds(this.grillFood || "steak");
  }
  get tramSeconds() {
    return (
      SETTINGS.travelSeconds * Math.pow(B.tramUpgradeFactor, this.upgrades.tram)
    );
  }
  get trackLength() {
    return this.owned.reduce((n, i) => n + SPECIES[i].width + 0.12, 0);
  }
  foodSeconds(food) {
    const r = FOODS[food];
    return (
      r.seconds *
      Math.pow(
        B.cookUpgradeFactor,
        this.upgrades[r.station === "grill" ? "grill" : "prep"],
      ) *
      (this.activeBoost === "turbo" ? B.boostEffects.turbo : 1)
    );
  }
  beginRound(round, boostOverride) {
    this.activeBoost =
      boostOverride !== undefined
        ? boostOverride
        : this.meta?.consumeBoost() || null;
    this.round = round;
    this.event = dayEvent(round);
    this.festival = this.event === "festival";
    this.seed = round * 9973 + 17;
    this.prep = prepLength(round);
    this.dayLength = dayLength(round);
    this.mode = "playing";
    this.paused = false;
    this.started = false;
    this.time = this.dayLength;
    this.elapsed = 0;
    this.dayStart = {
      coins: this.coins,
      totalEarned: this.totalEarned,
      stars: this.stars,
      historyLength: this.history.length,
      daily: this.meta ? structuredClone(this.meta.data.daily) : null,
      live: this.meta ? structuredClone(this.meta.data.live) : null,
      rewardReveals: this.meta ? structuredClone(this.meta.data.rewardReveals) : null,
    };
    this.earned = 0;
    this.served = 0;
    this.missed = 0;
    this.tips = 0;
    this.facilityEarned = 0;
    this.facilityNext = { cotton: 4.5, souvenir: 5.5 };
    this.station = 0;
    this.fromStation = 0;
    this.travel = 0;
    this.travelDuration = this.tramSeconds;
    this.plates = Array(this.trayCount).fill(null);
    this.held = null;
    this.grill = "empty";
    this.cook = 0;
    this.grillFood = null;
    this.burn = 0;
    this.binder = "empty";
    this.bind = 0;
    this.binderFood = null;
    this.blender = "empty";
    this.blend = 0;
    this.blenderFood = null;
    this.fruits = []; // 2.10.3 · fruit in the blender jug
    this.gauge = 0;
    this.gaugeDir = 1;
    this.pantry = { grill: "steak", binder: "leaves" };
    this.summary = null;
    this.spawnCountdown = 0;
    this.orderCursor = 0;
    this.poopId = 0;
    this.autoCooldown = 0;
    this.dragSource = null;
    this.orders = SPECIES.map((s, i) => ({
      food: s.food,
      animalCount: this.animalCounts[i],
      animalIndex: -1,
      active: false,
      patience: 0,
      maxPatience:
        this.day.patience *
        (B.events[this.event]?.patience || 1) *
        (this.activeBoost === "bell" ? B.boostEffects.bell : 1),
      dirty: false,
      piles: [],
      robotClock: 0,
      visitors: 1,
      poopClock: (this.round === 1 ? B.care.firstDayPoop : B.care.poopStart) + i * B.care.poopStagger,
      cooldown: 0,
      reaction: null,
      reactionLeft: 0,
      reactionDuration: 0,
      feed: null,
      waterLevel: 1,
      waterClean: 1,
      waterTask: 0,
      waterDuration: 0,
      stats: freshStats(),
      tried: [],
      extra: null,
      bank: 0,
      combo: false,
    }));
    // 2.7 LiveOps: Chef Rat, school trip, ad extension.
    this.extended = false;
    this.overtime = false;
    this.rat = null;
    this.schoolTrip = false;
    // 2.9 · week-one verbs
    this.cookiesLeft = round >= B.cookies.day ? B.cookies.perDay : 0;
    this.flipped = false;
    this.chops = 0;
    this.comboShown = false;
    this.meta?.live?.onRoundStart(this);
    this.fillOrders();
  }
  // Morning prep: no orders yet, the kitchen works and trays can be stocked.
  skipPrep() {
    if (!this.inPrep || this.paused) return false;
    this.started = true;
    this.prep = 0;
    this.spawnCountdown = 0;
    this.fillOrders();
    return true;
  }
  start() {
    if (this.active) this.started = true;
  }
  fillOrders() {
    // Extra time from an ad is for finishing what is open: no new guests.
    if (this.overtime) return;
    const owned = this.owned;
    let occupied = this.orders.filter((o) => o.active).length;
    for (let n = 0; n < owned.length && occupied < this.concurrency; n++) {
      const index = owned[this.orderCursor % owned.length];
      this.orderCursor = (this.orderCursor + 1) % owned.length;
      const o = this.orders[index];
      if (o.active || o.cooldown > 0) continue;
      o.animalIndex = (o.animalIndex + 1) % o.animalCount;
      o.food = this.chooseOrderFood(index);
      if (!o.tried.includes(o.food)) o.tried.push(o.food);
      // 2.9 · from Saturday, some animals order two dishes at once
      o.extra = null;
      o.bank = 0;
      o.combo = false;
      const sides = this.dietFor(index).filter((f) => f !== o.food && f !== "hay");
      if (
        this.round >= B.combo.day &&
        sides.length &&
        !this.fever &&
        this.random() < (this.round === B.combo.day && !this.comboShown ? 1 : B.combo.chance)
      ) {
        o.extra = sides[Math.floor(this.random() * sides.length)];
        o.combo = true;
        this.comboShown = true;
      }
      o.serial = (o.serial || 0) + 1;
      o.active = true;
      o.patience = o.maxPatience;
      o.reaction = null;
      o.reactionLeft = 0;
      occupied++;
    }
  }
  move(direction) {
    const owned = this.owned;
    return this.moveTo(
      owned[
        (owned.indexOf(this.station) + direction + owned.length) % owned.length
      ],
    );
  }
  moveTo(station) {
    if (
      !this.owned.includes(station) ||
      !this.active ||
      this.inPrep ||
      this.travel > 0 ||
      station === this.station
    )
      return false;
    this.start();
    this.fromStation = this.station;
    this.station = station;
    this.travelDuration = this.tramSeconds;
    this.travel = this.travelDuration;
    this.chooseFood(this.orders[station].food);
    return true;
  }
  chooseFood(food) {
    const recipe = FOODS[food];
    if (!recipe?.station || !this.servable(food)) return false;
    this.pantry[recipe.station] = food;
    return true;
  }
  selectIngredient(food) {
    if (!this.active) return "blocked";
    if (food === "hay") return this.takeFood("hay");
    if (!FOODS[food] || !this.servable(food)) return "invalid";
    this.held = this.held === food ? null : food;
    return this.held ? "selected" : "cancelled";
  }
  useStation(kind) {
    const key = STATIONS[kind] ? kind : FOODS[kind]?.station;
    if (!this.active) return "blocked";
    if (!key) return "invalid";
    if (this[key] === "ready") {
      if (this[key + "Food"] === "fillet" && this.grill === "empty")
        return {
          ...this.transferPrepared(key, "grill"),
          kind: "transferred",
          source: key,
        };
      return this.takeFood(key);
    }
    if (this[key] === "burnt") {
      this.discard(key);
      return { ok: true, kind: "discarded", source: key };
    }
    // 2.9 · corn waits on the grill for a flip; carrots need quick taps
    if (this[key] === "flip") {
      this[key] = "cooking";
      this.flipped = true;
      this.burn = 0;
      return "flipped";
    }
    if (this[key] === "chop") {
      const need = this.prepTaps(this.binderFood);
      this.chops++;
      this.bind = (this.chops / need) * this.foodSeconds(this.binderFood);
      if (this.chops >= need) {
        this.binder = "ready";
        if (this.binderFood !== "fillet") this.meta?.record("cooked");
        return { ...this.finishPrep("binder"), prepDone: true };
      }
      return "chop";
    }
    // 2.10.3 · blender: stop the sweeping needle inside the zone; a miss just keeps it going
    if (key === "blender" && this.blender === "blend") return this.stopBlend();
    if (this[key] === "cooking") return "waiting";
    if (!this.held || ingredientTarget(this.held) !== key) return "ingredient";
    if (this.held === "fish") this.held = "fillet";
    const food = this.held;
    this.start();
    this.held = null;
    // 2.11.4 · the board works by itself again; only carrots still want quick taps
    this[key] = key === "binder" && food === "carrot" ? "chop" : "cooking";
    this[key + "Food"] = food;
    this[STATIONS[key]] = 0;
    if (key === "grill") this.burn = 0, this.flipped = false;
    if (this[key] === "chop") {
      this.chops = 0;
      return "chop";
    }
    return "cooking";
  }
  dropIngredient(food, target) {
    if (!this.active) return { ok: false, reason: "blocked" };
    if (
      !FOODS[food] ||
      ingredientTarget(food) !== target ||
      !this.servable(food)
    )
      return { ok: false, reason: "wrong-target" };
    if (this[target] !== "empty") return { ok: false, reason: "busy" };
    this.held = food === "fish" ? "fillet" : food;
    this.useStation(target);
    return { ok: true, food };
  }
  transferPrepared(source, target) {
    if (!this.active || target !== "grill" || this.grill !== "empty")
      return { ok: false, reason: "busy" };
    const slot = PLATE.test(source) ? Number(source.match(PLATE)[1]) : null;
    const food =
      slot !== null
        ? this.plates[slot]
        : this[source] === "ready"
          ? this[source + "Food"]
          : null;
    if (food !== "fillet") return { ok: false, reason: "wrong-target" };
    if (slot !== null) this.plates[slot] = null;
    else this.clearStation(source);
    this.start();
    this.grill = "cooking";
    this.grillFood = "fish";
    this.cook = 0;
    this.burn = 0;
    return { ok: true, food: "fish" };
  }
  plate(food) {
    if (!FOODS[food]) return "invalid";
    const slot = this.plates.indexOf(null);
    if (slot < 0) return "full";
    this.plates[slot] = food;
    return slot;
  }
  clearStation(source) {
    this[source] = "empty";
    this[source + "Food"] = null;
    this[STATIONS[source]] = 0;
    if (source === "grill") this.burn = 0;
    if (source === "blender") (this.fruits = []), (this.gauge = 0), (this.gaugeDir = 1);
  }
  // carrots: taps by hand; each Prep board upgrade level takes one tap off (min 2)
  get robot() {
    return !!this.meta?.robotActive;
  }
  prepTaps(food) {
    return Math.max(2, (B.prepTaps[food] ?? B.chopTaps) - (this.upgrades.prep || 0));
  }
  // fruit on today's shelf
  get shelfFruits() {
    return Object.entries(B.fruits)
      .filter(([, day]) => day <= this.round)
      .map(([f]) => f)
      .filter(() => this.availableFoods.some((f) => FOODS[f]?.fruits));
  }
  // the smoothie the fruit in the jug makes (null: not a recipe)
  get blendRecipe() {
    const set = [...this.fruits].sort().join("+");
    for (const [food, r] of Object.entries(FOODS))
      if (r.fruits && [...r.fruits].sort().join("+") === set && this.servable(food)) return food;
    return null;
  }
  addFruit(fruit) {
    if (!this.active) return { ok: false, reason: "blocked" };
    if (!this.shelfFruits.includes(fruit)) return { ok: false, reason: "locked" };
    if (this.blender === "ready" || this.blender === "burnt") return { ok: false, reason: "busy" };
    if (this.fruits.includes(fruit) || this.fruits.length >= 3) return { ok: false, reason: "full" };
    this.start();
    this.fruits.push(fruit);
    if (this.blender !== "blend") {
      this.blender = "blend";
      this.blenderFood = null;
      this.gauge = 0;
      this.gaugeDir = 1;
    }
    return { ok: true, fruit };
  }
  get blendZone() {
    const food = this.blendRecipe;
    return food ? B.blendZones[food] || null : null;
  }
  stopBlend() {
    const food = this.blendRecipe,
      zone = this.blendZone;
    if (!food || !zone || this.gauge < zone[0] || this.gauge > zone[1]) return "blend-miss";
    this.blender = "ready";
    this.blenderFood = food;
    this.blend = this.foodSeconds(food);
    this.meta?.record("cooked");
    return { ...this.finishPrep("blender"), blended: true };
  }
  // 2.10.5 · a finished board or blender dish goes straight out: to the animal in front if it
  // ordered it, else onto a free tray; a fish skewer hops onto the grill. Otherwise it waits.
  finishPrep(key) {
    if (this[key + "Food"] === "fillet") {
      if (this.grill === "empty") return { ...this.transferPrepared(key, "grill"), kind: "transferred", source: key };
      const r = this.takeFood(key, { storeOnly: true });
      return r.ok ? r : { ok: true, kind: "waiting", source: key };
    }
    const r = this.takeFood(key);
    return r.ok ? r : { ok: true, kind: "waiting", source: key };
  }
  takeFood(source, { storeOnly = false } = {}) {
    if (!this.active) return { ok: false, reason: "blocked" };
    if (source === "hay" && !this.animalCounts[1])
      return { ok: false, reason: "locked" };
    const food =
      source === "hay"
        ? "hay"
        : this[source] === "ready"
          ? this[source + "Food"]
          : null;
    if (!food)
      return {
        ok: false,
        reason: this[source] === "burnt" ? "burnt" : "waiting",
      };
    if (!storeOnly) {
      const served = this.feed(food);
      if (served.ok) {
        if (source !== "hay") this.clearStation(source);
        return { ...served, kind: "served", source };
      }
    }
    const slot = this.plate(food);
    if (slot === "full") return { ok: false, reason: "full" };
    this.start();
    if (source !== "hay") this.clearStation(source);
    return { ok: true, kind: "stored", source, slot, food };
  }
  react(order, mood, index) {
    order.reaction = mood;
    order.reactionDuration =
      mood === "angry"
        ? 1.4
        : eatEnd(index) +
          showLead(index, mood) +
          (mood === "show" ? 1.15 : mood === "happy" ? 0.65 : 0.4) +
          (mood === "show" && this.meta?.live?.hasTrick(index) ? TRICK_SECONDS : 0);
    order.reactionLeft = order.reactionDuration;
  }
  feed(food) {
    if (!this.active || this.travel > 0)
      return { ok: false, reason: "blocked" };
    if (this.inPrep) return { ok: false, reason: "waiting" };
    const o = this.orders[this.station];
    if ((!o.active || food !== o.food) && this.ratWants(food))
      return this.feedRat(food);
    if (!o.active) return { ok: false, reason: "waiting" };
    if (food !== o.food && food !== o.extra) return { ok: false, reason: "wrong" };
    this.start();
    if (o.extra) {
      // first half of a two-dish order: bank its price, keep waiting for the other
      if (food === o.food) o.food = o.extra;
      o.extra = null;
      o.bank = FOODS[food].price;
      return { ok: true, kind: "served", partial: true, food, station: this.station, reward: 0, mood: null };
    }
    let mood = moodFor(o.patience / o.maxPatience);
    const waterIssue = B.care.water && (hasPond(this.station)
      ? o.waterClean < B.care.pondMoodThreshold
      : o.waterLevel < B.care.waterMoodThreshold);
    if (waterIssue) mood = MOODS[Math.max(1, MOODS.indexOf(mood) - 1)];
    const multiplier = MOODS.indexOf(mood),
      tip = mood === "show" ? SETTINGS.tip * (B.events[this.event]?.tip || 1) : 0;
    const attendance =
        B.economy.attendanceFloor + B.economy.attendanceVariable * o.visitors,
      population = 1 + B.economy.populationBonus * (o.animalCount - 1),
      reward = Math.max(
        1,
        Math.round(
          ((FOODS[food].price + (o.bank || 0)) * multiplier + tip) *
            attendance *
            population *
            (B.events[this.event]?.coins || 1) *
            (mood === "show" ? B.events[this.event]?.show || 1 : 1) *
            (mood === "show" && this.activeBoost === "snack"
              ? B.boostEffects.snack
              : 1) *
            (this.fever ? 2 : 1),
        ),
      );
    this.coins += reward;
    this.earned += reward;
    this.totalEarned += reward;
    this.meta?.record("coins", reward);
    this.tips += tip;
    this.served++;
    this.meta?.record("served");
    if (mood === "happy") this.meta?.record("happy");
    if (food === "fish") this.meta?.record("fish");
    if (mood === "show") this.meta?.record("shows");
    const live = this.meta?.live,
      paws = live ? live.pawsFor(food, mood) : 0;
    live?.addPaws(paws);
    const candy = this.schoolTrip ? live?.dropCandy(this.station) || 0 : 0;
    o.active = false;
    o.bank = 0;
    o.combo = false;
    this.react(o, mood, this.station);
    o.cooldown = Math.max(
      o.reactionDuration + 0.12,
      2.3 / Math.sqrt(o.animalCount),
    );
    o.feed = {
      food,
      reward,
      multiplier,
      tip,
      mood,
      station: this.station,
      celebrated: false,
      bites: 0,
    };
    if (!B.care.water);
    else if (hasPond(this.station))
      o.waterClean = Math.max(
        0,
        o.waterClean -
          (this.station === 5 ? B.care.raccoonPondPerMeal : B.care.pondPerMeal),
      );
    else o.waterLevel = Math.max(0, o.waterLevel - B.care.waterPerMeal);
    o.stats.served++;
    o.stats.points += multiplier;
    o.stats.earnings += reward;
    o.stats[mood]++;
    this.spawnCountdown = SETTINGS.spawnDelay * (B.events[this.event]?.spawn || 1);
    return {
      ok: true,
      kind: "served",
      food,
      reward,
      multiplier,
      tip,
      mood,
      station: this.station,
      attendance,
      waterIssue,
      paws,
      candy,
    };
  }
  // ---- Michelin Chef: the rat in a chef hat takes extra dishes ----
  ratWants(food) {
    const r = this.rat;
    return (
      !!r &&
      !r.done &&
      !this.inPrep &&
      r.station === this.station &&
      // Chef Rat shows every dish at once; serve them in any order.
      r.dishes.some((f, i) => f === food && !r.served.includes(i))
    );
  }
  feedRat(food) {
    const r = this.rat;
    this.start();
    r.served.push(r.dishes.findIndex((f, i) => f === food && !r.served.includes(i)));
    const reward = Math.round(FOODS[food].price * 1.5);
    this.coins += reward;
    this.earned += reward;
    this.totalEarned += reward;
    this.meta?.record("coins", reward);
    if (food === "fish") this.meta?.record("fish");
    this.served++;
    this.meta?.record("served");
    this.meta?.live?.addPaws(LIVE.michelin.dishPaws);
    let text = null;
    if (r.served.length === r.dishes.length) {
      r.done = true;
      text = this.meta?.live?.ratLevelDone(r.level) ?? "";
    }
    return {
      ok: true,
      kind: "served",
      rat: true,
      ratDone: r.done,
      ratLevel: r.level,
      ratReward: text,
      food,
      reward,
      multiplier: 2,
      tip: 0,
      mood: "show",
      station: this.station,
      paws: LIVE.michelin.dishPaws,
    };
  }
  // ---- watch an ad (max 5 a day, once a day-round): +1 minute ----
  get canExtend() {
    return (
      this.mode === "playing" &&
      !this.extended &&
      !this.inPrep &&
      this.started &&
      this.time > 0 &&
      this.time <= LIVE.ads.offerAt &&
      (this.meta?.live?.adsLeft ?? 0) > 0
    );
  }
  extendTime() {
    if (!this.canExtend || !this.meta.live.useAd()) return false;
    this.extended = true;
    this.overtime = true;
    this.time += LIVE.ads.seconds;
    this.dayLength += LIVE.ads.seconds;
    return true;
  }
  // ---- 2.10 · food boxes: one tap sends one ready dish straight to the animal in front ----
  useFoodBox() {
    const live = this.meta?.live;
    if (!this.active || this.inPrep || !live?.crateCount) return { ok: false, reason: "empty" };
    if (this.travel > 0) return { ok: false, reason: "blocked" };
    const o = this.orders[this.station],
      r = this.rat;
    // Chef Rat at this cage first, then the animal's order (a two-dish order takes two taps)
    const ratDish =
      r && !r.done && r.station === this.station
        ? r.dishes.find((f, i) => !r.served.includes(i))
        : null;
    const food = ratDish || (o.active ? o.food : null);
    if (!food) return { ok: false, reason: "nothing" };
    if (!live.useBoxDish()) return { ok: false, reason: "empty" };
    // a box dish is always served fresh: it counts as a fast serve
    if (!ratDish) o.patience = o.maxPatience;
    const result = this.feed(food);
    return { ...result, source: "food-crate", box: true };
  }
  // ---- 2.9 · cookie treats: an idle animal shows off (3 a day from day 7) ----
  get cookiesUnlocked() {
    return this.round >= B.cookies.day;
  }
  canTreat(station = this.station) {
    const o = this.orders[station];
    return (
      this.cookiesUnlocked &&
      this.active &&
      !this.inPrep &&
      this.travel === 0 &&
      this.cookiesLeft > 0 &&
      !!o?.animalCount &&
      !o.active &&
      !o.feed &&
      !(o.reactionLeft > 0)
    );
  }
  treat() {
    if (!this.canTreat()) return { ok: false, reason: this.cookiesLeft > 0 ? "busy" : "empty" };
    const o = this.orders[this.station];
    this.start();
    this.cookiesLeft--;
    const reward = Math.round(B.cookies.coins * (B.events[this.event]?.show || 1));
    this.coins += reward;
    this.earned += reward;
    this.totalEarned += reward;
    this.meta?.record("coins", reward);
    this.meta?.record("shows");
    this.react(o, "show", this.station);
    o.cooldown = Math.max(o.cooldown, o.reactionDuration + 0.12);
    o.feed = { food: "cookie", reward, multiplier: 3, tip: 0, mood: "show", station: this.station, celebrated: false, bites: 0, treat: true };
    return { ok: true, kind: "treat", reward, station: this.station };
  }
  // ---- school trip lollipops stay until you tap them ----
  collectCandy(station = this.station) {
    if (!this.active || this.travel > 0 || station !== this.station) return false;
    return !!this.meta?.live?.collectCandy(station);
  }
  serve(slot) {
    if (!Number.isInteger(slot) || !this.plates[slot])
      return { ok: false, reason: "empty" };
    if (this.plates[slot] === "fillet")
      return {
        ...this.transferPrepared("plate-" + slot, "grill"),
        kind: "transferred",
        source: "plate-" + slot,
      };
    const result = this.feed(this.plates[slot]);
    if (result.ok) this.plates[slot] = null;
    return { ...result, slot, source: "plate-" + slot };
  }
  serveAny() {
    return this.serve(this.plates.indexOf(this.orders[this.station].food));
  }
  discard(source) {
    if (!this.active) return false;
    if (PLATE.test(source)) {
      const slot = Number(source.match(PLATE)[1]);
      if (!this.plates[slot]) return false;
      this.plates[slot] = null;
      return true;
    }
    if (STATIONS[source] && this[source] !== "empty") {
      this.clearStation(source);
      return true;
    }
    return false;
  }
  addPoop(index, angry = false) {
    const o = this.orders[index];
    if (!o.animalCount) return;
    const sizes = angry ? [1, 2, 3] : [1 + (this.poopId % 2)];
    for (const size of sizes) {
      if (o.piles.length >= B.care.maxPiles) break;
      const slot = [0, 3, 1, 4, 2].find(
        (n) => !o.piles.some((p) => p.slot === n),
      );
      o.piles.push({ id: ++this.poopId, size, hits: size, slot });
    }
    o.dirty = o.piles.length > 0;
  }
  clean(id) {
    if (!this.active || this.travel > 0) return false;
    const o = this.orders[this.station],
      p = o.piles.find((p) => p.id === id);
    if (!p) return false;
    this.start();
    p.hits--;
    if (p.hits === 0) {
      o.piles = o.piles.filter((x) => x !== p);
      this.meta?.record("poop");
    }
    o.dirty = o.piles.length > 0;
    return true;
  }
  maintainWater(index = this.station) {
    if (!B.care.water) return false;
    if (
      !this.active ||
      this.travel > 0 ||
      index !== this.station ||
      !this.owned.includes(index)
    )
      return false;
    const o = this.orders[index];
    if (o.waterTask > 0) return false;
    this.start();
    o.waterStart = hasPond(index) ? o.waterClean : o.waterLevel;
    o.waterDuration = hasPond(index)
      ? B.care.pondSeconds
      : B.care.refillSeconds;
    o.waterTask = o.waterDuration;
    return true;
  }
  restartDay() {
    if (this.mode !== "playing") return false;
    Object.assign(this, {
      coins: this.dayStart.coins,
      totalEarned: this.dayStart.totalEarned,
      stars: this.dayStart.stars,
    });
    this.history.length = this.dayStart.historyLength;
    if (this.meta && this.dayStart.daily?.key === this.meta.data.daily.key)
      this.meta.data.daily = structuredClone(this.dayStart.daily);
    if (this.meta && this.dayStart.live)
      this.meta.data.live = structuredClone(this.dayStart.live);
    if (this.meta && this.dayStart.rewardReveals)
      this.meta.data.rewardReveals = structuredClone(this.dayStart.rewardReveals);
    if (this.meta) {
      this.meta.notices.length = 0;
      this.meta.changed();
    }
    this.beginRound(this.round, this.activeBoost);
    return true;
  }
  finishRound(early = false) {
    if (this.mode !== "playing") return;
    const enclosures = this.owned.map((index) => {
      const o = this.orders[index];
      return {
        ...o.stats,
        index,
        food: o.food,
        stars:
          o.stats.served + o.stats.missed
            ? Math.floor(o.stats.points / (o.stats.served + o.stats.missed))
            : 0,
      };
    });
    const bonus =
        !early && enclosures.every((o) => o.served > 0 && o.stars >= 2) ? 1 : 0,
      roundStars = early
        ? 0
        : enclosures.reduce((n, o) => n + o.stars, 0) + bonus;
    this.stars += roundStars;
    this.summary = {
      round: this.round,
      festival: this.festival,
      event: this.event,
      dayName: this.day.name,
      week: this.week,
      weekEnd: weekday(this.round) === 6,
      facilityEarned: this.facilityEarned,
      enclosures,
      earned: this.earned,
      tips: this.tips,
      served: this.served,
      missed: this.missed,
      bonus,
      roundStars,
      totalStars: this.stars,
      coins: this.coins,
      early,
      rat: this.rat ? { level: this.rat.level, done: this.rat.done } : null,
      extended: this.extended,
    };
    this.meta?.finish(this.summary);
    this.history.push(this.summary);
    this.mode = "summary";
    this.paused = false;
    this.held = null;
    this.dragSource = null;
    this.nextDay = early ? this.round : this.round + 1;
  }
  endDay() {
    if (this.mode !== "playing") return false;
    this.finishRound(true);
    this.mode = "upgrades";
    return true;
  }
  openUpgrades() {
    if (this.mode !== "summary") return false;
    this.mode = "upgrades";
    return true;
  }
  get trayCount() {
    return B.trays + (this.upgrades.trays || 0);
  }
  upgradeCost(kind) {
    return SETTINGS.upgradePrices[kind]?.[this.upgrades[kind]] ?? null;
  }
  buyUpgrade(kind) {
    const cost = this.upgradeCost(kind);
    if (this.mode !== "upgrades" || cost === null || cost > this.coins)
      return false;
    this.coins -= cost;
    this.upgrades[kind]++;
    if (kind === "trays") while (this.plates.length < this.trayCount) this.plates.push(null);
    return true;
  }
  animalCost(index) {
    return this.animalCounts[index] === 0
      ? SPECIES[index].cost
      : B.populationBase + this.animalCounts[index] * B.populationStep;
  }
  buyAnimal(index) {
    const s = SPECIES[index];
    if (
      !s ||
      this.mode !== "upgrades" ||
      this.animalCounts[index] >= s.capacity
    )
      return false;
    const cost = this.animalCost(index);
    if (cost > this.coins) return false;
    this.coins -= cost;
    this.animalCounts[index]++;
    this.orders[index].animalCount = this.animalCounts[index];
    return true;
  }
  nextRound() {
    if (this.mode !== "upgrades") return false;
    this.beginRound(this.nextDay);
    return true;
  }
  stationStep(step, events) {
    if (this.blender === "blend") {
      // the needle sweeps back and forth until the player stops it in the zone
      this.gauge += this.gaugeDir * step * B.blendSweep;
      if (this.gauge >= 1) (this.gauge = 2 - this.gauge), (this.gaugeDir = -1);
      if (this.gauge <= 0) (this.gauge = -this.gauge), (this.gaugeDir = 1);
    }
    for (const [station, timer] of Object.entries(STATIONS)) {
      if (
        station === "grill" &&
        this.grill === "cooking" &&
        this.grillFood === "corn" &&
        !this.flipped &&
        this.cook + step >= this.foodSeconds("corn") / 2
      ) {
        this.grill = "flip";
        this.cook = this.foodSeconds("corn") / 2;
        this.burn = 0;
        events.push({ type: "flip", source: "grill" });
        continue;
      }
      if (station === "grill" && this.grill === "flip") {
        this.burn += step;
        if (this.burn >= B.flipSeconds) {
          this.grill = "burnt";
          events.push({ type: "burnt", source: "grill" });
        }
        continue;
      }
      if (this[station] === "cooking") {
        this[timer] += step;
        if (this[timer] + 1e-8 >= this.foodSeconds(this[station + "Food"])) {
          this[station] = "ready";
          if (this[station + "Food"] !== "fillet") this.meta?.record("cooked");
          events.push({
            type: "ready",
            food: this[station + "Food"],
            source: station,
          });
          // 2.11.4 · finished board dishes go straight out, like the blender
          if (station === "binder")
            events.push({ type: "food", ...this.finishPrep("binder") });
        }
      }
    }
    if (
      this.upgrades.timer &&
      this.grill === "ready" &&
      this.dragSource !== "grill" &&
      this.plates.includes(null)
    ) {
      events.push({
        type: "food",
        auto: "timer",
        ...this.takeFood("grill", { storeOnly: true }),
      });
    }
    if (this.grill === "ready") {
      this.burn += step;
      if (this.burn >= this.burnSeconds(this.grillFood)) {
        this.grill = "burnt";
        events.push({ type: "burnt", source: "grill" });
      }
    }
  }
  tick(dt) {
    if (!this.active || !this.started || !Number.isFinite(dt) || dt <= 0)
      return [];
    // 2.8.14 · first-time tutorial can freeze the day: "all" stops everything,
    // "cook" lets the kitchen work while the day clock and patience wait.
    if (this.hold === "all") return [];
    const events = [];
    let remaining = this.prep > 0 ? dt : Math.min(dt, this.time);
    while (remaining > 1e-8) {
      const step = Math.min(0.1, remaining);
      remaining -= step;
      if (this.prep > 0) {
        // Prep runs on its own clock; the day timer starts when the tram leaves.
        this.prep = Math.max(0, this.prep - step);
        this.stationStep(step, events);
        if (this.prep === 0) {
          this.spawnCountdown = 0;
          this.fillOrders();
          events.push({ type: "prepEnd" });
        }
        if (this.prep === 0) remaining = 0;
        continue;
      }
      if (this.hold === "cook") {
        this.stationStep(step, events);
        continue;
      }
      this.time = Math.max(0, this.time - step);
      this.elapsed += step;
      for (const [type, spec] of Object.entries(B.facilities)) {
        const level = this.meta?.data.facilities[type]?.level || 0;
        if (level && this.elapsed >= this.facilityNext[type]) {
          this.facilityNext[type] += type === "cotton" ? 9 : 11;
          const income = spec.income * level;
          this.coins += income;
          this.earned += income;
          this.totalEarned += income;
          this.meta?.record("coins", income);
          this.facilityEarned += income;
          events.push({
            type: "facility",
            facility: type,
            coins: income,
            station: type === "cotton" ? 0 : 2,
          });
        }
      }
      this.travel = Math.max(0, this.travel - step);
      this.autoCooldown = Math.max(0, this.autoCooldown - step);
      this.stationStep(step, events);
      if (
        this.upgrades.launcher &&
        this.autoCooldown === 0 &&
        this.travel === 0
      ) {
        let result;
        const slot = this.plates.findIndex(
          (f, i) =>
            f === this.orders[this.station].food &&
            this.dragSource !== "plate-" + i,
        );
        if (slot >= 0) result = this.serve(slot);
        if (!result?.ok)
          for (const source of Object.keys(STATIONS))
            if (
              this[source] === "ready" &&
              this[source + "Food"] === this.orders[this.station].food &&
              this.dragSource !== source
            ) {
              result = this.feed(this[source + "Food"]);
              if (result.ok) {
                this.clearStation(source);
                result.source = source;
                break;
              }
            }
        if (result?.ok) {
          events.push({ type: "food", auto: "launcher", ...result });
          this.autoCooldown = 0.6;
        }
      }
      for (const i of this.owned) {
        const o = this.orders[i];
        o.reactionLeft = Math.max(0, o.reactionLeft - step);
        o.cooldown = Math.max(0, o.cooldown - step);
        o.poopClock -= step;
        if (o.feed) {
          const age = o.reactionDuration - o.reactionLeft,
            biteAt =
              DELIVERY_SECONDS + mealApproach(i) + FEEDING[i].wash + 0.18;
          if (o.feed.bites < 2 && age >= biteAt + o.feed.bites * 0.3) {
            o.feed.bites++;
            events.push({ type: "bite", station: i });
          }
          if (!o.feed.celebrated && age >= eatEnd(i)) {
            o.feed.celebrated = true;
            events.push({ type: "reacted", ...o.feed });
          }
          if (o.reactionLeft === 0) o.feed = null;
        }
        if (o.waterTask > 0) {
          o.waterTask = Math.max(0, o.waterTask - step);
          if (o.waterTask === 0) {
            o.waterLevel = 1;
            o.waterClean = 1;
            this.meta?.record("water");
            events.push({ type: "water", station: i });
          }
        } else if (!B.care.water);
        else if (hasPond(i))
          o.waterClean = Math.max(
            0,
            o.waterClean -
              step * (B.care.pondDrain + o.piles.length * B.care.poopPondDrain),
          );
        else
          o.waterLevel = Math.max(
            0,
            o.waterLevel - step * B.care.waterDrain * Math.sqrt(o.animalCount),
          );
        // 2.12 · the poop robot rolls to the oldest pile and cleans it
        if (this.meta?.robotActive && o.piles.length) {
          o.robotClock = (o.robotClock || 0) + step;
          if (o.robotClock >= B.robot.cleanSeconds) {
            o.robotClock = 0;
            const p = o.piles.shift();
            o.dirty = o.piles.length > 0;
            this.meta?.record("poop");
            events.push({ type: "robot-clean", station: i, slot: p.slot });
          }
        } else o.robotClock = 0;
        if (o.poopClock <= 0) {
          this.addPoop(i);
          o.poopClock = B.care.poopInterval / Math.sqrt(o.animalCount);
        }
        o.visitors = Math.max(
          0,
          Math.min(
            1,
            o.visitors +
              step *
                (o.dirty
                  ? -B.care.visitorLoss * (this.gentle ? B.care.firstDayVisitorLoss : 1) *
                    o.piles.reduce((n, p) => n + p.size, 0)
                  : B.care.visitorRecovery),
          ),
        );
        if (o.active) {
          // 2.8.23 · the first day can't be lost: patience stops at "happy"
          o.patience = Math.max(
            this.gentle ? o.maxPatience * 0.32 : 0,
            o.patience - step / (o.combo ? B.combo.patience : 1),
          );
          if (o.patience < 1e-8) {
            o.active = false;
            o.extra = null;
            o.bank = 0;
            o.combo = false;
            o.patience = 0;
            o.cooldown = 2;
            o.stats.missed++;
            o.stats.angry++;
            this.missed++;
            this.react(o, "angry", i);
            this.addPoop(i, true);
            events.push({ type: "angry", station: i });
          }
        }
      }
      this.spawnCountdown = Math.max(0, this.spawnCountdown - step);
      if (this.spawnCountdown === 0) this.fillOrders();
    }
    if (this.time < 1e-6) {
      this.time = 0;
      this.finishRound();
      events.push({ type: "end" });
    }
    return events;
  }
}
