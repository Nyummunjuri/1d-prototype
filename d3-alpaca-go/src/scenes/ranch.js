// scenes/ranch — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { P, Qe, Ra, Re, Yt, bi, qe, us, yt } from "../vendor/three-runtime.js";
import { Bi, aT } from "../platform/quality.js";
import { Si, Yn } from "./alpaca/model.js";
import { rv } from "./lighting.js";
import { av } from "./ranch-world.js";
var ec,
  Qh,
  xp,
  kr,
  Ir,
  tu,
  uv,
  ST,
  _T,
  lv,
  yp,
  cv,
  hv,
  $F,
  qF,
  t_,
  MT,
  XF,
  YF,
  KF,
  wT,
  e_,
  n_,
  RanchScene;
export {
  ec,
  Qh,
  xp,
  kr,
  Ir,
  tu,
  uv,
  ST,
  _T,
  lv,
  yp,
  cv,
  hv,
  $F,
  qF,
  t_,
  MT,
  XF,
  YF,
  KF,
  wT,
  e_,
  n_,
  RanchScene,
};
export function initialize() {
  ({ smoothstep: ec, lerp: Qh, clamp: xp, damp: kr } = Re);
  Ir = Math.PI / 180;
  tu = 0.88;
  uv = Math.SQRT2;
  ST = 0.726;
  _T = 0.5;
  lv = [1, 0];
  yp = (i) => {
    let t = i / ST;
    return {
      D: 3.1 * (58 / 3.1) ** i,
      fov: 30 - 11 * t,
      pitch: 5 + 37 * t ** 1.2,
    };
  };
  cv = {
    from: 0.12,
    to: 0.3,
    box: [0.13, 0.215, 0.87, 0.83],
    edge: 0.7,
  };
  hv = [
    [
      0,
      {
        band: 1,
        nearRange: 3.5,
        farRange: 9,
        farMax: 0.45,
        nearMax: 0.4,
        maxBlur: 7,
      },
    ],
    [
      0.5,
      {
        band: 1.2,
        nearRange: 5,
        farRange: 5.5,
        farMax: 0.85,
        nearMax: 0.75,
        maxBlur: 8.5,
      },
    ],
    [
      ST,
      {
        band: 0.8,
        nearRange: 3.5,
        farRange: 4.5,
        farMax: 1,
        nearMax: 1,
        maxBlur: 10,
      },
    ],
    [
      1,
      {
        band: 1.2,
        nearRange: 3.5,
        farRange: 4,
        farMax: 1,
        nearMax: 1,
        maxBlur: 12,
      },
    ],
  ];
  $F = {
    lav: 4,
    cream: 2,
    choc: 7,
    white: 1,
    sky: 8,
    mint: 10,
    black: 9,
    grey: 11,
    pink: 5,
    lemon: 6,
    patch: 3,
    sky2: 10,
    tan: 12,
    choc2: 7,
    white2: 1,
  };
  qF = 0.85;
  t_ = 1.25;
  MT = 3.3;
  XF = 1.9;
  YF = 0.4;
  KF = 0.25;
  wT = (i, t) => [((i - t) / uv) * tu, (-(i + t) / uv) * tu];
  e_ = [
    {
      to: "ranch",
      c: wT(0.9, 3.9),
      a: 3.7,
      b: 3,
      h: 2.65 * tu,
    },
    {
      to: "shear",
      c: wT(-3.7, 6),
      a: 2.7,
      b: 2.4,
      h: 1.97 * tu,
    },
  ];
  n_ = class {
    constructor(t, e, n, s, r, coat = $F[e]) {
      ((this.R = t),
        (this.key = e),
        (this.num = coat),
        (this.area = r),
        (this.x = n),
        (this.z = s),
        (this.yaw = Math.random() * 6.28),
        (this.goal = null),
        (this.wait = Math.random() * 5),
        (this.held = !1),
        (this.vis = !0),
        (this.hurry = !1),
        (this.rest = 0),
        (this.up = -1e9),
        (this.lo = this.make(!1)),
        (this.hi = null),
        (this.cur = this.lo),
        this.place(),
        t.scene.add(this.lo.root));
    }
    make(t) {
      if (!t) {
        let n = new Yn(this.num, {
          shells: 7,
          lod: !0,
          furLen: 0.022,
          halo: !1,
        });
        return (
          (n.U.uRim.value = 0.5),
          (n.U.uVeil.value = 0.14),
          (n.U.uAOMin.value = 0.5),
          n
        );
      }
      let e = new Yn(this.num, {
        shells: 24,
      });
      return (
        (e.U.uAOMin.value = 0.54),
        (e.U.uStrandScale.value = 34),
        (e.U.uFurLen.value = 0.018),
        e.root.scale.set(0.95, 1.01, 0.95),
        e
      );
    }
    lod(t) {
      let e = t ? (this.hi ||= this.make(!0)) : this.lo;
      if (e === this.cur) return;
      let n = this.cur;
      ((e.phase = n.phase),
        (e.prevHop = n.prevHop),
        Object.assign(e.w, n.w),
        Object.assign(e.target, n.target),
        Object.assign(e.nap, n.nap),
        this.R.scene.remove(n.root),
        this.R.scene.add(e.root),
        (e.root.visible = this.vis),
        (this.cur = e),
        this.place(),
        e.lastPos.set(0, 0, 0));
    }
    place() {
      let t = this.cur.root;
      (t.position.set(this.x, 0, this.z), (t.rotation.y = this.yaw));
    }
    free(t, e) {
      return this.R.walkAt(t, e) === this.area;
    }
    clearLine(t, e) {
      let n = Math.hypot(t - this.x, e - this.z);
      for (let s = 0.3; s <= n; s += 0.3)
        if (
          !this.free(
            this.x + ((t - this.x) * s) / n,
            this.z + ((e - this.z) * s) / n,
          )
        )
          return !1;
      return this.free(t, e);
    }
    shoo() {
      let t = null,
        e = 1e9;
      for (let n = 2; n <= 7; n += 1)
        for (let s = 0; s < 16; s++) {
          let r = (s / 16) * 6.283,
            o = this.x + Math.cos(r) * n,
            a = this.z + Math.sin(r) * n;
          n < e &&
            !this.R.zone(o, a) &&
            this.clearLine(o, a) &&
            ((t = [o, a]), (e = n));
        }
      t && ((this.goal = t), (this.hurry = !0));
    }
    pick() {
      for (let t = 0; t < 12; t++) {
        let e = this.x + (Math.random() - 0.5) * 12,
          n = this.z + (Math.random() - 0.5) * 12;
        if (
          !(Math.hypot(e - this.x, n - this.z) < 1.4 || this.R.zone(e, n)) &&
          this.clearLine(e, n)
        ) {
          this.goal = [e, n];
          return;
        }
      }
      this.wait = 2;
    }
    rests(t) {
      return this.R.t - this.up < 20 ||
        this.R.zone(this.x, this.z) ||
        Math.random() > 0.3 ||
        t.filter((e) => e.rest > 0).length >= t.length * YF
        ? !1
        : (this.lie(), !0);
    }
    lie(t) {
      this.rest = 14 + Math.random() * 22;
      for (let e of [this.lo, this.hi])
        e &&
          ((e.w.restLean = (Math.random() - 0.5) * 0.14),
          t && ((e.w.restF = e.w.restB = 1), (e.target.rest = 1)));
    }
    stand() {
      this.rest = 0;
      for (let t of [this.lo, this.hi])
        t && ((t.w.restF = t.w.restB = 0), (t.target.rest = 0));
    }
    update(t, e) {
      let n = 0,
        s = null,
        r = this.R,
        o = this.rest > 0 && !this.held && !this.goal;
      if (
        (o
          ? ((this.rest -= t),
            this.rest <= 0 && (this.wait = 1 + Math.random() * 3))
          : (this.rest = 0),
        this.rest <= 0 && this.cur.target.rest && (this.up = r.t),
        this.cur.set({
          rest: this.rest > 0 ? 1 : 0,
          restRate: this.held || this.hurry ? 1.7 : 1,
        }),
        this.cur.w.restF + this.cur.w.restB > 0 || o)
      )
        s = null;
      else if (this.held && !this.goal) s = qF;
      else if (this.goal) {
        let c = this.goal[0] - this.x,
          h = this.goal[1] - this.z,
          u = Math.hypot(c, h);
        if (u < (this.held ? 0.08 : 0.2))
          ((this.goal = null),
            (this.hurry = !1),
            (this.wait = 2.5 + Math.random() * 6));
        else {
          let d = c / u,
            f = h / u;
          if (!this.held)
            for (let b of e) {
              if (b === this) continue;
              let y = this.x - b.x,
                w = this.z - b.z,
                S = Math.hypot(y, w);
              if (S < 1.25 && S > 0.001) {
                let E = ((1.25 - S) * 2.2) / S;
                ((d += y * E), (f += w * E));
              }
            }
          s = Math.atan2(d, f);
          let p = Math.abs(
              Math.atan2(Math.sin(s - this.yaw), Math.cos(s - this.yaw)),
            ),
            m =
              (this.hurry ? 2.7 : 0.52) *
              (1 - ec(p, this.hurry ? 1 : 0.5, 1.8)) *
              t,
            g = Math.hypot(d, f) || 1,
            v = this.x + (d / g) * m,
            x = this.z + (f / g) * m;
          (this.held || (this.free(v, x) && (this.hurry || !this.R.zone(v, x)))
            ? ((this.x = v), (this.z = x))
            : ((this.goal = null),
              (this.hurry = !1),
              (this.wait = 1 + Math.random() * 2)),
            (n = 1));
        }
      } else
        ((this.wait -= t), this.wait <= 0 && !this.rests(e) && this.pick());
      (s != null &&
        (this.yaw +=
          Math.atan2(Math.sin(s - this.yaw), Math.cos(s - this.yaw)) *
          (1 - Math.exp(-(this.hurry ? 9 : this.held ? 5 : 3.2) * t))),
        this.place());
      let a = this.cur,
        l = this.held && !this.goal ? 1 : 0;
      ((a.faceYaw = kr(a.faceYaw, -0.26 * l, 4, t)),
        (a.facePitch = kr(a.facePitch, -0.3 * l, 4, t)),
        (a.faceRoll = kr(a.faceRoll, 0.12 * l, 4, t)),
        (a.earLift = kr(a.earLift, 0.3 * l, 4, t)),
        a.set({
          walk: n,
          speed: this.hurry && n ? 0.5 : 0,
        }),
        this.vis ? a.update(t) : a.skip(t));
    }
  };
  RanchScene = class {
    constructor(t) {
      ((this.r = t),
        (this.scene = new bi()),
        (this.camera = new qe(19, 2, 1, 700)),
        (this.t = 0),
        (this.drift = 1),
        (this.z = this.zGoal = _T),
        (this.T = new P(lv[0], 0, lv[1])),
        (this.cut = 0),
        (this.cutGoal = 0),
        (this.vel = new yt()),
        (this.ptrs = new Map()),
        (this.gest = null),
        (this.fly = null),
        (this.sel = null),
        (this.anchor = null),
        (this.hit = null),
        (this.W = 2),
        (this.H = 1),
        (this.live = () => !0),
        (this.onTap = null),
        (this.ray = new Ra()),
        (this.ndc = new yt()),
        (this.frustum = new us()),
        (this.pv = new Yt()),
        (this.shellN = 7),
        (this.focusPt = new P()));
    }
    async load() {
      let t = new P(-0.42, 0.8, 0.45).normalize();
      Si.uSunDir.value.copy(t);
      let e = Bi ? aT : 1024;
      ((this.shadow = new rv(this.r, {
        size: e,
        span: 24,
        dir: t,
      })),
        (this.shadow.soft = (1.2 * e) / 1024),
        (this.world = await new av(this.r, this.scene, this.shadow).load()));
      let n = this.world.map;
      ((this.bounds = n.bounds),
        (this.walk = n.walk),
        (this.height = n.height),
        (this.herd = n.herd.map(
          ([r, o, a, l]) => new n_(this, r, o, a, l === 2 ? "b" : "a"),
        )),
        (this.hero = this.herd[0]));
      let s = Math.round(this.herd.length * KF);
      for (let r of this.herd
        .slice(1)
        .sort(() => Math.random() - 0.5)
        .slice(0, s))
        r.lie(!0);
      this.setLod();
    }
    bind(t) {
      this.el = t;
      let e = () => t.getBoundingClientRect();
      (t.addEventListener("pointerdown", (s) => {
        if (!this.live()) return;
        t.setPointerCapture?.(s.pointerId);
        let r = e(),
          o = {
            x: s.clientX - r.left,
            y: s.clientY - r.top,
            x0: s.clientX - r.left,
            y0: s.clientY - r.top,
            t: performance.now(),
          };
        (this.ptrs.set(s.pointerId, o),
          this.vel.set(0, 0),
          (this.fly = null),
          (this.anchor = null),
          (this.gest = this.ptrs.size === 2 ? this.pair() : null),
          this.ptrs.size > 1 ? (this.moved = !0) : (this.moved = !1));
      }),
        t.addEventListener("pointermove", (s) => {
          let r = this.ptrs.get(s.pointerId);
          if (!r) return;
          let o = e(),
            a = s.clientX - o.left,
            l = s.clientY - o.top,
            c = a - r.x,
            h = l - r.y;
          if (
            ((r.x = a),
            (r.y = l),
            Math.hypot(a - r.x0, l - r.y0) > 10 && (this.moved = !0),
            this.ptrs.size === 1 && this.moved)
          )
            (this.pan(c, h), this.dropSel());
          else if (this.ptrs.size === 2) {
            let u = this.pair(),
              d = this.gest || u;
            (this.setZoom(
              this.zGoal + Math.log(d.d / u.d) / Math.log(58 / 3.1),
              u,
            ),
              (this.z = this.zGoal),
              this.pan(u.x - d.x, u.y - d.y),
              (this.gest = u),
              this.dropSel());
          }
        }));
      let n = (s) => {
        let r = this.ptrs.get(s.pointerId);
        if (!r) return;
        this.ptrs.delete(s.pointerId);
        let o = performance.now() - r.t < 350;
        (this.ptrs.size === 0 && !this.moved && o && this.tap(r.x, r.y),
          (this.gest = null),
          this.ptrs.size === 1 && (this.moved = !0));
      };
      (t.addEventListener("pointerup", n),
        t.addEventListener("pointercancel", n),
        t.addEventListener(
          "wheel",
          (s) => {
            if ((s.preventDefault(), !this.live())) return;
            let r = e();
            ((this.fly = null),
              this.setZoom(this.zGoal + s.deltaY * 0.0012, {
                x: s.clientX - r.left,
                y: s.clientY - r.top,
              }),
              s.deltaY > 0 && this.dropSel());
          },
          {
            passive: !1,
          },
        ));
    }
    pair() {
      let [t, e] = [...this.ptrs.values()];
      return {
        x: (t.x + e.x) / 2,
        y: (t.y + e.y) / 2,
        d: Math.max(Math.hypot(t.x - e.x, t.y - e.y), 1),
      };
    }
    setZoom(t, e) {
      ((this.zGoal = xp(t, 0, 1)),
        (this.anchor = e
          ? {
              x: e.x,
              y: e.y,
            }
          : null));
    }
    zone(t, e) {
      let n = this.sel;
      if (!n) return !1;
      let [s, r] = n.goal || [n.x, n.z],
        o = e - r;
      return o > -1.1 && o < 4.4 && Math.abs(t - s) < 2.7;
    }
    openAt(t, e, n) {
      for (let s = 0.2; s <= MT; s += 0.15)
        for (let r of [-1, -0.5, 0, 0.5, 1]) {
          let o = s / 3.09,
            a = t + r * (0.75 - 0.6 * o),
            l = e + s;
          if (this.walkAt(a, l) !== n || this.heightAt(a, l) > 0)
            return s - 0.15;
        }
      return MT;
    }
    spotFor(t) {
      if (this.openAt(t.x, t.z, t.area) >= t_) return null;
      for (let e of [t_, t_ * 0.6])
        for (let n = 0.5; n <= 8; n += 0.5)
          for (let s = 0; s < 24; s++) {
            let r = (s / 24) * 6.283,
              o = t.x + Math.cos(r) * n,
              a = t.z + Math.sin(r) * n;
            if (this.openAt(o, a, t.area) >= e && t.clearLine(o, a))
              return [o, a];
          }
      return null;
    }
    dropSel() {
      this.sel &&
        ((this.sel.held = !1),
        (this.sel.wait = 3 + Math.random() * 3),
        (this.sel = null));
    }
    pan(t, e) {
      let { D: n, fov: s, pitch: r } = yp(this.z),
        o = (2 * n * Math.tan((s * Ir) / 2)) / this.H,
        a = Math.max(Math.sin(r * Ir), 0.3),
        l = this.limits(),
        c = this.T,
        h = -t * o,
        u = (-e * o) / a;
      (((c.x < l[0] && h < 0) || (c.x > l[1] && h > 0)) && (h *= 0.35),
        ((c.z < l[2] && u < 0) || (c.z > l[3] && u > 0)) && (u *= 0.35),
        (c.x += h),
        (c.z += u),
        this.vel.lerp(new yt(h, u).divideScalar(1 / 60), 0.35));
    }
    limits() {
      let { D: t, fov: e, pitch: n } = yp(this.z),
        s = t * Math.tan((e * Ir) / 2),
        r = this.bounds,
        o = s * this.camera.aspect,
        a = s / Math.max(Math.sin(n * Ir), 0.35),
        l = r[0] + o,
        c = r[1] - o,
        h = r[2] + a,
        u = r[3] - a,
        d = t * Math.sin(n * Ir),
        f = 1 - ec(d, 3, 7);
      return (
        (u = Qh(u, Math.min(u, r[3] + 1 - t * Math.cos(n * Ir)), f)),
        [
          l < c ? l : (l + c) / 2,
          l < c ? c : (l + c) / 2,
          h < u ? h : (h + u) / 2,
          h < u ? u : (h + u) / 2,
        ]
      );
    }
    walkAt(t, e) {
      let n = this.walk,
        s = Math.floor((t - n.x0) / n.cell),
        r = Math.floor((e - n.z0) / n.cell);
      return n.grid[r]?.[s] ?? ".";
    }
    heightAt(t, e) {
      let n = this.height,
        s = Math.floor((t - n.x0) / n.cell),
        r = Math.floor((e - n.z0) / n.cell);
      return n.grid[r]?.[s] ?? 0;
    }
    groundAt(t, e) {
      (this.ndc.set((t / this.W) * 2 - 1, 1 - (e / this.H) * 2),
        this.ray.setFromCamera(this.ndc, this.camera));
      let { origin: n, direction: s } = this.ray.ray;
      if (s.y > -0.04) return null;
      let r = -n.y / s.y;
      return r > 400 ? null : new P(n.x + s.x * r, 0, n.z + s.z * r);
    }
    toScreen(t) {
      let e = t.clone().project(this.camera);
      return {
        x: ((e.x + 1) / 2) * this.W,
        y: ((1 - e.y) / 2) * this.H,
        z: e.z,
      };
    }
    tap(t, e) {
      let n = null,
        s = 1e9,
        r = this.toScreen(new P(this.T.x, 0, this.T.z)),
        o = this.toScreen(new P(this.T.x, 0.6, this.T.z)),
        a = Math.max(34, Math.abs(r.y - o.y));
      for (let c of this.herd) {
        if (!c.vis) continue;
        let h = this.toScreen(new P(c.x, 0.6, c.z)),
          u = Math.hypot(h.x - t, h.y - e);
        u < a && u < s && ((n = c), (s = u));
      }
      if (n) return this.onPick ? this.onPick(n) : this.select(n);
      let l = this.spotAt(t, e);
      if (l) {
        (this.dropSel(), this.onTap?.(l.to));
        return;
      }
      this.dropSel();
    }
    spotAt(t, e) {
      (this.ndc.set((t / this.W) * 2 - 1, 1 - (e / this.H) * 2),
        this.ray.setFromCamera(this.ndc, this.camera));
      let { origin: n, direction: s } = this.ray.ray;
      for (let r of e_)
        for (let o = 0; o < 120; o += 0.2) {
          let a = n.x + s.x * o,
            l = n.y + s.y * o,
            c = n.z + s.z * o;
          if (l > r.h) continue;
          if (l < 0) break;
          let h = a - r.c[0],
            u = c - r.c[1];
          if (
            Math.abs((h - u) / uv / tu) < r.a / 2 &&
            Math.abs((h + u) / uv / tu) < r.b / 2
          )
            return r;
        }
      return null;
    }
    select(t) {
      (this.dropSel(),
        (this.sel = t),
        (t.held = !0),
        (t.goal = this.spotFor(t)),
        (t.hurry = !!t.goal));
      let [e, n] = t.goal || [t.x, t.z];
      ((this.cutGoal = xp(3.1 - this.openAt(e, n, t.area), 0, XF)),
        (this.anchor = null),
        this.vel.set(0, 0));
      let s = t.goal ? Math.hypot(t.goal[0] - t.x, t.goal[1] - t.z) : 0,
        r = t.cur.w.restF > 0 ? 0.8 : 0;
      this.fly = {
        t: 0,
        z0: this.z,
        x0: this.T.x,
        y0: this.T.z,
        w: t,
        d: Math.max(1.05, r + s / 2.1 + 0.3),
      };
      for (let o of this.herd) o !== t && this.zone(o.x, o.z) && o.shoo();
      (this.setLod(), this.onSelect?.(t));
    }
    step(t) {
      let e = this.herd;
      this.select(e[(e.indexOf(this.sel) + t + e.length) % e.length]);
    }
    overview() {
      (this.dropSel(),
        (this.fly = {
          t: 0,
          z0: this.z,
          x0: this.T.x,
          y0: this.T.z,
          home: !0,
          d: 1.05,
        }));
    }
    setSize(t, e) {
      ((this.W = t), (this.H = e), (this.camera.aspect = t / e), this.place());
    }
    place() {
      let t = this.camera,
        { D: e, fov: n, pitch: s } = yp(this.z),
        r = this.T,
        o = this.z,
        a = s * Ir,
        l = 1 - ec(o, 0, 0.18),
        c = l * this.drift;
      ((r.y = 0.5 * (1 - ec(o, 0, 0.4))),
        (t.fov = n),
        (t.near = Qh(0.1, 1, ec(o, 0, 0.5))),
        (t.far = 700),
        this.world && (this.world.cut.value = this.cut),
        t.position.set(
          r.x + Math.sin(this.t * 0.31) * 0.03 * c,
          r.y + e * Math.sin(a) + Math.sin(this.t * 0.23) * 0.012 * c,
          r.z + e * Math.cos(a),
        ),
        t.lookAt(r),
        t.updateProjectionMatrix(),
        t.updateMatrixWorld(!0));
    }
    setLod() {
      let t = this.T,
        e = [];
      if (this.z < 0.28)
        for (let r of this.herd) {
          let o = Math.hypot(r.x - t.x, r.z - t.z);
          o < 5 && r.vis && e.push([o, r]);
        }
      e.sort((r, o) => r[0] - o[0]);
      let n = new Set(e.slice(0, 2).map((r) => r[1]));
      this.sel && n.add(this.sel);
      for (let r of this.herd) r.lod(n.has(r));
      let s = this.z > 0.56 ? 3 : this.z < 0.52 ? 7 : this.shellN;
      if (s !== this.shellN) {
        this.shellN = s;
        for (let r of this.herd) r.lo.setShells(s);
      }
    }
    moveCamera(t) {
      let e = this.T;
      if (this.fly) {
        let n = this.fly;
        n.t = Math.min(1, n.t + t / n.d);
        let s = n.t * n.t * n.t * (n.t * (6 * n.t - 15) + 10),
          r = n.home ? _T : 0,
          o = n.home ? lv[0] : n.w.x,
          a = n.home ? lv[1] : n.w.z;
        ((this.z = this.zGoal = Qh(n.z0, r, s)),
          (e.x = Qh(n.x0, o, s)),
          (e.z = Qh(n.y0, a, s)),
          n.t >= 1 && (this.fly = null));
      } else {
        if (
          (this.sel?.goal &&
            !this.ptrs.size &&
            ((e.x = kr(e.x, this.sel.x, 6, t)),
            (e.z = kr(e.z, this.sel.z, 6, t))),
          Math.abs(this.z - this.zGoal) > 1e-4)
        ) {
          let n = kr(this.z, this.zGoal, 10, t),
            s = this.anchor,
            r = s && this.groundAt(s.x, s.y);
          ((this.z = n), this.place());
          let o = s && this.groundAt(s.x, s.y);
          r && o && ((e.x += r.x - o.x), (e.z += r.z - o.z));
        }
        if (this.ptrs.size === 0) {
          let n = this.limits();
          ((e.x < n[0] || e.x > n[1]) && (this.vel.x = 0),
            (e.z < n[2] || e.z > n[3]) && (this.vel.y = 0),
            (e.x += this.vel.x * t),
            (e.z += this.vel.y * t),
            this.vel.multiplyScalar(Math.exp(-4 * t)),
            (e.x = kr(e.x, xp(e.x, n[0], n[1]), 10, t)),
            (e.z = kr(e.z, xp(e.z, n[2], n[3]), 10, t)));
        }
      }
      ((this.cut = kr(
        this.cut,
        Math.max(this.sightCut(), this.sel && this.z < 0.12 ? this.cutGoal : 0),
        8,
        t,
      )),
        this.place());
    }
    sightCut() {
      let { D: t, pitch: e } = yp(this.z),
        n = this.T,
        s = Math.cos(e * Ir),
        r = Math.sin(e * Ir),
        o = t * 0.6,
        a = 0;
      for (let l = 0.35; l < t - 0.6; l += 0.35) {
        let c = t - l;
        if (this.heightAt(n.x, n.z + c * s) > n.y + c * r - 0.15) a = l + 0.6;
        else if (l > o) break;
      }
      return a;
    }
    update(t) {
      ((this.t += t), this.moveCamera(t));
      let e = this.camera,
        n = this.z,
        s = this.T;
      (this.pv.multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse),
        this.frustum.setFromProjectionMatrix(this.pv));
      let r = new Qe(new P(), 1.4);
      for (let u of this.herd) {
        r.center.set(u.x, 0.6, u.z);
        let d =
          this.frustum.intersectsSphere(r) &&
          !(
            this.sel &&
            !this.fly &&
            u !== this.sel &&
            !u.hurry &&
            this.zone(u.x, u.z)
          ) &&
          (u === this.sel || e.position.distanceTo(r.center) > 1.7);
        d !== u.vis && ((u.vis = d), (u.cur.root.visible = d));
      }
      this.setLod();
      for (let u of this.herd) u.update(t, this.herd);
      let o = this.world.trim.value;
      (this.sel && o.set(this.sel.x, this.sel.z, o.z),
        (o.z = kr(o.z, this.sel ? 0.95 : 0.01, 6, t)),
        this.world.update(this.t, e, s, n));
      let { D: a, fov: l, pitch: c } = yp(n),
        h = a * Math.tan((l * Ir) / 2);
      (this.shadow.setSpan(
        xp(Math.max(h * e.aspect, h / Math.sin(c * Ir)) * 2.3, 6, 70),
      ),
        this.focusPt.set(s.x, 0, s.z),
        this.shadow.render(this.scene, this.focusPt),
        this.applyFocus());
    }
    focus(t) {
      ((this.post = t), this.applyFocus());
    }
    applyFocus() {
      let t = this.post?.focus;
      if (!t) return;
      let e = this.z,
        n = 0;
      for (; n < hv.length - 2 && e >= hv[n + 1][0];) n++;
      let [s, r] = hv[n],
        [o, a] = hv[n + 1],
        l = ec(e, s, o);
      for (let c in r) t[c] = Qh(r[c], a[c], l);
      ((t.dist = this.camera.position.distanceTo(this.T)),
        (this.scene.userData.clear = {
          on: ec(e, cv.from, cv.to),
          box: cv.box,
          edge: cv.edge,
        }));
    }
    headOn() {
      if (!this.sel || this.fly) return null;
      let t = this.sel.cur.rig.b.head?.bone;
      return t ? this.toScreen(t.getWorldPosition(new P())) : null;
    }
    shedOn() {
      let t = e_[1].c;
      return this.toScreen(new P(t[0], e_[1].h + 0.3, t[1]));
    }
    still() {
      this.drift = 0;
      for (let t of this.herd)
        (t.stand(),
          (t.wait = 1e9),
          (t.cur.look.next = 1e9),
          (t.cur.blink.next = 1e9),
          (t.cur.ear.next = 1e9));
    }
    jump(t, e, n) {
      ((this.fly = null),
        (this.z = this.zGoal = t),
        e != null && ((this.T.x = e), (this.T.z = n)),
        this.vel.set(0, 0),
        this.place());
    }
  };
}
