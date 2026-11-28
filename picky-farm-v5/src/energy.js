/** ค่ารดน้ำและการฟื้นพลังงาน
 * Extracted from baseline/index.html:1347-1357.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.energy, {
    built: { enumerable: true, get: () => built },
    honeymoon: { enumerable: true, get: () => honeymoon },
    waterCost: { enumerable: true, get: () => waterCost },
    syncWaterCost: { enumerable: true, get: () => syncWaterCost },
    energyMax: { enumerable: true, get: () => energyMax },
    regen: { enumerable: true, get: () => regen },
  });
  const built = (id) => game.config.EXPANSIONS.findIndex((e) => e.id === id) < game.save.S.exp;
  const honeymoon = () => !built("stallB"),
    waterCost = () => (honeymoon() ? 0 : 10);
  // the Water button wears "Free" during the honeymoon; the first time it costs energy, the tag drops off and ⚡10 pops in
  function syncWaterCost() {
    const f = honeymoon(),
      c = game.board.$("wCost"),
      fr = game.board.$("wFree");
    if (!c) return;
    if (!f && !game.save.S.paidShown && game.save.SCREEN === "plot") {
      game.save.S.paidShown = 1;
      game.save.saveS();
      fr.hidden = false;
      c.hidden = true;
      fr.animate(
        [
          {
            transform: "none",
            opacity: 1,
          },
          {
            transform: "translateY(26px) rotate(18deg)",
            opacity: 0,
          },
        ],
        {
          duration: 520,
          delay: 500,
          easing: "ease-in",
          fill: "forwards",
        },
      ).onfinish = () => {
        fr.hidden = true;
        fr.getAnimations().forEach((a) => a.cancel());
        c.hidden = false;
        c.animate(
          [
            {
              transform: "scale(0)",
            },
            {
              transform: "scale(1.35)",
              offset: 0.6,
            },
            {
              transform: "none",
            },
          ],
          {
            duration: 420,
            easing: "ease-out",
          },
        );
        game.board.$("enP").animate(
          [
            {
              transform: "scale(1)",
            },
            {
              transform: "scale(1.18)",
            },
            {
              transform: "scale(1)",
            },
            {
              transform: "scale(1.12)",
            },
            {
              transform: "scale(1)",
            },
          ],
          {
            duration: 900,
          },
        );
        game.audio.sfx(880, 0.08, 0.12, "triangle", 1.2);
      };
      return;
    }
    if (fr.getAnimations().length) return;
    fr.hidden = !f;
    c.hidden = f;
  }
  const energyMax = () => game.config.ENERGY_MAX;
  function regen() {
    const now = Date.now();
    if (game.board.energy >= energyMax()) {
      game.save.S.eT = now;
      return;
    }
    const n = Math.floor((now - game.save.S.eT) / game.config.ENERGY_REGEN_MS);
    if (n > 0) {
      game.board.energy = Math.min(energyMax(), game.board.energy + n);
      game.save.S.eT += n * game.config.ENERGY_REGEN_MS;
      game.save.saveS();
      game.tray.hud();
    }
  }
  // first regen waits until every script part has loaded (it refreshes the HUD)
  setInterval(regen, 5000);
  setTimeout(regen, 0);

  // ---- progression ----
}
