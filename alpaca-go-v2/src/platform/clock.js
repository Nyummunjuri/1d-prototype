// platform/clock — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "./bundle-helpers.js";
var k3, K_, Y_, gameDate, dayKey, dayNumber, Wv, advanceClock, $v, initClock;
export {
  k3,
  K_,
  Y_,
  gameDate,
  dayKey,
  dayNumber,
  Wv,
  advanceClock,
  $v,
  initClock,
};
export function initialize() {
  initClock = oe(() => {
    ((k3 = {
      m: 6e4,
      h: 36e5,
      d: 864e5,
    }),
      (K_ = 0));
    try {
      let i = new URLSearchParams(location.search)
        .get("clock")
        ?.match(/^([+-]?\d+(?:\.\d+)?)([mhd])$/);
      i && (K_ = Number(i[1]) * k3[i[2]]);
    } catch {}
    ((Y_ = new Set()),
      (gameDate = () => new Date(Date.now() + K_)),
      (dayKey = (i = gameDate()) =>
        `${i.getFullYear()}-${String(i.getMonth() + 1).padStart(2, "0")}-${String(i.getDate()).padStart(2, "0")}`),
      (dayNumber = (i = gameDate()) =>
        Math.floor((i.getTime() - i.getTimezoneOffset() * 6e4) / k3.d)),
      (Wv = (i = gameDate()) => {
        let t = new Date(i);
        return (t.setHours(24, 0, 0, 0), t - i);
      }),
      (advanceClock = (i) => {
        K_ += i;
        for (let t of Y_) t();
      }),
      ($v = (i) => (Y_.add(i), () => Y_.delete(i))));
    typeof window < "u" &&
      (window.__clock = {
        now: gameDate,
        dayKey: dayKey,
        dayNo: dayNumber,
        skip: advanceClock,
      });
  });
}
