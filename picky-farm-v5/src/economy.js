/** ขายผัก สต็อกและคำขอคุณยาย
 * Extracted from baseline/index.html:1363-1409.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.economy, {
    stallOf: { enumerable: true, get: () => stallOf },
    stallLv: { enumerable: true, get: () => stallLv },
    lvlOf: { enumerable: true, get: () => lvlOf },
    price: { enumerable: true, get: () => price },
    dropOf: { enumerable: true, get: () => dropOf },
    stallUpCost: { enumerable: true, get: () => stallUpCost },
    canUp: { enumerable: true, get: () => canUp },
    ownKinds: { enumerable: true, get: () => ownKinds },
    leftovers: { enumerable: true, get: () => leftovers },
    SALAD_MS: { enumerable: true, get: () => SALAD_MS },
    saladPrice: { enumerable: true, get: () => saladPrice },
    SALE_MS: { enumerable: true, get: () => SALE_MS },
    shelfCap: { enumerable: true, get: () => shelfCap },
    openStalls: { enumerable: true, get: () => openStalls },
    reserved: { enumerable: true, get: () => reserved },
    sellable: { enumerable: true, get: () => sellable },
    refreshDisp: { enumerable: true, get: () => refreshDisp },
    sale: { enumerable: true, get: () => sale },
    saleMs: { enumerable: true, get: () => saleMs },
    saleAcc: { enumerable: true, get: () => saleAcc },
    offlineSales: { enumerable: true, get: () => offlineSales },
    REQ0: { enumerable: true, get: () => REQ0 },
    makeReq: { enumerable: true, get: () => makeReq },
    curReq: { enumerable: true, get: () => curReq },
    canClaim: { enumerable: true, get: () => canClaim },
    claimReq: { enumerable: true, get: () => claimReq },
    miniPlant: { enumerable: true, get: () => miniPlant },
    reqHTML: { enumerable: true, get: () => reqHTML },
    renderReq: { enumerable: true, get: () => renderReq },
  });
  // ---- stock & market economics ----
  const stallOf = (k) =>
      game.config.STALLS.findIndex(
        (st) => st.exp && game.energy.built(st.exp) && game.save.S.stalls[st.exp] === k,
      ),
    stallLv = (i) => game.save.S.stallLv[game.config.STALLS[i].exp] || 0;
  const lvlOf = (k) => {
      const i = stallOf(k);
      return i < 0 ? 0 : stallLv(i);
    },
    price = (k) => Math.round(game.config.PRICE[k] * (1 + 0.25 * lvlOf(k))),
    dropOf = (k) => (game.config.DROP[k] ? game.config.DROP[k][1] : 0);
  const stallUpCost = (i) => Math.round(25 * 1.6 ** stallLv(i)),
    canUp = (st) => st.type === "salad" || (st.type === "one" && !!game.save.S.stalls[st.exp]);
  // leftovers: what no single-veg stall sells (and grandma doesn't need); the mixed stall and the salad stall share them
  const ownKinds = () =>
    new Set(
      game.config.STALLS.filter(
        (st) => st.type === "one" && game.energy.built(st.exp) && game.save.S.stalls[st.exp],
      ).map((st) => game.save.S.stalls[st.exp]),
    );
  const leftovers = () => {
    const own = ownKinds();
    return Object.keys(game.save.S.stock)
      .filter((k) => sellable(k) > 0 && !own.has(k) && k !== "salad")
      .sort((a, b) => sellable(b) - sellable(a));
  };
  const SALAD_MS = 60000,
    saladPrice = (ks) =>
      Math.round(
        ks.reduce((a, k) => a + game.config.PRICE[k], 0) *
          1.5 *
          (1 + 0.25 * (game.save.S.stallLv.gstall2 || 0)),
      );
  const SALE_MS = 30000,
    shelfCap = () => 6;
  const openStalls = () =>
    game.config.STALLS.filter((st) => !st.exp || game.energy.built(st.exp)).length;
  const reserved = (k) =>
    game.save.S.req && game.save.S.req.need[k]
      ? Math.min(game.save.S.stock[k] || 0, game.save.S.req.need[k])
      : 0;
  const sellable = (k) => (game.save.S.stock[k] || 0) - reserved(k);
  function refreshDisp() {
    const n = game.config.STALLS.length;
    game.save.S.disp = (game.save.S.disp || []).slice(0, n);
    while (game.save.S.disp.length < n) game.save.S.disp.push(null);
    game.config.STALLS.forEach((st, i) => {
      if (!game.energy.built(st.exp)) {
        game.save.S.disp[i] = null;
        return;
      }
      if (st.type === "one") {
        const k = game.save.S.stalls[st.exp];
        game.save.S.disp[i] = k && sellable(k) > 0 ? k : null;
        return;
      }
      const lo = leftovers();
      game.save.S.disp[i] = st.type === "salad" ? (lo.length >= 3 ? "salad" : null) : lo[0] || null;
    });
  }
  // each open stall sells one item every ~30 s when it has something on display; the salad stall makes a salad every minute
  function sale(i) {
    refreshDisp();
    const k = game.save.S.disp[i];
    if (!k) return null;
    if (k === "salad") {
      const ks = leftovers().slice(0, 3);
      if (ks.length < 3) return null;
      const c = saladPrice(ks);
      ks.forEach((q) => game.save.S.stock[q]--);
      game.save.S.coins += c;
      game.pass.questAdd("sell", 1);
      return {
        i,
        k,
        c,
        ks,
      };
    }
    if (sellable(k) <= 0) return null;
    const cst = price(k);
    game.save.S.stock[k]--;
    game.save.S.coins += cst;
    game.pass.questAdd("sell", 1);
    return {
      i,
      k,
      c: cst,
    };
  }
  const saleMs = (st) => (st.type === "salad" ? SALAD_MS : SALE_MS);
  const saleAcc = [];
  setInterval(() => {
    let n = 0;
    game.config.STALLS.forEach((st, i) => {
      if (!game.energy.built(st.exp)) return;
      if (saleAcc[i] == null) saleAcc[i] = Math.random() * SALE_MS * 0.6;
      saleAcc[i] += 1000;
      if (saleAcc[i] < saleMs(st)) return;
      saleAcc[i] = 0;
      const r = sale(i);
      if (!r) return;
      n++;
      if (game.save.SCREEN === "mk") game.market.spawnCustomer(r);
      else {
        game.save.shown.coins = game.save.S.coins;
        game.progression.metaHud();
      }
    });
    if (n) game.save.saveS();
  }, 1000);
  function offlineSales(lastSeen = game.save.previousLastSeen) {
    const away = Math.max(0, Math.min(Date.now() - (lastSeen || Date.now()), 8 * 36e5));
    let rounds = Math.floor(away / SALE_MS),
      coins = 0,
      sold = 0;
    let rd = 0;
    while (rounds-- > 0) {
      rd++;
      let any = false;
      game.config.STALLS.forEach((st, i) => {
        if (!game.energy.built(st.exp) || (st.type === "salad" && rd % 2)) return;
        const r = sale(i);
        if (r) {
          coins += r.c;
          sold++;
          any = true;
        }
      });
      if (!any) break;
    }
    return {
      coins,
      sold,
      away,
    };
  }

  // ---- grandma requests (taken from stock) ----
  // the third request asks for beetroot, which no plot grows: buy its seed in the shop and swap it onto the carrot card
  const REQ0 = [
    {
      carrot: 3,
    },
    {
      lettuce: 4,
    },
    {
      radish: 3,
    },
  ];
  function makeReq() {
    let need;
    if (game.save.S.reqN < REQ0.length)
      need = {
        ...REQ0[game.save.S.reqN],
      };
    else {
      const known = game.save.S.seen.filter((k) => k !== "barrel" && !game.config.RARE.includes(k));
      const pool = known.length ? known : ["carrot", "lettuce"],
        r = () => Math.random(),
        a = pool[(r() * pool.length) | 0];
      need = {
        [a]: 3 + ((r() * 4) | 0),
      };
      if (pool.length > 1 && r() < 0.55) {
        let b = a;
        while (b === a) b = pool[(r() * pool.length) | 0];
        need[b] = 2 + ((r() * 3) | 0);
      }
    }
    const tot = Object.values(need).reduce((a, b) => a + b, 0),
      rare = Object.keys(need).some((k) => game.config.VEG.some((a) => a[0] === k));
    return {
      need,
      stars: 2 + Object.keys(need).length + (rare ? 1 : 0),
      coins: tot * 6,
    };
  }
  function curReq() {
    if (!game.save.S.req) {
      game.save.S.req = makeReq();
      game.save.saveS();
    }
    return game.save.S.req;
  }
  const canClaim = () => {
    const q = curReq();
    return Object.entries(q.need).every(([k, n]) => (game.save.S.stock[k] || 0) >= n);
  };
  function claimReq(btn) {
    if (!canClaim()) return;
    const q = curReq(),
      r = btn.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top;
    Object.entries(q.need).forEach(([k, n]) => (game.save.S.stock[k] -= n));
    game.save.S.reqN++;
    game.save.S.req = null;
    if (!game.input.tut.claim) {
      game.input.tut.claim = true;
      game.input.saveTut();
    }
    game.pass.questAdd("claim", 1);
    game.save.happyT = performance.now() + 2600;
    [659, 880, 1175].forEach((f, k) =>
      setTimeout(() => game.audio.sfx(f, 0.11, 0.16, "triangle", 1.1), k * 90),
    );
    game.rewards.grant(
      {
        stars: q.stars,
        coins: q.coins,
      },
      x,
      y,
    );
    game.save.saveS();
    setTimeout(() => {
      renderReq();
      game.market.placeMkUI();
    }, 200);
  }
  const miniPlant = (k, css = 26) => {
    const c = document.createElement("canvas");
    c.className = "mini";
    game.tray.drawPack(c, k, css);
    return c;
  };
  function reqHTML(el, big) {
    const q = curReq();
    el.innerHTML = "";
    if (big) {
      const g = document.createElement("canvas"),
        m = game.market.gmaMood();
      g.className = "gma " + m;
      game.market.drawGrandma(g, 60, m === "happy" ? "happy" : m === "worry" ? "worry" : "idle");
      el.appendChild(g);
    }
    const its = document.createElement("div");
    its.className = "its";
    Object.entries(q.need).forEach(([k, n]) => {
      const have = Math.min(n, game.save.S.stock[k] || 0),
        d = document.createElement("span");
      d.className = "ri" + (have >= n ? " ok" : "");
      d.dataset.k = k;
      d.appendChild(miniPlant(k, big ? 40 : 30));
      d.insertAdjacentHTML("beforeend", `<b>${have}/${n}</b>`);
      its.appendChild(d);
    });
    el.appendChild(its);
    el.insertAdjacentHTML(
      "beforeend",
      `<span class="rw">${game.art.artIcon("icon_star")}${q.stars} ${game.art.artIcon("icon_coin")}${q.coins}</span>`,
    );
    const b = document.createElement("button");
    b.className = "claim" + (canClaim() ? " go" : "");
    b.textContent = "Claim";
    b.disabled = !canClaim();
    b.onclick = (e) => {
      e.stopPropagation();
      claimReq(b);
    };
    el.appendChild(b);
  }
  function renderReq() {
    reqHTML(game.board.$("reqCard"), true);
  }

  // ---- HUD ----
}
