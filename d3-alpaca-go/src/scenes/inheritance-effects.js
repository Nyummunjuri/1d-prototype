// scenes/inheritance-effects — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  At,
  Be,
  De,
  Di,
  Gt,
  La,
  P,
  Pa,
  Ue,
  Wn,
  Wt,
  Zt,
  js,
  ue,
  yt,
  zl,
} from "../vendor/three-runtime.js";
import { Rs, un } from "./postprocessing.js";
var rR, oR, FM, dB, fB, pB, mB, gB, vB, xB, yB, IM, kM, cr, NM, uo, aR, wx, lR;
export {
  rR,
  oR,
  FM,
  dB,
  fB,
  pB,
  mB,
  gB,
  vB,
  xB,
  yB,
  IM,
  kM,
  cr,
  NM,
  uo,
  aR,
  wx,
  lR,
};
export function initialize() {
  lR = oe(() => {
    Ue();
    Rs();
    ((rR = new Be(2, 2)),
      (oR =
        "varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }"),
      (FM =
        "uniform vec2 uC; uniform float uAspect, uPx; vec4 place(vec2 q){ return vec4(q.x / uAspect + uC.x, q.y + uC.y, 0.0, 1.0); }"),
      (dB = `varying vec2 vP; uniform vec2 uC; uniform float uAspect, uOpen, uWind, uSpin, uFlow, uRays, uGlow, uGlowR, uShock, uShockK; uniform vec3 uA, uB, uCore; ${un}
  float hash(float n){ return fract(sin(n * 91.17) * 43758.5453); }
  void main(){
    vec2 p = (vP - uC) * vec2(uAspect, 1.0);
    float r = length(p), a = atan(p.y, p.x);
    float v = sin(uRays * (a + uWind * 1.15 * log(r + 0.05)) + uSpin), e = max(0.1, fwidth(v) * 1.2), w = smoothstep(-e, e, v);
    vec3 col = mix(uA, uB, w);
    // a second, finer set turning the other way, so the field never reads as a flat pinwheel
    float v2 = sin((uRays * 2.0 + 1.0) * (a - uWind * 0.8 * log(r + 0.05)) - uSpin * 0.62);
    col *= 0.9 + 0.2 * smoothstep(-0.4, 0.4, v2);
    // it deepens towards the edges by a power, not a multiply: yellow darkened by a multiply is mustard, by a power it is amber
    float deep = smoothstep(0.15, 2.0, r);
    col = pow(col, vec3(1.0 + 1.1 * deep)) * mix(1.08, 0.88, deep);
    // streaks running down the spiral
    float q = (a + uWind * 1.15 * log(r + 0.05)) / 6.28318 * 72.0 + uSpin * 1.9, id = floor(q), h = hash(mod(id, 72.0));
    float along = fract(log(r + 0.08) * 0.9 + uFlow * (0.7 + h) + h * 11.0);
    float streak = step(0.6, h) * smoothstep(0.34, 0.1, abs(fract(q) - 0.5)) * smoothstep(0.0, 0.05, along) * smoothstep(0.3, 0.06, along) * smoothstep(0.1, 0.5, r);
    col = invGrade(col) + mix(uB, vec3(1.0), 0.6) * streak * 0.5 * uWind;
    col += uCore * uGlow * exp(-r * r / (uGlowR * uGlowR));
    float s = (r - uShock) / (0.025 + uShock * 0.05);
    col += mix(uCore, vec3(1.0), 0.25) * 1.5 * uShockK * exp(-s * s);
    float edge = smoothstep(0.16, 0.0, abs(r - uOpen)) * step(uOpen, 3.2);
    col += uCore * edge * 1.6;
    gl_FragColor = vec4(col, smoothstep(uOpen + 0.02, uOpen - 0.12, r));
  }`),
      (fB = `varying vec2 vP; uniform vec2 uC; uniform float uAspect, uK, uDot; uniform vec3 uTint;
  void main(){
    vec2 p = (vP - uC) * vec2(uAspect, 1.0);
    float d = abs(p.x), e = abs(p.y), g = exp(-(d + e) * 26.0 / (0.25 + uDot)) + 0.55 * exp(-e * 90.0) * exp(-d * 2.6 / (0.2 + uDot)) + 0.55 * exp(-d * 90.0) * exp(-e * 2.6 / (0.2 + uDot));
    float a = clamp(uK + g * uDot, 0.0, 1.0);
    gl_FragColor = vec4(mix(uTint, vec3(1.0), 0.3) * 6.0, a); // well past white, so the grade's vignette cannot grey the corners
  }`),
      (pB = `attribute vec4 aS; uniform float uT, uK; uniform vec3 uA, uB; varying vec3 vC; varying float vA, vTurn; ${FM}
  vec2 at(float p){ float r = aS.x * pow(1.0 - p, 1.3), a = aS.y + p * p * 5.2; return vec2(cos(a), sin(a)) * r; }
  void main(){
    float p = fract(aS.z + uT * aS.w);
    vec2 q = at(p), d = at(p + 0.015) - q;
    vTurn = atan(d.y, d.x);
    vC = mix(uA, uB, step(0.5, fract(aS.z * 7.0)));
    vA = uK * smoothstep(0.0, 0.14, p) * smoothstep(1.0, 0.84, p);
    gl_Position = place(q);
    gl_PointSize = uPx * (0.05 + 0.11 * aS.w * (1.0 - p * 0.5));
  }`),
      (mB = `varying vec3 vC; varying float vA, vTurn;
  void main(){
    vec2 q = gl_PointCoord - 0.5; q.y = -q.y;
    float c = cos(vTurn), s = sin(vTurn), x = c * q.x + s * q.y, y = c * q.y - s * q.x;
    float a = pow(max(0.0, 1.0 - length(vec2(x, y * 7.0)) * 2.0), 1.5);
    gl_FragColor = vec4(vC * a * vA * 2.4, 1.0);
  }`),
      (gB = `attribute vec4 aS; uniform float uT; varying float vA; ${FM}
  void main(){
    float t = max(uT, 0.0), d = aS.y * (1.0 - exp(-t * 3.6)) / 3.6, life = clamp(1.0 - t / aS.w, 0.0, 1.0);
    vec2 q = vec2(cos(aS.x), sin(aS.x)) * (0.04 + d); q.y -= 0.2 * t * t;
    vA = uT < 0.0 ? 0.0 : pow(life, 0.7);
    gl_Position = place(q);
    gl_PointSize = uPx * aS.z * (0.45 + 0.55 * life);
  }`),
      (vB = `varying float vA; uniform vec3 uTint;
  void main(){
    vec2 p = abs(gl_PointCoord - 0.5) * 2.0;
    float s = smoothstep(0.0, 0.42, 1.0 - sqrt(p.x) - sqrt(p.y));
    gl_FragColor = vec4(mix(uTint, vec3(1.0), s * 0.6) * s * vA * 2.8, 1.0);
  }`),
      (xB = `attribute vec4 aS; attribute vec3 aC; uniform float uT; varying vec3 vC; varying float vA, vTurn, vFlip; ${FM}
  void main(){
    float t = max(uT, 0.0), d = aS.y * (1.0 - exp(-t * 3.0)) / 3.0;
    vec2 q = vec2(cos(aS.x), sin(aS.x)) * (0.06 + d);
    q.y -= 0.17 * t * t; q.x += sin(t * 2.4 + aS.w * 9.0) * 0.05 * t;
    vC = aC; vTurn = aS.w * 6.3 + t * (2.0 + aS.w * 3.0); vFlip = cos(t * (5.0 + aS.w * 6.0) + aS.w * 20.0);
    vA = uT < 0.0 ? 0.0 : smoothstep(3.4, 2.5, t);
    gl_Position = place(q);
    gl_PointSize = uPx * aS.z;
  }`),
      (yB = `varying vec3 vC; varying float vA, vTurn, vFlip; ${un}
  void main(){
    vec2 q = gl_PointCoord - 0.5;
    float c = cos(vTurn), s = sin(vTurn), x = c * q.x + s * q.y, y = c * q.y - s * q.x, h = 0.05 + 0.3 * abs(vFlip);
    if (abs(x) > 0.24 || abs(y) > h || vA <= 0.0) discard;
    gl_FragColor = vec4(invGrade(vC * (0.78 + 0.22 * vFlip)), vA);
  }`),
      (IM = (i, t, e, n) => {
        let s = new Zt();
        s.setAttribute("position", new Gt(new Float32Array(t * 3), 3));
        for (let o in i) s.setAttribute(o, new Gt(i[o], i[o].length / t));
        let r = new Di(s, e);
        return ((r.frustumCulled = !1), (r.renderOrder = n), r);
      }),
      (kM = (i, t) => {
        let e = new Float32Array(i * 4);
        for (let n = 0; n < i; n++) e.set(t(n), n * 4);
        return e;
      }),
      (cr = Math.random),
      (NM = Math.PI * 2),
      (uo = (i, t) => i.setHex(t, Wn)),
      (aR = [16761407, 16736158, 16777215, 4175103, 8118415].map((i) =>
        uo(new At(), i),
      )),
      (wx = class {
        constructor(t, e) {
          ((this.S = t), (this.v = new P()));
          let n = (this.group = new De());
          ((n.visible = !1), e.add(n));
          let s = (this.place = {
              uC: {
                value: new yt(),
              },
              uAspect: {
                value: 2,
              },
              uPx: {
                value: 800,
              },
            }),
            r = (m) => ({
              value: m,
            }),
            o = (m = 16777215) => ({
              value: new At(m),
            });
          this.F = {
            ...s,
            uOpen: r(0),
            uWind: r(1),
            uSpin: r(0),
            uFlow: r(0),
            uRays: r(6),
            uGlow: r(0),
            uGlowR: r(0.5),
            uShock: r(0),
            uShockK: r(0),
            uA: o(),
            uB: o(),
            uCore: o(),
          };
          let a = new Wt(
            rR,
            new ue({
              uniforms: this.F,
              vertexShader: oR,
              fragmentShader: dB,
              depthTest: !1,
              depthWrite: !1,
              blending: zl,
              blendSrc: La,
              blendDst: Pa,
            }),
          );
          ((a.renderOrder = -1), (a.frustumCulled = !1));
          let l = {
            transparent: !0,
            depthTest: !1,
            depthWrite: !1,
            blending: js,
          };
          this.In = {
            ...s,
            uT: r(0),
            uK: r(0),
            uA: o(),
            uB: o(),
          };
          let c = IM(
            {
              aS: kM(220, () => [
                1.1 + cr() * 1.7,
                cr() * NM,
                cr(),
                0.5 + cr() * 0.7,
              ]),
            },
            220,
            new ue({
              ...l,
              transparent: !1,
              uniforms: this.In,
              vertexShader: pB,
              fragmentShader: mB,
            }),
            -0.5,
          );
          this.Out = {
            ...s,
            uT: r(-1),
            uTint: o(),
          };
          let h = IM(
              {
                aS: kM(150, () => [
                  cr() * NM,
                  1.1 + cr() * 3.4,
                  0.03 + cr() * 0.09,
                  0.55 + cr() * 1.1,
                ]),
              },
              150,
              new ue({
                ...l,
                uniforms: this.Out,
                vertexShader: gB,
                fragmentShader: vB,
              }),
              21,
            ),
            u = 130,
            d = new Float32Array(u * 3);
          for (let m = 0; m < u; m++) aR[m % aR.length].toArray(d, m * 3);
          this.Bits = {
            ...s,
            uT: r(-1),
          };
          let f = IM(
            {
              aS: kM(u, () => [
                cr() * NM,
                0.9 + cr() * 2.4,
                0.04 + cr() * 0.035,
                cr(),
              ]),
              aC: d,
            },
            u,
            new ue({
              transparent: !0,
              depthTest: !1,
              depthWrite: !1,
              uniforms: this.Bits,
              vertexShader: xB,
              fragmentShader: yB,
            }),
            22,
          );
          this.W = {
            ...s,
            uK: r(0),
            uDot: r(0),
            uTint: o(),
          };
          let p = new Wt(
            rR,
            new ue({
              transparent: !0,
              depthTest: !1,
              depthWrite: !1,
              uniforms: this.W,
              vertexShader: oR,
              fragmentShader: fB,
            }),
          );
          ((p.renderOrder = 40), (p.frustumCulled = !1), n.add(a, c, h, f, p));
        }
        frame(t) {
          let e = this.S,
            n = this.v.copy(t).project(e.camera),
            s = this.place;
          (s.uC.value.set(n.x, n.y),
            (s.uAspect.value = e.W / e.H),
            (s.uPx.value = e.R.el.height));
        }
        warm() {
          let t = this.group,
            e = 0;
          t.visible = !0;
          let n = this.S.onFrame(() => {
            ++e > 1 && ((t.visible = !1), n());
          });
        }
        reset() {
          let t = this.F;
          ((t.uOpen.value = 0),
            (t.uSpin.value =
              t.uFlow.value =
              t.uGlow.value =
              t.uShock.value =
              t.uShockK.value =
                0),
            (t.uWind.value = 1),
            (t.uRays.value = 6),
            (this.In.uK.value = 0),
            (this.Out.uT.value = this.Bits.uT.value = -1),
            (this.W.uK.value = this.W.uDot.value = 0));
        }
      }));
  });
}
