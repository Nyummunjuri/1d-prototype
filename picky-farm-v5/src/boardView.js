/** วาดกระดานและเอฟเฟกต์พืช
 * Extracted from baseline/index.html:1225-1324.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.boardView, {
    grooveWet: { enumerable: true, get: () => grooveWet },
    starAt: { enumerable: true, get: () => starAt },
    fullPlant: { enumerable: true, get: () => fullPlant },
    stagePlant: { enumerable: true, get: () => stagePlant },
    rr: { enumerable: true, get: () => rr },
    drawRock: { enumerable: true, get: () => drawRock },
    drawFence: { enumerable: true, get: () => drawFence },
    tendril: { enumerable: true, get: () => tendril },
    tileKey: {
      enumerable: true,
      get: () => tileKey,
      set: (value) => {
        tileKey = value;
      },
    },
    tileL: { enumerable: true, get: () => tileL },
    pondRipple: { enumerable: true, get: () => pondRipple },
    drawTiles: { enumerable: true, get: () => drawTiles },
    frame: { enumerable: true, get: () => frame },
  });
  // ---- draw ----
  function grooveWet(i, m, ts) {
    for (const [dx, dy, b] of game.rules.DIRS) {
      if (!(m & b)) continue;
      const j = game.board.nb(i).find((a) => a[1] === b);
      if (j && game.board.link(i, j[0], b))
        game.art.drawArt(game.board.ctx, "tile_groove_wet", 0, 0, {
          scale: ts / 100,
          rot: Math.atan2(dy, dx),
        });
    }
    game.art.drawArt(game.board.ctx, "tile_groove_wet_hub", 0, 0, {
      scale: ts / 100,
    });
  }
  function starAt(x, y, r, a) {
    game.art.drawArt(game.board.ctx, "fx_star_pop", x, y, {
      scale: r / 10,
      alpha: a,
    });
  }
  function fullPlant(X, kind, k, ts) {
    X.save();
    X.translate(0, ts * 0.04);
    X.scale(k, k);
    game.art.drawArt(X, "plant_" + kind, 0, -ts * 0.04, {
      frame: "full",
      scale: ts / 100,
    });
    X.restore();
  }
  function stagePlant(cx, cy, ts, st, k, kind) {
    game.board.ctx.save();
    game.board.ctx.translate(cx, cy + ts * 0.168);
    game.board.ctx.scale(k, k);
    game.art.drawArt(game.board.ctx, "plant_" + kind, 0, -ts * 0.168, {
      frame: "stage" + st,
      scale: ts / 100,
    });
    game.board.ctx.restore();
  }
  function rr(x, y, w, h, r, f) {
    game.board.ctx.beginPath();
    game.board.ctx.roundRect(x, y, w, h, r);
    game.board.ctx.fillStyle = f;
    game.board.ctx.fill();
  }
  function drawRock(cx, cy, ts, i, now) {
    const hp = game.board.G.rock[i],
      k = game.rules.clamp((now - (game.board.rockT[i] || 0)) / 220),
      sh = (1 - k) * Math.sin(now / 18) * ts * 0.04;
    game.art.drawArt(game.board.ctx, "item_rock", cx + sh, cy, {
      frame: hp < 2 ? "cracked" : "full",
      scale: ts / 100,
    });
  }
  function drawFence(f) {
    const { ts } = game.board.lay,
      [cx, cy] = game.board.ctr(f.i),
      d = {
        N: [0, -1],
        S: [0, 1],
        E: [1, 0],
        W: [-1, 0],
      }[f.d],
      ex = cx + d[0] * ts * 0.62,
      ey = cy + d[1] * ts * 0.62,
      hor = d[1] !== 0;
    game.art.drawArt(game.board.ctx, "item_fence", hor ? cx : ex, hor ? ey : cy, {
      frame: hor ? "h" : "v",
      scale: ts / 100,
    });
  }
  function tendril(p, now) {
    const { ts } = game.board.lay;
    p.cells.forEach((i) => {
      const [cx, cy] = game.board.ctr(i);
      const t = game.board.nb(i).find(([j]) => game.board.G.rock[j] > 0);
      const f = game.board.G.fence.find((q) => q.i === i);
      let tx, ty;
      if (t) {
        [tx, ty] = game.board.ctr(t[0]);
        tx = cx + (tx - cx) * 0.8;
        ty = cy + (ty - cy) * 0.8 - ts * 0.06;
      } else if (f) {
        const d = {
          N: [0, -1],
          S: [0, 1],
          E: [1, 0],
          W: [-1, 0],
        }[f.d];
        tx = cx + d[0] * ts * 0.62;
        ty = cy + d[1] * ts * 0.62;
      } else return;
      game.board.ctx.strokeStyle = "#4a9e3c";
      game.board.ctx.lineWidth = ts * 0.035;
      game.board.ctx.lineCap = "round";
      game.board.ctx.beginPath();
      game.board.ctx.moveTo(cx, cy);
      const mx = (cx + tx) / 2 + Math.sin(now / 500) * ts * 0.03,
        my = (cy + ty) / 2;
      game.board.ctx.quadraticCurveTo(mx + ts * 0.08, my - ts * 0.08, tx, ty);
      game.board.ctx.stroke();
      game.board.ctx.beginPath();
      game.board.ctx.arc(tx, ty, ts * 0.05, 0, 5);
      game.board.ctx.stroke();
    });
  }
  let tileKey = "";
  const tileL = document.createElement("canvas");
  function pondRipple(cx, cy, ts, now) {
    game.board.ctx.strokeStyle = "rgba(255,255,255,.5)";
    game.board.ctx.lineWidth = 2;
    const ph = (now / 900) % 1;
    game.board.ctx.globalAlpha = 1 - ph;
    game.board.ctx.beginPath();
    game.board.ctx.ellipse(cx, cy, ts * 0.1 + ph * ts * 0.18, ts * 0.07 + ph * ts * 0.13, 0, 0, 7);
    game.board.ctx.stroke();
    game.board.ctx.globalAlpha = 1;
  }
  function drawTiles(now, live, ft, cached) {
    const { ts, ox, oy } = game.board.lay;
    // planter frame
    for (let i = 0; i < game.board.G.n; i++) {
      if (game.board.G.soil[i] === ".") continue;
      const x = ox + (i % game.board.G.c) * ts,
        y = oy + ((i / game.board.G.c) | 0) * ts;
      game.art.drawArt(game.board.ctx, "bg_planter_cell__shadow", x + ts / 2, y + ts / 2, {
        scale: ts / 100,
      });
    }
    for (let i = 0; i < game.board.G.n; i++) {
      if (game.board.G.soil[i] === ".") continue;
      const x = ox + (i % game.board.G.c) * ts,
        y = oy + ((i / game.board.G.c) | 0) * ts;
      game.art.drawArt(game.board.ctx, "bg_planter_cell__rim", x + ts / 2, y + ts / 2, {
        scale: ts / 100,
      });
    }
    for (let i = 0; i < game.board.G.n; i++) {
      if (game.board.G.soil[i] === ".") continue;
      const x = ox + (i % game.board.G.c) * ts,
        y = oy + ((i / game.board.G.c) | 0) * ts;
      game.art.drawArt(game.board.ctx, "bg_planter_cell__inner", x + ts / 2, y + ts / 2, {
        scale: ts / 100,
      });
    }
    const g = ts * 0.045,
      tw = ts - 2 * g,
      gw = ts * 0.15;
    for (let i = 0; i < game.board.G.n; i++) {
      if (game.board.G.soil[i] === ".") continue;
      const x = ox + (i % game.board.G.c) * ts,
        y = oy + ((i / game.board.G.c) | 0) * ts,
        cx = x + ts / 2,
        cy = y + ts / 2;
      if (game.board.isPond(i)) {
        game.art.drawArt(game.board.ctx, "tile_pond__rim", cx, cy, {
          scale: ts / 100,
        });
        game.art.drawArt(game.board.ctx, "tile_pond__water", cx, cy, {
          scale: ts / 100,
        });
        if (!cached) pondRipple(cx, cy, ts, now);
        continue;
      }
      const S = game.rules.SOIL[game.board.soilOf(i)],
        sn = game.art.SOIL_NAME[game.board.soilOf(i)];
      game.art.drawArt(game.board.ctx, "tile_" + sn + "__side", cx, cy, {
        scale: ts / 100,
      });
      const ra =
        -(Math.PI / 2) *
        (1 - game.rules.easeBack(game.rules.clamp((now - (game.board.rotT[i] || 0)) / 190)));
      game.board.ctx.save();
      game.board.ctx.translate(cx, cy);
      game.board.ctx.rotate(ra);
      game.art.drawArt(game.board.ctx, "tile_" + sn + "__top", 0, 0, {
        scale: ts / 100,
      });
      game.board.ctx.fillStyle = S.speck;
      game.board.G.specks[i].forEach(([a, b, r]) => {
        game.board.ctx.beginPath();
        game.board.ctx.arc((a - 0.5) * tw, (b - 0.5) * tw, r * ts, 0, 7);
        game.board.ctx.fill();
      });
      if (i === game.board.L.chest && game.chests.chestPending())
        game.art.drawArt(game.board.ctx, "deco_chest_clue", tw * 0.27, tw * 0.27, {
          scale: ts / 100,
        });
      if (!game.board.G.rock[i]) {
        const m = game.board.G.holes[i];
        if (m) {
          game.board.ctx.lineCap = "butt";
          for (const [dx, dy, b] of game.rules.DIRS) {
            if (!(m & b)) continue;
            const j = game.board.nb(i).find((a) => a[1] === b),
              ok = j && game.board.link(i, j[0], b) && ra === 0;
            game.art.drawArt(game.board.ctx, "tile_groove_arm", 0, 0, {
              frame: sn + (ok ? "_dark" : "_fade"),
              scale: ts / 100,
              rot: Math.atan2(dy, dx),
            });
          }
          game.art.drawArt(game.board.ctx, "tile_groove_hub", 0, 0, {
            frame:
              sn +
              (ra === 0 && game.board.nb(i).some(([j, b]) => m & b && game.board.link(i, j, b))
                ? "_dark"
                : "_fade"),
            scale: ts / 100,
          });
          if (
            ra === 0 &&
            isFinite(live[i]) &&
            (game.board.state === "edit" || game.board.state === "fail")
          )
            grooveWet(i, m, ts);
          if (ft >= 0 && isFinite(game.board.wetD[i])) {
            const f = game.rules.clamp(ft - game.board.wetD[i] + 1);
            if (f > 0) {
              game.board.ctx.strokeStyle = "#4fb8ec";
              game.board.ctx.fillStyle = "#4fb8ec";
              game.board.ctx.lineWidth = gw * 0.7;
              game.board.ctx.lineCap = "round";
              let inB = 0;
              for (const [j, b] of game.board.nb(i))
                if (
                  game.board.link(i, j, b) &&
                  (game.board.isPond(j) || game.board.wetD[j] === game.board.wetD[i] - 1)
                ) {
                  inB = b;
                  break;
                }
              const fin = game.rules.clamp(f * 2),
                fout = game.rules.clamp(f * 2 - 1);
              for (const [dx, dy, b] of game.rules.DIRS) {
                if (!(m & b)) continue;
                const j = game.board.nb(i).find((a) => a[1] === b);
                if (!(j && game.board.link(i, j[0], b))) continue;
                game.board.ctx.beginPath();
                if (b === inB) {
                  game.board.ctx.moveTo((dx * tw) / 2, (dy * tw) / 2);
                  game.board.ctx.lineTo(((dx * tw) / 2) * (1 - fin), ((dy * tw) / 2) * (1 - fin));
                } else if (fout > 0) {
                  game.board.ctx.moveTo(0, 0);
                  game.board.ctx.lineTo(((dx * tw) / 2) * fout, ((dy * tw) / 2) * fout);
                } else continue;
                game.board.ctx.stroke();
              }
              if (fin >= 1) {
                game.board.ctx.beginPath();
                game.board.ctx.arc(0, 0, gw * 0.42, 0, 7);
                game.board.ctx.fill();
              }
            }
          }
        }
      }
      game.board.ctx.restore();
    }
  }
  function frame(now) {
    if (!game.board.lay.ts) return;
    const { ts, ox, oy } = game.board.lay;
    game.board.ctx.clearRect(0, 0, game.board.lay.w, game.board.lay.h);
    if (game.board.L.chest >= 0 && game.chests.chestPending() && now % 3600 < 20) {
      const [cx, cy] = game.board.ctr(game.board.L.chest);
      game.board.glints.push({
        x: cx + ts * 0.25,
        y: cy + ts * 0.22,
        vx: 0,
        vy: -0.15,
        t0: now,
        d: 800,
        r: ts * 0.06,
      });
    }
    const live = game.board.wetMap(),
      pad = ts * 0.12;
    const g = ts * 0.045,
      tw = ts - 2 * g,
      gw = ts * 0.15,
      ft =
        game.board.wetD &&
        (game.board.state === "flow" ||
          game.board.state === "grow" ||
          game.board.state === "fail" ||
          game.board.state === "harvest" ||
          game.board.state === "won")
          ? (now - game.board.flowT0) / 110
          : -1;
    // the soil (frame, tiles, grooves) only changes when the player does something, so it is drawn once into a layer and reused
    const busy =
        game.board.state !== "edit" || Object.values(game.board.rotT).some((t) => now - t < 200),
      key = busy
        ? ""
        : [
            game.board.lay.ts,
            ox,
            oy,
            game.board.G.holes.join(),
            game.board.G.rock.join(),
            game.board.occ.map((o) => (o ? o.kind : 0)).join(),
            game.board.L.name,
            game.chests.chestPending(),
            game.board.state,
          ].join("|");
    if (busy) drawTiles(now, live, ft, false);
    else {
      if (key !== tileKey) {
        tileKey = key;
        tileL.width = game.board.cv.width;
        tileL.height = game.board.cv.height;
        const real = game.board.ctx;
        game.board.ctx = tileL.getContext("2d");
        game.board.ctx.setTransform(
          game.board.cv.width / game.board.lay.w,
          0,
          0,
          game.board.cv.height / game.board.lay.h,
          0,
          0,
        );
        try {
          drawTiles(now, live, ft, true);
        } finally {
          game.board.ctx = real;
        }
      }
      game.board.ctx.drawImage(tileL, 0, 0, game.board.lay.w, game.board.lay.h);
      for (let i = 0; i < game.board.G.n; i++)
        if (game.board.isPond(i)) {
          const [cx, cy] = game.board.ctr(i);
          pondRipple(cx, cy, ts, now);
        }
    }
    if (game.input.holdDemo && !game.board.$("hand").hidden) {
      const [hx, hy] = game.board.ctr(game.input.holdDemo.cell);
      game.board.ctx.save();
      game.board.ctx.lineWidth = 5;
      game.board.ctx.lineCap = "round";
      game.board.ctx.strokeStyle = "rgba(255,248,234,.35)";
      game.board.ctx.beginPath();
      game.board.ctx.arc(hx, hy, ts * 0.42, 0, 7);
      game.board.ctx.stroke();
      game.board.ctx.strokeStyle = "#fff8ea";
      game.board.ctx.beginPath();
      game.board.ctx.arc(
        hx,
        hy,
        ts * 0.42,
        -Math.PI / 2,
        -Math.PI / 2 + game.input.holdDemo.a * Math.PI * 2,
      );
      game.board.ctx.stroke();
      game.board.ctx.restore();
    }
    game.board.joints = game.board.joints.filter((q) => now - q.t0 < 480);
    game.board.joints.forEach((q) => {
      const a = (now - q.t0) / 480;
      if (a < 0) return;
      const [ax, ay] = game.board.ctr(q.i),
        [bx, by] = game.board.ctr(q.j),
        mx = (ax + bx) / 2,
        my = (ay + by) / 2;
      game.board.ctx.strokeStyle = `rgba(255,246,214,${1 - a})`;
      game.board.ctx.lineWidth = 3 * (1 - a) + 1;
      game.board.ctx.beginPath();
      game.board.ctx.arc(
        mx,
        my,
        gw * (0.5 + 1.7 * game.rules.easeBack(Math.min(1, a * 1.6))),
        0,
        7,
      );
      game.board.ctx.stroke();
      game.board.ctx.fillStyle = `rgba(255,246,214,${1 - a})`;
      for (let n = 0; n < 4; n++) {
        const an = n * 1.5708 + 0.785,
          r = gw * (0.8 + 2.4 * a);
        game.board.ctx.beginPath();
        game.board.ctx.arc(mx + Math.cos(an) * r, my + Math.sin(an) * r, 2.2 * (1 - a) + 0.6, 0, 7);
        game.board.ctx.fill();
      }
    });
    game.board.G.fence.forEach(drawFence);
    for (let i = 0; i < game.board.G.n; i++)
      if (game.board.G.rock[i] > 0) {
        const [cx, cy] = game.board.ctr(i);
        drawRock(cx, cy, ts, i, now);
      }
    // potato danger ring while planning
    if (game.board.state === "edit" || game.board.state === "fail")
      game.board.plants.forEach((p) => {
        if (game.rules.PL[p.kind].rule !== "spread") return;
        p.cells.forEach((i) =>
          game.board.nb4(i).forEach((j) => {
            if (game.board.G.soil[j] === "." || game.board.isPond(j)) return;
            const x = ox + (j % game.board.G.c) * ts,
              y = oy + ((j / game.board.G.c) | 0) * ts;
            game.board.ctx.save();
            game.board.ctx.setLineDash([ts * 0.07, ts * 0.05]);
            game.board.ctx.strokeStyle =
              game.board.occ[j] && game.rules.PL[game.board.occ[j].kind].rule !== "spread"
                ? "rgba(150,70,30,.95)"
                : "rgba(120,80,40,.55)";
            game.board.ctx.lineWidth = 2.2;
            game.board.ctx.beginPath();
            game.board.ctx.roundRect(x + ts * 0.1, y + ts * 0.1, ts * 0.8, ts * 0.8, ts * 0.12);
            game.board.ctx.stroke();
            game.board.ctx.restore();
          }),
        );
      });
    // plants
    const grow =
      game.board.state === "grow" || game.board.state === "harvest" || game.board.state === "won";
    game.board.plants.forEach((p) => {
      const ok = game.board.result ? game.board.result.get(p.id) : null,
        isDead =
          game.board.dead.has(p.id) &&
          ((game.board.state === "harvest" && now - game.board.harvestT0 > 350) ||
            game.board.state === "won");
      if (p.kind === "cucumber") {
        const [a, b] = p.cells.map(game.board.ctr);
        game.board.ctx.strokeStyle = "#3e8a30";
        game.board.ctx.lineWidth = ts * 0.05;
        game.board.ctx.lineCap = "round";
        game.board.ctx.beginPath();
        game.board.ctx.moveTo(...a);
        game.board.ctx.quadraticCurveTo(
          (a[0] + b[0]) / 2 + ts * 0.1,
          (a[1] + b[1]) / 2 - ts * 0.1,
          ...b,
        );
        game.board.ctx.stroke();
        if (game.board.anchored(p)) tendril(p, now);
      }
      p.cells.forEach((i, n) => {
        const [cx, cy] = game.board.ctr(i);
        const pk = game.rules.easeBack(game.rules.clamp((now - (game.board.plantT[i] || 0)) / 260));
        const age =
          grow && !isDead
            ? now -
              game.board.flowT0 -
              (game.board.wetD ? Math.max(0, ...game.board.wetD.filter(isFinite)) * 110 : 0) -
              150
            : -1;
        if (isDead) {
          const t = game.rules.clamp((now - game.board.harvestT0 - 350) / 620),
            dir = i % 2 ? 1 : -1,
            e = 1 - (1 - t) ** 3;
          game.board.ctx.save();
          game.board.ctx.translate(
            cx + dir * ts * 0.28 * e,
            cy - Math.sin(Math.PI * t) * ts * 0.55 + ts * 0.12 * e,
          );
          game.board.ctx.rotate(((dir * Math.PI) / 2) * e);
          game.board.ctx.filter = `grayscale(${e}) sepia(${0.5 * e}) brightness(${1 - 0.25 * e})`;
          fullPlant(game.board.ctx, p.kind, 0.9 - 0.25 * e, ts);
          game.board.ctx.restore();
        } else if (age >= 700) {
          game.art.drawArt(game.board.ctx, "fx_plant_shadow", cx, cy + ts * 0.22, {
            scale: ts / 100,
          });
          game.board.ctx.save();
          game.board.ctx.translate(cx, cy);
          if (game.board.cheerT) {
            const dl =
                (Math.abs((i % game.board.G.c) - (game.board.G.c - 1) / 2) +
                  Math.abs(((i / game.board.G.c) | 0) - (game.board.G.r - 1) / 2)) *
                55,
              t = game.rules.clamp((now - game.board.cheerT - dl) / 460);
            if (t > 0 && t < 1) {
              const h = Math.sin(Math.PI * t);
              game.board.ctx.translate(0, -h * ts * 0.16 + ts * 0.25);
              game.board.ctx.scale(1 - 0.1 * h, 1 + 0.12 * h);
              game.board.ctx.translate(0, -ts * 0.25);
            } else if (t >= 1) game.board.ctx.rotate(Math.sin(now / 480 + i * 1.1) * 0.06);
          }
          if (!game.board.cheerT && game.board.happyCell(i)) {
            if (p.kind === "tomato") {
              const w = Math.sin(now / 380 + i * 1.3) * 0.06;
              game.board.ctx.translate(0, ts * 0.25);
              game.board.ctx.scale(1 - w * 0.6, 1 + w);
              game.board.ctx.translate(0, -ts * 0.25);
            } else game.board.ctx.rotate(Math.sin(now / 420 + i * 1.3) * 0.07);
          }
          fullPlant(
            game.board.ctx,
            p.kind,
            Math.max(0.05, 0.85 + 0.2 * game.rules.easeBack(game.rules.clamp((age - 700) / 320))),
            ts,
          );
          game.board.ctx.restore();
        } else if (age >= 350)
          stagePlant(
            cx,
            cy,
            ts,
            2,
            game.rules.easeBack(game.rules.clamp((age - 350) / 260)),
            p.kind,
          );
        else if (age >= 0)
          stagePlant(cx, cy, ts, 1, game.rules.easeBack(game.rules.clamp(age / 260)), p.kind);
        else {
          game.board.ctx.save();
          game.board.ctx.translate(cx, cy + ts * 0.12);
          game.board.ctx.scale(pk, pk);
          game.board.ctx.translate(-cx, -cy - ts * 0.12);
          if (game.board.happyCell(i) && ok !== false) {
            if (p.kind === "tomato") {
              const w = Math.sin(now / 380 + i * 1.3) * 0.06;
              game.board.ctx.translate(cx, cy + ts * 0.12);
              game.board.ctx.scale(1 - w * 0.6, 1 + w);
              game.board.ctx.translate(-cx, -cy - ts * 0.12);
            } else {
              game.board.ctx.translate(cx, cy + ts * 0.12);
              game.board.ctx.rotate(Math.sin(now / 420 + i * 1.3) * 0.07);
              game.board.ctx.translate(-cx, -cy - ts * 0.12);
            }
          }
          game.art.drawArt(
            game.board.ctx,
            "plant_" + p.kind,
            cx + (ok === false ? Math.sin(now / 60) * ts * 0.01 : 0),
            cy,
            {
              frame: ok === false ? "sprout_sad" : "sprout",
              scale: ts / 100,
            },
          );
          game.board.ctx.restore();
        }
        if (game.board.happyCell(i) && !isDead && Math.random() < 0.035 && !game.input.drag)
          game.board.glints.push({
            x: cx + (Math.random() - 0.5) * ts * 0.7,
            y: cy + ts * 0.12,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -0.12 - Math.random() * 0.1,
            t0: now,
            d: 900 + Math.random() * 600,
            r: ts * (0.035 + Math.random() * 0.03),
          });
        if (isDead && game.board.state === "harvest") {
        }
      });
    });
    // keep the grooves readable around planted sprouts
    if (game.board.state === "edit" || game.board.state === "fail")
      for (let i = 0; i < game.board.G.n; i++) {
        if (
          !game.board.occ[i] ||
          game.board.G.rock[i] ||
          !game.board.G.holes[i] ||
          game.board.isPond(i)
        )
          continue;
        const [cx, cy] = game.board.ctr(i),
          m = game.board.G.holes[i],
          sn = game.art.SOIL_NAME[game.board.soilOf(i)],
          pr = game.rules.PL[game.board.occ[i].kind].rule === "dry" ? 0.36 : 0.16;
        game.board.ctx.save();
        game.board.ctx.translate(cx, cy);
        game.board.ctx.beginPath();
        game.board.ctx.rect(-ts / 2, -ts / 2, ts, ts);
        game.board.ctx.arc(0, 0, ts * pr, 0, 7);
        game.board.ctx.clip("evenodd");
        for (const [dx, dy, b] of game.rules.DIRS) {
          if (!(m & b)) continue;
          const j = game.board.nb(i).find((a) => a[1] === b),
            ok = j && game.board.link(i, j[0], b),
            rt = Math.atan2(dy, dx);
          game.art.drawArt(game.board.ctx, "tile_groove_arm", 0, 0, {
            frame: sn + (ok ? "_dark" : "_fade"),
            scale: ts / 100,
            rot: rt,
          });
          if (ok && isFinite(live[i]))
            game.art.drawArt(game.board.ctx, "tile_groove_wet", 0, 0, {
              scale: ts / 100,
              rot: rt,
            });
        }
        game.board.ctx.restore();
      }
    // potato tubers popping on harvest
    if (game.board.state === "harvest" || game.board.state === "won")
      game.board.plants.forEach((p) => {
        if (game.rules.PL[p.kind].rule !== "spread") return;
        const t = game.rules.clamp((now - game.board.harvestT0) / 350);
        p.cells.forEach((i) =>
          game.board.nb4(i).forEach((j) => {
            if (game.board.G.soil[j] === "." || game.board.isPond(j) || game.board.G.rock[j])
              return;
            const [cx, cy] = game.board.ctr(j);
            [
              [-0.15, 0.18],
              [0.14, 0.2],
            ].forEach(([dx, dy]) =>
              game.art.drawArt(game.board.ctx, "item_tuber", cx + dx * ts, cy + dy * ts, {
                scale: (ts / 100) * game.rules.easeBack(t),
              }),
            );
          }),
        );
      });
    game.input.pops = game.input.pops.filter((p) => now - p.t0 < 900);
    game.input.pops.forEach((p) => {
      const t = (now - p.t0) / 900;
      starAt(
        p.x,
        p.y - ts * 0.3 - t * ts * 0.6,
        ts * 0.22 * game.rules.easeBack(Math.min(1, t * 3)),
        1 - t * t,
      );
      game.board.ctx.globalAlpha = 1 - t * t;
      game.board.ctx.fillStyle = "#8a5a00";
      game.board.ctx.font = `700 ${ts * 0.22}px Fredoka`;
      game.board.ctx.textAlign = "center";
      game.board.ctx.fillText("+1", p.x + ts * 0.3, p.y - ts * 0.3 - t * ts * 0.6 + ts * 0.08);
      game.board.ctx.globalAlpha = 1;
    });
    // drop preview under the finger
    if (game.input.drag && game.input.drag.hover) {
      game.board.ctx.save();
      game.board.ctx.globalAlpha = 0.6;
      game.input.drag.hover.forEach((i) => {
        const [cx, cy] = game.board.ctr(i);
        const x = ox + (i % game.board.G.c) * ts,
          y = oy + ((i / game.board.G.c) | 0) * ts;
        game.board.ctx.strokeStyle = "#fffbe0";
        game.board.ctx.lineWidth = 3;
        game.board.ctx.beginPath();
        game.board.ctx.roundRect(x + ts * 0.07, y + ts * 0.07, ts * 0.86, ts * 0.86, ts * 0.12);
        game.board.ctx.stroke();
        game.art.drawArt(game.board.ctx, "plant_" + game.input.drag.kind, cx, cy, {
          frame: "sprout",
          scale: ts / 100,
        });
      });
      game.board.ctx.restore();
    }
    game.board.glints = game.board.glints.filter((g) => now - g.t0 < g.d);
    game.board.glints.forEach((g) => {
      const t = (now - g.t0) / g.d;
      g.x += g.vx;
      g.y += g.vy;
      const r = g.r * Math.sin(t * Math.PI) * (0.8 + 0.2 * Math.sin(now / 60 + g.t0));
      game.art.drawArt(game.board.ctx, "fx_glint", g.x, g.y, {
        frame: t < 0.5 ? "light" : "gold",
        scale: r / 10,
        alpha: 1 - t * 0.6,
      });
    });
    game.harvest.confetti = game.harvest.confetti.filter(
      (c) => now - c.t0 < 3200 && c.y < game.board.lay.h + 30,
    );
    game.harvest.confetti.forEach((c) => {
      c.vy = Math.min(c.vy + 0.15, 3.2);
      c.vx *= 0.985;
      c.x += c.vx + Math.sin(now / 300 + c.t0) * 0.4;
      c.y += c.vy;
      c.r += c.vr;
      game.board.ctx.save();
      game.board.ctx.translate(c.x, c.y);
      game.board.ctx.rotate(c.r);
      game.board.ctx.scale(1, Math.cos(now / 150 + c.t0));
      game.art.drawArt(game.board.ctx, "fx_confetti_piece", 0, 0, {
        frame: "c" + game.harvest.CONF.indexOf(c.c),
        w: c.w,
        h: c.h,
      });
      game.board.ctx.restore();
    });
    game.inventory.drawToolFx(now);
    game.chests.drawChest(now);
    game.board.parts = game.board.parts.filter((q) => (q.life -= 0.014) > 0);
    game.board.parts.forEach((q) => {
      q.x += q.vx;
      q.y += q.vy;
      q.vy += 0.18;
      game.board.ctx.globalAlpha = Math.min(1, q.life * 1.4);
      game.board.ctx.fillStyle = q.col;
      game.board.ctx.beginPath();
      game.board.ctx.arc(q.x, q.y, q.r, 0, 7);
      game.board.ctx.fill();
      game.board.ctx.globalAlpha = 1;
    });
  }
  // ================= META v4: market home, real stock, grandma requests, seed swaps, upgrades, quests & pass =================
}
