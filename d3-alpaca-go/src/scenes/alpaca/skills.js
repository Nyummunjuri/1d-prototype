// scenes/alpaca/skills — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { dp, hp, up } from "./gait.js";
var $E, Do, Mi, Qg, gF, vF, xF, yF, bF, _F, gs, WE, Zl, KE, jE, Hb;
function qE(i, t, e) {
  let n = WE[t] ?? WE["Snowdrift Dash"],
    s = n.hold * (e ? 1 : n.rival);
  return (
    (i.skill = {
      m: n,
      t: 0,
      hold: s,
      end: s + n.air + n.land,
      owed: 0,
      went: !1,
      mine: e,
    }),
    i.skill
  );
}
function tv(i) {
  ((i.skill = null), (i.onSkill = null));
}
function XE(i, t, e, n) {
  let s = i.a,
    r = s.skill;
  ((r.t += e), !r.went && r.t >= r.hold && ((r.went = !0), s.onSkill?.()));
  let o = (r.t - r.hold) / (r.end - r.hold);
  (o > 0 &&
    o < 0.8 &&
    MF(i, t, r, e * (i.player ? 1 : 0.65) * (1 - Do((o - 0.45) / 0.35)), n),
    r.t >= r.end && tv(s));
}
function MF(i, t, e, n, s) {
  let r = e.m.trail,
    o = Math.sin(i.heading),
    a = Math.cos(i.heading),
    l = i.wpos;
  for (e.owed += r.rate * n; e.owed >= 1; e.owed--) {
    let c = r.soft && Math.random() * r.soft < 1,
      h = r.cols[Math.floor(Math.random() * r.cols.length)],
      u = 0.3 + Math.random() * (0.34 + s * n),
      d = (Math.random() - 0.5) * 0.22,
      f = s * Qg(r.lag),
      p = (Math.random() - 0.5) * 0.5,
      m = c
        ? 0.12 + Math.random() * 0.1
        : Qg(r.size) * (1 + (i.player ? 0 : 0.4));
    t.spawn(
      l.x - o * u + a * d,
      0.08 + Math.random() * 0.34,
      l.z - a * u - o * d,
      o * f + a * p,
      Qg(r.up),
      a * f - o * p,
      m,
      Qg(r.life),
      h[0],
      h[1],
      h[2],
      c ? 0.24 : (r.alpha ?? 1),
      r.grav,
      r.drag ?? 0.6,
    );
  }
}
function YE(i) {
  let t = i.skill;
  if (!t) return Zl.rest;
  let e = Do(t.t / t.hold),
    n = (t.t - t.hold) / Zl.spread;
  return n < 0
    ? {
        size: Mi(1, Zl.tight, e),
        glow: e,
        fade: 1,
      }
    : n < 1
      ? {
          size: Mi(Zl.tight, Zl.out, Do(n)),
          glow: 1,
          fade: 1 - n * n,
        }
      : {
          size: 1,
          glow: 0,
          fade: Do(((n - 1) * Zl.spread) / Zl.back),
        };
}
function ZE(i, t, e) {
  let n = i.skill;
  if (!n) return vF;
  let s = n.m,
    r = s.coil,
    o = s.fly,
    a = n.t,
    l = a - n.hold,
    c = Do(a / s.gather),
    h = Do(l / s.snap),
    u = Do((l - s.air) / s.land),
    d = c * (1 - u),
    f = $E(l / s.air, 0, 1),
    p = Math.sin(f * Math.PI);
  up(t, Object.keys(t), 1 - d);
  let m = Mi(r.pitch, o.pitch, h),
    g = Mi(r.chest, o.chest, h),
    v = Mi(r.neck, o.neck, h),
    x = Mi(r.face, o.face, h) - m - g - v,
    b = Do(l / (s.snap * 0.6)),
    y = Mi(-r.sink, 0, b) + Math.max(p * o.rise, o.stay) * b,
    w = Mi(r.z, o.z, h),
    S = Math.sin(f * Math.PI * 2 * o.turns) * h;
  (e("body", m, o.yaw * S, o.roll * S, d),
    e("chest", g, 0, 0, d),
    e("hips", o.hips * h, 0, 0, d),
    e("neck", v, -o.yaw * S * 0.5, 0, d),
    e("head", x, -o.yaw * S * 0.5, -o.roll * S * 0.6, d));
  let E = Mi(r.ear, o.ear, h),
    _ = Mi(r.tail, o.tail, h);
  (e("earL", E, 0, 0, d), e("earR", E, 0, 0, d), e("tail", _, 0, 0, d));
  let A =
    Math.sin(i.t * 43) *
    s.shiver *
    Do((a - n.hold * 0.45) / (n.hold * 0.3)) *
    (1 - h) *
    d;
  (e("chest", 0, 0, A),
    e("head", 0, A * 1.4, -A * 1.2),
    e("earL", 0, 0, A * 2),
    e("earR", 0, 0, -A * 2));
  for (let T of gF) {
    let N = T[0] === "F",
      [C, I] = hp(i, T, m + (N ? g : 0), y, w, 0, N ? -r.draw[0] : r.draw[1]),
      L = N ? o.front : o.back,
      k = (T[1] === "L" ? 1 : -1) * s.split;
    (e("up" + T, Mi(C, L[0] + k, h), 0, 0, d),
      e("lo" + T, Mi(I, L[1], h), 0, 0, d));
  }
  return {
    lift: (y - i.hop) * d,
    z: w * d,
    eye: Mi(1, Mi(r.eye, o.eye, h), d),
    sq: Mi(r.sq, o.sq, h) * d,
    long: Mi(1, Mi(r.long, o.long, h), d),
  };
}
export {
  qE,
  tv,
  XE,
  MF,
  YE,
  ZE,
  $E,
  Do,
  Mi,
  Qg,
  gF,
  vF,
  xF,
  yF,
  bF,
  _F,
  gs,
  WE,
  Zl,
  KE,
  jE,
  Hb,
};
export function initialize() {
  Hb = oe(() => {
    dp();
    (($E = (i, t, e) => Math.min(e, Math.max(t, i))),
      (Do = (i) => ((i = $E(i, 0, 1)), i * i * (3 - 2 * i))),
      (Mi = (i, t, e) => i + (t - i) * e),
      (Qg = (i) => i[0] + Math.random() * (i[1] - i[0])),
      (gF = ["FL", "FR", "BL", "BR"]),
      (vF = {
        lift: 0,
        z: 0,
        eye: 1,
      }),
      (xF = {
        gather: 0.08,
        hold: 0.5,
        snap: 0.06,
        air: 0.36,
        land: 0.5,
        rival: 0.48,
        shiver: 0.014,
        split: 0.14,
      }),
      (yF = {
        sink: 0.13,
        draw: [0.13, 0.11],
        pitch: 0.1,
        chest: 0.06,
        neck: 0.62,
        face: 0.12,
        ear: -1.1,
        tail: 0.45,
        eye: 0.6,
        sq: -0.1,
        long: 0.86,
        z: -0.1,
      }),
      (bF = {
        rise: 0.11,
        stay: 0.06,
        pitch: 0.04,
        chest: 0,
        hips: 0,
        neck: 0.62,
        face: 0.02,
        ear: -1.15,
        tail: -0.95,
        eye: 1,
        sq: 0.02,
        long: 1.14,
        z: 0.34,
        front: [-1.08, 0.34],
        back: [0.98, 0.42],
        yaw: 0,
        roll: 0,
        turns: 1,
      }),
      (_F = {
        snow: {
          cols: [
            [1.8, 1.9, 2.1],
            [1.3, 1.5, 1.9],
            [0.8, 1.1, 1.7],
          ],
          rate: 1250,
          lag: [0.5, 0.82],
          up: [0.1, 0.8],
          size: [0.022, 0.072],
          life: [0.5, 1.05],
          grav: 1.6,
          soft: 5,
        },
        white: {
          cols: [
            [1.9, 1.9, 1.9],
            [1.8, 1.65, 1.2],
          ],
          rate: 1100,
          lag: [0.6, 0.85],
          up: [0.1, 0.9],
          size: [0.02, 0.07],
          life: [0.5, 1],
          grav: 1.5,
          soft: 8,
        },
        syrup: {
          cols: [
            [1.4, 1, 0.3],
            [1.3, 0.7, 0.2],
            [1.5, 1.3, 0.75],
          ],
          rate: 900,
          lag: [0.5, 0.8],
          up: [0.3, 1.5],
          size: [0.022, 0.07],
          life: [0.4, 0.85],
          grav: 4,
          soft: 9,
        },
        patch: {
          cols: [
            [1.3, 0.55, 0.7],
            [0.45, 0.85, 1.4],
            [1.35, 1.05, 0.35],
            [0.55, 1.1, 0.55],
          ],
          rate: 900,
          lag: [0.5, 0.8],
          up: [0.3, 1.5],
          size: [0.03, 0.075],
          life: [0.4, 0.85],
          grav: 4,
        },
        bubble: {
          cols: [
            [1.4, 0.75, 1.15],
            [1.1, 0.9, 1.5],
            [1.5, 1.15, 1.3],
          ],
          rate: 280,
          lag: [0.55, 0.85],
          up: [0.5, 1.5],
          size: [0.06, 0.15],
          life: [0.6, 1.1],
          grav: -0.5,
          alpha: 0.75,
        },
        citrus: {
          cols: [
            [1.45, 1.15, 0.2],
            [1.4, 0.7, 0.12],
            [1, 1.3, 0.3],
          ],
          rate: 950,
          lag: [0.4, 0.75],
          up: [0.6, 2.4],
          size: [0.024, 0.07],
          life: [0.3, 0.7],
          grav: 7,
        },
        ember: {
          cols: [
            [1.6, 0.6, 0.12],
            [1.7, 0.95, 0.25],
            [1.1, 0.28, 0.08],
          ],
          rate: 850,
          lag: [0.55, 0.85],
          up: [0.6, 1.8],
          size: [0.02, 0.06],
          life: [0.35, 0.8],
          grav: -0.8,
        },
        cloud: {
          cols: [
            [1.6, 1.65, 1.8],
            [1.35, 1.45, 1.7],
          ],
          rate: 110,
          lag: [0.5, 0.75],
          up: [0.1, 0.5],
          size: [0.2, 0.36],
          life: [0.5, 0.95],
          grav: 0,
          alpha: 0.5,
          drag: 1.4,
        },
        smoke: {
          cols: [
            [0.52, 0.53, 0.6],
            [0.68, 0.69, 0.75],
            [0.4, 0.41, 0.48],
          ],
          rate: 120,
          lag: [0.5, 0.72],
          up: [0.1, 0.7],
          size: [0.2, 0.42],
          life: [0.6, 1.15],
          grav: -0.2,
          alpha: 0.5,
          drag: 1.4,
        },
        mint: {
          cols: [
            [0.7, 1.5, 1.15],
            [1.2, 1.7, 1.45],
            [0.45, 1.25, 0.95],
          ],
          rate: 800,
          lag: [0.55, 0.85],
          up: [0.4, 1.4],
          size: [0.024, 0.08],
          life: [0.45, 0.9],
          grav: -0.4,
          soft: 7,
        },
        sun: {
          cols: [
            [1.6, 1.3, 0.35],
            [1.75, 1.55, 0.85],
            [1.5, 0.95, 0.25],
          ],
          rate: 850,
          lag: [0.55, 0.85],
          up: [0.4, 1.6],
          size: [0.022, 0.07],
          life: [0.45, 0.9],
          grav: 1,
          soft: 8,
        },
      }),
      (gs = (i, t = {}) => ({
        ...xF,
        ...t,
        coil: {
          ...yF,
          ...t.coil,
        },
        fly: {
          ...bF,
          ...t.fly,
        },
        trail: _F[i],
      })),
      (WE = {
        "Snowdrift Dash": gs("snow"),
        "Pure White Lead": gs("white", {
          fly: {
            neck: 0.12,
            face: -0.12,
            pitch: -0.1,
            chest: -0.14,
            rise: 0.09,
            long: 1.1,
          },
        }),
        "Sweet Finish": gs("syrup", {
          fly: {
            neck: 0.92,
            face: 0.16,
            long: 1.17,
            eye: 0.14,
            z: 0.4,
          },
        }),
        "Patchwork Surge": gs("patch", {
          air: 0.4,
          fly: {
            yaw: 0.34,
            roll: 0.3,
            turns: 2,
          },
        }),
        "Bubble Burst": gs("bubble", {
          coil: {
            sq: -0.18,
            long: 1.02,
            sink: 0.15,
          },
          fly: {
            sq: 0.1,
            long: 1.06,
            rise: 0.15,
          },
        }),
        "Citrus Kick": gs("citrus", {
          fly: {
            pitch: 0.42,
            hips: 0.16,
            neck: 0.24,
            face: 0.1,
            rise: 0.15,
            stay: 0.15,
            back: [1.62, 0.22],
            front: [-0.5, 0.2],
            tail: -1.2,
          },
        }),
        "Roasted Rush": gs("ember", {
          fly: {
            neck: 1.02,
            face: 0.5,
            pitch: 0.12,
            rise: 0.05,
            ear: -1.25,
            z: 0.42,
            long: 1.1,
          },
        }),
        "Cloud Hop": gs("cloud", {
          air: 0.54,
          coil: {
            sink: 0.16,
          },
          fly: {
            rise: 0.38,
            pitch: -0.14,
            front: [-0.62, 1.2],
            back: [0.5, 1],
            long: 1.04,
            z: 0.26,
          },
        }),
        "Smoke Screen": gs("smoke", {
          coil: {
            sink: 0.15,
          },
          fly: {
            rise: 0.02,
            pitch: 0.1,
            neck: 0.74,
            face: 0.12,
            long: 1.1,
          },
        }),
        "Quick Gate": gs("snow", {
          hold: 0.3,
          air: 0.26,
          land: 0.36,
          coil: {
            sink: 0.09,
          },
          fly: {
            z: 0.28,
          },
        }),
        "Tight Corner": gs("snow", {
          fly: {
            roll: 0.42,
            turns: 0.5,
            rise: 0.05,
            yaw: 0.14,
          },
        }),
        "Second Wind": gs("mint", {
          coil: {
            neck: -0.1,
            face: -0.3,
            chest: -0.14,
            pitch: -0.06,
            sink: 0.07,
            sq: 0.08,
            long: 0.98,
            eye: 0.12,
          },
        }),
        "Shoulder Through": gs("snow", {
          fly: {
            yaw: 0.3,
            turns: 0.5,
            roll: -0.16,
            chest: 0.14,
            neck: 0.8,
            face: 0.2,
            rise: 0.05,
            z: 0.4,
          },
        }),
        "Sunny Mood": gs("sun", {
          air: 0.5,
          fly: {
            rise: 0.24,
            eye: 0.14,
            neck: 0.3,
            face: -0.16,
            pitch: -0.08,
            turns: 2,
            long: 1.08,
          },
        }),
      }));
    Zl = {
      rest: {
        size: 1,
        glow: 0,
        fade: 1,
      },
      tight: 0.66,
      out: 1.9,
      spread: 0.24,
      back: 0.3,
    };
    ((KE = (i) => !!i.skill && !i.skill.went),
      (jE = (i) => i.skill?.m.trail.cols[0] ?? [1, 1, 1]));
  });
}
