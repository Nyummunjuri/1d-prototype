// Hurdle Hop — standalone runner for Alpaca Go (Breeders' Association practice track).
// 3 lanes, the player steers: change lane, JUMP hurdles and holes, DUCK under bars.
// Stats do not matter; hands decide the place.
//
// Integration contract (do not change): see README.md
//   startHurdleHop(root, opts) -> Promise<{ place, hits, time }>
//
// Art: every visible piece is listed in ART and drawn ONLY through drawArt().
// A piece with a file in assets/manifest.json is drawn from that file,
// otherwise from its code placeholder below. Text is never baked into art.

export const W = 844, H = 390; // design size (landscape phone)
const LANE_Y = [205, 262, 319]; // feet line of each lane
const TRACK = 10800; // world units, about 35 s (with the speed ramp below)
// 7 Dec: the race speeds up from 1.0x at the start to 1.35x at the line (rivals too),
// so the gaps between obstacles get shorter in time and the end is the hardest part.
const RAMP = 0.35;
const ramp = (x) => 1 + RAMP * Math.min(1, Math.max(0, x / TRACK));
const PLAYER_SCALE = 1.2; // the player reads bigger than the rivals and the obstacles
const BASE = 265; // units per second
const PLAYER_X = 190;

// ---------------------------------------------------------------- ART registry
export const ART = [
  // background layers (back to front)
  { id: "bg_sky", w: 844, h: 160, type: "art", use: "pastel stadium stands and sky, scrolls slowly", fit: "cover" },
  { id: "bg_grass", w: 844, h: 240, type: "art", use: "grass field under the lanes", fit: "cover" },
  { id: "deco_pine", w: 60, h: 98, type: "art", use: "rounded park tree beside the stadium, scrolls (parallax)", anchor: [30, 98] },
  { id: "deco_bunting", w: 60, h: 20, type: "art", use: "continuous cream stadium curb, repeats" },
  { id: "track_lane", w: 120, h: 56, type: "art", use: "one tile of coral rubber running track, repeats along x", frames: ["light", "dark"] },
  { id: "track_finish", w: 28, h: 168, type: "art", use: "chequered finish line across all 3 lanes" },
  // obstacles and pickups (feet anchor = lane feet line)
  { id: "obs_hurdle", w: 75.6, h: 94.5, type: "art", use: "hurdle: JUMP over it", anchor: [37.8,72.9] },
  { id: "obs_bar", w: 86.4, h: 106.2, type: "art", use: "low bar: DUCK under it", anchor: [43.2,84.6] },
  { id: "obs_hole", w: 100.8, h: 43.2, type: "art", use: "flat tire in the lane: JUMP over it", anchor: [50.4,21.6] },
  { id: "obs_mud", w: 113.4, h: 43.2, type: "art", use: "mud puddle: slows you unless you jump", anchor: [56.7,21.6] },
  { id: "pad_boost", w: 72, h: 28, type: "art", use: "blue boost pad on the lane", anchor: [36, 16] },
  { id: "item_carrot", w: 30, h: 30, type: "art", use: "carrot pickup = carrot dash", anchor: [15, 26] },
  // runners: body is code-animated; the head is a separate piece per coat
  { id: "char_alpaca_body", w: 60, h: 46, type: "art", use: "alpaca body seen from the side, running right",
    frames: ["run1", "run2", "jump", "duck"], anchor: [30, 42] },
  ...Array.from({ length: 12 }, (_, i) => ({ id: `char_alpaca_body_${i + 1}`, w: 60, h: 46, type: "art", use: `alpaca body matching head coat ${i + 1}`, frames: ["run1", "run2", "jump", "duck"], anchor: [30, 42] })),
  ...Array.from({ length: 12 }, (_, i) => ({ id: `char_head_${i + 1}`, w: 40, h: 40, type: "art", use: `alpaca head, coat ${i + 1}`, anchor: [20, 34] })),
  { id: "fx_dust", w: 26, h: 18, type: "art", use: "dust puff behind running feet / landing", anchor: [13, 14] },
  { id: "fx_hit", w: 44, h: 44, type: "art", use: "star burst when you hit an obstacle", anchor: [22, 22] },
  { id: "fx_speed", w: 44, h: 26, type: "art", use: "speed lines behind the alpaca during a boost", anchor: [44, 13] },
  { id: "fx_shadow", w: 46, h: 12, type: "art", use: "soft shadow under a runner", anchor: [23, 6] },
  // HUD
  { id: "ui_progress", w: 544, h: 18, type: "ui", use: "race progress bar at the top", nine: [9, 9, 9, 9] },
  { id: "ui_progress_dot", w: 22, h: 22, type: "ui", use: "runner marker on the progress bar (tinted per runner)" },
  { id: "icon_finish_flag", w: 30, h: 30, type: "ui", use: "flag at the right end of the progress bar" },
  { id: "btn_lane_up", w: 70, h: 52, type: "ui", use: "touch button: move up a lane (left side)" },
  { id: "btn_lane_down", w: 70, h: 52, type: "ui", use: "touch button: move down a lane (left side)" },
  { id: "btn_jump", w: 72, h: 72, type: "ui", use: "touch button JUMP (right side, label drawn by code)", frames: ["up", "pressed"] },
  { id: "btn_duck", w: 72, h: 72, type: "ui", use: "touch button DUCK (right side, label drawn by code)", frames: ["up", "pressed"] },
];
const ART_BY_ID = Object.fromEntries(ART.map((a) => [a.id, a]));

// --------------------------------------------------------------- code placeholders
// Each draws its piece inside its own box (origin = box top-left, size w x h).
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ell = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
const COATS = ["#f3ede2", "#c9a27a", "#e9d38a", "#b8a4e8", "#f2c1d4", "#8a5a3c", "#cfd8dc", "#ffd27f", "#9fd4ff", "#a6e08c", "#ffb3a4", "#5c5c6e"];

const DRAW = {
  bg_sky(g, w, h) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7cc6f5"); gr.addColorStop(1, "#cdeeff");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e3f4ff"; g.beginPath(); g.moveTo(0, h); g.lineTo(140, 80); g.lineTo(280, h); g.lineTo(420, 70); g.lineTo(600, h); g.lineTo(730, 90); g.lineTo(w, h); g.closePath(); g.fill();
  },
  bg_grass(g, w, h) { g.fillStyle = "#6cc04a"; g.fillRect(0, 0, w, h); g.fillStyle = "#5fb33f"; g.fillRect(0, 0, w, 10); },
  deco_pine(g, w, h) { g.fillStyle = "#6a4522"; g.fillRect(w / 2 - 4, h - 16, 8, 16); g.fillStyle = "#2f8f3a"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(w / 2, 4 + i * 22); g.lineTo(w - 4 - i * 2, 40 + i * 22); g.lineTo(4 + i * 2, 40 + i * 22); g.closePath(); g.fill(); } },
  deco_bunting(g, w) { ["#2d3f7a", "#ffcf3a", "#fff"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(i * 20, 0); g.lineTo(i * 20 + 18, 0); g.lineTo(i * 20 + 9, 18); g.closePath(); g.fill(); }); },
  track_lane(g, w, h, f) { g.fillStyle = f === "dark" ? "#d9a86a" : "#e3b77c"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff6"; for (let x = 0; x < w; x += 32) g.fillRect(x, h - 2, 18, 2); },
  track_finish(g, w, h) { for (let r = 0; r < h / 14; r++) for (let c = 0; c < 2; c++) { g.fillStyle = (r + c) % 2 ? "#fff" : "#222"; g.fillRect(c * 14, r * 14, 14, 14); } },
  obs_hurdle(g) { g.fillStyle = "#fff"; g.fillRect(4, 6, 6, 40); g.fillRect(24, 6, 6, 40); g.fillStyle = "#e0557a"; g.fillRect(0, 6, 34, 9); g.fillRect(0, 22, 34, 9); },
  obs_bar(g) { g.fillStyle = "#6a4522"; g.fillRect(4, 0, 6, 64); g.fillRect(42, 0, 6, 64); g.fillStyle = "#f5a51c"; g.fillRect(0, 2, 52, 10); },
  obs_hole(g, w, h) { ell(g, w / 2, h / 2 + 2, w / 2 - 2, h / 2 - 3, "#4a2f1a"); ell(g, w / 2, h / 2 + 4, w / 2 - 8, h / 2 - 7, "#2a1a0e"); },
  obs_mud(g, w, h) { ell(g, w / 2, h / 2 + 2, w / 2 - 2, h / 2 - 3, "#8a5a3c"); ell(g, w / 2 - 10, h / 2, 14, 5, "#a9744f"); },
  pad_boost(g, w, h) { ell(g, w / 2, h / 2 + 2, w / 2 - 2, h / 2 - 3, "#45b6ff"); g.strokeStyle = "#fff"; g.lineWidth = 4; g.lineCap = "round"; for (const dx of [-8, 8]) { g.beginPath(); g.moveTo(w / 2 + dx - 6, 8); g.lineTo(w / 2 + dx + 2, 16); g.lineTo(w / 2 + dx - 6, 24); g.stroke(); } },
  item_carrot(g) { g.fillStyle = "#ff8a1f"; g.beginPath(); g.moveTo(15, 28); g.lineTo(7, 10); g.lineTo(23, 10); g.closePath(); g.fill(); g.fillStyle = "#4bc021"; g.fillRect(12, 2, 3, 9); g.fillRect(16, 3, 3, 8); },
  char_alpaca_body(g, w, h, f) {
    const sq = f === "duck" ? 0.6 : 1, leg = f === "run1" ? 6 : f === "run2" ? -6 : 0;
    g.fillStyle = "#f3ede2"; g.beginPath(); g.ellipse(30, 42 - 18 * sq, 24, 17 * sq, 0, 0, 7); g.fill();
    if (f === "jump") { g.fillRect(12, 34, 6, 8); g.fillRect(40, 34, 6, 8); }
    else { g.fillRect(14 + leg, 34, 6, 12); g.fillRect(38 - leg, 34, 6, 12); }
  },
  char_head(g, w, h, f, coat) { ell(g, 20, 22, 15, 16, COATS[(coat - 1) % 12]); ell(g, 22, 25, 8, 7, "#fff5e8"); g.fillStyle = "#2a1a0e"; g.fillRect(17, 21, 3, 3); g.fillRect(25, 21, 3, 3); },
  fx_dust(g, w, h) { ell(g, 8, 10, 7, 6, "#fff9"); ell(g, 17, 8, 8, 7, "#fffb"); },
  fx_hit(g, w, h) { g.fillStyle = "#ffcf3a"; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 9 : 21, a = (i / 16) * Math.PI * 2; g.lineTo(22 + Math.cos(a) * r, 22 + Math.sin(a) * r); } g.closePath(); g.fill(); },
  fx_speed(g, w, h) { g.strokeStyle = "#fff"; g.lineWidth = 3; g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(40 - i * 6, 4 + i * 9); g.lineTo(6 - i * 2, 4 + i * 9); g.stroke(); } },
  fx_shadow(g, w, h) { ell(g, w / 2, h / 2, w / 2, h / 2, "#0003"); },
  ui_progress(g, w, h) { g.fillStyle = "#fffc"; rr(g, 0, 0, w, h, h / 2); g.fill(); },
  ui_progress_dot(g, w, h) { ell(g, w / 2, h / 2, w / 2, h / 2, "#fff"); ell(g, w / 2, h / 2, w / 2 - 3, h / 2 - 3, "#8f6cd8"); },
  icon_finish_flag(g) { g.fillStyle = "#6a4522"; g.fillRect(5, 2, 3, 26); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.fillStyle = (r + c) % 2 ? "#fff" : "#222"; g.fillRect(8 + c * 5, 3 + r * 5, 5, 5); } },
  btn_lane_up(g, w, h) { g.fillStyle = "#1f86e6"; rr(g, 0, 0, w, h, 22); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2, 12); g.lineTo(w / 2 + 14, 36); g.lineTo(w / 2 - 14, 36); g.closePath(); g.fill(); },
  btn_lane_down(g, w, h) { g.fillStyle = "#1f86e6"; rr(g, 0, 0, w, h, 22); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2 + 14, 16); g.lineTo(w / 2 - 14, 16); g.closePath(); g.fill(); },
  btn_jump(g, w, h, f) { ell(g, w / 2, h / 2 + 3, w / 2, h / 2 - 3, "#2c7d14"); ell(g, w / 2, h / 2 + (f === "pressed" ? 3 : 0), w / 2, h / 2 - 3, "#3fa91e"); },
  btn_duck(g, w, h, f) { ell(g, w / 2, h / 2 + 3, w / 2, h / 2 - 3, "#c25e0c"); ell(g, w / 2, h / 2 + (f === "pressed" ? 3 : 0), w / 2, h / 2 - 3, "#ef7a1c"); },
};
function drawCode(g, id, frame) {
  const a = ART_BY_ID[id];
  if (id.startsWith("char_alpaca_body_")) return drawArt(g, "char_alpaca_body", 30, 42, { frame });
  if (id.startsWith("char_head_")) return DRAW.char_head(g, a.w, a.h, frame, +id.slice(10));
  DRAW[id]?.(g, a.w, a.h, frame);
}

// --------------------------------------------------------------- file override
const files = new Map(); // key -> HTMLImageElement (loaded)
const keyOf = (id, frame) => (frame ? `${id}_${frame}` : id);
let manifestBase = "./assets/";
export async function loadManifest(base = "./assets/") {
  manifestBase = base;
  if (location.protocol === "file:") return; // no fetch from file:// (CORS); code art only
  let list = {};
  try { list = await (await fetch(base + "manifest.json")).json(); } catch { return; }
  for (const [key, file] of Object.entries(list)) {
    const img = new Image();
    img.onload = () => files.set(key, img); // swap in when ready, never block
    img.src = base + file;
  }
}

// drawArt(g, id, x, y, {frame, scale, rot, alpha, tint})
// x, y = where the piece's anchor goes (anchor defaults to the box top-left).
export function drawArt(g, id, x, y, o = {}) {
  const a = ART_BY_ID[id];
  if (!a) return;
  const [ax, ay] = a.anchor || [0, 0];
  const s = o.scale ?? 1, w = o.w ?? a.w, h = o.h ?? a.h;
  g.save();
  g.translate(x, y);
  if (o.rot) g.rotate(o.rot);
  if (o.alpha != null) g.globalAlpha *= o.alpha;
  g.scale(s * (w / a.w), s * (h / a.h));
  g.translate(-ax, -ay);
  const img = files.get(keyOf(id, o.frame)) || files.get(id);
  if (img) {
    // default: fit inside the box, bottom-centre aligned so feet stay on the line
    // fit "cover" (backgrounds) fills the box and crops; others fit inside
    const k = (a.fit === "cover" ? Math.max : Math.min)(a.w / img.naturalWidth, a.h / img.naturalHeight);
    const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
    if (a.fit === "cover") { g.beginPath(); g.rect(0, 0, a.w, a.h); g.clip(); g.drawImage(img, (a.w - iw) / 2, (a.h - ih) / 2, iw, ih); }
    else g.drawImage(img, (a.w - iw) / 2, a.h - ih, iw, ih);
  } else drawCode(g, id, o.frame);
  g.restore();
}

// export hook for Asset Studio / Codex
window.__ART = {
  list: ART,
  render(id, frame, scale = 2) {
    const a = ART_BY_ID[id];
    const c = document.createElement("canvas");
    c.width = a.w * scale; c.height = a.h * scale;
    const g = c.getContext("2d"); g.scale(scale, scale);
    const [ax, ay] = a.anchor || [0, 0];
    drawArt(g, id, ax, ay, { frame });
    return c.toDataURL("image/png");
  },
};

// --------------------------------------------------------------- the race
const RIVALS = [
  { name: "George", coat: 2, tint: "#3fa91e", pace: 0.985 },
  { name: "Maple", coat: 8, tint: "#f5a51c", pace: 0.955 },
  { name: "Sunny", coat: 5, tint: "#e0557a", pace: 0.94 },
  { name: "Cocoa", coat: 6, tint: "#8a5a3c", pace: 0.9 },
];
const ord = (n) => ["1st", "2nd", "3rd", "4th", "5th"][n - 1];

function makeCourse(rand) {
  const out = [];
  let x = 900;
  while (x < TRACK - 500) {
    const r = rand(), lane = Math.floor(rand() * 3);
    const t = r < 0.26 ? "hurdle" : r < 0.44 ? "bar" : r < 0.58 ? "hole" : r < 0.7 ? "mud" : r < 0.88 ? "boost" : "item";
    out.push({ x, lane, t });
    if (rand() < 0.55) out.push({ x: x + 40, lane: (lane + 1 + Math.floor(rand() * 2)) % 3, t: ["hurdle", "bar", "hole", "boost"][Math.floor(rand() * 4)] });
    x += 430 + rand() * 330;
  }
  return out;
}
const OBS_ART = { hurdle: "obs_hurdle", bar: "obs_bar", hole: "obs_hole", mud: "obs_mud", boost: "pad_boost", item: "item_carrot" };

/**
 * startHurdleHop(root, opts) -> Promise<{place, hits, time}>
 * root: an empty element; the race fills it and removes itself at the end.
 * opts.runner: { name, coat }  (coat 1-12 picks char_head_<coat>)
 * opts.rivals: optional list like RIVALS
 * opts.assets: base path of assets/ (default "./assets/")
 * opts.onSound(name): optional, called with "jump" | "hit" | "boost" | "finish"
 */
export function startHurdleHop(root, opts = {}) {
  const runner = opts.runner || { name: "Starry", coat: 4 };
  const rivals = (opts.rivals || RIVALS).map((r, i) => ({ ...r, x: 0, wob: Math.random() * 6, lane: i % 3 }));
  loadManifest(opts.assets || "./assets/");
  const sound = (n) => { try { opts.onSound?.(n); } catch {} };

  root.classList.add("hh-root");
  const canvas = document.createElement("canvas");
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.className = "hh-canvas";
  root.append(canvas);
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  const S = { t: -3, x: 0, lane: 1, y: LANE_Y[1], air: 0, duck: 0, slow: 0, boost: 0, flash: 0, msg: "", msgT: 0, obs: makeCourse(Math.random), done: false, last: performance.now(), hits: 0, press: { j: 0, d: 0 } };
  const lane = (d) => { if (S.t >= 0 && !S.done) S.lane = Math.max(0, Math.min(2, S.lane + d)); };
  const jump = () => { S.press.j = 0.15; if (S.t >= 0 && !S.done && S.air <= 0) { S.air = 0.62; S.duck = 0; sound("jump"); } };
  const duck = () => { S.press.d = 0.15; if (S.t >= 0 && !S.done && S.air <= 0) S.duck = 0.6; };
  const say = (m) => { S.msg = m; S.msgT = 0.9; };
  const stumble = (m) => { S.slow = 1.25; S.flash = 0.3; S.hits++; say(m); sound("hit"); };

  // touch: buttons are drawn on the canvas; hit areas in design pixels
  const BTN = [
    // 7 Dec: smaller, hugging the screen edges and see-through, so obstacles coming in on
    // the bottom lane are not hidden behind them (hit areas stay generous, see onDown).
    { id: "btn_lane_up", x: 8, y: 250, w: 56, h: 42, fn: () => lane(-1) },
    { id: "btn_lane_down", x: 8, y: 304, w: 56, h: 42, fn: () => lane(1) },
    { id: "btn_duck", x: 712, y: 318, w: 60, h: 60, fn: duck, label: "DUCK", k: "d" },
    { id: "btn_jump", x: 778, y: 318, w: 60, h: 60, fn: jump, label: "JUMP", k: "j" },
  ];
  const toDesign = (e) => { const b = canvas.getBoundingClientRect(); const k = Math.min(b.width / W, b.height / H); const ox = (b.width - W * k) / 2, oy = (b.height - H * k) / 2; return [(e.clientX - b.left - ox) / k, (e.clientY - b.top - oy) / k]; };
  const onDown = (e) => {
    e.preventDefault();
    const [x, y] = toDesign(e);
    // generous hit areas (14px around each button); if two overlap, the nearest centre wins
    let best = null, bd = 1e9;
    for (const b of BTN) {
      if (x < b.x - 14 || x > b.x + b.w + 14 || y < b.y - 14 || y > b.y + b.h + 14) continue;
      const d = Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h / 2));
      if (d < bd) { bd = d; best = b; }
    }
    best?.fn();
  };
  const onKey = (e) => { if (e.key === "ArrowUp") lane(-1); else if (e.key === "ArrowDown") lane(1); else if (e.key === " " || e.key === "w") jump(); else if (e.key === "s" || e.key === "Shift") duck(); };
  canvas.addEventListener("pointerdown", onDown);
  addEventListener("keydown", onKey);

  let raf = 0, resolveDone;
  const done = new Promise((r) => (resolveDone = r));

  function tick(now) {
    const dt = Math.min(0.15, (now - S.last) / 1000);
    S.last = now; S.t += dt;
    S.press.j = Math.max(0, S.press.j - dt); S.press.d = Math.max(0, S.press.d - dt);
    if (S.t >= 0 && !S.done) {
      let v = BASE * ramp(S.x);
      if (S.slow > 0) v *= 0.42; else if (S.boost > 0) v *= 1.5;
      const before = S.x;
      S.x += v * dt;
      for (const mark of [1 / 3, 2 / 3]) if (before < TRACK * mark && S.x >= TRACK * mark) { say("Faster!"); sound("boost"); }
      for (const k of ["air", "duck", "slow", "boost", "flash", "msgT"]) S[k] = Math.max(0, S[k] - dt);
      for (const o of S.obs) {
        if (o.hit || o.lane !== S.lane || o.x < before || o.x > S.x) continue;
        o.hit = true;
        const up = S.air > 0, low = S.duck > 0;
        if (o.t === "hurdle" && !up) stumble("Ouch! Jump the hurdle");
        else if (o.t === "bar" && !low) stumble("Bonk! Duck under the bar");
        else if (o.t === "hole" && !up) stumble("Oops! Jump the hole");
        else if (o.t === "mud" && !up) { S.slow = 1.0; say("Sticky mud!"); }
        else if (o.t === "boost" && !up) { S.boost = 1.6; say("Boost!"); sound("boost"); }
        else if (o.t === "item") { S.boost = 2.4; say("Carrot dash!"); sound("boost"); }
      }
      for (const r of rivals) {
        if (r.x >= TRACK) continue;
        r.wob += dt;
        r.x += BASE * ramp(r.x) * r.pace * (1 + 0.08 * Math.sin(r.wob * 1.7)) * dt;
        if (r.x >= TRACK && r.at == null) r.at = S.t;
      }
      if (S.x >= TRACK || S.t > 120) finish();
    }
    S.y += (LANE_Y[S.lane] - S.y) * Math.min(1, dt * 14);
    draw();
    if (!S.done) raf = requestAnimationFrame(tick);
  }
  function finish() {
    S.done = true;
    sound("finish");
    const place = 1 + rivals.filter((r) => r.at != null).length;
    cancelAnimationFrame(raf);
    removeEventListener("keydown", onKey);
    draw();
    setTimeout(() => { canvas.remove(); root.classList.remove("hh-root"); resolveDone({ place, hits: S.hits, time: +S.t.toFixed(1) }); }, 900);
  }

  function text(t, x, y, size, fill = "#fff", align = "center") {
    g.font = `${size}px Lilita, sans-serif`; g.textAlign = align; g.lineJoin = "round";
    g.strokeStyle = "#2d3f7a"; g.lineWidth = Math.max(3, size / 6); g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y);
  }
  function drawRunner(x, feetY, coat, frame, scale = 1) {
    drawArt(g, "fx_shadow", x, feetY + 2, { scale });
    drawArt(g, `char_alpaca_body_${coat}`, x, feetY, { frame, scale });
    const headY = feetY - (frame === "duck" ? 24 : 34) * scale;
    drawArt(g, `char_head_${coat}`, x + 18 * scale, headY, { scale });
  }

  function draw() {
    const cam = S.x - PLAYER_X;
    g.clearRect(0, 0, W, H);
    // backdrop: sky (slow), grass, trees (parallax), bunting
    const skyX = -((cam * 0.05) % W);
    drawArt(g, "bg_sky", skyX, 0); drawArt(g, "bg_sky", skyX + W, 0);
    drawArt(g, "bg_grass", 0, 150);
    for (let i = 0; i < 4; i++) { const px = ((i * 260 - cam * 0.25) % (W + 260) + W + 260) % (W + 260) - 60; drawArt(g, "deco_pine", px, 150, { scale: 0.5 }); }
    for (let i = 0; i < 16; i++) { const bx = ((i * 60 - cam * 0.5) % (W + 60) + W + 60) % (W + 60) - 30; drawArt(g, "deco_bunting", bx, 168); }
    // lanes
    const off = -(cam % 120);
    LANE_Y.forEach((y, i) => { for (let x = off - 120; x < W + 120; x += 120) drawArt(g, "track_lane", x, y - 28, { frame: i % 2 ? "dark" : "light" }); });
    const fx = TRACK - cam;
    if (fx < W + 40) drawArt(g, "track_finish", fx, LANE_Y[0] - 28);
    // rivals run on the grass strip behind the lanes so they never hide obstacles
    for (const r of rivals) {
      const x = r.x - cam;
      if (x < -40 || x > W + 40) continue;
      const y = 172 + r.lane * 6 + Math.sin(r.wob * 9) * 2;
      drawRunner(x, y, r.coat, Math.sin(r.wob * 11) > 0 ? "run1" : "run2", 0.62);
      text(r.name, x, y - 36, 12, "#fff");
    }
    // obstacles, back lane first
    for (let l = 0; l < 3; l++) for (const o of S.obs) {
      if (o.lane !== l) continue;
      const x = o.x - cam;
      if (x < -80 || x > W + 80 || (o.t === "item" && o.hit)) continue;
      drawArt(g, OBS_ART[o.t], x, LANE_Y[l]);
      if (o.t === "hurdle" || o.t === "hole") text("JUMP", x, LANE_Y[l] + 26, 11);
      if (o.t === "bar") text("DUCK", x, LANE_Y[l] + 26, 11);
    }
    // player
    const hopY = S.air > 0 ? Math.sin((1 - S.air / 0.62) * Math.PI) * 46 : 0;
    const frame = S.air > 0 ? "jump" : S.duck > 0 ? "duck" : Math.sin(S.t * 22) > 0 ? "run1" : "run2";
    const fast = (ramp(S.x) - 1) / RAMP; // 0 at the start, 1 at the line
    if (S.boost > 0) drawArt(g, "fx_speed", PLAYER_X - 26, S.y - hopY - 22, { scale: PLAYER_SCALE });
    else if (fast > 0.3 && S.t > 0 && !S.done) drawArt(g, "fx_speed", PLAYER_X - 26, S.y - hopY - 22, { scale: PLAYER_SCALE, alpha: Math.min(0.8, fast * 0.8) });
    if (S.air <= 0 && S.t > 0 && !S.done) drawArt(g, "fx_dust", PLAYER_X - 30, S.y, { alpha: 0.5 + 0.5 * Math.sin(S.t * 22) });
    drawRunner(PLAYER_X, S.y - hopY, runner.coat, frame, PLAYER_SCALE);
    if (S.flash > 0) drawArt(g, "fx_hit", PLAYER_X + 24, S.y - 30, { alpha: S.flash / 0.3, scale: 1 + (0.3 - S.flash) * 2 });
    // HUD: progress bar
    drawArt(g, "ui_progress", 150, 14);
    drawArt(g, "icon_finish_flag", 694, 8);
    for (const r of rivals) drawArt(g, "ui_progress_dot", 150 + 544 * Math.min(1, r.x / TRACK) - 7, 16, { scale: 0.65 });
    drawArt(g, "ui_progress_dot", 150 + 544 * Math.min(1, S.x / TRACK) - 11, 12);
    text("Hurdle Hop", 16, 30, 22, "#fff", "left");
    if (!S.done) text(ord(1 + rivals.filter((r) => r.x > S.x).length), W - 16, 40, 34, "#fff", "right");
    if (S.msgT > 0) text(S.msg, W / 2, 86, 30);
    if (S.t < 0) text(String(Math.ceil(-S.t)), W / 2, 150, 110, "#ffcf3a");
    // touch buttons
    for (const b of BTN) {
      const on = b.k && S.press[b.k] > 0;
      drawArt(g, b.id, b.x, b.y, { frame: b.k ? (on ? "pressed" : "up") : undefined, w: b.w, h: b.h, alpha: on ? 1 : 0.72 });
      if (b.label) text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6, 15);
    }
  }

  raf = requestAnimationFrame(tick);
  // test hook
  root.hop = { S, jump, duck, lane, finishNow: () => { S.x = TRACK; } };
  return done;
}

