// systems/fields — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { Ge, Ue, Vt, Wt, Zt, ue, yt } from "../vendor/three-runtime.js";
import { Rs, un } from "../scenes/postprocessing.js";
import { Jh, tc, vp } from "../scenes/lighting.js";
import { CROP_TYPES, initCatalog } from "../data/catalog.js";
import { fc, rr } from "../platform/image-loading.js";
var Zp, Jp, Za, aA, Tu, UU, OU, ox, zU, HU, ax, lA;
function aM(i, t, e, n, s, r, o, a, l = [i, t, e, n]) {
  let c = [],
    h = (t - i) / s,
    u = (n - e) / r;
  for (let d = r - 1; d >= 0; d--)
    for (let f = 0; f < s; f++) {
      let p = i + f * h,
        m = e + d * u,
        g = [];
      for (let y = a - 1; y >= 0; y--)
        for (let w = 0; w < o; w++)
          g.push(
            Za(
              p + ox + ((h - 2 * ox) * (w + 0.5)) / o,
              m + ox + ((u - 2 * ox) * (y + 0.5)) / a,
            ),
          );
      let [v, x] = Za(p + h / 2, m + u / 2),
        b = [p + Tu, p + h - Tu, m + Tu, m + u - Tu];
      c.push({
        cards: g,
        x: v,
        z: x,
        box: b,
        far: Za(p + h / 2, m + u - Tu),
        corners: [
          Za(b[0], b[2]),
          Za(b[1], b[2]),
          Za(b[1], b[3]),
          Za(b[0], b[3]),
        ],
        level: -1,
        t: 0,
      });
    }
  return (
    (c.size = {
      u0: i,
      u1: t,
      v0: e,
      v1: n,
      pu: s,
      pv: r,
      soil: l,
    }),
    c
  );
}
function BU(
  i,
  { u0: t, u1: e, v0: n, v1: s, pu: r, pv: o, soil: [a, l, c, h] },
) {
  let d = [
      [a - 0.14, c - 0.14],
      [l + 0.14, c - 0.14],
      [l + 0.14, h + 0.14],
      [a - 0.14, h + 0.14],
    ].map(([v, x]) => {
      let [b, y] = Za(v, x);
      return [b, 0.012, y];
    }),
    f = new Zt();
  (f.setAttribute("position", new Vt(d.flat(), 3)),
    f.setIndex([0, 1, 2, 0, 2, 3]));
  let p = {
      ...i.U,
      tSoil: {
        value: i.t.soil,
      },
      uC: {
        value: new yt((t + e) / 2, (n + s) / 2),
      },
      uSC: {
        value: new yt((a + l) / 2 - (t + e) / 2, (c + h) / 2 - (n + s) / 2),
      },
      uHalf: {
        value: new yt((l - a) / 2, (h - c) / 2),
      },
      uCell: {
        value: new yt((e - t) / r, (s - n) / o),
      },
      uN: {
        value: new yt(r, o),
      },
    },
    m = new ue({
      uniforms: p,
      transparent: !0,
      depthWrite: !1,
      vertexShader:
        "varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
      fragmentShader: `
      #define SOIL_K 2.4
      varying vec3 vW; uniform sampler2D tSoil, tLM; uniform vec2 uC, uSC, uHalf, uCell, uN;
      ${Jh}${un}${tc}
      float box(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r; }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        #define H(a) fract(sin(dot(i + a, vec2(127.1, 311.7))) * 43758.5453)
        return mix(mix(H(vec2(0.0)), H(vec2(1.0, 0.0)), f.x), mix(H(vec2(0.0, 1.0)), H(vec2(1.0)), f.x), f.y); }
      float hgt(vec2 q, float lump){
        vec2 c = (clamp(floor(q / uCell + uN * 0.5), vec2(0.0), uN - 1.0) + 0.5 - uN * 0.5) * uCell, d = q - c;
        float s = box(d, uCell * 0.5 - ${Tu.toFixed(3)}, ${UU.toFixed(3)}) + (lump - 0.5) * 0.09;
        float top = 1.0 - smoothstep(-0.1, 0.0, s), ridge = 0.5 + 0.5 * cos(d.y / uCell.y * ${(OU * Math.PI * 2).toFixed(3)});
        return top * (0.74 + 0.26 * ridge * (1.0 - smoothstep(-0.2, -0.08, s))) + top * (lump - 0.5) * 0.12;
      }
      void main(){
        vec2 p = vW.xz, muv = mapUV(p), q = vec2(p.x - p.y, -p.x - p.y) / ${(Zp * Jp).toFixed(5)} - uC;
        float lump = n2(q * 7.0) * 0.6 + n2(q * 17.0) * 0.4; // the rim of a bed is clods, not a ruled line
        float e = 0.02, h = hgt(q, lump), hu = hgt(q + vec2(e, 0.0), lump) - hgt(q - vec2(e, 0.0), lump), hv = hgt(q + vec2(0.0, e), lump) - hgt(q - vec2(0.0, e), lump);
        float grain = dot(texture2D(tSoil, p / 2.4).rgb, vec3(0.333)) * SOIL_K; // the map's own soil, kept for its grain; the colours are the field's
        vec3 c = mix(vec3(0.14, 0.052, 0.018), vec3(0.36, 0.14, 0.042), h) * mix(0.7, 1.3, grain) * (0.82 + 0.36 * n2(q * 31.0)) * clamp(1.0 + (hu * 0.6 - hv) * 4.8, 0.56, 1.55);
        float a = 1.0 - smoothstep(-0.05, 0.13, box(q - uSC, uHalf, 0.1));
        gl_FragColor = vec4(invGrade(c) * lmDec(texture2D(tLM, muv).rgb) * shadowAt(vW), a);
      }`,
    }),
    g = new Wt(f, m);
  return ((g.frustumCulled = !1), (g.renderOrder = -5), i.scene.add(g), g);
}
export { aM, BU, Zp, Jp, Za, aA, Tu, UU, OU, ox, zU, HU, ax, lA };
export function initialize() {
  lA = oe(() => {
    Ue();
    initCatalog();
    fc();
    vp();
    Rs();
    ((Zp = Math.SQRT2),
      (Jp = 0.88),
      (Za = (i, t) => [((i - t) / Zp) * Jp, (-(i + t) / Zp) * Jp]),
      (aA = [0.27, 0.4, 0.52]),
      (Tu = 0.09),
      (UU = 0.14),
      (OU = 4),
      (ox = 0.2));
    ((zU = (i) => Math.max(0, Math.min(1, i))),
      (HU = (i) => {
        let t = i - 1;
        return 1 + t * t * (2.7 * t + 1.7);
      }),
      (ax = class {
        constructor(t) {
          this.ctx = t;
          let e = t.ranch.world,
            n = e.cropMesh?.geometry;
          if (n) {
            let a = n.attributes.aZ,
              l = e.map.carrots.length + e.map.wheat.length;
            for (let c = 0; c < l; c++) a.setXY(c, 0, 0);
            a.needsUpdate = !0;
          }
          ((this.F = {
            field1: aM(
              2.02,
              5.65,
              -3.5,
              -0.25,
              3,
              2,
              3,
              2,
              [2.02, 5.65, -3.8, -0.25],
            ),
            field2: aM(
              5.05,
              8.65,
              1.84,
              4.24,
              4,
              2,
              2,
              2,
              [5.05, 8.65, 1.5, 4.24],
            ),
            field3: aM(8.78, 12.41, -7.64, -5.16, 4, 2, 2, 2),
          }),
            (this.beds = Object.values(this.F).map((a) => BU(e, a.size))));
          let s = [
            [0, 1],
            [0, 0.34],
            [-1, 0],
            [0, 1],
            [0, 0.34],
            [-1, 0],
          ];
          (this.F.field1.forEach((a, l) => {
            let [c, h] = s[l];
            ((a.level = c), c >= 0 && (a.t = CROP_TYPES[c].grow * h));
          }),
            (this.asleep = !0),
            (this.all = Object.values(this.F).flat()));
          if (t.st.d3 || t.st.original) {
            for (const [field, plots] of Object.entries(this.F))
              plots.forEach((plot, index) => {
                const saved = t.st.plots?.[field]?.[index];
                plot.level = saved?.level ?? -1;
                plot.plantedAt = saved?.plantedAt ?? 0;
                plot.t =
                  plot.level < 0
                    ? 0
                    : Math.max(0, (t.now() - plot.plantedAt) / 1000);
              });
          }
          let r = this.all.reduce((a, l) => a + l.cards.length, 0),
            o = [];
          for (let a of this.all)
            for (let [l, c] of a.cards)
              ((a.base ??= o.length),
                o.push({
                  x: l,
                  z: c,
                  y: -0.02,
                  w: 0,
                  h: 0,
                  rect: [0, 0, 1 / 6, 1],
                  r: l,
                }));
          ((this.n = r),
            (this.mesh = e.spriteMesh(o, {
              lean: 0.55,
              sway: 0.03,
              order: 2,
            })),
            this.loadAtlas(),
            (this.last = -1),
            this.repaint(),
            setInterval(() => this.tick(0.25), 250));
        }
        loadAtlas() {
          let t = this.ctx.ranch.world;
          rr("./img/feature/crops.webp").then((e) => {
            if (!e) return;
            let n = t.atlas,
              s = new Ge(e);
            ((s.colorSpace = n.colorSpace),
              (s.flipY = n.flipY),
              (s.anisotropy = n.anisotropy),
              (s.premultiplyAlpha = n.premultiplyAlpha),
              (s.needsUpdate = !0),
              (this.mesh.material.uniforms.tAtlas.value = s));
          });
        }
        stageOf(t) {
          if (t.level < 0) return -1;
          let e = t.t / CROP_TYPES[t.level].grow;
          return e >= 1 ? 2 : e > 0.62 ? 1 : 0;
        }
        repaint(t = performance.now()) {
          let e = this.mesh.geometry,
            n = e.attributes.aZ,
            s = e.attributes.aQ,
            r = e.attributes.aP,
            o = !1;
          for (let a of this.all) {
            let l = this.stageOf(a),
              c = a.anim,
              h = c ? (t - c.t0) / c.ms : 1;
            (c && h > 1.6 ? (a.anim = null) : c && (o = !0),
              a.cards.forEach((u, d) => {
                let f = a.base + d,
                  p = a.anim ? zU(h * 1.25 - d * 0.08) : 1;
                if ((r.setY(f, -0.02), a.anim?.out)) {
                  r.setY(f, -0.02 + Math.sin(p * Math.PI) * 0.34);
                  let v = c.w * (1 - p * p * p);
                  (n.setXY(f, v, v),
                    s.setXYZW(f, c.cell / 6, 0, (c.cell + 1) / 6, 1));
                  return;
                }
                if (l < 0) {
                  n.setXY(f, 0, 0);
                  return;
                }
                let m = l === 0 ? 0 : l === 1 ? 1 : 2 + a.level,
                  g = aA[l] * HU(p);
                (n.setXY(f, g, g), s.setXYZW(f, m / 6, 0, (m + 1) / 6, 1));
              }));
          }
          return ((n.needsUpdate = s.needsUpdate = r.needsUpdate = !0), o);
        }
        animate(t, e) {
          if (
            ((t.anim = {
              t0: performance.now(),
              ms: 460,
              ...e,
            }),
            this.raf)
          )
            return;
          let n = () => {
            this.raf = this.repaint() ? requestAnimationFrame(n) : 0;
          };
          this.raf = requestAnimationFrame(n);
        }
        tick(t) {
          if (!this.asleep || this.ctx.st.d3 || this.ctx.st.original?.started)
            for (let e of this.all) {
              if (e.level < 0) continue;
              let n = this.stageOf(e);
              ((e.t =
                this.ctx.st.d3 || this.ctx.st.original
                  ? Math.max(0, (this.ctx.now() - e.plantedAt) / 1000)
                  : e.t + t),
                this.stageOf(e) !== n &&
                  (this.animate(e), this.stageOf(e) === 2 && this.onRipe?.(e)));
            }
        }
        ripe(t) {
          return this.F[t].filter((e) => this.stageOf(e) === 2).length;
        }
        at(t, e, n, s = 0.08) {
          let [r, o] = [(e - n) / (Zp * Jp), -(e + n) / (Zp * Jp)];
          return (
            this.F[t].find(
              ({ box: a }) =>
                r > a[0] - s && r < a[1] + s && o > a[2] - s && o < a[3] + s,
            ) ?? null
          );
        }
        plant(t, e) {
          return t.level >= 0
            ? !1
            : ((t.level = e),
              (t.t = 0),
              (t.plantedAt = this.ctx.now?.() ?? Date.now()),
              this.animate(t),
              !0);
        }
        snapshot() {
          return Object.fromEntries(
            Object.entries(this.F).map(([id, plots]) => [
              id,
              plots.map((p) => ({
                level: p.level,
                plantedAt: p.plantedAt || 0,
              })),
            ]),
          );
        }
        pull(t) {
          if (this.stageOf(t) !== 2) return null;
          let e = t.level;
          return (
            (t.level = -1),
            (t.t = 0),
            this.animate(t, {
              out: !0,
              cell: 2 + e,
              w: aA[2],
            }),
            e
          );
        }
      }));
  });
}
