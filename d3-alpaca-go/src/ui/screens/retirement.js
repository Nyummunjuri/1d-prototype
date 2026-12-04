// ui/screens/retirement — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { leavePresentation } from "../d3-presentations.js";
import { oe } from "../../platform/bundle-helpers.js";
import { Tn, Ue, Wt, _r } from "../../vendor/three-runtime.js";
import { Yn, initAlpacaModels } from "../../scenes/alpaca/model.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
  BT,
  Dt,
  He,
  Je,
  M,
  On,
  Qt,
  pe,
  tn,
  vn,
} from "../components.js";
import {
  H3,
  Us,
  Xv,
  Ya,
  Z_,
  _c,
  _u,
  bu,
  eM,
  initBreedingAndRank,
  qv,
  retireAlpaca,
} from "../../systems/breeding-rank.js";
import { Ac, g0 } from "../../systems/mail.js";
var ew, nw, xz, zx, yz, bz, Hx, yC, _z, Mz, bC, _C, MC;
export { ew, nw, xz, zx, yz, bz, Hx, yC, _z, Mz, bC, _C, MC };
export function initialize() {
  MC = oe(() => {
    Ue();
    vn();
    initBreedingAndRank();
    initAlpacaModels();
    g0();
    dn();
    ((ew = -2.9),
      (nw = 1.2),
      (xz = 0.42),
      (zx = {
        y: 0.53,
        d: 4.55,
        pitch: 6,
        yaw: 6,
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
      }),
      (yz = 494),
      (bz = 627),
      (Hx = (i, t) =>
        `<svg viewBox="0 0 24 24"${t ? ' fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"' : ""}><path d="${i}"/></svg>`),
      (yC = [
        ["flag", Hx("M5 2.5h2.2v19H5zM8.2 3.4h11.3l-2.6 3.9 2.6 3.9H8.2z")],
        [
          "snow",
          Hx(
            "M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9 4.3l3 2.2 3-2.2M9 19.7l3-2.2 3 2.2",
            !0,
          ),
        ],
        [
          "grass",
          Hx(
            "M3 21.5c1.4-5.6.6-10-1.6-13.6 3.4 2.2 5.6 6.6 5.6 13.6zM9.6 21.5c-.2-8 .8-13.6 3.2-19 1.4 6.4.6 12.6-.6 19zM15 21.5c.8-5.4 3-9.8 7.4-12.8-2.2 4.4-3.2 8.6-3.2 12.8z",
          ),
        ],
        [
          "mud",
          Hx(
            "M2.5 17.6c0-3 2.8-4.3 5-4.1.9-3 4-4.3 6.4-2.6 3-1.1 6.3.8 6.3 4 2 .7 2.2 4.6-.8 4.6H4.6c-1.6 0-2.1-.8-2.1-1.9zM6 8.6a1.6 1.6 0 1 0 0 .1zM17.5 6.4a1.3 1.3 0 1 0 0 .1z",
          ),
        ],
      ]),
      (_z = (i) =>
        i === 1 ? "1st" : i === 2 ? "2nd" : i === 3 ? "3rd" : `${i}th`),
      (Mz = [
        "stat-speed",
        "stat-stamina",
        "stat-power",
        "stat-guts",
        "stat-wit",
      ]),
      (bC = ["#ff6fa8", "#ffd23f", "#6fd3ff", "#9b7bff", "#7be08a", "#ffffff"]),
      (_C = (i) => {
        let { S: t, st: e, root: n } = i,
          s = (c) => e.herd.find((h) => h.id === c);
        ((Yn.crowned = (c) => e.herd.some((h) => h.retired && h.coat === c)),
          (i.retire = (c) => {
            let h = retireAlpaca(e, c);
            return (
              (e.lastRetired = {
                id: c.id,
                before: h.before,
                gained: h.gained,
              }),
              "retire"
            );
          }),
          (i.trainBoosts ||= []).push(() => {
            let c = _u(e);
            return c
              ? {
                  k: 1 + H3(e),
                  icon: "tr-bolt",
                  label: `${c.name} +${Ya * 100}%`,
                  cls: "rt-b-partner",
                  tap: () => o(),
                }
              : null;
          }));
        let r = {
          b: i.home.root?.querySelector(".rank-b"),
          n: i.home.root?.querySelector(".rank-n"),
          was: "",
        };
        if (r.b && r.n) {
          let c = i.home.track;
          i.home.track = () => {
            c?.();
            let h = _c(e),
              u = h.name + h.pts;
            u !== r.was &&
              ((r.was = u),
              (r.b.textContent = h.name),
              (r.n.textContent = pe(h.pts)));
          };
        }
        let o = (c) =>
            i.popup((h, u) => {
              (h.classList.add("rt-pick"),
                h.append(
                  M("div", "fx-pophead", "Training partner"),
                  M(
                    "div",
                    "fx-popt",
                    `A retired alpaca trains alongside: every drill gives +${Ya * 100}%`,
                  ),
                ));
              let d = M("div", "rt-grid"),
                f = _u(e);
              for (let p of Us(e)) {
                let m = Qt(M("div", "rt-cand" + (p === f ? " on" : "")), () => {
                    ((e.partner = p.id),
                      u(),
                      i.toast(`${p.name} is your training partner`),
                      c?.());
                  }),
                  g = M("img", "rt-bust");
                ((g.src = `${On}cut-${p.cut ?? p.coat}.webp`),
                  (g.draggable = !1),
                  m.append(
                    g,
                    M("b", "", p.name),
                    M("i", "rt-g", p.grade ?? ""),
                  ),
                  d.append(m));
              }
              h.append(d);
            }),
          a = (c) =>
            `<div class="rt-pp"><img class="rt-bust" src="${On}cut-${c.cut ?? c.coat}.webp" draggable="false"><b>${c.name}</b></div>`,
          l = (c) =>
            Ac({
              id: "rosa-foal-" + c.id,
              from: "Rosa",
              title: "Plan the next foal",
              cta: "Got it",
              get body() {
                let h = eM(e, c);
                return h
                  ? `<div class="rt-pair">${a(h.pair[0])}<i class="rt-x">x</i>${a(h.pair[1])}</div><p class="rt-lt">${h.text}</p>`
                  : "";
              },
              when: () => !c.retired && c.career?.next === Z_ && !!eM(e, c),
            });
        return (
          e.herd.forEach(l),
          Ac({
            id: "rosa-foal-sweep",
            when: () => (e.herd.forEach(l), !1),
          }),
          {
            retire: {
              tab: "alpacas",
              keepW: 0,
              enter(c) {
                let h = (typeof c == "string" ? c : c?.id) ?? e.lastRetired?.id,
                  u = s(h) ?? Us(e)[0];
                if (!u) {
                  i.go("herd");
                  return;
                }
                let d = qv(e, u),
                  f = e.lastRetired?.id === u.id ? e.lastRetired : null,
                  p = u.sex === "f" ? "She" : "He",
                  m = !0,
                  g = () => {
                    let z = i.W,
                      G = (yz + (z - bz)) / 2,
                      O = zx.d,
                      $ = 2 * O * Math.tan((zx.fov * Math.PI) / 360),
                      K = ($ * z) / 852,
                      it = ((z / 2 - G) / z) * K,
                      et = (zx.yaw * Math.PI) / 180;
                    return {
                      ...zx,
                      d: O,
                      x: ew + it * Math.cos(et),
                      z: nw - it * Math.sin(et),
                    };
                  };
                t.settle(g(), 1.08, 1200);
                let v = i.W,
                  x = t.put(u.coat, ew, nw, xz, {
                    scale: u.foal ? 0.72 : 1,
                  });
                x.set({
                  speed: 0,
                  walk: 0,
                  joy: 1,
                  sad: 0,
                });
                let b = new Wt(
                  new _r(0.62, 0.7, 64),
                  new Tn({
                    color: 16763210,
                    transparent: !0,
                    opacity: 0.85,
                    depthWrite: !1,
                  }),
                );
                ((b.rotation.x = -Math.PI / 2),
                  b.position.set(ew, 0.02, nw),
                  (b.renderOrder = 3),
                  t.scene.add(b));
                let y = 0;
                (t.onFrame((z) => {
                  m &&
                    ((y += z),
                    (b.material.opacity = 0.65 + 0.2 * Math.sin(y * 2.4)),
                    y > 1.6 &&
                      y - z <= 1.6 &&
                      x.set({
                        joy: 0.35,
                      }),
                    i.W !== v && ((v = i.W), t.to(g(), 300)));
                }),
                  (this.done = () => {
                    ((m = !1),
                      t.scene.remove(b),
                      b.geometry.dispose(),
                      b.material.dispose());
                  }),
                  Ae(n, "Retirement", {
                    icon: "nav-alpacas",
                  }),
                  An(n, e, { gems: !i.session }));
                let w = M("div", "rt-panel rt-career");
                w.append(
                  M(
                    "div",
                    "rt-h",
                    `<img class="fx-img" src="${He}rank-badge.webp" draggable="false"><b>${u.name}'s career</b>`,
                  ),
                );
                let S = new Map(d.log.map((z) => [z.cup, z.place]));
                Xv.forEach((z, G) => {
                  let O = S.get(G),
                    $ = M("div", "rt-row");
                  ($.append(
                    M("i", "rt-ic " + yC[G][0], yC[G][1]),
                    M("b", "", z),
                    M(
                      "em",
                      "rt-place" + (O === 1 ? " gold" : O ? "" : " none"),
                      O ? _z(O) : "-",
                    ),
                  ),
                    w.append($));
                });
                let E = f?.gained ?? d.pts,
                  _ = M(
                    "div",
                    "rt-rank",
                    `<img class="fx-img" src="${On}club-cup.webp" draggable="false"><b>${i.session ? "Career points" : "Stable Rank"} <u>+${pe(E)}</u></b>`,
                  );
                w.append(_);
                let A = _c(e),
                  T = f?.before && f.before.name !== A.name,
                  N = A.next
                    ? `${pe(A.pts)} / ${pe(A.next.at)} to ${A.next.name}${A.next.opens ? `: ${A.next.opens}` : ""}`
                    : `${pe(A.pts)} points`;
                (w.append(
                  M(
                    "div",
                    "rt-next" + (T ? " up" : ""),
                    i.session
                      ? "Ready to pass on your sparks"
                      : T
                        ? `Rank ${f.before.name} to ${A.name}${A.opens ? `: ${A.opens} opens` : ""}`
                        : `Rank ${A.name}: ${N}`,
                  ),
                ),
                  n.append(w));
                let C = w.querySelector(".rt-h b"),
                  I = () => {
                    !m ||
                      !C.isConnected ||
                      ((C.style.fontSize = ""), BT(C, 36));
                  };
                (I(), requestAnimationFrame(I));
                let L = M("div", "rt-panel rt-now");
                (L.append(M("div", "rt-h2", `<b>${u.name} retires!</b>`)),
                  L.append(
                    M(
                      "div",
                      "rt-grade",
                      `<span>Alpaca Rating</span><i class="g${d.grade}">${d.grade}</i><span class="rt-pts">${pe(d.pts)} career points</span>`,
                    ),
                  ));
                let k = M("div", "rt-sparks");
                k.append(M("div", "rt-sub", "Sparks"));
                let B = M("div", "rt-chips");
                for (let z of d.sparks) {
                  let G = Qt(M("div", "rt-spark"), () =>
                    i.toast(
                      `A foal of ${u.name} starts with more ${bu[z.stat]}`,
                    ),
                  );
                  (G.append(
                    Dt(Mz[z.stat]),
                    M("b", "", bu[z.stat]),
                    M("em", "", "&#9733;".repeat(z.stars)),
                  ),
                    B.append(G));
                }
                (k.append(B), L.append(k));
                let H = M("div", "rt-stays");
                H.append(M("div", "rt-sub", `${p} stays on your ranch`));
                let q = (z, G, O = On) => {
                  let $ = M("div", "rt-line");
                  ($.append(Dt(z, "", O), M("b", "", G)), H.append($));
                };
                if (
                  (q(`wool-${u.wool || "cream"}`, "Wool every 6 hours"),
                  q("tr-bolt", `Training partner: +${Ya * 100}%`),
                  q("heart", "Parent of your next foal"),
                  L.append(H),
                  n.append(L),
                  f && !f.shown)
                ) {
                  ((f.shown = !0), dt.fanfare?.(), ae(30));
                  let z = M("div", "rt-confetti");
                  for (let G = 0; G < 46; G++) {
                    let O = M("i");
                    ((O.style.left = 22 + Math.random() * 56 + "%"),
                      (O.style.background = bC[G % bC.length]),
                      O.style.setProperty(
                        "--x",
                        (Math.random() - 0.5) * 320 + "px",
                      ),
                      O.style.setProperty(
                        "--r",
                        (Math.random() * 3 + 1) * 360 + "deg",
                      ),
                      (O.style.animationDelay = Math.random() * 0.7 + "s"),
                      (O.style.animationDuration =
                        2.2 + Math.random() * 1.4 + "s"),
                      z.append(O));
                  }
                  (n.append(z), setTimeout(() => z.remove(), 4600));
                }
                (tn(n, {
                  fn: () =>
                    i.session
                      ? leavePresentation(i, "lineage")
                      : i.go("herd", {
                          focus: u.id,
                        }),
                }),
                  Je(n, "BREED A FOAL", () =>
                    i.session
                      ? leavePresentation(i, "lineage")
                      : i.go("parents", {
                          mother: u.id,
                        }),
                  ));
                if (i.session)
                  n.querySelector(".fx-dock").id = "d3-retirement-continue";
              },
              leave() {
                (this.done?.(), (this.done = null));
              },
            },
          }
        );
      }));
  });
}
