// scenes/alpaca/celebration — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
var lp, SE, Lb, EE, $N, cp, qN, Yh, Xg, wE, Yg, XN, YN, Kg, Kh, Pb;
function KN(i, t, e, n, s) {
  let r = lp(
      Math.hypot(t, e, n),
      Math.abs(i.L1 - i.L2) + 0.001,
      i.L1 + i.L2 - 1e-4,
    ),
    o =
      s *
      (Math.PI -
        Math.acos(
          lp((i.L1 * i.L1 + i.L2 * i.L2 - r * r) / (2 * i.L1 * i.L2), -1, 1),
        )),
    a = i.L1 + i.L2 * Math.cos(o),
    l = i.L2 * Math.sin(o),
    c = Math.asin(lp(t / a, -1, 1)),
    h = -a * Math.cos(c),
    u = -l;
  return [Math.atan2(h * n - u * e, h * e + u * n), c, o];
}
function jN(i, t, { pitch: e, roll: n, sway: s, lift: r, spread: o }, a) {
  let l = i.restRig,
    c = Math.cos(e),
    h = Math.sin(e),
    u = Math.cos(n),
    d = Math.sin(n);
  for (let f of ["FL", "FR", "BL", "BR"]) {
    let p = l.legs[f],
      m = f[0] === "F",
      g = Math.sign(p.x),
      v = p.y - l.py,
      x = p.z - l.pz,
      b = p.x * u - v * d,
      y = p.x * d + v * u,
      w = b + s,
      S = l.py + y * c - x * h + r,
      E = l.pz + y * h + x * c,
      _ = p.x + g * o * (m ? cp.F : cp.B) * qN[f] - w,
      A = $N - S,
      T = p.z + (m ? 1 : -1) * o * cp.long - E,
      N = A * c + T * h,
      C = -A * h + T * c,
      [I, L, k] = KN(p, _ * u + N * d, -_ * d + N * u, C, m ? 1 : -1);
    (t("up" + f, I, 0, L, a), t("lo" + f, k, 0, 0, a));
  }
}
function ZN(i, t, e, n) {
  let s = t.t,
    r = i.jump,
    o = t.hop < Yg.length ? t.meet + Yg[t.hop][0] : t.next,
    a = s >= o - 0.2,
    l = !!r.clip,
    c = l || a ? 0 : s < t.meet + wE.gather ? 1 : wE.stays;
  if (((t.k = Lb(t.k, c, c > t.k ? 16 : 11, n)), s >= o && !l && t.k < 0.04)) {
    let S = t.hop < Yg.length ? Yg[t.hop][1] : YN;
    (r.hop(S), t.hop++, (t.next = s + XN), t.nods++);
  }
  let h = t.k,
    u = h * (1 - (1 - Xg.left) * SE((s - Xg.from) / (Xg.to - Xg.from))),
    d = s * Yh.rate * Math.PI * 2,
    f = Math.sin(s * Yh.buzz),
    p = Math.sin(d),
    m = Yh.sway * u * p,
    g = -Yh.roll * u * Math.sin(d + 0.5) + Yh.fine * u * f,
    v = cp.nose * h + Yh.pitch * u * Math.sin(d * 0.5 + 1),
    x = -cp.dip * h - 0.012 * u * (0.5 + 0.5 * Math.sin(d * 2 + 1));
  (e("body", v, 0, g),
    jN(
      i,
      e,
      {
        pitch: v,
        roll: g,
        sway: m,
        lift: x,
        spread: h,
      },
      1,
    ),
    (i.model.position.x = m));
  let b = s >= t.meet,
    y = b ? (Math.floor((s - t.meet) / Kg.every) % 2 ? Kg.right : Kg.left) : 0;
  ((t.yaw = Lb(t.yaw, y, 6, n)),
    (t.up = Lb(t.up, b ? Kg.up : s < 0.3 ? 0.22 : 0, 8, n)));
  let w = Math.sin(d - 0.7) * u;
  return (
    e("neck", t.up * 0.55 - v, t.yaw * 0.42, -g * 0.8 + w * 0.05),
    e("head", t.up * 0.75, t.yaw * 0.58, t.yaw * -0.1 - w * 0.08),
    e("earL", 0.1 + 0.16 * h + w * 0.12, 0, -0.22),
    e("earR", 0.1 + 0.16 * h - w * 0.12, 0, 0.22),
    e("tail", 0.3 * h - 0.25 * (1 - h), Math.sin(s * 8) * 0.22, 0),
    {
      lift: x,
      z: 0,
      eye: 1,
    }
  );
}
function JN(i, t, e) {
  let n = SE((t.t - t.delay) / Kh.ramp),
    s = t.follow?.foal ? t.follow.foal.nods : 0;
  (s !== t.nods && ((t.nods = s), (t.nodT = 0)), (t.nodT += t.dt));
  let r = Kh.nod * Math.sin(lp((t.nodT - 0.2) / 0.5, 0, 1) * Math.PI);
  return (
    e("neck", (Kh.neck + r) * n, t.yaw * 0.45 * n, 0),
    e("head", (Kh.head + r * 0.5) * n, t.yaw * 0.55 * n, t.yaw * 0.25 * n),
    e("earL", Kh.ear * n, 0, -0.1 * n),
    e("earR", Kh.ear * n, 0, 0.1 * n),
    EE
  );
}
function TE(i, t = {}) {
  return (
    (i.foal = {
      kind: "baby",
      t: 0,
      dt: 0,
      rate: 1,
      meet: 0.8,
      k: 0,
      hop: 0,
      next: 0,
      nods: 0,
      yaw: 0,
      up: 0.22,
      ...t,
    }),
    (i.look.ty = i.look.tp = 0),
    i.foal
  );
}
function AE(i, t, e, n = 0) {
  return (
    (i.foal = {
      kind: "parent",
      t: 0,
      dt: 0,
      rate: 1,
      nods: 0,
      nodT: 9,
      follow: t,
      yaw: e,
      delay: n,
    }),
    (i.look.ty = i.look.tp = 0),
    i.foal
  );
}
function RE(i) {
  ((i.foal = null), (i.model.position.x = 0));
}
function CE(i, t, e) {
  let n = i.foal;
  return n
    ? ((n.dt = e),
      (n.t += e * n.rate),
      (i.look.next = 9),
      n.kind === "baby" ? ZN(i, n, t, e) : JN(i, n, t))
    : EE;
}
export {
  KN,
  jN,
  ZN,
  JN,
  TE,
  AE,
  RE,
  CE,
  lp,
  SE,
  Lb,
  EE,
  $N,
  cp,
  qN,
  Yh,
  Xg,
  wE,
  Yg,
  XN,
  YN,
  Kg,
  Kh,
  Pb,
};
export function initialize() {
  Pb = oe(() => {
    ((lp = (i, t, e) => Math.min(e, Math.max(t, i))),
      (SE = (i) => ((i = lp(i, 0, 1)), i * i * (3 - 2 * i))),
      (Lb = (i, t, e, n) => i + (t - i) * (1 - Math.exp(-e * n))),
      (EE = {
        lift: 0,
        z: 0,
        eye: 1,
      }),
      ($N = 0.02),
      (cp = {
        F: 0.15,
        B: 0.13,
        long: 0.035,
        dip: 0.055,
        nose: 0.05,
      }),
      (qN = {
        FL: 1.12,
        FR: 0.84,
        BL: 0.88,
        BR: 1.14,
      }),
      (Yh = {
        rate: 1.75,
        roll: 0.13,
        sway: 0.03,
        pitch: 0.035,
        fine: 0.014,
        buzz: 38,
      }),
      (Xg = {
        from: 0.8,
        to: 2,
        left: 0.45,
      }),
      (wE = {
        gather: 0.7,
        stays: 0.4,
      }),
      (Yg = [
        [0.85, 0.46],
        [1.5, 0.34],
        [2, 0.26],
      ]),
      (XN = 3.4),
      (YN = 0.24),
      (Kg = {
        up: -0.24,
        left: -0.95,
        right: 0.32,
        every: 1.5,
      }),
      (Kh = {
        neck: 0.44,
        head: 0.3,
        ear: 0.18,
        ramp: 0.5,
        nod: 0.12,
      }));
  });
}
