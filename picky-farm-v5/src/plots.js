/** รางวัลจบแปลง เซฟกระดานและสลับหน้าจอ
 * Extracted from baseline/index.html:1459-1513.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.plots, {
    plotDone: { enumerable: true, get: () => plotDone },
    advance: { enumerable: true, get: () => advance },
    slideNext: { enumerable: true, get: () => slideNext },
    varyKinds: { enumerable: true, get: () => varyKinds },
    plotKey: { enumerable: true, get: () => plotKey },
    savePlot: { enumerable: true, get: () => savePlot },
    clearPlot: { enumerable: true, get: () => clearPlot },
    startPlot: { enumerable: true, get: () => startPlot },
    wipe: { enumerable: true, get: () => wipe },
    enterPlot: { enumerable: true, get: () => enterPlot },
    showMk: { enumerable: true, get: () => showMk },
  });
  // ---- finishing a plot: stars over the board, produce goes to the market stock, seeds may drop, next plot slides in ----
  function plotDone() {
    game.board.won = true;
    clearPlot();
    game.board.state = "won";
    game.tray.hud();
    const noLoss = game.board.dead.size === 0,
      eff = game.board.turns <= game.board.L.target,
      buddies = game.board.plants.filter((p) => game.rules.PL[p.kind].buddy),
      bonus = buddies.length && buddies.every(game.board.buddyOK),
      n = 1 + noLoss + eff;
    const got = {};
    game.board.plants.forEach((p) => {
      if (!game.board.dead.has(p.id)) got[p.kind] = (got[p.kind] || 0) + 1;
    });
    if (n === 3) Object.keys(got).forEach((k) => (got[k] += Math.ceil(got[k] * 0.2)));
    const res0 = {};
    Object.keys(got).forEach((k) => (res0[k] = game.economy.reserved(k)));
    Object.keys(got).forEach((k) => {
      if (!game.save.S.seen.includes(k)) game.save.S.seen.push(k);
      game.save.S.stock[k] = (game.save.S.stock[k] || 0) + got[k];
    });
    const toGma = {};
    Object.keys(got).forEach((k) => (toGma[k] = game.economy.reserved(k) - res0[k]));
    const usedSeeds = Object.values(game.save.swapPending).reduce((a, b) => a + b, 0);
    game.save.swapPending = {};
    if (usedSeeds) game.pass.questAdd("seed", usedSeeds);
    game.pass.questAdd("plot", 1);
    const br = game.board.$("board").getBoundingClientRect(),
      cx = br.left + br.width / 2,
      cy = br.top + br.height * 0.42;
    const row = game.board.$("starRow");
    row.innerHTML = game.art.artIcon("icon_star").repeat(3);
    row.hidden = false;
    [...row.children].forEach((st, m) => {
      st.classList.remove("on");
      if (m >= n) {
        st.style.filter = "grayscale(1) opacity(.35)";
        setTimeout(() => st.classList.add("on"), 200 + n * 240 + (m - n) * 120);
        return;
      }
      st.style.filter = "";
      setTimeout(
        () => {
          st.classList.add("on");
          game.audio.sfx(660 * 2 ** ((m * 4) / 12), 0.1, 0.18, "triangle", 1.2);
          navigator.vibrate?.(12);
          game.harvest.sparkle(st);
        },
        200 + m * 240,
      );
    });
    setTimeout(() => {
      [...row.children].slice(0, n).forEach((st, m) => {
        const r = st.getBoundingClientRect();
        st.style.visibility = "hidden";
        game.progression.giveStars(1, r.left + r.width / 2, r.top + r.height / 2, m * 120);
      });
      setTimeout(() => {
        row.hidden = true;
        row.innerHTML = "";
      }, 450);
    }, 1350);
    if (bonus) setTimeout(() => game.progression.giveGems(2, cx, cy + 40), 1500);
    // produce splits: what grandma asked for flies up to her request, the rest goes to the market; seeds may drop into the bag
    if (game.progression.unl("market"))
      setTimeout(() => {
        Object.keys(got).forEach((k, j) => {
          const g = toGma[k],
            mk = got[k] - g,
            ri =
              game.board.$("reqCard").querySelector(`.ri[data-k="${k}"]`) ||
              game.board.$("reqCard");
          for (let m = 0; m < Math.min(3, g); m++)
            game.progression.flyIcon(
              game.art.artIcon("plant_" + k, "full"),
              cx + (j - 1) * 40,
              cy,
              ri,
              j * 150 + m * 90,
              m === Math.min(3, g) - 1
                ? () => {
                    game.economy.renderReq();
                    const e = game.board.$("reqCard").querySelector(`.ri[data-k="${k}"]`);
                    e &&
                      e.animate(
                        [
                          {
                            transform: "scale(1)",
                          },
                          {
                            transform: "scale(1.25)",
                          },
                          {
                            transform: "scale(1)",
                          },
                        ],
                        {
                          duration: 300,
                        },
                      );
                  }
                : null,
              44,
            );
          for (let m = 0; m < Math.min(3, mk); m++)
            game.progression.flyIcon(
              game.art.artIcon("plant_" + k, "full"),
              cx + (j - 1) * 40,
              cy,
              game.board.$("goHome"),
              j * 150 + m * 90 + (g ? 120 : 0),
              null,
              44,
            );
        });
      }, 1700);
    let drops = {};
    if (game.progression.unl("seeds"))
      game.board.plants.forEach((p) => {
        if (game.board.dead.has(p.id) || !game.config.DROP[p.kind]) return;
        if (Math.random() < game.economy.dropOf(p.kind)) {
          const s = game.config.DROP[p.kind][0];
          drops[s] = (drops[s] || 0) + 1;
        }
      });
    if (Object.keys(drops).length)
      setTimeout(() => {
        Object.entries(drops).forEach(([k, v], j) => {
          game.inventory.bagAdd(k, v);
          game.progression.flyIcon(
            game.art.artIcon("icon_seed"),
            cx,
            cy,
            game.board.$("bagBtn"),
            j * 150,
            () => {
              game.inventory.renderBag();
              if (!game.input.tut.seedGot) {
                game.input.tut.seedGot = true;
                game.input.saveTut();
              }
            },
            40,
          );
        });
        [988, 1319].forEach((f, k) =>
          setTimeout(() => game.audio.sfx(f, 0.08, 0.12, "triangle", 1.1), k * 90),
        );
        game.save.saveS();
      }, 2100);
    game.save.saveS();
    setTimeout(() => game.progression.addXP(Object.values(got).reduce((a, b) => a + b, 0)), 2300);
    // a chest left waiting opens by itself, so the next plot never waits on an untapped chest
    setTimeout(() => {
      if (game.save.chest && game.save.chest.phase === "wait") game.chests.openChest();
      game.chests.whenChestDone(() => game.progression.whenLevelDone(advance));
    }, 3100);
  }
  function advance() {
    const np = game.save.curPlot;
    if (np && np.extra) game.save.S.extra++;
    else game.save.S.step++;
    game.save.saveS();
    game.progression.metaHud();
    if (
      game.progression.unl("market") &&
      (!game.input.tut.market ||
        (!game.input.tut.repair && game.routing.repAfford()) ||
        (!game.input.tut.claim && game.economy.canClaim()))
    ) {
      game.input.tut.market = true;
      game.input.saveTut();
      game.save.repTeach = true;
      game.input.lastInput = 0;
      game.tray.hud();
      return;
    }
    slideNext();
  }
  function slideNext() {
    const els = [game.board.$("board"), game.board.$("footer")];
    els.forEach((e) =>
      e.animate(
        [
          {
            transform: "translateX(0)",
          },
          {
            transform: "translateX(-110%)",
          },
        ],
        {
          duration: 260,
          easing: "ease-in",
          fill: "forwards",
        },
      ),
    );
    game.audio.sfx(420, 0.05, 0.18, "sine", 1.6);
    game.audio.noise(0.05, 0.18, 1200, 0.6);
    setTimeout(() => {
      startPlot();
      els.forEach((e) =>
        e.animate(
          [
            {
              transform: "translateX(110%)",
            },
            {
              transform: "translateX(-3%)",
              offset: 0.8,
            },
            {
              transform: "translateX(0)",
            },
          ],
          {
            duration: 380,
            easing: "ease-out",
            fill: "forwards",
          },
        ),
      );
    }, 270);
  }
  function varyKinds() {
    const un = game.config.unlockedVeg();
    if (!un.length) return;
    const base = game.board.L.base.slice();
    base.forEach((b) => {
      const p = game.rules.PL[b];
      if (
        p.rule !== "water" ||
        p.buddy ||
        (b === "tomato" && base.includes("marigold")) ||
        game.config.VEG.some((a) => a[0] === b)
      )
        return;
      const opts = un.filter(
        (k) => game.tray.pclass(k) === game.tray.pclass(b) && !game.board.L.base.includes(k),
      );
      if (!opts.length || Math.random() < 0.4) return;
      const k = opts[(Math.random() * opts.length) | 0];
      game.board.L.seeds[k] = game.board.L.seeds[b];
      delete game.board.L.seeds[b];
      game.board.seedLeft[k] = game.board.seedLeft[b];
      delete game.board.seedLeft[b];
      game.board.L.base[game.board.L.base.indexOf(b)] = k;
    });
    game.tray.renderTray();
  }
  // ---- the plot is remembered when you leave it (and across app restarts) until it is finished, restarted or ploughed ----
  const plotKey = (np) => (np.extra ? "x" + game.save.S.extra : "s" + game.save.S.step);
  function savePlot() {
    try {
      if (
        !game.save.curPlot ||
        game.board.won ||
        !game.board.L ||
        !game.board.G ||
        game.board.state === "flow" ||
        game.board.state === "grow" ||
        game.board.state === "harvest"
      )
        return;
      game.save.S.plotSave = {
        key: plotKey(game.save.curPlot),
        lv: game.save.curPlot.lv,
        seeds: game.board.L.seeds,
        base: game.board.L.base,
        seedLeft: game.board.seedLeft,
        holes: game.board.G.holes,
        rock: game.board.G.rock,
        plants: game.board.plants.map((q) => ({
          kind: q.kind,
          cells: q.cells,
        })),
        turns: game.board.turns,
        failN: game.board.failN,
        swap: game.save.swapPending,
        chests: !!game.save.S.chests[game.board.L.name],
      };
      game.save.saveS();
    } catch (e) {}
  }
  const clearPlot = () => {
    delete game.save.S.plotSave;
    game.save.saveS();
  };
  function startPlot() {
    game.save.curPlot = game.routing.nextPlot();
    const sv = game.save.S.plotSave;
    if (sv && sv.key === plotKey(game.save.curPlot)) {
      game.save.curPlot = {
        ...game.save.curPlot,
        lv: sv.lv,
      };
      game.board.load(game.save.curPlot.i, sv.lv);
      game.board.L.seeds = {
        ...sv.seeds,
      };
      game.board.L.base = sv.base.slice();
      game.board.seedLeft = {
        ...sv.seedLeft,
      };
      game.board.G.holes = sv.holes.slice();
      game.board.G.rock = sv.rock.slice();
      game.board.turns = sv.turns || 0;
      game.board.failN = sv.failN || 0;
      game.save.swapPending = {
        ...(sv.swap || {}),
      };
      game.board.occ = new Array(game.board.G.n).fill(null);
      game.board.plants = sv.plants.map((q) => {
        const id = ++game.board.pid;
        q.cells.forEach(
          (c) =>
            (game.board.occ[c] = {
              id,
              kind: q.kind,
            }),
        );
        return {
          id,
          kind: q.kind,
          cells: q.cells.slice(),
        };
      });
      game.tray.renderTray();
    } else {
      if (sv) clearPlot();
      game.board.load(game.save.curPlot.i, game.save.curPlot.lv);
      varyKinds();
    }
    game.board.$("lvl").textContent = game.save.curPlot.label;
    game.board.layout();
    game.economy.renderReq();
    game.progression.metaHud();
    game.tray.hud();
  }
  // no transition between market and plot: switch straight away
  function wipe(from, mid) {
    mid();
  }
  function enterPlot() {
    if (!game.input.tut.enter) {
      game.input.tut.enter = true;
      game.input.saveTut();
    }
    if (game.input.tut.repair && !game.input.tut.enterRep) {
      game.input.tut.enterRep = true;
      game.input.saveTut();
    }
    wipe(game.board.$("btnPlot"), () => {
      game.save.SCREEN = "plot";
      game.board.$("mkScr").hidden = true;
      game.board.$("plotScr").hidden = false;
      startPlot();
    });
  }
  function showMk() {
    game.save.SCREEN = "mk";
    game.save.repTeach = false;
    game.board.$("plotScr").hidden = true;
    game.board.$("mkScr").hidden = false;
    game.market.mkLayout();
    game.progression.metaHud();
  }
  game.board.$("goHome").onclick = () => {
    if (
      game.board.state === "flow" ||
      game.board.state === "grow" ||
      game.board.state === "harvest"
    )
      return;
    savePlot();
    game.chests.settleChest();
    game.seeds.refundSeeds();
    wipe(game.board.$("goHome"), showMk);
  };
  game.board.$("btnPlot").onclick = () => enterPlot();

  // ---- seed swap: a swap badge sits above any card a seed in the bag can replace; tap it, pick a seed, the packet flies from the bag onto the card ----
}
