// ui/screens/social — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { Ae, Dt, M, Qt, vn, ys } from "../components.js";
var jB, ZB, $R, qR;
export { jB, ZB, $R, qR };
export function initialize() {
  qR = oe(() => {
    vn();
    ((jB = {
      x: -2.1,
      y: 0.92,
      z: 0.3,
      d: 6.1,
      pitch: 6,
      yaw: 5,
      fov: 27,
      near: 1,
      dof: {
        band: 1.2,
        nearRange: 1.7,
        farRange: 7,
        farMax: 0.6,
        nearMax: 0.5,
        maxBlur: 8,
      },
    }),
      (ZB = [
        ["Alpacalypse", "Leader", "98,240", 7],
        ["Nina Wool", "Officer", "81,020", 5],
        ["Hayden", "Member", "64,700", 8],
        ["Tufty", "Member", "52,310", 3],
        ["You", "Member", "12,480", 4],
      ]),
      ($R = (i) => {
        let { S: t, st: e, root: n } = i,
          s = null;
        return {
          club: {
            tab: "social",
            keepW: 2,
            enter() {
              (t.settle(jB, 1.07, 1100),
                (s ??= t.card("clubhouse", -3.5, -1.6, 4.3)),
                (s.visible = s.scale.x !== 1),
                [
                  [8, -4.3, 0.5, 0.6],
                  [10, -3.15, 0.85, 0.2],
                  [1, -2.15, 0.45, -0.3],
                ].forEach(([c, h, u, d]) =>
                  t.put(c, h, u, d).set({
                    speed: 0,
                    joy: 0,
                    sad: 0,
                    walk: 0,
                  }),
                ),
                Ae(n, "Social", {
                  icon: "nav-club",
                }));
              let r = ys(null, "cl-panel");
              n.append(r);
              let o = M("div", "cl-head");
              (o.append(
                Dt("club-crest", "cl-crest"),
                M("div", "cl-nm", "Meadow Runners<small>A RANK</small>"),
                M("div", "cl-mem", "Members <b>24/30</b>"),
              ),
                r.append(o));
              let a = M("div", "cl-list");
              (r.append(a),
                ZB.forEach(([c, h, u, d]) => {
                  let f = M("div", "cl-row" + (c === "You" ? " me" : "")),
                    p = M("div", "fx-head"),
                    m = M("img");
                  ((m.src = `./img/feature/head-${d}.webp`),
                    p.append(m),
                    f.append(
                      p,
                      M("div", "cl-rn", `${c}<small>${h}</small>`),
                      M("div", "cl-fan", `<small>Fan points</small>${u}`),
                    ),
                    a.append(f));
                }));
              let l = Qt(M("div", "cl-cup"), () =>
                i.toast("Club Cup opens on Saturday in the full game"),
              );
              (l.append(
                Dt("club-cup"),
                M(
                  "div",
                  "",
                  "<b>Club Cup</b><small>Race together for the trophy</small>",
                ),
              ),
                r.append(l),
                (this._h = s));
            },
            leave() {
              this._h && (this._h.visible = !1);
            },
          },
        };
      }));
  });
}
