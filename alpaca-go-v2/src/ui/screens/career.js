// ui/screens/career — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { statRowHTML, capsOf } from "../stat-cell.js";
import { raceStrip } from "../race-strip.js";
import { oe } from "../../platform/bundle-helpers.js";
import { dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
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
import { Ns, bs, es } from "../../data/equipment.js";
import { STAT_NAMES, initCatalog } from "../../data/catalog.js";
import { Gi, initRaceSimulation } from "../../race/simulation.js";
import {
  initBreedingAndRank,
  retireAlpaca,
} from "../../systems/breeding-rank.js";
import {
  Jv,
  Os,
  Qv,
  Su,
  Zo,
  Zv,
  careerStatus,
  createCareerRace,
  initCareerRules,
  ja,
  jo,
  jp,
  vi,
  wc,
  wu,
} from "../../systems/career.js";
import { Pu, a0, o0, s0 } from "./care.js";
var qA, eB, XA, YA;
export { qA, eB, XA, YA };
export function initialize() {
  YA = oe(() => {
    vn();
    initCatalog();
    bs();
    initRaceSimulation();
    initBreedingAndRank();
    s0();
    a0();
    dn();
    initCareerRules();
    initCareerRules();
    ((qA = (i) => {
      let t = M("div", "rc-apt rc-plain");
      return (t.append(M("span", "", i)), t);
    }),
      (eB = (i) =>
        M(
          "div",
          "cg-need" + (i.ok ? " ok" : ""),
          `<span>${i.name}</span><b>${i.have} / ${i.want}${i.ok ? '<i class="cg-tick"></i>' : ""}</b>`,
        )),
      (XA = (i) => {
        let { S: t, st: e, root: n } = i,
          s = null,
          r = !1,
          o = 0,
          a = 0,
          l = null,
          c = "races",
          h = () => {
            (clearTimeout(a), o && (i.home.addCoins(o), (o = 0)));
          },
          u = (p) =>
            e.herd.find((m) => m.id === p && m.career && !m.retired) || null;
        Pu({
          id: "career",
          order: 10,
          icon: "btn-races",
          name: "Career",
          sub: (p) => {
            let m = ja(p);
            return m
              ? m.s.state === "done"
                ? `${m.a.name}: career done`
                : `${m.a.name}: ${m.s.cup.name}`
              : "Every alpaca: Debut, 3 cups, then a parent";
          },
          side: (p) => {
            let m = ja(p);
            return m ? `<i class="cg-pill ${m.s.state}">${Zo(m.s)}</i>` : null;
          },
          lock: (p) => (jo(p).length ? null : "Breed a foal to start a career"),
          ready: (p) =>
            jo(p).some((m) =>
              ["ready", "done"].includes(careerStatus(m).state),
            ),
          go: "route",
        });
        let d = i.home?.goal,
          f = i.home?.cupLine;
        if (d) {
          let p = "";
          Qt(
            d,
            () => {
              let v = ja(e);
              i.go(
                v ? "route" : "parents",
                v
                  ? {
                      id: v.a.id,
                    }
                  : void 0,
              );
            },
            !0,
          );
          let m = () => {
            let v = ja(e),
              x = v?.s,
              b = v
                ? [
                    v.a.id,
                    x.state,
                    x.i,
                    Zo(x),
                    ...(x.needs || []).map((S) => S.have),
                  ].join()
                : "none";
            if (b === p) return;
            ((p = b), d.replaceChildren());
            let y = M("div", "hg-head");
            (y.append(
              M("img", "hg-flag"),
              M(
                "b",
                "",
                v
                  ? x.state === "done"
                    ? `Goal: retire ${v.a.name}`
                    : `Goal: ${x.cup.name}`
                  : "Goal: breed a foal",
              ),
            ),
              (y.firstChild.src = `${He}nav-race.webp`),
              (y.firstChild.draggable = !1),
              v &&
                y.append(
                  M(
                    "i",
                    `cg-pill ${x.state}`,
                    x.state === "wait"
                      ? `Opens ${Su(x.opens).replace(/^Today /, "")}`
                      : Zo(x),
                  ),
                ));
            let w = M("div", "hg-needs");
            if (!v)
              w.append(
                M("span", "hg-line", "A foal starts its career with the Debut"),
              );
            else if (x.state === "done")
              w.append(
                M(
                  "span",
                  "hg-line",
                  `${v.a.name} ran all four cups: retires as a parent`,
                ),
              );
            else
              for (let S of x.needs) {
                let E = M("div", "hg-need" + (S.ok ? " ok" : "")),
                  _ = M("u"),
                  A = M("i");
                ((A.style.width =
                  Math.min(100, Math.round((S.have / S.want) * 100)) + "%"),
                  _.append(A),
                  E.append(
                    M("span", "", S.name),
                    M("b", "", `${S.have} / ${S.want}`),
                    _,
                  ),
                  w.append(E));
              }
            (d.append(y, w),
              f &&
                (f.textContent = x?.cup
                  ? `1st pays ${pe(x.cup.prize[0])}`
                  : "Race now"));
          };
          m();
          let g = i.home.track;
          i.home.track = () => {
            (g?.(), m());
          };
        }
        return {
          route: {
            enter(p) {
              if (
                ((s =
                  (p && typeof p == "object" && u(p.id)) ||
                  (s && u(s.id)) ||
                  ja(e)?.a ||
                  null),
                typeof p != "number" &&
                  (c = p?.from === "herd" ? "herd" : "races"),
                (r = !1),
                (t.guest = i.race),
                !s)
              ) {
                i.go("races");
                return;
              }
              e.career.who = s.id;
              let m = () => {
                ((l = jp(s)), i.race.stand(l));
              };
              (m(),
                Ae(n, "Career", {
                  icon: "nav-race",
                }));
              let g = An(n, e),
                v = M("div", "rc-side cr-wide"),
                x = M("div", "rc-who"),
                b = M("div", "rc-apts"),
                y = o0(i, s, {
                  from: "route",
                  back: (C) => ({
                    id: C.id,
                  }),
                  cls: "rc-moodc",
                });
              // 8 Dec 2026 race set: runner picker in the same place as on Headline / Hurdle Hop
              const pick = M("div", "rc-apts rs-pick");
              const paintPick = () =>
                pick.replaceChildren(
                  ...jo(e).map((k) => {
                    const d = M("div", "rs-pk" + (k === s ? " on" : ""), `<img src="${k.face || `./img/feature/head-${k.coat}.webp`}" draggable="false"><b>${k.name}</b>`);
                    Qt(d, () => k !== s && (dt.pick(), i.fade(() => { ((s = k), (e.career.who = k.id), m(), _(), paintPick()); })), !1);
                    return d;
                  }),
                );
              (v.append(x, b),
                n.append(v),
                jo(e).length > 1 && (paintPick(), v.append(pick)));
              const entry = M("div", "rs-entry");
              n.append(entry);
              let w = M("div", "fx-panel rc-panel cg-panel"),
                S = M("div", "cg-list");
              (w.append(S), n.append(w));
              // FTUE career screen C (cup tiles): the selected tile decides the button.
              let ccSel = null,
                ccMode = "enter";
              let E = Je(n, "ENTER", () =>
                ccMode === "train"
                  ? i.go("train", { id: s.id, from: "route" }, { lean: "ring" })
                  : ccMode === "retire" || careerStatus(s).state === "done"
                    ? T()
                    : ccMode !== "enter"
                      ? null
                      : i.careReady
                        ? i.careReady(s, A, {
                            from: "route",
                            back: {
                              id: s.id,
                            },
                          })
                        : A(),
              );
              tn(n, {
                fn: () =>
                  c === "herd"
                    ? i.go("herd", {
                        focus: s.id,
                      })
                    : i.go("races"),
              });
              let _ = () => {
                let C = careerStatus(s),
                  I = C.cup || Os[vi];
                ((x.textContent = s.name),
                  x.append(rn(s)),
                  b.replaceChildren(y),
                  y.paint(s),
                  ccRender(C));
              };
              const ccRender = (C) => {
                S.replaceChildren();
                w.classList.add("cc-on", "rs-a");
                const done = C.state === "done";
                if (ccSel == null || ccSel > vi + 1) ccSel = done ? vi + 1 : C.i;
                // scenery behind the screen matches the selected race's ground
                if (Os[ccSel] && i.race) { const o = Os[ccSel]; i.race.surfaceHint = { ground: o.ground, course: o.name }; i.race.s?.setSurface?.(o.ground, o.name); }
                const have = es(s.coat, s.st);
                const ICON = ["debut", "snow-peak", "meadow-mile", "mud-run"].map((n) => `./img/ui/course-${n}.webp`);
                const GND = { Grass: "grass", Snow: "snow", Mud: "mud" };
                const img = (src, c = "") => `<img class="${c}" src="${src}" draggable="false">`;
                const cup = img("./img/feature/club-cup.webp");
                // 8 Dec 2026 option A: a thin progress track instead of tiles (race-strip.js)
                const row = raceStrip(
                  [
                    ...Os.map((B, H) => {
                      const won = s.career.next > H,
                        cur = C.i === H && !done,
                        pl = won ? Jv(s, H)?.place || 1 : 0;
                      return {
                        art: ICON[H],
                        name: B.name,
                        st: won ? "done" : cur ? "now" : "next",
                        sub: won ? Qv(pl) : cur ? (C.state === "wait" ? "Opens " + Su(C.opens) : C.state === "train" ? "Train first" : "Today") : "Cup " + (H + 1),
                        sel: ccSel === H,
                      };
                    }),
                    { art: "./img/feature/breed-heart.webp", name: "Retire", st: done ? "now" : "lock", sub: done ? "Ready" : "Locked", sel: ccSel === vi + 1 },
                  ],
                );
                row.nodes.forEach((nd, H) => Qt(nd, () => ((ccSel = H), _())));
                const card = M("div", "cc-card");
                let mode = "none";
                const head = `./img/feature/head-${s.coat}.webp`;
                if (ccSel === vi + 1) {
                  const perks = [
                    ["./img/feature/sack.webp", "Wool", "every 6 hours"],
                    ["./img/feature/tr-bolt.webp", "Partner +10%", "trains with young racers"],
                    ["./img/feature/heart.webp", "Mother", "of your next foal"],
                    [He + "rank-badge.webp", "Stable Rank +100", "Grade locks for good"],
                  ];
                  const wonN = Math.min(s.career.next, Os.length);
                  card.classList.add("ret", done ? "on" : "lk");
                  card.innerHTML =
                    `<div class="cc-por">${img(head, "ph")}` +
                    (done
                      ? `<span class="rib">Champion · ${wonN} / ${Os.length}</span>`
                      : `${img("./img/feature/padlock.webp", "pad")}<div class="pips">${Os.map((_, k) => (k < wonN ? cup : "<i></i>")).join("")}</div>`) +
                    `</div><div class="cc-info"><div class="cc-h">${done ? "Ready to retire!" : "Retire as a parent"}</div>` +
                    `<div class="cc-sub">${done ? s.name + " stays on your ranch and gets:" : "Unlocks after the <b>" + Os[vi].name + "</b> · career " + wonN + " / " + Os.length}</div>` +
                    `<div class="cc-perks">${perks.map(([ic, t2, d]) => `<div class="cc-pk"><span>${img(ic)}</span><div><b>${t2}</b><em>${d}</em></div></div>`).join("")}</div></div>`;
                  mode = done ? "retire" : "none";
                } else {
                  const B = Os[ccSel],
                    won = s.career.next > ccSel,
                    g = GND[B.ground];
                  const top = `<div class="cc-top"><b class="cc-name">${B.name}</b><i class="cc-gnd ${g}">${B.ground}</i><i class="cc-gnd d">${B.m} m</i></div>`;
                  const thumb = `<div class="cc-thumb ${g}"><span class="cc-dist">${img("./img/feature/team-flag.webp")}${B.m.toLocaleString("en-US")} m</span></div>`; // course art has the track in it; a clear bubble in the infield shows the distance
                  if (won) {
                    const q = Jv(s, ccSel),
                      pl = q?.place || 1,
                      days = q?.at ? Math.max(0, Math.round((Date.now() - q.at) / 864e5)) : 0;
                    card.innerHTML = `${thumb}<div class="cc-info">${top}<div class="cc-res"><span class="p${pl}">${cup}</span><div><b>${Qv(pl)}</b><em>${s.name} · ${days ? days + (days > 1 ? " days ago" : " day ago") : "today"}</em></div></div><div class="cc-ln"><span>Prize</span><span>${img(He + "coin.webp")} ${pe(B.prize[pl - 1] ?? 0)}</span></div></div>`;
                  } else {
                    // shared stat cell (stat-cell.js): all 5 stats, the race's needs in gold with a pink need line
                    const needs = `<div><div class="rs-zone">Stat targets</div><div class="sc-row cc-sc">${statRowHTML(have, capsOf(s), { needs: B.need, dimOthers: true })}</div></div>`;
                    const isCur = ccSel === C.i;
                    const note = !isCur
                      ? "Unlocks after the races before it."
                      : C.state === "wait"
                        ? `Opens ${Su(C.opens)}. Train or care in the meantime.`
                        : C.state === "train"
                          ? `<b>${C.worst.name} is short:</b> top 3 not sure.`
                          : "Targets met: sure top 3. Top 3 passes.";
                    card.innerHTML = `${thumb}<div class="cc-info">${top}${needs}<div class="hl-meds">${B.prize.map((v, k) => `<div class="hl-m on">${img(He + "coin.webp")}<span><b>${Qv(k + 1)}</b>${pe(v)}</span></div>`).join("")}</div><div class="cc-note">${note}</div></div>`;
                    mode = !isCur ? "none" : C.state === "train" ? "train" : C.state === "wait" ? "wait" : "enter";
                  }
                }
                S.append(row, card);
                const opens = C.state === "wait" ? Su(C.opens) : null;
                entry.innerHTML = done ? `<small>Career</small> <b>complete</b>` : opens ? `<img src="./img/ui/nav-race.webp"><small>Next race</small> <b>${opens}</b>` : `<img src="./img/ui/nav-race.webp"><b>1 career race</b> <small>today · next 07:00</small>`;
                ccMode = mode;
                E.style.display = mode === "none" ? "none" : "";
                E.classList.toggle("cc-pink", mode === "retire");
                E.classList.toggle("cc-blue", mode === "train");
                E.textContent = mode === "retire" ? "RETIRE" : mode === "train" ? "TRAIN " + (C.worst?.name || "").toUpperCase() : "ENTER";
                E.off(mode === "wait" ? `${C.cup.name} opens ${Su(C.opens)}` : null);
              };
              _();
              let A = () => {
                  let C = careerStatus(s);
                  ((r = !0),
                    Ns(createCareerRace(s, C.i, l)),
                    (i.race.way = "Career"));
                  let I = s;
                  ((i.afterRace = () => (
                    (i.afterRace = null),
                    Ns(null),
                    (s = I),
                    "route"
                  )),
                    i.go("race"));
                },
                T = () => {
                  let C = s,
                    I = i.retire?.(C);
                  if (I) {
                    i.go(I, {
                      id: C.id,
                    });
                    return;
                  }
                  (retireAlpaca ? retireAlpaca(e, C) : (C.retired = !0),
                    dt.pick(),
                    i.toast(`${C.name} retires as a parent`),
                    (s = null),
                    i.go("herd", {
                      focus: C.id,
                    }));
                },
                N = () =>
                  i.popup((C, I) => {
                    (C.classList.add("rc-pop", "cg-pop"),
                      C.append(M("div", "fx-pophead", "Who runs?")));
                    let L = M("div", "rc-grid");
                    for (let k of jo(e)) {
                      let B = careerStatus(k),
                        H = M("div", "rc-cell" + (k === s ? " on" : ""));
                      (H.append(
                        Sn(k),
                        M("b", "", k.name),
                        M("div", "cg-mini", B.cup ? B.cup.name : "Career done"),
                        M(
                          "div",
                          "cg-mini",
                          `<i class="cg-pill ${B.state}">${Zo(B)}</i>`,
                        ),
                      ),
                        Qt(
                          H,
                          () => {
                            (I(),
                              k !== s &&
                                (dt.pick(),
                                i.fade(() => {
                                  ((s = k), (e.career.who = k.id), m(), _());
                                })));
                          },
                          !1,
                        ),
                        L.append(H));
                    }
                    C.append(L);
                  });
              typeof p == "number" &&
                p > 0 &&
                ((o = p),
                (a = setTimeout(() => {
                  let C = o;
                  (h(),
                    dt.pick(),
                    Xe(n, `+${pe(C)}`, i.W - 470, 86, "rc-paid"),
                    g.firstChild?.classList.add("fx-bump"));
                }, 420)));
            },
            leave() {
              i.race && (i.race.surfaceHint = null);
              ((t.guest = null), h(), r || Gi(null));
            },
          },
        };
      }));
  });
}
