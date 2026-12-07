// scenes/feature-stage — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  Be,
  Ge,
  P,
  Qe,
  Re,
  Ue,
  Wt,
  Yt,
  qe,
  ue,
  us,
} from "../vendor/three-runtime.js";
import { Rs, un } from "./postprocessing.js";
import { Yn, initAlpacaModels } from "./alpaca/model.js";
import { fc, rr } from "../platform/image-loading.js";
var I3, iU, PH, q_, sU, X_, FeatureStage, Vv;
function Gv(i, t = 1) {
  let e = new ue({
      transparent: !0,
      depthWrite: !1,
      vertexShader:
        "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader:
        "varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(0.03, 0.05, 0.09, 0.62 * pow(1.0 - smoothstep(0.1, 1.0, d), 1.4)); }",
    }),
    n = new Wt(new Be(2 * t, 2 * t), e);
  return (
    (n.rotation.x = -Math.PI / 2),
    (n.position.y = 0.012),
    (n.renderOrder = 3),
    i.add(n),
    n
  );
}
export { Gv, I3, iU, PH, q_, sU, X_, FeatureStage, Vv };
export function initialize() {
  Vv = oe(() => {
    Ue();
    initAlpacaModels();
    Rs();
    fc();
    (({ clamp: I3, lerp: iU, damp: PH } = Re),
      (q_ = Math.PI / 180),
      (sU = (i) => i * i * i * (i * (6 * i - 15) + 10)),
      (X_ = {
        band: 0.7,
        nearRange: 1.6,
        farRange: 8,
        farMax: 0.55,
        nearMax: 0.7,
        maxBlur: 8,
      }),
      (FeatureStage = class {
        constructor(t, e) {
          ((this.R = t),
            (this.post = e),
            (this.scene = t.scene),
            (this.camera = new qe(28, 2, 0.1, 700)),
            (this.cam = {
              x: 0,
              y: 0.6,
              z: 0,
              d: 5,
              pitch: 8,
              yaw: 0,
              fov: 28,
              near: 0.3,
            }),
            (this.tw = null),
            (this.t = 0),
            (this.actors = new Map()),
            (this.cast = new Set()),
            (this.hooks = new Set()),
            (this.dof = {
              ...X_,
            }),
            (this.W = 2),
            (this.H = 1),
            (this.keepW = 1.5),
            (this.blob = null),
            (this.on = !1),
            (this.drift = 1),
            (this.vTmp = new P()),
            (this.frustum = new us()),
            (this.pv = new Yt()),
            (this.focusPt = new P()));
          let n = t.zone.bind(t);
          t.zone = (s, r) => (this.on ? this.inFrame(s, r) : n(s, r));
        }
        setSize(t, e) {
          ((this.W = t),
            (this.H = e),
            (this.camera.aspect = t / e),
            this.apply());
        }
        cut(t) {
          ((this.tw = null),
            Object.assign(this.cam, t),
            (this.dof = {
              ...X_,
              ...(t.dof || {}),
            }),
            this.apply(),
            this.settleZone());
        }
        settle(t, e = 1.1, n = 1300) {
          (this.cut({
            ...t,
            d: t.d * e,
          }),
            this.to(t, n));
        }
        to(t, e = 700, n) {
          let s = {
              ...this.cam,
            },
            r = {
              ...this.cam,
              ...t,
            };
          (t.dof &&
            (this.dof = {
              ...X_,
              ...t.dof,
            }),
            (this.tw = {
              from: s,
              goal: r,
              t: 0,
              d: e / 1e3,
              done: n,
            }),
            this.settleZone());
        }
        apply() {
          let t = this.cam,
            e = this.camera,
            n = t.pitch * q_,
            s = t.yaw * q_,
            r = t.d,
            o = Math.sin(this.t * 0.31) * 0.03 * this.drift,
            a = Math.sin(this.t * 0.23) * 0.012 * this.drift;
          (e.position.set(
            t.x + Math.sin(s) * Math.cos(n) * r + o,
            t.y + Math.sin(n) * r + a,
            t.z + Math.cos(s) * Math.cos(n) * r,
          ),
            (e.fov = t.fov),
            (e.near = t.near),
            (e.far = 700),
            e.lookAt(t.x, t.y, t.z),
            e.updateProjectionMatrix(),
            e.updateMatrixWorld(!0));
        }
        inFrame(t, e) {
          let n = this.camera.position,
            s = this.cam,
            r = n.x,
            o = n.z,
            a = s.x,
            l = s.z,
            c = a - r,
            h = l - o,
            u = c * c + h * h || 1,
            d = I3(((t - r) * c + (e - o) * h) / u, -0.05, 1.08);
          return Math.hypot(t - (r + c * d), e - (o + h * d)) < this.keepW;
        }
        settleZone() {
          if (this.on)
            for (let t of this.R.herd)
              !t.held && this.inFrame(t.x, t.z) && t.shoo();
        }
        actor(t) {
          let e = this.actors.get(t);
          return (
            e ||
              ((e = new Yn(t, {
                shells: 24,
              })),
              (e.U.uAOMin.value = 0.54),
              (e.U.uStrandScale.value = 34),
              (e.U.uFurLen.value = 0.018),
              e.root.scale.set(0.95, 1.01, 0.95),
              this.actors.set(t, e)),
            e
          );
        }
        put(t, e, n, s = 0, { y: r = 0, scale: o = 1 } = {}) {
          let a = typeof t == "number" ? this.actor(t) : t;
          return (
            a.root.position.set(e, r, n),
            (a.root.rotation.y = s),
            (a.root.visible = !0),
            (a.jump.most = 1),
            a.root.scale.set(0.95 * o, 1.01 * o, 0.95 * o),
            a.root.parent || this.scene.add(a.root),
            this.cast.add(a),
            (a.look.next = 0.5),
            Yn.crown?.(a),
            a
          );
        }
        drop(t) {
          (this.cast.delete(t), this.scene.remove(t.root));
        }
        clearCast() {
          for (let t of this.cast) this.scene.remove(t.root);
          this.cast.clear();
        }
        onFrame(t) {
          return (this.hooks.add(t), () => this.hooks.delete(t));
        }
        card(t, e, n, s, { y: r = 0, yaw: o = 0, order: a = 2 } = {}) {
          let l = new Ge(),
            c = this.R.world.atlas;
          ((l.colorSpace = c.colorSpace),
            (l.flipY = c.flipY),
            (l.anisotropy = c.anisotropy),
            (l.premultiplyAlpha = c.premultiplyAlpha));
          let h = new Be(1, 1);
          h.translate(0, 0.5, 0);
          let u = new ue({
              alphaToCoverage: !0,
              uniforms: {
                t: {
                  value: l,
                },
              },
              vertexShader:
                "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
              fragmentShader: `varying vec2 vU; uniform sampler2D t; ${un} void main(){ vec4 c = texture2D(t, vU); if (c.a < 0.08) discard; gl_FragColor = vec4(invGrade(c.rgb), smoothstep(0.2, 0.6, c.a)); }`,
            }),
            d = new Wt(h, u);
          return (
            d.position.set(e, r, n),
            (d.rotation.y = o),
            (d.renderOrder = a),
            (d.visible = !1),
            rr(`./img/feature/${t}.webp`).then((f) => {
              f &&
                ((l.image = f),
                (l.needsUpdate = !0),
                d.scale.set(s, (s * f.height) / f.width, 1),
                (d.visible = !0));
            }),
            this.scene.add(d),
            d
          );
        }
        screen(t) {
          let e = this.vTmp.copy(t).project(this.camera);
          return {
            x: ((e.x + 1) / 2) * this.W,
            y: ((1 - e.y) / 2) * this.H,
            z: e.z,
          };
        }
        ground(t, e) {
          let n = this.camera,
            s = n.position,
            r = this.vTmp
              .set((t / this.W) * 2 - 1, 1 - (e / this.H) * 2, 0.5)
              .unproject(n)
              .sub(s)
              .normalize();
          if (r.y > -0.02) return null;
          let o = -s.y / r.y;
          return {
            x: s.x + r.x * o,
            z: s.z + r.z * o,
          };
        }
        enter() {
          let t = this.R;
          (t.dropSel(), (this.on = !0), this.hooks.clear());
          for (let e of t.herd) e.lod(!1);
          if (t.shellN !== 7) {
            t.shellN = 7;
            for (let e of t.herd) e.lo.setShells(7);
          }
        }
        leave() {
          ((this.on = !1),
            (this.tw = null),
            this.clearCast(),
            this.hooks.clear());
          let t = this.R;
          t.world.trim.value.z = 0.01;
          for (let e of t.herd)
            e.held || ((e.vis = !0), (e.cur.root.visible = !0));
        }
        update(t) {
          let e = this.R,
            n = this.cam;
          if (((this.t += t), (e.t += t), this.tw)) {
            let h = this.tw;
            h.t = Math.min(1, h.t + t / Math.max(h.d, 0.001));
            let u = sU(h.t);
            for (let d of ["x", "y", "z", "d", "pitch", "yaw", "fov", "near"])
              n[d] = iU(h.from[d], h.goal[d], u);
            h.t >= 1 && ((this.tw = null), h.done?.());
          }
          this.apply();
          let s = this.camera;
          (this.pv.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse),
            this.frustum.setFromProjectionMatrix(this.pv));
          let r = (this._s ||= new Qe(new P(), 1.4)),
            o = new Set([...this.cast].map((h) => h.num));
          for (let h of e.herd) {
            r.center.set(h.x, 0.6, h.z);
            let u =
              (!this.ownedCoats || this.ownedCoats.has(h.num)) &&
              this.frustum.intersectsSphere(r) &&
              !this.inFrame(h.x, h.z) &&
              !o.has(h.num);
            (u !== h.vis && ((h.vis = u), (h.cur.root.visible = u)),
              h.update(t, e.herd));
          }
          for (let h of this.cast) h.update(t);
          for (let h of this.hooks) h(t);
          e.world.update(e.t, s, this.vTmp.set(n.x, 0, n.z - 1), 0);
          let a = n.d * Math.tan((n.fov * q_) / 2);
          (e.shadow.setSpan(I3(a * s.aspect * 2.6, 7, 70)),
            this.focusPt.set(n.x, 0, n.z),
            e.shadow.render(this.scene, this.focusPt));
          let l = this.post.focus,
            c = this.dof;
          for (let h in c) l[h] = c[h];
          l.dist = s.position.distanceTo(this.vTmp.set(n.x, n.y, n.z));
        }
      }));
  });
}
