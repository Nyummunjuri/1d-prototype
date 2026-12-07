// scenes/alpaca/pose — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { P, Re, Ue } from "../../vendor/three-runtime.js";
var bb, lE, cE, EN, uE, TN, AN, RN, CN, dE, LN, PN, _b, Mb, hE, NN, mE;
function fE(i) {
  let t = (o) => i.b[o].bone.getWorldPosition(new P()),
    e = t("body"),
    n = {};
  for (let o of uE) {
    let a = t("up" + o),
      l = t("lo" + o),
      c = a.distanceTo(l);
    n[o] = {
      x: a.x,
      y: a.y,
      z: a.z,
      L1: c,
      L2: a.y - dE - c,
    };
  }
  let s = (n.FL.z + n.FR.z) / 2,
    r = (n.BL.z + n.BR.z) / 2;
  return {
    legs: n,
    py: e.y,
    pz: e.z,
    span: s - r,
    share: (e.z - r) / (s - r),
  };
}
function wb(i, t, e) {
  if (t.rest)
    ((i.restF = Math.min(1, i.restF + e / _b.F)),
      i.restF > _b.after && (i.restB = Math.min(1, i.restB + e / _b.B)));
  else {
    let n = t.restRate ?? 1;
    ((i.restB = Math.max(0, i.restB - (e * n) / Mb.B)),
      i.restB < Mb.after && (i.restF = Math.max(0, i.restF - (e * n) / Mb.F)));
  }
}
function IN(i, t, e, n, s) {
  let r = n - t,
    o = s - e,
    a = bb(Math.hypot(r, o), Math.abs(i.L1 - i.L2) + 0.001, i.L1 + i.L2 - 1e-4),
    l = Math.atan2(-o, -r),
    c =
      l -
      Math.acos(
        bb((i.L1 * i.L1 + a * a - i.L2 * i.L2) / (2 * i.L1 * a), -1, 1),
      ),
    h =
      l +
      Math.acos(
        bb((i.L2 * i.L2 + a * a - i.L1 * i.L1) / (2 * i.L2 * a), -1, 1),
      );
  return [c, h - c];
}
function kN(i, t, e) {
  let n = i.nap;
  return (
    e < 1
      ? ((n.goal = 0), (n.next = 3 + Math.random() * 6))
      : ((n.next -= t),
        n.next <= 0 &&
          ((n.goal = 1 - n.goal),
          (n.next = n.goal ? 7 + Math.random() * 10 : 4 + Math.random() * 8))),
    (n.k = EN(n.k, n.goal, n.goal ? 0.8 : 7, t)),
    n.goal && (i.look.ty = i.look.tp = 0),
    n.k
  );
}
function pE(i, t, e) {
  let n = i.w,
    s = i.restRig,
    r = lE(n.restF, 0, 1),
    o = lE(n.restB, 0, 1);
  if (r + o === 0) return NN;
  let a = TN * r,
    l = AN * o,
    c = Math.atan2(a - l, s.span),
    h = l + (a - l) * s.share,
    u = Math.sin(c),
    d = Math.cos(c),
    f = Math.min(r, o);
  t("body", c, 0, n.restLean * f, 1);
  let p = Math.sin(r * Math.PI) * (1 - o) * 0.2;
  (t("neck", -c * hE.neck + p, 0, -n.restLean * 0.6 * f, 1),
    t("head", -c * hE.head - p * 0.5, 0, 0, 1));
  for (let v of uE) {
    let x = s.legs[v],
      b = v[0] === "F",
      y = cE(b ? r : o, 0.35, 1),
      w = x.y - s.py,
      S = x.z - s.pz,
      E = s.py + w * d - S * u - h,
      _ = s.pz + w * u + S * d,
      A = x.z + (b ? -RN : CN) * y,
      [T, N] = IN(x, E, _, dE + 0.03 * Math.sin(y * Math.PI), A);
    (t("up" + v, T - c, 0, -Math.sign(x.x) * (b ? LN : PN) * y, 1),
      t("lo" + v, N, 0, 0, 1));
  }
  let m = kN(i, e, f),
    g = Math.sin(i.t * 1.15) * f;
  return (
    t("chest", g * 0.03, 0, 0, 1),
    t("neck", (-0.05 + 0.2 * m) * f - g * 0.025, 0, 0, 1),
    t("head", (0.1 + 0.2 * m) * f, 0, 0, 1),
    t("earL", (0.1 + 0.3 * m) * f, 0, 0, 1),
    t("earR", (0.1 + 0.3 * m) * f, 0, 0, 1),
    t("tail", 0.45 * f, 0, 0, 1),
    {
      sink: h,
      breath: g * 0.004,
      eye: 1 - 0.88 * m,
    }
  );
}
export {
  fE,
  wb,
  IN,
  kN,
  pE,
  bb,
  lE,
  cE,
  EN,
  uE,
  TN,
  AN,
  RN,
  CN,
  dE,
  LN,
  PN,
  _b,
  Mb,
  hE,
  NN,
  mE,
};
export function initialize() {
  mE = oe(() => {
    Ue();
    (({ clamp: bb, smootherstep: lE, smoothstep: cE, damp: EN } = Re),
      (uE = ["FL", "FR", "BL", "BR"]),
      (TN = 0.165),
      (AN = 0.19),
      (RN = 0.07),
      (CN = 0.1),
      (dE = 0.02),
      (LN = 0.2),
      (PN = 0.34),
      (_b = {
        F: 1,
        B: 1.15,
        after: 0.55,
      }),
      (Mb = {
        B: 0.75,
        F: 0.7,
        after: 0.5,
      }),
      (hE = {
        neck: 0.55,
        head: 0.45,
      }));
    NN = {
      sink: 0,
      breath: 0,
      eye: 1,
    };
  });
}
