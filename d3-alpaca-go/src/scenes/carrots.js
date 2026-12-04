// scenes/carrots — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  At,
  De,
  Gt,
  P,
  To,
  Ue,
  Wt,
  Yt,
  nn,
  ps,
  qs,
  xe,
  yt,
} from "../vendor/three-runtime.js";
import { Bg, zg } from "../vendor/gltf-loader.js";
import { Bv, yc } from "./equipment.js";
var Qa, Ru, ux, dO, hx, Cu, mM, MA, mO, dx, gO, vO, fx, Qo, xO, yO, px, y8, gM;
function mx(i, t, e, n = 0) {
  let s = i.index ? i.toNonIndexed() : i,
    r = s.attributes.position,
    o = r.count,
    a = new Float32Array(o * 3),
    l = new Float32Array(o * 3),
    c = new At();
  for (let h of Object.keys(s.attributes))
    h !== "position" && h !== "normal" && s.deleteAttribute(h);
  for (let h = 0; h < o; h++)
    (t(r.getY(h), c), a.set([c.r, c.g, c.b], h * 3), l.set([e, n, 0], h * 3));
  return (
    s.setAttribute("aCol", new Gt(a, 3)),
    s.setAttribute("aFx", new Gt(l, 3)),
    s
  );
}
function fO(i, t, e, n) {
  let s = (i / t) * Math.PI * 2 + 0.5,
    r = 0.42 + (i % 2) * 0.3,
    o = 0.095 + (i % 2) * 0.02,
    a = new At(9428044),
    l = new xe().setFromEuler(new nn(Math.sin(s) * r, 0, -Math.cos(s) * r)),
    c = new Yt().compose(
      new P(0, o * 0.86, 0).applyQuaternion(l).add(new P(0, Qa - 0.012, 0)),
      l,
      new P(0.036, o, 0.02),
    );
  return mx(
    e.clone().applyMatrix4(c),
    (h, u) => u.set(n).lerp(a, Math.min(1, (h - Qa) / 0.15)),
    0.3,
  );
}
function pO(i) {
  let t = Cu[i],
    e = Qa - Ru,
    n = new To(new qs(dO.map((a) => new yt(a[0], a[1]))).getPoints(26), 18),
    s = mx(
      n,
      (a, l) => {
        let c = 0.9 + 0.1 * Math.min(1, Math.abs(Math.sin(a * 62)) * 3);
        mM(i, Math.max(0, Math.min(1, (Qa - a) / e)), l).multiplyScalar(c);
      },
      t.gloss,
      t.glow,
    ),
    r = new ps(1, 8, 7),
    o = i === 2 ? 8177199 : 4169516;
  return Bg([s, ...[0, 1, 2, 3, 4].map((a) => fO(a, 5, r, o))], !1);
}
export {
  mx,
  fO,
  pO,
  Qa,
  Ru,
  ux,
  dO,
  hx,
  Cu,
  mM,
  MA,
  mO,
  dx,
  gO,
  vO,
  fx,
  Qo,
  xO,
  yO,
  px,
  y8,
  gM,
};
export function initialize() {
  gM = oe(() => {
    Ue();
    zg();
    Bv();
    ((Qa = 0.15),
      (Ru = -0.15),
      (ux = 0.72),
      (dO = [
        [0, Ru],
        [0.008, Ru + 0.012],
        [0.026, -0.095],
        [0.044, -0.03],
        [0.063, 0.05],
        [0.072, 0.105],
        [0.062, 0.138],
        [0.026, Qa],
        [0, Qa + 0.002],
      ]),
      (hx = [16734810, 16751410, 16768316, 6542926, 3844334, 9268198].map(
        (i) => new At(i),
      )),
      (Cu = [
        {
          body: 16221723,
          gloss: 0.4,
        },
        {
          body: 15884399,
          gloss: 0.5,
        },
        {
          body: 16565789,
          gloss: 0.95,
          glow: 0.14,
        },
        {
          gloss: 0.8,
          glow: 0.05,
          tint: (i, t) => {
            let e = i * (hx.length - 1),
              n = Math.min(hx.length - 2, Math.floor(e));
            return t.copy(hx[n]).lerp(hx[n + 1], e - n);
          },
        },
      ]),
      (mM = (i, t, e) => (Cu[i].tint ? Cu[i].tint(t, e) : e.set(Cu[i].body))),
      (MA = (i) => [Cu[i].gloss, Cu[i].glow ?? 0]));
    ((mO = []),
      (dx = (i) => (mO[i] ||= pO(i))),
      (gO = [
        [-0.34, 0.06, 0.5, 0.1],
        [-0.12, -0.05, 3.6, -0.1],
        [0.1, 0.08, 1, 0.12],
        [0.3, -0.05, 3.4, 0.06],
        [-0.52, -0.04, 1.2, -0.05],
        [0.5, 0.06, 0.4, -0.1],
        [-0.22, 0.1, 4.2, 0.18],
        [0.02, -0.02, 0.3, 0.16],
        [0.2, 0.02, 3.9, 0.28],
        [-0.42, 0.02, 3.7, 0.26],
        [0.4, 0, 1.2, 0.24],
      ]),
      (vO = 0.085),
      (fx = class {
        constructor(t, { x: e, z: n, y: s, along: r, across: o, reach: a }) {
          ((this.g = new De()),
            (this.g.name = "trough-carrots"),
            (this.t = 0),
            (this.kind = -1));
          let l = gO.map(([h, u, d, f], p) => ({
              u: h,
              v: u,
              yaw: d,
              roll: f,
              i: p,
              x: e + r[0] * h + o[0] * u,
              z: n + r[1] * h + o[1] * u,
            })),
            c = (h) => (h.i > 5 ? 10 : 0) + Math.hypot(h.x - a[0], h.z - a[1]);
          ((this.list = l
            .sort((h, u) => c(h) - c(u))
            .map((h) => {
              let u = new Wt(dx(0), yc);
              return (
                u.position.set(h.x, s + (h.i > 5 ? 0.042 : 0), h.z),
                u.quaternion
                  .setFromAxisAngle(new P(0, 1, 0), h.yaw)
                  .multiply(
                    new xe().setFromAxisAngle(
                      new P(0, 0, 1),
                      Math.PI / 2 + h.roll,
                    ),
                  ),
                (u.castShadow = !0),
                u.layers.enable(1),
                (u.visible = !1),
                u.scale.setScalar(0.001),
                this.g.add(u),
                {
                  m: u,
                  home: u.position.clone(),
                  k: 0,
                  v: 0,
                  goal: 0,
                  wait: 0,
                  d: 0,
                  dv: 0,
                  dGoal: 0,
                  pull: null,
                  i: h.i,
                }
              );
            })),
            t.add(this.g));
        }
        show(t, e, n = "pop") {
          let s = Math.min(this.list.length, Math.max(0, e)),
            r = t !== this.kind,
            o = n === "float" && !r,
            a = 0;
          (this.list.forEach((l, c) => {
            let h = c < s,
              u = l.goal === 1;
            if (
              (r &&
                ((l.m.geometry = dx(t)),
                (l.k = 0),
                (l.v = 0),
                (l.d = 0),
                (l.dv = 0),
                (l.dGoal = 0),
                (l.pull = null)),
              o)
            ) {
              h && !u
                ? ((l.goal = 1),
                  (l.k = 1),
                  (l.v = 0),
                  (l.d = -1),
                  (l.dv = 0),
                  (l.dGoal = 0),
                  (l.wait = 0.06 * a++))
                : !h && u
                  ? (l.dGoal = -1)
                  : h && l.dGoal === -1 && (l.dGoal = 0);
              return;
            }
            ((l.goal = h ? 1 : 0),
              (l.dGoal = 0),
              (l.d = 0),
              (l.dv = 0),
              (l.wait = n === "pop" && (r || (h && !u)) ? c * 0.022 : 0),
              n === "now" && ((l.k = l.goal), (l.v = 0)));
          }),
            (this.kind = t));
        }
        peek() {
          return this.list.find((t) => t.goal === 1 && t.d > -0.5) ?? null;
        }
        pull(t, e, n) {
          t &&
            (t.pull = {
              to: e,
              s: n,
              t: 0,
            });
        }
        take(t) {
          t &&
            ((t.goal = 0),
            (t.k = 0),
            (t.v = 0),
            (t.pull = null),
            (t.m.visible = !1),
            t.m.position.copy(t.home));
        }
        update(t) {
          this.t += t;
          for (let e of this.list) {
            if (e.wait > 0) {
              ((e.wait -= t), e.d < 0 && (e.m.visible = !1));
              continue;
            }
            if (
              ((e.v += ((e.goal - e.k) * 190 - e.v * 17) * t),
              (e.k += e.v * t),
              e.goal === 0 && e.k < 0.02 && ((e.k = 0), (e.v = 0)),
              (e.dv += ((e.dGoal - e.d) * 130 - e.dv * 13) * t),
              (e.d += e.dv * t),
              e.dGoal === -1 &&
                e.d < -0.95 &&
                ((e.goal = 0),
                (e.k = 0),
                (e.v = 0),
                (e.d = 0),
                (e.dv = 0),
                (e.dGoal = 0)),
              (e.m.visible = e.k > 0.01 && e.d > -0.97),
              e.m.scale.setScalar(Math.max(0.001, e.k) * ux),
              e.m.position.copy(e.home),
              (e.m.position.y +=
                Math.sin(this.t * 1.4 + e.i * 1.7) * 0.004 + e.d * vO),
              e.pull)
            ) {
              let n = e.pull;
              ((n.t = Math.min(1, n.t + t / n.s)),
                e.m.position.lerp(n.to(), n.t * n.t));
            }
          }
        }
        drop() {
          this.g.removeFromParent();
        }
      }),
      (Qo = {
        at: [-0.0217, 0.7321, 0.5259],
        dir: [0.55, -0.45, 0.7],
        size: 0.92,
        lips: 0.18,
      }),
      (xO = new xe()),
      (yO = new P(1, 0, 0)),
      (px = class {
        constructor(t) {
          ((this.a = t),
            (this.head = t.rig.b.head.bone),
            (this.hold = new De()),
            (this.turn = new De()),
            (this.m = new Wt(dx(0), yc)),
            (this.hold.matrixAutoUpdate = !1),
            this.hold.matrix.copy(t.gearRest.head),
            this.turn.position.set(...Qo.at),
            this.turn.scale.setScalar(Qo.size),
            (this.aim = new xe().setFromUnitVectors(
              new P(0, 1, 0),
              new P(...Qo.dir).normalize(),
            )),
            this.turn.quaternion.copy(this.aim),
            this.m.layers.enable(1),
            (this.m.castShadow = !0),
            (this.m.position.y = -Ru),
            this.turn.add(this.m),
            this.hold.add(this.turn),
            this.head.add(this.hold),
            (this.hold.visible = !1),
            (this.left = 0),
            (this.wob = 0),
            (this.wv = 0),
            (this.slurp = 0));
        }
        bite(t) {
          ((this.m.geometry = dx(t)),
            (this.hold.visible = !0),
            (this.slurp = 0),
            this.set(1));
        }
        set(t) {
          this.left = t;
          let e = Math.max(0.02, t) * ux,
            n = ux * (0.62 + 0.38 * t);
          (this.m.scale.set(n, e, n), (this.m.position.y = -Ru * e));
        }
        sink(t) {
          this.turn.position.set(Qo.at[0], Qo.at[1] - t, Qo.at[2]);
        }
        kick(t = 1) {
          this.wv += 9 * t;
        }
        done(t) {
          t ? (this.hold.visible = !1) : (this.slurp = 1e-6);
        }
        get on() {
          return this.hold.visible;
        }
        update(t) {
          ((this.wv += (-this.wob * 260 - this.wv * 11) * t),
            (this.wob += this.wv * t),
            this.turn.quaternion
              .copy(this.aim)
              .multiply(xO.setFromAxisAngle(yO, this.wob * 0.12)),
            this.slurp > 0 &&
              ((this.slurp += t / 0.12),
              this.set(Math.max(0.02, this.left - (t / 0.12) * 0.27)),
              (this.slurp >= 1 || this.left <= Qo.lips) &&
                ((this.slurp = 0), (this.hold.visible = !1))));
        }
        lips(t) {
          return (
            this.turn.updateWorldMatrix(!0, !1),
            this.turn.localToWorld(t.set(0, (Qa - Ru) * ux * Qo.lips, 0))
          );
        }
        end(t) {
          return (
            this.m.updateWorldMatrix(!0, !1),
            this.m.localToWorld(t.set(0, Qa, 0))
          );
        }
        drop() {
          this.hold.removeFromParent();
        }
      }),
      (y8 = Qo.lips));
  });
}
