import { mockAd, liveStyle } from "../live-ui.js";
import { XM as headlineState } from "../../systems/headline-cup.js";
// ui/screens/headline-cup — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { STAT_NAMES5, statRowHTML, capsOf } from "../stat-cell.js";
import { raceStrip, shortName } from "../race-strip.js";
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
import { Ns, bs, es } from "../../data/equipment.js";
import { SKILL_CATALOG, initCatalog } from "../../data/catalog.js";
import { Gi, Rv, initRaceSimulation } from "../../race/simulation.js";
import { dayKey, initClock } from "../../platform/clock.js";
import { MEDAL_BANDS, tierFor, firstMedalPlace } from "../../data/balance-v2.js";
import { $p, initBreedingAndRank } from "../../systems/breeding-rank.js";
import { initCareerRules } from "../../systems/career.js";
import { findRaceSeedAsync, warmSeedWorker } from "../../race/seed-client.js";
import { Pu, a0, na, s0 } from "./care.js";
import {
  JR,
  KM,
  Px,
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
      unlock: "headline",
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
            warmSeedWorker();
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
                ((m.textContent = s.name), m.append(rn(s)));
                // runner picker in the same place as on the other race screens (8 Dec 2026 race set)
                g.className = "rc-apts rs-pick";
                g.replaceChildren(
                  ...jM(e.herd, L).map((a) => {
                    const k = M("div", "rs-pk" + (a === s ? " on" : ""), `<img src="${a.face || `./img/feature/head-${a.coat}.webp`}" draggable="false"><b>${a.name}</b>${a.retired ? '<em>Retired</em>' : ""}`);
                    Qt(k, () => A(a), !1);
                    return k;
                  }),
                );
              },
              b = M("div", "fx-panel rc-panel hl-panel cc-on hl-on rs-a"),
              y = M("div", "hl-top"),
              w = M("div", "hl-list");
            n.append(b);
            const entry = M("div", "rs-entry");
            n.append(entry);
            // 8 Dec 2026 race set: the same strip + card as the Career screen.
            // Strip: this week's 7 courses (today highlighted). Card: course picture, key stats, medal bands, note.
            const DAY3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            const slug = (c) => c.name.toLowerCase().replace(/[^a-z]+/g, "-");
            const GND = { Grass: "grass", Mud: "mud", Snow: "snow" };
            const MED = { 1: "Gold", 2: "Silver", 3: "Bronze" };
            let S = () => {
                let L = Tc(),
                  k = il(e),
                  B = eC(e, s),
                  today = Px.indexOf(L),
                  img = (src, c = "") => `<img class="${c}" src="${src}" draggable="false">`;
                // 8 Dec 2026 option A: progress track of this week's 7 courses (race-strip.js)
                const row = raceStrip(
                  Px.map((c, i) => {
                    const got = e.medals?.[i] || {},
                      best = [1, 2, 3].find((p) => got[p]);
                    return i === today
                      ? { art: `./img/medals/${slug(c)}-1.webp`, name: shortName(c.name), st: "now", sub: `Today · ${kx()}` }
                      : i < today && best
                        ? { art: `./img/medals/${slug(c)}-${best}.webp`, name: shortName(c.name), st: "done", sub: `${MED[best]} won` }
                        : { art: `./img/medals/${slug(c)}-1.webp`, name: shortName(c.name), st: i < today ? "past" : "next", sub: DAY3[i] };
                  }),
                );
                const have = es(s.coat, s.st);
                const tier = tierFor(s, L), won = e.medals?.[today] || {};
                const nextTier = tier > 0 ? Math.max(1, tier - 1) : 3;
                const medals = [3, 2, 1].map((p) => {
                  const band = MEDAL_BANDS[p], got = !!won[p];
                  return `<div class="hl-m${got ? " got" : ""}${!got && p === nextTier ? " next" : ""}">${img(`./img/medals/${slug(L)}-${p}.webp`)}<span><b>${MED[p]}${got ? " ✓" : ""}</b>${band[0]} · ${band[1]}</span></div>`;
                }).join("");

                const best = [1, 2, 3].find((p) => won[p]);
                const short = L.keys.map(([st, v]) => [st, v - have[st]]).filter(([, d]) => d > 0).sort((a, b2) => b2[1] - a[1])[0];
                const note = [short ? `<b>${STAT_NAMES5[short[0]]} is short</b> for bronze` : tier ? `Ready for <b>${MED[tier]}</b>` : "", B ? `First top 3 today: ${pe(m0)} + carrot` : `Top 3: ${Ou}`].filter(Boolean).join(" · ");
                const card = M("div", "cc-card");
                card.innerHTML = `<div class="cc-thumb hl-pic" style="background-image:url(./img/headline/${slug(L)}.webp)"><span class="cc-dist">${img("./img/feature/team-flag.webp")}${L.m.toLocaleString("en-US")} m</span></div><div class="cc-info"><div class="cc-top"><b class="cc-name">${L.name}</b><i class="cc-gnd ${GND[L.ground]}">${L.ground}</i><i class="cc-gnd d">${L.m} m</i></div><div><div class="rs-zone">Key stats for a medal</div><div class="sc-row cc-sc">${statRowHTML(have, capsOf(s), { needs: L.keys, dimOthers: true })}</div></div><div class="hl-meds">${medals}</div><div class="cc-note">${note}</div></div>`;
                b.replaceChildren(row, card);
                entry.innerHTML = k ? `${img("./img/medals/" + slug(L) + "-1.webp")}<b>${k}</b> ${k === 1 ? "entry" : "entries"} <small>left today</small>` : `<small>New race in</small> <b>${kx()}</b>`;
                entry.classList.toggle("out", !k);
              },
              E = new Map(),
              _ = () => x(),
              A = (L) => {
                L !== s &&
                  (dt.pick(),
                  E.get(s)?.classList.remove("on"),
                  (s = L),
                  E.get(L)?.classList.add("on", "hit"),
                  i.fade(() => {
                    (i.race.stand(c(s)), x(), S());
                  }), x(), S());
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
                    fixAsync: async (G) => {
                      const request = i.race.starting, sim = i.race.sim, O = Rv();
                      // Keep the original random draws and search inputs at START.
                      const place = firstMedalPlace(e, ZR(B, H, G));
                      const seed = (Math.random() * 1e9) | 0;
                      const $ = await findRaceSeedAsync(O, G, place, seed);
                      if (i.race.starting !== request || i.race.sim !== sim || i.race.state !== "prep") return null;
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
            if(e.original?.ftueDone){liveStyle();const ad=M('button','dg-headline-ad','AD · +1 Headline entry');ad.onclick=()=>mockAd(i,'headline','One more Headline race?','feature/club-cup',()=>{headlineState(e).left++;C();});n.append(ad);}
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
