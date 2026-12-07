// data/equipment — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
var cu, vD, co, xD, wv, KT, Sv, C_, es, yD, jT, L_, nr, Ev, Ns, bs;
function ZT() {
  let i = nr();
  if (!co.includes(i) || wv.has(i)) return null;
  (wv.add(i), (L_ = null));
  for (let t of KT) t();
  return cu[i.prize];
}
export { ZT, cu, vD, co, xD, wv, KT, Sv, C_, es, yD, jT, L_, nr, Ev, Ns, bs };
export function initialize() {
  bs = oe(() => {
    cu = {
      chick: {
        name: "Nap Chick",
        wear: "On head",
        stat: "Wit",
        plus: 8,
      },
      fruit: {
        name: "Fruit Tower",
        wear: "On head",
        stat: "Stamina",
        plus: 8,
      },
      dino: {
        name: "Dino Hood",
        wear: "Face",
        stat: "Power",
        plus: 12,
      },
      cloud: {
        name: "Rain Cloud",
        wear: "Above head",
        stat: "Stamina",
        plus: 6,
      },
      bow: {
        name: "Giant Bow",
        wear: "On head",
        stat: "Guts",
        plus: 8,
      },
      wizard: {
        name: "Wizard Hat",
        wear: "On head",
        stat: "Wit",
        plus: 15,
      },
      angel: {
        name: "Angel Set",
        wear: "Above head",
        stat: "Guts",
        plus: 10,
      },
      devil: {
        name: "Devil Set",
        wear: "On head",
        stat: "Power",
        plus: 10,
      },
      pirate: {
        name: "Pirate Hat",
        wear: "On head",
        stat: "Guts",
        plus: 6,
      },
      mushroom: {
        name: "Mushroom",
        wear: "On head",
        stat: "Stamina",
        plus: 10,
      },
      crown: {
        name: "Carrot Crown",
        wear: "On head",
        stat: "Speed",
        plus: 20,
      },
      shades: {
        name: "Star Shades",
        wear: "Face",
        stat: "Speed",
        plus: 8,
      },
    };
    for (let [i, t] of Object.entries(cu)) t.id = i;
    ((vD = ["Speed", "Stamina", "Power", "Guts", "Wit"]),
      (co = [
        {
          title: "Snow Peak Cup G3",
          prize: "dino",
        },
        {
          title: "Meadow Mile G3",
          prize: "wizard",
        },
        {
          title: "Mud Run OP",
          prize: "crown",
        },
      ]),
      (xD = {
        1: "mushroom",
        2: "shades",
        3: "chick",
        5: "bow",
        6: "angel",
        7: "pirate",
        8: "cloud",
        9: "devil",
        10: "fruit",
      }),
      (wv = new Set()),
      (KT = new Set()),
      (Sv = (i) => cu[xD[i]] || null),
      (C_ = (i) => {
        let t = Sv(i);
        return vD.map((e) => (t && t.stat === e ? t.plus : 0));
      }),
      (es = (i, t) => {
        let e = C_(i);
        return t.map((n, s) => n + e[s]);
      }),
      (yD = [1500, 2e3, 3e3]),
      (jT = (i) => yD[co.indexOf(i)]),
      (L_ = null),
      (nr = () => L_ || co.find((i) => !wv.has(i)) || co[co.length - 1]),
      (Ev = () => {
        let i = nr();
        return wv.has(i) ? null : cu[i.prize];
      }),
      (Ns = (i) => {
        L_ = i;
        for (let t of KT) t();
      }));
  });
}
