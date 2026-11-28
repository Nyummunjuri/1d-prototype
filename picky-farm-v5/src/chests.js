/** หีบสมบัติและรางวัล
 * Extracted from baseline/index.html:1718-1740.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.chests, {
    chestPending: { enumerable: true, get: () => chestPending },
    scheduleChest: { enumerable: true, get: () => scheduleChest },
    popChest: { enumerable: true, get: () => popChest },
    chestPos: { enumerable: true, get: () => chestPos },
    drawChest: { enumerable: true, get: () => drawChest },
    openChest: { enumerable: true, get: () => openChest },
    whenChestDone: { enumerable: true, get: () => whenChestDone },
    settleChest: { enumerable: true, get: () => settleChest },
  });
  // ---- treasure chest: hidden in a tile, pops when water reaches it, waits to be tapped ----
  const chestPending = () =>
    game.board.L.chest >= 0 && !game.save.S.chests[game.board.L.name] && !game.save.chest;
  function scheduleChest() {
    if (!chestPending() || !isFinite(game.board.wetD[game.board.L.chest])) return;
    setTimeout(popChest, game.board.wetD[game.board.L.chest] * 110 + 140);
  }
  function popChest() {
    if (!chestPending()) return;
    const [x, y] = game.board.ctr(game.board.L.chest);
    game.save.chest = {
      i: game.board.L.chest,
      t0: performance.now(),
      phase: "pop",
      x0: x,
      y0: y,
    };
    game.audio.noise(0.25, 0.14, 500, 0.8);
    game.audio.sfx(300, 0.14, 0.18, "sine", 2.2);
    [784, 988, 1175].forEach((f, k) =>
      setTimeout(() => game.audio.sfx(f, 0.08, 0.12, "triangle", 1.1), 220 + k * 70),
    );
    navigator.vibrate?.(15);
    const col = game.rules.SOIL[game.board.soilOf(game.board.L.chest)].speck;
    for (let k = 0; k < 16; k++)
      game.board.parts.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 6,
        vy: -2 - Math.random() * 4,
        life: 0.9,
        col: k % 2 ? col : "#ffe27a",
        r: 3,
      });
  }
  function chestPos(now) {
    const { ts } = game.board.lay,
      wx = game.board.lay.ox + ts * game.board.G.c - ts * 0.35,
      wy = Math.max(ts * 0.62, game.board.lay.oy + ts * 0.25);
    if (!game.save.chest) return [0, 0, 1];
    if (game.save.chest.phase === "pop") {
      const t = game.rules.clamp((now - game.save.chest.t0) / 700),
        e = 1 - (1 - t) ** 2;
      return [
        game.save.chest.x0 + (wx - game.save.chest.x0) * e,
        game.save.chest.y0 + (wy - game.save.chest.y0) * e - Math.sin(Math.PI * t) * ts * 1.1,
        0.35 + 0.65 * game.rules.easeBack(t),
      ];
    }
    return [wx, wy + Math.sin(now / 320) * 3, 1];
  }
  function drawChest(now) {
    if (!game.save.chest) return;
    const { ts } = game.board.lay;
    if (game.save.chest.phase === "pop" && now - game.save.chest.t0 > 700)
      game.save.chest.phase = "wait";
    const [x, y, s] = chestPos(now);
    game.save.chest.x = x;
    game.save.chest.y = y;
    if (game.save.chest.phase === "wait") {
      const g = game.board.ctx.createRadialGradient(
        x,
        y - ts * 0.15,
        2,
        x,
        y - ts * 0.15,
        ts * 0.6,
      );
      g.addColorStop(0, `rgba(255,236,140,${0.45 + 0.2 * Math.sin(now / 250)})`);
      g.addColorStop(1, "rgba(255,236,140,0)");
      game.board.ctx.fillStyle = g;
      game.board.ctx.beginPath();
      game.board.ctx.arc(x, y - ts * 0.15, ts * 0.6, 0, 7);
      game.board.ctx.fill();
      if (Math.random() < 0.05)
        game.board.glints.push({
          x: x + (Math.random() - 0.5) * ts * 0.6,
          y: y - ts * 0.3,
          vx: 0,
          vy: -0.2,
          t0: now,
          d: 700,
          r: ts * 0.04,
        });
    }
    let a = 1,
      sc = s;
    if (game.save.chest.phase === "open") {
      const t = (now - game.save.chest.tOpen) / 900;
      sc = 1 + 0.25 * Math.sin((Math.min(1, t * 2) * Math.PI) / 2);
      a = game.rules.clamp(1 - (t - 0.6) / 0.4);
    }
    const wob =
      game.save.chest.phase === "pop"
        ? Math.sin((now - game.save.chest.t0) / 40) *
          0.2 *
          (1 - game.rules.clamp((now - game.save.chest.t0) / 700))
        : game.save.chest.phase === "wait"
          ? Math.sin(now / 180) * 0.04
          : 0;
    game.art.drawArt(game.board.ctx, "item_chest", x, y, {
      frame: game.save.chest.phase === "open" ? "open" : "closed",
      scale: (ts / 100) * 1.05 * sc,
      rot: wob,
      alpha: a,
    });
  }
  function openChest() {
    if (!game.save.chest || game.save.chest.phase !== "wait") return;
    game.save.chest.phase = "open";
    game.save.chest.tOpen = performance.now();
    if (!game.input.tut.chest) {
      game.input.tut.chest = true;
      game.input.saveTut();
    }
    game.save.S.chests[game.board.L.name] = 1;
    const r = game.board.cv.getBoundingClientRect(),
      x = r.left + game.save.chest.x,
      y = r.top + game.save.chest.y - game.board.lay.ts * 0.2;
    game.save.S.chestN++;
    game.save.saveS();
    game.audio.noise(0.2, 0.1, 2600, 1);
    [1047, 1319, 1568, 2093].forEach((f, k) =>
      setTimeout(() => game.audio.sfx(f, 0.09, 0.14, "triangle", 1.05), k * 60),
    );
    navigator.vibrate?.([10, 30, 10]);
    for (let k = 0; k < 20; k++)
      game.board.parts.push({
        x: game.save.chest.x,
        y: game.save.chest.y - game.board.lay.ts * 0.2,
        vx: (Math.random() - 0.5) * 6,
        vy: -2 - Math.random() * 4,
        life: 0.9,
        col: game.harvest.CONF[k % game.harvest.CONF.length],
        r: 3,
      });
    game.rewards.grant(
      game.progression.unl("seeds")
        ? {
            seeds: 2,
            gems: 3,
          }
        : {
            gems: 5,
          },
      x,
      y,
      250,
    );
    setTimeout(() => {
      game.save.chest = null;
      const w = game.save.chestWait;
      game.save.chestWait = [];
      w.forEach((f) => f());
    }, 1100);
  }
  function whenChestDone(f) {
    if (game.save.chest) game.save.chestWait.push(f);
    else f();
  }
  function settleChest() {
    if (game.save.chest && game.save.chest.phase !== "open") {
      game.save.S.chests[game.board.L.name] = 1;
      game.save.S.gems += 3;
      game.save.shown.gems += 3;
      if (game.progression.unl("seeds")) {
        const ks = Object.values(game.config.DROP).map((v) => v[0]);
        for (let m = 0; m < 2; m++) {
          const k = ks[(Math.random() * ks.length) | 0];
          game.inventory.bagAdd(k, 1);
        }
      }
      game.save.S.chestN++;
      game.save.saveS();
      game.progression.metaHud();
    }
    game.save.chest = null;
    const w = game.save.chestWait;
    game.save.chestWait = [];
    w.forEach((f) => f());
  }
  // ---- tool bag: tap to open, tap a tool or seed to use it — it flies out of the bag to where it works ----
}
