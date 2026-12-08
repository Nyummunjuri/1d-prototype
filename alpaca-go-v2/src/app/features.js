import { scoutAction } from "../systems/scout-goals.js";
// app/features — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { $x, oe } from "../platform/bundle-helpers.js";
import { dn, dt, tr, vs } from "../audio/engine.js";
import { navigate, navigateBack, rc, w_, xs, y_ } from "./navigation.js";
import { M, WT, _v, vn } from "../ui/components.js";
import { createInitialState } from "../state/initial-state.js";
import { createNewPlayer } from "../state/new-player.js";
import { hasPlayedRanch } from "../state/playable-save.js";
import {
  loadSave,
  restoreCoats,
  encodeSave,
  SAVE_KEY,
} from "../state/persistence.js";
import { COAT_CATALOG } from "../scenes/alpaca/model.js";
import { gameDate } from "../platform/clock.js";
import { createD3Session } from "../systems/d3-session.js";
import { createJourneyScreen } from "../ui/screens/journey.js";
import { createTitleScreen } from "../ui/screens/title.js";
import { createOriginalPlayer } from "../state/original-player.js";
import { createFtuePlayer } from "../state/ftue-player.js";
import { startFtueGift } from "../ui/ftue-gift.js";
import "../ui/ftue-style.js";
import {
  ORIGINAL_SAVE_KEY,
  loadOriginalSave,
  encodeOriginalSave,
} from "../state/original-save.js";
import { createOriginalSession } from "../systems/original-session.js";
import { createRewardFeedback } from "../ui/reward-feedback.js";
import { closeButton } from "../ui/journey-panel.js";
import { createHopScreen } from "../ui/hurdle-hop.js";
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
  const demo = new URLSearchParams(location.search).get("mode") === "demo";
  const journey = new URLSearchParams(location.search).get("mode") === "d3";
  const original = !demo && !journey;
  const tutorial = new URLSearchParams(location.search).has("tutorial");
  // An explicit New Game/practice/return action may reload the renderer. The
  // one-use URL flag only continues the current save; it never deletes a save.
  const autoStart =
    !demo && new URLSearchParams(location.search).get("start") === "1";
  if (autoStart) {
    const clean = new URL(location.href);
    clean.searchParams.delete("start");
    history.replaceState(null, "", clean);
  }
  const saveKey =
    (journey ? SAVE_KEY : ORIGINAL_SAVE_KEY + ":ftue") +
    (tutorial
      ? ":test:tutorial"
      : new URLSearchParams(location.search).has("clock")
        ? ":test"
        : "");
  let storage;
  try {
    storage = window.localStorage;
  } catch {
    storage = {
      getItem() {
        throw Error("Storage unavailable");
      },
      setItem() {
        throw Error("Storage unavailable");
      },
    };
  }
  const loaded = demo
    ? {}
    : (original ? loadOriginalSave : loadSave)(storage, saveKey);
  const playable = original
    ? !!loaded.state?.original?.started
    : hasPlayedRanch(loaded.state);
  if (!demo) restoreCoats(COAT_CATALOG, loaded.coats);
  await Promise.all([
    iw("./css/feature.css"),
    iw("./css/home.css"),
    iw("./css/field.css"),
    ...(journey ? [iw("./css/journey.css?v=d3-journey-7")] : []),
    ...(journey ? [iw("./css/ranch-experience.css?v=d3-journey-13")] : []),
    ...(journey ? [iw("./css/ranch-learning.css?v=d3-journey-12")] : []),
    ...(journey ? [iw("./css/journey-art.css?v=d3-journey-13")] : []),
    ...(journey ? [iw("./css/ranch-tools.css?v=d3-journey-13")] : []),
    ...(!demo ? [iw("./css/title.css?v=d3-journey-11")] : []),
    ...(journey ? [iw("./css/ui-language.css?v=d3-journey-12")] : []),
    ...(original ? [iw("./css/original-onboarding.css?v=original-5")] : []),
    iA(),
  ]);
  let r = M("div");
  ((r.id = "feat"), i.append(r));
  let o = new FeatureStage(t, e),
    a = demo
      ? createInitialState()
      : (playable && loaded.state) ||
        (original ? createFtuePlayer : createNewPlayer)(
          gameDate().getTime(),
        );
  (demo && seedDemoCareers(a),
    (n.addCoins = (x) => {
      ((a.coins += x), xs() ? setTimeout(() => _v(a), 420) : _v(a));
    }));
  let l = {
      S: o,
      st: a,
      tutorial,
      isOriginal: original,
      startRoute: original ? "home" : "journey",
      autoStart,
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
        if (x < 0 && a.gems < -x) return false;
        if (x < 0) scoutAction(a, "spentGems", -x);
        ((a.gems += x), _v(a));
        return true;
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
      now: () =>
        a.d3
          ? (a.d3.lastNow = Math.max(a.d3.lastNow, gameDate().getTime()))
          : a.original
            ? (a.original.lastNow = Math.max(
                a.original.lastNow,
                gameDate().getTime(),
              ))
            : gameDate().getTime(),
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
    ...createHopScreen(l),
  };
  (Object.assign(d, iC(l)), (l.has = (x) => x in d));
  if (journey) {
    l.feedback = createRewardFeedback(l);
    l.hasRanch = () => playable || (!!l.session && a.d3.entered === true);
    l.needsRecovery = !!loaded.blocked;
    l.saveBlocked = !!loaded.blocked;
    l.startPlaying = () => {
      if (l.session) return l.session.resume();
      a.d3.entered = true;
      l.session = createD3Session(l, storage, saveKey, {
        ...loaded,
        state: playable ? loaded.state : null,
      });
      Object.assign(d, createJourneyScreen(l));
    };
    l.replaceRanch = () => {
      try {
        // Replace the main record atomically; never erase it before writing.
        const fresh = createNewPlayer(gameDate().getTime());
        storage.setItem(saveKey, encodeSave(fresh, {}, gameDate().getTime()));
        try {
          storage.removeItem(`${saveKey}:backup`);
        } catch {}
      } catch {
        return false;
      }
      const url = new URL(location.href);
      url.searchParams.set("start", "1");
      location.assign(url);
      return true;
    };
    Object.assign(d, createTitleScreen(l));
    document.body.classList.add("d3-play");
  }
  if (original) {
    l.original = createOriginalSession(l, storage, saveKey, loaded);
    startFtueGift(l);
    l.hasRanch = () => playable || a.original.started;
    l.needsRecovery = l.saveBlocked = !!loaded.blocked;
    l.startPlaying = () => l.original.start();
    l.replaceRanch = () => {
      l.original.suspend();
      try {
        // A dedicated slot survives the new ranch's ordinary autosave backups.
        const previous = storage.getItem(saveKey);
        if (previous) storage.setItem(saveKey + ":before-new-game", previous);
        const fresh = createFtuePlayer(gameDate().getTime());
        fresh.original.started = true;
        storage.setItem(
          saveKey,
          encodeOriginalSave(fresh, {}, gameDate().getTime()),
        );
      } catch {
        return false;
      }
      const url = new URL(location.href);
      url.searchParams.set("start", "1");
      location.assign(url);
      return true;
    };
    Object.assign(d, createTitleScreen(l));
    document.body.classList.add("original-play");
  }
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
      if (journey && ["shear", "skills", "retire", "born"].includes(x)) {
        const close = closeButton(() => {
          if (xs()) return;
          if (x === "born" || x === "retire") l.session.finishPresentation();
          l.go("journey", { view: "home", closed: true });
        }, "d3-close-scene");
        close.classList.add("d3-route-close");
        r.append(close);
      }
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
        !a.d3 && (!a.original || a.original.lessons.missionsSeen) && tC(l));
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
      if (!demo) {
        r.style.setProperty("--d3-tap", `${Math.max(96, 44 / w)}px`);
        document
          .getElementById("race")
          ?.style.setProperty("--d3-race-tap", `${Math.max(104, 46 / w)}px`);
      }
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
    // FTUE: a stylesheet that fails on a weak phone connection is retried
    // twice (cache-busted) instead of stopping the whole game.
    iw = (i, tries = 0) =>
      new Promise((t, e) => {
        let n = M("link");
        ((n.rel = "stylesheet"),
          (n.href = tries ? i + (i.includes("?") ? "&" : "?") + "r=" + tries + Date.now() : i),
          (n.onload = t),
          (n.onerror = () => {
            n.remove();
            tries < 2
              ? setTimeout(() => iw(i, tries + 1).then(t, e), 600 * (tries + 1))
              : (console.warn("could not load " + i), t());
          }),
          document.head.append(n));
      });
  });
}
