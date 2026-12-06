// 2.8.23 · First day as a short, text-free show (about a minute):
//   1. Tour    – the camera rides past every cage, each animal calls out (tap skips)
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
  salad: "salad-source",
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
    frame = make("ftue-fever-frame");

  let lastInput = performance.now(),
    target = null,
    moveSince = 0,
    moveFrom = null,
    moveCalled = false,
    pulsing = null,
    tour = null,
    tourWaitFrom = 0,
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
    if (pulsing === el) return;
    pulsing?.classList.remove("ftue-pulse");
    pulsing = el;
    el?.classList.add("ftue-pulse");
  }
  function spotlight(el, side) {
    if (!el) {
      spot.hidden = edge.hidden = true;
      return;
    }
    const a = root.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    spot.style.setProperty("--sx", r.left - a.left + r.width / 2 + "px");
    spot.style.setProperty("--sy", r.top - a.top + r.height / 2 + "px");
    spot.hidden = false;
    edge.className = "ftue-edge " + side;
    edge.hidden = false;
  }
  function clear() {
    hand.hidden = true;
    target = null;
    pulse(null);
    spotlight(null);
    game.hold = null;
  }

  // ---- 1. Tour: ride past every cage once -------------------------------
  function startTour() {
    const owned = game.owned;
    if (owned.length < 2) return (done.tour = true);
    tour = { queue: [...owned.slice(1), owned[0]], last: performance.now() };
    tourWaitFrom = performance.now() + 250;
    game.hold = "all";
    blocker.hidden = false;
    root.classList.add("ftue-tour");
    sound.play(CALLS[game.station], 0.35, 0.2);
  }
  function stepTour(now) {
    const dt = Math.min(0.1, (now - tour.last) / 1000);
    tour.last = now;
    if (game.travel > 0) {
      game.travel = Math.max(0, game.travel - dt);
      if (game.travel === 0) {
        tourWaitFrom = now;
        if (tour.queue.length) sound.play(CALLS[game.station] || "tap", 0.4);
      }
      return;
    }
    if (now - tourWaitFrom < (tour.queue.length ? 950 : 0)) return;
    const next = tour.queue.shift();
    if (next === undefined) return endTour(false);
    game.hold = null;
    game.moveTo(next);
    game.hold = "all";
    game.travelDuration = game.travel = 1.05;
  }
  function endTour(skipped) {
    if (!tour) return;
    const home = game.owned[0];
    if (skipped && (game.station !== home || game.travel > 0)) {
      game.travel = 0;
      game.fromStation = game.station = home;
      game.chooseFood(game.orders[home].food);
    }
    tour = null;
    done.tour = true;
    blocker.hidden = true;
    root.classList.remove("ftue-tour");
    game.hold = null;
    lastInput = 0;
  }

  // ---- what to tap next for the dish this cage wants --------------------
  function hintTarget() {
    const o = game.orders[game.station];
    if (!o?.active) return null;
    const food = o.food,
      tray = game.plates.findIndex((f) => f === food);
    if (game.grill === "flip" && game.grillFood === food) return $("grill");
    if (game.binder === "chop" && game.binderFood === food) return $("binder");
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
    // 5. free play on the first day: a hand only after a few idle seconds
    if (firstDay()) {
      const t = hintTarget();
      if (t && performance.now() - lastInput > IDLE_HINT_MS) {
        pulse(t);
        show(t, 0);
      } else {
        hand.hidden = true;
        pulse(null);
      }
      // 6. fever: the last seconds of the first day
      if (!game.fever && game.time <= FEVER_SECONDS && game.started) startFever();
    }
  }

  function startFever() {
    game.fever = true;
    game.spawnCountdown = 0;
    for (const i of game.owned) game.orders[i].cooldown = Math.min(game.orders[i].cooldown, 0.6);
    game.fillOrders();
    root.classList.add("ftue-fever");
    badge.hidden = frame.hidden = false;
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
    // the first day can't be lost
    game.gentle = firstDay() && game.mode === "playing";
    if (tour) return stepTour(now);
    if (game.mode !== "playing" && game.fever) {
      endFever();
      if (game.round === 1) done.fever = true;
    }
    if (Object.keys(ALL).every((k) => done[k])) {
      // 2.9 · new verbs later in the week get one ghost hand at the moment of need
      if (game.mode === "playing" && !game.paused && teachLater(now)) return;
      if (target || game.hold) clear();
      return;
    }
    if (game.mode === "playing" && !game.paused && !game.inPrep) {
      if (!done.tour && game.round === 1 && !done.cook) {
        // wait a beat after the welcome screen, then ride past the cages
        tourWaitFrom ||= now;
        if (now - tourWaitFrom > 600) startTour();
        return;
      }
      return playStep();
    }
    if (game.hold) game.hold = null;
    spotlight(null);
    if (game.mode === "upgrades" && !done.start && !game.shopOpen && !document.querySelector(".reward-backdrop, .chest-fly")) {
      const start = $("next-round");
      pulse(start);
      return show(start, 1200);
    }
    hand.hidden = true;
    pulse(null);
  }

  // ---- 2.9 · first flip, first chop, first cookie ----------------------
  let needSince = {};
  function teachLater(now) {
    const lessons = [
      ["flip", game.grill === "flip", "grill", 1200],
      ["chop", game.binder === "chop", "binder", 900],
      ["cookie", game.canTreat?.(), "cookie-jar", 1500],
    ];
    for (const [key, need, id, wait] of lessons) {
      if (done[key]) continue;
      if (!need) {
        // the player did it: the grill flipped, the board finished, a cookie went out
        const used = game.cookiesUnlocked && game.cookiesLeft < B.cookies.perDay;
        if (key === "cookie" ? used : needSince[key]) done[key] = true;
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
  }
  return {
    update,
    nextDay,
    onServe,
    get active() {
      return !!tour || (!!target && !hand.hidden);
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
