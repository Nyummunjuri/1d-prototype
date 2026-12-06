// 2.8.23 · First day as a short, text-free show (about a minute):
//   1. Tour    – the camera lifts and the tram glides one loop past every cage,
//                each animal calls out, then it settles back at the lion (tap speeds it up)
// 2.9.5 · every later day opens with the same tour, quick (~2–3 s): today's cages at a glance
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

  // ---- 1. Tour: one smooth loop past every cage, camera lifted ------------
  const smooth = (x) => {
    const p = Math.max(0, Math.min(1, x));
    return p * p * (3 - 2 * p);
  };
  function startTour(quick) {
    const owned = game.owned,
      home = owned.includes(game.station) ? game.station : owned[0];
    if (owned.length < 2 || done.noTours) {
      if (!quick) done.tour = true;
      return;
    }
    // where each cage sits along the loop, measured forward from the cage we start at
    const L = game.trackLength,
      center = {};
    let d = 0;
    owned.forEach((i, j) => {
      if (j) d += (SPECIES[owned[j - 1]].width + SPECIES[i].width) / 2 + 0.12;
      center[i] = d;
    });
    const calls = owned
      .filter((i) => i !== home)
      .map((i) => ({ i, at: ((((center[i] - center[home]) % L) + L) % L) - 0.8 }));
    calls.push({ i: home, at: L - 0.6, soft: true });
    const n = owned.length;
    tour = {
      quick,
      t: 0,
      speed: 1,
      dur: quick ? Math.min(3.2, 1.3 + n * 0.3) : 2.4 + n * 1.1,
      L,
      calls,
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
    for (const c of tour.calls)
      if (!c.done && game.tourOffset >= c.at) {
        c.done = true;
        if (tour.speed === 1) sound.play(CALLS[c.i] || "tap", c.soft ? 0.3 : 0.4);
      }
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
      // 2.9 · new verbs later in the week get one ghost hand at the moment of need
      if (game.mode === "playing" && !game.paused && teachLater(now)) return;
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
    quickTourAt = performance.now() + 1000;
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
