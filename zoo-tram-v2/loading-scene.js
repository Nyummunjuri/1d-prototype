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
const SKY_TOP = '#58e3fd';

function anim(a, t, L) {
  const ph = L.ph || 0, s = L.s || 1;
  switch (a) {
    case 'cloud': return `translateX(${Math.sin(t*.12+ph)*16}px)`;
    case 'giraffe': return `rotate(${Math.sin(t*1.1)*1.4}deg)`;
    case 'lion': return `translateY(${Math.sin(t*1.7)*9}px) rotate(${Math.sin(t*1.7+.6)*2.2}deg)`;
    case 'steak': return `translateY(${Math.sin(t*1.7+.9)*7}px) rotate(${Math.sin(t*2.3)*9}deg)`;
    case 'raccoon': return `scale(${1+Math.sin(t*2.6)*.012},${1-Math.sin(t*2.6)*.02})`;
    case 'tram': return `translateY(${-Math.abs(Math.sin(t*5.5))*3}px) rotate(${Math.sin(t*5.5)*.35}deg)`;
    case 'hyrax': return `scale(1,${1+Math.sin(t*1.9)*.018})`;
    case 'leaf': return `rotate(${s*(Math.sin(t*.9+ph)*3+Math.sin(t*2.3+ph*2)*.8)}deg)`;
    case 'bush': return `skewX(${Math.sin(t*1.1)*2}deg)`;
  }
  return '';
}

// Builds the scene inside `root` (the #loading cover). Returns {setProgress, complete}.
export function mountLoadingScene(root, {actions, fill, label} = {}) {
  const MIN_SECS = 2; // the gauge always takes at least this long, even when files arrive instantly
  const t0 = performance.now();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const view = document.createElement('div');
  view.className = 'lp-view';
  view.setAttribute('aria-hidden', 'true');
  const stage = document.createElement('div');
  stage.className = 'lp-stage';
  view.appendChild(stage);
  root.prepend(view);
  const els = [];
  let puffBox;
  for (const L of LAYERS) {
    let el;
    if (L.id === 'puffs') {
      el = document.createElement('div');
      el.style.cssText = `left:0;top:0;width:${W}px;height:${H}px`;
      puffBox = el;
    } else if (L.id === 'sky') {
      el = document.createElement('div');
      el.style.cssText = `left:0;top:-1200px;width:${W}px;height:${H+1200}px;background:${SKY_TOP}`;
      const im = new Image();
      im.src = 'assets/loading/sky.webp'; im.alt = ''; im.draggable = false;
      im.style.cssText = `position:absolute;left:0;top:1200px;width:${W}px;height:${H}px`;
      el.appendChild(im);
    } else {
      const [x, y, w, h] = BOX[L.id];
      el = new Image();
      el.src = `assets/loading/${L.id}.webp`; el.alt = ''; el.draggable = false;
      el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      if (L.o) el.style.transformOrigin = `${L.o[0]*100}% ${L.o[1]*100}%`;
    }
    el.classList.add('lp-layer');
    stage.appendChild(el);
    els.push({L, el});
  }
  // Cover the root with overscan. Tall screens keep the full width, pinned to the bottom, and the sky continues above.
  let s = 1, oy = 0;
  function fit() {
    const fw = root.clientWidth || 1, fh = root.clientHeight || 1;
    const sw = fw / (W - 2*MX);
    let ox;
    if ((H - 2*MY) * sw >= fh) { s = Math.max(sw, fh / (H - 2*MY)); ox = (fw - W*s) / 2; oy = (fh - H*s) / 2; }
    else { s = sw; ox = (fw - W*s) / 2; oy = fh - (H - MY) * s; }
    stage.style.transform = `translate(${ox}px,${oy}px) scale(${s})`;
    if (actions) actions.style.bottom = Math.max(64, fh - (oy + HYRAX_TOP*s)) + 'px';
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

  // Progress shown smoothly; the real value only ever moves forward.
  let target = 0, shown = 0, finished = false, doneResolve = null, lastPct = -1;
  const puffs = []; let nextPuff = 0;
  function loop(now) {
    if (!root.isConnected) { ro.disconnect(); return; }
    const t = now / 1000, idle = now - lastInput > 2500;
    const ax = idle ? Math.sin(t*.35)*.55 : tx, ay = idle ? Math.sin(t*.27+1)*.35 : ty;
    cx += (ax - cx) * .06; cy += (ay - cy) * .06;
    for (const {L, el} of els) {
      const extra = reduce ? '' : anim(L.a, t, L);
      if (L.a === 'arc') el.style.opacity = reduce ? 1 : (.7 + .3*Math.sin(t*3.2));
      el.style.transform = `translate3d(${(-cx*L.d).toFixed(2)}px,${(-cy*L.d*.6).toFixed(2)}px,0) ${extra}`;
    }
    if (!reduce && t > nextPuff) {
      const p = document.createElement('div'); p.className = 'lp-puff';
      const sz = 18 + Math.random()*14; p.style.width = p.style.height = sz + 'px';
      puffBox.appendChild(p);
      puffs.push({el:p, t0:t, x:625 + (Math.random()*24 - 12), y:951, dx:Math.random()*30 - 10, life:2.2 + Math.random()*.8});
      nextPuff = t + .55 + Math.random()*.35;
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i], k = (t - p.t0) / p.life;
      if (k >= 1) { p.el.remove(); puffs.splice(i, 1); continue; }
      p.el.style.transform = `translate(${p.x + p.dx*k}px,${p.y - k*95}px) scale(${.5 + k*1.4})`;
      p.el.style.opacity = (k < .15 ? k/.15 : 1 - (k - .15)/.85) * .8;
    }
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
