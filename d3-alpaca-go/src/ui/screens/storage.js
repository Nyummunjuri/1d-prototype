// ui/screens/storage — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { dn, dt } from "../../audio/engine.js";
import { Ae, Dt, Fr, Je, M, Qt, Xe, pe, tn, vn, ys } from "../components.js";
import { CROP_TYPES, Tv, initCatalog } from "../../data/catalog.js";
var XO, YO, FA, DA;
export { XO, YO, FA, DA };
export function initialize() {
  DA = oe(() => {
    vn();
    initCatalog();
    dn();
    ((XO = {
      x: 0.65,
      y: 1.75,
      z: -5.8,
      d: 8.6,
      pitch: 9,
      yaw: 30,
      fov: 27,
      near: 1,
      dof: {
        band: 1.2,
        nearRange: 2,
        farRange: 9,
        farMax: 0.5,
        nearMax: 0.5,
        maxBlur: 6,
      },
    }),
      (YO = [
        ["lilac", "Lilac Wool", 45],
        ["cream", "Cream Wool", 30],
        ["cocoa", "Cocoa Wool", 60],
      ]),
      (FA = (i) => {
        let { S: t, st: e, root: n } = i;
        return {
          storage: {
            tab: null,
            keepW: 1.4,
            enter(s) {
              (t.settle(XO, 1.08, 1100),
                t.put(4, 0.35, -5.1, 0.45),
                Ae(n, "Silo", {
                  icon: "icon-silo",
                }),
                tn(n));
              let r = Je(n, "WOOL ORDERS", () => i.go("orders"), "st-orders"),
                o = M("div", "badge wo-badge");
              r.append(o);
              let a = ys(null, "st-panel");
              n.append(a);
              let l = M("div", "fx-tabs"),
                c = M("div", "st-body"),
                h = M("div", "st-foot");
              a.append(l, c, h);
              let u = s?.tab || "wool",
                d = {
                  wool: Qt(M("div", "fx-tabbtn", "Wool"), () => {
                    ((u = "wool"), m());
                  }),
                  carrots: Qt(M("div", "fx-tabbtn", "Carrots"), () => {
                    ((u = "carrots"), m());
                  }),
                };
              l.append(d.wool, d.carrots);
              let f = Fr("green"),
                p = M("div", "st-used");
              h.append(p, f);
              let m = () => {
                if (
                  (d.wool.classList.toggle("on", u === "wool"),
                  d.carrots.classList.toggle("on", u === "carrots"),
                  (c.innerHTML = ""),
                  u === "wool")
                )
                  for (let [x, b, y] of YO) {
                    let w = M("div", "st-row"),
                      S = e.wool[x];
                    w.append(
                      Dt("wool-" + x, "st-ic"),
                      M(
                        "div",
                        "st-nm",
                        `${b}<small><img src="./img/ui/coin.webp">${y} each</small>`,
                      ),
                      M("div", "st-n", `&times;${S}`),
                    );
                    let E = Qt(
                      M("div", "fx-mini" + (S ? "" : " off"), "Sell All"),
                      () => {
                        if (!e.wool[x]) return;
                        let _ = e.wool[x] * y;
                        ((e.wool[x] = 0), i.home.addCoins(_));
                        let A = w.getBoundingClientRect(),
                          T = n.getBoundingClientRect(),
                          N = i.k;
                        (Xe(
                          n,
                          `<img src="./img/ui/coin.webp">+${pe(_)}`,
                          (A.left - T.left) / N + 170,
                          (A.top - T.top) / N,
                          "fx-gain gold",
                        ),
                          dt.coin(5),
                          i.orders.changed());
                      },
                      !1,
                    );
                    (w.append(E), c.append(w));
                  }
                else
                  CROP_TYPES.forEach((x, b) => {
                    let y = M("div", "st-row"),
                      w = e.carrots[b];
                    (y.append(
                      Dt(x.icon, "st-ic"),
                      M("div", "st-nm", `${x.name}<small>${x.hint}</small>`),
                      M("div", "st-n", `&times;${w}`),
                    ),
                      y.append(
                        Qt(M("div", "fx-mini", "Feed"), () => i.go("feed")),
                      ),
                      c.append(y));
                  });
                let g = Tv(e);
                ((p.innerHTML = `Storage <b>${g}/${e.cap}</b>`),
                  f.set(g / e.cap));
                let v = i.orders.ready();
                ((o.textContent = v), o.classList.toggle("on", v > 0));
              };
              (m(), (i.orders.onChange = m));
            },
            leave() {
              i.orders.onChange = null;
            },
          },
        };
      }));
  });
}
