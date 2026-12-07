// platform/safe-area — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { dn } from "../audio/engine.js";
import { rc } from "../app/navigation.js";
import { fc } from "./image-loading.js";
import { Bv } from "../scenes/equipment.js";
var eU, R3, $_, nU, C3, jn;
function zv(i) {
  let t, e, n, s;
  if (R3) [t = 0, e = 0, n = 0, s = 0] = R3;
  else {
    let a = getComputedStyle($_);
    [t, e, n, s] = [
      a.paddingLeft,
      a.paddingRight,
      a.paddingBottom,
      a.paddingTop,
    ].map((l) => parseFloat(l) || 0);
  }
  let r = i.getBoundingClientRect(),
    o = Math.round(Math.max(t - r.left, e - (innerWidth - r.right), 0));
  return (
    (jn.l = jn.r = Math.min(o, r.width * 0.2)),
    (jn.t = Math.round(Math.min(Math.max(s - r.top, 0), r.height * 0.15))),
    (jn.b = Math.round(
      Math.min(Math.max(n - (innerHeight - r.bottom), 0), r.height * 0.15),
    )),
    jn
  );
}
function L3(i, t) {
  for (let e of ["l", "r", "t", "b"])
    i.style.setProperty(`--safe-${e}`, jn[e] / t + "px");
}
function P3(i, t) {
  let e = "",
    n = () => {
      let r = zv(i),
        o = `${r.l},${r.t},${r.b}`;
      o !== e && ((e = o), t());
    },
    s = () => {
      (requestAnimationFrame(() => requestAnimationFrame(n)),
        setTimeout(n, 350));
    };
  (addEventListener("resize", s),
    screen.orientation?.addEventListener("change", s),
    visualViewport?.addEventListener("resize", s),
    document.addEventListener("fullscreenchange", s),
    document.addEventListener("visibilitychange", s),
    (e = `${zv(i).l},${jn.t},${jn.b}`));
}
export { eU, R3, $_, nU, C3, jn, zv, L3, P3 };
export function initialize() {
  dn();
  fc();
  rc();
  Bv();
  eU = new URLSearchParams(location.search);
  R3 = eU
    .get("safe")
    ?.split(",")
    .map((i) => Math.max(0, Number(i) || 0));
  $_ = document.createElement("div");
  $_.style.cssText =
    "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
  document.body.append($_);
  nU = [".fx-veil", ".r-tint", ".r-lines", ".rt-confetti"]
    .map((i) => "#ui " + i)
    .join(", ");
  C3 = document.createElement("style");
  C3.textContent = `${nU} { left: calc(-1 * var(--safe-l, 0px)); top: calc(-1 * var(--safe-t, 0px));
  width: calc(100% + var(--safe-l, 0px) + var(--safe-r, 0px)); height: calc(100% + var(--safe-t, 0px) + var(--safe-b, 0px)); }
#ui .fx-veil { padding: var(--safe-t, 0px) var(--safe-r, 0px) var(--safe-b, 0px) var(--safe-l, 0px); }`;
  document.head.append(C3);
  jn = {
    l: 0,
    r: 0,
    t: 0,
    b: 0,
  };
}
