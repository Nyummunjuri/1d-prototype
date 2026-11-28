/** ให้รางวัลและแอนิเมชันแสดงผล
 * Extracted from baseline/index.html:1833-1849.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.rewards, {
    RW_ORDER: { enumerable: true, get: () => RW_ORDER },
    rwTarget: { enumerable: true, get: () => rwTarget },
    grant: { enumerable: true, get: () => grant },
    apply: { enumerable: true, get: () => apply },
    present: { enumerable: true, get: () => present },
    purchase: { enumerable: true, get: () => purchase },
  });
  // one reward language everywhere: the rewards pop up as little cards where they came from, hold a beat, then fly into their counters
  const RW_ORDER = ["stars", "coins", "gems", "energy", "hoe", "tractor", "seeds", "pack"];
  function rwTarget(k) {
    if (k === "energy") return game.board.$("enP");
    if (k === "gems") return game.board.$("gemP");
    if (k === "coins") return game.board.$("coinP");
    if (k === "stars")
      return game.save.SCREEN === "plot" ? game.board.$("starP") : game.board.$("mkPct");
    return game.save.SCREEN === "plot" ? game.board.$("bagBtn") : game.board.$("stockBtn");
  }
  function grant(r, x, y, d0 = 0) {
    game.save.commit(() => apply(r));
    present(r, x, y, d0);
  }
  /** Change durable state now. The visual arrival is deliberately separate. */
  function apply(r) {
    if (r.seeds) {
      const ks = Object.values(game.config.DROP).map((v) => v[0]);
      for (let m = 0; m < r.seeds; m++) {
        const k = ks[(Math.random() * ks.length) | 0];
        game.inventory.bagAdd(k, 1);
      }
    }
    if (r.pack) game.inventory.bagAdd(r.pack, 1);
    if (r.gems) game.save.S.gems += r.gems;
    if (r.coins) game.save.S.coins += r.coins;
    if (r.stars) game.save.S.stars += r.stars;
    if (r.energy) game.board.energy += r.energy;
    ["hoe", "tractor"].forEach((k) => {
      if (r[k]) game.inventory.bagAdd(k, r[k]);
    });
    game.save.saveS();
  }
  function purchase(cost, reward, x, y) {
    if (Object.entries(cost).some(([key, amount]) => game.save.S[key] < amount)) return false;
    game.save.commit(() => {
      for (const [key, amount] of Object.entries(cost)) game.save.S[key] -= amount;
      apply(reward);
    });
    for (const key of Object.keys(cost)) game.save.shown[key] = game.save.S[key];
    game.progression.metaHud();
    present(reward, x, y);
    return true;
  }
  /** Animation only: cancelling it or reloading cannot remove an earned reward. */
  function present(r, x, y, d0 = 0) {
    const ks = RW_ORDER.filter((k) => r[k]);
    if (!ks.length) return;
    const arrive = (k) => {
      if (k === "energy") {
        game.tray.hud();
      } else if (k === "gems") game.save.shown.gems = game.save.S.gems;
      else if (k === "coins") game.save.shown.coins = game.save.S.coins;
      else if (k === "stars") game.save.shown.stars = game.save.S.stars;
      else game.inventory.renderBag();
      game.progression.metaHud();
    };
    setTimeout(() => {
      const box = document.createElement("div");
      box.className = "rwpop";
      document.body.appendChild(box);
      ks.forEach((k) => {
        const c = document.createElement("span");
        c.className = "rwc";
        c.innerHTML =
          k === "pack"
            ? game.art.artIcon("plant_" + r.pack, "full") + "<b>×1</b>"
            : game.shopData.icoOf[k]() +
              `<b>${k === "hoe" || k === "tractor" || k === "seeds" ? "×" : "+"}${r[k]}</b>`;
        box.appendChild(c);
      });
      const bw = box.offsetWidth,
        bh = box.offsetHeight,
        cx = Math.max(bw / 2 + 8, Math.min(innerWidth - bw / 2 - 8, x)),
        cy = Math.max(bh + 70, Math.min(innerHeight - 30, y));
      box.style.left = cx - bw / 2 + "px";
      box.style.top = cy - bh - 6 + "px";
      [...box.children].forEach((c, m) => {
        c.animate(
          [
            {
              transform: "translateY(26px) scale(.3)",
              opacity: 0,
            },
            {
              transform: "translateY(-6px) scale(1.15)",
              opacity: 1,
              offset: 0.7,
            },
            {
              transform: "none",
              opacity: 1,
            },
          ],
          {
            duration: 340,
            delay: m * 90,
            easing: "ease-out",
            fill: "backwards",
          },
        );
        setTimeout(() => game.audio.sfx(784 + m * 160, 0.08, 0.12, "triangle", 1.15), m * 90);
      });
      setTimeout(
        () => {
          [...box.children].forEach((c, m) => {
            const k = ks[m],
              rr = c.getBoundingClientRect(),
              sx = rr.left + rr.width / 2,
              sy = rr.top + rr.height * 0.4;
            c.style.visibility = "hidden";
            const n =
              k === "coins" || k === "energy"
                ? 3
                : k === "gems" || k === "stars"
                  ? Math.min(4, r[k])
                  : 1;
            for (let j = 0; j < n; j++)
              game.progression.flyIcon(
                k === "pack" ? game.art.artIcon("icon_seed") : game.shopData.icoOf[k](),
                sx,
                sy,
                rwTarget(k),
                m * 110 + j * 80,
                j === n - 1 ? () => arrive(k) : null,
                k === "hoe" || k === "tractor" ? 44 : 32,
              );
          });
          setTimeout(() => box.remove(), 100);
        },
        700 + ks.length * 90,
      );
    }, d0);
  }
}
