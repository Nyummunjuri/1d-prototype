import { CROP_TYPES, STAT_NAMES } from "../../data/catalog.js";
import { TRAINING_DRILLS } from "../../data/training.js";
import {
  D3_BALANCE,
  FTUE_STEPS,
  TRIALS,
  UPGRADES,
  spotlightTrial,
} from "../../data/progression.js";
import { es, Ns } from "../../data/equipment.js";
import { careerStatus, jp, Os } from "../../systems/career.js";
import { K3, Ko, V3 } from "../../systems/breeding-rank.js";
import { dt } from "../../audio/engine.js";
import { xs } from "../../app/navigation.js";

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const asset = (name) =>
  name.startsWith("ui:")
    ? `./img/ui/${name.slice(3)}.webp`
    : `./img/feature/${name}.webp`;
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
    actorId = null,
    panel,
    idle,
    hintTimer,
    timer,
    raceTimer,
    raceOverlay;
  let petCount = 0,
    resetArmed = false,
    lastHintStep = null;
  const button = (id, icon, label, fn, options = {}) => {
    const el = document.createElement("button");
    el.id = `d3-${id}`;
    el.className = `d3-button ${options.className || ""}`;
    el.setAttribute("aria-label", label);
    el.disabled = !!options.disabled;
    el.innerHTML =
      icon === "flag" ? flag : icon === "arrow" ? arrow : pic(icon);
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
    view = next;
    render();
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
    const a = game.selected();
    S.ownedCoats = new Set(st.herd.map((member) => member.coat));
    if (actorId === a.id) return;
    S.clearCast();
    actor = S.put(a.coat, -1.14, 1.66, 0.55, { scale: a.foal ? 0.82 : 1.14 });
    actorId = a.id;
    actor.set({ speed: 0, walk: 0, joy: 0, sad: 0 });
  }
  function hint(target, drag = false) {
    clearTimeout(idle);
    clearTimeout(hintTimer);
    if (!target) return;
    idle = setTimeout(() => target.classList.add("d3-pulse"), 4000);
    hintTimer = setTimeout(() => {
      if (!active || !target.isConnected) return;
      const hand = area(`d3-hand ${drag ? "drag" : ""}`, pic("hand"));
      target.append(hand);
      if (lastHintStep !== d.ftue) {
        game.event("hint_shown", { step: d.ftue });
        lastHintStep = d.ftue;
      }
    }, 8000);
  }
  const dots = () =>
    area(
      "d3-dots",
      FTUE_STEPS.slice(0, -1)
        .map(
          (step, index) =>
            `<i class="${index <= FTUE_STEPS.indexOf(d.ftue) ? "on" : ""}"></i>`,
        )
        .join(""),
    );
  function animalButton(fn) {
    const el = button("animal", "heart", "Touch your alpaca", fn, {
      silent: true,
      className: "d3-animal",
    });
    el.replaceChildren();
    root.append(el);
    return el;
  }
  function startRace() {
    if (xs()) return;
    const profile = jp(game.selected()),
      spec = game.prepareRace(profile);
    if (!spec) return;
    ctx.race.stand(profile);
    Ns(spec);
    const silent = game.ftue;
    ctx.afterRace = () => {
      ctx.afterRace = null;
      Ns(null);
      stopRaceOverlay();
      return "journey";
    };
    ctx.go("race");
    if (silent) startRaceOverlay();
  }
  function stopRaceOverlay() {
    clearInterval(raceTimer);
    raceOverlay?.remove();
    raceOverlay = null;
    document.body.classList.remove("d3-race-silent");
  }
  function startRaceOverlay() {
    stopRaceOverlay();
    document.body.classList.add("d3-race-silent");
    raceOverlay = area("d3-race-controls");
    document.getElementById("ui").append(raceOverlay);
    let previous = "";
    raceTimer = setInterval(() => {
      const state = ctx.race.state;
      if (state === previous) return;
      previous = state;
      raceOverlay.replaceChildren();
      if (state === "prep")
        raceOverlay.append(
          button("race-start", "flag", "Start race", () => ctx.race.toGate(), {
            silent: true,
          }),
        );
      if (state === "run")
        raceOverlay.append(
          button(
            "race-fast",
            "arrow",
            "Finish watching the race",
            () => {
              game.event("race_skipped");
              ctx.race.skip();
            },
            { silent: true },
          ),
        );
      if (state === "result") {
        raceOverlay.innerHTML = pic("club-cup");
        raceOverlay.append(
          button(
            "race-back",
            "check",
            "Return to the ranch",
            () => ctx.race.leave(),
            { silent: true },
          ),
        );
      }
    }, 150);
  }
  function addDragFeed(el) {
    let dragging = false;
    el.onclick = (event) => {
      if (event.detail === 0) run(() => game.feed(0));
    };
    el.onpointerdown = (event) => {
      dragging = true;
      el.setPointerCapture(event.pointerId);
      el.classList.add("dragging");
    };
    el.onpointermove = (event) => {
      if (!dragging) return;
      const rect = root.getBoundingClientRect();
      el.style.position = "fixed";
      el.style.left = `${(event.clientX - rect.left) / ctx.k - 60}px`;
      el.style.top = `${(event.clientY - rect.top) / ctx.k - 60}px`;
    };
    const reset = () => {
      dragging = false;
      el.style.cssText = "";
      el.classList.remove("dragging");
    };
    el.onpointercancel = reset;
    el.onpointerup = (event) => {
      if (!dragging) return;
      const rect = document.getElementById("d3-animal").getBoundingClientRect();
      const hit =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      reset();
      if (hit) run(() => game.feed(0));
      else {
        game.event("action_failed", { step: "feed", reason: "target" });
        el.classList.add("d3-pulse");
      }
    };
  }
  function trainingProgress(silent) {
    const t = st.training;
    panel.append(
      area(
        "d3-training",
        `${pic(`train-${t.item}`)}${silent ? "" : `<h2>${escape(st.herd.find((a) => a.id === t.who)?.name)} is training</h2><p>Keep growing food or explore the next race.</p>`}<div class="d3-progress"><i data-training-bar></i></div>${silent ? "" : "<p data-training-time></p>"}`,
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
    root.append(dots(), meters());
    const stage = d.ftue;
    panel = area("d3-panel d3-silent");
    root.append(panel);
    if (stage === "meet") {
      root.append(area("d3-memory", `${pic("cut-7")}${pic("club-cup")}`));
      const el = animalButton(() => run(() => game.meet()));
      hint(el);
    } else if (stage === "feed") {
      animalButton(() => {});
      root.append(area("d3-thought", pic("carrot-1")));
      const el = button(
        "feed",
        "carrot-1",
        "Drag the carrot to your alpaca",
        () => {},
        { silent: true },
      );
      panel.append(el);
      addDragFeed(el);
      hint(el, true);
    } else if (stage === "pet") {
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
      const rub = () => {
        petCount++;
        actor?.set({ joy: 0.6 });
        if (petCount >= 3) {
          petCount = 0;
          run(() => game.care());
        } else
          root
            .querySelectorAll(".d3-hearts span")
            .forEach((el, i) => el.classList.toggle("lit", i < petCount));
      };
      const el = animalButton(rub);
      let held = false,
        last = 0;
      el.onpointerdown = (e) => {
        held = true;
        el.setPointerCapture(e.pointerId);
      };
      el.onpointermove = (e) => {
        if (held && e.timeStamp - last > 250) {
          last = e.timeStamp;
          rub();
        }
      };
      el.onpointerup = el.onpointercancel = () => {
        held = false;
      };
      hint(el);
    } else if (stage === "train") {
      if (st.training) trainingProgress(true);
      else {
        const el = button(
          "train-speed",
          "train-speed",
          "Train speed",
          () => run(() => game.train("speed")),
          { silent: true },
        );
        panel.append(el);
        hint(el);
      }
    } else if (stage === "race") {
      panel.append(
        area(
          "d3-ready-stats",
          `${pic("stat-speed")}${pic("check")}${pic("stat-stamina")}${pic("check")}`,
        ),
      );
      const el = button("enter", "flag", "Enter your first race", startRace, {
        silent: true,
      });
      panel.append(el);
      hint(el);
    } else if (stage === "plant" || stage === "harvest") {
      const plot = ctx.fields.F.field1[0],
        ripe = ctx.fields.stageOf(plot) === 2;
      const el = button(
        "plot-0",
        plot.level < 0 ? "item-seeds" : ripe ? "carrot-1" : "crop-sprout",
        plot.level < 0 ? "Plant" : "Harvest",
        () =>
          run(() => (stage === "plant" ? game.plant(0, 0) : game.harvest(0))),
        { silent: true, className: "d3-soil" },
      );
      el.dataset.plot = 0;
      panel.append(el);
      panel.append(area("d3-progress", '<i data-crop-bar="0"></i>'));
      hint(el);
    } else if (stage === "choose") {
      for (const drill of game.drills())
        panel.append(
          button(
            `train-${drill.id}`,
            `train-${drill.id}`,
            `Train ${drill.id}`,
            () => run(() => game.train(drill.id)),
            { silent: true },
          ),
        );
      // The second choice is unprompted. An idle hint is logged if help is needed.
      hint(panel.querySelector("button"));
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
          `Last race: ${d.lastResult.place <= 3 ? "Ribbon earned" : "Try a new plan"} · ${d.lastResult.reward} coins`,
        ),
      );
  }
  function renderTrain() {
    panel.append(
      area(
        "d3-heading",
        "<h1>One goal. Your plan.</h1><p>Pick the two stats your next race needs.</p>",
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
        STAT_NAMES[drill.main],
        () => run(() => game.train(drill.id)),
        { disabled: game.selected().retired || game.selected().energy < 0.2 },
      );
      const plan = game.trainingInfo(drill.id);
      el.append(
        area(
          "d3-small",
          `+${plan.gains[drill.main]} ${STAT_NAMES[drill.main]} / +${plan.gains[drill.side]} ${STAT_NAMES[drill.side]}<br>20 energy · 1:48`,
        ),
      );
      row.append(el);
    }
    panel.append(row);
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
    panel.append(
      area(
        "d3-heading",
        "<h1>Food for the next run</h1><p>Energy powers training. Basic carrots always grow for free.</p>",
      ),
    );
    for (const [index, crop] of CROP_TYPES.entries()) {
      const row = area("d3-food-row");
      row.append(
        button(
          `feed-${index}`,
          crop.icon,
          `${crop.name} · ${st.carrots[index]}`,
          () => run(() => game.feed(index)),
          { disabled: !st.carrots[index] },
        ),
      );
      row.append(area("d3-small", `${escape(crop.hint)}`));
      row.append(
        button(
          `sell-${index}`,
          "ui:coin",
          "Sell 1 · 5 coins",
          () => run(() => game.sellCarrot(index)),
          { disabled: !st.carrots[index] },
        ),
      );
      panel.append(row);
    }
    panel.append(
      button("grow-food", "item-seeds", "Grow more food", () => goView("farm")),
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
    CROP_TYPES.forEach((crop, index) => {
      if (index > Math.min(3, game.progression().wins)) return;
      choices.append(
        button(
          `crop-${index}`,
          crop.icon,
          `${crop.name} · ${D3_BALANCE.seedCosts[index]} coins`,
          () => {
            d.crop = index;
            game.save();
            render();
          },
          { className: index === d.crop ? "selected" : "" },
        ),
      );
    });
    panel.append(choices);
    const plots = area("d3-plots");
    ctx.fields.F.field1
      .slice(0, game.progression().beds)
      .forEach((plot, index) => {
        const el = button(
          `plot-${index}`,
          plot.level < 0
            ? "item-seeds"
            : ctx.fields.stageOf(plot) === 2
              ? CROP_TYPES[plot.level].icon
              : "crop-sprout",
          plot.level < 0
            ? "Plant"
            : ctx.fields.stageOf(plot) === 2
              ? "Harvest"
              : "Growing",
          () =>
            run(() =>
              plot.level < 0 ? game.plant(index) : game.harvest(index),
            ),
          { className: "d3-soil" },
        );
        el.dataset.plot = index;
        el.append(area("d3-progress", `<i data-crop-bar="${index}"></i>`));
        plots.append(el);
      });
    panel.append(plots);
    panel.append(
      button("use-food", "carrot-1", "Feed or sell food", () => goView("feed")),
    );
    if (game.progression().wool) {
      panel.append(
        area("d3-copy", "Wool orders · Your own wool always has a buyer."),
      );
      const orders = area("d3-row");
      for (const color of Object.keys(st.wool))
        orders.append(
          button(
            `order-${color}`,
            "ui:coin",
            `${color}: ${st.wool[color]} · Sell 3 for 180`,
            () => run(() => game.order(color)),
            { disabled: st.wool[color] < 3 },
          ),
        );
      panel.append(orders);
    }
    if (game.progression().upgrades)
      for (const item of UPGRADES) {
        const el = button(
          `upgrade-${item.id}`,
          item.icon,
          d.upgrades[item.id]
            ? `${item.name} ✓`
            : `${item.name} · ${item.cost}`,
          () => run(() => game.upgrade(item.id)),
          { disabled: d.upgrades[item.id] || st.coins < item.cost },
        );
        el.append(area("d3-small", item.detail));
        panel.append(el);
      }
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
          `${escape(spec.title)}<br>${escape(spec.detail)} · ${spec.ground} ${spec.m}m`,
        ),
      );
    if (d.target === "career" && status.state === "done") {
      panel.append(
        area(
          "d3-copy",
          "Four ribbons. A place in the family.<br>Retiring keeps this alpaca on the ranch and unlocks their inheritance.",
        ),
      );
      panel.append(
        button("retire", "breed-heart", "Become a parent", () =>
          run(() => game.retire()),
        ),
      );
    } else {
      panel.append(statRows(spec?.need));
      panel.append(
        button(
          "enter",
          "flag",
          st.training ? "Finish training first" : "Enter race",
          startRace,
          { disabled: !!st.training },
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
          `Last preparation: ${d.lastResult.needs.map((x) => `${STAT_NAMES[x.stat]} ${x.have}/${x.want}`).join(" · ")}. Mood and running style also affect the outcome.`,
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
    const tier = game.progression().trialTier,
      spotlight = spotlightTrial(game.now());
    panel.append(
      area(
        "d3-copy",
        `Today's spotlight: ${spotlight.title}. First Top 3 today adds 150 coins. (Bangkok day)`,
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
          `${trial.detail}<br>${trial.need.map(([stat, value]) => `${STAT_NAMES[stat]} ${value}`).join(" / ")}${trial.tier > tier ? `<br>Generation ${trial.tier} + ${trial.tier === 2 ? 3 : 9} trial clears` : ""}`,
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
          () => run(() => game.select(member.id)),
          { className: member.id === a.id ? "selected" : "" },
        ),
      );
    panel.append(herd);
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
        () => run(() => game.breed(mate.id)),
        {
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
              ([lo, hi]) =>
                `${lo + D3_BALANCE.childBase - 55}–${hi + D3_BALANCE.childBase - 55}`,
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
        "reset",
        "padlock",
        resetArmed ? "Erase this ranch and start again" : "Start a new ranch…",
        () => {
          if (resetArmed) game.reset();
          else {
            resetArmed = true;
            render();
          }
        },
      ),
    );
    if (resetArmed)
      panel.append(
        button("cancel-reset", "arrow", "Keep my ranch", () => {
          resetArmed = false;
          render();
        }),
      );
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
        : "Collect wool";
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
      if (image.getAttribute("src") !== src) image.src = src;
      const label = el.querySelector(":scope > span");
      if (label)
        label.textContent =
          plot.level < 0
            ? "Plant"
            : ripe
              ? "Harvest"
              : time(CROP_TYPES[plot.level].grow * 1000 - plot.t * 1000);
      el.classList.toggle("ripe", ripe);
    });
    root.querySelectorAll("[data-crop-bar]").forEach((el) => {
      const p = ctx.fields.F.field1[Number(el.dataset.cropBar)];
      el.style.width = `${p.level < 0 ? 0 : Math.min(100, (p.t / CROP_TYPES[p.level].grow) * 100)}%`;
    });
  }
  function render() {
    if (!active) return;
    clearTimeout(idle);
    clearTimeout(hintTimer);
    root.replaceChildren();
    showActor();
    document.body.classList.toggle("d3-ftue", game.ftue);
    if (game.blocked) {
      panel = area("d3-panel");
      root.append(panel);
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
      root.append(meters());
      const header = area(
        "d3-header",
        `${pic("ui:coin")}<b>${st.coins.toLocaleString("en-US")}</b><span>${game.progression().wins} ribbons · Generation ${game.progression().generations}</span>`,
      );
      root.append(header);
      const nav = area("d3-nav");
      for (const [id, icon, label, open] of [
        ["home", "ui:nav-home", "Ranch", true],
        ["farm", "item-seeds", "Farm", game.progression().farm],
        ["career", "flag", "Career", true],
        ["trials", "club-cup", "Trials", game.progression().trials],
        ["lineage", "breed-heart", "Family", true],
        ["settings", "padlock", "Save", true],
      ]) {
        if (open)
          nav.append(
            button(`nav-${id}`, icon, label, () => goView(id), {
              className: view === id ? "selected" : "",
            }),
          );
      }
      root.append(nav);
      const quick = area("d3-quick d3-row");
      quick.append(
        button("quick-feed", "carrot-1", "Feed", () => goView("feed")),
        button(
          "quick-care",
          "hand",
          game.careRemaining() ? "Care" : "Care complete today",
          () => run(() => game.care()),
          { disabled: !game.careRemaining() },
        ),
      );
      if (game.progression().wool)
        quick.append(
          button("quick-shear", "scissors-open", "Collect wool", () =>
            run(() => game.shear()),
          ),
        );
      root.append(quick);
      panel = area("d3-panel");
      root.append(panel);
      (
        ({
          home: renderHome,
          train: renderTrain,
          feed: renderFeed,
          farm: renderFarm,
          career: renderCareer,
          trials: renderTrials,
          lineage: renderLineage,
          settings: renderSettings,
        })[view] || renderHome
      )();
    }
    if (game.error) root.append(area("d3-save-warning", escape(game.error)));
    updateTimers();
  }
  game.onChange = render;
  return {
    journey: {
      tab: null,
      keepW: 4,
      enter() {
        active = true;
        actorId = null;
        ctx.post.flash.a = 0;
        S.settle(
          {
            x: 0.25,
            y: 0.58,
            z: 1.45,
            d: 5.1,
            pitch: 12,
            yaw: 28,
            fov: 27,
            near: 0.3,
          },
          1.04,
          600,
        );
        render();
        timer = setInterval(updateTimers, 250);
      },
      leave() {
        active = false;
        clearInterval(timer);
        clearTimeout(idle);
        clearTimeout(hintTimer);
      },
    },
  };
}
