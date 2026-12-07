// Hurdle Hop (v2, 7 Dec 2026): the Alpaca Breeders' Association's practice race.
// It uses the normal race and track. During the run the player gets JUMP and
// DUCK prompts; a good tap gives a burst of speed, a miss slows the alpaca.
// Every runner starts level, so the place comes from the player's timing.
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
import { Ns } from "../data/equipment.js";
import { Gi, Rv } from "../race/simulation.js";
import { findRaceSeed } from "../systems/career.js";

const STATS = ["Speed", "Stamina", "Power", "Guts", "Wit"];
const ord = (n) => ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"][n - 1] || n + "th";
// GOOD also gives back a little stamina, so a burst never makes the alpaca fade at the end.
const GOOD = { burst: 0.12, t: 2.2, hp: 0.06 };
const BAD = { burst: -0.1, t: 1.6 };

const CSS = `
.hop{position:fixed;inset:0;z-index:80;background:#0a1946a6;font-family:Lilita,sans-serif;color:#4a2f1a;user-select:none;-webkit-user-select:none;touch-action:none}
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
.qte{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:Lilita,sans-serif}
.qte-pad{position:absolute;right:2.5vw;bottom:20vh;display:flex;gap:2vw;pointer-events:auto}
.qte-pad button{width:21vh;height:21vh;min-width:64px;min-height:64px;border:0;border-radius:50%;font:6vh Lilita,sans-serif;color:#fff;box-shadow:0 1vh #0005;opacity:.55;transition:opacity .1s,transform .1s}
.qte-pad .j{background:linear-gradient(#7fd35a,#3fa91e)}.qte-pad .d{background:linear-gradient(#ffb163,#ef7a1c)}
.qte-pad button.want{opacity:1;transform:scale(1.14);box-shadow:0 1vh #0005,0 0 0 1.6vh #fff8}
.qte-call{position:absolute;left:50%;top:24vh;transform:translateX(-50%);padding:1.6vh 5vh 2.6vh;border-radius:5vh;color:#fff;font-size:11vh;line-height:1;text-shadow:0 .6vh #0005;display:none;text-align:center}
.qte-call.j{display:block;background:linear-gradient(#7fd35a,#3fa91e)}.qte-call.d{display:block;background:linear-gradient(#ffb163,#ef7a1c)}
.qte-call u{position:absolute;left:8%;bottom:1vh;height:1.2vh;border-radius:1vh;background:#fff}
.qte-say{position:absolute;left:50%;top:44vh;transform:translateX(-50%);font-size:9vh;color:#fff;-webkit-text-stroke:1.2vh #2d3f7a;paint-order:stroke fill;opacity:0;transition:opacity .15s}
.qte-say.on{opacity:1}.qte-say.bad{-webkit-text-stroke-color:#e0557a}
.qte-score{position:absolute;left:50%;top:13vh;transform:translateX(-50%);padding:.8vh 2.4vh;border-radius:3vh;background:#fffd;font-size:4vh;color:#2d3f7a}
body.hop-live .r-skip{display:none!important}
`;

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
let styled = false;
function style() {
  if (styled) return;
  styled = true;
  document.head.append(el("style", "", CSS));
}

// ---------- lobby ----------
export function openHurdleHop(ctx) {
  const st = ctx.st;
  if (document.querySelector(".hop")) return;
  style();
  const save = () => { try { ctx.original?.save(true); } catch {} };
  const racers = () => st.herd.filter((a) => !a.retired);
  let who = racers().find((a) => a.id === st.career?.who) || racers()[0];
  const root = el("div", "hop");
  document.body.append(root);
  const close = () => root.remove();
  function lobby() {
    root.replaceChildren();
    const hop = hopState(st);
    const why = hopCanEnter(st, who);
    const card = el("div", "hop-card");
    card.innerHTML = `
      <h2>Hurdle Hop</h2>
      <p>The Breeders' Association practice race. Everyone starts level: your timing decides the place, not the stats.</p>
      <div class="hop-george"><img src="./img/characters/george/body-blank.webp" alt=""><span>"Beat me at the Hurdle Hop, if you can!"<br><b>Uncle George</b></span></div>
      <div class="hop-who"></div>
      <div class="hop-how"><span>Watch for the call</span><span>Tap JUMP or DUCK in time</span><span>Good tap = burst of speed</span><span>Miss = stumble</span></div>
      <div class="hop-row">
        <span class="hop-chip${hop.tickets ? "" : " bad"}">Hop Tickets <b>${hop.tickets} / ${HOP.ticketHold}</b></span>
        <span class="hop-chip${(st.carrots[0] || 0) >= HOP.carrots ? "" : " bad"}">Entry <b>1 ticket + ${HOP.carrots} carrots</b> (you have ${st.carrots[0] || 0})</span>
        <span class="hop-chip">Rewards <b>Coach Whistles 3 / 2 / 1</b> · 1st: <b>Golden Horseshoe</b></span>
      </div>
      <div class="hop-btns"></div>`;
    const list = card.querySelector(".hop-who");
    for (const a of racers()) {
      const d = el("div", a === who ? "on" : "", `<img src="./img/feature/head-${a.coat}.webp" alt="">${a.name}<small>${Math.max(0, hopRunsLeft(st, a.id))} / ${HOP.runsPerAlpaca} runs today</small>`);
      d.onclick = () => { who = a; lobby(); };
      list.append(d);
    }
    const btns = card.querySelector(".hop-btns");
    const back = el("button", "hop-btn plain", "Back");
    back.onclick = close;
    const go = el("button", "hop-btn" + (why ? " off" : ""), "ENTER");
    go.onclick = () => {
      if (hopCanEnter(st, who)) return;
      hopEnter(st, who);
      save();
      close();
      startRace(ctx, who);
    };
    btns.append(back, go);
    if (why) { const p = el("p", "", why); p.style.color = "#e0557a"; card.insertBefore(p, btns); }
    root.append(card);
  }
  lobby();
}

// ---------- the race: the normal race with JUMP / DUCK calls ----------
function startRace(ctx, who) {
  const st = ctx.st;
  st.career.who = who.id;
  let reward = null, place = 0;
  const live = { on: true, who, good: 0, miss: 0 };
  ctx.hopLive = live;
  Ns({
    title: "Hurdle Hop",
    ground: "Grass",
    m: 1400,
    once: true,
    headline: true,
    style: "Pace",
    pay: (p) => {
      place = p;
      reward = hopReward(st, p);
      live.result = { place: p, reward };
      return 0;
    },
    win: () => ({ pct: 50, label: "Your timing" }),
    // Start from a mid-pack run so stats do not decide it.
    fix: (style) => {
      const o = Rv(), found = findRaceSeed(o, style, 4);
      o.formK = found?.formK ?? 1;
      Gi(o);
      return found?.seed ?? null;
    },
    note: (p) =>
      p == null
        ? { img: "./img/feature/carrot-1.webp", small: "Tap JUMP and DUCK in time", big: "Win Coach Whistles" }
        : reward?.whistles
          ? { img: "./img/feature/carrot-1.webp", small: reward.shoe ? "Plus a Golden Horseshoe!" : "Next training x3", big: `Coach Whistle x${reward.whistles}`, got: true }
          : { img: "./img/feature/carrot-1.webp", small: "Top 3 wins whistles", big: "Try again" },
  });
  ctx.race.stand({ name: who.name, coat: who.coat, st: [...who.st], skill: null });
  ctx.race.way = "Hurdle Hop";
  ctx.afterRace = () => ((ctx.afterRace = null), "home");
  ctx.go("race");
  runCalls(ctx, live);
}

function runCalls(ctx, live) {
  style();
  const layer = el("div", "qte");
  const call = el("div", "qte-call"), say = el("div", "qte-say"), score = el("div", "qte-score");
  const pad = el("div", "qte-pad");
  const jb = el("button", "j", "JUMP"), db = el("button", "d", "DUCK");
  pad.append(db, jb);
  layer.append(score, call, say, pad);
  let want = null, until = 0, next = 0, sayT = 0, started = 0, shown = false;
  const player = () => ctx.race?.sim?.player;
  const apply = (k) => { const p = player(); if (p) { p.burst = k.burst; p.burstT = k.t; if (k.hp) p.hp = Math.min(1, p.hp + k.hp); } };
  const tell = (text, bad) => { say.textContent = text; say.className = "qte-say on" + (bad ? " bad" : ""); sayT = performance.now() + 700; };
  // Calls are placed by distance (race track is 0..1200), not by clock: same number of calls at x1 or x2 speed, on fast or slow phones.
  const gap = (d) => { const p = player(); next = (p ? p.pos : 0) + (d ?? 100 + Math.random() * 40); };
  const clearCall = () => { want = null; call.className = "qte-call"; jb.classList.remove("want"); db.classList.remove("want"); };
  const press = (kind) => {
    if (!shown || !want) { if (shown) { apply(BAD); live.miss++; tell("Too early!", true); gap(60); } return; }
    if (kind === want) { apply(GOOD); live.good++; tell(["Nice!", "Great!", "Perfect!"][live.good % 3]); try { ctx.sfx?.pick?.(); } catch {} }
    else { apply(BAD); live.miss++; tell("Wrong one!", true); }
    clearCall();
    gap();
  };
  jb.addEventListener("pointerdown", (e) => { e.preventDefault(); press("j"); });
  db.addEventListener("pointerdown", (e) => { e.preventDefault(); press("d"); });
  const key = (e) => { if (e.key === " " || e.key === "ArrowUp") press("j"); else if (e.key === "ArrowDown") press("d"); };
  addEventListener("keydown", key);
  live.press = press;
  const stop = () => { clearInterval(iv); removeEventListener("keydown", key); layer.remove(); document.body.classList.remove("hop-live"); };
  const iv = setInterval(() => {
    const state = ctx.race?.state, now = performance.now(), p = player();
    const running = state === "run" && p && p.finishT == null && p.moved !== false;
    if (running && !shown) { shown = true; started = now; next = 90; document.body.append(layer); document.body.classList.add("hop-live"); }
    if (shown && !running) { layer.style.display = "none"; }
    if (shown && running) {
      layer.style.display = "";
      score.textContent = `Good ${live.good} · Miss ${live.miss}`;
      if (sayT && now > sayT) { say.className = "qte-say"; sayT = 0; }
      if (!want && p.pos >= next && p.pos < 1120) {
        want = Math.random() < 0.5 ? "j" : "d";
        until = now + 1350;
        call.className = "qte-call " + want;
        call.innerHTML = (want === "j" ? "JUMP!" : "DUCK!") + "<u></u>";
        (want === "j" ? jb : db).classList.add("want");
      }
      if (want) {
        const left = Math.max(0, (until - now) / 1350);
        const bar = call.querySelector("u");
        if (bar) bar.style.width = left * 84 + "%";
        if (now > until) { apply(BAD); live.miss++; tell("Miss!", true); clearCall(); gap(); }
      }
    }
    // Race is over and the player is back on the ranch: show the rewards.
    if (live.result && ctx.originalRoute === "home" && !["run", "result", "prep"].includes(state)) {
      stop();
      ctx.hopLive = null;
      showResult(ctx, live);
    }
    // The player backed out before racing.
    if (!live.result && !shown && ctx.originalRoute === "home" && state !== "prep" && now - (live.t0 ||= now) > 4000) { stop(); ctx.hopLive = null; }
  }, 60);
}

// ---------- rewards ----------
function showResult(ctx, live) {
  const st = ctx.st, { place, reward } = live.result, who = live.who;
  const save = () => { try { ctx.original?.save(true); } catch {} };
  const root = el("div", "hop");
  const hop = hopState(st);
  const card = el("div", "hop-card");
  card.innerHTML = `
    <div class="hop-place">${ord(place)}</div>
    <h2>${place === 1 ? "You beat George!" : place <= 3 ? "On the podium!" : "Good try!"}</h2>
    <p>Good taps ${live.good} · Misses ${live.miss}</p>
    <div class="hop-row">
      ${reward.whistles ? `<span class="hop-chip">Coach Whistle <b>x${reward.whistles}</b><br><small style="font:600 3vh Signika,sans-serif;color:#8e7a62">your next training sessions give x3 (you hold ${hop.whistles})</small></span>` : `<span class="hop-chip">No reward below 3rd. Try again!</span>`}
      ${reward.shoe ? `<span class="hop-chip">Golden Horseshoe <b>x1</b><br><small style="font:600 3vh Signika,sans-serif;color:#8e7a62">raises one stat's cap by +5</small></span>` : ""}
    </div>
    <div class="hop-shoe"></div>
    <div class="hop-btns"></div>`;
  const shoeBox = card.querySelector(".hop-shoe");
  const renderShoe = () => {
    shoeBox.innerHTML = "";
    if (hopState(st).shoes <= 0) return;
    shoeBox.append(el("p", "", `Use a Golden Horseshoe on ${who.name}: pick a stat (cap now → after)`));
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
  again.onclick = () => { root.remove(); openHurdleHop(ctx); };
  const ok = el("button", "hop-btn", "DONE");
  ok.onclick = () => { root.remove(); save(); };
  btns.append(again, ok);
  root.append(card);
  document.body.append(root);
  save();
}
