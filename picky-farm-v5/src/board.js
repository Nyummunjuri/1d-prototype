/** สถานะแปลง เส้นทางน้ำและพิกัดกระดาน
 * Extracted from baseline/index.html:1019-1057.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  // One editing policy is shared by pointer input, restart and developer navigation.
  // Growing is a locked phase just like water flow and harvest.
  game.board.canEdit = () => !won && (state === "edit" || state === "fail");
  Object.defineProperties(game.board, {
    $: { enumerable: true, get: () => $ },
    cv: { enumerable: true, get: () => cv },
    ctx: {
      enumerable: true,
      get: () => ctx,
      set: (value) => {
        ctx = value;
      },
    },
    growRank: {
      enumerable: true,
      get: () => growRank,
      set: (value) => {
        growRank = value;
      },
    },
    failN: {
      enumerable: true,
      get: () => failN,
      set: (value) => {
        failN = value;
      },
    },
    cheerT: {
      enumerable: true,
      get: () => cheerT,
      set: (value) => {
        cheerT = value;
      },
    },
    glints: {
      enumerable: true,
      get: () => glints,
      set: (value) => {
        glints = value;
      },
    },
    joints: {
      enumerable: true,
      get: () => joints,
      set: (value) => {
        joints = value;
      },
    },
    lvIdx: {
      enumerable: true,
      get: () => lvIdx,
      set: (value) => {
        lvIdx = value;
      },
    },
    L: {
      enumerable: true,
      get: () => L,
      set: (value) => {
        L = value;
      },
    },
    G: {
      enumerable: true,
      get: () => G,
      set: (value) => {
        G = value;
      },
    },
    plants: {
      enumerable: true,
      get: () => plants,
      set: (value) => {
        plants = value;
      },
    },
    occ: {
      enumerable: true,
      get: () => occ,
      set: (value) => {
        occ = value;
      },
    },
    seedLeft: {
      enumerable: true,
      get: () => seedLeft,
      set: (value) => {
        seedLeft = value;
      },
    },
    turns: {
      enumerable: true,
      get: () => turns,
      set: (value) => {
        turns = value;
      },
    },
    state: {
      enumerable: true,
      get: () => state,
      set: (value) => {
        state = value;
      },
    },
    wetD: {
      enumerable: true,
      get: () => wetD,
      set: (value) => {
        wetD = value;
      },
    },
    flowT0: {
      enumerable: true,
      get: () => flowT0,
      set: (value) => {
        flowT0 = value;
      },
    },
    result: {
      enumerable: true,
      get: () => result,
      set: (value) => {
        result = value;
      },
    },
    pid: {
      enumerable: true,
      get: () => pid,
      set: (value) => {
        pid = value;
      },
    },
    parts: {
      enumerable: true,
      get: () => parts,
      set: (value) => {
        parts = value;
      },
    },
    rotT: {
      enumerable: true,
      get: () => rotT,
      set: (value) => {
        rotT = value;
      },
    },
    rockT: {
      enumerable: true,
      get: () => rockT,
      set: (value) => {
        rockT = value;
      },
    },
    plantT: {
      enumerable: true,
      get: () => plantT,
      set: (value) => {
        plantT = value;
      },
    },
    energy: {
      enumerable: true,
      // Compatibility alias; the profile is now the single source of energy.
      get: () => game.save.S?.energy ?? 100,
      set: (value) => {
        game.save.S.energy = value;
      },
    },
    harvestT0: {
      enumerable: true,
      get: () => harvestT0,
      set: (value) => {
        harvestT0 = value;
      },
    },
    dead: {
      enumerable: true,
      get: () => dead,
      set: (value) => {
        dead = value;
      },
    },
    won: {
      enumerable: true,
      get: () => won,
      set: (value) => {
        won = value;
      },
    },
    load: { enumerable: true, get: () => load },
    isPond: { enumerable: true, get: () => isPond },
    isTile: { enumerable: true, get: () => isTile },
    soilOf: { enumerable: true, get: () => soilOf },
    nb: { enumerable: true, get: () => nb },
    nb4: { enumerable: true, get: () => nb4 },
    link: { enumerable: true, get: () => link },
    wetMap: { enumerable: true, get: () => wetMap },
    anchoredCells: { enumerable: true, get: () => anchoredCells },
    anchored: { enumerable: true, get: () => anchored },
    plantOK: { enumerable: true, get: () => plantOK },
    happyCell: { enumerable: true, get: () => happyCell },
    buddyOK: { enumerable: true, get: () => buddyOK },
    canPlant: { enumerable: true, get: () => canPlant },
    allPlaced: { enumerable: true, get: () => allPlaced },
    lay: {
      enumerable: true,
      get: () => lay,
      set: (value) => {
        lay = value;
      },
    },
    layout: { enumerable: true, get: () => layout },
    cellAt: { enumerable: true, get: () => cellAt },
    ctr: { enumerable: true, get: () => ctr },
  });
  // ---- state ----
  const $ = (id) => document.getElementById(id),
    cv = $("cv");
  let ctx = cv.getContext("2d");
  let growRank = new Map(),
    failN = 0,
    cheerT = 0,
    glints = [],
    joints = [],
    lvIdx = 0,
    L,
    G,
    plants,
    occ,
    seedLeft,
    turns,
    state,
    wetD,
    flowT0,
    result,
    pid = 0,
    parts = [],
    rotT = {},
    rockT = {},
    plantT = {},
    harvestT0 = 0,
    dead = new Set(),
    won = false;
  function load(i, lvObj) {
    if (typeof game.chests.settleChest === "function") game.chests.settleChest();
    if (typeof game.seeds.refundSeeds === "function") game.seeds.refundSeeds();
    game.input.infoAsk = false;
    lvIdx = i;
    L = lvObj || game.levels.LEVELS[i];
    L = {
      ...L,
      seeds: {
        ...L.seeds,
      },
      base: Object.keys(L.seeds),
    };
    const n = L.r * L.c;
    G = {
      r: L.r,
      c: L.c,
      n,
      soil: L.soil.split(""),
      holes: L.holes.slice(),
      rock: new Array(n).fill(0),
      fence: L.fence.map(([i, d]) => ({
        i,
        d,
      })),
    };
    L.rocks.forEach((k) => (G.rock[k] = 2));
    G.specks = [...Array(n)].map((_, k) => {
      let s = k * 9301 + i * 49297;
      const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
      return [...Array(5)].map(() => [0.15 + R() * 0.7, 0.15 + R() * 0.7, 0.012 + R() * 0.012]);
    });
    plants = [];
    joints = [];
    glints = [];
    game.harvest.confetti = [];
    cheerT = 0;
    occ = new Array(n).fill(null);
    seedLeft = {
      ...L.seeds,
    };
    turns = 0;
    state = "edit";
    wetD = null;
    result = null;
    dead = new Set();
    won = false;
    parts = [];
    $("lvl").textContent = `Plot ${i + 1}`;
    $("target").textContent = L.target;
    failN = 0;
    if ((i === 0 && !lvObj) || L.name === game.levels.LEVELS[0].name)
      (L.pre || [8]).forEach((c) => {
        if (seedLeft.carrot > 0 && !occ[c]) {
          const id = ++pid;
          occ[c] = {
            id,
            kind: "carrot",
          };
          plants.push({
            id,
            kind: "carrot",
            cells: [c],
          });
          seedLeft.carrot--;
        }
      });
    game.tray.renderTray();
    game.tray.hud();
  }
  const isPond = (i) => G.soil[i] === "P",
    isTile = (i) => i >= 0 && !isPond(i) && G.soil[i] !== "." && !G.rock[i];
  const soilOf = (i) => (G.soil[i] === "r" ? "l" : G.soil[i]);
  function nb(i) {
    const x = i % G.c,
      y = (i / G.c) | 0,
      o = [];
    for (const [dx, dy, b] of game.rules.DIRS) {
      const X = x + dx,
        Y = y + dy;
      if (X >= 0 && Y >= 0 && X < G.c && Y < G.r) o.push([Y * G.c + X, b]);
    }
    return o;
  }
  const nb4 = (i) => nb(i).map((a) => a[0]);
  const link = (i, j, b) =>
    (isPond(i) || (isTile(i) && G.holes[i] & b)) &&
    (isPond(j) || (isTile(j) && G.holes[j] & game.rules.OPP[b])) &&
    !(isPond(i) && isPond(j));
  function wetMap() {
    const d = new Array(G.n).fill(Infinity),
      q = [];
    for (let i = 0; i < G.n; i++)
      if (isPond(i))
        for (const [j, b] of nb(i))
          if (isTile(j) && G.holes[j] & game.rules.OPP[b] && d[j] > 1) {
            d[j] = 1;
            q.push(j);
          }
    while (q.length) {
      const i = q.shift();
      for (const [j, b] of nb(i))
        if (isTile(j) && d[j] === Infinity && link(i, j, b)) {
          d[j] = d[i] + 1;
          q.push(j);
        }
    }
    return d;
  }
  const anchoredCells = (cells) =>
      cells.some((i) => nb4(i).some((j) => G.rock[j] > 0) || G.fence.some((f) => f.i === i)),
    anchored = (p) => anchoredCells(p.cells);
  function plantOK(p, d) {
    const r = game.rules.PL[p.kind].rule;
    if (r === "dry") return p.cells.every((i) => !isFinite(d[i]));
    if (r === "anchor") return p.cells.every((i) => isFinite(d[i])) && anchored(p);
    return p.cells.every((i) => isFinite(d[i]));
  }
  const happyCell = (i) => {
    const o = occ[i];
    if (!o) return false;
    const bk = Object.keys(game.rules.PL).find((k) => game.rules.PL[k].buddy);
    if (!bk) return false;
    const pk = game.rules.PL[bk].buddy;
    return o.kind === bk
      ? nb4(i).some((j) => occ[j] && occ[j].kind === pk)
      : o.kind === pk && nb4(i).some((j) => occ[j] && occ[j].kind === bk);
  };
  const buddyOK = (p) =>
    p.cells.some((i) => nb4(i).some((j) => occ[j] && occ[j].kind === game.rules.PL[p.kind].buddy));
  const canPlant = (i, k) =>
    isTile(i) &&
    !occ[i] &&
    (game.rules.PL[k].soil === "any" || soilOf(i) === game.rules.PL[k].soil);
  const allPlaced = () => Object.values(seedLeft).every((v) => !v);

  // ---- layout ----
  let lay = {};
  function layout() {
    const d = Math.min(2, devicePixelRatio || 1),
      r = cv.getBoundingClientRect();
    cv.width = Math.round(r.width * d);
    cv.height = Math.round(r.height * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const pad = 18,
      ts = Math.floor(Math.min((r.width - pad * 2) / G.c, (r.height - pad * 2) / G.r, 92));
    lay = {
      w: r.width,
      h: r.height,
      ts,
      ox: (r.width - ts * G.c) / 2,
      oy: (r.height - ts * G.r) / 2,
      rect: r,
    };
  }
  const cellAt = (cx, cy) => {
    const r = cv.getBoundingClientRect(),
      x = cx - r.left - lay.ox,
      y = cy - r.top - lay.oy;
    if (x < 0 || y < 0) return -1;
    const c = (x / lay.ts) | 0,
      rr = (y / lay.ts) | 0;
    return c < G.c && rr < G.r ? rr * G.c + c : -1;
  };
  const ctr = (i) => [
    lay.ox + ((i % G.c) + 0.5) * lay.ts,
    lay.oy + (((i / G.c) | 0) + 0.5) * lay.ts,
  ];

  // ---- sound ----
  // ---- background music: a looping track from assets (only if the manifest lists one); starts on the first tap, pauses when the tab is hidden ----
  // test builds: show any script error on screen so it can be screenshotted from a phone
}
