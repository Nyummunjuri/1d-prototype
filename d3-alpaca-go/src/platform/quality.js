// platform/quality — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "./bundle-helpers.js";
var oT, sT, kF, NF, Bi, iv, aT, lT, rT, Jl;
function cT(i = window.devicePixelRatio || 1) {
  let t = Math.max(Bi ? 1 : 2, rT * i);
  return Math.min(i, Number(oT.get("dpr")) || t);
}
export { cT, oT, sT, kF, NF, Bi, iv, aT, lT, rT, Jl };
export function initialize() {
  Jl = oe(() => {
    ((oT = new URLSearchParams(location.search)),
      (sT = oT.get("lite")),
      (kF =
        /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)),
      (NF =
        matchMedia("(pointer: coarse)").matches &&
        !matchMedia("(any-pointer: fine)").matches),
      (Bi = sT === "1" ? !0 : sT === "0" ? !1 : NF && !kF),
      (iv = 4),
      (aT = 512),
      (lT = 0.6),
      (rT = 0.7));
  });
}
