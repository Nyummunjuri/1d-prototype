// ui/screens/championship — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
  Dt,
  He,
  Je,
  M,
  Qt,
  Sn,
  Xe,
  pe,
  rn,
  tn,
  vn,
} from "../components.js";
import { Ns, bs } from "../../data/equipment.js";
import { SKILL_CATALOG, initCatalog } from "../../data/catalog.js";
import {
  ac,
  calculateRaceOdds,
  initRaceOdds,
  rollRacePlace,
} from "../../race/odds.js";
import { Gi, Rv, initRaceSimulation } from "../../race/simulation.js";
import { $v, gameDate, initClock } from "../../platform/clock.js";
import {
  $p,
  _c,
  bc,
  initBreedingAndRank,
} from "../../systems/breeding-rank.js";
import { findRaceSeed, initCareerRules } from "../../systems/career.js";
import { Pu, s0 } from "./care.js";
import { Ac, g0 } from "../../systems/mail.js";
var cC,
  hC,
  uC,
  Bx,
  tw,
  lz,
  mC,
  gC,
  cz,
  x0,
  hz,
  uz,
  Bu,
  dC,
  v0,
  fC,
  dz,
  fz,
  pC,
  pz,
  gz,
  vC,
  xC;
function Rc(i = gameDate()) {
  let t = i.getFullYear(),
    e = i.getMonth(),
    n = new Date(t, e + 1, 0).getDate(),
    s = i.getDate(),
    r = i.toLocaleString("en-US", {
      month: "long",
    }),
    o = r.slice(0, 3),
    a = n - cz,
    l = s < a ? "prep" : s < n ? "heats" : "final";
  return {
    key: `${t}-${e + 1}`,
    name: r,
    short: o,
    day: s,
    last: n,
    heats: a,
    phase: l,
    next: new Date(t, e + 1, 1).toLocaleString("en-US", {
      month: "short",
    }),
    ...hC(e),
  };
}
function sl(i, t = Rc()) {
  return (
    i.champ?.key !== t.key &&
      (i.champ = {
        key: t.key,
        entry: null,
        heats: null,
        through: null,
        seen: !1,
        final: null,
        paid: 0,
      }),
    i.champ
  );
}
function mz(i) {
  let t = i >>> 0;
  return () => {
    t = (t + 1831565813) | 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
function vz(i, t = Rc()) {
  let e = sl(i, t),
    n = i.herd.find((a) => a.id === e.entry);
  if (!n || e.heats || t.phase === "prep") return e;
  let { top3: s, first: r } = pz(dz(n, t)),
    o = mz(gz(t.key + n.id));
  return (
    (e.heats = Array.from(
      {
        length: mC,
      },
      () => {
        let a = o() * 100;
        return a <= r
          ? 1
          : a <= r + (s - r) / 2
            ? 2
            : a <= s
              ? 3
              : 4 + Math.floor(o() * 6);
      },
    )),
    (e.through = e.heats.filter((a) => a <= 3).length >= gC),
    e
  );
}
export {
  cC,
  hC,
  uC,
  Rc,
  sl,
  mz,
  vz,
  Bx,
  tw,
  lz,
  mC,
  gC,
  cz,
  x0,
  hz,
  uz,
  Bu,
  dC,
  v0,
  fC,
  dz,
  fz,
  pC,
  pz,
  gz,
  vC,
  xC,
};
export function initialize() {
  uC = oe(() => {
    ((cC = [
      {
        ground: "Grass",
        m: 2e3,
        need: [
          [1, 230],
          [3, 200],
        ],
        style: "Late",
      },
      {
        ground: "Snow",
        m: 1600,
        need: [
          [0, 270],
          [2, 200],
        ],
        style: "Front",
      },
      {
        ground: "Mud",
        m: 1800,
        need: [
          [2, 215],
          [4, 200],
        ],
        style: "Pace",
      },
    ]),
      (hC = (i) => cC[(i + 2) % cC.length]));
  });
  xC = oe(() => {
    vn();
    initCatalog();
    initRaceSimulation();
    initRaceOdds();
    initCareerRules();
    uC();
    bs();
    initClock();
    initBreedingAndRank();
    s0();
    g0();
    dn();
    ((Bx = ["Speed", "Stamina", "Power", "Guts", "Wit"]),
      (tw = "E2"),
      (lz = bc.find((i) => i[0] === tw)[1]),
      (mC = 3),
      (gC = 2),
      (cz = 5),
      (x0 = [
        {
          upTo: 1,
          label: "1st",
          gems: 300,
          coins: 3e4,
        },
        {
          upTo: 3,
          label: "2nd and 3rd",
          gems: 120,
          coins: 12e3,
        },
        {
          upTo: 9,
          label: "4th to 9th",
          gems: 40,
          coins: 4e3,
        },
      ]),
      (hz = {
        label: "Out in the qualifiers",
        gems: 0,
        coins: 1e3,
      }),
      (uz = [
        ["October", "Moonbeam", "Hilltop Ranch", 5],
        ["September", "Biscuit", "Clover Farm", 12],
        ["August", "Sir Fluff", "Rosa's Ranch", 1],
      ]),
      (Bu = (i) =>
        i +
        (i % 100 >= 11 && i % 100 <= 13
          ? "th"
          : ["th", "st", "nd", "rd"][i % 10] || "th")),
      (dC = (i) => x0.find((t) => i <= t.upTo) || x0[x0.length - 1]));
    ((v0 = (i) => $p(i, tw)),
      (fC = (i) => i.herd.filter((t) => !t.retired && !t.stud)));
    ((dz = (i, t) => {
      let e = t.need
        .map(([n, s]) => Math.min(i.st[n], 1.15 * s) / s)
        .sort((n, s) => n - s);
      return 0.65 * e[0] + 0.35 * e[1];
    }),
      (fz = (i, t) => t.need.every(([e, n]) => i.st[e] >= n)),
      (pC = (i, t) =>
        fz(i, t)
          ? "Ready"
          : t.need.every(([e, n]) => i.st[e] >= 0.9 * n)
            ? "Close"
            : "Weak"),
      (pz = (i) => ({
        top3: Math.max(3, Math.min(95, 25 + (i - 0.8) * 250)),
        first: Math.max(1, Math.min(60, 5 + (i - 0.8) * 150)),
      })));
    gz = (i) => {
      let t = 2166136261;
      for (let e of i) t = Math.imul(t ^ e.charCodeAt(0), 16777619);
      return t >>> 0;
    };
    Pu({
      id: "champ",
      order: 40,
      icon: "club-cup",
      name: "Championship",
      go: "champ",
      lock: (i) => (v0(i) ? null : `Opens at Stable Rank ${tw}`),
      sub(i) {
        let t = Rc(),
          e = sl(i, t),
          n = i.herd.find((s) => s.id === e.entry);
        return v0(i)
          ? t.phase === "prep"
            ? n
              ? `${n.name} entered, qualifiers ${t.short} ${t.heats}`
              : `${t.ground} ${t.m}m, pick an entry`
            : n
              ? t.phase === "heats"
                ? e.seen
                  ? e.through
                    ? `${n.name} is in the final, ${t.short} ${t.last}`
                    : `${n.name} went out in the qualifiers`
                  : "Qualifiers are in: see how it went"
                : e.final
                  ? `${n.name} came ${Bu(e.final)} in the final`
                  : e.through === !1
                    ? `${n.name} went out in the qualifiers`
                    : "Final today"
              : `Entries closed, next one ${t.next} 1`
          : `${t.name}: ${t.ground} ${t.m}m`;
      },
      side(i) {
        if (!v0(i)) return `<b>${pe(_c(i).pts)} / ${pe(lz)}</b>`;
        let t = Rc();
        return t.phase === "prep"
          ? `<b>${t.heats - t.day} days</b><small>to the qualifiers</small>`
          : null;
      },
      ready(i) {
        if (!v0(i)) return !1;
        let t = Rc(),
          e = sl(i, t);
        return t.phase === "prep"
          ? !e.entry
          : e.entry
            ? t.phase === "heats"
              ? !e.seen
              : e.through !== !1 && !e.final
            : !1;
      },
    });
    Ac({
      id: "champ",
      from: "Rosa",
      title: "The Championship is open!",
      go: "champ",
      cta: "Go",
      get body() {
        let i = Rc();
        return `Once a month, the best alpacas meet. This month: <b>${i.ground} ${i.m}m</b>, and the stats that count are <b>${i.need.map(([t, e]) => `${Bx[t]} ${e}`).join(" and ")}</b>.<br>Train or breed one that meets them, then pick it as your entry. Qualifiers from ${i.short} ${i.heats}, the final on ${i.short} ${i.last}.`;
      },
      when: v0,
    });
    vC = (i) => {
      let { S: t, st: e, root: n } = i,
        s = null,
        r = !1,
        o = 0,
        a = 0,
        l = null,
        c = (d) => ({
          name: d.name,
          coat: d.coat,
          st: [...d.st],
          skill:
            SKILL_CATALOG.find((f) => f.id === d.skills?.[0])?.name ?? null,
        }),
        h = () => {
          (clearTimeout(a), o && (i.home.addCoins(o), (o = 0)));
        },
        u = (d) => ({
          title: `${d.name} Championship`,
          style: d.style,
          ground: d.ground,
          m: d.m,
          champ: !0,
          once: !0,
          win: (f) => ({
            pct: ac(calculateRaceOdds(s, d.need, f, d.style).first),
            label: "Win",
          }),
          fix: (f) => {
            let p = Rv(),
              m = findRaceSeed(
                p,
                f,
                rollRacePlace(calculateRaceOdds(s, d.need, f, d.style)),
              );
            return ((p.formK = m?.formK ?? 1), Gi(p), m?.seed ?? null);
          },
          pay(f) {
            let p = sl(e, d);
            if (p.final) return 0;
            let m = dC(f);
            return (
              (p.final = f),
              (p.paid = m.coins),
              m.gems && i.addGems(m.gems),
              f === 1 &&
                (e.champWins ??= []).unshift([
                  d.name,
                  s?.name ?? "",
                  "Your ranch",
                  s?.coat ?? 4,
                ]),
              m.coins
            );
          },
          note(f) {
            if (f == null)
              return {
                img: He + "gem.webp",
                small: "Win the final for",
                big: `${x0[0].gems} gems`,
              };
            let p = dC(f);
            return {
              img: He + "gem.webp",
              small: `${Bu(f)} in the final`,
              big: `+${p.gems} gems`,
              got: !0,
            };
          },
        });
      return {
        champ: {
          enter(d) {
            let f = Rc(),
              p = vz(e, f),
              m = e.herd.find((K) => K.id === p.entry);
            ((s =
              (f.phase !== "prep" && m) ||
              (d?.id && e.herd.find((K) => K.id === d.id)) ||
              (s && e.herd.includes(s) ? s : null) ||
              m ||
              fC(e)[0] ||
              e.herd[0]),
              (r = !1),
              Ns(null),
              (t.guest = i.race),
              i.race.stand(c(s)),
              (l = $v(() => {
                i.isOpen() && i.go("champ");
              })),
              Ae(n, "Championship", {
                icon: "club-cup",
              }));
            let g = An(n, e),
              v = M("div", "mc-side"),
              x = M("div", "mc-who"),
              b = M("div", "mc-apts");
            (v.append(x, b), n.append(v));
            let y = Qt(M("div", "mc-change", "Change"), () => G());
            f.phase === "prep" && v.append(y);
            let w = (K) => {
                let it = M("div", "mc-apt mc-plain");
                return (it.append(M("span", "", K)), it);
              },
              S = () => {
                ((x.textContent = s.name),
                  x.append(rn(s)),
                  b.replaceChildren(w(f.ground), M("i"), w(`${f.m}m`)));
              },
              E = M("div", "fx-panel mc-panel");
            n.append(E);
            let _ = M("div", "mc-top");
            (_.append(
              Dt("club-cup", "mc-cup"),
              M(
                "div",
                "mc-what",
                `<b>${f.name} Championship</b><span>${f.ground} ${f.m}m</span><em>Key stats: ${f.need.map(([K, it]) => `${Bx[K]} ${it}`).join(", ")}</em>`,
              ),
            ),
              E.append(_));
            let A = [
                [`${f.short} 1`, "Conditions out"],
                [`To ${f.short} ${f.heats - 1}`, "Prepare"],
                [`${f.short} ${f.heats}`, "Qualifiers"],
                [`${f.short} ${f.last}`, "Final"],
              ],
              T = {
                prep: 1,
                heats: 2,
                final: 3,
              }[f.phase],
              N = M("div", "mc-steps");
            (A.forEach(([K, it], et) =>
              N.append(
                M(
                  "div",
                  "mc-step" + (et < T ? " past" : et === T ? " now" : ""),
                  `<b>${et === T ? "Now" : K}</b><span>${it}</span>`,
                ),
              ),
            ),
              E.append(N));
            let C = M("div", "mc-row");
            E.append(C);
            let I = (K, [it, et]) => {
                let st = M("div", "mc-stat" + (K.st[it] >= et ? " ok" : ""));
                return (
                  st.append(
                    M("span", "", Bx[it]),
                    M("b", "", `${K.st[it]}<small>/ ${et}</small>`),
                  ),
                  st
                );
              },
              L = () => {
                let K = sl(e, f),
                  it = e.herd.find((Pt) => Pt.id === K.entry),
                  et = pC(s, f),
                  st = M("div", "mc-me"),
                  W = M("div", "mc-nm");
                st.append(Sn(s), W);
                let Y = M("div", "mc-tags");
                if (
                  ((f.phase === "prep" || s === it) &&
                    Y.append(M("i", "mc-tag " + et.toLowerCase(), et)),
                  s === it && Y.append(M("i", "mc-tag in", "Entered")),
                  W.append(M("b", "", s.name), Y),
                  C.replaceChildren(st),
                  f.phase === "prep" || !it)
                ) {
                  if (!it && f.phase !== "prep") {
                    C.append(
                      M(
                        "div",
                        "mc-say",
                        `No entry this month. Next conditions out <b>${f.next} 1</b>`,
                      ),
                    );
                    return;
                  }
                  let Pt = M("div", "mc-stats");
                  (f.need.forEach((Xt) => Pt.append(I(s, Xt))), C.append(Pt));
                  return;
                }
                let j = M("div", "mc-res"),
                  Mt = M("div", "mc-heats", "<span>Qualifiers</span>"),
                  _t = M("div", "mc-pls");
                (K.heats.forEach((Pt) =>
                  _t.append(M("i", Pt <= 3 ? "top3" : "", Bu(Pt))),
                ),
                  Mt.append(_t),
                  j.append(Mt),
                  K.final
                    ? j.append(
                        M("div", "mc-verdict gold", `Final: ${Bu(K.final)}`),
                      )
                    : K.through
                      ? j.append(
                          M(
                            "div",
                            "mc-verdict ok",
                            f.phase === "final"
                              ? "Final today"
                              : `In the final, ${f.short} ${f.last}`,
                          ),
                        )
                      : j.append(
                          M(
                            "div",
                            "mc-verdict out",
                            `Out. Next one ${f.next} 1`,
                          ),
                        ),
                  C.append(j),
                  (K.seen = !0));
              },
              k = M("div", "mc-btns"),
              B = (K, it, et, st) => {
                let W = Qt(M("div", "mc-btn"), et);
                return (
                  W.append(
                    K ? Dt(K, "", st) : M("i", "mc-q", "?"),
                    M("span", "", it),
                  ),
                  W
                );
              };
            (k.append(
              B("gift", "Rewards", () => H(), He),
              B("team-crown-1", "Past winners", () => q()),
              B(null, "Help", () => z()),
            ),
              E.append(k));
            let H = () =>
                i.popup((K) => {
                  (K.classList.add("mc-pop"),
                    K.append(
                      M("div", "fx-pophead", `${f.name} Championship prizes`),
                    ));
                  let it = M("div", "mc-list");
                  for (let et of [...x0, hz]) {
                    let st = M("div", "mc-li");
                    st.append(M("b", "", et.label));
                    let W = M("div", "mc-pay");
                    (et.gems &&
                      W.append(Dt("gem", "", He), M("span", "", pe(et.gems))),
                      W.append(Dt("coin", "", He), M("span", "", pe(et.coins))),
                      st.append(W),
                      it.append(st));
                  }
                  K.append(it);
                }),
              q = () =>
                i.popup((K) => {
                  (K.classList.add("mc-pop"),
                    K.append(M("div", "fx-pophead", "Past winners")));
                  let it = M("div", "mc-list");
                  for (let [et, st, W, Y] of [...(e.champWins || []), ...uz]) {
                    let j = M(
                      "div",
                      "mc-li" + (W === "Your ranch" ? " me" : ""),
                    );
                    (j.append(
                      M("span", "mc-mon", et),
                      Sn({
                        coat: Y,
                      }),
                      M("b", "", `${st}<small>${W}</small>`),
                    ),
                      it.append(j));
                  }
                  K.append(it);
                }),
              z = () =>
                i.popup((K) => {
                  (K.classList.add("mc-pop"),
                    K.append(
                      M("div", "fx-pophead", "How the Championship works"),
                    ));
                  let it = M("div", "mc-list help");
                  ([
                    [
                      "1",
                      "Conditions out",
                      "On the 1st: the course and the two stats that count most.",
                    ],
                    [
                      "2",
                      "Prepare",
                      "Train or breed an alpaca that meets them, then pick it as your entry. You can swap until the qualifiers.",
                    ],
                    [
                      "3",
                      "Qualifiers",
                      `From the ${Bu(f.heats)} your entry runs ${mC} qualifying races by itself. ${gC} top-three finishes take it to the final.`,
                    ],
                    [
                      "4",
                      "Final",
                      "On the last day of the month. Watch it run; prizes go by place.",
                    ],
                  ].forEach(([et, st, W]) => {
                    let Y = M("div", "mc-li");
                    (Y.append(
                      M("i", "mc-n", et),
                      M("div", "", `<b>${st}</b><span>${W}</span>`),
                    ),
                      it.append(Y));
                  }),
                    K.append(it));
                }),
              G = () =>
                i.popup((K, it) => {
                  (K.classList.add("mc-pop", "mc-pickpop"),
                    K.append(M("div", "fx-pophead", "Who would you enter?")));
                  let et = M("div", "mc-grid"),
                    st = sl(e, f).entry;
                  for (let W of fC(e)) {
                    let Y = pC(W, f),
                      j = M("div", "mc-cell" + (W === s ? " on" : "")),
                      Mt = M("b", "", W.name),
                      _t = M("div", "mc-tags");
                    (_t.append(rn(W), M("i", "mc-tag " + Y.toLowerCase(), Y)),
                      W.id === st && _t.append(M("i", "mc-tag in", "Entered")));
                    let Pt = M("div", "mc-two");
                    (f.need.forEach(([Xt, rt]) =>
                      Pt.append(
                        M(
                          "span",
                          W.st[Xt] >= rt ? "ok" : "",
                          `${Bx[Xt]} <b>${W.st[Xt]}</b>/${rt}`,
                        ),
                      ),
                    ),
                      j.append(Sn(W), Mt, _t, Pt),
                      Qt(
                        j,
                        () => {
                          (it(),
                            W !== s &&
                              (dt.pick(),
                              i.fade(() => {
                                ((s = W), i.race.stand(c(s)), S(), L(), $());
                              })));
                        },
                        !1,
                      ),
                      et.append(j));
                  }
                  K.append(et);
                }),
              O = Je(n, "", function K(it) {
                let et = sl(e, f);
                if (f.phase === "prep") {
                  let st = e.herd.find((W) => W.id === et.entry);
                  ((et.entry = s.id),
                    dt.fanfare?.(),
                    ae(20),
                    i.toast(
                      st
                        ? `${s.name} goes instead of ${st.name}`
                        : `${s.name} is entered`,
                    ),
                    L(),
                    $());
                  return;
                }
                if (it !== !0 && i.careReady)
                  return i.careReady(s, () => K(!0), {
                    from: "champ",
                  });
                ((r = !0),
                  Ns(u(f)),
                  i.race.stand(c(s)),
                  (i.race.way = "Champs"),
                  (i.afterRace = () => ((i.afterRace = null), "champ")),
                  i.go("race"));
              }),
              $ = () => {
                let K = sl(e, f);
                f.phase === "prep"
                  ? ((O.innerHTML =
                      K.entry === s.id
                        ? "ENTERED"
                        : K.entry
                          ? "SWAP ENTRY"
                          : "PICK ENTRY"),
                    O.off(
                      K.entry === s.id
                        ? `${s.name} is your entry. Qualifiers start ${f.short} ${f.heats}`
                        : null,
                    ))
                  : f.phase === "heats"
                    ? ((O.innerHTML = "FINAL"),
                      O.off(
                        K.entry
                          ? K.through
                            ? `The final runs on ${f.short} ${f.last}`
                            : "Out in the qualifiers this month"
                          : `Entries closed on ${f.short} ${f.heats}`,
                      ))
                    : ((O.innerHTML = K.final ? "DONE" : "WATCH FINAL"),
                      O.off(
                        K.entry
                          ? K.through === !1
                            ? "Out in the qualifiers this month"
                            : K.final
                              ? `${s.name} came ${Bu(K.final)}`
                              : null
                          : "No entry this month",
                      ));
              };
            (tn(n),
              S(),
              L(),
              $(),
              typeof d == "number" &&
                d > 0 &&
                ((o = d),
                (a = setTimeout(() => {
                  let K = o;
                  (h(),
                    dt.pick(),
                    Xe(n, `+${pe(K)}`, i.W - 470, 86, "mc-paid"),
                    g.firstChild?.classList.add("fx-bump"));
                }, 420))));
          },
          leave() {
            ((t.guest = null),
              h(),
              l?.(),
              (l = null),
              r || (Gi(null), Ns(null)));
          },
        },
      };
    };
  });
}
