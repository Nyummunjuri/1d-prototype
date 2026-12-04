// 2.8.14 · First-time tutorial. No text: a ghost hand taps the one thing to do
// next, and the day clock waits while it shows. Only the essentials are taught:
//   1. tap the raw steak (it goes on the grill)
//   2. tap the grill when the steak is ready (the lion gets it)
//   3. tap the arrow when the next hungry animal is in another cage
//   4. on the first zoo map: tap Start for the next day
// Everything else (trays, trash, water, poop, blender, chests…) is left to discover.
const HAND =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 30V12a5 5 0 0 1 10 0v14l2-1a5 5 0 0 1 6 2l1 1a5 5 0 0 1 6 2l1 1a5 5 0 0 1 6 3v13c0 9-7 15-16 15h-4c-6 0-10-3-13-8l-9-15a5 5 0 0 1 8-6z" fill="#fff" stroke="#1f3b52" stroke-width="3" stroke-linejoin="round"/></svg>';

export function createFtue({ root, game, meta }) {
  const done = (meta.data.ftue ??= {});
  // players who already got going skip the tutorial
  if (!done.started && (game.nextDay > 1 || game.round > 1 || game.stars > 0))
    Object.assign(done, { cook: true, serve: true, move: true, start: true });
  done.started = true;

  const hand = document.createElement("div");
  hand.className = "ftue-hand";
  hand.hidden = true;
  hand.innerHTML = HAND;
  root.appendChild(hand);
  let lastInput = performance.now(),
    target = null,
    moveSince = 0,
    moveFrom = null,
    pulsing = null;
  root.addEventListener("pointerdown", () => (lastInput = performance.now()), true);

  const $ = (id) => document.getElementById(id);
  const visible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && getComputedStyle(el).visibility !== "hidden";
  };
  function show(el, idleMs = 900) {
    target = el;
    if (!visible(el) || performance.now() - lastInput < idleMs) {
      hand.hidden = true;
      return;
    }
    const a = root.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    hand.style.left = r.left - a.left + r.width * 0.55 + "px";
    hand.style.top = r.top - a.top + r.height * 0.55 + "px";
    hand.hidden = false;
  }
  function pulse(el) {
    if (pulsing === el) return;
    pulsing?.classList.remove("ftue-pulse");
    pulsing = el;
    el?.classList.add("ftue-pulse");
  }
  function clear() {
    hand.hidden = true;
    target = null;
    pulse(null);
    game.hold = null;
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
      moveSince ||= performance.now();
      if (performance.now() - moveSince < 2500) return;
      moveFrom = game.station;
      const owned = game.owned,
        at = owned.indexOf(game.station),
        right = (owned.indexOf(waiting[0]) - at + owned.length) % owned.length <= owned.length / 2;
      const arrow = $(right ? "right" : "left");
      game.hold = "all";
      pulse(arrow);
      return show(arrow, 300);
    }
  }

  function update() {
    if (done.cook && done.serve && done.move && done.start) {
      if (target || game.hold) clear();
      return;
    }
    if (game.mode === "playing" && !game.paused && !game.inPrep) return playStep();
    if (game.hold) game.hold = null;
    if (
      game.mode === "upgrades" &&
      !done.start &&
      !game.shopOpen &&
      !document.querySelector(".reward-backdrop, .chest-fly")
    ) {
      const start = $("next-round");
      pulse(start);
      return show(start, 1200);
    }
    hand.hidden = true;
    pulse(null);
  }
  function nextDay() {
    if (!done.start) done.start = true;
    clear();
  }
  return { update, nextDay, get active() { return !!target && !hand.hidden; } };
}
