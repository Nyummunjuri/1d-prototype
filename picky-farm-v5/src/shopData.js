/** แพ็กสินค้า ราคาและตัวช่วยแสดงรางวัล
 * Extracted from baseline/index.html:1822-1832.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.shopData, {
    DEAL: { enumerable: true, get: () => DEAL },
    PACKS: { enumerable: true, get: () => PACKS },
    STORE: { enumerable: true, get: () => STORE },
    FREE: { enumerable: true, get: () => FREE },
    fmtT: { enumerable: true, get: () => fmtT },
    today: { enumerable: true, get: () => today },
    dealLeft: { enumerable: true, get: () => dealLeft },
    icoOf: { enumerable: true, get: () => icoOf },
    chips: { enumerable: true, get: () => chips },
  });
  // ================= PHASE 2: running out of energy, shop (Packs = money, Store = gems), deal, test payment =================
  // New Farmer Pack: the first one is free (taught by the ghost hand), after that it is a normal paid pack
  const DEAL = {
    energy: 50,
    gems: 20,
    hoe: 2,
    tractor: 1,
    price: "$1.99",
    was: "$6.99",
  };
  const PACKS = [
    {
      id: "g1",
      gems: 80,
      price: "$0.99",
      ic: "s",
    },
    {
      id: "g2",
      gems: 500,
      price: "$4.99",
      ic: "m",
      tag: "+25%",
    },
    {
      id: "g3",
      gems: 1200,
      price: "$9.99",
      ic: "l",
      tag: "BEST",
    },
  ];
  const STORE = [
    {
      id: "e50",
      energy: 50,
      cost: 10,
    },
    {
      id: "e100",
      energy: 100,
      cost: 20,
    },
    {
      id: "hoe",
      hoe: 1,
      coin: 120,
    },
    {
      id: "tractor",
      tractor: 1,
      coin: 300,
    },
  ];
  const FREE = {
    energy: 20,
  };
  const fmtT = (ms) => {
    ms = Math.max(0, ms);
    const h = Math.floor(ms / 36e5),
      m = Math.floor(ms / 6e4) % 60,
      x = Math.floor(ms / 1e3) % 60,
      p = (n) => String(n).padStart(2, "0");
    return h ? `${h}:${p(m)}:${p(x)}` : `${m}:${p(x)}`;
  };
  const today = () => new Date().toDateString();
  function dealLeft() {
    if (!game.save.S.dealEnd || Date.now() > game.save.S.dealEnd) {
      game.save.S.dealEnd = Date.now() + game.config.DAY;
      game.save.saveS();
    }
    return game.save.S.dealEnd - Date.now();
  }
  const icoOf = {
    stars: () => game.art.artIcon("icon_star"),
    energy: () => game.art.artIcon("icon_energy", "normal"),
    gems: () => game.art.artIcon("icon_gem"),
    coins: () => game.art.artIcon("icon_coin"),
    hoe: () => game.art.artIcon("item_hoe"),
    tractor: () => game.art.artIcon("item_tractor"),
    seeds: () => game.art.artIcon("icon_seed"),
  };
  const chips = (r) =>
    Object.keys(icoOf)
      .filter((k) => r[k])
      .map(
        (k) =>
          `<span class="it">${icoOf[k]()}${k === "energy" || k === "gems" ? r[k] : "×" + r[k]}</span>`,
      )
      .join("");
  // one reward language everywhere: the rewards pop up as little cards where they came from, hold a beat, then fly into their counters
}
