// app/bootstrap — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { Th, Ve, Wn, Yt, ip, ms } from "../vendor/three-runtime.js";
import { PostProcessor } from "../scenes/postprocessing.js";
import { Bi, Jl, cT } from "../platform/quality.js";
import { loadAlpacaModels } from "../scenes/alpaca/model.js";
import { IT, tr, vs } from "../audio/engine.js";
import { E_, Rp, bv, navigate, startNavigation, xs } from "./navigation.js";
import { l3 } from "../platform/image-loading.js";
import { initFeatures, wC } from "./features.js";
import { RanchScene } from "../scenes/ranch.js";
import { XT } from "../ui/screens/home.js";
import { YT } from "../ui/legacy-mock.js";
import { RaceController } from "../race/controller.js";
import { L3, P3, jn, zv } from "../platform/safe-area.js";
var Gx,
  w0,
  Gr,
  Vx,
  rl,
  b0,
  _0,
  M0,
  RC,
  Sz,
  y0,
  Ez,
  ra,
  Ci,
  Vr,
  hr,
  Cc,
  Jn,
  rw,
  EC,
  TC,
  Tz,
  Wx,
  Az,
  AC;
function resizeGame() {
  let i = b0.clientWidth,
    t = b0.clientHeight,
    e = zv(b0),
    n = i - e.l - e.r,
    s = t - e.t - e.b,
    r = s / 852,
    o = n / r;
  (Object.assign(Wx, {
    w: i,
    h: t,
    lw: n,
    lh: s,
    on: e.l + e.r + e.t + e.b > 0,
  }),
    rw.set(
      n / i,
      0,
      0,
      (e.l - e.r) / i,
      0,
      s / t,
      0,
      (e.b - e.t) / t,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
    ),
    Gr.setSize(i, t, !1),
    rl.setSize(Math.round(i * Vx), Math.round(t * Vx)),
    Ci?.setSize(n, s),
    Vr?.setSize(n, s, Vx));
  for (let a of [_0, M0, RC, Jn?.root])
    a &&
      ((a.style.width = o + "px"),
      (a.style.transform = `scale(${r})`),
      (a.style.left = e.l + "px"),
      (a.style.top = e.t + "px"));
  (L3(b0, r), Cc?.layout(o, r), E_(o), hr?.fit(), Jn?.resize(n, s, o, r));
}
function Rz(i, t, e) {
  if (!Wx.on) {
    rl.render(i, t, e);
    return;
  }
  (EC.copy(t.projectionMatrix),
    TC.copy(t.projectionMatrixInverse),
    t.projectionMatrix.premultiply(rw),
    t.projectionMatrixInverse.copy(t.projectionMatrix).invert());
  let n = i.userData.clear,
    s = n?.box,
    { w: r, h: o, lw: a, lh: l } = Wx;
  (n &&
    (n.box = [
      (jn.l + s[0] * a) / r,
      (jn.b + s[1] * l) / o,
      (jn.l + s[2] * a) / r,
      (jn.b + s[3] * l) / o,
    ]),
    rl.render(i, t, e),
    t.projectionMatrix.copy(EC),
    t.projectionMatrixInverse.copy(TC),
    n && (n.box = s));
}
function routeScreen(i, t) {
  if (i === "home" && Jn?.ctx.session) i = "journey";
  Jn?.ctx.original?.routeChanged(i);
  return Jn.has(i)
    ? (hr.hide(),
      (_0.style.display = "none"),
      M0.classList.remove("on"),
      (Vr.state = "off"),
      Jn.open(i, t),
      (ra = Jn.stage.guest ?? Jn.stage),
      () => Rp(Jn.root))
    : i === "race"
      ? (Jn.close(),
        hr.hide(),
        (_0.style.display = "none"),
        M0.classList.add("on"),
        (ra = Vr),
        Vr.begin(),
        null)
      : i === "home"
        ? (Jn.close(),
          hr.hide(),
          M0.classList.remove("on"),
          (Vr.state = "off"),
          (_0.style.display = ""),
          (ra = Ci),
          Ci.focus(rl),
          vs("ranch"),
          tr(0, 0),
          typeof t == "number" && t > 0 && Cc.addCoins(t),
          () => Rp(Cc.root, ".hub-tags, .pick, .shed-tag"))
        : (hr.show(i), null);
}
async function bootGame() {
  (y0(0.1),
    await loadAlpacaModels(
      "./models/alpaca.glb",
      Bi ? "./models/alpaca_lite.glb" : "./models/alpaca_lod.glb",
    ),
    y0(0.5),
    (Ci = new RanchScene(Gr)),
    await Ci.load(),
    y0(0.8));
  let i = new RaceController(Gr, rl, M0, (l) =>
    navigate(Jn?.afterRace() ?? "home", l),
  );
  (await i.load(),
    (Vr = i),
    y0(0.95),
    (ra = Ci),
    (Cc = XT(_0, (l) => navigate(l), Ci)),
    (Ci.live = () => ra === Ci && !hr.open && !xs()),
    Ci.bind(w0),
    (hr = YT(document.getElementById("ui"), (l) => navigate(l))));
  let { buildFeatures: t } = await Promise.resolve().then(
    () => (initFeatures(), wC),
  );
  ((Jn = await t({
    ui: document.getElementById("ui"),
    ranch: Ci,
    post: rl,
    home: Cc,
    race: Vr,
  })),
    startNavigation(
      {
        route: routeScreen,
        allow: (route) => Jn?.ctx.original?.allowRoute(route) ?? true,
        known: (l) => l === "home" || l === "race" || Jn.has(l) || hr.has(l),
        tabOf: (l) =>
          l === "home"
            ? "home"
            : Jn.has(l)
              ? Jn.tab(l)
              : hr.has(l)
                ? hr.tab(l)
                : null,
        pop: (l) => Jn.pop(l),
        lean: (l, c) => Jn.lean(l, c),
        toast: (l) => (Jn.isOpen ? Jn.ctx.toast : Cc.toast)(l),
        again: (l) => {
          l === "home" && Ci.overview();
        },
      },
      {
        barRoot: RC,
        ui: document.getElementById("ui"),
      },
    ),
    Ci.focus(rl),
    (window.dbg = {
      THREE: Ve,
      post: rl,
      ranch: Ci,
      race: Vr,
      renderer: Gr,
      show: navigate,
      shell: bv,
      fake: hr,
      feat: Jn,
      audioState: IT,
      safe: jn,
      LITE: Bi,
    }),
    AC(Ci.frustum),
    AC(Jn.stage.frustum),
    resizeGame(),
    P3(b0, resizeGame));
  let e = (l) => {
    l?.isTexture && Gr.initTexture(l);
  };
  (Gr.compileAsync(Vr.scene, Vr.camera)
    .then(() =>
      Vr.scene.traverse((l) => {
        for (let c of [].concat(l.material ?? [])) {
          Gr.properties.get(c).currentProgram?.getUniforms();
          for (let h of Object.values(c)) e(h);
          for (let h of Object.values(c.uniforms ?? {})) e(h?.value);
        }
      }),
    )
    .catch(() => {}),
    vs("ranch"),
    y0(1),
    setTimeout(
      () => {
        document.getElementById("loading").classList.add("gone");
        if (Jn.has("title")) {
          if (Jn.ctx.autoStart) {
            if (Jn.ctx.startPlaying() !== false)
              navigate(Jn.ctx.startRoute || "journey");
          } else navigate("title");
        }
      },
      Math.max(0, Ez - performance.now()),
    ));
  let n = 0,
    s = new Th(),
    r = Gx.get("t") ? Number(Gx.get("t")) : null;
  Gx.get("still") && Ci.still();
  let o = null;
  function a(l) {
    let c = s.getDelta(),
      h = o != null ? (l - o) / 1e3 : c;
    o = l ?? null;
    let u = r != null ? 1 / 60 : Math.min(h, 1 / 20);
    (hr.open ||
      (ra.update(u),
      ra === Ci && Cc.track(),
      Rz(ra.scene, ra.camera, s.elapsedTime)),
      ++n === (r != null ? Math.max(3, Math.round(r * 60)) : 20) &&
        navigator.webdriver &&
        (document.title = "READY"),
      requestAnimationFrame(a));
  }
  a();
}
export {
  Gx,
  w0,
  Gr,
  Vx,
  rl,
  b0,
  _0,
  M0,
  RC,
  Sz,
  y0,
  Ez,
  ra,
  Ci,
  Vr,
  hr,
  Cc,
  Jn,
  rw,
  EC,
  TC,
  Tz,
  Wx,
  Az,
  resizeGame,
  Rz,
  AC,
  routeScreen,
  bootGame,
};
export function initialize() {
  Jl();
  l3();
  Gx = new URLSearchParams(location.search);
  w0 = document.getElementById("game");
  Gr = new ip({
    canvas: w0,
    antialias: !1,
    powerPreference: "high-performance",
  });
  Gr.outputColorSpace = Wn;
  Gr.toneMapping = ms;
  Vx = cT();
  Gr.setPixelRatio(Vx);
  rl = new PostProcessor(Gr, {
    lite: Bi,
  });
  b0 = document.getElementById("app");
  _0 = document.getElementById("stage");
  M0 = document.getElementById("race");
  RC = document.getElementById("bar");
  Sz = document.querySelector(".ld-bar i");
  y0 = (i) => {
    Sz.style.width = Math.round(i * 100) + "%";
  };
  Ez = Number(Gx.get("hold") ?? (navigator.webdriver ? 0 : 2400));
  ra = null;
  Ci = null;
  Vr = null;
  hr = null;
  Cc = null;
  Jn = null;
  rw = new Yt();
  EC = new Yt();
  TC = new Yt();
  Tz = new Yt();
  Wx = {
    w: 1,
    h: 1,
    lw: 1,
    lh: 1,
    on: !1,
  };
  Az = w0.getBoundingClientRect.bind(w0);
  w0.getBoundingClientRect = () => {
    let i = Az();
    return new DOMRect(
      i.left + jn.l,
      i.top + jn.t,
      i.width - jn.l - jn.r,
      i.height - jn.t - jn.b,
    );
  };
  AC = (i) => {
    let t = i.setFromProjectionMatrix.bind(i);
    i.setFromProjectionMatrix = (e, ...n) =>
      t(Wx.on ? Tz.multiplyMatrices(rw, e) : e, ...n);
  };
  window.addEventListener("resize", resizeGame);
  bootGame().catch((i) => {
    (console.error(i?.stack || i), (document.title = "ERROR " + i?.message));
  });
}
