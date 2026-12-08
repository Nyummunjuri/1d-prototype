// ui/screens/herd — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { gradeOf, STAT_NAMES5 } from "../stat-cell.js";
// gold cell + pink need line + label under the bar (shared stat language)
function paintNeed(cell, head, need) {
  if (!cell) return;
  const v = +cell.dataset.v || 0, cap = +cell.dataset.cap || 500;
  const bar = cell.querySelector(".sc-bar");
  let tick = bar?.querySelector("s"), lab = cell.querySelector(".sc-l");
  if (!lab) { lab = document.createElement("span"); lab.className = "sc-l ah-l"; cell.append(lab); }
  cell.classList.toggle("key", need != null);
  head?.classList.toggle("key", need != null);
  cell.classList.toggle("met", need != null && v >= need);
  if (need != null) {
    if (bar && !tick) { tick = document.createElement("s"); bar.append(tick); }
    if (tick) tick.style.left = Math.min(100, (100 * need) / cap) + "%";
    lab.className = "sc-l ah-l need";
    lab.textContent = (v >= need ? "✓ " : "") + "need " + need;
  } else {
    tick?.remove();
    lab.className = "sc-l ah-l";
    lab.textContent = "/ " + cap;
  }
}
import { statCap } from "../../data/balance-v2.js";
import { oe } from "../../platform/bundle-helpers.js";
import { Be, P, Ue, Wt, ue } from "../../vendor/three-runtime.js";
import { Rs, un } from "../../scenes/postprocessing.js";
import { ae, dn, dt } from "../../audio/engine.js";
import {
  Ae,
  An,
  Dt,
  Fr,
  Je,
  M,
  On,
  Qt,
  Sn,
  fn,
  rn,
  tn,
  vn,
} from "../components.js";
import { C_, bs, es } from "../../data/equipment.js";
import { Fs, Va, initCatalog } from "../../data/catalog.js";
import {
  Ko,
  Us,
  Xp,
  Ya,
  _u,
  initBreedingAndRank,
  tM,
  yu,
} from "../../systems/breeding-rank.js";
import {
  J3,
  Jv,
  Os,
  Qv,
  Zo,
  Zv,
  careerStatus,
  initCareerRules,
  vi,
  wc,
  wu,
} from "../../systems/career.js";
import { Uu, initTrainingScreen } from "./training.js";
var u0,
  d0,
  CR,
  Lx,
  NR,
  FR,
  DR,
  UR,
  HB,
  OR,
  LR,
  VM,
  PR,
  GB,
  VB,
  WB,
  qM,
  $B,
  qB,
  IR,
  WM,
  f0,
  XB,
  p0,
  $M,
  kR,
  BR,
  zR;
export {
  u0,
  d0,
  CR,
  Lx,
  NR,
  FR,
  DR,
  UR,
  HB,
  OR,
  LR,
  VM,
  PR,
  GB,
  VB,
  WB,
  qM,
  $B,
  qB,
  IR,
  WM,
  f0,
  XB,
  p0,
  $M,
  kR,
  BR,
  zR,
};
export function initialize() {
  zR = oe(() => {
    Ue();
    vn();
    initCatalog();
    bs();
    Rs();
    dn();
    initTrainingScreen();
    initCareerRules();
    initBreedingAndRank();
    ((u0 = -2.9),
      (d0 = 1.2),
      (CR = 0.42),
      (Lx = {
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
      (NR = 24),
      (FR = 472),
      (DR = 27),
      (UR = 620),
      (HB = 624),
      (OR = 380),
      (LR = (i) => Math.max(0.72, Math.min(1, (i - NR - DR - OR) / (FR + UR)))),
      (VM = ["Speed", "Stamina", "Power", "Guts", "Wit"]),
      (PR = (i, t, e) => {
        for (let n of e) {
          for (let s in n) t.style.setProperty(s, n[s]);
          if (i.scrollWidth <= i.clientWidth + 1) return;
        }
      }),
      (GB = [
        [8, 34],
        [4, 34],
        [4, 32],
        [4, 30],
        [4, 28],
        [4, 26],
        [0, 26],
      ].map(([i, t]) => ({
        "--pad": `${i}px`,
        "--fit": `${t}px`,
      }))),
      (VB = [30, 28, 26].map((i) => ({
        "--fit": `${i}px`,
      }))),
      (WB = [
        "stat-speed",
        "stat-stamina",
        "stat-power",
        "stat-guts",
        "stat-wit",
      ]),
      (qM =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.4 4.4L19 7.4" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
      ($B = (i) => Os[i].name.replace(/ Cup$/, "")),
      (qB = (i) => {
        let t = new Date(i);
        return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
      }),
      (IR = (i) => {
        let t = wc(i);
        return t <= 0 ? qB(i) : t === 1 ? "Tomorrow" : wu[new Date(i).getDay()];
      }),
      (WM = (i) =>
        i >= 36e5
          ? `${Math.ceil(i / 36e5)}h`
          : `${Math.max(1, Math.ceil(i / 6e4))}m`),
      (f0 = (i) =>
        `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg>`),
      (XB = {
        Speed: f0(
          "M2.5 17.5h19v2.6h-19zM3 16.6c.2-3.3 2-6.4 4.6-6.4l2.6 2.6h4.6c3.3 0 5.6 1.4 6.4 3.8zM9.4 4.4h6.2l-1.4 2.2H8zM6.6 7.6h6l-1.3 2H5.2z",
        ),
        Stamina: f0(
          "M12 21.2S3.4 15.6 3.4 9.6A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.6 2.6c0 6-8.6 11.6-8.6 11.6z",
        ),
        Power: f0(
          "M4.2 20.6c-1.3-4.4-.4-9.6 2.6-13.2l1.6-3.6h4.8l-.8 3.6 1.8 2.4c3.6-1.4 7.4.6 7.4 4.8 0 3.6-3.4 6-8 6z",
        ),
        Guts: f0(
          "M12.6 2c.8 4.4 6.4 6.6 6.4 12.6a7 7 0 0 1-14 0c0-3.4 2-5.6 3.4-6.8 0 2.2 1 3.4 2.2 3.6-.2-3.4-.4-6.6 2-9.4z",
        ),
        Wit: f0(
          "M12 3.6 1 8.8l11 5.2 8.6-4V16h2.2V8.8zM5.2 12.6v3.6c0 1.9 3 3.4 6.8 3.4s6.8-1.5 6.8-3.4v-3.6l-6.8 3.2z",
        ),
      }),
      (p0 = {
        scroll: 0,
        spin: 0,
      }),
      ($M = (i) => {
        let t = Math.max(0, Math.ceil((i.start + i.ms - Date.now()) / 1e3));
        return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
      }),
      (kR = (i, t) => {
        let e = Math.min(i.career?.next ?? 0, vi + 1),
          n = M("div", t);
        n.style.setProperty(
          "--p",
          `${(Math.min(e, vi + 1) / (vi + 1)) * 100}%`,
        );
        for (let r = 0; r <= vi; r++)
          n.append(
            M("i", r < e ? "done" : r === e ? "now" : "", r < e ? qM : ""),
          );
        let s = M("i", "end" + (e > vi ? " now" : ""));
        return (s.append(Dt("breed-heart")), n.append(s), n);
      }),
      (BR = (i) => {
        let { S: t, st: e, root: n } = i,
          s = e.career;
        for (let o of e.herd)
          (o.energy == null && (o.energy = o.id === s.who ? s.energy : 1),
            o.mood == null && (o.mood = o.id === s.who ? s.mood : 70));
        for (let [o, a] of [
          ["energy", 1],
          ["mood", 70],
        ])
          Object.defineProperty(s, o, {
            configurable: !0,
            enumerable: !0,
            get: () => i.who()?.[o] ?? a,
            set: (l) => {
              let c = i.who();
              c && (c[o] = l);
            },
          });
        let r = {
          tab: "alpacas",
          keepW: 2.2,
          enter(o) {
            typeof o == "number" &&
              o > 0 &&
              (i.home.addCoins(o),
              i.toast(`Race money: +${o.toLocaleString("en-US")}`));
            let a = o && typeof o == "object" ? o : {},
              l =
                e.herd.find((Z) => Z.id === (a.focus ?? a.id)) ||
                (a.coat != null && e.herd.find((Z) => Z.coat === a.coat)) ||
                i.who() ||
                e.herd[0];
            s.who = l.id;
            let c = !0,
              h = () => {
                let Z = i.W,
                  ht = LR(Z),
                  xt = NR + FR * ht,
                  X = Z - DR - UR * ht,
                  wt = (xt + X) / 2,
                  lt = Lx.d * Math.max(1, OR / (X - xt)),
                  Ot = 2 * lt * Math.tan((Lx.fov * Math.PI) / 360),
                  zt = (Ot * Z) / 852,
                  Rt = ((Z / 2 - wt) / Z) * zt,
                  Kt = (Lx.yaw * Math.PI) / 180;
                return {
                  ...Lx,
                  d: lt,
                  x: u0 + Rt * Math.cos(Kt),
                  z: d0 - Rt * Math.sin(Kt),
                };
              };
            t.settle(h(), 1.07, 1100);
            let u = i.W;
            Ae(n, "Alpacas", {
              icon: "nav-alpacas",
            });
            let d = M("div", "fx-pad ah-pad");
            (n.insertBefore(d, n.firstChild),
              An(n, e, {
                gems: !0,
              }));
            let f = {
                t: {
                  value: 0,
                },
                k: {
                  value: 0,
                },
              },
              p = new Wt(
                new Be(1.9, 1.9),
                new ue({
                  transparent: !0,
                  depthWrite: !1,
                  uniforms: f,
                  vertexShader:
                    "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
                  fragmentShader: `varying vec2 vU; uniform float t, k; ${un}
          void main(){
            float r = length(vU - 0.5) * 2.0, R = 0.74;
            float line = smoothstep(0.035, 0.0, abs(r - R));
            float glow = exp(-pow((r - R) / 0.11, 2.0)) * (0.5 + 0.16 * sin(t * 2.4));
            float fill = smoothstep(R, 0.0, r) * 0.13;
            float spark = pow(max(0.0, sin(atan(vU.y - 0.5, vU.x - 0.5) * 3.0 + t * 1.3)), 24.0) * line * 0.9;
            float a = clamp(line * 0.95 + glow * 0.7 + fill + spark, 0.0, 1.0) * k;
            vec3 c = mix(vec3(1.0, 0.6, 0.06), vec3(1.0, 0.95, 0.6), clamp(line + spark, 0.0, 1.0));
            gl_FragColor = vec4(invGrade(c), a);
          }`,
                }),
              );
            ((p.rotation.x = -Math.PI / 2),
              p.position.set(u0, 0.02, d0),
              (p.renderOrder = 3),
              t.scene.add(p));
            let m = 0,
              g = null,
              v = 1,
              x = 0,
              b = {
                in: null,
                t: 0,
              },
              y = 0.42,
              w = 0.19,
              S = 0.5,
              E = (Z, ht) => {
                Z.root.scale.set(
                  0.95 * v * (1 + ht * 0.55),
                  1.01 * v * (1 - ht),
                  0.95 * v * (1 + ht * 0.55),
                );
              },
              _ = (Z) => (e.training?.who === Z.id ? e.training : null),
              A = (Z = l) => {
                if (!g) return;
                let ht = _(Z),
                  xt = ht && Date.now() < ht.start + ht.ms && Uu(ht.item);
                g.set(
                  xt
                    ? {
                        speed: Math.min(0.85, xt.gait),
                        walk: 0,
                        joy: 0.6,
                        sad: 0,
                      }
                    : {
                        speed: 0,
                        walk: 0,
                        joy: ht ? 0.5 : 0,
                        sad: 0,
                      },
                );
              },
              T = (Z, ht) => {
                let xt = g,
                  X = Z.foal ? 0.72 : 1;
                xt &&
                  xt.num !== Z.coat &&
                  ((xt.root.position.y = 0), t.drop(xt));
                let wt = t.put(Z.coat, u0, d0, CR + p0.spin, {
                  scale: X,
                });
                if (
                  ((wt.jump.most = 0.7), (g = wt), (v = X), (x = 0), A(Z), ht)
                ) {
                  b.in = null;
                  return;
                }
                ((b.in = wt),
                  (b.t = 0),
                  (wt.root.position.y = y),
                  E(wt, -0.05));
              },
              N = () => {
                (g.set({
                  joy: 1,
                }),
                  (x = 0.7));
              };
            t.onFrame((Z) => {
              if (c) {
                if (
                  ((f.t.value += Z),
                  (m = Math.max(0, m - Z * 2.2)),
                  (f.k.value =
                    Math.min(1, f.k.value + Z * 1.6) * (1 + m * 0.9)),
                  x > 0 && (x -= Z) <= 0 && A(),
                  i.W !== u && ((u = i.W), V(), t.to(h(), 300)),
                  b.in)
                ) {
                  let ht = b.in,
                    xt = b.t;
                  if (((b.t += Z), b.t < w)) {
                    let X = b.t / w;
                    ((ht.root.position.y = y * (1 - X * X)), E(ht, -0.05 * X));
                  } else {
                    xt < w &&
                      ((ht.root.position.y = 0),
                      (m = 0.8),
                      dt.bump(0.45),
                      ae(6));
                    let X = (b.t - w) / S;
                    (E(
                      ht,
                      X >= 1 ? 0 : 0.11 * Math.exp(-5 * X) * Math.cos(X * 13),
                    ),
                      X >= 1 && (b.in = null));
                  }
                }
                It();
              }
            });
            let C = null;
            ((d.onpointerdown = (Z) => {
              (d.setPointerCapture(Z.pointerId),
                (C = {
                  x: Z.clientX,
                  y: Z.clientY,
                  moved: 0,
                }));
            }),
              (d.onpointermove = (Z) => {
                if (!C || !g) return;
                let ht = Z.clientX - C.x;
                ((C.moved += Math.abs(ht)),
                  (p0.spin += ht * 0.012),
                  (g.root.rotation.y = CR + p0.spin),
                  (C.x = Z.clientX));
              }),
              (d.onpointerup = (Z) => {
                let ht = C;
                if (((C = null), !ht || ht.moved > 8 || !g || b.in)) return;
                let xt = n.getBoundingClientRect(),
                  X = xt.height / 852,
                  wt = (Z.clientX - xt.left) / X,
                  lt = (Z.clientY - xt.top) / X,
                  Ot = t.screen(new P(u0, 0, d0)),
                  zt = t.screen(new P(u0, 1.25 * v, d0)),
                  Rt = Ot.x / i.k,
                  Kt = Ot.y / i.k,
                  ie = zt.y / i.k;
                Math.abs(wt - Rt) < 200 &&
                  lt > ie - 30 &&
                  lt < Kt + 30 &&
                  (dt.bump(0.8), ae(8), N(), (m = 0.6));
              }),
              (d.onpointercancel = () => {
                C = null;
              }));
            let I = M("div", "ah-list"),
              L = M("div", "ah-scroll");
            (n.append(I), I.append(L));
            let k = e.herd.filter((Z) => !Z.retired),
              B = Us(e),
              H = J3(e),
              q = (Z, ht) =>
                M("div", "ah-sec", `<b>${Z}</b><span>${ht}</span>`),
              z = new Map(),
              G = (Z) => {
                let ht = tM(Z),
                  xt = M("div", "ah-rw" + (ht ? "" : " ready"));
                return (
                  ht
                    ? xt.append(M("b", "", WM(ht)))
                    : xt.append(
                        Dt(`wool-${Z.wool || "cream"}`),
                        M("i", "", qM),
                      ),
                  xt
                );
              },
              O = (Z) => {
                let ht = careerStatus(Z),
                  xt =
                    ht.state === "train"
                      ? "Train"
                      : ht.state === "wait"
                        ? IR(ht.opens)
                        : Zo(ht);
                return `<i class="cg-pill ${ht.state}">${xt}</i>`;
              },
              $ = (Z) => {
                let ht = M(
                    "div",
                    "ah-row" +
                      (Z.retired ? " ret" : "") +
                      (Z.mut ? " mut" : ""),
                  ),
                  xt = M("div", "ah-rb"),
                  X = M("div", "ah-rt");
                (X.append(M("b", "ah-nm", Z.name), rn(Z)),
                  Z.mut && Z.foal && X.append(M("i", "hb-new", "NEW")));
                let wt = M("div", "ah-rtr");
                if (
                  (wt.append(Dt("ah-train"), M("b")),
                  ht.append(Sn(Z), xt),
                  (ht.trn = wt),
                  Z.retired)
                ) {
                  let lt = M("i", "ah-gr", Z.grade || "D");
                  ((lt.dataset.g = Z.grade || "D"),
                    X.append(lt),
                    xt.append(X),
                    ht.append(wt, G(Z)));
                } else
                  (xt.append(X, kR(Z, "ah-dots")),
                    ht.append(wt, M("div", "ah-rs", O(Z))));
                return (Qt(ht, () => kt(Z), !1), z.set(Z.id, ht), ht);
              };
            L.append(q("Racing", `${k.length} / ${H} stalls`));
            for (let Z of k) L.append($(Z));
            for (let Z = k.length; Z < H; Z++) {
              let ht = Xp(e),
                xt = Qt(M("div", "ah-free"), () => i.go("parents"));
              (xt.append(
                Dt("breed-heart"),
                M(
                  "div",
                  "",
                  `<b>Free stall</b><span>${ht ? `Breed ${ht[0].name} and ${ht[1].name} for free` : "Breed a foal to fill it"}</span>`,
                ),
              ),
                L.append(xt));
            }
            L.append(q("Retired", B.length || ""));
            for (let Z of B) L.append($(Z));
            if (!B.length) {
              let Z = [...k].sort(
                  (xt, X) => (X.career?.next ?? 0) - (xt.career?.next ?? 0),
                )[0],
                ht = M("div", "ah-hint");
              (ht.append(
                Dt("breed-heart"),
                M(
                  "span",
                  "",
                  Z
                    ? `${Z.name} joins here after ${Os[vi].name}`
                    : "Retired alpacas live here",
                ),
              ),
                L.append(ht));
            }
            let K = (Z, ht) => {
                let xt = Z.offsetTop - 8,
                  X = Z.offsetTop + Z.offsetHeight + 8,
                  wt = L.clientHeight;
                xt < L.scrollTop
                  ? L.scrollTo({
                      top: xt,
                      behavior: ht ? "smooth" : "auto",
                    })
                  : X > L.scrollTop + wt &&
                    L.scrollTo({
                      top: X - wt,
                      behavior: ht ? "smooth" : "auto",
                    });
              },
              it = M("div", "ah-card");
            n.append(it);
            let et = M("b", "ah-cn"),
              st = M("div", "ah-trn"),
              W = M("div", "ah-id"),
              Y = M("b"),
              j = Fr("ah-trn-m");
            st.append(
              Dt("ah-train", "ah-trn-i"),
              M("span", "", "Training"),
              Y,
              j,
            );
            let Mt = M("b", "ah-en-n"),
              _t = M("div", "ah-en");
            _t.append(Dt("ah-energy", "ah-bolt"), Mt, M("em", "", "/ 100"));
            let Pt = M("img", "ah-face"),
              Xt = M("b", "ah-md-w"),
              rt = M("div", "ah-md");
            ((Pt.draggable = !1), rt.append(Pt, Xt));
            let St = M("div", "ah-vit");
            St.append(M("i", "ah-vsep"), _t, M("i", "ah-vsep"), rt);
            let Ct = M("div", "ah-rtag");
            (Ct.append(Dt("breed-heart"), M("b", "", "Retired")),
              W.append(et, St, Ct));
            let Lt = () =>
              i.go("care", {
                id: l.id,
                from: "herd",
                back: {
                  focus: l.id,
                },
              });
            Qt(rt, Lt);
            let pt = M("div", "ah-track"),
              Ut = M("div", "ah-when"),
              tt = M("div", "ah-needs"),
              gt = M("div", "ah-life"),
              ot = M("div", "ah-tb"),
              D = M("div", "ah-th"),
              Nt = M("div", "ah-tv"),
              Et = VM.map((Z) => {
                D.append(M("div", "", XB[Z] + `<span>${Z}</span>`));
                let ht = M(
                  "div",
                  "ah-v",
                  '<i></i><b></b><u class="pf-plus"></u>',
                );
                return (Nt.append(ht), ht);
              });
            ot.append(D, Nt);
            let U = M("div", "ah-acts"),
              R = (Z, ht, xt, X = !0) => {
                let wt = Qt(M("div", "ah-act"), xt, X);
                return (wt.append(Dt(Z), M("span", "", ht)), U.append(wt), wt);
              };
            R("heart", "CARE", Lt);
            let J = R(
              "ah-train",
              "TRAIN",
              () => {
                let Z = e.training;
                if (Z && Z.who !== l.id) {
                  let ht = e.herd.find((xt) => xt.id === Z.who);
                  (dt.no(),
                    i.toast(
                      `${ht ? ht.name : "Another alpaca"} has the ring. One at a time`,
                    ),
                    ae(12),
                    J.classList.remove("no"),
                    J.offsetWidth,
                    J.classList.add("no"));
                  return;
                }
                (dt.click(),
                  i.go(
                    "train",
                    {
                      id: l.id,
                      from: "herd",
                    },
                    {
                      lean: "ring",
                    },
                  ));
              },
              !1,
            );
            (R("ah-skills", "SKILLS", () =>
              i.go("skills", {
                id: l.id,
                from: "herd",
              }),
            ),
              it.append(W, st, pt, Ut, tt, gt, ot, U));
            let V = () => {
              let Z = LR(i.W);
              ((I.style.transform = it.style.transform =
                Z < 1 ? `scale(${Z})` : ""),
                (I.style.height = `${HB / Z}px`));
            };
            V();
            // 9 Dec: a white Back instead of RACE / SHEAR (Race is in the nav; shearing is the Shearing Shed on the ranch).
            const BK = tn(n);
            BK.classList.add("ah-back");
            let Q = Je(n, "RACE", () => {
                l.retired
                  ? i.go(
                      "shear",
                      {
                        id: l.id,
                        from: "herd",
                      },
                      {
                        lean: "shed",
                      },
                    )
                  : i.go("route", {
                      id: l.id,
                      from: "herd",
                    });
              }),
              bt = (Z) => {
                let ht = careerStatus(Z),
                  xt = Math.min(Z.career?.next ?? 0, vi + 1);
                pt.replaceChildren(kR(Z, "ah-tdots"));
                let X = M("div", "ah-tnames");
                for (let lt = 0; lt <= vi; lt++) {
                  let Ot = Jv(Z, lt),
                    zt = M("div", lt < xt ? "done" : lt === xt ? "now" : "");
                  (zt.append(M("b", "", $B(lt))),
                    Ot && lt < xt
                      ? zt.append(M("span", "", Qv(Ot.place)))
                      : lt === xt &&
                        zt.append(
                          M(
                            "i",
                            "ah-today" + (ht.state === "wait" ? " wait" : ""),
                            ht.state === "wait" ? IR(ht.opens) : "Today",
                          ),
                        ),
                    X.append(zt));
                }
                let wt = M("div", "end" + (ht.state === "done" ? " now" : ""));
                if (
                  (wt.append(M("b", "", "Retire")),
                  ht.state === "done" && wt.append(M("i", "ah-today", "Now")),
                  X.append(wt),
                  pt.append(X),
                  (Ut.innerHTML = `<span>${Zv(Z) || `${Z.name} ran all four cups: ready to retire`}</span>`),
                  tt.replaceChildren(),
                  // v2 stat language: race needs live on the stat row (gold cell + pink need line), not as a text line
                  (tt.style.display = "none"),
                  (Nt.needs = new Map((ht.needs || []).map((l) => [STAT_NAMES5.indexOf(l.name), l.want]))),
                  Et.forEach((c, i) => paintNeed(c, D.children[i], Nt.needs.get(i))),
                  !1)
                ) {
                  tt.append(M("b", "ah-nl", `${ht.cup.name} needs`));
                  for (let lt of ht.needs)
                    tt.append(
                      M(
                        "div",
                        "ah-need" + (lt.ok ? " ok" : ""),
                        `<span>${lt.name}</span><b>${lt.have} / ${lt.want}</b>${lt.ok ? `<i>${qM}</i>` : ""}`,
                      ),
                    );
                }
              },
              Tt = (Z) => {
                gt.replaceChildren();
                let ht = Z.grade || "D",
                  xt = M("div", "ah-lr ah-l1");
                (xt.append(
                  M("span", "", "Alpaca Rating"),
                  M("i", "ah-gr big", ht),
                  M("i", "ah-lsep"),
                  M("span", "", "Sparks"),
                ),
                  (xt.children[1].dataset.g = ht));
                let X = M("div", "ah-sparks");
                for (let me of Ko(Z)) {
                  let ye = Qt(M("div", "ah-spark"), () =>
                    i.toast(
                      `A foal of ${Z.name} starts with more ${VM[me.stat]}`,
                    ),
                  );
                  (ye.append(
                    Dt(WB[me.stat]),
                    M("b", "", VM[me.stat]),
                    M("em", "", "&#9733;".repeat(me.stars)),
                  ),
                    X.append(ye));
                }
                (X.children.length || X.append(M("em", "ah-none", "None")),
                  xt.append(X));
                let wt = e.herd.filter((me) => yu(me).includes(Z.id)),
                  lt = M("div", "ah-lr ah-l2");
                lt.append(M("span", "", "Foals"));
                for (let me of wt.slice(0, 3)) lt.append(Sn(me));
                lt.append(
                  M(
                    "b",
                    "ah-ft",
                    wt.length
                      ? wt.length === 1
                        ? `${wt[0].name}, ${wt[0].retired ? "retired" : "racing now"}`
                        : `${wt.length} foals, ${wt.filter((me) => !me.retired).length} racing now`
                      : "None yet",
                  ),
                );
                let Ot = tM(Z),
                  zt = M("div", "ah-lr ah-l3"),
                  Rt = M("div", "ah-lw");
                Rt.append(
                  Dt(`wool-${Z.wool || "cream"}`),
                  M("b", "", Ot ? `Wool in ${WM(Ot)}` : "Wool ready"),
                );
                let Kt = _u(e) === Z,
                  ie = M("div", "ah-lp" + (Kt ? " on" : ""));
                (ie.append(
                  Dt("tr-bolt"),
                  M(
                    "b",
                    "",
                    Kt
                      ? `Training partner +${Ya * 100}%`
                      : "Make training partner",
                  ),
                ),
                  Kt ||
                    Qt(ie, () => {
                      ((e.partner = Z.id),
                        i.toast(
                          `${Z.name} is your training partner: +${Ya * 100}% from every drill`,
                        ),
                        Tt(Z));
                    }),
                  zt.append(Rt, M("i", "ah-lsep"), ie),
                  gt.append(xt, lt, zt),
                  Q.off(
                    Ot ? `${Z.name}'s wool grows back in ${WM(Ot)}` : null,
                  ));
              },
              at = (Z) => {
                let ht = l,
                  xt = es(ht.coat, ht.st),
                  X = C_(ht.coat),
                  wt = !!ht.retired;
                (it.classList.toggle("ret", wt),
                  (et.textContent = ht.name),
                  W.querySelector(".fx-sex")?.remove(),
                  et.after(rn(ht)));
                let lt = () => {
                    let Ht = document.createRange();
                    return (
                      Ht.selectNodeContents(et),
                      Ht.getBoundingClientRect().width
                    );
                  },
                  Ot = () => lt() > et.getBoundingClientRect().width + 0.5,
                  zt = (Ht) => {
                    Ot() &&
                      (et.style.fontSize = `${Math.max(Ht, Math.floor(((parseFloat(getComputedStyle(et).fontSize) * et.getBoundingClientRect().width) / lt()) * 0.98))}px`);
                  },
                  Rt = () => {
                    c &&
                      ((et.style.fontSize = ""),
                      W.classList.remove("tight"),
                      zt(36),
                      !wt &&
                        Ot() &&
                        (W.classList.add("tight"),
                        (et.style.fontSize = ""),
                        zt(36)),
                      zt(30));
                  };
                if (
                  ((J.style.display = wt ? "none" : ""),
                  (Q.textContent = wt ? "SHEAR" : "RACE"),
                  (Q.style.display = "none"),
                  (BK.style.display = ""),
                  wt)
                )
                  return (Rt(), requestAnimationFrame(Rt), Tt(ht), ct(Z));
                Q.off(null);
                let Kt = Math.round(
                  Math.max(0, Math.min(1, ht.energy ?? 1)) * 100,
                );
                (fn(Mt, Kt, 420), _t.classList.toggle("low", Kt < 30));
                let [ie, me] = Fs(ht.mood ?? 70);
                ((Pt.src = `${On}ah-mood-${
                  {
                    b: "bad",
                    o: "ok",
                    g: "good",
                    p: "great",
                  }[me]
                }.webp`),
                  (Xt.textContent = ie),
                  (Xt.dataset.m = me),
                  rt.classList.toggle("low", me === "b" || me === "o"),
                  Rt(),
                  bt(ht),
                  Et.forEach((Ht, mt) => {
                    // v2 stat language: grade from % of this alpaca's cap, thin bar to the cap
                    let Bt = gradeOf(xt[mt], statCap(ht, mt)),
                      jt = Ht.firstChild;
                    {
                      let br = Ht.querySelector(".sc-bar") || (Ht.append(Object.assign(document.createElement("span"), { className: "sc-bar ah-bar", innerHTML: "<u></u>" })), Ht.querySelector(".sc-bar"));
                      br.firstChild.style.width = Math.min(100, (100 * xt[mt]) / statCap(ht, mt)) + "%";
                      Ht.dataset.v = xt[mt];
                      Ht.dataset.cap = statCap(ht, mt);
                      paintNeed(Ht, D.children[mt], Nt.needs?.get(mt));
                    }
                    (jt.textContent !== Bt &&
                      ((jt.textContent = Bt),
                      (jt.dataset.g = Bt),
                      Z &&
                        (jt.classList.remove("pop"),
                        jt.offsetWidth,
                        jt.classList.add("pop"))),
                      fn(Ht.children[1], xt[mt], 420),
                      (Ht.children[2].textContent = X[mt] ? `+${X[mt]}` : ""),
                      (Ht.children[2].style.display = X[mt] ? "" : "none"));
                  }));
                let ye = () => {
                  c && PR(ot, ot, GB);
                };
                ye();
                let kn = performance.now(),
                  Qn = (Ht) => {
                    c &&
                      (Ht - kn < 460
                        ? (ot.scrollWidth > ot.clientWidth + 1 && ye(),
                          Ot() && Rt(),
                          requestAnimationFrame(Qn))
                        : (ye(), Rt()));
                  };
                (requestAnimationFrame(Qn), ct(Z));
              },
              ct = (Z) => {
                Z &&
                  (it.classList.remove("swap"),
                  it.offsetWidth,
                  it.classList.add("swap"));
              },
              Ft = "",
              $t = 0,
              It = () => {
                if (performance.now() > $t) {
                  $t = performance.now() + 3e4;
                  for (let wt of B) {
                    let lt = z.get(wt.id)?.lastChild;
                    lt && lt.replaceWith(G(wt));
                  }
                }
                let Z = e.training,
                  ht = Z && Z.who === l.id,
                  xt = Z && Date.now() >= Z.start + Z.ms,
                  X = Z ? `${Z.who}|${ht}|${xt ? "done" : $M(Z)}` : "";
                if (X !== Ft) {
                  ((Ft.split("|").slice(0, 2).join() !==
                    X.split("|").slice(0, 2).join() ||
                    (xt && !Ft.includes("done"))) &&
                    A(),
                    (Ft = X),
                    st.classList.toggle("on", !!ht),
                    st.classList.toggle("done", !!(ht && xt)),
                    ht &&
                      ((Y.textContent = xt ? "Done!" : $M(Z)),
                      j.set(Math.min(1, (Date.now() - Z.start) / Z.ms))),
                    (J.lastChild.textContent = ht
                      ? xt
                        ? "COLLECT"
                        : "TRAINING"
                      : "TRAIN"),
                    PR(J.lastChild, J.lastChild, VB),
                    J.classList.toggle("busy", !!(Z && !ht)),
                    J.classList.toggle("hot", !!(ht && xt)));
                  for (let [wt, lt] of z) {
                    let Ot = Z && Z.who === wt;
                    (lt.trn.classList.toggle("on", !!Ot),
                      lt.trn.classList.toggle("done", !!(Ot && xt)),
                      Ot &&
                        (lt.trn.lastChild.textContent = xt ? "Done!" : $M(Z)));
                  }
                }
              },
              kt = (Z, ht) => {
                if (!Z || Z === l) return;
                (z.get(l.id)?.classList.remove("on"),
                  (l = Z),
                  (s.who = Z.id),
                  o &&
                    typeof o == "object" &&
                    ((o.focus = Z.id), delete o.id, delete o.coat));
                let xt = z.get(Z.id);
                (xt.classList.add("on"),
                  K(xt, !0),
                  ht || (dt.pick(), ae(8)),
                  T(Z),
                  at(!0));
              };
            (z.get(l.id)?.classList.add("on"),
              T(l, !0),
              at(!1),
              It(),
              (L.scrollTop = p0.scroll),
              z.get(l.id) && K(z.get(l.id), !1),
              (L.onscroll = () => {
                p0.scroll = L.scrollTop;
              }),
              (r.cleanup = () => {
                ((c = !1),
                  t.scene.remove(p),
                  p.geometry.dispose(),
                  p.material.dispose());
              }));
          },
          leave() {
            (r.cleanup?.(), (r.cleanup = null));
          },
        };
        return {
          herd: r,
          career: r,
        };
      }));
  });
}
