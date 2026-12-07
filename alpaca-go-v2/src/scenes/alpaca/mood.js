// scenes/alpaca/mood — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
var BE, Ub, fF, Xn, zE, HE, zb;
function Ob(i, t, e) {
  let n = HE(i),
    s = Xn.give + (1 - Xn.give) * BE(e, 0, 1);
  ((n.v += t * Xn.kick * s),
    (n.fly = Math.max(n.fly, s)),
    (n.wince = Xn.wince));
}
function GE(i, t, e) {
  let n = HE(i);
  return n.look >= 0 || i.t < n.next
    ? !1
    : ((n.look = 0), (n.way = t), (n.next = i.t + zE.gap[e ? 0 : 1]), !0);
}
function Bb(i) {
  i.run = null;
}
function pF(i, t, e, n) {
  ((n = Math.min(n, 0.05)),
    (t.v -= (Xn.spring * Xn.spring * t.x + 2 * Xn.damp * Xn.spring * t.v) * n),
    (t.x += t.v * n),
    (t.fly = fF(t.fly, 0, Xn.fall, n)),
    (t.wince = Math.max(0, t.wince - n)));
  let s = t.x,
    r = t.fly;
  if (Math.abs(s) + Math.abs(t.v) + r + t.wince < 0.004)
    return ((t.x = t.v = t.fly = 0), 1);
  (e("neck", 0, s * Xn.neck, -s * Xn.chest),
    e("head", 0, s * Xn.head, -s * Xn.roll),
    e("chest", 0, 0, -s * Xn.chest));
  let o = Math.sin(i.t * Xn.flap) * 0.4 * r;
  return (
    e("earL", Xn.fling * r + o, 0, -Xn.out * r),
    e("earR", Xn.fling * r - o, 0, Xn.out * r),
    1 + (Xn.eye - 1) * Ub(t.wince / 0.12)
  );
}
function mF(i, t, e) {
  if (i.look < 0) return;
  i.look += e;
  let n = zE,
    s = i.look,
    r = Ub(s / n.rise) * (1 - Ub((s - n.rise - n.hold) / n.fall));
  if (s > n.rise + n.hold + n.fall) {
    i.look = -1;
    return;
  }
  (t("neck", n.up * r, i.way * n.neck * r, 0),
    t("head", 0, i.way * n.head * r, 0),
    t("earL", n.ear * r, 0, 0),
    t("earR", n.ear * r, 0, 0));
}
function VE(i, t, e) {
  let n = i.run;
  if (!n) return 1;
  let s = pF(i, n, t, e);
  return (mF(n, t, e), s);
}
export { Ob, GE, Bb, pF, mF, VE, BE, Ub, fF, Xn, zE, HE, zb };
export function initialize() {
  zb = oe(() => {
    ((BE = (i, t, e) => Math.min(e, Math.max(t, i))),
      (Ub = (i) => ((i = BE(i, 0, 1)), i * i * (3 - 2 * i))),
      (fF = (i, t, e, n) => i + (t - i) * (1 - Math.exp(-e * n))),
      (Xn = {
        spring: 12,
        damp: 0.3,
        kick: 16,
        give: 0.38,
        neck: 0.7,
        head: 1,
        roll: 0.5,
        chest: 0.34,
        fling: 0.62,
        out: 0.42,
        flap: 27,
        fall: 3.4,
        wince: 0.42,
        eye: 0.08,
      }),
      (zE = {
        rise: 0.15,
        hold: 0.32,
        fall: 0.25,
        neck: 0.62,
        head: 0.68,
        up: -0.2,
        ear: 0.55,
        gap: [2.2, 6],
      }),
      (HE = (i) =>
        (i.run ??= {
          x: 0,
          v: 0,
          fly: 0,
          wince: 0,
          look: -1,
          way: 1,
          next: 0,
        })));
  });
}
