// ui/components — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import { ae, dn, dt } from "../audio/engine.js";
import { bindArtImage } from "./art-assets.js";
import {
  Cp,
  b_,
  navigate,
  navigateBack,
  ou,
  rc,
  xs,
} from "../app/navigation.js";
var On,
  He,
  M,
  Pp,
  Dt,
  Qt,
  pe,
  OT,
  UT,
  BT,
  pD,
  Je,
  T_,
  _v,
  au,
  zT,
  HT,
  GT,
  VT,
  vn;
function Sn(i, t = "") {
  let e = M("div", "fx-head " + t),
    n = M("img");
  return (
    (n.src = i.face || `${On}head-${i.coat}.webp`),
    (n.draggable = !1),
    e.append(n),
    e
  );
}
function rn(i) {
  let [t, e] = pD[i.sex],
    n = M("span", "fx-sex " + i.sex, `<svg viewBox="0 0 24 24">${e}</svg>`);
  return (n.setAttribute("role", "img"), n.setAttribute("aria-label", t), n);
}
function Ae(i, t, { icon: e, info: n } = {}) {
  let s = M("div", "fx-title", `<b>${t}</b>`);
  if ((e && s.prepend(Dt(e, "", e.startsWith("nav-") ? He : On)), n)) {
    let r = M("i", "fx-i", "i");
    (Qt(r, n), s.append(r));
  }
  return (i.append(s), s);
}
function tn(i, { fn: t, label: e = "Back", left: n = !1 } = {}) {
  let s = Qt(
    M("div", "fx-back" + (n ? " left" : "")),
    t ?? (() => navigateBack()),
    "back",
  );
  return (s.append(M("span", "", e)), i.append(s), s);
}
function ao(i, t, e = "") {
  let n = Qt(
    M("div", "fx-cta " + e, i),
    (s) => {
      if (!n.why) return (dt.confirm(), t(s));
      (dt.no(),
        Cp(n.why),
        ae(10),
        n.classList.remove("no"),
        n.offsetWidth,
        n.classList.add("no"));
    },
    !1,
  );
  return (
    (n.why = null),
    (n.off = (s) => ((n.why = s || null), n.classList.toggle("off", !!s), n)),
    n
  );
}
function fn(i, t, e = 520) {
  let n = i.num ?? t;
  if (((i.num = t), cancelAnimationFrame(i.rolling), n === t)) {
    i.textContent = pe(t);
    return;
  }
  i.classList.add("up");
  let s = performance.now(),
    r = (o) => {
      let a = Math.min(1, Math.max(0, o - s) / e),
        l = 1 - (1 - a) * (1 - a);
      ((i.textContent = pe(n + (t - n) * l)),
        a < 1
          ? (i.rolling = requestAnimationFrame(r))
          : i.classList.remove("up"));
    };
  i.rolling = requestAnimationFrame(r);
}
function An(i, t, { gems: e = !0 } = {}) {
  let n = M("div", "fx-purse"),
    s = (a, l) => {
      let c = Qt(
          M("div", "fx-cash"),
          () => (b_("shop") ? ou(c) : (dt.click(), navigate("shop"))),
          !1,
        ),
        h = M("b");
      return (
        c.append(Dt(a, "", He), h, Dt("plus", "pl", He)),
        n.append(c),
        fn(h, l(t)),
        (u) => fn(h, l(u))
      );
    },
    r = [s("coin", (a) => a.coins)];
  (e && r.push(s("gem", (a) => a.gems)), i.append(n));
  let o = (a) => {
    if (!n.isConnected) return T_.delete(o);
    r.forEach((l) => l(a));
  };
  return (T_.add(o), n);
}
function ys(i, t = "") {
  let e = M("div", "fx-panel " + t);
  return (i && e.append(M("div", "fx-phead", i)), e);
}
function Fr(i = "") {
  let t = M("div", "fx-meter " + i, "<i></i>");
  return (
    (t.set = (e) => {
      t.firstChild.style.width = Math.max(0, Math.min(1, e)) * 100 + "%";
    }),
    t
  );
}
function lo(
  i,
  t,
  e,
  n,
  s,
  {
    size: r = 66,
    delay: o = 0,
    ms: a = 620,
    arc: l = 120,
    spin: c = 40,
    onland: h,
  } = {},
) {
  let u = Dt(t, "fx-fly"),
    d = i.getBoundingClientRect(),
    f = d.height / 852 || 1;
  ((u.style.width = r + "px"), (u.style.opacity = 0), i.append(u));
  let p = s.getBoundingClientRect(),
    m = (p.left + p.width / 2 - d.left) / f,
    g = (p.top + p.height / 2 - d.top) / f,
    v = performance.now() + o,
    x = (b) => {
      let y = Math.max(0, (b - v) / a),
        w = Math.min(y, 1),
        S = 1 - (1 - w) * (1 - w);
      if (b < v) u.style.opacity = 0;
      else {
        u.style.opacity = 1;
        let E = e + (m - e) * S,
          _ = n + (g - n) * w * w - Math.sin(w * Math.PI) * l,
          A = 1 - w * 0.45;
        u.style.transform = `translate(${E - r / 2}px, ${_ - r / 2}px) scale(${A}) rotate(${w * c}deg)`;
      }
      y < 1
        ? requestAnimationFrame(x)
        : (u.remove(),
          s.classList.remove("fx-bump"),
          s.offsetWidth,
          s.classList.add("fx-bump"),
          h?.());
    };
  requestAnimationFrame(x);
}
function Xe(i, t, e, n, s = "") {
  let r = M("div", "fx-float " + s, t);
  return (
    (r.style.left = e + "px"),
    (r.style.top = n + "px"),
    i.append(r),
    setTimeout(() => r.remove(), 1200),
    r
  );
}
function WT(i, t, e = "", n) {
  let s = M("div", "fx-veil"),
    r = M("div", "fx-pop " + e),
    o = () => {
      (s.classList.contains("out") || dt.popClose(),
        s.classList.add("out"),
        setTimeout(() => {
          (s.remove(), n?.());
        }, 180));
    };
  s.addEventListener("click", (l) => {
    l.target === s && o();
  });
  let a = Qt(M("div", "fx-x", "&#x2715;"), o, !1);
  return (s.append(r), r.append(a), t(r, o), i.append(s), dt.popOpen(), o);
}
export {
  Sn,
  rn,
  Ae,
  tn,
  ao,
  fn,
  An,
  ys,
  Fr,
  lo,
  Xe,
  WT,
  On,
  He,
  M,
  Pp,
  Dt,
  Qt,
  pe,
  OT,
  UT,
  BT,
  pD,
  Je,
  T_,
  _v,
  au,
  zT,
  HT,
  GT,
  VT,
  vn,
};
export function initialize() {
  vn = oe(() => {
    dn();
    rc();
    ((On = "./img/feature/"),
      (He = "./img/ui/"),
      (M = (i, t, e) => {
        let n = document.createElement(i);
        return (t && (n.className = t), e != null && (n.innerHTML = e), n);
      }),
      (Pp = (i, t, e, n, s) => (
        t != null && (i.style.left = t + "px"),
        e != null && (i.style.top = e + "px"),
        n != null && (i.style.width = n + "px"),
        s != null && (i.style.height = s + "px"),
        i
      )),
      (Dt = (i, t = "", e = On) => {
        let n = M("img", "fx-img " + t);
        if (!bindArtImage(n, i)) n.src = e + i + ".webp";
        return ((n.draggable = !1), n);
      }),
      (Qt = (i, t, e = !0) => (
        i.classList.add("tap", "fx-tap"),
        i.addEventListener("click", (n) => {
          (n.stopPropagation(),
            !xs() && (e && dt[e === !0 ? "click" : e](), t(n)));
        }),
        i
      )),
      (pe = (i) => Math.round(i).toLocaleString("en-US")),
      (OT = (i) => {
        let t = document.createRange();
        return (t.selectNodeContents(i), t.getBoundingClientRect().width);
      }),
      (UT = (i) => OT(i) > i.getBoundingClientRect().width + 0.5),
      (BT = (i, t) => (
        UT(i) &&
          (i.style.fontSize = `${Math.max(t, Math.floor(((parseFloat(getComputedStyle(i).fontSize) * i.getBoundingClientRect().width) / OT(i)) * 0.98))}px`),
        !UT(i)
      )));
    pD = {
      m: [
        "Male",
        '<circle cx="10" cy="14" r="5.4"/><path d="M14 10l6-6M14.6 4H20v5.4"/>',
      ],
      f: [
        "Female",
        '<circle cx="12" cy="9.4" r="5.4"/><path d="M12 14.8V22M8.4 18.6h7.2"/>',
      ],
    };
    Je = (i, t, e, n = "") => {
      let s = ao(t, e, "fx-dock " + n);
      return (i.append(s), s);
    };
    ((T_ = new Set()),
      (_v = (i) => {
        for (let t of T_) t(i);
      }));
    ((au = new Set()), (zT = -1e9));
    if (globalThis.document) {
      addEventListener(
        "pointerdown",
        (i) => {
          (au.add(i.pointerId), (zT = performance.now()));
        },
        !0,
      );
      for (let i of ["pointerup", "pointercancel"])
        addEventListener(i, (t) => au.delete(t.pointerId), !0);
      (addEventListener(
        "pointermove",
        (i) => {
          i.buttons || au.delete(i.pointerId);
        },
        !0,
      ),
        addEventListener("blur", () => au.clear()));
    }
    ((HT = 400),
      (GT = () => !au.size && performance.now() - zT > HT),
      (VT = (i) => {
        i.classList.add("fx-new");
        let t = () =>
          au.size ? setTimeout(t, 50) : i.classList.remove("fx-new");
        setTimeout(t, HT);
      }));
  });
}
