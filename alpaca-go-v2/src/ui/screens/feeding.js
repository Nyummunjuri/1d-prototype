// ui/screens/feeding — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { At, P, Re, Ue } from "../../vendor/three-runtime.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  Dt,
  Je,
  M,
  Qt,
  Sn,
  Xe,
  fn,
  lo,
  rn,
  tn,
  vn,
} from "../components.js";
import { CROP_TYPES, Fs, initCatalog } from "../../data/catalog.js";
import { MA, fx, gM, mM, px } from "../../scenes/carrots.js";
import { gx, wA } from "../../scenes/crop-effects.js";
import { AA, vx, yM } from "../../scenes/feed-effects.js";
import { feedCarrot } from "../../systems/feeding.js";
var Lu,
  kO,
  NO,
  ea,
  n0,
  PA,
  FO,
  DO,
  UO,
  IA,
  Fe,
  OO,
  BO,
  zO,
  HO,
  RA,
  i0,
  Bs,
  MM,
  GO,
  tl,
  VO,
  CA,
  bM,
  _M,
  WO,
  $O,
  qO,
  xx,
  createFeedingScreen,
  initFeedingScreen;
function LA(i) {
  let t = {
    chest: [0, 0, 0],
    neck: [0, 0, 0],
    head: [0, 0, 0],
    sq: 0,
    eyes: 1,
    jaw: 0,
    wide: 1,
    ear: 0,
    hop: 0,
    body: 0,
    tail: 0,
    busy: 0,
  };
  if (i > Fe.calm) return t;
  let e = (d, f) => {
      if (f)
        for (let p of IA) for (let m = 0; m < 3; m++) t[p][m] += d[p][m] * f;
    },
    n =
      i < Fe.look
        ? MM(Bs(i, 0, Fe.look))
        : 1 - tl(Bs(i, Fe.look, Fe.look + 0.18)),
    s =
      i < Fe.dip
        ? GO(Bs(i, Fe.look - 0.04, Fe.dip))
        : 1 - MM(Bs(i, Fe.up, Fe.up + 0.22)),
    r = VO(Bs(i, Fe.up, Fe.up + 0.3)) * (1 - tl(Bs(i, Fe.gulp, Fe.gulp + 0.3)));
  (e(FO, n), e(DO, s), e(UO, r));
  let o = 0,
    a = 0;
  for (let d of Fe.chomps) ((o += WO(i - d)), (a += $O(i - d)));
  ((t.head[0] += 0.15 * o), (t.neck[0] += 0.04 * o));
  let l =
    Bs(i, Fe.chomps[0], Fe.chomps[0] + 0.1) *
    (1 - Bs(i, Fe.gulp - 0.1, Fe.gulp));
  ((t.head[2] += Math.sin(i * 13) * 0.035 * l),
    (t.jaw = _M(i, zO) + a + Math.sin(i * 26) * 0.06 * l),
    (t.wide = _M(i, HO)));
  let c = Math.sin(Math.PI * Bs(i, Fe.gulp, Fe.gulp + 0.24));
  ((t.neck[0] += 0.09 * c),
    (t.head[0] -= 0.18 * c),
    (t.sq = 0.06 * bM(i, Fe.dip + 0.02, 0.05) + 0.08 * o - 0.05 * c),
    (t.ear = 0.32 * n + l * (0.14 + 0.12 * o)));
  let h = i - Fe.joy,
    u =
      tl(Bs(i, Fe.joy, Fe.joy + 0.12)) *
      (1 - tl(Bs(i, Fe.calm - 0.45, Fe.calm)));
  return (
    u > 0 &&
      ((t.hop =
        h < 0.3
          ? 0.065 * CA(h / 0.3)
          : h < 0.52
            ? 0.035 * CA((h - 0.3) / 0.22)
            : 0),
      (t.body =
        t.hop * 1.4 - 0.07 * (bM(h, 0.3, 0.06) + 0.6 * bM(h, 0.52, 0.06))),
      (t.head[2] += Math.sin(h * 9) * 0.12 * u),
      (t.head[1] += Math.sin(h * 4.5) * 0.08 * u),
      (t.neck[0] -= 0.08 * u),
      (t.head[0] -= 0.06 * u),
      (t.ear += u * (0.12 + 0.2 * Math.sin(h * 17))),
      (t.tail = u),
      (t.jaw += t.hop * 2)),
    (t.eyes = _M(i, BO)),
    (t.busy = 1 - tl(Bs(i, Fe.calm - 0.45, Fe.calm))),
    t
  );
}
export {
  LA,
  Lu,
  kO,
  NO,
  ea,
  n0,
  PA,
  FO,
  DO,
  UO,
  IA,
  Fe,
  OO,
  BO,
  zO,
  HO,
  RA,
  i0,
  Bs,
  MM,
  GO,
  tl,
  VO,
  CA,
  bM,
  _M,
  WO,
  $O,
  qO,
  xx,
  createFeedingScreen,
  initFeedingScreen,
};
export function initialize() {
  initFeedingScreen = oe(() => {
    Ue();
    vn();
    initCatalog();
    dn();
    gM();
    wA();
    AA();
    (({ lerp: Lu, damp: kO } = Re),
      (NO = {
        x: 0.42,
        y: 0.58,
        z: 1.45,
        d: 3.7,
        pitch: 12,
        yaw: 28,
        fov: 27,
        near: 0.9,
        dof: {
          band: 0.9,
          nearRange: 1.3,
          farRange: 6,
          farMax: 0.55,
          nearMax: 0.5,
          maxBlur: 7,
        },
      }),
      (ea = {
        x: -0.44,
        z: 1.93,
        y: 0.285,
        along: [0.707, -0.707],
        across: [-0.707, -0.707],
        reach: [-0.52, 2.05],
      }),
      (n0 = {
        x: -1.14,
        z: 1.66,
        yaw: 1.4,
        scale: 1.14,
        foal: 0.86,
      }),
      (PA = {
        chest: [0.08, -0.1, 0],
        neck: [0.15, -0.36, 0],
        head: [-0.08, -0.26, 0.05],
      }),
      (FO = {
        chest: [-0.05, 0, 0],
        neck: [-0.12, 0, 0],
        head: [-0.12, 0, 0],
      }),
      (DO = {
        chest: [0.38, 0, 0],
        neck: [0.5, -0.04, 0],
        head: [0.26, 0, 0],
      }),
      (UO = {
        chest: [-0.02, 0, 0],
        neck: [-0.13, 0.06, 0],
        head: [-0.14, -0.04, 0.05],
      }),
      (IA = Object.keys(PA)),
      (Fe = {
        look: 0.14,
        dip: 0.4,
        up: 0.47,
        chomps: [0.76, 1.02, 1.28],
        gulp: 1.5,
        joy: 1.56,
        free: 1.64,
        calm: 2.45,
      }),
      (OO = [0.78, 0.6, 0.43]),
      (BO = [
        [0, 1],
        [0.08, 1.15],
        [0.3, 1.1],
        [0.36, 0.4],
        [0.46, 0.4],
        [0.52, 1],
        [0.72, 1],
        [0.78, 0.16],
        [1.48, 0.16],
        [1.53, 1.14],
        [1.62, 1.12],
        [1.68, 0.16],
        [2.1, 0.16],
        [2.25, 1],
      ]),
      (zO = [
        [0, 0],
        [0.07, 0.34],
        [0.16, 0.14],
        [0.3, 0.95],
        [0.38, 1],
        [0.42, 0.3],
        [0.52, 0.45],
        [1.46, 0.45],
        [1.51, 0.6],
        [1.6, 0],
        [1.66, 0],
        [1.76, 0.95],
        [2.12, 0.85],
        [2.34, 0],
      ]),
      (HO = [
        [0, 1],
        [0.42, 1],
        [0.52, 1.1],
        [1.46, 1.1],
        [1.51, 0.72],
        [1.62, 0.8],
        [1.72, 1.3],
        [2.2, 1.3],
        [2.34, 1],
      ]),
      (RA = [12906751, 9428223, 16777215]),
      (i0 = {
        dive: () => dt.swoop(),
        splash: () => dt.splash(),
        chomp: (i) => dt.crunch(i),
        gulp: () => dt.gulp(),
        joy: () => dt.hum(0.08),
      }),
      (Bs = (i, t, e) => Math.min(1, Math.max(0, (i - t) / (e - t)))),
      (MM = (i) => 1 - (1 - i) * (1 - i)),
      (GO = (i) => i * i * i),
      (tl = (i) => i * i * (3 - 2 * i)),
      (VO = (i) => {
        let t = i - 1;
        return 1 + t * t * (2.9 * t + 1.9);
      }),
      (CA = (i) => 4 * i * (1 - i)),
      (bM = (i, t, e) => Math.exp(-(((i - t) / e) ** 2))),
      (_M = (i, t) => {
        let e = 1;
        for (; e < t.length - 1 && t[e][0] < i;) e++;
        let [n, s] = t[e - 1],
          [r, o] = t[e];
        return Lu(s, o, Bs(i, n, r));
      }),
      (WO = (i) =>
        i < 0 || i > 0.36
          ? 0
          : i < 0.06
            ? Math.sin(((i / 0.06) * Math.PI) / 2)
            : Math.cos((i - 0.06) * 14) * Math.exp(-(i - 0.06) * 12)),
      ($O = (i) =>
        i < -0.13 || i > 0.3
          ? 0
          : i < 0
            ? 0.5 * tl((i + 0.13) / 0.13)
            : i < 0.05
              ? Lu(0.5, -0.25, MM(i / 0.05))
              : -0.25 * (1 - tl((i - 0.05) / 0.25))));
    ((qO = (i, t, e) => {
      let n = {};
      for (let s in t)
        n[s] = Array.isArray(t[s])
          ? t[s].map((r, o) => Lu(i[s][o], r, e))
          : Lu(i[s], t[s], e);
      return n;
    }),
      (xx = (i) => Math.round(i * 100)),
      (createFeedingScreen = (i) => {
        let { S: t, st: e, root: n } = i,
          s = null;
        return {
          feed: {
            tab: null,
            keepW: 2.7,
            enter(r) {
              let o = e.career,
                a = e.herd.find((V) => V.id === r?.id) ?? i.who();
              ((o.who = a.id), t.settle(NO, 1.08, 1100));
              let l = t.put(a.coat, n0.x, n0.z, n0.yaw, {
                scale: a.foal ? n0.foal : n0.scale,
              });
              l.set({
                joy: 0,
                sad: 0,
                speed: 0,
                walk: 0,
              });
              let c = new fx(t.scene, ea),
                h = new px(l),
                u = {
                  y: ea.y,
                  over: (V, Q) => {
                    let bt = V - ea.x,
                      Tt = Q - ea.z;
                    return (
                      Math.abs(bt * ea.along[0] + Tt * ea.along[1]) < 0.62 &&
                      Math.abs(bt * ea.across[0] + Tt * ea.across[1]) < 0.15
                    );
                  },
                },
                d = new gx(t.scene, u),
                f = new vx(l);
              ((s = () => {
                (c.drop(),
                  h.drop(),
                  d.drop(),
                  f.drop(),
                  (l.earLift = 0),
                  l.rig.b.head.bone.scale.set(1, 1, 1),
                  l.rig.b.body?.bone.scale.set(1, 1, 1),
                  (l.model.position.y = 0));
              }),
                Ae(n, "Feeding Trough", {
                  icon: "carrot-1",
                }),
                tn(n));
              let p = Je(n, "FEED", () => U()),
                m = {
                  e: xx(o.energy),
                  mood: o.mood,
                  sp: o.sp,
                },
                g = M("div", "fx-panel tg-top"),
                v = M("div", "tg-face");
              v.append(Sn(a));
              let x = Dt("ah-mood-ok", "tg-ic"),
                b = M("b"),
                y = M("em"),
                w = M("b"),
                S = M("em"),
                E = (V, Q, bt, Tt) => {
                  let at = M("div", "tg-chip");
                  return (at.append(V, M("span", "", Q), bt, Tt), at);
                },
                _ = M("div", "tg-line"),
                A = M("div", "tg-tag");
              A.append(Dt("ah-energy"), M("span", "", "Energy"));
              let T = M("b"),
                N = M("b"),
                C = M("div", "tg-num"),
                I = M("div", "tg-num go"),
                L = M(
                  "i",
                  "tg-arrow",
                  '<svg viewBox="0 0 48 44"><path d="M4 16h20V5l21 17-21 17V28H4z"/></svg>',
                ),
                k = M("div", "tg-note");
              (C.append(T, " / 100"),
                I.append(N, " / 100"),
                _.append(A, C, L, I, k));
              let B = M("div", "tg-who"),
                H = M("div", "tg-chips"),
                q = Qt(E(x, "Mood", b, y), () =>
                  i.go("care", {
                    id: a.id,
                    from: "feed",
                    back: {
                      id: a.id,
                    },
                  }),
                );
              (q.classList.add("cr-chip"),
                H.append(q, E(Dt("ah-skills", "tg-ic"), "Skill Pts", w, S)));
              let z = M("b", "tg-name", a.name);
              B.append(z, rn(a), H);
              let G = M("div", "tg-info");
              G.append(B, _);
              let O = M("div", "tg-bar"),
                $ = M("i", "n"),
                K = M("i");
              (O.append($, K, Dt("ah-energy", "bolt")),
                g.append(v, G, O),
                n.append(g));
              let it = () => {
                for (
                  let V = parseFloat(getComputedStyle(z).fontSize);
                  z.scrollWidth > z.clientWidth && V > 26;
                  V--
                )
                  z.style.fontSize = V - 1 + "px";
              };
              (it(), requestAnimationFrame(it));
              let et = M("div", "tg-cards");
              n.append(et);
              let st = CROP_TYPES.map((V, Q) => {
                  let bt = Qt(M("div", "tg-card"), () => Ut(Q), !1),
                    Tt = M("div", "tg-have"),
                    at = M("b");
                  return (
                    bt.append(
                      Dt(V.icon, "tg-pic"),
                      M("div", "tg-nm", V.name),
                      M("div", "tg-fx", V.hint.replace(", ", " and ")),
                      Tt,
                    ),
                    Tt.append(M("span", "", "You have "), at),
                    Qt(
                      Tt,
                      () => {
                        if (!bt.classList.contains("grow")) return Ut(Q);
                        (dt.click(), i.go("farm"));
                      },
                      !1,
                    ),
                    et.append(bt),
                    {
                      c: bt,
                      have: Tt,
                      n: at,
                      word: Tt.firstChild,
                    }
                  );
                }),
                W = new P(),
                Y = new P(),
                j = [0, 1, 2, 3].map((V) =>
                  [0.15, 0.4, 0.65, 0.9].map((Q) =>
                    mM(V, Q, new At()).getHex(),
                  ),
                ),
                Mt = (V) => {
                  let Q = CROP_TYPES[V];
                  return e.carrots[V] <= 0
                    ? Q.lock && e.ranchLvl < 5
                      ? `${Q.name}s unlock at ${Q.lock}`
                      : `No ${Q.name}s left`
                    : xx(o.energy) >= 100 && !Q.sp && (!Q.mood || o.mood >= 100)
                      ? `${a.name} is full`
                      : null;
                },
                _t = () => {
                  let V = CROP_TYPES[Lt],
                    Q = Pt ? null : Mt(Lt),
                    bt = Q ? m.e : Math.min(100, m.e + V.energy),
                    Tt = Fs(m.mood);
                  (fn(T, m.e),
                    fn(N, bt),
                    (K.style.width = m.e + "%"),
                    ($.style.width = bt + "%"),
                    // FTUE: the green preview part says how much it adds.
                    ($.dataset.add = bt > m.e ? `+${Math.round(bt - m.e)}` : ""),
                    _.classList.toggle("still", !!Q || bt === m.e),
                    (k.textContent =
                      Q || (bt === m.e && !Pt ? "Already full" : "")),
                    (b.textContent = Tt[0]),
                    (x.src = `./img/feature/ah-mood-${Tt[0].toLowerCase()}.webp`),
                    fn(w, m.sp),
                    q.classList.toggle("low", Tt[1] === "b" || Tt[1] === "o"));
                  let at = Q ? 0 : Math.min(100, m.mood + V.mood) - m.mood;
                  ((y.textContent = at > 0 ? `+${at}` : ""),
                    (S.textContent = !Q && V.sp ? `+${V.sp}` : ""),
                    st.forEach(({ c: ct, n: Ft, word: $t }, It) => {
                      let kt = e.carrots[It],
                        Z = kt <= 0 && CROP_TYPES[It].lock && e.ranchLvl < 5,
                        ht = kt <= 0 && !Z;
                      (ct.classList.toggle("on", Lt === It),
                        ct.classList.toggle("off", !!Z),
                        ct.classList.toggle("grow", ht),
                        ct.classList.toggle("none", kt <= 0),
                        ($t.textContent = ht ? "Grow more" : "You have "),
                        (Ft.style.display = ht ? "none" : ""),
                        fn(Ft, kt));
                    }),
                    p.off(Q),
                    p.classList.toggle("eating", Pt));
                },
                Pt = !1,
                Xt = 0,
                rt = [],
                St = 0,
                Ct = 0,
                Lt =
                  e.carrots[e.feedPick ?? 0] > 0
                    ? (e.feedPick ?? 0)
                    : Math.max(
                        0,
                        e.carrots.findIndex((V) => V > 0),
                      ),
                pt = (V, Q) => rt.push([Xt + V, Q]);
              function Ut(V) {
                V !== Lt &&
                  ((Lt = e.feedPick = V),
                  dt.pick(),
                  st[V].c.classList.remove("pop"),
                  st[V].c.offsetWidth,
                  st[V].c.classList.add("pop"),
                  Pt || c.show(V, e.carrots[V]),
                  (Ct = 0.28),
                  pt(0.3, () => {
                    Ct = 0;
                  }),
                  _t());
              }
              let tt = (V) => {
                  let Q = t.screen(V);
                  return {
                    x: Q.x / i.k,
                    y: Q.y / i.k,
                  };
                },
                gt = (V, Q) => {
                  (h.set(OO[V]), h.kick());
                  let bt = h.lips(W),
                    Tt = h.end(Y).sub(bt).normalize(),
                    [at, ct] = MA(Q);
                  d.burst(bt, {
                    n: 9,
                    cols: j[Q],
                    gloss: at,
                    glow: ct,
                    size: [0.013, 0.024],
                    speed: [0.65, 1.25],
                    dir: [Tt.x, Tt.y + 1.3, Tt.z],
                    spread: 0.75,
                    grav: 5.5,
                    spin: 14,
                    splash: !0,
                  });
                  let Ft = tt(bt);
                  (Xe(
                    n,
                    "<i></i><i></i><i></i>",
                    Ft.x + 56,
                    Ft.y - 44,
                    "tg-munch",
                  ),
                    i0.chomp(V),
                    ae(6));
                },
                ot = (V, Q, bt, Tt) => {
                  (i0.joy(), l.jump.hop(0.62));
                  let at = l.rig.b.head.bone.getWorldPosition(W),
                    ct = tt(at),
                    Ft = () => {
                      (Object.assign(m, Tt),
                        _t(),
                        O.classList.remove("hit"),
                        O.offsetWidth,
                        O.classList.add("hit"));
                    };
                  if (bt.e > 0)
                    for (let It = 0; It < 3; It++)
                      lo(
                        n,
                        "ah-energy",
                        ct.x - 20 + It * 26,
                        ct.y + 30 - It * 14,
                        O.querySelector(".bolt"),
                        {
                          size: 60,
                          delay: 60 + It * 70,
                          ms: 440,
                          arc: 90,
                          spin: 40,
                          onland: It ? null : Ft,
                        },
                      );
                  else Ft();
                  ([
                    bt.e > 0 && [`+${bt.e} Energy`, "fx-gain"],
                    bt.mood > 0 && ["Mood up", "fx-gain pink"],
                    bt.sp > 0 && [`+${bt.sp} Skill Pts`, "fx-gain gold"],
                  ]
                    .filter(Boolean)
                    .forEach(([It, kt], Z) =>
                      pt(Z * 0.1, () =>
                        Xe(n, It, ct.x + 190, ct.y - 4 - Z * 52, kt),
                      ),
                    ),
                    Xe(
                      n,
                      '<img src="./img/feature/heart.webp">',
                      ct.x - 34,
                      ct.y - 118,
                      "fx-heart",
                    ).style.setProperty("--s", 0.85),
                    pt(0.16, () =>
                      Xe(
                        n,
                        '<img src="./img/feature/heart.webp">',
                        ct.x + 46,
                        ct.y - 142,
                        "fx-heart",
                      ).style.setProperty("--s", 0.6),
                    ),
                    Q >= 2 &&
                      d.burst(at.setY(at.y + 0.06), {
                        n: 12,
                        shape: "star",
                        cols:
                          Q === 3
                            ? [16739179, 16765500, 7330898, 4830450, 10517744]
                            : [16769126, 16774064, 16761370],
                        gloss: 1,
                        glow: 0.7,
                        size: [0.016, 0.03],
                        speed: [0.35, 0.8],
                        dir: [0, 1, 0],
                        spread: 1.6,
                        grav: -0.4,
                        drag: 2.5,
                        life: 0.95,
                        spin: 6,
                      }));
                },
                D = 99,
                Nt = 99,
                Et = 1;
              function U() {
                if (Pt) return;
                let V = Lt,
                  Q = CROP_TYPES[V],
                  bt = st[V].c,
                  Tt = {
                    e: xx(o.energy),
                    mood: o.mood,
                    sp: o.sp,
                  };
                feedCarrot(e, o, V, Q);
                let at = {
                    e: xx(o.energy),
                    mood: o.mood,
                    sp: o.sp,
                  },
                  ct = {
                    e: at.e - Tt.e,
                    mood: at.mood - Tt.mood,
                    sp: at.sp - Tt.sp,
                  };
                ((Pt = !0),
                  _t(),
                  bt.classList.remove("pop"),
                  bt.offsetWidth,
                  bt.classList.add("pop"),
                  ae(10),
                  (Nt = D),
                  (D = 0),
                  (Et = Nt >= Fe.calm ? 1 : 0));
                let Ft = c.peek();
                (pt(Fe.look - 0.02, () => i0.dive()),
                  pt(Fe.dip - 0.1, () => c.pull(Ft, () => h.lips(Y), 0.1)),
                  pt(Fe.dip, () => {
                    let $t = Ft
                      ? Ft.m.position.clone().setY(ea.y + 0.02)
                      : h.lips(new P());
                    (c.take(Ft), h.bite(V));
                    let It = $t
                      .clone()
                      .add(
                        Y.subVectors(t.camera.position, $t)
                          .setY(0)
                          .setLength(0.1),
                      );
                    (d.burst(It, {
                      n: 16,
                      shape: "drop",
                      cols: RA,
                      gloss: 1,
                      glow: 0.06,
                      size: [0.011, 0.022],
                      speed: [1, 1.8],
                      spread: 0.6,
                      grav: 7,
                      splash: !0,
                    }),
                      d.ring($t, 0.24, 0.7),
                      d.ring($t, 0.14, 0.55, 0.1),
                      i0.splash(),
                      ae(8));
                  }),
                  [0.6, 0.72, 0.9].forEach(($t) =>
                    pt(
                      $t,
                      () =>
                        h.on &&
                        d.burst(h.end(W), {
                          n: 1,
                          shape: "drop",
                          cols: RA,
                          gloss: 1,
                          size: [0.008, 0.011],
                          speed: [0.05, 0.15],
                          dir: [0, -1, 0],
                          spread: 0.3,
                          grav: 4,
                          splash: !0,
                        }),
                    ),
                  ),
                  Fe.chomps.forEach(($t, It) => pt($t + 0.05, () => gt(It, V))),
                  pt(Fe.gulp, () => {
                    (h.done(), i0.gulp());
                  }),
                  pt(Fe.joy, () => ot(Q, V, ct, at)),
                  pt(Fe.free, () => {
                    ((Pt = !1), c.show(Lt, e.carrots[Lt], "float"), _t());
                  }));
              }
              let R = 0,
                J = 2 + Math.random() * 2;
              (t.onFrame((V) => {
                ((R += V),
                  (Xt += V),
                  (D += V),
                  (Nt += V),
                  (Et = Math.min(1, Et + V / 0.18)));
                let Q = LA(D);
                Et < 1 && (Q = qO(LA(Nt), Q, tl(Et)));
                let bt = l.rig,
                  Tt = Math.sin(R * 2),
                  at = l.look,
                  ct = 1 - Q.busy;
                for (let xt of IA) {
                  let X = PA[xt],
                    wt = Q[xt],
                    lt = X[0] + wt[0],
                    Ot = X[1] + wt[1];
                  (xt === "chest"
                    ? (lt += Tt * 0.018)
                    : xt === "neck"
                      ? ((lt += -Tt * 0.02 + at.pitch * 0.3 * ct),
                        (Ot += at.yaw * 0.25 * ct))
                      : ((lt += at.pitch * 0.5 * ct),
                        (Ot += at.yaw * 0.4 * ct)),
                    bt.rot(xt, lt, Ot, X[2] + wt[2]));
                }
                let Ft = bt.b.head,
                  $t = 1 - Q.sq,
                  It = 1 / Math.sqrt($t);
                (Ft.bone.scale.set(It, It, It), (Ft.bone.scale[Ft.up] = $t));
                for (let xt of ["eyeL", "eyeR"]) {
                  let X = bt.b[xt];
                  if (X) {
                    let wt = X.bone.scale[X.up];
                    bt.scaleUp(
                      xt,
                      Q.eyes >= 1 ? wt * Q.eyes : Math.min(wt, Q.eyes),
                    );
                  }
                }
                let kt = 0;
                if (Pt || ct < 0.99) J = Math.max(J, 1.2);
                else if ((J -= V) < 0) {
                  let xt = -J / 0.5;
                  xt < 1
                    ? (kt = 0.38 * Math.sin(xt * Math.PI * 2) ** 2)
                    : (J = 2.6 + Math.random() * 3.4);
                }
                let Z = Math.max(Q.jaw, kt);
                (f.set(Z, Q.wide),
                  h.sink(yM(Z) - yM(0.45)),
                  (St = kO(St, Ct, 14, V)),
                  (l.earLift = Q.ear + St),
                  Q.tail > 0 &&
                    bt.rot(
                      "tail",
                      Lu(Math.sin(l.t * 1.7) * 0.12, -0.7, Q.tail),
                      Lu(
                        Math.sin(l.t * 2.3) * 0.25,
                        Math.sin(R * 15) * 0.55,
                        Q.tail,
                      ),
                      0,
                    ),
                  h.update(V),
                  c.update(V),
                  d.update(V));
                let ht = rt.filter(([xt]) => xt <= Xt);
                ((rt = rt.filter(([xt]) => xt > Xt)),
                  ht.forEach(([, xt]) => xt()));
              }),
                c.show(Lt, e.carrots[Lt], "now"),
                _t());
            },
            leave() {
              (s?.(), (s = null));
            },
          },
        };
      }));
  });
}
