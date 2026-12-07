// scenes/equipment — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  At,
  Cl,
  De,
  Gt,
  Kr,
  P,
  Pl,
  Ue,
  Vt,
  Wt,
  Xs,
  Yt,
  Zt,
  nn,
  ps,
  qs,
  sn,
  ue,
  xe,
  xr,
  yt,
} from "../vendor/three-runtime.js";
import { Bg, zg } from "../vendor/gltf-loader.js";
import { Si, Yn, initAlpacaModels, sv } from "../scenes/alpaca/model.js";
import { Sv, bs, cu } from "../data/equipment.js";
var Me,
  ci,
  H_,
  gu,
  Nv,
  Ri,
  vu,
  Fv,
  v3,
  x3,
  y3,
  G_,
  WD,
  S3,
  E3,
  qD,
  XD,
  Dv,
  KD,
  yc,
  Uv,
  jD,
  ZD,
  T3,
  A3,
  JD,
  EH,
  Bv;
function _n(i, { closed: t = !1, n: e = 26, m: n = 10, flat: s = 1 } = {}) {
  let r = new Cl(
      i.map((m) => Me(m[0], m[1], m[2])),
      t,
      "catmullrom",
      0.5,
    ),
    o = [],
    a = [],
    l = Me(0.31, 0.77, 0.55),
    c = Me(),
    h = Me(),
    u = Me(),
    d = (m) => {
      let g = m * (i.length - (t ? 0 : 1)),
        v = Math.floor(g) % i.length,
        x = g - Math.floor(g),
        b = t ? (v + 1) % i.length : Math.min(v + 1, i.length - 1);
      return i[v][3] + (i[b][3] - i[v][3]) * x;
    };
  for (let m = 0; m <= (t ? e - 1 : e); m++) {
    let g = m / e;
    (r.getPoint(g, c),
      r.getTangent(g, h),
      l.addScaledVector(h, -l.dot(h)).normalize(),
      u.crossVectors(h, l));
    for (let v = 0; v < n; v++) {
      let x = (v / n) * ci,
        b = Math.cos(x) * d(g),
        y = Math.sin(x) * d(g) * s;
      o.push(
        c.x + l.x * b + u.x * y,
        c.y + l.y * b + u.y * y,
        c.z + l.z * b + u.z * y,
      );
    }
  }
  let f = t ? e : e + 1;
  for (let m = 0; m < e; m++)
    for (let g = 0; g < n; g++) {
      let v = m * n + g,
        x = m * n + ((g + 1) % n),
        b = ((m + 1) % f) * n + g,
        y = ((m + 1) % f) * n + ((g + 1) % n);
      a.push(v, b, x, x, b, y);
    }
  if (!t)
    for (let [m, g] of [
      [0, i[0]],
      [e, i[i.length - 1]],
    ]) {
      let v = o.length / 3;
      o.push(g[0], g[1], g[2]);
      for (let x = 0; x < n; x++) {
        let b = m * n + x,
          y = m * n + ((x + 1) % n);
        m ? a.push(b, y, v) : a.push(y, b, v);
      }
    }
  let p = new Zt();
  return (
    p.setAttribute("position", new Vt(o, 3)),
    p.setIndex(a),
    p.computeVertexNormals(),
    p
  );
}
function qo(
  i,
  { n: t = 44, steps: e = 18, fn: n = null, smooth: s = !0 } = {},
) {
  let r = s
      ? new qs(i.map((h) => new yt(h[0], h[1]))).getPoints(e)
      : i.map((h) => new yt(h[0], h[1])),
    o = [],
    a = [],
    l = r.length;
  for (let h = 0; h < t; h++) {
    let u = (h / t) * ci,
      d = Math.cos(u),
      f = Math.sin(u);
    for (let p of r) {
      let m = Math.max(p.x, 0),
        g = [m * f, p.y, m * d];
      o.push(...(n ? n(g[0], g[1], g[2], u, m) : g));
    }
  }
  for (let h = 0; h < t; h++)
    for (let u = 0; u < l - 1; u++) {
      let d = h * l + u,
        f = d + 1,
        p = ((h + 1) % t) * l + u,
        m = p + 1;
      a.push(d, p, f, f, p, m);
    }
  let c = new Zt();
  return (
    c.setAttribute("position", new Vt(o, 3)),
    c.setIndex(a),
    c.computeVertexNormals(),
    c
  );
}
function Vp(i, t, e = 5) {
  let n = new Xs();
  for (let s = 0; s < e * 2; s++) {
    let r = (s / (e * 2)) * ci + Math.PI / 2,
      o = s % 2 ? t : i,
      a = Math.cos(r) * o,
      l = Math.sin(r) * o;
    s ? n.lineTo(a, l) : n.moveTo(a, l);
  }
  return (n.closePath(), n);
}
function Ov(i, t, e) {
  (Fv.origin.copy(t).addScaledVector(e, WD), Fv.direction.copy(e).negate());
  let n = null,
    s = 1 / 0;
  for (let r = 0; r < i.length; r += 9) {
    if (
      (v3.fromArray(i, r),
      x3.fromArray(i, r + 3),
      y3.fromArray(i, r + 6),
      !Fv.intersectTriangle(v3, x3, y3, !1, G_))
    )
      continue;
    let o = G_.distanceToSquared(Fv.origin);
    o < s && ((s = o), (n = G_.clone()));
  }
  return n;
}
function w3(i, t, e) {
  let n = [];
  for (let s = 0; s < i.length; s += 9) {
    let r = (i[s] + i[s + 3] + i[s + 6]) / 3 - t.x,
      o = (i[s + 1] + i[s + 4] + i[s + 7]) / 3 - t.y,
      a = (i[s + 2] + i[s + 5] + i[s + 8]) / 3 - t.z;
    if (r * r + o * o + a * a < e * e)
      for (let l = 0; l < 9; l++) n.push(i[s + l]);
  }
  return n;
}
function $D(i, t, e) {
  let n = Ov(i, t, e);
  if (!n) throw new Error(`gear: nothing to lie on at ${t.toArray()}`);
  let s = S3(e),
    r = e.clone().cross(s),
    o = w3(i, n, 0.16),
    a = 0.04,
    l = (h, u) =>
      Ov(o, n.clone().addScaledVector(s, h).addScaledVector(r, u), e) ??
      n.clone(),
    c = l(a, 0)
      .sub(l(-a, 0))
      .cross(l(0, a).sub(l(0, -a)))
      .normalize();
  return {
    c: n,
    n: c.lengthSq() > 0.5 ? c : e,
  };
}
function xu(i, t, e, n, s, r, o = {}) {
  let { c: a, n: l } = $D(t, Me(...e), Me(...n).normalize()),
    c = S3(l),
    h = l.clone().cross(c),
    u = s.clone(),
    d = u.attributes.position,
    f = Me(),
    p = 0;
  for (let g = 0; g < d.count; g++)
    p = Math.max(p, Math.hypot(d.getX(g), d.getY(g)));
  let m = w3(t, a, p * 1.3 + 0.08);
  for (let g = 0; g < d.count; g++) {
    f.copy(a).addScaledVector(c, d.getX(g)).addScaledVector(h, d.getY(g));
    let v = Ov(m, f, l) ?? f;
    d.setXYZ(
      g,
      v.x + l.x * d.getZ(g),
      v.y + l.y * d.getZ(g),
      v.z + l.z * d.getZ(g),
    );
  }
  return (u.computeVertexNormals(), i.put(u, r, o));
}
function W_(i, t, { rings: e = 4, seg: n = 20, sink: s = 0.004 } = {}) {
  let r = [0, 0, t],
    o = [];
  for (let l = 1; l <= e; l++) {
    let c = ((l / e) * Math.PI) / 2,
      h = Math.sin(c),
      u = (t + s) * Math.cos(c) - s;
    for (let d = 0; d < n; d++) {
      let f = (d / n) * ci,
        p = i(f) * h;
      r.push(Math.sin(f) * p, Math.cos(f) * p, u);
    }
  }
  for (let l = 0; l < n; l++) o.push(0, 1 + ((l + 1) % n), 1 + l);
  for (let l = 0; l < e - 1; l++)
    for (let c = 0; c < n; c++) {
      let h = 1 + l * n + c,
        u = 1 + l * n + ((c + 1) % n),
        d = h + n,
        f = u + n;
      o.push(h, u, d, u, f, d);
    }
  let a = new Zt();
  return (
    a.setAttribute("position", new Vt(r, 3)),
    a.setIndex(o),
    a.computeVertexNormals(),
    a
  );
}
function b3(i, t, e, n, s, r, o, a, l, c, h, u = {}) {
  let d = new xe().setFromEuler(new nn(...(u.r || [0, 0, 0]), "YXZ")),
    f = E3(c, c * 0.2, {
      seg: 18,
    });
  for (let p of l) {
    let m = Me(...p).normalize(),
      g = Me(m.x * r, m.y * o, m.z * a).applyQuaternion(d),
      v = Me(m.x / r, m.y / o, m.z / a)
        .normalize()
        .applyQuaternion(d);
    xu(i, t, [e + g.x, n + g.y, s + g.z], v, f, h, {
      gloss: 0.2,
    });
  }
}
function YD(i, t, e, n, s, r, o, a) {
  i.put(
    _n(
      [
        [t, e, n, a],
        [t + (s - t) * 0.5, e + (r - e) * 0.5, n + (o - n) * 0.5, a * 0.72],
        [s, r, o, a * 0.08],
      ],
      {
        n: 12,
        m: 10,
      },
    ),
    16091679,
    {
      gloss: 0.35,
    },
  );
  let l = Me(t - s, e - r, n - o).normalize();
  for (let c of [-1, 0, 1])
    i.put(
      _n(
        [
          [t, e, n, a * 0.34],
          [
            t + l.x * a * 1.1 + c * a * 0.55,
            e + l.y * a * 1.1,
            n + l.z * a * 1.1,
            a * 0.3,
          ],
          [t + l.x * a * 2 + c * a, e + l.y * a * 2, n + l.z * a * 2, a * 0.03],
        ],
        {
          n: 8,
          m: 6,
        },
      ),
      4568127,
    );
}
function _3(i, t) {
  for (let e = 0; e < 6; e++) {
    let n = 0.1 + e * 0.27,
      s = 0.44 - e * 0.042,
      r = t * 0.19,
      o = 0.66 - e * 0.016,
      a = 0.08 - e * 0.012;
    i.put(
      _n(
        [
          [r, o, a, 0.03],
          [
            r + t * s * 0.55 * Math.cos(n),
            o + s * 0.55 * Math.sin(n) + 0.035,
            a - 0.07,
            0.066,
          ],
          [r + t * s * Math.cos(n), o + s * Math.sin(n), a - 0.15, 0.014],
        ],
        {
          n: 14,
          m: 8,
          flat: 0.42,
        },
      ),
      e % 2 ? 15460076 : gu,
      {
        gloss: 0.12,
      },
    );
  }
}
function M3(i, t) {
  let e = new Xs(),
    n = [0.5, 0.2],
    s = [
      [0.36, -0.08],
      [0.2, -0.09],
      [0.06, -0.04],
    ];
  (e.moveTo(0, 0.09), e.quadraticCurveTo(0.2, 0.26, n[0], n[1]));
  let r = n;
  for (let c of s)
    (e.quadraticCurveTo(
      (r[0] + c[0]) / 2 + 0.01,
      (r[1] + c[1]) / 2 + 0.07,
      c[0],
      c[1],
    ),
      (r = c));
  e.quadraticCurveTo(0.03, 0, 0, 0.09);
  let o = {
    p: [t * 0.17, 0.6, 0.09],
    r: [0, t > 0 ? 0.36 : Math.PI - 0.36, 0],
    gloss: 0.2,
  };
  i.put(vu(e, 0.006, 0.006), 10691648, o);
  let a = new Yt().compose(
      Me(...o.p),
      new xe().setFromEuler(new nn(...o.r, "YXZ")),
      Me(1, 1, 1),
    ),
    l = (c, h, u) => {
      let d = Me(c, h, 0.006).applyMatrix4(a);
      return [d.x, d.y, d.z, u];
    };
  i.put(
    _n([l(0, 0.09, 0.022), l(0.22, 0.2, 0.018), l(n[0], n[1], 0.006)], {
      n: 12,
      m: 6,
    }),
    3940912,
  );
  for (let c of s)
    i.put(
      _n([l(0.08, 0.14, 0.01), l(c[0], c[1], 0.005)], {
        n: 4,
        m: 5,
      }),
      3940912,
    );
}
function V_(i, t, e, n) {
  let s = i.rig.b[t].bone,
    r = new De(),
    o = new De(),
    a = new Wt(e, yc);
  return (
    (r.matrixAutoUpdate = !1),
    r.matrix.copy(i.gearRest[t]),
    o.position.copy(n),
    a.position.copy(n).negate(),
    (a.castShadow = !0),
    a.layers.enable(1),
    (a.onBeforeRender = JD),
    o.add(a),
    r.add(o),
    s.add(r),
    {
      hold: r,
      turn: o,
    }
  );
}
function QD(i) {
  for (let s of i.gearOn || []) s.hold.removeFromParent();
  let t = Sv(i.num),
    e = t && A3.has(t.id) ? 0.3 : 1;
  for (let s of ["earL", "earR"]) i.rig.b[s]?.bone.scale.setScalar(e);
  if (((i.gearOn = []), (i.gearTop = 0), !t)) return;
  let n = T3(t.id);
  (n.head.boundingBox || n.head.computeBoundingBox(),
    (i.gearTop = n.head.boundingBox.max.y),
    i.gearOn.push(V_(i, "head", n.head, Me(0, 1, 0.22))),
    n.chest && i.gearOn.push(V_(i, "chest", n.chest, Me(0, 0.55, 0.05))));
}
function tU(i, t) {
  if (!i?.rig || !i.gearRest || !!i.flowerOn?.hold.visible == !!t) return;
  (t &&
    !i.flowerOn &&
    (i.flowerOn = V_(i, "head", T3("flowers").head, Me(0, 1, 0.22))),
    i.flowerOn && (i.flowerOn.hold.visible = !!t));
  let e = Sv(i.num),
    n = i.gearOn?.[0];
  n && (n.hold.visible = !t);
  let s = !t && e && A3.has(e.id) ? 0.3 : 1;
  for (let r of ["earL", "earR"]) i.rig.b[r]?.bone.scale.setScalar(s);
}
export {
  _n,
  qo,
  Vp,
  Ov,
  w3,
  $D,
  xu,
  W_,
  b3,
  YD,
  _3,
  M3,
  V_,
  QD,
  tU,
  Me,
  ci,
  H_,
  gu,
  Nv,
  Ri,
  vu,
  Fv,
  v3,
  x3,
  y3,
  G_,
  WD,
  S3,
  E3,
  qD,
  XD,
  Dv,
  KD,
  yc,
  Uv,
  jD,
  ZD,
  T3,
  A3,
  JD,
  EH,
  Bv,
};
export function initialize() {
  Bv = oe(() => {
    Ue();
    zg();
    initAlpacaModels();
    bs();
    ((Me = (i, t, e) => new P(i, t, e)),
      (ci = Math.PI * 2),
      (H_ = 16171580),
      (gu = 16775920),
      (Nv = 2826288),
      (Ri = class {
        constructor() {
          this.list = [];
        }
        put(
          t,
          e,
          {
            p: n = [0, 0, 0],
            r: s = [0, 0, 0],
            s: r = [1, 1, 1],
            gloss: o = 0.3,
            glow: a = 0,
            bob: l = 0,
          } = {},
        ) {
          let c = new Yt().compose(
              Me(...n),
              new xe().setFromEuler(new nn(...s, "YXZ")),
              Me(...r),
            ),
            h = (t.index ? t.toNonIndexed() : t.clone()).applyMatrix4(c);
          for (let m of Object.keys(h.attributes))
            m !== "position" && m !== "normal" && h.deleteAttribute(m);
          let u = h.attributes.position.count,
            d = new At(e),
            f = new Float32Array(u * 3),
            p = new Float32Array(u * 3);
          for (let m = 0; m < u; m++)
            (f.set([d.r, d.g, d.b], m * 3), p.set([o, a, l], m * 3));
          return (
            h.setAttribute("aCol", new Gt(f, 3)),
            h.setAttribute("aFx", new Gt(p, 3)),
            this.list.push(h),
            (this.last = h.attributes.position.array),
            this
          );
        }
        ball(t, e, n, s, r, o, a, l = {}) {
          let c = Math.max(s, r ?? s, o ?? s) > 0.06;
          return this.put(new ps(1, c ? 22 : 10, c ? 16 : 8), a, {
            ...l,
            p: [t, e, n],
            s: [s, r ?? s, o ?? r ?? s],
          });
        }
        all() {
          return this.list.flatMap((t) => [...t.attributes.position.array]);
        }
        done() {
          return Bg(this.list, !1);
        }
      }));
    ((vu = (i, t = 0.02, e = 0.012) =>
      new Pl(i, {
        depth: t,
        bevelEnabled: !0,
        bevelThickness: e,
        bevelSize: e,
        bevelSegments: 2,
        curveSegments: 6,
      })),
      (Fv = new xr()),
      (v3 = Me()),
      (x3 = Me()),
      (y3 = Me()),
      (G_ = Me()),
      (WD = 0.6));
    S3 = (i) =>
      (Math.abs(i.y) > 0.95 ? Me(0, 0, 1) : Me(0, 1, 0)).cross(i).normalize();
    ((E3 = (i, t, e) => W_(() => i, t, e)),
      (qD = (i, t, e, n) =>
        W_((s) => 1 / Math.hypot(Math.sin(s) / i, Math.cos(s) / t), e, n)),
      (XD =
        (i, t, e = 5) =>
        (n) => {
          let s = Math.PI / e,
            r = ((n % (2 * s)) + 2 * s) % (2 * s),
            o = r > s ? 2 * s - r : r;
          return (
            (i * t * Math.sin(s)) / (i * Math.sin(o) + t * Math.sin(s - o))
          );
        }),
      (Dv = (i, t, e, n, s, r) =>
        new ps(1, 10, 8).scale(n, s, r).translate(i, t, e)));
    ((KD = {
      chick() {
        let i = new Ri(),
          t = 16766793,
          e = 16760878,
          n = 16224812;
        i.ball(0, 1.14, 0.2, 0.175, 0.135, 0.2, t, {
          gloss: 0.15,
        }).ball(0, 1.21, 0.33, 0.125, 0.115, 0.125, t, {
          gloss: 0.15,
        });
        let s = i.last;
        (i
          .ball(0, 1.195, 0.455, 0.042, 0.022, 0.044, n)
          .ball(0.17, 1.14, 0.19, 0.038, 0.075, 0.12, e)
          .ball(-0.17, 1.14, 0.19, 0.038, 0.075, 0.12, e),
          i
            .ball(0, 1.17, 0, 0.05, 0.06, 0.05, e)
            .ball(0.06, 1.07, 0.34, 0.045, 0.02, 0.06, n)
            .ball(-0.06, 1.07, 0.34, 0.045, 0.02, 0.06, n));
        for (let r of [1, -1]) {
          let o = r * 0.066;
          xu(
            i,
            s,
            [0, 1.21, 0.46],
            [0, 0, 1],
            _n(
              [
                [o - 0.03, 0.015, 0.002, 0.007],
                [o, 0, 0.002, 0.007],
                [o + 0.03, 0.015, 0.002, 0.007],
              ],
              {
                n: 12,
                m: 6,
              },
            ),
            4862752,
          );
        }
        for (let r of [-0.3, 0, 0.3])
          i.put(
            _n(
              [
                [0, 1.31, 0.33, 0.012],
                [r * 0.08, 1.35, 0.32, 0.01],
                [r * 0.15, 1.38, 0.3, 0.002],
              ],
              {
                n: 6,
                m: 6,
              },
            ),
            e,
          );
        for (let [r, o, a] of [
          [0.17, 1.37, 0.045],
          [0.24, 1.46, 0.06],
        ]) {
          let l = new Xs(),
            c = [
              [-1, 1],
              [1, 1],
              [1, 0.62],
              [-0.3, -0.62],
              [1, -0.62],
              [1, -1],
              [-1, -1],
              [-1, -0.62],
              [0.3, 0.62],
              [-1, 0.62],
            ];
          l.moveTo(c[0][0], c[0][1]);
          for (let h of c.slice(1)) l.lineTo(h[0], h[1]);
          (l.closePath(),
            i.put(vu(l, 0.25, 0.08), 5917318, {
              p: [r, o, 0.27],
              s: [a, a, a],
              bob: 0.012,
            }));
        }
        return {
          head: i.done(),
        };
      },
      fruit() {
        let i = new Ri(),
          t = 8080324,
          e = 9528280;
        for (let n = 0; n < 10; n++) {
          let s = (n / 10) * ci;
          i.ball(
            Math.sin(s) * 0.16,
            1.085,
            0.22 + Math.cos(s) * 0.16,
            0.066,
            0.066,
            0.066,
            n % 2 ? t : e,
            {
              gloss: 0.7,
            },
          );
        }
        for (let n = 0; n < 7; n++) {
          let s = ((n + 0.5) / 7) * ci;
          i.ball(
            Math.sin(s) * 0.105,
            1.15,
            0.22 + Math.cos(s) * 0.105,
            0.06,
            0.06,
            0.06,
            n % 2 ? e : t,
            {
              gloss: 0.7,
            },
          );
        }
        i.ball(0, 1.245, 0.22, 0.135, 0.09, 0.135, 16226854, {
          gloss: 0.45,
        });
        for (let n of [0.6, 2.4, 4.2])
          i.ball(
            Math.sin(n) * 0.13,
            1.215,
            0.22 + Math.cos(n) * 0.13,
            0.075,
            0.02,
            0.04,
            4697658,
            {
              r: [0.25, n, 0],
            },
          );
        return (
          i
            .ball(0, 1.385, 0.22, 0.1, 0.092, 0.1, 14821939, {
              gloss: 0.9,
            })
            .ball(0, 1.475, 0.22, 0.03, 0.012, 0.03, 11738150),
          i.put(
            _n(
              [
                [0, 1.46, 0.22, 0.012],
                [0.01, 1.52, 0.22, 0.01],
                [0.03, 1.56, 0.22, 0.008],
              ],
              {
                n: 6,
                m: 6,
              },
            ),
            7029542,
          ),
          i.ball(0.095, 1.53, 0.22, 0.075, 0.016, 0.036, 5028670, {
            r: [0, 0, 0.28],
          }),
          {
            head: i.done(),
          }
        );
      },
      dino() {
        let i = new Ri(),
          t = 5748551,
          e = 7128662,
          n = 16764730,
          s = Me(0, 0.905, 0.215),
          r = Me(0.345, 0.315, 0.355),
          o = Me(0, -0.34, 0.94).normalize(),
          a = new xe().setFromUnitVectors(Me(0, 1, 0), o),
          l = 0.86,
          c = (p, m) =>
            Me(
              Math.sin(p) * Math.cos(m),
              Math.cos(p),
              Math.sin(p) * Math.sin(m),
            )
              .applyQuaternion(a)
              .multiply(r)
              .add(s),
          h = new ps(1, 36, 24, 0, ci, l, Math.PI - l).applyQuaternion(a);
        i.put(h, t, {
          p: [s.x, s.y, s.z],
          s: [r.x, r.y, r.z],
          gloss: 0.3,
        });
        let u = i.last,
          d = [];
        for (let p = 0; p < 18; p++) {
          let m = c(l, (p / 18) * ci);
          d.push([m.x, m.y, m.z, 0.04]);
        }
        i.put(
          _n(d, {
            closed: !0,
            n: 54,
            m: 10,
          }),
          e,
          {
            gloss: 0.3,
          },
        );
        let f = s.clone().addScaledVector(o, Math.cos(l) * 0.345);
        for (let p = 0; p < 12; p++) {
          let m = c(l - 0.03, ((p + 0.5) / 12) * ci),
            g = f
              .clone()
              .sub(m)
              .normalize()
              .addScaledVector(o, 0.5)
              .normalize(),
            v = new nn().setFromQuaternion(
              new xe().setFromUnitVectors(Me(0, 1, 0), g),
              "YXZ",
            );
          i.put(
            qo(
              [
                [0.052, -0.01],
                [0.04, 0.03],
                [0.016, 0.075],
                [0, 0.098],
              ],
              {
                n: 10,
                steps: 8,
              },
            ),
            gu,
            {
              p: [m.x, m.y, m.z],
              r: [v.x, v.y, v.z],
              s: [1, 1, 0.6],
              gloss: 0.5,
            },
          );
        }
        i.ball(0, 1.095, 0.5, 0.205, 0.088, 0.125, e, {
          gloss: 0.3,
        });
        for (let p of [1, -1])
          (i
            .ball(p * 0.165, 1.165, 0.335, 0.078, 0.07, 0.075, e)
            .ball(p * 0.172, 1.172, 0.385, 0.05, 0.047, 0.034, 16769898, {
              gloss: 0.6,
            }),
            i.ball(p * 0.174, 1.172, 0.415, 0.014, 0.04, 0.012, Nv, {
              gloss: 1,
            }),
            i.put(
              _n(
                [
                  [p * 0.1, 1.165, 0.39, 0.004],
                  [p * 0.13, 1.2, 0.398, 0.018],
                  [p * 0.175, 1.228, 0.378, 0.024],
                  [p * 0.222, 1.226, 0.335, 0.018],
                  [p * 0.238, 1.2, 0.3, 0.004],
                ],
                {
                  n: 16,
                  m: 8,
                },
              ),
              4167222,
              {
                gloss: 0.3,
              },
            ),
            i.ball(p * 0.06, 1.13, 0.602, 0.022, 0.015, 0.012, 3111466));
        b3(
          i,
          u,
          s.x,
          s.y,
          s.z,
          r.x,
          r.y,
          r.z,
          [
            [0.8, 0.25, -0.5],
            [-0.82, 0.15, -0.55],
            [0.55, 0.65, -0.5],
            [-0.5, 0.7, -0.5],
            [0.95, -0.3, -0.1],
            [-0.96, -0.3, -0.05],
            [0.72, -0.25, 0.3],
            [-0.72, -0.25, 0.3],
          ],
          0.05,
          4561978,
        );
        for (let p = 0; p < 7; p++) {
          let m = 0.3 + p * 0.42,
            g = Me(0, Math.cos(m) * r.y, -Math.sin(m) * r.z).add(s),
            v = Me(0, Math.cos(m) / r.y, -Math.sin(m) / r.z).normalize(),
            x = 0.21 - Math.abs(p - 2) * 0.022,
            b = new nn().setFromQuaternion(
              new xe().setFromUnitVectors(Me(0, 1, 0), v),
              "YXZ",
            );
          i.put(
            qo(
              [
                [0.105, -0.03],
                [0.085, 0.03],
                [0.044, 0.11],
                [0, x],
              ],
              {
                n: 12,
                steps: 8,
              },
            ),
            n,
            {
              p: [g.x, g.y, g.z],
              r: [b.x, b.y, b.z],
              s: [0.62, 1, 1],
              gloss: 0.4,
            },
          );
        }
        return {
          head: i.done(),
        };
      },
      cloud() {
        let i = new Ri(),
          t = 12433884,
          e = 13683946,
          n = {
            bob: 0.022,
            gloss: 0.08,
          },
          s = 1.42;
        (i
          .ball(0, s, 0.22, 0.17, 0.125, 0.15, e, n)
          .ball(-0.165, s - 0.03, 0.22, 0.115, 0.095, 0.115, t, n)
          .ball(0.165, s - 0.03, 0.22, 0.115, 0.095, 0.115, t, n),
          i
            .ball(-0.07, s + 0.085, 0.2, 0.1, 0.09, 0.1, e, n)
            .ball(0.08, s + 0.075, 0.2, 0.085, 0.08, 0.09, t, n)
            .ball(0, s - 0.05, 0.22, 0.2, 0.075, 0.13, t, n));
        let r = i.all(),
          o = (a, l, c = n) => xu(i, r, [0, s, 0.4], [0, 0, 1], a, l, c);
        for (let a of [1, -1])
          (o(Dv(a * 0.058, 0.002, 0.002, 0.016, 0.019, 0.008), Nv, {
            ...n,
            gloss: 1,
          }),
            o(
              qD(0.024, 0.014, 0.004).translate(a * 0.095, -0.03, 0),
              15968445,
            ));
        o(
          _n(
            [
              [-0.026, -0.022, 0.001, 0.005],
              [0, -0.04, 0.001, 0.005],
              [0.026, -0.022, 0.001, 0.005],
            ],
            {
              n: 10,
              m: 6,
            },
          ),
          Nv,
        );
        for (let [a, l, c] of [
          [-0.12, 1.25, 0.24],
          [0, 1.21, 0.27],
          [0.12, 1.25, 0.24],
        ])
          i.put(
            qo(
              [
                [0, -0.042],
                [0.03, -0.028],
                [0.031, -0.01],
                [0.014, 0.03],
                [0, 0.058],
              ],
              {
                n: 12,
                steps: 10,
              },
            ),
            5093109,
            {
              p: [a, l, c],
              gloss: 0.9,
              bob: 0.03,
            },
          );
        return {
          head: i.done(),
        };
      },
      bow() {
        let i = new Ri(),
          t = 15745691,
          e = {
            gloss: 0.35,
          };
        for (let n of [1, -1]) {
          let s = [0, 0, n * 0.3],
            r = n * 0.235,
            o = 1.205,
            a = 0.21;
          (i.ball(r, o, a, 0.215, 0.165, 0.115, t, {
            ...e,
            r: s,
          }),
            b3(
              i,
              i.last,
              r,
              o,
              a,
              0.215,
              0.165,
              0.115,
              [
                [n * 0.7, 0.5, 0.75],
                [n * 0.2, -0.45, 0.85],
                [n * 0.1, 0.7, 0.72],
                [n, -0.1, 0.45],
                [n * 0.72, -0.75, 0.3],
                [n * 0.45, 0.9, 0.1],
                [n * 0.5, 0.05, 0.86],
              ],
              0.03,
              16777215,
              {
                r: s,
              },
            ),
            i.put(
              _n(
                [
                  [n * 0.04, 1.16, 0.25, 0.03],
                  [n * 0.1, 1.19, 0.28, 0.012],
                  [n * 0.16, 1.2, 0.29, 0.005],
                ],
                {
                  n: 8,
                  m: 6,
                },
              ),
              12855934,
            ));
        }
        return (
          i.ball(0, 1.165, 0.215, 0.07, 0.08, 0.075, 15085967, {
            gloss: 0.45,
          }),
          {
            head: i.done(),
          }
        );
      },
      wizard() {
        let i = new Ri(),
          t = 5914576,
          e = 4862389,
          n = [0, 1.045, 0.2],
          s = (h, u, d) => {
            let p = u - n[1],
              m = d - n[2];
            return [
              h,
              n[1] + p * Math.cos(-0.14) - m * Math.sin(-0.14),
              n[2] + p * Math.sin(-0.14) + m * Math.cos(-0.14),
            ];
          },
          r = qo(
            [
              [0.17, 0.012],
              [0.3, 0.004],
              [0.385, -0.018],
              [0.405, -0.04],
              [0.385, -0.05],
              [0.29, -0.02],
              [0.16, -0.008],
            ],
            {
              fn: (h, u, d, f, p) =>
                s(
                  h,
                  n[1] +
                    u +
                    0.02 * Math.sin(f * 3 + 0.5) * Math.min(p / 0.4, 1),
                  n[2] + d,
                ),
            },
          );
        i.put(r, e, {
          gloss: 0.2,
        });
        let o = [
          [0, 1.03, 0.2, 0.245],
          [0, 1.2, 0.185, 0.165],
          [0, 1.35, 0.14, 0.095],
          [0.07, 1.46, 0.06, 0.055],
          [0.2, 1.47, -0, 0.016],
        ].map((h) => [...s(h[0], h[1], h[2]), h[3]]);
        i.put(
          _n(o, {
            n: 36,
            m: 18,
          }),
          t,
          {
            gloss: 0.2,
          },
        );
        let a = i.last,
          l = (h) => Me(...s(0, h, 0.2 - (h - 1.03) * 0.08)),
          c = [];
        for (let h = 0; h < 24; h++) {
          let u = (h / 24) * ci,
            d = Ov(
              a,
              l(1.085),
              Me(...s(Math.sin(u), 1.085, 0.2 + Math.cos(u)))
                .sub(Me(...s(0, 1.085, 0.2)))
                .normalize(),
            );
          c.push([d.x, d.y, d.z, 0.03]);
        }
        i.put(
          _n(c, {
            closed: !0,
            n: 72,
            m: 8,
            flat: 0.5,
          }),
          H_,
          {
            gloss: 0.8,
          },
        );
        for (let [h, u, d, f] of [
          [-0.13, 1.21, 0.31, 1],
          [0.1, 1.29, 0.27, 0.8],
          [-0.03, 1.15, 0.405, 0.8],
          [0.13, 1.14, 0.35, 0.65],
          [-0.06, 1.37, 0.17, 0.55],
        ]) {
          let p = Me(...s(h, u, d));
          xu(
            i,
            a,
            p,
            p.clone().sub(l(u)),
            W_(XD(0.066 * f, 0.03 * f), 0.012 * f),
            16767054,
            {
              gloss: 0.5,
              glow: 0.1,
            },
          );
        }
        return (
          i.put(vu(Vp(0.075, 0.033), 0.014, 0.012), 16767054, {
            p: o[4].slice(0, 3),
            r: [0, 0.4, -0.4],
            gloss: 0.8,
            glow: 0.18,
          }),
          {
            head: i.done(),
          }
        );
      },
      angel() {
        let i = new Ri();
        i.put(
          _n(
            Array.from(
              {
                length: 16,
              },
              (n, s) => {
                let r = (s / 16) * ci;
                return [
                  Math.sin(r) * 0.19,
                  1.29 + Math.cos(r) * 0.05,
                  0.2 + Math.cos(r) * 0.17,
                  0.027,
                ];
              },
            ),
            {
              closed: !0,
              n: 56,
              m: 10,
            },
          ),
          16764741,
          {
            gloss: 0.9,
            glow: 0.3,
            bob: 0.016,
          },
        );
        for (let [n, s, r] of [
          [-0.33, 1.14, 1],
          [0.34, 1.22, 0.75],
        ])
          i.put(vu(Vp(0.066, 0.02, 4), 0.012, 0.006), 16772246, {
            p: [n, s, 0.24],
            s: [r, r, r],
            glow: 0.6,
            bob: 0.02,
          });
        let e = new Ri();
        return (
          _3(e, 1),
          _3(e, -1),
          {
            head: i.done(),
            chest: e.done(),
          }
        );
      },
      devil() {
        let i = new Ri();
        for (let e of [1, -1])
          (i.put(
            _n(
              [
                [e * 0.145, 1.02, 0.27, 0.058],
                [e * 0.2, 1.115, 0.275, 0.05],
                [e * 0.235, 1.205, 0.245, 0.034],
                [e * 0.19, 1.3, 0.2, 0.004],
              ],
              {
                n: 20,
                m: 12,
              },
            ),
            14164028,
            {
              gloss: 0.7,
            },
          ),
            i.put(
              _n(
                [
                  [e * 0.145, 1.02, 0.27, 0.058],
                  [e * 0.15, 0.995, 0.27, 0.062],
                ],
                {
                  n: 4,
                  m: 12,
                },
              ),
              9312304,
            ));
        let t = new Ri();
        return (
          M3(t, 1),
          M3(t, -1),
          {
            head: i.done(),
            chest: t.done(),
          }
        );
      },
      pirate() {
        let i = new Ri(),
          t = 2893619,
          e = 1.07,
          n = 0.2,
          s = (u) => {
            let d = Math.cos(u);
            return (
              0.31 * Math.pow(Math.max(0, d), 2) +
              0.09 * Math.pow(Math.abs(Math.sin(u)), 3) +
              0.12 * Math.pow(Math.max(0, -d), 2)
            );
          },
          r = (u) => 0.375 + 0.07 * Math.pow(Math.abs(Math.sin(u)), 2);
        i.put(
          qo(
            [
              [0.24, -0.04],
              [0.25, 0.08],
              [0.215, 0.2],
              [0.12, 0.275],
              [0, 0.295],
            ],
            {
              n: 30,
              steps: 12,
            },
          ),
          t,
          {
            p: [0, e, n],
            gloss: 0.15,
          },
        );
        let o = qo(
          [
            [0.18, 0],
            [0.5, 0],
            [1, 0],
          ],
          {
            n: 72,
            steps: 6,
            fn: (u, d, f, p, m) => {
              let g = 0.2 + (r(p) - 0.2) * m;
              return [
                Math.sin(p) * g,
                e - 0.02 + s(p) * m * m,
                n + Math.cos(p) * g,
              ];
            },
          },
        );
        i.put(o, t, {
          gloss: 0.15,
        });
        let a = i.last,
          l = [];
        for (let u = 0; u < 28; u++) {
          let d = (u / 28) * ci,
            f = r(d);
          l.push([
            Math.sin(d) * f,
            e - 0.02 + s(d),
            n + Math.cos(d) * f,
            0.021,
          ]);
        }
        i.put(
          _n(l, {
            closed: !0,
            n: 84,
            m: 8,
          }),
          H_,
          {
            gloss: 0.8,
          },
        );
        let c = (u, d) =>
          xu(i, a, [0, e + 0.17, n + 0.352], [0, -0.34, 0.94], u, d);
        for (let u of [1, -1]) {
          c(
            _n(
              [
                [-u * 0.095, -0.05, 0.004, 0.016],
                [u * 0.095, 0.04, 0.004, 0.016],
              ],
              {
                n: 10,
                m: 8,
              },
            ),
            gu,
          );
          for (let d of [-1, 1])
            c(Dv(u * d * 0.1, d * 0.048, 0.004, 0.024, 0.024, 0.016), gu);
        }
        c(Dv(0, 0.01, 0.022, 0.058, 0.052, 0.022), gu);
        for (let u of [1, -1])
          c(Dv(u * 0.021, 0.012, 0.04, 0.012, 0.014, 0.006), Nv);
        let h = [
          [-0.24, 1.14, 0.11, 0.022],
          [-0.32, 1.26, 0.03, 0.08],
          [-0.37, 1.37, -0.08, 0.07],
          [-0.33, 1.42, -0.18, 0.01],
        ];
        return (
          i.put(
            _n(h, {
              n: 20,
              m: 10,
              flat: 0.5,
            }),
            14626107,
            {
              gloss: 0.25,
            },
          ),
          i.put(
            _n(
              [
                [-0.25, 1.12, 0.12, 0.016],
                [-0.36, 1.3, 0.02, 0.05],
                [-0.42, 1.37, -0.07, 0.005],
              ],
              {
                n: 12,
                m: 8,
                flat: 0.5,
              },
            ),
            12066350,
          ),
          {
            head: i.done(),
          }
        );
      },
      mushroom() {
        let i = new Ri(),
          t = 0.985,
          e = 0.215,
          n = qo(
            [
              [0, 0.385],
              [0.13, 0.372],
              [0.27, 0.31],
              [0.375, 0.19],
              [0.43, 0.06],
              [0.425, 0],
              [0.4, -0.022],
            ],
            {
              n: 44,
              steps: 22,
            },
          );
        i.put(n, 14823486, {
          p: [0, t, e],
          gloss: 0.5,
        });
        let s = i.last;
        i.put(
          qo(
            [
              [0.4, -0.022],
              [0.3, 0.01],
              [0.21, 0.04],
            ],
            {
              n: 44,
              steps: 6,
              fn: (r, o, a, l, c) => [
                r,
                o + 0.006 * Math.cos(l * 28) * Math.min(1, (0.4 - c) / 0.04),
                a,
              ],
            },
          ),
          16048056,
          {
            p: [0, t, e],
            gloss: 0.05,
          },
        );
        for (let [r, o, a, l] of [
          [0.1, 0.9, 0.2, 0.082],
          [-0.6, 0.62, 0.45, 0.075],
          [0.72, 0.5, 0.45, 0.072],
          [-0.15, 0.42, 0.9, 0.062],
          [0.3, 0.5, -0.8, 0.08],
          [-0.65, 0.55, -0.55, 0.066],
          [0.9, 0.3, -0.25, 0.05],
          [-0.95, 0.26, -0.02, 0.05],
        ])
          xu(
            i,
            s,
            [0, t, e],
            [r, o, a],
            E3(l, l * 0.17, {
              rings: 5,
              seg: 40,
            }),
            gu,
            {
              gloss: 0.2,
            },
          );
        return {
          head: i.done(),
        };
      },
      crown() {
        let i = new Ri(),
          t = 0.22,
          e = 1.06,
          n = 6,
          s = (r) =>
            0.12 + 0.09 * Math.pow(Math.abs(Math.cos((r * n) / 2)), 2.2);
        (i.put(
          qo(
            [
              [0, 0],
              [1, 0],
            ],
            {
              n: 96,
              steps: 4,
              smooth: !1,
              fn: (r, o, a, l, c) => [
                Math.sin(l) * (0.205 + 0.03 * c),
                e - 0.02 + c * s(l),
                t + Math.cos(l) * (0.205 + 0.03 * c),
              ],
            },
          ),
          H_,
          {
            gloss: 1,
          },
        ),
          i.put(
            _n(
              Array.from(
                {
                  length: 14,
                },
                (r, o) => {
                  let a = (o / 14) * ci;
                  return [
                    Math.sin(a) * 0.213,
                    e - 0.016,
                    t + Math.cos(a) * 0.213,
                    0.021,
                  ];
                },
              ),
              {
                closed: !0,
                n: 42,
                m: 8,
              },
            ),
            16767842,
            {
              gloss: 1,
            },
          ));
        for (let r = 0; r < n; r++) {
          let o = (r / n) * ci;
          i.ball(
            Math.sin(o) * 0.238,
            e + 0.2,
            t + Math.cos(o) * 0.238,
            0.026,
            0.026,
            0.026,
            16769658,
            {
              gloss: 1,
            },
          );
          let a = o + ci / n / 2;
          i.ball(
            Math.sin(a) * 0.222,
            e + 0.04,
            t + Math.cos(a) * 0.222,
            0.026,
            0.026,
            0.012,
            r % 2 ? 14821939 : 3716840,
            {
              gloss: 1,
              r: [0, a, 0],
            },
          );
        }
        for (let [r, o, a] of [
          [0, 0.07, 0.36],
          [0.12, -0.02, 0.31],
          [-0.12, -0.02, 0.31],
          [0.06, -0.12, 0.3],
          [-0.07, -0.12, 0.29],
        ])
          YD(i, r * 1.1, e + a, t + o, r * 0.7, e + 0.02, t + o * 0.7, 0.062);
        return (
          i.ball(0, e + 0.03, t, 0.19, 0.05, 0.19, 11545141, {
            gloss: 0.1,
          }),
          {
            head: i.done(),
          }
        );
      },
      flowers() {
        let i = new Ri(),
          t = 0.2,
          e = 1.05,
          n = 0.2,
          s = 9,
          r = [
            16748479, 16775920, 13082879, 16756943, 16775920, 16748479,
            13082879, 16775920, 16756943,
          ],
          o = (h, u = 0) => [
            Math.sin(h) * n,
            e + u + 0.012 * Math.cos(h),
            t + Math.cos(h) * n,
          ];
        i.put(
          _n(
            Array.from(
              {
                length: 24,
              },
              (h, u) => {
                let d = (u / 24) * ci;
                return [...o(d), 0.017];
              },
            ),
            {
              closed: !0,
              n: 72,
              m: 8,
            },
          ),
          6270540,
          {
            gloss: 0.2,
          },
        );
        let a = Me(0, 0, 1),
          l = new xe(),
          c = new nn();
        for (let h = 0; h < s; h++) {
          let u = (h / s) * ci + 0.35,
            [d, f, p] = o(u, 0.012),
            m = Me(Math.sin(u), 0.9, Math.cos(u)).normalize();
          c.setFromQuaternion(l.setFromUnitVectors(a, m), "YXZ");
          let g = h % 3 === 0 ? 0.05 : 0.04,
            v = Me(1, 0, 0).applyQuaternion(l),
            x = Me(0, 1, 0).applyQuaternion(l);
          for (let E = 0; E < 5; E++) {
            let _ = (E / 5) * ci + h,
              A = d + (v.x * Math.cos(_) + x.x * Math.sin(_)) * g * 0.62,
              T = f + (v.y * Math.cos(_) + x.y * Math.sin(_)) * g * 0.62,
              N = p + (v.z * Math.cos(_) + x.z * Math.sin(_)) * g * 0.62;
            i.ball(A, T, N, g * 0.5, g * 0.5, g * 0.16, r[h], {
              gloss: 0.25,
              r: [c.x, c.y, c.z],
            });
          }
          i.ball(
            d + m.x * 0.008,
            f + m.y * 0.008,
            p + m.z * 0.008,
            g * 0.3,
            g * 0.3,
            g * 0.2,
            16764730,
            {
              gloss: 0.5,
              r: [c.x, c.y, c.z],
            },
          );
          let b = u + ci / s / 2,
            [y, w, S] = o(b);
          i.ball(y, w + 0.01, S, 0.026, 0.012, 0.042, 5217854, {
            gloss: 0.3,
            r: [0, b + Math.PI / 2, 0.4],
          });
        }
        return {
          head: i.done(),
        };
      },
      shades() {
        let i = new Ri(),
          t = 0.835,
          e = 0.5,
          n = 0.135,
          s = Vp(0.135, 0.07);
        s.holes = [
          (() => {
            let r = Vp(0.095, 0.047);
            return new Kr(r.getPoints().reverse());
          })(),
        ];
        for (let r of [1, -1])
          (i.put(vu(s, 0.016, 0.009), 16764728, {
            p: [r * n, t, e - 0.006],
            r: [0, r * 0.3, 0],
            gloss: 0.9,
          }),
            i.put(vu(Vp(0.098, 0.05), 0.003, 0.002), 4138104, {
              p: [r * n, t, e + 0.002],
              r: [0, r * 0.3, 0],
              gloss: 1,
            }),
            i.put(
              _n(
                [
                  [r * 0.245, t + 0.02, e - 0.05, 0.011],
                  [r * 0.262, t + 0.03, e - 0.16, 0.01],
                  [r * 0.2, t + 0.035, e - 0.27, 0.007],
                ],
                {
                  n: 10,
                  m: 6,
                },
              ),
              16764728,
              {
                gloss: 0.8,
              },
            ));
        return (
          i.put(
            _n(
              [
                [-0.035, t + 0.01, e + 0.03, 0.012],
                [0, t + 0.032, e + 0.05, 0.012],
                [0.035, t + 0.01, e + 0.03, 0.012],
              ],
              {
                n: 8,
                m: 6,
              },
            ),
            16764728,
            {
              gloss: 0.9,
            },
          ),
          {
            head: i.done(),
          }
        );
      },
    }),
      (yc = new ue({
        side: sn,
        uniforms: {
          ...Si,
          uT: {
            value: 0,
          },
        },
        vertexShader: `
    attribute vec3 aCol, aFx;
    uniform float uT;
    varying vec3 vWN, vWV, vC; varying vec2 vF;
    void main(){
      vec3 p = position;
      p.y += aFx.z * sin(uT * 2.3 + position.x * 3.0);
      vec4 w = modelMatrix * vec4(p, 1.0);
      vWN = mat3(modelMatrix) * normal; vWV = cameraPosition - w.xyz; vC = aCol; vF = aFx.xy;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
        fragmentShader: `
    varying vec3 vWN, vWV, vC; varying vec2 vF;
    ${sv}
    void main(){
      vec3 N = normalize(vWN) * (gl_FrontFacing ? 1.0 : -1.0), V = normalize(vWV), H = normalize(uSunDir + V);
      float ndv = clamp(dot(N, V), 0.0, 1.0);
      vec3 col = vC * softLight(N, 1.0, 0.6);
      col += mix(vC, vec3(1.0), 0.5) * pow(max(dot(N, H), 0.0), 34.0) * vF.x * 0.7;
      col += mix(vC, vec3(1.0), 0.55) * pow(1.0 - ndv, 3.0) * (0.1 + 0.28 * vF.x);
      col += vC * vF.y * 1.3;
      gl_FragColor = vec4(col, 1.0);
    }`,
      })),
      (Uv = {}),
      (jD = {
        flowers: -0.1,
        chick: -0.095,
        fruit: -0.095,
        cloud: -0.1,
        bow: -0.105,
        wizard: -0.105,
        angel: -0.07,
        devil: -0.075,
        pirate: -0.1,
        mushroom: -0.095,
        crown: -0.105,
        dino: -0.015,
        shades: -0.01,
      }),
      (ZD = {
        dino: 0.012,
        shades: 0,
        chick: 0.03,
        angel: 0.05,
      }),
      (T3 = (i) => (
        Uv[i] ||
          ((Uv[i] = KD[i]()), Uv[i].head.translate(0, jD[i], ZD[i] ?? 0.058)),
        Uv[i]
      )),
      (A3 = new Set(["dino", "wizard", "pirate", "mushroom", "crown"])),
      (JD = () => {
        yc.uniforms.uT.value = performance.now() / 1e3;
      }));
    Yn.crowned = () => !1;
    Yn.crown = (i) => tU(i, Yn.crowned(i.num));
    Yn.dress = (i) => {
      i.gearRest = {};
      for (let t of ["head", "chest"]) {
        let e = i.rig.b[t]?.bone;
        e &&
          (i.gearRest[t] = new Yt()
            .copy(e.matrixWorld)
            .invert()
            .multiply(i.model.matrixWorld));
      }
      QD(i);
    };
    EH = Object.keys(cu);
  });
}
