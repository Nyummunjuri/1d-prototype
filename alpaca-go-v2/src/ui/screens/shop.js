// ui/screens/shop — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { ae, dn, dt } from "../../audio/engine.js";
import { Ae, Dt, M, Qt, pe, vn } from "../components.js";
var KB, VR, WR;
export { KB, VR, WR };
export function initialize() {
  WR = oe(() => {
    vn();
    dn();
    ((KB = {
      x: -2.6,
      y: 0.82,
      z: 0.5,
      d: 5.5,
      pitch: 6,
      yaw: 4,
      fov: 27,
      near: 1,
      dof: {
        band: 1,
        nearRange: 1.5,
        farRange: 7,
        farMax: 0.6,
        nearMax: 0.5,
        maxBlur: 8,
      },
    }),
      (VR = (i) => {
        let { S: t, st: e, root: n } = i,
          s = null;
        return {
          shop: {
            tab: "shop",
            keepW: 1.9,
            enter() {
              (t.settle(KB, 1.07, 1100),
                (s ??= t.card("stall", -3.9, -0.15, 2.7)),
                (s.visible = s.scale.x !== 1),
                t.put(5, -3.55, 0.55, 0.3).set({
                  speed: 0,
                  joy: 0,
                  sad: 0,
                  walk: 0,
                }),
                Ae(n, "Shop", {
                  icon: "nav-shop-2d",
                }));
              let o = M("div", "sp-purse");
              n.append(o);
              let a = () => {
                o.innerHTML = `<span><img src="./img/ui/coin.webp">${pe(e.coins)}</span><span><img src="./img/ui/gem.webp">${pe(e.gems)}</span>`;
              };
              (a(), (i.onCoins = a));
              let l = M("div", "sp-big");
              n.append(l);
              let c = (f) => {
                  i.toast(f);
                },
                h = (f, p, m, g, v) => {
                  let x = Qt(M("div", "sp-deal"), v);
                  return (
                    x.append(
                      Dt(f, "sp-art"),
                      M("div", "sp-nm", p),
                      M("div", "sp-sub", m),
                      M("div", "sp-price", g),
                    ),
                    x
                  );
                };
              l.append(
                h(
                  "bundle-starter",
                  "Starter Bundle",
                  "5,000 coins and 3 Rainbow Carrots",
                  "$0.99",
                  () => c("Prototype: no real purchases"),
                ),
                h(
                  "bundle-rainbow",
                  "Rainbow Carrots",
                  "&times;100",
                  "$4.99",
                  () => c("Prototype: no real purchases"),
                ),
              );
              let u = M("div", "sp-small");
              n.append(u);
              let d = (f, p, m, g) => {
                let v = Qt(
                  M("div", "sp-item"),
                  () => {
                    i.pay(m) && (g(), a(), dt.coin(4), ae(8));
                  },
                  !1,
                );
                return (
                  v.append(
                    Dt(f, "sp-art"),
                    M("div", "sp-nm", p),
                    M("div", "sp-c", `<img src="./img/ui/coin.webp">${pe(m)}`),
                  ),
                  v
                );
              };
              (u.append(
                d("item-seeds", "Golden Carrots", 800, () => {
                  ((e.carrots[2] += 2), c("+2 Golden Carrots"));
                }),
                d("item-collar", "Star Collar", 1500, () =>
                  c("Star Collar: not wearable yet"),
                ),
                d("item-bell", "Lucky Bell", 1200, () => {
                  ((e.career.mood = Math.min(100, e.career.mood + 20)),
                    c("Mood up"));
                }),
                d("item-boots", "Snow Boots", 2e3, () => {
                  ((e.career.sp += 20), c("+20 Skill Pts"));
                }),
              ),
                (this._stall = s));
            },
            leave() {
              (this._stall && (this._stall.visible = !1), (i.onCoins = null));
            },
          },
        };
      }));
  });
}
