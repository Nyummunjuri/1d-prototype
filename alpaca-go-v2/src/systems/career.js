// systems/career — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { bs, es } from "../data/equipment.js";
import { SKILL_CATALOG, STAT_NAMES, initCatalog } from "../data/catalog.js";
import {
  ac,
  calculateRaceOdds,
  initRaceOdds,
  rollRacePlace,
} from "../race/odds.js";
import {
  Gi,
  Go,
  RaceSimulation,
  initRaceSimulation,
} from "../race/simulation.js";
import { gameDate, initClock } from "../platform/clock.js";
import { J_, Q_, initBreedingAndRank } from "./breeding-rank.js";
var vU,
  xU,
  Os,
  vi,
  yU,
  iM,
  Yp,
  Mu,
  bU,
  wc,
  nM,
  wu,
  Su,
  _U,
  MU,
  jo,
  J3,
  Zo,
  Zv,
  Z3,
  Q3,
  SU,
  EU,
  Jv,
  Qv,
  jp,
  initCareerRules;
function careerStatus(i, t = Mu()) {
  if (!i?.career)
    return {
      state: "none",
    };
  if (i.retired)
    return {
      state: "retired",
    };
  let e = i.career,
    n = e.next;
  if (n > vi)
    return {
      state: "done",
      i: n,
    };
  let s = Os[n],
    r = es(i.coat, i.st),
    o = s.need.map(([c, h]) => ({
      s: c,
      name: STAT_NAMES[c],
      have: r[c],
      want: h,
      ok: r[c] >= h,
      gap: Math.max(0, h - r[c]),
    })),
    a = o.every((c) => c.ok),
    l = !e.opens || t >= e.opens;
  return {
    i: n,
    cup: s,
    needs: o,
    ready: a,
    open: l,
    opens: e.opens,
    last: n === vi,
    state: l ? (a ? "ready" : "train") : "wait",
    worst: [...o].sort((c, h) => h.gap / h.want - c.gap / c.want)[0],
  };
}
function wU(i, t = Mu()) {
  let e = careerStatus(i, t);
  return e.state === "done" || e.state === "retired" || e.state === "none"
    ? null
    : (e.open ? t : e.opens) + (vi - e.i) * iM;
}
function ja(i) {
  let t = jo(i);
  if (!t.length) return null;
  let n =
    t.find((s) => s.id === i.career.who) ||
    [...t].sort(
      (s, r) => Z3[careerStatus(s).state] - Z3[careerStatus(r).state],
    )[0];
  return {
    a: n,
    s: careerStatus(n),
  };
}
function findRaceSeed(i, t, e, n = (Math.random() * 1e9) | 0, options = {}) {
  let s = options.formK ?? 1,
    r = options.step ?? 0.01,
    o = 0,
    a = null,
    l = (c) => c <= 3 == e <= 3 && (c === 1) == (e === 1);
  for (let c = 0; c < (options.iterations ?? 12); c++) {
    ((i.formK = s), Gi(i));
    let h = 0,
      u = 0;
    for (let f = 0; f < 4; f++) {
      let p = (n + (c * 4 + f) * 7919) >>> 0,
        m = EU(t, p);
      if (m === e)
        return {
          seed: p,
          formK: s,
          place: m,
        };
      (l(m) &&
        (!a || Math.abs(m - e) < Math.abs(a.place - e)) &&
        (a = {
          seed: p,
          formK: s,
          place: m,
        }),
        m < e ? h++ : m > e && u++);
    }
    let d = Math.sign(u - h);
    (d && o && d !== o && (r /= 2), d && (o = d), (s *= 1 + d * r));
  }
  return a;
}
function recordCareerResult(i, t, e, n = Mu()) {
  let s = i.career;
  return (
    s.results.push({
      cup: t,
      place: e,
      at: n,
    }),
    e <= 3 && (s.next = t + 1),
    (s.opens = s.continuous || s.next > vi ? 0 : bU(n)),
    {
      passed: e <= 3,
      last: s.next > vi,
    }
  );
}
function createCareerRace(i, t, e) {
  let n = Os[t];
  return {
    title: n.title || n.name,
    ground: n.ground,
    need: n.need,
    m: n.m,
    career: !0,
    once: !0,
    style: n.style,
    pay: (s) => n.prize[s - 1] ?? 0,
    win: (s) => {
      // FTUE: Clover's Mud Run is a scripted win, so the odds say so too.
      // The style still matters on screen (Late = the course's style = 100%), so the
      // player learns that the style changes the odds; the result stays a scripted win.
      if (globalThis.__ALPACA_FTUE && i?.name === "Clover" && t === 3)
        return { pct: { Late: 100, Pace: 75, End: 65, Front: 45 }[s] ?? 100, label: "Win" };
      let r = Q3(i, t, s);
      return r.sure
        ? {
            pct: ac(r.first),
            label: "Win",
          }
        : {
            pct: ac(r.top3),
            label: "Top 3",
          };
    },
    fix: (s) => {
      let r = findRaceSeed(e, s, SU(i, t, Math.random, s));
      return (
        r ? ((e.formK = r.formK), Gi(e)) : ((e.formK = 1), Gi(e)),
        r?.seed ?? null
      );
    },
    after: (s) => recordCareerResult(i, t, s),
    note(s) {
      // FTUE Mud Run: the win box already says it all; no second badge.
      if (s == null && globalThis.__ALPACA_FTUE && i?.name === "Clover" && t === 3) return null;
      if (s == null) {
        let a = careerStatus(i);
        return a.ready
          ? {
              img: Yp.check,
              small: `${n.need.map(([l]) => STAT_NAMES[l]).join(" and ")} met`,
              big: "Sure top 3",
            }
          : {
              img: Yp.coin,
              small: `${a.worst.name} short: top 3 not sure`,
              big: `1st pays ${vU(n.prize[0])}`,
            };
      }
      if (s > 3)
        return {
          img: Yp.clock,
          small: "Top 3 passes. Try again",
          big: Su(i.career.opens),
        };
      if (t === vi)
        return {
          img: Yp.heart,
          small: "Career done!",
          big: "Retires as a parent",
          got: !0,
        };
      let r = careerStatus(i, i.career.opens),
        o = r.worst;
      return {
        img: Yp.cup,
        small: `Passed! Next: ${r.cup.name}`,
        big: r.ready ? "Ready for it" : `Train ${o.name} +${o.gap}`,
        got: !0,
      };
    },
  };
}
function seedDemoCareers(i) {
  if (i.careerSeeded) return;
  i.careerSeeded = !0;
  let t = Mu(),
    e = (s) => t - s * iM,
    n = {
      starry: {
        results: [
          {
            cup: 0,
            place: 2,
            at: e(2),
          },
          {
            cup: 1,
            place: 1,
            at: e(1),
          },
        ],
        next: 2,
        opens: 0,
      },
      butter: {
        results: [
          {
            cup: 0,
            place: 1,
            at: e(1),
          },
        ],
        next: 1,
        opens: 0,
      },
    };
  for (let s of i.herd) {
    if (n[s.id]) {
      s.career = n[s.id];
      continue;
    }
    s.career ||
      s.retired ||
      ((s.retired = !0), (s.grade = s.rating || "D"), (s.sparks = J_(s.st)));
  }
}
export {
  careerStatus,
  wU,
  ja,
  findRaceSeed,
  recordCareerResult,
  createCareerRace,
  seedDemoCareers,
  vU,
  xU,
  Os,
  vi,
  yU,
  iM,
  Yp,
  Mu,
  bU,
  wc,
  nM,
  wu,
  Su,
  _U,
  MU,
  jo,
  J3,
  Zo,
  Zv,
  Z3,
  Q3,
  SU,
  EU,
  Jv,
  Qv,
  jp,
  initCareerRules,
};
export function initialize() {
  initCareerRules = oe(() => {
    initCatalog();
    bs();
    initRaceSimulation();
    initClock();
    initBreedingAndRank();
    initRaceOdds();
    ((vU = (i) => Math.round(i).toLocaleString("en-US")),
      (xU = "./img/ui/"),
      (Os = [
        {
          name: "Debut",
          title: "Debut Race",
          ground: "Grass",
          m: 1200,
          need: [
            [0, 150],
            [1, 130],
          ],
          prize: [500, 250, 150],
          style: "Front",
        },
        {
          name: "Snow Peak Cup",
          ground: "Snow",
          m: 1400,
          need: [
            [0, 200],
            [2, 180],
          ],
          prize: [1e3, 500, 300],
          style: "Front",
        },
        {
          name: "Meadow Mile",
          ground: "Grass",
          m: 1600,
          need: [
            [0, 240],
            [1, 190],
          ],
          prize: [1500, 750, 450],
          style: "Pace",
        },
        {
          name: "Mud Run",
          ground: "Mud",
          m: 2e3,
          need: [
            [2, 200],
            [3, 180],
          ],
          prize: [2e3, 1e3, 600],
          style: "Late",
        },
      ]),
      (vi = Os.length - 1),
      (yU = 7),
      (iM = 864e5),
      (Yp = {
        coin: `${xU}coin.webp`,
        cup: "./img/feature/club-cup.webp",
        heart: "./img/feature/breed-heart.webp",
        clock: "./img/feature/tr-clock.webp",
        check: "./img/feature/check.webp",
      }),
      (Mu = () => gameDate().getTime()),
      (bU = (i = Mu()) => {
        let t = new Date(i);
        return (
          t.setDate(t.getDate() + 1),
          t.setHours(yU, 0, 0, 0),
          t.getTime()
        );
      }),
      (wc = (i, t = Mu()) => {
        let e = new Date(t),
          n = new Date(i);
        return (
          e.setHours(0, 0, 0, 0),
          n.setHours(0, 0, 0, 0),
          Math.round((n - e) / iM)
        );
      }),
      (nM = (i) => {
        let t = new Date(i);
        return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
      }),
      (wu = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ]),
      (Su = (i) => {
        let t = wc(i);
        return t <= 0
          ? nM(i)
          : t === 1
            ? `Tomorrow ${nM(i)}`
            : `${wu[new Date(i).getDay()]} ${nM(i)}`;
      }),
      (_U = (i) => {
        let t = wc(i);
        return t <= 0
          ? "today"
          : t === 1
            ? "tomorrow"
            : `on ${wu[new Date(i).getDay()]}`;
      }),
      (MU = (i) => !!i?.career && !i.retired),
      (jo = (i) => i.herd.filter(MU)),
      (J3 = (i) => Q_(i)));
    Zo = (i) =>
      i.state === "ready"
        ? "Ready"
        : i.state === "train"
          ? `Train ${i.worst.name}`
          : i.state === "wait"
            ? Su(i.opens)
            : i.state === "done"
              ? "Retire"
              : "";
    ((Zv = (i) => {
      let t = wU(i);
      return t == null ? null : `Retires as a parent ${_U(t)} at the earliest`;
    }),
      (Z3 = {
        ready: 0,
        done: 1,
        train: 2,
        wait: 3,
      }));
    ((Q3 = (i, t, e = Os[t].style) =>
      calculateRaceOdds(i, Os[t].need, e, Os[t].style, !0)),
      (SU = (i, t, e = Math.random, n = Os[t].style) =>
        // FTUE: the veteran's Mud Run is scripted to a win (the champion beat).
        (i?.ftueWin || (globalThis.__ALPACA_FTUE && i?.name === "Clover")) && t === 3
          ? 1
          : rollRacePlace(Q3(i, t, n), e)),
      (EU = (i, t) => {
        let e = new RaceSimulation(i, t);
        e.step(0);
        for (let n = 0; n < 300 / Go && !e.done; n++) e.step(Go);
        return e.player.rank;
      }));
    ((Jv = (i, t) =>
      (i.career?.results || [])
        .filter((e) => e.cup === t)
        .reduce((e, n) => (!e || n.place < e.place ? n : e), null)),
      (Qv = (i) =>
        i +
        (i % 10 === 1 && i !== 11
          ? "st"
          : i % 10 === 2 && i !== 12
            ? "nd"
            : i % 10 === 3 && i !== 13
              ? "rd"
              : "th")),
      (jp = (i) => ({
        name: i.name,
        coat: i.coat,
        st: [...i.st],
        skill: SKILL_CATALOG.find((t) => t.id === i.skills?.[0])?.name ?? null,
      })));
  });
}
