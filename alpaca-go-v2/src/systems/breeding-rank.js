import { scoutAction } from "./scout-goals.js";
import { ACTIVE_WOOL_MS, gradeFor } from "../data/balance-v2.js";
// systems/breeding-rank — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { gameDate, initClock } from "../platform/clock.js";
var D3,
  Xv,
  Z_,
  bc,
  oU,
  aU,
  lU,
  U3,
  Wp,
  O3,
  _c,
  $p,
  cU,
  B3,
  hU,
  bu,
  J_,
  Ko,
  N3,
  qv,
  uU,
  Q_,
  z3,
  Ya,
  F3,
  dU,
  Us,
  _u,
  H3,
  fU,
  tM,
  Yv,
  pU,
  mU,
  j_,
  G3,
  V3,
  W3,
  $3,
  q3,
  X3,
  Y3,
  gU,
  yu,
  Kv,
  K3,
  Xp,
  jv,
  Mc,
  initBreedingAndRank;
export function foalContributions(mother, father) { return bu.map((_,i) => [pU/2 + mU*N3(mother,i), pU/2 + mU*N3(father,i)]); }
function retireAlpaca(i, t, e = D3()) {
  if (t.retired) return qv(i, t);
  let n = _c(i);
  return (
    (t.retired = !0), scoutAction(i, "retires"),
    (t.retiredAt = e),
    (t.sparks = J_(t.st)),
    (t.grade = gradeFor(t)),
    {
      ...qv(i, t),
      before: n,
      gained: Wp(t),
    }
  );
}
function eM(i, t) {
  let e = Xp(i),
    n = !i.breeds,
    s = Xv[Z_],
    r = `${t.name} is through to the ${s}, the last cup.`;
  if (e)
    return {
      pair: e,
      text: `${r} ${e[0].name} x ${e[1].name} can make your next foal, free. It can start the day ${t.name} retires.`,
    };
  let o = Mc(i, t);
  if (!o) return null;
  let a = n
    ? "Your first foal is free."
    : o.stud
      ? `${o.name} from my Stud Board costs ${o.price.toLocaleString("en-US")}.`
      : "It is free.";
  return {
    pair: [t, o],
    text: `${r} When ${t.name} retires, ${t.name} x ${o.name} can make your next foal. ${a}`,
  };
}
export {
  retireAlpaca,
  eM,
  D3,
  Xv,
  Z_,
  bc,
  oU,
  aU,
  lU,
  U3,
  Wp,
  O3,
  _c,
  $p,
  cU,
  B3,
  hU,
  bu,
  J_,
  Ko,
  N3,
  qv,
  uU,
  Q_,
  z3,
  Ya,
  F3,
  dU,
  Us,
  _u,
  H3,
  fU,
  tM,
  Yv,
  pU,
  mU,
  j_,
  G3,
  V3,
  W3,
  $3,
  q3,
  X3,
  Y3,
  gU,
  yu,
  Kv,
  K3,
  Xp,
  jv,
  Mc,
  initBreedingAndRank,
};
export function initialize() {
  initBreedingAndRank = oe(() => {
    initClock();
    ((D3 = () => gameDate().getTime()),
      (Xv = ["Debut", "Snow Peak Cup", "Meadow Mile", "Mud Run"]),
      (Z_ = Xv.length - 1),
      (bc = [
        ["G", 0, null],
        ["F", 50, "Daily quests"],
        ["E", 100, "Headline Cup"],
        ["E2", 600, "Monthly Championship"],
        ["E3", 900, "Club"],
        ["D", 1500, "Stall 3 building"],
        ["C", 2500, "Big Stable"],
        ["B", 4e3, null],
        ["A", 6e3, "G2 cups"],
        ["S", 9e3, "G1 cups"],
      ]),
      (oU = 100),
      (aU = (i, t) =>
        t >= 1 && t <= 3 ? (i === 0 ? 50 : 60 + (t === 1 ? 40 : 0)) : 0),
      (lU = (i) => i?.career?.results || []),
      (U3 = (i) => {
        let t = new Map();
        for (let e of lU(i))
          (!t.has(e.cup) || e.place < t.get(e.cup).place) && t.set(e.cup, e);
        return [...t.values()].sort((e, n) => e.cup - n.cup);
      }),
      (Wp = (i) =>
        U3(i).reduce((t, e) => t + aU(e.cup, e.place), 0) +
        (i?.retired && i.career ? oU : 0)),
      (O3 = (i) => i.herd.reduce((t, e) => t + Wp(e), 0) + (i.rankBonus || 0)),
      (_c = (i) => {
        let t = O3(i),
          e = 0;
        for (; e + 1 < bc.length && t >= bc[e + 1][1];) e++;
        let [n, s, r] = bc[e],
          o = bc[e + 1];
        return {
          name: n,
          pts: t,
          at: s,
          opens: r,
          next: o
            ? {
                name: o[0],
                at: o[1],
                opens: o[2],
              }
            : null,
        };
      }),
      ($p = (i, t) => O3(i) >= (bc.find((e) => e[0] === t)?.[1] ?? 1 / 0)),
      (cU = [
        [600, "C"],
        [400, "D"],
        [200, "E"],
        [0, "F"],
      ]),
      (B3 = (i) => cU.find(([t]) => i >= t)[1]),
      (hU = 180),
      (bu = ["Speed", "Stamina", "Power", "Guts", "Wit"]),
      (J_ = (i) =>
        i
          .map((t, e) => ({
            stat: e,
            v: t,
          }))
          .sort((t, e) => e.v - t.v || t.stat - e.stat)
          .slice(0, 2)
          .map(({ stat: t, v: e }) => ({
            stat: t,
            stars: e >= hU ? 2 : 1,
          }))),
      (Ko = (i) => i?.sparks || []),
      (N3 = (i, t) =>
        Ko(i)
          .filter((e) => e.stat === t)
          .reduce((e, n) => e + n.stars, 0)));
    ((qv = (i, t) => ({
      log: U3(t),
      pts: Wp(t),
      grade: t.grade || gradeFor(t),
      sparks: Ko(t),
      rank: _c(i),
    })),
      (uU = (i) => i.herd.filter((t) => !t.retired)),
      (Q_ = (i) => ($p(i, "D") || i.extraRacingStall ? 3 : 2)),
      (z3 = (i) => Math.max(0, Q_(i) - uU(i).length)),
      (Ya = 0.1),
      (F3 = "SABCDEFG"),
      (dU = (i, t) =>
        F3.indexOf(i.grade) - F3.indexOf(t.grade) ||
        (t.retiredAt || 0) - (i.retiredAt || 0)),
      (Us = (i) => i.herd.filter((t) => t.retired).sort(dU)),
      (_u = (i) => {
        let t = Us(i);
        return t.find((e) => e.id === i.partner) || t[0] || null;
      }),
      (H3 = (i) => (_u(i) ? Ya : 0)),
      (fU = 6 * 36e5),
      (tM = (i, t = D3()) =>
        !i?.shornAt
          ? 0
          : Math.max(
              0,
              i.shornAt +
                (i.retired ? fU : ACTIVE_WOOL_MS) -
                (t instanceof Date ? t.getTime() : t),
            )),
      // Stud Board v2 (agreed 6 Dec, built 8 Dec): Mid sires always on the board, the first foal is free
      // with a Mid sire only; Strong sires are shown but cost a lot (a saving goal).
      (Yv = [
        { id: "stud-captain", name: "Captain", tier: "Mid", wool: "cocoa", sex: "m", coat: 7, grade: "C", stars: 1, sparks: [{ stat: 2, stars: 1 }], skills: ["gate"], price: 1500, stud: !0 },
        { id: "stud-biscuit", name: "Biscuit", tier: "Mid", wool: "cream", sex: "m", coat: 12, grade: "D", stars: 1, sparks: [{ stat: 1, stars: 1 }], skills: [], price: 2000, stud: !0 },
        { id: "stud-pebble", name: "Pebble", tier: "Mid", wool: "lilac", sex: "m", coat: 5, grade: "C", stars: 1, sparks: [{ stat: 3, stars: 1 }], skills: [], price: 2500, stud: !0 },
        { id: "stud-sirfluff", name: "Sir Fluff", tier: "Strong", wool: "cream", sex: "m", coat: 1, grade: "B", stars: 2, sparks: [{ stat: 0, stars: 2 }], skills: ["snow"], price: 6000, stud: !0 },
        { id: "stud-duke", name: "Duke Velvet", tier: "Strong", wool: "cocoa", sex: "m", coat: 9, grade: "A", stars: 2, sparks: [{ stat: 0, stars: 2 }, { stat: 2, stars: 1 }], skills: ["gate"], price: 10000, stud: !0 },
        { id: "stud-thunder", name: "Thunder Bloom", tier: "Strong", wool: "lilac", sex: "m", coat: 10, grade: "S", stars: 3, sparks: [{ stat: 0, stars: 3 }, { stat: 4, stars: 2 }], skills: ["snow", "gate"], price: 15000, stud: !0 },
      ]),
      (pU = 55),
      (mU = 10),
      (j_ = 3),
      (G3 = (i, t) => bu.map((e, n) => pU + mU * (N3(i, n) + N3(t, n)))),
      (V3 = (i, t) => G3(i, t).map((e) => [e - j_, e + j_])),
      (W3 = (i, t, e = Math.random) =>
        G3(i, t).map((n) => n + Math.round((e() * 2 - 1) * j_))),
      ($3 = (i, t, e) =>
        i.breeds
          ? Math.min(
              60,
              8 +
                6 *
                  Ko(t)
                    .concat(Ko(e))
                    .reduce((n, s) => n + s.stars, 0),
            )
          : 100),
      (q3 = 50),
      (X3 = (i, t, e) =>
        Math.round(
          100 -
            100 *
              (1 - q3 / 100) **
                [i, t].filter((n) => n.skills?.includes(e)).length,
        )),
      (Y3 = (i, t, e = Math.random) =>
        [...i.skills.map((n) => [n, i]), ...t.skills.map((n) => [n, t])].filter(
          () => e() * 100 < q3,
        )),
      (gU = {
        starry: ["bubbles", "lemon"],
        maple: ["cocoa", "smokey"],
      }),
      (yu = (i) => i.parents ?? gU[i.id] ?? []),
      (Kv = (i, t) => {
        let e = yu(i),
          n = yu(t);
        return (
          i.id === t.id ||
          e.includes(t.id) ||
          n.includes(i.id) ||
          e.some((s) => n.includes(s))
        );
      }),
      // first foal: a Mid sire is free; a Strong sire always costs its price
      (K3 = (i, t, e) =>
        [t, e].reduce((c, s) => c + (s?.stud && (i.breeds || s.tier === "Strong") ? s.price : 0), 0)),
      (Xp = (i) => {
        let t = Us(i);
        for (let e of t.filter((n) => n.sex === "f"))
          for (let n of t.filter((s) => s.sex === "m"))
            if (!Kv(e, n)) return [e, n];
        return null;
      }),
      (jv = (i, t) => {
        let e = (n) => n.sex !== t.sex;
        return [
          ...Us(i).filter((n) => e(n) && !Kv(t, n)),
          ...Yv.filter(e).sort((n, s) => n.price - s.price),
        ];
      }),
      (Mc = (i, t) => jv(i, t)[0] || null));
  });
}
