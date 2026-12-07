// ui/screens/buildings — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { P, Ue } from "../../vendor/three-runtime.js";
import { ae, dn, dt } from "../../audio/engine.js";
import { Ae, An, Dt, Je, M, pe, tn, vn, ys } from "../components.js";
import { rx, sx } from "../ranch-hub.js";
var Dx, rz, oz, rC, oC;
export { Dx, rz, oz, rC, oC };
export function initialize() {
  oC = oe(() => {
    Ue();
    vn();
    rx();
    dn();
    ((Dx = {
      band: 3,
      nearRange: 4,
      farRange: 10,
      farMax: 0.55,
      nearMax: 0.5,
      maxBlur: 6,
    }),
      (rz = {
        stable: {
          x: -12.3,
          y: 0.9,
          z: 1.2,
          d: 11,
          pitch: 19,
          yaw: 12,
          fov: 27,
          near: 1,
          dof: Dx,
        },
        pond: {
          x: 9.9,
          y: 0.4,
          z: 2.5,
          d: 12,
          pitch: 24,
          yaw: 6,
          fov: 27,
          near: 1,
          dof: Dx,
        },
        field2: {
          x: 4.2,
          y: 0.4,
          z: -4.8,
          d: 13,
          pitch: 24,
          yaw: 6,
          fov: 27,
          near: 1,
          dof: Dx,
        },
        field3: {
          x: 12.3,
          y: 0.4,
          z: -1.3,
          d: 13,
          pitch: 24,
          yaw: 6,
          fov: 27,
          near: 1,
          dof: Dx,
        },
      }),
      (oz = 1e3),
      (rC = (i) => {
        let { S: t, st: e, root: n, B: s } = i,
          r = 0;
        return {
          locked: {
            tab: null,
            keepW: 3,
            enter({ id: o }) {
              let a = s[o];
              t.settle(rz[o], 1.08, 1100);
              let l = Ae(n, a.name, {
                  icon: sx[o],
                }),
                c = M("span", "lk-tag", "Locked");
              (l.append(c), An(n, e));
              let h = M("div", "lk-cards"),
                u = ys(null, "lk-card"),
                d = ys(null, "lk-card lk-need");
              (u.append(M("b", "", a.blurb), M("span", "", a.more ?? "")),
                h.append(u, d),
                n.append(h));
              let f = M("div", "hub-tag no-rise"),
                p = M("div", "hub-bub lock fresh");
              (p.append(Dt("padlock")), f.append(p), n.append(f));
              let m = new P(...a.pin),
                g = () => {
                  let w = t.screen(m);
                  f.style.transform = `translate(${w.x / i.k}px, ${w.y / i.k}px)`;
                };
              (t.onFrame(g), g(), tn(n));
              let v = () => {
                  i.pay(a.cost) &&
                    (i.hub.opened(o),
                    i.hold(!0),
                    dt.stamp?.(),
                    dt.coin(5),
                    ae(24),
                    (c.textContent = "Unlocked"),
                    c.classList.add("ok"),
                    p.replaceChildren(Dt("check")),
                    (p.className = "hub-bub done fresh"),
                    d.classList.add("ok"),
                    b("Unlocked!", "Have a look", "check"),
                    x.classList.add("lk-paid"),
                    (x.textContent = "Unlocked!"),
                    (r = setTimeout(() => {
                      (i.hold(!1), i.back());
                    }, oz)));
                },
                x = Je(n, `<img src="./img/ui/coin.webp">${pe(a.cost)}`, v),
                b = (w, S, E) => {
                  (d.replaceChildren(M("b", "", w), M("span", "", S)),
                    E &&
                      d.append(
                        Dt(E, "lk-mark", E === "coin" ? "./img/ui/" : void 0),
                      ));
                },
                y = a.cost - e.coins;
              a.need && e.ranchLvl < a.need
                ? (b(
                    `Needs Ranch Level ${a.need}`,
                    `You are Level ${e.ranchLvl}`,
                    "padlock",
                  ),
                  x.off(`Needs Ranch Level ${a.need}`))
                : y > 0
                  ? (b(
                      `Needs ${pe(a.cost)} coins`,
                      `You have ${pe(e.coins)}`,
                      "coin",
                    ),
                    x.off(`You need ${pe(y)} more coins`))
                  : (d.classList.add("ok"),
                    b("Ready to unlock", "You have enough coins", "check"));
            },
            leave() {
              (clearTimeout(r), i.hold(!1));
            },
          },
        };
      }));
  });
}
