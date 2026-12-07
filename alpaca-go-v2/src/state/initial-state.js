// state/initial-state — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { ir } from "../data/catalog.js";
function createInitialState() {
  return {
    coins: 306470,
    gems: 280,
    ranchLvl: 3,
    wool: {
      lilac: 12,
      cream: 30,
      cocoa: 8,
    },
    carrots: [24, 9, 2, 0],
    cap: 200,
    built: {},
    herd: [
      ir("starry", "Starry", 4, [248, 196, 172, 140, 160], {
        sex: "f",
        skills: ["snow"],
        wool: "lilac",
        rating: "A",
        stars: 3,
        apt: {
          Snow: "B",
          Grass: "A",
          Mud: "B",
          Sprint: "A",
          Mile: "B",
          Medium: "C",
        },
      }),
      ir("maple", "Maple", 7, [212, 240, 198, 170, 130], {
        sex: "m",
        skills: ["push"],
        wool: "cocoa",
        rating: "S",
        stars: 3,
        apt: {
          Snow: "C",
          Grass: "A",
          Mud: "A",
          Sprint: "B",
          Mile: "A",
          Medium: "B",
        },
      }),
      ir("snowball", "Snowball", 1, [190, 215, 150, 188, 230], {
        sex: "m",
        skills: ["breath"],
        wool: "cream",
        rating: "A",
        stars: 2,
        apt: {
          Snow: "A",
          Grass: "B",
          Mud: "C",
          Sprint: "C",
          Mile: "A",
          Medium: "A",
        },
      }),
      ir("bubbles", "Bubbles", 5, [205, 180, 160, 150, 175], {
        sex: "f",
        wool: "cream",
        stars: 2,
        skills: ["sun"],
      }),
      ir("lemon", "Lemon", 6, [225, 160, 170, 140, 150], {
        sex: "m",
        wool: "cream",
        stars: 2,
        skills: ["gate"],
      }),
      ir("sky", "Sky", 8, [180, 205, 150, 165, 200], {
        sex: "f",
        wool: "lilac",
        stars: 1,
        mut: !0,
        parents: ["cocoa", "snowball"],
      }),
      ir("mint", "Mint", 10, [170, 190, 150, 170, 210], {
        sex: "m",
        wool: "lilac",
        stars: 1,
      }),
      ir("pebble", "Pebble", 11, [190, 170, 200, 195, 140], {
        sex: "m",
        wool: "cream",
        stars: 1,
        skills: ["corner"],
      }),
      ir("toffee", "Toffee", 12, [195, 175, 185, 150, 160], {
        sex: "f",
        wool: "cocoa",
        stars: 1,
      }),
      ir("cocoa", "Cocoa", 3, [200, 190, 170, 160, 170], {
        sex: "f",
        wool: "cocoa",
        stars: 2,
      }),
      ir("smokey", "Smokey", 9, [185, 165, 210, 200, 150], {
        sex: "m",
        wool: "cocoa",
        stars: 1,
      }),
      ir("butter", "Butterscotch", 2, [210, 170, 175, 165, 150], {
        sex: "f",
        wool: "cream",
        stars: 1,
        mut: !0,
        parents: ["lemon", "toffee"],
      }),
    ],
    career: {
      who: "starry",
      turns: 21,
      energy: 0.72,
      mood: 70,
      sp: 126,
      year: "Yearling Year",
      month: "Early May",
      goal: "Snow 1200m Finish Top 3",
      lvl: [3, 2, 1, 1, 2],
      done: 0,
      raced: !1,
    },
    breeds: 0,
    missions: {
      shear: 0,
      harvest: 0,
      feed: 0,
      train: 0,
      breed: 0,
    },
    claimed: {},
    plots: null,
  };
}
export { createInitialState };
export function initialize() {}
