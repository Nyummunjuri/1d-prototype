// ui/screens/headline-cup — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { STAT_NAMES5 } from "../stat-cell.js";
import { oe } from "../../platform/bundle-helpers.js";
import { dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
  Dt,
  He,
  Je,
  M,
  Qt,
  Sn,
  Xe,
  pe,
  rn,
  tn,
  vn,
} from "../components.js";
import { Ns, bs } from "../../data/equipment.js";
import { SKILL_CATALOG, initCatalog } from "../../data/catalog.js";
import { Gi, Rv, initRaceSimulation } from "../../race/simulation.js";
import { dayKey, initClock } from "../../platform/clock.js";
import { TIERS, tierFor, firstMedalPlace } from "../../data/balance-v2.js";
import { $p, initBreedingAndRank } from "../../systems/breeding-rank.js";
import { findRaceSeed, initCareerRules } from "../../systems/career.js";
import { Pu, a0, na, s0 } from "./care.js";
import {
  JR,
  KM,
  Ou,
  QR,
  Tc,
  YM,
  ZR,
  il,
  jM,
  jR,
  kx,
  m0,
} from "../../systems/headline-cup.js";
import { Ac, g0 } from "../../systems/mail.js";
var QM, sz, Fx, nC, eC, iC, sC;
export { QM, sz, Fx, nC, eC, iC, sC };
export function initialize() {
  sC = oe(() => {
    vn();
    initCatalog();
    bs();
    initRaceSimulation();
    dn();
    initClock();
    QR();
    initCareerRules();
    a0();
    s0();
    g0();
    initBreedingAndRank();
    ((QM = (i) => $p(i, "E")),
      (sz = "Opens at Stable Rank E"),
      (Fx = `<img class="fx-img" src="${He}coin.webp" draggable="false">`),
      (nC =
        '<img class="fx-img" src="./img/feature/carrot-3.webp" draggable="false">'),
      (eC = (i, t) => YM(i) && !t?.retired));
    Pu({
      id: "headline",
      order: 20,
      icon: "club-cup",
      name: "Headline Cup",
      go: "headline",
      sub: () => `${Tc().name}, new every day`,
      side: (i) =>
        (il(i)
          ? `<span>${il(i)} ${il(i) === 1 ? "entry" : "entries"} left</span>`
          : `<span>New race in ${kx()}</span>`) +
        (YM(i)
          ? `<span class="p">${Fx}<b>${pe(m0)}</b>${nC}</span>`
          : `<span class="p">${Fx}<b>${Ou}</b></span>`),
      lock: (i) => (QM(i) ? null : sz),
      ready: (i) => QM(i) && il(i) > 0,
    });
    Ac({
      id: "headline",
      from: "Rosa",
      title: "Headline Cup is open!",
      go: "headline",
      cta: "Go",
      body: "A new featured race every day. Each day you get 3 entries.<br>Your first top 3 of the day wins 1,000 coins and a Golden Carrot.<br>It never affects a career, so there is nothing to lose.",
      when: QM,
    });
    iC = (i) => {
      let { S: t, st: e, root: n } = i,
        s = null,
        r = !1,
        o = 0,
        a = 0,
        l = 0,
        c = (u) => ({
          name: u.name,
          coat: u.coat,
          st: [...u.st],
          skill:
            SKILL_CATALOG.find((d) => d.id === u.skills?.[0])?.name ?? null,
        });
      return {
        headline: {
          enter(u) {
            ((r = !1), Ns(null));
            let d = Tc();
            if ((e.herd.forEach((L) => na(L)), !s || !e.herd.includes(s))) {
              let L = jM(e.herd, d);
              s = L.find((k) => !k.retired) ?? L[0];
            }
            // scenery behind the screen matches today's course ground
            i.race.surfaceHint = ["Grass", "Mud", "Snow"].includes(d?.ground) ? { ground: d.ground, course: d.name } : null;
            ((t.guest = i.race),
              i.race.stand(c(s)),
              Ae(n, "Headline Cup", {
                icon: "nav-race",
              }));
            let f = An(n, e);
            tn(n);
            let p = M("div", "rc-side"),
              m = M("div", "rc-who"),
              g = M("div", "rc-apts");
            (p.append(m, g), n.append(p));
            let v = (L) => {
                let k = M("div", "rc-apt rc-plain");
                return (k.append(M("span", "", L)), k);
              },
              x = () => {
                let L = Tc();
                ((m.textContent = s.name),
                  m.append(rn(s)),
                  g.replaceChildren(v(L.ground), M("i"), v(`${L.m}m`)));
              },
              b = M("div", "fx-panel rc-panel hl-panel"),
              y = M("div", "hl-top"),
              w = M("div", "hl-list");
            (b.append(
              y,
              w,
              M(
                "div",
                "hl-safe",
                "No risk: Headline Cups never affect careers",
              ),
            ),
              n.append(b));
            let S = () => {
                let L = Tc(),
                  k = il(e),
                  B = eC(e, s),
                  H = B
                    ? `<small>First top 3:</small><span>${Fx}<b>${pe(m0)}</b>${nC}</span>`
                    : `<small>${s.retired ? "Retired runners:" : "Big prize won today"}</small><span><em>Top 3</em>${Fx}<b>${Ou}</b></span>`;
                y.innerHTML = `<div class="hl-day">Today</div><div class="hl-what"><b>${L.name}</b><span>${L.ground} ${L.m}m</span><small class="hl-keys">${L.keys.map(([k, v]) => `<i class="sc-chip"><img src="./img/feature/stat-${STAT_NAMES5[k].toLowerCase()}.webp">${STAT_NAMES5[k]} ${v}</i>`).join("")}</small></div><div class="hl-prize${B ? "" : " small"}">${H}</div><div class="hl-left${k ? "" : " out"}">${k ? `<b>${k}</b>${k === 1 ? "entry" : "entries"} left` : `New race in<b>${kx()}</b>`}</div>`;
              },
              E = new Map(),
              _ = () => {
                let L = Tc(),
                  k = jM(e.herd, L),
                  B = k[0];
                (w.replaceChildren(), E.clear());
                for (let H of k) {
                  let q = KM(H, L),
                    z = M(
                      "div",
                      "hl-row" +
                        (H === s ? " on" : "") +
                        (H.retired ? " old" : ""),
                    ),
                    G = M("div", "hl-tags");
                  H.retired && G.append(M("i", "hl-old", "Retired"));
                  G.append(M("i", "hl-tier t" + tierFor(H, L), TIERS[tierFor(H, L)]));
                  let O = M("div", "hl-pct", `<b>${q}%</b>`);
                  (H === B && O.prepend(Dt("team-crown-1", "hl-crown")),
                    z.append(Sn(H), M("b", "hl-nm", H.name), G, O),
                    Qt(z, () => A(H), !1),
                    E.set(H, z),
                    w.append(z));
                }
              },
              A = (L) => {
                L !== s &&
                  (dt.pick(),
                  E.get(s)?.classList.remove("on"),
                  (s = L),
                  E.get(L)?.classList.add("on", "hit"),
                  i.fade(() => {
                    (i.race.stand(c(s)), x(), S());
                  }));
              },
              T = Je(n, "ENTER", function L(k) {
                if (k !== !0 && i.careReady)
                  return i.careReady(s, () => L(!0), {
                    from: "headline",
                  });
                let B = s,
                  H = Tc(),
                  q = dayKey(),
                  z = null;
                ((r = !0),
                  Ns({
                    title: H.name,
                    ground: H.ground,
                    keys: H.keys,
                    m: H.m,
                    once: !0,
                    headline: !0,
                    style: H.style,
                    pay: (G) => ((z = JR(e, B, G, q)), z.coins),
                    win: (G) => ({
                      pct: KM(B, H, G),
                      label: "Top 3",
                    }),
                    fix: (G) => {
                      let O = Rv(),
                        $ = findRaceSeed(O, G, firstMedalPlace(e, ZR(B, H, G)));
                      return (
                        (O.formK = $?.formK ?? 1),
                        Gi(O),
                        $?.seed ?? null
                      );
                    },
                    note: (G) => {
                      if (G == null)
                        return eC(e, B)
                          ? {
                              img: "./img/feature/carrot-3.webp",
                              small: "First top 3 wins",
                              big: `${pe(m0)} + Golden Carrot`,
                            }
                          : {
                              img: He + "coin.webp",
                              small: "Top 3 wins",
                              big: `${Ou} coins`,
                            };
                      if (z?.carrot)
                        return {
                          img: "./img/feature/carrot-3.webp",
                          small: "Big prize!",
                          big: "Golden Carrot",
                          got: !0,
                        };
                      if (z?.coins)
                        return {
                          img: He + "coin.webp",
                          small: B.retired
                            ? "Retired runner"
                            : "Big prize won today",
                          big: `Top 3: ${Ou}`,
                          got: !0,
                        };
                      let O = il(e);
                      return O
                        ? {
                            img: "./img/feature/carrot-3.webp",
                            small: `${O} ${O === 1 ? "entry" : "entries"} left today`,
                            big: "Top 3 to win",
                          }
                        : {
                            img: "./img/feature/carrot-3.webp",
                            small: "No entries left",
                            big: "New race tomorrow",
                          };
                    },
                  }),
                  (i.race.way = "Headline"),
                  (i.afterRace = () => ((i.afterRace = null), "headline")),
                  i.go("race"));
              }),
              N = () =>
                T.off(il(e) ? null : `No entries left. New race in ${kx()}`),
              C = () => {
                (x(), S(), _(), N());
              };
            C();
            let I = dayKey();
            ((l = setInterval(() => {
              dayKey() !== I ? ((I = dayKey()), C()) : (S(), N());
            }, 2e4)),
              (i.headlinePaint = () => {
                ((I = dayKey()), C());
              }),
              typeof u == "number" &&
                u > 0 &&
                ((o = u),
                (a = setTimeout(() => {
                  let L = o;
                  (h(),
                    dt.pick(),
                    Xe(n, `+${pe(L)}`, i.W - 470, 86, "rc-paid"),
                    f.firstChild?.classList.add("fx-bump"));
                }, 420))));
          },
          leave() {
            i.race.surfaceHint = null;
            (clearInterval(l),
              (i.headlinePaint = null),
              (t.guest = null),
              h(),
              r || (Gi(null), Ns(null)));
          },
        },
      };
      function h() {
        (clearTimeout(a), o && (i.home.addCoins(o), (o = 0)));
      }
    };
  });
}
