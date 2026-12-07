import { CROP_TYPES, STAT_NAMES, Fs } from "../../data/catalog.js";
import { TRAINING_DRILLS } from "../../data/training.js";
import {
  D3_BALANCE,
  TRIALS,
  UPGRADES,
  spotlightTrial,
} from "../../data/progression.js";
import { es, Ns } from "../../data/equipment.js";
import { careerStatus, jp, Os } from "../../systems/career.js";
import { K3, Ko, V3 } from "../../systems/breeding-rank.js";
import { dt } from "../../audio/engine.js";
import { xs } from "../../app/navigation.js";
import { createTutorialGuide } from "../tutorial-guide.js";
import { setButtonIntent } from "../action-button.js";
import { createJourneyStage } from "../../scenes/journey-stage.js";
import { SAVE_KEY } from "../../state/persistence.js";
import { createCompanionFeedback } from "../companion-feedback.js";
import { bindFeedingGesture } from "../feeding-gesture.js";
import { bindRanchCamera } from "../../scenes/ranch-camera.js";
import { bindCareGesture } from "../care-gesture.js";
import { createRaceLesson } from "../race-onboarding.js";
import {
  renderObjective,
  renderHerdSwitcher,
  teachRanchContext,
  RANCH_SYMBOLS,
} from "../ranch-guidance.js";
import {
  TOOL_VIEWS,
  createToolTray,
  renderRanchTools,
} from "../ranch-tool-trays.js";
import { GA as CARE_ACTIONS, ku } from "./care.js";
import { artFallback, bindArtImage } from "../art-assets.js";
import { pendingPresentation } from "../d3-presentations.js";
import { INTRO_STEPS, nextLearningGoal } from "../../data/learning.js";
import { createJourneyPanel, closeButton } from "../journey-panel.js";
import {
  renderContentPanel,
  appendFamilyPlan,
  appendSpotlight,
} from "../ranch-content-panels.js";
import { TRIAL_BRIEFS } from "../../data/content.js";

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const asset = (name) =>
  artFallback(name) ||
  (name.startsWith("ui:")
    ? `./img/ui/${name.slice(3)}.webp`
    : `./img/feature/${name}.webp`);
const pic = (name, cls = "") =>
  `<img class="${cls}" src="${asset(name)}" alt="" draggable="false">`;
const arrow =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 32h37M35 15l17 17-17 17" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const flag =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M15 56V8" stroke="#365941" stroke-width="5"/><path d="M18 9h34v26H18" fill="white"/><path d="M18 9h9v9h-9m18-9h9v9h-9M27 18h9v8h-9m18-8h7v8h-7M18 26h9v9h-9m18-9h9v9h-9" fill="#365941"/></svg>';
const statIcon = (index) => `stat-${STAT_NAMES[index].toLowerCase()}`;
const time = (ms) =>
  `${Math.floor(Math.max(0, ms) / 60000)}:${String(Math.ceil(Math.max(0, ms) / 1000) % 60).padStart(2, "0")}`;

export function createJourneyScreen(ctx) {
  const { st, S, root, session: game } = ctx,
    d = st.d3;
  let active = false,
    view = "home",
    actor = null,
    panel,
    timer,
    raceTimer,
    raceGuide;
  let presentationTimer;
  let panelOpen = false,
    panelFooter,
    renderedView;
  const stage = createJourneyStage(ctx, () => render()),
    guide = createTutorialGuide(root),
    feedback = createCompanionFeedback(ctx, stage, () => render());
  let feedPick = 0;
  let foodBindings = [];
  let cameraDispose;
  let careTool = "pet";
  let anchors = [],
    guidedRipe = false;
  let anchorState = [],
    anchorObstacles = [];
  let petCount = 0,
    lastHintStep = null;
  let introHomeStep = d.introAtRanch ? d.ftue : null;
  const button = (id, icon, label, fn, options = {}) => {
    const el = document.createElement("button");
    el.id = `d3-${id}`;
    el.className = `d3-button ${options.className || ""}`;
    setButtonIntent(el, options.intent || "secondary");
    el.setAttribute("aria-label", label);
    el.disabled = !!options.disabled;
    el.innerHTML =
      icon === "flag"
        ? flag
        : icon === "arrow"
          ? arrow
          : RANCH_SYMBOLS[icon]
            ? `<b class="d3-symbol" aria-hidden="true">${RANCH_SYMBOLS[icon]}</b>`
            : pic(icon);
    const image = el.querySelector("img");
    if (image) bindArtImage(image, icon);
    if (!options.silent) {
      const span = document.createElement("span");
      span.textContent = label;
      el.append(span);
    }
    el.addEventListener("click", fn);
    return el;
  };
  const area = (cls, html = "") => {
    const el = document.createElement("div");
    el.className = cls;
    el.innerHTML = html;
    return el;
  };
  const run = (fn) => {
    if (feedback.busy || stage.moving) return false;
    const result = fn();
    if (result === false) {
      dt.no?.();
      panel?.classList.add("d3-no");
      setTimeout(() => panel?.classList.remove("d3-no"), 300);
    } else {
      dt.pick?.();
      actor?.set({ joy: 1 });
      setTimeout(() => actor?.set({ joy: 0 }), 700);
    }
    return result;
  };
  const goView = (next) => {
    if (feedback.busy) return;
    const lessonView = {
      feed: "feed",
      pet: "care",
      train: "train",
      race: "career",
    }[d.ftue];
    if (
      d.introAtRanch &&
      !d.introPaused &&
      next === lessonView &&
      d.ftue !== "race"
    ) {
      game.pauseIntro(false);
      return;
    }
    view = next;
    panelOpen = next !== "home";
    render();
    if (next === "home") stage.resetCamera();
  };
  const contentUI = () => ({
    st,
    game,
    panel,
    footer: panelFooter,
    area,
    button,
    escape,
    goView,
    run,
    startRace,
    chooseCare,
  });
  const closePanel = () => {
    stage.cancelArrival();
    feedback.dispose();
    view = "home";
    panelOpen = false;
    stage.resetCamera();
    if (game.ftue) game.pauseIntro();
    else render();
  };
  const followGoal = () => {
    const goal = nextLearningGoal(
      st,
      careerStatus(game.selected()),
      game.progression(),
    );
    if (goal.view === "intro") {
      if (d.ftue === "race") {
        d.introAtRanch = true;
        game.save();
        goView("career");
        return;
      }
      panelOpen = true;
      game.pauseIntro(false);
    } else if (goal.view === "shear")
      ctx.go("shear", { id: game.selected().id });
    else goView(goal.view);
  };
  const feed = (index) => {
    if (feedback.busy || stage.moving) return false;
    feedPick = index;
    guide.clear();
    return feedback.feed(index, () => game.feed(index));
  };
  const care = (kind = "pet") => {
    if (feedback.busy || stage.moving) return false;
    guide.clear();
    return feedback.care(
      CARE_ACTIONS.find((a) => a.id === kind),
      () => game.care(kind),
    );
  };
  const chooseCare = (kind) => {
    if (kind === "treat") return care(kind);
    if (feedback.busy || stage.moving) return;
    careTool = kind;
    if (view !== "care") goView("care");
    else render();
  };
  const selectAlpaca = (id) => {
    if (feedback.busy || stage.moving) return;
    foodBindings.splice(0).forEach((dispose) => dispose());
    petCount = 0;
    game.select(id);
  };
  const showPresentation = () => {
    const pending = pendingPresentation(ctx);
    if (pending) ctx.go(pending.route, pending.data);
  };
  const meters = () => {
    const a = game.selected(),
      box = area("d3-meters");
    for (const [icon, value] of [
      ["ah-energy", a.energy || 0],
      ["heart", (a.mood || 0) / 100],
    ])
      box.append(
        area(
          "d3-meter",
          `${pic(icon)}<div><i style="width:${value * 100}%"></i></div>`,
        ),
      );
    return box;
  };
  function showActor() {
    const baseView = view.replace(/-details$/, "");
    const zone = game.ftue
      ? d.ftue === "meet"
        ? "arrival"
        : ["plant", "harvest"].includes(d.ftue)
          ? "farm"
          : ["train", "race", "choose"].includes(d.ftue)
            ? "ring"
            : "feed"
      : !panelOpen || view === "home"
        ? "ranch"
        : baseView === "farm"
          ? "farm"
          : baseView === "train"
            ? "ring"
            : "feed";
    stage.set(
      zone,
      !game.ftue && !TOOL_VIEWS.includes(view) && panelOpen,
      !game.ftue && TOOL_VIEWS.includes(view),
    );
    root.dataset.place = zone;
    actor = stage.actor;
  }
  function hint(target, text, options = {}) {
    if (!target) return;
    guide.show(target, { text, ...options });
    if (lastHintStep !== d.ftue) {
      game.event("hint_shown", { step: d.ftue, kind: "white-glove" });
      lastHintStep = d.ftue;
    }
  }
  function pin(el, position, width, height) {
    let previous = "";
    anchors.push(() => {
      if (el.classList.contains("dragging")) {
        previous = "";
        return;
      }
      const p = position();
      el.hidden =
        p.z != null &&
        (p.z < -1 || p.z > 1 || p.x < -width || p.x > ctx.W + width);
      const signature = `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
      if (signature === previous && el.style.width) return;
      previous = signature;
      Object.assign(el.style, {
        left: `${p.x - width / 2}px`,
        top: `${p.y - height / 2}px`,
        width: `${width}px`,
        height: `${height}px`,
      });
    });
    return el;
  }
  function worldPlot(index, action) {
    const plot = ctx.fields.F.field1[index];
    const el = button(
      `plot-${index}`,
      "item-seeds",
      "Plant in this soil",
      action,
      { className: "d3-world-plot", silent: true },
    );
    el.innerHTML = '<svg aria-hidden="true"><polygon/></svg>';
    el.classList.remove("d3-button");
    delete el.dataset.intent;
    el.dataset.worldPlot = index;
    el.dataset.plot = index;
    root.append(el);
    const svg = el.querySelector("svg"),
      polygon = el.querySelector("polygon");
    let previous = "";
    anchors.push(() => {
      const points = plot.corners.map(([x, z]) => stage.project(x, 0.04, z));
      const signature = points
        .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
        .join(";");
      if (signature === previous) return;
      previous = signature;
      const left = Math.min(...points.map((p) => p.x)),
        top = Math.min(...points.map((p) => p.y));
      const width = Math.max(...points.map((p) => p.x)) - left,
        height = Math.max(...points.map((p) => p.y)) - top;
      Object.assign(el.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
      });
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      polygon.setAttribute(
        "points",
        points.map((p) => `${p.x - left},${p.y - top}`).join(" "),
      );
      el.style.clipPath = `polygon(${points.map((p) => `${((p.x - left) / width) * 100}% ${((p.y - top) / height) * 100}%`).join(",")})`;
    });
    return el;
  }
  function plantInstruction() {
    const crop = CROP_TYPES[d.crop],
      cost = D3_BALANCE.seedCosts[d.crop];
    return `Tap a bed to plant ${crop.name} · ${cost ? `${cost} coins` : "free"}.`;
  }
  function updateAnchors() {
    const p = actor?.root.position;
    const state = [
      ctx.k,
      ctx.W,
      ...S.camera.matrixWorld.elements,
      ...S.camera.projectionMatrix.elements,
      p?.x,
      p?.y,
      p?.z,
    ];
    const moved = state.some((value, i) => value !== anchorState[i]);
    if (moved) {
      anchorState = state;
      if (anchors.length) {
        const box = root.getBoundingClientRect();
        anchorObstacles = [
          ...root.querySelectorAll(".d3-objective,.d3-herd-switcher"),
        ].map((el) => {
          const b = el.getBoundingClientRect();
          return {
            left: (b.left - box.left) / ctx.k,
            right: (b.right - box.left) / ctx.k,
            top: (b.top - box.top) / ctx.k,
            bottom: (b.bottom - box.top) / ctx.k,
          };
        });
        anchors.forEach((update) => update());
      }
    }
    guide.update(moved);
  }
  const dots = () =>
    area(
      "d3-dots",
      INTRO_STEPS.map(
        (step, index) =>
          `<i class="${index <= INTRO_STEPS.indexOf(d.ftue) ? "on" : ""}"></i>`,
      ).join(""),
    );
  function animalButton(fn) {
    const el = button("animal", "heart", "Touch your alpaca", fn, {
      silent: true,
      className: "d3-animal",
    });
    el.replaceChildren();
    root.append(el);
    pin(el, () => stage.mouth(), 320, 300);
    return el;
  }
  function petTarget() {
    const tool = game.ftue ? "pet" : careTool;
    const el = animalButton(() => {});
    el.setAttribute(
      "aria-label",
      `${tool === "brush" ? "Brush" : "Rub"} ${game.selected().name}`,
    );
    const meter = area(
      "d3-care-strokes",
      [0, 1, 2].map(() => `<span>${pic("heart")}</span>`).join(""),
    );
    root.append(meter);
    pin(
      meter,
      () => {
        const p = stage.mouth();
        return { ...p, y: p.y - 155 };
      },
      180,
      65,
    );
    foodBindings.push(
      bindCareGesture({
        target: el,
        tool,
        allowed: () =>
          !feedback.busy && !stage.moving && game.careRemaining(tool) > 0,
        complete: () => care(tool),
        progress: (value) => {
          // pin() owns off-screen culling; gesture state must not share hidden.
          meter.classList.toggle(
            "active",
            value > 0 && value < 1 && !game.ftue,
          );
          meter
            .querySelectorAll("span")
            .forEach((heart, i) =>
              heart.classList.toggle("lit", i < value * 3),
            );
          root
            .querySelectorAll(".d3-hearts span")
            .forEach((heart, i) =>
              heart.classList.toggle("lit", i < value * 3),
            );
        },
      }),
    );
    return el;
  }
  function worldActions() {
    if (panelOpen) return;
    const places = {
      "quick-care": () => {
        const p = actor.root.position;
        return [p.x, 0, p.z, 1.2, 1.2, 2];
      },
      "quick-feed": () => [-0.44, 0, 1.93, 1.9, 0.8, 0.6],
      "nav-farm": () => [3.64, 0, -1.21, 3.6, 3.2, 0.5],
      "train-menu": () => [7.34, 0, -5.85, 6, 6, 0.4],
      "quick-shear": () => [-6.04, 0, -1.43, 2.7, 2.4, 2.4],
    };
    const worldAction = (
      id,
      icon,
      label,
      point,
      open,
      offset = 0,
      offsetX = 0,
    ) => {
      const el = button(id, icon, label, open, {
        className: "d3-world-marker",
      });
      root.append(el);
      const place = button(`${id}-place`, icon, label, open, {
        className: "d3-place-target",
        silent: true,
      });
      place.replaceChildren();
      place.classList.remove("d3-button");
      delete place.dataset.intent;
      place.tabIndex = -1;
      root.append(place);
      let lastPlace = "";
      anchors.push(() => {
        const [x, y, z, w, depth, height] = places[id](),
          points = [];
        for (const dx of [-w / 2, w / 2])
          for (const dz of [-depth / 2, depth / 2])
            for (const dy of [0, height])
              points.push(stage.project(x + dx, y + dy, z + dz));
        place.hidden = points.every((p) => p.z > 1 || p.z < -1);
        const left = Math.min(...points.map((p) => p.x)),
          right = Math.max(...points.map((p) => p.x)),
          top = Math.min(...points.map((p) => p.y)),
          bottom = Math.max(...points.map((p) => p.y));
        const width = Math.max(right - left, 44 / ctx.k),
          heightPx = Math.max(bottom - top, 44 / ctx.k);
        const signature = [left, right, top, bottom, width, heightPx]
          .map((n) => n.toFixed(2))
          .join(",");
        if (signature === lastPlace) return;
        lastPlace = signature;
        Object.assign(place.style, {
          left: `${(left + right - width) / 2}px`,
          top: `${(top + bottom - heightPx) / 2}px`,
          width: `${width}px`,
          height: `${heightPx}px`,
        });
      });
      const size = Math.max(106, 44 / ctx.k);
      const bubblePoint = () => {
        const p = point(),
          result = { ...p, x: p.x + offsetX, y: p.y + offset };
        for (const { left, right, top, bottom } of anchorObstacles) {
          if (
            result.x + size / 2 > left &&
            result.x - size / 2 < right &&
            result.y + size / 2 > top &&
            result.y - size / 2 < bottom
          )
            result.y = bottom + size / 2 + 16;
        }
        return result;
      };
      {
        const stem = area("d3-bubble-stem");
        root.append(stem);
        let lastStem = "";
        anchors.push(() => {
          const p = point(),
            b = bubblePoint(),
            dx = b.x - p.x,
            dy = b.y - p.y;
          stem.hidden = p.z < -1 || p.z > 1;
          const key = [p.x, p.y, dx, dy].map((n) => n.toFixed(1)).join(",");
          if (lastStem === key) return;
          lastStem = key;
          Object.assign(stem.style, {
            left: `${p.x}px`,
            top: `${p.y}px`,
            width: `${Math.max(0, Math.hypot(dx, dy) - size / 2)}px`,
            transform: `rotate(${Math.atan2(dy, dx)}rad)`,
          });
        });
      }
      pin(el, bubblePoint, size, size);
    };
    const focus = view.replace(/-details$/, "");
    if (!panelOpen || ["feed", "care"].includes(focus)) {
      if (focus !== "care" || !panelOpen)
        worldAction(
          "quick-care",
          "hand",
          game.selected().name,
          () => stage.mouth(),
          () => goView("care"),
          -110,
          0,
        );
      if (focus !== "feed" || !panelOpen)
        worldAction(
          "quick-feed",
          "carrot-1",
          "Feed",
          () => stage.project(-0.44, 0.3, 1.93),
          () => goView("feed"),
          -65,
          110,
        );
    }
    if (!panelOpen) {
      worldAction(
        "nav-farm",
        "item-seeds",
        "Plant",
        () => stage.project(3.64, 0.4, -1.21),
        () => goView("farm"),
      );
      worldAction(
        "train-menu",
        "train-speed",
        "Train",
        () => stage.project(7.34, 0.4, -5.85),
        () => goView("train"),
      );
      if (game.progression().wool)
        worldAction(
          "quick-shear",
          "scissors-open",
          "Shear",
          () => stage.project(-6.04, 1, -1.43),
          () => ctx.go("shear", { id: game.selected().id }),
        );
    }
  }
  function startRace() {
    if (xs()) return;
    const profile = jp(game.selected()),
      spec = game.prepareRace(profile);
    if (!spec) return;
    ctx.race.stand(profile);
    Ns(spec);
    const isShowcase = d.target === "showcase";
    ctx.afterRace = () => {
      ctx.afterRace = null;
      Ns(null);
      stopRaceOverlay();
      if (isShowcase) view = "showcase";
      return "journey";
    };
    ctx.go("race");
    startRaceOverlay();
  }
  function stopRaceOverlay() {
    clearInterval(raceTimer);
    raceGuide?.clear();
    raceGuide = null;
  }
  function startRaceOverlay() {
    stopRaceOverlay();
    raceGuide = createRaceLesson(ctx, game);
    raceTimer = setInterval(() => {
      raceGuide.update();
    }, 150);
  }
  function feedTarget() {
    const el = area("d3-animal d3-feed-target");
    el.id = "d3-animal";
    el.setAttribute("aria-hidden", "true");
    root.append(el);
    pin(el, () => stage.mouth(), 320, 300);
    return el;
  }
  function addDragFeed(el, index, target) {
    foodBindings.push(
      bindFeedingGesture(el, {
        root,
        target,
        allowVertical: game.ftue || !!el.closest(".d3-tool-tray"),
        panHorizontal: !!el.closest(".d3-tool-tray"),
        busy: () => feedback.busy,
        feed: () => feed(index),
        onDrag: () => guide.clear(),
        onCancel: () => {
          if (game.ftue && d.ftue === "feed" && el.isConnected)
            hint(
              el,
              "Tap to feed Clover. You can also drag the carrot to Clover.",
            );
        },
      }),
    );
  }
  function trainingProgress(silent) {
    const t = st.training;
    panel.append(
      area(
        "d3-training",
        `${silent ? "<h2>Clover is running and jumping!</h2>" : `${pic(`train-${t.item}`)}<h2>${escape(st.herd.find((a) => a.id === t.who)?.name)} is training</h2><p>Keep growing food or explore the next race.</p>`}<div class="d3-progress"><i data-training-bar></i></div><p data-training-time></p>`,
      ),
    );
    if (!silent)
      panel.append(
        button("farm-while-training", "item-seeds", "Visit the farm", () =>
          goView("farm"),
        ),
      );
  }
  function renderFtue() {
    if (d.ftue === "meet") {
      const skip = button("skip-arrival", "arrow", "Skip intro", () =>
        stage.skipArrival(),
      );
      skip.classList.add("d3-skip-arrival");
      root.append(skip, closeButton(closePanel, "d3-close-intro"));
      if (ctx.tutorial)
        root.append(
          button("return-ranch", "arrow", "Exit practice", returnToRanch, {
            className: "d3-preview-back",
          }),
        );
      stage.startArrival({
        elapsed: d.arrivalElapsed || 0,
        checkpoint: (elapsed) => game.arrivalCheckpoint(elapsed),
        phase: (phase) => {
          root.dataset.arrival = phase;
        },
        done: () => {
          if (active && game.ftue && d.ftue === "meet") game.meet();
        },
      });
      return;
    }
    root.append(dots(), meters());
    root.append(closeButton(closePanel, "d3-close-intro"));
    if (ctx.tutorial) {
      const back = button(
        "return-ranch",
        "arrow",
        "Exit practice",
        returnToRanch,
      );
      back.classList.add("d3-preview-back");
      root.append(back);
    }
    const step = d.ftue;
    const location = ["plant", "harvest"].includes(step)
      ? "Carrot Patch"
      : ["train", "race", "choose"].includes(step)
        ? "Training Ring"
        : "Feeding Trough";
    root.append(area("d3-location", location));
    panel = area("d3-ftue-actions");
    root.append(panel);
    if (step === "meet") {
      const el = animalButton(() => run(() => game.meet()));
      hint(el, "Meet Clover. Tap to say hello.");
    } else if (step === "feed") {
      const target = feedTarget();
      const el = button("feed", "carrot-1", "Feed 1 Carrot", () => {}, {
        className: "d3-carrot",
      });
      root.append(el);
      pin(el, () => stage.project(0.2, 0.45, 2.1), 130, 150);
      addDragFeed(el, 0, target);
      hint(el, "Feed Clover.", { to: target, gesture: "drag" });
    } else if (step === "pet") {
      panel.append(
        area(
          "d3-hearts",
          [0, 1, 2]
            .map(
              (i) =>
                `<span class="${i < petCount ? "lit" : ""}">${pic("heart")}</span>`,
            )
            .join(""),
        ),
      );
      const el = petTarget();
      const pet = button("care-pet", "hand", "Pet · rub Clover", () =>
        hint(el, "Give Clover a gentle rub.", { gesture: "rub" }),
      );
      panel.append(pet);
      hint(el, "Give Clover a gentle rub.", { gesture: "rub" });
    } else if (step === "train") {
      if (st.training) {
        trainingProgress(true);
      } else {
        const el = button(
          "train-speed",
          "train-speed",
          "Start speed training in the ring",
          () => run(() => game.train("speed")),
          { silent: true, className: "d3-world-action" },
        );
        el.innerHTML = '<span class="d3-place-label">Run & jump</span>';
        el.classList.remove("d3-button");
        delete el.dataset.intent;
        root.append(el);
        pin(el, () => stage.project(6.45, 0.02, -5.35), 360, 210);
        hint(el, "Tap the ring. Clover will run and jump the blue hurdle.");
      }
    } else if (step === "race") {
      const gains = d.lastTraining?.gains || [];
      panel.append(
        area(
          "d3-training-done",
          gains
            .map((n, i) => (n ? `+${n} ${STAT_NAMES[i]}` : ""))
            .filter(Boolean)
            .join(" · "),
        ),
      );
      const el = button("enter", "flag", "Go to the racecourse", startRace, {
        intent: "action",
      });
      panel.append(el);
      hint(el, "Ready for your first race!");
    } else if (step === "plant" || step === "harvest") {
      const plot = ctx.fields.F.field1[0],
        ripe = ctx.fields.stageOf(plot) === 2;
      const el = worldPlot(0, () =>
        run(() => (step === "plant" ? game.plant(0, 0) : game.harvest(0))),
      );
      el.disabled = step === "harvest" && !ripe;
      panel.append(
        area(
          "d3-crop-wait",
          '<div class="d3-progress"><i data-crop-bar="0"></i></div>',
        ),
      );
      guidedRipe = ripe;
      hint(
        el,
        step === "plant"
          ? "Tap the soil to plant carrots."
          : ripe
            ? "They're ready! Tap the carrots to harvest."
            : "Your carrots are growing…",
        { gesture: step === "harvest" && !ripe ? "wait" : "tap" },
      );
    } else if (step === "choose") {
      panel.append(
        area("d3-choice-title", "Back at the ring — choose your next drill."),
      );
      const row = area("d3-row");
      for (const drill of game.drills()) {
        row.append(
          button(
            `train-${drill.id}`,
            `train-${drill.id}`,
            `${STAT_NAMES[drill.main]} · ${drill.drill}`,
            () =>
              run(() => {
                view = "train";
                return game.train(drill.id);
              }),
          ),
        );
      }
      panel.append(row);
      // Let the player make the choice; the glove shows where the choices are.
      hint(row, "Which training will help Clover next?");
    }
  }
  function statRows(needs) {
    const a = game.selected(),
      stats = es(a.coat, a.st),
      el = area("d3-stats");
    for (let i = 0; i < 5; i++) {
      const need = needs?.find(([stat]) => stat === i)?.[1];
      el.append(
        area(
          `d3-stat ${need ? "needed" : ""}`,
          `${pic(statIcon(i))}<span>${STAT_NAMES[i]}</span><b>${stats[i]}${need ? ` / ${need}` : ""}</b><div><i style="width:${Math.min(100, (stats[i] / (need || 400)) * 100)}%"></i></div>${need && stats[i] >= need ? pic("check") : ""}`,
        ),
      );
    }
    return el;
  }
  function renderHome() {
    const a = game.selected(),
      spec = game.raceSpec();
    const goal = nextLearningGoal(st, careerStatus(a), game.progression());
    if (d.content.returned && !d.content.returned.seen) {
      const ripe = ctx.fields.F.field1
        .slice(0, game.progression().beds)
        .filter((p) => p.level >= 0 && ctx.fields.stageOf(p) === 2).length;
      const wool = game.progression().wool
        ? st.herd.filter((x) => game.woolWait(x.id) === 0).length
        : 0;
      panel.append(
        area(
          "d3-content-card",
          `<h2>Welcome back to your ranch</h2><p>${ripe} ripe beds · ${wool} fleeces ready${st.training ? " · Training in progress" : ""}. Your chosen race and accepted orders are saved.</p>`,
        ),
      );
      panel.append(
        button("return-seen", "check", "Continue my plan", () =>
          run(() => game.acknowledgeReturn()),
        ),
      );
    }
    panelFooter.append(
      button("journal", "club-cup", "Ranch journal", () => goView("journal")),
    );
    panel.append(
      area(
        "d3-heading",
        `<h1>${escape(goal.title)}</h1><p>${escape(goal.copy)}</p>`,
      ),
    );
    panel.append(
      button(
        "next-goal",
        goal.view === "farm" ? "item-seeds" : "flag",
        goal.label,
        followGoal,
      ),
    );
    panel.append(
      area(
        "d3-kicker",
        a.retired ? "A champion, still at home" : "Your next plan",
      ),
    );
    panel.append(
      area(
        "d3-heading",
        `<h1>${escape(a.name)}</h1><p>Generation ${a.generation || 1} · ${a.retired ? "Parent & training partner" : `${escape(spec?.title || spec?.name || "Career complete")}`}</p>`,
      ),
    );
    if (a.retired) {
      panel.append(
        area(
          "d3-copy",
          "Your champion stays on the ranch. Their best stats become inherited training affinities.",
        ),
      );
      panel.append(
        button("parents", "breed-heart", "Choose the next generation", () =>
          goView("lineage"),
        ),
      );
    } else {
      panel.append(statRows(spec?.need));
      if (st.training) trainingProgress(false);
      else
        panel.append(
          button("train-menu", "btn-training", "Prepare for the race", () =>
            goView("train"),
          ),
        );
      panel.append(
        button(
          "career-menu",
          "flag",
          careerStatus(a).state === "done"
            ? "Celebrate this career"
            : "Review your next race",
          () => goView("career"),
        ),
      );
    }
    if (d.lastResult)
      panel.append(
        area(
          "d3-result-note",
          `Last race: ${d.lastResult.series ? "Showcase round saved" : d.lastResult.place <= 3 ? (d.lastResult.target === "career" ? "Ribbon earned" : "Trial completed") : "Try a new plan"} · Place ${d.lastResult.place} · ${d.lastResult.reward} coins`,
        ),
      );
    panel.append(
      button("skills", "skill-course", "See this alpaca's skills", () =>
        ctx.go("skills", { id: a.id }),
      ),
    );
  }
  function renderTrain() {
    panel.append(
      area(
        "d3-heading",
        "<h1>One goal. Your plan.</h1><p>Choose one drill. Each drill trains two stats.</p>",
      ),
    );
    if (st.training) {
      trainingProgress(false);
      return;
    }
    panel.append(statRows(game.raceSpec()?.need));
    const row = area("d3-drills");
    for (const drill of game.drills()) {
      const el = button(
        `train-${drill.id}`,
        `train-${drill.id}`,
        `Train ${STAT_NAMES[drill.main]}`,
        () => run(() => game.train(drill.id)),
        { disabled: game.selected().retired || game.selected().energy < 0.2 },
      );
      const plan = game.trainingInfo(drill.id);
      el.append(
        area(
          "d3-small",
          `+${plan.gains[drill.main]} ${STAT_NAMES[drill.main]} / +${plan.gains[drill.side]} ${STAT_NAMES[drill.side]}<br>20 energy · ${time(plan.ms)}`,
        ),
      );
      row.append(el);
    }
    panel.append(row);
    if (st.missions.train === 1 && !st.training && !game.ftue)
      hint(row, "Compare the gains, then choose your next drill.");
    const bonuses = game.trainingInfo(game.drills()[0].id).careBonuses;
    const percent = (n) => `${n >= 0 ? "+" : ""}${Math.round(n * 100)}%`;
    panel.append(
      area(
        "d3-copy d3-care-bonuses",
        `Mood ${Fs(game.selected().mood ?? 70)[0]} ${percent(bonuses.mood)} · Bond Lv${ku(game.selected())} ${percent(bonuses.bond)}<br>Care bonuses multiply the gains shown above.`,
      ),
    );
    const genes = game.selected().inheritance || [];
    if (genes.length)
      panel.append(
        area(
          "d3-copy",
          "Inherited affinities: " +
            genes
              .map((g) => `${STAT_NAMES[g.stat]} +${g.stars * 8}%`)
              .join(" · "),
        ),
      );
    if (st.herd.some((a) => a.retired))
      panel.append(
        area("d3-copy", "Your retired partner adds +10% to training gains."),
      );
    if (game.selected().energy < 0.2)
      panel.append(
        button("training-feed", "carrot-1", "Eat before training", () =>
          goView("feed"),
        ),
      );
  }
  function renderFeed() {
    const target = feedTarget();
    const full = game.selected().energy >= 1 && game.selected().mood >= 100;
    panel.append(
      area(
        "d3-heading",
        `<h1>Food for the next run</h1><p>Tap to feed. You can also drag a carrot to ${escape(game.selected().name)}.</p>`,
      ),
    );
    for (const [index, crop] of CROP_TYPES.entries()) {
      const row = area("d3-food-row");
      const el = button(
        `feed-${index}`,
        crop.icon,
        `Feed 1 ${crop.name}`,
        () => {},
        {
          disabled: !st.carrots[index] || full,
          className: "d3-food-action",
        },
      );
      el.querySelector("span").append(
        area("d3-small", `${st.carrots[index]} left · ${escape(crop.hint)}`),
      );
      el.setAttribute(
        "aria-label",
        `Feed 1 ${crop.name}. ${st.carrots[index]} left. ${crop.hint}`,
      );
      addDragFeed(el, index, target);
      row.append(el);
      panel.append(row);
    }
    panelFooter.append(
      button(
        "grow-food",
        "item-seeds",
        "Grow more food",
        () => goView("farm"),
        { className: "d3-navigation" },
      ),
      button(
        "open-sell-food",
        "ui:coin",
        "Sell food",
        () => goView("sell-food"),
        { className: "d3-navigation d3-secondary" },
      ),
    );
    if (!st.carrots.some((n) => n > 0))
      panel.prepend(
        area(
          "d3-copy",
          "No food left. Basic carrot seeds are free in the patch.",
        ),
      );
    else if (full)
      panel.prepend(
        area("d3-copy", "Full and happy. You can train or prepare a race."),
      );
  }
  function renderSellFood() {
    panel.append(
      area(
        "d3-heading",
        "<h1>Sell food</h1><p>Sell one carrot for 5 coins. Keep some for feeding.</p>",
      ),
    );
    for (const [index, crop] of CROP_TYPES.entries()) {
      const el = button(
        `sell-${index}`,
        crop.icon,
        `Sell 1 ${crop.name}`,
        () => run(() => game.sellCarrot(index)),
        { intent: "claim", disabled: !st.carrots[index] },
      );
      el.querySelector("span").append(
        area("d3-small", `+5 coins · ${st.carrots[index]} left`),
      );
      panel.append(el);
    }
    panelFooter.append(
      button("back-to-feed", "arrow", "Back to feeding", () => goView("feed"), {
        className: "d3-navigation",
      }),
    );
  }
  function renderCare() {
    const a = game.selected();
    panel.append(
      area(
        "d3-heading",
        `<h1>Care for ${escape(a.name)}</h1><p>Bond Lv${ku(a)} · ${a.bond || 0} hearts · Mood ${Math.round(a.mood ?? 75)}/100</p>`,
      ),
    );
    for (const option of CARE_ACTIONS) {
      const left = game.careRemaining(option.id);
      panel.append(
        button(
          `care-${option.id}`,
          option.icon,
          `${option.id === "treat" ? "Give carrot juice" : option.name} · +${option.hearts} Bond · ${left} left today`,
          () => chooseCare(option.id),
          {
            disabled:
              !left || (option.carrot != null && st.carrots[option.carrot] < 1),
          },
        ),
      );
    }
    panel.append(
      area(
        "d3-small",
        "Pet and brush raise Bond and Mood. Carrot juice uses 1 basic carrot.",
      ),
    );
  }
  function renderFarm() {
    panel.append(
      area(
        "d3-heading",
        `<h1>Grow your next run</h1><p>${st.carrots.reduce((n, v) => n + v, 0)} / ${st.cap} carrots in the pantry</p>`,
      ),
    );
    if (st.cap - st.carrots.reduce((n, v) => n + v, 0) < 4)
      panel.append(
        area(
          "d3-copy",
          "Make room for the harvest: feed your alpaca or sell some carrots. Ripe crops stay in the soil.",
        ),
      );
    const choices = area("d3-crops");
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "Choose seeds, then tap a bed to plant");
    CROP_TYPES.forEach((crop, index) => {
      if (index > Math.min(3, game.progression().wins)) return;
      const selected = index === d.crop;
      const el = button(
        `crop-${index}`,
        crop.icon,
        `${crop.name}`,
        () => {
          d.crop = index;
          game.save();
          render();
        },
        { className: `d3-seed-choice ${selected ? "selected" : ""}` },
      );
      el.setAttribute("aria-pressed", String(selected));
      el.setAttribute(
        "aria-label",
        `Choose ${crop.name} seeds. ${D3_BALANCE.seedCosts[index]} coins per bed.`,
      );
      el.append(
        area("d3-small", `${D3_BALANCE.seedCosts[index]} coins per bed`),
        area("d3-seed-state", selected ? "✓ Selected" : "Select seeds"),
      );
      choices.append(el);
    });
    panel.append(choices);
    panel.append(
      area("d3-copy", `${plantInstruction()} Tap grown carrots to harvest.`),
    );
    farmPlots();
    panel.append(
      button("use-food", "carrot-1", "Feed or sell food", () => goView("feed")),
    );
    if (game.progression().wool) {
      panel.append(
        button("orders-board", "ui:coin", "Choose Rosa's wool orders", () =>
          goView("orders"),
        ),
      );
      panel.append(
        area(
          "d3-copy",
          "Wool trade · Sell 3 wool any time, or choose a parcel from Rosa's board for a larger reward.",
        ),
      );
      const orders = area("d3-row");
      for (const color of Object.keys(st.wool))
        orders.append(
          button(
            `order-${color}`,
            "ui:coin",
            `${color} wool ${st.wool[color]} / ${D3_BALANCE.orderWool} · Deliver for ${D3_BALANCE.orderCoins} coins`,
            () => run(() => game.order(color)),
            { intent: "claim", disabled: st.wool[color] < 3 },
          ),
        );
      panel.append(orders);
      if (d.lastOrder)
        panel.append(
          area(
            "d3-small",
            `Last delivery: ${d.lastOrder.count} ${escape(d.lastOrder.color)} wool → +${d.lastOrder.coins} coins · ${d.ordersDelivered} orders completed`,
          ),
        );
    }
    if (game.progression().upgrades)
      for (const item of UPGRADES) {
        const el = button(
          `upgrade-${item.id}`,
          item.icon,
          d.upgrades[item.id]
            ? `${item.name} ✓`
            : `${item.name} · ${item.cost} coins`,
          () => run(() => game.upgrade(item.id)),
          {
            intent: "purchase",
            disabled: d.upgrades[item.id] || st.coins < item.cost,
          },
        );
        el.append(area("d3-small", item.detail));
        panel.append(el);
      }
  }
  function farmPlots() {
    ctx.fields.F.field1
      .slice(0, game.progression().beds)
      .forEach((plot, index) => {
        const el = worldPlot(index, () =>
          run(() => (plot.level < 0 ? game.plant(index) : game.harvest(index))),
        );
        if (index === 0 && !st.missions.harvest) {
          const ripe = ctx.fields.stageOf(plot) === 2;
          guidedRipe = ripe;
          hint(
            el,
            plot.level < 0
              ? plantInstruction()
              : ripe
                ? "Tap the carrots to harvest."
                : "Carrots are growing. You can explore while they grow.",
            { gesture: plot.level >= 0 && !ripe ? "wait" : "tap" },
          );
        }
      });
  }
  function renderCareer() {
    const a = game.selected(),
      status = careerStatus(a),
      spec = game.raceSpec();
    panel.append(area("d3-heading", "<h1>From first ribbon to parent</h1>"));
    if (a.retired) {
      renderLineage();
      return;
    }
    if (d.target === "career")
      Os.forEach((cup, index) =>
        panel.append(
          area(
            `d3-stop ${index === a.career.next ? "selected" : ""}`,
            `${index < a.career.next ? pic("check") : pic("club-cup")}<div><b>${escape(cup.name)}</b><p>${cup.ground} · ${cup.m}m · ${cup.need.map(([stat, value]) => `${STAT_NAMES[stat]} ${value}`).join(" / ")}</p></div>`,
          ),
        ),
      );
    else
      panel.append(
        area(
          "d3-copy",
          `${escape(spec?.title || "Choose a race")}<br>${escape(spec?.detail || "")} · ${spec?.ground || ""} ${spec?.m || ""}m`,
        ),
      );
    if (d.target === "career" && status.state === "done") {
      panel.append(
        area(
          "d3-copy",
          "Four ribbons. A place in the family.<br>Retiring keeps this alpaca on the ranch and unlocks their inheritance.",
        ),
      );
      panelFooter.append(
        button(
          "retire",
          "breed-heart",
          "Become a parent",
          () => {
            if (run(() => game.retire()) !== false) showPresentation();
          },
          {
            intent: "action",
            disabled:
              !!d.content.showcase.run &&
              d.content.showcase.run.finishedAt == null,
          },
        ),
      );
      if (d.content.showcase.run && d.content.showcase.run.finishedAt == null)
        panel.append(
          button(
            "retirement-series",
            "club-cup",
            "Finish or end your Showcase before retiring",
            () => goView("showcase"),
          ),
        );
    } else {
      panel.append(statRows(spec?.need));
      if (spec) {
        const prep = game.preparation();
        panel.append(
          area(
            "d3-copy",
            `${Math.round(prep.top3)}% Top 3 with ${escape(prep.style)} · Mood ${Math.round(prep.mood)} / 100.<br>${prep.sure ? "Career preparation complete: Top 3 secured; first place is still uncertain." : "The two highlighted stats, mood and running style set your chances. First place is never guaranteed."}`,
          ),
        );
        if (d.target !== "career")
          panel.append(
            area(
              "d3-small",
              escape(
                TRIAL_BRIEFS[spec.id?.replace(/-\d+$/, "")] || spec.detail,
              ),
            ),
          );
      }
      panelFooter.append(
        button(
          "enter",
          "flag",
          st.training ? "Finish training first" : "Enter race",
          startRace,
          {
            intent: "action",
            disabled:
              !!st.training ||
              !spec ||
              (d.target === "showcase" && !game.canEnterShowcase()),
          },
        ),
      );
      panel.append(
        button("prepare", "btn-training", "Change my preparation", () =>
          goView("train"),
        ),
      );
    }
    if (d.target !== "career")
      panel.append(
        button("career-target", "club-cup", "Back to career", () =>
          run(() => game.target("career")),
        ),
      );
    if (d.lastResult?.who === a.id)
      panel.append(
        area(
          "d3-copy",
          `Last preparation: ${d.lastResult.needs.map((x) => `${STAT_NAMES[x.stat]} ${x.have}/${x.want}`).join(" · ")}.${d.lastResult.preparation ? ` Style: ${escape(d.lastResult.preparation.style)} · Mood ${Math.round(d.lastResult.preparation.mood)} · Top 3 chance ${Math.round(d.lastResult.preparation.top3)}%.` : " Mood and running style also affect the outcome."}`,
        ),
      );
  }
  function renderTrials() {
    panel.append(
      area(
        "d3-heading",
        "<h1>A different kind of race</h1><p>Choose a problem. Train for it. Your target stays here when you return.</p>",
      ),
    );
    const tier = game.progression().trialTier;
    appendSpotlight(contentUI());
    panelFooter.append(
      button("showcase", "breed-heart", "Family Showcase", () =>
        goView("showcase"),
      ),
    );
    for (const trial of TRIALS) {
      const el = button(
        `trial-${trial.id}`,
        d.trials[trial.id] ? "check" : "club-cup",
        trial.title,
        () => {
          if (run(() => game.target(trial.id)) !== false) goView("career");
        },
        { disabled: trial.tier > tier, className: "d3-trial" },
      );
      el.append(
        area(
          "d3-small",
          `${escape(TRIAL_BRIEFS[trial.id.replace(/-\d+$/, "")])}<br>${trial.need.map(([stat, value]) => `${STAT_NAMES[stat]} ${value}`).join(" / ")}${d.trials[trial.id] ? `<br>Best place: ${d.trials[trial.id].place} · Repeat prize: up to 80 coins` : `<br>First clear: ${trial.prize.join(" / ")} coins for 1st / 2nd / 3rd`}${trial.tier > tier ? `<br>Generation ${trial.tier} + ${trial.tier === 2 ? 3 : 9} trial clears` : ""}`,
        ),
      );
      panel.append(el);
    }
  }
  function renderLineage() {
    const a = game.selected();
    panel.append(
      area("d3-heading", "<h1>Every champion leaves something</h1>"),
    );
    const herd = area("d3-herd");
    for (const member of st.herd)
      herd.append(
        button(
          `select-${member.id}`,
          `cut-${member.cut || member.coat}`,
          `${member.name} · G${member.generation || 1}${member.retired ? " · Parent" : ""}`,
          () => selectAlpaca(member.id),
          { className: member.id === a.id ? "selected" : "" },
        ),
      );
    panel.append(herd);
    appendFamilyPlan(contentUI());
    if (game.progression().trials)
      panelFooter.append(
        button("family-showcase", "club-cup", "Family Showcase", () =>
          goView("showcase"),
        ),
      );
    if (a.parents)
      panel.append(
        area(
          "d3-copy",
          `${escape(a.parentNames?.join(" + ") || "")} → ${escape(a.name)}<br>${(a.inheritance || []).map((g) => `${STAT_NAMES[g.stat]} affinity: +${g.stars * 8}% training`).join(" · ")}`,
        ),
      );
    if (!a.retired) {
      panel.append(
        area(
          "d3-copy",
          "Four career ribbons unlock parenthood. Your champion stays on the ranch.",
        ),
      );
      panel.append(
        button("lineage-career", "flag", "Continue this career", () => {
          game.target("career");
          goView("career");
        }),
      );
      return;
    }
    panel.append(
      area(
        "d3-copy",
        "Pass on " +
          Ko(a)
            .map((g) => `${STAT_NAMES[g.stat]} ${g.stars}★`)
            .join(" + "),
      ),
    );
    for (const mate of game.mates()) {
      const cost = K3(st, a, mate),
        genes = [...Ko(a), ...Ko(mate)]
          .map((g) => `${STAT_NAMES[g.stat]} ${g.stars}★`)
          .join(" · ");
      const el = button(
        `breed-${mate.id}`,
        `cut-${mate.cut || mate.coat}`,
        `${a.name} + ${mate.name} · ${cost ? `${cost} coins` : "Free"}`,
        () => {
          if (run(() => game.breed(mate.id)) !== false) showPresentation();
        },
        {
          intent: cost ? "purchase" : "action",
          disabled:
            st.coins < cost ||
            st.herd.filter((x) => !x.retired).length >=
              game.progression().activeStalls,
        },
      );
      el.append(
        area(
          "d3-small",
          `${genes}<br>Foal stats: ${V3(a, mate)
            .map(
              ([lo, hi], index) =>
                `${STAT_NAMES[index]} ${lo + D3_BALANCE.childBase - 55}–${hi + D3_BALANCE.childBase - 55}`,
            )
            .join(" / ")}`,
        ),
      );
      panel.append(el);
    }
  }
  function renderSettings() {
    panel.append(
      area(
        "d3-heading",
        "<h1>Your ranch, saved here</h1><p>Progress belongs to this browser and device.</p>",
      ),
    );
    if (game.recovered)
      panel.append(
        area(
          "d3-copy",
          "Recovered your previous complete backup. Some recent actions may need to be replayed.",
        ),
      );
    panel.append(
      button("export-save", "check", "Export backup", () => game.export()),
    );
    panel.append(
      button("export-events", "club-cup", "Export playtest log", () =>
        game.export("events"),
      ),
    );
    panel.append(
      button("retry-save", "check", "Save now", () => {
        game.save();
        render();
      }),
    );
    panel.append(
      button(
        "tutorial-replay",
        "hand",
        ctx.tutorial
          ? "Exit practice"
          : "Try the tutorial · separate practice ranch",
        () => {
          if (ctx.tutorial) return returnToRanch();
          game.save();
          try {
            localStorage.removeItem(`${SAVE_KEY}:test:tutorial`);
            localStorage.removeItem(`${SAVE_KEY}:test:tutorial:backup`);
          } catch {}
          const url = new URL(location.href);
          url.searchParams.set("tutorial", "1");
          url.searchParams.set("start", "1");
          location.assign(url);
        },
      ),
    );
    panel.append(
      button("back-title", "ui:nav-home", "Back to title", () =>
        ctx.go("title"),
      ),
    );
  }
  function returnToRanch() {
    const url = new URL(location.href);
    url.searchParams.delete("tutorial");
    url.searchParams.set("start", "1");
    location.assign(url);
  }
  function updateTimers() {
    if (!active) return;
    const training = st.training;
    const wool = document.getElementById("d3-quick-shear");
    if (wool) {
      const wait = game.woolWait();
      wool.disabled = wait > 0;
      wool.querySelector("span").textContent = wait
        ? `Wool in ${time(wait)}`
        : "Shear wool";
    }
    root.querySelectorAll("[data-training-bar]").forEach((el) => {
      el.style.width = `${training ? Math.min(100, ((game.now() - training.start) / training.ms) * 100) : 100}%`;
    });
    root.querySelectorAll("[data-training-time]").forEach((el) => {
      el.textContent = training
        ? time(training.start + training.ms - game.now())
        : "";
    });
    root.querySelectorAll("[data-plot]").forEach((el) => {
      const plot = ctx.fields.F.field1[Number(el.dataset.plot)];
      const ripe = ctx.fields.stageOf(plot) === 2;
      const image = el.querySelector("img"),
        src = asset(
          plot.level < 0
            ? "item-seeds"
            : ripe
              ? CROP_TYPES[plot.level].icon
              : "crop-sprout",
        );
      if (image && image.getAttribute("src") !== src) image.src = src;
      if (el.dataset.worldPlot != null) {
        el.disabled = plot.level >= 0 && !ripe;
        el.setAttribute(
          "aria-label",
          plot.level < 0
            ? plantInstruction()
            : ripe
              ? "Harvest these carrots"
              : "Carrots are growing",
        );
      }
      const label = el.querySelector(":scope > span");
      if (label)
        label.textContent =
          plot.level < 0
            ? "Plant"
            : ripe
              ? "Harvest"
              : time(CROP_TYPES[plot.level].grow * 1000 - plot.t * 1000);
      el.classList.toggle("ripe", ripe);
      if (
        view === "farm" &&
        !st.missions.harvest &&
        Number(el.dataset.plot) === 0 &&
        ripe &&
        !guidedRipe
      ) {
        guidedRipe = true;
        hint(el, "They're ready! Tap the carrots to harvest.");
      }
    });
    root.querySelectorAll("[data-crop-bar]").forEach((el) => {
      const p = ctx.fields.F.field1[Number(el.dataset.cropBar)];
      el.style.width = `${p.level < 0 ? 0 : Math.min(100, (p.t / CROP_TYPES[p.level].grow) * 100)}%`;
    });
  }
  function render() {
    if (!active || feedback.busy) return;
    const scroll = renderedView === view ? panel?.scrollTop || 0 : 0;
    if (d.introAtRanch && introHomeStep !== d.ftue) {
      introHomeStep = d.ftue;
      view = "home";
      panelOpen = false;
    } else if (!d.introAtRanch) introHomeStep = null;
    renderedView = view;
    foodBindings.splice(0).forEach((dispose) => dispose());
    cameraDispose?.();
    cameraDispose = null;
    guide.clear();
    anchors = [];
    anchorState = [];
    root.replaceChildren();
    root.dataset.mode = game.ftue
      ? "intro"
      : !panelOpen
        ? "world"
        : TOOL_VIEWS.includes(view)
          ? "tools"
          : "details";
    if (!game.ftue || d.ftue !== "meet") delete root.dataset.arrival;
    root.style.setProperty("--d3-tap", `${Math.max(96, 44 / ctx.k)}px`);
    if (view === "feed" && !st.carrots[feedPick]) {
      const available = st.carrots.findIndex((n) => n > 0);
      if (available >= 0) feedPick = available;
    }
    showActor();
    feedback.configure(
      game.ftue ? d.ftue === "feed" : view.startsWith("feed"),
      game.ftue ? 0 : feedPick,
    );
    document.body.classList.toggle("d3-ftue", game.ftue);
    if (game.blocked) {
      ({ content: panel, footer: panelFooter } = createJourneyPanel(
        root,
        closePanel,
        "Save recovery",
      ));
      panel.append(
        area(
          "d3-heading",
          "<h1>We kept your old save</h1><p>This save could not be read. Export it before choosing to start again.</p>",
        ),
      );
      renderSettings();
      return;
    }
    if (game.ftue) renderFtue();
    else {
      const surface = area("d3-camera-input");
      surface.tabIndex = 0;
      surface.setAttribute("role", "region");
      surface.setAttribute(
        "aria-label",
        "Farm camera. Drag to rotate. Pinch to zoom. Arrow keys rotate; plus and minus zoom.",
      );
      root.append(surface);
      cameraDispose = bindRanchCamera(
        surface,
        S,
        () => !panelOpen && !feedback.busy,
      );
      root.append(meters());
      const header = area(
        "d3-header",
        `${pic("ui:coin")}<b id="d3-wallet-number">${st.coins.toLocaleString("en-US")}</b><span>${game.progression().wins} ribbons · Generation ${game.progression().generations}</span>`,
      );
      root.append(header);
      const nav = area("d3-nav");
      for (const [id, icon, label, open] of [
        ["home", "ui:nav-home", "Ranch", true],
        ["career", "ui:nav-race", "Career", true],
        ["trials", "club-cup", "Trials", game.progression().trials],
        ["lineage", "ui:nav-breed", "Family", true],
        ["settings", "ui:clipboard", "Save", true],
      ]) {
        if (open)
          nav.append(
            button(`nav-${id}`, icon, label, () => goView(id), {
              className: view === id ? "selected" : "",
            }),
          );
      }
      if (!panelOpen) root.append(nav);
      if (ctx.tutorial)
        root.append(
          button("return-ranch", "arrow", "Exit practice", returnToRanch, {
            className: "d3-practice-exit",
          }),
        );
      worldActions();
      if (panelOpen) {
        if (TOOL_VIEWS.includes(view)) {
          ({ content: panel, footer: panelFooter } = createToolTray(
            root,
            view,
            closePanel,
          ));
          renderRanchTools(view, {
            ...contentUI(),
            feed,
            care,
            chooseCare,
            careTool,
            feedTarget,
            addDragFeed,
            farmPlots,
            petTarget,
            time,
            render,
            trainingProgress: () => trainingProgress(true),
          });
        } else {
          ({ content: panel, footer: panelFooter } = createJourneyPanel(
            root,
            closePanel,
            view,
          ));
          if (!renderContentPanel(view, contentUI()))
            (
              ({
                home: renderHome,
                plan: renderHome,
                train: renderTrain,
                feed: renderFeed,
                "sell-food": renderSellFood,
                care: renderCare,
                farm: renderFarm,
                career: renderCareer,
                trials: renderTrials,
                lineage: renderLineage,
                settings: renderSettings,
              })[view.replace(/-details$/, "")] || renderHome
            )();
          panel.scrollTop = scroll;
        }
      } else {
        panel = panelFooter = null;
        const goal = nextLearningGoal(
          st,
          careerStatus(game.selected()),
          game.progression(),
        );
        const reopen = button(
          "open-plan",
          "info",
          d.introPaused && d.ftue !== "done"
            ? "Continue introduction"
            : "Ranch details",
          () =>
            d.introPaused && d.ftue !== "done" ? followGoal() : goView("plan"),
        );
        reopen.classList.add("d3-open-plan");
        const returned = d.content.returned && !d.content.returned.seen;
        const reset = button(
          "reset-camera",
          "camera",
          "Farm view",
          () => stage.resetCamera(),
          { className: "d3-reset-camera" },
        );
        root.append(reopen, reset);
        if (returned)
          root.append(
            button(
              "return-summary",
              "info",
              "Welcome back",
              () => goView("plan"),
              { className: "d3-return-summary" },
            ),
          );
        if (!d.cameraHintSeen) {
          const tip = area(
            "d3-camera-tip",
            "Drag to look around · pinch to zoom",
          );
          root.append(tip);
          surface.addEventListener(
            "pointerdown",
            () => {
              tip.remove();
              d.cameraHintSeen = true;
              game.save();
            },
            { once: true },
          );
        }
      }
    }
    root.classList.toggle("d3-alpaca-moving", stage.moving);
    if (!game.ftue && !game.blocked) {
      if (!panelOpen || TOOL_VIEWS.includes(view)) {
        renderObjective({
          ...contentUI(),
          root,
          followGoal,
          compact: panelOpen,
        });
        renderHerdSwitcher({ ...contentUI(), root, select: selectAlpaca });
      }
      teachRanchContext({ view, st, root, guide, careTool });
      if (!panelOpen && d.introAtRanch && !d.introPaused && d.ftue !== "done") {
        const target = {
          feed: "#d3-quick-feed",
          pet: "#d3-quick-care",
          train: "#d3-train-menu",
          race: "#d3-nav-career",
        }[d.ftue];
        const el = target && root.querySelector(target);
        if (el) guide.show(el);
      }
    }
    if (game.error) root.append(area("d3-save-warning", escape(game.error)));
    updateTimers();
    updateAnchors();
  }
  game.onChange = render;
  return {
    journey: {
      tab: null,
      keepW: 4,
      enter(options = {}) {
        view = options.view || "home";
        panelOpen = view !== "home";
        if (options.closed != null) panelOpen = !options.closed;
        active = true;
        ctx.post.flash.a = 0;
        stage.enter((delta) => {
          actor = stage.actor;
          feedback.update(delta);
          updateAnchors();
        });
        render();
        timer = setInterval(updateTimers, 250);
        const resume = () => {
          if (!active || !d.pendingPresentation) return;
          if (xs()) {
            presentationTimer = setTimeout(resume, 100);
            return;
          }
          showPresentation();
        };
        presentationTimer = setTimeout(resume, 0);
      },
      leave() {
        active = false;
        clearInterval(timer);
        clearTimeout(presentationTimer);
        foodBindings.splice(0).forEach((dispose) => dispose());
        cameraDispose?.();
        cameraDispose = null;
        guide.clear();
        feedback.dispose();
        stage.leave();
      },
    },
  };
}
