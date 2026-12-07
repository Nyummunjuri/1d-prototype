// scenes/feed-effects — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { Gt, P, Ue, Zf, Zt, hs } from "../vendor/three-runtime.js";
var xM, SA, TA, AO, RO, CO, LO, PO, EA, e0, Ec, yM, vx, AA;
function IO(i) {
  let t = (e0 + 1) * (Ec + 1),
    e = new Zt(),
    n = [];
  for (let s = 0; s < e0; s++)
    for (let r = 0; r < Ec; r++) {
      let o = s * (Ec + 1) + r,
        a = o + Ec + 1;
      n.push(o, o + 1, a, a, o + 1, a + 1);
    }
  return (
    e.setIndex(n),
    e.setAttribute("position", new Gt(new Float32Array(t * 3), 3).setUsage(Zf)),
    e.setAttribute("normal", new Gt(new Float32Array(t * 3), 3).setUsage(Zf)),
    e.setAttribute(
      "skinIndex",
      new Gt(
        new Uint16Array(t * 4).map((s, r) => (r % 4 ? 0 : i)),
        4,
      ),
    ),
    e.setAttribute(
      "skinWeight",
      new Gt(
        new Float32Array(t * 4).map((s, r) => (r % 4 ? 0 : 1)),
        4,
      ),
    ),
    e.setAttribute("_ao", new Gt(new Float32Array(t).fill(1), 1)),
    e
  );
}
export { IO, xM, SA, TA, AO, RO, CO, LO, PO, EA, e0, Ec, yM, vx, AA };
export function initialize() {
  AA = oe(() => {
    Ue();
    ((xM = [
      [0, 0.7268],
      [0.004, 0.7233],
      [0.008, 0.7218],
      [0.012, 0.7194],
      [0.016, 0.7185],
      [0.02, 0.7179],
      [0.024, 0.7176],
      [0.028, 0.7182],
      [0.032, 0.719],
      [0.036, 0.7201],
      [0.04, 0.7234],
    ]),
      (SA = 0.0028),
      (TA = 0.034),
      (AO = 0.026),
      (RO = 0.0024),
      (CO = 0.003),
      (LO = (i, t) => {
        let e = t - 0.71,
          n = i * i;
        return (
          0.54307 +
          0.44922 * e -
          8.42991 * e * e -
          3.97004 * n +
          25.32576 * n * e -
          87.4479 * n * n
        );
      }),
      (PO = (i, t, e) => {
        let n = t - 0.71;
        return e
          .set(
            7.94008 * i - 50.65152 * i * n + 349.79 * i * i * i,
            -(0.44922 - 16.85982 * n + 25.32576 * i * i),
            1,
          )
          .normalize();
      }),
      (EA = (i) => {
        let t = Math.min(Math.abs(i), 0.04),
          e = Math.min(xM.length - 2, Math.floor(t / 0.004)),
          [n, s] = xM[e],
          [r, o] = xM[e + 1];
        return s + ((o - s) * (t - n)) / (r - n);
      }),
      (e0 = 24),
      (Ec = 4),
      (yM = (i) => TA * 0.8 * i));
    vx = class {
      constructor(t) {
        let e = t.parts.mouth,
          n = t.parts.earIn,
          s = e.skeleton,
          r = s.bones.indexOf(t.rig.b.head.bone);
        ((this.meshes = [
          [e.material, 0],
          [n.material, 1],
        ].map(([o, a]) => {
          let l = new hs(IO(r), o);
          return (
            (l.name = a ? "mouthTongue" : "mouthOpen"),
            (l.bindMode = e.bindMode),
            l.bind(s, e.bindMatrix),
            l.position.copy(e.position),
            l.quaternion.copy(e.quaternion),
            l.scale.copy(e.scale),
            (l.frustumCulled = !1),
            (l.castShadow = !1),
            (l.renderOrder = a),
            (l.visible = !1),
            e.parent.add(l),
            l
          );
        })),
          (this.open = -1),
          (this.wide = -1));
      }
      set(t, e = 1) {
        if (
          ((t = Math.max(0, Math.min(1.2, t))),
          Math.abs(t - this.open) < 0.004 && Math.abs(e - this.wide) < 0.004)
        )
          return;
        ((this.open = t), (this.wide = e));
        let [n, s] = this.meshes,
          r = t > 0.02;
        if (((n.visible = r), (s.visible = r && t > 0.3), !r)) return;
        let o = AO * e,
          a = TA * t,
          l = EA(o) + SA,
          c = (m) => EA(m) + SA,
          h = (m) =>
            Math.min(
              c(m) - 4e-4,
              l - a * Math.sqrt(Math.max(0, 1 - (m / o) ** 2)),
            );
        if ((this.fill(n, RO, (m) => o * ((2 * m) / e0 - 1), c, h), !s.visible))
          return;
        let u = o * 0.64,
          d = a * 0.5 * Math.min(1, (t - 0.3) / 0.45),
          f = h(0),
          p = (m) => h(m) + 7e-4;
        this.fill(
          s,
          CO,
          (m) => u * ((2 * m) / e0 - 1),
          (m) =>
            Math.max(
              p(m),
              Math.min(c(m) - 0.0012, f + d * (1 - 0.55 * (m / u) ** 2)),
            ),
          p,
        );
      }
      fill(t, e, n, s, r) {
        let o = t.geometry.attributes.position,
          a = t.geometry.attributes.normal,
          l = new P();
        for (let c = 0; c <= e0; c++) {
          let h = n(c),
            u = s(h),
            d = r(h);
          for (let f = 0; f <= Ec; f++) {
            let p = c * (Ec + 1) + f,
              m = u + ((d - u) * f) / Ec;
            (PO(h, m, l),
              o.setXYZ(p, h + l.x * e, m + l.y * e, LO(h, m) + l.z * e),
              a.setXYZ(p, l.x, l.y, l.z));
          }
        }
        ((o.needsUpdate = !0), (a.needsUpdate = !0));
      }
      drop() {
        for (let t of this.meshes) (t.removeFromParent(), t.geometry.dispose());
      }
    };
  });
}
