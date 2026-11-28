/** เซฟถาวรและสถานะหน้าจอ
 * Extracted from baseline/index.html:1341-1346.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.save, {
    newS: { enumerable: true, get: () => newS },
    S: {
      enumerable: true,
      get: () => S,
      set: (value) => {
        S = value;
      },
    },
    saveS: { enumerable: true, get: () => saveS },
    commit: { enumerable: true, get: () => commit },
    previousLastSeen: { enumerable: true, get: () => previousLastSeen },
    finishOfflineSettlement: { enumerable: true, get: () => finishOfflineSettlement },
    SCREEN: {
      enumerable: true,
      get: () => SCREEN,
      set: (value) => {
        SCREEN = value;
      },
    },
    shown: {
      enumerable: true,
      get: () => shown,
      set: (value) => {
        shown = value;
      },
    },
    chest: {
      enumerable: true,
      get: () => chest,
      set: (value) => {
        chest = value;
      },
    },
    chestWait: {
      enumerable: true,
      get: () => chestWait,
      set: (value) => {
        chestWait = value;
      },
    },
    happyT: {
      enumerable: true,
      get: () => happyT,
      set: (value) => {
        happyT = value;
      },
    },
    curPlot: {
      enumerable: true,
      get: () => curPlot,
      set: (value) => {
        curPlot = value;
      },
    },
    repTeach: {
      enumerable: true,
      get: () => repTeach,
      set: (value) => {
        repTeach = value;
      },
    },
    swapPending: {
      enumerable: true,
      get: () => swapPending,
      set: (value) => {
        swapPending = value;
      },
    },
  });
  const newS = () => ({
    v: 4,
    step: 0,
    extra: 0,
    stock: {},
    seeds: {},
    coins: 0,
    stars: 0,
    gems: 0,
    xp: 0,
    lvl: 1,
    energy: game.config.ENERGY_START,
    eT: Date.now(),
    stalls: {},
    stallLv: {},
    exp: 0,
    items: {
      hoe: 0,
      tractor: 0,
    },
    chests: {},
    chestN: 0,
    req: null,
    reqN: 0,
    lastSeen: Date.now(),
    pendingAway: null,
    pendingRepair: null,
    pendingStallPick: null,
    pendingItems: [],
    pendingLevel: null,
    wheelT: 0,
    disp: [],
    seen: [],
    q: null,
    pass: {
      pts: 0,
      f: {},
      p: {},
      prem: false,
      end: 0,
    },
  });
  let S;
  try {
    S = Object.assign(newS(), JSON.parse(localStorage.getItem("pf4") || "null") || {});
  } catch (e) {
    S = newS();
  }
  if (S.v !== 4) S = newS();
  // Additive fields keep existing pf4 saves readable; do not reset progression.
  if (!Array.isArray(S.pendingItems)) S.pendingItems = [];
  game.board.energy = S.energy;
  const previousLastSeen = S.lastSeen;
  let offlineSettled = false;
  let commitDepth = 0;
  function finishOfflineSettlement() {
    offlineSettled = true;
  }
  const saveS = () => {
    S.energy = game.board.energy;
    // Startup helpers must not erase the interval we still need to settle.
    if (offlineSettled) S.lastSeen = Date.now();
    if (commitDepth) return;
    try {
      localStorage.setItem("pf4", JSON.stringify(S));
    } catch (e) {}
  };
  /** Batch a synchronous profile change into one localStorage snapshot.
   * Nested bag/quest saves join the outer commit. Animation callbacks never belong here.
   * This is a local save boundary, not a server-side payment transaction.
   */
  function commit(change) {
    const outer = commitDepth === 0;
    const before = outer ? structuredClone(S) : null;
    const beforeEnergy = game.board.energy;
    commitDepth++;
    try {
      const result = change();
      if (result && typeof result.then === "function")
        throw new Error("Save commits must be synchronous");
      commitDepth--;
      if (outer) saveS();
      return result;
    } catch (error) {
      commitDepth--;
      if (outer) {
        S = before;
        game.board.energy = beforeEnergy;
        Object.assign(shown, { coins: S.coins, gems: S.gems, stars: S.stars });
        if (game.inventory.fullQ) game.inventory.fullQ = S.pendingItems;
      }
      throw error;
    }
  }
  let SCREEN = "mk",
    shown = {
      stars: S.stars,
      gems: S.gems,
      coins: S.coins,
    },
    chest = null,
    chestWait = [],
    happyT = 0,
    curPlot = null,
    repTeach = false,
    swapPending = {};
}
