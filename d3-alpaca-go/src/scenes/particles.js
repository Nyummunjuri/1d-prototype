// scenes/particles — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  At,
  Be,
  Di,
  Ge,
  Gt,
  Ni,
  P,
  Ue,
  Wt,
  Zt,
  _e,
  as,
  bi,
  js,
  qe,
  sn,
  ue,
} from "../vendor/three-runtime.js";
import { Rs, un } from "./postprocessing.js";
import { Si, initAlpacaModels } from "./alpaca/model.js";
import { fc, rr } from "../platform/image-loading.js";
import { Gv, Vv } from "./feature-stage.js";
var lM, hM, uM, GU, lr, cM, VU, lx, cA;
function WU() {
  let i = new qe(
      (2 * Math.atan(GU * Math.tan((lr.fov * lM) / 2))) / lM,
      hM / uM,
      0.1,
      50,
    ),
    t = lr.pitch * lM;
  return (
    i.position.set(lr.x, lr.y + Math.sin(t) * lr.d, lr.z + Math.cos(t) * lr.d),
    i.lookAt(lr.x, lr.y, lr.z),
    i.updateProjectionMatrix(),
    i.updateMatrixWorld(!0),
    i
  );
}
export { WU, lM, hM, uM, GU, lr, cM, VU, lx, cA };
export function initialize() {
  cA = oe(() => {
    Ue();
    Rs();
    initAlpacaModels();
    fc();
    Vv();
    ((lM = Math.PI / 180),
      (hM = 1847),
      (uM = 851),
      (GU = 1.03),
      (lr = {
        x: 0.68,
        y: 0.6,
        z: 0,
        d: 3,
        pitch: 4,
        yaw: 0,
        fov: 27,
        near: 0.3,
        dof: {
          maxBlur: 0,
        },
      }),
      (cM = {
        uSunDir: new P(0.55, 0.72, 0.5).normalize(),
        uSunCol: new At(1, 0.88, 0.72),
        uSky: new At(1.06, 0.99, 0.99),
        uGround: new At(0.76, 0.56, 0.42),
      }),
      (VU = 0.05));
    lx = class {
      constructor(t, e) {
        this.post = e;
        let n = (this.scene = new bi()),
          s = WU(),
          r = s.position;
        ((this.saved = null), (this.t = 0));
        let o = (k, B, H = new P()) =>
            H.set((k / hM) * 2 - 1, 1 - (B / uM) * 2, 0.5)
              .unproject(s)
              .sub(r)
              .normalize(),
          a = (k, B) => {
            let H = o(k, B);
            return r.clone().addScaledVector(H, -r.y / H.y);
          },
          l = a(330, 682),
          c = a(1400, 682),
          h = (k, B) =>
            new Ni().setFromNormalAndCoplanarPoint(
              new P(B, 0, 0.62).normalize(),
              k,
            ),
          u = [
            new Ni(new P(0, 1, 0), 0),
            new Ni(new P(0, 0, 1), -l.z),
            h(l, 1),
            h(c, -1),
          ],
          d = (k, B) => {
            let H = 30;
            for (let q of u) {
              let z = q.normal.dot(k);
              if (z >= 0) continue;
              let G = -(q.normal.dot(r) + q.constant) / z;
              G > 0 && G < H && (H = G);
            }
            return B.copy(r).addScaledVector(k, H);
          },
          f = 110,
          p = 54,
          m = 0.07,
          g = new Be(1, 1, f, p),
          v = g.attributes.position,
          x = g.attributes.uv,
          b = new P(),
          y = new P();
        for (let k = 0; k < v.count; k++) {
          let B = -m + x.getX(k) * (1 + 2 * m),
            H = -m + (1 - x.getY(k)) * (1 + 2 * m);
          (d(o(B * hM, H * uM, b), y),
            v.setXYZ(k, y.x, y.y, y.z),
            x.setXY(k, B, 1 - H));
        }
        g.computeBoundingSphere();
        let w = new Ge();
        ((w.colorSpace = t.colorSpace),
          (w.flipY = !0),
          (w.wrapS = w.wrapT = as),
          (w.minFilter = _e),
          (w.generateMipmaps = !1));
        let S = new Wt(
          g,
          new ue({
            uniforms: {
              t: {
                value: w,
              },
            },
            side: sn,
            vertexShader:
              "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            fragmentShader: `varying vec2 vU; uniform sampler2D t; ${un} void main(){ gl_FragColor = vec4(invGrade(texture2D(t, vU).rgb), 1.0); }`,
          }),
        );
        ((S.frustumCulled = !1),
          n.add(S),
          (n.background = new At(8348752)),
          (S.visible = !1),
          rr("./img/feature/shed-room.webp").then((k) => {
            k && ((w.image = k), (w.needsUpdate = !0), (S.visible = !0));
          }),
          (this.shadow = Gv(n, 1)),
          this.shadow.position.set(0.02, 0.012, -0.03),
          this.shadow.scale.set(0.74, 0.5, 1));
        let E = u[1],
          _ = (k, B) => {
            let H = o(k, B),
              q = -(E.normal.dot(r) + E.constant) / E.normal.dot(H);
            return r.clone().addScaledVector(H, q * 0.96);
          };
        this.glow = {
          value: 1,
        };
        let A = new Wt(
          new Be(1.1, 1.1),
          new ue({
            uniforms: {
              k: this.glow,
            },
            transparent: !0,
            depthWrite: !1,
            depthTest: !1,
            blending: js,
            vertexShader:
              "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            fragmentShader:
              "varying vec2 vU; uniform float k; void main(){ float d = length(vU - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.68, 0.32) * pow(max(1.0 - d, 0.0), 2.4) * 0.16 * k, 1.0); }",
          }),
        );
        (A.position.copy(_(1122, 92)), (A.renderOrder = -1), n.add(A));
        let T = 46,
          N = new Float32Array(T * 3),
          C = new Float32Array(T);
        for (let k = 0; k < T; k++)
          (N.set(
            [
              -0.6 + Math.random() * 3.1,
              0.25 + Math.random() * 1.5,
              -0.6 + Math.random() * 1.1,
            ],
            k * 3,
          ),
            (C[k] = Math.random()));
        let I = new Zt();
        (I.setAttribute("position", new Gt(N, 3)),
          I.setAttribute("aS", new Gt(C, 1)),
          (this.time = {
            value: 0,
          }),
          (this.px = {
            value: 1,
          }));
        let L = new Di(
          I,
          new ue({
            uniforms: {
              uT: this.time,
              uPx: this.px,
            },
            transparent: !0,
            depthWrite: !1,
            blending: js,
            vertexShader: `attribute float aS; uniform float uT, uPx; varying float vA;
        void main(){ float p = fract(uT * (0.018 + aS * 0.02) + aS); vec3 q = position; q.y += p * 0.7 - 0.35; q.x += sin(uT * 0.27 + aS * 40.0) * 0.09; q.z += cos(uT * 0.21 + aS * 23.0) * 0.06;
          vA = sin(p * 3.14159) * (0.55 + 0.45 * sin(uT * (0.7 + aS) + aS * 50.0));
          vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = (2.0 + aS * 4.5) * uPx * 3.0 / -mv.z; }`,
            fragmentShader:
              "varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.82, 0.55) * smoothstep(1.0, 0.1, d) * 0.5 * max(vA, 0.0), 1.0); }",
          }),
        );
        ((L.frustumCulled = !1), n.add(L));
      }
      enter(t) {
        if (((this.px.value = t / 852), !this.saved)) {
          ((this.saved = {
            bloom: this.post.grade.bloom,
          }),
            (this.post.grade.bloom = VU));
          for (let e in cM)
            ((this.saved[e] = Si[e].value.clone()), Si[e].value.copy(cM[e]));
        }
      }
      leave() {
        if (this.saved) {
          for (let t in cM) Si[t].value.copy(this.saved[t]);
          ((this.post.grade.bloom = this.saved.bloom), (this.saved = null));
        }
      }
      update(t) {
        let e = (this.t += t);
        ((this.time.value = e),
          (this.glow.value =
            1 +
            Math.sin(e * 2.3) * 0.1 +
            Math.sin(e * 5.7 + 1) * 0.06 +
            Math.sin(e * 13.1) * 0.03));
      }
    };
  });
}
