// platform/bundle-helpers — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
var CC, oe, $x;
export { CC, oe, $x };
export function initialize() {
  CC = Object.defineProperty;
  oe = (i, t, e) => () => {
    if (e) throw e[0];
    try {
      return (i && (t = i((i = 0))), t);
    } catch (n) {
      throw ((e = [n]), n);
    }
  };
  $x = (i, t) => {
    for (var e in t)
      CC(i, e, {
        get: t[e],
        enumerable: !0,
      });
  };
}
