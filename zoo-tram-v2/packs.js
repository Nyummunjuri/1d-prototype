// Layered IAP / shop cards (Asset Studio "packs"). Shared by the game and
// tools/export-for-studio.mjs. Ids and sizes must not change once Studio art exists.
export const PACKS = [
  {
    id: "iap_starter",
    w: 1200,
    h: 800,
    current: "assets/iap/starter-pack.webp",
    use: "Shop · Welcome pack hero card",
    brief: "A proud lion wearing a golden crown beside an open treasure chest spilling coins and blue gems.",
  },
  {
    id: "iap_food_boxes",
    w: 1200,
    h: 800,
    current: "assets/iap/food-boxes.webp",
    use: "Shop · 5 food boxes offer",
    brief: "A little chef rat in a white hat proudly presenting a stack of five wrapped food supply boxes.",
  },
  {
    id: "iap_remove_ads",
    w: 1200,
    h: 800,
    current: "assets/iap/remove-ads.webp",
    use: "Shop · Remove Ads offer",
    brief: "A giraffe lounging happily on the zoo tram with a golden VIP ticket, no screens or ads around.",
  },
  {
    id: "iap_candy",
    w: 1200,
    h: 800,
    current: null, // no picture in the game yet: the export draws a placeholder
    use: "Events · School trip ×2 lollipop pack",
    brief: "Happy animal schoolkids in yellow caps holding giant swirly lollipops, more lollipops floating around.",
  },
  ...[
    ["gems30", "Three cut blue diamonds."],
    ["gems50", "A small neat heap of cut blue diamonds."],
    ["gems110", "A wooden crate filled with cut blue diamonds."],
    ["gems260", "An open golden treasure chest heaped with cut blue diamonds."],
    ["gems550", "An open giant purple treasure chest overflowing with cut blue diamonds spilling out front."],
  ].map(([id, brief]) => ({
    id: "iap_" + id,
    w: 512,
    h: 512,
    current: `assets/iap/${id}.webp`,
    use: "Shop · Gem pack " + id.slice(4),
    brief,
  })),
].map((p) => ({ layers: ["bg", "char", "items", "fx"], ...p }));

export const packById = (id) => PACKS.find((p) => p.id === id);
