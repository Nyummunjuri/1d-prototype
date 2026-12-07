import { MILESTONES } from "../data/content.js";
import { nextLearningGoal } from "../data/learning.js";
import { careerStatus } from "./career.js";

// Additive save data. Lessons observe successful actions; they never unlock systems.
export function ensureLearning(st) {
  const record = (value) =>
    value && typeof value === "object" && !Array.isArray(value);
  const existing = !!record(st.d3.learning);
  if (!existing) st.d3.learning = {};
  const l = (st.d3.learning ||= {});
  if (!record(l.lessons)) l.lessons = {};
  if (!existing) {
    const career = st.herd.reduce(
      (n, a) => Math.max(n, a.career?.next || 0),
      0,
    );
    if (career > 0) l.lessons.raceStart = true;
    if (career > 1 || Object.keys(st.d3.trials).length)
      l.lessons.racePlan = true;
    for (const event of st.d3.events || [])
      if (event.name === "cared") l.lessons[event.kind || "pet"] = true;
  }
  l.postHarvestFeed = l.postHarvestFeed === true;
  return l;
}
export function recordLearning(st, name, data) {
  const l = ensureLearning(st);
  const lesson = {
    fed: "feed",
    planted: "plant",
    harvested: "harvest",
    train_started: "train",
    shorn: "shear",
    alpaca_selected: "family",
    order_deliver: "orders",
    upgrade_bought: "upgrade",
    bred: "breed",
    retired: "retire",
  }[name];
  if (lesson) l.lessons[lesson] = true;
  if (name === "cared") l.lessons[data.kind || "pet"] = true;
  if (name === "fed" && st.missions.harvest > 0) l.postHarvestFeed = true;
  if (st.d3.content?.flags.prepared) l.lessons.trainPlan = true;
  if (
    name === "target_selected" &&
    data.id !== "career" &&
    data.id !== "showcase"
  )
    l.lessons.trials = true;
  if (name === "race_result") {
    if (l.lessons.raceStart) l.lessons.racePlan = true;
    l.lessons.raceStart = true;
  }
}
export function ranchObjective(game, st) {
  const l = ensureLearning(st),
    a = game.selected(),
    progress = game.progression();
  if (st.d3.ftue !== "done") {
    const next = {
      meet: [
        "Meet Clover",
        "Welcome your alpaca to the ranch.",
        "Begin introduction",
      ],
      feed: [
        "A first meal for Clover",
        "Tap the feeding trough.",
        "Visit the trough",
      ],
      pet: [
        "Make Clover feel at home",
        "Tap Clover, then rub the coat.",
        "Care for Clover",
      ],
      train: [
        "Try a lap together",
        "Tap the training ring to begin.",
        "Visit the training ring",
      ],
      race: [
        "Ready for your first race",
        "Open Career to meet the other runners.",
        "Choose a race",
      ],
    }[st.d3.ftue] || [
      "Your first race",
      "Choose your next activity from the ranch.",
      "Continue introduction",
    ];
    return {
      id: "intro",
      title: next[0],
      copy: next[1],
      progress: "Feed → care → train → race",
      reward: "",
      view: "intro",
      label: next[2],
    };
  }
  const done = game.milestones(),
    claimed = st.d3.content.claimed;
  const reward = MILESTONES.find((m) => done[m.id] && claimed[m.id] == null);
  if (reward)
    return {
      id: reward.id,
      title: reward.title,
      copy: "Completed! Your reward is ready.",
      progress: "1 / 1",
      reward: `${reward.reward} coins`,
      claim: reward.id,
      label: `Collect ${reward.reward} coins`,
      view: reward.view,
      complete: true,
    };
  if (!st.missions.harvest) {
    const planted = st.plots?.field1?.some((p) => p.level >= 0);
    if (!planted)
      return {
        id: "plant",
        title: `Grow ${a.name}'s next meal`,
        copy: "Plant free carrot seeds in one empty bed.",
        progress: "0 / 1 bed",
        reward: "Harvest milestone: 60 coins",
        view: "farm",
        label: "Plant carrots",
      };
    if (!l.lessons.brush && game.careRemaining("brush") > 0)
      return {
        id: "brush",
        title: "A little care while carrots grow",
        copy: `Pick up the brush and stroke ${a.name}'s coat.`,
        progress: "0 / 1 grooming",
        reward: "Bond + mood",
        view: "care",
        label: `Brush ${a.name}`,
      };
    return {
      id: "harvest",
      title: "Bring in your first harvest",
      copy: "Tap ripe carrots. You can train while they grow.",
      progress: "0 / 1 harvest",
      reward: "60 coins",
      view: "farm",
      label: "Check carrots",
    };
  }
  if (
    !l.postHarvestFeed &&
    (a.career?.next || 0) < 2 &&
    (a.energy < 1 || a.mood < 100)
  )
    return {
      id: "refuel",
      title: "A meal from your own farm",
      copy: "Feed one of the carrots you grew to your runner.",
      progress: "0 / 1 meal",
      reward: "Energy + mood",
      view: "feed",
      label: "Feed your runner",
    };
  if (!done.prepare && !claimed.prepare && (a.career?.next || 0) < 2) {
    if (game.preparation()?.needs.some((n) => n.have < n.want))
      return {
        id: "prepare",
        title: "Get ready for the next cup",
        copy: "Start a drill for a highlighted stat below the race target.",
        progress: "0 / 1 useful drill",
        reward: "80 coins",
        view: "train",
        label: "Choose a drill",
      };
  }
  const g = nextLearningGoal(st, careerStatus(a), progress);
  if (g.id === "order") g.view = "orders";
  if (g.id === "upgrade") g.view = "farm-details";
  return {
    ...g,
    progress:
      g.id === "career"
        ? `${a.career?.next || 0} / 4 ribbons`
        : "Next activity",
    reward:
      g.id === "order"
        ? "Coins shown on the order"
        : g.id === "shear"
          ? "Wool for orders"
          : g.id === "career"
            ? "Race prize + career progress"
            : "Progress your ranch",
    label: g.label,
  };
}
