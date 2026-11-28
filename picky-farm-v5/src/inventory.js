/** กระเป๋า ความจุ เครื่องมือและไถแปลง
 * Extracted from baseline/index.html:1741-1821.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.inventory, {
    TOOLS: { enumerable: true, get: () => TOOLS },
    itemDrag: {
      enumerable: true,
      get: () => itemDrag,
      set: (value) => {
        itemDrag = value;
      },
    },
    itemFx: {
      enumerable: true,
      get: () => itemFx,
      set: (value) => {
        itemFx = value;
      },
    },
    drawTool: { enumerable: true, get: () => drawTool },
    renderBag: { enumerable: true, get: () => renderBag },
    BAG_FREE: { enumerable: true, get: () => BAG_FREE },
    bagCap: { enumerable: true, get: () => bagCap },
    slotCost: { enumerable: true, get: () => slotCost },
    bagKinds: { enumerable: true, get: () => bagKinds },
    bagHas: { enumerable: true, get: () => bagHas },
    bagRoom: { enumerable: true, get: () => bagRoom },
    bagPut: { enumerable: true, get: () => bagPut },
    fullQ: {
      enumerable: true,
      get: () => fullQ,
      set: (value) => {
        fullQ = value;
      },
    },
    bagAdd: { enumerable: true, get: () => bagAdd },
    ruleIcon: { enumerable: true, get: () => ruleIcon },
    seedSlot: { enumerable: true, get: () => seedSlot },
    renderSlots: { enumerable: true, get: () => renderSlots },
    buySlot: { enumerable: true, get: () => buySlot },
    itemPrice: { enumerable: true, get: () => itemPrice },
    sellPrice: { enumerable: true, get: () => sellPrice },
    showFull: { enumerable: true, get: () => showFull },
    openBag: { enumerable: true, get: () => openBag },
    closeBag: { enumerable: true, get: () => closeBag },
    unsolved: { enumerable: true, get: () => unsolved },
    toolCells: { enumerable: true, get: () => toolCells },
    shake: { enumerable: true, get: () => shake },
    hintTile: { enumerable: true, get: () => hintTile },
    fixTile: { enumerable: true, get: () => fixTile },
    useTool: { enumerable: true, get: () => useTool },
    plough: { enumerable: true, get: () => plough },
    drawToolFx: { enumerable: true, get: () => drawToolFx },
  });
  // ---- tool bag: tap to open, tap a tool or seed to use it — it flies out of the bag to where it works ----
  const TOOLS = ["hoe", "tractor"];
  let itemDrag = null,
    itemFx = [];
  function drawTool(c, kind, css) {
    const d = devicePixelRatio || 1;
    c.width = c.height = Math.round(css * d);
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    X.clearRect(0, 0, css, css);
    game.art.drawArt(X, "item_" + kind, css / 2, css / 2, {
      scale: css / 56,
    });
  }
  function renderBag() {
    if (!game.board.$("bagP").hidden) renderSlots();
  }
  // ---- capacity: 10 free slots, then each extra slot costs 1, 2, 3 ... gems; one slot per kind, stacks have no limit ----
  const BAG_FREE = 10,
    bagCap = () => BAG_FREE + (game.save.S.bagExtra || 0),
    slotCost = () => (game.save.S.bagExtra || 0) + 1;
  const bagKinds = () => [
    ...TOOLS.filter((k) => game.save.S.items[k] > 0),
    ...Object.keys(game.save.S.seeds).filter((k) => game.save.S.seeds[k] > 0),
  ];
  const bagHas = (k) => (TOOLS.includes(k) ? game.save.S.items[k] > 0 : game.save.S.seeds[k] > 0);
  const bagRoom = (k) => bagHas(k) || bagKinds().length < bagCap();
  function bagPut(k, n) {
    if (TOOLS.includes(k)) game.save.S.items[k] = (game.save.S.items[k] || 0) + n;
    else game.save.S.seeds[k] = (game.save.S.seeds[k] || 0) + n;
  }
  // every packet or tool that comes in goes through here; no room → the "inventory full" window
  let fullQ = game.save.S.pendingItems;
  function bagAdd(k, n = 1) {
    if (bagRoom(k)) {
      bagPut(k, n);
      game.save.saveS();
      return true;
    }
    fullQ.push({
      k,
      n,
    });
    game.save.saveS();
    if (fullQ.length === 1) setTimeout(showFull, 450);
    return false;
  }
  function ruleIcon(k) {
    const p = game.rules.PL[k];
    if (!p) return "";
    if (p.rule !== "water") return game.tray.ICON[p.rule];
    if (p.buddy) return game.tray.ICON.buddy;
    if (Object.values(game.rules.PL).some((q) => q.buddy === k)) return game.tray.ICON.buddyFlower;
    return "";
  }
  function seedSlot(k) {
    const d = document.createElement("div");
    d.className = "slot seed";
    d.dataset.seed = k;
    const r = ruleIcon(k);
    d.innerHTML = `<div class="pkt" style="--pk:${game.tray.packCol(k)}"></div><div class="win"><canvas class="mini"></canvas></div>${r ? `<span class="cond">${r}</span>` : ""}<b>×${game.save.S.seeds[k]}</b>`;
    game.tray.drawPack(d.querySelector("canvas"), k, 34);
    return d;
  }
  function renderSlots() {
    const sl = game.board.$("slots"),
      top = sl.scrollTop;
    sl.innerHTML = "";
    TOOLS.filter((k) => game.save.S.items[k] > 0).forEach((k) => {
      const d = document.createElement("div");
      d.className = "slot tool";
      d.dataset.k = k;
      const c = document.createElement("canvas");
      drawTool(c, k, 50);
      d.appendChild(c);
      d.insertAdjacentHTML(
        "beforeend",
        `<span class="slbl">${k === "hoe" ? "Hint" : "Replot"}</span><b>×${game.save.S.items[k]}</b>`,
      );
      sl.appendChild(d);
    });
    Object.keys(game.save.S.seeds)
      .filter((k) => game.save.S.seeds[k] > 0)
      .sort()
      .forEach((k) => sl.appendChild(seedSlot(k)));
    for (let k = sl.children.length; k < bagCap(); k++)
      sl.insertAdjacentHTML("beforeend", '<div class="slot open"></div>');
    sl.insertAdjacentHTML(
      "beforeend",
      `<button class="slot buy${game.save.S.gems < slotCost() ? " no" : ""}" id="slotBuy">${game.art.artIcon("icon_gem")}<b>${slotCost()}</b></button>`,
    );
    for (let k = 0; k < 2; k++)
      sl.insertAdjacentHTML(
        "beforeend",
        `<div class="slot lock">${game.art.artIcon("icon_lock")}</div>`,
      );
    sl.scrollTop = top;
  }
  function buySlot(btn) {
    const c = slotCost();
    if (game.save.S.gems < c) {
      shake(btn);
      game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
      return;
    }
    game.save.S.gems -= c;
    game.save.shown.gems = game.save.S.gems;
    game.save.S.bagExtra = (game.save.S.bagExtra || 0) + 1;
    game.save.saveS();
    game.progression.metaHud();
    [660, 880].forEach((f, i) =>
      setTimeout(() => game.audio.sfx(f, 0.08, 0.12, "triangle", 1.2), i * 80),
    );
    // anything waiting for room goes straight into the new slot
    const w = fullQ.length ? fullQ[0] : null;
    if (w && bagRoom(w.k)) {
      fullQ.shift();
      bagPut(w.k, w.n);
      game.save.saveS();
      game.board.$("fullP").hidden = true;
      if (fullQ.length) setTimeout(showFull, 500);
    }
    renderSlots();
    const nb = game.board.$("slots").children[bagCap() - 1];
    nb &&
      nb.animate(
        [
          {
            transform: "scale(.6)",
          },
          {
            transform: "scale(1.12)",
            offset: 0.6,
          },
          {
            transform: "none",
          },
        ],
        {
          duration: 360,
          easing: "ease-out",
        },
      );
  }
  // ---- inventory full ----
  const itemPrice = (k) =>
      TOOLS.includes(k)
        ? (
            game.shopData.STORE.find((p) => p.id === k) || {
              coin: 100,
            }
          ).coin
        : game.shop.seedPrice(k),
    sellPrice = (k, n) => Math.max(1, Math.round(itemPrice(k) * 0.5)) * n;
  function showFull() {
    const w = fullQ[0];
    if (!w) return;
    const c = slotCost();
    game.board.$("fullIc").innerHTML = "";
    if (TOOLS.includes(w.k)) {
      const cv = document.createElement("canvas");
      drawTool(cv, w.k, 64);
      cv.style.width = cv.style.height = "64px";
      game.board.$("fullIc").appendChild(cv);
    } else {
      const d = seedSlot(w.k);
      d.querySelector("b").textContent = "×" + w.n;
      game.board.$("fullIc").appendChild(d);
    }
    game.board.$("fullTxt").innerHTML =
      `Inventory full<small>Upgrade or sell it (${sellPrice(w.k, w.n)} coins)</small>`;
    game.board.$("fullUp").innerHTML = `Upgrade ${game.art.artIcon("icon_gem")}${c}`;
    game.board.$("fullUp").classList.toggle("no", game.save.S.gems < c);
    game.board.$("fullP").hidden = false;
  }
  game.board.$("fullSell").onclick = () => {
    const w = fullQ.shift();
    if (!w) return;
    const r = game.board.$("fullSell").getBoundingClientRect();
    game.board.$("fullP").hidden = true;
    game.rewards.grant(
      {
        coins: sellPrice(w.k, w.n),
      },
      r.left + r.width / 2,
      r.top,
    );
    if (fullQ.length) setTimeout(showFull, 700);
  };
  game.board.$("fullUp").onclick = () => {
    if (
      game.save.SCREEN === "plot" &&
      game.board.state !== "flow" &&
      game.board.state !== "harvest" &&
      !game.board.won
    ) {
      game.board.$("fullP").hidden = true;
      openBag();
      const b = game.board.$("slotBuy");
      b.scrollIntoView({
        block: "center",
      });
      b.animate(
        [
          {
            transform: "scale(1)",
          },
          {
            transform: "scale(1.15)",
          },
          {
            transform: "scale(1)",
          },
        ],
        {
          duration: 400,
          iterations: 2,
        },
      );
      return;
    }
    // no bag on this screen: buy the slot right here
    buySlot(game.board.$("fullUp"));
  };
  // closing the window keeps the item waiting; it comes back the next time the bag closes
  game.board.$("fullX").onclick = () => {
    game.board.$("fullP").hidden = true;
  };
  function openBag() {
    if (game.board.state === "flow" || game.board.state === "harvest" || game.board.won) return;
    renderSlots();
    game.board.$("bagP").hidden = false;
  }
  const closeBag = () => {
    game.board.$("bagP").hidden = true;
    if (fullQ.length && game.board.$("fullP").hidden) setTimeout(showFull, 300);
  };
  game.board.$("bagBtn").onclick = () => {
    if (!game.input.tut.uBag) {
      game.input.tut.uBag = true;
      game.input.saveTut();
    }
    game.board.$("bagP").hidden ? openBag() : closeBag();
  };
  game.board.$("bagX").onclick = (e) => {
    e.stopPropagation();
    closeBag();
  };
  const unsolved = (i) => game.board.isTile(i) && game.board.G.holes[i] !== game.board.L.solved[i];
  function toolCells(kind, c) {
    if (c < 0 || game.board.G.soil[c] === "." || game.board.isPond(c)) return null;
    if (kind === "hoe") return unsolved(c) ? [c] : null;
    const r = (c / game.board.G.c) | 0,
      row = [...Array(game.board.G.c)]
        .map((_, x) => r * game.board.G.c + x)
        .filter(unsolved)
        .sort((a, b) => Math.abs(a - c) - Math.abs(b - c))
        .slice(0, 3)
        .sort((a, b) => a - b);
    return row.length ? row : null;
  }
  const shake = (el) =>
    el.animate(
      [
        {
          transform: "translateX(0)",
        },
        {
          transform: "translateX(-5px)",
        },
        {
          transform: "translateX(5px)",
        },
        {
          transform: "none",
        },
      ],
      {
        duration: 260,
      },
    );
  game.board.$("slots").addEventListener("click", (e) => {
    const s = e.target.closest(".slot");
    if (!s) return;
    if (s.id === "slotBuy") {
      buySlot(s);
      return;
    }
    if (s.dataset.seed) {
      if (!game.seeds.useSeedFromBag(s.dataset.seed)) {
        shake(s);
        game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
      }
      return;
    }
    const k = s.dataset.k;
    if (!k || !(game.save.S.items[k] > 0) || !useTool(k, s)) {
      shake(s);
      game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
    }
  });
  // hoe = hint: the tile next to the water's reach that is still wrong turns the right way
  function hintTile() {
    const live = game.board.wetMap(),
      c = [];
    for (let i = 0; i < game.board.G.n; i++) if (unsolved(i)) c.push(i);
    if (!c.length) return -1;
    const near = c.filter((i) =>
      game.board.nb(i).some(([j]) => game.board.isPond(j) || isFinite(live[j])),
    );
    const pool = near.length ? near : c;
    return pool[(Math.random() * pool.length) | 0];
  }
  function fixTile(i) {
    const now = performance.now();
    game.board.G.holes[i] = game.board.L.solved[i];
    game.board.rotT[i] = now;
    const [x, y] = game.board.ctr(i);
    game.audio.noise(0.22, 0.08, 520, 1);
    game.audio.sfx(240, 0.1, 0.08, "square", 0.7);
    setTimeout(() => game.audio.sfx(880, 0.08, 0.12, "triangle", 1.2), 120);
    navigator.vibrate?.(10);
    for (const [j, b] of game.board.nb(i))
      if (!game.board.isPond(j) && game.board.link(i, j, b))
        game.board.joints.push({
          i,
          j,
          t0: now + 170,
        });
    const col = game.rules.SOIL[game.board.soilOf(i)].speck;
    for (let k = 0; k < 10; k++)
      game.board.parts.push({
        x,
        y: y + game.board.lay.ts * 0.2,
        vx: (Math.random() - 0.5) * 4,
        vy: -1.5 - Math.random() * 3,
        life: 0.7,
        col: k % 2 ? col : "#6d4c30",
        r: 3,
      });
    game.input.touched();
  }
  function useTool(kind, slot) {
    if (
      game.board.state === "flow" ||
      game.board.state === "harvest" ||
      game.board.state === "grow" ||
      game.board.won
    )
      return false;
    let cells;
    if (kind === "hoe") {
      const i = hintTile();
      if (i < 0) return false;
      cells = [i];
    } else {
      cells = [];
      for (let i = 0; i < game.board.G.n; i++) if (game.board.isTile(i)) cells.push(i);
    }
    game.save.S.items[kind]--;
    if (kind === "tractor") game.save.S.teachTractor = false;
    game.pass.questAdd("tool", 1);
    game.save.saveS();
    renderBag();
    closeBag();
    const b = (slot || game.board.$("bagBtn")).getBoundingClientRect(),
      [tx, ty] = game.board.ctr(cells[0]),
      cr = game.board.cv.getBoundingClientRect();
    const f = document.createElement("canvas");
    f.className = "flyico";
    drawTool(f, kind, 56);
    f.style.width = f.style.height = "56px";
    document.body.appendChild(f);
    f.animate(
      [
        {
          transform: `translate(${b.left}px,${b.top}px) scale(.6)`,
        },
        {
          transform: `translate(${(b.left + cr.left + tx) / 2 - 28}px,${Math.min(b.top, cr.top + ty) - 90}px) scale(1.2)`,
          offset: 0.55,
        },
        {
          transform: `translate(${cr.left + tx - 28}px,${cr.top + ty - 28}px) scale(1)`,
        },
      ],
      {
        duration: 520,
        easing: "cubic-bezier(.4,0,.6,1)",
      },
    ).onfinish = () => {
      f.remove();
      const t0 = performance.now();
      if (kind === "hoe") {
        itemFx.push({
          kind,
          cells,
          t0,
        });
        setTimeout(() => fixTile(cells[0]), 260);
      } else plough(t0);
    };
    game.audio.sfx(500, 0.06, 0.05, "triangle", 1.4);
    return true;
  }
  // tractor = plough the whole plot: it drives across every row, then a fresh plot of soil comes up
  function plough(t0) {
    const rows = [...Array(game.board.G.r)].map((_, r) => r * game.board.G.c);
    itemFx.push({
      kind: "tractor",
      cells: rows,
      t0,
    });
    game.audio.noise(0.9, 0.1, 300, 1.2);
    rows.forEach((c, k) =>
      setTimeout(
        () => {
          game.audio.sfx(140, 0.18, 0.08, "square", 0.6);
          for (let x = 0; x < game.board.G.c; x++) {
            const i = c + x;
            if (game.board.G.soil[i] === ".") continue;
            const [px, py] = game.board.ctr(i);
            for (let m = 0; m < 4; m++)
              game.board.parts.push({
                x: px,
                y: py,
                vx: (Math.random() - 0.5) * 4,
                vy: -1 - Math.random() * 3,
                life: 0.7,
                col: "#6d4c30",
                r: 3,
              });
          }
        },
        120 + k * 200,
      ),
    );
    setTimeout(
      () => {
        game.seeds.refundSeeds();
        const sz = game.board.G.r * game.board.G.c,
          pool = Object.values(game.levels.EXTRA)
            .flat()
            .filter((l) => l !== game.save.curPlot.lv),
          same = pool.filter((l) => l.r * l.c === sz),
          pick = (same.length ? same : pool)[
            (Math.random() * (same.length ? same : pool).length) | 0
          ];
        game.save.curPlot = {
          ...game.save.curPlot,
          lv: pick,
        };
        game.board.load(game.save.curPlot.i, pick);
        game.plots.varyKinds();
        game.plots.savePlot();
        game.board.$("lvl").textContent = game.save.curPlot.label;
        game.board.layout();
        game.economy.renderReq();
        game.board.$("board").animate(
          [
            {
              transform: "scale(.92)",
              opacity: 0.3,
            },
            {
              transform: "scale(1.03)",
              opacity: 1,
              offset: 0.7,
            },
            {
              transform: "none",
            },
          ],
          {
            duration: 380,
            easing: "ease-out",
          },
        );
        [523, 784].forEach((f, k) =>
          setTimeout(() => game.audio.sfx(f, 0.1, 0.14, "triangle", 1.1), k * 90),
        );
      },
      180 + rows.length * 200,
    );
  }
  function drawToolFx(now) {
    const { ts } = game.board.lay;
    if (itemDrag && itemDrag.out) {
      const all = [];
      for (let i = 0; i < game.board.G.n; i++) if (unsolved(i)) all.push(i);
      const p = 0.5 + 0.5 * Math.sin(now / 160);
      all.forEach((i) => {
        const x = game.board.lay.ox + (i % game.board.G.c) * ts,
          y = game.board.lay.oy + ((i / game.board.G.c) | 0) * ts,
          on = itemDrag.hover && itemDrag.hover.includes(i);
        game.board.ctx.save();
        game.board.ctx.strokeStyle = on ? "#fff7c2" : `rgba(255,255,255,${0.45 + 0.35 * p})`;
        game.board.ctx.lineWidth = on ? 5 : 3;
        game.board.ctx.setLineDash(on ? [] : [ts * 0.08, ts * 0.06]);
        game.board.ctx.beginPath();
        game.board.ctx.roundRect(x + ts * 0.06, y + ts * 0.06, ts * 0.88, ts * 0.88, ts * 0.14);
        game.board.ctx.stroke();
        if (on) {
          game.board.ctx.fillStyle = "rgba(255,247,194,.28)";
          game.board.ctx.fill();
        }
        game.board.ctx.restore();
      });
    }
    itemFx = itemFx.filter(
      (f) => now - f.t0 < (f.kind === "hoe" ? 650 : f.cells.length * 200 + 160),
    );
    itemFx.forEach((f) => {
      const t = now - f.t0;
      if (f.kind === "hoe") {
        const [x, y] = game.board.ctr(f.cells[0]),
          a = t < 260 ? -0.9 + (t / 260) * 1.5 : 0.6 - ((t - 260) / 390) * 0.3,
          al = game.rules.clamp(1 - (t - 450) / 200);
        game.art.drawArt(game.board.ctx, "item_hoe", x + ts * 0.28, y - ts * 0.25, {
          scale: ts / 90,
          rot: a,
          alpha: al,
        });
      } else {
        const n = f.cells.length,
          row = Math.min(n - 1, Math.floor(t / 200)),
          k = game.rules.clamp((t - row * 200) / 200),
          dir = row % 2 ? -1 : 1,
          y = game.board.ctr(f.cells[row])[1],
          x0 = game.board.lay.ox - ts * 0.4,
          x1 = game.board.lay.ox + game.board.G.c * ts + ts * 0.4,
          x = dir > 0 ? x0 + (x1 - x0) * k : x1 - (x1 - x0) * k,
          al = game.rules.clamp(1 - (t - n * 200) / 150);
        game.board.ctx.save();
        game.board.ctx.translate(x, y + Math.sin(t / 40) * 1.5);
        if (dir < 0) game.board.ctx.scale(-1, 1);
        game.art.drawArt(game.board.ctx, "item_tractor", 0, 0, {
          scale: ts / 70,
          alpha: al,
        });
        game.board.ctx.restore();
      }
    });
  }
  renderBag();
  // ================= PHASE 2: running out of energy, shop (Packs = money, Store = gems), deal, test payment =================
  // New Farmer Pack: the first one is free (taught by the ghost hand), after that it is a normal paid pack
}
