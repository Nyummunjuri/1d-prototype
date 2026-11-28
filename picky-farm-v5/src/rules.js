/** ชนิดดิน กติกาพืช ทิศทางและคณิตศาสตร์
 * Extracted from baseline/index.html:595-608.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.rules, {
    SOIL: { enumerable: true, get: () => SOIL },
    PL: { enumerable: true, get: () => PL },
    NAME: { enumerable: true, get: () => NAME },
    N: { enumerable: true, get: () => N },
    E: { enumerable: true, get: () => E },
    S_: { enumerable: true, get: () => S_ },
    W: { enumerable: true, get: () => W },
    DIRS: { enumerable: true, get: () => DIRS },
    OPP: { enumerable: true, get: () => OPP },
    rot: { enumerable: true, get: () => rot },
    clamp: { enumerable: true, get: () => clamp },
    easeBack: { enumerable: true, get: () => easeBack },
  });
  // ---- rules ----
  const SOIL = {
    l: {
      top: "#7d4f31",
      side: "#56341f",
      groove: "#5f3a26",
      speck: "#93623f",
      name: "loam",
    },
    s: {
      top: "#e6c07c",
      side: "#b48b4b",
      groove: "#c69e5e",
      speck: "#f3d69f",
      name: "sand",
    },
    c: {
      top: "#c96a4b",
      side: "#8e432c",
      groove: "#9f4f36",
      speck: "#da8466",
      name: "clay",
    },
  };
  for (const S of Object.values(SOIL)) {
    const h = (x) => [1, 3, 5].map((k) => parseInt(x.substr(k, 2), 16)),
      a = h(S.groove),
      b = h(S.top);
    S.fade =
      "#" +
      a
        .map((v, k) =>
          Math.round(v + (b[k] - v) * 0.22)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
  }
  const PL = {
    carrot: {
      soil: "s",
      size: 1,
      rule: "water",
    },
    lettuce: {
      soil: "l",
      size: 1,
      rule: "water",
    },
    tomato: {
      soil: "c",
      size: 1,
      rule: "water",
    },
    marigold: {
      soil: "l",
      size: 1,
      rule: "water",
      buddy: "tomato",
    },
    barrel: {
      soil: "any",
      size: 1,
      rule: "dry",
    },
    potato: {
      soil: "s",
      size: 1,
      rule: "spread",
    },
    cucumber: {
      soil: "l",
      size: 2,
      rule: "anchor",
    },
    radish: {
      soil: "s",
      size: 1,
      rule: "water",
    },
    chamomile: {
      soil: "l",
      size: 1,
      rule: "water",
    },
    sage: {
      soil: "c",
      size: 1,
      rule: "water",
    },
    corn: {
      soil: "s",
      size: 1,
      rule: "water",
    },
    eggplant: {
      soil: "c",
      size: 1,
      rule: "water",
    },
    cauliflower: {
      soil: "l",
      size: 1,
      rule: "water",
    },
    sunflower: {
      soil: "s",
      size: 1,
      rule: "water",
    },
    blueberry: {
      soil: "c",
      size: 1,
      rule: "water",
    },
    watermelon: {
      soil: "l",
      size: 1,
      rule: "water",
    },
  };
  const NAME = {
    carrot: "Carrot",
    lettuce: "Lettuce",
    tomato: "Tomato",
    marigold: "Marigold",
    barrel: "Cactus",
    potato: "Potato",
    cucumber: "Cucumber",
    radish: "Beetroot",
    chamomile: "Chamomile",
    sage: "Sage",
    corn: "Corn",
    eggplant: "Eggplant",
    cauliflower: "Cauliflower",
    sunflower: "Sunflower",
    blueberry: "Blueberry",
    watermelon: "Watermelon",
  };
  const N = 1,
    E = 2,
    S_ = 4,
    W = 8,
    DIRS = [
      [0, -1, N],
      [1, 0, E],
      [0, 1, S_],
      [-1, 0, W],
    ],
    OPP = {
      1: 4,
      2: 8,
      4: 1,
      8: 2,
    };
  const rot = (m) => ((m << 1) | (m >> 3)) & 15;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    easeBack = (t) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2;
  // ================= ART: every visual piece, its code drawing, and file overrides =================
  // Each piece draws inside its own w×h box (origin top-left). One board tile = 100 box units.
  // Drop assets/<id>.svg|png, assets/<id>_<frame>.svg|png or assets/<id>__<part>.svg|png to replace a piece.
}
