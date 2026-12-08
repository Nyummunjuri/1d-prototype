import { trainingSlotsColumn } from "../live-ui.js";
import { motherTrainingMultiplier } from "../../systems/training.js";
import { gradeOf } from "../stat-cell.js";
import { HOP, inFtue, pairMate, statCap } from "../../data/balance-v2.js";
import { trainMainGain, trainSideGain } from "../../data/balance-v2.js";
import {
  TRAINING_DURATION_MS,
  TRAINING_ENERGY_COST,
  TRAINING_SKIP_GEMS,
  TRAINING_MAIN_GAIN,
  TRAINING_SIDE_GAIN,
  TRAINING_DRILLS,
  trainingDurationMs,
} from "../../data/training.js";
import {
  trainingGains,
  startTraining,
  completeTraining,
} from "../../systems/training.js";
// ui/screens/training — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import {
  $s,
  Il,
  Ma,
  P,
  Re,
  Sl,
  To,
  Ue,
  Wt,
  Ye,
  Ys,
  ds,
  qs,
  yt,
} from "../../vendor/three-runtime.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  Dt,
  Fr,
  He,
  Je,
  M,
  Qt,
  Sn,
  Xe,
  ao,
  fn,
  rn,
  tn,
  vn,
} from "../components.js";
import { bs, es } from "../../data/equipment.js";
import { STAT_NAMES, Va, initCatalog } from "../../data/catalog.js";
import { startGainFx } from "../ftue-gainfx.js";
import { hc, initRaceSimulation, kp } from "../../race/simulation.js";
var xR,
  Du,
  Tx,
  SR,
  ER,
  Rx,
  Uu,
  UM,
  yR,
  OM,
  RB,
  TR,
  Hr,
  Ax,
  bR,
  CB,
  LB,
  sa,
  PB,
  IB,
  kB,
  NB,
  FB,
  DB,
  AR,
  HM,
  Cx,
  _R,
  zM,
  h0,
  UB,
  OB,
  BM,
  BB,
  zB,
  createTrainingScreen,
  initTrainingScreen;
function MR(i, t = 22) {
  let e = Array.from(
      {
        length: t,
      },
      () => {
        let s = new Sl(
          new Ma({
            map: zB(),
            color: 15783598,
            transparent: !0,
            depthWrite: !1,
            opacity: 0,
          }),
        );
        return (
          (s.visible = !1),
          (s.renderOrder = 4),
          i.add(s),
          {
            s,
            life: 0,
            age: 0,
            size: 0,
            vx: 0,
            vz: 0,
          }
        );
      },
    ),
    n = 0;
  return {
    kick(s, r, o, a, l) {
      let c = e[(n = (n + 1) % t)];
      (Object.assign(c, {
        life: 0.5 + Math.random() * 0.35,
        age: 0,
        size: o,
        vx: a,
        vz: l,
      }),
        c.s.position.set(s, 0.07, r),
        (c.s.visible = !0));
    },
    step(s) {
      for (let r of e) {
        if (!r.s.visible) continue;
        r.age += s;
        let o = r.age / r.life;
        if (o >= 1) {
          r.s.visible = !1;
          continue;
        }
        ((r.s.position.x += r.vx * s),
          (r.s.position.z += r.vz * s),
          (r.s.position.y += s * 0.22),
          r.s.scale.setScalar(r.size * (0.5 + o * 1.1)),
          (r.s.material.opacity = 0.85 * (1 - o) * Math.min(1, o * 7)));
      }
    },
    drop() {
      for (let s of e) (i.remove(s.s), s.s.material.dispose());
    },
  };
}
function wR(i) {
  let t = new Ys({
      color: 14200434,
      roughness: 0.95,
      emissive: 9069624,
      emissiveIntensity: 0.8,
    }),
    e = new Ys({
      color: 11039804,
      roughness: 1,
      emissive: 6964256,
      emissiveIntensity: 0.9,
    }),
    n = [
      [0, 0.45],
      [0.09, 0.47],
      [0.11, 0.46],
      [0.06, 0.39],
      [0.07, 0.37],
      [0.15, 0.31],
      [0.23, 0.2],
      [0.23, 0.1],
      [0.15, 0.01],
      [0, 0],
    ].map(([h, u]) => new yt(h, u)),
    s = new Wt(new To(new qs(n).getPoints(30), 18), t),
    r = new Wt(new Il(0.068, 0.017, 8, 16), e),
    o = new Wt(new ds(0.015, 0.015, 1, 8), e);
  ((r.rotation.x = Math.PI / 2), (r.position.y = 0.375), s.add(r));
  let a = new P(0, 1, 0),
    l = new P(),
    c = new P();
  for (let h of [s, r, o]) h.layers.enable(1);
  return (
    i.add(s, o),
    {
      pull(h, u, d, f, p) {
        (s.position.set(h, 0, u),
          (s.rotation.y = Math.atan2(d - h, f - u)),
          (s.rotation.x = 0.12 + Math.sin(p * 7) * 0.05),
          (s.rotation.z = Math.sin(p * 4.3) * 0.05),
          l.set(h, 0.33, u),
          c.set(d, 0.4, f),
          o.position.copy(l).add(c).multiplyScalar(0.5),
          c.sub(l),
          (o.scale.y = c.length()),
          o.quaternion.setFromUnitVectors(a, c.normalize()));
      },
      show(h) {
        s.visible = o.visible = h;
      },
      drop() {
        i.remove(s, o);
        for (let h of [s, r, o]) h.geometry.dispose();
        (t.dispose(), e.dispose());
      },
    }
  );
}
export {
  MR,
  wR,
  xR,
  Du,
  Tx,
  SR,
  ER,
  Rx,
  Uu,
  UM,
  yR,
  OM,
  RB,
  TR,
  Hr,
  Ax,
  bR,
  CB,
  LB,
  sa,
  PB,
  IB,
  kB,
  NB,
  FB,
  DB,
  AR,
  HM,
  Cx,
  _R,
  zM,
  h0,
  UB,
  OB,
  BM,
  BB,
  zB,
  createTrainingScreen,
  initTrainingScreen,
};
export function initialize() {
  initTrainingScreen = oe(() => {
    Ue();
    vn();
    initCatalog();
    bs();
    initRaceSimulation();
    dn();
    ((xR = TRAINING_DURATION_MS),
      (Du = TRAINING_ENERGY_COST),
      (Tx = TRAINING_SKIP_GEMS),
      (SR = TRAINING_MAIN_GAIN),
      (ER = TRAINING_SIDE_GAIN),
      (Rx = TRAINING_DRILLS),
      (Uu = (i) => Rx.find((t) => t.id === i)),
      (UM = (i, t = 1) => trainingGains(i, t, STAT_NAMES.length, trainMainGain(), trainSideGain())),
      (yR = (i) => {
        let t = Math.max(0, Math.ceil(i / 1e3)),
          e = Math.floor(t / 60);
        return e ? `${e}m ${String(t % 60).padStart(2, "0")}s` : `${t}s`;
      }),
      ({ damp: OM } = Re),
      (RB = Math.PI / 180),
      (TR = {
        band: 1.1,
        nearRange: 1.4,
        farRange: 7,
        farMax: 0.6,
        nearMax: 0.5,
        maxBlur: 8,
      }),
      (Hr = [6.62, -4.95]),
      (Ax = {
        y: 0.68,
        d: 3.7,
        pitch: 6,
        yaw: 0,
        fov: 27,
        near: 0.9,
        dof: TR,
      }),
      (bR = {
        y: 0.34,
        d: 2.9,
        pitch: 7,
        yaw: 0,
        fov: 60,
        near: 0.6,
        dof: TR,
      }),
      (CB = 0.74),
      (LB = 0.8),
      (sa = {
        x: 7.34,
        z: -5.85,
      }),
      (PB = (80 * Math.PI) / 180),
      (IB = {
        "paint-white": (i, t) =>
          Math.hypot(i, t) < 3.1 && Math.abs(Math.atan2(i, t)) < PB,
        "wood-brown": (i, t) => Math.abs(i) < 3.8 && t > 0.45 && t < 4.45,
      }),
      (kB = (i, t) => {
        let e = [],
          n = Object.entries(IB).map(([o, a]) => {
            let l = i.getObjectByName(o).geometry.attributes.position,
              c = l.array,
              h = [];
            for (let u = 0; u < l.count; u += 36) {
              let d = 0,
                f = 0,
                p = 1 / 0,
                m = -1 / 0,
                g = 1 / 0,
                v = -1 / 0;
              for (let x = 0; x < 36; x++) {
                let b = c[(u + x) * 3],
                  y = c[(u + x) * 3 + 2];
                ((d += b),
                  (f += y),
                  (p = Math.min(p, b)),
                  (m = Math.max(m, b)),
                  (g = Math.min(g, y)),
                  (v = Math.max(v, y)));
              }
              if (a(d / 36 - sa.x, f / 36 - sa.z)) {
                e.push([p, g, m, v]);
                for (let x = 0; x < 36; x++) {
                  let b = (u + x) * 3 + 1;
                  (h.push(b, c[b]), (c[b] = -4));
                }
              }
            }
            return (
              (l.needsUpdate = !0),
              () => {
                for (let u = 0; u < h.length; u += 2) c[h[u]] = h[u + 1];
                l.needsUpdate = !0;
              }
            );
          });
        for (let o of [-0.3, 0, 0.3]) e.push([sa.x + o, -6.6, sa.x + o, -5.1]);
        let s = t.U.tLM,
          r = s.value;
        return (
          (s.value = NB ??= FB(r, t.map.G, e)),
          () => {
            (n.forEach((o) => o()), (s.value = r));
          }
        );
      }),
      (NB = null),
      (FB = (i, t, e) => {
        let { width: n, height: s } = i.image,
          r = document.createElement("canvas");
        ((r.width = n), (r.height = s));
        let o = r.getContext("2d", {
            willReadFrequently: !1,
          }),
          a = n / (2 * t),
          l = Math.ceil(0.42 * a);
        o.drawImage(i.image, 0, 0);
        let c = (b, y) => [(b + t) * a, (y + t) * a],
          [h, u] = c(sa.x, sa.z + 1),
          [d, f, p] = o.getImageData(h, u, 1, 1).data,
          m = document.createElement("canvas");
        m.width = m.height = l * 2;
        let g = m.getContext("2d"),
          v = g.createRadialGradient(l, l, l * 0.35, l, l, l);
        (v.addColorStop(0, `rgba(${d},${f},${p},1)`),
          v.addColorStop(1, `rgba(${d},${f},${p},0)`),
          (g.fillStyle = v),
          g.fillRect(0, 0, l * 2, l * 2));
        for (let [b, y, w, S] of e) {
          let E = Math.ceil(Math.hypot(w - b, S - y) / 0.16);
          for (let _ = 0; _ <= E; _++) {
            let [A, T] = c(b + ((w - b) * _) / E, y + ((S - y) * _) / E);
            o.drawImage(m, A - l, T - l);
          }
        }
        let x = new $s(r);
        for (let b of [
          "flipY",
          "wrapS",
          "wrapT",
          "magFilter",
          "minFilter",
          "generateMipmaps",
          "colorSpace",
          "anisotropy",
        ])
          x[b] = i[b];
        return x;
      }),
      (DB = {
        x: 6.45,
        z: -5.35,
        half: 0.8,
        bend: 0.5,
      }),
      (AR = {
        x: 6.95,
        z: -5.375,
        half: 0.9,
        bend: 0.425,
      }),
      (HM = (i) => (i.hops ? AR : DB)),
      (Cx = (i) => (i.half * 2 + Math.PI * i.bend) * 2),
      (_R = (i, t) => {
        let e = i.half * 2,
          n = Math.PI * i.bend,
          s = i.x;
        if (((t = ((t % Cx(i)) + Cx(i)) % Cx(i)), t < e))
          return [s - i.half + t, i.z - i.bend];
        if (((t -= e), t < n)) {
          let o = t / i.bend;
          return [
            s + i.half + Math.sin(o) * i.bend,
            i.z - Math.cos(o) * i.bend,
          ];
        }
        if (((t -= n), t < e)) return [s + i.half - t, i.z + i.bend];
        t -= e;
        let r = t / i.bend;
        return [s - i.half - Math.sin(r) * i.bend, i.z + Math.cos(r) * i.bend];
      }),
      (zM = (i, t, e = HM(i)) => {
        let n = Cx(e),
          s = (((t * i.pace - (sa.x - e.x + e.half)) % n) + n) % n;
        return (s > n / 2 ? s - n : s) / 0.5;
      }),
      (h0 = (i, t, e = HM(i), n = 1) => {
        let s = t * i.pace,
          [r, o] = _R(e, s);
        if (i.weave) {
          let [a, l] = _R(e, s + 0.05),
            c = Math.hypot(a - r, l - o) || 1,
            h = Math.sin(s * 2.1) * i.weave * n;
          return [r - ((l - o) / c) * h, 0, o + ((a - r) / c) * h];
        }
        if (i.hops) {
          let a = zM(i, t, e);
          return [r, Math.abs(a) < 1 ? (1 - a * a) * 0.46 : 0, o];
        }
        return [r, 0, o];
      }),
      (UB = {
        x: sa.x,
        z: sa.z,
        half: 0.85,
        bend: 1.25,
      }),
      (OB = (i) => (i.hops ? AR : UB)),
      (BM = {
        z: 0.44,
        x: 6.9,
        y: -4.8,
      }),
      (BB = [5, 0.5]),
      (zB = (() => {
        let i = null;
        return () => {
          if (i) return i;
          let t = document.createElement("canvas");
          t.width = t.height = 64;
          let e = t.getContext("2d"),
            n = e.createRadialGradient(32, 32, 2, 32, 32, 31);
          return (
            n.addColorStop(0, "rgba(255,255,255,.95)"),
            n.addColorStop(0.55, "rgba(255,255,255,.55)"),
            n.addColorStop(1, "rgba(255,255,255,0)"),
            (e.fillStyle = n),
            e.fillRect(0, 0, 64, 64),
            (i = new $s(t)),
            (i.colorSpace = Ye),
            i
          );
        };
      })()));
    createTrainingScreen = (i) => {
      let { S: t, st: e, root: n } = i,
        s = e.career,
        r = null,
        o = 0,
        a = [],
        l = null,
        c = (C, I) => {
          let L = setTimeout(C, I);
          a.push(() => clearTimeout(L));
        };
      for (let C of t.R.herd)
        C.area === "b" &&
          ((C.area = "a"), ([C.x, C.z] = BB), (C.goal = null), C.place());
      let h = (C) => e.herd.find((I) => I.id === C),
        u = () => Math.round(s.energy * 100),
        d = (C) => (i.trainBoosts || []).map((I) => I(C)).filter(Boolean),
        f = (C) => d(C).reduce((I, L) => I * L.k, 1),
        p = () => {
          let C = hc.find((L) => L.num === kp),
            I = i.who();
          C && I && (C.st = [...es(I.coat, I.st)]);
        },
        m = () => Math.min(540, i.W * 0.292),
        g = (C, I, L, k) => ({
          ...k,
          z: I,
          x:
            C +
            ((i.W / 2 - L) / (i.W / 2)) *
              k.d *
              Math.tan((k.fov * RB) / 2) *
              (i.W / 852),
        }),
        v = (C, I, L, k) => {
          let B = t.put(
            C.coat,
            I,
            L,
            k,
            C.foal
              ? {
                  scale: 0.72,
                }
              : {},
          );
          return (
            (B.jump.most = 0.7),
            B.set({
              speed: 0,
              walk: 0,
              joy: 0,
              sad: 0,
              dash: 0,
            }),
            B
          );
        },
        x = (C) => {
          let I = t.R.herd.find((G) => G.num === C.coat);
          if (
            (i.home.root.style.setProperty(
              "--tr-face",
              `url("${Sn(C).firstChild.src}")`,
            ),
            !I || Object.hasOwn(I, "update"))
          )
            return;
          let L = [I.x, I.z],
            k = MR(t.scene, 14),
            B = null,
            H = 0,
            q = Uu(e.training.item).sack ? wR(t.scene) : null,
            z = () => {
              (q?.drop(), (q = null));
            };
          ((I.goal = null),
            (I.held = !0),
            I.stand(),
            (I.update = (G, O) => {
              let $ = e.training,
                K = Object.getPrototypeOf(I).update;
              if ((k.step(G), $?.who !== C.id || (i.original && $.paid)))
                return (
                  delete I.update,
                  k.drop(),
                  z(),
                  I.cur.jump?.over(null),
                  ([I.x, I.z] = L),
                  (I.held = I.hurry = !1),
                  (I.goal = null),
                  (I.wait = 1 + Math.random() * 3),
                  I.cur.set({
                    joy: 0,
                  }),
                  K.call(I, G, O)
                );
              let it = Uu($.item),
                et = OB(it),
                st = (Date.now() - $.start) / 1e3,
                [W, Y, j] = h0(it, st, et, 0.7);
              if (
                (B !== $ &&
                  Date.now() >= $.start + $.ms &&
                  j > et.z + et.bend - 0.2 &&
                  ((B = $),
                  z(),
                  (I.goal = [...Hr]),
                  (I.hurry = !0),
                  I.cur.set({
                    joy: 1,
                  })),
                B === $)
              )
                return (I.cur.jump?.over(null), K.call(I, G, O));
              let Mt = W - I.x,
                _t = j - I.z;
              if (Mt * Mt + _t * _t > 1e-7) {
                let rt = Math.atan2(Mt, _t);
                I.yaw +=
                  Math.atan2(Math.sin(rt - I.yaw), Math.cos(rt - I.yaw)) *
                  (1 - Math.exp(-9 * G));
              }
              ((I.x = W),
                (I.z = j),
                I.place(),
                (I.cur.root.position.y = Y),
                I.cur.set({
                  walk: 0,
                  speed: it.gait,
                  joy: 0.7,
                }),
                it.hops &&
                  I.cur.jump?.over(zM(it, st, et), 1 / it.pace, it.pace, Y));
              let Pt = -Math.sin(I.yaw),
                Xt = -Math.cos(I.yaw);
              if (q) {
                let [rt, , St] = h0(it, st - it.sack, et, 0.7);
                (q.pull(rt, St, W + Pt * 0.4, j + Xt * 0.4, st), q.show(I.vis));
              }
              I.vis &&
                (I.cur.update(G),
                !Y &&
                  (H -= G * it.gait) < 0 &&
                  ((H = 0.34),
                  k.kick(
                    W + Pt * 0.4,
                    j + Xt * 0.4,
                    (0.32 + Math.random() * 0.22) * it.dust,
                    Pt * it.pace * 0.3,
                    Xt * it.pace * 0.3,
                  )));
            }));
        },
        b = null,
        y = null,
        w = i.hub.back,
        S = t.R;
      i.hub.back = () => {
        w();
        let C = e.training;
        C && !C.paid && y !== C
          ? ((y = C),
            (b = {
              z: S.z,
              x: S.T.x,
              y: S.T.z,
            }),
            S.jump(BM.z, BM.x, BM.y))
          : !C && b && (S.jump(b.z, b.x, b.y), (b = null));
      };
      let E = (C) => {
          let I = M("div", "tr-top"),
            L = M("div", "tr-pill"),
            k = M("b"),
            B = M("div", "tr-en"),
            H = Fr("tr-bar");
          return (
            L.append(Dt("tr-bolt"), M("span", "", "Energy")),
            B.append(k, M("span", "", " / 100")),
            I.append(
              Sn(C, "tr-face"),
              M("b", "tr-name", C.name),
              rn(C),
              L,
              B,
              H,
            ),
            n.append(I),
            (I.num = k),
            (I.set = (q) => {
              (fn(k, q), H.set(q / 100));
            }),
            I.set(u()),
            I
          );
        },
        _ = (C, I) => {
          let L = M("div", "tr-stats " + I),
            k = es(C.coat, C.st),
            B = STAT_NAMES.map((H, q) => {
              let z = M("div", "tr-cell"),
                G = M("b", "tr-g"),
                O = M("em", "tr-v"),
                $ = M("span", "tr-to"),
                K = M("em"),
                it = M("u", "tr-plus tr-rays"),
                et = M("div", "tr-sn"),
                st = M("div", "tr-sv");
              (et.append(Dt("stat-" + H.toLowerCase()), M("span", "", H)),
                $.append(M("i", "tr-arrow"), K),
                st.append(G, O, $),
                z.append(it, et, st),
                L.append(z));
              // v2 stat language: grade from % of this alpaca's cap, thin bar to the cap
              const capOf = () => statCap(C, q), bar = M("div", "sc-bar tr-bar");
              (bar.append(M("u")), z.append(bar));
              let W = (Y) => {
                let j = gradeOf(Y, capOf());
                (G.textContent !== j && (G.textContent = j), (G.dataset.g = j));
                bar.firstChild.style.width = Math.min(100, (100 * Y) / capOf()) + "%";
              };
              return (
                W(k[q]),
                fn(O, k[q]),
                {
                  cap: capOf,
                  c: z,
                  g: G,
                  v: O,
                  nv: K,
                  plus: it,
                  to: $,
                  paint: W,
                  val: k[q],
                }
              );
            });
          return (
            n.append(L),
            (L.preview = (H) =>
              B.forEach((q, z) => {
                let G = H?.[z] ?? 0,
                  O = q.c.classList.contains("up"),
                  $ = O && q.plus.textContent === `+${G}`;
                (q.c.classList.toggle("up", G > 0),
                  !(!G || $) &&
                    ((q.plus.textContent = `+${G}`),
                    (q.nv.num = q.val),
                    fn(q.nv, q.val + G, 360),
                    q.c.classList.remove("pop"),
                    q.c.offsetWidth,
                    q.c.classList.add("pop")));
              })),
            (L.cells = B),
            L
          );
        },
        A = (C) => {
          let I = m();
          t.settle(g(Hr[0], Hr[1], I / 2, Ax), 1.07, 1100);
          let L = v(C, Hr[0], Hr[1], 0.55);
          Ae(n, "Training Ring", {
            icon: "tr-cone",
          });
          let k = E(C),
            B = M("div", "tr-cards"),
            H = _(C, "menu"),
            q = f(C),
            z = (Y) => Math.round(Y * q * wk() * motherTrainingMultiplier(e, C)),
            G = d(C);
          // 8 Dec 2026: Coach Whistle switch per slot (main racer, and the mate in slot 2).
          // The choice is remembered (hop.useW / hop.useW2); hidden with no whistles or in the early FTUE.
          const hopS = e.hop || {},
            wHave = inFtue(e) ? 0 : hopS.whistles || 0,
            mate = pairMate(e, C.id);
          let wMain = wHave > 0 && u() >= Du && hopS.useW !== false,
            wMate = !!mate && u() >= Du && hopS.useW2 !== false && wHave - (wMain ? 1 : 0) > 0;
          const wk = () => (wMain ? HOP.whistleBoost : 1),
            gainEls = [];
          if (G.length) {
            let Y = M("div", "cr-boosts tr-boosts");
            for (let j of G) {
              let Mt = M("div", "cr-boost " + (j.cls || ""));
              (j.icon && Mt.append(Dt(j.icon)),
                Mt.append(M("span", "", j.label)),
                j.tap && Qt(Mt, j.tap),
                Y.append(Mt));
            }
            n.append(Y);
          }
          let O = Rx.map((Y, j) => {
            let Mt = Qt(M("div", "tr-card"), () => it(j), !1),
              _t = M("div", "tr-art");
            ((Mt.dataset.d = Y.id),
              Mt.style.setProperty("--i", j),
              _t.append(Dt("train-" + Y.id, "tr-bg")));
            let Pt = M(
                "div",
                "tr-gain",
                `<span>${STAT_NAMES[Y.main]}</span><b>+${z(trainMainGain())}</b><span>${STAT_NAMES[Y.side]}</span><b>+${z(trainSideGain())}</b>`,
              ),
              Xt = (rt, St) => {
                let Ct = M("div", "tr-fact");
                return (Ct.append(Dt(rt), M("span", "", St)), Ct);
              };
            return (
              Mt.append(
                _t,
                M("div", "tr-nm", STAT_NAMES[Y.main]),
                M("div", "tr-dr", Y.drill),
                Pt,
                Xt("tr-clock", yR(trainingDurationMs(e))),
                Xt("tr-bolt", `Energy -${Du}`),
              ),
              B.append(Mt),
              gainEls.push(Pt),
              Mt
            );
          });
          n.append(B);
          let $ = () => {
              (O.forEach((Y, j) => Y.classList.toggle("on", j === o)),
                H.preview(UM(Rx[o], q * wk() * motherTrainingMultiplier(e, C))));
            },
            K = 0,
            it = (Y) => {
              if (Y === o) {
                dt.click();
                return;
              }
              ((o = Y),
                dt.pick(),
                ae(6),
                $(),
                L.set({
                  joy: 1,
                }),
                clearTimeout(K),
                (K = setTimeout(
                  () =>
                    L.set({
                      joy: 0,
                    }),
                  650,
                )));
            };
          (a.push(() => clearTimeout(K)), $(), tn(n));
          let et = Je(n, "TRAIN", () => W());
          if (u() < Du) {
            let Y = M("div", "tr-tired");
            (Y.append(
              Dt("tr-bolt"),
              M("span", "", `${C.name} needs ${Du} Energy`),
              ao(
                "FEED",
                () =>
                  i.go(
                    "feed",
                    {
                      id: C.id,
                      from: "train",
                    },
                    {
                      lean: "trough",
                    },
                  ),
                "fx-mini green wide",
              ),
            ),
              n.append(Y),
              et.off(`Needs ${Du} Energy. Feed a carrot first`));
          }
          if (wHave > 0 && u() >= Du) {
            // whistle chip (bottom left), pill next to the boosts and a ×3 badge on TRAIN
            const chip = M("div", "tr-wh"),
              txt = M("div", "tr-wt"),
              pill = M("div", "cr-boost tr-wpill", `<img src="./img/hop-ui/whistle.webp" draggable="false"><span>Whistle ×${HOP.whistleBoost}</span>`),
              badge = M("span", "tr-wb", `×${HOP.whistleBoost}`);
            let boosts = n.querySelector(".tr-boosts");
            if (!boosts) ((boosts = M("div", "cr-boosts tr-boosts")), n.append(boosts));
            boosts.append(pill);
            et.append(badge);
            const slots = [
              { a: C, on: () => wMain, set: (v) => ((wMain = v), (hopS.useW = v)) },
              ...(mate ? [{ a: mate, on: () => wMate, set: (v) => ((wMate = v), (hopS.useW2 = v)) }] : []),
            ];
            chip.append(M("img", "tr-wi"), txt);
            chip.firstChild.src = "./img/hop-ui/whistle.webp";
            const sw = slots.map((sl) => {
              const b = M("div", "tr-ws" + (mate ? " face" : ""), (mate ? `<img src="${sl.a.face || `./img/feature/head-${sl.a.coat}.webp`}" draggable="false">` : "") + "<i></i>");
              Qt(
                b,
                () => {
                  const used = (wMain ? 1 : 0) + (wMate ? 1 : 0);
                  if (!sl.on() && used >= wHave) return dt.click();
                  (sl.set(!sl.on()), dt.pick(), paintW());
                },
                !1,
              );
              chip.append(b);
              return b;
            });
            const paintW = () => {
              const used = (wMain ? 1 : 0) + (wMate ? 1 : 0);
              chip.classList.toggle("on", used > 0);
              slots.forEach((sl, k) => sw[k].classList.toggle("on", sl.on()));
              txt.innerHTML = `<b>Coach Whistle</b><small>${used ? `On · ×${HOP.whistleBoost} · ${wHave - used} left after` : `Gains ×${HOP.whistleBoost} · ${wHave} left`}</small>`;
              pill.style.display = wMain ? "" : "none";
              badge.style.display = used ? "" : "none";
              gainEls.forEach((el) => {
                const b2 = el.querySelectorAll("b");
                (b2[0] && (b2[0].textContent = `+${z(trainMainGain())}`), b2[1] && (b2[1].textContent = `+${z(trainSideGain())}`));
              });
              $();
            };
            n.append(chip);
            paintW();
          }
          let W = () => {
            let Y = Rx[o],
              j = startTraining(
                e,
                s,
                C.id,
                Y.id,
                q,
                Date.now(),
                trainingDurationMs(e),
                Du,
                { main: wMain, mate: wMate },
              );
            (k.set(j),
              Xe(
                n,
                `-${Du}`,
                (k.num.getBoundingClientRect().left -
                  n.getBoundingClientRect().left) /
                  i.k,
                124,
                "tr-spend",
              ),
              ae(12),
              L.set({
                speed: 0.8,
                joy: 1,
              }));
            let Mt = t.onFrame((_t) => {
              ((L.root.rotation.y = OM(L.root.rotation.y, Math.PI / 2, 8, _t)),
                (L.root.position.x += _t * 1.7));
            });
            (a.push(Mt),
              i.fade(
                () => {
                  ((e.training.start = Date.now()), i.go("train", r));
                },
                {
                  lean: (_t) =>
                    t.to(
                      {
                        ...g(Hr[0] + 1.1, Hr[1] - 0.2, I / 2, Ax),
                        d: Ax.d * 0.8,
                      },
                      _t * 1.5,
                    ),
                },
              ));
          };
        },
        T = (C, I) => {
          let L = Uu(I.item),
            k = i.W,
            B = Math.min(k * 0.28, 520),
            H = MR(t.scene),
            q = () => (Date.now() - I.start) / 1e3,
            [z, G, O] = h0(L, q()),
            $ = HM(L),
            K = g($.x, $.z, B, bR).x,
            it = (ot) => K + (ot - $.x) * CB,
            et = (ot) => $.z + (ot - $.z) * LB;
          (t.cut({
            ...bR,
            x: it(z),
            z: et(O),
          }),
            (t.scene.getObjectByName("jump").visible = !!L.hops));
          let st = v(C, z, O, Math.PI / 2),
            W = L.sack ? wR(t.scene) : null;
          ((st.root.position.y = G),
            st.set({
              speed: L.gait,
              joy: 0.7,
            }),
            Ae(n, "Training Ring", {
              icon: "tr-cone",
            }));
          let Y = E(C),
            j = M("div", "tr-gems"),
            Mt = M("b"),
            FX;
          (j.append(Dt("gem", "", He), Mt),
            Y.append(j),
            fn(Mt, e.gems),
            // FTUE: gains fly in during the session (style B).
            (FX = startGainFx(_(C, "run"), UM(L, I.k ?? 1), dt)));
          let Pt = M("div", "tr-clock tr-rays"),
            Xt = Dt("tr-clock", "tr-watch"),
            rt = M("b", "tr-left"),
            St = Fr("tr-prog"),
            Ct = M("div", "tr-tm");
          (Ct.append(Xt, M("span", "", "Time left"), rt),
            Pt.append(
              Ct,
              St,
              M("div", "tr-away", "Keeps training while you are away"),
            ),
            n.append(Pt),
            (St.firstChild.style.transition = "none"),
            tn(n));
          let Lt = Je(
            n,
            `SKIP<img src="${He}gem.webp"><small>${Tx}</small>`,
            () => {
              if (!i.addGems(-Tx)) return;
              (
                fn(Mt, e.gems),
                dt.pass?.(),
                ae(12),
                (I.ms = Date.now() - I.start),
                gt());
            },
          );
          e.gems < Tx && Lt.off(`Needs ${Tx} gems. It keeps training anyway`);
          let pt = -1,
            Ut = !1,
            tt = [z, O],
            gt = () => {
              ((Ut = !0), i.fade(() => i.go("train", r)) || (Ut = !1));
            };
          ((st.onStep = () => {
            let [ot, D] = tt,
              Nt = st.root.rotation.y,
              Et = -Math.sin(Nt) * L.pace * 0.4,
              U = -Math.cos(Nt) * L.pace * 0.4;
            for (let R = 0; R < 3; R++)
              H.kick(
                ot - Math.sin(Nt) * 0.4 + (Math.random() - 0.5) * 0.3,
                D - Math.cos(Nt) * 0.4 + (Math.random() - 0.5) * 0.3,
                (0.42 + Math.random() * 0.3) * L.dust,
                Et,
                U,
              );
            dt.step?.(0.14 * L.dust);
          }),
            a.push(
              t.onFrame((ot) => {
                let [D, Nt, Et] = h0(L, q()),
                  U = D - tt[0],
                  R = Et - tt[1];
                if (U * U + R * R > 1e-7) {
                  let bt = Math.atan2(U, R),
                    Tt = st.root.rotation.y;
                  st.root.rotation.y =
                    Tt +
                    Math.atan2(Math.sin(bt - Tt), Math.cos(bt - Tt)) *
                      (1 - Math.exp(-9 * ot));
                }
                if (
                  (st.root.position.set(D, Nt, Et),
                  (tt = [D, Et]),
                  L.hops &&
                    st.jump?.over(zM(L, q() + ot), 1 / L.pace, L.pace, Nt),
                  W)
                ) {
                  let bt = q(),
                    [Tt, , at] = h0(L, bt - L.sack),
                    ct = st.root.rotation.y;
                  W.pull(
                    Tt,
                    at,
                    D - Math.sin(ct) * 0.4,
                    Et - Math.cos(ct) * 0.4,
                    bt,
                  );
                }
                ((t.cam.x = OM(t.cam.x, it(D), 5, ot)),
                  (t.cam.z = OM(t.cam.z, et(Et), 5, ot)),
                  H.step(ot));
                let J = Date.now() - I.start,
                  V = I.ms - J,
                  Q = Math.ceil(V / 1e3);
                (St.set(J / I.ms),
                  FX?.step(J / I.ms),
                  Q !== pt &&
                    ((pt = Q),
                    (rt.textContent = yR(V)),
                    Xt.classList.remove("fx-bump"),
                    Xt.offsetWidth,
                    Xt.classList.add("fx-bump"),
                    Q > 0 && Q <= 3 && dt.tick?.()),
                  V <= 0 && !Ut && (!FX || FX.done()) && gt());
              }),
            ),
            (st.onLand = () => {
              (st.onStep(), st.onStep());
            }),
            a.push(() => {
              (H.drop(),
                W?.drop(),
                (st.onStep = st.onLand = null),
                st.jump?.over(null));
            }));
        },
        N = (C, I) => {
          let L = Uu(I.item),
            k = UM(L, I.k ?? 1),
            B = m();
          (completeTraining(e, C, I, k, I.paid ? I.before : es(C.coat, C.st)) &&
            p(),
            t.settle(g(Hr[0], Hr[1], B / 2, Ax), 1.05, 1100),
            v(C, Hr[0], Hr[1], 0.55).set({
              joy: 1,
            }),
            Ae(n, "Training Ring", {
              icon: "tr-cone",
            }),
            E(C),
            n.append(
              M("div", "tr-win", '<b class="tr-rays">Training complete!</b>'),
            ));
          let q = _(
            {
              ...C,
              st: I.before.map(
                (z, G) => z - es(C.coat, new Array(5).fill(0))[G],
              ),
            },
            "done",
          );
          for (let z = 0; z < 7; z++) {
            let G = M("i", "tr-spark");
            (G.style.setProperty("--i", z), n.append(G));
          }
          (Je(n, "DONE", () => {
            ((e.training = null),
              i.back(
                r?.from === "herd"
                  ? {
                      focus: C.id,
                    }
                  : void 0,
              ));
          }),
            c(() => {
              (dt.fanfare(), ae(20));
            }, 260),
            q.cells.forEach((z, G) => {
              if (!k[G]) return;
              let O = z.val + k[G],
                $ = gradeOf(O, z.cap()) !== gradeOf(z.val, z.cap());
              c(
                () => {
                  (dt.pick(),
                    (z.plus.textContent = `+${k[G]}`),
                    z.c.classList.add("up", "pop"),
                    fn(z.v, O, 620),
                    c(() => {
                      (z.paint(O),
                        $ &&
                          (z.g.classList.add("fx-bump", "lvl"), dt.skill?.()));
                    }, 620));
                },
                520 + (G === L.main ? 0 : 260),
              );
            }));
        };
      return {
        train: {
          tab: null,
          keepW: 3.7,
          enter(C) {
            r = C && typeof C == "object" ? C : null;
            let I = e.training,
              L = h(r?.who) || h(r?.focus) || h(r?.id),
              k = (I && h(I.who)) || L || i.who();
            trainingSlotsColumn(i,k);
            if (
              ((s.who = k.id),
              (l ??= kB(t.scene, t.R.world)),
              (t.scene.getObjectByName("jump").visible = !1),
              I &&
                L &&
                L !== k &&
                !I.paid &&
                i.toast(`${k.name} has the ring. One at a time`),
              !I)
            )
              return A(k);
            (x(k), Date.now() < I.start + I.ms ? T(k, I) : N(k, I));
          },
          leave() {
            for (let C of a) C();
            ((a = []),
              l?.(),
              (l = null),
              (t.scene.getObjectByName("jump").visible = !0));
          },
        },
      };
    };
  });
}
