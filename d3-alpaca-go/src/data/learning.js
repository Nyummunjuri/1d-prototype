// Teaching is a layer over progression, never a second unlock system.
import { TRIALS } from "./progression.js";
export const INTRO_STEPS = ["meet", "feed", "pet", "train", "race"];

export function nextLearningGoal(state, career, progress) {
  const a = state.herd.find((a) => a.id === state.d3.selected) || state.herd[0];
  const goal = (id, title, copy, view, label) => ({
    id,
    title,
    copy,
    view,
    label,
  });
  if (state.d3.ftue !== "done")
    return goal(
      "intro",
      "Your first race",
      "Pick up the short introduction where you left off.",
      "intro",
      "Continue introduction",
    );
  const series = state.d3.content?.showcase.run;
  if (series && series.finishedAt == null)
    return goal(
      "showcase",
      "Your family's next race",
      `Round ${series.results.length + 1} of 3 is waiting. Choose a runner and prepare together.`,
      "showcase",
      "Continue the Showcase",
    );
  const target = TRIALS.find((t) => t.id === state.d3.target);
  if (target && !a.retired)
    return goal(
      "target",
      target.title,
      "Your chosen Trial is saved. Compare the highlighted stats and prepare your runner.",
      "career",
      "Review my chosen race",
    );
  if (a.retired)
    return goal(
      "family",
      "What will your champion pass on?",
      "Compare a partner's sparks. Your champion stays here after the baby arrives.",
      "lineage",
      "Choose a partner",
    );
  if (career.state === "done")
    return goal(
      "retire",
      "Celebrate your champion",
      "Four ribbons earned. See the career and the sparks your alpaca can pass on.",
      "career",
      "See career results",
    );
  if ((a.generation || 1) > 1 && !a.career?.next)
    return goal(
      "inheritance",
      "A new runner, your next plan",
      "Inherited affinities and your retired partner boost training. Pick a target for this foal.",
      "train",
      "Prepare your foal",
    );
  if (progress.farm && !state.missions.harvest)
    return goal(
      "grow",
      "Grow food for your next run",
      "Tap an empty bed, then the ripe carrots. Basic seeds are free; feeding restores energy.",
      "farm",
      "Visit the carrot patch",
    );
  if (progress.wool && !state.missions.shear)
    return goal(
      "shear",
      "Try the shearing shed",
      "Rub until the hearts fill, then drag the scissors. Finish the fleece to collect wool.",
      "shear",
      "Visit the shearing shed",
    );
  if (progress.wool && !state.d3.ordersDelivered)
    return goal(
      "order",
      "Rosa needs your wool",
      "Your first fleece can fill an order. Deliver wool to earn coins for the ranch.",
      "farm",
      "See Rosa's orders",
    );
  if (progress.upgrades && !Object.values(state.d3.upgrades).some(Boolean))
    return goal(
      "upgrade",
      "Choose what your ranch needs",
      "More beds, a bigger pantry, or training equipment: save for what helps your plan.",
      "farm",
      "Compare upgrades",
    );
  if (progress.trials && progress.clears < 3)
    return goal(
      "trials",
      "Try a different kind of race",
      "Choose a Trial with a different pair of stats. Three distinct clears and Generation 2 open the next tier.",
      "trials",
      "Choose a Trial",
    );
  if (
    progress.generations >= 3 &&
    progress.clears >= 9 &&
    !state.d3.content?.showcase.completedAt
  )
    return goal(
      "showcase-ready",
      "Bring your family to the Showcase",
      "Prepare two active runners for three courses. You can finish the series across several visits.",
      "showcase",
      "Meet the Showcase",
    );
  return goal(
    "career",
    "A different race, a different plan",
    "Check the two highlighted stats. Train what is missing, then try the race. You can explore other activities too.",
    "career",
    "Review the next race",
  );
}
