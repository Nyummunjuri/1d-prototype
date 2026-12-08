import { renderShop } from '../shop-live.js';
// ui/screens/shop — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { dn } from "../../audio/engine.js";
import { Ae, vn } from "../components.js";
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
              this.cleanup = renderShop(i);
              this._stall = s;
            },
            leave() {
              this.cleanup?.();
              (this._stall && (this._stall.visible = !1), (i.onCoins = null));
            },
          },
        };
      }));
  });
}
