import { ZooMeta } from "./meta.js";
import { createRewardReveal } from "./reward-reveal.js";
import { createEventIntro } from "./event-intro.js";
import { BALANCE as B, dayInfo, dayEvent, dayLabel } from "./balance.js";
import {
  META_PHASE,
  metaContent,
  metaNav,
  chestDock,
  eventCards,
  zooLevelRing,
  metaSummary,
  updateDeadlines,
} from "./meta-ui.js";
import { welcome } from "./load-state.js";
import { INGREDIENTS, ingredientById } from "./kitchen-layout.js";
import {
  ZooGame,
  SETTINGS,
  MOODS,
  moodFor,
  SPECIES,
  FOODS,
  ingredientTarget,
  hasPond,
} from "./model.js";
import {
  DELIVERY_SECONDS,
  FEEDING,
  feedingPhase,
  showLead,
} from "./feeding.js";
import { createScene } from "./scene.js";
import { icon, fillIcons, EVENT_ART, BOOST_ART } from "./icons.js";
import { ZooSound } from "./sound.js";
import { flyChest } from "./chest-fly.js";
import { createFtue } from "./ftue.js";
import { loadPackManifest, watchPacks, preloadPacks } from "./pack-player.js";
import { installKitchenDrag } from "./drag.js";
import { createHud } from "./hud.js";
import { PARK_ZONES } from "./park-map.js";
import { GAME_VERSION, SAVE_KEY } from "./version.js";
fillIcons();
const $ = (id) => document.getElementById(id),
  game = new ZooGame(),
  root = $("game"),
  testMode = new URLSearchParams(location.search).has("test");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches,
  sound = new ZooSound();
root.addEventListener("pointerdown", () => sound.unlock(), { passive: true });
const moodIcon = (mood) => (mood === "show" ? "star" : mood);
let meta,
  rewardReveal,
  savedMeta,
  metaModal,
  adPending = false,
  chestFlying = false,
  view,
  hud,
  dragController,
  lastTime = performance.now(),
  clock = 0,
  overlayKey = "",
  shopTab = "tram",
  shopOpen = false,
  campaignReady = testMode,
  noticeTimeout;
const eventIntro = createEventIntro({root,game,getMeta:()=>meta,save,
  enabled:!testMode || new URLSearchParams(location.search).has('ftue')});
const orderButtons = [],
  animalButtons = [],
  mapDots = [];
for (let i = 0; i < SPECIES.length; i++) {
  const button = document.createElement("button");
  button.className = "order";
  button.id = "order-" + i;
  button.dataset.station = i;
  button.setAttribute("aria-label", "Go to " + SPECIES[i].id);
  button.innerHTML =
    '<span class="bubble"></span><span class="patience"><i></i></span>';
  $("orders").append(button);
  button.addEventListener("click", () => visit(i));
  orderButtons.push(button);
  const target = document.createElement("button");
  target.id = "enclosure-" + i;
  target.className = "animal-target";
  target.setAttribute("aria-label", "Visit " + SPECIES[i].id + " enclosure");
  target.addEventListener("click", event => i === game.station ? petAnimal(event) : visit(i));
  $("orders").append(target);
  animalButtons.push(target);
  const dot = document.createElement("span");
  dot.className = "map-dot";
  dot.dataset.station = i;
  dot.setAttribute("aria-label", "Go to " + SPECIES[i].id);
  $("minimap").append(dot);
  mapDots.push(dot);
}
let petGesture = null;
root.addEventListener('pointerdown', event => {
  petGesture = {x:event.clientX,y:event.clientY,blocked:!!event.target.closest('#touch-targets,.fruit-shelf,.order,#candies,#poops,.navigation,#overlay,#event-intro')};
}, {capture:true});
root.addEventListener('click', event => {
  if (event.target === $('scene') || event.target === $('orders')) petAnimal(event);
});
function petAnimal(event) {
  if (!view || !game.active || game.travel || game.inPrep || game.eventIntro || !petGesture || petGesture.blocked ||
      dragController?.snapshot() || Math.hypot(event.clientX-petGesture.x,event.clientY-petGesture.y)>8) return false;
  const r=root.getBoundingClientRect();
  const hit=view.petAt((event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height,game);
  if (!hit) return false;
  for(let k=0;k<3;k++) {
    const heart=floatEffect('heart',hit.x+(k-1)*.035,hit.y-(k%2)*.025);
    heart.classList.add('pet-heart');
  }
  sound.play('tap',.15,0,1.3);
  return true;
}
function save() {
  if (testMode || !campaignReady) return;
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        meta: meta?.serialize(),
        coins: game.coins,
        totalEarned: game.totalEarned,
        stars: game.stars,
        upgrades: game.upgrades,
        animalCounts: game.animalCounts,
        rosterVersion: 3,
        nextDay: game.nextDay,
        history: game.history.slice(-20),
      }),
    );
  } catch {}
}
function restore() {
  if (testMode) return;
  try {
    const p = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!p) return;
    if (
      !Array.isArray(p.animalCounts) ||
      p.animalCounts.length !== 6 ||
      p.animalCounts.some(
        (n, i) => !Number.isInteger(n) || n < 0 || n > SPECIES[i].capacity,
      ) ||
      [0, 2].some((i) => p.animalCounts[i] < 1) ||
      (p.animalCounts[1] < 1 && p.animalCounts[5] < 1)
    )
      return;
    if (
      !Number.isFinite(p.coins) ||
      p.coins < 0 ||
      !Number.isInteger(p.nextDay) ||
      p.nextDay < 1
    )
      return;
    savedMeta = p.meta;
    game.coins = p.coins;
    game.totalEarned = p.totalEarned || 0;
    game.stars = p.stars || 0;
    game.animalCounts = p.animalCounts;
    if ((p.rosterVersion || 2) < 3 && game.animalCounts[5] === 0) {
      game.animalCounts[5] = game.animalCounts[1];
      game.animalCounts[1] = 0;
    }
    for (const kind of Object.keys(game.upgrades))
      game.upgrades[kind] = Math.min(
        SETTINGS.upgradePrices[kind].length,
        Math.max(0, Number(p.upgrades?.[kind]) || 0),
      );
    // saves from before 2.10 had four trays: keep them
    if (p.upgrades && !("trays" in p.upgrades)) game.upgrades.trays = SETTINGS.upgradePrices.trays.length;
    game.history = p.history || [];
    game.beginRound(p.nextDay);
    game.nextDay = p.nextDay;
    game.mode = "upgrades";
    return true;
  } catch {}
}
const hasSavedGame = restore() === true;
meta = new ZooMeta(game, savedMeta);
game.meta = meta;
rewardReveal = createRewardReveal({root,meta,save,sound});
if (testMode && !new URLSearchParams(location.search).has("ftue"))
  meta.data.ftue = { started: true, cook: true, serve: true, move: true, start: true, flip: true, chop: true, cookie: true, noTours: true };
const ftue = createFtue({ root, game, meta, sound });
// 2.8.20 · Asset Studio packs: read assets/manifest.json once, never block start-up
loadPackManifest().then(() => {
  watchPacks(root);
  overlayKey = "";
  // fetch pack layers a few seconds after start, off the critical path
  setTimeout(() => (window.requestIdleCallback || setTimeout)(preloadPacks), 4000);
});
if (game.mode === "playing")
  game.dayStart.daily = structuredClone(meta.data.daily);
if (META_PHASE >= 3) meta.collectOfflineOnReturn();
// 2.13.1 · collecting a shop: the bubble pops and a handful of coins fly into the coin counter
function coinBurst(from, art = 'coin', destination) {
  const a = root.getBoundingClientRect(),
    pill = destination || document.querySelector(".hud .coins") || $("coins"),
    to = pill?.getBoundingClientRect();
  if (!to) return;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const c = document.createElement("span");
    c.className = "coin-fly";
    c.innerHTML = icon(art);
    const x0 = from.left + from.width / 2 - a.left,
      y0 = from.top + from.height / 2 - a.top,
      x1 = to.left + to.width * 0.22 - a.left,
      y1 = to.top + to.height / 2 - a.top,
      spread = (i - (n - 1) / 2) * 14;
    c.style.left = x0 + "px";
    c.style.top = y0 + "px";
    root.append(c);
    const anim = c.animate(
      [
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 0 },
        { transform: `translate(calc(-50% + ${spread}px), calc(-50% - ${30 + (i % 3) * 12}px)) scale(1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0}px)) scale(.7)`, opacity: 1 },
      ],
      { duration: reducedMotion ? 1 : 650 + i * 60, easing: "cubic-bezier(.4,0,.6,1)", delay: reducedMotion ? 0 : i * 35 },
    );
    anim.onfinish = () => {
      c.remove();
      if (i === n - 1 && pill) {
        pill.classList.remove("coin-bump");
        void pill.offsetWidth;
        pill.classList.add("coin-bump");
      }
    };
    sound.play("coin", 0.22, 0.25 + i * 0.07, 1 + i * 0.05);
  }
}
function floatEffect(symbol, x, y, number = "") {
  const el = document.createElement("div");
  el.className = "float-effect";
  el.innerHTML = icon(symbol) + (number ? `<b>${number}</b>` : "");
  el.style.left = `${x * 100}%`;
  el.style.top = `${y * 100}%`;
  $("effects").append(el);
  setTimeout(() => el.remove(), 1200);
  return el;
}
function shake(el) {
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
  setTimeout(() => el.classList.remove("shake"), 300);
}
function reactionEffect(mood, station, reward = 0, multiplier = 0, tip = 0) {
  const p = view.orderPositions()[station],
    x = Math.max(0.14, Math.min(0.86, p.x));
  const el = document.createElement("div");
  el.className = `reaction-pop ${mood}`;
  el.dataset.reaction = mood;
  el.dataset.effectStation = station;
  el.dataset.effectOffset = 0.07;
  el.innerHTML = `${icon(moodIcon(mood))}<b>${mood === "angry" ? "0" : `×${multiplier}`}</b>${tip ? `<small>+${tip}</small>` : ""}`;
  el.style.left = `${x * 100}%`;
  el.style.top = `${(p.y + 0.07) * 100}%`;
  $("effects").append(el);
  setTimeout(() => el.remove(), 2400);
  if (reward) {
    const money = floatEffect("coin", x, p.y + 0.025, `+${reward}`);
    money.dataset.effectStation = station;
    money.dataset.effectOffset = 0.025;
    sound.reward(mood, station, station === game.station && game.travel === 0);
  }
  if (mood === "show" && (station === 2 || station === 5) && !reducedMotion) {
    const arts = station === 2 ? ["leaves", "heart", "leaves", "heart", "leaves"] : ["star", "star", "star", "star", "star"];
    setTimeout(() => {
      arts.forEach((art, k) => {
        const fx = floatEffect(art, x + (k - 2) * 0.07, p.y + 0.1 - (k % 2) * 0.04);
        // track the cage while the camera pans, like the other reaction effects
        fx.dataset.effectStation = station;
        fx.dataset.effectOffset = 0.1 - (k % 2) * 0.04;
        fx.dataset.effectDx = (k - 2) * 0.07;
        fx.classList.add("show-burst");
        fx.style.animationDelay = k * 0.05 + "s";
      });
    }, station === 2 ? 760 : 720);
  }
  if (reward && !reducedMotion) {
    const count = mood === "show" ? 18 : mood === "happy" ? 8 : 3;
    const spread = mood === "show" ? 1 : mood === "happy" ? 0.65 : 0.35;
    const audience = view.audiencePositions(station).filter((p) => p.visible);
    const bank = coinBank();
    for (let i = 0; i < count; i++) {
      const origin = audience.length
        ? audience[i % audience.length]
        : { x, y: p.y + 0.13 };
      const coin = document.createElement("div");
      coin.className = "coin-particle";
      coin.dataset.effectStation = station;
      coin.dataset.effectOffset = audience.length ? 0 : 0.13;
      if (audience.length) coin.dataset.effectVisitor = origin.slot;
      coin.innerHTML = icon(mood === "show" && i % 5 === 0 ? "star" : "coin");
      coin.style.left = `${origin.x * 100}%`;
      coin.style.top = `${origin.y * 100}%`;
      coin.style.setProperty(
        "--dx",
        `${Math.cos(i * 2.4) * (38 + i * 5) * spread}px`,
      );
      coin.style.setProperty(
        "--dy",
        `${(-40 - Math.sin(i * 1.7) * 70) * spread}px`,
      );
      coin.style.setProperty("--rot", `${i * 48}deg`);
      coin.style.setProperty(
        "--to-x",
        `${(bank.x - origin.x) * root.clientWidth}px`,
      );
      coin.style.setProperty(
        "--to-y",
        `${(bank.y - origin.y) * root.clientHeight}px`,
      );
      coin.style.animationDelay = `${(mood === "bored" ? 0.08 : 0.3) + i * 0.018}s`;
      $("effects").append(coin);
      coin.addEventListener(
        "animationend",
        () => {
          coin.remove();
          pulseCoins();
        },
        { once: true },
      );
    }
  }
  if (mood === "angry") {
    const run = document.createElement("div");
    run.className = "reaction-pop visitor-effect";
    run.innerHTML = icon("run");
    run.style.left = `${x * 100}%`;
    run.style.top = "35%";
    $("effects").append(run);
    setTimeout(() => run.remove(), 1900);
  }
}

function notice(text) {
  $("notice").textContent = text;
  $("notice").hidden = false;
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => ($("notice").hidden = true), 2300);
}
function flyFood(food, source, station, slot, fromPoint) {
  const from = fromPoint || view.project(
      view.anchors[source] || view.machineAnchors[source],
    ),
    to =
      slot === undefined
        ? view.feedingPositions()[station]
        : view.project(view.anchors["plate-" + slot]);
  const el = document.createElement("div");
  el.className = "flying-food";
  el.innerHTML = icon(food);
  el.style.left = "0px";
  el.style.top = "0px";
  el.style.transition = "none";
  $("effects").append(el);
  const transform = (x, y, scale) =>
    `translate3d(${x * root.clientWidth}px,${y * root.clientHeight}px,0) translate(-50%,-50%) scale(${scale})`;
  const duration = reducedMotion ? 80 : DELIVERY_SECONDS * 1000;
  el.animate(
    [
      { transform: transform(from.x, from.y, 1), opacity: 1 },
      {
        transform: transform(
          (from.x + to.x) / 2,
          (from.y + to.y) / 2 - 0.035,
          0.8,
        ),
        opacity: 1,
      },
      { transform: transform(to.x, to.y, 0.48), opacity: 0.9 },
    ],
    { duration, easing: "cubic-bezier(.2,.75,.3,1)", fill: "forwards" },
  ).onfinish = () => el.remove();
}
function showMetaModal(html) {
  metaModal?.remove();
  metaModal = document.createElement("div");
  metaModal.id = "meta-modal";
  metaModal.innerHTML =
    '<section role="dialog" aria-modal="true">' + html + "</section>";
  root.append(metaModal);
}
function showOffline() {
  if (META_PHASE < 3 || !meta.data.offlineOffer || adPending || metaModal)
    return;
  showMetaModal(
    '<span class="away-icon">' +
      icon("cart") +
      '</span><h2>While you were away</h2><p>Your visitors kept shopping.</p><strong>' +
      icon("coin") +
      " " +
      meta.data.offlineOffer +
      '</strong><button data-away="collect">Collect</button>',
  );
  metaModal.addEventListener("click", (e) => {
    const action = e.target.closest("[data-away]")?.dataset.away;
    if (action === "collect") {
      meta.claimOffline();
      metaModal.remove();
      metaModal = null;
      save();
      sync();
    }
    if (action === "double") playAd("offline");
  });
}
async function playAd(kind, id) {
  if (adPending || (kind === "chest" ? !meta.chestAdsLeft : !meta.canAd)) return;
  if (kind === "chest" && meta.data.purchases.removeAds) {
    meta.adReward(kind, id);
    save();
    overlayKey = "";
    sync();
    return;
  }
  // The ad buys 30 more seconds of the current day.
  if (kind === "extend") {
    if (!game.canExtend) return;
    if (meta.data.purchases.removeAds) {
      if (game.extendTime()) extendFeedback();
      return;
    }
    game.paused = true;
  }
  adPending = true;
  showMetaModal(
    '<span class="away-icon">▶</span><h2>Prototype ad</h2><p>No real ad is being shown.</p><strong id="ad-count">3</strong><button id="cancel-ad">Cancel</button>',
  );
  let cancelled = false;
  metaModal.querySelector("#cancel-ad").onclick = () => {
    cancelled = true;
  };
  const until = Date.now() + B.adSeconds * 1000;
  while (!cancelled && Date.now() < until) {
    const label = document.getElementById("ad-count");
    if (label) label.textContent = Math.ceil((until - Date.now()) / 1000);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  if (kind === "extend") {
    game.paused = false;
    if (!cancelled && game.extendTime()) extendFeedback();
  } else if (!cancelled) {
    meta.adReward(kind, id);
    save();
  }
  adPending = false;
  metaModal?.remove();
  metaModal = null;
  overlayKey = "";
  sync();
  if (kind === "offline" && cancelled) showOffline();
}
function extendFeedback() {
  notice("+0:30 · no new guests, finish your orders!");
  floatEffect("clock", 0.5, 0.12, "+0:30");
  save();
  sync();
}
function foodFeedback(result, source) {
  if (result?.ok && result.rat) {
    flyFood(result.food, result.source || source, result.station);
    sound.play("coin", 0.35);
    const p = view.orderPositions()[result.station];
    floatEffect("paw", Math.max(0.15, Math.min(0.85, p.x)), Math.max(0.25, p.y), "+" + result.paws);
    if (result.ratDone) {
      notice("Chef Rat level " + (result.ratLevel + 1) + " done! " + (result.ratReward || ""));
      sound.play("cheer", 0.5);
      floatEffect("chef", 0.5, 0.32, "★");
    }
    save();
    sync();
    return;
  }
  if (result?.kind === "transferred" && result.ok)
    flyIngredient("fillet", source, "grill");
  if (result?.kind === "discarded") {
    const p = view.project(view.anchors[source]);
    const puff = floatEffect("smoke", p.x, p.y);
    puff.classList.add("smoke-puff");
  }
  if (result?.ok) {
    if (result.kind === "served") {
      ftue.onServe(result);
      flyFood(result.food, result.source || source, result.station);
      sound.play("place", 0.25);
      if (result.waterIssue)
        notice(
          hasPond(result.station)
            ? "Dirty pond · clean it for happier animals"
            : "Drinking water low · refill for happier animals",
        );
    } else if (result.kind === "stored") {
      flyFood(result.food, result.source || source, null, result.slot);
    }
  } else {
    const reason = result?.reason || result;
    if (reason === "full") {
      for (let i = 0; i < game.plates.length; i++) shake($("plate-" + i));
    }
    if (reason === "burnt") {
      shake($("trash"));
    }
    if (reason === "ingredient") {
      $(source === "grill" ? "raw-steak" : "leaves").classList.add("drag-hint");
      setTimeout(
        () =>
          document
            .querySelectorAll(".drag-hint")
            .forEach((el) => el.classList.remove("drag-hint")),
        1400,
      );
    }
    if (["wrong", "waiting", "blocked", "busy"].includes(reason)) {
      shake($(source) || orderButtons[game.station]);
      sound.play("busy", 0.35);
    }
  }
  sync();
}
function flyIngredient(food, source, target) {
  const a = $(source)?.getBoundingClientRect(),
    b = $(target)?.getBoundingClientRect(),
    rect = root.getBoundingClientRect();
  if (!a || !b) return;
  const el = document.createElement("div");
  el.className = "ingredient-flight";
  el.innerHTML = icon(
    ({ steak: "raw", fish: "raw-fish", chicken: "raw-chicken", smoothie: "fruit" })[food] || food,
  );
  root.append(el);
  const x = a.x + a.width / 2 - rect.x,
    y = a.y + a.height / 2 - rect.y,
    tx = b.x + b.width / 2 - rect.x,
    ty = b.y + b.height / 2 - rect.y;
  el.animate(
    [
      { transform: "translate(" + x + "px," + y + "px) translate(-50%,-50%)" },
      {
        transform:
          "translate(" +
          (x + tx) / 2 +
          "px," +
          (Math.min(y, ty) - 28) +
          "px) translate(-50%,-50%)",
      },
      {
        transform:
          "translate(" +
          tx +
          "px," +
          ty +
          "px) translate(-50%,-50%) scale(.65)",
      },
    ],
    { duration: 200, easing: "ease-out" },
  ).onfinish = () => el.remove();
}
function tapIngredient(item) {
  if (!game.active) return;
  if (item.food === "hay") return foodFeedback(game.takeFood("hay"), item.id);
  const target = ingredientTarget(item.food),
    result = game.dropIngredient(item.food, target);
  if (result.ok) {
    flyIngredient(item.food, item.id, target);
    sound.play("place", 0.2);
  } else {
    shake($(target));
    sound.play("busy", 0.35);
  }
  sync();
}
// 2.10.3 · fruit shelf: a tapped fruit flies into the blender and the gauge starts
function tapFruit(fruit) {
  if (!game.active) return;
  const r = game.addFruit(fruit);
  if (r.ok) {
    flyIngredient(fruit, "fruit-" + fruit, "blender");
    sound.play("place", 0.22, 0, 1.15);
  } else {
    shake($(r.reason === "busy" || r.reason === "full" ? "blender" : "fruit-" + fruit));
    sound.play("busy", 0.3);
  }
  sync();
}
for (const f of ["banana", "apple", "orange"]) $("fruit-" + f).addEventListener("click", () => tapFruit(f));
function select(food) {
  foodFeedback(game.selectIngredient(food), "hay");
}
function station(source) {
  const result = game.useStation(source);
  // 2.9 · flip the corn, tap-tap-tap to chop carrots
  if (result === "flipped") {
    sound.play("place", 0.3, 0, 1.4);
    const p = view.project(view.anchors.grill);
    floatEffect("replay", p.x, p.y - 0.04).classList.add("flip-pop");
  }
  if (result === "chop" || result?.prepDone) {
    sound.play("tap", 0.35, 0, 0.9 + game.chops * 0.08);
    const el = $("binder");
    el.classList.remove("chop-hit");
    void el.offsetWidth;
    el.classList.add("chop-hit");
    if (result?.prepDone) sound.play("place", 0.3, 0.05, 1.2);
  }
  if (result === "blend-miss") {
    shake($("blend-gauge"));
    sound.play("busy", 0.25);
    sync();
    return;
  }
  if (result?.blended) sound.play("place", 0.35, 0, 1.3);
  foodFeedback(result, source);
}
function giveCookie() {
  const r = game.treat();
  if (!r.ok) {
    shake($("cookie-jar"));
    sound.play("busy", 0.3);
    sync();
    return;
  }
  sound.play("place", 0.3, 0, 1.3);
  const a = root.getBoundingClientRect(),
    b = $("cookie-jar").getBoundingClientRect();
  flyFood("cookie", null, r.station, undefined, {
    x: (b.left + b.width / 2 - a.left) / a.width,
    y: (b.top + b.height / 2 - a.top) / a.height,
  });
  save();
  sync();
}
function serve(slot) {
  foodFeedback(
    slot === undefined ? game.serveAny() : game.serve(slot),
    "plate-" + slot,
  );
}
function visit(index) {
  if (!game.active) return;
  game.moveTo(index);
  const food = SPECIES[index].food;
  if (FOODS[food].station) game.chooseFood(food);
  sync();
}
// 2.9.8 · the last 10 seconds of every day tick like a clock, faster and faster
let nextTick = 0,
  tickTock = false;
function clockTicks(now) {
  const t = game.time;
  if (game.mode !== "playing" || !game.active || !game.started || game.inPrep || game.hold || game.paused || t > 10 || t <= 0) {
    nextTick = 0;
    return;
  }
  if (now < nextTick) return;
  tickTock = !tickTock;
  sound.tick(0.16 + (1 - t / 10) * 0.12, tickTock);
  // 1 tick/s at 10 s left, about 4/s in the final second
  nextTick = now + 1000 * (0.25 + 0.75 * (t / 10));
}
function pause() {
  if (game.ended) return;
  dragController?.cancel();
  game.paused = !game.paused;
  if (game.paused) sound.stop();
  $("food-picker").hidden = true;
  sync();
}
const pendingReactions = [];
function flushReactions() {
  for (let k = pendingReactions.length - 1; k >= 0; k--) {
    const { at, event } = pendingReactions[k];
    if (clock < at) continue;
    pendingReactions.splice(k, 1);
    reactionEffect(
      event.mood,
      event.station,
      event.reward,
      event.multiplier,
      event.tip,
    );
  }
}
let coinPulse = 0;
// where thrown coins land: the coin icon in the top-left pill
function coinBank() {
  const target = document.querySelector(".pill.coins [data-icon]") || $("coins"),
    a = root.getBoundingClientRect(),
    r = target?.getBoundingClientRect();
  if (!r || !a.width) return { x: 0.14, y: 0.052 };
  return {
    x: (r.left + r.width / 2 - a.left) / a.width,
    y: (r.top + r.height / 2 - a.top) / a.height,
  };
}
// 2.8.5 · a see-through pill under the timer when a Keeper Goal moves
let goalToastEl = null,
  goalToastTimer = 0;
function goalToast({ id, value, need, done, text, art }) {
  if (game.mode !== "playing") return;
  if (!goalToastEl) {
    goalToastEl = document.createElement("div");
    goalToastEl.className = "goal-toast";
    goalToastEl.setAttribute("role", "status");
    root.appendChild(goalToastEl);
  }
  const el = goalToastEl,
    fresh = el.dataset.goal !== id || !el.classList.contains("show");
  el.dataset.goal = id;
  el.classList.toggle("done", done);
  el.innerHTML =
    '<span class="goal-toast-art">' +
    icon(done ? "check" : art) +
    "</span><div><b>" +
    text +
    '</b><span class="goal-toast-bar"><i style="width:' +
    Math.round((Math.min(value, need) / need) * 100) +
    '%"></i></span></div><small>' +
    Math.min(value, need) +
    "/" +
    need +
    "</small>";
  if (fresh) {
    el.classList.remove("show");
    void el.offsetWidth;
  }
  el.classList.add("show");
  if (done) sound.play("coin", 0.3, 0, 1.25);
  clearTimeout(goalToastTimer);
  goalToastTimer = setTimeout(() => el.classList.remove("show"), done ? 2200 : 1600);
}
addEventListener("zoo-goal", (e) => goalToast(e.detail));
function pulseCoins() {
  const now = performance.now();
  if (now - coinPulse < 90) return;
  coinPulse = now;
  const pill = $("coins").parentElement;
  pill.classList.remove("coin-hit");
  void pill.offsetWidth;
  pill.classList.add("coin-hit");
}
function resetView() {
  eventIntro.cancel();
  pendingReactions.length = 0;
  dragController?.cancel();
  sound.stop();
  clock = 0;
  view.reset();
  $("effects").replaceChildren();
  overlayKey = "";
  $("notice").hidden = true;
}
function reset() {
  rewardReveal?.destroy();
  metaModal?.remove();
  metaModal = null;
  game.meta = null;
  game.reset();
  // 2.9.7 · the tutorial holds on to its progress object: carry it into the new zoo
  // (so it is saved) and start it over, so New Game replays the tour and lessons
  const ftueDone = meta?.data.ftue;
  meta = new ZooMeta(game);
  if (ftueDone) meta.data.ftue = ftueDone;
  game.meta = meta;
  if (!testMode || new URLSearchParams(location.search).has("ftue")) ftue.restart();
  rewardReveal = createRewardReveal({root,meta,save,sound});
  game.dayStart.daily = structuredClone(meta.data.daily);
  shopOpen = false;
  game.shopOpen = false;
  resetView();
  sync();
}
function handleEvents(events) {
  for (const event of events) {
    if (event.type === "food") {
      // Automation is shown by the machine on the tram doing the work.
      if (event.auto && event.ok) view.machine(event.auto);
      foodFeedback(
        event.auto === "launcher" && event.kind === "served"
          ? { ...event, source: "launcher" }
          : event,
        event.source,
      );
    }
    if (event.type === "bite")
      sound.play(
        "bite",
        event.station === game.station ? 0.25 : 0.07,
        0,
        event.station === 4 ? 1.2 : 1,
      );
    if (event.type === "reacted") {
      // The lion leaps onto its rock first; crowd, sound and coins follow the roar.
      const lead = showLead(event.station, event.mood);
      if (lead > 0) pendingReactions.push({ at: clock + lead, event });
      else
        reactionEffect(
          event.mood,
          event.station,
          event.reward,
          event.multiplier,
          event.tip,
        );
    }
    if (event.type === "facility") {
      const p = view.facilityPosition(event.facility);
      if (p?.visible)
        floatEffect("coin", p.x, p.y, "+" + event.coins).classList.add(
          "facility-coin",
        );
      // 2.12 · wherever the tram is, the shop's coins show up by the coin counter
      floatEffect(event.facility === "cotton" ? "cart" : "gift", 0.2, 0.1, "+" + event.coins).classList.add(
        "facility-coin",
        "facility-hud",
      );
      sound.play("coin", 0.12, 0, 1.3);
    }
    if (event.type === "water") sound.play("place", 0.22, 0, 1.2);
    if (event.type === "robot-clean" && event.station === game.station) sound.play("tap", 0.18, 0, 1.6);
    if (event.type === "ready") {
      const p = view.project(view.anchors[event.source]);
      floatEffect("check", p.x, p.y - 0.04);
    }
    if (event.type === "flip") {
      // the corn is half done: it hops and asks to be turned over
      sound.play("tap", 0.4, 0, 1.6);
      shake($("grill"));
    }
    if (event.type === "burnt")
    if (event.type === "prepEnd") notice("Prep over · the tram is leaving!");
    if (event.type === "angry") reactionEffect("angry", event.station);
    if (event.type === "end") {
      dragController?.cancel();
      sound.stop();
      save();
    }
  }
  if (events.length) sync();
}
for (const item of INGREDIENTS)
  $(item.id).addEventListener("click", () => tapIngredient(item));
$("grill").addEventListener("click", () => station("grill"));
$("cookie-jar").addEventListener("click", giveCookie);
$("binder").addEventListener("click", () => station("binder"));
$("blender").addEventListener("click", () => station("blender"));
for (let i = 0; i < 4; i++)
  $("plate-" + i).addEventListener("click", () => serve(i));
$("prep-go").addEventListener("click", () => {
  if (game.skipPrep()) {
    sound.play("place", 0.3, 0, 1.3);
    notice("All aboard · orders incoming!");
  }
  sync();
});
$("left").addEventListener("click", () => {
  game.move(-1);
  sync();
});
$("right").addEventListener("click", () => {
  game.move(1);
  sync();
});
$("sound").addEventListener("click", () => {
  const muted = sound.toggle();
  $("sound").innerHTML = icon(muted ? "mute" : "sound");
  $("sound").setAttribute("aria-pressed", String(muted));
});
$("pause").addEventListener("click", pause);
$("pantry").addEventListener("click", () => {
  if (!game.active) return;
  const el = $("food-picker");
  el.hidden = !el.hidden;
  if (!el.hidden)
    el.innerHTML =
      "<b>Choose ingredients</b><div>" +
      game.owned
        .filter((i) => FOODS[SPECIES[i].food].station)
        .map((i) => {
          const f = SPECIES[i].food;
          return (
            '<button data-food="' +
            f +
            '">' +
            icon(f) +
            "<span>" +
            FOODS[f].name +
            "</span><small>" +
            FOODS[f].method +
            "</small></button>"
          );
        })
        .join("") +
      "</div>";
});
function routePicker() {
  if (!game.active) return;
  const el = $("food-picker");
  el.hidden = false;
  el.innerHTML =
    "<b>Choose a destination</b><div>" +
    game.owned
      .map(
        (i) =>
          '<button data-route="' +
          i +
          '">' +
          (i < 3
            ? '<span class="route-animal">' + icon(SPECIES[i].id) + "</span>"
            : icon(SPECIES[i].id)) +
          "<span>" +
          SPECIES[i].name +
          "</span><small>" +
          (game.orders[i].active ? "Hungry" : "Resting") +
          (game.orders[i].dirty ? " · Needs cleaning" : "") +
          "</small></button>",
      )
      .join("") +
    "</div>";
}
$("minimap").addEventListener("click", routePicker);
$("minimap").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    e.stopPropagation();
    routePicker();
  }
});
// Capture the dismissal gesture before kitchen drag or button handlers see it.
// Keep the following click consumed even though the panel is already hidden.
let dismissPickerClick = false;
document.addEventListener(
  "pointerdown",
  (event) => {
    dismissPickerClick = false;
    const picker = $("food-picker");
    if (picker.hidden || picker.contains(event.target)) return;
    picker.hidden = true;
    dismissPickerClick = true;
    event.preventDefault();
    event.stopImmediatePropagation();
  },
  { capture: true },
);
document.addEventListener(
  "click",
  (event) => {
    const picker = $("food-picker");
    if (!dismissPickerClick && (picker.hidden || picker.contains(event.target)))
      return;
    dismissPickerClick = false;
    picker.hidden = true;
    event.preventDefault();
    event.stopImmediatePropagation();
  },
  { capture: true },
);
document.addEventListener(
  "pointercancel",
  () => {
    dismissPickerClick = false;
  },
  { capture: true },
);
$("food-picker").addEventListener("click", (event) => {
  const data = event.target.closest("button")?.dataset;
  if (data?.food) {
    game.chooseFood(data.food);
    $("food-picker").hidden = true;
    sync();
  }
  if (data?.route !== undefined) {
    visit(Number(data.route));
    $("food-picker").hidden = true;
  }
});
$("poops").addEventListener("click", (event) => {
  const id = event.target.closest("button")?.dataset.poop;
  if (id && game.clean(Number(id))) {
    floatEffect("check", 0.5, 0.55);
    sync();
  }
});
// 2.7 LiveOps controls in the play HUD.
$("candies").addEventListener("click", (event) => {
  const el = event.target.closest("button");
  if (!el) return;
  if (game.collectCandy()) {
    const r = el.getBoundingClientRect(),
      box = root.getBoundingClientRect();
    floatEffect(
      "lollipop",
      (r.x + r.width / 2 - box.x) / box.width,
      (r.y - box.y) / box.height,
      "+1",
    );
    sound.play("coin", 0.18, 0, 1.4);
    sync();
    layout();
  }
});
$("food-crate").addEventListener("click", () => {
  const result = game.useFoodBox();
  if (!result.ok) {
    shake($("food-crate"));
    return;
  }
  view.crateTap();
  ftue.crateUsed?.();
  sound.play("place", 0.3, 0, 1.2);
  foodFeedback(result, "food-crate");
  save();
});
$("extend-time").addEventListener("click", () => playAd("extend"));
$("water-care").addEventListener("click", () => {
  if (game.maintainWater()) sync();
});
$("overlay").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset.action;
  const m = button.dataset.meta,
    id = button.dataset.id;
  if (m) {
    const claimFrom = button.getBoundingClientRect();
    const claimBefore = {coins:game.coins,stars:game.stars,gems:meta.data.gems};
    if (m === 'school-tier') meta.live.claimSchoolTier(Number(id));
    if (m === "quest") meta.claimQuest(id);
    if (m === "goal") meta.live.claimGoal(Number(button.dataset.day), Number(id));
    if (m === "goal-track") meta.live.claimTrack(Number(id));
    if (m === "goal-day") {
      meta.live.viewDay = Number(id);
      meta.changed();
    }
    if (m === "box-buy") meta.live.buyBox();
    if (m === "costume-box") meta.live.buyCostumeBox();
    if (m === "wear") meta.live.wear(id, Number(button.dataset.species));
    if (
      m === "force" &&
      (new URLSearchParams(location.search).has("debug") || testMode)
    )
      meta.live.force(id);
    if (m === "weekly") meta.claimWeekly(Number(id));
    if (m === "polar") meta.unlockPolar();
    if (m === "boost-buy") meta.buyBoost(id);
    if (m === "robot-buy") meta.buyRobot();
    if (m === "boost-select") meta.selectBoost(id);
    if (m === "purchase") meta.purchase(id);
    if (m === "accessory") meta.buyAccessory(id);
    if (m === "craft") meta.buyAccessory(id, true);
    if (m === "equip") meta.equip(id);
    if (m === "start-chest") meta.startChest(Number(id));
    if (m === "open-chest") meta.openChest(Number(id));
    if (m === "speed-chest") meta.speedChest(Number(id));
    if (m === "facility") meta.buyFacility(id);
    if (m === "speed-facility") meta.speedFacility(id);
    if (m === "ad") {
      playAd(
        button.dataset.kind,
        button.dataset.kind === "chest" ? Number(id) : id,
      );
      return;
    }
    if (m === "skip" && new URLSearchParams(location.search).has("debug"))
      meta.skip(Number(id) * 60000);
    if (
      m === "debug-funds" &&
      new URLSearchParams(location.search).has("debug")
    ) {
      game.coins += 50000;
      game.stars += 60;
      meta.data.gems += 100;
      meta.changed();
    }
    if (meta.notices.length) {
      notice(meta.notices.at(-1));
      meta.notices.length = 0;
    }
    overlayKey = "";
    save();
    sync();
    if (['goal','goal-track','school-tier'].includes(m)) {
      for (const [key,art,destination] of [
        ['coins','coin',document.querySelector('.hud .coins')],
        ['stars','star',document.querySelector('.hud .rating')],
        ['gems','gem',document.querySelector('.shop-balance') || document.querySelector('.map-gems')],
      ]) if ((key==='gems'?meta.data.gems:game[key])>claimBefore[key])
        coinBurst(claimFrom,art,destination || document.querySelector('.shop-topline') || document.querySelector('.hud .coins'));
    }
    if (m === "goal-day") document.getElementById("goal-tab-" + id)?.focus({ preventScroll: true });
    return;
  }
  if (action === "resume") pause();
  if (action === "restart") {
    game.restartDay();
    resetView();
    eventIntro.start();
  }
  if (action === "end-day") {
    dragController?.cancel();
    sound.stop();
    game.endDay();
    shopOpen = false;
    save();
  }
  if (action === "zone-future") {
    meta.notify(button.dataset.name + (button.dataset.level ? " · Zoo Lv " + button.dataset.level : "") + " · Future plan");
    return;
  }
  if (action === "upgrades") {
    const s = game.mode === "summary" ? game.summary : null;
    game.openUpgrades();
    shopOpen = false;
    save();
    if (s?.chestType) {
      chestFlying = true;
      flyChest({
        root,
        type: s.chestType,
        full: !!s.chestFull,
        slot: meta.data.chests.length - 1,
        sound,
        reducedMotion,
      }).finally(() => {
        chestFlying = false;
        if (meta.kickTutorialChest()) sync();
      });
    }
  }
  if (action === "next" && game.nextRound()) {
    ftue.nextDay();
    game.shopOpen = false;
    resetView();
    eventIntro.start();
  }
  // 2.13 · tap the coin bubble over a shop on the globe to collect; nothing stored yet → its upgrades
  if (action === "fac-collect") {
    const type = button.dataset.type,
      coins = meta.collectFacility(type);
    if (coins) {
      const a = root.getBoundingClientRect(),
        r = button.getBoundingClientRect();
      floatEffect("coin", (r.left + r.width / 2 - a.left) / a.width, (r.top - a.top) / a.height, "+" + coins);
      coinBurst(r);
      save();
    } else {
      shopTab = "facilities";
      shopOpen = true;
      game.shopOpen = true;
    }
  }
  if (action === "tab") {
    shopTab = button.dataset.tab;
    shopOpen = true;
    game.shopOpen = true;
  }
  if (action === "close-shop") {
    shopOpen = false;
    game.shopOpen = false;
  }
  if (action === "buy") {
    game.buyUpgrade(button.dataset.kind);
    save();
  }
  if (action === "animal") {
    game.buyAnimal(Number(button.dataset.species));
    save();
  }
  overlayKey = "";
  sync();
});
document.addEventListener("keydown", (event) => {
  if (game.eventIntro) return;
  dismissPickerClick = false;
  if (event.key === "Escape" && shopOpen && game.mode === "upgrades") {
    shopOpen = false;
    game.shopOpen = false;
    overlayKey = "";
    sync();
    event.preventDefault();
    return;
  }
  if (event.key === "Escape" && !$("food-picker").hidden) {
    $("food-picker").hidden = true;
    event.preventDefault();
    return;
  }
  if (
    event.repeat ||
    (event.target.closest?.("button") &&
      [" ", "enter"].includes(event.key.toLowerCase()))
  )
    return;
  const key = event.key.toLowerCase();
  if (
    ["arrowleft", "arrowright", " ", "1", "2", "3", "q", "w", "p"].includes(key)
  )
    event.preventDefault();
  if (key === "p" || key === "escape") {
    pause();
    return;
  }
  if (!game.active) return;
  if (key === "arrowleft") game.move(-1);
  if (key === "arrowright") game.move(1);
  if (key === " ") serve();
  if (key === "1") select(game.pantry.grill);
  if (key === "2") select(game.pantry.binder);
  if (key === "3") select("hay");
  if (key === "q") station("grill");
  if (key === "w") station("binder");
  sync();
});
document.addEventListener("visibilitychange", () => {
  lastTime = performance.now();
  if (!document.hidden && META_PHASE >= 3) {
    meta.collectOfflineOnReturn();
    showOffline();
  }
  if (document.hidden) {
    meta.heartbeat();
    save();
    dragController?.cancel();
    sound.stop();
    sound.stopMusic(0.1);
    if (game.started && game.active) {
      game.paused = true;
      sync();
    }
  }
});
window.addEventListener("pagehide", () => {
  meta.heartbeat();
  save();
});
const starRow = (count) =>
  [0, 1, 2]
    .map(
      (i) =>
        '<span class="' +
        (i < count ? "" : "star-off") +
        '">' +
        icon("star") +
        "</span>",
    )
    .join("");
const animalPortrait = (i) =>
  icon(SPECIES[i].id);
const upgradeInfo = {
  trays: ["trays", "Food trays", "One more tray to keep dishes ready."],
  grill: ["fire", "Grill", "Cook steak and fish faster."],
  tram: ["tram", "Tram", "Reach every enclosure faster."],
  prep: ["bundle", "Prep board", "Bundle, chop and mix faster."],
  timer: [
    "clock",
    "Grill timer",
    "Moves cooked food to a free tray. Full trays? Food can still burn.",
  ],
  launcher: [
    "launcher",
    "Food launcher",
    "Auto-serves ready food when parked at a matching order.",
  ],
};
function shopContent() {
  const content = metaContent(shopTab, meta, game);
  if (content !== null) return content;
  if (shopTab === "zoo")
    return (
      "<h2>Grow your zoo</h2><p>New species add an enclosure and expand the track.</p>" +
      SPECIES.map((s, i) => ({ ...s, index: i }))
        .sort(
          (a, b) =>
            Number(game.animalCounts[a.index] > 0) -
            Number(game.animalCounts[b.index] > 0),
        )
        .map((s) => {
          const i = s.index,
            count = game.animalCounts[i],
            cost = game.animalCost(i),
            full = count >= s.capacity;
          return (
            '<div class="shop-row"><div class="shop-icon">' +
            animalPortrait(i) +
            "</div><div><b>" +
            s.name +
            " <small>" +
            count +
            "/" +
            s.capacity +
            "</small></b><small>" +
            s.habitat +
            "</small><small>" +
            '<span class="diet-icons">' +
            s.diet.map((f) => icon(f)).join("") +
            "</span> " +
            s.diet.map((f) => FOODS[f].name).join(" · ") +
            '</small></div><button id="buy-animal-' +
            i +
            '" data-action="animal" data-species="' +
            i +
            '" ' +
            (full || game.coins < cost ? "disabled" : "") +
            ">" +
            (full
              ? "MAX"
              : (count ? "+1 animal" : "Buy habitat") +
                "<br>" +
                icon("coin") +
                cost) +
            "</button></div>"
          );
        })
        .join("")
    );
  return (
    "<h2>Tram upgrades</h2>" +
    Object.entries(upgradeInfo)
      .map(([kind, [symbol, title, detail]]) => {
        const cost = game.upgradeCost(kind),
          level = game.upgrades[kind];
        return (
          '<div class="shop-row"><div class="shop-icon">' +
          icon(symbol) +
          "</div><div><b>" +
          title +
          " <small>" +
          level +
          "/" +
          SETTINGS.upgradePrices[kind].length +
          "</small></b><small>" +
          detail +
          '</small></div><button id="upgrade-' +
          kind +
          '" data-action="buy" data-kind="' +
          kind +
          '" ' +
          (cost === null || game.coins < cost ? "disabled" : "") +
          ">" +
          (cost === null ? "MAX" : icon("coin") + cost) +
          "</button></div>"
        );
      })
      .join("")
  );
}
function renderOverlay() {
  const key =
    (game.paused ? "paused" : game.mode) +
    ":" +
    shopTab +
    ":" +
    shopOpen +
    ":" +
    game.coins +
    ":" +
    game.animalCounts.join(",") +
    ":" +
    meta.revision;
  if (key === overlayKey) return;
  overlayKey = key;
  const mode = game.paused ? "paused" : game.mode;
  $("overlay").hidden = mode === "playing";
  root.classList.toggle("park-mode", mode === "upgrades");
  root.classList.toggle("paused", mode === "paused");
  $("overlay").classList.toggle("park-overlay", mode === "upgrades");
  if (mode === "playing") return;
  const card = $("overlay-card");
  card.classList.toggle("summary-card", mode === "summary");
  if (mode === "paused") {
    card.innerHTML =
      '<div class="round-eyebrow">' +
      icon("pause") +
      "</div><h1>Paused</h1><p>" +
      dayLabel(game.round) +
      ' · Time and cooking are paused</p><button id="resume" class="primary-action" data-action="resume">Resume</button><button id="restart-day" class="secondary-action danger" data-action="restart">' +
      icon("replay") +
      ' Restart day</button><small>Resets today’s earnings. Keeps earlier upgrades.</small><button id="end-day" class="secondary-action" data-action="end-day">' +
      icon("tram") +
      " End day · return to upgrades</button><small>Keeps earned coins. No end-of-day stars.</small>";
    return;
  }
  if (mode === "summary") {
    const s = game.summary;
    card.innerHTML =
      '<div class="summary-scroll"><div class="round-eyebrow">' +
      icon("flag") +
      " " +
      dayLabel(s.round) +
      "</div><h1>" +
      (s.weekEnd ? "Week " + s.week + " complete!" : s.dayName + " done!") +
      '</h1><div class="summary-animals">' +
      s.enclosures
        .map(
          (o) =>
            '<div class="animal-result"><div class="animal-portrait">' +
            animalPortrait(o.index) +
            '</div><b class="animal-name">' +
            SPECIES[o.index].name +
            '</b><div class="animal-stars">' +
            starRow(o.stars) +
            '</div><div class="animal-money">' +
            icon("coin") +
            o.earnings +
            "</div></div>",
        )
        .join("") +
      '</div><div class="results-money">' +
      icon("coin") +
      " +" +
      s.earned +
      "</div><p>Served " +
      s.served +
      " · Missed " +
      s.missed +
      " · Tips " +
      s.tips +
      '</p><div class="bonus-line">' +
      icon("star") +
      " " +
      (s.bonus
        ? "Every enclosure happy · +1 bonus star"
        : "2+ stars in every enclosure → +1 bonus") +
      "</div><p>Today +" +
      s.roundStars +
      " ⭐ · Total " +
      game.stars +
      " ⭐</p>" +
      metaSummary(s, meta) +
      '</div><button id="to-upgrades" class="primary-action" data-action="upgrades">Return to zoo · upgrades</button>';
    return;
  }
  if (mode === "upgrades") {
    card.innerHTML =
      '<div class="park-title"><h1>Your zoo</h1><p>' +
      game.owned.length +
      " habitats · " +
      game.animalCounts.reduce((n, c) => n + c, 0) +
      ' animals</p></div><div class="park-side"><button id="park-zoo" data-action="tab" data-tab="zoo">' +
      icon("paw") +
      '<span>Animals</span></button><button id="park-tram" data-action="tab" data-tab="tram">' +
      icon("tram") +
      "<span>Tram</span></button>" +
      (META_PHASE >= 3 && meta.unlocked("facilities")
        ? '<button id="park-facilities" data-action="tab" data-tab="facilities">' + icon("cart") + "<span>Facilities</span></button>"
        : "") +
      "</div>" +
      zooLevelRing(meta) +
      eventCards(meta) +
      (META_PHASE >= 4
        ? '<div class="map-gems">' + icon("gem") + "<b>" + meta.data.gems + "</b></div>"
        : "") +
      '<button id="mini-tram" class="map-hit" data-action="tab" data-tab="tram" aria-label="Upgrade miniature tram"></button>' +
      // 2.13 · over each built shop on the globe: its coins to collect (or what it earns per hour)
      Object.entries(B.facilities)
        .filter(([type]) => meta.data.facilities[type]?.level)
        .map(
          ([type, spec]) =>
            '<button id="fac-hit-' + type + '" class="map-hit fac-hit" data-action="tab" data-tab="facilities" aria-label="' + spec.name + ' upgrades"></button>' +
            // 2.13.1 · a clear glass bubble with one big coin (like the food-order bubble); only while coins wait
            '<button id="fac-pin-' + type + '" class="fac-pin" data-action="fac-collect" data-type="' + type + '" aria-label="Collect ' + spec.name + ' coins">' +
            '<span class="fac-coin">' + icon("coin") + '</span><i class="spark s1"></i><i class="spark s2"></i><i class="spark s3"></i><span class="fac-amt"></span></button>',
        )
        .join("") +
      PARK_ZONES.map(
        (z) =>
          (z.id === "polar"
            ? '<button data-action="tab" data-tab="polar" id="zone-polar" class="zone-label zone-open' + (!meta.data.polar && meta.canUnlockPolar() ? " can-unlock" : "") + '" aria-label="Polar'
            : '<button data-action="zone-future" data-name="' + z.name + '" data-level="' + (B.zooLevel.unlock[z.id] || "") + '" id="zone-' + z.id + '" class="zone-label zone-open zone-future" aria-label="' + z.name) +
          (z.id === "polar" && meta.data.polar
            ? ', unlocked"><span aria-hidden="true">✨</span>'
            : ', locked"><span class="zone-lock" aria-hidden="true">' + icon("lock") + "</span>") +
          z.name +
          (!meta.data.polar || z.id !== "polar" ? (B.zooLevel.unlock[z.id] && !meta.unlocked(z.id) ? '<small class="zone-lv">Lv ' + B.zooLevel.unlock[z.id] + "</small>" : "") : "") +
          (z.id === "polar" ? (!meta.data.polar && meta.canUnlockPolar() ? "<em>!</em>" : "") : "") + "</button>",
      ).join("") +
      (new URLSearchParams(location.search).has("debug")
        ? '<button class="debug-clock" data-action="tab" data-tab="debug">Test clock</button>'
        : "") +
      '<div id="zone-savanna" class="active-zone-label">Savanna</div><div class="park-bottom">' +
      chestDock(meta) +
      metaNav(meta) +
      '<button id="next-round" class="primary-action" data-action="next">Start ' +
      dayInfo(game.nextDay).name +
      (dayEvent(game.nextDay)
        ? " " + icon(EVENT_ART[dayEvent(game.nextDay)])
        : "") +
      (meta.data.selectedBoost
        ? " · " + icon(BOOST_ART[meta.data.selectedBoost])
        : "") +
      "</button></div>" +
      (shopOpen
        ? '<button class="shop-scrim' + (shopTab === "quests" ? ' goals-scrim' : '') + '" data-action="close-shop" aria-label="Close panel"></button><section id="shop-sheet" class="' + (shopTab === "quests" ? 'goals-sheet' : '') + '" role="dialog" aria-modal="true" aria-label="' + (shopTab === "quests" ? 'Keeper Goals' : 'Zoo management') + '"><button class="close-shop" data-action="close-shop" aria-label="Close upgrades">×</button><div class="shop-balance">' +
          icon("coin") +
          " " +
          game.coins +
          " · " +
          icon("gem") +
          " " +
          meta.data.gems +
          '</div><div class="shop-scroll">' +
          shopContent() +
          "</div></section>"
        : "");
  }
}
function sync() {
  hud?.sync();
  if (game.mode !== "playing" && !adPending) rewardReveal?.pump();
}
function layout() {
  hud?.layout();
}
try {
  view = await createScene($("scene"));
  hud = createHud({
    root,
    game,
    view,
    orderButtons,
    animalButtons,
    mapDots,
    renderOverlay,
  });
  hud.resize();
  sync();
  dragController = installKitchenDrag({
    root,
    game,
    onLift(id) {
      game.dragSource = id;
      view.setDragSource(id);
    },
    onTapHint(id) {
      // Click handlers handle taps. This hook only distinguishes tap from drag.
    },
    onDrop(id, target, food) {
      if (target === "trash") {
        const ok = game.discard(id);
        if (ok) {
          const r=$('trash').getBoundingClientRect(),a=root.getBoundingClientRect();
          floatEffect('trash',(r.x+r.width/2-a.x)/a.width,(r.y+r.height/2-a.y)/a.height);
        }
        sync();
        return ok;
      }
      const result = ingredientById(id)
        ? game.dropIngredient(food, target)
        : game.transferPrepared(id, target);
      sync();
      return result.ok;
    },
  });
  new ResizeObserver(() => {
    view.resize();
    hud.resize();
  }).observe(root);
  await view.prepare(game);
  await welcome(sound, testMode, {
    hasSave: hasSavedGame,
    async onNewGame() {
      reset();
      campaignReady = true;
      save();
      await view.prepare(game);
    },
  });
  campaignReady = true;
  save();
  if (game.mode === 'playing') eventIntro.start();
  lastTime = performance.now();
  let lastUi = 0,
    lastMeta = 0;
  let chestReadyKey = "";
  function frame(now) {
    const realDt = Math.min((now - lastTime) / 1000, 1);
    lastTime = now;
    if (!document.hidden) {
      if (!game.eventIntro) ftue.update();
      // 2.14.13 · the event banner opens once the camera has landed on the cage
      eventIntro.update(!ftue.touring && view.blend < 0.02 && !(game.tourLift > 0.02) && !game.travel);
      // 2.8.23 · the tutorial can slow time for the first-feed hero moment
      const dt = realDt * ftue.timeScale;
      if (game.active) clock += dt;
      handleEvents(game.tick(dt));
      clockTicks(now);
      flushReactions();
      sound.updateMusic(!game.paused);
      const rendered = view.update(dt, reducedMotion ? 0 : clock, game);
      if (view.takeRoar?.()) sound.play("roar", game.station === 0 ? 0.45 : 0.1);
      if (now - lastMeta >= 1000) {
        meta.update();
        if (game.mode === "upgrades" && !chestFlying && meta.kickTutorialChest()) overlayKey = "";
        updateDeadlines(root, meta.now());
        // 2.13.5 · a chest that finishes while the panel is open turns into "Open"
        const readyKey = meta.data.chests.map((c) => (c.finishAt !== null && c.finishAt <= meta.now() ? 1 : 0)).join("");
        if (readyKey !== chestReadyKey) {
          chestReadyKey = readyKey;
          meta.changed();
        }
        if (
          game.mode === "upgrades" &&
          shopTab === "league" &&
          shopOpen &&
          Math.floor(now / 30000) !== meta.leagueRenderAt
        ) {
          meta.leagueRenderAt = Math.floor(now / 30000);
          meta.changed();
        }
        if (meta.notices.length) {
          notice(meta.notices.at(-1));
          meta.notices.length = 0;
        }
        showOffline();
        meta.heartbeat();
        if (game.mode !== "playing") save();
        lastMeta = now;
      }
      if (now - lastUi >= 50) {
        sync();
        lastUi = now;
      }
      if (rendered) layout();
      dragController.refresh();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__zoo = {
    version: GAME_VERSION,
    ready: true,
    renderInfo: () => ({ ...view.renderer.info.render, geometries: view.renderer.info.memory.geometries, textures: view.renderer.info.memory.textures, programs: view.renderer.info.programs?.length }),
    snapshot: () =>
      JSON.parse(
        JSON.stringify({
          round: game.round,
          mode: game.mode,
          coins: game.coins,
          earned: game.earned,
          stars: game.stars,
          served: game.served,
          missed: game.missed,
          time: game.time,
          started: game.started,
          paused: game.paused,
          ended: game.ended,
          station: game.station,
          travel: game.travel,
          travelDuration: game.travelDuration,
          drag: dragController.snapshot(),
          grill: game.grill,
          binder: game.binder,
          flipped: game.flipped,
          chops: game.chops,
          cookiesLeft: game.cookiesLeft,
          fever: !!game.fever,
          gentle: !!game.gentle,
          grillFood: game.grillFood,
          binderFood: game.binderFood,
          pantry: game.pantry,
          burn: game.burn,
          plates: game.plates,
          crate: meta.live?.crateCount ?? 0,
          blender: game.blender,
          blenderFood: game.blenderFood,
          fruits: game.fruits,
          gauge: game.gauge,
          zone: game.blendZone,
          shelf: game.shelfFruits,
          orders: game.orders,
          upgrades: game.upgrades,
          animalCounts: game.animalCounts,
          trackLength: game.trackLength,
          activeBoost: game.activeBoost,
          summary: game.summary,
          meta: meta.serialize(),
          scene: {
            route: view.stations.map((g) => ({
              x: g.position.x,
              z: g.position.z,
              yaw: g.rotation.y,
              visible: g.visible,
            })),
            crowd: view.stations.map((g) =>
              g.userData.visitors.map((v) => v.userData.response || "watch"),
            ),
            feeding: game.orders.map((o, i) => ({
              style: FEEDING[i].style,
              ...feedingPhase(o, i),
              foodVisible:
                view.stations[i].userData.animal.userData.mealFood.visible,
              head: view.stations[
                i
              ].userData.animal.userData.head.position.toArray(),
            })),
            animals: view.stations.map((g, i) => game.animalCounts[i]),
            artModels: view.stations.map((g) =>
              g.userData.animal.userData.blob ? "glb" : "procedural",
            ),
            penWidths: view.stations.map((g) => g.userData.width),
            poses: view.stations.map((g) =>
              g.userData.animals
                .filter((a) => a.visible)
                .map((a) => ({
                  x: a.position.x,
                  z: a.position.z,
                  walking: a.userData.walking,
                  heading: a.rotation.y,
                  gaze: a.userData.head.rotation.y,
                  legs: (a.userData.legs || []).map((l) => l.rotation.x),
                })),
            ),
            roaring: view.stations[0].userData.animals
              .filter((a) => a.visible)
              .map((a) => !!a.userData.roarMouth?.visible),
          },
          audio: {
            ready: sound.ready,
            muted: sound.muted,
            error: sound.error || null,
            played: sound.played,
            active: sound.sources.size,
            music: !!sound.musicSource,
            errors: sound.errors,
            loaded: Object.keys(sound.buffers),
          },
          renderStats: { ...view.stats, domWrites: hud.writes },
          drawCalls: view.drawCalls,
        }),
      ),
    map: () => view.mapPositions(),
    feedingTargets: () => view.feedingPositions(),
    audience: (station) => view.audiencePositions(station),
    project: () =>
      Object.fromEntries(
        Object.entries(view.anchors).map(([id, v]) => [id, view.project(v)]),
      ),
  };
  if (testMode)
    window.__zoo.test = {
      meta: () => meta,
      summary: () => game.summary,
      feed(food) {
        const r = game.feed(food);
        sync();
        return r?.ok;
      },
      metaSet(values) {
        Object.assign(meta.data, values);
        meta.changed();
        sync();
      },
      skip(ms) {
        meta.skip(ms);
        sync();
      },
      tick: (dt) => handleEvents(game.tick(dt)),
      reset,
      patience(i, r) {
        game.orders[i].patience = game.orders[i].maxPatience * r;
      },
      hungry(i, animalIndex = 0) {
        game.orders.forEach((o) => (o.active = false));
        const o = game.orders[i];
        o.active = true;
        o.patience = o.maxPatience;
        o.animalIndex = animalIndex;
        o.feed = null;
        o.reactionLeft = 0;
        o.reaction = null;
        o.cooldown = 0;
        sync();
      },
      idle(i, seconds = 30) {
        const o = game.orders[i];
        o.active = false;
        o.feed = null;
        o.reactionLeft = 0;
        o.cooldown = seconds;
        sync();
      },
      order(i, food, extra = null) {
        const o = game.orders[i];
        o.food = food;
        o.extra = extra;
        o.combo = !!extra;
        sync();
      },
      round(n) {
        game.beginRound(n);
        resetView();
        sync();
      },
      coins(n) {
        game.coins = n;
        overlayKey = "";
        sync();
      },
      poop(i, angry) {
        game.addPoop(i, angry);
        sync();
      },
      water(i, value) {
        game.orders[i].waterLevel = value;
        game.orders[i].waterClean = value;
        sync();
      },
      set(values) {
        Object.assign(game, values);
        sync();
      },
      live(kind) {
        meta.live.force(kind);
        overlayKey = "";
        sync();
      },
      liveData: () => meta.live.snapshot(),
      boxes(n) {
        meta.live.d.boxes.smart = n;
        meta.changed();
        sync();
      },
      costume(id, copies = 0, species) {
        meta.live.d.costumes[id] = { copies };
        if (species !== undefined) meta.data.equipped[species] = id;
        meta.changed();
        sync();
      },
      rat: () => game.rat,
      // 2.12
      robot(minutes) {
        meta.data.robotUntil = minutes > 0 ? meta.now() + minutes * 60000 : 0;
        meta.changed();
        sync();
      },
      facility(type, level = 1, stored = 0) {
        meta.data.facilities[type] = { level, finishAt: null, stored, tick: meta.now() };
        meta.changed();
        sync();
      },
    };
} catch (error) {
  console.error(error);
  $("loading")?.remove();
  $("error").hidden = false;
}

// ---------------- 2.8.12 · cheat panel (prototype only) ----------------
// A small, faded button in the bottom-left corner, on the play screen and the zoo map.
{
  const CHEATS = [
    ["coins", "+1000 coins", () => (game.coins += 1000)],
    ["gems", "+100 gems", () => (meta.data.gems += 100)],
    ["stars", "+20 stars", () => (game.stars += 20)],
    ["xp", "+100 Zoo XP", () => meta.addXp(100)],
    ["level", "+1 Zoo Level", () => meta.addXp(meta.levelNeed - meta.data.zoo.xp)],
    ["chest", "+ Gold chest", () => meta.addChest("gold")],
    ["chests", "Chests ready", () => meta.data.chests.forEach((c) => (c.finishAt = meta.now()))],
    ["hour", "Skip 1 hour", () => meta.skip(3600000)],
    ["box", "+5 food boxes", () => meta.live.grant({ foodBox: 5 }, { reveal: false })],
    ["costume", "Costume box", () => meta.live.grant({ costumeBox: 1 })],
    ["chef", "Start Chef", () => meta.live.force("michelin")],
    ["school", "Start School", () => meta.live.force("school")],
    ["race", "Start Race", () => meta.live.force("race")],
    ["ads", "Reset ad limits", () => {
      meta.live.d.ads = { key: "", used: 0 };
      if (meta.data.chestAds) meta.data.chestAds.used = 0;
    }],
    ["time", "+0:30 day time", () => game.mode === "playing" && (game.time += 30)],
    ["fever", "Fever now", () => game.mode === "playing" && !game.fever && ftue.fever()],
    ["end", "End day now", () => {
      if (game.mode !== "playing") return;
      game.prep = 0;
      game.started = true;
      game.time = Math.min(game.time, 0.2);
    }],
  ];
  const fab = document.createElement("button");
  fab.id = "cheat-fab";
  fab.type = "button";
  fab.setAttribute("aria-label", "Cheats");
  fab.textContent = "⚙";
  const panel = document.createElement("section");
  panel.id = "cheat-panel";
  panel.hidden = true;
  panel.innerHTML =
    '<header><b>Cheats</b><button type="button" data-cheat="close" aria-label="Close">×</button></header><div>' +
    CHEATS.map(([id, label]) => `<button type="button" data-cheat="${id}">${label}</button>`).join("") +
    "</div>";
  root.append(fab, panel);
  fab.addEventListener("click", (e) => {
    e.stopPropagation();
    panel.hidden = !panel.hidden;
  });
  panel.addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-cheat]");
    if (!b) return;
    if (b.dataset.cheat === "close") return (panel.hidden = true);
    const c = CHEATS.find(([id]) => id === b.dataset.cheat);
    c[2]();
    meta.changed();
    save();
    overlayKey = "";
    sync();
    notice("Cheat: " + c[1]);
  });
}

// ---------------- 2.8.13 · button sounds ----------------
// One listener for every button in the game. Gameplay buttons (stations, trays,
// ingredients, candies, food box, prep) already play their own result sounds.
{
  const OWN_SOUND = ".world-button, .plate-button, #prep-go, #food-crate, .candy-target, #cheat-panel [data-cheat]:not([data-cheat=close])";
  const REWARD = new Set(["robot-buy", "quest", "goal", "goal-track", "weekly", "purchase", "polar", "box-buy", "costume-box", "boost-buy", "facility", "accessory", "craft"]);
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled || b.matches(OWN_SOUND)) return;
      const action = b.dataset.action,
        m = b.dataset.meta;
      let name = "tap",
        volume = 0.55; // 2.13.1 · louder: taps did not feel like presses
      if (action === "tab" || b.id === "cheat-fab" || b.id === "pantry") name = "open";
      else if (action === "close-shop" || b.matches(".close-shop, [data-cheat=close]") || b.getAttribute("aria-label") === "Close") name = "close";
      else if (m && REWARD.has(m)) (name = "coin"), (volume = 0.28);
      else if (action === "zone-future") name = "busy";
      sound.play(name, volume);
    },
    true,
  );
  // taps on a disabled button still deserve a soft "no"
  document.addEventListener(
    "pointerup",
    (e) => {
      const b = e.target.closest("button");
      if (b && b.disabled && !b.matches(OWN_SOUND)) sound.play("busy", 0.2);
    },
    true,
  );
}
