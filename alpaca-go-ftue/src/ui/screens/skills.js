// ui/screens/skills — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { Cp, rc } from "../../app/navigation.js";
import {
  Ae,
  Dt,
  He,
  Je,
  M,
  Qt,
  Sn,
  pe,
  rn,
  tn,
  vn,
  ys,
} from "../components.js";
import { bs, nr } from "../../data/equipment.js";
import { SKILL_CATALOG, initCatalog } from "../../data/catalog.js";
import { careerStatus, initCareerRules } from "../../systems/career.js";
import { TM, jA } from "./races.js";
var sB, rB, oB, RM, JA, AM, aB, lB, QA, tR;
export { sB, rB, oB, RM, JA, AM, aB, lB, QA, tR };
export function initialize() {
  tR = oe(() => {
    vn();
    initCatalog();
    bs();
    TM();
    initCareerRules();
    rc();
    ((sB = {
      x: -2.2,
      y: 0.58,
      z: 0.2,
      d: 4.2,
      pitch: 7,
      yaw: 7,
      fov: 27,
      near: 1,
      dof: {
        band: 0.9,
        nearRange: 1.3,
        farRange: 6,
        farMax: 0.6,
        nearMax: 0.5,
        maxBlur: 8,
      },
    }),
      (rB = -3.9),
      (oB = 0.1),
      (RM = 3),
      (JA = ["snow", "gate", "corner", "push", "breath", "sun"]),
      (AM = (i) => SKILL_CATALOG.find((t) => t.id === i)),
      (aB = {
        gate: [234, 118],
        push: [370, 118],
        breath: [500, 118],
        corner: [669, 92],
        sun: [820, 118],
        snow: [971, 118],
      }),
      (lB = (i) =>
        [...i.skills, ...(i.id === "starry" ? ["gate"] : [])]
          .filter((t, e, n) => n.indexOf(t) === e)
          .slice(0, RM)),
      (QA = (i) => {
        let { S: t, st: e, root: n } = i;
        return (
          setTimeout(
            () =>
              [
                "skill-course",
                ...JA.flatMap((s) => [
                  `skill-tile-${s}`,
                  `skill-wide-${s}`,
                  `skill-scene-${s}`,
                ]),
              ].forEach((s) =>
                Dt(s)
                  .decode()
                  .catch(() => {}),
              ),
            2500,
          ),
          {
            skills: {
              tab: null,
              keepW: 3.2,
              enter(s) {
                let r = e.herd.find((T) => T.id === s?.id) || i.who();
                t.settle(sB, 1.07, 1100);
                let o = M("div", "fx-pad");
                n.insertBefore(o, n.firstChild);
                let a = t.put(
                  r.coat,
                  rB,
                  oB,
                  0.45,
                  r.foal
                    ? {
                        scale: 0.72,
                      }
                    : {},
                );
                a.set({
                  speed: 0,
                  walk: 0,
                  joy: 0,
                  sad: 0,
                });
                let l = !1,
                  c = 0;
                ((o.onpointerdown = (T) => {
                  (o.setPointerCapture(T.pointerId), (l = !0), (c = T.clientX));
                }),
                  (o.onpointermove = (T) => {
                    l &&
                      ((a.root.rotation.y += (T.clientX - c) * 0.012),
                      (c = T.clientX));
                  }),
                  (o.onpointerup = o.onpointercancel =
                    () => {
                      l = !1;
                    }),
                  Ae(n, "Skills").prepend(Sn(r, "skp-face")));
                let h = M("div", "skp-next"),
                  u = careerStatus(r).cup,
                  d = nr(),
                  f = u
                    ? {
                        title: u.name,
                        ground: u.ground,
                        m: u.m,
                      }
                    : {
                        title: d.title,
                        ...jA(d),
                      };
                (h.append(
                  Dt("mountain-icon", "", He),
                  M("i", "", "Next race"),
                  M("b", "", f.title),
                  M("b", "", f.ground),
                  M("b", "", `${f.m}m`),
                ),
                  n.append(h));
                let p = lB(r),
                  m = M("div", "skp-track");
                m.append(Dt("skill-course"));
                let g = {};
                (p.forEach((T, N) => {
                  let C = AM(T),
                    [I, L] = aB[T],
                    k = M("div", "skp-pin");
                  ((k.style.left = I + "px"),
                    (k.style.top = L + "px"),
                    k.style.setProperty("--i", N));
                  let B = M("div", "skp-bub", `<b>${C.name}</b>`);
                  B.prepend(Dt(`skill-tile-${T}`));
                  let H = M("i", "skp-stem");
                  ((H.style.height = L - 64 + "px"),
                    (H.style.top = 64 - L + "px"),
                    k.append(H, M("u", "skp-dot"), B),
                    (B.style.top = 8 - L + "px"),
                    m.append(k),
                    (g[T] = k));
                }),
                  n.append(m));
                let v = ys(null, "skp-panel skp-take");
                v.append(M("div", "skp-phead", "Taking to the race"));
                for (let T = 0; T < RM; T++) {
                  let N = p[T],
                    C = AM(N),
                    I = M("div", "skp-slot" + (N ? "" : " none"));
                  (I.append(M("em", "skp-num", T + 1)),
                    C
                      ? (I.append(
                          Dt(`skill-tile-${N}`, "skp-tile"),
                          M(
                            "div",
                            "skp-tx",
                            `<b>${C.name}</b><span>${C.note}</span>`,
                          ),
                          Dt(`skill-scene-${N}`, "skp-scene"),
                        ),
                        Qt(I, () => {
                          let L = g[N];
                          (L.classList.remove("ping"),
                            L.offsetWidth,
                            L.classList.add("ping"));
                        }))
                      : (I.append(
                          M("i", "skp-hole"),
                          M("div", "skp-tx", "<b>Empty</b>"),
                        ),
                        Qt(I, () => Cp("A learned skill can go here"))),
                    v.append(I));
                }
                n.append(v);
                let x = ys(null, "skp-panel skp-learn");
                x.append(
                  M(
                    "div",
                    "skp-phead",
                    i.original ? "Not available yet" : "Can learn",
                  ),
                );
                let b = M("div", "skp-list"),
                  y = M("i", "skp-fade"),
                  w = JA.filter((T) => !p.includes(T)).map((T, N) => {
                    let C = AM(T),
                      I = M(
                        "div",
                        "skp-skill" +
                          (i.original ? " unavailable" : N ? "" : " on"),
                      );
                    I.dataset.id = T;
                    if (i.original) I.setAttribute("aria-disabled", "true");
                    let L = M("div", "skp-cost", `<b>${pe(C.cost)}</b>`);
                    return (
                      L.prepend(Dt("carrot-1")),
                      I.append(
                        Dt(`skill-wide-${T}`, "skp-wide"),
                        M(
                          "div",
                          "skp-tx",
                          `<b>${C.name}</b><span>${C.note}</span>`,
                        ),
                        L,
                      ),
                      !i.original &&
                        Qt(I, () => {
                          w.forEach((k) => k.classList.toggle("on", k === I));
                        }),
                      b.append(I),
                      I
                    );
                  }),
                  S = () =>
                    y.classList.toggle(
                      "on",
                      b.scrollTop + b.clientHeight < b.scrollHeight - 2,
                    );
                (b.addEventListener("scroll", S, {
                  passive: !0,
                }),
                  x.append(b, y),
                  n.append(x),
                  S());
                let E = M("div", "skp-name", r.name);
                (E.append(rn(r)), n.append(E));
                let _ = M("div", "skp-card");
                _.append(M("i", "", "Skill Pts"), M("i", "", "Race slots"));
                let A = M("b", "", pe(e.career.sp));
                (A.prepend(Dt("carrot-1")),
                  _.append(A, M("b", "", RM)),
                  n.append(_),
                  tn(n, {
                    fn: () =>
                      i.back({
                        focus: r.id,
                      }),
                  }),
                  Je(n, "LEARN", () => {}).off(
                    "Learning skills is not open yet",
                  ));
              },
              leave() {},
            },
          }
        );
      }));
  });
}
