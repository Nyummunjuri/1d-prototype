// 2.7 · LiveOps layer: timed events stacked on top of normal days.
// Food boxes, Michelin Chef, School trip, Zoo Race, Keeper Goals and costumes.
import { BALANCE as B } from "./balance.js";

const L = B.live;
const DAY = 86400000;
const clone = (v) => JSON.parse(JSON.stringify(v));
export const dayStartMs = (now) => {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const dayKey = (now) => new Date(dayStartMs(now)).toISOString().slice(0, 10);
const calendarAfter = (start, days) => {
  const d = new Date(start);
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const calendarDay = (now) => {
  const d = new Date(now);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
};
function hash(text) {
  let v = 2166136261;
  for (const c of String(text)) v = Math.imul(v ^ c.charCodeAt(0), 16777619);
  return v >>> 0;
}
export const RACERS = [
  { name: "Mochi", avatar: "lion" },
  { name: "Bamboo", avatar: "raccoon" },
  { name: "Poppy", avatar: "giraffe" },
  { name: "Kai", avatar: "zebra" },
  { name: "Luna", avatar: "hyrax" },
];
export const GOAL_TEXT = {
  login: (n) => `Log in ${n} day${n > 1 ? "s" : ""}`,
  served: (n) => `Serve ${n} meals`,
  shows: (n) => `Get ${n} animal shows`,
  poop: (n) => `Clean ${n} poops`,
  stars: (n) => `Earn ${n} stars`,
  chests: (n) => `Open ${n} chests`,
  gems: (n) => `Spend ${n} gems`,
  paws: (n) => `Collect ${n} paws`,
  water: (n) => `Care for water ${n} times`,
  cooked: (n) => `Prepare ${n} dishes`,
  coins: (n) => `Earn ${n.toLocaleString("en-US")} coins`,
  fish: (n) => `Serve ${n} fish skewers`,
  candy: (n) => `Collect ${n} lollipops`,
};
export const GOAL_ICON = {
  login: "calendar",
  served: "steak",
  shows: "star",
  poop: "broom",
  stars: "star",
  chests: "chestwood",
  gems: "gem",
  paws: "paw",
  water: "water",
  cooked: "fire",
  coins: "coin",
  fish: "fish",
  candy: "lollipop",
};
export const COSTUMES = L.costumes.items;
export const costumeById = (id) => COSTUMES.find((c) => c.id === id);

export class ZooLive {
  constructor(meta) {
    this.meta = meta;
    const d = (meta.data.live ||= {});
    d.ads ||= { key: "", used: 0 };
    d.boxes ||= { basic: 0, smart: 0 };
    d.michelin ||= { startAt: null, endAt: null, level: 0, nextAt: 0, wins: 0 };
    d.school ||= {
      startAt: null,
      endAt: null,
      nextAt: 0,
      candy: 0,
      double: false,
      piles: {},
      tiers: [],
    };
    d.race ||= {
      startAt: null,
      endAt: null,
      nextAt: 0,
      round: 0,
      paws: 0,
      orders: 0,
      results: [],
    };
    d.goals ||= null;
    d.costumes ||= {};
    d.costumeLog ||= null;
    this.migrateAccessories();
    this.ensureGoals();
    // 2.10.3 · Starter Pack buyers from before: the crown comes at MAX (spin trick), worn by the lion
    if (this.meta.data.purchases?.starter && !this.meta.data.starterCrown) this.royalCrown();
  }
  // the Starter Pack crown: MAX level (spin trick) and worn by the lion straight away
  royalCrown(species = 0) {
    const levels = L.costumes.levels,
      c = this.d.costumes;
    c.crown = { copies: Math.max(c.crown?.copies ?? 0, levels[levels.length - 1]) };
    this.meta.data.equipped ||= {};
    this.meta.data.equipped[species] = "crown";
    this.meta.data.starterCrown = true;
  }
  get d() {
    return this.meta.data.live;
  }
  get game() {
    return this.meta.game;
  }
  now() {
    return this.meta.now();
  }
  notify(text) {
    this.meta.notify(text);
  }
  changed() {
    this.meta.changed();
  }
  // ---------------- rewards ----------------
  grant(reward = {}, { reveal = true } = {}) {
    this.lastGrantedCostumes = [];
    const parts = [],
      m = this.meta;
    if (reward.coins) {
      this.game.coins += reward.coins;
      parts.push(`+${reward.coins} coins`);
    }
    if (reward.gems) {
      m.data.gems += reward.gems;
      parts.push(`+${reward.gems} gems`);
    }
    if (reward.stars) {
      this.game.stars += reward.stars;
      parts.push(`+${reward.stars} stars`);
    }
    if (reward.foodBox) {
      this.d.boxes.smart += reward.foodBox;
      parts.push(`+${reward.foodBox} food box`);
    }
    if (reward.costumeBox)
      for (let k = 0; k < reward.costumeBox; k++) {
        const id = this.rollCostume(hash(this.now() + ":" + k + ":" + parts.length));
        this.addCostume(id);
        this.lastGrantedCostumes.push({ art: costumeById(id).art, label: costumeById(id).name, value: 1 });
        parts.push(costumeById(id).name);
      }
    if (reward.costume) {
      this.addCostume(reward.costume);
      parts.push(costumeById(reward.costume).name);
      this.lastGrantedCostumes.push({ art: costumeById(reward.costume).art, label: costumeById(reward.costume).name, value: 1 });
    }
    if (reward.boost) {
      m.data.boosts[reward.boost]++;
      parts.push(B.boosts[reward.boost].name);
    }
    if (reward.chest) {
      if (m.addChest(reward.chest)) parts.push(`${reward.chest} chest`);
    }
    if (reveal && this.lastGrantedCostumes.length) this.meta.queueReward("Your costumes", "giant", [...this.lastGrantedCostumes]);
    this.changed();
    return parts.join(" · ");
  }
  // ---------------- scheduling ----------------
  update(round = this.game.round || 1) {
    const now = this.now(),
      d = this.d;
    this.ensureGoals();
    // Michelin: a 30-minute visit; closes early once all five levels are done.
    const mi = d.michelin;
    if (mi.startAt !== null && (now >= mi.endAt || mi.level >= 5)) {
      mi.nextAt = Math.max(now, mi.endAt) + L.michelin.cooldownHours * 3600000;
      mi.startAt = mi.endAt = null;
      mi.level = 0;
      this.changed();
    }
    const sc = d.school;
    if (sc.startAt !== null && now >= sc.endAt) {
      sc.nextAt = sc.endAt + L.school.restDays * DAY;
      sc.startAt = sc.endAt = null;
      sc.piles = {};
      sc.double = false;
      this.changed();
    }
    if (sc.startAt === null && this.meta.unlocked("school") && round >= L.school.unlockDay && now >= sc.nextAt)
      this.startSchool(now);
    const ra = d.race;
    if (ra.startAt !== null && (now >= ra.endAt || ra.round >= L.race.targets.length)) {
      ra.nextAt = Math.max(Math.min(now, ra.endAt), now) + L.race.restHours * 3600000;
      ra.startAt = ra.endAt = null;
      this.changed();
    }
    if (ra.startAt === null && this.meta.unlocked("race") && now >= ra.nextAt)
      this.startRace(now);
  }
  startSchool(now = this.now()) {
    Object.assign(this.d.school, {
      startAt: now,
      endAt: now + L.school.hours * 3600000,
      candy: 0,
      piles: {},
      tiers: [],
      double: false,
    });
  }
  startRace(now = this.now()) {
    Object.assign(this.d.race, {
      startAt: now,
      endAt: now + L.race.days * DAY,
      round: 0,
      paws: 0,
      orders: 0,
      results: [],
    });
    this.notify("Zoo Race started! Earn paws by serving meals");
  }
  startMichelin(now = this.now()) {
    Object.assign(this.d.michelin, {
      startAt: now,
      endAt: now + L.michelin.minutes * 60000,
      level: 0,
    });
    this.notify("Chef Rat is visiting for 30 minutes!");
  }
  get michelinActive() {
    const m = this.d.michelin;
    return m.startAt !== null && this.now() < m.endAt && m.level < 5;
  }
  get michelinReady() {
    return (
      this.d.michelin.startAt === null &&
      this.meta.unlocked("michelin") &&
      this.now() >= this.d.michelin.nextAt
    );
  }
  get schoolActive() {
    const s = this.d.school;
    return s.startAt !== null && this.now() < s.endAt;
  }
  get raceActive() {
    const r = this.d.race;
    return r.startAt !== null && this.now() < r.endAt && r.round < L.race.targets.length;
  }
  // Called by the model whenever a day begins (also on restart).
  onRoundStart(game) {
    this.update(game.round);
    // The chef visit starts with the first day you play once it is available.
    if (this.michelinReady) this.startMichelin();
    game.rat = this.michelinActive ? this.makeRat(game) : null;
    game.schoolTrip = this.schoolActive;
  }
  // ---------------- Michelin Chef ----------------
  makeRat(game) {
    const level = this.d.michelin.level,
      owned = game.owned,
      seed = hash(game.round + ":" + level + ":" + this.d.michelin.startAt);
    const station = owned[seed % owned.length];
    return {
      station,
      level,
      dishes: this.ratDishes(game, level, seed),
      served: [],
      done: false,
      left: 0,
    };
  }
  ratDishes(game, level, seed) {
    const pool = game.availableFoods
      .filter((f) => game.servable(f))
      .sort((a, b) => (L.race.paws[b] || 1) - (L.race.paws[a] || 1));
    const count = L.michelin.dishes[level],
      easy = pool.filter((f) => (L.race.paws[f] || 1) <= 2),
      out = [];
    // Higher levels lean on the slow dishes: fish skewers, chicken, smoothies.
    const hardShare = [0, 0.34, 0.5, 0.6, 0.72][level];
    for (let k = 0; k < count; k++) {
      const r = hash(seed + ":" + k) / 4294967296,
        part =
          level === 0 && easy.length
            ? easy
            : r < hardShare
              ? pool.slice(0, Math.max(1, Math.ceil(pool.length / 2)))
              : pool;
      out.push(part[hash(seed + "f" + k) % part.length]);
    }
    return out.sort((a, b) => pool.indexOf(a) - pool.indexOf(b));
  }
  ratLevelDone(level) {
    const m = this.d.michelin;
    if (m.level !== level) return null;
    m.level++;
    if (m.level >= 5) m.wins++;
    const text = this.grant(L.michelin.rewards[level]);
    this.addPaws(L.michelin.levelPaws, false);
    this.notify(`Chef Rat level ${level + 1} complete! ${text}`);
    return text;
  }
  // ---------------- School trip ----------------
  pile(station) {
    return this.d.school.piles[station] || 0;
  }
  dropCandy(station) {
    if (!this.schoolActive) return 0;
    const s = this.d.school,
      n = L.school.perFeed * (s.double ? 2 : 1),
      before = this.pile(station);
    s.piles[station] = Math.min(L.school.maxPile, before + n);
    this.changed();
    return s.piles[station] - before;
  }
  collectCandy(station) {
    if (!this.pile(station)) return false;
    const s = this.d.school;
    s.piles[station]--;
    s.candy++;
    this.count("candy");
    this.changed();
    return true;
  }
  schoolTierReady(i) {
    const tier = L.school.tiers[i], s = this.d.school;
    return !!tier && s.candy >= tier.need && !s.tiers.includes(i);
  }
  get schoolReadyCount() {
    return L.school.tiers.filter((_, i) => this.schoolTierReady(i)).length;
  }
  claimSchoolTier(i) {
    if (!this.schoolTierReady(i)) return false;
    const reward = L.school.tiers[i].reward;
    this.d.school.tiers.push(i);
    this.grant(reward);
    this.changed();
    return reward;
  }
  // ---------------- Zoo Race + paws ----------------
  pawsFor(food, mood) {
    return (L.race.paws[food] || 1) + (mood === "show" ? L.race.showBonus : 0);
  }
  addPaws(n, order = true) {
    this.count("paws", n);
    if (!this.raceActive) return;
    const r = this.d.race;
    r.paws += n;
    if (order) r.orders++;
    const target = L.race.targets[r.round];
    if (r.paws >= target) {
      const place = this.standings().findIndex((x) => x.player) + 1;
      const reward = L.race.rewards(r.round)[place - 1];
      r.results.push({ round: r.round, place });
      const text = this.grant(reward);
      this.notify(`Race ${r.round + 1}: ${["1st", "2nd", "3rd"][place - 1]} place! ${text}`);
      r.round++;
      r.paws = 0;
      r.orders = 0;
    }
    this.changed();
  }
  // Bots move with your orders, so leaving the game never loses a race.
  standings() {
    const r = this.d.race,
      target = L.race.targets[Math.min(r.round, L.race.targets.length - 1)];
    const rows = RACERS.map((bot, k) => {
      const wobble =
          ((hash(r.startAt + bot.name + r.round + ":" + r.orders) % 100) / 100 - 0.5) *
          2,
        raw = Math.floor(
          L.race.factors[k] * r.orders * L.race.perOrder + wobble + k * 0.01,
        );
      let paws = Math.max(0, Math.min(target, raw));
      // Only the two fastest bots can ever finish ahead of you.
      if (k >= 2) paws = Math.min(paws, Math.max(0, Math.min(r.paws, target) - 1));
      return { ...bot, paws, key: k };
    });
    rows.push({ name: "You", avatar: "tram", paws: Math.min(r.paws, target), player: true, key: -1 });
    return rows.sort((a, b) => b.paws - a.paws || (a.player ? -1 : b.player ? 1 : a.key - b.key));
  }
  // ---------------- Keeper Goals (7 days) ----------------
  ensureGoals() {
    const now = this.now();
    let g = this.d.goals;
    if (!g || now >= calendarAfter(g.start, L.goals.days)) {
      g = this.d.goals = {
        start: dayStartMs(now),
        taskSet: 2,
        c: { login: 0, served: 0, shows: 0, poop: 0, stars: 0, chests: 0, gems: 0, paws: 0, water: 0 },
        logins: [],
        claimed: {},
        points: 0,
        track: [],
      };
      this.viewDay = 0;
    }
    g.taskSet ??= 1;
    for (const id of ["cooked", "coins", "fish", "candy"]) g.c[id] ??= 0;
    const key = dayKey(now);
    if (!g.logins.includes(key)) {
      g.logins.push(key);
      g.c.login = g.logins.length;
      this.meta.revision++;
    }
  }
  count(id, n = 1) {
    this.ensureGoals();
    const c = this.d.goals.c;
    if (!(id in c)) return;
    c[id] += n;
    // tell the play screen about the first open goal this moved (2.8.5)
    if (typeof dispatchEvent !== "function" || !n) return;
    for (let day = 1; day <= this.goalDay; day++)
      for (let i = 0; i < this.goalTasks[day - 1].length; i++) {
        const t = this.task(day, i);
        if (t.id !== id || t.claimed || c[id] - n >= t.need) continue;
        dispatchEvent(
          new CustomEvent("zoo-goal", {
            detail: { id, value: t.value, need: t.need, done: t.done, text: GOAL_TEXT[id](t.need), art: GOAL_ICON[id] },
          }),
        );
        return;
      }
  }
  get goalDay() {
    return Math.max(1, Math.min(L.goals.days, calendarDay(this.now()) - calendarDay(this.d.goals.start) + 1));
  }
  get goalTasks() {
    return this.d.goals.taskSet === 2 ? L.goals.tasks : L.goals.legacyTasks;
  }
  goalUnlockAt(day) {
    return calendarAfter(this.d.goals.start, day - 1);
  }
  goalEndsAt() {
    return this.goalUnlockAt(L.goals.days + 1);
  }
  task(day, i) {
    const [id, need, points, reward] = this.goalTasks[day - 1][i];
    const value = this.d.goals.c[id] || 0;
    return {
      id,
      need,
      points,
      reward,
      value: Math.min(need, value),
      done: value >= need,
      claimed: !!this.d.goals.claimed[day + ":" + i],
      locked: day > this.goalDay,
    };
  }
  claimGoal(day, i) {
    const t = this.task(day, i);
    if (!t.done || t.claimed || t.locked) return false;
    const g = this.d.goals;
    g.claimed[day + ":" + i] = true;
    g.points += t.points;
    this.meta.addXp(B.zooLevel.xp.goal);
    const text = this.grant(t.reward);
    this.notify(`+${t.points} Keeper XP · ${text}`);
    this.changed();
    return true;
  }
  // 2.10 · track rewards wait on the bar until the player taps them
  trackReady(k) {
    const g = this.d.goals,
      m = L.goals.track[k];
    return !!m && g.points >= m.need && !g.track.includes(k);
  }
  claimTrack(k) {
    if (!this.trackReady(k)) return false;
    const g = this.d.goals,
      r = { ...L.goals.track[k].reward },
      items = [];
    g.track.push(k);
    if (r.foodBox) items.push({ art: "foodbox", label: "Food box", value: r.foodBox });
    if (r.coins) items.push({ art: "coin", label: "Coins", value: r.coins });
    if (r.gems) items.push({ art: "gem", label: "Gems", value: r.gems });
    if (r.chest) items.push({ art: "chest" + r.chest, label: r.chest[0].toUpperCase() + r.chest.slice(1) + " chest", value: 1 });
    const text = this.grant(r, { reveal: false });
    items.push(...this.lastGrantedCostumes);
    this.meta.queueReward("Keeper reward!", r.chest || "gold", items);
    this.notify(`Keeper reward · ${text}`);
    this.changed();
    return true;
  }
  get goalBadges() {
    let n = 0;
    for (let day = 1; day <= this.goalDay; day++)
      for (let i = 0; i < 5; i++) {
        const t = this.task(day, i);
        if (t.done && !t.claimed) n++;
      }
    for (let k = 0; k < L.goals.track.length; k++) if (this.trackReady(k)) n++;
    return n;
  }
  // ---------------- ads: only to extend a running day ----------------
  get adsLeft() {
    const key = dayKey(this.now());
    if (this.d.ads.key !== key) this.d.ads = { key, used: 0 };
    return L.ads.perDay - this.d.ads.used;
  }
  useAd() {
    if (this.adsLeft <= 0) return false;
    this.d.ads.used++;
    this.changed();
    return true;
  }
  // ---------------- food boxes ----------------
  get boxCount() {
    return this.d.boxes.basic + this.d.boxes.smart;
  }
  // 2.10 · a box serves L.foodBox.dishes dishes, one per tap; the crate shows boxes, not dishes
  get crateCount() {
    return this.boxCount + ((this.d.boxes.open || 0) > 0 ? 1 : 0);
  }
  useBoxDish() {
    const b = this.d.boxes;
    if (!((b.open || 0) > 0)) {
      if (!this.takeBox()) return false;
      b.open = L.foodBox.dishes || 3;
    }
    b.open--;
    this.changed();
    return true;
  }
  takeBox() {
    const b = this.d.boxes;
    if (b.smart > 0) {
      b.smart--;
      this.changed();
      return "smart";
    }
    if (b.basic > 0) {
      b.basic--;
      this.changed();
      return "basic";
    }
    return null;
  }
  buyBox() {
    if (!this.meta.spend(L.foodBox.gems)) return false;
    this.d.boxes.basic++;
    this.changed();
    return true;
  }
  // ---------------- costumes ----------------
  migrateAccessories() {
    const d = this.meta.data,
      c = this.d.costumes;
    if (this.d.migrated) return;
    const map = { crown: "crown", "raccoon-scarf": "party", "giraffe-scarf": "flower", yuzu: "yuzu", bow: "bow", glasses: "glasses" };
    for (const id of d.accessories || []) if (map[id]) c[map[id]] ||= { copies: 0 };
    for (const [species, id] of Object.entries(d.equipped || {}))
      d.equipped[species] = id && map[id] ? map[id] : id && costumeById(id) ? id : null;
    this.d.migrated = true;
  }
  rollCostume(seed) {
    const pool = COSTUMES.filter((c) => c.odds > 0),
      total = pool.reduce((n, c) => n + c.odds, 0);
    let r = seed % total;
    for (const c of pool) {
      if (r < c.odds) return c.id;
      r -= c.odds;
    }
    return pool[0].id;
  }
  addCostume(id) {
    const c = this.d.costumes;
    if (c[id]) c[id].copies++;
    else c[id] = { copies: 0 };
    this.changed();
  }
  level(id) {
    const c = this.d.costumes[id];
    if (!c) return 0;
    const levels = L.costumes.levels;
    let lv = 1;
    for (let k = 1; k < levels.length; k++) if (c.copies >= levels[k]) lv = k + 1;
    return lv;
  }
  get maxLevel() {
    return L.costumes.levels.length;
  }
  buyCostumeBox() {
    if (!this.meta.spend(L.costumes.boxGems)) return false;
    const id = this.rollCostume(hash(this.now() + ":box:" + Object.keys(this.d.costumes).length + ":" + this.meta.revision));
    const fresh = !this.d.costumes[id];
    this.addCostume(id);
    this.d.costumeLog = { id, fresh, level: this.level(id), at: this.now() };
    this.meta.queueReward(fresh ? "A new costume!" : "Costume upgraded!", "giant", [{ art: costumeById(id).art, label: costumeById(id).name, value: fresh ? "New" : "+1 copy" }]);
    this.notify(`${costumeById(id).name}${fresh ? " · new!" : " · +1 copy"}`);
    return id;
  }
  wear(id, species) {
    const eq = this.meta.data.equipped;
    if (!this.d.costumes[id] || !(species >= 0 && species < 6)) return false;
    eq[species] = eq[species] === id ? null : id;
    this.changed();
    return true;
  }
  hasTrick(species) {
    const id = this.meta.data.equipped[species];
    return !!id && this.level(id) >= this.maxLevel;
  }
  // ---------------- packages (prototype purchases) ----------------
  purchase(id) {
    if (id === L.school.pack.id) {
      if (!this.schoolActive || this.d.school.double) return false;
      this.d.school.double = true;
      this.notify("Lollipops ×2 for this school trip (prototype)");
      return true;
    }
    if (id === L.foodBox.pack.id) {
      this.d.boxes.smart += L.foodBox.pack.count;
      this.meta.queueReward("Ready to serve!", "gold", [{ art: "foodbox", label: "Food boxes", value: L.foodBox.pack.count }]);
      this.notify(`+${L.foodBox.pack.count} chef food boxes (prototype)`);
      return true;
    }
    return false;
  }
  // Test helper: start any event right now.
  force(kind) {
    if (kind === "michelin") this.startMichelin();
    if (kind === "school") this.startSchool();
    if (kind === "race") this.startRace();
    this.changed();
  }
  snapshot() {
    return clone(this.d);
  }
}
