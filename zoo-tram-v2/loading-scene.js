// Parallax loading scene behind the start menu.
// Art: assets/loading/*.webp, cut from "loading scene" (canvas 941x1672).
const W = 941, H = 1672;
const MX = 50, MY = 32; // overscan in canvas px; must stay above the biggest layer shift
const BOX = {"sky":[0,0,941,1672],"cloud0":[0,77,285,212],"cloud1":[658,122,283,209],"mountains":[0,470,941,823],"forest":[0,529,941,876],"giraffe":[0,680,154,435],"giraffe-foreground-occlusion":[0,898,226,226],"ground":[0,1082,941,590],"meat-throw-effect":[518,380,313,536],"lion":[157,520,485,457],"steak":[627,447,144,128],"raccoon":[41,1053,196,196],"tram":[420,831,450,469],"hyrax":[442,1392,345,172],"leaf-upper-left-1":[0,248,222,223],"leaf-upper-left-2":[0,461,164,169],"leaf-upper-right-1":[776,228,165,163],"leaf-upper-right-2":[777,374,164,262],"foreground-bush-right":[552,1429,389,243]};
// Depth = canvas px a layer shifts at full tilt (far small, near big).
const D = {sky:4, cloud:7, mtn:9, forest:15, ground:24, float:28, leaf:42, bush:46};
const LAYERS = [
  {id:'sky', d:D.sky},
  {id:'cloud0', d:D.cloud, a:'cloud', ph:0},
  {id:'cloud1', d:D.cloud, a:'cloud', ph:2.1},
  {id:'mountains', d:D.mtn},
  {id:'forest', d:D.forest},
  {id:'giraffe', d:D.forest, a:'giraffe', o:[.6,1]},
  {id:'giraffe-foreground-occlusion', d:D.forest},
  {id:'ground', d:D.ground},
  {id:'meat-throw-effect', d:D.float, a:'arc'},
  {id:'lion', d:D.float, a:'lion', o:[.5,.5]},
  {id:'steak', d:D.float, a:'steak', o:[.5,.5]},
  {id:'raccoon', d:D.ground, a:'raccoon', o:[.5,1]},
  {id:'tram', d:D.ground, a:'tram', o:[.5,1]},
  {id:'puffs', d:D.ground, a:'tram'},
  {id:'hyrax', d:D.ground, a:'hyrax', o:[.5,1]},
  {id:'leaf-upper-left-1', d:D.leaf, a:'leaf', o:[0,.55], ph:0},
  {id:'leaf-upper-left-2', d:D.leaf, a:'leaf', o:[0,.4], ph:1.3},
  {id:'leaf-upper-right-1', d:D.leaf, a:'leaf', o:[1,.6], ph:.7, s:-1},
  {id:'leaf-upper-right-2', d:D.leaf, a:'leaf', o:[1,.5], ph:2.2, s:-1},
  {id:'foreground-bush-right', d:D.bush, a:'bush', o:[.55,1]},
];
const HYRAX_TOP = 1388; // canvas y just above the hyrax's head: menu buttons sit above it
const SKY_BOTTOM = 470; // canvas y where the open sky ends (lion/steak below): the logo must fit above it
const SKY_TOP = '#58e3fd';
const DEG = Math.PI / 180;

// Idle motion per layer, applied around the layer's origin (canvas units).
function anim(ctx, a, t, L) {
  const ph = L.ph || 0, s = L.s || 1;
  switch (a) {
    case 'cloud': ctx.translate(Math.sin(t*.12+ph)*16, 0); break;
    case 'giraffe': ctx.rotate(Math.sin(t*1.1)*1.4*DEG); break;
    case 'lion': ctx.translate(0, Math.sin(t*1.7)*9); ctx.rotate(Math.sin(t*1.7+.6)*2.2*DEG); break;
    case 'steak': ctx.translate(0, Math.sin(t*1.7+.9)*7); ctx.rotate(Math.sin(t*2.3)*9*DEG); break;
    case 'raccoon': ctx.scale(1+Math.sin(t*2.6)*.012, 1-Math.sin(t*2.6)*.02); break;
    case 'tram': ctx.translate(0, -Math.abs(Math.sin(t*5.5))*3); ctx.rotate(Math.sin(t*5.5)*.35*DEG); break;
    case 'hyrax': ctx.scale(1, 1+Math.sin(t*1.9)*.018); break;
    case 'leaf': ctx.rotate(s*(Math.sin(t*.9+ph)*3+Math.sin(t*2.3+ph*2)*.8)*DEG); break;
    case 'bush': ctx.transform(1, 0, Math.tan(Math.sin(t*1.1)*2*DEG), 1, 0, 0); break;
  }
}

// Builds the scene inside `root` (the #loading cover). Returns {setProgress, complete}.
// The whole scene is painted into ONE canvas: a single small GPU layer, so phones never run out of
// graphics memory and drop the buttons/title drawn on top (seen on Android Chrome with ~20 image layers).
export function mountLoadingScene(root, {actions, fill, label} = {}) {
  const MIN_SECS = 2; // the gauge always takes at least this long, even when files arrive instantly
  const t0 = performance.now();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'lp-view';
  canvas.setAttribute('aria-hidden', 'true');
  root.prepend(canvas);
  const ctx = canvas.getContext('2d', {alpha: false});
  const imgs = {};
  for (const L of LAYERS) {
    if (L.id === 'puffs') continue;
    const im = new Image();
    im.decoding = 'async';
    im.src = `assets/loading/${L.id}.webp`;
    imgs[L.id] = im;
  }

  // Cover the root with overscan. Tall screens keep the full width, pinned to the bottom, and the sky continues above.
  let s = 1, ox = 0, oy = 0, dpr = 1;
  function fit() {
    const fw = root.clientWidth || 1, fh = root.clientHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.round(fw * dpr), bh = Math.round(fh * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    const sw = fw / (W - 2*MX);
    if ((H - 2*MY) * sw >= fh) { s = Math.max(sw, fh / (H - 2*MY)); ox = (fw - W*s) / 2; oy = (fh - H*s) / 2; }
    else { s = sw; ox = (fw - W*s) / 2; oy = fh - (H - MY) * s; }
    if (actions) actions.style.bottom = Math.max(64, fh - (oy + HYRAX_TOP*s)) + 'px';
    root.style.setProperty('--lp-sky', Math.round(oy + SKY_BOTTOM*s) + 'px');
  }
  const ro = new ResizeObserver(fit); ro.observe(root); fit();

  // Input: drag/hover nudges the view; otherwise it drifts on its own. (No gyro: iOS permission prompts get in the way.)
  let tx = 0, ty = 0, cx = 0, cy = 0, lastInput = -1e9;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fromPointer = e => {
    const r = root.getBoundingClientRect();
    tx = clamp(((e.clientX - r.left) / r.width - .5) * 2, -1, 1);
    ty = clamp(((e.clientY - r.top) / r.height - .5) * 2, -1, 1);
    lastInput = performance.now();
  };
  root.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) fromPointer(e); });
  root.addEventListener('pointerdown', fromPointer);

  // Steam puff sprite, drawn once.
  const puffImg = document.createElement('canvas');
  puffImg.width = puffImg.height = 64;
  { const p = puffImg.getContext('2d'), g = p.createRadialGradient(25.6, 25.6, 0, 32, 32, 32);
    g.addColorStop(0, '#fffffff2'); g.addColorStop(.55, '#ffffff8c'); g.addColorStop(.72, '#fff0'); g.addColorStop(1, '#fff0');
    p.fillStyle = g; p.fillRect(0, 0, 64, 64); }
  const puffs = []; let nextPuff = 0;

  function draw(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = SKY_TOP; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr*s, 0, 0, dpr*s, dpr*ox, dpr*oy);
    for (const L of LAYERS) {
      const sx = -cx*L.d, sy = -cy*L.d*.6;
      if (L.id === 'puffs') {
        for (const p of puffs) {
          const k = (t - p.t0) / p.life, sz = p.sz * (.5 + k*1.4);
          ctx.globalAlpha = (k < .15 ? k/.15 : 1 - (k - .15)/.85) * .8;
          ctx.drawImage(puffImg, sx + p.x + p.dx*k + p.sz/2 - sz/2, sy + p.y - k*95 + p.sz/2 - sz/2, sz, sz);
        }
        ctx.globalAlpha = 1;
        continue;
      }
      const im = imgs[L.id];
      if (!im.complete || !im.naturalWidth) continue;
      const [x, y, w, h] = BOX[L.id], o = L.o || [.5, .5];
      ctx.save();
      ctx.translate(x + w*o[0] + sx, y + h*o[1] + sy);
      if (!reduce) anim(ctx, L.a, t, L);
      if (L.a === 'arc' && !reduce) ctx.globalAlpha = .7 + .3*Math.sin(t*3.2);
      ctx.drawImage(im, -w*o[0], -h*o[1], w, h);
      ctx.restore();
    }
  }

  // Progress shown smoothly; the real value only ever moves forward.
  let target = 0, shown = 0, finished = false, doneResolve = null, lastPct = -1;
  function loop(now) {
    if (!root.isConnected) { ro.disconnect(); return; }
    const t = now / 1000, idle = now - lastInput > 2500;
    const ax = idle ? Math.sin(t*.35)*.55 : tx, ay = idle ? Math.sin(t*.27+1)*.35 : ty;
    cx += (ax - cx) * .06; cy += (ay - cy) * .06;
    if (!reduce && t > nextPuff) {
      puffs.push({t0:t, sz:18 + Math.random()*14, x:625 + (Math.random()*24 - 12), y:951, dx:Math.random()*30 - 10, life:2.2 + Math.random()*.8});
      nextPuff = t + .55 + Math.random()*.35;
    }
    for (let i = puffs.length - 1; i >= 0; i--) if ((t - puffs[i].t0) / puffs[i].life >= 1) puffs.splice(i, 1);
    draw(t);
    if (fill) {
      const k = Math.min(1, (now - t0) / 1000 / MIN_SECS);
      const cap = 1 - Math.pow(1 - k, 2); // time floor: smooth ease-out over MIN_SECS
      const goal = Math.min(target, cap);
      shown += (goal - shown) * (finished ? .2 : .1);
      if (Math.abs(goal - shown) < .002) shown = goal;
      fill.style.transform = `scaleX(${shown.toFixed(4)})`;
      const pct = Math.round(shown * 100);
      if (label && pct !== lastPct) { lastPct = pct; label.textContent = pct + '%'; }
      if (doneResolve && shown >= 1) { const r = doneResolve; doneResolve = null; r(); }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  return {
    setProgress(p) { target = Math.max(target, Math.min(1, p)); },
    // Resolves once the gauge has visibly reached 100% (never before MIN_SECS).
    complete() {
      target = 1; finished = true;
      return shown >= 1 || !fill ? Promise.resolve() : new Promise(resolve => { doneResolve = resolve; });
    },
  };
}
