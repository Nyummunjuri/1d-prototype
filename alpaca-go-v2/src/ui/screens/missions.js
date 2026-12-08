// ui/screens/missions — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { dn, dt } from "../../audio/engine.js";
import { Dt, M, Qt, ao, pe, vn } from "../components.js";
var JB, QB, XR, YR;
export { JB, QB, XR, YR };
export function initialize() {
  YR = oe(() => {
    vn();
    dn();
    ((JB = [
      ["shear", "Shear an alpaca", 1, 400, "sack"],
      ["harvest", "Harvest 5 plots", 5, 300, "carrot-1"],
      ["feed", "Feed 3 carrots", 3, 300, "tub"],
      ["train", "Train 3 times", 3, 500, "btn-training"],
      ["breed", "Breed a baby", 1, 800, "breed-heart"],
    ]),
      (QB = [
        ["Welcome to the ranch", "A little something to start the herd.", 1e3],
        ["Club Cup results", "Meadow Runners came fourth!", 500],
        ["New coat in the shop", "Have you seen the Star Collar?", 200],
      ]),
      (XR = (i) => {
        let { st: t } = i;
        return {
          screens: {},
          pops: {
            missions() {
              if (t.original) { i.openScout?.(); return; }
              i.popup((n) => {
                n.append(M("div", "fx-pophead", "Missions"));
                let s = M("div", "ex-list");
                n.append(s);
                let r = () => {
                  s.innerHTML = "";
                  for (let [o, a, l, c, h] of JB) {
                    let u = Math.min(l, t.missions[o]),
                      d = M("div", "ex-row"),
                      f = t.claimed[o];
                    (d.append(
                      Dt(h, "ex-ic"),
                      M("div", "ex-t", `${a}<small>${u}/${l}</small>`),
                    ),
                      f
                        ? d.append(M("div", "ex-done", "Done"))
                        : d.append(
                            Qt(
                              M(
                                "div",
                                "fx-mini" + (u < l ? " off" : " green"),
                                `<img src="./img/ui/coin.webp">${pe(c)}`,
                              ),
                              () => {
                                if (u < l) return i.toast("Not done yet");
                                ((t.claimed[o] = !0),
                                  i.home.addCoins(c),
                                  dt.coin(4),
                                  r());
                              },
                              !1,
                            ),
                          ),
                      s.append(d));
                  }
                };
                r();
              }, "ex-pop");
            },
            mail() {
              i.popup((n) => {
                n.append(M("div", "fx-pophead", "Mail"));
                let s = M("div", "ex-list");
                (n.append(s),
                  QB.forEach(([r, o, a], l) => {
                    let c = M("div", "ex-row"),
                      h = "mail" + l;
                    (c.append(M("div", "ex-t", `${r}<small>${o}</small>`)),
                      c.append(
                        t.claimed[h]
                          ? M("div", "ex-done", "Done")
                          : Qt(
                              M(
                                "div",
                                "fx-mini green",
                                `<img src="./img/ui/coin.webp">${pe(a)}`,
                              ),
                              (u) => {
                                ((t.claimed[h] = !0),
                                  i.home.addCoins(a),
                                  dt.coin(4),
                                  u.currentTarget.replaceWith(
                                    M("div", "ex-done", "Done"),
                                  ));
                              },
                              !1,
                            ),
                      ),
                      s.append(c));
                  }));
              }, "ex-pop");
            },
            gift() {
              i.popup((n, s) => {
                (n.append(
                  M("div", "fx-pophead", "Daily Gift"),
                  Dt("carrot-3", "ex-gift"),
                ),
                  t.claimed.gift
                    ? n.append(M("div", "fx-popt", "Come back tomorrow"))
                    : n.append(
                        M("div", "fx-popt", "2 Golden Carrots"),
                        ao("Claim", () => {
                          ((t.claimed.gift = !0),
                            (t.carrots[2] += 2),
                            dt.fanfare(),
                            s(),
                            i.toast("Golden Carrots are in the silo"));
                        }),
                      ));
              }, "ex-pop small");
            },
          },
        };
      }));
  });
}
