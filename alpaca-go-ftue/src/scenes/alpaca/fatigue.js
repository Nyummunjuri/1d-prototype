// scenes/alpaca/fatigue — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
var QN, jg, ko, No, Fo, ts, LE, kb;
function PE(i, t, e, n, s) {
  if (t > ko.from) return ((i.fin = null), null);
  let r = (i.fin ??= {
    lean: 0,
    out: 0,
    won: !1,
    beat: 0,
    front: s,
  });
  if (
    ((r.won = n === 1),
    (r.lean = r.front
      ? t > 0
        ? jg((ko.from - t) / (ko.from - ko.full))
        : 1 - jg((-t - ko.hold) / ko.off)
      : 0),
    (r.push = r.front ? jg(1 - Math.abs(t) / ko.full) : 0),
    (r.out = jg((-t - ko.out) / ko.len)),
    n == null)
  )
    return {
      speed: Math.min(1.25, e * 1.02),
      dash: r.lean,
      walk: 0,
    };
  if (r.won)
    return {
      speed: Math.max(Fo.gait, e),
      dash: r.lean,
      walk: 0,
    };
  let o = e < ts.walk;
  return {
    speed: o ? 0 : e,
    dash: r.lean,
    walk: o ? 1 : 0,
  };
}
function Ib(i) {
  ((i.fin = null), (i.onPant = null));
}
function tF(i, t, e) {
  let n = t.out,
    s = i.phase * Math.PI * 2,
    r = Math.abs(Math.sin(s));
  return (
    e("neck", Fo.neck * n + Math.sin(s) * 0.03 * n, 0, 0),
    e("head", Fo.head * n, Math.sin(i.t * 3) * 0.08 * n, 0),
    e("earL", Fo.ear * n, 0, -0.1 * n),
    e("earR", Fo.ear * n, 0, 0.1 * n),
    e("tail", Fo.tail * n, Math.sin(i.t * 13) * Fo.wag * n, 0),
    {
      lift: r * Fo.bounce * n,
      z: 0,
      eye: 1 + (Fo.eye - 1) * n,
    }
  );
}
function eF(i, t, e, n) {
  let s = t.out,
    r = t.beat;
  if (((t.beat = (t.beat + n * ts.rate) % 1), s > 0.6 && t.beat < r))
    for (let a = 0; a < ts.puffs; a++) i.onPant?.();
  let o = Math.sin(t.beat * Math.PI * 2);
  return (
    e("chest", -o * ts.chest * s, 0, 0),
    e("body", o * 0.02 * s, 0, 0),
    e("neck", (ts.neck + o * ts.nod) * s, 0, 0),
    e("head", (ts.head - o * ts.nod * 0.6) * s, 0, 0),
    e("earL", ts.ear * s, 0, -ts.side * s),
    e("earR", ts.ear * s, 0, ts.side * s),
    e("tail", ts.tail * s, 0, 0),
    {
      lift: o * ts.lift * s,
      z: 0,
      eye: 1 + (ts.eye - 1) * s,
    }
  );
}
function IE(i, t, e) {
  let n = i.fin;
  if (!n) return LE;
  let s = n.lean,
    r = s + No.thrust * n.push;
  (t("body", No.body * s, 0, 0),
    t("chest", No.chest * s, 0, 0),
    t("neck", No.neck * r, 0, 0),
    t("head", No.head * r, 0, 0),
    t("earL", No.ear * s, 0, 0),
    t("earR", No.ear * s, 0, 0),
    t("tail", No.tail * s, 0, 0));
  let o = n.out > 0 ? (n.won ? tF(i, n, t) : eF(i, n, t, e)) : LE;
  return {
    lift: o.lift,
    z: -No.z * s,
    eye: o.eye,
  };
}
export { PE, Ib, tF, eF, IE, QN, jg, ko, No, Fo, ts, LE, kb };
export function initialize() {
  kb = oe(() => {
    ((QN = (i, t, e) => Math.min(e, Math.max(t, i))),
      (jg = (i) => ((i = QN(i, 0, 1)), i * i * (3 - 2 * i))),
      (ko = {
        from: 5.4,
        full: 0.9,
        hold: 0.5,
        off: 2.2,
        out: 0.8,
        len: 2.4,
      }),
      (No = {
        body: 0.15,
        chest: 0.2,
        neck: 0.75,
        head: -0.5,
        ear: -0.4,
        tail: -0.3,
        thrust: 0.14,
        z: 0.16,
      }),
      (Fo = {
        gait: 0.62,
        neck: -0.3,
        head: -0.12,
        ear: 0.5,
        tail: -0.5,
        wag: 0.5,
        bounce: 0.022,
        eye: 0.16,
      }),
      (ts = {
        walk: 0.5,
        neck: 0.5,
        head: 0.3,
        ear: 0.3,
        side: 0.34,
        tail: 0.5,
        rate: 2.7,
        chest: 0.09,
        nod: 0.08,
        lift: 0.008,
        eye: 0.5,
        puffs: 3,
      }),
      (LE = {
        lift: 0,
        z: 0,
        eye: 1,
      }));
  });
}
