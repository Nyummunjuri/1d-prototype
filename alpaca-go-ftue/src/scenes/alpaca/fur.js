// scenes/alpaca/fur — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { P, Ue } from "../../vendor/three-runtime.js";
var Na, gE, Sb, $h, Eb, FN, qn, $g, Kl, op, qg, vE;
function DN(i, t) {
  let e = qn.H * i,
    n = Math.sqrt(2 * qn.g * e),
    s = (2 * n) / qn.g,
    r = 0.5 + 0.5 * i,
    o = qn.crouch,
    a = o + qn.push,
    l = a + s,
    c = l + qn.sink,
    h = c + qn.rebound,
    u = h + qn.settle,
    d = new $g([
      {
        t: 0,
        fg: 1,
        bg: 1,
      },
      {
        t: o,
        ...Kl(qn.crouchP, r, t),
      },
      {
        t: a,
        ...Kl(qn.pushP, r, t),
      },
      {
        t: a + s * 0.5,
        ...Kl(qn.apexP, r, t),
      },
      {
        t: a + s * 0.82,
        ...Kl(qn.fallP, r, t),
      },
      {
        t: l,
        ...Kl(qn.touchP, r, t),
      },
      {
        t: c,
        ...Kl(qn.sinkP, r, t),
      },
      {
        t: h,
        ...Kl(qn.boundP, r, t),
      },
      {
        t: u,
        fg: 1,
        bg: 1,
      },
    ]),
    f = qn.yC * r,
    p = qn.yS * r,
    m = qn.yB * r;
  return (
    (d.y = (g) => {
      if (g < o) return $h(0, 0, f, 0, o, g / o);
      if (g < a) return $h(f, 0, 0, n, a - o, (g - o) / (a - o));
      if (g < l) {
        let v = g - a;
        return n * v - (qn.g * v * v) / 2;
      }
      return g < c
        ? $h(0, -n, p, 0, c - l, (g - l) / (c - l))
        : g < h
          ? $h(p, 0, m, 0, h - c, (g - c) / (h - c))
          : g < u
            ? $h(m, 0, 0, 0, u - h, (g - h) / (u - h))
            : 0;
    }),
    (d.H = e),
    (d.land = l),
    d
  );
}
function UN(i, t) {
  let e = qn.leap,
    n = 0.2,
    s = 0.12;
  return new $g([
    {
      t: -n - 0.1,
      fg: 1,
      bg: 1,
    },
    {
      t: -n,
      sq: -0.03,
      bp: 0.02,
      ch: 0.03,
      hp: 0.03,
      nk: 0.08,
      tl: 0.1,
      fg: 1,
      bg: 1,
    },
    {
      t: -0.1,
      sq: -0.1,
      bp: 0.12,
      ch: 0.08,
      hp: -0.14,
      nk: 0.2,
      hd: -0.14,
      tl: 0.3,
      fz: 0.04,
      bz: 0.1,
      fg: 1,
      bg: 1,
    },
    {
      t: -0.03,
      sq: 0.07,
      bp: -0.2,
      ch: -0.08,
      hp: -0.04,
      nk: -0.14,
      hd: 0.08,
      tl: 0.1,
      fy: e.tuckF * 0.7,
      fz: 0.02,
      bz: 0.1 - t * 0.07,
      fg: 0,
      bg: 1,
    },
    {
      t: 0,
      sq: 0.08,
      bp: -0.26,
      ch: -0.06,
      nk: -0.14,
      hd: 0.08,
      tl: 0,
      fy: e.tuckF,
      fz: 0.03,
      bz: 0.1 - t * 0.1 + e.trail,
      bg: 0.6,
    },
    {
      t: i * 0.25,
      sq: e.stretch,
      bp: -0.16,
      nk: -0.06,
      tl: -0.3,
      fy: e.tuckF,
      fz: 0.04,
      by: e.tuckB * 0.5,
      bz: e.trail,
    },
    {
      t: i * 0.5,
      sq: e.stretch * 0.5,
      bp: 0.02,
      ch: 0.03,
      hp: 0.04,
      nk: 0.03,
      hd: -0.05,
      tl: -0.7,
      fy: e.tuckF,
      fz: 0.05,
      by: e.tuckB,
      bz: e.trail,
    },
    {
      t: i * 0.78,
      sq: e.stretch,
      bp: 0.2,
      nk: -0.2,
      hd: -0.12,
      tl: -0.5,
      fy: 0.05,
      fz: e.reach,
      by: e.tuckB,
      bz: e.trail * 0.5,
    },
    {
      t: i,
      sq: 0.03,
      bp: 0.26,
      nk: -0.2,
      hd: -0.12,
      tl: -0.3,
      fy: 0,
      fz: e.reach,
      by: e.tuckB * 0.5,
      bz: 0.04,
      fg: 1,
    },
    {
      t: i + 0.07,
      sq: -0.13,
      bp: 0.18,
      ch: 0.06,
      hp: 0.04,
      nk: 0.18,
      hd: -0.1,
      tl: 0.1,
      fz: e.reach - t * 0.07,
      bz: 0.1,
      fg: 1,
      bg: 1,
      eye: 0.55,
    },
    {
      t: i + s,
      sq: -0.09,
      bp: 0.02,
      nk: 0.26,
      hd: -0.12,
      tl: 0.1,
      fz: e.reach - t * 0.12,
      bz: 0.1 - t * 0.05,
      fg: 1,
      bg: 1,
    },
    {
      t: i + s + 0.14,
      sq: 0.03,
      nk: 0.02,
      tl: -0.1,
      fg: 1,
      bg: 1,
    },
    {
      t: i + s + 0.32,
      fg: 1,
      bg: 1,
    },
  ]);
}
export { DN, UN, Na, gE, Sb, $h, Eb, FN, qn, $g, Kl, op, qg, vE };
export function initialize() {
  vE = oe(() => {
    Ue();
    ((Na = (i, t, e) => Math.min(e, Math.max(t, i))),
      (gE = (i) => ((i = Na(i, 0, 1)), i * i * (3 - 2 * i))),
      (Sb = (i, t, e) => i + (t - i) * e),
      ($h = (i, t, e, n, s, r) => {
        let o = r * r,
          a = o * r;
        return (
          (2 * a - 3 * o + 1) * i +
          (a - 2 * o + r) * s * t +
          (3 * o - 2 * a) * e +
          (a - o) * s * n
        );
      }),
      (Eb = [
        "sq",
        "bp",
        "ch",
        "hp",
        "nk",
        "hd",
        "tw",
        "rl",
        "tl",
        "er",
        "fy",
        "fz",
        "by",
        "bz",
        "fg",
        "bg",
        "eye",
      ]),
      (FN = new Set(["fg", "bg"])),
      (qn = {
        g: 13,
        H: 0.27,
        crouch: 0.15,
        push: 0.06,
        sink: 0.09,
        rebound: 0.12,
        settle: 0.2,
        yC: -0.07,
        yS: -0.085,
        yB: 0.012,
        crouchP: {
          sq: -0.13,
          bp: 0.06,
          ch: 0.08,
          hp: 0.1,
          nk: 0.28,
          hd: -0.2,
          tl: 0.35,
          fg: 1,
          bg: 1,
          eye: 0.7,
        },
        pushP: {
          sq: 0.15,
          bp: -0.12,
          ch: -0.1,
          hp: -0.06,
          nk: -0.22,
          hd: 0.08,
          tl: 0.15,
          fg: 1,
          bg: 1,
        },
        apexP: {
          sq: -0.03,
          bp: -0.02,
          ch: 0.05,
          hp: 0.06,
          nk: 0.04,
          hd: -0.14,
          tl: -0.8,
          fy: 0.125,
          fz: 0.03,
          by: 0.115,
          bz: -0.03,
          tw: 0.1,
        },
        fallP: {
          sq: 0.05,
          bp: 0.05,
          nk: -0.08,
          hd: -0.05,
          tl: -0.45,
          fy: 0.03,
          fz: 0.02,
          by: 0.03,
          bz: -0.015,
          tw: 0.04,
        },
        touchP: {
          sq: 0.03,
          bp: 0.06,
          nk: 0.02,
          tl: -0.15,
          fg: 1,
          bg: 1,
        },
        sinkP: {
          sq: -0.18,
          bp: 0.07,
          ch: 0.05,
          hp: 0.05,
          nk: 0.3,
          hd: -0.14,
          tl: 0.2,
          fg: 1,
          bg: 1,
          eye: 0.5,
        },
        boundP: {
          sq: 0.045,
          bp: -0.02,
          nk: -0.07,
          hd: 0.04,
          tl: -0.1,
          fg: 1,
          bg: 1,
        },
        leap: {
          reach: 0.13,
          tuckF: 0.135,
          tuckB: 0.145,
          trail: -0.03,
          stretch: 0.06,
        },
      }),
      ($g = class {
        constructor(t) {
          ((this.t = Float32Array.from(t, (e) => e.t)), (this.c = {}));
          for (let e of Eb)
            this.c[e] = Float32Array.from(
              t,
              (n) => n[e] ?? (e === "eye" ? 1 : 0),
            );
          this.keys = t;
        }
        get start() {
          return this.t[0];
        }
        get end() {
          return this.t[this.t.length - 1];
        }
        at(t, e) {
          let n = this.t,
            s = n.length - 1,
            r = Na(t, n[0], n[s]),
            o = 0;
          for (; o < s - 1 && r >= n[o + 1];) o++;
          let a = n[o + 1] - n[o],
            l = (r - n[o]) / a;
          for (let c of Eb) {
            let h = this.c[c],
              u = h[o],
              d = h[o + 1];
            if (FN.has(c)) {
              e[c] = Sb(u, d, gE(l));
              continue;
            }
            let f = o > 0 ? (d - h[o - 1]) / (n[o + 1] - n[o - 1]) : 0,
              p = o + 2 <= s ? (h[o + 2] - u) / (n[o + 2] - n[o]) : 0;
            e[c] = $h(u, f, d, p, a, l);
          }
        }
      }),
      (Kl = (i, t, e) => {
        let n = {
          ...i,
        };
        for (let s in n) s !== "fg" && s !== "bg" && s !== "eye" && (n[s] *= t);
        return (n.tw && (n.tw *= e), n.rl && (n.rl *= e), n);
      }));
    ((op = class {
      constructor(t, e, n, s) {
        Object.assign(this, {
          k: t,
          c: e,
          gain: n,
          max: s,
          x: 0,
          v: 0,
        });
      }
      step(t, e) {
        ((this.v += (t * this.gain - this.k * this.x - this.c * this.v) * e),
          (this.x = Na(this.x + this.v * e, -this.max, this.max)));
      }
      get busy() {
        return Math.abs(this.x) + Math.abs(this.v) * 0.05 > 0.002;
      }
    }),
      (qg = class {
        constructor(t) {
          this.a = t;
          let e = t.model,
            n = t.rig.b,
            s = (r) => {
              let o = e.worldToLocal(n[r].bone.getWorldPosition(new P()));
              return [o.y, o.z];
            };
          ((this.O = s("body")),
            (this.parts = {
              F: s("chest"),
              B: s("hips"),
            }),
            (this.legs = ["FL", "FR", "BL", "BR"].map((r) => {
              let o = s("up" + r),
                a = s("lo" + r),
                l = Math.hypot(o[0] - a[0], o[1] - a[1]),
                c = a[0] - 0.02,
                h = e.worldToLocal(
                  n["up" + r].bone.getWorldPosition(new P()),
                ).x,
                u = n["lo" + r].bone.worldToLocal(
                  e.localToWorld(new P(h, 0.02, a[1])),
                );
              return {
                k: r,
                end: r[0],
                x: h,
                hip: o,
                foot: [0.02, a[1]],
                tip: u,
                a1: l,
                a2: c,
                kn: r[0] === "F" ? 1 : -1,
              };
            })),
            (this.p = {}));
          for (let r of Eb) this.p[r] = 0;
          ((this.clip = null),
            (this.time = 0),
            (this.q = null),
            (this.w = 0),
            (this.turn = 1),
            (this.y = 0),
            (this.sq = 0),
            (this.joy = 0),
            (this.eye = 1),
            (this.rootY = 0),
            (this.most = 1),
            (this.lastY = 0),
            (this.lastV = 0),
            (this.ear = new op(170, 11, 0.042, 0.7)),
            (this.tail = new op(150, 9, 0.05, 0.9)),
            (this.neck = new op(240, 18, 0.016, 0.3)));
        }
        reset() {
          ((this.clip = null),
            (this.q = null),
            (this.time = 0),
            (this.w = 0),
            (this.y = 0),
            (this.sq = 0),
            (this.lastY = 0),
            (this.lastV = 0),
            (this.turn = 1));
          for (let t of [this.ear, this.tail, this.neck]) t.x = t.v = 0;
        }
        hop(t = 1) {
          return (
            (this.clip = DN(t, this.turn)),
            (this.turn = -this.turn),
            (this.time = 0),
            (this.q = null),
            (this.onAir = !1),
            this
          );
        }
        over(t, e = 0.53, n = 1.9, s = 0) {
          if (((this.rootY = s / this.a.root.scale.y), t == null)) {
            this.q != null && ((this.q = null), (this.time = 0));
            return;
          }
          ((this.clip = null),
            this.leap?.air !== e &&
              ((this.leap = UN(e, n)), (this.leap.air = e)));
          let r = ((t + 1) / 2) * e;
          (this.q != null &&
            this.time < e &&
            r >= e &&
            r < e + 0.2 &&
            this.a.onLand?.(),
            (this.q = t),
            (this.time = r));
        }
        step(t) {
          let e = this.a,
            n = e.target,
            s = this.clip;
          this.q != null
            ? ((s = this.leap),
              this.time >= s.end && (s = null),
              this.time <= s?.start && (s = null))
            : (s &&
                ((this.time += t * (this.still ? 2.5 : 1)),
                this.time >= s.end && (s = this.clip = null)),
              !s &&
              !this.still &&
              n.joy > 0.12 &&
              n.speed < 0.25 &&
              n.walk < 0.5 &&
              !n.rest &&
              !e.w.restF
                ? (s = this.hop(
                    Math.min(this.most, n.joy + 0.15) *
                      (this.turn > 0 ? 1 : 0.72),
                  ).clip)
                : s || (this.turn = 1));
          let r = s && s === this.clip;
          if (s) {
            s.at(this.time, this.p);
            let h = (this.time - s.start) / 0.1,
              u = (s.end - this.time) / 0.14;
            ((this.w = r && e.w.run + e.w.walk < 0.02 ? 1 : gE(Math.min(h, u))),
              (this.y = r ? s.y(this.time) : 0),
              (this.sq = this.p.sq),
              (this.eye = this.p.eye),
              (this.joy = r && s.H ? Na(this.y / s.H, 0, 1) : 0));
          } else
            ((this.w = 0),
              (this.y = 0),
              (this.sq = 0),
              (this.eye = 1),
              (this.joy = 0));
          let o = this.y + this.rootY,
            a = Math.max(t, 0.001),
            l = (o - this.lastY) / a,
            c = Na((l - this.lastV) / a, -90, 90);
          return (
            (this.lastY = o),
            (this.lastV = l),
            this.ear.step(c, t),
            this.tail.step(c, t),
            this.neck.step(c, t),
            !s && !this.ear.busy && !this.tail.busy && !this.neck.busy
              ? null
              : this
          );
        }
        pose(t, e, n, s) {
          let r = this.p,
            o = this.w;
          if (
            (o > 0 &&
              (e("body", r.bp, r.tw, r.rl, o),
              e("chest", r.ch, 0, 0, o),
              e("hips", r.hp, 0, 0, o),
              e("neck", r.nk, 0, 0, o),
              e("head", r.hd, 0, 0, o),
              e("tail", r.tl, 0, 0, o),
              e("earL", r.er, 0, 0, o),
              e("earR", r.er, 0, 0, o)),
            e("tail", this.tail.x, 0, 0),
            e("neck", this.neck.x, 0, 0),
            e("earL", 0, 0, -this.ear.x),
            e("earR", 0, 0, this.ear.x),
            o <= 0)
          )
            return;
          let a = 1 + s,
            l = 1 / Math.sqrt(a),
            c = t.body?.[0] || 0,
            h = Math.cos(c),
            u = Math.sin(c),
            [d, f] = this.O;
          for (let p of this.legs) {
            let m = p.end === "F",
              [g, v] = this.parts[p.end],
              x = (m ? t.chest : t.hips)?.[0] || 0,
              b = Math.cos(x),
              y = Math.sin(x),
              w = m ? r.fg : r.bg,
              S = m ? r.fz : r.bz,
              E = p.foot[0] - p.hip[0] + (m ? r.fy : r.by),
              _ = p.foot[1] - p.hip[1] + S;
            if (w > 0) {
              let L = p.foot[0] - n - this.rootY - d,
                k = p.foot[1] + S - f,
                B = (L * h + k * u) / a + d - g,
                H = (-L * u + k * h) / l + f - v,
                q = B * b + H * y + g - p.hip[0],
                z = -B * y + H * b + v - p.hip[1];
              ((E = Sb(E, q, w)), (_ = Sb(_, z, w)));
            }
            let A = p.a1 + p.a2,
              T = Na(Math.hypot(E, _), Math.abs(p.a1 - p.a2) + 0.01, A - 1e-4),
              N = Math.atan2(-_, -E),
              C = Math.acos(
                Na((p.a1 * p.a1 + T * T - p.a2 * p.a2) / (2 * p.a1 * T), -1, 1),
              ),
              I = Math.acos(
                Na(
                  (p.a1 * p.a1 + p.a2 * p.a2 - T * T) / (2 * p.a1 * p.a2),
                  -1,
                  1,
                ),
              );
            (e("up" + p.k, N - p.kn * C, 0, (-w * p.x * (l - 1)) / (l * T), o),
              e("lo" + p.k, p.kn * (Math.PI - I), 0, 0, o));
          }
        }
      }));
  });
}
