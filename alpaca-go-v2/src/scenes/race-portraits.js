// scenes/race-portraits — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { Di, Gt, Zt, ue } from "../vendor/three-runtime.js";
var U_;
function a3(i) {
  let t = i >>> 0;
  return () => {
    t = (t + 1831565813) | 0;
    let e = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
}
export { a3, U_ };
export function initialize() {
  U_ = class {
    constructor(t) {
      let e = (this.N = 1e4);
      ((this.pos = new Float32Array(e * 3)),
        (this.vel = new Float32Array(e * 3)),
        (this.life = new Float32Array(e)),
        (this.max = new Float32Array(e)),
        (this.size = new Float32Array(e)),
        (this.col = new Float32Array(e * 4)),
        (this.grav = new Float32Array(e)),
        (this.drag = new Float32Array(e)),
        (this.i = 0));
      let n = new Zt();
      (n.setAttribute("position", new Gt(this.pos, 3)),
        n.setAttribute("aSize", new Gt(this.size, 1)),
        n.setAttribute("aCol", new Gt(this.col, 4)),
        (this.g = n),
        (this.mat = new ue({
          transparent: !0,
          depthWrite: !1,
          uniforms: {
            uH: {
              value: 1e3,
            },
          },
          vertexShader:
            "attribute float aSize; attribute vec4 aCol; varying vec4 vC; uniform float uH; void main(){ vC = aCol; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = aSize * uH * projectionMatrix[1][1] * 0.5 / max(-m.z, 0.3); }",
          fragmentShader:
            "varying vec4 vC; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q); if (d > 1.0) discard; float a = (1.0 - smoothstep(0.25, 1.0, d)) * vC.a; gl_FragColor = vec4(vC.rgb, a); }",
        })),
        (this.pts = new Di(n, this.mat)),
        (this.pts.frustumCulled = !1),
        (this.pts.renderOrder = 4),
        t.add(this.pts));
    }
    spawn(t, e, n, s, r, o, a, l, c = 1, h = 1, u = 1, d = 1, f = 7, p = 1.2) {
      let m = this.i;
      this.i = (m + 1) % this.N;
      let g = m * 3,
        v = m * 4;
      ((this.pos[g] = t),
        (this.pos[g + 1] = e),
        (this.pos[g + 2] = n),
        (this.vel[g] = s),
        (this.vel[g + 1] = r),
        (this.vel[g + 2] = o),
        (this.life[m] = l),
        (this.max[m] = l),
        (this.size[m] = a),
        (this.grav[m] = f),
        (this.drag[m] = p),
        // on grass and mud the white kick-up puffs read as dust, not snow (tint only touches the near-white ones)
        this.tint && c > 0.9 && h > 0.9 && u > 0.9 && ((c *= this.tint[0]), (h *= this.tint[1]), (u *= this.tint[2])),
        (this.col[v] = c),
        (this.col[v + 1] = h),
        (this.col[v + 2] = u),
        (this.col[v + 3] = d));
    }
    update(t, e) {
      this.mat.uniforms.uH.value = this.renderH || 1e3;
      let {
        N: n,
        life: s,
        max: r,
        pos: o,
        vel: a,
        size: l,
        col: c,
        grav: h,
        drag: u,
      } = this;
      for (let d = 0; d < n; d++) {
        if (s[d] <= 0) continue;
        s[d] -= t;
        let f = d * 3,
          p = Math.max(0, 1 - u[d] * t);
        if (
          ((a[f] *= p),
          (a[f + 2] *= p),
          (a[f + 1] -= h[d] * t),
          (o[f] += a[f] * t),
          (o[f + 1] += a[f + 1] * t),
          (o[f + 2] += a[f + 2] * t),
          o[f + 1] < 0.01 &&
            h[d] > 0 &&
            ((o[f + 1] = 0.01), (a[f + 1] *= -0.2)),
          s[d] <= 0)
        )
          l[d] = 0;
        else {
          let m = s[d] / r[d];
          c[d * 4 + 3] = Math.min(1, m * 2.2) * c[d * 4 + 3];
        }
      }
      ((this.g.attributes.position.needsUpdate = !0),
        (this.g.attributes.aSize.needsUpdate = !0),
        (this.g.attributes.aCol.needsUpdate = !0));
    }
  };
}
