import { ranchObjective } from "../systems/ranch-learning.js";

export const RANCH_SYMBOLS = {
  info: "ⓘ",
  camera: "↺",
  task: "✓",
  previous: "‹",
  next: "›",
};
export function renderObjective(ui) {
  const {
    game,
    st,
    root,
    area,
    button,
    escape,
    goView,
    followGoal,
    run,
    compact,
  } = ui;
  const goal = ranchObjective(game, st);
  if (!goal) return;
  const card = area(
    `d3-objective${compact ? " compact" : ""}${goal.complete ? " complete" : ""}`,
  );
  card.dataset.objective = goal.id;
  card.append(
    area("d3-objective-label", goal.complete ? "Task complete!" : "Ranch task"),
  );
  const artName = goal.complete
    ? "ui/coin"
    : {
        farm: "feature/carrot-1",
        care: "feature/care-brush",
        train: "feature/train-speed",
        feed: "feature/carrot-1",
        career: "ui/nav-race",
        lineage: "ui/nav-breed",
        orders: "ui/clipboard",
        "farm-details": "feature/item-seeds",
        shear: "feature/scissors-open",
      }[goal.view] || "ui/clipboard";
  const art = document.createElement("img");
  art.className = "d3-objective-art";
  art.src = `./img/${artName}.webp`;
  art.alt = "";
  card.append(art);
  card.append(
    area(
      "d3-objective-title",
      `${goal.complete ? "✓ " : ""}${escape(goal.title)}`,
    ),
  );
  if (!compact) card.append(area("d3-objective-copy", escape(goal.copy)));
  card.append(
    area(
      "d3-objective-progress",
      `<span>${escape(goal.progress)}</span><b>${escape(goal.reward)}</b>`,
    ),
  );
  const open = () =>
    goal.claim
      ? run(() => game.claimMilestone(goal.claim))
      : goal.id === "brush"
        ? ui.chooseCare("brush")
        : ["shear", "intro"].includes(goal.view)
          ? followGoal()
          : goView(goal.view);
  card.append(
    button("next-goal", goal.complete ? "ui:coin" : "arrow", goal.label, open, {
      intent: goal.claim ? "claim" : "action",
    }),
  );
  root.append(card);
}
export function renderHerdSwitcher(ui) {
  const { st, game, root, area, button, select, escape } = ui;
  if (st.herd.length < 2) return;
  const selected = game.selected(),
    index = st.herd.indexOf(selected);
  const row = area("d3-herd-switcher");
  const change = (step) =>
    select(st.herd[(index + step + st.herd.length) % st.herd.length].id);
  row.append(
    button("previous-alpaca", "previous", "Previous alpaca", () => change(-1), {
      silent: true,
    }),
  );
  const portrait = button(
    "selected-alpaca",
    `cut-${selected.cut || selected.coat}`,
    selected.name,
    () => ui.goView("lineage"),
  );
  portrait.querySelector("span").innerHTML =
    `${escape(selected.name)}<small>${index + 1} / ${st.herd.length} · ${selected.retired ? "Parent" : `${Math.round(selected.energy * 100)}% energy`}${st.training?.who === selected.id ? " · Training" : ""}</small>`;
  row.append(
    portrait,
    button("next-alpaca", "next", "Next alpaca", () => change(1), {
      silent: true,
    }),
  );
  root.append(row);
}
export function teachRanchContext({ view, st, root, guide, careTool }) {
  const learned = st.d3.learning.lessons;
  const definitions = {
    feed: ["feed", "#d3-feed-0", "Drag food to your alpaca, or tap to feed."],
    care: [
      careTool,
      "#d3-animal",
      careTool === "brush"
        ? "Stroke the coat with your brush."
        : "Rub your alpaca to raise Bond.",
      "rub",
    ],
    train: [
      "trainPlan",
      ".d3-tool-items .d3-recommended-drill:not(:disabled), .d3-tool-items button:not(:disabled)",
      "The highlighted drill helps your next cup. Choose one.",
    ],
    career: [
      "raceStart",
      "#d3-enter",
      "Check the highlighted stats, then enter the race.",
    ],
    trials: [
      "trials",
      "[id^='d3-trial-']:not(:disabled)",
      "Choose one course. Your race target stays saved.",
    ],
    lineage: [
      "family",
      ".d3-herd button:not(.selected)",
      "Choose a runner. Food and care go to the selected alpaca.",
    ],
    orders: [
      "orders",
      "[id^='d3-accept-order-']:not(:disabled)",
      "Accept an order, collect its wool, then deliver for coins.",
    ],
  };
  if (view === "lineage" && uiRetired(st))
    definitions.lineage = [
      "breed",
      "[id^='d3-breed-']:not(:disabled)",
      "Choose a partner. Compare the affinities your foal can inherit.",
    ];
  if (view === "farm-details")
    definitions[view] = [
      "upgrade",
      "[id^='d3-upgrade-']:not(:disabled)",
      "Choose one improvement. Its cost and benefit are shown on the button.",
    ];
  if (view === "career" && root.querySelector("#d3-retire"))
    definitions.career = [
      "retire",
      "#d3-retire",
      "Four ribbons earned. Retire your champion to become a parent and mentor.",
    ];
  const entry = definitions[view];
  if (!entry || learned[entry[0]]) return;
  const target =
    view === "train"
      ? root.querySelector(".d3-recommended-drill:not(:disabled)") ||
        root.querySelector(entry[1])
      : root.querySelector(entry[1]);
  if (target)
    guide.show(
      view === "train" ? target.querySelector("img") || target : target,
      {
        text: entry[2],
        gesture: entry[3] || "tap",
      },
    );
}
const uiRetired = (st) => st.herd.find((a) => a.id === st.d3.selected)?.retired;
