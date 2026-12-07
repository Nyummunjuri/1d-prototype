// FTUE training gains, style B (agreed 7 Dec 2026): while the session runs,
// small stat icons fly from the alpaca into the stat cell; each landing adds +1
// (the cell bumps and a tick plays). Every stat finishes exactly when the timer
// does, so a +8 stat lands more slowly than a +22 one. At the end a stamp drops:
// "+22 POWER!".
import { STAT_NAMES } from "../data/catalog.js";

let css = false;
function addCss() {
  if (css) return;
  css = true;
  const s = document.createElement("style");
  s.textContent = `
  .gfx-fly{position:fixed;z-index:60;width:34px;height:34px;margin:-17px 0 0 -17px;pointer-events:none;filter:drop-shadow(0 3px 3px #0004)}
  .gfx-bump{animation:gfxBump .28s ease-out}
  @keyframes gfxBump{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}
  .gfx-ring{position:absolute;inset:-4px;border-radius:18px;border:4px solid #8fe43a;pointer-events:none;animation:gfxRing .45s ease-out forwards}
  @keyframes gfxRing{from{opacity:.9;transform:scale(.85)}to{opacity:0;transform:scale(1.15)}}
  .gfx-stamp{position:fixed;z-index:61;left:50%;pointer-events:none;font:max(26px,9vh)/1 Lilita,sans-serif;color:#fff;white-space:nowrap;
    -webkit-text-stroke:max(5px,1.4vh) #2f7d12;paint-order:stroke fill;text-shadow:0 .8vh 0 #1f5a0c;animation:gfxStamp .9s cubic-bezier(.2,1.6,.4,1) forwards}
  @keyframes gfxStamp{0%{transform:translate(-50%,0) scale(2.4) rotate(-8deg);opacity:0}35%{transform:translate(-50%,0) scale(.92) rotate(-4deg);opacity:1}
    55%{transform:translate(-50%,0) scale(1.06) rotate(-4deg)}100%{transform:translate(-50%,0) scale(1) rotate(-4deg);opacity:1}}`;
  document.head.append(s);
}

export function startGainFx(strip, gains, sound) {
  addCss();
  strip.preview(gains);
  const cells = strip.cells;
  const total = gains.map((g) => g || 0);
  const shown = total.map(() => 0);
  const flying = total.map(() => 0);
  let stamped = false, stampAt = 0;
  const show = (i) => {
    const c = cells[i];
    c.plus.textContent = `+${shown[i]}`;
    c.nv.textContent = String(c.val + shown[i]);
  };
  total.forEach((g, i) => g > 0 && show(i));

  function launch(i) {
    const cell = cells[i].c;
    const to = cell.getBoundingClientRect();
    const fly = document.createElement("img");
    fly.className = "gfx-fly";
    fly.src = `./img/feature/stat-${STAT_NAMES[i].toLowerCase()}.webp`;
    // The alpaca sits left of centre in the training camera.
    const sx = innerWidth * (0.33 + Math.random() * 0.08);
    const sy = innerHeight * (0.48 + Math.random() * 0.1);
    const ex = to.left + to.width / 2, ey = to.top + to.height * 0.3;
    const mx = (sx + ex) / 2, my = Math.min(sy, ey) - innerHeight * 0.22;
    fly.style.left = sx + "px";
    fly.style.top = sy + "px";
    document.body.append(fly);
    flying[i]++;
    const a = fly.animate(
      [
        { transform: "translate(0,0) scale(.4)", opacity: 0 },
        { transform: `translate(${mx - sx}px,${my - sy}px) scale(1.25)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${ex - sx}px,${ey - sy}px) scale(.8)`, opacity: 1 },
      ],
      { duration: 620, easing: "cubic-bezier(.3,.1,.6,1)" },
    );
    a.onfinish = () => {
      fly.remove();
      flying[i]--;
      shown[i]++;
      show(i);
      cell.classList.remove("gfx-bump");
      void cell.offsetWidth;
      cell.classList.add("gfx-bump");
      const ring = document.createElement("i");
      ring.className = "gfx-ring";
      cell.append(ring);
      setTimeout(() => ring.remove(), 460);
      sound?.tick?.();
    };
  }

  function stamp() {
    stamped = true;
    stampAt = performance.now();
    let best = 0;
    total.forEach((g, i) => g > total[best] && (best = i));
    const el = document.createElement("div");
    el.className = "gfx-stamp";
    el.textContent = `+${total[best]} ${STAT_NAMES[best].toUpperCase()}!`;
    const r = cells[best].c.getBoundingClientRect();
    el.style.top = Math.max(8, r.top - innerHeight * 0.2) + "px";
    document.body.append(el);
    sound?.pass?.();
    setTimeout(() => el.remove(), 1600);
  }

  return {
    // p: session progress 0..1. Each stat's count follows its own share of p.
    step(p) {
      const q = Math.max(0, Math.min(1, p));
      total.forEach((g, i) => {
        if (!g) return;
        const want = Math.floor(g * q + 1e-6);
        while (shown[i] + flying[i] < want) launch(i);
      });
      const all = total.every((g, i) => shown[i] >= g);
      if (q >= 1 && all && !stamped) stamp();
    },
    // The screen may leave once every icon has landed and the stamp was seen.
    done() {
      return stamped && performance.now() - stampAt > 1100;
    },
  };
}
