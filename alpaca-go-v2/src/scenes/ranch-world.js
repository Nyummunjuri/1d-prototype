// scenes/ranch-world — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import {
  At,
  Be,
  Eo,
  Fi,
  Gt,
  La,
  P,
  Pa,
  Pn,
  Re,
  Ue,
  Ws,
  Wt,
  Ye,
  Yt,
  Ze,
  Zs,
  Zt,
  _e,
  cf,
  ds,
  fi,
  hf,
  ni,
  pi,
  to,
  ue,
  zl,
} from "../vendor/three-runtime.js";
import { Rs, un } from "./postprocessing.js";
import { Bi, Jl, lT } from "../platform/quality.js";
import { Si, initAlpacaModels } from "./alpaca/model.js";
import { Jh, ov, tc, vp } from "./lighting.js";
var bT, WF, Ba, Jb, Qb, av;
export { bT, WF, Ba, Jb, Qb, av };
export function initialize() {
  Ue();
  initAlpacaModels();
  Rs();
  Ue();
  initAlpacaModels();
  vp();
  Jl();
  Ue();
  initAlpacaModels();
  Rs();
  vp();
  Jl();
  bT = "./img/ranch/";
  WF = new to();
  Ba = (i, { srgb: t = !0, repeat: e = !0, mip: n = !0, aniso: s = 8 } = {}) =>
    new Promise((r, o) =>
      WF.load(
        bT + i + ".webp",
        (a) => {
          ((a.colorSpace = t ? Ye : Zs),
            (a.wrapS = a.wrapT = e ? Fi : ni),
            (a.anisotropy = s),
            (a.generateMipmaps = n),
            (a.minFilter = n ? pi : _e),
            r(a));
        },
        void 0,
        o,
      ),
    );
  Jb = {
    "wood-red": "wood-red",
    "wood-pine": "wood-pine",
    "roof-red": "roof-red",
    "roof-blue": "roof-blue",
    metal: "metal",
    hay: "hay",
    stone: "stone",
    "wood-brown": "wood-brown",
    "paint-white": "paint-white",
    bark: "wood-brown",
  };
  Qb = `
uniform float uCut;
void sightCut(){
  if (uCut <= 0.0) return;
  float b = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  if (1.0 / gl_FragCoord.w < uCut + (b - 0.5) * 0.5) discard;
}`;
  av = class {
    constructor(t, e, n) {
      ((this.r = t),
        (this.scene = e),
        (this.shadow = n),
        (this.time = {
          value: 0,
        }),
        (this.trim = {
          value: new P(0, 0, 0.01),
        }),
        (this.camUp = {
          value: new P(0, 1, 0),
        }),
        (this.camRight = {
          value: new P(1, 0, 0),
        }));
    }
    async load() {
      let t = [
          "grass",
          "dirt",
          "soil",
          "sand",
          "water",
          ...new Set(Object.values(Jb)),
        ],
        e = {};
      await Promise.all(
        t.map(async (p) => {
          e[p] = await Ba("t-" + p);
        }),
      );
      let [n, s, r, o, a, l, c, h, u, d] = await Promise.all([
        fetch(bT + "map.json").then((p) => p.json()),
        fetch("./models/ranch-head.json").then((p) => p.json()),
        fetch("./models/ranch-mesh.glb").then((p) => p.arrayBuffer()),
        Ba("atlas", {
          repeat: !1,
        }),
        Ba("leaf-soft", {
          srgb: !1,
          repeat: !1,
        }),
        Ba("sign", {
          repeat: !1,
        }),
        Ba("sky", {
          repeat: !1,
          mip: !1,
        }),
        Ba("mask", {
          srgb: !1,
          repeat: !1,
          mip: !1,
          aniso: 1,
        }),
        Ba("lm-ground", {
          srgb: !1,
          repeat: !1,
          mip: !1,
          aniso: 1,
        }),
        Ba("lm-static", {
          srgb: !1,
          repeat: !1,
          mip: !1,
          aniso: 1,
        }),
      ]);
      ((this.map = n),
        (this.t = e),
        (this.atlas = o),
        (this.leaf = a),
        (this._lm = d),
        (this.cut = {
          value: 0,
        }),
        (this.U = {
          uG: {
            value: n.G,
          },
          tGrass: {
            value: e.grass,
          },
          tMask: {
            value: h,
          },
          tLM: {
            value: u,
          },
          uShadow: {
            value: this.shadow.texture,
          },
          uShadowVP: {
            value: this.shadow.vp,
          },
          uShadowK: {
            value: 0.62,
          },
        }),
        this.buildSky(c),
        this.buildGround(),
        this.buildStatic(s, r, l),
        this.buildTrees(),
        this.buildSprites());
      let f = (this.grassK = Bi ? lT : 1);
      return (
        (this.bladeA = ov(this, {
          count: Math.round(36e3 * f),
          size: [5.4, 4.8],
          seed: 7,
        })),
        (this.bladeB = ov(this, {
          count: Math.round(22e3 * f),
          size: [16, 13],
          wide: 2.1,
          tall: 1.5,
          seed: 3,
        })),
        (this.tufts = ov(this, {
          tufts: n.tufts,
          seed: 5,
        })),
        this.scene.add(this.bladeA, this.bladeB, this.tufts),
        (this.halos = []),
        this
      );
    }
    buildSky(t) {
      let s = new ds(210, 210, 112, 48, 1, !0, -0.975 + Math.PI, 1.95);
      s.translate(0, 50, 0);
      let r = new ue({
          side: Pn,
          depthWrite: !1,
          uniforms: {
            t: {
              value: t,
            },
          },
          vertexShader:
            "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position + vec3(cameraPosition.x, 0.0, cameraPosition.z), 1.0); }",
          fragmentShader: `varying vec2 vUv; uniform sampler2D t; ${un} void main(){ gl_FragColor = vec4(invGrade(texture2D(t, vec2(1.0 - vUv.x, vUv.y)).rgb), 1.0); }`,
        }),
        o = new Wt(s, r);
      ((o.frustumCulled = !1),
        (o.renderOrder = -10),
        this.scene.add(o),
        (this.scene.background = new At(0.17, 0.46, 0.82)));
    }
    buildGround() {
      let { t } = this,
        e = new Be(640, 640);
      e.rotateX(-Math.PI / 2);
      let n = {
          ...this.U,
          tDirt: {
            value: t.dirt,
          },
          tSoil: {
            value: t.soil,
          },
          tSand: {
            value: t.sand,
          },
          uHaze: {
            value: new At(0.5, 0.72, 0.22),
          },
        },
        s = new ue({
          uniforms: n,
          vertexShader:
            "varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
          fragmentShader: `
        varying vec3 vW; uniform sampler2D tGrass, tDirt, tSoil, tSand, tMask, tLM; uniform vec3 uHaze;
        ${Jh}${un}${tc}
        void main(){
          vec2 p = vW.xz, muv = mapUV(p);
          vec3 m = texture2D(tMask, muv).rgb;
          vec3 g0 = texture2D(tGrass, p / 3.6).rgb, g1 = texture2D(tGrass, p.yx / 9.7 + 0.37).rgb;
          float mac = texture2D(tGrass, p / 47.0).g;
          vec3 g = mix(g0, g1, 0.38) * mix(0.88, 1.12, smoothstep(0.22, 0.42, mac));
          float h = (g0.g - 0.32) * 0.7;
          float kd = smoothstep(0.42, 0.6, m.r + h), ks = smoothstep(0.42, 0.58, m.g + h * 0.4), kb = smoothstep(0.42, 0.6, m.b + h);
          vec3 c = mix(g, texture2D(tDirt, p / 3.3).rgb, kd);
          c = mix(c, texture2D(tSand, p / 3.0).rgb, kb);
          c = mix(c, texture2D(tSoil, p / 2.4).rgb, ks);
          float far = smoothstep(46.0, 150.0, length(p - cameraPosition.xz));
          c = mix(c, uHaze, far);
          gl_FragColor = vec4(invGrade(c) * lmDec(texture2D(tLM, muv).rgb) * shadowAt(vW), 1.0);
        }`,
        }),
        r = new Wt(e, s);
      ((r.frustumCulled = !1), (r.renderOrder = -6), this.scene.add(r));
    }
    buildStatic(t, e, n) {
      let s = this.t;
      for (let r of t.parts) {
        let o = r.count,
          a = new Zt();
        (a.setAttribute(
          "position",
          new Gt(new Float32Array(e, r.offset, o * 3), 3),
        ),
          a.setAttribute(
            "uv",
            new Gt(new Float32Array(e, r.offset + o * 12, o * 2), 2),
          ),
          a.setAttribute(
            "aLM",
            new Gt(new Float32Array(e, r.offset + o * 20, o * 2), 2),
          ));
        let l = !Jb[r.name] && r.name !== "sign",
          c = r.name === "water",
          h = new At("#" + t.colors[r.name]),
          u = {
            tLM: {
              value: null,
            },
            tTile: {
              value: c
                ? s.water
                : r.name === "sign"
                  ? n
                  : s[Jb[r.name]] || null,
            },
            uCol: {
              value: h,
            },
            uTint: {
              value: r.name === "bark" ? 0.95 : 1,
            },
            uSat: {
              value: r.name === "bark" ? 0.45 : 1,
            },
            uCut: this.cut,
            uFloor: {
              // v2: brown wood (the water trough) also gets a 0.5 floor, like bark: its black light-map
              // spots shimmered in close-ups.
              value: r.name === "dark" ? 0.75 : r.name === "bark" || r.name === "wood-brown" ? 0.5 : 0.1,
            },
            uTime: this.time,
          },
          d = new ue({
            uniforms: u,
            defines: {
              ...(l && !c
                ? {
                    FLAT: 1,
                  }
                : {}),
              ...(c
                ? {
                    WATER: 1,
                  }
                : {}),
            },
            vertexShader:
              "attribute vec2 aLM; varying vec2 vUv, vL; varying vec3 vW; void main(){ vUv = uv; vL = aLM; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
            fragmentShader: `
          varying vec2 vUv, vL; varying vec3 vW; uniform sampler2D tLM, tTile; uniform vec3 uCol; uniform float uTint, uTime, uFloor, uSat;
          ${un}${Qb}
          vec3 lmDec(vec3 c){ return pow(c, vec3(2.2)) * 1.5; }
          void main(){
            sightCut();
            vec3 l = max(lmDec(texture2D(tLM, vL).rgb), vec3(uFloor));
            #ifdef FLAT
              vec3 c = uCol;
            #elif defined(WATER)
              vec3 c = texture2D(tTile, vW.xz / 4.6 + vec2(uTime * 0.012, uTime * 0.007)).rgb * 0.62 + texture2D(tTile, vW.zx / 3.1 - vec2(uTime * 0.01, -uTime * 0.013)).rgb * 0.46;
              l = mix(vec3(1.0), l, 0.55);
            #else
              vec3 c = texture2D(tTile, vUv).rgb * uTint;
              c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, uSat);
            #endif
            gl_FragColor = vec4(invGrade(c) * l, 1.0);
          }`,
          });
        u.tLM.value = this._lm;
        let f = new Wt(a, d);
        ((f.frustumCulled = !1), (f.name = r.name), this.scene.add(f));
      }
    }
    spriteMesh(
      t,
      {
        lean: e = 0.7,
        flat: n = !1,
        sway: s = 0,
        order: r = 2,
        floor: o = 0.42,
      },
    ) {
      let a = t.length,
        l = new Be(1, 1, 1, 4);
      l.translate(0, 0.5, 0);
      let c = new fi();
      ((c.index = l.index), c.setAttribute("position", l.attributes.position));
      let h = new Float32Array(a * 3),
        u = new Float32Array(a * 3),
        d = new Float32Array(a * 4);
      (t.forEach((g, v) => {
        (h.set([g.x, g.y ?? 0, g.z], v * 3),
          u.set([g.w, g.h, g.r ?? 0], v * 3),
          d.set(g.rect, v * 4));
      }),
        c.setAttribute("aP", new Ze(h, 3)),
        c.setAttribute("aZ", new Ze(u, 3)),
        c.setAttribute("aQ", new Ze(d, 4)),
        (c.instanceCount = a));
      let f = {
          ...this.U,
          tAtlas: {
            value: this.atlas,
          },
          uTime: this.time,
          uUpC: this.camUp,
          uRightC: this.camRight,
          uLean: {
            value: e,
          },
          uSway: {
            value: s,
          },
          uFlat: {
            value: n ? 1 : 0,
          },
          uFloor: {
            value: o,
          },
          uTrim: this.trim,
        },
        p = new ue({
          uniforms: f,
          alphaToCoverage: !0,
          vertexShader: `
        attribute vec3 aP, aZ; attribute vec4 aQ;
        uniform vec3 uUpC, uRightC; uniform float uLean, uSway, uTime, uFlat, uFloor; uniform vec3 uTrim; uniform sampler2D tLM;
        varying vec2 vUv; varying vec3 vL;
        ${Jh}
        void main(){
          vec3 up = normalize(mix(mix(vec3(0.0, 1.0, 0.0), uUpC, uLean), vec3(0.0, 0.0, -1.0), uFlat * 0.72));
          float h = position.y;
          float s = sin(uTime * 1.5 + aP.x * 1.3 + aP.z * 1.1 + aZ.z * 6.0) * uSway * h * h;
          float tr = smoothstep(uTrim.z * 0.5, uTrim.z * 1.3, trimD(aP.xz, uTrim));
          vec3 side = mix(uRightC, vec3(1.0, 0.0, 0.0), uFlat); // standing cards face the lens; ones lying flat keep to the map
          vec3 p = aP + side * (position.x * aZ.x + s) * tr + up * (h * aZ.y) * tr;
          vUv = mix(aQ.xy, aQ.zw, vec2(position.x + 0.5, h));
          vL = max(lmDec(textureLod(tLM, mapUV(aP.xz), 0.0).rgb), vec3(uFloor));
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
          fragmentShader: `
        varying vec2 vUv; varying vec3 vL; uniform sampler2D tAtlas;
        ${un}
        void main(){ vec4 c = texture2D(tAtlas, vUv); if (c.a < 0.08) discard; gl_FragColor = vec4(invGrade(c.rgb) * vL, smoothstep(0.2, 0.6, c.a)); }`,
        }),
        m = new Wt(c, p);
      return (
        (m.frustumCulled = !1),
        (m.renderOrder = r),
        this.scene.add(m),
        m
      );
    }
    buildSprites() {
      let t = this.map,
        e = t.atlas,
        n = (c) => e[c].slice(0, 4),
        s = (c) => e[c][4],
        r = (c, h, u, d, f, p, m) =>
          c.push({
            x: u,
            z: d,
            y: p,
            w: f,
            h: f / s(h),
            rect: n(h),
            r: m,
          }),
        o = [];
      for (let [c, h, u, d] of t.flowers) r(o, "flower" + u, c, h, d, 0, h);
      this.lowCards = this.spriteMesh(o, {
        lean: 0.75,
        sway: 0.02,
      });
      let a = [];
      for (let [c, h, u] of t.carrots)
        r(a, "carrot", c, h, 0.5 + u * 0.08, -0.03, u);
      for (let [c, h, u] of t.wheat) r(a, "wheat", c, h, 0.44 + u * 0.1, 0, u);
      for (let [c, h, u] of t.baskets) r(a, "basket", c, h, u * 1.05, 0, 0);
      this.cropMesh = this.spriteMesh(a, {
        lean: 0.6,
        sway: 0.03,
      });
      let l = [];
      for (let [c, h, u, d] of t.lilies)
        r(l, "lily" + u, c, h, d * 1.1, 0.05, c);
      this.spriteMesh(l, {
        lean: 0.6,
        flat: !0,
        order: 1,
        floor: 1,
      });
    }
    buildTrees() {
      let t = this.map,
        e = 0.88,
        n = Math.SQRT2,
        s = (C, I) => [((C - I) / n) * e, (-(C + I) / n) * e],
        r = 91,
        o = () => ((r = (r * 16807) % 2147483647), (r & 268435455) / 268435455),
        a = [];
      for (let [C, I, L] of t.trees) {
        let k = o(),
          B = 0.75 * L * e,
          H = 3.1 * L * e;
        for (let [q, z, G, O] of [
          [0, 0, 2, 1.1],
          [0.5, -0.2, 1.6, 0.78],
          [-0.5, 0.2, 1.5, 0.82],
        ]) {
          let [$, K] = s(q * L, z * L);
          a.push([C + $, G * L * e, I + K, O * L * e, k, B, H]);
        }
      }
      for (let [C, I, L] of t.bushes) {
        let k = o(),
          B = L * 0.36,
          H = 0,
          q = L * 0.72;
        a.push(
          [C, B * 0.8, I, B, k, H, q],
          [C + B * 0.7, B * 0.62, I + B * 0.15, B * 0.72, k, H, q],
          [C - B * 0.72, B * 0.6, I + B * 0.1, B * 0.68, k, H, q],
        );
      }
      let l = `
      uniform vec3 uSun;
      vec3 leafRamp(float l){
        vec3 c = mix(vec3(0.035, 0.17, 0.08), vec3(0.14, 0.43, 0.06), smoothstep(0.08, 0.46, l));
        c = mix(c, vec3(0.33, 0.63, 0.08), smoothstep(0.46, 0.8, l));
        return mix(c, vec3(0.66, 0.8, 0.2), smoothstep(0.82, 1.12, l));
      }`,
        c = new Ws(
          new Eo(1, 2),
          new ue({
            uniforms: {
              uSun: Si.uSunDir,
              uCut: this.cut,
            },
            vertexShader:
              "varying vec3 vN; void main(){ vN = normal; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }",
            fragmentShader: `varying vec3 vN; ${l} ${un}${Qb} void main(){ sightCut(); float l = dot(normalize(vN), uSun) * 0.5 + 0.5; gl_FragColor = vec4(invGrade(leafRamp(l * 0.66)), 1.0); }`,
          }),
          a.length,
        ),
        h = new Yt();
      (a.forEach(([C, I, L, k], B) =>
        c.setMatrixAt(
          B,
          h.makeScale(k * 0.62, k * 0.62, k * 0.62).setPosition(C, I, L),
        ),
      ),
        (c.frustumCulled = !1),
        this.scene.add(c));
      let u = [],
        d = [],
        f = Math.PI * (3 - Math.sqrt(5)),
        p = (C, I, L) => {
          let k = 1 - ((C + 0.5) / I) * 2,
            B = Math.sqrt(1 - k * k),
            H = C * f + L;
          return [Math.cos(H) * B, k, Math.sin(H) * B];
        };
      for (let [C, I, L, k, B, H, q] of a) {
        let z = ($, K, it, et, st, W, Y, j) =>
            $.push([
              K,
              it,
              et,
              st,
              W,
              Y,
              j,
              o(),
              C,
              I,
              L,
              k,
              Re.clamp((it - H) / (q - H), 0, 1),
              B,
              Math.floor(o() * 4),
              o(),
            ]),
          G = Math.round(9 + k * 9);
        for (let $ = 0; $ < G; $++) {
          let [K, it, et] = p($, G, k * 3);
          it * 0.55 + et * 0.83 > -0.3 &&
            z(
              d,
              C + K * k * 0.74,
              I + it * k * 0.74,
              L + et * k * 0.74,
              k * 1.5,
              K,
              it,
              et,
            );
        }
        let O = Math.round(5 + k * 5);
        for (let $ = 0; $ < O; $++) {
          let [K, it, et] = p($, O, k * 7);
          if (it * 0.55 + et * 0.83 < -0.45) continue;
          let st = k * (0.42 + o() * 0.14),
            W = C + K * k * 0.62,
            Y = I + it * k * 0.62,
            j = L + et * k * 0.62,
            Mt = Math.round(7 + st * 12);
          for (let _t = 0; _t < Mt; _t++) {
            let [Pt, Xt, rt] = p(_t, Mt, o() * 6.28);
            if (Xt * 0.55 + rt * 0.83 < -0.3) continue;
            let St = W + Pt * st * 0.72,
              Ct = Y + Xt * st * 0.72,
              Lt = j + rt * st * 0.72;
            z(u, St, Ct, Lt, st * (1.15 + o() * 0.5), Pt, Xt, rt);
          }
        }
      }
      let m = new Be(1, 1),
        g = new fi();
      ((g.index = m.index),
        g.setAttribute("position", m.attributes.position),
        g.setAttribute("uv", m.attributes.uv));
      let v = u.length;
      u.push(...d);
      let x = u.length,
        b = new Float32Array(x * 4),
        y = new Float32Array(x * 4),
        w = new Float32Array(x * 4),
        S = new Float32Array(x * 4);
      (u.forEach((C, I) => {
        (b.set(C.slice(0, 4), I * 4),
          y.set(C.slice(4, 8), I * 4),
          w.set(C.slice(8, 12), I * 4),
          S.set(C.slice(12, 16), I * 4));
      }),
        g.setAttribute("aC", new Ze(b, 4)),
        g.setAttribute("aN", new Ze(y, 4)),
        g.setAttribute("aO", new Ze(w, 4)),
        g.setAttribute("aK", new Ze(S, 4)),
        (g.instanceCount = x));
      let E = new ue({
          uniforms: {
            tLeaf: {
              value: this.leaf,
            },
            uSun: Si.uSunDir,
            uUpC: this.camUp,
            uRightC: this.camRight,
            uTime: this.time,
            uCut: this.cut,
          },
          vertexShader: `
        attribute vec4 aC, aN, aO, aK;
        uniform vec3 uUpC, uRightC; uniform float uTime;
        varying vec2 vUv, vQ; varying vec3 vW, vN, vO; varying vec4 vK; varying float vR;
        void main(){
          float a = aN.w * 6.283, c = cos(a), s = sin(a);
          vec2 q = mat2(c, s, -s, c) * position.xy;
          vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), uUpC, 0.85));
          vec3 p = aC.xyz + (uRightC * q.x + up * q.y) * aC.w;
          p.xz += sin(uTime * 1.1 + aC.x * 0.7 + aC.z * 0.5 + aN.w * 6.0) * 0.01 * aC.w;
          vUv = (uv + vec2(mod(aK.z, 2.0), floor(aK.z / 2.0))) * 0.5; vQ = position.xy * 2.0;
          vW = p; vN = aN.xyz; vO = aO.xyz; vR = aO.w; vK = aK;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
          fragmentShader: `
        varying vec2 vUv, vQ; varying vec3 vW, vN, vO; varying vec4 vK; varying float vR;
        uniform sampler2D tLeaf;
        ${l}
        ${un}${Qb}
        void main(){
          sightCut();
          vec3 t = texture2D(tLeaf, vUv).rgb;
          #ifdef FRINGE
          float cov = smoothstep(0.05, 0.5, t.g);
          if (cov < 0.02) discard;
          #else
          float cov = 1.0;
          if (t.g < 0.5) discard;
          #endif
          vec3 C = vW - vO, Ncrown = C / max(length(C), 0.001), V = normalize(cameraPosition - vW);
          vec3 N = normalize(Ncrown * 0.6 + vN * 0.8);
          float wrap = dot(N, uSun) * 0.5 + 0.5;
          float in_ = smoothstep(0.55, 1.0, length(C) / vR);                 // deep inside a crown stays in shadow
          float low = mix(0.68, 1.0, smoothstep(0.0, 0.62, vK.x));            // the underside of the whole tree
          float l = (wrap * 0.9 + 0.06) * mix(0.76, 1.0, in_) * low + (t.r - 0.55) * 0.5;
          vec3 c = leafRamp(l) * mix(vec3(1.1, 1.03, 0.82), vec3(0.9, 1.02, 1.04), vK.y);
          c *= 1.0 + (t.b - 0.5) * vec3(0.26, 0.1, 0.0);
          float rim = pow(1.0 - max(dot(N, V), 0.0), 2.4) * smoothstep(0.25, 0.8, wrap);
          c += vec3(0.2, 0.26, 0.05) * rim;
          gl_FragColor = vec4(invGrade(min(c, vec3(0.8))), cov);
        }`,
        }),
        _ = new Wt(g, E);
      ((_.frustumCulled = !1), this.scene.add(_));
      let A = E.clone();
      ((A.uniforms = E.uniforms),
        (A.defines = {
          FRINGE: 1,
        }),
        Object.assign(A, {
          transparent: !0,
          depthWrite: !1,
          blending: zl,
          blendSrc: La,
          blendDst: Pa,
          blendSrcAlpha: cf,
          blendDstAlpha: hf,
        }));
      let T = new fi();
      ((T.index = g.index),
        (T.attributes = g.attributes),
        (T.instanceCount = v));
      let N = new Wt(T, A);
      ((N.frustumCulled = !1),
        (N.renderOrder = -1),
        this.scene.add(N),
        (this.treeStats = {
          crowns: a.length,
          cards: x,
          edgeCards: v,
        }));
    }
    update(t, e, n, s) {
      ((this.time.value = t),
        this.camUp.value.set(0, 1, 0).applyQuaternion(e.quaternion));
      let r = this.camRight.value
        .set(1, 0, 0)
        .applyQuaternion(e.quaternion)
        .setY(0);
      r.lengthSq() > 1e-6 ? r.normalize() : r.set(1, 0, 0);
      let { smoothstep: o, lerp: a } = Re,
        l = this.bladeA,
        c = this.bladeB,
        h = 1 - o(s, 0.2, 0.42),
        u = 1 - o(s, 0.56, 0.7);
      ((l.visible = h > 0.005),
        (c.visible = u > 0.005),
        (l.U.uShow.value = h),
        (c.U.uShow.value = u),
        l.U.uC.value.set(n.x, n.z - 0.8),
        c.U.uC.value.set(n.x, n.z - a(4.5, 0.8, o(s, 0.25, 0.45))),
        (this.tufts.geometry.instanceCount =
          this.tufts.tuftCount *
          Math.max(2, Math.round((s > 0.8 ? 4 : 11) * this.grassK))));
    }
  };
}
