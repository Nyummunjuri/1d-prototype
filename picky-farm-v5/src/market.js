/** ฉากตลาด ซ่อมร้าน อัพเกรด กล้องและรายได้ออฟไลน์
 * Extracted from baseline/index.html:1585-1717.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.market, {
    mcv: { enumerable: true, get: () => mcv },
    mx: { enumerable: true, get: () => mx },
    gl: {
      enumerable: true,
      get: () => gl,
      set: (value) => {
        gl = value;
      },
    },
    mkL: {
      enumerable: true,
      get: () => mkL,
      set: (value) => {
        mkL = value;
      },
    },
    customers: {
      enumerable: true,
      get: () => customers,
      set: (value) => {
        customers = value;
      },
    },
    mkPops: {
      enumerable: true,
      get: () => mkPops,
      set: (value) => {
        mkPops = value;
      },
    },
    mkParts: {
      enumerable: true,
      get: () => mkParts,
      set: (value) => {
        mkParts = value;
      },
    },
    WORLD: { enumerable: true, get: () => WORLD },
    camX: {
      enumerable: true,
      get: () => camX,
      set: (value) => {
        camX = value;
      },
    },
    camGo: {
      enumerable: true,
      get: () => camGo,
      set: (value) => {
        camGo = value;
      },
    },
    mkDrag: {
      enumerable: true,
      get: () => mkDrag,
      set: (value) => {
        mkDrag = value;
      },
    },
    camMax: { enumerable: true, get: () => camMax },
    mkLayout: { enumerable: true, get: () => mkLayout },
    gP: { enumerable: true, get: () => gP },
    mkLayer: { enumerable: true, get: () => mkLayer },
    isNext: { enumerable: true, get: () => isNext },
    stallCache: { enumerable: true, get: () => stallCache },
    stallBody: { enumerable: true, get: () => stallBody },
    MIX_SIGN: { enumerable: true, get: () => MIX_SIGN },
    drawSign: { enumerable: true, get: () => drawSign },
    drawStall: { enumerable: true, get: () => drawStall },
    spawnCustomer: { enumerable: true, get: () => spawnCustomer },
    stepCustomers: { enumerable: true, get: () => stepCustomers },
    drawCustomer: { enumerable: true, get: () => drawCustomer },
    lastMk: {
      enumerable: true,
      get: () => lastMk,
      set: (value) => {
        lastMk = value;
      },
    },
    mkFrame: { enumerable: true, get: () => mkFrame },
    burstAt: { enumerable: true, get: () => burstAt },
    placeMkUI: { enumerable: true, get: () => placeMkUI },
    posMkUI: { enumerable: true, get: () => posMkUI },
    placeGens: { enumerable: true, get: () => placeGens },
    placeStallUps: { enumerable: true, get: () => placeStallUps },
    openStallUp: { enumerable: true, get: () => openStallUp },
    pickExp: {
      enumerable: true,
      get: () => pickExp,
      set: (value) => {
        pickExp = value;
      },
    },
    pickChange: {
      enumerable: true,
      get: () => pickChange,
      set: (value) => {
        pickChange = value;
      },
    },
    openPick: { enumerable: true, get: () => openPick },
    doRepair: { enumerable: true, get: () => doRepair },
    finishRepair: { enumerable: true, get: () => finishRepair },
    resumeStallPick: { enumerable: true, get: () => resumeStallPick },
    settleOfflineIncome: { enumerable: true, get: () => settleOfflineIncome },
    collectAway: { enumerable: true, get: () => collectAway },
    drawPlotIcon: { enumerable: true, get: () => drawPlotIcon },
    drawGrandma: { enumerable: true, get: () => drawGrandma },
    gmaMood: { enumerable: true, get: () => gmaMood },
    renderStock: { enumerable: true, get: () => renderStock },
    awayCoins: {
      enumerable: true,
      get: () => awayCoins,
      set: (value) => {
        awayCoins = value;
      },
    },
    showAway: { enumerable: true, get: () => showAway },
    panTo: { enumerable: true, get: () => panTo },
    edgeArrows: { enumerable: true, get: () => edgeArrows },
  });
  // ================= market scene =================
  const mcv = game.board.$("mkCv"),
    mx = mcv.getContext("2d");
  let gl = {},
    mkL = null,
    customers = [],
    mkPops = [],
    mkParts = [];
  // the market is two screens wide; drag (or tap the side arrows) to look left and right
  const WORLD = 780;
  let camX = 0,
    camGo = null,
    mkDrag = null;
  // you can only scroll as far as there is something built (or the next build)
  const camMax = () => {
    const xs = [200];
    game.config.STALLS.forEach((st) => {
      if (game.energy.built(st.exp) || isNext(st.exp)) xs.push(st.x);
    });
    if (game.energy.built("well") || isNext("well")) xs.push(game.config.WELL_X);
    return Math.max(0, Math.min(WORLD, Math.max(...xs) + 80) - gl.w / gl.s);
  };
  function mkLayout() {
    const d = Math.min(2, devicePixelRatio || 1);
    mkL = null;
    const r = mcv.getBoundingClientRect();
    mcv.width = Math.round(r.width * d);
    mcv.height = Math.round(r.height * d);
    mx.setTransform(d, 0, 0, d, 0, 0);
    const s = Math.min(r.width / 390, r.height / 780);
    gl = {
      w: r.width,
      h: r.height,
      s,
      ox: 0,
      oy: r.height - 780 * s,
    };
    camX = Math.min(camX, camMax());
    placeMkUI();
  }
  const gP = (x, y) => [(x - camX) * gl.s, gl.oy + y * gl.s];
  function mkLayer() {
    const d = mcv.width / gl.w,
      W = WORLD * gl.s,
      c = document.createElement("canvas");
    c.width = Math.ceil(Math.max(W, gl.w) * d);
    c.height = mcv.height;
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    X.translate(0, gl.oy);
    X.scale(gl.s, gl.s);
    X.fillStyle = "#a9dcfb";
    X.fillRect(-2, -gl.oy / gl.s - 2, WORLD + 4, gl.oy / gl.s + 4);
    X.fillStyle = "#e8d9b8";
    X.fillRect(-2, 778, WORLD + 4, gl.h / gl.s);
    game.art.drawArt(X, "bg_market", 195, 390);
    game.art.drawArt(X, "bg_market", 585, 390);
    return c;
  }
  const isNext = (id) =>
    game.save.S.exp < game.config.EXPANSIONS.length &&
    game.config.EXPANSIONS[game.save.S.exp].id === id;
  // the stand and its shelf only change when stock does: cache each stall as one bitmap
  const stallCache = new Map();
  function stallBody(X, st, i, open, k, n, mixKs) {
    game.art.drawArt(X, "stall_stand", st.x, st.y, {
      frame: open ? st.c : "locked",
      alpha: open || st.exp === "gstall" ? 1 : 0.35,
    });
    if (k === "salad") {
      for (let m = 0; m < n; m++)
        game.art.drawArt(X, "item_salad", st.x - 30 + m * 30, st.y - 50, {
          scale: 0.9,
        });
      return;
    }
    for (let m = 0; m < n; m++) {
      const col = m % 4,
        row = (m / 4) | 0,
        q = mixKs ? mixKs[m % mixKs.length] : k;
      game.art.drawArt(X, "plant_" + q, st.x - 36 + col * 24, st.y - 52 - row * 14, {
        frame: "full",
        scale: 0.28,
      });
    }
  }
  // a stall's sign: its vegetable · three pretty veg for the mixed stall · a salad bowl with grandma's face for her second branch
  const MIX_SIGN = ["lettuce", "tomato", "carrot"];
  function drawSign(X, st, i, now) {
    const sk = st.type === "one" ? game.save.S.stalls[st.exp] : st.type;
    if (!sk) return;
    const sy = st.y - 112 + Math.sin(now / 700 + i) * 1.5;
    game.art.drawArt(X, "deco_stall_sign", st.x, sy);
    if (st.type === "mix")
      MIX_SIGN.forEach((q, j) =>
        game.art.drawArt(X, "plant_" + q, st.x - 13 + j * 13, sy - 16 + (j === 1 ? -3 : 0), {
          frame: "full",
          scale: 0.22,
        }),
      );
    else if (st.type === "salad") {
      game.art.drawArt(X, "item_salad", st.x - 2, sy - 17, {
        scale: 0.95,
      });
      game.art.drawArt(X, "icon_grandma", st.x + 15, sy - 29, {
        scale: 0.46,
      });
    } else
      game.art.drawArt(X, "plant_" + sk, st.x, sy - 18, {
        frame: "full",
        scale: 0.34,
      });
  }
  function drawStall(X, st, i, now) {
    const open = !st.exp || game.energy.built(st.exp);
    if (!open && !isNext(st.exp)) return;
    const lo = open && st.type !== "one" ? game.economy.leftovers() : null,
      mixKs = st.type === "mix" && lo ? lo.slice(0, 3) : null,
      k = open ? game.save.S.disp[i] : null;
    const n = !k
      ? 0
      : k === "salad"
        ? Math.min(3, Math.floor(lo.length / 3) + (lo.length >= 3 ? 1 : 0))
        : mixKs
          ? Math.min(
              game.economy.shelfCap(),
              mixKs.reduce((a, q) => a + game.economy.sellable(q), 0),
            )
          : Math.min(game.economy.shelfCap(), Math.max(0, game.economy.sellable(k)));
    const t = X.getTransform(),
      q = Math.hypot(t.a, t.b),
      key = `${open}|${k}|${n}|${mixKs ? mixKs.join() : ""}|${q.toFixed(3)}`;
    let c = stallCache.get(i);
    if (!c || c.key !== key) {
      const W = 130,
        H = 150,
        cv = c?.cv || document.createElement("canvas");
      cv.width = Math.ceil(W * q);
      cv.height = Math.ceil(H * q);
      const C = cv.getContext("2d");
      C.setTransform(q, 0, 0, q, 0, 0);
      C.translate(W / 2 - st.x, H - 8 - st.y);
      stallBody(C, st, i, open, k, n, mixKs);
      c = {
        cv,
        key,
      };
      stallCache.set(i, c);
    }
    X.drawImage(c.cv, st.x - 65, st.y + 8 - 150, 130, 150);
    if (!open) return;
    drawSign(X, st, i, now);
  }
  function spawnCustomer(r) {
    if (!gl.s) return;
    const fr = "abcd"[(Math.random() * 4) | 0],
      left = Math.random() < 0.5;
    let tx, lane, i;
    if (r) {
      i = r.i;
      const st = game.config.STALLS[i];
      tx = st.x;
      lane = st.y + 38;
    } else {
      const os = game.config.STALLS.filter((st) => game.energy.built(st.exp));
      if (!os.length) return;
      const st = os[(Math.random() * os.length) | 0];
      tx = st.x;
      lane = st.y + 38;
    }
    customers.push({
      fr,
      x: left ? -30 : WORLD + 30,
      y: lane,
      tx,
      dir: left ? 1 : -1,
      phase: "in",
      r,
      t: 0,
    });
    if (customers.length > 8) customers.shift();
  }
  function stepCustomers(dt, now) {
    customers = customers.filter((c) => {
      const sp = 0.075 * dt;
      if (c.phase === "in") {
        c.x += c.dir * sp;
        if ((c.dir > 0 && c.x >= c.tx) || (c.dir < 0 && c.x <= c.tx)) {
          c.x = c.tx;
          c.phase = "buy";
          c.t = now;
          if (c.r) {
            mkPops.push({
              x: c.x,
              y: c.y - 80,
              t0: now,
              txt: "+" + c.r.c,
            });
            game.save.shown.coins = Math.min(game.save.S.coins, game.save.shown.coins + c.r.c);
            game.progression.metaHud();
            game.audio.sfx(1200 + Math.random() * 200, 0.05, 0.06, "triangle", 1.3);
          }
        }
      } else if (c.phase === "buy") {
        if (now - c.t > 900) c.phase = "out";
      } else c.x += c.dir * sp;
      return c.x > -40 && c.x < WORLD + 40;
    });
  }
  function drawCustomer(X, c, now) {
    const walk = c.phase !== "buy",
      b = walk ? Math.abs(Math.sin(now / 110)) * 3 : 0;
    X.save();
    X.translate(c.x, c.y - b);
    if (c.dir < 0) X.scale(-1, 1);
    game.art.drawArt(X, "char_customer", 0, 0, {
      frame: c.fr,
    });
    X.restore();
    if (c.phase === "buy") {
      const t = game.rules.clamp((now - c.t) / 300);
      game.art.drawArt(X, "fx_emote", c.x, c.y - 74, {
        frame: c.r ? "happy" : "sad",
        scale: game.rules.easeBack(t),
      });
    }
  }
  let lastMk = 0;
  function mkFrame(now) {
    if (!gl.s) return;
    const dt = Math.min(60, now - (lastMk || now));
    lastMk = now;
    if (!mkL) mkL = mkLayer();
    if (camGo) {
      const t = game.rules.clamp((now - camGo.t0) / 420),
        e = 1 - (1 - t) ** 3;
      camX = camGo.a + (camGo.b - camGo.a) * e;
      if (t >= 1) {
        camGo = null;
        placeMkUI();
      } else posMkUI();
    }
    const X = mx,
      s = gl.s,
      dp = mcv.width / gl.w;
    X.clearRect(0, 0, gl.w, gl.h);
    X.drawImage(mkL, camX * s * dp, 0, gl.w * dp, gl.h * dp, 0, 0, gl.w, gl.h);
    stepCustomers(dt, now);
    X.save();
    X.translate(-camX * s, gl.oy);
    X.scale(s, s);
    if (game.energy.built("well") || isNext("well"))
      game.art.drawArt(X, "deco_well", game.config.WELL_X, 425, {
        frame: game.energy.built("well") ? "fixed" : "broken",
        scale: 0.8,
        alpha: game.energy.built("well") ? 1 : 0.35,
      });
    game.economy.refreshDisp();
    game.config.STALLS.forEach((st, i) => {
      if (st.y === 430) drawStall(X, st, i, now);
    });
    customers.filter((c) => c.y < 600).forEach((c) => drawCustomer(X, c, now));
    game.config.STALLS.forEach((st, i) => {
      if (st.y === 610) drawStall(X, st, i, now);
    });
    const hap = now < game.save.happyT,
      fr = hap ? "happy" : now % 4200 < 140 ? "blink" : "idle",
      hop = hap ? Math.abs(Math.sin(now / 160)) * 8 : 0;
    X.save();
    X.translate(70, 668 - hop);
    X.scale(0.9, 0.9 * (1 + Math.sin(now / 700) * 0.012));
    game.art.drawArt(X, "char_grandma", 0, 0, {
      frame: fr,
    });
    X.restore();
    customers.filter((c) => c.y >= 600).forEach((c) => drawCustomer(X, c, now));
    mkPops = mkPops.filter((p) => now - p.t0 < 900);
    mkPops.forEach((p) => {
      const t = (now - p.t0) / 900;
      X.globalAlpha = 1 - t;
      game.art.drawArt(X, "icon_coin", p.x - 14, p.y - t * 30, {
        scale: 0.8,
      });
      X.fillStyle = "#4a2e1a";
      X.font = "700 15px Fredoka,sans-serif";
      X.fillText(p.txt, p.x, p.y - t * 30 + 5);
      X.globalAlpha = 1;
    });
    mkParts = mkParts.filter((p) => (p.life -= 0.016) > 0);
    mkParts.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      X.globalAlpha = game.rules.clamp(p.life * 1.5);
      if (p.star)
        game.art.drawArt(X, "fx_glint", p.x, p.y, {
          frame: "light",
          scale: p.r / 10,
        });
      else {
        X.fillStyle = p.col;
        X.fillRect(p.x - p.r, p.y - p.r / 2, p.r * 2, p.r);
      }
      X.globalAlpha = 1;
    });
    X.restore();
    if (now % 1000 < 20) placeGens();
  }
  function burstAt(x, y, n, conf) {
    for (let k = 0; k < n; k++)
      mkParts.push(
        conf
          ? {
              x: x + (Math.random() - 0.5) * 240,
              y: y - 200 - Math.random() * 80,
              vx: (Math.random() - 0.5) * 1.5,
              vy: 1 + Math.random() * 2,
              g: 0.04,
              life: 2.4,
              col: game.harvest.CONF[k % game.harvest.CONF.length],
              r: 4,
            }
          : {
              x,
              y,
              vx: (Math.random() - 0.5) * 5,
              vy: -1 - Math.random() * 4,
              g: 0.12,
              life: 1.1,
              star: true,
              r: 6 + Math.random() * 6,
            },
      );
  }
  function placeMkUI() {
    if (!gl.s) return;
    const R =
        game.save.S.exp < game.config.EXPANSIONS.length
          ? game.config.EXPANSIONS[game.save.S.exp]
          : null,
      b = game.board.$("repBtn");
    if (!b.dataset.busy) b.style.visibility = "";
    if (R) {
      const [x, y] = gP(...R.at);
      b.hidden = x < -10 || x > gl.w + 10;
      b.style.left = x + "px";
      b.style.top = y + "px";
      b.innerHTML = `${game.art.artIcon("icon_hammer")}<b>${game.art.artIcon("icon_star")}${R.cost}</b>${game.routing.repAfford() ? '<i class="dot"></i>' : ""}`;
      b.classList.toggle("ok", game.routing.repAfford());
    } else b.hidden = true;
    const bl = game.board.$("balloon"),
      [bx, by] = gP(106, 548);
    bl.style.left = bx + "px";
    bl.style.top = by + "px";
    game.economy.reqHTML(bl, false);
    const np = game.routing.nextPlot();
    game.board.$("plotLbl").textContent = np.extra ? "Bonus" : np.label;
    drawPlotIcon();
    placeGens();
    game.progression.metaHud();
  }
  // while the camera moves only positions change: no re-rendering of panels
  function posMkUI() {
    if (!gl.s) return;
    const pos = (el, at) => {
      const [x, y] = gP(...at);
      el.style.left = x + "px";
      el.style.top = y + "px";
      return x >= -10 && x <= gl.w + 10;
    };
    const R =
      game.save.S.exp < game.config.EXPANSIONS.length
        ? game.config.EXPANSIONS[game.save.S.exp]
        : null;
    if (R) game.board.$("repBtn").hidden = !pos(game.board.$("repBtn"), R.at);
    pos(game.board.$("balloon"), [106, 548]);
    if (game.energy.built("well"))
      game.board.$("wheelBtn").hidden = !pos(game.board.$("wheelBtn"), [game.config.WELL_X, 330]);
    game.board
      .$("stallUps")
      .querySelectorAll(".stallUp")
      .forEach((b) => {
        const st = game.config.STALLS[+b.dataset.i];
        b.hidden = !pos(b, [st.x + 42, st.y - 96]);
      });
    edgeArrows();
  }
  function placeGens() {
    if (!gl.s) return;
    const w = game.board.$("wheelBtn"),
      now = Date.now();
    const gen = (el, on, at, T, ms, cap, icon, unit) => {
      if (!on) {
        el.hidden = true;
        return 0;
      }
      if (!game.save.S[T]) game.save.S[T] = now;
      const n = Math.min(cap, Math.floor((now - game.save.S[T]) / ms) * unit);
      const [x, y] = gP(...at);
      el.hidden = x < -10 || x > gl.w + 10;
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.classList.toggle("ok", n > 0);
      el.innerHTML =
        n > 0
          ? `${icon}<b>+${n}</b>`
          : `${game.art.artIcon("icon_clock")}<b>${game.shopData.fmtT(ms - ((now - game.save.S[T]) % ms))}</b>`;
      return n;
    };
    gen(
      w,
      game.energy.built("well"),
      [game.config.WELL_X, 330],
      "wheelT",
      game.config.WHEEL_MS,
      30,
      game.art.artIcon("icon_energy", "normal"),
      10,
    );
    placeStallUps();
    edgeArrows();
  }
  game.board.$("wheelBtn").onclick = () => {
    const now = Date.now(),
      n = Math.min(30, Math.floor((now - game.save.S.wheelT) / game.config.WHEEL_MS) * 10);
    if (n <= 0) return;
    game.save.S.wheelT = now;
    if (!game.input.tut.wheel) {
      game.input.tut.wheel = true;
      game.input.saveTut();
    }
    const r = game.board.$("wheelBtn").getBoundingClientRect();
    game.rewards.grant(
      {
        energy: n,
      },
      r.left + 29,
      r.top + 29,
    );
    game.save.saveS();
    placeGens();
  };
  // ---- stall upgrades: an arrow pops over a stall when you can afford it; tap it to see the cost and the new price ----
  function placeStallUps() {
    const box = game.board.$("stallUps");
    if (!box) return;
    box.innerHTML = "";
    game.config.STALLS.forEach((st, i) => {
      if (!game.energy.built(st.exp) || !game.economy.canUp(st)) return;
      const [x, y] = gP(st.x + 42, st.y - 96);
      const b = document.createElement("button");
      b.className = "stallUp" + (game.save.S.coins >= game.economy.stallUpCost(i) ? " ok" : "");
      b.dataset.i = i;
      b.hidden = x < -10 || x > gl.w + 10;
      b.style.left = x + "px";
      b.style.top = y + "px";
      b.innerHTML = game.art.artIcon("icon_up");
      b.onclick = (e) => {
        e.stopPropagation();
        openStallUp(i);
      };
      box.appendChild(b);
    });
  }
  function openStallUp(i) {
    const st = game.config.STALLS[i],
      sal = st.type === "salad",
      k = sal ? null : game.save.S.stalls[st.exp],
      lv = game.economy.stallLv(i),
      c = game.economy.stallUpCost(i),
      B = game.board.$("stallBody");
    B.innerHTML = "";
    const base = sal
        ? MIX_SIGN.reduce((a, q) => a + game.config.PRICE[q], 0) * 1.5
        : game.config.PRICE[k],
      p0 = Math.round(base * (1 + 0.25 * lv)),
      p1 = Math.round(base * (1 + 0.25 * (lv + 1)));
    let ic;
    if (sal) {
      ic = document.createElement("canvas");
      const d = devicePixelRatio || 1;
      ic.width = ic.height = 64 * d;
      const X = ic.getContext("2d");
      X.setTransform(d, 0, 0, d, 0, 0);
      game.art.drawArt(X, "item_salad", 32, 38, {
        scale: 1.6,
      });
    } else ic = game.economy.miniPlant(k, 64);
    ic.style.cssText = "width:64px;height:64px";
    B.appendChild(ic);
    B.insertAdjacentHTML(
      "beforeend",
      `<div class="sname">${sal ? "Grandma's salad" : game.rules.NAME[k]}</div><div class="slv">Lv ${lv} → <b>Lv ${lv + 1}</b></div><div class="sprice">${game.art.artIcon("icon_coin")}${p0} <span>→</span> ${game.art.artIcon("icon_coin")}<b>${p1}</b></div><button class="claim big${game.save.S.coins < c ? " no" : " go"}" id="stallBuy">${game.art.artIcon("icon_coin")}${c}</button>${sal ? "" : '<button class="btn chg" id="stallChg">Change veggie</button>'}`,
    );
    // swap the vegetable on this stall: the stall keeps its level, so the new veg sells at the upgraded price straight away
    if (!sal)
      game.board.$("stallChg").onclick = () => {
        game.board.$("stallP").hidden = true;
        openPick(st.exp, true);
      };
    game.board.$("stallBuy").onclick = () => {
      if (game.save.S.coins < c) {
        game.board.$("stallBuy").animate(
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
            duration: 260,
          },
        );
        game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
        return;
      }
      game.save.S.coins -= c;
      game.save.shown.coins = game.save.S.coins;
      game.save.S.stallLv[st.exp] = lv + 1;
      if (!game.input.tut.stallUp) {
        game.input.tut.stallUp = true;
        game.input.saveTut();
      }
      game.save.saveS();
      game.progression.metaHud();
      [784, 1047, 1319].forEach((f, j) =>
        setTimeout(() => game.audio.sfx(f, 0.1, 0.14, "triangle", 1.1), j * 80),
      );
      burstAt(st.x, st.y - 60, 14);
      game.save.happyT = performance.now() + 1600;
      openStallUp(i);
      game.harvest.sparkle(game.board.$("stallBuy"));
      placeStallUps();
    };
    game.board.$("stallP").hidden = false;
  }
  game.board.$("stallP").addEventListener("click", (e) => {
    if (e.target.id === "stallP" || e.target.dataset.close !== undefined)
      game.board.$("stallP").hidden = true;
  });
  // ---- a new stall asks which vegetable goes on its sign ----
  let pickExp = null,
    pickChange = false;
  function openPick(exp, change) {
    pickExp = exp;
    pickChange = !!change;
    const B = game.board.$("pickBody");
    B.innerHTML = "";
    const taken = new Set(
      Object.entries(game.save.S.stalls)
        .filter(([e, v]) => e !== exp && v)
        .map((a) => a[1]),
    );
    const ks = Object.keys(game.config.PRICE).filter(
      (k) => game.save.S.seen.includes(k) && !taken.has(k),
    );
    (ks.length
      ? ks
      : Object.keys(game.config.PRICE).filter((k) => game.save.S.seen.includes(k))
    ).forEach((k) => {
      const b = document.createElement("button");
      b.className = "pickv";
      b.appendChild(game.economy.miniPlant(k, 48));
      const n = game.save.S.stock[k] || 0;
      b.insertAdjacentHTML(
        "beforeend",
        `<b class="pcnt${n ? "" : " z"}">×${n}</b><span>${game.art.artIcon("icon_coin")}${game.config.PRICE[k]}</span>`,
      );
      b.onclick = () => {
        game.save.S.stalls[exp] = k;
        if (game.save.S.pendingStallPick === exp) game.save.S.pendingStallPick = null;
        game.save.saveS();
        game.board.$("pickP").hidden = true;
        game.economy.refreshDisp();
        const i = game.config.STALLS.findIndex((st) => st.exp === exp);
        stallCache.delete(i);
        burstAt(game.config.STALLS[i].x, game.config.STALLS[i].y - 100, 16);
        if (!change)
          setTimeout(() => {
            const r = game.economy.sale(i);
            game.save.saveS();
            spawnCustomer(r);
            game.progression.metaHud();
          }, 0);
        placeMkUI();
      };
      B.appendChild(b);
    });
    game.board.$("pickP").hidden = false;
  }
  // changing your mind: tap outside to keep the current vegetable
  game.board.$("pickP").addEventListener("click", (e) => {
    if (e.target.id === "pickP" && pickChange) game.board.$("pickP").hidden = true;
  });
  function doRepair() {
    const b = game.board.$("repBtn");
    if (
      game.save.S.exp >= game.config.EXPANSIONS.length ||
      b.dataset.busy ||
      game.save.S.pendingRepair
    )
      return;
    const R = game.config.EXPANSIONS[game.save.S.exp];
    if (!game.routing.repAfford()) {
      b.animate(
        [
          {
            transform: "translate(-50%,-50%) rotate(0)",
          },
          {
            transform: "translate(-50%,-50%) rotate(-12deg)",
          },
          {
            transform: "translate(-50%,-50%) rotate(10deg)",
          },
          {
            transform: "translate(-50%,-50%) rotate(0)",
          },
        ],
        {
          duration: 360,
        },
      );
      game.audio.sfx(220, 0.08, 0.15, "sine", 0.8);
      game.progression.bump(game.board.$("mkPct"));
      return;
    }
    if (!game.input.tut.repair) {
      game.input.tut.repair = true;
      game.input.saveTut();
    }
    panTo(R.at[0]);
    b.dataset.busy = 1;
    // Persist the paid job before the hammer animation. Boot can finish it once.
    game.save.commit(() => {
      game.save.S.stars -= R.cost;
      game.save.S.pendingRepair = { index: game.save.S.exp, id: R.id };
    });
    const sr = game.board.$("mkPct").getBoundingClientRect(),
      n = Math.min(R.cost, 8);
    for (let k = 0; k < n; k++)
      game.progression.flyIcon(
        game.art.artIcon("icon_star"),
        sr.left + 20,
        sr.top + sr.height / 2,
        b,
        k * 90,
        () => {
          game.save.shown.stars = Math.max(
            game.save.S.stars,
            game.save.shown.stars - Math.ceil(R.cost / n),
          );
          game.progression.metaHud();
          // every star is in: the build button pops away before the hammering starts
          if (k === n - 1)
            b.animate(
              [
                {
                  transform: "translate(-50%,-50%) scale(1)",
                },
                {
                  transform: "translate(-50%,-50%) scale(1.2)",
                  offset: 0.3,
                },
                {
                  transform: "translate(-50%,-50%) scale(0)",
                },
              ],
              {
                duration: 260,
                fill: "forwards",
              },
            ).onfinish = () => {
              b.style.visibility = "hidden";
              b.getAnimations().forEach((a) => a.cancel());
            };
        },
        26,
      );
    const [px, py] = R.at,
      t0 = n * 90 + 650;
    [0, 260, 520].forEach((d) =>
      setTimeout(() => {
        game.audio.noise(0.32, 0.09, 600, 1);
        game.audio.sfx(170, 0.16, 0.1, "square", 0.7);
        navigator.vibrate?.(14);
        burstAt(px, py, 6);
      }, t0 + d),
    );
    setTimeout(() => {
      game.save.shown.stars = game.save.S.stars;
      finishRepair();
      game.save.repTeach = false;
      game.save.happyT = performance.now() + 2800;
      burstAt(px, py, 24);
      burstAt(195, 300, 60, true);
      [523, 659, 784, 1047, 1319].forEach((f, k) =>
        setTimeout(() => game.audio.sfx(f, 0.12, 0.22, "triangle", 1.05), k * 80),
      );
      game.audio.noise(0.25, 0.2, 3000, 0.7);
      delete b.dataset.busy;
      mkL = null;
      placeMkUI();
      const [qx, qy] = gP(px, py),
        cr = mcv.getBoundingClientRect();
      const ST = game.config.STALLS.find((st) => st.exp === R.id);
      if (R.id === "well")
        game.rewards.present(
          {
            energy: 10,
          },
          cr.left + qx,
          cr.top + qy,
          500,
        );
      else if (ST && ST.type === "one") setTimeout(() => openPick(R.id), 600);
    }, t0 + 800);
  }
  /** Durable completion; safe to call again after a reload. */
  function finishRepair() {
    const pending = game.save.S.pendingRepair;
    if (!pending) return;
    game.save.commit(() => {
      const expansion = game.config.EXPANSIONS[pending.index];
      if (expansion?.id === pending.id && game.save.S.exp === pending.index) {
        game.save.S.exp++;
        if (pending.id === "well") {
          game.save.S.wheelT = Date.now();
          game.rewards.apply({ energy: 10 });
        }
        if (game.config.STALLS.some((st) => st.exp === pending.id && st.type === "one"))
          game.save.S.pendingStallPick = pending.id;
      }
      game.save.S.pendingRepair = null;
    });
  }
  function resumeStallPick() {
    const exp = game.save.S.pendingStallPick;
    if (exp && !game.save.S.stalls[exp]) openPick(exp, false);
  }
  game.board.$("repBtn").onclick = doRepair;
  // plot button: a simple 2x2 plot, four different-coloured vegetables, everything outlined in dark brown
  function drawPlotIcon() {
    const c = game.board.$("plotIco"),
      d = devicePixelRatio || 1,
      css = 69;
    c.width = c.height = css * d;
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    X.clearRect(0, 0, css, css);
    const g = 4,
      ts = (css - g * 3) / 2;
    X.fillStyle = "#8a5a33";
    X.fillRect(0, 0, css, css);
    [
      ["s", "carrot"],
      ["l", "lettuce"],
      ["c", "tomato"],
      ["l", "eggplant"],
    ].forEach(([s, k], n) => {
      const x = g + (n % 2) * (ts + g),
        y = g + ((n / 2) | 0) * (ts + g);
      X.fillStyle = game.rules.SOIL[s].top;
      X.beginPath();
      X.roundRect(x, y, ts, ts, 7);
      X.fill();
      X.lineWidth = 2;
      X.strokeStyle = s === "s" ? "#a8783a" : s === "c" ? "#8e3f27" : "#4a2c16";
      X.stroke();
      game.art.drawArt(X, "icon_veg", x + ts / 2, y + ts / 2, {
        frame: k,
        scale: (ts * 1.08) / 84,
      });
    });
  }
  function drawGrandma(c, css, f) {
    const d = devicePixelRatio || 1;
    c.width = c.height = css * d;
    const X = c.getContext("2d");
    X.setTransform(d, 0, 0, d, 0, 0);
    X.clearRect(0, 0, css, css);
    game.art.drawArt(X, "icon_grandma", css / 2, css / 2 + 2, {
      scale: css / 40,
      frame: f || "idle",
    });
  }
  // grandma's face follows her request: nothing yet = worried, some = smiling (and blinking), all there = delighted
  const gmaMood = () => {
    const q = game.economy.curReq();
    if (game.economy.canClaim()) return "happy";
    return Object.keys(q.need).some((k) => (game.save.S.stock[k] || 0) > 0) ? "smile" : "worry";
  };
  setInterval(() => {
    const g = document.querySelector("#reqCard canvas.gma.smile");
    if (!g) return;
    drawGrandma(g, 60, "blink");
    setTimeout(
      () => g.isConnected && g.classList.contains("smile") && drawGrandma(g, 60, "idle"),
      140,
    );
  }, 3400);
  addEventListener("resize", () => {
    if (game.save.SCREEN === "mk") mkLayout();
  });

  // ---- stock ----
  function renderStock() {
    const B = game.board.$("stockBody");
    B.innerHTML = "";
    const ks = Object.keys(game.config.PRICE).filter(
      (k) => (game.save.S.stock[k] || 0) > 0 || (game.save.S.seeds[k] || 0) > 0,
    );
    if (!ks.length) {
      B.innerHTML = '<div class="sect" style="text-align:center">Empty</div>';
      return;
    }
    ks.forEach((k) => {
      const d = document.createElement("div");
      d.className = "uprow";
      d.appendChild(game.economy.miniPlant(k, 40));
      d.insertAdjacentHTML(
        "beforeend",
        `<span class="snm">${game.rules.NAME[k]} <small>${game.economy.reserved(k) ? "grandma " + game.economy.reserved(k) + " · " : ""}${game.save.S.seeds[k] ? "seeds " + game.save.S.seeds[k] : ""}</small></span><b style="font-size:20px">${game.save.S.stock[k] || 0}</b>`,
      );
      B.appendChild(d);
    });
  }
  game.board.$("stockBtn").onclick = () => {
    renderStock();
    game.board.$("stockP").hidden = false;
  };
  game.board.$("stockP").addEventListener("click", (e) => {
    if (e.target.id === "stockP" || e.target.dataset.close !== undefined)
      game.board.$("stockP").hidden = true;
  });
  // ---- money made while away ----
  let awayCoins = 0;
  /** Run once at startup, before regen or HUD helpers can update lastSeen. */
  function settleOfflineIncome(lastSeen = game.save.previousLastSeen) {
    game.save.commit(() => {
      const result = game.economy.offlineSales(lastSeen);
      if (result.coins > 0) {
        const pending = game.save.S.pendingAway || { coins: 0, sold: 0, away: 0 };
        game.save.S.coins -= result.coins;
        game.save.S.pendingAway = {
          coins: pending.coins + result.coins,
          sold: pending.sold + result.sold,
          away: pending.away + result.away,
        };
      }
      game.save.finishOfflineSettlement();
    });
  }
  function showAway() {
    const r = game.save.S.pendingAway;
    if (!r || r.coins <= 0) {
      resumeStallPick();
      return;
    }
    awayCoins = r.coins;
    game.board.$("awayTxt").textContent = `${r.sold} sold · ${game.shopData.fmtT(r.away)}`;
    game.board.$("awayAmt").innerHTML = `${game.art.artIcon("icon_coin")}${r.coins}`;
    game.board.$("awayP").hidden = false;
  }
  function collectAway(double = false) {
    const pending = game.save.S.pendingAway;
    if (!pending) return; // Prevent duplicate claims from stale events.
    if (double && game.save.S.gems < 10) {
      game.shop.openShop("pack");
      return;
    }
    const reward = { coins: pending.coins * (double ? 2 : 1) };
    game.save.commit(() => {
      if (double) game.save.S.gems -= 10;
      game.save.S.pendingAway = null;
      game.rewards.apply(reward);
    });
    awayCoins = 0;
    game.save.shown.gems = game.save.S.gems;
    const r = game.board.$(double ? "awayX2" : "awayGet").getBoundingClientRect();
    game.board.$("awayP").hidden = true;
    game.rewards.present(reward, r.left + r.width / 2, r.top);
    resumeStallPick();
  }
  game.board.$("awayGet").onclick = () => collectAway(false);
  game.board.$("awayX2").onclick = () => collectAway(true);
  function panTo(x) {
    const t = game.rules.clamp(x - gl.w / gl.s / 2, 0, camMax());
    if (Math.abs(t - camX) < 4) return;
    camGo = {
      a: camX,
      b: t,
      t0: performance.now(),
    };
  }
  // side arrows show there is more market, with a dot when something over there wants attention
  function edgeArrows() {
    if (!gl.s) return;
    const vw = gl.w / gl.s,
      want = (x) => (x < camX ? "L" : x > camX + vw ? "R" : "");
    const flags = {
      L: false,
      R: false,
    };
    const R =
      game.save.S.exp < game.config.EXPANSIONS.length
        ? game.config.EXPANSIONS[game.save.S.exp]
        : null;
    if (R && game.routing.repAfford()) {
      const w = want(R.at[0]);
      if (w) flags[w] = true;
    }
    if (game.energy.built("well")) {
      const w = want(game.config.WELL_X);
      if (w && Date.now() - game.save.S.wheelT >= game.config.WHEEL_MS) flags[w] = true;
    }
    game.config.STALLS.forEach((st, i) => {
      if (
        game.energy.built(st.exp) &&
        game.economy.canUp(st) &&
        game.save.S.coins >= game.economy.stallUpCost(i)
      ) {
        const w = want(st.x);
        if (w) flags[w] = true;
      }
    });
    [
      ["L", camX > 2],
      ["R", camX < camMax() - 2],
    ].forEach(([k, on]) => {
      const el = game.board.$("mk" + k);
      el.hidden = !on;
      el.querySelector(".dot").hidden = !flags[k];
    });
  }
  game.board.$("mkL").onclick = () => {
    camGo = {
      a: camX,
      b: 0,
      t0: performance.now(),
    };
  };
  game.board.$("mkR").onclick = () => {
    camGo = {
      a: camX,
      b: camMax(),
      t0: performance.now(),
    };
  };
  mcv.addEventListener("pointerdown", (e) => {
    mkDrag = {
      x: e.clientX,
      c: camX,
      moved: false,
    };
    camGo = null;
  });
  addEventListener("pointermove", (e) => {
    if (!mkDrag) return;
    const dx = e.clientX - mkDrag.x;
    if (Math.abs(dx) > 6) mkDrag.moved = true;
    camX = game.rules.clamp(mkDrag.c - dx / gl.s, 0, camMax());
    posMkUI();
  });
  addEventListener("pointerup", () => {
    mkDrag = null;
  });
  // ---- treasure chest: hidden in a tile, pops when water reaches it, waits to be tapped ----
}
