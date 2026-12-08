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

import { createRivals, stepRivals } from "./rival-race.js";
import { motionOf, tickActions, clearsObstacle, obstacleHalfWidth, requestAction, consumeQueuedAction, trackObstacleClear } from "./actions.js";
import { makeCourse } from "./course.js";
import { SIM_STEP, raceSpeed, stageForRound, obstacleStart, clearSpeedBonus } from "./race-rules.js";
import { loadDecodedImage, createLoading } from "./loading.js";

export const W = 844, H = 390; // design size (landscape phone)
const RUN_FRAMES = Array.from({ length: 8 }, (_, i) => `run${i + 1}`);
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
  { id: "pad_boost", w: 72, h: 24, type: "art", use: "flat blue speed marking flush with the lane", anchor: [36, 12] },
  { id: "item_carrot", w: 30, h: 30, type: "art", use: "carrot pickup = carrot dash", anchor: [15, 26] },
  { id: "item_wings", w: 44, h: 30, type: "art", use: "one long jump on the next jump press; also appears on flying runner", anchor: [22,26] },
  // runners: body is code-animated; the head is a separate piece per coat
  { id: "char_alpaca_body", w: 60, h: 46, type: "art", use: "alpaca body seen from the side, running right",
    frames: ["run1", "run2", "jump", "duck"], anchor: [30, 42] },
  ...Array.from({ length: 12 }, (_, i) => ({ id: `char_alpaca_body_${i + 1}`, w: 60, h: 46, type: "art", use: `alpaca body matching head coat ${i + 1}`, frames: [...RUN_FRAMES, "jump", "duck", "crouch"], anchor: [30, 42] })),
  ...Array.from({ length: 12 }, (_, i) => ({ id: `char_head_${i + 1}`, w: 40, h: 40, type: "art", use: `alpaca head, coat ${i + 1}`, anchor: [20, 34] })),
  { id: "fx_dust", w: 26, h: 18, type: "art", use: "dust puff behind running feet / landing", anchor: [13, 14] },
  { id: "fx_hit", w: 44, h: 44, type: "art", use: "star burst when you hit an obstacle", anchor: [22, 22] },
  { id: "fx_dizzy_star", w: 14, h: 14, type: "art", use: "orbiting stars above a stunned runner", anchor: [7,7] },
  { id: "fx_confetti", w: 10, h: 5, type: "art", use: "falling paper at the finish line", anchor: [5,2.5],frames:['gold','pink','mint','blue'] },
  { id: "fx_speed", w: 44, h: 26, type: "art", use: "speed lines behind the alpaca during a boost", anchor: [44, 13] },
  { id: "fx_shadow", w: 46, h: 12, type: "art", use: "soft shadow under a runner", anchor: [23, 6] },
  // HUD
  { id: "ui_player_arrow", w:24, h:24, type:"ui", use:"yellow downward arrow identifying only the player, no text", anchor:[12,24] },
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
  ui_player_arrow(g){g.beginPath();g.moveTo(7,2);g.lineTo(17,2);g.lineTo(17,11);g.lineTo(22,11);g.lineTo(12,22);g.lineTo(2,11);g.lineTo(7,11);g.closePath();g.fillStyle='#ffd54a';g.fill();g.strokeStyle='#493e7b';g.lineWidth=2.5;g.lineJoin='round';g.stroke();},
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
  item_wings(g){g.fillStyle='#fff7e8';g.strokeStyle='#c4b6de';g.lineWidth=1;for(const flip of [-1,1]){g.save();g.translate(22,25);g.scale(flip,1);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(10,-4,19,-22);g.quadraticCurveTo(23,-4,0,0);g.fill();g.stroke();g.restore();}ell(g,22,22,3,4,'#ffd568');},
  char_alpaca_body(g, w, h, f) {
    const sq = f === "duck" ? 0.6 : 1, leg = f === "run1" ? 6 : f === "run2" ? -6 : 0;
    g.fillStyle = "#f3ede2"; g.beginPath(); g.ellipse(30, 42 - 18 * sq, 24, 17 * sq, 0, 0, 7); g.fill();
    if (f === "jump") { g.fillRect(12, 34, 6, 8); g.fillRect(40, 34, 6, 8); }
    else { g.fillRect(14 + leg, 34, 6, 12); g.fillRect(38 - leg, 34, 6, 12); }
  },
  char_head(g, w, h, f, coat) { ell(g, 20, 22, 15, 16, COATS[(coat - 1) % 12]); ell(g, 22, 25, 8, 7, "#fff5e8"); g.fillStyle = "#2a1a0e"; g.fillRect(17, 21, 3, 3); g.fillRect(25, 21, 3, 3); },
  fx_dust(g, w, h) { ell(g, 8, 10, 7, 6, "#fff9"); ell(g, 17, 8, 8, 7, "#fffb"); },
  fx_hit(g, w, h) { g.fillStyle = "#ffcf3a"; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 9 : 21, a = (i / 16) * Math.PI * 2; g.lineTo(22 + Math.cos(a) * r, 22 + Math.sin(a) * r); } g.closePath(); g.fill(); },
  fx_dizzy_star(g) { g.fillStyle='#ffdb58';g.strokeStyle='#ce8d24';g.lineWidth=1;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.8:6;g.lineTo(7+Math.cos(a)*r,7+Math.sin(a)*r);}g.closePath();g.fill();g.stroke(); },
  fx_confetti(g,w,h,f){g.fillStyle=({gold:'#ffd158',pink:'#f77b9f',mint:'#78d3a5',blue:'#77b9f5'})[f]||'#ffd158';g.fillRect(0,0,w,h);},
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
let files = new Map(); // key -> HTMLImageElement (loaded); selected manifest folder
const manifestLoads=new Map();let artRevision=0;
const keyOf = (id, frame) => (frame ? `${id}_${frame}` : id);
let manifestBase = "./assets/";
export async function loadManifest(base = "./assets/", onProgress = () => {}) {
  manifestBase = base;
  if (location.protocol === "file:") {files=new Map();artRevision++;onProgress({loaded:1,total:1});return;}
  base=new URL(base.endsWith('/')?base:base+'/',document.baseURI).href;
  let entry=manifestLoads.get(base);
  if(!entry){
    entry={files:new Map(),listeners:new Set(),progress:{loaded:0,total:0}};manifestLoads.set(base,entry);
  }
  entry.listeners.add(onProgress);onProgress(entry.progress);
  if(files!==entry.files){files=entry.files;artRevision++;}
  if(!entry.ready)entry.ready=(async()=>{
    if(!entry.list){
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
      try{const response=await fetch(base+'manifest.json',{signal:controller.signal});if(!response.ok)throw Error('Manifest unavailable');entry.list=await response.json();}
      finally{clearTimeout(timer);}
    }
    const list=Object.entries(entry.list);
    const report=()=>entry.listeners.forEach(fn=>fn({...entry.progress}));
    entry.progress={loaded:0,total:list.length};report();
    const results=await Promise.allSettled(list.map(async([key,file])=>{
      const img=entry.files.get(key)||await loadDecodedImage(base+file);
      entry.files.set(key,img);entry.progress.loaded++;report();
    }));
    if(results.some(r=>r.status==='rejected'))throw Error('Race art unavailable');
    artRevision++;
  })().catch(error=>{entry.ready=null;throw error;});
  try{return await entry.ready;}finally{entry.listeners.delete(onProgress);}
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

// Shared by the race and the pose review; the feet remain the world-space pivot.
export function drawRunnerArt(g, x, feetY, coat, state, scale = 1, running = true) {
  const m=motionOf(state), phase=running?(state.stride||0):.25;
  const bob=!state.air&&!state.duck&&running?Math.sin(phase*Math.PI*4)*1.2:0;
  let frame=m.slide>.2?'duck':m.prep>0||m.land>0?'crouch':state.air>0?'jump':RUN_FRAMES[Math.floor(phase*8)%8];
  if(frame.startsWith('run')&&!files.has(`char_alpaca_body_${coat}_${frame}`))frame=phase<.5?'run1':'run2';
  if(frame==='crouch'&&!files.has(`char_alpaca_body_${coat}_crouch`))frame='duck';
  drawArt(g,'fx_shadow',x,feetY+2,{scale,w:46*(1-m.lift/200),alpha:1-m.lift/120});
  const hurt=state.hurt||0, recoil=Math.max(0,(hurt-.6)/.3), blink=hurt>0&&Math.floor(hurt*9)%2===0;
  const bodyY=feetY-m.lift-bob*scale+(m.prep*3+m.land*2)*scale;
  g.save();if(blink)g.globalAlpha=.5;
  if(state.wingFlight&&state.air>0)drawArt(g,'item_wings',x-8*scale,bodyY-18*scale,{scale:scale*1.4,h:26+Math.sin(m.flight*Math.PI*8)*4});
  drawArt(g,`char_alpaca_body_${coat}`,x-recoil*5,bodyY,{frame,scale,h:46*(1-.12*m.slide),rot:-.12*recoil});
  drawArt(g,`char_head_${coat}`,x+(18+8*m.slide)*scale-recoil*5,bodyY-(34-25*m.slide)*scale,{scale,rot:1.22*m.slide-.2*recoil});
  g.restore();
  if(hurt>0)for(let i=0;i<3;i++){
    const a=(.9-hurt)*9+i*Math.PI*2/3;
    drawArt(g,'fx_dizzy_star',x+18*scale+Math.cos(a)*23*scale,feetY-80*scale+Math.sin(a)*5*scale,{scale:.7*scale,rot:a*.2,alpha:Math.min(1,hurt/.18)});
  }
}

// Repeat only the near post and crossbar in front of the runner, using the same art.
export function drawBarForeground(g,x,y) {
  const a=ART_BY_ID.obs_bar,kx=a.w/96,ky=a.h/118;
  g.save();g.translate(x-a.anchor[0],y-a.anchor[1]);g.beginPath();
  g.rect(0,40*ky,22*kx,78*ky);
  g.moveTo(14*kx,55*ky);g.lineTo(84*kx,14*ky);g.lineTo(88*kx,28*ky);g.lineTo(18*kx,67*ky);g.closePath();
  g.clip();g.translate(-x+a.anchor[0],-y+a.anchor[1]);drawArt(g,'obs_bar',x,y);g.restore();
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
  { name: "George", coat: 2, tint: "#3fa91e" },
  { name: "Maple", coat: 8, tint: "#f5a51c" },
  { name: "Sunny", coat: 5, tint: "#e0557a" },
  { name: "Cocoa", coat: 6, tint: "#8a5a3c" },
];
const ord = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th")}`;

const OBS_ART = { hurdle: "obs_hurdle", bar: "obs_bar", hole: "obs_hole", mud: "obs_mud", boost: "pad_boost", item: "item_carrot",wings:'item_wings' };

/**
 * startHurdleHop(root, opts) -> Promise<{place, hits, time}>
 * root: an empty element; the race fills it and removes itself at the end.
 * opts.runner: { name, coat }  (coat 1-12 picks char_head_<coat>)
 * opts.rivals: optional list like RIVALS
 * opts.assets: base path of assets/ (default "./assets/")
 * opts.onSound(name): optional, called with "jump" | "hit" | "boost" | "finish"
 * opts.difficulty: optional "mixed" (default), "easy" or "hard"
 * opts.onMotion(event): optional "step" | "slide" | "land" | "lane" | "pause" | "resume"
 * opts.round: optional positive race number; stages repeat 1–5; no daily limit or persistence
 */
export function startHurdleHop(root, opts = {}) {
  const runner = opts.runner || { name: "Starry", coat: 4 };
  const round=stageForRound(opts.round);
  const rivals = createRivals(opts.rivals || RIVALS, opts.difficulty,round);
  const sound = (n) => { try { opts.onSound?.(n); } catch {} };
  const motion = (n) => { try { opts.onMotion?.(n); } catch {} };

  root.classList.add("hh-root");
  const canvas = document.createElement("canvas");
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.className = "hh-canvas";
  canvas.style.cssText = "display:block;width:100%;height:100%;object-fit:contain;touch-action:none;visibility:hidden";
  canvas.setAttribute("aria-label", "Hurdle Hop race. Arrow keys change lane, Space jumps, S ducks.");
  root.append(canvas);
  const loading=createLoading(root);
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);

  const S = { t: -3, x: 0, lane: 1, y: LANE_Y[1], stride: 0, paused: false, air: 0, duck: 0, land: 0, hurt: 0, stepX: 0, slow: 0, boost: 0, flash: 0, queued:null, finishT:0, round, wings:false,wingFlight:false,pickups:0,wingJumps:0,msg: "", msgT: 0, obs: makeCourse(Math.random,TRACK,round), done: false, last: performance.now(), hits: 0, press: { j: 0, d: 0, u: 0, v: 0 } };
  S.clears=0;S.clearBurst=0;
  const canAct = () => S.t >= 0 && !S.done && !S.paused;
  const lane = (d) => { if (canAct()) { const next=Math.max(0,Math.min(2,S.lane+d));if(next!==S.lane){S.lane=next;S.press[d<0?'u':'v']=0.15;motion('lane');} } };
  const jump = () => { if(canAct()){S.press.j=.15;if(requestAction(S,'jump'))sound('jump');} };
  const duck = () => { if(canAct()){S.press.d=.15;if(requestAction(S,'slide'))motion('slide');} };
  const say = (m) => { S.msg = m; S.msgT = 0.9; };
  const stumble = (m) => { S.slow = 1.25; S.flash = 0.3; S.hurt=0.9;S.air=0;S.duck=0;S.wingFlight=false;S.queued=null;S.hits++; say(m); sound("hit"); };

  // touch: buttons are drawn on the canvas; hit areas in design pixels
  const BTN = [
    { id: "btn_jump", x: 750, y: 230, w: 76, h: 72, fn: jump, label: "JUMP", k: "j" },
    { id: "btn_duck", x: 750, y: 314, w: 76, h: 66, fn: duck, label: "SLIDE", k: "d" },
    { id: "btn_lane_up", x: 18, y: 263, w: 70, h: 52, fn: () => lane(-1), k:'u' },
    { id: "btn_lane_down", x: 18, y: 328, w: 70, h: 52, fn: () => lane(1), k:'v' },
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
  const onKey = (e) => {
    if (!["ArrowUp", "ArrowDown", " ", "w", "s", "Shift"].includes(e.key) || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)) return;
    e.preventDefault(); if (e.repeat) return;
    if (e.key === "ArrowUp") lane(-1); else if (e.key === "ArrowDown") lane(1); else if (e.key === " " || e.key === "w") jump(); else duck();
  };
  const onVisibility = () => { S.last = performance.now(); if(document.hidden&&!S.paused){S.paused=true;motion('pause');} };
  canvas.addEventListener("pointerdown", onDown);
  addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);

  let raf = 0, resolveDone, accumulator = 0;
  const done = new Promise((r) => (resolveDone = r));
  const touchDevice=matchMedia('(pointer: coarse)');let portrait=false;
  const measure=()=>{const b=root.getBoundingClientRect();portrait=b.height>b.width;};measure();
  const resizeObserver=new ResizeObserver(measure);resizeObserver.observe(root);

  function tick(now) {
    const paused = document.hidden || (touchDevice.matches&&portrait);
    if(paused!==S.paused)motion(paused?'pause':'resume');S.paused=paused;
    const elapsed = Math.max(0,Math.min(0.15,(now-S.last)/1000));
    S.last=now;
    if(S.paused)accumulator=0;
    else accumulator+=elapsed;
    while(accumulator+1e-10>=SIM_STEP&&!S.done){
      simulate(SIM_STEP);accumulator=Math.max(0,accumulator-SIM_STEP);
    }
    draw();
    if(!S.done)raf=requestAnimationFrame(tick);
  }
  function simulate(dt) {
    S.t += dt;
    for(const k of Object.keys(S.press))S.press[k]=Math.max(0,S.press[k]-dt);
    if (S.t >= 0 && !S.done && !S.paused) {
      const v = raceSpeed(S, {base:BASE,ramp});
      const before = S.x;
      S.x += v * dt;
      S.stride = (S.stride + (S.x - before) / 92) % 1;
      for (const mark of [1 / 3, 2 / 3]) if (before < TRACK * mark && S.x >= TRACK * mark) { say("Faster!"); sound("boost"); }
      const wasAir=S.air;tickActions(S,dt);if(wasAir>0&&S.air===0)motion('land');S.msgT=Math.max(0,S.msgT-dt);S.clearBurst=Math.max(0,S.clearBurst-dt);
      const chained=consumeQueuedAction(S);if(chained==='jump')sound('jump');else if(chained==='slide')motion('slide');
      if(S.x-S.stepX>=38){S.stepX=S.x;if(S.air<=0&&S.duck<=0)motion('step');}
      for (let i=obstacleStart(S.obs,before-36);i<S.obs.length&&S.obs[i].x<=S.x+36;i++) {
        const o=S.obs[i];
        const half=obstacleHalfWidth(o.t);
        const inLane=Math.abs(LANE_Y[o.lane]-S.y)<=23,clear=clearsObstacle(S,o.t);
        if(trackObstacleClear(S,o,before,!o.hit&&S.lane===o.lane&&inLane&&clear)){
          if(S.clears<=10)S.clearBurst=.45;
          say(S.clears<=10?'CLEAR! SPEED +1%':'CLEAR! MAX SPEED');sound('boost');
        }
        if (o.hit || !inLane || o.x+half < before || o.x-half > S.x) continue;
        if (o.t === "hurdle" && !clear) {o.hit=true;stumble("Ouch! Jump the hurdle");}
        else if (o.t === "bar" && !clear) {o.hit=true;stumble("Bonk! Slide under the bar");}
        else if (o.t === "hole" && !clear) {o.hit=true;stumble("Oops! Jump the tire");}
        else if (o.t === "mud" && !clear) { o.hit=true;S.slow = 1.0; say("Sticky mud!"); }
        else if (o.t === "boost" && S.air<=0) { o.hit=true;S.pickups++;S.boost=Math.max(S.boost,1.6);say("Boost!");sound("boost"); }
        else if (o.t === "item") { o.hit=true;S.pickups++;S.boost=Math.max(S.boost,2.4);say("Carrot dash!");sound("boost"); }
        else if (o.t === 'wings') {o.hit=true;S.pickups++;S.wings=true;say('Wings ready!');sound('boost');}
        else if(S.x>o.x+half)o.hit=true;
      }
      stepRivals(rivals, S.obs, dt, S.t, { base: BASE, ramp, track: TRACK });
      if (S.x >= TRACK) S.at = S.t - dt + Math.max(0, TRACK - before) / v;
      if (S.x >= TRACK || S.t > 120) finish();
    }
    S.y += (LANE_Y[S.lane] - S.y) * Math.min(1, dt * 14);
  }
  // Alpaca Go (8 Dec 2026): each rival's place, so the game can tell if the player passed George.
  function finishOrder() {
    const all=[{you:true,at:S.at,x:S.x},...rivals.map(r=>({name:r.name,at:r.at,x:r.x}))];
    all.sort((a,b)=>(a.at??Infinity)-(b.at??Infinity)||b.x-a.x);
    return all.map((r,i)=>({...r,place:i+1})).filter(r=>!r.you).map(({name,place})=>({name,place}));
  }
  function finish() {
    S.done = true;
    sound("finish");
    const place = 1 + rivals.filter((r) => S.at != null ? r.at != null && r.at < S.at : r.x > S.x).length;
    cancelAnimationFrame(raf);
    removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("pointerdown", onDown);
    resizeObserver.disconnect();
    draw();
    const finishStart=S.last;
    const celebrate=now=>{S.finishT=Math.max(0,(now-finishStart)/1000);draw();raf=requestAnimationFrame(celebrate);};
    raf=requestAnimationFrame(celebrate);
    setTimeout(() => {cancelAnimationFrame(raf);canvas.remove();root.classList.remove("hh-root");delete root.hop;resolveDone({place,hits:S.hits,time:+(S.at??S.t).toFixed(1),rivals:finishOrder()});},1400);
  }

  function text(t, x, y, size, fill = "#fff", align = "center") {
    g.font = `${size}px Lilita, sans-serif`; g.textAlign = align; g.lineJoin = "round";
    g.strokeStyle = "#2d3f7a"; g.lineWidth = Math.max(3, size / 6); g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y);
  }
  function drawRunner(x, feetY, coat, state, scale = 1) {
    drawRunnerArt(g,x,feetY,coat,state,scale,S.t>=0&&!S.done&&state.at==null);
  }

  let groundRevision=-1,trackPattern,curbPattern;
  function prepareGround(){
    if(groundRevision===artRevision)return;
    groundRevision=artRevision;
    const tile=document.createElement('canvas');tile.width=120*dpr;tile.height=171*dpr;
    const tg=tile.getContext('2d');tg.scale(dpr,dpr);
    LANE_Y.forEach((y,i)=>drawArt(tg,'track_lane',0,y-28-177,{frame:i%2?'dark':'light'}));
    trackPattern=g.createPattern(tile,'repeat-x');trackPattern.setTransform(new DOMMatrix().scale(1/dpr));
    const curb=document.createElement('canvas');curb.width=60*dpr;curb.height=20*dpr;
    const cg=curb.getContext('2d');cg.scale(dpr,dpr);drawArt(cg,'deco_bunting',0,0);
    curbPattern=g.createPattern(curb,'repeat-x');curbPattern.setTransform(new DOMMatrix().scale(1/dpr));
  }

  function draw() {
    const cam = S.x - PLAYER_X;
    const visibleStart=obstacleStart(S.obs,cam-100),visibleEnd=obstacleStart(S.obs,cam+W+100);
    g.clearRect(0, 0, W, H);
    // backdrop: sky (slow), grass, trees (parallax), bunting
    const skyX = -((cam * 0.05) % W);
    drawArt(g, "bg_sky", skyX, 0); drawArt(g, "bg_sky", skyX + W, 0);
    drawArt(g, "bg_grass", 0, 150);
    for (let i = 0; i < 4; i++) { const px = ((i * 260 - cam * 0.25) % (W + 260) + W + 260) % (W + 260) - 60; drawArt(g, "deco_pine", px, 150, { scale: 0.5 }); }
    prepareGround();
    const curbX=-(cam*.5%60)-30;
    g.save();g.translate(curbX,168);g.fillStyle=curbPattern;g.fillRect(-curbX,0,W,20);g.restore();
    const off=-(cam%120);
    g.save();g.translate(off,177);g.fillStyle=trackPattern;g.fillRect(-off,0,W,171);g.restore();
    const fx = TRACK - cam;
    if (fx < W + 40) drawArt(g, "track_finish", fx, LANE_Y[0] - 28);
    // Draw each lane back-to-front; rivals use real track positions, never edge clamping.
    for (let l = 0; l < 3; l++) {
      for (let oi=visibleStart;oi<visibleEnd;oi++) {
      const o=S.obs[oi];
      if (o.lane !== l) continue;
      const x = o.x - cam;
      if (x < -80 || x > W + 80 || ((o.t === "item"||o.t==='wings') && o.hit)) continue;
      drawArt(g, OBS_ART[o.t], x, LANE_Y[l]);
      if (o.t === "hurdle" || o.t === "hole") text(o.wingPair?'LONG JUMP':"JUMP", x, LANE_Y[l] + 26, 11);
      if (o.t === "bar") text("SLIDE", x, LANE_Y[l] + 26, 11);
      if(o.t==='wings')text('WINGS',x,LANE_Y[l]-34,11);
      }
      for (const r of rivals) {
        if (r.lane !== l) continue;
        const x = r.x - cam;
        if (x < -60 || x > W + 60) continue;
        drawRunner(x, r.y, r.coat, r, 1);
        // Alpaca Go: name only (tags overlapped); George in pink like his icon on the lobby
        text(r.name, x, r.y - 78, r.name === "George" ? 13 : 11, r.name === "George" ? "#ff9cc4" : "#fff");
        if (r.flash > 0) drawArt(g, "fx_hit", x + 20, r.y - 30, { alpha: r.flash / 0.3, scale: 0.7 });
      }
      if (l === S.lane) drawRunner(PLAYER_X, S.y, runner.coat, S, PLAYER_SCALE);
      for(let oi=visibleStart;oi<visibleEnd;oi++){const o=S.obs[oi];if(o.lane===l&&o.t==='bar')drawBarForeground(g,o.x-cam,LANE_Y[l]);}
    }
    // player
    const playerMotion=motionOf(S),hopY=playerMotion.lift;
    const fast = (ramp(S.x) - 1) / RAMP; // 0 at the start, 1 at the line
    if(S.clearBurst>0&&!S.done){
      const pulse=S.clearBurst/.45;
      drawArt(g,'fx_speed',PLAYER_X-26-(1-pulse)*14,S.y-hopY-22+playerMotion.slide*9,{scale:PLAYER_SCALE,w:60+(1-pulse)*20,h:30,alpha:Math.min(1,pulse*3)});
    }
    else if (S.boost > 0) drawArt(g, "fx_speed", PLAYER_X - 26, S.y - hopY - 22, { scale: PLAYER_SCALE });
    else if (fast > 0.3 && S.t > 0 && !S.done) drawArt(g, "fx_speed", PLAYER_X - 26, S.y - hopY - 22, { scale: PLAYER_SCALE, alpha: Math.min(0.8, fast * 0.8) });
    if (S.air <= 0 && S.t > 0 && !S.done) drawArt(g, "fx_dust", PLAYER_X - 30, S.y, { alpha: 0.5 + 0.5 * Math.sin(S.t * 22) });
    if (S.flash > 0) drawArt(g, "fx_hit", PLAYER_X + 24, S.y - 30, { alpha: S.flash / 0.3, scale: 1 + (0.3 - S.flash) * 2 });
    // Follow the head; at the top of a wing jump move beside it to clear the HUD.
    const markerY=S.y-hopY-(82-32*playerMotion.slide)*PLAYER_SCALE;
    const markerOffset=Math.min(1,Math.max(0,(62-markerY)/24))*36;
    drawArt(g,'ui_player_arrow',PLAYER_X+(18+8*playerMotion.slide)*PLAYER_SCALE+markerOffset,Math.max(62,markerY));
    // HUD: progress bar
    drawArt(g, "ui_progress", 150, 14);
    drawArt(g, "icon_finish_flag", 694, 8);
    for (const r of rivals) drawArt(g, "ui_progress_dot", 150 + 544 * Math.min(1, r.x / TRACK) - 7, 16, { scale: 0.65 });
    drawArt(g, "ui_progress_dot", 150 + 544 * Math.min(1, S.x / TRACK) - 11, 12);
    text("Hurdle Hop", 16, 30, 22, "#fff", "left");
    if(round)text(`STAGE ${round} / 5`,18,54,14,'#fff','left');
    text(`CLEAR SPEED +${Math.round(clearSpeedBonus(S)*100)}%`,18,round?74:54,12,'#ffefaa','left');
    if(S.wings||S.wingFlight){drawArt(g,'item_wings',W/2-65,64,{scale:.7});text(S.wings?'WINGS READY':'LONG JUMP',W/2+10,58,16,'#ffefaa');}
    if (!S.done) text(ord(1 + rivals.filter((r) => r.x > S.x).length), W - 16, 40, 34, "#fff", "right");
    if (S.msgT > 0) text(S.msg, W / 2, 86, 30);
    if (S.t < 0) text(String(Math.ceil(-S.t)), W / 2, 150, 110, "#ffcf3a");
    // touch buttons
    for (const b of BTN) {
      const on = b.k && S.press[b.k] > 0;
      drawArt(g, b.id, b.x, b.y, { frame: b.k ? (on ? "pressed" : "up") : undefined, w: b.w, h: b.h, alpha: on ? 1 : 0.72 });
      if (b.label) text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6, 15);
    }
    if(S.queued)text(`NEXT: ${S.queued==='jump'?'JUMP':'SLIDE'}`,W/2,H-16,15,'#fff');
    if(S.done){
      const colors=['gold','pink','mint','blue'],t=S.finishT;
      for(let i=0;i<100;i++){
        const age=t-(i%8)*.035;if(age<0)continue;
        const x=((i*137.5)%W)+Math.sin(age*4+i)*24,y=-35-(i%7)*12+age*(180+(i%5)*30)+age*age*45;
        drawArt(g,'fx_confetti',x,y,{frame:colors[i%4],rot:age*(3+i%4)+i,w:7+Math.abs(Math.sin(age*6+i))*5,h:4,alpha:Math.min(1,(1.5-t)*3)});
      }
    }
  }

  S.loading=true;
  loading.run(progress=>loadManifest(opts.assets || './assets/',progress)).then(()=>{
    S.loading=false;S.last=performance.now();
    draw();canvas.style.visibility='visible';loading.remove();
    raf=requestAnimationFrame(tick);
  });
  // test hook
  root.hop = { S, rivals, buttons: BTN, jump, duck, lane, finishNow: () => { S.x = TRACK; } };
  return done;
}

