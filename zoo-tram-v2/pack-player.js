// Layered-card player for Asset Studio packs (handoff/GAME-EXPORT-SPEC.md §2).
// Markup: <span class="pack-card" data-pack="<id>">…placeholder…</span>.
// When assets/manifest.json lists "<id>", the card's JSON and layer images are
// loaded lazily; once every layer is in, a canvas covers the placeholder and
// the layers move. One requestAnimationFrame loop serves every visible card.
const BASE = "./assets/";
let manifest = {};
const specs = new Map(), // id -> Promise<{size, layers, images}> | null
  mounted = new Set();
let raf = 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export async function loadPackManifest() {
  if (location.protocol === "file:") return manifest;
  try {
    const r = await fetch(BASE + "manifest.json", { cache: "no-cache" });
    if (r.ok) manifest = await r.json();
  } catch {}
  return manifest;
}
export const hasPack = (id) => !!manifest[id];
// 2.10.3 · warm every pack in the background so the shop opens with its art ready
export function preloadPacks() {
  for (const id of Object.keys(manifest)) if (!id.includes("__")) load(id);
}

// Placeholder markup the UI uses. Without Studio art it is exactly the old picture.
export const packArt = (id, placeholder) =>
  `<span class="pack-card" data-pack="${id}">${placeholder}</span>`;

function image(key) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("pack image " + key));
    img.src = BASE + manifest[key];
  });
}
function load(id) {
  if (!manifest[id]) return null;
  if (!specs.has(id))
    specs.set(
      id,
      fetch(BASE + manifest[id])
        .then((r) => r.json())
        .then(async (spec) => {
          const keys = new Set();
          for (const l of spec.layers) {
            keys.add(id + "__" + l.id);
            if (l.blink && manifest[id + "__" + l.blink]) keys.add(id + "__" + l.blink);
          }
          const images = {};
          await Promise.all([...keys].map(async (k) => (images[k] = await image(k))));
          return { id, size: spec.size, layers: spec.layers, images };
        })
        .catch(() => null),
    );
  return specs.get(id);
}

async function mount(el) {
  const id = el.dataset.pack,
    pack = await load(id);
  if (!pack || !el.isConnected || el.querySelector("canvas.pack-canvas")) return;
  const canvas = document.createElement("canvas");
  canvas.className = "pack-canvas";
  canvas.setAttribute("aria-hidden", "true");
  el.classList.add("pack-live");
  el.appendChild(canvas);
  canvas.__pack = pack;
  mounted.add(canvas);
  draw(canvas, reduced ? 0 : performance.now() / 1000);
  if (!reduced && !raf) raf = requestAnimationFrame(loop);
}

function draw(canvas, t) {
  const { size, layers, images, id } = canvas.__pack,
    [W, H] = size,
    box = canvas.parentElement.getBoundingClientRect(),
    dpr = Math.min(devicePixelRatio || 1, 2);
  if (!box.width) return;
  // fit the card inside its box like object-fit: contain
  const s = Math.min(box.width / W, box.height / H) || box.width / W,
    cw = Math.round(W * s * dpr),
    ch = Math.round(H * s * dpr);
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
    canvas.style.width = W * s + "px";
    canvas.style.height = H * s + "px";
  }
  const ctx = canvas.getContext("2d"),
    k = cw / W;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  for (const l of layers) {
    const ph = (2 * Math.PI * (t + (l.delay || 0))) / (l.speed || 3),
      [px, py] = l.pivot || [W / 2, H / 2];
    let img = images[id + "__" + l.id];
    if (l.blink && images[id + "__" + l.blink] && t % (l.blinkEvery || 4) < 0.12)
      img = images[id + "__" + l.blink];
    if (!img) continue;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.globalAlpha = 1;
    const anim = reduced ? "none" : l.anim;
    if (anim === "breathe") {
      ctx.translate(px, py);
      ctx.scale(1, 1 + (l.amount || 0.02) * Math.sin(ph));
      ctx.translate(-px, -py);
    } else if (anim === "bob") {
      ctx.translate(0, (l.px || 6) * Math.sin(ph));
    } else if (anim === "sway") {
      ctx.translate(px, py);
      ctx.rotate(((l.deg || 2) * Math.sin(ph) * Math.PI) / 180);
      ctx.translate(-px, -py);
    } else if (anim === "float") {
      ctx.translate(0, (l.px || 6) * Math.sin(ph));
      ctx.translate(px, py);
      ctx.rotate(((l.deg || 2) * Math.sin(ph + Math.PI / 2) * Math.PI) / 180);
      ctx.translate(-px, -py);
    } else if (anim === "twinkle") {
      const min = l.min ?? 0.45;
      ctx.globalAlpha = min + (1 - min) * (0.5 + 0.5 * Math.sin(ph));
    }
    ctx.drawImage(img, 0, 0, W, H);
  }
  ctx.globalAlpha = 1;
}

function loop() {
  raf = 0;
  const t = performance.now() / 1000;
  let any = false;
  for (const c of mounted) {
    if (!c.isConnected) {
      mounted.delete(c);
      continue;
    }
    if (!c.offsetParent) continue; // hidden: skip, keep listening
    const r = c.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    any = true;
    draw(c, t);
  }
  if (any || mounted.size) raf = requestAnimationFrame(any ? loop : idle);
}
// nothing on screen: check again a few times a second instead of every frame
function idle() {
  raf = 0;
  setTimeout(() => {
    if (!raf && mounted.size) raf = requestAnimationFrame(loop);
  }, 250);
}

export function watchPacks(root) {
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    if (node.matches?.("[data-pack]")) mount(node);
    node.querySelectorAll?.("[data-pack]").forEach(mount);
  };
  new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach(scan))).observe(root, {
    childList: true,
    subtree: true,
  });
  scan(root);
}
