// End-of-day chest: pops up in the middle of the zoo map and flies into its
// slot in the chest dock, so the player sees where the reward went.
// If every slot is full it bounces off the dock instead.
import { icon } from "./icons.js";

const frame = () => new Promise((r) => requestAnimationFrame(r));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

async function findDock(root) {
  for (let i = 0; i < 90; i++) {
    const dock = root.querySelector(".chest-dock");
    if (dock && dock.getBoundingClientRect().width) return dock;
    await frame();
  }
  return null;
}

function center(el, base) {
  const r = el.getBoundingClientRect();
  return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width };
}

function at(p, size, scale = 1, rot = 0) {
  return `translate(${p.x - size / 2}px, ${p.y - size / 2}px) scale(${scale}) rotate(${rot}deg)`;
}

function slotEl(root, slot) {
  return root.querySelector(`.chest-dock > :nth-child(${slot + 1})`);
}

export async function flyChest({ root, type, full, slot, sound, reducedMotion }) {
  if (!type) return;
  const dock = await findDock(root);
  if (!dock) return;
  const land = () => {
    const el = full ? dock : slotEl(root, slot);
    if (!el) return;
    el.classList.remove("chest-land", "chest-full-hit");
    void el.offsetWidth;
    el.classList.add(full ? "chest-full-hit" : "chest-land");
    setTimeout(() => el.classList.remove("chest-land", "chest-full-hit"), 1300);
  };
  if (reducedMotion) return land();
  // let the camera finish swinging over to the zoo map first
  if (!full) root.dataset.chestIncoming = String(slot);
  await new Promise((r) => setTimeout(r, 450));

  const base = root.getBoundingClientRect(),
    W = base.width,
    H = base.height,
    size = W * 0.36,
    start = { x: W / 2, y: H * 0.42 },
    target = center(full ? dock : slotEl(root, slot) || dock, base),
    endScale = full ? 0.5 : Math.min(1, (target.w * 0.78) / size),
    ctrl = { x: (start.x + target.x) / 2 + W * 0.2, y: start.y - H * 0.06 };
  const path = (t) => {
    const u = 1 - t;
    return {
      x: u * u * start.x + 2 * u * t * ctrl.x + t * t * target.x,
      y: u * u * start.y + 2 * u * t * ctrl.y + t * t * target.y,
    };
  };

  const chest = document.createElement("div");
  chest.className = "chest-fly";
  chest.style.width = chest.style.height = size + "px";
  chest.innerHTML = icon("chest" + type);
  root.appendChild(chest);

  const POP = 0.34,
    N = 16,
    total = 1250,
    keys = [
      { transform: at(start, size, 0.2, -8), opacity: 0, offset: 0 },
      { transform: at(start, size, 1.15, 4), opacity: 1, offset: 0.12 },
      { transform: at(start, size, 0.96, -2), offset: 0.22 },
      { transform: at(start, size, 1.02, 0), offset: POP },
    ];
  const flight = [];
  for (let i = 1; i <= N; i++) {
    const t = ease(i / N),
      s = 1.02 + (endScale - 1.02) * t;
    flight.push({ p: path(t), s, t: i / N });
  }
  flight.forEach(({ p, s, t }) =>
    keys.push({ transform: at(p, size, s, Math.sin(t * Math.PI) * 14), offset: POP + (1 - POP) * t }),
  );
  sound?.play("place", 0.35);
  const anim = chest.animate(keys, { duration: total, easing: "linear", fill: "forwards" });

  // little sparkle trail following the chest
  const trail = [];
  for (let k = 0; k < 6; k++) {
    const dot = document.createElement("i");
    dot.className = "chest-trail";
    root.appendChild(dot);
    trail.push(dot);
    const d = 14 - k * 1.5;
    dot.animate(
      [{ transform: at(start, d), opacity: 0 }].concat(
        flight.map(({ p, t }) => ({ transform: at(p, d), opacity: (1 - k / 7) * (t < 0.9 ? 1 : 0) })),
      ),
      { duration: total * (1 - POP), delay: total * POP + k * 45, easing: "linear", fill: "both" },
    );
  }

  await anim.finished.catch(() => {});
  if (full) {
    land();
    sound?.play("busy", 0.35);
    const off = { x: target.x - W * 0.25, y: target.y - H * 0.12 },
      gone = { x: target.x - W * 0.4, y: H + size };
    await chest
      .animate(
        [
          { transform: at(target, size, endScale, 0), opacity: 1 },
          { transform: at(off, size, endScale, -40), opacity: 1, offset: 0.35 },
          { transform: at(gone, size, endScale * 0.8, -120), opacity: 0 },
        ],
        { duration: 650, easing: "cubic-bezier(.3,.6,.6,1)", fill: "forwards" },
      )
      .finished.catch(() => {});
  } else {
    sound?.play("coin", 0.35);
    delete root.dataset.chestIncoming;
    land();
  }
  chest.remove();
  trail.forEach((d) => d.remove());
  delete root.dataset.chestIncoming;
}
