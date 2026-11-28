/** รดน้ำ ตัดสินผล เก็บเกี่ยวและข้อมูลกติกา
 * Extracted from baseline/index.html:1185-1224.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.harvest, {
    evaluate: { enumerable: true, get: () => evaluate },
    tryAgain: { enumerable: true, get: () => tryAgain },
    harvest: { enumerable: true, get: () => harvest },
    STAR_HTML: { enumerable: true, get: () => STAR_HTML },
    sparkle: { enumerable: true, get: () => sparkle },
    CONF: { enumerable: true, get: () => CONF },
    confetti: {
      enumerable: true,
      get: () => confetti,
      set: (value) => {
        confetti = value;
      },
    },
    confettiBurst: { enumerable: true, get: () => confettiBurst },
    infoTut: { enumerable: true, get: () => infoTut },
    go: { enumerable: true, get: () => go },
  });
  // ---- water / harvest ----
  game.board.$("water").onclick = () => {
    if (!game.board.allPlaced() && (game.board.state === "edit" || game.board.state === "fail")) {
      if (!game.input.tut.water) {
        game.input.tut.water = true;
        game.input.saveTut();
      }
      game.audio.sfx(240, 0.08, 0.12, "triangle", 0.8);
      game.board
        .$("tray")
        .querySelectorAll(".card:not(.done)")
        .forEach((c, n) =>
          c.animate(
            [
              {
                transform: "translateY(0)",
              },
              {
                transform: "translateY(-14px)",
              },
              {
                transform: "translateY(0)",
              },
              {
                transform: "translateY(-6px)",
              },
              {
                transform: "translateY(0)",
              },
            ],
            {
              duration: 520,
              delay: n * 60,
              easing: "ease-out",
            },
          ),
        );
      return;
    }
    if (game.board.state !== "edit" && game.board.state !== "fail") return;
    if (game.board.energy < game.energy.waterCost()) {
      game.progression.bump(game.board.$("enP"));
      game.shop.openNoEnergy();
      return;
    }
    game.board.energy -= game.energy.waterCost();
    game.pass.questAdd("water", 1);
    game.save.saveS();
    game.board.wetD = game.board.wetMap();
    game.board.state = "flow";
    game.board.flowT0 = performance.now();
    game.board.result = null;
    game.tray.hud();
    game.chests.scheduleChest();
    const maxD = Math.max(0, ...game.board.wetD.filter(isFinite));
    game.audio.flowSound(game.board.wetD);
    setTimeout(evaluate, maxD * 110 + 500);
  };
  function evaluate() {
    game.board.result = new Map(
      game.board.plants.map((p) => [p.id, game.board.plantOK(p, game.board.wetD)]),
    );
    if ([...game.board.result.values()].every(Boolean)) {
      game.board.growRank = new Map(
        [...game.board.plants]
          .sort(
            (a, b) =>
              Math.min(...a.cells.map((c) => game.board.wetD[c])) -
                Math.min(...b.cells.map((c) => game.board.wetD[c])) || a.cells[0] - b.cells[0],
          )
          .map((p, n) => [p.id, n]),
      );
      game.board.state = "grow";
      game.audio.sfx(660, 0.1, 0.15, "triangle");
      setTimeout(() => game.audio.sfx(880, 0.1, 0.15, "triangle"), 120);
      setTimeout(harvest, 900);
    } else {
      game.board.state = "fail";
      game.board.failN++;
      game.audio.sfx(220, 0.1, 0.25, "sine", 0.7);
      tryAgain();
    }
    game.tray.hud();
  }
  // a clear 'Try again' over the board whenever the water does not reach every plant (also when a chest popped)
  function tryAgain() {
    const b = game.board.$("board"),
      d = document.createElement("div");
    d.className = "tryAgain";
    d.innerHTML = game.tray.ICON.water + "Try again";
    b.appendChild(d);
    d.animate(
      [
        {
          transform: "translate(-50%,-50%) scale(.4)",
          opacity: 0,
        },
        {
          transform: "translate(-50%,-50%) scale(1.12)",
          opacity: 1,
          offset: 0.25,
        },
        {
          transform: "translate(-50%,-50%) scale(1)",
          opacity: 1,
          offset: 0.4,
        },
        {
          transform: "translate(-50%,-50%) scale(1)",
          opacity: 1,
          offset: 0.85,
        },
        {
          transform: "translate(-50%,-50%) scale(.9)",
          opacity: 0,
        },
      ],
      {
        duration: 1900,
        easing: "ease-out",
      },
    ).onfinish = () => d.remove();
  }
  function harvest() {
    game.board.state = "harvest";
    game.board.harvestT0 = performance.now();
    game.board.dead = new Set();
    game.board.plants
      .filter((p) => game.rules.PL[p.kind].rule === "spread")
      .forEach((p) =>
        p.cells.forEach((i) =>
          game.board.nb4(i).forEach((j) => {
            if (game.board.occ[j] && game.rules.PL[game.board.occ[j].kind].rule !== "spread")
              game.board.dead.add(game.board.occ[j].id);
          }),
        ),
      );
    if (game.board.plants.some((p) => game.rules.PL[p.kind].rule === "spread")) {
      game.audio.noise(0.3, 0.25, 300, 0.7);
      game.board.plants
        .filter((p) => game.rules.PL[p.kind].rule === "spread")
        .forEach((p) => {
          const [x, y] = game.board.ctr(p.cells[0]);
          for (let k = 0; k < 14; k++)
            game.board.parts.push({
              x,
              y,
              vx: (Math.random() - 0.5) * 6,
              vy: -1 - Math.random() * 3.5,
              life: 0.8,
              col: k % 2 ? "#8a5a2b" : "#b98a4c",
              r: 3.5,
            });
        });
    }
    if (game.board.dead.size) {
      setTimeout(() => {
        game.audio.sfx(360, 0.22, 0.07, "sine", 3.2);
        game.audio.noise(0.16, 0.03, 2800, 1.2);
      }, 350);
      setTimeout(() => {
        game.audio.noise(0.22, 0.09, 300, 0.8);
        game.audio.sfx(140, 0.12, 0.12, "sine", 0.6);
        navigator.vibrate?.(10);
      }, 970);
    }
    setTimeout(
      () => {
        game.board.cheerT = performance.now();
        confettiBurst();
      },
      game.board.dead.size ? 1100 : 120,
    );
    setTimeout(game.plots.plotDone, game.board.dead.size ? 2000 : 950);
  }
  const STAR_HTML = () => game.art.artIcon("icon_star");
  function sparkle(el) {
    const r = el.getBoundingClientRect(),
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    for (let k = 0; k < 8; k++) {
      const d = document.createElement("i");
      d.className = "spark";
      document.body.appendChild(d);
      const an = (k / 8) * 6.283,
        L = 26 + Math.random() * 12;
      d.animate(
        [
          {
            transform: `translate(${cx - 3}px,${cy - 3}px) scale(1)`,
            opacity: 1,
          },
          {
            transform: `translate(${cx - 3 + Math.cos(an) * L}px,${cy - 3 + Math.sin(an) * L}px) scale(.2)`,
            opacity: 0,
          },
        ],
        {
          duration: 420,
          easing: "ease-out",
        },
      ).onfinish = () => d.remove();
    }
  }
  const CONF = game.art.CONF_COLS;
  let confetti = [];
  function confettiBurst() {
    const now = performance.now();
    game.board.plants.forEach((p) => {
      if (game.board.dead.has(p.id)) return;
      p.cells.forEach((k) => {
        const [x, y] = game.board.ctr(k);
        for (let n = 0; n < 6; n++)
          confetti.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 5,
            vy: -4 - Math.random() * 4,
            r: Math.random() * 6,
            vr: (Math.random() - 0.5) * 0.4,
            w: 5 + Math.random() * 4,
            h: 3 + Math.random() * 3,
            c: CONF[(Math.random() * CONF.length) | 0],
            t0: now,
          });
      });
    });
    for (let n = 0; n < 50; n++)
      confetti.push({
        x: Math.random() * game.board.lay.w,
        y: -20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 1 + Math.random() * 2,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 4,
        h: 3 + Math.random() * 3,
        c: CONF[(Math.random() * CONF.length) | 0],
        t0: now,
      });
    game.audio.noise(0.25, 0.18, 3000, 0.7);
    [523, 659, 784, 1047].forEach((f, k) =>
      setTimeout(() => game.audio.sfx(f, 0.12, 0.2, "triangle", 1.05), k * 70),
    );
    navigator.vibrate?.([15, 40, 15]);
  }
  game.board.$("info").onclick = () => {
    const T = (ic, t) => `<div class="row">${ic}${t}</div>`;
    game.board.$("infoRows").innerHTML =
      T(game.tray.ICON.water, "Every plant needs water, except…") +
      T(game.tray.ICON.dry, "Keep dry") +
      T(game.tray.ICON.spread, "Harvest eats the plants next to it") +
      T(game.tray.ICON.anchor, "Must touch a rock or fence") +
      T(game.tray.ICON.buddy, "Bonus: marigold next to a tomato") +
      T(game.art.artIcon("item_hoe"), "Hoe: turns one tile the right way") +
      T(game.art.artIcon("item_tractor"), "Tractor: ploughs a whole new plot") +
      `<div class="row" style="gap:6px"><span class="soilchip" data-soil="l" style="background:${game.rules.SOIL.l.top}"></span><span class="soilchip" data-soil="s" style="background:${game.rules.SOIL.s.top}"></span><span class="soilchip" data-soil="c" style="background:${game.rules.SOIL.c.top}"></span><span style="margin-left:4px">Grows on this soil</span></div>`;
    game.board
      .$("infoRows")
      .insertAdjacentHTML(
        "beforeend",
        `<div class="row" id="rowChest"><canvas class="ricon" id="icClue"></canvas>Treasure under the soil: get water to it</div>`,
      );
    const rows = game.board.$("infoRows"),
      c = game.board.$("icClue"),
      d = devicePixelRatio || 1;
    c.width = 40 * d;
    c.height = 24 * d;
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    game.art.drawArt(X, "tile_sand__top", 12, 12, {
      scale: 0.24,
    });
    game.art.drawArt(X, "deco_chest_clue", 12, 12, {
      scale: 0.6,
    });
    game.art.drawArt(X, "item_chest", 31, 21, {
      frame: "closed",
      scale: 0.28,
    });
    game.input.infoAsk = false;
    game.board.$("infoP").hidden = false;
    rows.scrollTop = 0;
    rows.style.maxHeight = "";
    const k = rows.children;
    if (k.length > 6)
      rows.style.maxHeight = k[5].offsetTop + k[5].offsetHeight - k[0].offsetTop + "px";
    if (!game.input.tut.infoScroll && rows.scrollHeight > rows.clientHeight + 4) {
      game.input.lastInput = 0;
      setTimeout(() => {
        if (!game.board.$("infoP").hidden)
          rows.scrollTo({
            top: rows.scrollHeight,
            behavior: "smooth",
          });
      }, 450);
    }
  };
  game.board.$("infoRows").addEventListener("scroll", (e) => {
    const r = e.target;
    if (!game.input.tut.infoScroll && r.scrollTop + r.clientHeight >= r.scrollHeight - 6) {
      game.input.tut.infoScroll = true;
      game.input.saveTut();
      const row = game.board.$("rowChest");
      row &&
        row.animate(
          [
            {
              transform: "scale(1)",
            },
            {
              transform: "scale(1.06)",
            },
            {
              transform: "scale(1)",
            },
          ],
          {
            duration: 420,
          },
        );
      game.audio.sfx(988, 0.08, 0.12, "triangle", 1.2);
    }
  });
  function infoTut() {
    const r = game.board.$("infoRows");
    if (game.input.tut.infoScroll || r.scrollHeight <= r.clientHeight + 4) return null;
    const b = r.getBoundingClientRect(),
      x = b.left + b.width * 0.6;
    return {
      pts: [
        [x, b.bottom - 30],
        [x, b.top + 40],
      ],
    };
  }
  const go = (d) => {
    if (game.board.canEdit()) {
      const i =
        (Math.max(0, game.board.lvIdx) + d + game.levels.LEVELS.length) % game.levels.LEVELS.length;
      game.board.load(i);
      game.board.$("lvl").textContent = "Plot " + (i + 1);
      game.board.layout();
    }
  };
  game.board.$("skip").onclick = () => go(1);
  game.board.$("prev").onclick = () => go(-1);
  game.board.$("infoClose").onclick = () => (game.board.$("infoP").hidden = true);
  game.board.$("reset").onclick = () => {
    if (game.board.canEdit()) {
      if (!game.input.tut.restart) {
        game.input.tut.restart = true;
        game.input.saveTut();
      }
      if (typeof game.plots.clearPlot === "function") game.plots.clearPlot();
      const lab = game.board.$("lvl").textContent;
      game.board.load(game.board.lvIdx, game.board.L);
      game.board.$("lvl").textContent = lab;
      game.board.layout();
      game.tray.renderTray();
    }
  };

  // ---- draw ----
}
