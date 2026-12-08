import { BALANCE as B } from "./balance.js";
import { packArt, hasPack } from "./pack-player.js";
import { icon, EVENT_ART } from "./icons.js";
import { RACERS, GOAL_TEXT, GOAL_ICON, COSTUMES, costumeById } from "./live.js";
const LIVE = B.live;
export const META_PHASE = 4;
// 2.6 · Visual-first meta UI. Pictures and numbers lead; short labels only.
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const chip = (name, n, cls = "") =>
  `<span class="ui-chip ${cls}">${icon(name)}<b>${n}</b></span>`;
const money = (n) => chip("coin", n, "coin"),
  gems = (n) => chip("gem", n, "gem");
const button = (action, label, attrs = "", disabled = false, cls = "") =>
  `<button class="ui-btn ${cls}" data-meta="${action}" ${attrs} ${disabled ? "disabled" : ""}>${label}</button>`;
const time = (deadline, now) =>
  `<span data-deadline="${deadline}">${duration(deadline - now)}</span>`;
const ring = (value, target, art) => {
  const p = Math.min(1, value / target),
    c = 2 * Math.PI * 22;
  return `<div class="ui-ring${p >= 1 ? " full" : ""}"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" class="track"/><circle cx="26" cy="26" r="22" class="bar" stroke-dasharray="${(p * c).toFixed(1)} ${c.toFixed(1)}"/></svg>${art}</div>`;
};
const CHEST_COLORS = {
  wood: ["#c89560", "#8c623d"],
  silver: ["#d5e5ef", "#7095ac"],
  gold: ["#ffdc63", "#d69a2e"],
  giant: ["#ad8be4", "#7051a5"],
};
function chestIcon(type) { return icon('chest' + type); }
const QUEST_ART = {
  shows: "star",
  served: "steak",
  poop: "broom",
  fish: "fish",
  happyDay: "heart",
  water: "water",
};
const BOOST_ART = { snack: "cookie", broom: "broom", bell: "bell", turbo: "fire" };
const ACCESSORY_ART = {
  crown: "crown",
  "raccoon-scarf": "scarf",
  "giraffe-scarf": "scarf",
  yuzu: "yuzu",
  bow: "bow",
  glasses: "glasses",
};
const ANIMAL_ICON = ["lion", "zebra", "giraffe", "capybara", "hyrax", "raccoon"];
const title = (art, text, sub = "") =>
  `<header class="ui-title">${art ? `<span class="ui-title-art">${icon(art)}</span>` : ""}<div><h2>${text}</h2>${sub ? `<p>${sub}</p>` : ""}</div></header>`;
export function duration(ms) {
  if (ms > 0 && ms < 60000) return Math.ceil(ms / 1000) + "s";
  const minutes = Math.ceil(Math.max(0, ms) / 60000);
  return minutes < 1
    ? "Ready!"
    : minutes < 60
      ? minutes + "m"
      : minutes >= 2880
        ? Math.floor(minutes / 1440) + "d " + Math.floor((minutes % 1440) / 60) + "h"
        : Math.floor(minutes / 60) + "h " + (minutes % 60) + "m";
}
export function metaNav(meta) {
  const live = meta.live,
    items = [
      // Goals and Race live on the event cards; Polar opens from its lock on the map
      ["costumes", "crown", "Costumes"],
      ["boosts", "bolt", "Boosts"],
      ["store", "bag", "Shop"],
    ].filter(([id]) => id !== "boosts" || meta.unlocked("boosts"));
  const badge = (id) =>
    (id === 'store' || id === 'events') && live.schoolReadyCount
      ? '<em class="school-ready-dot" aria-label="School trip reward ready"></em>'
      : id === "quests" && live.goalBadges
      ? `<em>${live.goalBadges}</em>`
      : id === "events" && (live.michelinActive || live.schoolActive)
        ? "<em class='hot'>!</em>"
        : id === "league" && live.raceActive
          ? "<em class='hot'>!</em>"
          : id === "store" && !meta.data.purchases.starter
            ? "<em class='hot'>!</em>"
            : "";
  return `<nav class="meta-nav ui-nav" aria-label="Zoo progress">${items
    .map(
      ([id, art, label]) =>
        `<button data-action="tab" data-tab="${id}" id="meta-${id}"><span class="ui-nav-art">${icon(art)}${badge(id)}</span><small>${label}</small></button>`,
    )
    .join("")}</nav>`;
}
export function chestDock(meta) {
  if (META_PHASE < 3) return "";
  const now = meta.now();
  return `<div class="chest-dock ui-chests" aria-label="Four chest slots">${Array.from(
    { length: 4 },
    (_, i) => {
      const c = meta.data.chests[i];
      if (!c)
        return `<div class="empty-chest"><span>${icon("plus")}</span><small>Free slot</small></div>`;
      const ready = c.finishAt !== null && c.finishAt <= now;
      return `<button class="chest-${c.type}${ready ? " ready" : ""}" data-action="tab" data-tab="chests" aria-label="${c.type} chest"><span>${chestIcon(c.type)}</span><small>${ready ? "Open!" : c.finishAt === null ? "Unlock" : time(c.finishAt, now)}</small></button>`;
    },
  ).join("")}</div>`;
}
export function metaSummary(summary, meta) {
  const ev = summary.event && B.events[summary.event];
  return `<div class="meta-summary ui-summary">${ev ? `<b class="ui-event">${icon(EVENT_ART[summary.event])} ${ev.name}</b>` : ""}<div class="ui-summary-row">${summary.facilityEarned ? `<span>${icon("cart")}+${summary.facilityEarned}</span>` : ""}${summary.chestFull ? `<span class="warn">${icon("chestwood")}Slots full</span>` : summary.chest ? `<span class="chest-${summary.chest}">${chestIcon(summary.chest)}${summary.chest}</span>` : ""}${summary.race ? `<span>${icon("race")}Race ${summary.race.round + 1} · #${summary.race.place}</span>` : ""}${summary.rat ? `<span class="${summary.rat.done ? "" : "warn"}">${icon("rat")}Lv${summary.rat.level + 1} ${summary.rat.done ? "✓" : "✗"}</span>` : ""}</div></div>`;
}
export function metaContent(tab, meta, game) {
  const d = meta.data,
    now = meta.now();
  if (tab === "debug")
    return `${title("clock", "Test clock", "Debug only. Advances real-time systems in this save.")}<div class="debug-grid">${[
      [15, "15 minutes"],
      [60, "1 hour"],
      [480, "8 hours"],
      [1440, "1 day"],
      [10080, "1 week"],
    ]
      .map(([n, t]) => button("skip", "+" + t, `data-id="${n}"`))
      .join("")}${button("debug-funds", "Test coins + stars")}</div>`;
  if (tab === "quests") return goalsTab(meta);
  if (tab === "level") return levelTab(meta);
  if (tab === "events") return eventsTab(meta, game);
  if (tab === "league") return raceTab(meta, game);
  if (tab === "costumes") return `${title("crown", "Costumes", "Dress your animals · share a wardrobe")}${costumeShop(meta, game)}`;
  if (tab === "polar") {
    const checks = [
      [meta.unlocked("polar"), "star", `Zoo Lv ${meta.level}/${B.zooLevel.unlock.polar}`],
      [game.coins >= B.polar.coins, "coin", `${B.polar.coins} coins`],
    ];
    return `<div class="polar-card ui-polar"><div class="ui-polar-art">${icon("snow")}</div><h2>${d.polar ? "Polar unlocked!" : "Polar"}</h2><p>${d.polar ? "Coming soon · your unlock is saved." : "Penguins and seals beyond the savanna"}</p>${d.polar ? "" : `<div class="ui-checks">${checks.map(([ok, art, label]) => `<div class="${ok ? "ok" : ""}">${icon(art)}<b>${label}</b>${ok ? icon("check") : ""}</div>`).join("")}</div>${button("polar", `Unlock ${icon("coin")}${B.polar.coins}`, "", !meta.canUnlockPolar(), "coin big")}`}</div>`;
  }
  if (tab === "chests")
    return `${title("chestwood", "Supply chests", "One unlock at a time")}<div class="ui-chest-list">${
      d.chests.length
        ? d.chests
            .map((c) => {
              const ready = c.finishAt !== null && c.finishAt <= now,
                active = c.finishAt > now,
                other = d.chests.some((x) => x !== c && x.finishAt > now),
                r = B.chests[c.type];
              return `<article class="ui-chest chest-${c.type}${ready ? " ready" : ""}"><div class="ui-chest-art">${chestIcon(c.type)}</div><div class="ui-chest-text"><b>${c.type[0].toUpperCase() + c.type.slice(1)} chest</b><div class="ui-loot">${money(c.tutorial ? B.tutorialChestCoins : r.coins)}${gems(r.gems)}${c.tutorial && !d.robotTrial ? `<span class="ui-chip">${icon("robot")}</span>` : ""}${c.type === "gold" || c.type === "giant" ? `<span class="ui-chip">${icon("party")}<b>${c.type === "giant" ? 2 : 1}</b></span>` : ""}</div><small>${c.finishAt === null ? r.minutes + " min" : ready ? "Ready to open" : time(c.finishAt, now)}</small></div><div class="ui-actions">${
                ready
                  ? button("open-chest", "Open", `data-id="${c.id}"`, false, "go")
                  : active
                    ? `${button("ad", `<span class="ad-tv">${icon("ad")}</span><span class="ad-txt"><b>−${B.adMinutes} min</b><small>${meta.chestAdsLeft} left today</small></span>`, `data-kind="chest" data-id="${c.id}"`, !meta.chestAdsLeft, "ad")}${button("speed-chest", `${icon("gem")}${meta.chestCost(c)}`, `data-id="${c.id}"`, d.gems < meta.chestCost(c), "gem")}`
                    : button("start-chest", "Unlock", `data-id="${c.id}"`, other, "go")
              }</div></article>`;
            })
            .join("")
        : `<p class="ui-empty">${chestIcon("wood")}<span>Finish a day with a star to earn a chest</span></p>`
    }</div>`;
  if (tab === "facilities")
    return `${title("cart", "Facilities", "Visitors buy treats · earns while you're away")}<div class="ui-cards">${Object.entries(
      B.facilities,
    )
      .map(([id, s]) => {
        const f = d.facilities[id] || { level: 0 },
          lvLock = id === "souvenir" && !meta.unlocked("souvenir"),
          locked = lvLock || game.stars < s.stars,
          cost = meta.facilityCost(id);
        return `<article class="ui-card facility${locked ? " locked" : ""}"><div class="ui-card-art ${id}">${icon(id === "cotton" ? "cart" : "gift")}${locked ? `<span class="ui-lock">${icon("lock")}${lvLock ? "Lv " + B.zooLevel.unlock.souvenir : s.stars + "★"}</span>` : ""}</div><b>${s.name}</b><div class="ui-pips">${Array.from({ length: s.max }, (_, k) => `<i class="${k < f.level ? "on" : ""}"></i>`).join("")}</div><small>${icon("coin")} ${s.offline * (f.level || 1)}/hour</small>${
          f.finishAt
            ? `<small class="ui-building">${icon("clock")}${time(f.finishAt, now)}</small><div class="ui-actions">${button("speed-facility", `${icon("gem")}${Math.ceil((f.finishAt - now) / 60000 / B.gemMinutes)}`, `data-id="${id}"`, d.gems < Math.ceil((f.finishAt - now) / 60000 / B.gemMinutes), "gem")}</div>`
            : button(
                "facility",
                f.level >= s.max ? "MAX" : `${f.level ? "Upgrade" : "Build"} ${icon("coin")}${cost}`,
                `data-id="${id}"`,
                f.level >= s.max || locked || game.coins < cost,
                "coin",
              )
        }</article>`;
      })
      .join("")}</div>`;
  if (tab === "boosts")
    return `${title("bolt", "Boosts", "Pick one before the day starts")}<div class="ui-cards boosts">${Object.entries(
      B.boosts,
    )
      .map(
        ([id, b]) =>
          `<article class="ui-card boost${d.selectedBoost === id ? " selected" : ""}"><div class="ui-card-art">${icon(BOOST_ART[id])}<span class="ui-count">×${d.boosts[id]}</span></div><b>${b.name}</b><small>${b.detail}</small><div class="ui-actions">${button("boost-select", d.selectedBoost === id ? "On ✓" : "Use", `data-id="${id}"`, !d.boosts[id], d.selectedBoost === id ? "on" : "go")}${button("boost-buy", `${icon("gem")}${b.price}`, `data-id="${id}"`, d.gems < b.price, "gem")}</div></article>`,
      )
      .join("")}</div>`;
  if (tab === "store")
    return `${title("bag", "Zoo shop", "Prototype store · no real payments")}${
      d.purchases.starter
        ? ""
        : `<article class="ui-offer"><div class="ui-ribbon">WELCOME PACK</div><div class="iap-hero">${packArt("iap_starter", '<img src="./assets/iap/starter-pack.webp" width="1200" height="800" alt="A crowned clay lion with a treasure chest, coins and gems">')}</div><h3>Starter Pack</h3><p class="iap-subtitle">A royal welcome to your zoo</p><div class="ui-offer-items"><div>${icon("coin")}<b>500</b></div><div>${icon("gems")}<b>30</b></div><div>${icon("crown")}<b>Lion crown</b></div></div><small>One-time offer</small>${button("purchase", B.starter.price, 'data-id="starter"', false, "buy big")}</article>`
    }${robotCard(meta, now)}<h3 class="ui-h3">${icon("gem")} Gems</h3><div class="gem-grid ui-gems">${B.packs
      .map(
        (p, i) =>
          `<button class="ui-gem-pack" data-meta="purchase" data-id="${p.id}"><span class="ui-gem-art">${packArt("iap_" + p.id, `<img src="./assets/iap/${p.id}.webp" width="512" height="512" alt="">`)}</span><b>${p.gems}</b><small>${p.price}</small></button>`,
      )
      .join("")}</div><article class="iap-food-offer">${packArt("iap_food_boxes", '<img src="./assets/iap/food-boxes.webp" width="1200" height="800" alt="Five food supply boxes">')}<div><h3>Ready to serve</h3><p>5 food boxes</p>${button("purchase", LIVE.foodBox.pack.price, `data-id="${LIVE.foodBox.pack.id}"`, false, "buy")}</div></article>${
      d.purchases.removeAds
        ? ""
        : `<article class="iap-food-offer">${packArt("iap_remove_ads", '<img src="./assets/iap/remove-ads.webp" width="1200" height="800" alt="A clay tram and a VIP ticket">')}<div><h3>Remove Ads</h3><p>+1:00 extensions skip the video</p>${button("purchase", B.removeAdsPrice, 'data-id="removeAds"', false, "buy")}</div></article>`
    }`;
  return null;
}
// 2.12 · poop robot slot: the only place that says how long it keeps working
function robotCard(meta, now) {
  const d = meta.data,
    on = meta.robotActive,
    trial = on && d.robotTrial && !d.robotPaid;
  const status = on
    ? `<p class="robot-status on">${trial ? "Free trial" : "Working"} · ${time(d.robotUntil, now)} left</p>`
    : `<p class="robot-status">${d.robotTrial ? "Trial over" : "Cleans every pile for you"}</p>`;
  return `<article class="iap-food-offer robot-offer"><div class="robot-art">${icon("robot")}</div><div><h3>Poop robot</h3>${status}<div class="ui-actions">${button("robot-buy", `${icon("gem")}${B.robot.gemPrice} · ${B.robot.gemDays} day`, "", d.gems < B.robot.gemPrice, "gem")}${button("purchase", `${B.robot.pack.price} · ${B.robot.pack.days} days`, `data-id="${B.robot.pack.id}"`, false, "buy")}</div></div></article>`;
}
export function updateDeadlines(root, now) {
  root.querySelectorAll("[data-deadline]").forEach((el) => {
    const text = duration(Number(el.dataset.deadline) - now);
    if (el.textContent !== text) el.textContent = text;
  });
}

// ---------------- 2.7 · LiveOps panels ----------------
const BOOST_ICON = { snack: "cookie", broom: "broom", bell: "bell", turbo: "fire" };
export function rewardChips(r = {}) {
  const out = [];
  if (r.coins) out.push(chip("coin", r.coins));
  if (r.gems) out.push(chip("gem", r.gems));
  if (r.stars) out.push(chip("star", r.stars));
  if (r.foodBox) out.push(chip("foodbox", r.foodBox));
  if (r.costumeBox) out.push(chip("party", r.costumeBox, "rare"));
  if (r.costume) out.push(chip(costumeById(r.costume).art, 1, "rare"));
  if (r.boost) out.push(chip(BOOST_ICON[r.boost], 1));
  if (r.chest) out.push(`<span class="ui-chip">${chestIcon(r.chest)}</span>`);
  return `<span class="ui-rewards">${out.join("")}</span>`;
}
// 2.10.1 · each Keeper bar slot shows one picture; the full reward shows when it is collected
function keeperFace(r) {
  for (const k of ["foodBox", "costumeBox", "chest", "gems", "costume", "boost", "coins", "stars"])
    if (r[k]) return { [k]: r[k] };
  return r;
}
function goalsTab(meta) {
  const live = meta.live,
    g = live.d.goals,
    today = live.goalDay,
    view = Math.max(1, Math.min(live.viewDay || today, 7)),
    track = LIVE.goals.track,
    max = track.at(-1).need,
    now = meta.now();
  const rows = live.goalTasks[view - 1]
    .map((_, i) => {
      const t = live.task(view, i);
      const state = t.claimed ? "claimed" : t.locked ? (t.done ? "locked ready" : "locked") : t.done ? "ready" : "";
      return `<article class="keeper-task ${state}" data-goal-index="${i}"><span class="keeper-task-art">${icon(GOAL_ICON[t.id])}</span><div class="keeper-task-body"><b>${GOAL_TEXT[t.id](t.need)}</b>${t.claimed ? '<small>Reward collected</small>' : `<div class="keeper-meter" role="progressbar" aria-label="${GOAL_TEXT[t.id](t.need)}" aria-valuenow="${t.value}" aria-valuemax="${t.need}"><i style="width:${(t.value / t.need) * 100}%"></i><span>${t.value}/${t.need}</span></div>`}</div><div class="keeper-task-reward">${
        t.claimed
          ? `<span class="ui-done">${icon("check")}</span>`
          : t.locked
            ? `<span class="keeper-locked" aria-label="Reward unlocks on Day ${view}">${icon("lock")}<small>Day ${view}</small></span>`
            : t.done
              ? button("goal", `Claim`, `data-day="${view}" data-id="${i}"`, false, "go")
              : `<span class="keeper-rewards">${chip("goalxp", t.points)}${rewardChips(t.reward)}</span>`
      }</div></article>`;
    })
    .join("");
  const tabs = Array.from({ length: 7 }, (_, k) => {
    const day = k + 1,
      locked = day > today,
      done = live.goalTasks[k].every((_, i) => live.task(day, i).claimed),
      ready = !locked && live.goalTasks[k].some((_, i) => { const t = live.task(day, i); return t.done && !t.claimed; });
    return `<button class="keeper-day${day === view ? " on" : ""}${locked ? " locked" : ""}" id="goal-tab-${day}" role="tab" aria-selected="${day === view}" aria-controls="goal-day-panel" aria-label="Day ${day}${locked ? ', preview, rewards locked' : done ? ', completed' : ready ? ', rewards ready' : day === today ? ', today' : ', available'}" data-meta="goal-day" data-id="${day}"><small>DAY</small><b>${day}</b>${done ? `<i>${icon("check")}</i>` : locked ? `<i>${icon("lock")}</i>` : ready ? '<em>!</em>' : day === today ? '<em class="today-dot"></em>' : ''}</button>`;
  }).join("");
  // Milestone slots are evenly spaced; interpolate the rail between their thresholds.
  let progress = 100;
  for (let k = 0; k < track.length; k++) if (g.points < track[k].need) {
    const previous = k ? track[k - 1].need : 0, start = k ? (k - 1) * 20 + 10 : 0;
    progress = start + (k * 20 + 10 - start) * (g.points - previous) / (track[k].need - previous); break;
  }
  const status = view > today ? (view === today + 1 ? 'Claim tomorrow · progress counts now' : `Rewards unlock on Day ${view} · progress counts now`) : view < today ? 'Catch up today · rewards still available' : 'Play today · progress counts for all days';
  return `<section class="keeper-goals"><header class="keeper-header"><span class="keeper-emblem">${icon("goalxp")}</span><div><h2>Keeper Goals</h2><p>${icon("clock")} <span>Ends in ${time(live.goalEndsAt(), now)}</span></p></div></header><section class="keeper-progress" aria-label="Keeper XP rewards"><div class="keeper-progress-caption"><span>${icon("goalxp")} <b>${g.points}</b><small>Keeper XP</small></span><small>${max} XP grand prize</small></div><div class="keeper-milestones"><div class="keeper-rail"><i style="width:${Math.max(0, progress)}%"></i></div>${track
    .map((m, k) => {
      const got = g.track.includes(k),
        ready = live.trackReady(k),
        prize = `${k === track.length - 1 ? chestIcon("giant") : rewardChips(keeperFace(m.reward))}${got ? `<i>${icon("check")}</i>` : ""}`;
      return `<div class="keeper-milestone${got ? " claimed" : ""}${ready ? " ready" : ""}${k === track.length - 1 ? " grand" : ""}" aria-label="${m.need} XP${got ? ', collected' : ready ? ', ready to collect' : ''}">${ready ? `<button class="keeper-prize" id="goal-track-${k}" data-meta="goal-track" data-id="${k}" aria-label="Collect the ${m.need} XP reward">${prize}</button>` : `<span class="keeper-prize">${prize}</span>`}<b>${m.need}</b></div>`;
    })
    .join("")}</div></section><div class="keeper-day-heading"><b>Day ${view}</b><span>${status}</span></div><div class="keeper-tasks" id="goal-day-panel" role="tabpanel" aria-labelledby="goal-tab-${view}" tabindex="0">${rows}</div><nav class="keeper-days" role="tablist" aria-label="Browse all seven days">${tabs}</nav><p class="keeper-foot">${today < 7 ? `${icon("clock")} Next day in ${time(live.goalUnlockAt(today + 1), now)}` : `${icon("calendar")} All days are open · finish any remaining goals`}</p></section>`;
}
function raceTab(meta, game) {
  const live = meta.live,
    r = live.d.race,
    now = meta.now();
  if (!live.raceActive) {
    const soon = !meta.unlocked("race");
    return `<div class="ui-polar"><div class="ui-polar-art">${icon("race")}</div><h2>Zoo Race</h2><p>${soon ? `Opens at Zoo Lv ${B.zooLevel.unlock.race}` : r.nextAt > now ? `Next race in ${time(r.nextAt, now)}` : "A new race starts with your next day"}</p>${r.results.length ? `<div class="ui-race-results">${r.results.map((x) => `<span class="p${x.place}">${x.place}</span>`).join("")}</div>` : ""}</div>`;
  }
  const target = LIVE.race.targets[r.round],
    rows = live.standings(),
    rewards = LIVE.race.rewards(r.round);
  return `${title("race", "Zoo Race", `Round ${r.round + 1} of ${LIVE.race.targets.length} · ends in ${time(r.endAt, now)}`)}<div class="ui-race-head"><div class="ui-race-goal">${icon("paw")}<b>${target}</b><small>first to ${target} paws</small></div><div class="ui-race-prizes">${rewards
    .map((x, k) => `<div class="p${k + 1}"><b>${k + 1}</b>${rewardChips(x)}</div>`)
    .join("")}</div></div><ol class="ui-lanes">${rows
    .map((x, k) => {
      const p = Math.min(1, x.paws / target);
      return `<li class="${x.player ? "you" : ""}"><b class="pos">${k + 1}</b><div class="lane"><i style="width:${p * 100}%"></i><span class="runner" style="left:${p * 100}%">${icon(x.avatar)}</span><em class="finish">${icon("race")}</em></div><small>${x.player ? "You" : esc(x.name)} · ${x.paws}</small></li>`;
    })
    .join("")}</ol><p class="ui-foot">${icon("paw")} Harder dishes give more paws · shows +1 · Chef Rat dishes +${LIVE.michelin.dishPaws}</p><div class="ui-race-results">${Array.from({ length: LIVE.race.targets.length }, (_, k) => {
      const res = r.results.find((x) => x.round === k);
      return `<span class="${res ? "p" + res.place : k === r.round ? "now" : ""}${k === LIVE.race.targets.length - 1 ? " final" : ""}">${res ? res.place : k === LIVE.race.targets.length - 1 ? icon("gift") : k + 1}</span>`;
    }).join("")}</div>`;
}
function eventsTab(meta, game) {
  const live = meta.live,
    d = live.d,
    now = meta.now(),
    mi = d.michelin,
    sc = d.school;
  const chef = live.michelinActive
    ? `<article class="ui-event-card chef"><div class="ui-event-head">${icon("rat")}<div><h3>Michelin Chef</h3><small>${icon("clock")}${time(mi.endAt, now)} left</small></div></div><p>Chef Rat sits in one cage and orders dishes one by one. Serve them all in one day to level up. Short on time? +1:00 or a food box helps.</p><div class="ui-chef-steps">${LIVE.michelin.rewards
        .map(
          (rw, k) =>
            `<div class="${k < mi.level ? "done" : k === mi.level ? "now" : ""}"><b>${k + 1}</b><span>${LIVE.michelin.dishes[k]}${icon("steak")}</span>${k < mi.level ? icon("check") : rewardChips(rw)}</div>`,
        )
        .join("")}</div>${button("purchase", `${icon("foodbox")}×${LIVE.foodBox.pack.count} ${LIVE.foodBox.pack.price}`, `data-id="${LIVE.foodBox.pack.id}"`, false, "buy")}</article>`
    : `<article class="ui-event-card chef off"><div class="ui-event-head">${icon("rat")}<div><h3>Michelin Chef</h3><small>${
        !meta.unlocked("michelin")
          ? `Opens at Zoo Lv ${B.zooLevel.unlock.michelin}`
          : mi.nextAt > now
            ? `Back in ${time(mi.nextAt, now)}`
            : "Arrives with your next day · 30 min"
      }</small></div></div><div class="ui-chef-steps">${LIVE.michelin.rewards.map((rw, k) => `<div><b>${k + 1}</b>${rewardChips(rw)}</div>`).join("")}</div></article>`;
  const tiers = LIVE.school.tiers,
    maxNeed = tiers.at(-1).need;
  const school = live.schoolActive || live.schoolReadyCount
    ? `<article class="ui-event-card school"><div class="ui-event-head">${icon("lollipop")}<div><h3>School trip</h3><small>${icon("clock")}${time(sc.endAt, now)} left</small></div><b class="ui-candy">${icon("lollipop")}${sc.candy}</b></div>${hasPack("iap_candy") ? `<div class="iap-hero">${packArt("iap_candy", "")}</div>` : ""}<p>Every meal makes the students throw lollipops into the cage. Tap them to collect.</p><div class="ui-tiers">${tiers
        .map(
          (t, k) =>
            `<button type="button" class="school-tier ${sc.tiers.includes(k) ? "done" : live.schoolTierReady(k) ? "ready now" : ""}" data-meta="school-tier" data-id="${k}" aria-label="${sc.tiers.includes(k) ? 'Collected' : live.schoolTierReady(k) ? 'Collect' : 'Locked'} School trip tier ${k+1}" ${live.schoolTierReady(k) ? '' : 'disabled'}><span class="need">${icon("lollipop")}${t.need}</span>${rewardChips(t.reward)}${sc.tiers.includes(k) ? `<i class="ok">${icon("check")}</i>` : ""}</button>`,
        )
        .join("")}</div><div class="ui-track-bar slim"><i style="width:${Math.min(100, (sc.candy / maxNeed) * 100)}%"></i></div>${
        sc.double
          ? `<p class="ui-on">${icon("lollipop")}×2 active</p>`
          : button("purchase", `${icon("lollipop")}×2 drops ${LIVE.school.pack.price}`, `data-id="${LIVE.school.pack.id}"`, false, "buy")
      }</article>`
    : `<article class="ui-event-card school off"><div class="ui-event-head">${icon("lollipop")}<div><h3>School trip</h3><small>${
        !meta.unlocked("school") ? `Opens at Zoo Lv ${B.zooLevel.unlock.school}` : sc.nextAt > now ? `Next trip in ${time(sc.nextAt, now)}` : "Arrives with your next day · 24h"
      }</small></div></div></article>`;
  const boxes = `<article class="ui-row-card">${icon("foodbox")}<div><b>Food boxes ×${live.boxCount}</b><small>A crate on your tram · each box serves 3 dishes</small></div>${button("box-buy", `${icon("gem")}${LIVE.foodBox.gems}`, "", d.gems === undefined ? false : meta.data.gems < LIVE.foodBox.gems, "gem")}</article>`;
  return `${title("rat", "Events", "Timed bonuses on top of normal days")}${chef}${school}${boxes}${
    new URLSearchParams(location.search).has("debug") || new URLSearchParams(location.search).has("test")
      ? `<div class="debug-grid">${button("force", "Start Chef", 'data-id="michelin"')}${button("force", "Start School", 'data-id="school"')}${button("force", "Start Race", 'data-id="race"')}</div>`
      : ""
  }`;
}
const SPECIES_ICON = ["lion", "zebra", "giraffe", "capybara", "hyrax", "raccoon"];
function costumeShop(meta, game) {
  const live = meta.live,
    eq = meta.data.equipped,
    log = live.d.costumeLog,
    total = COSTUMES.reduce((n, c) => n + c.odds, 0);
  const box = `<article class="ui-box-offer"><div class="ui-box-art clay-box">${chestIcon("giant")}</div><div><h3>Costume box</h3><small>Shared by every animal · duplicates level up · MAX unlocks a spin trick</small><div class="ui-odds">${COSTUMES.filter((c) => c.odds)
    .map((c) => `<span>${icon(c.art)}${Math.round((c.odds / total) * 100)}%</span>`)
    .join("")}</div></div>${button("costume-box", `${icon("gem")}${LIVE.costumes.boxGems}`, "", meta.data.gems < LIVE.costumes.boxGems, "gem big")}${
    log && meta.now() - log.at < 60000
      ? `<div class="ui-box-result">${icon(costumeById(log.id).art)}<b>${costumeById(log.id).name}</b><small>${log.fresh ? "New!" : "Lv " + log.level}</small></div>`
      : ""
  }</article>`;
  const cards = COSTUMES.map((c) => {
    const own = live.d.costumes[c.id],
      lv = live.level(c.id),
      next = LIVE.costumes.levels[lv] ?? null;
    return `<article class="ui-card costume${own ? "" : " locked"}${lv >= live.maxLevel ? " max" : ""}"><div class="ui-card-art">${icon(c.art)}${lv >= live.maxLevel ? `<span class="ui-max">MAX</span>` : ""}</div><b>${c.name}</b><div class="ui-pips">${Array.from({ length: live.maxLevel }, (_, k) => `<i class="${k < lv ? "on" : ""}"></i>`).join("")}</div>${
      own
        ? `<small>${next === null ? "Spin trick ✓" : `${icon("party")}${own.copies}/${next}`}</small><div class="ui-wear">${game.owned
            .map(
              (i) =>
                `<button class="${eq[i] === c.id ? "on" : ""}" data-meta="wear" data-id="${c.id}" data-species="${i}" aria-label="Wear on ${SPECIES_ICON[i]}">${icon(SPECIES_ICON[i])}</button>`,
            )
            .join("")}</div>`
        : `<small>${c.id === "chef" ? "Michelin reward" : "In costume box"}</small>`
    }</article>`;
  }).join("");
  return `${box}<div class="ui-cards costumes">${cards}</div>`;
}

// ---------------- 2.8.5 · see-through event cards on the zoo map ----------------
export function eventCards(meta) {
  const live = meta.live,
    d = live.d,
    now = meta.now(),
    cards = [];
  live.ensureGoals();
  const goalBadge = live.goalBadges;
  cards.push({ tab: "quests", art: "goalxp", kind: "goals", label: "Keeper Goals", end: live.goalEndsAt(), badge: goalBadge || "" });
  if (live.michelinActive)
    cards.push({ tab: "events", art: "rat", kind: "chef", label: "Michelin Chef", end: d.michelin.endAt, tag: "Lv" + Math.min(5, d.michelin.level + 1) });
  if (live.schoolActive || live.schoolReadyCount)
    cards.push({ tab: "events", art: "lollipop", kind: "school", label: "School trip", end: d.school.endAt, tag: String(d.school.candy), badge: live.schoolReadyCount ? '●' : '' });
  // a new zone only shows up once the player can actually open it
  if (!meta.data.polar && meta.canUnlockPolar())
    cards.push({ tab: "polar", art: "snow", kind: "polar", label: "Unlock Polar", note: "Unlock!", tag: "New" });
  if (live.raceActive)
    cards.push({ tab: "league", art: "race", kind: "race", label: "Zoo Race", end: d.race.endAt, tag: d.race.round + 1 + "/" + LIVE.race.targets.length });
  return `<div class="event-cards" aria-label="Events and goals">${cards
    .map(
      (c) =>
        `<button class="event-card ${c.kind}" data-action="tab" data-tab="${c.tab}" aria-label="${c.label}"><span class="event-card-art">${icon(c.art)}</span>${c.badge ? `<em>${c.badge}</em>` : ""}${c.tag ? `<b class="event-card-tag">${c.tag}</b>` : ""}<small>${c.end ? icon("clock") + time(c.end, now) : c.note}</small></button>`,
    )
    .join("")}</div>`;
}

// ---------------- 2.8.8 · Zoo Level ----------------
export function zooLevelRing(meta) {
  const z = meta.data.zoo,
    p = Math.min(1, z.xp / meta.levelNeed);
  return `<button class="zoo-level" data-action="tab" data-tab="level" aria-label="Zoo level ${z.level}, ${z.xp} of ${meta.levelNeed} XP" style="--p:${p.toFixed(3)}"><b>${z.level}</b></button>`;
}
function levelTab(meta) {
  const z = meta.data.zoo,
    need = meta.levelNeed,
    rows = [];
  for (let lv = z.level + 1; lv <= z.level + 8; lv++) {
    const r = B.zooLevel.reward(lv),
      unlocks = meta.unlocksAt(lv).map((f) => B.zooLevel.unlockInfo[f]);
    rows.push(
      `<article class="level-row${lv === z.level + 1 ? " next" : ""}${unlocks.length ? " unlock" : ""}"><b class="level-num">${lv}</b><div class="level-gifts">${rewardChips(r)}</div>${unlocks.map(([art, label]) => `<span class="level-unlock">${icon(art)}${label}</span>`).join("")}</article>`,
    );
  }
  return `${title("star", "Zoo Level " + z.level, "Serve meals, earn stars and finish goals to level up")}<div class="level-bar"><i style="width:${(Math.min(1, z.xp / need) * 100).toFixed(1)}%"></i><span>${z.xp} / ${need} XP</span></div><div class="level-list">${rows.join("")}</div>`;
}
