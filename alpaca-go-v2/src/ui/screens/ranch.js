// ui/screens/ranch — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { ae, dn, dt } from "../../audio/engine.js";
import { Ae, Dt, M, Qt, pe, tn, vn, ys } from "../components.js";
import { rx, sx } from "../ranch-hub.js";
var YB, HR, GR;
export { YB, HR, GR };
export function initialize() {
  GR = oe(() => {
    vn();
    rx();
    dn();
    ((YB = {
      x: -0.8,
      y: 0,
      z: -2.2,
      d: 46,
      pitch: 44,
      yaw: 2,
      fov: 22,
      near: 2,
      dof: {
        band: 14,
        nearRange: 14,
        farRange: 40,
        farMax: 0.4,
        nearMax: 0.4,
        maxBlur: 4,
      },
    }),
      (HR = (i) => {
        let { S: t, st: e, root: n, B: s } = i;
        return {
          ranch: {
            tab: null,
            keepW: 0.1,
            enter() {
              (t.settle(YB, 1.05, 1300),
                (t.drift = 0.3),
                Ae(n, "My Ranch", {
                  icon: "icon-barn",
                }),
                tn(n));
              let r = M("div", "rn-lvl");
              n.append(r);
              let o = ys(null, "rn-panel");
              n.append(o);
              let a = M("div", "rn-list");
              o.append(a);
              let l = null,
                c = () => 8e3 * (e.ranchLvl - 2),
                h = () => {
                  ((r.innerHTML = `Ranch Lv <b>${e.ranchLvl}</b>`),
                    (a.innerHTML = ""));
                  for (let d of Object.keys(s)) {
                    let f = s[d],
                      p = i.hub.isLocked(d),
                      m = M(
                        "div",
                        "rn-row" + (p ? " lock" : "") + (l === d ? " on" : ""),
                      );
                    if (
                      (m.append(Dt(sx[d], "rn-ic")),
                      m.append(
                        M("div", "rn-nm", `${f.name}<small>${f.blurb}</small>`),
                      ),
                      d === "barn")
                    )
                      m.append(
                        Qt(
                          M(
                            "div",
                            "fx-mini gold",
                            `<img src="./img/ui/coin.webp">${pe(c())}<small>Upgrade</small>`,
                          ),
                          () => {
                            if (e.ranchLvl >= 6)
                              return i.toast("Top level for this demo");
                            i.pay(c()) &&
                              (e.ranchLvl++,
                              dt.fanfare(),
                              ae(30),
                              i.toast(`Ranch Lv ${e.ranchLvl}`),
                              h());
                          },
                          !1,
                        ),
                      );
                    else if (p) {
                      let g = !f.need || e.ranchLvl >= f.need;
                      m.append(
                        Qt(
                          M(
                            "div",
                            "fx-mini" + (g ? " green" : " off"),
                            g
                              ? `<img src="./img/ui/coin.webp">${pe(f.cost)}`
                              : `Ranch Lv ${f.need}`,
                          ),
                          () => {
                            if (!g)
                              return i.toast(`Reach Ranch Lv ${f.need} first`);
                            (u(d),
                              i.go("locked", {
                                id: d,
                              }));
                          },
                          !1,
                        ),
                      );
                    } else
                      f.to && f.to !== "ranch"
                        ? m.append(
                            Qt(M("div", "fx-mini", "Go"), () =>
                              i.go(f.to, {
                                id: d,
                                from: "ranch",
                              }),
                            ),
                          )
                        : m.append(M("div", "rn-open", "Open"));
                    (m.addEventListener("click", () => u(d)), a.append(m));
                  }
                },
                u = (d) => {
                  l = d;
                  let f = s[d];
                  (t.to(
                    {
                      x: f.x + 1.8,
                      y: 0,
                      z: f.z,
                      d: 21,
                      pitch: 34,
                      yaw: 3,
                      fov: 22,
                    },
                    800,
                  ),
                    [...a.children].forEach((p, m) =>
                      p.classList.toggle("on", Object.keys(s)[m] === d),
                    ),
                    dt.whoosh?.());
                };
              h();
            },
            leave() {
              t.drift = 1;
            },
          },
        };
      }));
  });
}
