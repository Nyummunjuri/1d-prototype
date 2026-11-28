/** แผง cheat สำหรับทดสอบ
 * Extracted from baseline/index.html:1930-1952.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.debug, { CHEAT: { enumerable: true, get: () => CHEAT } });
  // ---- CHEAT panel for testing (set CHEAT=false before sending) ----
  const CHEAT = true;
  if (!CHEAT) game.board.$("cheatBtn").remove();
  game.board.$("cheatBtn").onclick = () => {
    game.board.$("cheatPlot").innerHTML = game.levels.LEVELS.map(
      (_, i) =>
        `<option value="${i}" ${i === Math.min(game.save.S.step, 12) ? "selected" : ""}>Plot ${i + 1}</option>`,
    ).join("");
    game.board.$("cheatP").hidden = false;
  };
  game.board.$("cheatClose").onclick = () => (game.board.$("cheatP").hidden = true);
  game.board.$("cheatP").addEventListener("click", (e) => {
    const c = e.target.dataset && e.target.dataset.c;
    if (!c) return;
    if (c === "reset") {
      try {
        ["pf4", "pf3Tut", "pf2Tut"].forEach((k) => localStorage.removeItem(k));
      } catch (_) {}
      location.reload();
      return;
    }
    if (c === "stars") {
      game.save.S.stars += 10;
      game.save.shown.stars = game.save.S.stars;
    }
    if (c === "gems") {
      game.save.S.gems += 50;
      game.save.shown.gems = game.save.S.gems;
    }
    if (c === "coins") {
      game.save.S.coins += 500;
      game.save.shown.coins = game.save.S.coins;
    }
    if (c === "stock") {
      ["carrot", "lettuce", "tomato", "marigold", "potato"].forEach((k) => {
        game.save.S.stock[k] = (game.save.S.stock[k] || 0) + 10;
        if (!game.save.S.seen.includes(k)) game.save.S.seen.push(k);
      });
    }
    if (c === "seeds") {
      ["radish", "chamomile", "sage"].forEach(
        (k) => (game.save.S.seeds[k] = (game.save.S.seeds[k] || 0) + 3),
      );
      game.inventory.renderBag();
    }
    if (c === "passpts") {
      game.save.S.pass.pts += 250;
    }
    if (c === "away") {
      game.save.saveS();
      game.save.S.lastSeen = Date.now() - 36e5;
      game.market.settleOfflineIncome(game.save.S.lastSeen);
      game.board.$("cheatP").hidden = true;
      game.market.showAway();
      return;
    }
    if (c === "energy") game.board.energy = game.config.ENERGY_MAX;
    if (c === "tools") {
      game.save.S.items.hoe = (game.save.S.items.hoe || 0) + 3;
      game.save.S.items.tractor = (game.save.S.items.tractor || 0) + 1;
      game.inventory.renderBag();
    }
    if (c === "level") {
      game.save.S.xp = game.config.xpNeed(game.save.S.lvl);
      game.save.saveS();
      game.board.$("cheatP").hidden = true;
      game.progression.addXP(0);
      return;
    }
    if (c === "gens") {
      game.save.S.wheelT = game.save.S.wheelT - 3 * game.config.WHEEL_MS;
    }
    if (c === "plot") {
      game.save.S.step = +game.board.$("cheatPlot").value;
      game.save.saveS();
      game.board.$("cheatP").hidden = true;
      game.plots.enterPlot();
      return;
    }
    if (c === "repair") {
      if (game.save.S.exp < game.config.EXPANSIONS.length) {
        game.save.S.stars += game.config.EXPANSIONS[game.save.S.exp].cost;
        game.save.shown.stars = game.save.S.stars;
        game.save.saveS();
        game.board.$("cheatP").hidden = true;
        game.market.placeMkUI();
        game.market.doRepair();
      }
      return;
    }
    if (c === "unrepair") {
      game.save.S.exp = 0;
      game.market.mkL = null;
    }
    if (c === "unlockall") {
      game.save.S.step = Math.max(game.save.S.step, 3);
      game.save.S.lvl = Math.max(game.save.S.lvl, 5);
      game.save.S.xp = 0;
    }
    game.save.saveS();
    game.tray.hud();
    game.progression.metaHud();
    game.market.placeMkUI();
    if (!game.board.$("plotScr").hidden) game.economy.renderReq();
    game.progression.bump(e.target);
  });
}
