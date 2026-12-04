// scenes/lighting — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  At,
  Be,
  Ji,
  P,
  Tn,
  Ue,
  Vt,
  Wt,
  Yt,
  Ze,
  Zt,
  _e,
  bi,
  fi,
  hn,
  sn,
  ue,
  yt,
} from "../vendor/three-runtime.js";
import { Rs, un } from "./postprocessing.js";
var Jh, tc, gp, rv, vp;
function ov(
  i,
  {
    count: t,
    size: e = [1, 1],
    wide: n = 1,
    tall: s = 1,
    seed: r = 7,
    tufts: o = null,
  },
) {
  o && (t = o.length * gp);
  let a = new Zt(),
    l = [
      -0.5, 0, 0, 0.5, 0, 0, -0.42, 0.35, 0, 0.42, 0.35, 0, -0.26, 0.7, 0, 0.26,
      0.7, 0, 0, 1, 0,
    ];
  (a.setAttribute("position", new Vt(l, 3)),
    a.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]));
  let c = new fi();
  ((c.index = a.index), c.setAttribute("position", a.attributes.position));
  let h = new Float32Array(t * 4),
    u = new Float32Array(t * 4),
    d = r * 9301 + 49297,
    f = () => ((d = (d * 16807) % 2147483647), (d & 268435455) / 268435455),
    p = [];
  for (let x = 0; x < Math.round(e[0] * e[1] * 9); x++)
    p.push([f() * e[0], f() * e[1], 0.7 + f() * 0.8, f() * 6.28]);
  if (o)
    for (let x = 0; x < gp; x++)
      o.forEach(([b, y, , w], S) => {
        let E = x * 2.39996 + S,
          _ = (0.1 + (0.9 * x) / gp) * w * 0.34,
          A = Math.cos(E),
          T = Math.sin(E),
          N = x * o.length + S;
        (h.set(
          [b + A * _, y + T * _, Math.atan2(A, T) + (f() - 0.5) * 0.5, f()],
          N * 4,
        ),
          u.set(
            [
              w * (1.05 - (0.5 * x) / gp) * (0.8 + f() * 0.4),
              w * 0.075 * (0.8 + f() * 0.5),
              0.45 + (0.6 * x) / gp + f() * 0.2,
              0.25 + f() * 0.75,
            ],
            N * 4,
          ));
      });
  else
    for (let x = 0; x < t; x++) {
      let b = f() * e[0],
        y = f() * e[1],
        w = p[0],
        S = 1e9;
      for (let _ = 0; _ < 24; _++) {
        let A = p[(f() * p.length) | 0],
          T = (A[0] - b) ** 2 + (A[1] - y) ** 2;
        T < S && ((S = T), (w = A));
      }
      let E = 0.25 + f() * 0.2;
      ((b += (w[0] - b) * E),
        (y += (w[1] - y) * E),
        h.set([b, y, (f() - 0.5) * 1.5 + w[3] * 0.08, f()], x * 4),
        u.set(
          [
            s * 0.05 * w[2] * (0.75 + f() * 0.75),
            n * 0.011 * (0.8 + f() * 0.6),
            (f() - 0.5) * 1.1 + 0.2,
            f(),
          ],
          x * 4,
        ));
    }
  (c.setAttribute("aRoot", new Ze(h, 4)),
    c.setAttribute("aShape", new Ze(u, 4)),
    (c.instanceCount = t));
  let m = {
      ...i.U,
      uTime: i.time,
      uWind: {
        value: new yt(0.8, 0.35),
      },
      uTip: {
        value: new P(1.16, 1.22, 0.92),
      },
      uC: {
        value: new yt(),
      },
      uSz: {
        value: new yt(e[0], e[1]),
      },
      uShow: {
        value: 1,
      },
      uTrim: i.trim,
    },
    g = new ue({
      uniforms: m,
      side: sn,
      defines: o
        ? {
            TUFTS: 1,
          }
        : {},
      vertexShader: `
      attribute vec4 aRoot, aShape;
      uniform float uTime, uShow; uniform vec2 uWind, uC, uSz; uniform vec3 uTip, uTrim;
      uniform sampler2D tGrass, tMask, tLM;
      varying vec3 vCol; varying vec3 vW; varying float vH;
      ${Jh}
      void main(){
        float h = position.y, s = position.x;
        #ifdef TUFTS
        vec2 r = aRoot.xy; float edge = 1.0;
        #else
        vec2 r = uC + mod(aRoot.xy - uC + uSz * 0.5, uSz) - uSz * 0.5;
        vec2 e = 1.0 - abs(r - uC) / (uSz * 0.5);
        float edge = smoothstep(0.0, 0.16, min(e.x, e.y));
        #endif
        vec3 w0 = vec3(r.x, 0.0, r.y);
        vec2 muv = mapUV(r);
        vec3 mk = textureLod(tMask, muv, 0.0).rgb;
        float bare = smoothstep(0.2, 0.46, max(mk.r, max(mk.g, mk.b)));
        vec3 rootCol = textureLod(tGrass, r / 3.6, 3.0).rgb;
        float tip = smoothstep(0.1, 1.0, h) * (0.55 + 0.75 * aShape.w);
        vCol = mix(rootCol, rootCol * uTip, tip) * max(lmDec(textureLod(tLM, muv, 0.0).rgb), vec3(0.4)); // the bake is black under a post or a trunk, which the close-up can dissolve
        float c = cos(aRoot.z), sn = sin(aRoot.z);
        vec3 T = vec3(c, 0.0, -sn), F = vec3(sn, 0.0, c);
        #ifdef TUFTS
        // a blade fanned towards the side would be seen edge-on, so it keeps some of its width towards the camera
        vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        T = normalize(mix(T, R * (dot(T, R) < 0.0 ? -1.0 : 1.0), 0.7));
        #endif
        float trim = mix(0.42, 1.0, smoothstep(uTrim.z * 0.5, uTrim.z, trimD(r, uTrim)));
        float near = smoothstep(0.35, 0.9, distance(cameraPosition.xz, r));
        float H = aShape.x * (1.0 - bare) * edge * uShow * trim * near;
        float W = aShape.y * step(0.001, H);
        vec3 p = w0 + T * (s * W) + vec3(0.0, H * h, 0.0);
        float g1 = sin(uTime * 1.6 + r.x * 3.1 + r.y * 2.3), g2 = sin(uTime * 2.7 + aRoot.w * 6.283);
        vec2 bend = F.xz * aShape.z + uWind * (0.34 + 0.3 * g1 + 0.08 * g2);
        p.xz += bend * H * h * h;
        vW = w0; vH = h;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
      fragmentShader: `
      varying vec3 vCol; varying vec3 vW; varying float vH;
      ${un}${tc}
      void main(){ gl_FragColor = vec4(invGrade(clamp(vCol, 0.0, 1.0)) * mix(shadowAt(vW), 1.0, vH * 0.35), 1.0); }`,
    }),
    v = new Wt(c, g);
  return (
    (v.frustumCulled = !1),
    (v.renderOrder = -4),
    (v.U = m),
    (v.tuftCount = o ? o.length : 0),
    v
  );
}
export { ov, Jh, tc, gp, rv, vp };
export function initialize() {
  vp = oe(() => {
    Ue();
    Rs();
    ((Jh = `
uniform float uG;
vec2 mapUV(vec2 p){ return (vec2(p.x, -p.y) + uG) / (2.0 * uG); }
vec3 lmDec(vec3 c){ return pow(c, vec3(2.2)) * 1.5; }
float trimD(vec2 p, vec3 t){ vec2 q = p - t.xy; q.y *= q.y > 0.0 ? 0.42 : 1.0; return length(q); }`),
      (tc = `
uniform sampler2D uShadow; uniform mat4 uShadowVP; uniform float uShadowK;
float shadowAt(vec3 w){
  vec4 s = uShadowVP * vec4(w, 1.0); vec2 u = s.xy * 0.5 + 0.5;
  vec2 e = smoothstep(vec2(0.0), vec2(0.06), u) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - u);
  return 1.0 - texture2D(uShadow, u).r * e.x * e.y * uShadowK;
}`),
      (gp = 11));
    rv = class {
      constructor(
        t,
        { size: e = 256, span: n = 3.2, dir: s = new P(0.1, 1, -0.05) } = {},
      ) {
        this.r = t;
        let r = {
          depthBuffer: !0,
          minFilter: _e,
          magFilter: _e,
        };
        ((this.a = new hn(e, e, r)),
          (this.b = new hn(e, e, {
            ...r,
            depthBuffer: !1,
          })),
          (this.c = new hn(e, e, {
            ...r,
            depthBuffer: !1,
          })),
          (this.texture = this.c.texture),
          (this.vp = new Yt()),
          (this.cam = new Ji(-n / 2, n / 2, n / 2, -n / 2, 0.1, 60)),
          this.cam.layers.set(1),
          (this.dir = s.clone().normalize()),
          (this.black = new Tn({
            color: 16777215,
          })));
        let o = `varying vec2 vUv; uniform sampler2D t; uniform vec2 d;
      void main(){ vec4 c = texture2D(t, vUv) * 0.2270270270;
        c += (texture2D(t, vUv + d * 1.3846153846) + texture2D(t, vUv - d * 1.3846153846)) * 0.3162162162;
        c += (texture2D(t, vUv + d * 3.2307692308) + texture2D(t, vUv - d * 3.2307692308)) * 0.0702702703;
        gl_FragColor = c; }`;
        ((this.blur = new ue({
          depthTest: !1,
          depthWrite: !1,
          uniforms: {
            t: {
              value: null,
            },
            d: {
              value: new yt(),
            },
          },
          vertexShader:
            "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
          fragmentShader: o,
        })),
          (this.q = new Wt(new Be(2, 2), this.blur)),
          (this.q.frustumCulled = !1),
          (this.qs = new bi()),
          this.qs.add(this.q),
          (this.qc = new Ji(-1, 1, 1, -1, 0, 1)),
          (this.px = 1 / e),
          (this.soft = 1.6));
      }
      setSpan(t) {
        let e = this.cam;
        ((e.left = e.bottom = -t / 2),
          (e.right = e.top = t / 2),
          e.updateProjectionMatrix());
      }
      render(t, e) {
        let { r: n, cam: s } = this;
        (s.position.copy(e).addScaledVector(this.dir, 24),
          s.lookAt(e),
          s.updateMatrixWorld(!0),
          this.vp.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse));
        let r = n.getRenderTarget(),
          o = t.overrideMaterial,
          a = t.background,
          l = n.getClearColor(new At()),
          c = n.getClearAlpha(),
          h = n.shadowMap.autoUpdate;
        ((n.shadowMap.autoUpdate = !1),
          (t.overrideMaterial = this.black),
          (t.background = null),
          n.setClearColor(0, 1),
          n.setRenderTarget(this.a),
          n.clear(),
          n.render(t, s),
          (t.overrideMaterial = o),
          (t.background = a),
          (n.shadowMap.autoUpdate = h),
          (this.blur.uniforms.t.value = this.a.texture),
          this.blur.uniforms.d.value.set(this.px * this.soft, 0),
          n.setRenderTarget(this.b),
          n.render(this.qs, this.qc),
          (this.blur.uniforms.t.value = this.b.texture),
          this.blur.uniforms.d.value.set(0, this.px * this.soft),
          n.setRenderTarget(this.c),
          n.render(this.qs, this.qc),
          n.setRenderTarget(r),
          n.setClearColor(l, c));
      }
    };
  });
}
