// scenes/crop-effects — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { De, Eo, P, Ta, Tn, Ue, Wt, _r, ps } from "../vendor/three-runtime.js";
import { Bv, yc } from "./equipment.js";
import { gM, mx } from "./carrots.js";
var bO, _O, MO, wO, vM, EO, ta, TO, gx, wA;
function SO(i, t, e, n) {
  let s = `${i}:${t}:${e}:${n}`;
  return (
    vM.has(s) ||
      vM.set(
        s,
        mx(wO[i].clone(), (r, o) => o.setHex(t), e, n),
      ),
    vM.get(s)
  );
}
export { SO, bO, _O, MO, wO, vM, EO, ta, TO, gx, wA };
export function initialize() {
  wA = oe(() => {
    Ue();
    Bv();
    gM();
    ((bO = new Eo(1, 0)),
      (_O = new ps(1, 8, 6)),
      (MO = new Ta(1, 0)),
      (wO = {
        crumb: bO,
        drop: _O,
        star: MO,
      }),
      (vM = new Map()));
    ((EO = new _r(0.62, 1, 40).rotateX(-Math.PI / 2)),
      (ta = (i, t) => i + Math.random() * (t - i)),
      (TO = new P()),
      (gx = class {
        constructor(t, e) {
          ((this.g = new De()),
            (this.water = e),
            (this.list = []),
            (this.rings = []),
            t.add(this.g));
        }
        burst(
          t,
          {
            n: e = 6,
            cols: n = [16777215],
            shape: s = "crumb",
            gloss: r = 0.4,
            glow: o = 0,
            size: a = [0.008, 0.016],
            speed: l = [0.5, 1],
            dir: c = [0, 1, 0],
            spread: h = 0.7,
            grav: u = 5,
            drag: d = 0,
            life: f = 1.4,
            spin: p = 12,
            splash: m = !1,
          } = {},
        ) {
          let g = TO.set(...c).normalize(),
            v = new P(),
            x = Math.abs(g.y) < 0.9 ? new P(0, 1, 0) : new P(1, 0, 0),
            b = new P().crossVectors(g, x).normalize(),
            y = new P().crossVectors(g, b);
          for (let w = 0; w < e; w++) {
            let S = new Wt(
                SO(s, n[Math.floor(Math.random() * n.length)], r, o),
                yc,
              ),
              E = Math.random() * Math.PI * 2,
              _ = Math.sqrt(Math.random()) * h,
              A = g
                .clone()
                .addScaledVector(b, Math.cos(E) * _)
                .addScaledVector(y, Math.sin(E) * _)
                .normalize()
                .multiplyScalar(ta(...l));
            (S.position.copy(t), S.rotation.set(ta(0, 6), ta(0, 6), ta(0, 6)));
            let T = ta(...a);
            (S.scale.setScalar(T),
              v.set(ta(-1, 1), ta(-1, 1), ta(-1, 1)).normalize(),
              this.g.add(S),
              this.list.push({
                m: S,
                v: A,
                sz: T,
                grav: u,
                drag: d,
                life: f,
                age: 0,
                spin: ta(0.5, 1) * p,
                ax: v.clone(),
                splash: m,
                rest: 0,
              }));
          }
        }
        ring(t, e = 0.16, n = 0.6, s = 0) {
          let r = new Tn({
              color: 16777215,
              transparent: !0,
              opacity: 0,
              depthWrite: !1,
            }),
            o = new Wt(EO, r);
          (o.position.set(t.x, this.water.y + 0.006, t.z),
            o.scale.setScalar(0.001),
            (o.renderOrder = 2),
            this.g.add(o),
            this.rings.push({
              m: o,
              size: e,
              life: n,
              age: -s,
            }));
        }
        update(t) {
          let e = this.water;
          ((this.list = this.list.filter((n) => {
            n.age += t;
            let s = n.m;
            if (n.rest)
              return (
                (n.rest += t),
                s.scale.setScalar(n.sz * Math.max(0, 1 - n.rest / 0.35)),
                n.rest < 0.35 ? !0 : (s.removeFromParent(), !1)
              );
            ((n.v.y -= n.grav * t),
              n.drag && n.v.multiplyScalar(Math.exp(-n.drag * t)),
              s.position.addScaledVector(n.v, t),
              s.rotateOnAxis(n.ax, n.spin * t));
            let r =
              n.age > n.life - 0.25 ? Math.max(0, (n.life - n.age) / 0.25) : 1;
            s.scale.setScalar(n.sz * r);
            let o = e.over(s.position.x, s.position.z);
            return n.v.y < 0 && o && s.position.y < e.y
              ? (n.splash &&
                  n.sz > 0.012 &&
                  this.ring(s.position, 0.05 + n.sz * 2, 0.4),
                s.removeFromParent(),
                !1)
              : n.v.y < 0 && !o && s.position.y < 0.01
                ? ((s.position.y = 0.01), (n.rest = 1e-6), !0)
                : n.age >= n.life
                  ? (s.removeFromParent(), !1)
                  : !0;
          })),
            (this.rings = this.rings.filter((n) => {
              if (((n.age += t), n.age < 0)) return !0;
              let s = Math.min(1, n.age / n.life),
                r = 1 - (1 - s) * (1 - s) * (1 - s);
              return (
                n.m.scale.setScalar(
                  Math.max(0.001, n.size * (0.25 + 0.75 * r)),
                ),
                (n.m.material.opacity =
                  0.9 * (1 - s) * Math.min(1, n.age / 0.05)),
                s < 1
                  ? !0
                  : (n.m.material.dispose(), n.m.removeFromParent(), !1)
              );
            })));
        }
        drop() {
          for (let t of this.rings) t.m.material.dispose();
          (this.g.removeFromParent(), (this.list = []), (this.rings = []));
        }
      }));
  });
}
