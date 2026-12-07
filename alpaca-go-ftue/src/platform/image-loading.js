// platform/image-loading — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "./bundle-helpers.js";
var fc;
function rr(i) {
  return new Promise((t) => {
    let e = new Image(),
      n = 0;
    ((e.onload = () => t(e)),
      (e.onerror = () => {
        ++n < 5
          ? setTimeout(() => {
              e.src = `${i}?r=${n}`;
            }, 600 * n)
          : t(null);
      }),
      (e.src = i));
  });
}
function l3() {
  document.addEventListener(
    "error",
    (i) => {
      let t = i.target,
        e = (+t.dataset?.tries || 0) + 1;
      t.tagName !== "IMG" ||
        e >= 5 ||
        ((t.dataset.tries = e),
        setTimeout(() => {
          t.src = `${t.src.split("?")[0]}?r=${e}`;
        }, 600 * e));
    },
    !0,
  );
}
export { rr, l3, fc };
export function initialize() {
  fc = oe(() => {});
}
