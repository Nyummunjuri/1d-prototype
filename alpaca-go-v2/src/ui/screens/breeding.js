import { foalContributions } from "../../systems/breeding-rank.js";
import { createBreedBoard } from "../breed-board.js";
import { studBoard, sireAvailable, useStudTicket } from "../../systems/stud-board.js";
import { scoutAction } from "../../systems/scout-goals.js";
import { gradeOf } from "../stat-cell.js";
import { statCap } from "../../data/balance-v2.js";
import { foalStars } from "../../data/balance-v2.js";
// ui/screens/breeding — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { leavePresentation } from "../d3-presentations.js";
import { oe } from "../../platform/bundle-helpers.js";
import { At, P, Re, Ue } from "../../vendor/three-runtime.js";
import { Po, Rs } from "../../scenes/postprocessing.js";
import { AE, Pb, RE, TE } from "../../scenes/alpaca/celebration.js";
import {
  COAT_CATALOG,
  Yn,
  initAlpacaModels,
  mp,
} from "../../scenes/alpaca/model.js";
import { ae, dn, dt, vv } from "../../audio/engine.js";
import {
  Ae,
  An,
  Dt,
  He,
  Je,
  M,
  On,
  Qt,
  Xe,
  fn,
  pe,
  rn,
  tn,
  vn,
} from "../components.js";
import {
  SKILL_CATALOG,
  STAT_NAMES,
  Va,
  initCatalog,
} from "../../data/catalog.js";
import { dayKey, gameDate, initClock } from "../../platform/clock.js";
import {
  $3,
  K3,
  Ko,
  Kv,
  Mc,
  Us,
  V3,
  W3,
  X3,
  Xp,
  Y3,
  Yv,
  bu,
  initBreedingAndRank,
  jv,
  yu,
  z3,
} from "../../systems/breeding-rank.js";
import { $i, Mx, Wi, sR } from "../../scenes/breeding-stage.js";
import { lR, uo, wx } from "../../scenes/inheritance-effects.js";
var Fu,
  Zn,
  zr,
  l0,
  bB,
  mR,
  cR,
  _B,
  MB,
  on,
  wB,
  hR,
  SB,
  Sx,
  Ex,
  uR,
  ia,
  EB,
  dR,
  fR,
  TB,
  pR,
  DM,
  c0,
  AB,
  createBreedingScreens,
  initBreedingScreen;
export {
  Fu,
  Zn,
  zr,
  l0,
  bB,
  mR,
  cR,
  _B,
  MB,
  on,
  wB,
  hR,
  SB,
  Sx,
  Ex,
  uR,
  ia,
  EB,
  dR,
  fR,
  TB,
  pR,
  DM,
  c0,
  AB,
  createBreedingScreens,
  initBreedingScreen,
};
export function initialize() {
  initBreedingScreen = oe(() => {
    Ue();
    vn();
    initCatalog();
    dn();
    initAlpacaModels();
    Pb();
    sR();
    lR();
    Rs();
    initClock();
    initBreedingAndRank();
    ((Fu = 0.82),
      ({ smoothstep: Zn, lerp: zr, clamp: l0, euclideanModulo: bB } = Re),
      (mR = Math.PI * 2),
      (cR = (i) => new At(i)),
      (_B = (i) => 1 + 2.7 * (i - 1) ** 3 + 1.7 * (i - 1) ** 2),
      (MB = (i, t, e) => i + (bB(t - i + Math.PI, mR) - Math.PI) * e),
      (on = {
        rise: 0.4,
        pinch: 2.5,
        burst: 2.75,
        land: 3.6,
      }),
      (wB = 0.09),
      (hR = 0.3),
      (SB = 0.62),
      (Sx = {
        x: 0,
        y: 0.68,
        z: 0,
        d: 3.9,
        pitch: 5,
        yaw: 0,
        fov: 27,
      }),
      (Ex = {
        x: 0,
        y: 0.34,
        z: 0,
        d: 2.62,
        pitch: 3.5,
        yaw: 0,
        fov: 27,
      }),
      (uR = {
        y: 0.47,
        d: 3.5,
      }),
      (ia = {
        from: 2.5,
        x: 0.8,
        z: -0.1,
        yaw: 0.8,
        look: 0.42,
        gait: 0.7,
        time: 1.2,
      }),
      (EB = 218),
      (dR = [4856990, 11020444]),
      (fR = [16727950, 16758062]),
      (TB = {
        a: 15877775,
        b: 16756838,
        core: 16773324,
      }),
      (pR = ["Pip", "Bibi", "Puff", "Nimbus", "Tofu", "Dumpling"]), // FTUE v2: the first foal is Pip
      (DM = (i) => {
        let t = M("img", "br-bust");
        return (
          (t.src = `${On}cut-${i.cut ?? i.coat}.webp`),
          (t.draggable = !1),
          t
        );
      }),
      (c0 = (i) => `<svg viewBox="0 0 24 24"><path d="${i}"/></svg>`),
      (AB = {
        Speed: c0(
          "M1 17.5c3.4 0 6.4-1.4 8.3-4.4L11.6 9l3.2 2.3c1.5 1 3.2 1.6 5 1.9 1.9.3 3.2 1.3 3.2 3.2V18H1z",
        ),
        Stamina: c0(
          "M12 21.5S2 15.2 2 8.4A5.4 5.4 0 0 1 12 5.6a5.4 5.4 0 0 1 10 2.8c0 6.8-10 13.1-10 13.1z",
        ),
        Power: c0(
          "M4 20c-1.4-5.2-.4-9.6 2.7-13L9.8 3.7l3.4 1.9-1.6 3.2 2.5 1.2c3.4-1.6 7.9.3 7.9 4.5 0 3.3-2.3 5.5-5.6 5.5z",
        ),
        Guts: c0(
          "M13 1.5c1 4.6 6.5 6.9 6.5 13.2a7.5 7.5 0 0 1-15 0c0-3.2 1.8-5 2.4-7.9 2.2 1 3.3 2.8 3.5 4.4 1.8-2.4 3.2-5.6 2.6-9.7z",
        ),
        Wit: c0(
          "M12 4 0 9.8l12 5.8 9.6-4.6V17H24V9.8zM4.6 14.8v3.7c3.8 3.2 11 3.2 14.8 0v-3.7L12 18.4z",
        ),
      }),
      (createBreedingScreens = (i) => {
        let { S: t, st: e, root: n } = i,
          s = new Mx(t),
          r = new wx(t, s.scene),
          o = [null, null],
          a = (T) =>
            e.herd.find((N) => N.id === T) ?? Yv.find((N) => N.id === T),
          l = (T, N) => $3(e, T, N),
          c = [
            "stat-speed",
            "stat-stamina",
            "stat-power",
            "stat-guts",
            "stat-wit",
          ],
          h = (T) =>
            Ko(T)
              .map(
                (N) =>
                  `<img src="${On}${c[N.stat]}.webp" alt="${bu[N.stat]}">${"&#9733;".repeat(N.stars)}`,
              )
              .join("&ensp;"),
          u = (T) => {
            let N = Us(e).filter((L) => Mc(e, L)),
              C = (L) => N.some((k) => k.id === L);
            T && C(T)
              ? (o[0] = T)
              : C(o[0]) || (o[0] = (Xp(e)?.[0] ?? N[0]).id);
            studBoard(e);
            let I = a(o[0]);
            jv(e, I).some((L) => L.id === o[1] && sireAvailable(e,L)) ||
              (o[1] = Yv.find(L => L.tier === "Mid")?.id ?? null);
          },
          d = () =>
            mp
              .map((T) => COAT_CATALOG[T].name)
              .join(", ")
              .replace(/, ([^,]*)$/, " or $1"),
          f = (T, N) =>
            [...new Set([...T.skills, ...N.skills])]
              .map((C) => SKILL_CATALOG.find((I) => I.id === C))
              .filter(Boolean),
          p = (T) => {
            for (
              let N = parseFloat(getComputedStyle(T).fontSize);
              T.scrollWidth > T.clientWidth && N > 14;
              N--
            )
              T.style.fontSize = N - 1 + "px";
          },
          m = (T) => T.grade ?? T.rating,
          g = (T) => {
            let N = M("div", "br-tag"),
              C = m(T);
            return (
              C && N.append(M("i", "br-grade" + (C === "S" ? " s" : ""), C)),
              N.append(M("b", "", T.name), rn(T)),
              N
            );
          },
          v = (T) => yu(T).map(a).filter(Boolean),
          x = (T, N, C) => {
            let I = M("div", "br-par " + N),
              L = M("div", "br-kin"),
              k = v(T);
            if ((!T.stud && Ko(T).length && L.append(M("div", "br-spk", h(T))), T.stud)) {
              let B = M("div", "br-found");
              B.innerHTML = `<img src="./img/feature/cut-${T.coat}.webp" style="width:96px;height:96px;object-fit:contain"><div class="bm-tchips"><i class="bm-tier">${T.tier}</i><i class="bm-free">${!e.breeds && T.tier === "Mid" ? "Free" : pe(T.price)}</i></div>`;
              L.append(B);
            } else
              for (let B of k) {
                let H = M("div", "br-row");
                (H.append(DM(B), M("b", "", B.name), rn(B)), L.append(H));
              }
            if (!T.stud && !k.length) {
              let B = M("div", "br-found");
              (B.append(Dt("tuft"), M("b", "", "Ranch founder")), L.append(B));
            }
            return (
              I.append(T.stud ? M("div", "br-tag", `<b>${T.name}</b>`) : g(T), L, M("i", "br-bra")),
              C && N !== "b" && I.append(Qt(M("div", "br-chg", "Change"), C)),
              n.append(I),
              I.querySelectorAll("b").forEach(p),
              I
            );
          },
          b = () => {
            let T = M("div", "br-ticks", "<i></i><i></i><i></i><i></i>");
            return (n.append(T), T);
          },
          y = () => {
            let T = M("div", "br-heart");
            return (T.append(Dt("heart")), n.append(T), T);
          },
          w = () => {
            let T = M("div", "br-band");
            for (let N of STAT_NAMES) T.append(M("span", "", AB[N] + N));
            return T;
          },
          S = (T = 0.6, N = 0) => {
            let C = t.screen(new P(N, T, $i.Z));
            return [C.x / i.k, C.y / i.k];
          },
          E = (T = 12, N = 130, C = 0) => {
            let [I, L] = S(0.34, C);
            for (let k = 0; k < T; k++) {
              let B = Xe(
                n,
                '<img src="./img/feature/tuft.webp">',
                I,
                L,
                "br-puff",
              );
              (B.style.setProperty("--a", (k / T) * 360 + "deg"),
                B.style.setProperty("--d", N + Math.random() * N + "px"));
            }
          },
          _ = (T, N) => {
            let C = Math.random() * 100 < l(T, N),
              I = Math.random() < 0.5 ? T : N,
              L = COAT_CATALOG[I.coat],
              k = COAT_CATALOG[T.coat].stars
                ? T
                : COAT_CATALOG[N.coat].stars
                  ? N
                  : null,
              B = 13 + Object.keys(COAT_CATALOG).filter((j) => +j >= 13).length,
              H = mp[e.breeds % mp.length],
              q = COAT_CATALOG[H],
              z = I.cut ?? I.coat,
              G = C ? H : z;
            ((COAT_CATALOG[B] = {
              ...L,
              name: L.name,
              stars: k ? COAT_CATALOG[k.coat].stars : void 0,
              spots: L.spots,
            }),
              C &&
                Object.assign(COAT_CATALOG[B], {
                  pat: q.pat,
                  pa: q.pa,
                  pb: q.pb,
                  pc: q.pc,
                }));
            let O = L.name.replace(/ Baby$/, ""),
              $ = C
                ? {
                    ...COAT_CATALOG[B],
                    ...q,
                    name: q.name,
                    stars: q.stars ?? COAT_CATALOG[B].stars,
                  }
                : {
                    ...COAT_CATALOG[B],
                    name: `${O} Baby`,
                  },
              K = W3(T, N),
              it = Y3(T, N),
              et = [...new Set(it.map(([j]) => j))],
              [st, W] = it[0] ?? [],
              Y = {
                id: "foal" + e.breeds,
                name: pR[e.breeds % pR.length],
                sex: Math.random() < 0.5 ? "f" : "m",
                coat: B,
                st: K,
                skills: et,
                stars: foalStars(T, N),
                wool: I.wool ?? T.wool ?? N.wool,
                style: "Pace",
                mut: C,
                parents: [T.id, N.id],
                foal: !0,
                cut: G,
                face: `${On}head-${G}.webp`,
                energy: 0.6,
                mood: 65,
                career: {
                  results: [],
                  next: 0,
                  opens: 0,
                },
                bornAt: gameDate().getTime(),
              };
            return (
              e.firstFoal ||
                (e.firstFoal = {
                  id: Y.id,
                  at: Y.bornAt,
                  day: dayKey(new Date(Y.bornAt)),
                }),
              e.breeds++,
              e.missions.breed++, scoutAction(e, "breeds"),
              e.herd.push(Y),
              {
                A: T,
                B: N,
                foal: Y,
                n: B,
                base: z,
                final: $,
                mutated: C,
                M: q,
                mk: H,
                main: I,
                coatName: O,
                starP: k,
                skill: SKILL_CATALOG.find((j) => j.id === st),
                skillFrom: W,
              }
            );
          },
          A = (T, N) => {
            i.popup((C, I) => {
              C.classList.add("br-pick");
              let L = (et) => (et === "f" ? "female" : "male"),
                k = a(o[0]),
                B = (et) =>
                  T === 0
                    ? et.retired
                      ? Mc(e, et)
                        ? null
                        : [
                            "No mate",
                            `${et.name} needs a retired female who is not family: Rosa's studs are all boys`,
                          ]
                      : [
                          "Racing",
                          `${et.name} is still racing: a parent after its Mud Run`,
                        ]
                    : et.id === k.id
                      ? ["", `${et.name} is already the other parent`]
                      : et.sex === k.sex
                        ? ["", `${et.name} and ${k.name} are both ${L(et.sex)}`]
                        : !et.retired && !et.stud
                          ? [
                              "Racing",
                              `${et.name} is still racing: a parent after its Mud Run`,
                            ]
                          : Kv(k, et)
                            ? [
                                "Family",
                                `${et.name} and ${k.name} are family: can't pair`,
                              ]
                            : null,
                H =
                  T === 0
                    ? "Retired alpacas can be parents"
                    : `${k.name} is ${L(k.sex)}, so pick a ${L(k.sex === "f" ? "m" : "f")}`;
              C.append(
                M("div", "fx-pophead", "Choose a parent"),
                M("div", "fx-popt", H),
              );
              let q = M("div", "br-grid"),
                z = (et) => {
                  let st = B(et),
                    W = et.id === o[T],
                    Y = Qt(
                      M(
                        "div",
                        "br-cand" + (W ? " on" : "") + (st ? " off" : ""),
                      ),
                      () => {
                        if (st) {
                          (dt.no(),
                            i.toast(st[1]),
                            ae(10),
                            Y.classList.remove("no"),
                            Y.offsetWidth,
                            Y.classList.add("no"));
                          return;
                        }
                        if (
                          (I(),
                          !W &&
                            ((o[T] = et.id),
                            N(T),
                            T === 0 &&
                              !jv(e, a(o[0])).some((Mt) => Mt.id === o[1])))
                        ) {
                          let Mt = Mc(e, a(o[0]));
                          Mt && ((o[1] = Mt.id), N(1));
                        }
                      },
                      !1,
                    ),
                    j = st
                      ? st[0]
                      : et.stud
                        ? e.breeds || et.tier === "Strong"
                          ? `<img src="${He}coin.webp">${pe(et.price)}${et.tier === "Strong" ? " · Strong" : ""}`
                          : "Free · Mid"
                        : T
                          ? "Free"
                          : h(et);
                  return (
                    Y.append(
                      DM(et),
                      M("b", "", et.name),
                      M(
                        "i",
                        "br-cnote" + (et.stud && !st ? " gold" : ""),
                        j || "&nbsp;",
                      ),
                      rn(et),
                    ),
                    Y
                  );
                },
                G = (et) => q.append(M("div", "br-sec", et)),
                O = (et) => et.filter((st) => !B(st)),
                $ = (et) => et.filter((st) => B(st)),
                K = Us(e),
                it = e.herd.filter((et) => !et.retired);
              if (T === 0)
                (K.forEach((et) => q.append(z(et))),
                  it.forEach((et) => q.append(z(et))));
              else {
                let et = Yv.filter((W) => W.sex !== k.sex);
                (O(K).length &&
                  (G("Your retired alpacas: free"),
                  O(K).forEach((W) => q.append(z(W)))),
                  et.length &&
                    (G(
                      e.breeds
                        ? "Rosa's Stud Board"
                        : "Rosa's Stud Board: free for your first foal",
                    ),
                    et.forEach((W) => q.append(z(W)))));
                let st = [...$(K), ...it];
                st.length &&
                  (G("Can't pair"), st.forEach((W) => q.append(z(W))));
              }
              (C.append(q),
                queueMicrotask(() => q.querySelectorAll("b").forEach(p)));
            });
          };
        return {
          parents: {
            tab: "breed",
            keepW: 0,
            enter(T) {
              if (!Us(e).some((pt) => Mc(e, pt))) {
                (s.open(),
                  s.look({
                    ring: 1,
                    bb: !0,
                    stars: 0,
                    babyShadow: !1,
                  }),
                  t.settle(Wi, 1.05, 1200),
                  s.clear(0),
                  Ae(n, "Breed", {
                    icon: "nav-breed",
                  }),
                  An(n, e));
                let pt = Us(e).length,
                  Ut = M(
                    "div",
                    "br-card br-none",
                    pt
                      ? "<h4>No pair yet</h4><p>A foal needs a retired female who is not family. Rosa's studs are all boys.</p><p>A female becomes a parent when she retires after her Mud Run.</p>"
                      : "<h4>No parent yet</h4><p>An alpaca becomes a parent when it retires after its Mud Run.</p><p>Your first foal is free.</p>",
                  );
                (n.append(Ut),
                  Je(n, "SEE RACERS", () => i.go("herd")),
                  (this.done = null));
                return;
              }
              (u(T?.mother),
                s.open(),
                s.look({
                  ring: 1,
                  bb: !0,
                  stars: 0,
                  babyShadow: !1,
                }),
                (s.bb.rotation.z = 0),
                s.bb.position.set(0, 0, 0.02),
                s.bb.scale.setScalar(1),
                t.settle(Wi, 1.05, 1200),
                s.clear(0),
                r.warm(),
                Ae(n, "Breed", {
                  icon: "nav-breed",
                }),
                An(n, e),
                y(),
                b());
              let N = M("div", "br-col");
              let board;
              let C = M("div", "br-card br-est"),
                I = STAT_NAMES.map(() => M("b")),
                L = M("div", "br-vals");
              (C.append(M("div", "br-esth", "Baby estimate"), w(), L),
                L.append(...I));
              let k = M("small", "", d()),
                B = M("span", "", "Mutation chance");
              B.append(k);
              let H = M("div", "br-card br-mc"),
                q = M("b"),
                z = M("em");
              (H.append(B), q.append(z, "%"), H.append(q));
              let G = M(
                  "div",
                  "br-card br-coats",
                  "<h4>Possible mutation coats</h4>",
                ),
                O = M("div", "br-coatline");
              for (let pt of mp) {
                let Ut = M("div", "br-coat");
                (Ut.append(Dt(`coat-${pt}`), M("b", "", COAT_CATALOG[pt].name)),
                  O.append(Ut));
              }
              G.append(O);
              let $ = M(
                  "div",
                  "br-card br-skills",
                  "<h4>Skills that can pass down</h4>",
                ),
                K = M("div", "br-chips");
              ($.append(K), N.append(C, H, G, $));
              let it = Je(n, "", () => Lt()),
                et = z3(e) === 0,
                st = et
                  ? M(
                      "div",
                      "br-stall",
                      "Stalls full: a stall frees when a racer retires",
                    )
                  : null;
              st && n.append(st);
              let W = () => K3(e, a(o[0]), a(o[1])),
                Y = () => {
                  let pt = W(), ticket = useStudTicket(e,a(o[1]));
                  ((it.innerHTML = ticket ? "BREED<small>🎫1</small>" : pt
                    ? `BREED<small><img src="${He}coin.webp">${pe(pt)}</small>`
                    : "BREED<small>Free</small>"),
                    it.off(
                      et
                        ? "Stalls full: a stall frees when a racer retires"
                        : !sireAvailable(e,a(o[1])) ? "Not today" : !ticket && e.coins < pt
                          ? "Not enough coins"
                          : null,
                    ));
                },
                j = [null, null],
                Mt = [null, null],
                _t = (pt, Ut) => {
                  let tt = a(o[pt]);
                  j[pt] && t.drop(j[pt]);
                  let gt = (j[pt] = s.seat(
                    t.put(tt.coat, pt ? $i.B : $i.A, $i.Z, pt ? -Fu : Fu),
                  ));
                  (gt.set({
                    speed: 0,
                    walk: 0,
                    joy: 0,
                    sad: 0,
                  }),
                    (gt.grown = Ut ? 0 : 1),
                    Mt[pt]?.remove(),
                    (Mt[pt] = x(tt, pt ? "b" : "a", () => A(pt, Xt))),
                    Ut &&
                      (Mt[pt].classList.add("br-swap"),
                      E(8, 90, pt ? $i.B : $i.A)));
                },
                Pt = (pt, Ut, tt) => {
                  tt ? (pt.textContent = pt.num = Ut) : fn(pt, Ut);
                },
                Xt = (pt) => {
                  pt != null && (_t(pt, !0), dt.pick?.(), s.beat(0.7));
                  let Ut = a(o[0]),
                    tt = a(o[1]),
                    gt = pt == null;
                  (V3(Ut, tt).forEach(([D, Nt], Et) => {
                    ((I[Et].textContent = `${D}-${Nt}`),
                      gt ||
                        (I[Et].classList.remove("up"),
                        I[Et].offsetWidth,
                        I[Et].classList.add("up")));
                  }),
                    Pt(z, l(Ut, tt), gt),
                    (k.textContent = e.breeds ? d() : "First foal: always"),
                    Y(),
                    (K.innerHTML = ""));
                  let ot = f(Ut, tt);
                  (K.classList.toggle("none", !ot.length),
                    ot.length ||
                      (K.textContent =
                        "Neither parent has a skill to pass down"));
                  for (let D of ot) {
                    let Nt = Qt(M("div", "br-chip"), () => i.toast(D.note)),
                      Et = M("b", "", D.name.replace(" ", "<br>"));
                    (Nt.append(
                      Dt(D.icon),
                      Et,
                      M("em", "br-odds", X3(Ut, tt, D.id) + "%"),
                    ),
                      K.append(Nt));
                  }
                  board?.(Ut,tt,V3(Ut,tt),foalContributions(Ut,tt),l(Ut,tt),mp.map(id=>({src:`${On}coat-${id}.webp`,name:COAT_CATALOG[id].name})),ot.map(skill=>({src:`${On}${skill.icon}.webp`,name:skill.name,chance:X3(Ut,tt,skill.id)})));
                };
              board = createBreedBoard(i, Yv, id => { o[1]=id; Xt(1); });
              (_t(0), _t(1), Xt());
              let rt = 0,
                St = 0;
              t.onFrame((pt) => {
                ((St += pt),
                  s.bb.scale.set(1, 1 + Math.sin(St * 2.4) * 0.012, 1),
                  j.forEach((Ut, tt) => {
                    if (Ut.grown < 1) {
                      Ut.grown = Math.min(1, Ut.grown + pt * 3.4);
                      let gt = Ut.grown,
                        ot = 1 + 2.2 * (gt - 1) ** 3 + 1.2 * (gt - 1) ** 2;
                      Ut.root.scale.set(0.95 * ot, 1.01 * ot, 0.95 * ot);
                    }
                    rt &&
                      (Ut.root.position.x +=
                        ((tt ? 0.47 : -0.47) - Ut.root.position.x) *
                        (1 - Math.exp(-pt * 5)));
                  }));
              });
              let Ct = (pt) => {
                  ((rt = 1),
                    t.to(
                      {
                        x: Wi.x * 0.7,
                        d: Wi.d * 0.92,
                      },
                      pt,
                    ));
                  let Ut = window.innerWidth,
                    tt = window.innerHeight,
                    gt = (ot) => {
                      let D = ot.getBoundingClientRect(),
                        Nt = (D.left + D.right) / 2,
                        U = (D.top + D.bottom) / 2 < tt * 0.2,
                        R = U
                          ? "0 -220px"
                          : `${Nt < Ut / 2 - 60 ? -760 : 760}px 0`;
                      return ot.animate(
                        [
                          {},
                          {
                            translate: R,
                            opacity: 0,
                          },
                        ],
                        {
                          duration: 300,
                          easing: "cubic-bezier(.5,0,.9,.4)",
                          fill: "forwards",
                        },
                      );
                    };
                  for (let ot of n.children)
                    ot.matches(".toast, .br-heart") || gt(ot);
                  ((this.barGo = document.getElementById("bar").animate(
                    [
                      {},
                      {
                        translate: "0 150px",
                      },
                    ],
                    {
                      duration: 300,
                      easing: "cubic-bezier(.5,0,.9,.4)",
                      fill: "forwards",
                    },
                  )),
                    n.querySelector(".br-ticks")?.remove(),
                    n.querySelector(".br-heart")?.classList.add("up"),
                    s.look({
                      ring: 2.6,
                    }),
                    s.beat(1.4),
                    j.forEach((ot) =>
                      ot.set({
                        joy: 1,
                      }),
                    ),
                    dt.heart?.());
                },
                Lt = () => {
                  let pt = W();
                  if (z3(e) === 0 || !sireAvailable(e,a(o[1]))) return;
                  if (useStudTicket(e,a(o[1]))) e.studTickets--;
                  else if (pt && !i.pay(pt)) return;
                  let Ut = _(a(o[0]), a(o[1]));
                  ((Ut.stood = () => j.map((tt) => tt.root.position.x)),
                    i.go("born", Ut, {
                      lean: Ct,
                      cut: !0,
                    }));
                };
              this.done = () => {
                ((rt = 0),
                  j.forEach((pt) =>
                    pt.set({
                      joy: 0,
                    }),
                  ));
              };
            },
            leave() {
              (this.done?.(), this.barGo?.cancel(), s.close());
            },
          },
          born: {
            tab: null,
            keepW: 0,
            enter(T) {
              let {
                  A: N,
                  B: C,
                  foal: I,
                  mutated: L,
                  M: k,
                  mk: B,
                  main: H,
                  coatName: q,
                  starP: z,
                  skill: G,
                  skillFrom: O,
                } = T,
                $ = r.F,
                K = T.stood(),
                it = {
                  ...t.cam,
                },
                et = {
                  ...t.dof,
                };
              (s.open(),
                s.look({
                  ring: 2.6,
                  bb: !0,
                  stars: 0,
                  babyShadow: !1,
                }),
                (t.tw = null),
                (t.drift = 0));
              let st = s.seat(t.put(N.coat, K[0], $i.Z, Fu)),
                W = s.seat(t.put(C.coat, K[1], $i.Z, -Fu)),
                Y = [st, W];
              Y.forEach((Ht) =>
                Ht.set({
                  speed: 0,
                  walk: 0,
                  joy: 0.4,
                  sad: 0,
                }),
              );
              let j = new Yn(T.n, {
                shells: 24,
                pat: L ? 0 : 1,
              });
              ((COAT_CATALOG[T.n] = T.final),
                (j.U.uAOMin.value = 0.54),
                (j.U.uStrandScale.value = 34),
                (j.U.uFurLen.value = 0.017),
                (j.U.uHaloGain.value = 0.8),
                t.put(j, 0, $i.Z + 0.06, hR, {
                  scale: 0.01,
                }),
                (j.root.visible = !1),
                j.set({
                  speed: 0,
                  walk: 0,
                  joy: 0,
                  sad: 0,
                }));
              let Mt = j.U,
                _t = (Ht) => j.parts[Ht]?.material?.uniforms?.uCol?.value,
                Pt = new At(5, 5, 5),
                Xt = [Mt.uFur, Mt.uAlt, Mt.uSockCol, Mt.uSpotCol].map(
                  (Ht) => Ht.value,
                ),
                rt = Object.keys(j.parts).map(_t).filter(Boolean),
                St = [...Xt, ...rt].map((Ht) => [Ht, Ht.clone()]),
                Ct = (Ht) => {
                  for (let [mt, Bt] of St) mt.lerpColors(Bt, Pt, Ht);
                },
                Lt = M("div", "fx-pad");
              n.insertBefore(Lt, n.firstChild);
              let pt = M("div", "br-banner");
              (pt.append(Dt("banner-mutation"), M("b", "", "MUTATION!")),
                n.append(pt));
              let Ut = M("div", "br-plate");
              (Ut.append(M("b", "", I.name), rn(I)), n.append(Ut));
              let tt = M("div", "br-col rev");
              n.append(tt);
              let gt = (Ht) => {
                  let mt = M("div", "br-slot " + Ht);
                  return (tt.append(mt), mt);
                },
                ot = gt("s-coat" + (L ? " gold" : "")),
                D = G ? gt("s-skill") : null,
                Nt = gt("s-stats"),
                Et =
                  z && z !== H
                    ? `<small>Starlight marks from ${z.name}</small>`
                    : "";
              (L
                ? ot.append(
                    Dt(i.session ? `cut-${I.cut}` : `fleece-${B}`),
                    M(
                      "div",
                      "br-t",
                      `<i>New coat<span class="hb-tier mutation">Mutation</span></i><b>${k.name} Coat</b><small>Neither parent had it</small><small>Only breeding can make a mutation coat</small>`,
                    ),
                  )
                : ot.append(
                    DM(H),
                    M(
                      "div",
                      "br-t",
                      `<i>Coat from ${H.name}</i><b>${q} Coat</b>${Et}`,
                    ),
                  ),
                D?.append(
                  Dt(G.icon),
                  M("div", "br-t", `<i>From ${O.name}</i><b>${G.name}</b>`),
                ),
                Nt.append(w()));
              let U = M("div", "br-vals two");
              Nt.append(U);
              let R = STAT_NAMES.map(() => {
                  let Ht = M("span"),
                    mt = M("i", "", "&nbsp;"),
                    Bt = M("b", "", "0");
                  return (
                    (Bt.num = 0),
                    Ht.append(mt, Bt),
                    U.append(Ht),
                    [mt, Bt]
                  );
                }),
                J = !0,
                V = 0,
                Q = 0,
                bt = 1,
                Tt = 0,
                at = 0,
                ct = 0,
                Ft = !1,
                $t = () => bt > 1,
                It = (Ht, mt) =>
                  setTimeout(
                    () => {
                      J && Ht();
                    },
                    $t() ? mt / bt : mt,
                  ),
                kt = on.land + (L ? 1.45 : 0.55),
                Z = kt + 0.1;
              ((this.done = () => {
                ((J = !1),
                  dt.charge(-1),
                  vv(1),
                  Object.assign(t.dof, et),
                  Y.forEach((Ht) =>
                    Ht.set({
                      joy: 0,
                      speed: 0,
                    }),
                  ),
                  [j, ...Y].forEach(RE));
              }),
                (i.born = {
                  t: () => V,
                  speed: () => bt,
                  yaw: () => j.root.rotation.y,
                  baby: j,
                  cast: Y,
                  kin: Z,
                }));
              let ht = [],
                xt = (Ht, mt) => ht.push([Ht, mt]),
                X = () => {
                  let [Ht, mt] = S(0.5);
                  for (let Bt = 0; Bt < 9; Bt++)
                    It(
                      () =>
                        Xe(
                          n,
                          '<img src="./img/feature/heart.webp">',
                          Ht + (Math.random() - 0.5) * 420,
                          mt + (Math.random() - 0.5) * 120,
                          "fx-heart",
                        ).style.setProperty("--s", 0.6 + Math.random() * 0.8),
                      Bt * 50,
                    );
                },
                wt = () => {
                  let Ht = (ge) => uo(new At(), ge),
                    {
                      a: mt,
                      b: Bt,
                      core: jt,
                    } = L
                      ? {
                          a: k.pa,
                          b: k.pb,
                          core: k.rim,
                        }
                      : TB;
                  ((ct = 1),
                    Ct(1),
                    (r.W.uDot.value = 0),
                    $.uA.value.copy(Ht(mt)),
                    $.uB.value.copy(Ht(Bt)),
                    $.uCore.value.copy(Ht(jt)),
                    r.Out.uTint.value.copy(Ht(jt)),
                    r.W.uTint.value.copy(Ht(jt)),
                    ($.uWind.value = 0),
                    ($.uRays.value = 12),
                    ($.uShock.value = 0),
                    dt.charge(-1),
                    dt.burst(!0),
                    ae(80));
                },
                lt = (Ht) => {
                  ((ct = Ht ? 0.8 : 0.4),
                    s.beat(2),
                    E(Ht ? 16 : 12, 170),
                    ae(Ht ? 60 : 30),
                    TE(j, {
                      meet: Z - on.land + 0.35,
                    }),
                    dt.stamp?.(),
                    dt.bump?.());
                };
              (xt(0.02, X),
                [0.45, 0.95, 1.35, 1.65, 1.9, 2.1, 2.26, 2.38].forEach(
                  (Ht, mt) =>
                    xt(Ht, () => {
                      (dt.heartUp(mt),
                        s.beat(0.6 + mt * 0.12),
                        (ct = Math.max(ct, 0.06 + mt * 0.03)),
                        ae(6));
                    }),
                ));
              let Ot = () => {
                ((Tt = wB), dt.charge(-1));
              };
              (xt(on.pinch, () =>
                s.look({
                  ring: 0,
                }),
              ),
                xt(on.burst - 0.001, Ot),
                xt(on.burst, () => {
                  (s.look({
                    bb: !1,
                    babyShadow: !0,
                    ring: 2.4,
                    stars: 1,
                  }),
                    Y.forEach((Ht) => {
                      ((Ht.root.visible = !1),
                        Ht.set({
                          speed: 0,
                        }));
                    }),
                    (j.root.visible = !0),
                    wt(),
                    L && ie());
                }),
                xt(on.land, () => {
                  (lt(L),
                    L &&
                      (($.uShock.value = 0),
                      dt.burst(!1),
                      pt.classList.add("go")),
                    dt.fanfare());
                }),
                L && xt(kt, () => pt.classList.add("bye")),
                xt(Z, () =>
                  Y.forEach((Ht) => {
                    ((Ht.root.visible = !0),
                      Ht.root.scale.set(0.95, 1.01, 0.95),
                      (Ht.root.position.y = 0),
                      (Ht.root.position.z = ia.z),
                      Ht.set({
                        speed: ia.gait,
                        joy: 0,
                      }));
                  }),
                ),
                xt(Z + ia.time - 0.2, () =>
                  Y.forEach((Ht, mt) => {
                    (Ht.set({
                      speed: 0,
                    }),
                      AE(Ht, j, (mt ? -1 : 1) * ia.look, mt * 0.18));
                  }),
                ));
              let zt = () => {
                (Lt.remove(),
                  (Ft = !0),
                  Ae(n, "New baby!", {
                    icon: "nav-breed",
                  }).classList.add("br-up"),
                  tn(
                    n,
                    i.session ? { fn: () => leavePresentation(i, "home") } : {},
                  ).classList.add("br-up"),
                  Je(n, `MEET ${I.name.toUpperCase()}`, () =>
                    i.session
                      ? leavePresentation(i, "home")
                      : i.go(
                          "herd",
                          {
                            focus: I.id,
                          },
                          {
                            lean: {
                              x: 0,
                              z: 0,
                            },
                          },
                        ),
                  ).classList.add("br-up"));
                if (i.session) n.querySelector(".fx-dock").id = "d3-meet-baby";
                let Ht = M(
                  "div",
                  "br-slot br-debut in",
                  '<svg viewBox="0 0 24 24"><path d="M5 2.5h2.2v19H5zM8.2 3.4h11.3l-2.6 3.9 2.6 3.9H8.2z"/></svg>Debut opens now',
                );
                tt.append(Ht);
              };
              (xt(on.land + (L ? 0.8 : 0.26), () => {
                (Ut.classList.add("in"), dt.pick?.());
              }),
                xt(kt, () => {
                  Ut.classList.add("aside");
                }));
              let Rt = D ? 0.3 : 0,
                Kt = kt + 0.6 + Rt;
              (xt(kt + 0.3, () => {
                (ot.classList.add("in"), dt.whoosh?.(), s.beat(1));
              }),
                D &&
                  xt(kt + 0.6, () => {
                    (D.classList.add("in"), dt.skill?.());
                  }),
                xt(Kt, () => {
                  (Nt.classList.add("in"), dt.pick?.());
                }),
                R.forEach(([Ht], mt) => {
                  (xt(Kt + mt * 0.07, () => {
                    dt.tick?.(1);
                  }),
                    xt(Kt + 0.6 + mt * 0.07, () => {
                      ((Ht.textContent = gradeOf(I.st[mt], statCap(I, mt))), (Ht.dataset.g = Ht.textContent), Ht.classList.add("sc-gb"),
                        Ht.classList.add("fx-bump"),
                        dt.pick?.());
                    }));
                }),
                xt(kt + 1.7 + Rt, zt),
                xt(kt + 2 + Rt, () => {
                  vv(1);
                }),
                ht.sort((Ht, mt) => Ht[0] - mt[0]));
              let ie = () => {
                  let Ht = (mt, Bt) => {
                    let jt = St.find(([ge]) => ge === mt);
                    jt && Bt != null && jt[1].set(Bt);
                  };
                  (Ht(Mt.uFur.value, k.fur),
                    Ht(Mt.uAlt.value, k.alt),
                    Ht(Mt.uSockCol.value, k.sock),
                    Ht(_t("collar"), k.collar),
                    Ht(_t("face"), k.face),
                    Ht(_t("hoof"), k.sock));
                  for (let mt of ["collar", "face", "hoof"]) {
                    let Bt = _t(mt),
                      jt = St.find(([ge]) => ge === Bt);
                    jt && Bt.copy(jt[1]);
                  }
                  (Mt.uRimCol.value.set(k.rim ?? 16777215),
                    Mt.uGlowCol.value.set(k.glow ?? 16754237),
                    k.stars &&
                      j.parts.stars &&
                      (_t("stars").set(k.stars), (j.parts.stars.visible = !0)));
                },
                me = new P(),
                ye = (Ht) => {
                  for (let mt in Ht) t.cam[mt] = Ht[mt];
                },
                kn = (Ht) => {
                  let mt = Zn(V, on.rise, on.pinch),
                    Bt = Zn(V, on.pinch, on.burst),
                    jt = Math.max(0, V - 0.2);
                  (s.clear(Zn(V, 0, 0.8)), (r.group.visible = !0));
                  let ge = 0.66 * Zn(V, on.rise, 2.1);
                  Y.forEach((mn, yn) => {
                    let zn = (yn ? 0 : Math.PI) - (1.1 * jt + 1.2 * jt ** 3),
                      xi = zr(
                        zr(Math.abs(K[yn]), 0.48, Zn(V, 0.2, 0.8)),
                        0,
                        Bt * Bt,
                      );
                    (mn.root.position.set(
                      Math.cos(zn) * xi,
                      Bt * Bt * (ge + 0.3),
                      Math.sin(zn) * xi,
                    ),
                      (mn.root.rotation.y = MB(
                        yn ? -Fu : Fu,
                        Math.atan2(Math.sin(zn), -Math.cos(zn)),
                        Zn(V, 0.05, 0.45),
                      )));
                    let ei = 1 - 0.9 * Bt;
                    (mn.root.scale.set(0.95 * ei, 1.01 * ei, 0.95 * ei),
                      mn.set({
                        speed: 1.1 * Zn(V, 0.15, 1),
                        joy: 0,
                      }));
                  });
                  let Le = (1 + 0.3 * mt) * (1 - Bt * Bt),
                    Rn = 8 * Math.max(0, V - on.rise) ** 2.5;
                  ((s.bb.position.y = ge + 0.36 * (1 - Le)),
                    s.bb.scale.set(Math.cos(Rn) * Le, Le, Le),
                    (s.bbHalo.value = 1 + mt * mt * 5 + s.pulse * 1.6),
                    me.set(0, ge + 0.36, 0));
                  let an = Zn(V, 0, 1.3),
                    Cn = Bt * Bt;
                  ye({
                    x: zr(it.x, Sx.x, an),
                    y: zr(it.y, Sx.y, an),
                    d: zr(zr(it.d, Sx.d, an), 3.1, Zn(V, 1.9, on.burst) ** 2),
                    pitch: zr(it.pitch, Sx.pitch, an),
                  });
                  let ti = Zn(V, 0, 0.5);
                  for (let mn of ["farMax", "nearMax"])
                    t.dof[mn] = et[mn] * (1 - ti);
                  (($.uOpen.value = 3.3 * Zn(V, 0, 0.95) ** 1.6),
                    ($.uSpin.value += Ht * (1.4 + 15 * mt * mt)),
                    ($.uFlow.value += Ht * (0.4 + 2.6 * mt * mt)),
                    uo($.uA.value, dR[0]).lerp(uo(new At(), fR[0]), mt * mt),
                    uo($.uB.value, dR[1]).lerp(uo(new At(), fR[1]), mt * mt),
                    uo($.uCore.value, 16767392),
                    ($.uGlow.value = (0.5 + 1.6 * mt * mt) * (1 - Cn)),
                    ($.uGlowR.value = 0.5 + 0.25 * mt - 0.5 * Bt));
                  let hi = r.In;
                  return (
                    (hi.uT.value += Ht * (0.5 + 1.1 * mt)),
                    (hi.uK.value = Zn(V, 0.3, 0.9) * (1 - Bt)),
                    uo(hi.uA.value, 16777215).lerp(
                      cR(COAT_CATALOG[N.coat].glow ?? COAT_CATALOG[N.coat].fur),
                      0.45,
                    ),
                    uo(hi.uB.value, 16777215).lerp(
                      cR(COAT_CATALOG[C.coat].glow ?? COAT_CATALOG[C.coat].fur),
                      0.45,
                    ),
                    (r.W.uDot.value = Bt * Bt * 1.2),
                    (r.W.uK.value = 0),
                    dt.charge(Zn(V, 0.2, on.burst)),
                    mt * mt * 0.34 * (1 - Bt)
                  );
                },
                Qn = (Ht) => {
                  let mt = V - on.burst,
                    Bt = L && V >= on.land ? V - on.land : null,
                    jt = Bt ?? mt;
                  s.clear(1);
                  let ge = l0(mt / (on.land - on.burst), 0, 1),
                    Le = V - on.land,
                    Rn = _B(l0(mt / 0.3, 0, 1)),
                    an = 0.62 * (1 - ge * ge),
                    Cn = hR + 5 * mR * (1 - ge) ** 2.2,
                    ti = 0;
                  Le > 0 &&
                    ((an =
                      0.14 *
                      Math.exp(-Le * 4.4) *
                      Math.abs(Math.sin(Le * 8.4))),
                    (ti = 0.2 * Math.exp(-Le * 8) * Math.cos(Le * 24)));
                  let hi = SB * Rn,
                    mn = j.root;
                  ((mn.position.y = an),
                    (mn.rotation.y = Cn),
                    mn.scale.set(
                      0.95 * hi * (1 + ti),
                      1.01 * hi * (1 - ti),
                      0.95 * hi * (1 + ti),
                    ),
                    me.set(0, 0.36, 0),
                    Ct(1 - Zn(V, on.land - 0.1, on.land + 0.26)),
                    L && (Mt.uPat.value = Zn(V, on.land - 0.1, on.land + 0.5)),
                    j.foal && (j.foal.rate = Ft ? 1 : bt));
                  let yn = l0((V - Z) / ia.time, 0, 1),
                    zn = 1 - (1 - yn) ** 2.2;
                  V >= Z &&
                    Y.forEach((Pc, F) => {
                      let nt = F ? 1 : -1,
                        vt = nt * zr(ia.from, ia.x, zn),
                        ut = s.shadows[F];
                      ((Pc.root.position.x = vt),
                        (Pc.root.rotation.y =
                          -nt * zr(Math.PI / 2, ia.yaw, Zn(yn, 0.6, 1))),
                        (ut.visible = !0),
                        (ut.position.x = vt),
                        (ut.position.z = ia.z));
                    });
                  let xi = Math.max(0, 1 - mt / 0.75),
                    ei = Zn(V, kt, kt + 0.9),
                    Wr = Zn(V, Z - 0.2, Z + 0.85),
                    fo = L
                      ? 0.5 *
                        Zn(V, on.land - 0.25, on.land + 0.15) *
                        (1 - Zn(V, kt - 0.05, kt + 0.65))
                      : 0,
                    oa = zr(Ex.d - 0.62 * xi ** 3 + fo, uR.d, Wr),
                    Lc =
                      (EB * 2 * oa * Math.tan((Ex.fov * Math.PI) / 360)) / i.H;
                  return (
                    ye({
                      ...Ex,
                      x: Lc * ei,
                      d: oa,
                      y: zr(Ex.y, uR.y, Wr),
                    }),
                    ($.uOpen.value = 9),
                    ($.uGlowR.value = 0.72),
                    ($.uSpin.value += Ht * (0.42 + 8 * Math.exp(-jt * 2.2))),
                    ($.uGlow.value =
                      0.55 + (Bt == null ? 1.4 : 0.5) * Math.exp(-jt * 6)),
                    ($.uShock.value = 3 * (1 - (1 - l0(jt / 0.8, 0, 1)) ** 3)),
                    ($.uShockK.value = Math.max(0, 1 - jt / 0.7) ** 1.5),
                    (r.In.uK.value = 0),
                    (r.Out.uT.value = r.Bits.uT.value = mt),
                    (r.W.uK.value =
                      Bt == null
                        ? Math.min(1, Math.exp(-mt * 11) * 1.15)
                        : 0.18 * Math.exp(-Bt * 16)),
                    0
                  );
                };
              (Lt.addEventListener("pointerdown", () => {
                bt = 2.4;
              }),
                vv(0.3),
                t.onFrame((Ht) => {
                  if (!J) return;
                  for (
                    Tt > 0 ? (Tt -= Ht) : (V += Ht * bt);
                    at < ht.length && ht[at][0] <= V && Tt <= 0;
                  )
                    ht[at++][1]();
                  let mt = V - Q;
                  Q = V;
                  let Bt = V < on.burst ? kn(mt) : Qn(mt);
                  (V >= Kt &&
                    R.forEach(([, Rn], an) => {
                      let Cn = l0((V - Kt - an * 0.07) / 0.56, 0, 1);
                      Rn.textContent = pe(I.st[an] * Cn * (2 - Cn));
                    }),
                    r.frame(me),
                    (t.post.grade.vignette = Po.vignette * (1 - r.W.uK.value)));
                  let jt = t.camera,
                    ge = t.t;
                  ct = Math.max(0, ct - Ht * 2.6);
                  let Le = ct * ct * 0.09;
                  ((jt.position.x += Math.sin(ge * 71) * Le),
                    (jt.position.y += Math.sin(ge * 93 + 1) * Le),
                    jt.rotateZ(
                      Bt * Math.sin(V * 1.6) + Math.sin(ge * 57) * Le * 0.5,
                    ));
                }));
            },
            leave() {
              (this.done?.(),
                (i.born = null),
                (t.drift = 1),
                (t.post.grade.vignette = Po.vignette),
                s.clear(0),
                s.shadows
                  .slice(0, 2)
                  .forEach((T, N) =>
                    T.position.set(N ? $i.B : $i.A, 0.014, $i.Z + 0.03),
                  ),
                (s.bb.position.y = 0),
                s.bb.scale.setScalar(1),
                r.reset(),
                (r.group.visible = !1),
                s.close());
            },
          },
        };
      }));
  });
}
