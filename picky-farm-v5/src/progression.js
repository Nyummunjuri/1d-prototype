/** HUD การปลดล็อก XP และเลเวลอัพ
 * Extracted from baseline/index.html:1410-1458.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.progression, {
    metaHud: { enumerable: true, get: () => metaHud },
    metaHudRest: { enumerable: true, get: () => metaHudRest },
    UNL: { enumerable: true, get: () => UNL },
    unl: { enumerable: true, get: () => unl },
    FEAT_AT: { enumerable: true, get: () => FEAT_AT },
    FEAT_ICON: { enumerable: true, get: () => FEAT_ICON },
    applyUnlocks: { enumerable: true, get: () => applyUnlocks },
    bump: { enumerable: true, get: () => bump },
    flyIcon: { enumerable: true, get: () => flyIcon },
    giveStars: { enumerable: true, get: () => giveStars },
    giveGems: { enumerable: true, get: () => giveGems },
    giveEnergy: { enumerable: true, get: () => giveEnergy },
    addXP: { enumerable: true, get: () => addXP },
    lvPending: {
      enumerable: true,
      get: () => lvPending,
      set: (value) => {
        lvPending = value;
      },
    },
    lvReady: {
      enumerable: true,
      get: () => lvReady,
      set: (value) => {
        lvReady = value;
      },
    },
    lvWait: {
      enumerable: true,
      get: () => lvWait,
      set: (value) => {
        lvWait = value;
      },
    },
    lvT: {
      enumerable: true,
      get: () => lvT,
      set: (value) => {
        lvT = value;
      },
    },
    lvRelease: { enumerable: true, get: () => lvRelease },
    whenLevelDone: { enumerable: true, get: () => whenLevelDone },
    showLevelUp: { enumerable: true, get: () => showLevelUp },
    lvConfetti: { enumerable: true, get: () => lvConfetti },
    collectLevel: { enumerable: true, get: () => collectLevel },
    restoreLevelUp: { enumerable: true, get: () => restoreLevelUp },
  });
  // ---- HUD ----
  function metaHud() {
    if (lvPending) return metaHudRest();
    game.board.$("lvNum").textContent = game.save.S.lvl;
    game.board.$("lvArc").style.strokeDashoffset =
      113.1 * (1 - Math.min(1, game.save.S.xp / game.config.xpNeed(game.save.S.lvl)));
    metaHudRest();
  }
  function metaHudRest() {
    game.board.$("hudShop").hidden = game.save.SCREEN !== "plot";
    applyUnlocks();
    game.board.$("gems").textContent = game.save.shown.gems;
    game.board.$("coins").textContent = game.save.shown.coins;
    game.board.$("starsN").textContent = game.save.shown.stars;
    game.board.$("energy").textContent = game.board.energy;
    game.board.$("homeDot").hidden =
      !unl("market") || !(game.routing.repAfford() || game.economy.canClaim());
    const pd = game.board.$("passBtn").querySelector(".dot");
    if (pd) pd.hidden = !game.pass.passClaimable();
    game.board.$("mkPct").innerHTML =
      `${game.art.artIcon("icon_star")}<b>${game.save.shown.stars}</b><span class="mpb"><i style="width:${(game.save.S.exp / game.config.EXPANSIONS.length) * 100}%"></i></span>`;
  }

  // ================= systems unlock one at a time =================
  // the market is home from the first second · Lv3: bag (+1 free hoe) · Lv4: shop, gems, quests & pass · Lv5: seeds and seed swapping
  const UNL = {
    market: () => true,
    shop: () => game.save.S.lvl >= 3,
    seeds: () => game.save.S.lvl >= 3,
    bag: () => game.save.S.lvl >= 3,
    pass: () => game.save.S.lvl >= 4,
  };
  const unl = (f) => {
    try {
      return UNL[f]();
    } catch (e) {
      return true;
    }
  };
  const FEAT_AT = {
      3: "shop",
      4: "pass",
    },
    FEAT_ICON = {
      bag: "icon_bag",
      shop: "icon_cart",
      seeds: "icon_seed",
      pass: "icon_ticket",
    };
  function applyUnlocks() {
    const m = unl("market"),
      sh = unl("shop"),
      bg = unl("bag");
    const set = (id, on) => {
      const e = game.board.$(id);
      if (!e) return;
      const was = !e.classList.contains("locked");
      e.classList.toggle("locked", !on);
      if (on && !was && applyUnlocks.ready) {
        e.animate(
          [
            {
              transform: "scale(0)",
            },
            {
              transform: "scale(1.25)",
              offset: 0.7,
            },
            {
              transform: "scale(1)",
            },
          ],
          {
            duration: 450,
            easing: "ease-out",
          },
        );
        game.harvest.sparkle(e);
      }
    };
    set("coinP", m);
    set("goHome", m);
    set("reqCard", m);
    set("stockBtn", m);
    set("gemP", sh);
    set("enPlus", sh);
    set("shopBtn", sh);
    set("passBtn", unl("pass"));
    set("hudShop", sh && game.save.SCREEN === "plot");
    set("bagBtn", bg);
    applyUnlocks.ready = true;
    if (bg && !game.save.S.freeHoe) {
      game.save.S.freeHoe = 1;
      game.inventory.bagAdd("hoe", 1);
      game.inventory.renderBag();
    }
  }
  const bump = (el) =>
    el.animate(
      [
        {
          transform: "scale(1)",
        },
        {
          transform: "scale(1.2)",
        },
        {
          transform: "scale(1)",
        },
      ],
      {
        duration: 240,
        easing: "ease-out",
      },
    );
  function flyIcon(html, x0, y0, el, delay, onArrive, size = 30) {
    setTimeout(() => {
      const f = document.createElement("div");
      f.className = "flyico";
      f.innerHTML = html;
      f.style.width = f.style.height = size + "px";
      document.body.appendChild(f);
      const r = el.getBoundingClientRect(),
        x1 = r.left + r.width / 2,
        y1 = r.top + r.height / 2,
        mx = (x0 + x1) / 2 + (Math.random() - 0.5) * 70,
        my = Math.min(y0, y1) - 70;
      f.animate(
        [
          {
            transform: `translate(${x0 - size / 2}px,${y0 - size / 2}px) scale(.5)`,
          },
          {
            transform: `translate(${mx - size / 2}px,${my - size / 2}px) scale(1.25)`,
            offset: 0.5,
          },
          {
            transform: `translate(${x1 - size / 2}px,${y1 - size / 2}px) scale(.75)`,
          },
        ],
        {
          duration: 640,
          easing: "cubic-bezier(.4,0,.6,1)",
        },
      ).onfinish = () => {
        f.remove();
        bump(el);
        game.audio.sfx(1100 + Math.random() * 250, 0.06, 0.06, "triangle", 1.3);
        onArrive && onArrive();
      };
    }, delay);
  }
  function giveStars(n, x, y, delay = 0) {
    game.save.S.stars += n;
    game.save.saveS();
    const to = game.save.SCREEN === "plot" ? game.board.$("starP") : game.board.$("mkPct");
    for (let k = 0; k < n; k++)
      flyIcon(game.art.artIcon("icon_star"), x, y, to, delay + k * 110, () => {
        game.save.shown.stars++;
        metaHud();
      });
  }
  function giveGems(n, x, y, delay = 0) {
    game.save.S.gems += n;
    game.save.saveS();
    const k = Math.min(n, 5);
    for (let m = 0; m < k; m++)
      flyIcon(game.art.artIcon("icon_gem"), x, y, game.board.$("gemP"), delay + m * 100, () => {
        game.save.shown.gems =
          m === k - 1
            ? game.save.S.gems
            : Math.min(game.save.S.gems, game.save.shown.gems + Math.floor(n / k));
        metaHud();
      });
  }
  function giveEnergy(n, x, y, delay = 0) {
    game.board.energy = Math.min(game.config.ENERGY_MAX + 50, game.board.energy + n);
    game.save.saveS();
    for (let m = 0; m < 3; m++)
      flyIcon(
        game.art.artIcon("icon_energy", "normal"),
        x,
        y,
        game.board.$("enP"),
        delay + m * 100,
        m === 2
          ? () => {
              game.tray.hud();
            }
          : null,
      );
  }
  function addXP(n) {
    const from = game.save.S.lvl;
    game.save.S.xp += n;
    while (game.save.S.xp >= game.config.xpNeed(game.save.S.lvl)) {
      game.save.S.xp -= game.config.xpNeed(game.save.S.lvl);
      game.save.S.lvl++;
    }
    if (game.save.S.lvl > from) {
      game.save.S.pendingLevel = { from, to: game.save.S.lvl };
      game.save.saveS();
      lvPending = true;
      lvT = performance.now();
      game.board.$("lvArc").style.strokeDashoffset = 0;
      setTimeout(() => showLevelUp(from, game.save.S.lvl), 450);
    } else {
      game.save.saveS();
      metaHud();
    }
  }
  function restoreLevelUp() {
    const pending = game.save.S.pendingLevel;
    if (!pending) return;
    lvPending = true;
    lvT = performance.now();
    showLevelUp(pending.from, pending.to);
  }
  // ---- level up: dim the screen, big ring flips to the new level, reward cards pop, tap to collect, then play on ----
  var lvPending = false;
  let lvReady = false,
    lvWait = [],
    lvT = 0;
  // safety net: a level-up that never reached the screen must not hold the game (the next plot waits for it)
  function lvRelease() {
    game.board.$("lvUp").hidden = true;
    lvPending = false;
    lvReady = false;
    metaHud();
    const w = lvWait;
    lvWait = [];
    w.forEach((f) => f());
  }
  setInterval(() => {
    if (lvPending && game.board.$("lvUp").hidden && performance.now() - lvT > 3000) lvRelease();
  }, 1000);
  const whenLevelDone = (f) => (lvPending ? lvWait.push(f) : f());
  function showLevelUp(from, to) {
    const o = game.board.$("lvUp"),
      cards = game.board.$("lvCards");
    game.board.$("lvTap").classList.remove("on");
    game.board.$("lvBig").textContent = from;
    o.hidden = false;
    lvReady = false;
    cards.innerHTML = "";
    o.animate(
      [
        {
          opacity: 0,
        },
        {
          opacity: 1,
        },
      ],
      {
        duration: 250,
      },
    );
    game.board.$("lvRingBig").animate(
      [
        {
          transform: "scale(.2) rotate(-90deg)",
        },
        {
          transform: "scale(1.15) rotate(8deg)",
          offset: 0.7,
        },
        {
          transform: "scale(1)",
        },
      ],
      {
        duration: 520,
        easing: "ease-out",
      },
    );
    setTimeout(() => {
      const b = game.board.$("lvBig");
      b.animate(
        [
          {
            transform: "rotateX(0)",
          },
          {
            transform: "rotateX(90deg)",
          },
        ],
        {
          duration: 160,
        },
      ).onfinish = () => {
        b.textContent = to;
        b.animate(
          [
            {
              transform: "rotateX(-90deg)",
            },
            {
              transform: "rotateX(0)",
            },
          ],
          {
            duration: 200,
            easing: "ease-out",
          },
        );
      };
      [523, 659, 784, 1047].forEach((f, k) =>
        setTimeout(() => game.audio.sfx(f, 0.12, 0.2, "triangle", 1.05), k * 80),
      );
      game.audio.noise(0.25, 0.2, 3000, 0.7);
      navigator.vibrate?.([15, 40, 15]);
      lvConfetti();
    }, 600);
    const R = [
      ["energy", game.art.artIcon("icon_energy", "normal"), "+" + game.config.LV_ENERGY],
      ["gems", game.art.artIcon("icon_gem"), "+5"],
      ["hoe", game.art.artIcon("item_hoe"), "+1"],
    ];
    const nv = game.config.vegAt(to);
    if (nv) R.push(["veg", game.art.artIcon("plant_" + nv, "full"), "NEW"]);
    const nf = FEAT_AT[to];
    if (nf) R.push(["veg", game.art.artIcon(FEAT_ICON[nf]), "NEW"]);
    R.forEach(([k, ic, t], m) =>
      setTimeout(
        () => {
          const c = document.createElement("div");
          c.className = "lvcard";
          c.dataset.k = k;
          c.innerHTML = ic + `<b>${t}</b>`;
          cards.appendChild(c);
          c.animate(
            [
              {
                transform: "translateY(40px) scale(.3)",
                opacity: 0,
              },
              {
                transform: "translateY(-8px) scale(1.1)",
                opacity: 1,
                offset: 0.7,
              },
              {
                transform: "none",
                opacity: 1,
              },
            ],
            {
              duration: 380,
              easing: "ease-out",
            },
          );
          game.audio.sfx(700 + m * 180, 0.08, 0.12, "triangle", 1.2);
        },
        1000 + m * 220,
      ),
    );
    setTimeout(
      () => {
        lvReady = true;
        game.input.lastInput = performance.now();
        game.board.$("lvTap").classList.add("on");
      },
      1000 + R.length * 220 + 300,
    );
  }
  function lvConfetti() {
    const o = game.board.$("lvUp"),
      r = o.getBoundingClientRect();
    for (let k = 0; k < 40; k++) {
      const d = document.createElement("i");
      d.className = "lvconf";
      d.style.background = game.harvest.CONF[k % game.harvest.CONF.length];
      o.appendChild(d);
      const x0 = r.width / 2,
        y0 = r.height * 0.36,
        a = Math.random() * Math.PI * 2,
        v = 120 + Math.random() * 180;
      d.animate(
        [
          {
            transform: `translate(${x0}px,${y0}px) rotate(0)`,
          },
          {
            transform: `translate(${x0 + Math.cos(a) * v}px,${y0 + Math.sin(a) * v - 60}px) rotate(${360 * Math.random()}deg)`,
            offset: 0.5,
          },
          {
            transform: `translate(${x0 + Math.cos(a) * v * 1.3}px,${y0 + Math.sin(a) * v + 220}px) rotate(${720 * Math.random()}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: 1600 + Math.random() * 600,
          easing: "cubic-bezier(.2,.7,.4,1)",
        },
      ).onfinish = () => d.remove();
    }
  }
  function collectLevel() {
    if (!lvReady) return;
    lvReady = false;
    // Commit all three rewards together, before any card flies into the HUD.
    game.save.commit(() => {
      game.save.S.pendingLevel = null;
      game.rewards.apply({ energy: game.config.LV_ENERGY, gems: 5, hoe: 1 });
    });
    const o = game.board.$("lvUp");
    game.board.$("lvTap").classList.remove("on");
    try {
      [...game.board.$("lvCards").children].forEach((c, m) => {
        const r = c.getBoundingClientRect(),
          x = r.left + r.width / 2,
          y = r.top + r.height / 2,
          k = c.dataset.k;
        c.style.visibility = "hidden";
        if (k === "energy")
          flyIcon(
            game.art.artIcon("icon_energy", "normal"),
            x,
            y,
            game.board.$("enP"),
            m * 120,
            () => {
              game.tray.hud();
            },
            40,
          );
        if (k === "gems") {
          flyIcon(
            game.art.artIcon("icon_gem"),
            x,
            y,
            game.board.$("gemP"),
            m * 120,
            () => {
              game.save.shown.gems = game.save.S.gems;
              metaHud();
            },
            40,
          );
        }
        if (k === "veg") {
          c.style.visibility = "";
          c.animate(
            [
              {
                transform: "scale(1)",
              },
              {
                transform: "scale(1.25)",
                offset: 0.4,
              },
              {
                transform: "scale(0)",
                opacity: 0,
              },
            ],
            {
              duration: 600,
              delay: m * 120,
              fill: "forwards",
            },
          );
        }
        if (k === "hoe") {
          flyIcon(
            game.art.artIcon("item_hoe"),
            x,
            y,
            game.save.SCREEN === "plot" ? game.board.$("bagBtn") : game.board.$("lvRing"),
            m * 120,
            game.inventory.renderBag,
            48,
          );
        }
      });
    } catch (e) {
      setTimeout(() => {
        throw e;
      });
    }
    game.input.sTap();
    setTimeout(() => {
      o.animate(
        [
          {
            opacity: 1,
          },
          {
            opacity: 0,
          },
        ],
        {
          duration: 250,
        },
      ).onfinish = () => {
        lvRelease();
        bump(game.board.$("lvRing"));
      };
    }, 700);
  }
  game.board.$("lvUp").addEventListener("pointerdown", collectLevel);

  // ---- finishing a plot: stars over the board, produce goes to the market stock, seeds may drop, next plot slides in ----
}
