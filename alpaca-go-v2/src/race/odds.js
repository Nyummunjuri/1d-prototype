// race/odds — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { bs, es } from "../data/equipment.js";
import { Fs, initCatalog } from "../data/catalog.js";
var QT, I_, MD, wD, t3, ac, initRaceOdds;
function calculateRaceOdds(i, t, e, n, s = !1) {
  let r = es(i.coat, i.st),
    o = Fs(i.mood ?? 70)[0],
    a = I_(e, n),
    l = t.every(([u, d]) => r[u] >= d);
  if (s && l) {
    let u = t.reduce((d, [f, p]) => d + r[f] - p, 0);
    return {
      met: l,
      sure: !0,
      top3: 100,
      first: Math.min(
        90,
        MD[o] + Math.min(25, Math.floor(u / 3)) - (a ? 10 : 0),
      ),
    };
  }
  let c = t.map(([u, d]) => Math.min(1.15, r[u] / d)).sort((u, d) => u - d),
    h = 0.65 * c[0] + 0.35 * c[1] + wD[o] - (a ? 0.03 : 0);
  return {
    met: l,
    F: h,
    top3: t3(25 + (h - 0.8) * 250, 3, 90),
    first: t3(5 + (h - 0.8) * 150, 1, 40),
  };
}
function rollRacePlace(i, t = Math.random) {
  let e = t() * 100;
  return e < i.first
    ? 1
    : e < i.top3
      ? e < i.first + (i.top3 - i.first) / 2
        ? 2
        : 3
      : 4 + Math.floor(t() * ((i.F ?? 1) > 0.9 ? 3 : 6));
}
export {
  calculateRaceOdds,
  rollRacePlace,
  QT,
  I_,
  MD,
  wD,
  t3,
  ac,
  initRaceOdds,
};
export function initialize() {
  initRaceOdds = oe(() => {
    bs();
    initCatalog();
    ((QT = {
      Front: 0,
      Pace: 1,
      Late: 2,
      End: 2,
    }),
      (I_ = (i, t) => !!t && !!i && Math.abs(QT[i] - QT[t]) === 2),
      (MD = {
        GREAT: 55,
        GOOD: 40,
        OK: 30,
        BAD: 15,
      }),
      (wD = {
        GREAT: 0.03,
        GOOD: 0,
        OK: -0.02,
        BAD: -0.05,
      }),
      (t3 = (i, t, e) => Math.max(t, Math.min(e, i))));
    ac = (i) => Math.round(i);
  });
}
