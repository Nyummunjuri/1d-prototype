/** ร้านค้า การแลกสินค้าและหน้าซื้อจำลอง
 * Extracted from baseline/index.html:1850-1899.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.shop, {
    dealHTML: { enumerable: true, get: () => dealHTML },
    shopTab: {
      enumerable: true,
      get: () => shopTab,
      set: (value) => {
        shopTab = value;
      },
    },
    renderShop: { enumerable: true, get: () => renderShop },
    seedPrice: { enumerable: true, get: () => seedPrice },
    freeSeed: { enumerable: true, get: () => freeSeed },
    seedShopKinds: { enumerable: true, get: () => seedShopKinds },
    openShop: { enumerable: true, get: () => openShop },
    openNoEnergy: { enumerable: true, get: () => openNoEnergy },
    tickShop: { enumerable: true, get: () => tickShop },
    payItem: {
      enumerable: true,
      get: () => payItem,
      set: (value) => {
        payItem = value;
      },
    },
    openPay: { enumerable: true, get: () => openPay },
    onShopClick: { enumerable: true, get: () => onShopClick },
  });
  function dealHTML() {
    if (game.save.S.dealBought || !game.progression.unl("pass")) return "";
    const free = !game.save.S.dealFree;
    return `<div class="deal"><span class="tag">${free ? "FREE" : "-70%"}</span><h3>NEW FARMER PACK</h3><div class="items">${game.shopData.chips(game.shopData.DEAL)}</div>
  <div class="foot">${free ? "" : `<span class="tm">${game.art.artIcon("icon_clock")}<span data-deal>${game.shopData.fmtT(game.shopData.dealLeft())}</span></span><s>${game.shopData.DEAL.was}</s>`}<button class="price${free ? " free" : ""}" ${free ? "data-freedeal" : 'data-buy="deal"'}>${free ? "FREE" : game.shopData.DEAL.price}</button></div></div>`;
  }
  let shopTab = "pack";
  function renderShop() {
    if (shopTab === "seeds" && !game.progression.unl("seeds")) shopTab = "pack";
    document.querySelectorAll("#shopP .tabs button").forEach((b) => {
      b.classList.toggle("on", b.dataset.t === shopTab);
      b.classList.toggle("locked", b.dataset.t === "seeds" && !game.progression.unl("seeds"));
    });
    let h = "";
    if (shopTab === "pack") {
      h +=
        dealHTML() +
        '<div class="sect">Gems</div>' +
        game.shopData.PACKS.map(
          (p) =>
            `<div class="srow"><span class="sic">${game.art.artIcon("icon_gem_pile", p.ic)}</span><span class="snm">${p.gems}${p.tag ? `<small>${p.tag}</small>` : ""}</span><button class="price" data-buy="${p.id}">${p.price}</button></div>`,
        ).join("");
    } else {
      const freeOK = game.save.S.freeDay !== game.shopData.today();
      h += `<div class="sect">Free today</div><div class="srow"><span class="sic">${game.shopData.icoOf.energy()}</span><span class="snm">${game.shopData.FREE.energy}</span>${freeOK ? '<button class="price free" data-free>FREE</button>' : `<button class="price no" disabled>${game.art.artIcon("icon_clock")}<span data-free-t>${game.shopData.fmtT(new Date(new Date().toDateString()).getTime() + game.config.DAY - Date.now())}</span></button>`}</div>`;
      h +=
        '<div class="sect">Energy & tools</div>' +
        game.shopData.STORE.map((p) => {
          const k = Object.keys(game.shopData.icoOf).find((k) => p[k]),
            c = p.coin ? game.save.S.coins < p.coin : game.save.S.gems < p.cost;
          return `<div class="srow"><span class="sic">${game.shopData.icoOf[k]()}</span><span class="snm">${k === "energy" ? p[k] : "×" + p[k]}</span><button class="price${p.coin ? "" : " gem"}${c ? " no" : ""}" data-gem="${p.id}">${p.coin ? game.art.artIcon("icon_coin") + p.coin : game.art.artIcon("icon_gem") + p.cost}</button></div>`;
        }).join("");
    }
    if (shopTab === "seeds") {
      h =
        '<div class="sect">Seed packets</div>' +
        seedShopKinds()
          .map((k) => {
            const r = game.inventory.ruleIcon(k),
              full = !game.inventory.bagRoom(k),
              free = freeSeed(k);
            return `<div class="srow"><span class="sic pk" data-pk="${k}"></span><span class="snm"><b class="vn">${game.rules.NAME[k]}</b><small class="sells">Sells for ${game.config.PRICE[k]} coins</small></span>${free && !full ? `<button class="claim blue" data-seedbuy="${k}">Free</button>` : `<button class="price${full || (!free && game.save.S.coins < seedPrice(k)) ? " no" : ""}" data-seedbuy="${k}"${full ? " data-full" : ""}>${free ? "Free" : game.art.artIcon("icon_coin") + seedPrice(k)}</button>`}</div>`;
          })
          .join("");
    }
    game.board.$("shopBody").innerHTML = h;
    game.board
      .$("shopBody")
      .querySelectorAll("[data-pk]")
      .forEach((e) => {
        const d = game.inventory.seedSlot(e.dataset.pk);
        d.querySelector("b").remove();
        e.appendChild(d);
      });
  }
  const seedPrice = (k) => game.config.PRICE[k] * 2;
  // the first packet of something grandma asks for is free, so the lesson never stalls on coins
  const freeSeed = (k) =>
    !game.input.tut.seedBuy && !!game.economy.curReq().need[k] && !(game.save.S.seeds[k] > 0);
  function seedShopKinds() {
    const ks = new Set([
      ...game.save.S.seen,
      ...game.config.unlockedVeg(),
      ...Object.keys(game.save.S.seeds),
      ...Object.keys(game.economy.curReq().need),
    ]);
    ks.delete("cucumber");
    return Object.keys(game.config.PRICE).filter((k) => ks.has(k));
  }
  function openShop(tab) {
    shopTab = tab || "pack";
    renderShop();
    game.board.$("shopP").hidden = false;
  }
  function openNoEnergy() {
    const e = game.shopData.STORE.find((p) => p.id === "e100");
    game.board.$("noEnBody").innerHTML =
      `<div class="srow"><span class="sic">${game.shopData.icoOf.energy()}</span><span class="snm">${e.energy}</span><button class="price gem${game.save.S.gems < e.cost ? " no" : ""}" data-gem="e100">${game.art.artIcon("icon_gem")}${e.cost}</button></div>` +
      (game.save.S.dealBought
        ? game.shopData.PACKS.slice(0, 1)
            .map(
              (p) =>
                `<div class="srow"><span class="sic">${game.art.artIcon("icon_gem_pile", p.ic)}</span><span class="snm">${p.gems}</span><button class="price" data-buy="${p.id}">${p.price}</button></div>`,
            )
            .join("")
        : dealHTML());
    tickShop();
    game.board.$("noEnP").hidden = false;
    game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
  }
  function tickShop() {
    const t = game.board.$("enTimer");
    if (t)
      t.innerHTML =
        game.board.energy >= game.config.ENERGY_MAX
          ? ""
          : `+1 ${game.art.artIcon("icon_energy", "normal").replace("<svg ", '<svg style="width:14px;height:14px;vertical-align:-2px" ')} in ${game.shopData.fmtT(game.config.ENERGY_REGEN_MS - (Date.now() - game.save.S.eT))}`;
    document
      .querySelectorAll("[data-deal]")
      .forEach((e) => (e.textContent = game.shopData.fmtT(game.shopData.dealLeft())));
    document
      .querySelectorAll("[data-free-t]")
      .forEach(
        (e) =>
          (e.textContent = game.shopData.fmtT(
            new Date(new Date().toDateString()).getTime() + game.config.DAY - Date.now(),
          )),
      );
  }
  setInterval(tickShop, 1000);
  let payItem = null;
  let payTimer = null;
  function openPay(id, btn) {
    clearTimeout(payTimer);
    payTimer = null;
    payItem = {
      id,
      btn,
    };
    const r =
      id === "deal"
        ? game.shopData.DEAL
        : id === "prem"
          ? {
              price: "$4.99",
            }
          : game.shopData.PACKS.find((p) => p.id === id);
    game.board.$("payWhat").innerHTML =
      `<span>${id === "deal" ? "Black Friday pack" : id === "prem" ? "Harvest Pass Premium" : r.gems + " gems"}</span><span>${r.price}</span>`;
    game.board.$("payBuy").disabled = false;
    game.board.$("payBuy").textContent = "Buy";
    game.board.$("payP").hidden = false;
  }
  game.board.$("payCancel").onclick = () => {
    clearTimeout(payTimer);
    payTimer = null;
    game.board.$("payP").hidden = true;
    payItem = null;
  };
  game.board.$("payBuy").onclick = () => {
    if (!payItem || payTimer !== null) return;
    const purchase = payItem;
    const b = game.board.$("payBuy");
    b.disabled = true;
    b.textContent = "…";
    payTimer = setTimeout(() => {
      payTimer = null;
      if (payItem !== purchase) return;
      game.board.$("payP").hidden = true;
      const { id, btn } = purchase;
      payItem = null;
      const r = btn.getBoundingClientRect(),
        x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      if (id === "deal") {
        game.save.commit(() => {
          game.save.S.dealBought = true;
          game.rewards.apply(game.shopData.DEAL);
        });
        game.rewards.present(game.shopData.DEAL, x, y);
      } else if (id === "prem") {
        game.save.S.pass.prem = true;
        game.save.saveS();
        game.pass.renderPass();
        game.harvest.sparkle(btn);
      } else
        game.rewards.grant(
          {
            gems: game.shopData.PACKS.find((p) => p.id === id).gems,
          },
          x,
          y,
        );
      setTimeout(() => {
        if (!game.board.$("shopP").hidden) renderShop();
        if (!game.board.$("noEnP").hidden) openNoEnergy();
      }, 300);
    }, 700);
  };
  function onShopClick(e) {
    const t = e.target.closest("button");
    if (!t) {
      if (e.target.classList.contains("ovl")) e.target.hidden = true;
      return;
    }
    if (t.dataset.close !== undefined) {
      t.closest(".ovl").hidden = true;
      return;
    }
    if (t.dataset.t) {
      shopTab = t.dataset.t;
      renderShop();
      return;
    }
    if (t.dataset.seedbuy) {
      const k = t.dataset.seedbuy,
        c = freeSeed(k) ? 0 : seedPrice(k),
        r0 = t.getBoundingClientRect();
      if (game.save.S.coins < c || !game.inventory.bagRoom(k)) {
        t.animate(
          [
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
            duration: 280,
          },
        );
        game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
        return;
      }
      game.rewards.purchase(
        { coins: c },
        {
          pack: k,
        },
        r0.left + r0.width / 2,
        r0.top + r0.height / 2,
      );
      setTimeout(() => {
        renderShop();
        if (game.save.SCREEN === "plot") game.tray.renderTray();
      }, 60);
      if (!game.input.tut.seedBuy) {
        game.input.tut.seedBuy = true;
        game.input.saveTut();
        setTimeout(() => {
          game.board.$("shopP").hidden = true;
          game.input.lastInput = 0;
        }, 1500);
      }
      return;
    }
    if (t.dataset.buy) {
      openPay(t.dataset.buy, t);
      return;
    }
    if (t.dataset.freedeal !== undefined) {
      if (game.save.S.dealFree) return;
      game.save.commit(() => {
        game.save.S.dealFree = true;
        game.save.S.teachTractor = true;
        game.rewards.apply(game.shopData.DEAL);
      });
      const r = t.getBoundingClientRect();
      game.rewards.present(game.shopData.DEAL, r.left + r.width / 2, r.top + r.height / 2);
      setTimeout(() => {
        renderShop();
        if (!game.board.$("noEnP").hidden) openNoEnergy();
      }, 50);
      setTimeout(() => {
        game.board.$("shopP").hidden = true;
        game.board.$("noEnP").hidden = true;
        game.input.lastInput = 0;
      }, 1900);
      return;
    }
    const r = t.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    if (t.dataset.free !== undefined) {
      if (game.save.S.freeDay === game.shopData.today()) return;
      game.save.commit(() => {
        game.save.S.freeDay = game.shopData.today();
        game.rewards.apply(game.shopData.FREE);
      });
      game.rewards.present(game.shopData.FREE, x, y);
      renderShop();
      return;
    }
    if (t.dataset.gem) {
      const p = game.shopData.STORE.find((q) => q.id === t.dataset.gem);
      if (p.coin) {
        if (game.save.S.coins < p.coin) {
          t.animate(
            [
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
              duration: 280,
            },
          );
          game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
          return;
        }
        const { id, coin, ...rw } = p;
        game.rewards.purchase({ coins: coin }, rw, x, y);
        setTimeout(renderShop, 50);
        return;
      }
      if (game.save.S.gems < p.cost) {
        t.animate(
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
            duration: 280,
          },
        );
        game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
        if (!game.board.$("noEnP").hidden) game.board.$("noEnP").hidden = true;
        openShop("pack");
        return;
      }
      const { id, cost, ...rw } = p;
      game.rewards.purchase({ gems: cost }, rw, x, y);
      if (!game.board.$("noEnP").hidden && rw.energy)
        setTimeout(() => (game.board.$("noEnP").hidden = true), 500);
      if (!game.board.$("shopP").hidden) setTimeout(renderShop, 50);
    }
  }
  ["shopP", "noEnP"].forEach((id) => game.board.$(id).addEventListener("click", onShopClick));
  game.board.$("enPlus").onclick = (e) => {
    e.stopPropagation();
    openShop("store");
  };
  game.board.$("gemPlus").onclick = (e) => {
    e.stopPropagation();
    openShop("pack");
  };
  game.board.$("shopBtn").onclick = () => {
    if (!game.input.tut.uShop) {
      game.input.tut.uShop = true;
      game.input.saveTut();
    }
    openShop(game.progression.unl("seeds") ? "seeds" : "pack");
  };
  game.board.$("hudShop").onclick = () => {
    if (!game.input.tut.uShop) {
      game.input.tut.uShop = true;
      game.input.saveTut();
    }
    openShop(game.progression.unl("seeds") ? "seeds" : "pack");
  };

  // ================= daily quests + Harvest Pass =================
}
