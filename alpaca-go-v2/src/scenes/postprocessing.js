// scenes/postprocessing — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  At,
  Be,
  Ie,
  Ji,
  Qi,
  Ue,
  Vn,
  Wt,
  _e,
  bi,
  hn,
  ue,
  yr,
  yt,
} from "../vendor/three-runtime.js";
var pN, Po, un, J2, Q2, PostProcessor, Rs;
function sp(i, t) {
  return new ue({
    vertexShader: pN,
    fragmentShader: i,
    uniforms: t,
    depthTest: !1,
    depthWrite: !1,
  });
}
export { sp, pN, Po, un, J2, Q2, PostProcessor, Rs };
export function initialize() {
  Rs = oe(() => {
    Ue();
    ((pN =
      "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }"),
      (Po = {
        exposure: 0.86,
        saturation: 1.15,
        contrast: 1.04,
        warm: 0.02,
        vignette: 0.22,
        bloom: 0.22,
        lift: 0,
      }),
      (un = `
vec3 sLin(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 invGrade(vec3 c){
  c = (c - 0.5) / ${Po.contrast.toFixed(3)} + 0.5;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = clamp(mix(vec3(l), c, ${(1 / Po.saturation).toFixed(4)}), 0.0, 0.985);
  const float a = 2.51, b = 0.03, cc = 2.43, d = 0.59, e = 0.14;
  vec3 B = b - d * c, A = a - cc * c;
  vec3 x = (-B + sqrt(B * B + 4.0 * A * e * c)) / (2.0 * A);
  return x / 0.95 / vec3(1.0 + ${Po.warm.toFixed(3)}, 1.0, 1.0 - ${Po.warm.toFixed(3)}) / ${Po.exposure.toFixed(3)};
}`),
      (J2 = `
uniform float uNear, uFar;
float viewDist(float d){ return (uNear * uFar) / ((uFar - uNear) * d - uFar) * -1.0; }
`));
    ((Q2 = `
  uniform vec4 uClear; uniform float uClearOn, uClearEdge;
  float clearRamp(vec2 uv){
    vec2 t = max(max((uClear.xy - uv) / uClear.xy, (uv - uClear.zw) / (1.0 - uClear.zw)), 0.0);
    return smoothstep(0.0, 1.0, min(length(t), 1.0));
  }
  float clearCoc(vec2 uv, float c){
    if (uClearOn <= 0.0) return c;
    return mix(c, (c < 0.0 ? -1.0 : 1.0) * max(abs(c), uClearEdge) * clearRamp(uv), uClearOn);
  }`),
      (PostProcessor = class {
        constructor(t, { lite: e = !1 } = {}) {
          ((this.r = t),
            (this.lite = e),
            (this.scene = new bi()),
            (this.cam = new Ji(-1, 1, 1, -1, 0, 1)),
            (this.mesh = new Wt(new Be(2, 2), null)),
            (this.mesh.frustumCulled = !1),
            this.scene.add(this.mesh),
            (this.focus = {
              dist: 3,
              nearRange: 1.2,
              farRange: 4,
              maxBlur: 9,
              farMax: 1,
              nearMax: 1,
            }),
            (this.grade = {
              ...Po,
            }),
            (this.enabled = {
              dof: !e,
              bloom: !e,
            }),
            (this.w = this.h = 0));
          let n = {
            type: Qi,
            depthBuffer: !1,
          };
          ((this.rt = new hn(4, 4, {
            type: Qi,
            samples: e ? 0 : 4,
          })),
            e ||
              ((this.rt.depthTexture = new yr(4, 4)),
              (this.rt.depthTexture.type = Vn)),
            (this.half = new hn(4, 4, {
              ...n,
              minFilter: _e,
              magFilter: _e,
            })),
            (this.dof = new hn(4, 4, {
              ...n,
              minFilter: _e,
              magFilter: _e,
            })),
            (this.bl = [0, 1, 2].map(() => [new hn(4, 4, n), new hn(4, 4, n)])),
            (this.mCoc = sp(
              `
      varying vec2 vUv; uniform sampler2D tColor, tDepth; uniform vec2 uTexel; uniform float uFocus, uBand, uNearR, uFarR, uMax, uNearMax, uFarMax;
      ${J2}${Q2}
      float coc(vec2 uv){ float z = viewDist(texture2D(tDepth, uv).r);
        float dz = z - uFocus; dz = sign(dz) * max(abs(dz) - uBand, 0.0);
        float c = dz > 0.0 ? min(dz / uFarR, uFarMax) : max(dz / uNearR, -uNearMax);
        return clearCoc(uv, clamp(c, -1.0, 1.0)) * uMax; }
      void main(){
        vec2 o = uTexel * 0.5;
        float c0 = coc(vUv + vec2(-o.x, -o.y)), c1 = coc(vUv + vec2(o.x, -o.y)), c2 = coc(vUv + vec2(-o.x, o.y)), c3 = coc(vUv + vec2(o.x, o.y));
        float c = c0; if (abs(c1) > abs(c)) c = c1; if (abs(c2) > abs(c)) c = c2; if (abs(c3) > abs(c)) c = c3;
        vec3 col = texture2D(tColor, vUv).rgb;
        gl_FragColor = vec4(col, c);
      }`,
              {
                tColor: {
                  value: null,
                },
                tDepth: {
                  value: null,
                },
                uTexel: {
                  value: new yt(),
                },
                uClear: {
                  value: new Ie(0, 0, 1, 1),
                },
                uClearOn: {
                  value: 0,
                },
                uClearEdge: {
                  value: 0,
                },
                uFocus: {
                  value: 3,
                },
                uBand: {
                  value: 0,
                },
                uNearR: {
                  value: 1,
                },
                uFarR: {
                  value: 4,
                },
                uMax: {
                  value: 8,
                },
                uNear: {
                  value: 0.1,
                },
                uFar: {
                  value: 100,
                },
                uNearMax: {
                  value: 1,
                },
                uFarMax: {
                  value: 1,
                },
              },
            )),
            (this.mGather = sp(
              `
      varying vec2 vUv; uniform sampler2D tHalf; uniform vec2 uTexel; uniform float uMax;
      const int N = 40; const float GA = 2.39996323;
      void main(){
        vec4 c = texture2D(tHalf, vUv);
        float cs = abs(c.a);
        vec3 acc = c.rgb; float wsum = 1.0; float near = max(-c.a, 0.0);
        for (int i = 0; i < N; i++) {
          float fi = float(i) + 0.5;
          float r = sqrt(fi / float(N)) * uMax;
          float a = fi * GA;
          vec4 s = texture2D(tHalf, vUv + vec2(cos(a), sin(a)) * r * uTexel);
          float ss = abs(s.a);
          if (s.a > c.a) ss = min(ss, cs * 2.0);   // sample behind us: do not let it spill over
          float w = smoothstep(r - 1.0, r + 1.0, ss);
          acc += s.rgb * w; wsum += w;
          near = max(near, max(-s.a, 0.0) * smoothstep(r - 1.0, r + 1.0, -s.a));
        }
        gl_FragColor = vec4(acc / wsum, max(cs, near));
      }`,
              {
                tHalf: {
                  value: null,
                },
                uTexel: {
                  value: new yt(),
                },
                uMax: {
                  value: 8,
                },
              },
            )),
            (this.mBright = sp(
              `
      varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr;
      void main(){
        vec3 c = vec3(0.0);
        c += texture2D(tSrc, vUv + uTexel * vec2(-1, -1)).rgb; c += texture2D(tSrc, vUv + uTexel * vec2(1, -1)).rgb;
        c += texture2D(tSrc, vUv + uTexel * vec2(-1, 1)).rgb; c += texture2D(tSrc, vUv + uTexel * vec2(1, 1)).rgb;
        c *= 0.25;
        float l = max(c.r, max(c.g, c.b));
        float k = max(l - uThr, 0.0); k = k * k / (k + 0.5);
        gl_FragColor = vec4(c * (k / max(l, 1e-4)), 1.0);
      }`,
              {
                tSrc: {
                  value: null,
                },
                uTexel: {
                  value: new yt(),
                },
                uThr: {
                  value: 0.9,
                },
              },
            )),
            (this.mBlur = sp(
              `
      varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uDir;
      void main(){
        vec3 c = texture2D(tSrc, vUv).rgb * 0.227027;
        c += (texture2D(tSrc, vUv + uDir * 1.3846153846).rgb + texture2D(tSrc, vUv - uDir * 1.3846153846).rgb) * 0.3162162162;
        c += (texture2D(tSrc, vUv + uDir * 3.2307692308).rgb + texture2D(tSrc, vUv - uDir * 3.2307692308).rgb) * 0.0702702703;
        gl_FragColor = vec4(c, 1.0);
      }`,
              {
                tSrc: {
                  value: null,
                },
                uDir: {
                  value: new yt(),
                },
              },
            )),
            (this.mFinal = sp(
              `
      varying vec2 vUv; uniform sampler2D tColor, tDepth, tDof, tB0, tB1, tB2;
      uniform float uFocus, uBand, uNearR, uFarR, uMax, uNearMax, uFarMax, uDofOn, uBloom, uExposure, uSat, uCon, uWarm, uVig, uTime, uLift;
      uniform vec2 uRes; uniform vec3 uFlash; uniform float uFlashA;
      ${J2}${Q2}
      vec3 aces(vec3 x){ const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14; return clamp((x*(a*x+b))/(x*(c*x+d)+e), 0.0, 1.0); }
      vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec3 col = texture2D(tColor, vUv).rgb;
        if (uDofOn > 0.5) {
          float z = viewDist(texture2D(tDepth, vUv).r);
          float dz = z - uFocus; dz = sign(dz) * max(abs(dz) - uBand, 0.0);
        float c = dz > 0.0 ? min(dz / uFarR, uFarMax) : max(dz / uNearR, -uNearMax);
          c = abs(clearCoc(vUv, clamp(c, -1.0, 1.0))) * uMax;
          vec4 d = texture2D(tDof, vUv);
          float k = smoothstep(0.35, 1.6, max(c, d.a));
          col = mix(col, d.rgb, k);
        }
        col += (texture2D(tB0, vUv).rgb * 0.5 + texture2D(tB1, vUv).rgb * 0.8 + texture2D(tB2, vUv).rgb) * uBloom;
        col *= uExposure;
        col = mix(col, uFlash, uFlashA);
        col.rgb *= vec3(1.0 + uWarm, 1.0, 1.0 - uWarm);
        col = aces(col * 0.95 + uLift);
        float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(vec3(l), col, uSat);
        col = (col - 0.5) * uCon + 0.5;
        vec2 q = vUv - 0.5; q.x *= uRes.x / uRes.y;
        col *= 1.0 - uVig * smoothstep(0.35, 0.95, length(q) * 1.15);
        col = toSRGB(clamp(col, 0.0, 1.0));
        col += (hash(vUv * uRes + uTime) - 0.5) / 255.0;
        gl_FragColor = vec4(col, 1.0);
      }`,
              {
                tColor: {
                  value: null,
                },
                tDepth: {
                  value: null,
                },
                tDof: {
                  value: null,
                },
                tB0: {
                  value: null,
                },
                tB1: {
                  value: null,
                },
                tB2: {
                  value: null,
                },
                uClear: {
                  value: new Ie(0, 0, 1, 1),
                },
                uClearOn: {
                  value: 0,
                },
                uClearEdge: {
                  value: 0,
                },
                uFocus: {
                  value: 3,
                },
                uBand: {
                  value: 0,
                },
                uNearR: {
                  value: 1,
                },
                uFarR: {
                  value: 4,
                },
                uMax: {
                  value: 8,
                },
                uNearMax: {
                  value: 1,
                },
                uFarMax: {
                  value: 1,
                },
                uDofOn: {
                  value: 1,
                },
                uBloom: {
                  value: 0.2,
                },
                uExposure: {
                  value: 1,
                },
                uSat: {
                  value: 1.1,
                },
                uCon: {
                  value: 1.04,
                },
                uWarm: {
                  value: 0.02,
                },
                uVig: {
                  value: 0.2,
                },
                uTime: {
                  value: 0,
                },
                uRes: {
                  value: new yt(),
                },
                uNear: {
                  value: 0.1,
                },
                uFar: {
                  value: 100,
                },
                uFlash: {
                  value: new At(1, 1, 1),
                },
                uFlashA: {
                  value: 0,
                },
                uLift: {
                  value: 0,
                },
              },
            )),
            (this.flash = {
              color: new At(1, 1, 1),
              a: 0,
            }));
        }
        setSize(t, e) {
          if (t === this.w && e === this.h) return;
          ((this.w = t), (this.h = e), this.rt.setSize(t, e));
          let n = Math.max(1, t >> 1),
            s = Math.max(1, e >> 1);
          (this.half.setSize(n, s),
            this.dof.setSize(n, s),
            this.bl.forEach((r, o) => {
              let a = 4 << o;
              (r[0].setSize(
                Math.max(1, Math.round(t / a)),
                Math.max(1, Math.round(e / a)),
              ),
                r[1].setSize(
                  Math.max(1, Math.round(t / a)),
                  Math.max(1, Math.round(e / a)),
                ));
            }));
        }
        pass(t, e) {
          ((this.mesh.material = t),
            this.r.setRenderTarget(e),
            this.r.render(this.scene, this.cam));
        }
        render(t, e, n = 0) {
          let s = this.r,
            r = this.focus,
            o = t.userData.grade ? { ...this.grade, ...t.userData.grade } : this.grade,
            a = this.half.width,
            l = this.half.height;
          (s.setRenderTarget(this.rt), s.render(t, e));
          let c = this.h / 844,
            h = r.maxBlur * c,
            u = this.enabled.dof && r.maxBlur > 0 && !!this.rt.depthTexture,
            d = this.enabled.bloom && o.bloom > 0,
            f = t.userData.clear;
          for (let g of [this.mCoc, this.mFinal])
            ((g.uniforms.uFocus.value = r.dist),
              (g.uniforms.uBand.value = r.band || 0),
              (g.uniforms.uNearR.value = r.nearRange),
              (g.uniforms.uFarR.value = r.farRange),
              (g.uniforms.uMax.value = h),
              (g.uniforms.uNear.value = e.near),
              (g.uniforms.uFar.value = e.far),
              (g.uniforms.uNearMax.value = r.nearMax),
              (g.uniforms.uFarMax.value = r.farMax),
              (g.uniforms.uClearOn.value = f?.on ?? 0),
              f &&
                (g.uniforms.uClear.value.fromArray(f.box),
                (g.uniforms.uClearEdge.value = f.edge)));
          ((this.mCoc.uniforms.tColor.value = this.rt.texture),
            (this.mCoc.uniforms.tDepth.value = this.rt.depthTexture),
            this.mCoc.uniforms.uTexel.value.set(1 / this.w, 1 / this.h),
            (u || d) && this.pass(this.mCoc, this.half),
            u &&
              ((this.mGather.uniforms.tHalf.value = this.half.texture),
              this.mGather.uniforms.uTexel.value.set(1 / a, 1 / l),
              (this.mGather.uniforms.uMax.value = h),
              this.pass(this.mGather, this.dof)));
          let p = u ? this.dof.texture : this.half.texture;
          if (d)
            for (let g = 0; g < 3; g++) {
              let [v, x] = this.bl[g];
              ((this.mBright.uniforms.tSrc.value = p),
                this.mBright.uniforms.uTexel.value
                  .set(1 / v.width, 1 / v.height)
                  .multiplyScalar(0.5),
                (this.mBright.uniforms.uThr.value = g === 0 ? 0.85 : 0),
                this.pass(this.mBright, v),
                (this.mBlur.uniforms.tSrc.value = v.texture),
                this.mBlur.uniforms.uDir.value.set(1 / v.width, 0),
                this.pass(this.mBlur, x),
                (this.mBlur.uniforms.tSrc.value = x.texture),
                this.mBlur.uniforms.uDir.value.set(0, 1 / v.height),
                this.pass(this.mBlur, v),
                (p = v.texture));
            }
          let m = this.mFinal.uniforms;
          ((m.tColor.value = this.rt.texture),
            (m.tDepth.value = this.rt.depthTexture),
            (m.tDof.value = this.dof.texture),
            (m.tB0.value = this.bl[0][0].texture),
            (m.tB1.value = this.bl[1][0].texture),
            (m.tB2.value = this.bl[2][0].texture),
            (m.uDofOn.value = u ? 1 : 0),
            (m.uBloom.value = this.enabled.bloom ? o.bloom : 0),
            (m.uExposure.value = o.exposure),
            (m.uSat.value = o.saturation),
            (m.uCon.value = o.contrast),
            (m.uWarm.value = o.warm),
            (m.uVig.value = o.vignette),
            (m.uLift.value = o.lift),
            (m.uTime.value = n % 100),
            m.uRes.value.set(this.w, this.h),
            m.uFlash.value.copy(this.flash.color),
            (m.uFlashA.value = this.flash.a),
            this.pass(this.mFinal, null));
        }
      }));
  });
}
