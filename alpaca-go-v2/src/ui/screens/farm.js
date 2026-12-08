import { scoutAction } from "../../systems/scout-goals.js";
const v2Dur = (s) =>
  s >= 3600
    ? s % 3600 >= 60
      ? `${Math.floor(s / 3600)}h ${Math.ceil((s % 3600) / 60)}m`
      : `${Math.round(s / 3600)}h`
    : s >= 60
      ? `${Math.ceil(s / 60)}m`
      : `${s}s`;
// ui/screens/farm — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { P, Ue } from "../../vendor/three-runtime.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
  Dt,
  Je,
  M,
  Qt,
  Xe,
  fn,
  lo,
  pe,
  tn,
  vn,
} from "../components.js";
import { CROP_TYPES, initCatalog } from "../../data/catalog.js";
var rO, Ja, gA, oO, t0, vA, aO, lO, cO, hO, uO, xA, yA, bA, _A;
export { rO, Ja, gA, oO, t0, vA, aO, lO, cO, hO, uO, xA, yA, bA, _A };
export function initialize() {
  _A = oe(() => {
    Ue();
    vn();
    initCatalog();
    dn();
    ((rO = {
      y: 0.02,
      d: 7.2,
      pitch: 36,
      yaw: 28,
      fov: 27,
      near: 1,
      dof: {
        band: 3.2,
        nearRange: 3.4,
        farRange: 10,
        farMax: 0.42,
        nearMax: 0.5,
        maxBlur: 5,
      },
    }),
      (Ja = [0, 30, 150, 600]),
      (gA = [
        [4, -1.3, 2.25, 0.95],
        [10, 2.99, -0.39, 0],
      ]),
      (oO = {
        field1: gA,
        field2: gA,
        field3: [
          [4, 3.3, -0.76, -0.75],
          [10, 2.85, -0.1, -0.45],
        ],
      }),
      (t0 = (i, t = "0 0 32 32") => `<svg viewBox="${t}">${i}</svg>`),
      (vA = t0(
        '<rect x="12" y="0" width="8" height="6" rx="2" fill="#2a7fdc"/><circle cx="16" cy="19" r="12.5" fill="#fff" stroke="#2a8fe6" stroke-width="4.4"/><path d="M16 12v7l5 3" fill="none" stroke="#1f6fcb" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
      )),
      (aO = t0(
        '<path d="M19 1 6 18h8l-3 13 15-19h-9z" fill="#ffd83a" stroke="#e8920c" stroke-width="2.4" stroke-linejoin="round"/>',
      )),
      (lO = t0(
        '<circle cx="16" cy="16" r="14" fill="#ff6fa8" stroke="#e23f83" stroke-width="2"/><circle cx="11" cy="13" r="2.2" fill="#6b1a3c"/><circle cx="21" cy="13" r="2.2" fill="#6b1a3c"/><path d="M9 19c3 5 11 5 14 0" fill="none" stroke="#6b1a3c" stroke-width="2.6" stroke-linecap="round"/>',
      )),
      (cO = t0(
        '<path d="m16 2 4.2 9 9.8 1.2-7.2 6.7 2 9.7L16 23.8l-8.8 4.8 2-9.7L2 12.2 11.800 11z" fill="#47a6f5" stroke="#1f73d6" stroke-width="2.2" stroke-linejoin="round"/>',
      )),
      (hO = t0(
        '<path d="M5 21 17 33 41 6" fill="none" stroke="#17873a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 21 17 33 41 6" fill="none" stroke="#2cc25a" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/>',
        "-2 -2 50 42",
      )),
      (uO = (i) =>
        [
          `${aO}+${i.energy} Energy`,
          i.sp ? `${cO}+${i.sp} Skill Pts` : i.mood ? `${lO}Mood up` : null,
        ].filter(Boolean)),
      (xA = '<img src="./img/ui/coin.webp">'),
      (yA = 0.62),
      (bA = (i) => {
        let { S: t, st: e, root: n } = i;
        return {
          farm: {
            tab: null,
            keepW: 5,
            enter(s) {
              let r = s?.id && i.fields.F[s.id] ? s.id : "field1",
                o = i.B[r],
                a = i.fields,
                l = a.F[r];
              ((a.asleep = !1),
                t.settle(
                  {
                    ...rO,
                    x: o.x + 0.5,
                    z: o.z + 0.25,
                  },
                  1.08,
                  1200,
                ));
              for (let [tt, gt, ot, D] of oO[r])
                t.put(tt, o.x + gt, o.z + ot, D);
              let c = M("div", "fx-pad");
              (n.append(c),
                Ae(n, o.name, {
                  icon: "carrot-1",
                }),
                An(n, e, {
                  gems: !1,
                }));
              let h = "http://www.w3.org/2000/svg",
                u = document.createElementNS(h, "svg");
              (u.setAttribute("class", "cp-lines no-rise"), n.append(u));
              let d = M("div", "cp-marks no-rise");
              n.append(d);
              let f = l.map((tt) => {
                  let gt = document.createElementNS(h, "path");
                  u.append(gt);
                  let ot = M("div", "cp-w"),
                    D = M("div", "cp-b");
                  return (
                    ot.append(D),
                    d.append(ot),
                    {
                      p: tt,
                      dash: gt,
                      wrap: ot,
                      body: D,
                      kind: null,
                      secs: 0,
                    }
                  );
                }),
                p = (tt) => f.find((gt) => gt.p === tt),
                m = {
                  empty(tt) {
                    tt.body.innerHTML = "<i></i><i></i><i></i>";
                  },
                  grow(tt) {
                    ((tt.body.innerHTML = `<div class="cp-t">${vA}<b></b></div><div class="cp-bar"><u></u></div>`),
                      (tt.num = tt.body.querySelector("b")),
                      (tt.bar = tt.body.querySelector("u")),
                      (tt.secs = 0));
                  },
                  ripe(tt) {
                    tt.body.innerHTML = `<i></i><i></i><i></i>${hO}`;
                    for (let [gt, ot, D] of [
                      [-126, 96, 0],
                      [118, 64, 0.5],
                      [-76, 150, 0.9],
                      [96, 142, 1.3],
                    ]) {
                      let Nt = M("div", "cp-spk");
                      ((Nt.style.cssText = `left:${gt}px;top:${ot}px;animation-delay:${D}s`),
                        tt.wrap.append(Nt));
                    }
                  },
                },
                g = (tt, gt, ot) => {
                  ((tt.kind = gt),
                    (tt.wrap.className = `cp-w ${gt}`),
                    tt.dash.setAttribute(
                      "class",
                      gt === "empty" ? "cp-dash" : "cp-dash off",
                    ),
                    tt.wrap
                      .querySelectorAll(".cp-spk")
                      .forEach((D) => D.remove()),
                    tt.body.classList.remove("in"),
                    tt.body.offsetWidth,
                    m[gt](tt),
                    ot || tt.body.classList.add("in"));
                },
                v = 0,
                x = M("div", "cp-rail");
              n.append(x);
              let b = (tt) => tt.lock && e.ranchLvl < 5,
                y = CROP_TYPES.map((tt, gt) => {
                  let ot = b(tt),
                    D = M("div", "cp-card" + (ot ? " lock" : ""));
                  if (
                    (D.append(
                      Dt(tt.icon, "cp-ic"),
                      M(
                        "div",
                        "cp-nm",
                        tt.name.replace(" Carrot", "<br>Carrot"),
                      ),
                    ),
                    D.append(
                      M(
                        "div",
                        "cp-time",
                        `${vA}${v2Dur(tt.grow)}${!i.original && Ja[gt] ? `<span>${xA}${pe(Ja[gt])}</span>` : ""}`,
                      ),
                    ),
                    i.original &&
                      D.append(
                        M(
                          "div",
                          "cp-cost",
                          Ja[gt]
                            ? `${xA}${pe(Ja[gt])} / plot`
                            : "Free to plant",
                        ),
                      ),
                    ot)
                  )
                    (D.append(
                      Dt("padlock", "cp-pad"),
                      M("div", "cp-need", tt.lock),
                    ),
                      Qt(
                        D,
                        () => {
                          (dt.no(),
                            i.toast(`${tt.name} unlocks at ${tt.lock}`),
                            ae(10),
                            D.classList.remove("no"),
                            D.offsetWidth,
                            D.classList.add("no"));
                        },
                        !1,
                      ));
                  else {
                    let Nt = M("div", "cp-gives");
                    (uO(tt).forEach((Et) => Nt.append(M("div", "", Et))),
                      (D.count = M(
                        "b",
                        i.original ? "cp-owned-value" : "cp-n",
                      )),
                      fn(D.count, e.carrots[gt]),
                      D.append(Nt),
                      i.original
                        ? (() => {
                            const owned = M("div", "cp-n cp-owned");
                            owned.append(M("span", "", "Owned: "), D.count);
                            D.append(owned);
                          })()
                        : D.append(D.count),
                      D.classList.add("tap"),
                      D.addEventListener("pointerdown", (Et) => St(Et, D, gt)),
                      D.addEventListener("pointermove", (Et) => Ct(Et)),
                      D.addEventListener("pointerup", (Et) => pt(Et)),
                      D.addEventListener("pointercancel", (Et) => {
                        Et.pointerId === j?.id && Lt();
                      }));
                  }
                  return (x.append(D), D);
                }),
                w = (tt) => {
                  v !== tt && ((v = tt), dt.pick(), _());
                },
                S = () => l.filter((tt) => tt.level < 0 && !tt.busy),
                E = i.original
                  ? null
                  : Je(n, "PLANT", () => {
                      let tt = S().at(-1),
                        gt = y[v].getBoundingClientRect(),
                        ot = n.getBoundingClientRect(),
                        D = i.k;
                      $(tt, {
                        x: (gt.left - ot.left + 70 * D) / D,
                        y: (gt.top - ot.top) / D + 70,
                      });
                    });
              tn(n, {
                left: !0,
              });
              let _ = () => {
                  y.forEach((gt, ot) => gt.classList.toggle("on", v === ot));
                  let tt = a.ripe(r);
                  E?.off(
                    S().length
                      ? e.coins < Ja[v]
                        ? "Not enough coins"
                        : null
                      : tt
                        ? "Pull a ripe plot first"
                        : "Every plot is growing",
                  );
                },
                A = M("div", "cp-teach no-rise"),
                T = document.createElementNS(h, "svg"),
                N = document.createElementNS(h, "path"),
                C = document.createElementNS(h, "path");
              (T.append(N, C), A.append(T), x.before(A));
              let I = M("div", "cp-held no-rise");
              (I.append(
                Dt(CROP_TYPES[0].icon, "cp-held-c"),
                Dt("hand", "cp-held-h"),
              ),
                n.append(I));
              let L = 0,
                k = !1,
                B = () => !e.farmTaught && !k && S().length > 0,
                H = new P(),
                q = () => i.k,
                z = (tt, gt = 0.3) => {
                  let ot = t.screen(H.set(tt.x, gt, tt.z));
                  return {
                    x: ot.x / q(),
                    y: ot.y / q(),
                  };
                },
                G = (tt, gt) => {
                  let ot = z(tt, 0.1),
                    D = M("div", `cp-puff ${gt}`);
                  ((D.style.left = ot.x + "px"), (D.style.top = ot.y + "px"));
                  for (let Nt = 0; Nt < 9; Nt++) {
                    let Et = M("i"),
                      U = Nt * 2.4,
                      R = 54 + (Nt % 3) * 34;
                    (Et.style.setProperty("--x", Math.cos(U) * R + "px"),
                      Et.style.setProperty(
                        "--y",
                        Math.sin(U) * R * 0.5 - 30 + "px",
                      ),
                      D.append(Et));
                  }
                  (n.append(D), setTimeout(() => D.remove(), 700));
                },
                O = (tt) => {
                  let gt = a.pull(tt);
                  if (gt == null) return;
                  let ot = CROP_TYPES[gt],
                    D = z(tt),
                    Nt = Math.min(ot.yield, 4),
                    Et = y[gt].count;
                  ((e.carrots[gt] += ot.yield), e.missions.harvest++, scoutAction(e, "harvests"));
                  for (let U = 0; U < Nt; U++)
                    lo(n, ot.icon, D.x + (U - (Nt - 1) / 2) * 34, D.y, Et, {
                      size: 82,
                      delay: U * 70,
                      ms: 640,
                      spin: 70,
                      onland: () => {
                        (dt.coin(gt + 2 + U),
                          U === Nt - 1 && fn(Et, e.carrots[gt]));
                      },
                    });
                  (Xe(n, `+${ot.yield}`, D.x, D.y - 54, "cp-plus"),
                    G(tt, "dirt"),
                    dt.pull(),
                    ae(8),
                    g(p(tt), "empty"),
                    _());
                },
                $ = (tt, gt) => {
                  if (!tt || tt.level >= 0 || tt.busy) return !1;
                  let ot = v;
                  if (e.coins < Ja[ot])
                    return (dt.no(), i.toast("Not enough coins"), _(), !1);
                  Ja[ot] && i.pay(Ja[ot]);
                  let D = z(tt, 0.1),
                    Nt = () => {
                      ((tt.busy = !1),
                        a.plant(tt, ot),
                        !K &&
                          (G(tt, "dirt"),
                          dt.sow(),
                          ae(5),
                          g(p(tt), "grow"),
                          _()));
                    };
                  if (
                    (Ja[ot] &&
                      Xe(n, `${xA}-${pe(Ja[ot])}`, D.x, D.y - 90, "cp-spent"),
                    (e.farmTaught = !0),
                    gt)
                  ) {
                    let Et = M("div", "cp-spot no-rise");
                    ((Et.style.left = D.x + "px"),
                      (Et.style.top = D.y + "px"),
                      n.append(Et),
                      (tt.busy = !0),
                      _(),
                      lo(n, CROP_TYPES[ot].icon, gt.x, gt.y, Et, {
                        size: 96,
                        ms: 380,
                        arc: 110,
                        spin: 30,
                        onland: () => {
                          (Et.remove(), Nt());
                        },
                      }));
                  } else Nt();
                  return !0;
                },
                K = !1,
                it = null,
                et = !1,
                st = (tt) => {
                  let gt = i.ranch.el.getBoundingClientRect();
                  return [tt.clientX - gt.left, tt.clientY - gt.top];
                },
                W = (tt, gt) => {
                  for (let ot of f)
                    if (ot.kind === "ripe") {
                      let D = z(ot.p, yA),
                        Nt = tt / q(),
                        Et = gt / q();
                      if (
                        Math.abs(Nt - D.x) < 74 &&
                        Et > D.y - 104 &&
                        Et < D.y + 14
                      )
                        return ot.p;
                    }
                  for (let ot of [0, 30 * q()]) {
                    let D = t.ground(tt, gt + ot),
                      Nt = D && a.at(r, D.x, D.z);
                    if (Nt) return Nt;
                  }
                  return null;
                };
              (c.addEventListener("pointerdown", (tt) => {
                if (it != null || j) return;
                ((it = tt.pointerId),
                  (et = !1),
                  c.setPointerCapture(tt.pointerId));
                let [gt, ot] = st(tt),
                  D = W(gt, ot);
                D && a.stageOf(D) === 2 && ((et = !0), O(D));
              }),
                c.addEventListener("pointermove", (tt) => {
                  if (tt.pointerId !== it) return;
                  let [gt, ot] = st(tt),
                    D = W(gt, ot);
                  D && a.stageOf(D) === 2 && ((et = !0), O(D));
                }),
                c.addEventListener("pointerup", (tt) => {
                  if (tt.pointerId !== it || ((it = null), et)) return;
                  let [gt, ot] = st(tt),
                    D = W(gt, ot);
                  if (!D) return;
                  if (D.level < 0) {
                    if (i.original)
                      i.toast("Drag a crop card onto an empty plot.");
                    else $(D) || Y();
                    return;
                  }
                  let Nt = p(D);
                  Nt.kind === "grow" &&
                    (i.toast(`Ready in ${Nt.secs}s`),
                    Nt.body.classList.remove("in", "poke"),
                    Nt.body.offsetWidth,
                    Nt.body.classList.add("poke"));
                }),
                c.addEventListener("pointercancel", () => {
                  it = null;
                }));
              let Y = () => {
                  if (!E) return;
                  (E.classList.remove("no"),
                    E.offsetWidth,
                    E.classList.add("no"));
                },
                j = null,
                Mt = null,
                _t = null,
                Pt = (tt) => {
                  let gt = n.getBoundingClientRect();
                  return [
                    (tt.clientX - gt.left) / q(),
                    (tt.clientY - gt.top) / q(),
                  ];
                },
                Xt = (tt, gt) => {
                  Mt.style.transform = `translate(${tt}px, ${gt}px)`;
                },
                rt = (tt) => {
                  if (_t !== tt) {
                    _t = tt;
                    for (let gt of f)
                      gt.kind === "empty" &&
                        gt.dash.setAttribute(
                          "class",
                          `cp-dash hot${gt.p === tt ? " over" : ""}`,
                        );
                    tt && (dt.tick?.(1), ae(4));
                  }
                };
              function St(tt, gt, ot) {
                j ||
                  it != null ||
                  (w(ot),
                  (k = !0),
                  gt.setPointerCapture(tt.pointerId),
                  (j = {
                    id: tt.pointerId,
                    i: ot,
                    x0: tt.clientX,
                    y0: tt.clientY,
                    live: !1,
                  }));
              }
              function Ct(tt) {
                if (tt.pointerId !== j?.id) return;
                let [gt, ot] = Pt(tt);
                if (!j.live) {
                  if (Math.hypot(tt.clientX - j.x0, tt.clientY - j.y0) < 10)
                    return;
                  ((j.live = !0),
                    (Mt = M("div", "cp-ghost")),
                    Mt.append(Dt(CROP_TYPES[j.i].icon)),
                    n.append(Mt),
                    dt.whoosh?.(),
                    rt(null));
                }
                Xt(gt, ot);
                let [D, Nt] = st(tt),
                  Et = W(D, Nt);
                rt(Et && Et.level < 0 && !Et.busy ? Et : null);
              }
              function Lt() {
                let tt = Mt,
                  gt = j;
                ((j = null), (Mt = null), (k = !1), (_t = null));
                for (let ot of f)
                  ot.kind === "empty" &&
                    ot.dash.setAttribute("class", "cp-dash");
                return (tt?.remove(), gt);
              }
              function pt(tt) {
                if (tt.pointerId !== j?.id) return;
                let gt = _t,
                  ot = Mt,
                  D = j,
                  Nt = y[j.i];
                if (!D.live) {
                  Lt();
                  return;
                }
                if (((Mt = null), Lt(), gt && $(gt))) {
                  ot.remove();
                  return;
                }
                let Et = Nt.getBoundingClientRect(),
                  U = n.getBoundingClientRect(),
                  R = new DOMMatrix(getComputedStyle(ot).transform);
                (ot.animate(
                  [
                    {
                      transform: `translate(${R.e}px, ${R.f}px)`,
                    },
                    {
                      transform: `translate(${(Et.left - U.left + 60) / q()}px, ${(Et.top - U.top + 60) / q()}px) scale(.5)`,
                      opacity: 0.2,
                    },
                  ],
                  {
                    duration: 220,
                    easing: "ease-in",
                  },
                ),
                  setTimeout(() => ot.remove(), 240));
              }
              let Ut = (tt, gt) => {
                let ot = "";
                return (
                  tt.forEach((D, Nt) => {
                    let Et = tt[(Nt + tt.length - 1) % tt.length],
                      U = tt[(Nt + 1) % tt.length],
                      R = (J) => {
                        let V = Math.hypot(J.x - D.x, J.y - D.y),
                          Q = Math.min(gt / V, 0.45);
                        return `${(D.x + (J.x - D.x) * Q).toFixed(1)} ${(D.y + (J.y - D.y) * Q).toFixed(1)}`;
                      };
                    ot += `${Nt ? "L" : "M"}${R(Et)}Q${D.x.toFixed(1)} ${D.y.toFixed(1)} ${R(U)}`;
                  }),
                  ot + "Z"
                );
              };
              (t.onFrame((tt) => {
                for (let ot of f) {
                  let D = ot.p,
                    Nt = a.stageOf(D),
                    Et = Nt < 0 ? "empty" : Nt === 2 ? "ripe" : "grow";
                  Et !== ot.kind && (g(ot, Et, ot.kind === null), _());
                  let U =
                    Et === "empty"
                      ? (() => {
                          let R = t.screen(H.set(D.far[0], 0.02, D.far[1]));
                          return {
                            x: R.x / q(),
                            y: R.y / q(),
                          };
                        })()
                      : z(D, yA);
                  if (
                    ((ot.wrap.style.transform = `translate(${U.x.toFixed(1)}px, ${U.y.toFixed(1)}px)`),
                    Et === "empty" &&
                      ot.dash.setAttribute(
                        "d",
                        Ut(
                          D.corners.map((R) => {
                            let J = t.screen(H.set(R[0], 0.02, R[1]));
                            return {
                              x: J.x / q(),
                              y: J.y / q(),
                            };
                          }),
                          26,
                        ),
                      ),
                    Et === "grow")
                  ) {
                    let R = Math.max(0, CROP_TYPES[D.level].grow - D.t),
                      J = Math.ceil(R);
                    (J !== ot.secs &&
                      ((ot.secs = J), (ot.num.textContent = v2Dur(J))),
                      (ot.bar.style.width =
                        (1 - R / CROP_TYPES[D.level].grow) * 100 + "%"));
                  }
                }
                let gt = B() && t.tw == null;
                if (
                  (A.classList.toggle("on", gt),
                  I.classList.toggle("on", gt),
                  gt)
                ) {
                  L += tt;
                  let ot = l.filter((It) => It.level < 0).at(-1),
                    D = y[v].getBoundingClientRect(),
                    Nt = n.getBoundingClientRect(),
                    Et = {
                      x: (D.left - Nt.left + D.width * 0.6) / q(),
                      y: (D.top - Nt.top) / q() + 40,
                    },
                    U = z(ot, 0.04),
                    R = {
                      x: Et.x + (U.x - Et.x) * 0.62,
                      y: Et.y - (Et.y - U.y) * 0.16,
                    },
                    J = (It) => {
                      let kt = 1 - It;
                      return {
                        x: kt * kt * Et.x + 2 * kt * It * R.x + It * It * U.x,
                        y: kt * kt * Et.y + 2 * kt * It * R.y + It * It * U.y,
                      };
                    },
                    V = J(0.86),
                    Q = J(0.84),
                    bt = Math.atan2(V.y - Q.y, V.x - Q.x),
                    Tt = (It, kt) =>
                      `${(V.x + Math.cos(bt + kt) * It).toFixed(1)} ${(V.y + Math.sin(bt + kt) * It).toFixed(1)}`,
                    at = {
                      x: Et.x + (R.x - Et.x) * 0.86,
                      y: Et.y + (R.y - Et.y) * 0.86,
                    };
                  (N.setAttribute(
                    "d",
                    `M${Et.x.toFixed(1)} ${Et.y.toFixed(1)}Q${at.x.toFixed(1)} ${at.y.toFixed(1)} ${V.x.toFixed(1)} ${V.y.toFixed(1)}`,
                  ),
                    C.setAttribute(
                      "d",
                      `M${Tt(46, 0)}L${Tt(34, 2.3)}L${Tt(34, -2.3)}Z`,
                    ));
                  let ct = (L % 2.6) / 2.6,
                    Ft = Math.min(1, ct / 0.72),
                    $t = J(0.18 + 0.56 * Ft * Ft * (3 - 2 * Ft));
                  ((I.style.transform = `translate(${$t.x.toFixed(1)}px, ${$t.y.toFixed(1)}px)`),
                    (I.style.opacity =
                      ct < 0.08 ? ct / 0.08 : ct > 0.88 ? (1 - ct) / 0.12 : 1));
                }
              }),
                (a.onRipe = (tt) => {
                  a.F[r].includes(tt) &&
                    (dt.passed?.(), ae(6), g(p(tt), "ripe"), _());
                }));
              for (let tt of f) {
                let gt = a.stageOf(tt.p);
                g(tt, gt < 0 ? "empty" : gt === 2 ? "ripe" : "grow", !0);
              }
              (_(),
                (this.done = () => {
                  ((K = !0), (a.onRipe = null));
                }));
            },
            leave() {
              (this.done?.(), i.paintHub?.());
            },
          },
        };
      }));
  });
}
