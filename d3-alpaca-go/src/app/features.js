// app/features — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { $x, oe } from "../platform/bundle-helpers.js";
import { dn, dt, tr, vs } from "../audio/engine.js";
import { navigate, navigateBack, rc, w_, xs, y_ } from "./navigation.js";
import { M, WT, _v, vn } from "../ui/components.js";
import { createInitialState } from "../state/initial-state.js";
import { P_, initCatalog } from "../data/catalog.js";
import { FeatureStage, Vv } from "../scenes/feature-stage.js";
import { initCareerRules, seedDemoCareers } from "../systems/career.js";
import { iA, rM } from "../scenes/fleece.js";
import { oA, rx } from "../ui/ranch-hub.js";
import { ax, lA } from "../systems/fields.js";
import { mA, pA } from "../ui/screens/shearing.js";
import { _A, bA } from "../ui/screens/farm.js";
import {
  createFeedingScreen,
  initFeedingScreen,
} from "../ui/screens/feeding.js";
import { DA, FA } from "../ui/screens/storage.js";
import { $A, a0 } from "../ui/screens/care.js";
import { XA, YA } from "../ui/screens/career.js";
import { TM, ZA } from "../ui/screens/races.js";
import { QA, tR } from "../ui/screens/skills.js";
import {
  createBreedingScreens,
  initBreedingScreen,
} from "../ui/screens/breeding.js";
import {
  createTrainingScreen,
  initTrainingScreen,
} from "../ui/screens/training.js";
import { BR, zR } from "../ui/screens/herd.js";
import { GR, HR } from "../ui/screens/ranch.js";
import { VR, WR } from "../ui/screens/shop.js";
import { $R, qR } from "../ui/screens/social.js";
import { XR, YR } from "../ui/screens/missions.js";
import { g0, tC } from "../systems/mail.js";
import { iC, sC } from "../ui/screens/headline-cup.js";
import { oC, rC } from "../ui/screens/buildings.js";
import { aC, lC } from "../ui/screens/wool-orders.js";
import { vC, xC } from "../ui/screens/championship.js";
import { MC, _C } from "../ui/screens/retirement.js";
var wC, iw, initFeatures;
async function buildFeatures({ ui: i, ranch: t, post: e, home: n, race: s }) {
  await Promise.all([
    iw("./css/feature.css"),
    iw("./css/home.css"),
    iw("./css/field.css"),
    iA(),
  ]);
  let r = M("div");
  ((r.id = "feat"), i.append(r));
  let o = new FeatureStage(t, e),
    a = createInitialState();
  (seedDemoCareers(a),
    (n.addCoins = (x) => {
      ((a.coins += x), xs() ? setTimeout(() => _v(a), 420) : _v(a));
    }));
  let l = {
      S: o,
      st: a,
      root: r,
      ranch: t,
      race: s,
      post: e,
      home: n,
      sfx: dt,
      B: P_,
      go: navigate,
      back: navigateBack,
      fade: w_,
      hold: y_,
      W: 1846,
      H: 852,
      k: 1,
      who: () => a.herd.find((x) => x.id === a.career.who),
      pay(x) {
        return a.coins < x
          ? (n.toast("Not enough coins"), !1)
          : (n.addCoins(-x), l.onCoins?.(), !0);
      },
      addGems(x) {
        ((a.gems += x), _v(a));
      },
      popup: (x, b) => (
        m || r.classList.add("on", "pop-only"),
        WT(r, x, b, () => {
          !m &&
            !r.querySelector(".fx-veil") &&
            r.classList.remove("on", "pop-only");
        })
      ),
      toast: (x) => u(x),
      isOpen: () => m,
      hudRefresh: [],
    },
    c = M("div", "toast");
  r.append(c);
  let h = 0,
    u = (x) => {
      ((c.textContent = x),
        c.classList.add("go"),
        clearTimeout(h),
        (h = setTimeout(() => c.classList.remove("go"), 1500)));
    };
  ((l.fields = new ax(l)),
    (l.hub = oA(l)),
    (l.extras = XR(l)),
    (l.orders = aC(l)),
    Object.assign(l.extras.pops, l.orders.pops));
  let d = {
    ...$A(l),
    ...pA(l),
    ...bA(l),
    ...createFeedingScreen(l),
    ...FA(l),
    ...XA(l),
    ...QA(l),
    ...createBreedingScreens(l),
    ...BR(l),
    ...HR(l),
    ...VR(l),
    ...$R(l),
    ...ZA(l),
    ...vC(l),
    ..._C(l),
    ...createTrainingScreen(l),
    ...rC(l),
    ...l.extras.screens,
  };
  (Object.assign(d, iC(l)), (l.has = (x) => x in d));
  let f = null,
    p = null,
    m = !1;
  return {
    stage: o,
    ctx: l,
    st: a,
    root: r,
    has: (x) => x in d,
    pop(x) {
      let b = l.extras.pops[x];
      return b ? (b(), !0) : !1;
    },
    tab: (x) => d[x].tab ?? null,
    open: (x, b) => {
      (m || (o.enter(), (m = !0)),
        f?.leave?.(),
        o.hooks.clear(),
        o.clearCast(),
        r.classList.remove("pop-only"),
        (r.innerHTML = ""),
        r.append(c),
        r.classList.add("on"),
        (f = d[x]),
        (p = x),
        (o.keepW = f.keepW ?? 1.5),
        f.enter(b));
    },
    close: () => {
      m &&
        (f?.leave?.(),
        (f = null),
        (p = null),
        (m = !1),
        (r.innerHTML = ""),
        r.append(c),
        r.classList.remove("on", "pop-only"),
        o.leave(),
        l.hub.back(),
        tC(l));
    },
    lean(x, b) {
      if (typeof x == "function") return x(b);
      let y = typeof x == "string" ? P_[x] : x;
      if (!m) return l.hub.lean(y, b);
      let w = o.cam,
        S = (E, _) => E + (_ - E) * 0.5;
      o.to(
        {
          x: S(w.x, y.x),
          z: S(w.z, y.z),
          d: w.d * 0.8,
        },
        b,
      );
    },
    get cur() {
      return p;
    },
    get isOpen() {
      return m;
    },
    afterRace: () => {
      let x = l.afterRace?.();
      return (x && (tr(0, 0), vs("ranch")), x);
    },
    resize(x, b, y, w) {
      ((l.W = y),
        (l.k = w),
        (r.style.width = y + "px"),
        (r.style.transform = `scale(${w})`),
        (l.wPx = x),
        (l.hPx = b),
        o.setSize(x, b),
        l.hub.layout(y, w));
    },
  };
}
export { wC, buildFeatures, iw, initFeatures };
export function initialize() {
  wC = {};
  $x(wC, {
    buildFeatures: () => buildFeatures,
  });
  initFeatures = oe(() => {
    Vv();
    initCatalog();
    initCareerRules();
    vn();
    rc();
    dn();
    rM();
    rx();
    lA();
    mA();
    _A();
    initFeedingScreen();
    DA();
    YA();
    tR();
    initBreedingScreen();
    zR();
    a0();
    GR();
    WR();
    qR();
    YR();
    TM();
    sC();
    g0();
    initTrainingScreen();
    oC();
    lC();
    xC();
    MC();
    iw = (i) =>
      new Promise((t, e) => {
        let n = M("link");
        ((n.rel = "stylesheet"),
          (n.href = i),
          (n.onload = t),
          (n.onerror = () => e(new Error("could not load " + i))),
          document.head.append(n));
      });
  });
}
