/** ถาดเมล็ด HUD ของแปลงและ toast
 * Extracted from baseline/index.html:1091-1109.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.tray, {
    ICON: { enumerable: true, get: () => ICON },
    drawPack: { enumerable: true, get: () => drawPack },
    drawIcon: { enumerable: true, get: () => drawIcon },
    pclass: { enumerable: true, get: () => pclass },
    partnersOf: { enumerable: true, get: () => partnersOf },
    packFace: { enumerable: true, get: () => packFace },
    packCol: { enumerable: true, get: () => packCol },
    trayKinds: { enumerable: true, get: () => trayKinds },
    renderTray: { enumerable: true, get: () => renderTray },
    hud: { enumerable: true, get: () => hud },
    toast: { enumerable: true, get: () => toast },
  });
  // ---- tray ----
  const ICON = new Proxy(
    {},
    {
      get: (_, k) => game.art.artIcon("icon_" + k.replace("buddyFlower", "buddy_flower")),
    },
  );
  function drawPack(c, kind, css) {
    const d = devicePixelRatio || 1;
    c.width = css * d;
    c.height = css * d;
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    X.clearRect(0, 0, css, css);
    game.art.drawArt(X, "icon_veg", css / 2, css / 2, {
      frame: kind,
      scale: css / 84,
    });
  }
  function drawIcon(c, kind, css) {
    const d = devicePixelRatio || 1;
    c.width = css * d;
    c.height = css * d;
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    X.clearRect(0, 0, css, css);
    game.art.drawArt(X, "plant_" + kind, css / 2, css * 0.6, {
      frame: "sprout",
      scale: (css * 2.5) / 140,
    });
  }
  // seed packets: plants with the same soil, size and rule can stand in for each other (seed swap)
  const pclass = (k) => {
    const p = game.rules.PL[k];
    return p.soil + p.size + p.rule + (p.buddy ? "b" : "");
  };
  const partnersOf = (b) =>
    Object.keys(game.rules.PL).filter((k) => k !== b && pclass(k) === pclass(b));
  function packFace(c, k, css = 84) {
    const d = devicePixelRatio || 1,
      h = (css * 104) / 84;
    c.width = css * d;
    c.height = h * d;
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    X.scale(css / 84, css / 84);
    game.art.drawArt(X, "item_seedpack", 42, 52, {
      frame: game.rules.PL[k].soil,
    });
    X.save();
    X.beginPath();
    X.roundRect(8, 20, 68, 58, 10);
    X.clip();
    game.art.drawArt(X, "plant_" + k, 42, 54, {
      frame: "full",
      scale: 0.78,
    });
    X.restore();
  }
  const packCol = (k) =>
    game.rules.PL[k].soil === "any" ? "#bdb6a6" : game.rules.SOIL[game.rules.PL[k].soil].top;
  function trayKinds() {
    return (game.board.L.base || Object.keys(game.board.L.seeds)).map((k) => [k, k]);
  }
  function renderTray() {
    const ks = trayKinds(),
      t = game.board.$("tray"),
      all = ks.map((a) => a[0]);
    t.style.gridTemplateColumns = `repeat(${ks.length},minmax(0,84px))`;
    t.innerHTML = ks
      .map(([k, b]) => {
        const p = game.rules.PL[k],
          soil = p.soil === "any" ? "#a9adb1" : game.rules.SOIL[p.soil].top,
          pk = packCol(k),
          sw = typeof game.seeds.swapAvail === "function" ? game.seeds.swapAvail(k) : "";
        return `<div class="cw" data-b="${b}" data-k="${k}">${sw ? `<button class="swap${sw === "off" ? " off" : ""}" data-b="${b}">${game.art.artIcon("icon_swap")}</button>` : ""}<button class="card pkt${game.board.seedLeft[k] ? "" : " done"}" data-k="${k}" style="--pk:${pk}"><div class="mound"><canvas></canvas></div>${p.rule === "water" ? "" : `<span class="rule">${ICON[p.rule]}</span>`}${p.buddy ? `<span class="badge">${ICON.buddy}</span>` : Object.keys(game.rules.PL).some((q) => game.rules.PL[q].buddy === k) && all.some((q) => game.rules.PL[q].buddy === k) ? `<span class="badge">${ICON.buddyFlower}</span>` : ""}<span class="n">×${game.board.seedLeft[k] || 0}</span></button></div>`;
      })
      .join("");
    t.querySelectorAll(".card").forEach((b) =>
      drawPack(b.querySelector("canvas"), b.dataset.k, 54),
    );
    hud();
  }
  function hud() {
    if (typeof game.progression.metaHud === "function") game.progression.metaHud();
    game.board.$("turns").textContent = game.board.turns;
    game.board.$("turnsP").style.color = game.board.turns > game.board.L.target ? "#b0503a" : "";
    game.board.$("energy").textContent = game.board.energy;
    const ready =
      game.board.allPlaced() &&
      game.board.state === "edit" &&
      game.board.energy >= game.energy.waterCost();
    if (typeof game.energy.syncWaterCost === "function") game.energy.syncWaterCost();
    game.board.$("water").disabled =
      game.board.state === "flow" ||
      game.board.state === "grow" ||
      game.board.state === "harvest" ||
      game.board.won;
    game.board
      .$("water")
      .classList.toggle("off", !game.board.allPlaced() && !game.board.$("water").disabled);
    game.board.$("water").classList.toggle("pulse", ready);
  }
  function toast(html) {
    const t = game.board.$("toast");
    t.innerHTML = html;
    t.classList.add("on");
    clearTimeout(toast.h);
    toast.h = setTimeout(() => t.classList.remove("on"), 1400);
  }

  // ---- edits ----
}
