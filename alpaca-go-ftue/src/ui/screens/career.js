// ui/screens/career — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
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
              (v.append(x, b),
                n.append(v),
                jo(e).length > 1 &&
                  v.append(Qt(M("div", "rc-change", "Change"), () => N())));
              let w = M("div", "fx-panel rc-panel cg-panel"),
                S = M("div", "cg-list");
              (w.append(S), n.append(w));
              let E = Je(n, "ENTER", () =>
                careerStatus(s).state === "done"
                  ? T()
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
                  b.replaceChildren(
                    qA(I.ground),
                    M("i"),
                    qA(`${I.m}m`),
                    M("i"),
                    y,
                  ),
                  y.paint(s),
                  S.replaceChildren(),
                  Os.forEach((B, H) => {
                    let q = Jv(s, H),
                      z = s.career.next > H,
                      G = C.i === H,
                      O = M(
                        "div",
                        "cg-row" +
                          (z ? " done" : G ? " now " + C.state : " later"),
                      );
                    O.dataset.cup = H;
                    let $ = M("div", "cg-step");
                    z
                      ? $.append(M("i", "cg-tick big"))
                      : G
                        ? $.append(
                            M(
                              "b",
                              "",
                              C.state === "wait"
                                ? wc(C.opens) <= 0
                                  ? "Today"
                                  : wc(C.opens) === 1
                                    ? "Tmrw"
                                    : wu[new Date(C.opens).getDay()].slice(0, 3)
                                : "Today",
                            ),
                          )
                        : $.append(M("b", "", H === C.i + 1 ? "Next" : "Then"));
                    let K = M("div", "cg-what"),
                      it = M("div", "cg-nm");
                    if (
                      (it.append(M("b", "", B.name)),
                      G && C.state === "ready"
                        ? it.append(M("i", "cg-tag ready", "Ready"))
                        : G && C.state === "wait"
                          ? it.append(M("i", "cg-tag wait", Su(C.opens)))
                          : H === vi &&
                            !z &&
                            it.append(M("i", "cg-tag last", "Last race")),
                      K.append(it, M("span", "", `${B.ground} ${B.m}m`)),
                      O.append($, K),
                      !z)
                    ) {
                      let st = M("div", "cg-needs"),
                        W = es(s.coat, s.st);
                      for (let [Y, j] of B.need)
                        st.append(
                          eB({
                            name: STAT_NAMES[Y],
                            have: W[Y],
                            want: j,
                            ok: W[Y] >= j,
                          }),
                        );
                      O.append(st);
                    }
                    let et = z ? q.place : 1;
                    (O.append(
                      M(
                        "div",
                        "rc-pay cg-pay",
                        `<span>${Qv(et)}</span><span class="p"><img class="fx-img" src="${He}coin.webp" draggable="false"><b>${pe(B.prize[et - 1] ?? 0)}</b></span>`,
                      ),
                    ),
                      G &&
                        C.state === "train" &&
                        O.append(
                          Qt(
                            M("div", "cg-train", `Train<br>${C.worst.name}`),
                            () =>
                              i.go(
                                "train",
                                {
                                  id: s.id,
                                  from: "route",
                                },
                                {
                                  lean: "ring",
                                },
                              ),
                          ),
                        ),
                      S.append(O));
                  }));
                let L = careerStatus(s),
                  k = M(
                    "div",
                    "cg-row cg-retire" + (L.state === "done" ? " now" : ""),
                  );
                (k.append(
                  M(
                    "div",
                    "cg-step",
                    '<img class="fx-img" src="./img/feature/breed-heart.webp" draggable="false">',
                  ),
                  M(
                    "div",
                    "cg-what",
                    '<div class="cg-nm"><b>Retires as a parent</b></div><span>Stays on your ranch: wool, training partner</span>',
                  ),
                  M(
                    "div",
                    "cg-when",
                    L.state === "done"
                      ? "Now"
                      : (Zv(s) || "")
                          .replace("Retires as a parent ", "")
                          .replace(/^on /, "")
                          .replace(/^./, (B) => B.toUpperCase()),
                  ),
                ),
                  S.append(k),
                  C.state === "done"
                    ? ((E.textContent = "RETIRE"), E.off())
                    : ((E.textContent = "ENTER"),
                      E.off(
                        C.state === "wait"
                          ? `${C.cup.name} opens ${Su(C.opens)}`
                          : null,
                      )));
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
              ((t.guest = null), h(), r || Gi(null));
            },
          },
        };
      }));
  });
}
