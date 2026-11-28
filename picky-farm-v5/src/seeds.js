/** สลับชนิดเมล็ดระหว่างถาดกับกระเป๋า
 * Extracted from baseline/index.html:1514-1548.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.seeds, {
    planted: { enumerable: true, get: () => planted },
    classOrder: { enumerable: true, get: () => classOrder },
    swapNext: { enumerable: true, get: () => swapNext },
    swapAvail: { enumerable: true, get: () => swapAvail },
    seedSwap: { enumerable: true, get: () => seedSwap },
    refundSeeds: { enumerable: true, get: () => refundSeeds },
    useSeedFromBag: { enumerable: true, get: () => useSeedFromBag },
    showInfo: { enumerable: true, get: () => showInfo },
  });
  // ---- seed swap: a swap badge sits above any card a seed in the bag can replace; tap it, pick a seed, the packet flies from the bag onto the card ----
  const planted = (k) => (game.board.L.seeds[k] || 0) - (game.board.seedLeft[k] || 0) > 0;
  // seed swap = a 1-for-1 trade with the bag: the card's plant goes into the bag as a packet, the next packet that fits comes out onto the card.
  // Tapping keeps cycling through every fitting kind (same soil, size and rule) the bag holds.
  const classOrder = (k) =>
    Object.keys(game.rules.PL).filter((q) => game.tray.pclass(q) === game.tray.pclass(k));
  function swapNext(cur) {
    const all = classOrder(cur),
      av = all.filter(
        (q) => q === cur || ((game.save.S.seeds[q] || 0) > 0 && !game.board.L.base.includes(q)),
      );
    if (av.length < 2) return null;
    return av[(av.indexOf(cur) + 1) % av.length];
  }
  // '' = no badge, 'on' = tap to trade, 'off' = plants from this card are already in
  function swapAvail(k) {
    try {
      if (game.board.won || !game.progression.unl("seeds")) return "";
      if (!swapNext(k)) return "";
      return game.board.state !== "edit" && game.board.state !== "fail" ? "off" : "on";
    } catch (e) {
      return "";
    }
  }
  function seedSwap(cur) {
    if (game.board.state !== "edit" && game.board.state !== "fail") return;
    const nx = swapNext(cur);
    if (!nx) return;
    if (game.board.$("bagP").hidden) game.inventory.openBag();
    const from = document.querySelector(`.slot[data-seed="${nx}"]`),
      card = document.querySelector(`.cw[data-k="${cur}"] .card`),
      fr = (from || game.board.$("bagBtn")).getBoundingClientRect();
    if (from)
      from.scrollIntoView({
        block: "nearest",
      });
    game.save.S.seeds[cur] = (game.save.S.seeds[cur] || 0) + 1;
    game.save.S.seeds[nx]--;
    if (!game.save.S.seeds[nx]) delete game.save.S.seeds[nx];
    game.save.swapPending[nx] = (game.save.swapPending[nx] || 0) + 1;
    game.save.saveS();
    const n = game.board.seedLeft[cur],
      tot = game.board.L.seeds[cur];
    delete game.board.L.seeds[cur];
    delete game.board.seedLeft[cur];
    game.board.L.seeds[nx] = tot;
    game.board.seedLeft[nx] = n;
    game.board.L.base[game.board.L.base.indexOf(cur)] = nx;
    if (!game.input.tut.seed) {
      game.input.tut.seed = true;
      game.input.saveTut();
    }
    // plants already in the plot from this card turn into the new plant too
    const now = performance.now();
    game.board.plants.forEach((q) => {
      if (q.kind !== cur) return;
      q.kind = nx;
      q.cells.forEach((i, m) => {
        game.board.occ[i].kind = nx;
        game.board.plantT[i] = now + 560 + m * 60;
        const [x, y] = game.board.ctr(i);
        setTimeout(() => {
          for (let k = 0; k < 8; k++)
            game.board.parts.push({
              x,
              y,
              vx: (Math.random() - 0.5) * 4,
              vy: -1 - Math.random() * 3,
              life: 0.6,
              col: k % 2 ? "#86d24b" : "#fff3b0",
              r: 2.5,
            });
        }, 560);
      });
    });
    game.board.plants.forEach((q) => {
      if (q.popped && !game.board.buddyOK(q)) q.popped = 0;
    });
    game.input.touched();
    // the packets trade places: the card's packet hops into the bag, the new one hops out onto the card
    game.inventory.renderSlots();
    game.inventory.renderBag();
    const to = document.querySelector(`.slot[data-seed="${cur}"]`);
    if (to) {
      to.style.visibility = "hidden";
      to.scrollIntoView({
        block: "nearest",
      });
    }
    const show = () => {
      game.tray.renderTray();
      const c = document.querySelector(`.cw[data-k="${nx}"] .card`);
      if (c) {
        c.animate(
          [
            {
              transform: "scaleX(0)",
            },
            {
              transform: "scaleX(1.08)",
              offset: 0.7,
            },
            {
              transform: "none",
            },
          ],
          {
            duration: 260,
            easing: "ease-out",
          },
        );
        game.harvest.sparkle(c);
      }
      game.audio.sfx(880, 0.07, 0.1, "triangle", 1.2);
    };
    const pk = (k) =>
      `<div class="pkt" style="--pk:${game.tray.packCol(k)};width:100%;height:100%;display:grid;place-items:center">${game.art.artIcon("plant_" + k, "full").replace("<svg ", '<svg style="width:70%;height:70%" ')}</div>`;
    if (!card) {
      show();
      return;
    }
    const r = card.getBoundingClientRect();
    game.progression.flyIcon(
      pk(cur),
      r.left + r.width / 2,
      r.top + r.height / 2,
      to || game.board.$("bagBtn"),
      0,
      () => {
        if (to) to.style.visibility = "";
      },
      44,
    );
    card.animate(
      [
        {
          transform: "none",
        },
        {
          transform: "scaleX(0)",
        },
      ],
      {
        duration: 200,
        delay: 440,
        fill: "forwards",
      },
    );
    game.progression.flyIcon(
      pk(nx),
      fr.left + fr.width / 2,
      fr.top + fr.height / 2,
      card,
      60,
      show,
      48,
    );
    game.audio.sfx(520, 0.06, 0.08, "triangle", 1.4);
  }
  function refundSeeds() {
    game.save.swapPending = {};
  }
  // tap the swap badge: cycle this card to the next seed
  game.board.$("tray").addEventListener("click", (e) => {
    const w = e.target.closest(".swap");
    if (!w) return;
    e.stopPropagation();
    if (w.classList.contains("off")) {
      w.animate(
        [
          {
            transform: "translateX(-4px)",
          },
          {
            transform: "translateX(4px)",
          },
          {
            transform: "none",
          },
        ],
        {
          duration: 220,
        },
      );
      game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
      return;
    }
    navigator.vibrate?.(10);
    seedSwap(w.dataset.b);
  });
  // bag seeds work the same way: tap one in the bag and it goes onto a card it fits
  function useSeedFromBag(k) {
    const b = (game.board.L.base || []).find(
      (q) => q !== k && game.tray.pclass(q) === game.tray.pclass(k) && swapAvail(q) === "on",
    );
    if (!b) return false;
    let cur = b,
      g = 0;
    const step = () => {
      if (cur === k || g++ > 8) return;
      const nx = swapNext(cur);
      seedSwap(cur);
      cur = nx;
      if (cur && cur !== k) setTimeout(step, 720);
    };
    step();
    return true;
  }
  function showInfo(k) {
    const p = game.rules.PL[k],
      s = game.board.$("infoStrip"),
      soil =
        p.soil === "any"
          ? ""
          : `<span class="soilchip" style="background:${game.rules.SOIL[p.soil].top}"></span>`;
    s.innerHTML = `${game.rules.NAME[k] || k} ${soil}${p.rule === "water" ? game.tray.ICON.water : game.tray.ICON[p.rule]}${p.size > 1 ? "<b>×2</b>" : ""}<small>${game.art.artIcon("icon_coin").replace("<svg ", '<svg style="width:16px;height:16px;vertical-align:-3px" ')}${game.economy.price(k)}</small>`;
    s.hidden = false;
    clearTimeout(showInfo.h);
    showInfo.h = setTimeout(() => (s.hidden = true), 2600);
  }

  // ---- tutorial targets for the meta (ghost hand, no text) ----
  // grandma's wanted veg hops first, then the hand heads for the shop
}
