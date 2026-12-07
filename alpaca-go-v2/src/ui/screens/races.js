// ui/screens/races — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
  Dt,
  He,
  M,
  On,
  Qt,
  Sn,
  Xe,
  pe,
  rn,
  vn,
} from "../components.js";
import { Ns, bs, co } from "../../data/equipment.js";
import { Gi, gi, initRaceSimulation } from "../../race/simulation.js";
import {
  Zo,
  careerStatus,
  initCareerRules,
  ja,
  jo,
  jp,
} from "../../systems/career.js";
import { OA, a0, o0, s0 } from "./care.js";
import { HOP, hopState } from "../../data/balance-v2.js";
import { getHopCtx, openHurdleHop } from "../hurdle-hop.js";
var nB, jA, iB, KA, ZA, TM;
export { nB, jA, iB, KA, ZA, TM };
export function initialize() {
  TM = oe(() => {
    vn();
    bs();
    initRaceSimulation();
    dn();
    a0();
    s0();
    initCareerRules();
    ((nB = [
      {
        ground: "Snow",
        m: gi,
      },
      {
        ground: "Grass",
        m: 1600,
      },
      {
        ground: "Mud",
        m: 1400,
      },
    ]),
      (jA = (i) =>
        nB[co.indexOf(i)] || {
          ground: i.ground,
          m: i.m,
        }),
      (iB =
        '<svg viewBox="0 0 24 24"><path d="M8.5 4.5 16 12l-7.5 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
      (KA = (i) => {
        let t = M("div", "rc-apt rc-plain");
        return (t.append(M("span", "", i)), t);
      }),
      (ZA = (i) => {
        let { S: t, st: e, root: n } = i,
          s = null,
          r = !1,
          o = 0,
          a = 0,
          l = () => {
            (clearTimeout(a), o && (i.home.addCoins(o), (o = 0)));
          };
        return {
          races: {
            tab: "race",
            enter(c) {
              ((s = ja(e)?.a || i.who()),
                (r = !1),
                Ns(null),
                (t.guest = i.race),
                i.race.stand(jp(s)),
                Ae(n, "Race", {
                  icon: "nav-race",
                }));
              let h = An(n, e),
                u = M("div", "rc-side cr-wide"),
                d = M("div", "rc-who"),
                f = M("div", "rc-apts"),
                p = o0(i, s, {
                  from: "races",
                  back: (y) => ({
                    id: y.id,
                  }),
                  cls: "rc-moodc",
                });
              // A3 hub (8 Dec): the who/mood side panel is gone; "Change" lives on the Career card.
              u.append(d, f);
              let m = (y) => {
                ((d.textContent = s.name), d.append(rn(s)));
                let w = careerStatus(s).cup;
                if (
                  (f.replaceChildren(
                    ...(w ? [KA(w.ground), M("i"), KA(`${w.m}m`), M("i")] : []),
                    p,
                  ),
                  p.paint(s),
                  y)
                )
                  for (let S of f.querySelectorAll(".rc-apt span"))
                    (S.classList.remove("fx-bump"),
                      S.offsetWidth,
                      S.classList.add("fx-bump"));
              };
              m();
              let g = M("div", "rb-grid");
              n.append(g);
              // Race hub A3: four equal cards, Career → Headline Cup → Hurdle Hop → Championship.
              let x = () => {
                g.replaceChildren();
                const txt = (html) => { const t = document.createElement("div"); t.innerHTML = html || ""; return t; };
                const modes = OA().filter((y) => ["career", "headline", "champ"].includes(y.id));
                const byId = Object.fromEntries(modes.map((y) => [y.id, y]));
                const hop = hopState(e), hopOpen = !!e.original?.hlMedal || !!Object.keys(e.medals || {}).length;
                const cs = careerStatus(s), left = Math.max(0, 4 - (s?.career?.next ?? 0));
                const cards = [
                  byId.career && {
                    id: "career", y: byId.career, tag: "YOUR NEXT RACE", act: "Enter",
                    sub: `${s.name} · ${cs.cup ? cs.cup.name : "Career done"}`,
                    status: cs.state === "done" ? "Career done" : `${left} ${left === 1 ? "cup" : "cups"} left`,
                    change: jo(e).length > 1,
                  },
                  byId.headline && {
                    id: "headline", y: byId.headline, tag: "TODAY", act: "Enter",
                    sub: String(byId.headline.sub?.(e) || "").split(",")[0],
                    status: txt(byId.headline.side?.(e)).querySelector("span")?.textContent || "",
                  },
                  {
                    id: "hurdle", tag: "JUMP & DUCK", act: "Play",
                    lockText: hopOpen ? null : "Opens after your first medal",
                    sub: "Jump, duck & switch lanes",
                    status: hop.tickets > 0 ? `1 ticket + ${HOP.carrots} carrots` : "No tickets left",
                    open: () => openHurdleHop(getHopCtx() || i),
                  },
                  byId.champ && {
                    id: "champ", art: "championship", y: byId.champ, tag: "BIG FINAL", act: "Enter",
                    sub: byId.champ.lock?.(e) ? "Earn fame to unlock" : String(byId.champ.sub?.(e) || ""),
                    status: txt(byId.champ.side?.(e)).textContent.trim() || "",
                  },
                ].filter(Boolean);
                for (const c of cards) {
                  const w = c.lockText ?? c.y?.lock?.(e) ?? null;
                  const card = M("div", "rb-card" + (w ? " lock" : ""));
                  card.dataset.mode = c.id;
                  const m = /([\d,]+)\s*\/\s*([\d,]+)/.exec(c.status || ""), pct = m ? Math.min(100, (100 * +m[1].replace(/,/g, "")) / +m[2].replace(/,/g, "")) : null;
                  card.innerHTML = `<div class="rb-art"><img src="./img/race-hub/${c.art || c.id}.webp" draggable="false"><span class="rb-tag">${w ? "LOCKED" : c.tag}</span></div>
                    <div class="rb-info"><h2>${c.y?.name || "Hurdle Hop"}</h2><p class="rb-sub${c.change ? " tap" : ""}">${c.sub}${c.change ? ' <u>⇄</u>' : ""}</p></div>
                    <div class="rb-bottom"><div class="rb-status">${w && pct != null ? '<div class="rb-meter"><i style="width:' + pct + '%"></i></div>' : ""}${w && c.id === "hurdle" ? "After the Headline Cup" : c.status}</div>
                    ${w ? '<div class="rb-lock"><img src="./img/feature/padlock.webp" draggable="false">Locked</div>' : `<div class="fx-cta rb-cta">${c.act}</div>`}</div>`;
                  if (c.change) Qt(card.querySelector(".rb-sub"), (ev) => { ev?.stopPropagation?.(); b(); }, !1);
                  Qt(
                    card,
                    () => {
                      if (w) {
                        (i.toast(w), ae(10), dt.no(), card.classList.remove("no"), card.offsetWidth, card.classList.add("no"));
                        return;
                      }
                      c.open ? c.open() : i.go(c.y.go);
                    },
                    !w,
                  );
                  g.append(card);
                }
              };
              x();
              let b = () =>
                i.popup((y, w) => {
                  (y.classList.add("rc-pop", "cg-pop"),
                    y.append(M("div", "fx-pophead", "Who runs?")));
                  let S = M("div", "rc-grid");
                  for (let E of jo(e)) {
                    let _ = careerStatus(E),
                      A = M("div", "rc-cell" + (E === s ? " on" : "")),
                      T = M("b", "", E.name);
                    (T.append(rn(E)),
                      A.append(
                        Sn(E),
                        T,
                        M("div", "cg-mini", _.cup ? _.cup.name : "Career done"),
                        M(
                          "div",
                          "cg-mini",
                          `<i class="cg-pill ${_.state}">${Zo(_)}</i>`,
                        ),
                      ),
                      Qt(
                        A,
                        () => {
                          (w(),
                            E !== s &&
                              (dt.pick(),
                              i.fade(() => {
                                ((s = E),
                                  (e.career.who = E.id),
                                  i.race.stand(jp(E)),
                                  m(!0),
                                  x());
                              })));
                        },
                        !1,
                      ),
                      S.append(A));
                  }
                  y.append(S);
                });
              typeof c == "number" &&
                c > 0 &&
                ((o = c),
                (a = setTimeout(() => {
                  let y = o;
                  (l(),
                    dt.pick(),
                    Xe(n, `+${pe(y)}`, i.W - 470, 86, "rc-paid"),
                    h.firstChild?.classList.add("fx-bump"));
                }, 420)));
            },
            leave() {
              ((t.guest = null), l(), r || Gi(null));
            },
          },
        };
      }));
  });
}
