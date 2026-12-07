// scenes/breeding-stage — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  At,
  Be,
  De,
  Di,
  Ge,
  Gt,
  Ie,
  P,
  Ue,
  Wt,
  Yt,
  Zt,
  as,
  bi,
  js,
  qe,
  ue,
} from "../vendor/three-runtime.js";
import { Rs, un } from "./postprocessing.js";
import { Si, initAlpacaModels } from "./alpaca/model.js";
import { tc, vp } from "./lighting.js";
import { fc, rr } from "../platform/image-loading.js";
import { Gv, Vv } from "./feature-stage.js";
var eR, Wi, $i, nl, CM, Nu, cB, _x, hB, uB, nR, LM, iR, PM, Mx, sR;
export { eR, Wi, $i, nl, CM, Nu, cB, _x, hB, uB, nR, LM, iR, PM, Mx, sR };
export function initialize() {
  sR = oe(() => {
    Ue();
    initAlpacaModels();
    Rs();
    vp();
    fc();
    Vv();
    ((eR = Math.PI / 180),
      (Wi = {
        x: 0.584,
        y: 0.442,
        z: 0,
        d: 4.77,
        pitch: 5.64,
        yaw: 0,
        fov: 27,
        near: 0.5,
        dof: {
          band: 1.1,
          nearRange: 1.5,
          farRange: 6,
          farMax: 0.5,
          nearMax: 0.55,
          maxBlur: 7,
        },
      }),
      ($i = {
        A: -0.62,
        B: 0.62,
        Z: 0,
      }),
      (nl = {
        w: 1846,
        h: 851,
      }),
      (CM = -3.45),
      (Nu = {
        x: -63,
        y: -70,
        w: 2161,
        h: 1122,
      }),
      (cB = [
        {
          x: 417,
          y: 18,
          r: 1.15,
          k: 0.5,
        },
        {
          x: 615,
          y: 112,
          r: 0.8,
          k: 0.5,
        },
      ]),
      (_x = {
        uSunDir: new P(-0.2, 0.74, 0.64).normalize(),
        uSunCol: new At(0.92, 0.76, 0.58),
        uSky: new At(0.76, 0.66, 0.66),
        uGround: new At(0.62, 0.44, 0.36),
      }),
      (hB = new At(1, 0.8, 0.56)),
      (uB = new P(-0.1, 1, 0.22).normalize()),
      (nR = 0.14),
      (LM = 0.72 / (1 - 2 * nR)),
      (iR =
        "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"),
      (PM = (i, t) =>
        new ue({
          transparent: !0,
          depthWrite: !1,
          blending: js,
          uniforms: t,
          vertexShader: iR,
          fragmentShader: i,
        })),
      (Mx = class {
        constructor(t) {
          ((this.S = t),
            (this.R = t.R),
            (this.t = 0),
            (this.saved = null),
            (this.pulse = 0),
            (this.seated = new Map()));
          let e = (this.scene = new bi());
          ((e.background = new At(8142624)),
            this.buildRoom(),
            this.buildGlow(),
            this.buildProps(),
            this.buildMotes(),
            (this.tick = (n) => this.update(n)));
        }
        buildRoom() {
          let t = (this.eye = new qe(Wi.fov, nl.w / nl.h, 0.1, 100)),
            e = Wi.pitch * eR;
          (t.position.set(
            Wi.x,
            Wi.y + Math.sin(e) * Wi.d,
            Wi.z + Math.cos(e) * Wi.d,
          ),
            t.lookAt(Wi.x, Wi.y, Wi.z),
            t.updateMatrixWorld(!0),
            t.updateProjectionMatrix());
          let n = new Yt().multiplyMatrices(
              t.projectionMatrix,
              t.matrixWorldInverse,
            ),
            s = this.R.world.atlas,
            r = new Ge();
          ((r.colorSpace = s.colorSpace),
            (r.flipY = !1),
            (r.anisotropy = 8),
            (r.wrapS = r.wrapT = as));
          let o = {
              t: {
                value: r,
              },
              uVP: {
                value: n,
              },
              uMap: {
                value: new Ie(
                  nl.w / 2 / Nu.w,
                  -nl.h / 2 / Nu.h,
                  (nl.w / 2 - Nu.x) / Nu.w,
                  (nl.h / 2 - Nu.y) / Nu.h,
                ),
              },
              uShadow: {
                value: this.R.shadow.texture,
              },
              uShadowVP: {
                value: this.R.shadow.vp,
              },
              uShadowK: {
                value: 0.5,
              },
            },
            a = (h) =>
              new ue({
                uniforms: o,
                defines: h
                  ? {
                      FLOOR: 1,
                    }
                  : {},
                vertexShader:
                  "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
                fragmentShader: `varying vec3 vW; uniform sampler2D t; uniform mat4 uVP; uniform vec4 uMap; ${un}${tc}
        void main(){ vec4 c = uVP * vec4(vW, 1.0); vec2 n = c.xy / c.w; vec3 col = texture2D(t, n * uMap.xy + uMap.zw).rgb;
          #ifdef FLOOR
          col *= shadowAt(vW);
          #endif
          gl_FragColor = vec4(invGrade(col), 1.0); }`,
              }),
            l = new Wt(new Be(60, 30), a(!0));
          ((l.rotation.x = -Math.PI / 2), l.position.set(0, 0, CM + 15));
          let c = new Wt(new Be(60, 24), a(!1));
          (c.position.set(0, 12, CM),
            (l.visible = c.visible = !1),
            (l.renderOrder = c.renderOrder = -2),
            (this.plate = rr("./img/feature/barn-plate.webp").then((h) => {
              h &&
                ((r.image = h),
                (r.needsUpdate = !0),
                (l.visible = c.visible = !0));
            })),
            (this.room = new De()),
            this.room.add(l, c),
            this.scene.add(this.room));
        }
        at(t, e, n) {
          let s = this.eye,
            r = new P((t / nl.w) * 2 - 1, 1 - (e / nl.h) * 2, 0.5).unproject(s),
            o = s.position;
          return o.clone().lerp(r, (n - o.z) / (r.z - o.z));
        }
        buildGlow() {
          let t =
            "varying vec2 vU; uniform float uK; uniform vec3 uC; void main(){ float d = length(vU - 0.5) * 2.0, a = pow(max(0.0, 1.0 - d), 2.4); gl_FragColor = vec4(uC * a * uK, a); }";
          this.lamps = cB.map((p) => {
            let m = new Wt(
              new Be(p.r, p.r),
              PM(t, {
                uK: {
                  value: p.k,
                },
                uC: {
                  value: new At(1, 0.62, 0.22),
                },
              }),
            );
            return (
              m.position.copy(this.at(p.x, p.y, CM + 0.1)),
              (m.base = p.k),
              (m.seed = Math.random() * 40),
              (m.renderOrder = 1),
              this.scene.add(m),
              m
            );
          });
          let e = (this.ring = new Wt(
            new Be(1, 1),
            PM(
              `varying vec2 vU; uniform float uK;
      void main(){ float r = length(vU - 0.5) * 2.0;
        float line = smoothstep(0.07, 0.0, abs(r - 0.76)), soft = smoothstep(0.26, 0.0, abs(r - 0.76)), pool = pow(1.0 - smoothstep(0.0, 0.78, r), 1.4);
        vec3 c = vec3(1.0, 0.74, 0.2) * line * 2.0 + vec3(1.0, 0.5, 0.08) * soft * 1.2 + vec3(1.0, 0.62, 0.22) * pool * 0.46;
        gl_FragColor = vec4(c * uK, 1.0); }`,
              {
                uK: {
                  value: 1,
                },
              },
            ),
          ));
          ((e.rotation.x = -Math.PI / 2),
            e.position.set(0, 0.012, 0.05),
            e.scale.set(0.84, 0.84, 1),
            (e.renderOrder = 2),
            this.scene.add(e));
          let n = (this.bb = new De());
          n.position.set(0, 0, 0.02);
          let s = new De();
          ((s.position.y = -nR * LM), n.add(s));
          let r = (p, m) => {
              let g = new Ge();
              return (
                (g.colorSpace = this.R.world.atlas.colorSpace),
                (g.flipY = !0),
                rr(`./img/feature/${p}.webp`).then((v) => {
                  v && ((g.image = v), (g.needsUpdate = !0), m(v));
                }),
                g
              );
            },
            o = new Be(1, 1);
          o.translate(0, 0.5, 0);
          let a = (p) => (m) => {
              (p.scale.set((LM * m.width) / m.height, LM, 1), (p.visible = !0));
            },
            l = new Wt(
              o,
              new ue({
                transparent: !0,
                depthWrite: !1,
                uniforms: {
                  t: {
                    value: null,
                  },
                },
                vertexShader: iR,
                fragmentShader: `varying vec2 vU; uniform sampler2D t; ${un} void main(){ vec4 c = texture2D(t, vU); gl_FragColor = vec4(invGrade(c.rgb), c.a); }`,
              }),
            ),
            c = new Wt(
              o,
              PM(
                "varying vec2 vU; uniform sampler2D t; uniform float uK; void main(){ vec4 c = texture2D(t, vU); gl_FragColor = vec4(c.rgb * c.a * uK * 3.4, c.a); }",
                {
                  t: {
                    value: null,
                  },
                  uK: {
                    value: 1,
                  },
                },
              ),
            );
          ((l.material.uniforms.t.value = r("breed-bb", a(l))),
            (c.material.uniforms.t.value = r("breed-bb-glow", a(c))),
            (l.visible = c.visible = !1),
            (l.renderOrder = 3),
            (c.renderOrder = 4),
            s.add(l, c),
            (this.bbHalo = c.material.uniforms.uK),
            this.scene.add(n));
          let h = 18,
            u = new Float32Array(h * 3),
            d = new Float32Array(h * 3);
          for (let p = 0; p < h; p++) {
            let m = (p / h) * Math.PI * 2 + Math.random() * 0.4,
              g = 0.26 + Math.random() * 0.22;
            (u.set([Math.cos(m) * g, 0.12 + Math.random() * 0.8, 0.14], p * 3),
              d.set(
                [
                  Math.random() * 6.3,
                  1.6 + Math.random() * 2.2,
                  0.09 + Math.random() * 0.09,
                ],
                p * 3,
              ));
          }
          let f = new Zt();
          (f.setAttribute("position", new Gt(u, 3)),
            f.setAttribute("aS", new Gt(d, 3)),
            (this.stars = new Di(
              f,
              new ue({
                transparent: !0,
                depthWrite: !1,
                uniforms: {
                  uT: {
                    value: 0,
                  },
                  uK: {
                    value: 0,
                  },
                  uPx: {
                    value: 1e3,
                  },
                },
                vertexShader:
                  "attribute vec3 aS; uniform float uT, uK, uPx; varying float vA; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); float w = 0.22 + 0.78 * pow(0.5 + 0.5 * sin(uT * aS.y + aS.x), 2.0); vA = w * uK; gl_Position = projectionMatrix * m; gl_PointSize = aS.z * uPx * (0.55 + 0.45 * w) / -m.z; }",
                fragmentShader:
                  "varying float vA; void main(){ vec2 p = abs(gl_PointCoord - 0.5) * 2.0; float s = smoothstep(0.0, 0.4, 1.0 - sqrt(p.x) - sqrt(p.y)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.36) * 1.5, s * min(1.0, vA * 1.4)); }",
              }),
            )),
            (this.stars.frustumCulled = !1),
            (this.stars.renderOrder = 6),
            this.scene.add(this.stars));
        }
        buildProps() {
          let t = this.S,
            e = t.scene;
          t.scene = this.scene;
          let n = [
            ["barn-hay-a", -1.5, 1.05, 0.62, 0],
            ["barn-hay-a", -1.46, 1.08, 0.56, 0.36],
            ["barn-hay-a", -0.72, 1.85, 0.56, 0],
            ["barn-barrel", -0.62, 2.55, 0.38, 0],
            ["barn-hay-b", 1.32, 1.72, 1.02, 0],
            ["barn-hay-a", 1.5, 2.85, 0.62, -0.03],
            ["barn-hay-a", 2.5, 0.9, 0.7, 0],
          ];
          ((this.near = new De()), this.scene.add(this.near));
          for (let [s, r, o, a, l] of n)
            this.near.add(
              t.card(s, r, o, a, {
                y: l,
                order: 5,
              }),
            );
          ((t.scene = e),
            (this.shadows = [$i.A, $i.B, 0].map((s, r) => {
              let o = Gv(this.scene, r < 2 ? 0.62 : 0.34);
              return (o.position.set(s, 0.014, $i.Z + 0.03), o);
            })));
        }
        buildMotes() {
          let e = new Float32Array(138),
            n = new Float32Array(92);
          for (let r = 0; r < 46; r++)
            (e.set(
              [
                -0.6 + Math.random() * 2.4,
                Math.random() * 2.1,
                -2.6 + Math.random() * 2.4,
              ],
              r * 3,
            ),
              n.set([Math.random() * 6.3, 0.2 + Math.random() * 0.5], r * 2));
          let s = new Zt();
          (s.setAttribute("position", new Gt(e, 3)),
            s.setAttribute("aS", new Gt(n, 2)),
            (this.motes = new Di(
              s,
              new ue({
                transparent: !0,
                depthWrite: !1,
                blending: js,
                uniforms: {
                  uT: {
                    value: 0,
                  },
                  uPx: {
                    value: 1e3,
                  },
                },
                vertexShader: `attribute vec2 aS; uniform float uT, uPx; varying float vA;
        void main(){ vec3 p = position; p.y = mod(p.y + uT * aS.y * 0.06, 2.1); p.x += sin(uT * aS.y + aS.x) * 0.1; p.z += cos(uT * aS.y * 0.7 + aS.x) * 0.1;
          vec4 m = modelViewMatrix * vec4(p, 1.0); vA = (0.45 + 0.55 * sin(uT * aS.y * 2.0 + aS.x)) * smoothstep(0.0, 0.3, p.y) * smoothstep(2.1, 1.7, p.y);
          gl_Position = projectionMatrix * m; gl_PointSize = 0.018 * uPx / -m.z; }`,
                fragmentShader:
                  "varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0, s = pow(max(0.0, 1.0 - d), 2.0); gl_FragColor = vec4(vec3(1.0, 0.8, 0.5) * s * vA * 0.6, s * vA); }",
              }),
            )),
            (this.motes.frustumCulled = !1),
            (this.motes.renderOrder = 1),
            this.scene.add(this.motes));
        }
        open() {
          let t = this.S,
            e = this.R;
          if (!this.saved) {
            this.saved = {
              dir: e.shadow.dir.clone(),
              light: Object.fromEntries(
                Object.keys(_x).map((n) => [n, Si[n].value.clone()]),
              ),
            };
            for (let n in _x) Si[n].value.copy(_x[n]);
            e.shadow.dir.copy(uB);
          }
          ((t.scene = this.scene), t.onFrame(this.tick));
        }
        close() {
          let t = this.S,
            e = this.R;
          (t.clearCast(), (t.scene = e.scene));
          for (let [n, s] of this.seated) {
            for (let r of n.gearOn || []) r.hold.visible = !0;
            (s.ears.forEach(([r, o]) => r.scale.setScalar(o)),
              n.U.uRimCol.value.copy(s.rim),
              (n.U.uHaloGain.value = s.gain));
          }
          if ((this.seated.clear(), !!this.saved)) {
            for (let n in _x) Si[n].value.copy(this.saved.light[n]);
            (e.shadow.dir.copy(this.saved.dir), (this.saved = null));
          }
        }
        seat(t) {
          if (this.seated.has(t)) return t;
          let e = ["earL", "earR"]
            .map((n) => t.rig.b[n]?.bone)
            .filter(Boolean)
            .map((n) => [n, n.scale.x]);
          this.seated.set(t, {
            ears: e,
            rim: t.U.uRimCol.value.clone(),
            gain: t.U.uHaloGain.value,
          });
          for (let n of t.gearOn || []) n.hold.visible = !1;
          return (
            e.forEach(([n]) => n.scale.setScalar(1)),
            t.U.uRimCol.value.lerp(hB, 0.75),
            (t.U.uHaloGain.value = 0.8),
            t
          );
        }
        look({ ring: t, bb: e, stars: n, babyShadow: s } = {}) {
          (t != null && (this.ringGoal = t),
            e != null && (this.bb.visible = e),
            n != null && (this.starGoal = n),
            s != null && (this.shadows[2].visible = s));
        }
        beat(t = 1) {
          this.pulse = Math.max(this.pulse, t);
        }
        clear(t) {
          ((this.near.position.y = -2.2 * t * t),
            (this.near.visible = this.room.visible = t < 1),
            (this.motes.visible = t < 0.5));
          for (let e of this.lamps) e.visible = t < 0.5;
          this.shadows[0].visible = this.shadows[1].visible = t === 0;
        }
        update(t) {
          let e = (this.t += t),
            n = t ? 1 - Math.exp(-t * 6) : 0,
            s = this.R.el.height / (2 * Math.tan((Wi.fov * eR) / 2));
          ((this.pulse = Math.max(0, this.pulse - t * 3.2)),
            (this.ringK =
              (this.ringK ?? 1) +
              ((this.ringGoal ?? 1) - (this.ringK ?? 1)) * n),
            (this.ring.material.uniforms.uK.value =
              this.ringK * (0.92 + 0.08 * Math.sin(e * 3)) + this.pulse * 1.3),
            this.ring.scale.setScalar(0.84 * (1 + this.pulse * 0.12)),
            (this.ring.scale.z = 1),
            (this.bbHalo.value =
              1 + 0.22 * Math.sin(e * 3) + this.pulse * 1.6));
          let r = this.stars.material.uniforms;
          ((r.uT.value = e),
            (r.uPx.value = s),
            (r.uK.value += ((this.starGoal ?? 0) - r.uK.value) * n),
            (this.stars.visible = r.uK.value > 0.01));
          let o = this.motes.material.uniforms;
          ((o.uT.value = e), (o.uPx.value = s));
          for (let a of this.lamps)
            a.material.uniforms.uK.value =
              a.base *
              (0.86 +
                0.1 * Math.sin(e * 7.3 + a.seed) +
                0.06 * Math.sin(e * 13.1 + a.seed * 2));
        }
      }));
  });
}
