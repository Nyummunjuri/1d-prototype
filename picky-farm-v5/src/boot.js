/** เชื่อม hook เริ่มเกมและหน้าชื่อเกม
 * Extracted from baseline/index.html:1953-1969.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.boot, {
    onArtSwap: { enumerable: true, get: () => onArtSwap },
    introT0: { enumerable: true, get: () => introT0 },
    LOAD_MS: { enumerable: true, get: () => LOAD_MS },
    introFrame: { enumerable: true, get: () => introFrame },
  });
  addEventListener("resize", () => {
    if (game.save.SCREEN === "plot") game.board.layout();
  });
  window.__pf3 = {
    get S() {
      return game.save.S;
    },
    repAfford: () => game.routing.repAfford(),
    nextPlot: game.routing.nextPlot,
    enterPlot: game.plots.enterPlot,
    showMk: game.plots.showMk,
    doRepair: game.market.doRepair,
    openChest: game.chests.openChest,
    claimReq: game.economy.claimReq,
    seedSwap: game.seeds.seedSwap,
    sale: game.economy.sale,
    get chest() {
      return game.save.chest;
    },
    get SCREEN() {
      return game.save.SCREEN;
    },
  };
  window.__pf2 = {
    get G() {
      return game.board.G;
    },
    get plants() {
      return game.board.plants;
    },
    get state() {
      return game.board.state;
    },
    load: game.board.load,
    rotate: game.input.rotate,
    place: game.input.place,
    pull: game.input.pull,
    canPlant: game.board.canPlant,
    wetMap: game.board.wetMap,
    get L() {
      return game.board.L;
    },
    get dead() {
      return game.board.dead;
    },
    get turns() {
      return game.board.turns;
    },
    water: () => game.board.$("water").onclick(),
    evaluate: game.harvest.evaluate,
  };
  if (/[?&]dev/.test(location.search)) document.body.classList.add("dev");
  function onArtSwap() {
    if (game.save.SCREEN === "plot") game.tray.renderTray();
    game.input.handKind = null;
    game.market.mkL = null;
    game.market.placeMkUI();
  }
  // Recovery has no animation dependency. Preserve the previous session's timestamp
  // until offline stock and pending coins have been committed together.
  game.market.finishRepair();
  game.market.settleOfflineIncome();
  game.art.fillArtIcons();
  game.board.load(0);
  requestAnimationFrame(() => {
    game.market.mkLayout();
    game.progression.metaHud();
    game.progression.restoreLevelUp();
    requestAnimationFrame(game.tutorial.loop);
    if (!game.progression.unl("market")) game.plots.enterPlot();
    else setTimeout(game.market.showAway, 600);
  });
  const introT0 = performance.now(),
    LOAD_MS = 1700;
  game.input.lastInput = introT0 + LOAD_MS;
  function introFrame(now) {
    if (game.board.$("intro").hidden) return;
    requestAnimationFrame(introFrame);
    const c = game.board.$("loadCv"),
      d = devicePixelRatio || 1,
      r = c.getBoundingClientRect();
    if (c.width !== Math.round(r.width * d)) {
      c.width = Math.round(r.width * d);
      c.height = Math.round(r.height * d);
    }
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    X.clearRect(0, 0, r.width, r.height);
    const w = r.width,
      h = r.height,
      ts = Math.min(h - 8, (w - 8) / 4),
      ox = (w - ts * 4) / 2,
      oy = (h - ts) / 2,
      p = game.rules.clamp((now - introT0) / (LOAD_MS - 350)),
      S = game.rules.SOIL.s,
      g = ts * 0.05,
      tw = ts - 2 * g,
      gw = ts * 0.14;
    for (let n = 0; n < 4; n++) {
      const x = ox + n * ts + ts / 2,
        y = oy + ts / 2,
        o = {
          scale: ts / 100,
        };
      game.art.drawArt(X, "tile_sand__side", x, y, o);
      game.art.drawArt(X, "tile_sand__top", x, y, o);
      if (n > 0)
        game.art.drawArt(X, "tile_groove_arm", x, y, {
          ...o,
          frame: "sand_dark",
          rot: Math.PI,
        });
      if (n < 3)
        game.art.drawArt(X, "tile_groove_arm", x, y, {
          ...o,
          frame: "sand_dark",
        });
      game.art.drawArt(X, "tile_groove_hub", x, y, {
        ...o,
        frame: "sand_dark",
      });
    }
    const cx0 = ox + ts / 2,
      cx3 = ox + ts * 3.5,
      cy = oy + ts / 2;
    game.art.drawArt(X, "tile_pond__water", cx0, cy - ts * 0.016, {
      scale: (ts * 0.3) / 38,
    });
    if (p > 0) {
      const hx = cx0 + ts * 0.3 + (cx3 - cx0 - ts * 0.3) * (1 - (1 - p) ** 2);
      X.lineCap = "round";
      X.strokeStyle = "#4fb8ec";
      X.lineWidth = gw * 0.7;
      X.beginPath();
      X.moveTo(cx0 + ts * 0.3, cy);
      X.lineTo(hx, cy);
      X.stroke();
      if (p < 1) {
        X.fillStyle = "#e4f7ff";
        X.beginPath();
        X.arc(hx, cy, gw * 0.4, 0, 7);
        X.fill();
      }
    }
    if (p >= 1) {
      const k = game.rules.easeBack(game.rules.clamp((now - introT0 - LOAD_MS + 350) / 300));
      if (k > 0) {
        const K = Math.max(0.1, k);
        X.save();
        X.translate(cx3, cy);
        X.scale(K, K);
        game.art.drawArt(X, "plant_radish", 0, (-4 * ts) / 105, {
          frame: "full",
          scale: ts / 105,
        });
        X.restore();
      }
    }
    if (now - introT0 > LOAD_MS + 300) game.board.$("tapStart").classList.add("on");
  }
  // the title waits for a tap: that tap also unlocks the sound and starts the music
  game.board.$("intro").addEventListener("click", () => {
    game.audio.unlockAudio();
    if (
      performance.now() - introT0 < LOAD_MS + 300 ||
      game.board.$("intro").classList.contains("out")
    )
      return;
    game.board.$("intro").classList.add("out");
    setTimeout(() => {
      game.board.$("intro").hidden = true;
      game.input.lastInput = performance.now();
    }, 460);
  });
  requestAnimationFrame(introFrame);
}
