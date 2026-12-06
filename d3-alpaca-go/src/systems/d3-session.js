import {
  D3_BALANCE,
  D3_BUILD,
  TRIALS,
  UPGRADES,
  bangkokDay,
  progression,
  spotlightTrial,
} from "../data/progression.js";
import { CROP_TYPES } from "../data/catalog.js";
import { TRAINING_DRILLS } from "../data/training.js";
import { es } from "../data/equipment.js";
import { COAT_CATALOG } from "../scenes/alpaca/model.js";
import { gameDate } from "../platform/clock.js";
import { feedCarrot } from "./feeding.js";
import { startTraining, trainingGains, completeTraining } from "./training.js";
import {
  Os,
  careerStatus,
  recordCareerResult,
  findRaceSeed,
} from "./career.js";
import { retireAlpaca, W3, Y3, Yv, Kv, K3, $3, Ko } from "./breeding-rank.js";
import { rollRacePlace } from "../race/odds.js";
import { racePreparation } from "./race-preparation.js";
import {
  ensureContent,
  refreshOrders,
  changeOrder,
  completedMilestones,
  claimMilestone,
  familyPlan,
  showcaseStatus,
  showcaseSpec,
  startShowcase,
  cancelShowcase,
  canEnterShowcase,
  settleShowcase,
} from "./ranch-content.js";
import { Gi } from "../race/simulation.js";
import { encodeSave, writeSave } from "../state/persistence.js";
import { GA as CARE_ACTIONS, HA, wM } from "../ui/screens/care.js";
import { ensureLearning, recordLearning } from "./ranch-learning.js";

export function createD3Session(ctx, storage, key, loadInfo = {}) {
  const st = ctx.st,
    d = st.d3;
  // Old saves beyond the first race have already learned the core. Their farm
  // remains intact and the next goal now teaches it without a forced sequence.
  if (["plant", "harvest", "choose"].includes(d.ftue)) d.ftue = "done";
  if (d.ftue === "race") d.introAtRanch = true;
  d.ordersDelivered ??= d.events.filter(
    (e) => e.name === "order_delivered",
  ).length;
  let error = loadInfo.error || "",
    blocked = !!loadInfo.blocked,
    onChange = () => {},
    suspended = false;
  const restoring = !!loadInfo.state && d.started !== false;
  if (!restoring) d.createdAt = d.lastSeen = gameDate().getTime();
  d.started = true;
  const now = () =>
    (d.lastNow = Math.max(d.lastNow || 0, gameDate().getTime()));
  const previousVisit = d.lastSeen;
  ensureLearning(st);
  ensureContent(st, now());
  if (loadInfo.state && now() - previousVisit >= 4 * 3600000)
    d.content.returned = {
      at: now(),
      awayMs: now() - previousVisit,
      seen: false,
    };
  d.build = D3_BUILD;
  const selected = () => st.herd.find((a) => a.id === d.selected) || st.herd[0];
  const notify = () => onChange();
  const event = (name, data = {}) => {
    d.sessions ||= [];
    if (name === "session_started")
      d.sessions.push({
        startedAt: now(),
        build: D3_BUILD,
        cohort: data.cohort,
        qualifiedAt: null,
      });
    else if (
      [
        "fed",
        "cared",
        "train_started",
        "race_entered",
        "bred",
        "retired",
        "harvested",
        "order_deliver",
        "showcase_started",
      ].includes(name) &&
      d.sessions.length
    )
      d.sessions.at(-1).qualifiedAt ??= now();
    d.events.push({ name, at: now(), ...data });
    if (d.events.length > 2500) d.events.splice(0, d.events.length - 2500);
  };
  const save = () => {
    if (blocked || suspended) return false;
    st.plots = ctx.fields.snapshot();
    d.lastSeen = now();
    try {
      writeSave(storage, encodeSave(st, COAT_CATALOG, d.lastSeen), key);
      error = "";
      return true;
    } catch {
      error =
        "Progress could not be saved. Free browser storage, then retry or export a backup.";
      return false;
    }
  };
  const commit = (name, change, data = {}) => {
    if (blocked) return false;
    const before = st.coins;
    const milestonesBefore = completedMilestones(st);
    const value = change();
    if (value === false) return false;
    event(name, data);
    recordLearning(st, name, data);
    save();
    notify();
    const milestonesAfter = completedMilestones(st);
    ctx.feedback?.transaction({
      name,
      ...data,
      before,
      after: st.coins,
      completed: Object.keys(milestonesAfter).filter(
        (id) => milestonesAfter[id] && !milestonesBefore[id],
      ),
    });
    return value ?? true;
  };
  const advance = (from, to) => {
    if (d.ftue !== from) return;
    event("ftue_step_completed", { step: from });
    d.ftue = to;
    if (["feed", "pet", "train"].includes(from)) d.introAtRanch = true;
    event("ftue_step_started", { step: to });
  };
  const reconcileIntro = () => {
    // A paused lesson must recognise real actions done during free play. Never
    // consume another item or require another day's care quota just to resume.
    if (d.ftue === "done") return;
    if (selected().career?.next > 0) {
      advance(d.ftue, "done");
      return;
    }
    if (st.missions.feed > 0) advance("feed", "pet");
    if (d.events.some((e) => e.name === "cared")) advance("pet", "train");
    if (st.missions.train > 0) advance("train", "race");
  };
  const sync = () => {
    const a = selected();
    st.career.who = a.id;
    st.career.energy = a.energy ?? 0.6;
    st.career.mood = a.mood ?? 75;
    return a;
  };
  const trainingInfo = (drillId) => {
    const a = selected(),
      drill = TRAINING_DRILLS.find((x) => x.id === drillId);
    if (!drill) return null;
    const affinity =
      a.inheritance?.find((x) => x.stat === drill.main)?.stars || 0;
    const mentor = st.herd.some((x) => x.retired) ? 0.1 : 0;
    const mood = HA(a),
      bond = wM(a);
    const boost =
      (1 + mentor + affinity * 0.08 + (d.upgrades.ring ? 0.1 : 0)) *
      (1 + mood) *
      (1 + bond);
    return {
      drill,
      boost,
      careBonuses: { mood, bond },
      gains: trainingGains(drill, boost),
      ms:
        d.ftue === "train"
          ? D3_BALANCE.introTrainingMs
          : (a.generation || 1) <= 2
            ? D3_BALANCE.earlyTrainingMs
            : D3_BALANCE.trainingMs,
    };
  };
  const trained = () => {
    const t = st.training;
    if (!t || now() < t.start + t.ms) return false;
    const a = st.herd.find((a) => a.id === t.who);
    if (!a) return false;
    completeTraining(st, a, t, t.gains, es(a.coat, a.st));
    if ((a.generation || 1) > 1 && a.inheritance?.length)
      d.content.flags.inheritedTraining = true;
    d.lastTraining = { who: a.id, gains: t.gains, at: now() };
    st.training = null;
    advance("train", "race");
    event("train_completed", { who: a.id, drill: t.item });
    save();
    notify();
    return true;
  };
  // A race interrupted before its result is freely retryable; a settled result is already paid.
  if (d.pendingRace) {
    event("race_interrupted", { id: d.pendingRace.id });
    d.pendingRace = null;
  }
  event("session_started", {
    build: D3_BUILD,
    restored: restoring,
    cohort: key.includes("test") ? "test" : "playtest",
  });
  if (!restoring) {
    event("first_play");
    event("ftue_step_started", { step: "meet" });
  }
  sync();
  trained();
  save();
  d.metrics ||= {
    foregroundMs: 0,
    recentInputMs: 0,
    raceWatchMs: 0,
    timerForegroundMs: 0,
  };
  let lastTick = performance.now();
  const heartbeat = setInterval(() => {
    const t = performance.now(),
      delta = t - lastTick;
    lastTick = t;
    if (suspended) return;
    if (!document.hidden && delta < 5000) {
      d.metrics.foregroundMs += delta;
      if (ctx.race.state === "run" || ctx.race.state === "finish")
        d.metrics.raceWatchMs += delta;
      else if (t - lastInput < 5000) d.metrics.recentInputMs += delta;
      else if (st.training) d.metrics.timerForegroundMs += delta;
    }
    trained();
    if (refreshOrders(st, now())) {
      save();
      notify();
    }
  }, 500);
  let lastInput = performance.now();
  document.addEventListener(
    "pointerdown",
    () => {
      lastInput = performance.now();
    },
    { passive: true },
  );
  document.addEventListener(
    "keydown",
    () => {
      lastInput = performance.now();
    },
    { passive: true },
  );
  const periodic = setInterval(save, 5000);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save();
  });
  window.addEventListener("pagehide", save);

  const api = {
    suspend() {
      if (suspended) return;
      save();
      suspended = true;
    },
    resume() {
      suspended = false;
      lastTick = lastInput = performance.now();
      trained();
    },
    now,
    save,
    selected,
    event,
    trained,
    trainingInfo,
    preparation: (a = selected(), spec = api.raceSpec(), style) =>
      racePreparation(a, spec, style, spec === Os[a.career?.next || 0]),
    orders: () => {
      refreshOrders(st, now());
      return d.content.orders.cards;
    },
    changeOrder: (id, action) =>
      commit(`order_${action}`, () => changeOrder(st, id, action, now()), {
        id,
      }),
    milestones: () => completedMilestones(st),
    claimMilestone: (id) =>
      commit("milestone_claimed", () => claimMilestone(st, id, now()), { id }),
    planFamily: (plan) =>
      commit(
        "family_plan_selected",
        () => familyPlan(st, selected().id, plan),
        { plan },
      ),
    showcaseStatus: () => showcaseStatus(st),
    startShowcase: () =>
      commit("showcase_started", () => startShowcase(st, now())),
    cancelShowcase: () =>
      commit("showcase_cancelled", () => cancelShowcase(st, now())),
    canEnterShowcase: (id = selected().id) => canEnterShowcase(st, id),
    acknowledgeReturn: () =>
      commit("return_plan_seen", () => {
        if (!d.content.returned || d.content.returned.seen) return false;
        d.content.returned.seen = true;
      }),
    progression: () => progression(st),
    get error() {
      return error;
    },
    get blocked() {
      return blocked;
    },
    get recovered() {
      return !!loadInfo.recovered;
    },
    get ftue() {
      return d.ftue !== "done" && !d.introPaused && !d.introAtRanch;
    },
    pauseIntro(paused = true) {
      return commit(paused ? "intro_paused" : "intro_resumed", () => {
        d.introPaused = paused;
        if (!paused) {
          reconcileIntro();
          d.introAtRanch = false;
        }
      });
    },
    careRemaining(kind = "pet") {
      const used = d.care[selected().id];
      const limit = CARE_ACTIONS.find((a) => a.id === kind)?.per || 0;
      // Older D3 saves only recorded Pet as count. Preserve that day's usage.
      const count =
        used?.day === bangkokDay(now())
          ? (used[kind] ?? (kind === "pet" ? used.count || 0 : 0))
          : 0;
      return Math.max(0, limit - count);
    },
    woolWait(id = selected().id) {
      const a = st.herd.find((a) => a.id === id);
      if (!a) return Infinity;
      return a.shornAt
        ? Math.max(
            0,
            a.shornAt +
              (a.retired ? D3_BALANCE.retiredWoolMs : D3_BALANCE.activeWoolMs) -
              now(),
          )
        : 0;
    },
    set onChange(fn) {
      onChange = fn;
    },
    select(id) {
      return commit("alpaca_selected", () => {
        if (!st.herd.some((a) => a.id === id)) return false;
        d.selected = id;
        sync();
      });
    },
    meet() {
      return commit("meet", () => {
        advance("meet", "feed");
        reconcileIntro();
      });
    },
    arrivalCheckpoint(elapsed) {
      if (d.ftue !== "meet" || !Number.isFinite(elapsed)) return;
      d.arrivalElapsed = Math.max(0, Math.min(9.2, elapsed));
      save();
    },
    feed(index = 0) {
      return commit(
        "fed",
        () => {
          const a = sync();
          if (
            !CROP_TYPES[index] ||
            st.carrots[index] < 1 ||
            (a.energy >= 1 && a.mood >= 100)
          )
            return false;
          feedCarrot(st, st.career, index, CROP_TYPES[index]);
          a.energy = st.career.energy;
          a.mood = st.career.mood;
          advance("feed", "pet");
          reconcileIntro();
        },
        { crop: index },
      );
    },
    care(kind = "pet") {
      return commit(
        "cared",
        () => {
          const option = CARE_ACTIONS.find((item) => item.id === kind);
          if (
            !option ||
            api.careRemaining(kind) <= 0 ||
            (option.carrot != null && st.carrots[option.carrot] < 1)
          )
            return false;
          const a = selected(),
            day = bangkokDay(now()),
            used = d.care[a.id];
          d.care[a.id] = {
            ...(used?.day === day ? used : {}),
            day,
            [kind]: option.per - api.careRemaining(kind) + 1,
          };
          if (option.carrot != null) st.carrots[option.carrot]--;
          a.bond = (a.bond || 0) + option.hearts;
          a.mood = Math.min(100, (a.mood ?? 75) + option.mood);
          sync();
          advance("pet", "train");
          reconcileIntro();
        },
        { kind },
      );
    },
    train(drillId) {
      return commit(
        "train_started",
        () => {
          const a = sync(),
            drill = TRAINING_DRILLS.find((x) => x.id === drillId);
          const allowed = api.drills();
          if (
            !drill ||
            !allowed.includes(drill) ||
            a.retired ||
            st.training ||
            a.energy < 0.2
          )
            return false;
          const plan = trainingInfo(drillId);
          if (
            d.ftue === "done" &&
            api
              .raceSpec()
              ?.need.some(
                ([stat, want]) =>
                  stat === drill.main && es(a.coat, a.st)[stat] < want,
              )
          )
            d.content.flags.prepared = true;
          startTraining(
            st,
            st.career,
            a.id,
            drill.id,
            plan.boost,
            now(),
            plan.ms,
            D3_BALANCE.trainingEnergy,
          );
          st.training.gains = plan.gains;
          a.energy = st.career.energy;
          advance("choose", "done");
        },
        { drill: drillId },
      );
    },
    drills() {
      const count = progression(st).drills;
      return count === 1
        ? [TRAINING_DRILLS[0]]
        : count === 2
          ? [TRAINING_DRILLS[0], TRAINING_DRILLS[2]]
          : TRAINING_DRILLS;
    },
    plant(index, level = d.crop) {
      return commit(
        "planted",
        () => {
          const p = ctx.fields.F.field1[index],
            crop = CROP_TYPES[level];
          if (
            // Free basic seeds remain an escape route if food runs out before
            // the first ribbon. Advanced crops still follow career unlocks.
            (!progression(st).farm && level !== 0) ||
            index >= progression(st).beds ||
            !crop ||
            level > Math.min(3, progression(st).wins) ||
            !p ||
            p.level >= 0 ||
            st.coins < D3_BALANCE.seedCosts[level]
          )
            return false;
          if (!ctx.fields.plant(p, level)) return false;
          st.coins -= D3_BALANCE.seedCosts[level];
          advance("plant", "harvest");
        },
        { plot: index, crop: level },
      );
    },
    harvest(index) {
      return commit(
        "harvested",
        () => {
          const p = ctx.fields.F.field1[index];
          if (
            !p ||
            p.level < 0 ||
            index >= progression(st).beds ||
            st.carrots.reduce((n, v) => n + v, 0) + CROP_TYPES[p.level].yield >
              st.cap
          )
            return false;
          const level = ctx.fields.pull(p);
          if (level == null) return false;
          st.carrots[level] += CROP_TYPES[level].yield;
          st.missions.harvest++;
          advance("harvest", "choose");
        },
        { plot: index },
      );
    },
    sellCarrot(index) {
      return commit("carrot_sold", () => {
        if (
          !Number.isInteger(index) ||
          index < 0 ||
          index > 3 ||
          st.carrots[index] < 1
        )
          return false;
        st.carrots[index]--;
        st.coins += 5;
      });
    },
    shear(id = selected().id) {
      return commit("shorn", () => {
        const a = st.herd.find((a) => a.id === id);
        if (!a || !progression(st).wool || api.woolWait(id) > 0) return false;
        st.wool[a.wool] = (st.wool[a.wool] || 0) + D3_BALANCE.woolYield;
        a.shornAt = now();
        st.missions.shear++;
      });
    },
    order(color) {
      return commit(
        "order_delivered",
        () => {
          if (
            !progression(st).wool ||
            (st.wool[color] || 0) < D3_BALANCE.orderWool
          )
            return false;
          st.wool[color] -= D3_BALANCE.orderWool;
          st.coins += D3_BALANCE.orderCoins;
          d.ordersDelivered++;
          d.lastOrder = {
            color,
            count: D3_BALANCE.orderWool,
            coins: D3_BALANCE.orderCoins,
            at: now(),
          };
        },
        { color },
      );
    },
    upgrade(id) {
      return commit(
        "upgrade_bought",
        () => {
          const item = UPGRADES.find((x) => x.id === id);
          if (
            !item ||
            !progression(st).upgrades ||
            d.upgrades[id] ||
            st.coins < item.cost
          )
            return false;
          st.coins -= item.cost;
          d.upgrades[id] = true;
          if (id === "beds") st.built.field2 = true;
          st.ranchLvl++;
          if (id === "pantry") st.cap = 80;
        },
        { id },
      );
    },
    target(id) {
      return commit(
        "target_selected",
        () => {
          if (
            id !== "career" &&
            !(id === "showcase" && showcaseSpec(st)) &&
            !TRIALS.some(
              (t) =>
                progression(st).trials &&
                t.id === id &&
                t.tier <= progression(st).trialTier,
            )
          )
            return false;
          d.target = id;
        },
        { id },
      );
    },
    raceSpec() {
      const a = selected();
      if (d.target === "showcase") return showcaseSpec(st);
      return d.target === "career"
        ? Os[a.career?.next || 0]
        : TRIALS.find((t) => t.id === d.target);
    },
    cancelRace() {
      if (!d.pendingRace) return false;
      return commit("race_cancelled", () => {
        d.pendingRace = null;
        if (d.ftue !== "done") d.introAtRanch = true;
      });
    },
    prepareRace(profile) {
      const a = selected(),
        spec = api.raceSpec(),
        career = d.target === "career",
        series = d.target === "showcase";
      if (
        !spec ||
        a.retired ||
        st.training ||
        d.pendingRace ||
        (series && !canEnterShowcase(st, a.id)) ||
        (!career &&
          (!progression(st).trials || spec.tier > progression(st).trialTier))
      )
        return null;
      profile.distance = spec.m;
      const pending = {
        id: ++d.sequence,
        who: a.id,
        target: d.target,
        cup: a.career.next,
        startedAt: now(),
        series: series ? d.content.showcase.run.id : null,
        round: series ? d.content.showcase.run.results.length : null,
      };
      d.pendingRace = pending;
      event("race_entered", { ...pending });
      save();
      return {
        d3: true,
        title: spec.title || spec.name,
        ground: spec.ground,
        m: spec.m,
        style: spec.style,
        career,
        once: true,
        pay: (place) => spec.prize[place - 1] || 0,
        win: (style) => ({
          pct: Math.round(racePreparation(a, spec, style, career).top3),
          label: "Top 3",
        }),
        fix: (style) => {
          const preparation = racePreparation(a, spec, style, career);
          const place = rollRacePlace(preparation);
          const seed = (Math.random() * 1e9) | 0;
          let result = findRaceSeed(profile, style, place, seed);
          // D3-only broad search when the legacy narrow form search cannot
          // match the rolled outcome. Demo keeps its exact original behavior.
          if (!result)
            result = findRaceSeed(profile, style, place, seed, {
              step: 0.15,
              iterations: 40,
            });
          pending.preparation = preparation;
          pending.resolved = result
            ? { rolled: place, simulated: result.place }
            : { rolled: place, fallback: true };
          if (!result)
            event("race_seed_unresolved", { race: pending.id, place });
          profile.formK = result?.formK || 1;
          Gi(profile);
          return result?.seed ?? null;
        },
        note: (place) => ({
          img: "./img/feature/club-cup.webp",
          small:
            place == null
              ? "Prepare the two highlighted stats"
              : place <= 3
                ? "Your preparation paid off"
                : "Change your preparation and try again",
          big: spec.detail || spec.name,
          got: place != null && place <= 3,
        }),
        settle(place) {
          if (
            d.pendingRace?.id !== pending.id ||
            !Number.isInteger(place) ||
            place < 1 ||
            place > 10
          )
            return 0;
          let reward = spec.prize[place - 1] || 0;
          commit(
            "race_result",
            () => {
              if (series) {
                reward = settleShowcase(st, pending, place, now());
                if (reward === false) return false;
              } else if (career)
                recordCareerResult(a, pending.cup, place, now());
              else if (place <= 3) {
                if (d.trials[pending.target]) reward = Math.min(reward, 80);
                d.trials[pending.target] = {
                  place: Math.min(place, d.trials[pending.target]?.place || 10),
                  at: now(),
                  who: a.id,
                };
                const day = bangkokDay(pending.startedAt);
                if (
                  pending.target === spotlightTrial(pending.startedAt).id &&
                  !d.daily[day]
                ) {
                  reward += 150;
                  d.daily[day] = true;
                }
              }
              st.coins += reward;
              d.lastResult = {
                ...pending,
                place,
                reward,
                needs:
                  pending.preparation?.needs ||
                  spec.need.map(([stat, want]) => ({
                    stat,
                    have: es(a.coat, a.st)[stat],
                    want,
                  })),
                at: now(),
              };
              d.pendingRace = null;
              if (career && pending.cup === 0 && place <= 3)
                advance("race", "done");
            },
            { race: pending.id, place },
          );
          return reward;
        },
      };
    },
    retire() {
      return commit("retired", () => {
        const a = selected();
        if (
          d.pendingPresentation ||
          (d.content.showcase.run &&
            d.content.showcase.run.finishedAt == null) ||
          a.retired ||
          careerStatus(a).state !== "done" ||
          st.training
        )
          return false;
        const result = retireAlpaca(st, a, now());
        st.lastRetired = {
          id: a.id,
          before: result.before,
          gained: result.gained,
        };
        d.pendingPresentation = { kind: "retire", who: a.id };
        d.target = "career";
      });
    },
    finishPresentation() {
      if (!d.pendingPresentation) return false;
      return commit("presentation_finished", () => {
        d.pendingPresentation = null;
      });
    },
    mates(a = selected()) {
      const visitors = [
        ...Yv,
        {
          ...Yv[0],
          id: "stud-poppy",
          name: "Poppy",
          sex: "f",
          coat: 5,
          wool: "cream",
        },
        {
          ...Yv[1],
          id: "stud-misty",
          name: "Misty",
          sex: "f",
          coat: 8,
          wool: "lilac",
        },
      ];
      return [...st.herd.filter((x) => x.retired), ...visitors].filter(
        (x) => x.sex !== a.sex && !Kv(a, x),
      );
    },
    breed(mateId) {
      return commit(
        "bred",
        () => {
          const a = selected(),
            b = api.mates(a).find((x) => x.id === mateId);
          if (
            d.pendingPresentation ||
            !a.retired ||
            !b ||
            st.herd.filter((x) => !x.retired).length >=
              progression(st).activeStalls
          )
            return false;
          const cost = K3(st, a, b);
          if (st.coins < cost) return false;
          const source = Math.random() < 0.5 ? a : b;
          const mutation = Math.random() * 100 < $3(st, a, b);
          const cut = mutation
            ? [8, 10, 11, 12][st.breeds % 4]
            : source.cut || source.coat;
          const id = Math.max(12, ...Object.keys(COAT_CATALOG).map(Number)) + 1;
          COAT_CATALOG[id] = JSON.parse(
            JSON.stringify(COAT_CATALOG[mutation ? cut : source.coat]),
          );
          const genes = [0, 1, 2, 3, 4]
            .map((stat) => ({
              stat,
              stars: [...Ko(a), ...Ko(b)]
                .filter((x) => x.stat === stat)
                .reduce((n, x) => n + x.stars, 0),
            }))
            .filter((x) => x.stars);
          const baby = {
            id: `foal-${++st.breeds}`,
            name: ["Willow", "Juniper", "Hazel", "Pip", "Fern", "Sunny"][
              (st.breeds - 1) % 6
            ],
            sex: Math.random() < 0.5 ? "f" : "m",
            coat: id,
            cut,
            wool: source.wool || "cream",
            stars: 1,
            st: W3(a, b).map((n) => n + D3_BALANCE.childBase - 55),
            skills: [...new Set(Y3(a, b).map(([skill]) => skill))],
            parents: [a.id, b.id],
            parentNames: [a.name, b.name],
            inheritance: genes,
            generation: (a.generation || 1) + 1,
            foal: true,
            mut: mutation,
            energy: 0.8,
            mood: 80,
            moodT: now(),
            bond: 0,
            bornAt: now(),
            career: { next: 0, opens: 0, results: [], continuous: true },
          };
          st.coins -= cost;
          st.herd.push(baby);
          const parentPlan = d.content.familyPlans[a.id];
          if (parentPlan) d.content.familyPlans[baby.id] = parentPlan;
          // Snapshot the parents and actual coat donor. Replaying a reveal must
          // never reroll inheritance, mutate the paid child or charge again.
          const parent = (p) => ({
            id: p.id,
            name: p.name,
            coat: p.coat,
            cut: p.cut ?? p.coat,
            skills: [...p.skills],
          });
          d.pendingPresentation = {
            kind: "born",
            who: baby.id,
            parents: [parent(a), parent(b)],
            source: source.id,
          };
          st.missions.breed++;
          d.selected = baby.id;
          d.target = "career";
          sync();
          event("generation_started", {
            generation: baby.generation,
            who: baby.id,
          });
        },
        { mate: mateId },
      );
    },
    export(kind = "save") {
      const raw =
        kind === "events"
          ? JSON.stringify(
              {
                build: D3_BUILD,
                playerId: d.playerId,
                firstPlayAt: d.createdAt,
                sessions: d.sessions,
                metrics: d.metrics,
                events: d.events,
              },
              null,
              2,
            )
          : blocked
            ? loadInfo.raw
            : encodeSave(st, COAT_CATALOG, now());
      const url = URL.createObjectURL(
        new Blob([raw || ""], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `alpaca-go-${kind}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    reset() {
      storage.removeItem(key);
      storage.removeItem(`${key}:backup`);
      location.reload();
    },
    stop() {
      clearInterval(heartbeat);
      clearInterval(periodic);
    },
  };
  return api;
}
