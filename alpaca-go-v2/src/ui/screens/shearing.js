import { scoutAction } from "../../systems/scout-goals.js";
import { WOOL_PER_SHEAR, woolPerShear } from "../../data/balance-v2.js";
import { tM } from "../../systems/breeding-rank.js";
// ui/screens/shearing — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { P, Re, Ue } from "../../vendor/three-runtime.js";
import { $b, nT, qb } from "../../scenes/alpaca/rig.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
  Dt,
  Fr,
  Je,
  M,
  Sn,
  Xe,
  fn,
  lo,
  pe,
  rn,
  tn,
  vn,
  ys,
} from "../components.js";
import { gameDate, initClock } from "../../platform/clock.js";
import { ix, rM } from "../../scenes/fleece.js";
import { cA, lr, lx } from "../../scenes/particles.js";
import { cx, dA } from "../../scenes/wool-patterns.js";
import { D3_BALANCE } from "../../data/progression.js";
var fA, Au, fM, pM, QU, tO, eO, nO, iO, sO, pA, mA;
export { fA, Au, fM, pM, QU, tO, eO, nO, iO, sO, pA, mA };
export function initialize() {
  mA = oe(() => {
    Ue();
    initClock();
    vn();
    dn();
    rM();
    cA();
    qb();
    dA();
    ((fA = {
      lilac: ["Lilac Wool", 45],
      cream: ["Cream Wool", 30],
      cocoa: ["Cocoa Wool", 60],
    }),
      (Au = WOOL_PER_SHEAR),
      (fM = 6),
      (pM = 0.72),
      (QU = 2.1),
      (tO = 1e3),
      (eO = 450),
      (nO = -0.42),
      (iO = 2),
      (sO = 716),
      (pA = (i) => {
        let { S: t, st: e, root: n } = i,
          s = new lx(i.ranch.world.atlas, i.post),
          r = t.scene,
          o = new Map(),
          a = (h) => (
            o.has(h) ||
              o.set(
                h,
                new ix(h, {
                  shells: 22,
                  furLen: 0.03,
                  view: new P(-Math.sin(pM), 0.12, Math.cos(pM)).normalize(),
                }),
              ),
            o.get(h)
          ),
          l = null;
        function c(h) {
          let u = e.herd.find((mt) => mt.id === h?.id) ?? i.who() ?? e.herd[0],
            d = fA[u.wool] ? u.wool : "cream",
            [f] = fA[d],
            p = () => i.k;
          const d3 = i.session;
          const yieldCount = d3 ? D3_BALANCE.woolYield : woolPerShear();
          const back = () =>
            d3 ? i.go("journey", { view: "home" }) : i.back();
          if (d3 && (!d3.progression().wool || d3.woolWait(u.id) > 0)) {
            back();
            return;
          }
          // v2: wool needs time to regrow (2 h racing, 6 h retired).
          if (!d3 && tM(u) > 0) {
            const ready = e.herd.find((x) => tM(x) === 0);
            if (ready && !h?.id) u = ready;
            else {
              i.home.toast?.(`${u.name}'s wool is still growing`);
              back();
              return;
            }
            d = fA[u.wool] ? u.wool : "cream";
            [f] = fA[d];
          }
          ((t.scene = s.scene), s.enter(t.H), t.settle(lr, 1.05, 1400));
          let m = t.put(u.coat, 0, 0, pM),
            g = a(m);
          ((m.jump.most = 0.7),
            g.meshes.forEach((mt) => {
              mt.visible = !0;
            }),
            g.reset(),
            m.set({
              joy: 0,
              sad: 0,
              walk: 0,
              speed: 0,
            }),
            (m.faceRoll = m.earLift = m.facePitch = 0),
            (m.faceYaw = nO));
          let v = m.U.uHaloCut.value;
          m.U.uHaloCut.value = iO;
          let x = (l = {
            who: u,
            a: m,
            F: g,
            mode: "pet",
            love: 0,
            hearts: 0,
            heartCd: 0,
            snipped: 0,
            wool: 0,
            paid: 0,
            landed: 0,
            sold: 0,
            soldFor: 0,
            ready: d3 ? 0 : i.orders.ready(),
            auto: null,
            closed: !1,
          });
          ((i.shearLive = x),
            Ae(n, "Shearing", {
              icon: "scissors-open",
            }),
            An(n, e, {
              gems: !1,
            }));
          let b = M("div", "sd-who"),
            y = M("b", "", `<span>${u.name}</span>`),
            w = M(
              "div",
              "sd-rank",
              d3
                ? `Generation<u>${u.generation || 1}</u>`
                : u.rating == null ? "" : `Rank<u>${u.rating}</u>`,
            );
          (!d3 && u.rating == null && (w.style.display = "none"), w.append(rn(u)), b.append(Sn(u), y, w), n.append(b));
          let S = ys(null, "sd-card " + d),
            E = M("div", "sd-h", "<span></span>"),
            _ = M("div", "sd-slot"),
            A = M("div", "sd-love", "<i></i>"),
            T = A.firstChild,
            N = [];
          for (let mt = 0; mt < fM; mt++) {
            let Bt = Dt("heart");
            (N.push(Bt), A.append(Bt));
          }
          let C = Fr("sd-fleece");
          _.append(A, C);
          let I = M("div", "sd-line"),
            L = M("div", "sd-pay"),
            k = M("b"),
            B = M("b"),
            H = M("div", "sd-wt", `${f.split(" ")[0]}<br>Wool x`);
          H.append(k);
          let q = Dt("icon-silo"),
            z = M("div", "sd-gain", "+");
          (z.append(B),
            L.append(Dt("wool-" + d), H, M("i", "sd-arrow"), q, z),
            S.append(E, _, I, L),
            n.append(S));
          let G = tn(n, { fn: back }),
            O = Je(
              n,
              '<img class="sd-lock" src="./img/feature/padlock.webp" draggable="false"><span>SHEAR</span>',
              () => {
                x.mode === "ready"
                  ? It()
                  : x.mode === "shear"
                    ? performance.now() >= x.armed && ie()
                    : x.mode === "done" && back();
              },
              "sd-act",
            ),
            $ = O.lastChild,
            K = O.firstChild;
          O.off(`Rub ${u.name} until all six hearts are full`);
          let it = Dt("hand", "sd-hand"),
            et = Dt("scissors-open", "sd-cut"),
            st = Dt("scissors-shut", "sd-cut off"),
            W = M(
              "div",
              "sd-tool",
              '<i class="sd-wob a"><b></b><b></b></i><i class="sd-wob b"><b></b><b></b></i>',
            );
          (W.append(it, et, st), n.append(W));
          let Y = M("div", "fx-pad sd-pad");
          n.insertBefore(Y, n.firstChild);
          let j = new cx(n, Y, m.coat, sO),
            Mt = (mt, Bt) => {
              let jt = mt.firstChild;
              mt.style.fontSize = "";
              let ge = jt.offsetWidth;
              ge > Bt &&
                (mt.style.fontSize =
                  (parseFloat(getComputedStyle(mt).fontSize) * Bt) / ge + "px");
            },
            _t = (mt, Bt) => {
              ((E.firstChild.textContent = mt),
                Mt(E, 590),
                (I.textContent = Bt));
            },
            Pt = (mt) => {
              if (d3) mt = yieldCount;
              ((k.num = mt), (k.textContent = mt));
            },
            Xt = () => {
              (C.set(d3 ? x.snipped / g.total : x.wool / yieldCount),
                x.mode === "shear" &&
                  x.wool &&
                  (I.textContent = `${f} ${x.wool} / ${yieldCount}${d3 ? " · finish to collect" : ""}`));
            },
            rt = (mt) => {
              (S.classList.remove("in"),
                S.classList.add("out"),
                setTimeout(() => {
                  x.closed ||
                    (mt(), S.classList.remove("out"), S.classList.add("in"));
                }, 150));
            };
          (Mt(y, 190),
            _t(
              d3 ? `Calm ${u.name} for shearing` : `Pet ${u.name}`,
              d3 ? "Rub until all six hearts are full" : "Rub to make friends",
            ),
            (A.style.display = ""),
            (C.style.display = "none"),
            (et.style.display = st.style.display = "none"),
            Pt(yieldCount),
            fn(B, d3 ? 0 : yieldCount));
          let St = (mt) => {
              // D3 pays the complete fleece atomically in session.shear below.
              // Flying pieces remain visual; leaving early cannot farm partial wool.
              if (d3) return;
              let Bt = i.orders.addWool(d, mt);
              ((x.sold += Bt.sold), (x.soldFor += Bt.coins));
            },
            Ct = () => {
              let mt = x.wool - x.paid;
              mt > 0 && ((x.paid = x.wool), St(mt));
            },
            Lt = () => {
              x.paid < x.wool && (x.paid++, St(1));
            },
            pt = [0, 1, 2].map((mt) => {
              let Bt = M("i", "sd-stop");
              return ((Bt.style.top = 196 + mt * 124 + "px"), n.append(Bt), Bt);
            }),
            Ut = (mt, Bt, jt = "") => {
              let ge = M("i", "sd-spark " + jt),
                Le = Math.random() * 6.28,
                Rn = 34 + Math.random() * 56;
              ((ge.style.left = mt + "px"),
                (ge.style.top = Bt + "px"),
                ge.style.setProperty("--x", Math.cos(Le) * Rn + "px"),
                ge.style.setProperty("--y", Math.sin(Le) * Rn + "px"),
                ge.addEventListener("animationend", () => ge.remove()),
                n.append(ge));
            },
            tt = (mt, Bt) => {
              let jt = M("i", "sd-flash");
              ((jt.style.left = mt + "px"),
                (jt.style.top = Bt + "px"),
                jt.addEventListener("animationend", () => jt.remove()),
                n.append(jt));
              for (let ge = 0; ge < 5; ge++) Ut(mt, Bt);
            },
            gt = (mt, Bt, jt) => {
              let ge = pt[jt % 3];
              (Ut(mt, Bt, "big"),
                Ut(mt, Bt),
                dt.puff(),
                lo(n, "wool-" + d, mt, Bt, ge, {
                  size: 92,
                  ms: 460 + Math.random() * 120,
                  arc: 90 + Math.random() * 80,
                  spin: 24,
                  onland: () => {
                    if (x.closed) return;
                    (++x.landed, !d3 && !x.kept && fn(B, x.landed, 260));
                    let Le = n.getBoundingClientRect(),
                      Rn = ge.getBoundingClientRect(),
                      an = Le.height / 852 || 1,
                      Cn = (Rn.left - Le.left) / an,
                      ti = (Rn.top - Le.top) / an;
                    (tt(Cn, ti),
                      dt.coin(jt % 12),
                      lo(n, "wool-" + d, Cn, ti, q, {
                        size: 60,
                        delay: 60,
                        ms: 420,
                        arc: 40,
                        spin: 90,
                        onland: () => {
                          x.closed || Lt();
                        },
                      }));
                  },
                }));
            },
            ot = !1,
            D = !1,
            Nt = 0,
            Et = 0,
            U = 0,
            R = 0,
            J = (mt) => {
              let Bt = t.R.el.getBoundingClientRect();
              return [mt.clientX - Bt.left, mt.clientY - Bt.top];
            };
          (Y.addEventListener("pointerdown", (mt) => {
            (Y.setPointerCapture(mt.pointerId),
              (ot = !0),
              ([Nt, Et] = J(mt)),
              (U = Nt),
              (R = Et),
              (D = mt.pointerType === "mouse"),
              (x.mode !== "shear" || x.auto) && at());
          }),
            Y.addEventListener("pointermove", (mt) => {
              (([Nt, Et] = J(mt)), (D = mt.pointerType === "mouse"));
            }),
            Y.addEventListener("pointerleave", () => {
              D = !1;
            }));
          let V = () => {
            ot = !1;
          };
          (Y.addEventListener("pointerup", V),
            Y.addEventListener("pointercancel", V));
          let Q = new P(),
            bt = new P(),
            Tt = new P(0.13, 0.36, 0.1),
            at = () => {
              x.mode !== "done" &&
                g.under(t.camera, Nt, Et, t.W, t.H, 66 * p()).length &&
                Ft(0.012);
            },
            ct = (mt) => {
              let Bt = t.screen(
                bt.copy(m.rig.b.head.bone.getWorldPosition(Q)).add(Tt),
              );
              Xe(
                n,
                '<img src="./img/feature/heart.webp">',
                Bt.x / p() + 60 + Math.random() * 170,
                Bt.y / p() + 40 - Math.random() * 90,
                "fx-heart",
              ).style.setProperty("--s", mt);
            },
            Ft = (mt) => {
              if (x.mode !== "pet") return;
              ((x.love = Math.min(1, x.love + mt)),
                (T.style.width = x.love * 100 + "%"));
              let Bt = Math.floor(x.love * fM + 1e-6);
              for (; x.hearts < Bt;)
                (N[x.hearts].classList.add("on"),
                  x.hearts++,
                  dt.heartUp(x.hearts - 1),
                  ae(12),
                  ct(1.5));
              x.hearts >= fM && $t();
            },
            $t = () => {
              ((x.mode = "ready"),
                dt.hum(0.1),
                ae(30),
                m.set({
                  joy: 1,
                }),
                A.classList.add("full"),
                (I.textContent = d3
                  ? "Ready! Shearing starts next."
                  : `${u.name} trusts you!`),
                O.off(),
                K.classList.add("fall"),
                setTimeout(() => K.remove(), 420),
                (x.timer = setTimeout(It, tO)));
            },
            It = () => {
              if (x.mode === "ready") {
                (clearTimeout(x.timer),
                  (x.mode = "shear"),
                  (x.armed = performance.now() + eO),
                  dt.swoop(),
                  dt.shing(),
                  ae(10),
                  m.set({
                    joy: 0,
                  }),
                  (m.jump.still = !0),
                  W.classList.add("swap"),
                  (it.style.display = "none"),
                  (et.style.display = st.style.display = ""));
                for (let mt = 0; mt < 6; mt++) Ut(ye / p(), kn / p());
                rt(() => {
                  ((A.style.display = "none"),
                    (C.style.display = ""),
                    _t(`Shear ${u.name}`, "Drag the scissors over the fleece"),
                    ($.textContent = "SHEAR ALL"),
                    (B.num = void 0),
                    fn(B, d3 ? 0 : x.landed),
                    Pt(x.wool),
                    Xt());
                });
              }
            },
            kt = 0,
            Z = 0,
            ht = 0,
            xt = 0,
            X = (mt, Bt) => {
              let jt = M("i", "sd-fleck " + d),
                ge = Math.random() * 6.28,
                Le = 60 + Math.random() * 90;
              ((jt.style.left = mt + "px"),
                (jt.style.top = Bt + "px"),
                jt.style.setProperty("--x", Math.cos(ge) * Le + "px"),
                jt.style.setProperty(
                  "--y",
                  Math.sin(ge) * Le * 0.7 - 30 + "px",
                ),
                jt.addEventListener("animationend", () => jt.remove()),
                n.append(jt));
            },
            wt = (mt) => {
              let Bt = 0;
              for (let ge of mt) {
                if (!g.clip(ge)) continue;
                (x.snipped++, Bt++);
                let Le = t.screen(g.worldOf(ge, Q));
                ((kt = Le.x / p()), (Z = Le.y / p()));
              }
              if (!Bt) return;
              (xt <= 0 && ((xt = 0.05), X(kt, Z), X(kt, Z)),
                ht <= 0 && ((ht = 0.15), dt.snip(), ae(5)));
              let jt = Math.min(
                yieldCount,
                Math.round((x.snipped / g.total) * yieldCount),
              );
              for (; x.wool < jt;) (x.wool++, gt(kt, Z, x.wool), Pt(x.wool));
              (Xt(),
                m.set({
                  joy: Math.min(0.85, 0.3 + x.snipped / g.total),
                }),
                g.left === 0 && lt());
            },
            lt = () => {
              if (x.banked) return;
              if (d3 && d3.shear(u.id) === false) {
                back();
                return;
              }
              x.banked ||
                ((x.banked = !0),
                (x.auto = null),
                !d3 && e.missions.shear++, scoutAction(e, "shears"),
                !d3 && (u.shornAt = gameDate().getTime()),
                O.off("Nearly there"),
                (x.timer = setTimeout(Ot, 480)));
            },
            Ot = () => {
              ((x.mode = "done"),
                (m.jump.still = !1),
                dt.fanfare(),
                dt.hum(0.35),
                ae(40),
                m.set({
                  joy: 0,
                }),
                nT(m),
                (m.onShed = Kt),
                (et.style.display = st.style.display = "none"),
                (W.style.display = "none"),
                Y.classList.add("free"),
                G.classList.add("gone"));
              let mt = t.screen(m.rig.b.head.bone.getWorldPosition(Q));
              Ct();
              if (d3) fn(B, yieldCount);
              let Bt = !d3 && i.orders.ready() > x.ready;
              (Xe(
                n,
                `<img src="./img/feature/wool-${d}.webp">+${x.wool}`,
                mt.x / p() + 270,
                mt.y / p() + 10,
                "fx-gain big",
              ),
                x.sold &&
                  (Xe(
                    n,
                    `<img src="./img/ui/coin.webp">+${pe(x.soldFor)}`,
                    mt.x / p() + 270,
                    mt.y / p() + 80,
                    "fx-gain gold",
                  ),
                  (x.kept = !0),
                  (B.num = void 0),
                  fn(B, x.wool - x.sold)));
              let jt = d3
                ? `Wool stored · regrows in ${u.retired ? "6h" : "2h"}`
                : x.sold
                  ? `Silo full: ${x.sold} sold`
                  : Bt
                    ? "Rosa's wool order is ready!"
                    : `${f} went to the Silo`;
              rt(() => {
                (_t("All shorn!", jt),
                  ($.textContent = "DONE"),
                  O.off(),
                  O.classList.add("sd-go"));
              });
            },
            zt = Math.random() * 6.28,
            Rt = 0,
            Kt = (mt, Bt) => {
              let jt = t.screen(m.rig.b.body.bone.getWorldPosition(Q)),
                ge = t.screen(m.rig.b.head.bone.getWorldPosition(Q)),
                Le = jt.x / p(),
                Rn = jt.y / p(),
                an = ge.x / p(),
                Cn = ge.y / p() - 30;
              for (let ti = Math.round(0.6 + mt * 1.1); ti > 0; ti--) {
                do zt += 2.4;
                while (Math.sin(zt) > 0.6);
                let hi = Math.cos(zt),
                  mn = Math.sin(zt) * 0.85 - 0.2,
                  yn = null,
                  zn = -1e9;
                for (let ei = 0; ei < 48; ei++) {
                  let Wr = t.screen(
                      g.worldOf(Math.floor(Math.random() * g.n), Q),
                    ),
                    fo = Wr.x / p(),
                    oa = Wr.y / p(),
                    Lc = (fo - Le) * hi + (oa - Rn) * mn;
                  Lc > zn &&
                    Math.hypot(fo - an, oa - Cn) > 130 &&
                    ((zn = Lc), (yn = [fo, oa]));
                }
                if (!yn) continue;
                let xi = (560 + Math.random() * 380) * (0.7 + 0.3 * mt);
                j.toss(yn[0] + hi * 44, yn[1] + mn * 44, hi * xi, mn * xi);
              }
              (mt > 0.3 &&
                j.swish(
                  Le + Bt * (190 + Math.random() * 30),
                  (Rt++ % 2 ? Cn + 30 : Rn) + (Math.random() - 0.5) * 40,
                  Bt,
                  120 + mt * 90,
                ),
                dt.puff());
            },
            ie = () => {
              if (x.auto) return;
              let mt = [];
              for (let Bt = 0; Bt < g.n; Bt++)
                if (g.isLong(Bt)) {
                  let jt = t.screen(g.worldOf(Bt, Q));
                  mt.push({
                    i: Bt,
                    x: jt.x,
                    row: Math.round(jt.y / (70 * p())),
                  });
                }
              (mt.sort(
                (Bt, jt) =>
                  Bt.row - jt.row || (Bt.row % 2 ? jt.x - Bt.x : Bt.x - jt.x),
              ),
                (x.auto = {
                  left: mt,
                  pace: mt.length / 3.4,
                  owed: 0,
                }),
                O.off("The scissors are on it"),
                ($.textContent = "SHEARING"));
            },
            me = 0,
            ye = t.W / 3,
            kn = t.H / 3,
            Qn = 0,
            Ht = (mt) => {
              ((me += mt),
                (ht -= mt),
                (xt -= mt),
                s.update(mt),
                g.update(mt),
                (m.look.ty = Re.clamp(m.look.ty, -0.14, 0.14)),
                (m.look.tp = Re.clamp(m.look.tp, -0.1, 0.06)));
              let Bt = t.screen(
                  bt.copy(m.rig.b.head.bone.getWorldPosition(Q)).add(Tt),
                ),
                jt = ye,
                ge = kn,
                Le = 0,
                Rn = 0,
                an = !1,
                Cn = Math.hypot(Nt - U, Et - R),
                ti = 0;
              if (x.mode === "pet" || x.mode === "ready") {
                let mn = ot && g.under(t.camera, Nt, Et, t.W, t.H, 66 * p());
                (ot
                  ? ((jt = Nt),
                    (ge = Et),
                    (Le = Math.sin(me * 16) * 7),
                    mn.length
                      ? ((an = !0),
                        mn.slice(0, 6).forEach((yn) => g.press(yn, 0.9)),
                        Ft(Cn / (t.H * QU)),
                        mt > 0 &&
                          (ti = Math.min(1, Math.sqrt(Cn / mt / t.H / 2.2))),
                        x.mode === "pet" &&
                          m.set({
                            joy: 0.85,
                          }),
                        (m.faceRoll = Math.sin(me * 9) * 0.12),
                        (m.earLift = 0.5),
                        (m.facePitch = -0.1),
                        Cn > 1 &&
                          x.heartCd <= me &&
                          ((x.heartCd = me + 0.3),
                          ct(0.8 + Math.random() * 0.6)))
                      : x.mode === "pet" &&
                        m.set({
                          joy: 0,
                        }))
                  : ((m.faceRoll *= 0.92),
                    (m.earLift *= 0.92),
                    (m.facePitch *= 0.92),
                    x.mode === "pet" &&
                      m.set({
                        joy: 0,
                      }),
                    D
                      ? ((jt = Nt), (ge = Et))
                      : ((jt = Bt.x + Math.sin(me * 4.6) * 34 * p()),
                        (ge = Bt.y + Math.cos(me * 9.2) * 7 * p()),
                        (Le = Math.sin(me * 4.6) * 7))),
                  (it.style.opacity = x.mode === "ready" && !ot && !D ? 0 : 1));
              } else if (x.mode === "shear") {
                if (
                  ((m.faceRoll *= 0.92),
                  (m.earLift *= 0.92),
                  (m.facePitch *= 0.92),
                  x.auto)
                ) {
                  let yn = x.auto;
                  yn.owed += yn.pace * mt;
                  let zn = Math.floor(yn.owed);
                  ((yn.owed -= zn),
                    wt(yn.left.splice(0, zn).map((ei) => ei.i)));
                  let xi = yn.left[0];
                  if (xi) {
                    let ei = t.screen(g.worldOf(xi.i, Q));
                    ((jt = ei.x), (ge = ei.y));
                  }
                  Rn = 1;
                } else if (ot) {
                  if (
                    ((jt = Nt), (ge = Et), (Rn = 1), Cn > 0.5 && !m.jump.clip)
                  ) {
                    let yn = (g.left < g.total * 0.1 ? 110 : 66) * p(),
                      zn = Math.min(4, Math.ceil(Cn / (40 * p())));
                    for (let xi = 1; xi <= zn; xi++) {
                      let ei = xi / zn,
                        Wr = g
                          .under(
                            t.camera,
                            U + (Nt - U) * ei,
                            R + (Et - R) * ei,
                            t.W,
                            t.H,
                            yn,
                          )
                          .filter((fo) => g.isLong(fo))
                          .slice(0, 5);
                      Wr.length && wt(Wr);
                    }
                  }
                } else
                  D
                    ? ((jt = Nt), (ge = Et))
                    : ((jt = Bt.x + 120 * p() + Math.sin(me * 2.2) * 16 * p()),
                      (ge = Bt.y + 250 * p() + Math.cos(me * 1.7) * 10 * p()));
                an = !!Rn;
                let mn = Rn && Math.floor(me * 10) % 2 === 0;
                (et.classList.toggle("off", !!mn),
                  st.classList.toggle("off", !mn));
              } else
                x.mode === "done" &&
                  ((m.faceRoll *= 0.92),
                  (m.earLift *= 0.92),
                  (m.facePitch *= 0.92),
                  (ti = m.shake?.loud ?? 0));
              (j.update(mt),
                (U = Nt),
                (R = Et),
                (Qn += (ti - Qn) * (1 - Math.exp(-mt * 10))),
                dt.rub(Qn));
              let hi = 1 - Math.exp(-mt * (ot || D ? 46 : x.auto ? 22 : 7));
              ((ye += (jt - ye) * hi),
                (kn += (ge - kn) * hi),
                (W.style.transform = `translate(${ye / p()}px, ${kn / p()}px) rotate(${Le}deg)`),
                W.classList.toggle("busy", an));
            };
          (t.onFrame(Ht),
            (x.leave = () => {
              (Ct(),
                (x.closed = !0),
                clearTimeout(x.timer),
                dt.rub(-1),
                g.meshes.forEach((mt) => {
                  mt.visible = !1;
                }),
                $b(m),
                j.clear(),
                (m.root.position.y = 0),
                m.set({
                  joy: 0,
                }),
                (m.jump.still = !1),
                (m.faceRoll = m.earLift = m.facePitch = m.faceYaw = 0),
                (m.U.uHaloCut.value = v),
                t.drop(m),
                (t.scene = r),
                s.leave());
              i.original?.returnFromShearing(u.id);
            }));
        }
        return {
          shear: {
            tab: null,
            keepW: 0,
            enter(h) {
              c(h);
            },
            leave() {
              (l?.leave(), (l = null));
            },
          },
        };
      }));
  });
}
