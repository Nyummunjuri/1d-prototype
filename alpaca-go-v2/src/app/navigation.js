// app/navigation — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { $x, oe } from "../platform/bundle-helpers.js";
import { ae, dn, dt } from "../audio/engine.js";
var bv,
  p_,
  v_,
  m_,
  lD,
  cD,
  Ep,
  hD,
  Sp,
  kT,
  uD,
  NT,
  sc,
  FT,
  Rp,
  Is,
  Tp,
  Ap,
  oo,
  xv,
  ru,
  x_,
  g_,
  er,
  xs,
  y_,
  Cp,
  b_,
  __,
  DT,
  E_,
  rc;
function ou(i) {
  (dt.no(),
    Is?.toast(hD),
    ae(10),
    i.classList.remove("no"),
    i.offsetWidth,
    i.classList.add("no"));
}
async function M_(i, { lean: t, under: e = !1, cut: n = !1 } = {}) {
  ((xv = !0), Ap.classList.add("on"), Tp.classList.toggle("under", e));
  try {
    (t != null && (dt.whoosh?.(), Is.lean(t, m_), await uD(m_ - p_)),
      n || (await DT(!0, p_)),
      (ru = !0),
      await i(),
      n || (await NT(), await NT()));
  } catch (r) {
    console.error(r?.stack || r);
  }
  ru = !1;
  let s = n ? null : DT(!1, v_);
  (g_?.(), (g_ = null), await s, (xv = !1), Ap.classList.toggle("on", x_));
}
function yv(i, t) {
  let e = oo.on,
    n = Is.route(i, t);
  (oo.set(Is.tabOf(i)),
    (g_ = () => {
      (n?.(), oo.on && !e && Rp(oo.root));
    }));
}
function dD(i, t, e) {
  let n = t && typeof t == "object" ? t : void 0;
  if (i === "home" || Is.tabOf(i)) {
    er = [
      {
        to: i,
        data: n,
      },
    ];
    return;
  }
  let s = er.findIndex((r) => r.to === i);
  if (s >= 0) {
    ((er.length = s + 1), n && (er[s].data = n));
    return;
  }
  (e && er.length > 1 && er.pop(),
    er.push({
      to: i,
      data: n,
    }));
}
function navigate(i, t, { lean: e, replace: n = !1, cut: s = !1 } = {}) {
  return xs()
    ? !1
    : Is.allow && !Is.allow(i, t)
      ? !1
      : Is.pop(i)
        ? !0
        : Is.known(i)
          ? (dD(i, t, n),
            ru
              ? (yv(i, t), !0)
              : (M_(() => yv(i, t), {
                  lean: e,
                  cut: s,
                  under: oo.on && !!Is.tabOf(i) && !__(),
                }),
                !0))
          : (Is.toast("Coming soon"), !1);
}
function navigateBack(i) {
  if (xs()) return !1;
  (er.pop(),
    er.length ||
      er.push({
        to: "home",
      }));
  let t = er.at(-1);
  return (
    i &&
      (t.data = {
        ...t.data,
        ...i,
      }),
    ru
      ? (yv(t.to, t.data), !0)
      : (M_(() => yv(t.to, t.data), {
          under: oo.on && !!Is.tabOf(t.to) && !__(),
        }),
        !0)
  );
}
function w_(i, { lean: t } = {}) {
  return ru
    ? i()
    : xs()
      ? !1
      : (M_(i, {
          lean: t,
          under: oo.on && !__(),
        }),
        !0);
}
function fD(i) {
  let t = sc(null, "nav"),
    e = sc(null, "nav-clip"),
    n = sc(null, "nav-sel"),
    s = {};
  ((t.style.width = kT + "px"),
    (n.style.width = Sp + "px"),
    e.append(n),
    t.append(e),
    i.append(t));
  let r = {
    root: i,
    on: !1,
    id: null,
    set(o) {
      let a = r.on;
      ((r.on = o != null), (r.id = o), i.classList.toggle("on", r.on));
      for (let l in s) s[l].classList.toggle("on", l === o);
      r.on &&
        ((n.style.transition = a ? "" : "none"),
        (n.style.transform = `translateX(${Ep.findIndex((l) => l.id === o) * Sp}px)`));
    },
    fit(o) {
      t.style.left = (o - kT) / 2 + "px";
    },
  };
  return (
    Ep.forEach((o, a) => {
      let l = sc(null, "tab tap");
      ((l.dataset.to = o.to),
        (l.dataset.tab = o.id),
        (l.style.left = a * Sp + "px"),
        (l.style.width = Sp + "px"));
      let c = new Image();
      ((c.src = `${cD}${o.img}.webp`),
        (c.className = "pic"),
        (c.draggable = !1));
      let h = sc(null, "tab-t");
      if (((h.textContent = o.label), l.append(c, h), o.shut)) {
        l.classList.add("shut");
        let u = new Image();
        ((u.src = "./img/feature/padlock.webp"),
          (u.className = "tab-lock"),
          (u.draggable = !1),
          l.append(u));
      }
      (l.addEventListener("click", () => {
        if (!xs()) {
          if (o.shut) return ou(l);
          if ((dt.tab(), r.id === o.id && er.at(-1).to === o.to))
            return Is.again?.(o.id);
          (r.set(o.id), navigate(o.to));
        }
      }),
        t.append(l),
        (s[o.id] = l));
    }),
    r
  );
}
function startNavigation(i, { barRoot: t, ui: e }) {
  ((Is = i),
    (Tp = sc("curtain")),
    (Ap = sc("shield")),
    e.append(Tp, Ap),
    (oo = fD(t)),
    oo.set("home"));
}
export {
  bv,
  ou,
  M_,
  yv,
  dD,
  navigate,
  navigateBack,
  w_,
  fD,
  startNavigation,
  p_,
  v_,
  m_,
  lD,
  cD,
  Ep,
  hD,
  Sp,
  kT,
  uD,
  NT,
  sc,
  FT,
  Rp,
  Is,
  Tp,
  Ap,
  oo,
  xv,
  ru,
  x_,
  g_,
  er,
  xs,
  y_,
  Cp,
  b_,
  __,
  DT,
  E_,
  rc,
};
export function initialize() {
  bv = {};
  $x(bv, {
    IN: () => v_,
    LEAN: () => m_,
    OUT: () => p_,
    TABS: () => Ep,
    back: () => navigateBack,
    fade: () => w_,
    fitShell: () => E_,
    go: () => navigate,
    hold: () => y_,
    locked: () => xs,
    refuse: () => ou,
    rise: () => Rp,
    shut: () => b_,
    startShell: () => startNavigation,
    toast: () => Cp,
  });
  rc = oe(() => {
    dn();
    ((p_ = 240),
      (v_ = 320),
      (m_ = 620),
      (lD = "cubic-bezier(.2,.8,.2,1)"),
      (cD = "./img/ui/"),
      (Ep = [
        {
          id: "alpacas",
          to: "herd",
          img: "nav-alpacas",
          label: "Alpacas",
        },
        {
          id: "breed",
          to: "parents",
          img: "nav-breed",
          label: "Breed",
        },
        {
          id: "home",
          to: "home",
          img: "nav-home",
          label: "Home",
        },
        {
          id: "race",
          to: "races",
          img: "nav-race",
          label: "Race",
        },
        // 8 Dec 2026: Shop tab between Race and Social (icon art/banner/nav-shop-2d-v1).
        {
          id: "shop",
          to: "shop",
          img: "nav-shop-2d",
          label: "Shop",
        },
        {
          id: "social",
          to: "club",
          img: "nav-club",
          label: "Social",
          shut: !0,
        },
      ]),
      (hD = "Coming soon"),
      (Sp = 164),
      (kT = Sp * Ep.length),
      (uD = (i) => new Promise((t) => setTimeout(t, i))),
      (NT = () => new Promise((i) => requestAnimationFrame(i))),
      (sc = (i, t) => {
        let e = document.createElement("div");
        return (i && (e.id = i), t && (e.className = t), e);
      }),
      (FT = ".fx-pad, .fx-veil, .toast, .no-rise"),
      (Rp = (i, t = "") => {
        for (let e of i.children)
          e.matches(t ? `${FT}, ${t}` : FT) ||
            e.animate(
              [
                {
                  opacity: 0,
                  translate: "0 16px",
                },
                {},
              ],
              {
                duration: v_,
                easing: lD,
              },
            );
      }),
      (Is = null),
      (Tp = null),
      (Ap = null),
      (oo = null),
      (xv = !1),
      (ru = !1),
      (x_ = !1),
      (g_ = null),
      (er = [
        {
          to: "home",
        },
      ]),
      (xs = () => x_ || (xv && !ru)),
      (y_ = (i) => {
        ((x_ = i), Ap.classList.toggle("on", i || xv));
      }),
      (Cp = (i) => Is?.toast(i)),
      (b_ = (i) => Ep.some((t) => t.shut && t.to === i)));
    ((__ = () => !!document.querySelector("#feat .fx-veil")),
      (DT = (i, t) => (
        Tp.classList.toggle("on", i),
        Tp.animate(
          [
            {
              opacity: i ? 0 : 1,
            },
            {
              opacity: i ? 1 : 0,
            },
          ],
          {
            duration: t,
            easing: "ease-in-out",
          },
        ).finished
      )));
    E_ = (i) => oo?.fit(i);
  });
}
