import { scoutAction } from "../../systems/scout-goals.js";
// ui/screens/care — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import { P, Ue } from "../../vendor/three-runtime.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  Dt,
  Fr,
  M,
  On,
  Qt,
  Sn,
  Xe,
  ao,
  rn,
  tn,
  vn,
} from "../components.js";
import { Fs, initCatalog } from "../../data/catalog.js";
import { bindArtImage } from "../art-assets.js";
var UA,
  Pu,
  OA,
  s0,
  GA,
  SM,
  yx,
  VA,
  KO,
  bx,
  BA,
  zA,
  jO,
  ku,
  el,
  r0,
  Iu,
  HA,
  wM,
  ZO,
  JO,
  EM,
  WA,
  QO,
  $A,
  a0;
function na(i, t = Date.now()) {
  // D3 keeps the player's care investment while away; v1 demo retains its decay.
  if (i.career?.continuous) return;
  if (i.moodT == null) {
    i.moodT = t;
    return;
  }
  let e = Math.floor((t - i.moodT) / BA);
  e > 0 &&
    ((i.mood = Math.max(0, (i.mood ?? 70) - e * (i.retired ? zA / 2 : zA))),
    (i.moodT += e * BA));
}
function o0(i, t, { from: e, back: n, cls: s = "" } = {}) {
  let r = M("div", "cr-mbtn " + s),
    o = M("img", "cr-face"),
    a = M("div", "cr-mt"),
    l = M("b");
  return (
    (o.draggable = !1),
    a.append(M("span", "", "Mood"), l),
    r.append(o, a, M("i", "cr-cheer", "Cheer up")),
    (r.paint = (c) => {
      (c && (t = c), na(t));
      let [h, u] = Fs(t.mood ?? 70);
      ((o.src = `${On}ah-mood-${bx[u]}.webp`),
        (l.textContent = h),
        (l.dataset.m = u),
        r.classList.toggle("low", r0(t)));
    }),
    Qt(r, () =>
      i.go("care", {
        id: t.id,
        from: e,
        back: typeof n == "function" ? n(t) : n,
      }),
    ),
    r.paint(),
    r
  );
}
function tB(i, t, e, { from: n, back: s } = {}) {
  if ((na(t), !r0(t))) return e();
  let [r, o] = Fs(t.mood ?? 70);
  i.popup((a, l) => {
    let c = M("img", "cr-rface"),
      h = M("div", "cr-btns");
    ((c.src = `${On}ah-mood-${bx[o]}.webp`),
      (c.draggable = !1),
      h.append(
        ao(
          "Race anyway",
          () => {
            (l(), e());
          },
          "plain",
        ),
        ao(
          "Cheer up first",
          () => {
            (l(),
              i.go("care", {
                id: t.id,
                from: n,
                back: typeof s == "function" ? s(t) : s,
              }));
          },
          "pink",
        ),
      ));
    let u =
      o === "b"
        ? `${t.name} is in a <b data-m="b">${r}</b> mood and races a little slower.`
        : `${t.name} is in an <b data-m="o">${r}</b> mood. A GOOD mood races a little faster.`;
    a.append(M("div", "fx-pophead", "Ready to race?"), c, M("p", "", u), h);
  }, "cr-ready");
}
export {
  UA,
  Pu,
  OA,
  s0,
  na,
  o0,
  tB,
  GA,
  SM,
  yx,
  VA,
  KO,
  bx,
  BA,
  zA,
  jO,
  ku,
  el,
  r0,
  Iu,
  HA,
  wM,
  ZO,
  JO,
  EM,
  WA,
  QO,
  $A,
  a0,
};
export function initialize() {
  s0 = oe(() => {
    ((UA = new Map()),
      (Pu = (i) => {
        UA.set(i.id, i);
      }),
      (OA = () => [...UA.values()].sort((i, t) => i.order - t.order)));
  });
  a0 = oe(() => {
    Ue();
    vn();
    initCatalog();
    dn();
    ((GA = [
      {
        id: "pet",
        name: "Pet",
        icon: "hand",
        per: 3,
        hearts: 1,
        mood: 10,
        verb: "PET",
        say: "+1 heart",
      },
      {
        id: "brush",
        name: "Brush",
        icon: "care-brush",
        per: 1,
        hearts: 2,
        mood: 15,
        verb: "BRUSH",
        say: "+2 hearts",
      },
      {
        id: "treat",
        name: "Treat",
        icon: "item_carrot_juice",
        per: 1,
        hearts: 3,
        mood: 15,
        verb: "TREAT",
        say: "+3 hearts, 1 carrot",
        carrot: 0,
      },
    ]),
      (SM = [0, 10, 30, 60]),
      (yx = [0, 0.05, 0.1, 0.2]),
      (VA = {
        b: -0.1,
        o: 0,
        g: 0.1,
        p: 0.2,
      }),
      (KO = {
        b: 0.996,
        o: 0.9983,
        g: 1,
        p: 1.0016,
      }),
      (bx = {
        b: "bad",
        o: "ok",
        g: "good",
        p: "great",
      }),
      (BA = 6 * 36e5),
      (zA = 10),
      (jO = {
        starry: [70, 15],
        maple: [85, 34],
        snowball: [45, 8],
        bubbles: [35, 3],
        lemon: [62, 12],
        sky: [52, 4],
        mint: [30, 0],
        pebble: [74, 11],
        toffee: [58, 6],
        cocoa: [66, 18],
        smokey: [80, 31],
        butter: [42, 2],
      }),
      (ku = (i) => SM.filter((t) => (i.bond ?? 0) >= t).length),
      (el = (i) => Fs(i.mood ?? 70)[1]),
      (r0 = (i) => {
        let t = el(i);
        return t === "b" || t === "o";
      }),
      (Iu = (i) =>
        `${i > 0 ? "+" : i < 0 ? "-" : "+"}${Math.round(Math.abs(i) * 100)}%`),
      (HA = (i) => VA[el(i)]),
      (wM = (i) => yx[ku(i) - 1]),
      (ZO = (i) => KO[el(i)]));
    ((JO = () => new Date().toDateString()),
      (EM = (i) => {
        let t = JO();
        return (
          (!i.care || i.care.day !== t) &&
            (i.care = {
              day: t,
              pet: 0,
              brush: 0,
              treat: 0,
            }),
          i.care
        );
      }),
      (WA = (i, t) => t.per - EM(i)[t.id]),
      (QO = (i) => r0(i) && GA.some((t) => WA(i, t) > 0)));
    $A = (i) => {
      let { S: t, st: e, root: n, home: s, ranch: r } = i;
      for (let p of e.herd) {
        let m = jO[p.id];
        (p.mood == null && m && (p.mood = m[0]),
          p.bond == null && (p.bond = m ? m[1] : 0));
      }
      (e.herd.forEach((p) => na(p)), (i.trainBoosts ||= []));
      let o = (p, m) =>
        i.go("care", {
          id: p.id,
          from: m,
        });
      (i.trainBoosts.push(
        (p) => ({
          k: 1 + HA(p),
          icon: `ah-mood-${bx[el(p)]}`,
          label: `Mood ${Fs(p.mood ?? 70)[0]} ${Iu(HA(p))}`,
          cls: "cr-b-" + el(p),
          tap: () => o(p, "train"),
        }),
        (p) =>
          wM(p)
            ? {
                k: 1 + wM(p),
                icon: "heart",
                label: `Bond Lv${ku(p)} ${Iu(wM(p))}`,
                cls: "cr-b-bond",
                tap: () => o(p, "train"),
              }
            : null,
      ),
        (i.careBtn = (p, m) => o0(i, p, m)),
        (i.careReady = (p, m, g) => tB(i, p, m, g)));
      let a = i.race.stand.bind(i.race);
      i.race.stand = (p) => {
        let m = p && e.herd.find((g) => g.coat === p.coat && g.name === p.name);
        return (m && (na(m), (p.moodK = ZO(m))), a(p));
      };
      let l = s.root.querySelector(".hub-tags");
      if (l) {
        let p = new Map(),
          m = new P(),
          g = 0,
          v = [],
          x = (y) => {
            let w = M("div", "hub-tag cr-tag");
            w.dataset.id = y.id;
            let S = Qt(
              M("div", "hub-bub cr-hb nudge fresh"),
              () => {
                let E = r.herd.find((_) => _.num === y.coat);
                i.go(
                  "care",
                  {
                    id: y.id,
                    from: "home",
                  },
                  E
                    ? {
                        lean: {
                          x: E.x,
                          z: E.z,
                        },
                      }
                    : {},
                ) && dt.hum();
              },
              !1,
            );
            return (S.append(Dt("heart")), w.append(S), l.append(w), w);
          },
          b = s.track;
        s.track = () => {
          if ((b?.(), (g++ & 15) === 0)) {
            v = e.herd
              .filter((S) => (na(S), !S.foal && QO(S)))
              .sort(
                (S, E) =>
                  !!S.retired - !!E.retired || (S.mood ?? 70) - (E.mood ?? 70),
              )
              .slice(0, 3);
            for (let [S, E] of p)
              v.some((_) => _.id === S) || (E.remove(), p.delete(S));
            for (let S of v) p.has(S.id) || p.set(S.id, x(S));
          }
          if (l.classList.contains("hide")) return;
          let y = i.k || 1,
            w = i.W;
          for (let S of v) {
            let E = p.get(S.id),
              _ = r.herd.find((I) => I.num === S.coat);
            if (!E) continue;
            if (!_ || _.vis === !1) {
              E.style.display = "none";
              continue;
            }
            let A = r.toScreen(m.set(_.x, 1.5, _.z)),
              T = A.x / y,
              N = A.y / y,
              C =
                A.z < 1 &&
                T > 60 &&
                T < w - 60 &&
                N > 158 &&
                N < 736 &&
                (T > 290 || N > 450);
            ((E.style.display = C ? "" : "none"),
              C && (E.style.transform = `translate(${T}px, ${N}px)`));
          }
        };
      }
      let c = {
          x: -2.25,
          y: 0.62,
          z: 0.2,
          d: 4.3,
          pitch: 7,
          yaw: 7,
          fov: 27,
          near: 1,
          dof: {
            band: 0.9,
            nearRange: 1.3,
            farRange: 6,
            farMax: 0.6,
            nearMax: 0.5,
            maxBlur: 8,
          },
        },
        h = -3.3,
        u = 0.1,
        d = [],
        f = (p, m) => {
          let g = setTimeout(p, m);
          d.push(() => clearTimeout(g));
        };
      return {
        care: {
          tab: null,
          keepW: 3.2,
          enter(p) {
            let m = e.herd.find((st) => st.id === p?.id) || i.who();
            (na(m), EM(m), t.settle(c, 1.07, 1100));
            let g = t.put(
                m.coat,
                h,
                u,
                0.45,
                m.foal
                  ? {
                      scale: 0.72,
                    }
                  : {},
              ),
              v = () =>
                g.set({
                  speed: 0,
                  walk: 0,
                  joy: 0,
                  sad: el(m) === "b" ? 0.7 : 0,
                });
            (v(),
              Ae(n, "Care").prepend(Sn(m, "cr-tface")),
              tn(n, {
                fn: () => i.back(p?.back),
              }).classList.add("cr-back"));
            let x = M("div", "fx-panel cr-card"),
              b = M("div", "cr-who");
            b.append(M("b", "", m.name), rn(m));
            let y = M("div", "cr-bond"),
              w = M("b", "cr-lv"),
              S = M("em"),
              E = Fr("pink cr-bm"),
              _ = M("span", "cr-next"),
              A = M("div", "cr-btop");
            A.append(w, S);
            let T = M("div", "cr-bcol");
            (T.append(A, E, _), y.append(Dt("heart", "cr-bh"), T));
            let N = M("div", "cr-md"),
              C = M("img", "cr-face"),
              I = M("b"),
              L = M("div", "cr-mk"),
              k = M(
                "div",
                "cr-mm",
                '<i></i><u style="left:40%"></u><u style="left:60%"></u><u style="left:80%"></u>',
              );
            C.draggable = !1;
            let B = M("div", "cr-mt");
            B.append(M("span", "", "Mood"), I);
            let H = M("div", "cr-mcol");
            (H.append(B, k), N.append(C, H, L));
            let q = M("div", "cr-rows");
            q.append(M("div", "cr-today", "Today's care"));
            let z = GA.map((st) => {
              let W = M("div", "cr-row"),
                Y = M("em", "cr-cnt");
              W.append(
                Dt(st.icon, "cr-ic"),
                M("div", "cr-tx", `<b>${st.name}</b><span>${st.say}</span>`),
                Y,
              );
              let j = Qt(
                M("div", "fx-mini green cr-go", st.verb),
                () => et(st, j),
                !1,
              );
              return (
                W.append(j),
                q.append(W),
                {
                  c: st,
                  r: W,
                  n: Y,
                  b: j,
                }
              );
            });
            (x.append(b, y, N, q), n.append(x));
            let G = (st) => {
              let W = ku(m),
                Y = m.bond ?? 0,
                j = SM[W - 1],
                Mt = SM[W];
              ((w.textContent = `Bond Lv${W}`),
                Mt != null
                  ? ((S.textContent = `${Y} / ${Mt}`),
                    E.set((Y - j) / (Mt - j)),
                    (_.textContent = `Lv${W + 1} at ${Mt} hearts: training ${Iu(yx[W])}`))
                  : ((S.textContent = `${Y}`),
                    E.set(1),
                    (_.textContent = `Top bond: training ${Iu(yx[W - 1])}`)));
              let [_t, Pt] = Fs(m.mood ?? 70),
                Xt = VA[Pt];
              if (
                ((C.src = `${On}ah-mood-${bx[Pt]}.webp`),
                (I.textContent = _t),
                (I.dataset.m = Pt),
                (k.firstChild.style.width = `${m.mood ?? 70}%`),
                (k.dataset.m = Pt),
                (L.innerHTML = `<span>Training</span><b data-k="${Math.sign(Xt)}">${Iu(Xt)}</b>`),
                st)
              )
                for (let rt of st)
                  (rt.classList.remove("fx-bump"),
                    rt.offsetWidth,
                    rt.classList.add("fx-bump"));
              for (let { c: rt, n: St, b: Ct, r: Lt } of z) {
                let pt = WA(m, rt),
                  Ut = rt.carrot != null && e.carrots[rt.carrot] <= 0;
                ((St.textContent = `${pt} left`),
                  Lt.classList.toggle("done", pt <= 0),
                  Ct.classList.toggle("green", pt > 0 && !Ut),
                  Ct.classList.toggle("off", pt <= 0 || Ut),
                  (Ct.textContent = pt <= 0 ? "DONE" : rt.verb),
                  (Ct.why =
                    pt <= 0
                      ? `${rt.name} again tomorrow`
                      : Ut
                        ? "No carrots. Grow some in the Carrot Patch"
                        : null));
              }
            };
            G();
            let O = new P(),
              $ = new P(),
              K = (st = 0.36) => {
                let W = t.screen(
                  $.copy(g.rig.b.head.bone.getWorldPosition(O)).add(
                    O.set(0.1, st, 0.05),
                  ),
                );
                return [W.x / i.k, W.y / i.k];
              },
              it = !1,
              et = (st, W) => {
                if (it) return;
                if ((na(m), G(), W.why)) {
                  (dt.no(),
                    i.toast(W.why),
                    ae(10),
                    W.classList.remove("no"),
                    W.offsetWidth,
                    W.classList.add("no"));
                  return;
                }
                it = !0;
                let Y = {
                  lv: ku(m),
                  m: el(m),
                  low: r0(m),
                };
                (EM(m)[st.id]++, scoutAction(e, 'care'),
                  st.carrot != null && e.carrots[st.carrot]--,
                  (m.bond = (m.bond ?? 0) + st.hearts),
                  (m.mood = Math.min(100, (m.mood ?? 70) + st.mood)),
                  dt.click(),
                  ae(8));
                let [j, Mt] = K(),
                  _t = M("img", `cr-prop cr-${st.id}`);
                if (!bindArtImage(_t, st.icon)) _t.src = `${On}${st.icon}.webp`;
                ((_t.draggable = !1),
                  (_t.style.left = j + "px"),
                  (_t.style.top = Mt + "px"),
                  n.append(_t),
                  f(() => _t.remove(), 1300),
                  g.set({
                    joy: 1,
                    sad: 0,
                  }),
                  st.id === "treat" &&
                    (f(() => dt.crunch(0), 420), f(() => dt.crunch(1), 640)),
                  st.id === "brush" && (dt.rub(0.6), f(() => dt.rub(-1), 900)));
                for (let Pt = 0; Pt < st.hearts; Pt++)
                  f(
                    () => {
                      dt.heartUp(Pt);
                      let [Xt, rt] = K(0.5);
                      Xe(
                        n,
                        '<img src="./img/feature/heart.webp">',
                        Xt -
                          30 +
                          Math.random() * 60 +
                          (Pt - (st.hearts - 1) / 2) * 50,
                        rt - Math.random() * 30,
                        "fx-heart",
                      ).style.setProperty("--s", 1.1);
                    },
                    380 + Pt * 170,
                  );
                f(
                  () => {
                    let [Pt, Xt] = K(0.75);
                    if (
                      (Xe(
                        n,
                        `+${st.hearts} <img src="./img/feature/heart.webp">`,
                        Pt,
                        Xt - 30,
                        "fx-gain pink",
                      ),
                      G([w.parentNode, ...(el(m) !== Y.m ? [I, C] : [])]),
                      ku(m) > Y.lv)
                    ) {
                      (dt.fanfare(), ae(24));
                      let St = ku(m),
                        Ct = M(
                          "div",
                          "cr-up",
                          `<b>Bond Lv${St}!</b><span>Training ${Iu(yx[St - 1])}</span>`,
                        );
                      (n.append(Ct), f(() => Ct.remove(), 2300));
                    } else
                      Y.low &&
                        !r0(m) &&
                        i.toast(`${m.name} is in a ${Fs(m.mood)[0]} mood now`);
                    f(() => {
                      (v(), (it = !1));
                    }, 500);
                  },
                  380 + st.hearts * 170,
                );
              };
          },
          leave() {
            for (let p of d) p();
            ((d = []), dt.rub(-1));
          },
        },
      };
    };
  });
}
