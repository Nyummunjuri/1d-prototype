/** เลือกแปลงถัดไป
 * Extracted from baseline/index.html:1358-1362.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.routing, {
    nextPlot: { enumerable: true, get: () => nextPlot },
    repAfford: { enumerable: true, get: () => repAfford },
  });
  // ---- progression ----
  function nextPlot() {
    const st = game.config.SEQ[game.save.S.step];
    if (st != null)
      return {
        i: st,
        lv: game.levels.LEVELS[st],
        label: "Plot " + (st + 1),
      };
    const pool = Object.values(game.levels.EXTRA).flat();
    return {
      i: -1,
      lv: pool[game.save.S.extra % pool.length],
      label: "Bonus plot",
      extra: true,
    };
  }
  const repAfford = () =>
    game.save.S.exp < game.config.EXPANSIONS.length &&
    game.save.S.stars >= game.config.EXPANSIONS[game.save.S.exp].cost;

  // ---- stock & market economics ----
}
