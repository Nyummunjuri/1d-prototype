// scenes/race-track — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import {
  $s,
  At,
  Be,
  De,
  Eh,
  Fi,
  P,
  Pn,
  Re,
  Ue,
  Vt,
  Ws,
  Wt,
  Ye,
  Yt,
  Ze,
  Zt,
  _r,
  as,
  bi,
  br,
  cs,
  ds,
  fi,
  nn,
  qe,
  sn,
  to,
  ue,
  wo,
  xe,
  yt,
} from "../vendor/three-runtime.js";
import { Rs, un } from "./postprocessing.js";
import { Si } from "./alpaca/model.js";
import { Xh, _E } from "./alpaca/idle.js";
import { Jg, dp } from "./alpaca/gait.js";
import { Bi, Jl } from "../platform/quality.js";
import { Yn, initAlpacaModels } from "./alpaca/model.js";
import { Ho, du, gi, initRaceSimulation, pn } from "../race/simulation.js";
import { U_, a3 } from "./race-portraits.js";
var s3,
  Ug,
  COURSE_ART,
  courseKey,
  Np,
  CD,
  Up,
  ho,
  Br,
  pu,
  dc,
  r3,
  LD,
  F_,
  qa,
  o3,
  PD,
  Fp,
  ID,
  Ds,
  fu,
  D_,
  ND,
  Cv;
function kD(i, t, e, n, s) {
  let r = [],
    o = [],
    a = [],
    l = [
      [-n, 0, -1, 0],
      [-n, s, -1, 0],
      [-n, s, 0, 1],
      [n, s, 0, 1],
      [n, s, 1, 0],
      [n, 0, 1, 0],
    ],
    c = 0;
  for (let u = Br; u <= pu; u += 1) {
    let d = i.at(u, 0, qa),
      f = d.a,
      p = -Math.cos(f),
      m = Math.sin(f);
    for (let [g, v, x, b] of l) {
      let y = t + g;
      (r.push(d.x + p * y, e + v, d.z + m * y), o.push(p * x, b, m * x));
    }
    if (u > Br)
      for (let g = 0; g < 5; g++) {
        if (g === 1 || g === 3) continue;
        let v = (c - 1) * 6 + g,
          x = c * 6 + g;
        a.push(v, x, v + 1, x, x + 1, v + 1);
      }
    c++;
  }
  let h = new Zt();
  return (
    h.setAttribute("position", new Vt(r, 3)),
    h.setAttribute("normal", new Vt(o, 3)),
    h.setIndex(a),
    h
  );
}
function Dp(i, t = 0.72) {
  return Ds(
    {
      uCol: {
        value: new At(i),
      },
      uAmb: {
        value: t,
      },
    },
    `
    varying vec3 vN; varying vec3 vP; uniform vec3 uCol; uniform float uAmb; ${fu}
    void main(){ fadeOut(vP, 62.0, 76.0); float l = uAmb + (1.0 - uAmb) * clamp(dot(normalize(vN), normalize(vec3(0.35, 0.8, 0.45))) * 0.5 + 0.5, 0.0, 1.0);
      gl_FragColor = vec4(invGrade(uCol * l), 1.0); }`,
    D_,
  );
}
export {
  s3,
  Np,
  CD,
  Up,
  ho,
  Br,
  pu,
  dc,
  r3,
  LD,
  F_,
  qa,
  o3,
  PD,
  Fp,
  ID,
  Ds,
  kD,
  fu,
  D_,
  ND,
  Dp,
  Cv,
};
export function initialize() {
  Ue();
  Ue();
  initAlpacaModels();
  Jl();
  Rs();
  initRaceSimulation();
  Xh();
  dp();
  s3 = Bi ? 3 : 14;
  Np = 10.5;
  CD = 0.62;
  Up = gi * pn + CD;
  ho = (i, t, e, n, s) => {
    let r = i[t] - e,
      o = i[t + "Vel"] ?? 0,
      a = (o + n * r) * s,
      l = Math.exp(-n * s);
    ((i[t + "Vel"] = (o - n * a) * l), (i[t] = e + (r + a) * l));
  };
  Br = -24;
  pu = 506;
  dc = 0.5;
  r3 = [1e3, 800, 600, 400, 200];
  LD = {
    1: ["#ffffff", "#2c2c35"],
    2: ["#3b3b46", "#ffffff"],
    3: ["#ee3f3b", "#ffffff"],
    4: ["#2f8ee8", "#ffffff"],
    5: ["#ffcb2e", "#ffffff"],
    6: ["#3fbb4c", "#ffffff"],
    7: ["#f8922a", "#ffffff"],
    8: ["#a26be6", "#ffffff"],
    9: ["#f25fa8", "#ffffff"],
  };
  F_ = class {
    constructor() {
      let t = [
          [50, 0],
          [136, -0.019230769230769232],
          [90, 0],
          [84, -0.025],
          [400, 0],
        ],
        e = Math.ceil((pu - Br) / dc) + 1;
      ((this.x = new Float32Array(e)),
        (this.z = new Float32Array(e)),
        (this.a = new Float32Array(e)));
      let n = 0,
        s = Br,
        r = 0,
        o = 0,
        a = 0,
        l = t[0][0];
      for (o = 0; o < e; o++) {
        ((this.x[o] = n), (this.z[o] = s), (this.a[o] = r));
        let c = t[a][1];
        ((r += c * dc * 0.5),
          (n += Math.sin(r) * dc),
          (s += Math.cos(r) * dc),
          (r += c * dc * 0.5),
          (l -= dc),
          l <= 0 && a < t.length - 1 && (a++, (l += t[a][0])));
      }
      this.n = e;
    }
    at(t, e, n = new P()) {
      let s = Re.clamp((t - Br) / dc, 0, this.n - 1.001),
        r = s | 0,
        o = s - r,
        a = this.x[r] + (this.x[r + 1] - this.x[r]) * o,
        l = this.z[r] + (this.z[r + 1] - this.z[r]) * o,
        c = this.a[r] + (this.a[r + 1] - this.a[r]) * o;
      return (n.set(a - Math.cos(c) * e, 0, l + Math.sin(c) * e), (n.a = c), n);
    }
    heading(t) {
      return this.at(t, 0, qa).a;
    }
    clearance(t, e) {
      let n = 1e9;
      for (let s = 0; s < this.n; s += 8)
        n = Math.min(n, Math.hypot(this.x[s] - t, this.z[s] - e));
      return n;
    }
  };
  qa = new P();
  o3 = new P();
  PD = new P();
  Fp = new P();
  ID = (i) =>
    new Promise((t, e) =>
      new to().load(
        i,
        (n) => {
          ((n.colorSpace = Ye), (n.anisotropy = 8), t(n));
        },
        void 0,
        e,
      ),
    );
  Ds = (i, t, e, n = {}) =>
    new ue({
      uniforms: i,
      vertexShader: e,
      fragmentShader: un + t,
      ...n,
    });
  fu = `
  float ign_(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  void fadeOut(vec3 p, float a, float b){ if (smoothstep(a, b, length(p.xz - cameraPosition.xz)) > ign_(gl_FragCoord.xy)) discard; }
  // untouched snow off the course: the groomed texture only as a faint grain, so the shape of the ground does the talking
  uniform float uGreen;
  vec3 wildSnow(sampler2D t, vec2 p){ vec3 g = (texture2D(t, p / 34.0).rgb - vec3(0.565, 0.645, 0.92)); return mix(vec3(0.73, 0.79, 0.95) + g * 0.2, vec3(0.36, 0.6, 0.2) + g.bbb * 0.35, uGreen); }`;
  Ug = { value: 0 };
  // courses with their own backdrop + prop in img/scene/course/
  COURSE_ART = new Set(["debut", "mud-run", "bluebell-dash", "river-bend-mile", "clover-dash", "pebble-hill", "lantern-loop", "primrose-sprint", "icicle-mile"]);
  courseKey = (n) => {
    const k = String(n || "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
    return k === "debut-race" ? "debut" : k;
  };
  D_ =
    "varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
  ND =
    "varying vec3 vN; varying vec3 vP; attribute vec3 aCol; varying vec3 vC; void main(){ vC = aCol; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
  Cv = class {
    constructor(t) {
      ((this.r = t),
        (this.scene = new bi()),
        (this.camera = new qe(26, 0.45, 0.3, 900)),
        (this.track = new F_()),
        (this.t = 0),
        (this.runners = []),
        (this.shake = 0),
        (this.fovKick = 0),
        (this.kick = 0),
        (this.clock = 0),
        (this.cam = {
          pos: new P(),
          look: new P(),
          fov: 26,
        }),
        (this.blur = 0));
    }
    async load() {
      let [t, e, n, s, ...r] = await Promise.all(
          [
            "race",
            "snow",
            "pine-a",
            "pine-b",
            ...r3.map((z) => `sign-${z}`),
          ].map((z) => ID(`./img/scene/${z}.webp`)),
        ),
        o = this.scene,
        a = this.track;
      ((o.background = new At(3113450).convertSRGBToLinear()),
        (e.wrapS = e.wrapT = Fi),
        (t.wrapS = as));
      let l = 380,
        c = 9.2,
        h = Re.degToRad,
        u = l * Math.tan(h(c * 0.772)),
        d = -l * Math.tan(h(c * 0.228)),
        f = -l * Math.tan(h(16)),
        p = l * Math.tan(h(46)),
        m = new Wt(
          new ds(l, l, p - f, 96, 1, !0),
          Ds(
            {
              uMap: {
                value: t,
              },
              uDusk: { value: 0 },
              uV: {
                value: new yt(p - f, f - d).divideScalar(u - d),
              },
            },
            `
      varying vec2 vUv; uniform sampler2D uMap; uniform float uDusk;
      void main(){ vec3 c = texture2D(uMap, vec2(vUv.x, clamp(vUv.y, 0.002, 0.995))).rgb;
        if (uDusk > 0.0) {
          // evening: the painted blue sky becomes a sunset gradient, clouds catch the glow, the land warms and dims
          float v = clamp(vUv.y, 0.0, 1.0), lum = dot(c, vec3(0.3, 0.59, 0.11));
          float sky = max(smoothstep(0.02, 0.2, c.b - c.r) * smoothstep(0.3, 0.45, v), smoothstep(0.55, 0.7, v) * smoothstep(0.62, 0.85, lum));
          vec3 grad = mix(vec3(1.0, 0.58, 0.3), vec3(0.95, 0.45, 0.55), smoothstep(0.3, 0.6, v));
          grad = mix(grad, vec3(0.36, 0.3, 0.62), smoothstep(0.62, 0.98, v));
          vec3 dusk = grad * (0.55 + 0.75 * lum);
          vec3 land = c * vec3(0.86, 0.66, 0.58);
          c = mix(c, mix(land, dusk, sky), uDusk);
        }
        gl_FragColor = vec4(invGrade(c), 1.0); }`,
            "varying vec2 vUv; uniform vec2 uV; void main(){ vUv = vec2(uv.x * 13.0, uv.y * uV.x + uV.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            {
              side: Pn,
              depthWrite: !1,
            },
          ),
        );
      (m.geometry.translate(0, (p + f) / 2, 0),
        (m.renderOrder = -9),
        (m.frustumCulled = !1),
        o.add(m),
        (this.cyl = m));
      let g = {
          uSnow: {
            value: e,
          },
          uGreen: Ug,
        },
        v = new Wt(
          new Be(1400, 1400),
          Ds(
            g,
            `
      varying vec3 vP; uniform sampler2D uSnow; ${fu}
      void main(){
        fadeOut(vP, 62.0, 78.0);
        gl_FragColor = vec4(invGrade(wildSnow(uSnow, vP.xz)), 1.0);
      }`,
            "varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
          ),
        );
      ((v.rotation.x = -Math.PI / 2),
        v.position.set(-36, -0.03, 10),
        (v.renderOrder = -8),
        o.add(v));
      let x = [],
        b = [],
        y = [],
        w = [],
        S = 6,
        E = Np / 2 + 0.9,
        _ = 0;
      for (let z = Br; z <= pu; z += 1.5) {
        for (let G = 0; G <= S; G++) {
          let O = ((G / S) * 2 - 1) * E,
            $ = a.at(z, O, qa);
          (x.push($.x, 0, $.z), b.push(O), y.push(z));
        }
        if (_)
          for (let G = 0; G < S; G++) {
            let O = (_ - 1) * (S + 1) + G,
              $ = _ * (S + 1) + G;
            w.push(O, O + 1, $, $, O + 1, $ + 1);
          }
        _++;
      }
      let A = new Zt();
      (A.setAttribute("position", new Vt(x, 3)),
        A.setAttribute("aLat", new Vt(b, 1)),
        A.setAttribute("aS", new Vt(y, 1)),
        A.setIndex(w),
        (this.groundU = {
          uSurface: { value: new P(0.38, 0.55, 0.26) },
          uSurfaceMix: { value: 0 },
          uSnow: {
            value: e,
          },
          uBlur: {
            value: 0,
          },
          uFinish: {
            value: Up,
          },
          uHW: {
            value: E,
          },
        }));
      let T = new Wt(
        A,
        Ds(
          this.groundU,
          `
      varying float vL, vS; varying vec3 vP; uniform sampler2D uSnow; uniform float uBlur, uFinish, uHW, uSurfaceMix; uniform vec3 uSurface; ${fu}
      void main(){
        fadeOut(vP, 62.0, 78.0);
        vec3 still = texture2D(uSnow, vec2(vL, vS) / 11.0).rgb;
        // at speed the same snow is smeared along the run, three widths of streak
        vec3 run = 0.46 * texture2D(uSnow, vec2(vL / 3.2, vS / 70.0)).rgb + 0.32 * texture2D(uSnow, vec2(vL / 1.15 + 0.37, vS / 46.0)).rgb + 0.22 * texture2D(uSnow, vec2(vL / 0.42 + 0.71, vS / 30.0)).rgb;
        float m = smoothstep(0.1, 1.1, uBlur);
        vec3 c = mix(vec3(0.51, 0.56, 0.83) + (still - vec3(0.565, 0.645, 0.92)) * 2.0, vec3(0.64, 0.69, 0.9) + (run - vec3(0.565, 0.645, 0.92)) * 0.75, m);
        // the groomed snow is ploughed into long shallow furrows
        float fur = texture2D(uSnow, vec2(vL / 1.3, vS / 120.0)).r;
        c *= mix(vec3(0.86, 0.9, 1.0), vec3(1.05), smoothstep(0.62, 0.88, fur));
        c = mix(c, uSurface * (0.8 + still.r * 0.4), uSurfaceMix);
        // pale lane marks so the eye can read who holds a line and who moves across
        float ln = abs(fract(vL / 1.5 + 0.5) - 0.5) * 1.5;
        c = mix(c, vec3(0.74, 0.8, 1.0), (1.0 - smoothstep(0.035, 0.07, ln)) * 0.5 * step(abs(vL), 5.3));
        float edge = smoothstep(uHW - 1.6, uHW, abs(vL));
        c *= mix(vec3(0.97, 0.98, 1.02), vec3(1.0), edge);
        // finish: the checks lie past the line, and the line itself is a red stripe edged in white, crisp at any distance
        float fd = vS - uFinish, aw = fwidth(vS) * 0.75;
        if (fd > 0.0 && fd < 1.5) { float ch = step(0.5, fract(vL * 0.75)) == step(0.5, fract(vS * 0.75)) ? 1.0 : 0.0; c = mix(vec3(0.03, 0.03, 0.06), vec3(0.96), ch); }
        c = mix(c, vec3(0.97), 1.0 - smoothstep(0.1 - aw, 0.1 + aw, abs(fd)));
        c = mix(c, vec3(0.86, 0.07, 0.11), 1.0 - smoothstep(0.055 - aw, 0.055 + aw, abs(fd)));
        gl_FragColor = vec4(invGrade(c), 1.0);
      }`,
          "attribute float aLat, aS; varying float vL, vS; varying vec3 vP; void main(){ vL = aLat; vS = aS; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        ),
      );
      ((T.renderOrder = -7), (T.frustumCulled = !1), o.add(T));
      let N = Dp(16317181, 0.86),
        C = Np / 2 + 0.7;
      for (let z of [-C, C])
        for (let [G, O, $] of [
          [0.62, 0.15, 0.3],
          [0.3, 0.04, 0.09],
        ]) {
          let K = new Wt(kD(a, z, G, O, $), N);
          ((K.frustumCulled = !1), o.add(K));
        }
      let I = [];
      for (let z of [-C, C])
        for (let G = Br; G <= pu; G += 1.5) {
          let O = a.at(G, z, qa);
          I.push([O.x, O.z, O.a]);
        }
      let L = new Ws(
          new br(0.11, 0.66, 0.11).translate(0, 0.33, 0),
          Dp(4170842, 0.7),
          I.length,
        ),
        k = new Yt(),
        B = new xe(),
        H = new nn(),
        q = new P(1, 1, 1);
      (I.forEach(([z, G, O], $) => {
        (H.set(0, O, 0),
          B.setFromEuler(H),
          k.compose(o3.set(z, 0, G), B, q),
          L.setMatrixAt($, k));
      }),
        (L.material.vertexShader = ND.replace(
          "attribute vec3 aCol; varying vec3 vC; ",
          "",
        ).replace("vC = aCol; ", "")),
        (L.frustumCulled = !1),
        o.add(L),
        this.buildSigns(r, C + 0.75),
        this.buildPines(n, s, e),
        (this.snowSet = { sky: t, trees: [n, s] }),
        this.buildGate(),
        this.buildFinish(),
        this.buildShadows(),
        (this.fx = new U_(o)));
    }
    buildSigns(t, e) {
      let n = Dp(14038574, 0.72),
        s = this.track;
      r3.forEach((r, o) => {
        let a = s.at((gi - r) * pn, e, qa),
          l = new De();
        (l.position.set(a.x, 0, a.z),
          (l.rotation.y = a.a + Math.PI / 2 + 0.28));
        let c = new Wt(new ds(0.08, 0.08, 1.4, 10).translate(0, 0.7, 0), n),
          h = new Wt(
            new Be(1.45, 1.4).translate(0, 1.85, 0.1),
            Ds(
              {
                uMap: {
                  value: t[o],
                },
              },
              `
        varying vec2 vUv; uniform sampler2D uMap;
        void main(){ vec4 c = texture2D(uMap, vUv); if (c.a < 0.5) discard; gl_FragColor = vec4(invGrade(c.rgb), 1.0); }`,
              "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
              {
                side: sn,
              },
            ),
          );
        (l.add(c, h), this.scene.add(l));
      });
    }
    buildPines(t, e, n) {
      let s = a3(11),
        r = this.track,
        o = Np / 2 + 2.6,
        a = {
          value: 0,
        };
      this.nearCut = a;
      let l = (p, m, g, v, x = () => !0) => {
          let b = [];
          for (let y = 0; y < m && b.length < p; y++) {
            let w = Br + s() * (pu - Br),
              S = s() < 0.72 ? 1 : -1,
              E = o + g(s),
              _ = r.at(w, S * E, qa);
            r.clearance(_.x, _.z) < o ||
              !x(S) ||
              b.push([_.x, _.z, v(s), s() < 0.5 ? -1 : 1]);
          }
          return b;
        },
        c = (p, m, g, v, x) => {
          let b = new fi();
          (b.setAttribute(
            "position",
            new Vt([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3),
          ),
            b.setAttribute("uv", new Vt([0, 0, 1, 0, 1, 1, 0, 1], 2)),
            b.setIndex([0, 1, 2, 0, 2, 3]),
            b.setAttribute("aI", new Ze(new Float32Array(p.flat()), 4)),
            (b.instanceCount = p.length));
          let y = new Wt(
            b,
            Ds(
              {
                uMap: {
                  value: m,
                },
                uNear: a,
                uAspect: {
                  value: g,
                },
                uLean: {
                  value: v,
                },
              },
              `
        varying vec2 vUv; varying vec3 vP; uniform sampler2D uMap; uniform float uNear; ${fu}
        void main(){
          if (1.0 - smoothstep(uNear - 3.0, uNear + 1.0, length(vP.xz - cameraPosition.xz)) > ign_(gl_FragCoord.xy)) discard;
          vec4 c = texture2D(uMap, vUv); if (c.a < 0.5) discard; gl_FragColor = vec4(invGrade(c.rgb), 1.0); }`,
              `
        attribute vec4 aI; varying vec2 vUv; varying vec3 vP; uniform float uAspect, uLean;
        void main(){
          vUv = vec2(aI.w > 0.0 ? uv.x : 1.0 - uv.x, uv.y);
          vec3 f = normalize(vec3(cameraPosition.x - aI.x, 0.0, cameraPosition.z - aI.y));
          vec3 r = vec3(f.z, 0.0, -f.x);
          // the far ones sink away instead of dithering out, so the backdrop takes over cleanly behind the blur
          float h = aI.z * (1.0 - smoothstep(66.0, 88.0, distance(vec2(aI.x, aI.y), cameraPosition.xz))), w = h * uAspect;
          vec3 p = vec3(aI.x, -0.15, aI.y) + r * position.x * w + vec3(0.0, position.y * h, 0.0) - f * position.y * h * uLean; vP = p;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
              {
                side: sn,
              },
            ),
          );
          ((y.frustumCulled = !1), (y.renderOrder = x), this.scene.add(y));
          return y;
        },
        h = (p) => (p() < 0.3 ? 5.4 + p() * 1.8 : 3.4 + p() * 2),
        u = (p) => 2 + Math.pow(p(), 1.9) * 30,
        d = l(860, 6e3, u, h),
        f = l(520, 6e3, u, (p) => h(p) * 0.62);
      this.pineMats = [c(d, t, 0.61, 0.2, 0).material, c(f, e, 1.19, 0.2, 0).material];
      // meadow-only props (Grass / Mud courses): hidden until setMeadow swaps their art in
      const near = (p) => 0.6 + Math.pow(p(), 1.6) * 22;
      this.meadowProps = [
        ["tree-round", 1, 0.2, l(320, 6e3, u, (p) => 3.6 + p() * 2.2)],
        ["bush-pink", 1.333, 0.12, l(240, 6e3, near, (p) => 1.3 + p() * 0.7)],
        ["bush-yellow", 1.333, 0.12, l(240, 6e3, near, (p) => 1.2 + p() * 0.6)],
        ["haybale", 1.2, 0.08, l(110, 6e3, (p) => 1 + Math.pow(p(), 1.4) * 16, (p) => 1.05 + p() * 0.3)],
      ].map(([file, aspect, lean, pts]) => {
        const mesh = c(pts, t, aspect, lean, 0);
        mesh.visible = !1;
        return { file, mesh };
      });
      // one signature prop per course (img/scene/course/<course>-prop.webp), swapped in by setSurface
      this.courseProp = c(l(200, 6e3, near, (p) => 1.5 + p() * 0.9), t, 1, 0.12, 0);
      this.courseProp.visible = !1;
      (
        this.buildMounds(
          n,
          a,
          [...d, ...f].filter(([p, m]) => r.clearance(p, m) < o + 16),
        ));
    }
    buildMounds(t, e, n) {
      let s = a3(23),
        r = this.track,
        o = Np / 2 + 1.1,
        a = [],
        l = (g, v, x, b, y, w) => a.push(g, v, x, b, y, w);
      for (let [g, v] of n.slice(0, 460)) {
        let x = 1.5 + s() * 1.3;
        l(g, v, x, x * (0.8 + s() * 0.3), 0.3 + s() * 0.26, s() * 6.28);
      }
      for (let g = 0; g < 9e3 && a.length < 1060 * 6; g++) {
        let v = Br + s() * (pu - Br),
          x = s() < 0.72 ? 1 : -1,
          y = s() < 0.42 ? 2.6 + s() * 3.2 : 1 + s() * 1.6,
          w = y * (0.62 + s() * 0.44),
          S = y * (0.2 + s() * 0.16),
          E = o + y + 0.3 + Math.pow(s(), 1.5) * 26,
          _ = r.at(v, x * E, qa);
        r.clearance(_.x, _.z) < o + y || l(_.x, _.z, y, w, S, s() * 6.28);
      }
      let c = 6,
        h = 14,
        u = [0, 0, 0],
        d = [];
      for (let g = 1; g <= c; g++)
        for (let v = 0; v < h; v++) {
          let x = g / c,
            b = (v / h) * Math.PI * 2;
          u.push(Math.cos(b) * x, 0, Math.sin(b) * x);
        }
      for (let g = 0; g < h; g++) d.push(0, 1 + ((g + 1) % h), 1 + g);
      for (let g = 1; g < c; g++)
        for (let v = 0; v < h; v++) {
          let x = 1 + (g - 1) * h + v,
            b = 1 + (g - 1) * h + ((v + 1) % h),
            y = x + h,
            w = b + h;
          d.push(x, b, y, y, b, w);
        }
      let f = new fi();
      (f.setAttribute("position", new Vt(u, 3)), f.setIndex(d));
      let p = new Eh(new Float32Array(a), 6);
      (f.setAttribute("aA", new cs(p, 4, 0)),
        f.setAttribute("aB", new cs(p, 2, 4)),
        (f.instanceCount = a.length / 6));
      let m = new Wt(
        f,
        Ds(
          {
            uSnow: {
              value: t,
            },
            uNear: e,
            uGreen: Ug,
          },
          `
      varying vec3 vP, vN; varying float vH; uniform sampler2D uSnow; uniform float uNear; ${fu}
      void main(){
        fadeOut(vP, 62.0, 78.0);
        if (1.0 - smoothstep(uNear - 3.0, uNear + 1.0, length(vP.xz - cameraPosition.xz)) > ign_(gl_FragCoord.xy)) discard;
        vec3 c = wildSnow(uSnow, vP.xz), L = vec3(0.35, 0.8, 0.45);
        float l = dot(normalize(vN), L) / L.y;
        c = l < 1.0 ? c * mix(mix(vec3(0.66, 0.74, 1.0), vec3(0.62, 0.74, 0.5), uGreen), vec3(1.0), smoothstep(0.2, 1.0, l)) : mix(c, mix(vec3(0.9, 0.93, 1.0), vec3(0.52, 0.78, 0.3), uGreen), smoothstep(1.0, 1.36, l));
        // the crown catches the most light; the foot has no height, so it stays the field
        c = mix(c, max(c, mix(vec3(0.86, 0.9, 0.99), vec3(0.46, 0.72, 0.27), uGreen)), smoothstep(0.3, 0.95, vH));
        gl_FragColor = vec4(invGrade(min(c, vec3(0.9))), 1.0);
      }`,
          `
      attribute vec4 aA; attribute vec2 aB; varying vec3 vP, vN; varying float vH;
      void main(){
        // sink with the far pines, so the painted backdrop takes over in one piece
        float h = aB.x * (1.0 - smoothstep(66.0, 88.0, distance(aA.xy, cameraPosition.xz)));
        vec2 q = position.xz, e = q * aA.zw;
        float k = 1.0 - dot(q, q), c = cos(aB.y), s = sin(aB.y);
        vec2 g = 4.0 * k * h * q / aA.zw;
        vec2 w = vec2(c * e.x - s * e.y, s * e.x + c * e.y);
        // slopes are drawn steeper than they are, so a soft heap still reads from across the course
        vN = vec3(c * g.x - s * g.y, 0.62, s * g.x + c * g.y);
        vH = k * k;
        vP = vec3(aA.x + w.x, h * vH - 0.02, aA.y + w.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
      }`,
        ),
      );
      ((m.frustumCulled = !1), (m.renderOrder = -1), this.scene.add(m));
    }
    buildGate() {
      let t = new De(),
        e = this.track,
        n = 9,
        s = Ho / n,
        r = e.at(0, du, qa);
      (t.position.set(r.x, 0, r.z), (t.rotation.y = r.a));
      let o = Dp(3120728, 0.7),
        a = Dp(16054010, 0.8),
        l = Ds(
          {},
          `
      varying vec3 vN; varying vec3 vP; ${fu}
      void main(){ fadeOut(vP, 62.0, 76.0); float y = smoothstep(0.19, 0.49, vP.y), f = 0.62 + 0.5 * y + 0.2 * y * y;
        gl_FragColor = vec4(invGrade(vec3(0.86, 0.17, 0.2) * f), 1.0); }`,
          D_,
        ),
        c = (u, d, f, p, m, g, v, x = t) => {
          let b = new Wt(new br(u, d, f), v);
          return (b.position.set(p, m, g), x.add(b), b);
        };
      (c(Ho + 0.6, 0.22, 0.5, 0, 1.92, 0.4, o),
        c(Ho + 0.6, 0.08, 0.52, 0, 2.06, 0.4, a),
        (this.doors = []));
      for (let u = 0; u <= n; u++) {
        let d = -Ho / 2 + u * s;
        (c(0.08, 1.9, 0.1, d, 0.95, 0.62, a),
          c(0.06, 1.7, 0.1, d, 0.85, -1.3, a),
          c(0.05, 0.05, 2, d, 1, -0.35, o),
          c(0.13, 0.42, 0.15, d, 0.36, 0.62, o));
      }
      for (let u = 0; u < n; u++) {
        let d = -Ho / 2 + (u + 0.5) * s;
        for (let f of [-1, 1]) {
          let p = new De();
          (p.position.set(d + f * s * 0.47, 0, 0.62),
            t.add(p),
            c(s * 0.46, 0.3, 0.05, -f * s * 0.235, 0.34, 0, l, p),
            c(s * 0.46, 0.08, 0.06, -f * s * 0.235, 0.52, 0, a, p),
            (p.sd = f),
            this.doors.push(p));
        }
      }
      let h = (u) => {
        let d = document.createElement("canvas");
        d.width = d.height = 96;
        let f = d.getContext("2d"),
          [p, m] = LD[u];
        ((f.fillStyle = "#fff"),
          f.beginPath(),
          f.arc(48, 48, 47, 0, 7),
          f.fill(),
          (f.fillStyle = p),
          f.beginPath(),
          f.arc(48, 48, 40, 0, 7),
          f.fill(),
          (f.fillStyle = m),
          (f.font = "60px Lilita"),
          (f.textAlign = "center"),
          (f.textBaseline = "middle"),
          f.fillText(u, 48, 52));
        let g = new $s(d);
        return (
          (g.colorSpace = Ye),
          (g.anisotropy = 4),
          new Wt(
            new wo(0.21, 32),
            Ds(
              {
                uMap: {
                  value: g,
                },
              },
              `
        varying vec2 vUv; uniform sampler2D uMap; void main(){ gl_FragColor = vec4(invGrade(texture2D(uMap, vUv).rgb), 1.0); }`,
              "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            ),
          )
        );
      };
      for (let u = 1; u <= n; u++) {
        let d = h(u);
        (d.position.set(-Ho / 2 + (n - u + 0.5) * s, 1.66, 0.68), t.add(d));
      }
      ((this.gate = t), (this.gateOpen = 0), this.scene.add(t));
    }
    buildFinish() {
      let t = this.track.at(Up, 0, new P()),
        e = new De();
      (e.position.set(t.x, 0, t.z), (e.rotation.y = t.a));
      let n = document.createElement("canvas");
      ((n.width = 1024), (n.height = 128));
      let s = n.getContext("2d"),
        r = s.createLinearGradient(0, 0, 0, 128);
      (r.addColorStop(0, "#2b6fe3"),
        r.addColorStop(1, "#1b4fbd"),
        (s.fillStyle = r),
        s.fillRect(0, 0, 1024, 128),
        (s.fillStyle = "#fff"),
        (s.font = "92px Lilita"),
        (s.textAlign = "center"),
        (s.textBaseline = "middle"),
        s.fillText("FINISH", 512, 70));
      let o = new $s(n);
      ((o.colorSpace = Ye), (o.anisotropy = 8));
      let a = Np / 2 + 0.7,
        l = new Wt(
          new Be(a * 2, a / 2.6),
          Ds(
            {
              uMap: {
                value: o,
              },
            },
            `
      varying vec2 vUv; uniform sampler2D uMap; void main(){ gl_FragColor = vec4(invGrade(texture2D(uMap, vUv).rgb), 1.0); }`,
            "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            {
              side: sn,
            },
          ),
        );
      ((l.position.y = 5.2), e.add(l), (this.banner = l));
      let c = new ds(0.17, 0.17, 6.4, 12).translate(0, 3.2, 0),
        h = Ds(
          {},
          "varying vec3 vP; void main(){ float b = step(0.5, fract(vP.y / 1.3)); gl_FragColor = vec4(invGrade(mix(vec3(0.96), vec3(0.82, 0.1, 0.1), b)), 1.0); }",
          D_,
        );
      for (let d of [-1, 1]) {
        let f = new Wt(c, h);
        ((f.position.x = d * a), e.add(f), d > 0 && (this.nearPost = f));
      }
      let u = new Wt(
        new wo(0.36, 40).rotateY(Math.PI / 2),
        Ds(
          {},
          `
      varying vec2 vU; void main(){ float r = length(vU) / 0.36; vec3 c = r < 0.62 ? vec3(0.84, 0.08, 0.11) : r < 0.86 ? vec3(0.97) : vec3(0.84, 0.08, 0.11); gl_FragColor = vec4(invGrade(c), 1.0); }`,
          "varying vec2 vU; void main(){ vU = position.zy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          {
            side: sn,
          },
        ),
      );
      (u.position.set(-a + 0.19, 1.65, 0),
        e.add(u),
        (this.finish = e),
        this.scene.add(e));
    }
    buildShadows() {
      let t = new wo(1, 20).rotateX(-Math.PI / 2),
        e = new ue({
          transparent: !0,
          depthWrite: !1,
          vertexShader:
            "varying vec2 vU; void main(){ vU = position.xz; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
          uniforms: { uGreen: Ug },
          // blue shadow on snow, warm brown on grass and mud
          fragmentShader:
            "varying vec2 vU; uniform float uGreen; void main(){ float d = dot(vU, vU); float k = 1.0 - smoothstep(0.0, 1.0, d); gl_FragColor = vec4(mix(vec3(0.13, 0.2, 0.62), vec3(0.2, 0.14, 0.06), uGreen), mix(0.86, 0.6, uGreen) * k * k); }",
        });
      ((this.shadows = new Ws(t, e, 9)),
        (this.shadows.frustumCulled = !1),
        (this.shadows.renderOrder = -4),
        this.scene.add(this.shadows),
        (this.ring = new Wt(
          new _r(0.42, 0.8, 64).rotateX(-Math.PI / 2),
          Ds(
            {
              uGlow: {
                value: 0,
              },
              uFade: {
                value: 1,
              },
            },
            `
      uniform float uGlow, uFade;
      varying vec2 vU;
      void main(){ float d = abs(length(vU) - 0.62); float a = 1.0 - smoothstep(0.03 + 0.03 * uGlow, 0.05 + 0.04 * uGlow, d) + (0.2 + 0.5 * uGlow) * (1.0 - smoothstep(0.03, 0.14, d));
        vec3 c = mix(vec3(1.0, 0.56, 0.04), vec3(1.0, 0.88, 0.36), 1.0 - smoothstep(0.0, 0.04, d));
        gl_FragColor = vec4(invGrade(mix(c, vec3(1.0, 0.97, 0.72), uGlow * 0.7)), min(a, 1.0) * uFade); }`,
            "varying vec2 vU; void main(){ vU = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
            {
              transparent: !0,
              depthWrite: !1,
            },
          ),
        )),
        (this.ring.renderOrder = -3),
        (this.ring.visible = !1),
        this.scene.add(this.ring));
    }
    makeRunners() {
      this.alp = {};
      for (let t = 1; t <= 9; t++) {
        let e = new Yn(t, {
          shells: t === 4 ? s3 : 7,
          lod: t !== 4,
          bib: !0,
          furLen: 0.017,
        });
        ((e.look.next = 1e9),
          (e.ear.next = 1e9),
          this.scene.add(e.root),
          (this.alp[t] = e));
      }
      this.fine = {
        4: this.alp[4],
      };
    }
    hero(t, e) {
      let n = this.fine[t];
      return (
        n ||
          ((n = this.fine[t] =
            new Yn(t, {
              shells: s3,
              lod: !1,
              bib: !0,
              furLen: 0.017,
            })),
          (n.look.next = 1e9),
          (n.ear.next = 1e9),
          this.scene.add(n.root)),
        (n.parts.bib.material.uniforms.uBib.value =
          this.alp[e].parts.bib.material.uniforms.uBib.value),
        n
      );
    }
    bind(t) {
      this.runners = t.runners;
      for (let e of [...Object.values(this.alp), ...Object.values(this.fine)])
        e.root.visible = !1;
      for (let e of t.runners)
        ((e.a = e.player ? this.hero(e.coat, e.num) : this.alp[e.num]),
          (e.a.root.visible = !0),
          (e.wpos = new P()),
          (e.heading = 0),
          (e.lastLat = void 0),
          e.a.set({
            speed: 0,
            dash: 0,
            walk: 0,
          }),
          _E(e.a),
          Jg(e.a));
    }
    // Grass and Mud courses run through a green meadow: ranch sky backdrop, green ground and banks, leafy trees.
    // ground: Grass / Mud / Snow. course: e.g. "Clover Dash" (own backdrop + signature prop when art exists).
    setSurface(ground, course) {
      this.meadowDust = ground === "Mud" ? [0.6, 0.44, 0.3] : [0.86, 0.8, 0.62];
      this.setScene(ground !== "Snow", courseKey(course));
      if (!this.groundU) return;
      const tint = ground === "Mud" ? [0.47, 0.29, 0.15] : [0.38, 0.55, 0.26];
      this.groundU.uSurface.value.set(...tint);
      this.groundU.uSurfaceMix.value = ground === "Snow" ? 0 : 1;
    }
    tex(url) {
      const m = (this.texCache ||= new Map());
      if (!m.has(url)) m.set(url, ID(url).catch(() => null));
      return m.get(url);
    }
    async setScene(meadow, course) {
      const want = (this.sceneWant = `${meadow}|${course || ""}`);
      if (!this.cyl || !this.snowSet) return;
      const own = course && COURSE_ART.has(course) ? `./img/scene/course/${course}` : null;
      const [sky, treeA, treeB, prop, ...props] = await Promise.all([
        own ? this.tex(`${own}-backdrop.webp`) : meadow ? this.tex("./img/scene/meadow-backdrop.webp") : this.snowSet.sky,
        meadow ? this.tex("./img/scene/tree-a.webp") : this.snowSet.trees[0],
        meadow ? this.tex("./img/scene/tree-b.webp") : this.snowSet.trees[1],
        own ? this.tex(`${own}-prop.webp`) : null,
        ...(meadow ? (this.meadowProps || []).map((m) => this.tex(`./img/scene/${m.file}.webp`)) : []),
      ]);
      if (this.sceneWant !== want) return;
      const bg = sky || this.snowSet.sky;
      bg.wrapS = this.snowSet.sky.wrapS;
      this.cyl.material.uniforms.uMap.value = bg;
      [treeA, treeB].forEach((t, i) => t && this.pineMats?.[i] && (this.pineMats[i].uniforms.uMap.value = t));
      (this.meadowProps || []).forEach((m, i) => {
        if (meadow && props[i]) m.mesh.material.uniforms.uMap.value = props[i];
        m.mesh.visible = meadow && !!props[i];
      });
      if (this.courseProp) {
        if (prop) this.courseProp.material.uniforms.uMap.value = prop;
        this.courseProp.visible = !!prop;
      }
      Ug.value = meadow ? 1 : 0;
      this.setMood(course === "lantern-loop" ? "dusk" : null);
      if (this.fx) this.fx.tint = meadow ? (this.meadowDust || [0.86, 0.8, 0.62]) : null;
    }
    // Evening mood (8 Dec 2026): Lantern Loop races at sunset with lit lanterns.
    // The grade and the alpaca light colours change only while the race scene renders.
    setMood(mood) {
      const dusk = mood === "dusk";
      this.cyl.material.uniforms.uDusk.value = dusk ? 1 : 0;
      this.scene.userData.grade = dusk ? { exposure: 0.6, warm: 0.24, saturation: 1.12, contrast: 1.1, vignette: 0.5, bloom: 1.1 } : null;
      if (dusk) this.buildLanterns();
      if (this.lanterns) this.lanterns.forEach((m) => (m.visible = dusk));
      const sc = this.scene;
      if (!dusk) { sc.onBeforeRender = sc.onAfterRender = () => {}; return; }
      const keep = {}, DUSK = { uSunDir: [-0.7, 0.32, 0.5], uSunCol: [0.98, 0.56, 0.3], uSky: [0.56, 0.5, 0.82], uGround: [0.66, 0.44, 0.34] };
      sc.onBeforeRender = () => {
        for (const k in DUSK) { const u = Si[k].value; keep[k] = u.clone(); u.set ? u.set(...DUSK[k]) : 0; }
        Si.uSunDir.value.normalize();
      };
      sc.onAfterRender = () => { for (const k in keep) Si[k].value.copy(keep[k]); };
    }
    // Lanterns strung between poles outside both rails, with warm light pools on the ground under them.
    // Additive and bright, so the bloom pass gives each one a real glow.
    buildLanterns() {
      if (this.lanterns) return;
      const tr = this.track, A = new P(), B = new P();
      const mk = (flat) => {
        const pos = [], cor = [], col = [], idx = [];
        let n = 0;
        const add = (x, y, z, size, c) => {
          for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, z); cor.push(u, v, size); col.push(...c); }
          idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
          n += 4;
        };
        return { pos, cor, col, idx, add };
      };
      const glow = mk(), pool = mk(), post = mk();
      const COLS = [[1.0, 0.5, 0.16], [1.0, 0.22, 0.18], [0.16, 0.82, 0.72], [1.0, 0.8, 0.26]];
      const GAP = 9, LAT = Np / 2 + 1.9;
      let k = 0;
      for (const side of [-1, 1])
        for (let z = Br + 3; z < pu - GAP; z += GAP) {
          const a = tr.at(z, side * LAT, A), b = tr.at(z + GAP, side * LAT, B);
          glow.add(a.x, 2.15, a.z, 0.7, [1.0, 0.78, 0.42]);
          post.add(a.x, 1.05, a.z, 1.1, [0.24, 0.12, 0.07]);
          const pa = tr.at(z, side * (Np / 2 - 0.4), PD);
          pool.add(pa.x, 0.05, pa.z, 4.2, [1.0, 0.62, 0.3]);
          for (let j = 1; j <= 4; j++) {
            const t = j / 5, x = a.x + (b.x - a.x) * t, zz = a.z + (b.z - a.z) * t, y = 2.05 - Math.sin(Math.PI * t) * 0.42;
            const c = COLS[(k++) % 4];
            glow.add(x, y, zz, 0.5, c);
            if (j === 2 || j === 4) { const pb = tr.at(z + GAP * t, side * (Np / 2 - 0.4), PD); pool.add(pb.x, 0.05, pb.z, 3.0, c); }
          }
        }
      const geo = (g) => {
        const q = new Zt();
        q.setAttribute("position", new Vt(g.pos, 3));
        q.setAttribute("aCor", new Vt(g.cor, 3));
        q.setAttribute("aCol", new Vt(g.col, 3));
        q.setIndex(g.idx);
        return q;
      };
      const opts = { transparent: !0, depthWrite: !1, blending: 2 };
      const lamps = new Wt(geo(glow), Ds({}, `
        varying vec2 vC; varying vec3 vCol;
        void main(){ float r = length(vC); if (r > 1.0) discard;
          float core = smoothstep(0.42, 0.3, r), halo = exp(-r * r * 6.0);
          vec3 c = vCol * halo * 2.2 + mix(vCol, vec3(1.0, 0.95, 0.82), 0.45) * core * 2.4;
          gl_FragColor = vec4(c, 1.0); }`, `
        attribute vec3 aCor, aCol; varying vec2 vC; varying vec3 vCol;
        void main(){ vC = aCor.xy; vCol = aCol; vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.xy += aCor.xy * aCor.z; gl_Position = projectionMatrix * mv; }`, opts));
      const pools = new Wt(geo(pool), Ds({}, `
        varying vec2 vC; varying vec3 vCol;
        void main(){ float r = length(vC); if (r > 1.0) discard; gl_FragColor = vec4(vCol * exp(-r * r * 3.0) * 0.75, 1.0); }`, `
        attribute vec3 aCor, aCol; varying vec2 vC; varying vec3 vCol;
        void main(){ vC = aCor.xy; vCol = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(aCor.x, 0.0, aCor.y) * aCor.z, 1.0); }`, opts));
      const posts = new Wt(geo(post), Ds({}, `
        varying vec2 vC; varying vec3 vCol;
        void main(){ if (abs(vC.x) > 0.09) discard; gl_FragColor = vec4(invGrade(vCol), 1.0); }`, `
        attribute vec3 aCor, aCol; varying vec2 vC; varying vec3 vCol;
        void main(){ vC = aCor.xy; vCol = aCol; vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.xy += aCor.xy * aCor.z; gl_Position = projectionMatrix * mv; }`));
      posts.frustumCulled = !1;
      this.scene.add(posts);
      lamps.frustumCulled = pools.frustumCulled = !1;
      pools.renderOrder = 2;
      lamps.renderOrder = 3;
      this.scene.add(pools, lamps);
      this.lanterns = [pools, lamps, posts];
    }
    place(t, e) {
      let n = new Yt(),
        s = new xe(),
        r = new nn();
      this.camera.getWorldDirection(Fp);
      let a = -Fp.z * 0.26 + -Fp.x * 0.16,
        l = Fp.x * 0.26 + -Fp.z * 0.16;
      (this.runners.forEach((c, h) => {
        let u = (c.s = c.pos * pn),
          d = (c.lat = c.x),
          f = this.track.at(u, d, c.wpos),
          p = f.a,
          m = c.pose != null,
          g = m
            ? p + c.pose
            : p - Math.atan2(c.vx ?? 0, Math.max(c.v * pn, 3)) * 0.9;
        ((c.heading = e
          ? m
            ? g
            : p
          : c.heading + (g - c.heading) * Math.min(1, t * 8)),
          (c.lean = e ? 0 : (c.lean ?? 0) * Math.exp(-t * 5)),
          c.a.root.position.copy(f),
          (c.a.root.rotation.y = c.heading),
          (c.a.root.rotation.z = (c.lean ?? 0) * 0.42),
          r.set(0, c.heading, 0),
          s.setFromEuler(r),
          n.compose(o3.set(f.x + a, 0.015, f.z + l), s, PD.set(0.74, 1, 1.25)),
          this.shadows.setMatrixAt(h, n));
      }),
        (this.shadows.instanceMatrix.needsUpdate = !0));
    }
    openGate(t) {
      this.gateOpen = t;
      for (let e of this.doors) e.rotation.y = e.sd * t * 1.75;
    }
    update(t, e = t) {
      ((this.t += t), (this.clock += e));
      let n = this.camera,
        s = this.cam;
      if ((n.position.copy(s.pos), this.shake > 0)) {
        let r = (this.shake * 0.25 * s.fov) / 30;
        ((n.position.x += Math.sin(this.clock * 61) * r),
          (n.position.y += Math.sin(this.clock * 47 + 1.3) * r),
          (this.shake = Math.max(0, this.shake - e * 2.4)));
      }
      (n.lookAt(s.look),
        ho(this, "kick", this.fovKick, 40, e),
        (n.fov = s.fov + this.kick),
        (this.fovKick *= Math.exp(-e * 5)),
        n.updateProjectionMatrix(),
        n.updateMatrixWorld(),
        (this.nearCut.value =
          Math.hypot(s.pos.x - s.look.x, s.pos.z - s.look.z) - 3),
        this.cyl.position.set(
          n.position.x,
          s.pos.y - Math.tan(Re.degToRad(s.drop || 0)) * 380,
          n.position.z,
        ),
        this.fx.update(t, n));
    }
    setSize(t, e) {
      ((this.camera.aspect = t / e), this.camera.updateProjectionMatrix());
    }
  };
}
