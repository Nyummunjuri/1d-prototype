// scenes/alpaca/gait — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { Xh, qh } from "./idle.js";
var NE, Cr, wn, nF, iF, Zg, sF, rF, Cs, Zh, jh, Ua, Oa, In, mi, oF, Nb, dF, dp;
function hp(i, t, e, n, s, r = 0, o = 0) {
  let a = i.restRig,
    l = a.legs[t],
    [c, h] = nF(l.y - a.py, l.z - a.pz, e),
    [u, d] = qh(
      l,
      iF + r - (a.py + c + n),
      l.z + o - (a.pz + h + s),
      t[0] === "F" ? 1 : -1,
    );
  return [u - e, d];
}
function up(i, t, e) {
  for (let n of t) {
    let s = i[n];
    s && ((s[0] *= e), (s[1] *= e), (s[2] *= e));
  }
}
function FE(i) {
  for (let t = i.length - 1; t > 0; t--) {
    let e = Math.floor(Math.random() * (t + 1));
    [i[t], i[e]] = [i[e], i[t]];
  }
  return i;
}
function aF() {
  return (
    Nb.length || (Nb = FE([0, 1, 2, 3, 4, 5, 6, 7])),
    (Nb.pop() + 0.2 + Math.random() * 0.6) / 4 - 1
  );
}
function lF() {
  let i = [],
    t = FE(["stamp", "look", "toss", "look", "stamp"]),
    e = (s) => s[0] + Math.random() * (s[1] - s[0]),
    n = e(Zh.gap);
  for (let s of t) {
    let r = {
      stamp: jh.len,
      look: Ua.len,
      toss: Oa.len,
    }[s];
    if (n + r > 1.85) break;
    (i.push({
      kind: s,
      at: n,
      len: r,
      side: Math.random() < 0.5 ? 1 : -1,
      taps: 0,
    }),
      (n += r + e(Zh.rest)));
  }
  return i;
}
function cF(i, t, e, n, s, r, o) {
  if (e.kind === "stamp") {
    let a = e.side > 0 ? "FL" : "FR",
      l = Math.sin(n * Math.PI * 2);
    ((o[a] = [l * l * jh.up * s, jh.on * s * Math.sin(n * Math.PI)]),
      r("chest", 0, 0, -e.side * jh.roll * s * Math.sin(n * Math.PI)),
      r("neck", l * l * jh.nod * 0.6 * s, 0, 0),
      r("head", l * l * jh.nod * 0.4 * s, 0, 0));
    let c = Math.floor(n * 2 + 0.08);
    c > e.taps && ((e.taps = c), s > 0.5 && i.onStamp?.(e.side));
  } else if (e.kind === "look") {
    let a = Cr((n * e.len) / Ua.ramp) * Cr(((1 - n) * e.len) / Ua.ramp) * s;
    (r("neck", -0.05 * a, e.side * Ua.yaw * Ua.neck * a, 0),
      r(
        "head",
        -0.03 * a,
        e.side * Ua.yaw * Ua.head * a,
        e.side * Ua.tilt * a,
      ));
  } else {
    let a = Math.sin(n * Math.PI) * s,
      l = Math.sin(n * e.len * Oa.rate);
    (r("neck", -Oa.up * 0.6 * a, 0, 0),
      r("head", -Oa.up * a, l * Oa.shake * a, l * Oa.shake * 0.6 * a),
      r("earL", -l * Oa.ear * a, 0, 0),
      r("earR", l * Oa.ear * a, 0, 0));
  }
}
function Fb(i, t, e) {
  (t("neck", i.nod * 0.4 * e, i.yaw * 0.4 * e, 0),
    t("head", i.nod * 0.6 * e, i.yaw * 0.6 * e, i.tilt * e));
}
function kE(i, t, e, n) {
  up(n, oF, 0);
  let s = t.kind === "coil",
    r = (t.d = wn(t.d, rF[t.kind][t.count], 1 - Math.exp(-Cs.rate * t.dt))),
    o = s ? 0 : Cr(t.t / 0.4) * (1 - t.still),
    a = {};
  t.still = wn(t.still, t.count >= 3 ? 1 : 0, 1 - Math.exp(-7 * t.dt));
  for (let v of t.plan)
    t.t >= v.at &&
      t.t < v.at + v.len &&
      cF(i, t, v, (t.t - v.at) / v.len, 1 - t.still, e, a);
  let l = Cs.pitch * r,
    c = Cs.chest * r,
    h = Cs.neck * r,
    u = -Cs.sink * r,
    d = -Cs.back * r,
    f = Cs.face * r - l - c - h,
    p = Cs.ear * r * (s ? 1 : 0.5) - (s ? 0 : t.ear * 0.5),
    m = Cs.tail * r;
  (e("body", l, 0, 0),
    e("chest", c, 0, 0),
    e("neck", h, 0, 0),
    e("head", f, 0, 0),
    e("earL", p, 0, 0),
    e("earR", p, 0, 0),
    e("tail", m, 0, 0));
  let g = s ? 0 : Cr(t.t / 0.5);
  if ((Fb(t, e, g), s && t.count >= 3)) {
    let v = Math.sin(i.t * 43) * Cs.shiver * r;
    (e("chest", 0, 0, v),
      e("head", 0, v * 1.4, -v * 1.2),
      e("earL", 0, 0, v * 2),
      e("earR", 0, 0, -v * 2));
  }
  for (let v of Zg) {
    let x = a[v] || [0, 0],
      b = v[0] === "F",
      [y, w] = hp(
        i,
        v,
        l + (b ? c : 0),
        u,
        d,
        x[0] + (b ? Cs.toe * r : 0),
        x[1] + (b ? Cs.reach * r : 0),
      );
    (e("up" + v, y, 0, 0), e("lo" + v, w, 0, 0));
  }
  return (
    (t.from = {
      pitch: l,
      chest: c,
      neck: h,
      head: f,
      lift: u,
      z: d,
      ear: p,
      tail: m,
      stance: g,
    }),
    {
      lift: u,
      z: d,
      eye: s ? wn(1, Cs.eye, r) : 1,
    }
  );
}
function hF(i, t, e, n) {
  let s = t.t,
    r = t.from,
    o = Cr(s / In.push),
    a = Cr((s - In.push * 0.8) / 0.1),
    l = Cr((s - In.land) / (In.end - In.land)),
    c = 1 - l;
  (up(n, Object.keys(n), l),
    !t.fired && s >= 0.02 && ((t.fired = !0), i.onPush?.()));
  let h = wn(wn(r.pitch, In.drive, o), In.fly, a),
    u = wn(r.neck, In.neck, o),
    d =
      Math.sin(
        NE((s - In.push * 0.8) / (In.land + 0.06 - In.push * 0.8), 0, 1) *
          Math.PI,
      ) * In.hop,
    f = wn(r.lift, 0, o) + d,
    p = wn(r.z, In.surge, o);
  (e("body", h, 0, 0, c),
    e("chest", r.chest * (1 - o), 0, 0, c),
    e("neck", u, 0, 0, c),
    e("head", In.face - h - u, 0, 0, c),
    Fb(t, e, r.stance * (1 - Cr(s / (In.push * 2)))));
  let m = wn(r.ear, In.ear, o),
    g = wn(r.tail, In.tail, o);
  (e("earL", m, 0, 0, c), e("earR", m, 0, 0, c), e("tail", g, 0, 0, c));
  for (let v of Zg) {
    let x = v[0] === "F",
      b = x ? In.front : In.back,
      y = (v[1] === "L" ? 1 : -1) * In.split,
      [w, S] = hp(i, v, h, f, p);
    (e("up" + v, wn(w, b[0] + y, a), 0, 0, c),
      e("lo" + v, wn(S, b[1], a), 0, 0, c));
  }
  return (
    !t.down && s >= In.land - 0.04 && ((t.down = !0), i.onPlant?.()),
    s >= In.end && (i.stall = null),
    {
      lift: f * c - i.hop * c,
      z: p * c,
      eye: 1,
    }
  );
}
function uF(i, t, e, n) {
  let s = t.t,
    r = t.from,
    o = Cr(s / mi.push),
    a = Cr((s - mi.push * 0.6) / mi.give),
    l = Cr((s - mi.up) / (mi.end - mi.up)),
    c = 1 - l;
  (up(n, Object.keys(n), l),
    !t.fired && s >= 0.02 && ((t.fired = !0), i.onPush?.()),
    !t.spilt && s >= mi.spill && ((t.spilt = !0), i.onTrip?.()));
  let h = wn(wn(r.pitch, 0, o), mi.pitch, a),
    u = wn(wn(r.lift, 0, o), -mi.sink, a),
    d = wn(r.z, 0, o),
    f = wn(r.neck, mi.neck, a),
    p = mi.face - h - f;
  (e("body", h, 0, 0, c),
    e("neck", f, 0, 0, c),
    e("head", wn(r.head, p, a), 0, 0.12 * a, c),
    Fb(t, e, r.stance * (1 - a)));
  let m = wn(r.ear, mi.ear, a);
  (e("earL", m, 0, -0.3 * a, c),
    e("earR", m, 0, 0.3 * a, c),
    e("tail", wn(r.tail, mi.tail, a), 0, 0, c));
  for (let g of Zg) {
    let v = g[0] === "F",
      [x, b] = hp(i, g, h, u, d, 0, v ? mi.reach * a : 0);
    (e("up" + g, v ? x : wn(x, mi.back[0], a), 0, 0, c),
      e("lo" + g, v ? b : wn(b, mi.back[1], a), 0, 0, c));
  }
  return (
    s >= mi.end && (i.stall = null),
    {
      lift: u * c - i.hop * c,
      z: d * c,
      eye: wn(1, mi.eye, a * c),
    }
  );
}
function DE(i, t) {
  let e = () => Math.random() - 0.5;
  i.stall = {
    kind: t ? "coil" : "fidget",
    t: 0,
    dt: 0,
    d: 0,
    count: 0,
    still: 0,
    plan: t ? [] : lF(),
    yaw: t ? 0 : aF() * Zh.yaw,
    nod: e() * Zh.nod * 2,
    tilt: e() * Zh.tilt * 2,
    ear: Math.random() * Zh.ear,
  };
}
function UE(i, t) {
  i.stall && (i.stall.count = t);
}
function Db(i, t) {
  let e = i.stall;
  !e ||
    e.kind === "burst" ||
    e.kind === "stumble" ||
    ((e.kind = t), (e.t = 0), (e.fired = e.down = e.spilt = !1));
}
function Jg(i) {
  ((i.stall = null), (i.onStamp = i.onPush = i.onPlant = i.onTrip = null));
}
function OE(i, t, e, n) {
  let s = i.stall;
  return s ? ((s.t += n), (s.dt = n), dF[s.kind](i, s, e, t)) : sF;
}
export {
  hp,
  up,
  FE,
  aF,
  lF,
  cF,
  Fb,
  kE,
  hF,
  uF,
  DE,
  UE,
  Db,
  Jg,
  OE,
  NE,
  Cr,
  wn,
  nF,
  iF,
  Zg,
  sF,
  rF,
  Cs,
  Zh,
  jh,
  Ua,
  Oa,
  In,
  mi,
  oF,
  Nb,
  dF,
  dp,
};
export function initialize() {
  dp = oe(() => {
    Xh();
    ((NE = (i, t, e) => Math.min(e, Math.max(t, i))),
      (Cr = (i) => ((i = NE(i, 0, 1)), i * i * (3 - 2 * i))),
      (wn = (i, t, e) => i + (t - i) * e),
      (nF = (i, t, e) => {
        let n = Math.cos(e),
          s = Math.sin(e);
        return [i * n - t * s, i * s + t * n];
      }),
      (iF = 0.02),
      (Zg = ["FL", "FR", "BL", "BR"]),
      (sF = {
        lift: 0,
        z: 0,
        eye: 1,
      }),
      (rF = {
        coil: [0.55, 0.72, 0.86, 1],
        fidget: [0, 0, 0, 0.42],
      }),
      (Cs = {
        rate: 5,
        pitch: 0.16,
        chest: 0.05,
        sink: 0.05,
        back: 0.015,
        reach: 0.05,
        toe: 0.012,
        neck: 0.3,
        face: -0.04,
        ear: -1.02,
        tail: 0.32,
        eye: 0.62,
        shiver: 0.012,
      }),
      (Zh = {
        yaw: 0.4,
        nod: 0.1,
        tilt: 0.12,
        ear: 0.26,
        gap: [0.05, 0.35],
        rest: [0.1, 0.3],
      }),
      (jh = {
        len: 0.66,
        up: 0.1,
        on: 0.03,
        roll: 0.05,
        nod: 0.09,
      }),
      (Ua = {
        len: 0.85,
        ramp: 0.18,
        yaw: 0.78,
        neck: 0.42,
        head: 0.58,
        tilt: 0.1,
      }),
      (Oa = {
        len: 0.55,
        rate: 19,
        up: 0.32,
        shake: 0.26,
        ear: 0.3,
      }),
      (In = {
        push: 0.09,
        land: 0.36,
        end: 0.78,
        drive: -0.1,
        fly: 0.05,
        hop: 0.085,
        surge: 0.3,
        neck: 0.6,
        face: 0.02,
        ear: -1.15,
        tail: -0.95,
        back: [0.98, 0.42],
        front: [-1.08, 0.34],
        split: 0.14,
      }),
      (mi = {
        push: 0.08,
        give: 0.14,
        up: 0.42,
        end: 0.9,
        pitch: 0.42,
        sink: 0.022,
        reach: 0.06,
        neck: 0.42,
        face: 0.62,
        ear: 0.32,
        tail: -0.5,
        eye: 0.16,
        back: [0.42, 0.34],
        spill: 0.2,
      }));
    oF = Zg.flatMap((i) => ["up" + i, "lo" + i]);
    Nb = [];
    dF = {
      coil: kE,
      fidget: kE,
      burst: hF,
      stumble: uF,
    };
  });
}
