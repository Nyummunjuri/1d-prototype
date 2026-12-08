import { memberHeadline } from "./live-rewards.js";
// systems/headline-cup — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { MEDAL_BANDS, awardMedal, tierPlace } from "../data/balance-v2.js";
import {
  ac,
  calculateRaceOdds,
  initRaceOdds,
  rollRacePlace,
} from "../race/odds.js";
import {
  Wv,
  dayKey,
  dayNumber,
  gameDate,
  initClock,
} from "../platform/clock.js";
var tz, ez, m0, Ou, KR, Px, nz, Tc, jR, il, YM, kx, Ix, KM, ZR, jM, QR;
function XM(i) {
  let t = dayKey();
  return (
    i.headline?.day !== t &&
      (i.headline = {
        day: t,
        left: ez,
        prized: !1,
      }),
    memberHeadline(i,i.headline),
    i.headline
  );
}
function JR(i, t, e, n = dayKey()) {
  awardMedal(i, Px.indexOf(Tc()), e);
  let s = XM(i),
    r = s.day === n;
  return (
    r && (s.left = Math.max(0, s.left - 1)),
    e >= 1 && e <= 3
      ? !t?.retired && (!r || !s.prized)
        ? (r && (s.prized = !0),
          (i.carrots[KR] = (i.carrots[KR] || 0) + 1),
          {
            coins: m0,
            carrot: 1,
          })
        : {
            coins: Ou,
            carrot: 0,
          }
      : {
          coins: 0,
          carrot: 0,
        }
  );
}
export {
  XM,
  JR,
  tz,
  ez,
  m0,
  Ou,
  KR,
  Px,
  nz,
  Tc,
  jR,
  il,
  YM,
  kx,
  Ix,
  KM,
  ZR,
  jM,
  QR,
};
export function initialize() {
  QR = oe(() => {
    initClock();
    initRaceOdds();
    ((tz = ["Speed", "Stamina", "Power", "Guts", "Wit"]),
      (ez = 3),
      (m0 = 1e3),
      (Ou = 200),
      (KR = 2),
      (Px = [
        {
          name: "Bluebell Dash",
          ground: "Grass",
          m: 1400,
          keys: [
            [0, 220],
            [2, 170],
          ],
          style: "Front",
        },
        {
          name: "River Bend Mile",
          ground: "Grass",
          m: 1600,
          keys: [
            [0, 210],
            [3, 165],
          ],
          style: "Late",
        },
        {
          name: "Clover Dash",
          ground: "Grass",
          m: 1200,
          keys: [
            [0, 225],
            [4, 160],
          ],
          style: "Front",
        },
        {
          name: "Pebble Hill",
          ground: "Mud",
          m: 1600,
          keys: [
            [2, 190],
            [1, 190],
          ],
          style: "Pace",
        },
        {
          name: "Lantern Loop",
          ground: "Grass",
          m: 2e3,
          keys: [
            [1, 205],
            [3, 170],
          ],
          style: "Late",
        },
        {
          name: "Primrose Sprint",
          ground: "Grass",
          m: 1200,
          keys: [
            [0, 230],
            [2, 175],
          ],
          style: "Front",
        },
        {
          name: "Icicle Mile",
          ground: "Snow",
          m: 1600,
          keys: [
            [1, 195],
            [4, 170],
          ],
          style: "Pace",
        },
      ]),
      // v2: needs shown are the bronze band; medals come from tiers.
      Px.forEach((c) => (c.keys = c.keys.map(([s], n) => [s, MEDAL_BANDS[3][n]]))),
      (nz = (i = dayNumber()) =>
        Px[(((i - 20765) % Px.length) + Px.length) % Px.length]),
      (Tc = () => nz()),
      (jR = (i) => i.keys.map(([t, e]) => `${tz[t]} ${e}`).join(", ")));
    ((il = (i) => XM(i).left),
      (YM = (i) => !XM(i).prized),
      (kx = () => {
        let i = Math.ceil(Wv(gameDate()) / 6e4);
        return i >= 60 ? `${Math.floor(i / 60)}h ${i % 60}m` : `${i}m`;
      }),
      (Ix = (i, t, e = t.style) =>
        calculateRaceOdds(i, t.keys, e, t.style, !1)),
      (KM = (i, t, e = t.style) => ac(Ix(i, t, e).top3)),
      (ZR = (i, t, e = t.style, n = Math.random) => tierPlace(i, t, n)),
      (jM = (i, t) =>
        [...i].sort(
          (e, n) => Ix(n, t).top3 - Ix(e, t).top3 || !!e.retired - !!n.retired,
        )));
  });
}
