// Experiment content: milestones guide play; they never re-lock existing systems.
export const CONTENT_VERSION = 1;
export const MILESTONES = [
  {
    id: "harvest",
    title: "Food for the next run",
    copy: "Harvest your own carrots.",
    reward: 60,
    view: "farm",
  },
  {
    id: "prepare",
    title: "Train with a purpose",
    copy: "Train a highlighted stat that is below your race target.",
    reward: 80,
    view: "train",
  },
  {
    id: "upgrade",
    title: "A ranch that helps you",
    copy: "Choose your first ranch upgrade.",
    reward: 80,
    view: "farm",
  },
  {
    id: "variety",
    title: "A different race plan",
    copy: "Place in the Top 3 in two different Trial groups.",
    reward: 100,
    view: "trials",
  },
  {
    id: "inheritance",
    title: "A head start from home",
    copy: "Finish training a foal with inherited affinities.",
    reward: 120,
    view: "lineage",
  },
  {
    id: "showcase",
    title: "A family of champions",
    copy: "Complete the Family Showcase with two active runners.",
    reward: 200,
    view: "showcase",
  },
];
export const TRIAL_BRIEFS = {
  sprint:
    "Build Speed and Power. Front and Pace avoid the style penalty; Late does not.",
  distance:
    "Prepare Stamina and Guts for the longer run. Any running style avoids a penalty here.",
  snow: "This snowy course asks for Speed and Power, like Sprint. Front and Pace avoid the style penalty.",
  mud: "Build Power and Guts. Any running style avoids a penalty here.",
  finish:
    "Prepare Stamina and Speed. Late and Pace avoid the style penalty; Front does not.",
  corners:
    "Give Wit a purpose: train Wit and Power. Any running style avoids a penalty here.",
};
export const FAMILY_PLANS = [
  { id: "sprint", title: "A fast starter", stats: [0, 2], target: "sprint-1" },
  {
    id: "distance",
    title: "A distance runner",
    stats: [1, 3],
    target: "distance-1",
  },
];
export const SHOWCASE = {
  rounds: ["sprint-2", "distance-2", "mud-2"],
  points: [5, 3, 2],
  pass: 7,
  firstReward: 500,
};
