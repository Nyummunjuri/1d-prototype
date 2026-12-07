// scenes/fleece — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  Gt,
  P,
  Qe,
  Re,
  Ue,
  Vn,
  Ze,
  Zt,
  cn,
  di,
  fi,
  hs,
  sn,
  ue,
  yi,
} from "../vendor/three-runtime.js";
import { Bi, Jl, iv } from "../platform/quality.js";
var is, nA, RU, CU, LU, ex, nx, sM, tx, ix, rM;
async function iA(i = "./models/fleece.json") {
  if (is) return is;
  is = (await fetch(i).then((e) => e.json())).map(([e, n, s, r, o]) =>
    nA(e, n, s, r, o, AU(e, n, s, r)),
  );
  for (let [e, n, s, r] of LU)
    is.push(nA(e, n, s, 0, (((e * 7 + n * 3) % 1) + 1) % 1, r));
  return is;
}
function AU(i, t, e, n) {
  let s = t > 0.72 && e > 0.1,
    r = t > 0.5 && e > 0.1 && !s,
    o = t < 0.24;
  return Math.min(
    n * (s ? 1.72 : r ? 1.9 : o ? 1.75 : 1.72),
    Math.max(t - 0.012, n),
  );
}
function PU(i) {
  let t = (1 + Math.sqrt(5)) / 2,
    e = [
      [-1, t, 0],
      [1, t, 0],
      [-1, -t, 0],
      [1, -t, 0],
      [0, -1, t],
      [0, 1, t],
      [0, -1, -t],
      [0, 1, -t],
      [t, 0, -1],
      [t, 0, 1],
      [-t, 0, -1],
      [-t, 0, 1],
    ].map((s) => new P(...s).normalize()),
    n = [
      [0, 11, 5],
      [0, 5, 1],
      [0, 1, 7],
      [0, 7, 10],
      [0, 10, 11],
      [1, 5, 9],
      [5, 11, 4],
      [11, 10, 2],
      [10, 7, 6],
      [7, 1, 8],
      [3, 9, 4],
      [3, 4, 2],
      [3, 2, 6],
      [3, 6, 8],
      [3, 8, 9],
      [4, 9, 5],
      [2, 4, 11],
      [6, 2, 10],
      [8, 6, 7],
      [9, 8, 1],
    ];
  for (let s = 0; s < i; s++) {
    let r = new Map(),
      o = [],
      a = (l, c) => {
        let h = l < c ? l + "_" + c : c + "_" + l;
        return (
          r.has(h) ||
            (e.push(e[l].clone().add(e[c]).normalize()),
            r.set(h, e.length - 1)),
          r.get(h)
        );
      };
    for (let [l, c, h] of n) {
      let u = a(l, c),
        d = a(c, h),
        f = a(h, l);
      o.push([l, u, f], [c, d, u], [h, f, d], [u, d, f]);
    }
    n = o;
  }
  return {
    V: e,
    F: n,
  };
}
function IU(i) {
  if (ex) return ex;
  let { V: t, F: e } = PU(2),
    n = is.length,
    s = t.length,
    r = n * s,
    o = new Float32Array(r * 3),
    a = new Float32Array(r * 3),
    l = new Float32Array(r),
    c = new Float32Array(r),
    h = new Float32Array(r),
    u = new Float32Array(r),
    d = new Float32Array(r).fill(1),
    f = new Uint16Array(r * 4),
    p = new Float32Array(r * 4),
    m = i.geometry.attributes.position,
    g = i.geometry.attributes.skinIndex,
    v = i.geometry.attributes.skinWeight,
    x = i.skeleton.bones,
    b = new Uint8Array(m.count);
  for (let E = 0; E < m.count; E++) {
    let _ = 0,
      A = -1;
    for (let T = 0; T < 4; T++) {
      let N = v.getComponent(E, T);
      N > A && ((A = N), (_ = g.getComponent(E, T)));
    }
    b[E] = /^ear/.test(x[_]?.name || "") ? 0 : 1;
  }
  let y = new P();
  is.forEach((E, _) => {
    let A = 0,
      T = 1e9;
    for (let N = 0; N < m.count; N += 3) {
      if (!b[N]) continue;
      let C = y.fromBufferAttribute(m, N).distanceToSquared(E.c);
      C < T && ((T = C), (A = N));
    }
    ((E.vert = _ * s), (E.skin = A));
    for (let N = 0; N < s; N++) {
      let C = _ * s + N,
        I = t[N];
      (o.set([I.x, I.y, I.z], C * 3),
        a.set([E.c.x, E.c.y, E.c.z], C * 3),
        (l[C] = _),
        (h[C] = E.hue));
      for (let k = 0; k < 4; k++)
        ((f[C * 4 + k] = g.getComponent(A, k)),
          (p[C * 4 + k] = v.getComponent(A, k)));
      y.copy(I).multiplyScalar(E.R).add(E.c);
      let L = 1;
      for (let k of is) {
        if (k === E) continue;
        let B = (y.distanceTo(k.c) - k.R) / (k.R * 0.3);
        B < L && (L = B);
      }
      c[C] = Re.clamp(L, 0, 1) ** 0.9;
    }
  });
  let w = new Uint32Array(n * e.length * 3);
  for (let E = 0, _ = 0; E < n; E++)
    for (let [A, T, N] of e)
      ((w[_++] = E * s + A), (w[_++] = E * s + T), (w[_++] = E * s + N));
  let S = new Zt();
  return (
    S.setIndex(new Gt(w, 1)),
    S.setAttribute("position", new Gt(o, 3)),
    S.setAttribute("normal", new Gt(o, 3)),
    S.setAttribute("aC", new Gt(a, 3)),
    S.setAttribute("aBall", new Gt(l, 1)),
    S.setAttribute("skinIndex", new Gt(f, 4)),
    S.setAttribute("skinWeight", new Gt(p, 4)),
    S.setAttribute("_ao", new Gt(c, 1)),
    S.setAttribute("_hue", new Gt(h, 1)),
    S.setAttribute("_tint", new Gt(d, 1)),
    S.setAttribute("_sock", new Gt(u, 1)),
    S.setAttribute("_glow", new Gt(u, 1)),
    (S.boundingSphere = new Qe(new P(0, 0.6, 0), 2)),
    (ex = S),
    S
  );
}
function kU(
  i,
  t,
  e,
  { head: n = "", place: s = "aC + bs.gba + position * bs.r" } = {},
) {
  let r = i.vertexShader
    .replace(
      "void main(){",
      `attribute vec3 aC; attribute float aBall; uniform highp sampler2D uBalls; ${n}
      void main(){
        vec4 bs = texelFetch(uBalls, ivec2(int(aBall), 0), 0);
        vec3 fp = ${s};`,
    )
    .replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
  transformed = fp;`,
    )
    .replace("vRest = position;", "vRest = fp;")
    .replace(/vQ = \(position[^;]*;/, (o) => o.replaceAll("position", "fp"))
    .replace(/vSpot = [^;]*;/, (o) => o.replaceAll("position", "fp"))
    .replace(
      /\}\s*$/,
      ` if (bs.r < 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`,
    );
  return new ue({
    uniforms: {
      ...i.uniforms,
      uBalls: {
        value: t,
      },
      ...e,
    },
    defines: {
      ...i.defines,
    },
    transparent: i.transparent,
    side: i.side,
    depthWrite: i.depthWrite,
    vertexShader: r,
    fragmentShader: i.fragmentShader,
    name: i.name,
  });
}
function NU(i) {
  let t = [],
    e = is.map((n, s) => s).sort((n, s) => nx(n) - nx(s));
  for (let n of e) {
    let s = is[n],
      r = is.filter((l) => l !== s && l.c.distanceTo(s.c) < 0.3);
    if (s.R < 0.075 || t.length >= RU || !r.length) continue;
    let o = r
        .reduce((l, c) => l.sub(c.c), s.c.clone().multiplyScalar(r.length + 1))
        .normalize(),
      a = s.c.clone().addScaledVector(o, s.R);
    o.y < -0.2 ||
      s.c.y < 0.26 ||
      (i && o.dot(i) < 0.5) ||
      (s.c.y > 0.56 && s.c.z > 0.22 && o.z > 0.45) ||
      is.some((l) => l !== s && a.distanceTo(l.c) < l.R * 0.94) ||
      t.some((l) => l.top.distanceTo(a) < CU) ||
      t.push({
        b: s,
        i: n,
        dir: o,
        top: a,
      });
  }
  return t;
}
function FU(i = 0.5) {
  let t = [];
  for (let e = 0; e < 10; e++) {
    let n = (e / 10) * Math.PI * 2 + Math.PI / 2,
      s = e % 2 ? i : 1;
    t.push([Math.cos(n) * s, Math.sin(n) * s]);
  }
  for (let e = 0; e < 2; e++) {
    let n = [];
    (t.forEach(([s, r], o) => {
      let [a, l] = t[(o + 1) % t.length];
      n.push(
        [s * 0.8 + a * 0.2, r * 0.8 + l * 0.2],
        [s * 0.2 + a * 0.8, r * 0.2 + l * 0.8],
      );
    }),
      (t = n));
  }
  return t;
}
function DU(i, t) {
  if (sM) return sM;
  let e = FU(),
    n = NU(t),
    s = e.length + 1,
    r = n.length * s,
    o = new Float32Array(r * 3),
    a = new Float32Array(r * 3),
    l = new Float32Array(r * 3),
    c = new Float32Array(r * 3),
    h = new Float32Array(r * 2),
    u = new Float32Array(r),
    d = new Float32Array(r),
    f = new Float32Array(r).fill(1),
    p = new Uint16Array(r * 4),
    m = new Float32Array(r * 4),
    g = [],
    v = i.geometry.attributes.skinIndex,
    x = i.geometry.attributes.skinWeight,
    b = new P(),
    y = new P(),
    w = new P(),
    S = new P();
  n.forEach(({ b: _, i: A, dir: T }, N) => {
    let C = 0.056 + nx(A + 3) * 0.04,
      I = nx(A + 7) * Math.PI * 2;
    (b.set(0, 1, 0).cross(T).normalize(),
      b.lengthSq() < 0.01 && b.set(1, 0, 0),
      y.crossVectors(T, b));
    for (let L = 0; L < s; L++) {
      let k = N * s + L,
        [B, H] = L ? e[L - 1] : [0, 0],
        q = Math.cos(I),
        z = Math.sin(I);
      (w
        .copy(b)
        .multiplyScalar(B * q - H * z)
        .addScaledVector(y, B * z + H * q),
        S.copy(T).addScaledVector(w, 0.7).normalize(),
        w.multiplyScalar(C),
        o.set([w.x, w.y, w.z], k * 3),
        a.set([S.x, S.y, S.z], k * 3),
        l.set([_.c.x, _.c.y, _.c.z], k * 3),
        c.set([T.x, T.y, T.z], k * 3),
        h.set([_.r, _.R], k * 2),
        (u[k] = L ? 0 : 1),
        (d[k] = A));
      for (let G = 0; G < 4; G++)
        ((p[k * 4 + G] = v.getComponent(_.skin, G)),
          (m[k * 4 + G] = x.getComponent(_.skin, G)));
      L && g.push(N * s, k, N * s + 1 + (L % e.length));
    }
  });
  let E = new Zt();
  return (
    E.setIndex(g),
    E.setAttribute("position", new Gt(o, 3)),
    E.setAttribute("normal", new Gt(a, 3)),
    E.setAttribute("aC", new Gt(l, 3)),
    E.setAttribute("aDir", new Gt(c, 3)),
    E.setAttribute("aRad", new Gt(h, 2)),
    E.setAttribute("aH", new Gt(u, 1)),
    E.setAttribute("aBall", new Gt(d, 1)),
    E.setAttribute("skinIndex", new Gt(p, 4)),
    E.setAttribute("skinWeight", new Gt(m, 4)),
    E.setAttribute("_ao", new Gt(f, 1)),
    (E.boundingSphere = new Qe(new P(0, 0.6, 0), 2)),
    (sM = E),
    E
  );
}
export {
  iA,
  AU,
  PU,
  IU,
  kU,
  NU,
  FU,
  DU,
  is,
  nA,
  RU,
  CU,
  LU,
  ex,
  nx,
  sM,
  tx,
  ix,
  rM,
};
export function initialize() {
  rM = oe(() => {
    Ue();
    Jl();
    is = null;
    nA = (i, t, e, n, s, r) => ({
      c: new P(i, t, e),
      r: n,
      R: r,
      hue: s,
    });
    ((RU = 22),
      (CU = 0.25),
      (LU = [
        [0, 0.905, 0.385, 0.115],
        [0.085, 0.885, 0.385, 0.098],
        [-0.085, 0.885, 0.385, 0.098],
        [0.165, 0.845, 0.355, 0.1],
        [-0.165, 0.845, 0.355, 0.1],
        [0.205, 0.755, 0.33, 0.092],
        [-0.205, 0.755, 0.33, 0.092],
        [0, 0.965, 0.3, 0.1],
      ]));
    ex = null;
    nx = (i) => {
      let t = Math.sin(i * 12.9898) * 43758.5453;
      return t - Math.floor(t);
    };
    sM = null;
    ((tx = new P()),
      (ix = class {
        constructor(
          t,
          { shells: e = 14, furLen: n = 0.017, view: s = null } = {},
        ) {
          (Bi && (e = Math.min(e, iv)), (this.a = t));
          let r = t.parts.fur,
            o = IU(r),
            a = is.length;
          ((this.n = a),
            (this.data = new Float32Array(a * 4)),
            (this.tex = new yi(this.data, a, 1, di, Vn)),
            (this.tex.minFilter = this.tex.magFilter = cn),
            (this.tex.needsUpdate = !0),
            (this.k = new Float32Array(a)),
            (this.goal = new Float32Array(a)),
            (this.vel = new Float32Array(a)),
            (this.push = new Float32Array(a)),
            (this.meshes = []));
          let l = {
              uFurLen: {
                value: n,
              },
              uAOMin: {
                value: 0.5,
              },
              uRim: {
                value: 0.32,
              },
            },
            c = (d, f, p, m) => {
              let g = new hs(d, kU(f, this.tex, l, m));
              return (
                (g.bindMode = r.bindMode),
                g.bind(r.skeleton, r.bindMatrix),
                (g.frustumCulled = !1),
                (g.renderOrder = p),
                r.parent.add(g),
                g.position.copy(r.position),
                g.quaternion.copy(r.quaternion),
                g.scale.copy(r.scale),
                this.meshes.push(g),
                g
              );
            };
          this.base = c(o, r.material, 0);
          let h = new fi();
          h.index = o.index;
          for (let d in o.attributes) h.setAttribute(d, o.attributes[d]);
          let u = new Float32Array(e);
          for (let d = 0; d < e; d++) u[d] = (d + 1) / e;
          (h.setAttribute("aShell", new Ze(u, 1)),
            (h.instanceCount = e),
            (h.boundingSphere = o.boundingSphere),
            c(h, t.shell.material, 1),
            t.coat.stars &&
              (c(DU(r, s), t.parts.stars.material, 0, {
                head: "attribute vec3 aDir; attribute vec2 aRad; attribute float aH;",
                place: `aC + bs.gba + normalize(aDir + position * smoothstep(0.03, 0.55, (bs.r - aRad.x) / max(aRad.y - aRad.x, 0.001)) / max(bs.r, 0.02)) * (bs.r + ${(n * 1.06).toFixed(4)} + aH * 0.012)`,
              }).material.side = sn),
            this.reset());
        }
        reset() {
          (this.k.fill(1),
            this.goal.fill(1),
            this.vel.fill(0),
            this.push.fill(0),
            this.write());
        }
        write() {
          let t = this.data;
          for (let e = 0; e < this.n; e++) {
            let n = is[e],
              s = this.k[e],
              r = n.r + (n.R - n.r) * Math.max(0, s),
              o = this.goal[e] === 0 && s < 0.015;
            ((t[e * 4] = o ? 0 : r * (1 - this.push[e] * 0.16)),
              (t[e * 4 + 1] = t[e * 4 + 3] = 0),
              (t[e * 4 + 2] = -this.push[e] * 0.02));
          }
          this.tex.needsUpdate = !0;
        }
        update(t) {
          let e = !1;
          for (let n = 0; n < this.n; n++) {
            let s = this.goal[n],
              r = s - this.k[n];
            (Math.abs(r) > 0.001 || Math.abs(this.vel[n]) > 0.001
              ? ((this.vel[n] += r * 210 * t),
                (this.vel[n] *= Math.exp(-15 * t)),
                (this.k[n] = Math.max(
                  s === 0 ? -0.1 : 0,
                  this.k[n] + this.vel[n] * t,
                )),
                (e = !0))
              : (this.k[n] = s),
              this.push[n] > 0.001
                ? ((this.push[n] *= Math.exp(-7 * t)), (e = !0))
                : (this.push[n] = 0));
          }
          return (e && this.write(), e);
        }
        worldOf(t, e = new P()) {
          let n = is[t];
          return (
            e.copy(n.c),
            this.base.applyBoneTransform(n.vert, e),
            e.applyMatrix4(this.base.matrixWorld)
          );
        }
        under(t, e, n, s, r, o) {
          let a = [];
          for (let l = 0; l < this.n; l++) {
            (this.worldOf(l, tx), tx.project(t));
            let c = Math.hypot(
              ((tx.x + 1) / 2) * s - e,
              ((1 - tx.y) / 2) * r - n,
            );
            c < o && a.push([c, l]);
          }
          return a.sort((l, c) => l[0] - c[0]).map((l) => l[1]);
        }
        isLong(t) {
          return this.goal[t] > 0;
        }
        clip(t) {
          return this.goal[t] === 0
            ? !1
            : ((this.goal[t] = 0), (this.vel[t] = -3.2), !0);
        }
        press(t, e = 1) {
          this.push[t] = Math.max(this.push[t], e);
        }
        get left() {
          let t = 0;
          for (let e = 0; e < this.n; e++) this.goal[e] > 0 && t++;
          return t;
        }
        get total() {
          return this.n;
        }
        dispose() {
          for (let t of this.meshes)
            (t.parent?.remove(t),
              t.material.dispose(),
              t.geometry !== ex && t.geometry.dispose());
          this.tex.dispose();
        }
      }));
  });
}
