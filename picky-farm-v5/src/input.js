/** แก้กระดาน ลากปลูก กดค้างและมือสอน
 * Extracted from baseline/index.html:1110-1184.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.input, {
    touched: { enumerable: true, get: () => touched },
    infoAsk: {
      enumerable: true,
      get: () => infoAsk,
      set: (value) => {
        infoAsk = value;
      },
    },
    deadTaps: {
      enumerable: true,
      get: () => deadTaps,
      set: (value) => {
        deadTaps = value;
      },
    },
    stuckNote: { enumerable: true, get: () => stuckNote },
    rotate: { enumerable: true, get: () => rotate },
    place: { enumerable: true, get: () => place },
    pull: { enumerable: true, get: () => pull },
    flySeed: { enumerable: true, get: () => flySeed },
    sTap: { enumerable: true, get: () => sTap },
    tut: {
      enumerable: true,
      get: () => tut,
      set: (value) => {
        tut = value;
      },
    },
    lastInput: {
      enumerable: true,
      get: () => lastInput,
      set: (value) => {
        lastInput = value;
      },
    },
    handKind: {
      enumerable: true,
      get: () => handKind,
      set: (value) => {
        handKind = value;
      },
    },
    lastPlant: {
      enumerable: true,
      get: () => lastPlant,
      set: (value) => {
        lastPlant = value;
      },
    },
    saveTut: { enumerable: true, get: () => saveTut },
    pageXY: { enumerable: true, get: () => pageXY },
    elXY: { enumerable: true, get: () => elXY },
    tutTarget: { enumerable: true, get: () => tutTarget },
    tgtC: {
      enumerable: true,
      get: () => tgtC,
      set: (value) => {
        tgtC = value;
      },
    },
    tgtT: {
      enumerable: true,
      get: () => tgtT,
      set: (value) => {
        tgtT = value;
      },
    },
    drawHand: { enumerable: true, get: () => drawHand },
    handT0: {
      enumerable: true,
      get: () => handT0,
      set: (value) => {
        handT0 = value;
      },
    },
    holdDemo: {
      enumerable: true,
      get: () => holdDemo,
      set: (value) => {
        holdDemo = value;
      },
    },
    drag: {
      enumerable: true,
      get: () => drag,
      set: (value) => {
        drag = value;
      },
    },
    press: {
      enumerable: true,
      get: () => press,
      set: (value) => {
        press = value;
      },
    },
    pops: {
      enumerable: true,
      get: () => pops,
      set: (value) => {
        pops = value;
      },
    },
    ghost: { enumerable: true, get: () => ghost },
    moveGhost: { enumerable: true, get: () => moveGhost },
    pairFor: { enumerable: true, get: () => pairFor },
  });
  // ---- edits ----
  function touched() {
    if (game.board.state === "fail") {
      game.board.state = "edit";
      game.board.wetD = null;
      game.board.result = null;
    }
    game.tray.hud();
    if (typeof game.plots.savePlot === "function") game.plots.savePlot();
  }
  let infoAsk = false;
  // test builds: if the board ignores three taps in a row, show why at the top of the screen so it can be screenshotted
  let deadTaps = 0;
  function stuckNote() {
    if (++deadTaps < 3) return;
    deadTaps = 0;
    const d = document.createElement("div");
    d.className = "stuckInfo";
    d.textContent = `STUCK state=${game.board.state} won=${game.board.won} screen=${typeof game.save.SCREEN !== "undefined" ? game.save.SCREEN : ""} lv=${typeof game.progression.lvPending !== "undefined" ? game.progression.lvPending : ""} chest=${typeof game.save.chest !== "undefined" && game.save.chest ? game.save.chest.phase : "-"} ovl=${[...document.querySelectorAll(".ovl:not([hidden]),#lvUp:not([hidden])")].map((e) => e.id).join(",") || "-"}`;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 8000);
  }
  function rotate(i) {
    if (!game.board.canEdit()) {
      stuckNote();
      return;
    }
    deadTaps = 0;
    if (i === game.board.L.chest && game.chests.chestPending() && !tut.clue) {
      tut.clue = true;
      saveTut();
      infoAsk = true;
      lastInput = 0;
      const [x, y] = game.board.ctr(i),
        t = game.board.lay.ts;
      for (let k = 0; k < 7; k++)
        game.board.glints.push({
          x: x + t * 0.27 + (Math.random() - 0.5) * t * 0.4,
          y: y + t * 0.25,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -0.4 - Math.random() * 0.4,
          t0: performance.now(),
          d: 700,
          r: t * 0.06,
        });
      [1319, 1568].forEach((f, k) =>
        setTimeout(() => game.audio.sfx(f, 0.07, 0.1, "triangle", 1.1), k * 80),
      );
      return;
    }
    if (game.board.G.rock[i] > 0) {
      game.board.G.rock[i]--;
      game.board.rockT[i] = performance.now();
      game.board.turns++;
      const [x, y] = game.board.ctr(i);
      game.audio.noise(0.25, 0.12, 500, 1);
      game.audio.sfx(180, 0.12, 0.12, "square", 0.6);
      for (let k = 0; k < (game.board.G.rock[i] ? 6 : 14); k++)
        game.board.parts.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 5,
          vy: -1.5 - Math.random() * 4,
          life: 0.8,
          col: k % 2 ? "#9a9a94" : "#c9c7bd",
          r: 3,
        });
      if (!game.board.G.rock[i])
        game.board.plants
          .filter((p) => game.rules.PL[p.kind].rule === "anchor" && !game.board.anchored(p))
          .forEach((p) => setTimeout(() => pull(p.cells[0]), 250));
      touched();
      return;
    }
    if (!game.board.isTile(i)) return;
    if (!tut.rot) {
      tut.rot = true;
      saveTut();
    }
    game.board.G.holes[i] = game.rules.rot(game.board.G.holes[i]);
    const now = performance.now();
    game.board.rotT[i] = now;
    game.board.turns++;
    setTimeout(() => {
      const p = 1 + (Math.random() - 0.5) * 0.25;
      game.audio.sfx(560 * p, 0.13, 0.045, "square", 0.62);
      game.audio.sfx(880 * p, 0.06, 0.03, "triangle", 0.8);
      game.audio.noise(0.12, 0.07, 1900 * p);
      navigator.vibrate?.(7);
    }, 150);
    let n = 0;
    for (const [j, b] of game.board.nb(i))
      if (!game.board.isPond(j) && game.board.link(i, j, b)) {
        game.board.joints.push({
          i,
          j,
          t0: now + 170,
        });
        n++;
      }
    game.audio.sfx(300, 0.04, 0.06, "triangle");
    if (n) setTimeout(() => game.audio.sfx(520 + n * 120, 0.1, 0.12, "triangle"), 170);
    touched();
  }
  function place(cells, kind) {
    if (!game.board.canEdit()) return;
    if (!(game.board.seedLeft[kind] > 0)) return;
    if (!tut.plant) {
      tut.plant = true;
      saveTut();
    }
    const id = ++game.board.pid;
    lastPlant = cells[0];
    cells.forEach(
      (i) =>
        (game.board.occ[i] = {
          id,
          kind,
        }),
    );
    const np = {
      id,
      kind,
      cells,
    };
    game.board.plants.push(np);
    game.board.plants
      .filter(
        (p) =>
          game.rules.PL[p.kind].buddy &&
          (p === np || p.cells.some((i) => cells.some((c) => game.board.nb4(c).includes(i)))),
      )
      .forEach((p) => {
        if (game.board.buddyOK(p) && !p.popped) {
          p.popped = 1;
          const bc = p.cells
              .map((c) => [
                c,
                game.board
                  .nb4(c)
                  .find(
                    (j) =>
                      game.board.occ[j] && game.board.occ[j].kind === game.rules.PL[p.kind].buddy,
                  ),
              ])
              .find((a) => a[1] != null) || [p.cells[0], p.cells[0]],
            [ax, ay] = game.board.ctr(bc[0]),
            [bx, by] = game.board.ctr(bc[1]),
            x = (ax + bx) / 2,
            y = (ay + by) / 2;
          pops.push({
            x,
            y,
            t0: performance.now(),
          });
          setTimeout(() => {
            game.audio.sfx(587, 0.11, 0.14, "sine", 1.05);
            setTimeout(() => game.audio.sfx(880, 0.11, 0.18, "sine", 1.05), 110);
          }, 90);
          [1047, 1319, 1568, 2093].forEach((f, n) =>
            setTimeout(() => game.audio.sfx(f, 0.07, 0.12, "triangle", 1.1), 330 + n * 60),
          );
        }
      });
    game.board.seedLeft[kind]--;
    cells.forEach((i) => (game.board.plantT[i] = performance.now()));
    game.audio.sPlant();
    touched();
  }
  function pull(i) {
    const o = game.board.occ[i];
    if (!o || !game.board.canEdit()) return;
    if (!tut.pull) {
      tut.pull = true;
      saveTut();
    }
    const p = game.board.plants.find((q) => q.id === o.id);
    p.cells.forEach((k) => (game.board.occ[k] = null));
    game.board.plants = game.board.plants.filter((q) => q !== p);
    game.board.plants.forEach((q) => {
      if (q.popped && !game.board.buddyOK(q)) q.popped = 0;
    });
    game.board.seedLeft[p.kind]++;
    game.audio.sfx(360, 0.22, 0.07, "sine", 3.2);
    game.audio.noise(0.16, 0.03, 2800, 1.2);
    navigator.vibrate?.(12);
    flySeed(p.kind, p.cells[0]);
    game.tray.renderTray();
    touched();
  }
  function flySeed(kind, cell) {
    const [cx, cy] = game.board.ctr(cell),
      r = game.board.cv.getBoundingClientRect(),
      x0 = r.left + cx,
      y0 = r.top + cy,
      card = game.board.$("tray").querySelector(`[data-k="${kind}"]`);
    if (!card) return;
    const cr = card.getBoundingClientRect(),
      x1 = cr.left + cr.width / 2,
      y1 = cr.top + cr.height * 0.42,
      c = document.createElement("canvas"),
      S = 38,
      d = devicePixelRatio || 1;
    c.width = c.height = S * d;
    c.style.cssText = `position:fixed;left:0;top:0;width:${S}px;height:${S}px;pointer-events:none;z-index:35`;
    const X = c.getContext("2d");
    X.scale(d, d);
    game.art.drawArt(X, "plant_" + kind, S / 2, S / 2, {
      frame: "seed",
      scale: (S * 0.62) / 62,
    });
    document.body.appendChild(c);
    const mx = (x0 + x1) / 2,
      my = Math.min(y0, y1) - game.board.lay.ts * 1.2,
      K = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12,
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1,
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1;
      K.push({
        transform: `translate(${x - S / 2}px,${y - S / 2}px) rotate(${t * 540}deg) scale(${1 + 0.4 * Math.sin(t * Math.PI)})`,
      });
    }
    c.animate(K, {
      duration: 520,
      easing: "cubic-bezier(.3,.1,.5,1)",
    }).onfinish = () => {
      c.remove();
      game.audio.sfx(1250, 0.06, 0.05, "triangle", 1.2);
      const cd = game.board.$("tray").querySelector(`[data-k="${kind}"]`);
      cd &&
        cd.animate(
          [
            {
              transform: "scale(1)",
            },
            {
              transform: "scale(1.1)",
            },
            {
              transform: "scale(1)",
            },
          ],
          {
            duration: 220,
            easing: "ease-out",
          },
        );
    };
  }
  const sTap = () => {
    game.audio.sfx(620, 0.07, 0.05, "triangle", 1.3);
    game.audio.noise(0.05, 0.02, 2400, 1.5);
  };
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target.closest("button")) sTap();
      else if (e.target.closest(".card")) game.audio.sfx(500, 0.06, 0.05, "triangle", 1.4);
    },
    true,
  );
  let tut = {
      rot: false,
      plant: false,
      water: false,
      pull: false,
    },
    lastInput = 0,
    handKind = null,
    lastPlant = null;
  tut.enter = tut.repair = tut.chest = tut.clue = tut.infoScroll = false;
  try {
    Object.assign(tut, JSON.parse(localStorage.getItem("pf3Tut") || "{}"));
  } catch (e) {}
  const saveTut = () => {
    try {
      localStorage.setItem("pf3Tut", JSON.stringify(tut));
    } catch (e) {}
  };
  document.addEventListener(
    "pointerdown",
    () => {
      lastInput = performance.now();
    },
    true,
  );
  const pageXY = (i) => {
      const [cx, cy] = game.board.ctr(i),
        r = game.board.cv.getBoundingClientRect();
      return [r.left + cx, r.top + cy];
    },
    elXY = (el) => {
      const r = el.getBoundingClientRect();
      return r.width && r.height ? [r.left + r.width / 2, r.top + r.height / 2] : null;
    };
  function tutTarget() {
    if (!game.board.$("infoP").hidden) return game.harvest.infoTut();
    const mt = game.tutorial.metaTutTarget();
    if (mt !== undefined) return mt;
    if (game.board.won || drag) return null;
    if (game.board.state === "fail" || game.board.state === "edit") {
      const lost = game.board.failN >= 2 || game.board.turns > 2 * game.board.L.target;
      if (lost && !tut.restart)
        return {
          tap: elXY(game.board.$("reset")),
        };
    }
    if (game.board.state === "fail" && !tut.pull && game.board.result) {
      const bad = game.board.plants.find((p) => game.board.result.get(p.id) === false);
      if (bad)
        return {
          hold: pageXY(bad.cells[0]),
          cell: bad.cells[0],
        };
    }
    if (game.board.lvIdx !== 0 || game.board.state !== "edit") return null;
    if (!tut.rot) {
      const live = game.board.wetMap();
      let best = -1;
      for (let i = 0; i < game.board.G.n; i++)
        if (
          game.board.isTile(i) &&
          game.board.G.holes[i] !== game.board.L.solved[i] &&
          (best < 0 ||
            (live.some((v, j) => isFinite(v) && game.board.nb4(j).includes(i)) &&
              !isFinite(live[i])))
        )
          best = i;
      if (best >= 0) {
        for (let i = 0; i < game.board.G.n; i++) {
          if (!game.board.isTile(i) || game.board.G.holes[i] === game.board.L.solved[i]) continue;
          const h = game.board.G.holes[i];
          game.board.G.holes[i] = game.rules.rot(h);
          const w = game.board.wetMap().filter(isFinite).length;
          game.board.G.holes[i] = h;
          if (w > live.filter(isFinite).length) {
            best = i;
            break;
          }
        }
        return {
          tap: pageXY(best),
        };
      }
    }
    if (!tut.plant) {
      const k = Object.keys(game.board.seedLeft).find(
        (q) => game.board.seedLeft[q] && game.rules.PL[q].size === 1,
      );
      if (!k) return null;
      const live = game.board.wetMap();
      let c = -1;
      for (let i = 0; i < game.board.G.n; i++)
        if (
          game.board.canPlant(i, k) &&
          (c < 0 || (isFinite(live[i]) && game.rules.PL[k].rule !== "dry"))
        )
          c = i;
      const card = game.board.$("tray").querySelector(`[data-k="${k}"]`);
      if (c < 0 || !card) return null;
      return {
        kind: k,
        pts: [elXY(card), pageXY(c)],
      };
    }
    if (!tut.water && !game.board.allPlaced())
      return {
        tap: elXY(game.board.$("water")),
      };
    return null;
  }
  let tgtC = null,
    tgtT = -1e9;
  function drawHand(now) {
    const el = game.board.$("hand");
    if (now - lastInput < 1300) {
      el.hidden = true;
      handT0 = now;
      tgtT = -1e9;
      return;
    }
    // finding the target touches the DOM, so refresh it a few times a second, not every frame
    if (now - tgtT > 120) {
      tgtC = tutTarget();
      tgtT = now;
    }
    let t = tgtC;
    if (t && (t.tap === null || t.hold === null || (t.pts && t.pts.some((p) => !p)))) t = null;
    if (!t || now - lastInput < 1300) {
      el.hidden = true;
      handT0 = now;
      return;
    }
    if (el.hidden) {
      el.hidden = false;
      handT0 = now;
    }
    const e = now - handT0,
      hs = game.board.$("handSeed");
    let x,
      y,
      sc = 1,
      op = 1;
    holdDemo = null;
    if (t.tap) {
      const ph = (e % 1100) / 1100;
      [x, y] = t.tap;
      sc = ph < 0.25 ? 1 - ph * 0.6 : ph < 0.45 ? 0.85 + (ph - 0.25) * 0.75 : 1;
      hs.style.display = "none";
    } else if (t.hold) {
      const ph = (e % 1900) / 1900;
      [x, y] = t.hold;
      hs.style.display = "none";
      if (ph < 0.15) op = ph / 0.15;
      else if (ph < 0.75) {
        sc = 0.85;
        if (t.cell != null)
          holdDemo = {
            cell: t.cell,
            a: (ph - 0.15) / 0.6,
          };
      } else op = 1 - (ph - 0.75) / 0.25;
    } else {
      const [p0, p1] = t.pts,
        ph = (e % 2000) / 2000;
      if (t.kind) {
        if (handKind !== t.kind) {
          game.tray.drawIcon(hs, t.kind, 48);
          handKind = t.kind;
        }
        hs.style.display = ph > 0.12 && ph < 0.82 ? "block" : "none";
      } else hs.style.display = "none";
      if (ph < 0.15) {
        [x, y] = p0;
        op = ph / 0.15;
        sc = 1 - ph;
      } else if (ph < 0.8) {
        const f = (ph - 0.15) / 0.65,
          g2 = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
        x = p0[0] + (p1[0] - p0[0]) * g2;
        y = p0[1] + (p1[1] - p0[1]) * g2;
        sc = 0.85;
      } else {
        [x, y] = p1;
        op = 1 - (ph - 0.8) / 0.2;
        sc = 0.85 + (ph - 0.8) * 0.75;
      }
    }
    el.style.transform = `translate(${x - 18}px,${y - 4}px) scale(${sc})`;
    el.style.opacity = op;
  }
  let handT0 = 0,
    holdDemo = null;
  // ---- input ----
  let drag = null,
    press = null,
    pops = [];
  const ghost = game.board.$("ghost");
  game.board.$("tray").addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".card");
    if (!b || !game.board.canEdit()) return;
    const k = b.dataset.k;
    if (!game.board.seedLeft[k]) return;
    e.preventDefault();
    drag = {
      kind: k,
      trail: [],
      hover: null,
      card: b,
    };
    b.classList.add("on");
    game.tray.drawIcon(ghost, k, 64);
    ghost.style.width = ghost.style.height = "64px";
    ghost.hidden = false;
    moveGhost(e);
  });
  function moveGhost(e) {
    ghost.style.transform = `translate(${e.clientX - 32}px,${e.clientY - 58}px)`;
  }
  function pairFor(r) {
    const k = drag.kind;
    if (r < 0 || !game.board.canPlant(r, k)) return null;
    if (game.rules.PL[k].size === 1) return [r];
    const ok = (c) =>
      game.board.canPlant(c, k) &&
      (game.rules.PL[k].rule !== "anchor" || game.board.anchoredCells([r, c]));
    const prev = drag.trail
      .slice(0, -1)
      .reverse()
      .find((c) => c !== r);
    if (prev != null && game.board.nb4(r).includes(prev) && ok(prev)) return [prev, r];
    const o = game.board.nb4(r).find(ok);
    return o != null ? [r, o] : null;
  }
  addEventListener("pointermove", (e) => {
    if (drag) {
      moveGhost(e);
      const c = game.board.cellAt(e.clientX, e.clientY);
      if (c !== drag.trail[drag.trail.length - 1]) drag.trail.push(c);
      drag.hover = pairFor(c);
      return;
    }
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) {
      clearTimeout(press.t);
      press = null;
    }
  });
  addEventListener("pointerup", (e) => {
    if (drag) {
      const c = game.board.cellAt(e.clientX, e.clientY);
      if (c !== drag.trail[drag.trail.length - 1]) drag.trail.push(c);
      const cells = pairFor(c);
      if (cells) place(cells, drag.kind);
      drag.card && drag.card.classList.remove("on");
      drag = null;
      ghost.hidden = true;
      game.tray.renderTray();
      return;
    }
    if (press) {
      clearTimeout(press.t);
      if (!press.long) rotate(press.i);
      press = null;
    }
  });
  addEventListener("pointercancel", () => {
    if (drag) {
      drag = null;
      ghost.hidden = true;
      game.tray.renderTray();
    }
    press = null;
  });
  game.board.cv.addEventListener("pointerdown", (e) => {
    if (game.save.chest && game.save.chest.phase === "wait") {
      const r = game.board.cv.getBoundingClientRect();
      if (
        Math.hypot(
          e.clientX - r.left - game.save.chest.x,
          e.clientY - r.top - game.save.chest.y + game.board.lay.ts * 0.2,
        ) <
        game.board.lay.ts * 0.55
      ) {
        game.chests.openChest();
        return;
      }
    }
    const i = game.board.cellAt(e.clientX, e.clientY);
    if (i < 0) return;
    press = {
      i,
      x: e.clientX,
      y: e.clientY,
      long: false,
      t0: performance.now(),
    };
    if (game.board.occ[i])
      press.t = setTimeout(() => {
        if (press) {
          press.long = true;
          pull(i);
        }
      }, 450);
  });

  // ---- water / harvest ----
}
