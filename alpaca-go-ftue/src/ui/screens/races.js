// ui/screens/races — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
  Dt,
  He,
  M,
  On,
  Qt,
  Sn,
  Xe,
  pe,
  rn,
  vn,
} from "../components.js";
import { Ns, bs, co } from "../../data/equipment.js";
import { Gi, gi, initRaceSimulation } from "../../race/simulation.js";
import {
  Zo,
  careerStatus,
  initCareerRules,
  ja,
  jo,
  jp,
} from "../../systems/career.js";
import { OA, a0, o0, s0 } from "./care.js";
var nB, jA, iB, KA, ZA, TM;
export { nB, jA, iB, KA, ZA, TM };
export function initialize() {
  TM = oe(() => {
    vn();
    bs();
    initRaceSimulation();
    dn();
    a0();
    s0();
    initCareerRules();
    ((nB = [
      {
        ground: "Snow",
        m: gi,
      },
      {
        ground: "Grass",
        m: 1600,
      },
      {
        ground: "Mud",
        m: 1400,
      },
    ]),
      (jA = (i) =>
        nB[co.indexOf(i)] || {
          ground: i.ground,
          m: i.m,
        }),
      (iB =
        '<svg viewBox="0 0 24 24"><path d="M8.5 4.5 16 12l-7.5 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
      (KA = (i) => {
        let t = M("div", "rc-apt rc-plain");
        return (t.append(M("span", "", i)), t);
      }),
      (ZA = (i) => {
        let { S: t, st: e, root: n } = i,
          s = null,
          r = !1,
          o = 0,
          a = 0,
          l = () => {
            (clearTimeout(a), o && (i.home.addCoins(o), (o = 0)));
          };
        return {
          races: {
            tab: "race",
            enter(c) {
              ((s = ja(e)?.a || i.who()),
                (r = !1),
                Ns(null),
                (t.guest = i.race),
                i.race.stand(jp(s)),
                Ae(n, "Race", {
                  icon: "nav-race",
                }));
              let h = An(n, e),
                u = M("div", "rc-side cr-wide"),
                d = M("div", "rc-who"),
                f = M("div", "rc-apts"),
                p = o0(i, s, {
                  from: "races",
                  back: (y) => ({
                    id: y.id,
                  }),
                  cls: "rc-moodc",
                });
              (u.append(d, f),
                n.append(u),
                jo(e).length > 1 &&
                  u.append(Qt(M("div", "rc-change", "Change"), () => b())));
              let m = (y) => {
                ((d.textContent = s.name), d.append(rn(s)));
                let w = careerStatus(s).cup;
                if (
                  (f.replaceChildren(
                    ...(w ? [KA(w.ground), M("i"), KA(`${w.m}m`), M("i")] : []),
                    p,
                  ),
                  p.paint(s),
                  y)
                )
                  for (let S of f.querySelectorAll(".rc-apt span"))
                    (S.classList.remove("fx-bump"),
                      S.offsetWidth,
                      S.classList.add("fx-bump"));
              };
              m();
              let g = M("div", "fx-panel rc-panel rh-panel"),
                v = M("div", "rh-list");
              (g.append(v), n.append(g));
              let x = () => {
                v.replaceChildren();
                for (let y of OA()) {
                  let w = y.lock?.(e) ?? null,
                    S = !w && !!y.ready?.(e),
                    E = y.side?.(e) ?? null,
                    _ = M("div", "rh-row" + (w ? " lock" : S ? " on" : ""));
                  _.dataset.mode = y.id;
                  let A = M("div", "rh-ic");
                  A.append(
                    w
                      ? Dt("padlock")
                      : Dt(y.icon, "", y.icon.startsWith("nav-") ? He : On),
                  );
                  let T = M("div", "rh-what");
                  (T.append(
                    M("b", "", y.name),
                    M("span", "", w || y.sub?.(e) || ""),
                  ),
                    _.append(A, T),
                    E && _.append(M("div", "rh-side", E)),
                    w || _.append(M("i", "rh-go", iB)),
                    Qt(
                      _,
                      () => {
                        if (w) {
                          (i.toast(w),
                            ae(10),
                            dt.no(),
                            _.classList.remove("no"),
                            _.offsetWidth,
                            _.classList.add("no"));
                          return;
                        }
                        i.go(y.go);
                      },
                      !w,
                    ),
                    v.append(_));
                }
              };
              x();
              let b = () =>
                i.popup((y, w) => {
                  (y.classList.add("rc-pop", "cg-pop"),
                    y.append(M("div", "fx-pophead", "Who runs?")));
                  let S = M("div", "rc-grid");
                  for (let E of jo(e)) {
                    let _ = careerStatus(E),
                      A = M("div", "rc-cell" + (E === s ? " on" : "")),
                      T = M("b", "", E.name);
                    (T.append(rn(E)),
                      A.append(
                        Sn(E),
                        T,
                        M("div", "cg-mini", _.cup ? _.cup.name : "Career done"),
                        M(
                          "div",
                          "cg-mini",
                          `<i class="cg-pill ${_.state}">${Zo(_)}</i>`,
                        ),
                      ),
                      Qt(
                        A,
                        () => {
                          (w(),
                            E !== s &&
                              (dt.pick(),
                              i.fade(() => {
                                ((s = E),
                                  (e.career.who = E.id),
                                  i.race.stand(jp(E)),
                                  m(!0),
                                  x());
                              })));
                        },
                        !1,
                      ),
                      S.append(A));
                  }
                  y.append(S);
                });
              typeof c == "number" &&
                c > 0 &&
                ((o = c),
                (a = setTimeout(() => {
                  let y = o;
                  (l(),
                    dt.pick(),
                    Xe(n, `+${pe(y)}`, i.W - 470, 86, "rc-paid"),
                    h.firstChild?.classList.add("fx-bump"));
                }, 420)));
            },
            leave() {
              ((t.guest = null), l(), r || Gi(null));
            },
          },
        };
      }));
  });
}
