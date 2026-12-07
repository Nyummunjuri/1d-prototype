// scenes/alpaca/idle — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { Ue, xe } from "../../vendor/three-runtime.js";
var Da, Io, jl, ON, xE, bE, yE, ze, ap, Fa, Tb, VN, WN, Xh;
function qh(i, t, e, n) {
  let s = Da(
      Math.hypot(t, e),
      Math.abs(i.L1 - i.L2) + 0.001,
      i.L1 + i.L2 - 1e-4,
    ),
    r = Math.atan2(-e, -t),
    o =
      r -
      n *
        Math.acos(
          Da((i.L1 * i.L1 + s * s - i.L2 * i.L2) / (2 * i.L1 * s), -1, 1),
        ),
    a =
      r +
      n *
        Math.acos(
          Da((i.L2 * i.L2 + s * s - i.L1 * i.L1) / (2 * i.L2 * s), -1, 1),
        );
  return [o, a - o];
}
function Ab(i, t, e) {
  (t("neck", 0, i.face * 0.4 * e, 0), t("head", 0, i.face * 0.6 * e, 0));
}
function BN(i, t, e) {
  let n = t.t,
    s = i.restRig,
    r = [s.py, s.pz],
    o = n - ze.crouch,
    a = Math.sin(o * ze.beat * Math.PI * 2),
    l = o - ze.rise - ze.hold,
    c = Da(l / ze.fall, 0, 1),
    h = l - ze.fall,
    u =
      o < 0
        ? ze.dip * Io(n / ze.crouch)
        : (jl(ze.dip, 1, ON(o / ze.rise)) +
            ze.bob * Io((o - ze.rise) / 0.3) * a) *
            (1 - c * c) +
          ze.thud * Math.sin(Da(h / ze.give, 0, 1) * Math.PI),
    d = Da(u, 0, 1.2),
    f = Math.min(u, 0),
    p = Io(o / ze.rise);
  (o >= 0 && !t.sprung && ((t.sprung = !0), i.onSpring?.()),
    h >= 0 && !t.landed && ((t.landed = !0), i.onLand?.()));
  let m = u * ze.body,
    g = m + d * ze.hips,
    v = m + d * ze.chest,
    x = jl(s.legs.BL.y, ze.hip, Math.min(1, d)) + f * ze.sink,
    b = s.legs.BL.z,
    [y, w] = xE(s.legs.BL.y - r[0], s.legs.BL.z - r[1], g),
    S = x - (r[0] + y),
    E = b + ze.lean * Math.min(1, d) - (r[1] + w);
  (e("body", m, 0, 0),
    e("hips", d * ze.hips, 0, 0),
    e("chest", d * ze.chest, 0, Math.sin(i.t * 3) * 0.03 * d));
  for (let T of ["BL", "BR"]) {
    let N = s.legs[T],
      [C, I] = qh(N, yE - x, -ze.lean * Math.min(1, d), -1);
    (e("up" + T, C - g, 0, 0), e("lo" + T, I, 0, 0));
  }
  let _ = Io(d / (l > 0 ? 0.7 : 0.22));
  for (let T of ["FL", "FR"]) {
    let N = s.legs[T],
      C = T === "FL" ? 1 : -1,
      [I, L] = xE(N.y - r[0], N.z - r[1], v),
      [k, B] = qh(N, yE - (r[0] + I + S), N.z - (r[1] + L + E), 1),
      H = Math.sin(i.t * 7 + C * 0.9) * ze.paddle * Io(o - ze.rise);
    (e("up" + T, jl(k - v, ze.arm + H, _), 0, -C * 0.12 * _),
      e("lo" + T, jl(B, ze.fore - H * 0.7, _), 0, 0));
  }
  let A = Math.sin(i.t * 2.3);
  return (
    Ab(t, e, p),
    e("neck", d * ze.neck - p * ze.chin - f * 1.4, A * 0.05 * p, 0),
    e("head", d * ze.head - p * ze.nose + f * 0.6, A * 0.1 * p, A * 0.07 * p),
    e("earL", p * ze.ear, 0, -0.08 * p),
    e("earR", p * ze.ear, 0, 0.08 * p),
    e("tail", p * ze.tail, Math.sin(i.t * 12) * 0.55 * p, 0),
    {
      lift: S,
      z: E,
      eye: jl(1, 0.1, Io((o + 0.05) / 0.2)),
    }
  );
}
function zN(i, t, e) {
  let n = Io(t.t / 0.2);
  return (
    Ab(t, e, n),
    e("earL", -ap.ear * n, 0, -0.1 * n),
    e("earR", -ap.ear * n, 0, 0.1 * n),
    e("tail", ap.tail * n, Math.sin(i.t * 13) * ap.wag * n, 0),
    {
      lift: 0,
      z: 0,
      eye: jl(1, 0.14, n),
    }
  );
}
function HN(i, t, e) {
  let n = Io((t.t - Fa.wait) / Fa.drop);
  return (
    Ab(t, e, n),
    e("neck", Fa.neck * n, 0, 0),
    e("head", Fa.head * n, 0, -0.05 * n),
    e("earL", Fa.ear * n, 0, -Fa.side * n),
    e("earR", Fa.ear * n, 0, Fa.side * n),
    {
      lift: 0,
      z: 0,
      eye: jl(1, 0.08, n),
    }
  );
}
function GN(i, t, e) {
  let n = Io((t.t - t.delay) / Tb.ramp);
  return (
    e("neck", -0.06 * n, t.yaw * Tb.neck * n, 0),
    e("head", -0.04 * n, t.yaw * Tb.head * n, 0),
    bE
  );
}
function Rb(i, t, e = {}) {
  let n =
    t === "watch" ? "watch" : t === 1 ? "first" : t <= 3 ? "placed" : "low";
  return (
    (i.tier = {
      kind: n,
      t: 0,
      look: i.look.next,
      face: 0,
      ...e,
    }),
    (i.look.ty = i.look.tp = 0),
    n === "placed" &&
      i.set({
        joy: ap.joy[t],
        sad: 0,
      }),
    n === "low" &&
      i.set({
        sad: 1,
      }),
    i.tier
  );
}
function _E(i) {
  (i.tier && (i.look.next = i.tier.look),
    (i.tier = null),
    (i.onSpring = i.onLand = null),
    i.set({
      joy: 0,
      sad: 0,
    }),
    Object.assign(i.w, {
      joy: 0,
      sad: 0,
    }),
    i.jump.reset());
}
function ME(i, t, e) {
  let n = i.tier;
  return n ? ((n.t += e), (i.look.next = 9), VN[n.kind](i, n, t)) : bE;
}
function Cb(i, t) {
  let e = i.rig.b.head;
  return e.bone.localToWorld(
    t
      .set(0, 0.03, 0.33)
      .applyQuaternion(WN.copy(e.P).multiply(e.rest).invert()),
  );
}
export {
  qh,
  Ab,
  BN,
  zN,
  HN,
  GN,
  Rb,
  _E,
  ME,
  Cb,
  Da,
  Io,
  jl,
  ON,
  xE,
  bE,
  yE,
  ze,
  ap,
  Fa,
  Tb,
  VN,
  WN,
  Xh,
};
export function initialize() {
  Xh = oe(() => {
    Ue();
    ((Da = (i, t, e) => Math.min(e, Math.max(t, i))),
      (Io = (i) => ((i = Da(i, 0, 1)), i * i * (3 - 2 * i))),
      (jl = (i, t, e) => i + (t - i) * e),
      (ON = (i) => ((i = Da(i, 0, 1) - 1), 1 + i * i * (2.3 * i + 1.3))),
      (xE = (i, t, e) => {
        let n = Math.cos(e),
          s = Math.sin(e);
        return [i * n - t * s, i * s + t * n];
      }),
      (bE = {
        lift: 0,
        z: 0,
        eye: 1,
      }),
      (yE = 0.02),
      (ze = {
        crouch: 0.16,
        rise: 0.42,
        dip: -0.16,
        hold: 0.5,
        fall: 0.36,
        give: 0.34,
        thud: -0.11,
        body: -0.92,
        chest: -0.26,
        hips: 0.2,
        hip: 0.318,
        sink: 0.3,
        lean: 0.03,
        neck: 1,
        head: -0.13,
        ear: 0.2,
        tail: -0.75,
        chin: 0.1,
        nose: 0.12,
        arm: -0.55,
        fore: 1.75,
        paddle: 0.26,
        beat: 1.25,
        bob: 0.05,
      }),
      (ap = {
        joy: {
          2: 0.62,
          3: 0.5,
        },
        ear: 0.12,
        tail: -0.85,
        wag: 0.85,
      }),
      (Fa = {
        wait: 0.25,
        drop: 0.9,
        neck: 0.26,
        head: 0.12,
        ear: 0.25,
        side: 0.5,
      }),
      (Tb = {
        neck: 0.42,
        head: 0.58,
        ramp: 0.42,
      }));
    VN = {
      first: BN,
      placed: zN,
      low: HN,
      watch: GN,
    };
    WN = new xe();
  });
}
