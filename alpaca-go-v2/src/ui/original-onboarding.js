import { WHITE_GLOVE } from "./tutorial-guide.js";
import { P } from "../vendor/three-runtime.js";
import { careerStatus } from "../systems/career.js";
import { TRAINING_DRILLS } from "../data/training.js";
import { STAT_NAMES } from "../data/catalog.js";

// A removable teaching layer over native controls. No alternate activity UI.
export function createOriginalOnboarding(ctx) {
  const { st } = ctx,
    lessons = st.original.lessons;
  const host = document.querySelector("#ui");
  const layer = document.createElement("div");
  layer.className = "og-guide";
  const hand = document.createElement("div");
  hand.className = "og-glove";
  hand.innerHTML = WHITE_GLOVE;
  const copy = document.createElement("div");
  copy.className = "og-copy";
  const text = document.createElement("span");
  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "Got it";
  copy.append(text, next);
  // FTUE style 7: a purple spotlight ring around the target, dim elsewhere.
  const spot = document.createElement("div");
  spot.className = "og-spot";
  layer.append(spot, hand, copy);
  host.append(layer);
  const world = document.createElement("button");
  world.className = "og-world-target";
  world.id = "original-world-target";
  world.type = "button";
  host.append(world);
  let running = false,
    route = "title",
    target = null,
    worldId = null,
    timer = 0,
    guidedPlace = null,
    trainingChoice = null;
  let nextAction = null;
  next.onclick = () => {
    nextAction?.();
    ctx.original?.save(true);
    render();
  };
  world.onclick = () => {
    if (worldId) ctx.hub.tap(worldId);
  };
  const visible = (el) =>
    !!el?.getClientRects().length &&
    getComputedStyle(el).visibility !== "hidden" &&
    getComputedStyle(el).opacity !== "0";
  const find = (selector, word) =>
    [...document.querySelectorAll(selector)].find(
      (el) =>
        visible(el) &&
        (!word ||
          el.textContent.trim().toUpperCase().includes(word.toUpperCase())),
    );
  const on = (selector, word) => find(selector, word);
  const inFtue = () => !st.original.ftueDone;
  let farmHarvest = false;
  const progress = () => ({
    feed: st.missions.feed || 0,
    care: st.herd.reduce((n, a) => n + (a.bond || 0), 0),
    train: st.training?.start || 0,
    farm: farmHarvest ? (st.missions.harvest || 0) : JSON.stringify(ctx.fields?.all.map(p => p.level) || []),
  });
  let entered = progress(), completed = false, quietSince = 0, collected = false, eligible = false;
  function recordCompletion() {
    if (!inFtue()) return;
    const now = progress();
    if (eligible && ["feed", "care", "train", "farm"].includes(route) && now[route] !== entered[route]) completed = true;
    if (route === "retire" && ctx.ftueRetirementFinished) {
      completed = true;
      ctx.ftueRetirementFinished = false;
    }
  }
  const doneButton = () => on("#feat .fx-dock", "DONE") || on(".r-result .x-done") || on(".hop-res .hr-btn.done") || on("#feat .fx-dock", "MEET ");
  function returnHome() {
    if (!inFtue()) { completed = collected = false; quietSince = 0; return false; }
    recordCompletion();
    // Result controls belong to the screen. Never replace DONE/MEET with a timer.
    const done = doneButton();
    if (done) { quietSince = 0; point(done, ""); return true; }
    if (!completed || route === "home" || route === "title" || route === "born" || route === "shear" || route === "race") return false;
    // Mud Run must return to Career, where the player explicitly presses RETIRE.
    if (route === "route" && lessons.raced && !st.original.ftueRetired) return false;
    const busy = ctx.ftueRetirementPending || document.querySelector(".dlg8,.rm-veil,.rt-confetti,.ftue-pop,.mbk,.v2-news,.v2-pair,.v2-ring,.ru,.dg-layer,.hop-shoe,#shield.on,#feat .fx-veil,#feat .eating,#feat .cr-prop");
    if (busy) { quietSince = 0; clear(); return true; }
    quietSince ||= performance.now();
    clear();
    if (performance.now() - quietSince >= 1500) {
      completed = collected = false; quietSince = 0;
      ctx.go("home");
    }
    return true;
  }
  function observe() {
    if (st.missions.feed) lessons.fed = true;
    if (st.herd.some((a) => (a.bond || 0) > 0)) lessons.cared = true;
    if (st.training || st.missions.train) lessons.trainingStarted = true;
    if (st.missions.train) lessons.trained = true;
    if (ctx.fields?.all.some((p) => p.level >= 0) || st.missions.harvest)
      lessons.planted = true;
    if (st.missions.harvest) lessons.harvested = true;
    if (st.herd.some((a) => a.career?.results?.some((r) => r.cup === 3))) lessons.raced = true;
    if (st.missions.shear) lessons.shorn = true;
    if (st.missions.breed) lessons.bred = true;
  }
  const reason = (to) => {
    // The scripted first retirement presents its reveal before the shearing lesson.
    if (to === "retire" && lessons.raced && (inFtue() || st.original.ftueRetired)) return null;
    // v2: once Rosa gives Starry, the FTUE is over and the Headline Cup is open.
    if (to === "headline" && st.original.ftueGift) return null;
    // FTUE v2: breeding is taught right after Starry arrives
    if (["parents", "breed", "born"].includes(to) && st.original.ftueGift) return null;
    if (["home", "title", "herd", "feed"].includes(to)) return null;
    if (to === "care") return lessons.fed ? null : "Feed Clover first.";
    if (to === "train") return lessons.cared ? null : "Care for Clover first.";
    if (["farm", "storage"].includes(to))
      return lessons.trainingStarted
        ? null
        : "Start Clover's first training to open the Carrot Patch.";
    if (["route", "races", "race", "skills"].includes(to))
      return lessons.trained ? null : "Finish Clover's first training.";
    if (to === "shear")
      return lessons.raced
        ? null
        : "Visit the Shearing Shed after your first race.";
    if (to === "orders")
      return lessons.shorn
        ? null
        : "Collect your first fleece to meet Rosa's orders.";
    if (to === "missions")
      return lessons.ordersSeen ? null : "Visit Rosa's wool orders first.";
    if (
      [
        "mail",
        "gift",
        "ranch",
        "locked",
        "shop",
        "parents",
        "breed",
        "retire",
        "born",
        "headline",
        "champ",
        "club",
      ].includes(to)
    )
      return lessons.missionsSeen
        ? null
        : "Meet these ranch activities after shearing, orders and Missions.";
    return null;
  };
  function allowRoute(to) {
    observe();
    const why = reason(to);
    if (why) {
      ctx.home.toast(why);
      return false;
    }
    if (to === "orders") lessons.ordersSeen = true;
    if (to === "missions") lessons.missionsSeen = true;
    return true;
  }
  function markGates() {
    const elements = [...document.querySelectorAll("#bar [data-to]")].map(
      (el) => [el, el.dataset.to],
    );
    for (const [selector, to] of [
      [".hw-cup", "champ"],
      [".hg-goal", "route"],
      [".hw-breed", "parents"],
      [".hw-orders", "orders"],
      [".hw-task", "missions"],
      [".hw-mail", "mail"],
      [".hw-gift", "gift"],
    ]) {
      const el = document.querySelector(".home " + selector);
      if (el) elements.push([el, to]);
    }
    for (const [el, to] of elements) {
      const why = reason(to);
      el.toggleAttribute("data-og-locked", !!why);
      if (why) el.setAttribute("aria-label", why);
      else el.removeAttribute("aria-label");
    }
    for (const el of document.querySelectorAll("#feat .ah-act")) {
      const to = { CARE: "care", TRAIN: "train", SKILLS: "skills" }[
        el.textContent.trim()
      ];
      el.toggleAttribute("data-og-locked", !!reason(to));
    }
  }
  function clear() {
    target?.classList.remove("og-focus");
    target = null;
    layer.hidden = world.hidden = true;
    worldId = null;
  }
  // 9 Dec: no caption text. The hand and spotlight guide alone; read-only notes are skipped.
  function point(el, message, { read = false, done = null, hand: keepHand = false, drag = null } = {}) {
    if (!el || !visible(el) || (read && !done && !keepHand)) {
      clear();
      return;
    }
    if (read && done) {
      done();
      clear();
      return;
    }
    if (target !== el) {
      target?.classList.remove("og-focus");
      target = el;
    }
    target.classList.toggle("og-focus", !read || !!done);
    layer.hidden = false;
    hand.hidden = false;
    copy.hidden = true;
    text.textContent = message;
    next.hidden = !done;
    nextAction = done;
    position();
    // 9 Dec: a moving hand shows a drag (carrot card → empty plot).
    hand.classList.toggle("drag", !!drag);
    if (drag) {
      const root = host.getBoundingClientRect(), a = el.getBoundingClientRect(), z = drag.getBoundingClientRect();
      const ax = a.x - root.x + a.width / 2, ay = a.y - root.y + a.height / 2;
      hand.classList.remove("above");
      hand.style.left = `${ax - 18}px`;
      hand.style.top = `${ay - 7}px`;
      // a plot wrapper is a 0-size anchor above its bed: aim at the bed centre
      hand.style.setProperty("--dx", `${z.x - root.x + 55 - ax}px`);
      hand.style.setProperty("--dy", `${z.y - root.y + 100 - ay}px`);
    }
  }
  function position() {
    if (worldId) {
      const place = ctx.B[worldId],
        b = host.getBoundingClientRect();
      const p = ctx.ranch.toScreen(new P(place.x, place.h * 0.45, place.z));
      world.style.left = `${p.x - 27}px`;
      world.style.top = `${p.y - 27}px`;
      world.hidden =
        p.z > 1 || p.x < 0 || p.y < 0 || p.x > b.width || p.y > b.height;
      if (world.hidden && guidedPlace !== worldId) {
        // Native Home can return with the next building off screen. Use its own
        // camera transition once per visit; never chase the player's camera drag.
        guidedPlace = worldId;
        ctx.hub.lean(place, 700);
      }
    }
    if (!target || layer.hidden) return;
    const root = host.getBoundingClientRect(),
      b = target.getBoundingClientRect();
    const w = root.width,
      h = root.height;
    const x = b.x - root.x + b.width / 2,
      y = b.y - root.y + b.height / 2;
    const flip = y > h - 78;
    hand.style.left = `${Math.max(4, Math.min(w - 55, x - (flip ? 43 : 18)))}px`;
    hand.style.top = `${Math.max(0, Math.min(h - 64, y - (flip ? 55 : 7)))}px`;
    hand.classList.toggle("above", flip);
    // The caption stays in scene space, away from native top/side panels and CTAs.
    const cw =
      route === "train" ? Math.min(260, w * 0.25) : Math.min(300, w * 0.43);
    copy.style.maxWidth = `${cw}px`;
    const cb = copy.getBoundingClientRect();
    const gap = 18;
    const near = [
      [x - cb.width / 2, b.y - root.y - cb.height - gap, "down"],
      [x - cb.width / 2, b.y - root.y + b.height + gap, "up"],
      [b.x - root.x - cb.width - gap, y - cb.height / 2, "right"],
      [b.x - root.x + b.width + gap, y - cb.height / 2, "left"],
    ];
    const far =
      route === "home"
        ? [
            [w / 2 - cb.width / 2, h - Math.max(66, 120 * ctx.k) - cb.height],
            [w / 2 - cb.width / 2, 8],
          ]
        : [
            [w / 2 - cb.width / 2, 8],
            [16, h - cb.height - 82],
            [16, 68],
            [w / 2 - cb.width / 2, h - cb.height - 84],
          ];
    const candidates = [...near, ...far.map((c) => [c[0], c[1], ""])];
    const blockers = [
      ...document.querySelectorAll(
        "#feat .fx-title,#feat .fx-purse,#feat .fx-back,#feat .fx-dock,#feat .cr-card,#feat .tg-cards,#feat .tg-top,#feat .tr-top,#feat .tr-cards,#feat .tr-stats,#feat .cp-rail,#race .p-stats,#race .p-style,#race .p-start,#race .p-head,#feat .rm-card,#feat .rm-stamp,#feat .cc-card,#feat .cc-row,#feat .rc-side,#feat .rb-grid",
      ),
    ]
      .filter(visible)
      .map((e) => e.getBoundingClientRect());
    blockers.push(b); // never cover what the guide points at
    let best = candidates[0],
      score = Infinity;
    for (const [ci, c] of candidates.entries()) {
      const pref = ci < 4 ? ci * 12 : 4000; // next to the target first
      c[0] = Math.max(8, Math.min(w - cb.width - 8, c[0]));
      c[1] = Math.max(8, Math.min(h - cb.height - 8, c[1]));
      const overlaps = blockers.reduce(
        (sum, r) =>
          sum +
          Math.max(
            0,
            Math.min(c[0] + root.x + cb.width, r.right) -
              Math.max(c[0] + root.x, r.left),
          ) *
            Math.max(
              0,
              Math.min(c[1] + root.y + cb.height, r.bottom) -
                Math.max(c[1] + root.y, r.top),
            ),
        0,
      );
      if (overlaps + pref < score) {
        best = c;
        score = overlaps + pref;
      }
    }
    copy.style.left = `${best[0]}px`;
    copy.style.top = `${best[1]}px`;
    copy.dataset.tail = best[2] || "";
    copy.style.setProperty("--tx", `${Math.max(22, Math.min(cb.width - 22, x - best[0]))}px`);
    copy.style.setProperty("--ty", `${Math.max(18, Math.min(cb.height - 18, y - best[1]))}px`);
    const focused = target.classList.contains("og-focus");
    spot.hidden = !focused;
    if (focused) {
      const pad = 8;
      spot.style.left = `${b.x - root.x - pad}px`;
      spot.style.top = `${b.y - root.y - pad}px`;
      spot.style.width = `${b.width + pad * 2}px`;
      spot.style.height = `${b.height + pad * 2}px`;
    }
  }
  const place = (id, message) => {
    worldId = id;
    world.hidden = false;
    world.setAttribute("aria-label", ctx.B[id].name);
    position();
    point(world, message);
  };
  const back = (message) => inFtue() ? clear() :
    on("#feat .fx-dock", "DONE")
      ? point(on("#feat .fx-dock", "DONE"), "Press DONE.")
      : point(on("#feat .fx-back") || on('#bar [data-to="home"]'), message);
  function teachTraining(first) {
    const feed = on("#feat .tr-tired .fx-mini", "FEED");
    if (feed) {
      point(feed, "Training needs 20 Energy. Feed a carrot first.");
      return;
    }
    const selected = on("#feat .tr-card.on");
    if (first) {
      if (!lessons.speedChosen || selected?.dataset.d !== "power")
        point(
          on('#feat .tr-card[data-d="power"]'),
          "The Mud Run needs Power 200. Tap Power.",
        );
      else point(on("#feat .fx-dock"), "Power is selected. Press TRAIN.");
      return;
    }
    if (trainingChoice && selected?.dataset.d === trainingChoice) {
      const drill = TRAINING_DRILLS.find((d) => d.id === trainingChoice);
      point(
        on("#feat .fx-dock"),
        `${STAT_NAMES[drill.main]} selected. Press TRAIN when ready.`,
      );
      return;
    }
    const alpaca = st.herd.find((a) => a.id === st.career.who);
    const status = careerStatus(alpaca);
    const need = status.worst;
    const drill =
      need?.gap > 0 && TRAINING_DRILLS.find((d) => d.main === need.s);
    if (drill)
      point(
        on(`#feat .tr-card[data-d="${drill.id}"]`),
        `${status.cup.name}: raise ${need.name} to ${need.want}. Tap ${need.name}.`,
      );
    else clear();
  }
  function render() {
    observe();
    markGates();
    if (running && inFtue() && document.querySelector(".dlg8,.rm-veil")) { quietSince = 0; clear(); return; }
    if (running && returnHome()) return;
    if (
      !running ||
      route === "title" ||
      !st.original.hints ||
      document.querySelector("#shield.on,#feat .fx-veil,.rm-veil")
    ) {
      clear();
      return;
    }
    world.hidden = true;
    worldId = null;
    if (route === "race") {
      if (ctx.race.state !== "prep" || lessons.raceExplained) {
        clear();
        return;
      }
      if (!lessons.raceStats)
        point(
          on("#race .p-stats"),
          "Power and Guts get Clover ready for the Mud Run.",
          {
            read: true,
            done: () => {
              lessons.raceStats = true;
            },
          },
        );
      else
        point(
          on("#race .p-style", "Late") || on("#race .p-style"),
          "Each style changes the odds. Late suits the Mud Run!",
        );
      return;
    }
    if (route === "train" && lessons.trainingStarted && !(st.original.hopIntro && !st.original.ftueDone) && on("#feat .tr-cards")) {
      teachTraining(false);
      return;
    }
    let step = !lessons.fed
      ? "feed"
      : !lessons.cared
        ? "care"
        : !lessons.trainingStarted
          ? "train"
          : !lessons.planted
            ? "plant"
            : !lessons.harvested
              ? "harvest"
              : !lessons.trained
                ? "training"
                : !lessons.raced
                  ? "race"
                  : inFtue() && !st.original.ftueRetired
                    ? "retire"
                  : !lessons.shorn
                    ? "shear"
                    : (() => {
                        // FTUE v2 beats 9–11 run before the Headline Cup (only on saves that have not reached it)
                        const o = st.original, pre = o.ftueGift && !o.hlMedal && !Object.keys(st.medals || {}).length;
                        if (!pre) return null;
                        if (!st.herd.some((a) => a.foal)) return "breed";
                        if ((st.trainSlots || 1) < 2) return "ring";
                        if (!o.pairDone) return "pair";
                        return null;
                      })() ||
                      (st.original.ftueGift && !st.original.hlMedal && !Object.keys(st.medals || {}).length
                      ? "headline"
                      : st.original.ftueGift && st.original.hopIntro && !st.original.ftueDone && !(st.hop?.whistles > 0)
                        ? "hop" // FTUE v2 beat 13: George's Hurdle Hop
                        : st.original.ftueGift && st.original.hopIntro && !st.original.ftueDone && st.hop?.whistles > 0
                          ? "whistle" // beat 14: the next training uses the Coach Whistle
                      : st.original.ftueGift
                        ? "done" // FTUE v2 ends after the whistle training (ftueDone)
                        : !lessons.ordersSeen
                      ? "orders"
                      : !lessons.missionsSeen
                        ? "missions"
                        : "done");
    layer.dataset.step = step;
    if (step === "feed") {
      if (route === "home")
        place("trough", "Clover needs energy. Tap the feeding trough.");
      else if (route === "feed") {
        if (!lessons.foodChosen)
          point(on("#feat .tg-card"), "Choose a carrot.");
        else
          point(
            on("#feat .fx-dock .fx-cta") || on("#feat .fx-dock"),
            "Press FEED. Watch Clover eat and gain energy.",
          );
      } else back("Return to the ranch and tap the trough.");
    } else if (step === "care") {
      if (route === "feed" && on("#feat .eating")) clear();
      else if (route === "home")
        point(on('#bar [data-to="herd"]'), "Open Alpacas to care for Clover.");
      else if (route === "herd")
        point(on("#feat .ah-act", "CARE"), "Open Clover's care page.");
      else if (route === "care")
        point(
          on("#feat .cr-go", "PET"),
          "Press PET. Care improves mood and training.",
        );
      else back("Clover is fed. Go back to meet the care tools.");
    } else if (step === "train") {
      if (on("#feat .cr-prop")) clear();
      else if (route === "home") place("ring", "Tap the Training Ring.");
      else if (route === "herd")
        point(on("#feat .ah-act", "TRAIN"), "Open training for Clover.");
      else if (route === "train") teachTraining(true);
      else back("Clover is ready to train. Go back.");
    } else if (step === "plant" || step === "harvest") {
      if (route === "home")
        place(
          "field1",
          step === "plant"
            ? st.original?.ftueGift
              ? "Starry needs food. Visit the Carrot Patch."
              : "While Clover trains, grow her next meal. Visit the Carrot Patch."
            : "Your carrots are growing. Visit the patch.",
        );
      else if (route === "farm") {
        if (step === "plant")
          point(
            on("#feat .cp-card"),
            st.original?.ftueGift
              ? "Drag Carrot onto empty soil. It grows in 60 minutes."
              : "Drag Carrot onto empty soil. Planting is free.",
            { read: true, hand: true, drag: document.querySelectorAll("#feat .cp-w.empty")[4] || on("#feat .cp-w.empty") },
          );
        else if (on("#feat .cp-w.ripe"))
          point(
            on("#feat .cp-w.ripe"),
            "Pull ripe carrots to add them to Owned.",
          );
        else
          point(
            on("#feat .cp-w.grow"),
            st.training && Date.now() >= st.training.start + st.training.ms
              ? "Training is ready. Harvest when your carrots ripen."
              : "Harvest to increase Owned. Training continues too.",
            { read: true },
          );
      } else back("Go back to the ranch. The Carrot Patch is now ready.");
    } else if (step === "training") {
      const ready =
        st.training && Date.now() >= st.training.start + st.training.ms;
      if (route === "home" && ready)
        place("ring", "Training is ready. Tap the ring for Clover's results.");
      else if (route === "train")
        point(
          on("#feat .tr-clock"),
          "Training continues. Clover will be ready in a moment.",
          { read: true },
        );
      else if (route === "home")
        point(
          on(".home .hub-bub.clock"),
          "Training continues. You can keep growing food.",
          { read: true },
        );
      else back("Your carrots are stored. Return to the ranch when ready.");
    } else if (step === "race") {
      if (route === "train")
        point(
          on("#feat .fx-dock"),
          "Training complete! The bar under each stat shows how close Clover is to her limit. Press DONE.",
        );
      else if (route === "home")
        point(
          on(".home .hg-goal"),
          "Open Clover's Mud Run from the career goal.",
        );
      else if (route === "route")
        point(
          on("#feat .fx-dock"),
          "Check the race requirements. Press ENTER when ready.",
        );
      else if (route === "races")
        point(
          on("#feat .rb-card,#feat .rc-row,#feat .rc-card", "Career"),
          "Open Clover's Career.",
        );
      else back("Return to the ranch and open Clover's career goal.");
    } else if (step === "retire") {
      if (route === "route") point(on("#feat .fx-dock", "RETIRE"), "");
      else if (route === "home") point(on(".home .hg-goal"), "");
      else clear();
    } else if (step === "breed") {
      if (route === "home")
        point(on('#bar [data-to="parents"]'), "Clover can be a mother now. Tap Breed.");
      else if (route === "parents")
        point(on("#feat .fx-dock", "BREED") || on("#feat .fx-dock"), "Pick a Mid sire: your first foal is free. Check the baby estimate, then press BREED.");
      else if (route === "born") clear();
      else back("Go back to the ranch.");
    } else if (step === "ring") {
      if (route === "home") clear(); // Rosa's ring upgrade pop-up handles this beat
      else back("Go back to the ranch.");
    } else if (step === "pair") {
      if (route === "home")
        point(on('#bar [data-to="herd"]'), "Train Starry and Pip together. Tap Alpacas.");
      else if (route === "herd")
        point(on("#feat .ah-act", "TRAIN") || on("#feat .ah-act"), "Open training. Slot 2 lets both train at once.");
      else if (route === "train")
        point(on("#feat .fx-dock", "TRAIN") || on("#feat .fx-dock"), "Pick a stat and press TRAIN. Both racers train together.");
      else back("Go back to the ranch.");
    } else if (step === "hop") {
      if (route === "home")
        point(on('#bar [data-to="races"]'), "Tap Race. George is waiting at the Hurdle Hop!");
      else if (route === "races")
        point(on("#feat .rb-card", "Hurdle"), "Play the Hurdle Hop. Top 3 wins Coach Whistles.");
      else if (route === "hop")
        point(on("#feat .fx-dock"), "Press ENTER. Your timing wins, not stats.");
      else back("Go back to the ranch.");
    } else if (step === "whistle") {
      const pending = st.training && Date.now() >= st.training.start + st.training.ms;
      const racer = (pending && st.herd.find((a) => a.id === st.training.who)) || ctx.who?.() || st.herd.find((a) => !a.retired);
      if (route === "home")
        point(on('#bar [data-to="herd"]') || on('#bar [data-to="alpacas"]'), `Use your Coach Whistle: train ${racer?.name || "your alpaca"}.`);
      else if (route === "herd") {
        const collect = on("#feat .ah-act", "COLLECT");
        if (pending && !collect)
          point(on("#feat .ah-row", racer?.name), `Select ${racer?.name || "your alpaca"} to collect the finished training first.`);
        else point(collect || on("#feat .ah-act", "TRAIN"), collect ? "Collect the finished training first." : `Open training for ${racer?.name || "your alpaca"}.`);
      }
      else if (route === "train")
        point(on("#feat .fx-dock", "DONE") || on("#feat .fx-dock", "TRAIN"), on("#feat .fx-dock", "DONE") ? "Press DONE to collect this session. Then start training with your Coach Whistle." : "The Coach Whistle makes this session x3. Press TRAIN.");
      else back("Go back to the ranch.");
    } else if (step === "headline") {
      if (route === "home")
        point(on('#bar [data-to="races"]'), "Tap Race. Today's Headline Cup is open!");
      else if (route === "races")
        point(on("#feat .rb-card,#feat .rh-row,#feat .rc-row,#feat .rc-card", "Headline"), "Open the Headline Cup.");
      else if (route === "headline")
        point(on("#feat .fx-dock", "ENTER") || on("#feat .fx-dock"), "Pick a runner, then press ENTER. Top 3 wins a medal.");
      else back("Go back to the ranch.");
    } else if (step === "shear") {
      if (route === "home")
        place(
          "shed",
          "Your first race opens more ranch activities. Visit the Shearing Shed.",
        );
      else if (route === "shear")
        clear(); // The original rub/shear teaching already owns this scene.
      else back("Explore your ranch between cups. Go back for shearing.");
    } else if (step === "orders") {
      if (route === "home")
        point(on(".home .hw-orders"), "Use your wool in Rosa's orders.");
      else if (route === "shear") {
        const done = on("#feat .fx-dock", "DONE");
        if (ctx.shearLive?.mode === "done" && done)
          point(done, "Wool collected. Press DONE to return.");
        else clear();
      } else if (route === "storage")
        point(
          on("#feat .fx-dock"),
          "Open WOOL ORDERS to see deliveries and rewards.",
        );
      else back("Take your wool back to the ranch.");
    } else if (step === "missions") {
      if (route === "home")
        point(
          on(".home .hw-task"),
          "Check Missions for rewards from what you have done.",
        );
      else back("Return to the ranch to check your mission rewards.");
    } else clear();
  }
  document.addEventListener(
    "click",
    (event) => {
      if (!running || document.querySelector("#shield.on")) return;
      if (inFtue() && !document.querySelector(".dlg8,.rm-veil")) {
        const done = doneButton();
        if (done && done.contains(event.target)) {
          collected = true;
          // Native handlers may change routes synchronously or after a fade.
          setTimeout(() => {
            if (collected && !done.isConnected) { completed = true; quietSince = 0; }
          }, 0);
        }
      }
      const food = event.target.closest("#feat .tg-card"),
        style = event.target.closest("#race .p-style"),
        training = event.target.closest("#feat .tr-card");
      if (!food && !style && !training) return;
      // Qt stops bubbling. Capture the choice, then let the complete native
      // click dispatch finish; microtasks can run before the target handler.
      setTimeout(() => {
        if (!running) return;
        let changed = false;
        if (
          route === "feed" &&
          food?.isConnected &&
          food.classList.contains("on") &&
          !food.classList.contains("none")
        ) {
          lessons.foodChosen = true;
          changed = true;
        }
        if (
          route === "train" &&
          training?.isConnected &&
          training.classList.contains("on")
        ) {
          trainingChoice = training.dataset.d;
          if (trainingChoice === "power") lessons.speedChosen = true;
          changed = true;
        }
        if (
          route === "race" &&
          lessons.raceStats &&
          style?.isConnected &&
          style.classList.contains("on")
        ) {
          lessons.raceExplained = true;
          changed = true;
        }
        if (changed) {
          ctx.original?.save(true);
          render();
        }
      }, 0);
    },
    true,
  );
  clear();
  return {
    observe,
    allowRoute,
    start() {
      running = true;
      clearInterval(timer);
      timer = setInterval(render, 150);
    },
    stop() {
      running = false;
      clearInterval(timer);
      clear();
    },
    routeChanged(nextRoute) {
      recordCompletion();
      const carry = inFtue() && (collected || (nextRoute === route && completed));
      farmHarvest = !!lessons.planted;
      entered = progress();
      completed = carry;
      collected = false;
      quietSince = 0;
      route = nextRoute;
      eligible = ({ feed: !lessons.fed, care: lessons.fed && !lessons.cared,
        train: lessons.cared && (!lessons.trainingStarted || (st.original.ftueGift && (!st.original.pairDone || st.original.hopIntro))),
        farm: lessons.trainingStarted && (!lessons.planted || !lessons.harvested) })[route] || false;
      guidedPlace = null;
      trainingChoice = null;
      clear();
      if (running) render();
    },
  };
}
