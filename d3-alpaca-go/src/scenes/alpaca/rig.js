// scenes/alpaca/rig — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { P, Ue, nn, xe } from "../../vendor/three-runtime.js";
import { Xh, qh } from "./idle.js";
var nv,
  Qs,
  wF,
  JE,
  SF,
  EF,
  TF,
  AF,
  oi,
  so,
  Lr,
  Vb,
  Wb,
  RF,
  CF,
  QE,
  Gb,
  tT,
  ev,
  fp,
  eT,
  qb;
function nT(i) {
  return (
    (i.shake = {
      t: 0,
      rate: 1,
      beat: -1,
      part: "shake",
      loud: 0,
    }),
    (i.look.ty = i.look.tp = 0),
    i.shake
  );
}
function $b(i) {
  ((i.shake = null), (i.onShed = null), (i.model.position.x = 0));
}
function LF(i, t, e) {
  let n = nv((t.t - oi.gather) / oi.shake, 0, 1),
    s = CF(n),
    r = Qs(n / so.in) * (1 - Qs((n - 1 + so.out) / so.out)),
    o = Qs(t.t / oi.gather) * (1 - Qs((t.t - oi.gather) / 0.14)),
    a = (u) => Math.sin(s - u) * r;
  (e("head", 0.1 * o, a(0) * 0.32, a(0) * 0.38),
    e("neck", 0.3 * o, a(0.4) * 0.28, a(0.4) * 0.12),
    e("chest", 0, a(0.9) * 0.08, a(0.9) * 0.13),
    e("hips", 0, -a(1.7) * 0.08, a(1.7) * 0.12),
    e("tail", 0.3 * o - 0.55 * r, a(2.5) * 0.95, 0),
    (i.model.position.x = a(1.2) * so.sway));
  let l = -0.18 * r,
    c = a(1.1) * 0.3;
  (e("earL", -0.4 * o, 0, -l + c),
    e("earR", -0.4 * o, 0, l + c),
    (i.dispV.x += Math.cos(s - 1.2) * r * so.slosh * (t.dt ?? 0)));
  let h = Math.floor(s / Math.PI);
  return (
    h !== t.beat && r > 0.12 && ((t.beat = h), i.onShed?.(r, h % 2 ? -1 : 1)),
    (t.loud = r),
    {
      lift:
        -so.sink *
          Math.max(o, Qs(n / so.in) * (1 - Qs((t.t - Vb) / oi.settle))) -
        0.012 * o,
      eye: 1 + (0.1 - 1) * Qs(t.t / 0.1) * (1 - Qs((t.t - Vb + 0.12) / 0.2)),
    }
  );
}
function PF(i, t, e) {
  let n = t.t - Wb,
    s = Qs((n - oi.turn - oi.hold) / oi.back),
    r = Qs(n / oi.turn) * (1 - s),
    o = wF((n - Lr.ear) / 0.26) * (1 - s),
    a = Qs((n - Lr.hoof) / 0.3) * (1 - Qs((n - oi.turn - oi.hold + 0.3) / 0.3)),
    l = Math.sin(Math.max(0, n - oi.turn) * 2.6) * r;
  return (
    (i.model.position.x = 0),
    e("body", 0, -0.12 * r, 0),
    e("hips", 0, 0.12 * r, 0),
    e("chest", 0, Lr.yaw[0] * r, 0),
    e("neck", -0.08 * r, Lr.yaw[1] * r, 0),
    e("head", 0.1 * r + l * 0.02, Lr.yaw[2] * r, -0.14 * r),
    e("earL", Lr.near[0] * o, Lr.near[1] * o, Lr.near[2] * o),
    e("earR", Lr.far[0] * o, Lr.far[1] * o, Lr.far[2] * o),
    e("tail", -0.25 * r, Math.sin(i.t * 9) * 0.2 * r, 0),
    (t.loud = 0),
    {
      lift: -0.012 * r,
      eye: 1,
      hoof: a,
    }
  );
}
function IF(i, t, e, n, s) {
  let r = i.restRig,
    o = t.body ?? eT;
  QE.setFromEuler(tT.set(o[0], o[1], o[2], "YXZ"));
  for (let a of SF) {
    let l = r.legs[a],
      c = a[0] === "F",
      h = (c ? t.chest : t.hips) ?? eT,
      u = a === "FR" ? s : 0;
    (Gb.setFromEuler(tT.set(h[0], h[1], h[2], "YXZ")).premultiply(QE),
      ev.set(l.x, l.y - r.py, l.z - r.pz).applyQuaternion(Gb),
      fp
        .set(
          l.x - ev.x - i.model.position.x,
          EF + 0.05 * u - ev.y - r.py - n,
          l.z + 0.035 * u - ev.z - r.pz,
        )
        .applyQuaternion(Gb.invert()));
    let d = fp.length(),
      f = l.L1 + l.L2,
      [p, m] = qh(l, -Math.max(d, f * AF * (1 - u)), 0, c ? 1 : -1);
    (e(
      "up" + a,
      Math.atan2(-fp.z, -fp.y) + p,
      0,
      Math.asin(nv(fp.x / d, -1, 1)),
    ),
      e("lo" + a, m, 0, 0));
  }
}
function iT(i, t, e, n) {
  let s = i.shake;
  if (!s) return JE;
  if (((s.dt = n), (s.t += n * s.rate), (i.look.ty = i.look.tp = 0), s.t >= RF))
    return ($b(i), JE);
  s.part = s.t < Wb ? "shake" : "look";
  let r = s.part === "shake" ? LF(i, s, e) : PF(i, s, e);
  return (IF(i, t, e, r.lift, r.hoof ?? 0), r);
}
export {
  nT,
  $b,
  LF,
  PF,
  IF,
  iT,
  nv,
  Qs,
  wF,
  JE,
  SF,
  EF,
  TF,
  AF,
  oi,
  so,
  Lr,
  Vb,
  Wb,
  RF,
  CF,
  QE,
  Gb,
  tT,
  ev,
  fp,
  eT,
  qb,
};
export function initialize() {
  qb = oe(() => {
    Ue();
    Xh();
    ((nv = (i, t, e) => Math.min(e, Math.max(t, i))),
      (Qs = (i) => ((i = nv(i, 0, 1)), i * i * (3 - 2 * i))),
      (wF = (i) => ((i = nv(i, 0, 1) - 1), 1 + i * i * (2.6 * i + 1.6))),
      (JE = {
        lift: 0,
        eye: 1,
      }),
      (SF = ["FL", "FR", "BL", "BR"]),
      (EF = 0.02),
      (TF = Math.PI * 2),
      (AF = 0.995),
      (oi = {
        gather: 0.16,
        shake: 1.15,
        settle: 0.32,
        turn: 0.62,
        hold: 1.5,
        back: 0.6,
      }),
      (so = {
        hz: [6.6, 4.4],
        in: 0.16,
        out: 0.44,
        sink: 0.014,
        sway: 0.03,
        slosh: 26,
      }),
      (Lr = {
        ear: 0.34,
        hoof: 0.16,
        near: [0, 0, 0.5],
        far: [0.6, 0.2, 0.3],
        yaw: [-0.2, -0.38, -0.12],
      }),
      (Vb = oi.gather + oi.shake),
      (Wb = Vb + oi.settle),
      (RF = Wb + oi.turn + oi.hold + oi.back));
    CF = (i) =>
      TF * oi.shake * (so.hz[0] * i + ((so.hz[1] - so.hz[0]) * i * i) / 2);
    ((QE = new xe()),
      (Gb = new xe()),
      (tT = new nn()),
      (ev = new P()),
      (fp = new P()),
      (eT = [0, 0, 0]));
  });
}
