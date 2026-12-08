import { mockAd, liveStyle } from "../live-ui.js";
import { scoutAction } from "../../systems/scout-goals.js";
// ui/screens/wool-orders — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { dn, dt } from "../../audio/engine.js";
import { Dt, He, M, Pp, Qt, Xe, lo, pe, vn } from "../components.js";
import { Tv, initCatalog } from "../../data/catalog.js";
import { $v, Wv, dayNumber, initClock } from "../../platform/clock.js";
var Ux, az, Ox, aC, lC;
export { Ux, az, Ox, aC, lC };
export function initialize() {
  lC = oe(() => {
    vn();
    initCatalog();
    dn();
    initClock();
    ((Ux = {
      cream: ["Cream Wool", 30],
      cocoa: ["Cocoa Wool", 60],
      lilac: ["Lilac Wool", 45],
    }),
      (az = {
        easy: "Easy",
        medium: "Medium",
        rare: "Rare",
      }),
      (Ox = [
        [
          {
            tier: "easy",
            need: [["cream", 36]],
            coins: 1600,
          },
          {
            tier: "medium",
            need: [
              ["cream", 30],
              ["cocoa", 12],
            ],
            coins: 2600,
          },
          {
            tier: "rare",
            need: [["lilac", 10]],
            coins: 2400,
            gems: 10,
          },
        ],
        [
          {
            tier: "easy",
            need: [["cocoa", 24]],
            coins: 2e3,
          },
          {
            tier: "medium",
            need: [
              ["cream", 40],
              ["lilac", 16],
            ],
            coins: 3100,
          },
          {
            tier: "rare",
            need: [["lilac", 24]],
            coins: 4e3,
            gems: 15,
          },
        ],
        [
          {
            tier: "easy",
            need: [["cream", 48]],
            coins: 2e3,
          },
          {
            tier: "medium",
            need: [
              ["cocoa", 20],
              ["lilac", 20],
            ],
            coins: 3400,
          },
          {
            tier: "rare",
            need: [["lilac", 30]],
            coins: 4500,
            gems: 15,
          },
        ],
      ]),
      (aC = (i) => {
        let { st: t } = i,
          e = () => {
            let b = dayNumber();
            return (
              (t.orders ??= {
                first: b,
                day: b,
                done: [],
              }),
              t.orders.day !== b && ((t.orders.day = b), (t.orders.done = []), (t.orders.swaps = {})),
              t.orders
            );
          },
          n = () => {
            let b = e();
            return Ox[
              (((b.day - b.first) % Ox.length) + Ox.length) % Ox.length
            ].map((order,index)=>b.swaps?.[index]||order);
          },
          s = (b) =>
            b.need.reduce(
              (y, [w, S]) => y + Math.max(0, S - (t.wool[w] ?? 0)),
              0,
            ),
          r = () => {
            let b = e();
            return n().filter((y, w) => !b.done.includes(w) && s(y) === 0)
              .length;
          },
          o = () => {
            let b = Wv(),
              y = Math.floor(b / 36e5),
              w = Math.floor(b / 6e4) % 60;
            return `${y}h ${w}m`;
          },
          a = (b, y) => {
            let w = Math.max(0, t.cap - Tv(t)),
              S = Math.min(y, w),
              E = y - S,
              _ = E * (Ux[b]?.[1] ?? 0);
            return (
              (t.wool[b] = (t.wool[b] ?? 0) + S),
              E && i.home.addCoins(_),
              m(),
              {
                keep: S,
                sold: E,
                coins: _,
              }
            );
          },
          l = (b) =>
            t.herd.find((y) => y.wool === b && y.retired) ??
            t.herd.find((y) => y.wool === b),
          c = i.home.root,
          h = Pp(M("div", "hw hw-orders"), 10, 384, 234, 78),
          u = M("div", "hw-in");
        ((u.style.transform = "scale(0.77)"),
          (u.style.transformOrigin = "0 0"));
        let d = M("div", "badge wo-badge");
        (u.append(
          Pp(M("div", "wo-plank"), 0, 4, 304, 92),
          Pp(Dt("sack", "pic wo-sack"), 4, -10, 112),
          Pp(M("div", "wo-st", "WOOL<br>ORDERS"), 132, 16, 164),
        ),
          h.append(u, d),
          c.append(Qt(h, () => i.go("orders"))));
        function f() {
          let b = r();
          ((d.textContent = b),
            d.classList.toggle("on", b > 0),
            h.classList.toggle("wo-hot", b > 0));
        }
        let p = null,
          m = () => {
            (f(), p?.(), i.orders?.onChange?.());
          };
        f();
        let g = dayNumber(),
          v = () => {
            dayNumber() !== g && ((g = dayNumber()), m());
          };
        return (
          $v(() => {
            ((g = dayNumber()), m());
          }),
          setInterval(v, 2e4),
          {
            screens: {},
            pops: {
              orders: () => {
                i.popup((b, y) => {
                  let w = b.parentNode,
                    S = M("div", "wo-head"),
                    E = M("div", "wo-timer");
                  S.append(M("div", "wo-name", "Rosa's Wool Orders"), E);
                  let _ = M("div", "wo-cards"),
                    A = M("div", "wo-have");
                  b.append(S, _, A);
                  let T = () => {
                      E.textContent = `New orders in ${o()}`;
                    },
                    N = setInterval(
                      () => (b.isConnected ? T() : clearInterval(N)),
                      15e3,
                    ),
                    C = () => {
                      let k = e(),
                        B = n(),
                        H = k.day;
                      (T(),
                        (_.innerHTML = ""),
                        B.forEach((q, z) => {
                          let G = k.done.includes(z),
                            O = s(q),
                            $ = M(
                              "div",
                              `wo-card ${q.tier}` +
                                (G ? " done" : O ? "" : " ok"),
                            );
                          $.append(
                            M("i", "wo-pin"),
                            M("div", "wo-tag", az[q.tier]),
                          );
                          let K = M("div", "wo-art");
                          q.need.forEach(([W]) => K.append(Dt("wool-" + W)));
                          let it = M(
                              "div",
                              "wo-what",
                              q.need
                                .map(([W, Y]) => `${Y} ${Ux[W][0]}`)
                                .join("<br>"),
                            ),
                            et = M("div", "wo-bars");
                          q.need.forEach(([W, Y]) => {
                            let j = G ? Y : Math.min(Y, t.wool[W] ?? 0);
                            et.append(
                              M(
                                "div",
                                "wo-bar" + (j >= Y ? " full" : ""),
                                `${j} / ${Y}`,
                              ),
                            );
                          });
                          let st = M(
                            "div",
                            "wo-pay",
                            `<img src="${He}coin.webp"><b>${pe(q.coins)}</b>` +
                              (q.gems
                                ? `<img src="${He}gem.webp"><b>${q.gems}</b>`
                                : ""),
                          );
                          ($.append(K, it, et, st),
                            G
                              ? $.append(M("div", "wo-stamp", "Delivered"))
                              : O
                                ? $.append(
                                    Qt(
                                      M("div", "wo-btn need", `NEED ${O} MORE`),
                                      () => {
                                        let W = q.need.find(
                                            ([j, Mt]) => (t.wool[j] ?? 0) < Mt,
                                          )[0],
                                          Y = l(W);
                                        (y(),
                                          i.go(
                                            "shear",
                                            {
                                              id: Y?.id,
                                              from: "orders",
                                            },
                                            {
                                              lean: "shed",
                                            },
                                          ));
                                      },
                                    ),
                                  )
                                : $.append(
                                    Qt(
                                      M("div", "wo-btn go", "DELIVER"),
                                      (W) => I(H, z, q, W.currentTarget),
                                      !1,
                                    ),
                                  ),
                            _.append($));
                          if(!G&&t.original?.ftueDone){liveStyle();const ad=M('button','wo-ad','AD · Swap order');ad.onclick=()=>mockAd(i,'order','Try a different wool order?','feature/wool-cream',()=>{const orders=e();(orders.swaps||={})[z]=structuredClone(Ox[(((orders.day-orders.first+1)%Ox.length)+Ox.length)%Ox.length][z]);C();},()=>e().day===H&&!e().done.includes(z));$.append(ad);}
                        }),
                        (A.innerHTML = "<b>Your wool:</b>"));
                      for (let q of Object.keys(Ux)) {
                        let z = M("div", "wo-chip", `<b>${t.wool[q] ?? 0}</b>`);
                        (z.prepend(Dt("wool-" + q)), A.append(z));
                      }
                    },
                    I = (k, B, H, q) => {
                      let z = e();
                      if (z.day !== k) {
                        C();
                        return;
                      }
                      if (z.done.includes(B) || s(H)) return;
                      let G = w.getBoundingClientRect(),
                        O = G.height / 852 || 1,
                        $ = q.getBoundingClientRect(),
                        K = ($.left + $.width / 2 - G.left) / O,
                        it = ($.top + $.height / 2 - G.top) / O;
                      for (let [Y, j] of H.need) t.wool[Y] -= j;
                      (z.done.push(B), scoutAction(t, "orders"), m(), dt.fanfare());
                      let et = !1,
                        st = () => {
                          et ||
                            ((et = !0),
                            i.home.addCoins(H.coins),
                            H.gems && i.addGems(H.gems));
                        };
                      (setTimeout(st, 900),
                        Xe(
                          w,
                          `<img src="${He}coin.webp">+${pe(H.coins)}`,
                          K,
                          it - 70,
                          "fx-gain gold big",
                        ));
                      let W = [...document.querySelectorAll(".fx-purse")].find(
                        (Y) => Y.offsetParent,
                      );
                      if (W)
                        for (let Y = 0; Y < 6; Y++)
                          lo(
                            w,
                            "../ui/coin",
                            K + (Y - 2.5) * 18,
                            it,
                            W.firstChild,
                            {
                              size: 70,
                              delay: Y * 70,
                              ms: 560,
                              arc: 90,
                              spin: 200,
                              onland: () => {
                                (dt.coin(Y), Y === 5 && st());
                              },
                            },
                          );
                    };
                  C();
                  let L = () => (b.isConnected ? C() : p === L && (p = null));
                  p = L;
                }, "wo-pop");
              },
            },
            ready: r,
            addWool: a,
            changed: m,
            onChange: null,
            WOOL: Ux,
          }
        );
      }));
  });
}
