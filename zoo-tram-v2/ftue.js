// 2.8.23 · First day as a short, text-free show (about a minute):
//   1. Level preview – the camera lifts and the tram glides one loop past every cage
//                (no sounds), then settles back at the lion (tap speeds it up)
// 2.9.5 · every later day opens with the same preview, quick (~2–3 s): today's cages at a glance
//   2. Cook    – a ghost hand taps the raw steak; the clock waits
//   3. Serve   – tap the grill; the first meal is a slow-motion hero moment
//   4. Move    – the screen dims around the arrow, that side glows and the next
//                animal calls from off-screen
//   5. Free    – the player cooks for the next cages alone; a hand only appears
//                after a few idle seconds
//   6. Fever   – the last 15 s: every animal is hungry at once, coins ×2
// The whole first day can't be lost (patience stops at "happy").
//   7. Zoo map – tap Start for the next day
import { icon } from "./icons.js";
import { BALANCE as B } from "./balance.js";
import { SPECIES } from "./model.js";

const HAND =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 30V12a5 5 0 0 1 10 0v14l2-1a5 5 0 0 1 6 2l1 1a5 5 0 0 1 6 2l1 1a5 5 0 0 1 6 3v13c0 9-7 15-16 15h-4c-6 0-10-3-13-8l-9-15a5 5 0 0 1 8-6z" fill="#fff" stroke="#1f3b52" stroke-width="3" stroke-linejoin="round"/></svg>';
// species index → its call
const CALLS = ["roar", "zebra", "giraffe", "capybara", "hyrax", "raccoon"];
// the button that starts each dish
const SOURCE = {
  steak: "raw-steak",
  chicken: "chicken-source",
  fish: "fish-source",
  leaves: "leaves",
  hay: "hay",
  smoothie: "fruit-source",
  vegetables: "vegetables-source",
  corn: "corn-source",
  carrot: "carrot-source",
  salad: "salad-source",
};
const FOOD_FRUITS = {
  "smoothie-banana": ["banana"],
  "smoothie-apple": ["apple"],
  "smoothie-orange": ["orange"],
  smoothie: ["banana", "apple", "orange"],
};
const FEVER_SECONDS = 15;
const IDLE_HINT_MS = 3500;

export function createFtue({ root, game, meta, sound }) {
  const done = (meta.data.ftue ??= {});
  const ALL = { tour: true, hero: true, cook: true, serve: true, move: true, fever: true, start: true };
  // players who already got going skip the tutorial
  if (!done.started && (game.nextDay > 1 || game.round > 1 || game.stars > 0)) Object.assign(done, ALL);
  // saves from before 2.8.23 that finished the old steps skip the new beats too
  if (done.cook && done.serve && done.move) Object.assign(done, { tour: true, hero: true, fever: true });
  // 2.9.8 · every dish is taught step by step the first time an animal orders it.
  // Saves from before: dishes already on their menu count as learned.
  if (!done.dishes) {
    done.dishes = { steak: true };
    if (done.fish) done.dishes.fish = true;
    if (done.start)
      for (const f of ["fish", "leaves", "hay", "chicken", "smoothie", "corn", "carrot"])
        if ((B.menuDay[f] || 1) < game.nextDay) done.dishes[f] = true;
    if (done.start && game.nextDay > B.combo.day) done.dishes.combo = true;
  }
  delete done.fish;
  done.started = true;

  const make = (cls, html = "") => {
    const el = document.createElement("div");
    el.className = cls;
    el.hidden = true;
    el.innerHTML = html;
    root.appendChild(el);
    return el;
  };
  const hand = make("ftue-hand", HAND),
    spot = make("ftue-spot"),
    edge = make("ftue-edge"),
    blocker = make("ftue-blocker"),
    badge = make("ftue-fever-badge", `${icon("coin")}<b>×2</b>`),
    frame = make("ftue-fever-frame"),
    feverPop = make("fever-pop", "<b>FEVER!</b><span>×2</span>"),
    // 2.9.8 · focus: the screen dims (navy, 30%) except a sharp hole over what to press
    mask = make("ftue-mask", '<i class="ftue-hole"></i>');
  const hole = mask.firstChild;

  let lastInput = performance.now(),
    target = null,
    moveSince = 0,
    moveFrom = null,
    moveCalled = false,
    pulsing = null,
    tour = null,
    tourWaitFrom = 0,

    // set when Start is tapped on the zoo map: a quick tour opens every later day
    quickTourAt = 0,
    heroAt = 0;
  root.addEventListener("pointerdown", () => (lastInput = performance.now()), true);
  blocker.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    endTour(true);
  });

  const $ = (id) => document.getElementById(id);
  const visible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && getComputedStyle(el).visibility !== "hidden";
  };
  const firstDay = () => game.round === 1 && !done.fever;
  function show(el, idleMs = 900) {
    target = el;
    hand.classList.remove("drag");
    if (!visible(el) || performance.now() - lastInput < idleMs) {
      hand.hidden = true;
      return false;
    }
    const a = root.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    hand.style.left = r.left - a.left + r.width * 0.55 + "px";
    hand.style.top = r.top - a.top + r.height * 0.55 + "px";
    hand.hidden = false;
    return true;
  }
  function pulse(el) {
    if (pulsing !== el) {
      pulsing?.classList.remove("ftue-pulse");
      pulsing = el;
      el?.classList.add("ftue-pulse");
    }
    placeMask();
  }
  // 2.9.9 · no overlay, only the ghost hand. In the 3D scene the camera leans toward the
  // step being taught (a counter button, or the side of the arrow), eases back out after
  // the tap, and only then leans toward the next step.
  let focusId = null,
    focusGapUntil = 0;
  function placeMask() {
    mask.hidden = true;
    const el = pulsing,
      ok = el && el.isConnected && visible(el) && !tour && game.mode === "playing",
      id = ok && (el.closest(".world-button") || el.id === "left" || el.id === "right") ? el.id : null,
      now = performance.now();
    if (id !== focusId) {
      if (focusId && id) focusGapUntil = now + 450;
      focusId = id;
    }
    game.focusTarget = id && now >= focusGapUntil ? id : null;
  }
  // 2.9.8 · the arrow lesson uses the same dim-and-hole focus as everything else
  function spotlight(el) {
    spot.hidden = edge.hidden = true;
    if (el) pulse(el);
  }
  // 2.14.5 · a ghost hand that drags from one element to another (the trash lesson)
  function showDrag(from, to) {
    target = from;
    if (!visible(from) || !visible(to)) return (hand.hidden = true), false;
    const a = root.getBoundingClientRect(),
      r = from.getBoundingClientRect(),
      t = to.getBoundingClientRect(),
      x = r.left - a.left + r.width * 0.5,
      y = r.top - a.top + r.height * 0.45;
    hand.style.left = x + "px";
    hand.style.top = y + "px";
    hand.style.setProperty("--dx", t.left - a.left + t.width * 0.45 - x + "px");
    hand.style.setProperty("--dy", t.top - a.top + t.height * 0.4 - y + "px");
    hand.classList.add("drag");
    hand.hidden = false;
    return true;
  }
  function clear() {
    hand.classList.remove("drag");
    hand.hidden = true;
    target = null;
    pulse(null);
    spotlight(null);
    game.hold = null;
  }

  // ---- 1. Tour: one smooth loop past every cage, camera lifted ------------
  const smooth = (x) => {
    const p = Math.max(0, Math.min(1, x));
    return p * p * (3 - 2 * p);
  };
  function startTour(quick) {
    const owned = game.owned;
    if (owned.length < 2 || done.noTours) {
      if (!quick) done.tour = true;
      return;
    }
    const n = owned.length;
    tour = {
      quick,
      t: 0,
      speed: 1,
      // 2.14.14 · the later-day ride was too fast to follow (2.2 s for three cages)
      dur: quick ? Math.min(6.5, n * 1.3) : 2.4 + n * 1.1,
      L: game.trackLength,
      last: performance.now(),
    };
    game.hold = "all";
    blocker.hidden = false;
    root.classList.add("ftue-tour");
  }
  function stepTour(now) {
    const dt = Math.min(0.1, (now - tour.last) / 1000);
    tour.last = now;
    tour.t += dt * tour.speed;
    const k = Math.min(1, tour.t / tour.dur),
      // ease in and out, but keep a gentle glide through the middle
      e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
    game.tourOffset = e * tour.L;
    game.tourLift = Math.min(smooth(k / 0.16), smooth((1 - k) / 0.24));
    if (k >= 1) endTour(false);
  }
  function endTour(skipped) {
    if (!tour) return;
    // a tap only speeds the ride up, so the camera never jumps
    if (skipped) {
      tour.speed = 4;
      return;
    }
    if (!tour.quick) done.tour = true;
    tour = null;
    game.tourOffset = game.tourLift = 0;
    blocker.hidden = true;
    root.classList.remove("ftue-tour");
    game.hold = null;
    lastInput = 0;
  }

  function hintTarget() {
    const o = game.orders[game.station];
    if (!o?.active) return null;
    const food = o.food,
      tray = game.plates.findIndex((f) => f === food);
    if (game.grill === "flip" && game.grillFood === food) return $("grill");
    if (game.binder === "chop" && (game.binderFood === food || (food === "fish" && game.binderFood === "fillet"))) return $("binder");
    // 2.10.3 · smoothies: fruit from the shelf, then stop the gauge on the blender
    const fruits = FOOD_FRUITS[food];
    if (fruits && game.blender !== "ready" && tray < 0) {
      if (game.blender === "blend" && game.blendRecipe === food) return $("blender");
      const next = fruits.find((f) => !game.fruits.includes(f));
      if (next && game.blender !== "blend") return $("fruit-" + next);
      if (next && fruits.length > 1) return $("fruit-" + next);
      return $("blender");
    }
    if (tray >= 0) return $("plate-" + tray);
    for (const key of ["grill", "binder", "blender"])
      if (game[key] === "ready" && (game[key + "Food"] === food || (food === "fish" && game[key + "Food"] === "fillet")))
        return $(key);
    const busy = ["grill", "binder", "blender"].some(
      (k) => game[k] === "cooking" && (game[k + "Food"] === food || (food === "fish" && game[k + "Food"] === "fillet")),
    );
    if (busy) return null;
    return $(SOURCE[food]);
  }

  function playStep() {
    if (!done.cook) {
      if (game.grill !== "empty") {
        done.cook = true;
        return playStep();
      }
      game.hold = "cook";
      pulse($("raw-steak"));
      return show($("raw-steak"));
    }
    if (!done.serve) {
      if (game.served > 0) {
        done.serve = true;
        clear();
        return playStep();
      }
      const ready = game.grill === "ready",
        tray = game.plates.findIndex((f) => f === "steak");
      if (ready) {
        game.hold = "all";
        pulse($("grill"));
        return show($("grill"), 300);
      }
      if (game.grill === "empty" && tray >= 0) {
        game.hold = "all";
        pulse($("plate-" + tray));
        return show($("plate-" + tray), 300);
      }
      if (game.grill === "empty") {
        // trashed or burnt away: show the first step again
        done.cook = false;
        return playStep();
      }
      // cooking: the clock waits, the green ring fills, no hand
      game.hold = "cook";
      hand.hidden = true;
      return pulse(null);
    }
    if (!done.move) {
      const here = game.orders[game.station],
        waiting = game.owned.filter((i) => i !== game.station && game.orders[i].active);
      if (moveFrom !== null && game.station !== moveFrom) {
        done.move = true;
        return clear();
      }
      if (game.travel > 0 || here.active || !waiting.length) {
        moveSince = 0;
        if (game.hold) clear();
        return;
      }
      // let the hero moment finish before the next lesson
      moveSince ||= performance.now();
      if (performance.now() - moveSince < 1800) return;
      moveFrom = game.station;
      const owned = game.owned,
        at = owned.indexOf(game.station),
        right = (owned.indexOf(waiting[0]) - at + owned.length) % owned.length <= owned.length / 2;
      const arrow = $(right ? "right" : "left");
      game.hold = "all";
      pulse(arrow);
      if (!moveCalled) {
        // the hungry animal calls from off-screen, from that side
        moveCalled = true;
        sound.play(CALLS[waiting[0]] || "tap", 0.45);
      }
      spotlight(arrow, right ? "right" : "left");
      return show(arrow, 300);
    }
    // 6. fever: the last seconds of the first day (checked before any lesson can return early)
    if (firstDay() && !game.fever && game.time <= FEVER_SECONDS && game.started) startFever();
    // 4c. 2.12 · the first pile: a hand on it; the crowd walks off until it is gone
    if (poopLesson()) return;
    // 4d. 2.12.5 · each new dish gets one ghost-hand walkthrough the first time it is ordered
    if (dishStep()) return;
    // 4b. 2.10.3 · no per-dish walkthroughs: cooking is taught once (steak);
    // every other dish shows its recipe as icons on the order bubble
    // 5. free play on the first day: a hand only after a few idle seconds
    if (firstDay()) {
      const t = hintTarget() || waitingArrow();
      if (t && performance.now() - lastInput > IDLE_HINT_MS) {
        pulse(t);
        show(t, 0);
      } else {
        hand.hidden = true;
        pulse(null);
      }
    }
  }

  // 2.9.6 · nothing to cook here but someone else is hungry: point the arrow their way
  function waitingArrow() {
    if (game.travel > 0 || game.orders[game.station]?.active) return null;
    const owned = game.owned,
      waiting = owned.filter((i) => i !== game.station && game.orders[i].active);
    if (!waiting.length) return null;
    const at = owned.indexOf(game.station),
      right = (owned.indexOf(waiting[0]) - at + owned.length) % owned.length <= owned.length / 2;
    return $(right ? "right" : "left");
  }
  const SOURCES = new Set(Object.values(SOURCE));
  let lesson = null;
  function dishStep() {
    const here = game.station,
      o = game.orders[here],
      learned = done.dishes;
    if (lesson) {
      // the tram left before the dish arrived: try again at the next order
      if (here !== lesson.at) {
        lesson = null;
        clear();
        return false;
      }
      if (!o.active || o.serial !== lesson.serial) {
        for (const k of lesson.keys) learned[k] = true;
        // smoothies: only the first glass is taught; the others use the same moves
        if (lesson.keys.some((k) => FOOD_FRUITS[k])) for (const k of Object.keys(FOOD_FRUITS)) learned[k] = true;
        lesson = null;
        clear();
        return false;
      }
    } else {
      if (game.travel > 0 || !o?.active || game.mode !== "playing" || game.inPrep) return false;
      const keys = [];
      if (!learned[o.food]) keys.push(o.food);
      if (o.extra && !learned[o.extra]) keys.push(o.extra);
      if (o.combo && !learned.combo) keys.push("combo");
      if (!keys.length) return false;
      lesson = { at: here, serial: o.serial, keys };
    }
    if (game.travel > 0) return false;
    const el = hintTarget();
    if (!el) {
      // cooking: the clock waits, the ring fills, no hand
      game.hold = "cook";
      hand.hidden = true;
      pulse(null);
      return true;
    }
    // the blender gauge keeps sweeping: the hand shows only while the needle is in the zone
    if (el.id === "blender" && game.blender === "blend") {
      game.hold = "cook";
      pulse(el);
      const z = game.blendZone;
      if (z && game.gauge >= z[0] && game.gauge <= z[1]) show(el, 0);
      else hand.hidden = true;
      return true;
    }
    // picking up an ingredient lets the kitchen run; any other tap freezes everything
    game.hold = SOURCES.has(el.id) || el.id === "hay" || el.id.startsWith("fruit-") ? "cook" : "all";
    pulse(el);
    show(el, 300);
    return true;
  }

  function startFever() {
    game.fever = true;
    game.spawnCountdown = 0;
    for (const i of game.owned) game.orders[i].cooldown = Math.min(game.orders[i].cooldown, 0.6);
    game.fillOrders();
    root.classList.add("ftue-fever");
    // 2.9.8 · no screen frame: a big "FEVER!" pops once, the ×2 badge stays, the crowd doubles
    badge.hidden = false;
    feverPop.hidden = false;
    feverPop.classList.remove("go");
    void feverPop.offsetWidth;
    feverPop.classList.add("go");
    setTimeout(() => (feverPop.hidden = true), 1700);
    sound.play("cheer", 0.45);
    if (sound.musicSource) sound.musicSource.playbackRate.value = 1.15;
  }
  function endFever() {
    game.fever = false;
    root.classList.remove("ftue-fever");
    badge.hidden = frame.hidden = true;
    if (sound.musicSource) sound.musicSource.playbackRate.value = 1;
  }

  function update() {
    const now = performance.now();
    if (pulsing) placeMask();
    else if (!mask.hidden) placeMask();
    // the first day can't be lost
    game.gentle = firstDay() && game.mode === "playing";
    if (tour) return stepTour(now);
    if (quickTourAt) {
      // wait for the zoo map to fly away; a player who already started skips it
      if (game.mode !== "playing" || game.started || game.round === 1) quickTourAt = 0;
      else if (!game.paused && now >= quickTourAt) {
        quickTourAt = 0;
        return startTour(true);
      } else return;
    }
    if (game.mode !== "playing" && game.fever) {
      endFever();
      if (game.round === 1) done.fever = true;
    }
    if (Object.keys(ALL).every((k) => done[k])) {
      // 2.9.8 · a new dish is walked through step by step the first time it is ordered
      // 2.10.3 · dishes are no longer walked through one by one (recipe icons on bubbles instead)
      // 2.9 · new verbs later in the week get one ghost hand at the moment of need
      // 2.12.5 · back to one walkthrough per new dish (recipe icons on the bubble removed)
      if (game.mode === "playing" && !game.paused && (dishStep() || teachLater(now))) return;
      if (target || game.hold) clear();
      return;
    }
    if (game.mode === "playing" && !game.paused && !game.inPrep) {
      if (!done.tour && game.round === 1 && !done.cook) {
        // wait a beat after the welcome screen, then ride past the cages
        tourWaitFrom ||= now;
        if (now - tourWaitFrom > 600) startTour(false);
        return;
      }
      return playStep();
    }
    if (game.hold) game.hold = null;
    spotlight(null);
    if (game.mode === "upgrades" && !done.start) return mapStep();
    if (game.mode === "summary" && !done.start && !document.querySelector(".reward-backdrop")) {
      const back = $("to-upgrades");
      pulse(back);
      return show(back, 2500);
    }
    hand.hidden = true;
    pulse(null);
  }

  // ---- 7. after day 1, on the zoo map: chest (robot trial + coins) → 2 goals → Keeper reward → +1 lion → cotton candy cart → +1 tray → Start
  // One ghost hand at a time; a stray tap (another tab) is led back via its close button.
  const LESSON_ANIMAL = 0; // lion: +1 animal in an existing cage
  let mapSince = 0;
  function mapStep() {
    // New Game swaps in a fresh meta object: always read the live one
    const M = () => game.meta || meta;
    hand.hidden = true;
    if (document.querySelector(".reward-backdrop, .chest-fly")) return pulse(null);
    const sheet = document.getElementById("shop-sheet"),
      close = () => {
        const c = sheet?.querySelector(".close-shop");
        pulse(c);
        return show(c, 600);
      };
    const point = (el, idle = 600) => {
      if (!el) return pulse(null);
      pulse(el);
      return show(el, idle);
    };
    // 1. the first chest: wait for its 7-second unlock, then open it
    if (!done.mapChest) {
      const chest = M().data.chests[0];
      mapSince ||= performance.now();
      // the day's chest may still be flying into its slot
      if (!chest && performance.now() - mapSince < 3000) return pulse(null);
      if (!chest) done.mapChest = true;
      else {
        done.chestId ??= chest.id;
        if (!M().data.chests.some((c) => c.id === done.chestId)) done.mapChest = true;
        else {
          const ready = chest.finishAt !== null && chest.finishAt <= M().now();
          if (sheet) {
            const open = sheet.querySelector('[data-meta="open-chest"]');
            if (open) return point(open);
            if (sheet.querySelector(".ui-chest-list") && !ready) return pulse(null);
            return close();
          }
          const slot = document.querySelector(".chest-dock button");
          if (!ready) {
            // the slot counts down by itself; nothing to press yet
            if (chest.finishAt === null) M().kickTutorialChest();
            return pulse(slot);
          }
          return point(slot);
        }
      }
    }
    // 2. 2.10 · two Keeper Goals, then the first reward on the Keeper bar
    const live = M().live,
      g = live?.d?.goals,
      goalsSheet = () => sheet?.querySelector(".keeper-goals"),
      goalEntry = () => [...document.querySelectorAll('[data-tab="quests"]')].find(visible);
    if (!done.mapGoal) {
      let ready = 0;
      if (g) for (let day = 1; day <= live.goalDay; day++)
        for (let i = 0; i < 5; i++) {
          const t = live.task(day, i);
          if (t.done && !t.claimed) ready++;
        }
      const claimed = g ? Object.keys(g.claimed || {}).length : 0;
      done.goalsBefore ??= claimed;
      if (!ready || claimed - done.goalsBefore >= 2) done.mapGoal = true;
      else {
        if (goalsSheet()) return point(sheet.querySelector('[data-meta="goal"]:not([disabled])'));
        if (sheet) return close();
        return point(goalEntry());
      }
    }
    if (!done.mapTrack) {
      if (!g || !live.trackReady(0)) done.mapTrack = true;
      else {
        if (goalsSheet()) return point($("goal-track-0"));
        if (sheet) return close();
        return point(goalEntry());
      }
    }
    // 3. grow the zoo: one more lion in its cage
    if (!done.mapAnimal) {
      done.lionsBefore ??= game.animalCounts[LESSON_ANIMAL];
      const cost = game.animalCost(LESSON_ANIMAL),
        full = game.animalCounts[LESSON_ANIMAL] >= 3;
      if (game.animalCounts[LESSON_ANIMAL] > done.lionsBefore || full || game.coins < cost) done.mapAnimal = true;
      else {
        if (sheet && $("buy-animal-" + LESSON_ANIMAL)) {
          const buy = $("buy-animal-" + LESSON_ANIMAL);
          buy.scrollIntoView({ block: "nearest" });
          return point(buy);
        }
        if (sheet) return close();
        return point($("park-zoo"));
      }
    }
    // 4. 2.12 · the cotton candy cart: visitors buy treats, extra coins every day
    if (!done.mapCart) {
      const f = M().data.facilities.cotton,
        cost = M().facilityCost("cotton");
      if (f?.level || f?.finishAt || game.coins < cost) done.mapCart = true;
      else {
        const build = sheet?.querySelector('[data-meta="facility"][data-id="cotton"]');
        if (build) return point(build);
        if (sheet) return close();
        return point($("park-facilities"));
      }
    }
    // 5. 2.10 · one more food tray on the tram
    if (!done.mapTray) {
      done.traysBefore ??= game.upgrades.trays;
      const cost = game.upgradeCost("trays");
      if (game.upgrades.trays > done.traysBefore || cost === null || game.coins < cost) done.mapTray = true;
      else {
        if (sheet && $("upgrade-trays")) return point($("upgrade-trays"));
        if (sheet) return close();
        return point($("park-tram"));
      }
    }
    // 6. off to day 2
    if (sheet) return close();
    return point($("next-round"), 1200);
  }

  // ---- 2.12 · first clean-up: one hand on the first pile in front of the tram ----
  let poopSince = 0;
  function poopLesson() {
    if (done.poop || game.robot) return false;
    if (lessonPile && !game.orders.some((o) => o.piles.some((p) => p.id === lessonPile))) {
      done.poop = true;
      lessonPile = 0;
      clear();
      return false;
    }
    const pile = game.travel > 0 ? null : game.orders[game.station]?.piles[0];
    if (!pile) return (poopSince = 0), false;
    poopSince ||= performance.now();
    if (performance.now() - poopSince < 500) return false;
    const el = document.querySelector(`[data-poop="${pile.id}"]`);
    if (!el) return false;
    lessonPile = pile.id;
    pulse(el);
    show(el, 0);
    return true;
  }
  let lessonPile = 0;
  // ---- 2.9 · first flip, first chop, first cookie ----------------------
  let needSince = {};
  function teachLater(now) {
    if (poopLesson()) return true;
    // 2.14.5 · the first burnt dish, once
    // All food is discarded by dragging to the bin.
    if (!done.trash) {
      if (game.grill === "burnt") {
        needSince.trash ||= now;
        if (now - needSince.trash > 600) {
          pulse($("trash"));
          showDrag($("grill"), $("trash"));
          return true;
        }
      } else if (needSince.trash) {
        done.trash = true;
        needSince.trash = 0;
        clear();
      }
    }
    const lessons = [
      ["flip", game.grill === "flip", "grill", 1200],
      ["chop", game.binder === "chop", "binder", 900],
      ["cookie", game.canTreat?.(), "cookie-jar", 1500],
      // 2.10 · the first food crate: show the tap once, when the animal in front is waiting
      ["crate", !$("food-crate")?.hidden && !!game.orders?.[game.station]?.active, "food-crate", 900],
    ];
    for (const [key, need, id, wait] of lessons) {
      if (done[key]) continue;
      if (!need) {
        // the player did it: the grill flipped, the board finished, a cookie went out
        const used = game.cookiesUnlocked && game.cookiesLeft < B.cookies.perDay;
        if (key === "crate" ? false : key === "cookie" ? used : needSince[key]) done[key] = true;
        needSince[key] = 0;
        continue;
      }
      needSince[key] ||= now;
      if (now - needSince[key] < wait) continue;
      pulse($(id));
      show($(id), 0);
      return true;
    }
    return false;
  }
  // ---- 3. first meal: slow motion + camera punch-in ---------------------
  function onServe(result) {
    if (done.hero || result?.kind !== "served") return;
    done.hero = true;
    heroAt = performance.now();
    root.classList.add("ftue-hero");
    setTimeout(() => sound.play("cheer", 0.35), 500);
    setTimeout(() => root.classList.remove("ftue-hero"), 1900);
  }
  function nextDay() {
    if (!done.start) done.start = true;
    // the first day is over, whatever happened in it
    Object.assign(done, { tour: true, hero: true, fever: true });
    clear();
    quickTourAt = performance.now() + 1000;
  }
  // 2.9.7 · New Game: a fresh zoo replays the whole first day, tour included
  function restart() {
    for (const k of Object.keys(done)) delete done[k];
    done.started = true;
    done.dishes = { steak: true };
    lesson = null;
    clear();
    endFever();
    tour = null;
    tourWaitFrom = 0;
    quickTourAt = 0;
    moveSince = 0;
    moveFrom = null;
    moveCalled = false;
    heroAt = 0;
    mapSince = 0;
    game.tourOffset = game.tourLift = 0;
    blocker.hidden = true;
    feverPop.hidden = mask.hidden = true;
    game.focusTarget = null;
    root.classList.remove("ftue-tour", "ftue-hero");
  }
  return {
    update,
    nextDay,
    restart,
    fever: startFever,
    onServe,
    crateUsed() {
      done.crate = true;
    },
    get active() {
      return !!tour || (!!target && !hand.hidden);
    },
    // 2.14.13 · a day-start camera ride is running or about to start
    get touring() {
      return !!tour || !!quickTourAt;
    },
    // real time → game time. Slow while the first meal flies in and is caught.
    get timeScale() {
      if (!heroAt) return 1;
      const t = performance.now() - heroAt;
      if (t < 250 || t > 2000) return 1;
      if (t < 1550) return 0.35;
      return 0.35 + ((t - 1550) / 450) * 0.65;
    },
  };
}
