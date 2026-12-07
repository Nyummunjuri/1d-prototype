// Hurdle Hop (v2, 7 Dec 2026): the Alpaca Breeders' Association's practice track.
// A 3-lane runner the player steers by hand. Stats do not matter.
// Art is placeholder shapes; see screen-mocks/ASSOCIATION-BRIEF.md for the real list.
import {
  HOP,
  hopCanEnter,
  hopEnter,
  hopReward,
  hopRunsLeft,
  hopState,
  useHorseshoe,
  statCap,
} from "../data/balance-v2.js";

const W = 844, H = 390;
const LANE_Y = [205, 262, 319];
const TRACK = 15000; // world units, about 55-60 s
const BASE = 265; // units per second
const STATS = ["Speed", "Stamina", "Power", "Guts", "Wit"];
const RIVALS = [
  { name: "George", color: "#3fa91e", pace: 0.985 },
  { name: "Maple", color: "#f5a51c", pace: 0.93 },
  { name: "Sunny", color: "#e0557a", pace: 0.88 },
  { name: "Cocoa", color: "#8a5a3c", pace: 0.83 },
];
const ord = (n) => ["1st", "2nd", "3rd", "4th", "5th"][n - 1];

const CSS = `
.hop{position:fixed;inset:0;z-index:80;background:#10223f;font-family:Lilita,sans-serif;color:#4a2f1a;user-select:none;-webkit-user-select:none;touch-action:none}
.hop canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#8fd0f7}
.hop-pad{position:absolute;bottom:3vh;display:flex;gap:2vw;z-index:2}
.hop-pad.l{left:2.5vw;flex-direction:column;gap:1.5vh}.hop-pad.r{right:2.5vw}
.hop-pad button{width:17vh;height:17vh;min-width:56px;min-height:56px;border:0;border-radius:50%;font:5.2vh Lilita,sans-serif;color:#fff;box-shadow:0 .9vh #0005;opacity:.92}
.hop-pad.l button{height:13vh;min-height:44px;border-radius:5vh;background:linear-gradient(#45b6ff,#1f86e6)}
.hop-pad .j{background:linear-gradient(#7fd35a,#3fa91e)}.hop-pad .d{background:linear-gradient(#ffb163,#ef7a1c)}
.hop-pad button:active{transform:translateY(.6vh);box-shadow:0 .3vh #0005}
.hop-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,170vh);max-height:94vh;overflow:auto;padding:3vh 4vh;border-radius:5vh;background:linear-gradient(#fff,#fbf6ec);box-shadow:0 2vh 5vh #0a194680;z-index:3;text-align:center}
.hop-card h2{margin:0;font-weight:400;font-size:7.5vh;color:#2d3f7a}
.hop-card p{margin:1vh 0;font:600 4.2vh/1.25 Signika,sans-serif;color:#8e7a62}
.hop-row{display:flex;justify-content:center;gap:2vh;margin:2vh 0;flex-wrap:wrap}
.hop-chip{padding:1.6vh 2.6vh;border-radius:3vh;background:#fff;box-shadow:inset 0 0 0 .5vh #e7e3da;font-size:4.2vh}
.hop-chip b{color:#2d3f7a;font-weight:400}.hop-chip.bad b{color:#e0557a}
.hop-who{display:flex;justify-content:center;gap:2vh;margin:1.5vh 0}
.hop-who div{padding:1vh 2vh 1vh 1vh;border-radius:5vh;background:#fff;box-shadow:inset 0 0 0 .5vh #e7e3da;display:flex;align-items:center;gap:1.4vh;font-size:4.4vh;color:#2d3f7a}
.hop-who div.on{background:linear-gradient(#fff8d8,#ffeaa3);box-shadow:inset 0 0 0 .8vh #f5a51c}
.hop-who img{width:9vh;height:9vh;border-radius:50%}
.hop-who small{font:600 3vh Signika,sans-serif;color:#8e7a62}
.hop-how{display:flex;justify-content:center;gap:1.6vh;margin:1.5vh 0;flex-wrap:wrap}
.hop-how span{padding:1vh 2vh;border-radius:2.4vh;background:#eef4ff;font:600 3.4vh Signika,sans-serif;color:#2d3f7a}
.hop-btns{display:flex;justify-content:center;gap:3vh;margin-top:2vh}
.hop-btn{padding:2vh 6vh;border:0;border-radius:6vh;font:6vh Lilita,sans-serif;color:#fff;background:linear-gradient(#7fd35a,#3fa91e);box-shadow:0 1vh #2c7d14}
.hop-btn.plain{background:#fff;color:#6a4522;box-shadow:0 1vh #d6cfc1}
.hop-btn.off{background:#cfc6b6;box-shadow:0 1vh #a99c88}
.hop-place{font-size:15vh;line-height:1;color:#f5a51c;-webkit-text-stroke:1vh #fff;paint-order:stroke fill}
.hop-stat{padding:1.6vh 2.4vh;border:0;border-radius:3vh;background:linear-gradient(#ffd34d,#f5a51c);color:#fff;font:4vh Lilita,sans-serif;box-shadow:0 .8vh #c9790d}
.hop-stat.max{background:#cfc6b6;box-shadow:0 .8vh #a99c88}
.hop-george{display:flex;align-items:center;justify-content:center;gap:2vh}
.hop-george img{width:13vh;height:13vh;object-fit:cover;object-position:top;border-radius:50%;background:#dfeaff;box-shadow:0 0 0 .6vh #fff,0 0 0 1.1vh #3fa91e}
.hop-george span{padding:1.4vh 2.4vh;border-radius:3vh;background:#eaf7e4;font:600 3.8vh Signika,sans-serif;color:#2c7d14;text-align:left}
`;

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

export function openHurdleHop(ctx, done) {
  const st = ctx.st;
  if (document.querySelector(".hop")) return;
  const root = el("div", "hop");
  root.append(el("style", "", CSS));
  const canvas = el("canvas");
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  root.append(canvas);
  document.body.append(root);
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);
  const save = () => { try { ctx.original?.save(true); } catch {} };
  const racers = () => st.herd.filter((a) => !a.retired);
  let who = racers().find((a) => a.id === st.career?.who) || racers()[0];
  let raf = 0, alive = true;
  const close = () => {
    alive = false;
    cancelAnimationFrame(raf);
    removeEventListener("keydown", onKey);
    root.remove();
    save();
    done?.();
  };
  const heads = new Map();
  const head = (a) => {
    const src = `./img/feature/head-${a?.coat ?? 4}.webp`;
    if (!heads.has(src)) { const i = new Image(); i.src = src; heads.set(src, i); }
    return heads.get(src);
  };

  // ---------- lobby ----------
  function lobby() {
    drawBackdrop();
    const hop = hopState(st);
    const card = el("div", "hop-card");
    const why = hopCanEnter(st, who);
    card.innerHTML = `
      <h2>Hurdle Hop</h2>
      <p>The Breeders' Association practice track. Your hands decide the race, not the stats.</p>
      <div class="hop-george"><img src="./img/characters/george/body-blank.webp" alt=""><span>"Beat me at the Hurdle Hop, if you can!"<br><b>Uncle George</b></span></div>
      <div class="hop-who"></div>
      <div class="hop-how"><span>▲▼ change lane</span><span>JUMP hurdles and holes</span><span>DUCK under bars</span><span>blue pads = boost</span></div>
      <div class="hop-row">
        <span class="hop-chip${hop.tickets ? "" : " bad"}">Hop Tickets <b>${hop.tickets} / ${HOP.ticketHold}</b></span>
        <span class="hop-chip${(st.carrots[0] || 0) >= HOP.carrots ? "" : " bad"}">Entry <b>1 ticket + ${HOP.carrots} carrots</b> (you have ${st.carrots[0] || 0})</span>
        <span class="hop-chip">Rewards <b>Coach Whistles 3 / 2 / 1</b> · 1st: <b>Golden Horseshoe</b></span>
      </div>
      <div class="hop-btns"></div>`;
    const list = card.querySelector(".hop-who");
    for (const a of racers()) {
      const d = el("div", a === who ? "on" : "", `<img src="./img/feature/head-${a.coat}.webp" alt="">${a.name}<small>${Math.max(0, hopRunsLeft(st, a.id))} / ${HOP.runsPerAlpaca} runs today</small>`);
      d.onclick = () => { who = a; card.remove(); lobby(); };
      list.append(d);
    }
    const btns = card.querySelector(".hop-btns");
    const back = el("button", "hop-btn plain", "Back");
    back.onclick = close;
    const go = el("button", "hop-btn" + (why ? " off" : ""), why ? "START" : "START");
    go.onclick = () => {
      const no = hopCanEnter(st, who);
      if (no) { card.querySelector("p").textContent = no; card.querySelector("p").style.color = "#e0557a"; return; }
      hopEnter(st, who);
      save();
      card.remove();
      race();
    };
    btns.append(back, go);
    if (why) { const p = el("p", "", why); p.style.color = "#e0557a"; card.insertBefore(p, btns); }
    root.append(card);
  }

  // ---------- race ----------
  let S, pads;
  function makeCourse() {
    const out = [];
    let x = 900;
    while (x < TRACK - 500) {
      const r = Math.random();
      const lane = Math.floor(Math.random() * 3);
      if (r < 0.26) out.push({ x, lane, t: "hurdle" });
      else if (r < 0.44) out.push({ x, lane, t: "bar" });
      else if (r < 0.58) out.push({ x, lane, t: "hole" });
      else if (r < 0.7) out.push({ x, lane, t: "mud" });
      else if (r < 0.88) out.push({ x, lane, t: "boost" });
      else out.push({ x, lane, t: "item" });
      // a second obstacle in another lane makes the player choose
      if (Math.random() < 0.55) {
        const l2 = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
        out.push({ x: x + 40, lane: l2, t: ["hurdle", "bar", "hole", "boost"][Math.floor(Math.random() * 4)] });
      }
      x += 430 + Math.random() * 330;
    }
    return out;
  }
  function race() {
    S = {
      t: -3, x: 0, lane: 1, y: LANE_Y[1], air: 0, duck: 0, slow: 0, boost: 0, flash: 0, msg: "", msgT: 0,
      obs: makeCourse(), rivals: RIVALS.map((r, i) => ({ ...r, x: 0, wob: Math.random() * 6, lane: i % 3 })),
      done: false, last: performance.now(), hits: 0,
    };
    pads = [el("div", "hop-pad l"), el("div", "hop-pad r")];
    const mk = (label, cls, fn) => { const b = el("button", cls, label); b.addEventListener("pointerdown", (e) => { e.preventDefault(); fn(); }); return b; };
    pads[0].append(mk("▲", "", () => lane(-1)), mk("▼", "", () => lane(1)));
    pads[1].append(mk("DUCK", "d", duck), mk("JUMP", "j", jump));
    root.append(...pads);
    addEventListener("keydown", onKey);
    raf = requestAnimationFrame(tick);
  }
  const lane = (d) => { if (S && S.t >= 0 && !S.done) S.lane = Math.max(0, Math.min(2, S.lane + d)); };
  const jump = () => { if (S && S.t >= 0 && !S.done && S.air <= 0) { S.air = 0.62; S.duck = 0; try { ctx.sfx?.tick?.(); } catch {} } };
  const duck = () => { if (S && S.t >= 0 && !S.done && S.air <= 0) S.duck = 0.6; };
  function onKey(e) {
    if (e.key === "ArrowUp") lane(-1);
    else if (e.key === "ArrowDown") lane(1);
    else if (e.key === " " || e.key === "w") jump();
    else if (e.key === "s" || e.key === "Shift") duck();
  }
  const say = (m) => { S.msg = m; S.msgT = 0.9; };
  function tick(now) {
    if (!alive) return;
    const dt = Math.min(0.15, (now - S.last) / 1000);
    S.last = now;
    S.t += dt;
    if (S.t >= 0 && !S.done) {
      let v = BASE;
      if (S.slow > 0) v *= 0.42;
      else if (S.boost > 0) v *= 1.5;
      const before = S.x;
      S.x += v * dt;
      S.air = Math.max(0, S.air - dt);
      S.duck = Math.max(0, S.duck - dt);
      S.slow = Math.max(0, S.slow - dt);
      S.boost = Math.max(0, S.boost - dt);
      S.flash = Math.max(0, S.flash - dt);
      S.msgT = Math.max(0, S.msgT - dt);
      for (const o of S.obs) {
        if (o.hit || o.lane !== S.lane || o.x < before || o.x > S.x) continue;
        o.hit = true;
        const up = S.air > 0, low = S.duck > 0;
        if (o.t === "hurdle" && !up) stumble("Ouch! Jump the hurdle");
        else if (o.t === "bar" && !low) stumble("Bonk! Duck under the bar");
        else if (o.t === "hole" && !up) stumble("Oops! Jump the hole");
        else if (o.t === "mud" && !up) { S.slow = 0.7; say("Sticky mud!"); }
        else if (o.t === "boost" && !up) { S.boost = 1.6; say("Boost!"); }
        else if (o.t === "item") { S.boost = 2.4; say("Carrot dash!"); }
      }
      for (const r of S.rivals) {
        if (r.x >= TRACK) continue;
        r.wob += dt;
        r.x += BASE * r.pace * (1 + 0.08 * Math.sin(r.wob * 1.7)) * dt;
        if (r.x >= TRACK && r.at == null) r.at = S.t;
      }
      if (S.x >= TRACK || S.t > 180) finish();
    }
    S.y += (LANE_Y[S.lane] - S.y) * Math.min(1, dt * 14);
    draw();
    if (alive && !S.done) raf = requestAnimationFrame(tick);
  }
  function stumble(m) { S.slow = 0.85; S.flash = 0.3; S.hits++; say(m); }
  function placeNow() { return 1 + S.rivals.filter((r) => r.x > S.x).length; }
  function finish() {
    S.done = true;
    const place = 1 + S.rivals.filter((r) => r.at != null).length;
    removeEventListener("keydown", onKey);
    pads.forEach((p) => p.remove());
    draw();
    const reward = hopReward(st, place);
    save();
    result(place, reward);
  }

  // ---------- result ----------
  function result(place, reward) {
    const hop = hopState(st);
    const card = el("div", "hop-card");
    card.innerHTML = `
      <div class="hop-place">${ord(place)}</div>
      <h2>${place === 1 ? "You beat George!" : place <= 3 ? "On the podium!" : "Good try!"}</h2>
      <div class="hop-row">
        ${reward.whistles ? `<span class="hop-chip">Coach Whistle <b>x${reward.whistles}</b><br><small style="font:600 3vh Signika,sans-serif;color:#8e7a62">next training sessions give x3 (you hold ${hop.whistles})</small></span>` : `<span class="hop-chip">No reward below 3rd. Try again!</span>`}
        ${reward.shoe ? `<span class="hop-chip">Golden Horseshoe <b>x1</b><br><small style="font:600 3vh Signika,sans-serif;color:#8e7a62">raises one stat's cap by +5</small></span>` : ""}
      </div>
      <div class="hop-shoe"></div>
      <div class="hop-btns"></div>`;
    const shoeBox = card.querySelector(".hop-shoe");
    const renderShoe = () => {
      shoeBox.innerHTML = "";
      if (hopState(st).shoes <= 0) return;
      shoeBox.append(el("p", "", `Use a Golden Horseshoe on ${who.name}: pick a stat (cap now / after)`));
      const row = el("div", "hop-row");
      STATS.forEach((name, i) => {
        const full = (who.shoes?.[i] || 0) >= 10;
        const b = el("button", "hop-stat" + (full ? " max" : ""), `${name}<br>${statCap(who, i)} → ${full ? "MAX" : statCap(who, i) + 5}`);
        b.onclick = () => { if (useHorseshoe(st, who, i)) { save(); renderShoe(); } };
        row.append(b);
      });
      shoeBox.append(row);
    };
    renderShoe();
    const btns = card.querySelector(".hop-btns");
    const again = el("button", "hop-btn plain", "Again");
    again.onclick = () => { card.remove(); lobby(); };
    const ok = el("button", "hop-btn", "DONE");
    ok.onclick = close;
    btns.append(again, ok);
    root.append(card);
  }

  // ---------- drawing (placeholder art) ----------
  function drawBackdrop() {
    g.fillStyle = "#8fd0f7"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#dff3ff"; g.beginPath(); g.moveTo(0, 150); g.lineTo(140, 70); g.lineTo(280, 150); g.lineTo(420, 60); g.lineTo(600, 150); g.lineTo(730, 80); g.lineTo(W, 150); g.closePath(); g.fill();
    g.fillStyle = "#6cc04a"; g.fillRect(0, 150, W, H - 150);
  }
  function draw() {
    drawBackdrop();
    const cam = S.x - 190;
    // bunting
    for (let i = 0; i < 30; i++) {
      const bx = ((i * 60 - cam * 0.5) % (W + 60) + W + 60) % (W + 60) - 30;
      g.fillStyle = ["#2d3f7a", "#ffcf3a", "#fff"][i % 3];
      g.beginPath(); g.moveTo(bx, 150); g.lineTo(bx + 22, 150); g.lineTo(bx + 11, 168); g.closePath(); g.fill();
    }
    // lanes
    LANE_Y.forEach((y, i) => {
      g.fillStyle = i % 2 ? "#d9a86a" : "#e3b77c";
      g.fillRect(0, y - 28, W, 56);
    });
    g.strokeStyle = "#fff8"; g.lineWidth = 2; g.setLineDash([18, 14]); g.lineDashOffset = cam % 32;
    for (const y of [LANE_Y[0] + 28, LANE_Y[1] + 28]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.setLineDash([]);
    // finish line
    const fx = TRACK - cam;
    if (fx < W + 40) { for (let r = 0; r < 12; r++) for (let c = 0; c < 2; c++) { g.fillStyle = (r + c) % 2 ? "#fff" : "#222"; g.fillRect(fx + c * 14, LANE_Y[0] - 28 + r * 14, 14, 14); } }
    // obstacles
    for (const o of S.obs) {
      const x = o.x - cam, y = LANE_Y[o.lane];
      if (x < -60 || x > W + 60) continue;
      if (o.t === "hurdle") { g.fillStyle = "#fff"; g.fillRect(x - 4, y - 26, 8, 44); g.fillStyle = "#e0557a"; g.fillRect(x - 6, y - 26, 12, 9); g.fillRect(x - 6, y - 8, 12, 9); label(x, y + 26, "JUMP"); }
      else if (o.t === "bar") { g.fillStyle = "#6a4522"; g.fillRect(x - 3, y - 46, 6, 64); g.fillStyle = "#f5a51c"; g.fillRect(x - 22, y - 46, 44, 10); label(x, y + 26, "DUCK"); }
      else if (o.t === "hole") { g.fillStyle = "#4a2f1a"; g.beginPath(); g.ellipse(x, y + 8, 30, 12, 0, 0, 7); g.fill(); label(x, y + 26, "JUMP"); }
      else if (o.t === "mud") { g.fillStyle = "#8a5a3c"; g.beginPath(); g.ellipse(x, y + 8, 40, 13, 0, 0, 7); g.fill(); g.fillStyle = "#a9744f"; g.beginPath(); g.ellipse(x - 8, y + 5, 14, 5, 0, 0, 7); g.fill(); }
      else if (o.t === "boost") { g.fillStyle = "#45b6ff"; g.beginPath(); g.ellipse(x, y + 8, 34, 12, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "18px Lilita, sans-serif"; g.textAlign = "center"; g.fillText("»»", x, y + 14); }
      else if (o.t === "item" && !o.hit) { g.fillStyle = "#ffcf3a"; g.fillRect(x - 13, y - 22, 26, 26); g.fillStyle = "#fff"; g.font = "20px Lilita, sans-serif"; g.textAlign = "center"; g.fillText("?", x, y - 2); }
    }
    // rivals
    for (const r of S.rivals) {
      const x = r.x - cam;
      if (x < -40 || x > W + 40) continue;
      // rivals run on the grass strip behind the lanes so they never hide obstacles
      const y = 158 + r.lane * 7 + Math.sin(r.wob * 9) * 2;
      g.save(); g.translate(x, y); g.scale(0.62, 0.62); runner(0, 0, r.color, null, 0, r.wob); g.restore();
      g.fillStyle = "#fff"; g.strokeStyle = r.color; g.lineWidth = 3; g.font = "12px Lilita, sans-serif"; g.textAlign = "center"; g.strokeText(r.name, x, y - 22); g.fillText(r.name, x, y - 22);
    }
    // player
    const hopY = S.air > 0 ? Math.sin((1 - S.air / 0.62) * Math.PI) * 46 : 0;
    if (S.flash > 0) { g.fillStyle = "#ff000030"; g.fillRect(0, 0, W, H); }
    g.fillStyle = "#0003"; g.beginPath(); g.ellipse(190, S.y + 16, 22 - hopY * 0.15, 6, 0, 0, 7); g.fill();
    runner(190, S.y - hopY, "#b8a4e8", head(who), S.duck > 0 ? 1 : 0, S.t);
    if (S.boost > 0) { g.strokeStyle = "#fff"; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(150 - i * 14, S.y - hopY - 14 + i * 10); g.lineTo(120 - i * 14, S.y - hopY - 14 + i * 10); g.stroke(); } }
    // HUD: progress bar with heads
    g.fillStyle = "#fffc"; rr(150, 14, 544, 18, 9); g.fill();
    for (const r of S.rivals) dot(150 + 544 * Math.min(1, r.x / TRACK), 23, r.color, 6);
    dot(150 + 544 * Math.min(1, S.x / TRACK), 23, "#8f6cd8", 9);
    g.fillStyle = "#2d3f7a"; g.font = "22px Lilita, sans-serif"; g.textAlign = "left"; g.fillText("Hurdle Hop", 16, 30);
    g.textAlign = "right"; g.font = "34px Lilita, sans-serif"; g.fillStyle = "#fff"; g.strokeStyle = "#2d3f7a"; g.lineWidth = 6; g.lineJoin = "round";
    const p = S.done ? "" : ord(placeNow());
    g.strokeText(p, W - 16, 38); g.fillText(p, W - 16, 38);
    if (S.msgT > 0) { g.textAlign = "center"; g.font = "30px Lilita, sans-serif"; g.strokeText(S.msg, W / 2, 86); g.fillText(S.msg, W / 2, 86); }
    if (S.t < 0) { g.textAlign = "center"; g.font = "110px Lilita, sans-serif"; const n = Math.ceil(-S.t); g.strokeText(n, W / 2, 150); g.fillStyle = "#ffcf3a"; g.fillText(n, W / 2, 150); }
  }
  function runner(x, y, color, img, ducking, t) {
    const sq = ducking ? 0.6 : 1;
    g.fillStyle = color;
    g.beginPath(); g.ellipse(x, y - 4 * sq, 24, 17 * sq, 0, 0, 7); g.fill();
    const leg = Math.sin((t || 0) * 22) * 6;
    g.fillRect(x - 14 + leg, y + 6, 6, 12); g.fillRect(x + 8 - leg, y + 6, 6, 12);
    if (img && img.complete && img.naturalWidth) { const s = 40; g.save(); g.beginPath(); g.arc(x + 20, y - 22 * sq, s / 2, 0, 7); g.clip(); g.drawImage(img, x, y - 22 * sq - s / 2, s, s); g.restore(); g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(x + 20, y - 22 * sq, s / 2, 0, 7); g.stroke(); }
    else { g.beginPath(); g.arc(x + 20, y - 20 * sq, 13, 0, 7); g.fill(); }
  }
  function label(x, y, text) { g.fillStyle = "#fffd"; g.font = "11px Lilita, sans-serif"; g.textAlign = "center"; g.fillText(text, x, y); }
  function dot(x, y, color, r) { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.fill(); g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  lobby();
  // test hook
  root.hop = { get S() { return S; }, jump, duck, lane, finishNow: () => { S.x = TRACK; } };
}
