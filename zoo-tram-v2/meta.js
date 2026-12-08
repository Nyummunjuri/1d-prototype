import { BALANCE as B } from "./balance.js";
import { ZooLive } from "./live.js";
const clone = (value) => JSON.parse(JSON.stringify(value));
export function dayKey(now) {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function weekStart(now) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}
function hash(text) {
  let v = 2166136261;
  for (const c of String(text)) v = Math.imul(v ^ c.charCodeAt(0), 16777619);
  return v >>> 0;
}
export const QUESTS = B.dailyQuests;
const NAMES = [
  "Mochi",
  "Oliver",
  "Bamboo",
  "Mia",
  "Coco",
  "Theo",
  "Poppy",
  "Leo",
  "Maple",
  "Isla",
  "Sunny",
  "Kai",
  "Peanut",
  "Ava",
  "Otis",
  "Luna",
  "Milo",
  "Willow",
  "Pip",
];
const AVATARS = [
  "🐨",
  "🐼",
  "🦊",
  "🐱",
  "🐻",
  "🐸",
  "🐹",
  "🐰",
  "🐥",
  "🦉",
  "🐶",
  "🐯",
  "🐵",
  "🦦",
  "🐧",
  "🐳",
  "🦋",
  "🐢",
  "🐝",
];
export class ZooMeta {
  constructor(game, saved, clock = () => Date.now()) {
    this.game = game;
    this.clock = clock;
    this.notices = [];
    this.revision = 0;
    this.offset = Number(saved?.debugOffset) || 0;
    const now = clock();
    this.data = {
      version: 1,
      gems: B.gemsStart,
      daily: null,
      weekly: null,
      chests: [],
      rewardReveals: [],
      nextReveal: 1,
      nextChest: 1,
      facilities: {},
      boosts: { snack: 0, broom: 0, bell: 0, turbo: 0 },
      robotUntil: 0, // 2.12 · poop robot works until this time (ms)
      robotTrial: false,
      selectedBoost: null,
      accessories: [],
      equipped: {},
      parts: 0,
      polar: false,
      purchases: {},
      leagueTier: 0,
      leagueReward: null,
      lastSeen: now,
      offlineOffer: 0,
      lastClock: now,
    };
    if (saved && typeof saved === "object") {
      Object.assign(this.data, clone(saved));
      this.data.facilities = { ...saved.facilities };
      this.data.boosts = {
        snack: 0,
        broom: 0,
        bell: 0,
        turbo: 0,
        ...saved.boosts,
      };
      this.data.equipped = { ...saved.equipped };
      this.data.purchases = { ...saved.purchases };
    }
    this.data.gems = Math.max(0, Number(this.data.gems) || 0);
    this.rollover();
    this.live = new ZooLive(this);
    // 2.8.8 · Zoo Level. Older saves get a level from what they already
    // played, and keep every feature they could already use.
    if (!this.data.zoo) {
      const days = Math.max(0, (game.nextDay || 1) - 1),
        veteran = !!saved && (days > 0 || game.stars > 0);
      this.data.zoo = { level: 1, xp: 0, legacy: [] };
      if (veteran) {
        let xp = game.stars * B.zooLevel.xp.star + days * 25;
        while (xp >= B.zooLevel.need(this.data.zoo.level)) xp -= B.zooLevel.need(this.data.zoo.level++);
        this.data.zoo.xp = xp;
        const day = days + 1;
        this.data.zoo.legacy = ["facilities", "boosts", ...(day >= 3 ? ["school"] : []), ...(day >= 4 ? ["michelin"] : []), ...(day >= 5 ? ["race"] : [])];
      }
    }
  }
  get level() {
    return this.data.zoo.level;
  }
  get levelNeed() {
    return B.zooLevel.need(this.data.zoo.level);
  }
  unlocked(feature) {
    return this.data.zoo.level >= (B.zooLevel.unlock[feature] ?? 1) || this.data.zoo.legacy.includes(feature);
  }
  unlocksAt(level) {
    return Object.entries(B.zooLevel.unlock).filter(([, lv]) => lv === level).map(([k]) => k);
  }
  addXp(n) {
    if (!(n > 0)) return;
    const z = this.data.zoo;
    z.xp += n;
    while (z.xp >= B.zooLevel.need(z.level)) {
      z.xp -= B.zooLevel.need(z.level);
      z.level++;
      const reward = B.zooLevel.reward(z.level),
        items = [];
      if (reward.coins) items.push({ art: "coin", label: "Coins", value: reward.coins });
      if (reward.gems) items.push({ art: "gem", label: "Gems", value: reward.gems });
      if (reward.chest) items.push({ art: "chest" + reward.chest, label: reward.chest[0].toUpperCase() + reward.chest.slice(1) + " chest", value: 1 });
      for (const f of this.unlocksAt(z.level)) {
        const [art, label] = B.zooLevel.unlockInfo[f];
        items.push({ art, label, value: "New" });
      }
      if (reward.chest && this.data.chests.length >= B.chestSlots) {
        // no free slot: the chest opens on the spot instead of being lost
        const c = B.chests[reward.chest];
        items.splice(items.findIndex((it) => it.label.endsWith("chest")), 1,
          { art: "coin", label: "Chest coins", value: c.coins }, { art: "gem", label: "Chest gems", value: c.gems });
        reward.coins = (reward.coins || 0) + c.coins;
        reward.gems = (reward.gems || 0) + c.gems;
        delete reward.chest;
      }
      this.live.grant(reward, { reveal: false });
      this.queueReward("Zoo Level " + z.level + "!", reward.chest || "gold", items);
      this.notify("Zoo Level " + z.level + "!");
    }
    this.changed();
  }
  // Every gem sink goes through here so Keeper Goals can count spending.
  spend(gems) {
    if (gems < 0 || this.data.gems < gems) return false;
    this.data.gems -= gems;
    this.live?.count("gems", gems);
    this.changed();
    return true;
  }
  now() {
    const n = this.clock() + this.offset;
    return Math.max(n, this.data.lastClock || n);
  }
  changed() {
    this.revision++;
  }
  notify(text) {
    this.notices.push(text);
    this.changed();
  }
  queueReward(title, chest, items) {
    this.data.rewardReveals.push({ id: this.data.nextReveal++, title, chest, items });
    this.changed();
  }
  dismissReward(id) {
    if (this.data.rewardReveals[0]?.id !== id) return false;
    this.data.rewardReveals.shift(); this.changed(); return true;
  }
  rollover() {
    const n = this.now(),
      today = dayKey(n),
      week = weekStart(n);
    if (this.data.daily?.key !== today) {
      const quests = [...QUESTS]
        .sort((a, b) => hash(today + a.id) - hash(today + b.id))
        .slice(0, 3)
        .map((q) => ({ ...q, value: 0, claimed: false }));
      this.data.daily = { key: today, quests, allReward: false, ads: 0 };
      this.changed();
    }
    // 2.12: water care is gone; swap a saved water quest for one the player can do
    const qs = this.data.daily?.quests;
    if (qs?.some((q) => !QUESTS.some((d) => d.id === q.id))) {
      const spare = QUESTS.filter((d) => !qs.some((q) => q.id === d.id));
      this.data.daily.quests = qs.map((q) =>
        QUESTS.some((d) => d.id === q.id) ? q : { ...spare.shift(), value: 0, claimed: false },
      );
      this.changed();
    }
    if (this.data.weekly?.start !== week) {
      this.data.weekly = { start: week, stars: 0, claimed: [] };
      this.changed();
    }
    this.data.lastClock = n;
  }
  record(id, amount = 1) {
    this.rollover();
    this.live?.count(id, amount);
    const xp = B.zooLevel.xp[id];
    if (xp && this.data.zoo) this.addXp(xp * amount);
  }
  claimQuest(id) {
    this.rollover();
    const q = this.data.daily.quests.find((q) => q.id === id);
    if (!q || q.claimed || q.value < q.target) return false;
    q.claimed = true;
    this.game.coins += B.questReward.coins;
    this.data.gems += B.questReward.gems;
    if (
      this.data.daily.quests.every((q) => q.claimed) &&
      !this.data.daily.allReward
    ) {
      this.data.daily.allReward = true;
      this.addChest("silver");
    }
    this.changed();
    return true;
  }
  claimWeekly(target) {
    this.rollover();
    const w = this.data.weekly;
    if (
      !B.weeklyGoals.includes(target) ||
      w.stars < target ||
      w.claimed.includes(target)
    )
      return false;
    w.claimed.push(target);
    if (target === B.weeklyGoals[0]) {
      const item = B.accessories.find(
        (a) => !this.data.accessories.includes(a.id),
      );
      if (item) this.data.accessories.push(item.id);
      else this.data.parts += B.accessoryParts;
    } else this.data.gems += B.weeklyGems;
    this.changed();
    return true;
  }
  get badges() {
    return (
      this.data.daily.quests.filter((q) => q.value >= q.target && !q.claimed)
        .length +
      B.weeklyGoals.filter(
        (n) =>
          this.data.weekly.stars >= n && !this.data.weekly.claimed.includes(n),
      ).length
    );
  }
  finish(summary) {
    this.rollover();
    if (summary.early) return;
    this.data.weekly.stars += summary.roundStars;
    this.addXp(summary.roundStars * B.zooLevel.xp.star);
    this.live.count("stars", summary.roundStars);
    if (summary.enclosures.every((e) => e.stars >= 2)) this.record("happyDay");
    const stars = Math.round(
      summary.enclosures.reduce((n, e) => n + e.stars, 0) /
        summary.enclosures.length,
    );
    // Sunday's night zoo closes the week with a giant chest.
    const type = summary.weekEnd
      ? "giant"
      : stars >= 3
        ? "gold"
        : stars >= 2
          ? "silver"
          : stars >= 1
            ? "wood"
            : null;
    summary.chest = type ? this.addChest(type) : null;
    summary.chestFull = !!type && !summary.chest;
    summary.chestType = type;
    const race = this.live.d.race;
    summary.race = this.live.raceActive
      ? { round: race.round, paws: race.paws, place: this.live.standings().findIndex((r) => r.player) + 1 }
      : null;
    this.changed();
  }
  canUnlockPolar() {
    const p = B.polar;
    return (
      !this.data.polar &&
      this.unlocked("polar") &&
      this.game.coins >= p.coins
    );
  }
  unlockPolar() {
    if (!this.canUnlockPolar()) return false;
    this.game.coins -= B.polar.coins;
    this.data.polar = true;
    this.notify("Polar unlocked! A new adventure is coming soon.");
    return true;
  }
  addChest(type) {
    if (!B.chests[type] || this.data.chests.length >= B.chestSlots) {
      this.notify("Chest slots full · make room for the next reward");
      return false;
    }
    const chest = { id: this.data.nextChest++, type, finishAt: null };
    this.data.chests.push(chest);
    // first chest ever: unlocks by itself in seconds, starting once it lands in its slot
    if (!this.data.chestTutorialDone) chest.autoStart = true;
    this.changed();
    return type;
  }
  startChest(id) {
    const c = this.data.chests.find((c) => c.id === id),
      now = this.now();
    if (
      !c ||
      c.finishAt !== null ||
      this.data.chests.some((c) => c.finishAt > now)
    )
      return false;
    const tutorial = !this.data.chestTutorialDone;
    if (tutorial) c.tutorial = true; // 2.10.1: the lesson chest carries no coins
    c.finishAt = now + (tutorial ? B.tutorialChestSeconds * 1000 : B.chests[c.type].minutes * 60000);
    this.data.chestTutorialDone = true;
    this.changed();
    return true;
  }
  kickTutorialChest() {
    const c = this.data.chests.find((c) => c.autoStart);
    if (!c) return false;
    delete c.autoStart;
    return this.startChest(c.id);
  }
  // chest ads are separate from the "extend the day" ads
  get chestAdsLeft() {
    const key = new Date(this.now()).toDateString();
    if (this.data.chestAds?.key !== key) this.data.chestAds = { key, used: 0 };
    return Math.max(0, B.chestAdsPerDay - this.data.chestAds.used);
  }
  chestCost(c) {
    return Math.ceil(
      Math.max(
        0,
        (c.finishAt ?? this.now() + B.chests[c.type].minutes * 60000) -
          this.now(),
      ) /
        60000 /
        B.gemMinutes,
    );
  }
  speedChest(id, ad = false) {
    const c = this.data.chests.find((c) => c.id === id);
    if (!c || c.finishAt === null || c.finishAt <= this.now()) return false;
    const cost = this.chestCost(c);
    if (ad) c.finishAt = Math.max(this.now(), c.finishAt - B.adMinutes * 60000);
    else if (this.spend(cost)) c.finishAt = this.now();
    else return false;
    this.changed();
    return true;
  }
  openChest(id) {
    const c = this.data.chests.find((c) => c.id === id);
    if (!c || c.finishAt === null || c.finishAt > this.now()) return false;
    this.data.chests = this.data.chests.filter((x) => x !== c);
    this.live.count("chests");
    const reward = { ...B.chests[c.type], coins: c.tutorial ? B.tutorialChestCoins : B.chests[c.type].coins };
    this.game.coins += reward.coins;
    this.data.gems += reward.gems;
    const boost = Object.keys(B.boosts)[hash(c.id + c.type) % Object.keys(B.boosts).length];
    // 2.12 · the first chest brings the poop robot for a free trial
    const robot = c.tutorial && this.grantRobot(B.robot.trialMinutes * 60000, true);
    this.data.boosts[boost]++;
    // Gold and giant chests carry a costume instead of the old accessory parts.
    const costume =
      c.type === "gold" || c.type === "giant"
        ? " · " + this.live.grant({ costumeBox: c.type === "giant" ? 2 : 1 }, { reveal: false })
        : "";
    this.notify(
      `${c.type} chest · ${reward.coins ? `+${reward.coins} coins · ` : ""}+${reward.gems} gems · ${B.boosts[boost].name}${costume}`,
    );
    this.queueReward(`${c.type[0].toUpperCase() + c.type.slice(1)} chest`, c.type, [
      ...(reward.coins ? [{ art: "coin", label: "Coins", value: reward.coins }] : []),
      { art: "gem", label: "Gems", value: reward.gems },
      ...(robot ? [{ art: "robot", label: "Poop robot · free trial", value: B.robot.trialMinutes + " min" }] : []),
      { art: { snack: "cookie", broom: "broom", bell: "bell", turbo: "fire" }[boost], label: B.boosts[boost].name, value: 1 },
      ...(costume ? this.live.lastGrantedCostumes : []),
    ]);
    return { ...reward, boost };
  }
  // ---- 2.12 · poop robot -------------------------------------------
  get robotActive() {
    return (this.data.robotUntil || 0) > this.now();
  }
  get robotLeft() {
    return Math.max(0, (this.data.robotUntil || 0) - this.now());
  }
  grantRobot(ms, trial = false) {
    if (trial && this.data.robotTrial) return false;
    if (trial) this.data.robotTrial = true;
    else this.data.robotPaid = true;
    this.data.robotUntil = Math.max(this.now(), this.data.robotUntil || 0) + ms;
    this.changed();
    return true;
  }
  buyRobot() {
    if (!this.spend(B.robot.gemPrice)) return false;
    this.grantRobot(B.robot.gemDays * 86400000);
    this.queueReward("Poop robot", "silver", [{ art: "robot", label: "Poop robot", value: B.robot.gemDays + " day" }]);
    return true;
  }
  facilityCost(type) {
    return Math.round(
      B.facilities[type].cost *
        B.facilityGrowth ** (this.data.facilities[type]?.level || 0),
    );
  }
  buyFacility(type) {
    const spec = B.facilities[type],
      f = this.data.facilities[type],
      cost = spec && this.facilityCost(type);
    if (
      !spec ||
      (type === "souvenir" && !this.unlocked("souvenir")) ||
      this.game.stars < spec.stars ||
      this.game.coins < cost ||
      f?.finishAt ||
      f?.level >= spec.max
    )
      return false;
    this.game.coins -= cost;
    this.data.facilities[type] = {
      ...f,
      level: f?.level || 0,
      finishAt: this.now() + (!f?.level && spec.firstMinutes != null ? spec.firstMinutes : spec.minutes) * 60000,
    };
    this.update();
    this.changed();
    return true;
  }
  speedFacility(type, ad = false) {
    const f = this.data.facilities[type];
    if (!f?.finishAt || f.finishAt <= this.now()) return false;
    const cost = Math.ceil((f.finishAt - this.now()) / 60000 / B.gemMinutes);
    if (ad) f.finishAt -= B.adMinutes * 60000;
    else if (this.spend(cost)) f.finishAt = this.now();
    else return false;
    this.update();
    this.changed();
    return true;
  }
  // ---- 2.13 · shops fill up in real time (idle / offline reward), up to B.offlineHours of income ----
  facilityRate(type) {
    return B.facilities[type].offline * (this.data.facilities[type]?.level || 0);
  }
  facilityCap(type) {
    return this.facilityRate(type) * B.offlineHours;
  }
  accrueFacilities() {
    const now = this.now();
    for (const [type, f] of Object.entries(this.data.facilities)) {
      if (!f.level) continue;
      if (!f.tick) f.tick = f.completedAt || now;
      const rate = this.facilityRate(type);
      f.stored = Math.min(this.facilityCap(type), (f.stored || 0) + (Math.max(0, now - f.tick) / 3600000) * rate);
      f.tick = now;
    }
  }
  facilityStored(type) {
    return Math.floor(this.data.facilities[type]?.stored || 0);
  }
  facilityFull(type) {
    const cap = this.facilityCap(type);
    return cap > 0 && (this.data.facilities[type]?.stored || 0) >= cap - 0.5;
  }
  collectFacility(type) {
    this.accrueFacilities();
    const f = this.data.facilities[type],
      coins = Math.floor(f?.stored || 0);
    if (!coins) return 0;
    f.stored -= coins;
    this.game.coins += coins;
    this.record("coins", coins);
    this.changed();
    return coins;
  }
  update() {
    this.rollover();
    this.accrueFacilities();
    this.live?.update(this.game.round || 1);
    for (const [type, f] of Object.entries(this.data.facilities))
      if (f.finishAt && f.finishAt <= this.now()) {
        this.accrueFacilities();
        f.level++;
        f.completedAt = f.finishAt;
        f.finishAt = null;
        f.tick = f.tick || this.now();
        this.notify(B.facilities[type].name + " is ready!");
      }
    const ready = this.data.chests
      .map((c) => c.finishAt !== null && c.finishAt <= this.now())
      .join();
    if (ready !== this.readyKey) {
      this.readyKey = ready;
      this.changed();
    }
  }
  // 2.13 · no "welcome back" coin popup: the shops keep what they earned until the player taps them
  collectOfflineOnReturn() {
    this.update();
    this.data.offlineOffer = 0;
    this.data.lastSeen = this.now();
    this.changed();
    return 0;
  }
  claimOffline(double = false) {
    const coins = this.data.offlineOffer;
    if (!coins) return false;
    this.data.offlineOffer = 0;
    this.game.coins += coins * (double ? 2 : 1);
    this.changed();
    return true;
  }
  heartbeat() {
    this.data.lastSeen = this.now();
  }
  buyBoost(id) {
    const b = B.boosts[id];
    if (!b || !this.spend(b.price)) return false;
    this.data.boosts[id]++;
    this.changed();
    return true;
  }
  selectBoost(id) {
    if (id && (!B.boosts[id] || this.data.boosts[id] < 1)) return false;
    this.data.selectedBoost = this.data.selectedBoost === id ? null : id;
    this.changed();
    return true;
  }
  consumeBoost() {
    const id = this.data.selectedBoost;
    if (!id || !B.boosts[id] || this.data.boosts[id] < 1) return null;
    this.data.boosts[id]--;
    this.data.selectedBoost = null;
    this.changed();
    return id;
  }
  purchase(id) {
    const pack = B.packs.find((p) => p.id === id);
    if (pack) this.data.gems += pack.gems;
    else if (id === "starter" && !this.data.purchases.starter) {
      this.game.coins += B.starter.coins;
      this.data.gems += B.starter.gems;
      this.live.royalCrown(0);
    } else if (id === "removeAds" && !this.data.purchases.removeAds) {
    } else if (id === B.robot.pack.id) {
      this.grantRobot(B.robot.pack.days * 86400000);
      this.queueReward("Purchased (prototype)", "silver", [{ art: "robot", label: "Poop robot", value: B.robot.pack.days + " days" }]);
      this.notify("Purchased (prototype)");
      return true;
    } else if (this.live.purchase(id)) return true;
    else return false;
    this.data.purchases[id] = true;
    this.queueReward("Purchased (prototype)", id === "starter" ? "gold" : "silver", id === "starter" ? [
      { art: "coin", label: "Coins", value: B.starter.coins }, { art: "gem", label: "Gems", value: B.starter.gems }, { art: "crown", label: "Lion crown · spin show", value: "MAX" }
    ] : pack ? [{ art: "gem", label: "Gems", value: pack.gems }] : [{ art: "noads", label: "Remove Ads", value: 1 }]);
    this.notify("Purchased (prototype)");
    return true;
  }
  buyAccessory(id, parts = false) {
    const a = B.accessories.find((a) => a.id === id);
    if (!a || this.data.accessories.includes(id)) return false;
    if (parts) {
      if (this.data.parts < B.accessoryParts) return false;
      this.data.parts -= B.accessoryParts;
    } else {
      if (!this.spend(a.price)) return false;
    }
    this.data.accessories.push(id);
    this.changed();
    return true;
  }
  equip(id) {
    const a = B.accessories.find((a) => a.id === id);
    if (!a || !this.data.accessories.includes(id)) return false;
    this.data.equipped[a.species] =
      this.data.equipped[a.species] === id ? null : id;
    this.changed();
    return true;
  }
  get canAd() {
    return this.live.adsLeft > 0;
  }
  adReward(kind, id) {
    if (kind === "chest") {
      if (!this.chestAdsLeft || !this.speedChest(id, true)) return false;
      this.data.chestAds.used++;
      this.changed();
      return true;
    }
    if (!this.canAd) return false;
    let ok = false;
    if (kind === "facility") ok = this.speedFacility(id, true);
    if (kind === "offline") ok = this.claimOffline(true);
    if (!ok) return false;
    this.data.daily.ads++;
    this.changed();
    return true;
  }
  ranking(now = this.now(), weekly = this.data.weekly) {
    const elapsed = Math.max(
      0,
      Math.min(1, (now - weekly.start) / (7 * 86400000)),
    );
    const rows = NAMES.map((name, i) => {
      const seed = hash(weekly.start + name),
        target =
          B.league.botMin +
          (seed % (B.league.botMax - B.league.botMin)) *
            (1 + this.data.leagueTier * 0.35);
      const schedule = elapsed ** (0.7 + (seed % 65) / 100);
      return {
        name,
        avatar: AVATARS[i],
        stars: Math.floor(target * schedule),
        key: i,
      };
    });
    rows.push({
      name: "You",
      avatar: "🚋",
      stars: weekly.stars,
      player: true,
      key: -1,
    });
    rows.sort((a, b) => b.stars - a.stars || a.key - b.key);
    return [rows];
  }
  rank() {
    return this.ranking()[0].findIndex((r) => r.player) + 1;
  }
  skip(ms) {
    if (!Number.isFinite(ms) || ms < 0) return;
    this.offset += ms;
    this.data.debugOffset = this.offset;
    this.update();
    this.changed();
  }
  serialize() {
    return clone(this.data);
  }
}
