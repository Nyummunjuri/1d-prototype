// Hurdle Hop (v2, 7 Dec 2026): the Alpaca Breeders' Association's practice race.
// Lobby, tickets and rewards live here; the run itself is the standalone
// Hurdle Hop track (lane switch, jump, duck) from src/hop/hurdle-hop-race.js.
import {
  HOP,
  hopCanEnter,
  hopEnter,
  hopAfterRun,
  hopGeorge,
  hopReward,
  hopStage,
  hopRunsLeft,
  hopState,
  useHorseshoe,
  statCap,
} from "../data/balance-v2.js";
import { startHurdleHop } from "../hop/hurdle-hop-race.js";
import { statCellHTML } from "./stat-cell.js";
import { Ae, An, Je, M, Qt, rn, tn } from "./components.js";
import { raceStrip } from "./race-strip.js";

const STATS = ["Speed", "Stamina", "Power", "Guts", "Wit"];
const ord = (n) => ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"][n - 1] || n + "th";

// 8 Dec 2026: the Hurdle Hop is a loop of 5 stages, each adds one thing (temp icons until the stage icons arrive).
// rules: which "How to win" columns the stage shows; isNew: the column that is new in this stage.
const HOP_ART = "./img/hop/";
export const HOP_STAGES = [
  { name: "Hurdles", title: "Hurdle Lane", art: HOP_ART + "refinement/obs_hurdle.webp", rules: ["lane", "jump", "slide", "speed"], isNew: null },
  { name: "Mud", title: "Mud Puddles", art: HOP_ART + "refinement/obs_mud.webp", rules: ["lane", "jump", "slide", "speed"], isNew: "jump" },
  { name: "Speed strips", title: "Speed Strips", art: HOP_ART + "loop/speed-strip.webp", rules: ["lane", "jump", "slide", "speed"], isNew: "speed" },
  { name: "Tires", title: "Tire Run", art: HOP_ART + "tire/obs_hole.webp", rules: ["lane", "jump", "slide", "speed"], isNew: "jump" },
  { name: "Wings", title: "Wing Leap", art: HOP_ART + "loop/wings.webp", rules: ["lane", "jump", "slide", "speed", "wings"], isNew: "wings" },
];
const HOP_TICKET = "./img/hop-ui/hop-ticket.webp";
// George's one line when you tap his face (once per appearance), and when you pass him
const GEORGE_TAUNTS = ["Last run was mine. Try to keep up!", "I'll be waiting at the finish line.", "Fluffy legs won't beat these old hooves!"];
const GEORGE_LOSES = ["Fine, fine... you got me this time!", "Hah! Fast hooves. Take these.", "Beaten by a fluffball. Well run!"];
const GEORGE_FACE = ["body-blank", "wrinkles", "stubble", "eyes-open", "nose", "mouth-smile"].map((f) => `<img src="./img/characters/george/${f}.webp" draggable="false">`).join("");
const pickLine = (lines) => lines[Math.floor(Math.random() * lines.length)];

const CSS = `
.cc-tile.g-coral{background:linear-gradient(#ffa27a,#ee6a43);box-shadow:0 6px #b8482a,inset 0 0 0 5px #ffffff66}
.cc-tile.g-coral b{-webkit-text-stroke-color:#a83c1e}
.hop-on .cc-tile.won{filter:none}
.cc-gnd.coral{background:#ee6a43}
.hop-rules-h{margin:4px 0 6px;font:600 18px/22px Signika;color:#8e7a62;letter-spacing:.06em;text-transform:uppercase}
.hop-rules{display:grid;grid-template-columns:repeat(4,1fr);border-radius:18px;overflow:hidden;background:#fff;box-shadow:inset 0 0 0 3px #e3e9f5}
.hop-rule{text-align:center;padding-bottom:8px}.hop-rule+.hop-rule{box-shadow:inset 3px 0 #e3e9f5}
.hop-rule h6{margin:0;height:34px;font:400 20px/34px Lilita;color:#fff;background:linear-gradient(#ff9a72,#ee6a43)}
.hop-rule div{height:60px;display:flex;align-items:center;justify-content:center;gap:4px}.hop-rule img{height:52px}
.hop-rule small{font:600 17px/20px Signika;color:#8e7a62}
.hop-gchip{position:absolute;right:12px;top:12px;display:flex;align-items:center;gap:8px;padding:4px 16px 4px 4px;border-radius:26px;background:#ffffffe8;font:400 22px/1 Lilita;color:#2d3f7a;box-shadow:0 2px 6px #0003}
.hop-gchip .gh{position:relative;width:48px;height:48px;border-radius:50%;overflow:hidden;background:#cfe9ff}
.hop-gchip .gh img{position:absolute;left:50%;top:-2px;width:120px;transform:translate(-50%)}
.rs-pk em.g{background:#3fa91e}
.hop{position:fixed;inset:0;z-index:80;background:#0a1946a6;font-family:Lilita,sans-serif;color:#4a2f1a;user-select:none;-webkit-user-select:none;touch-action:none}
.hop canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#8fd0f7}
.hop.hh-play{background:#10223f;z-index:85}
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
.hop-shoes{margin:1.6vh auto 0;max-width:150vh}.hop-shoe-cell{cursor:pointer}.hop-shoe-cell:active{transform:translateY(.4vh)}.hop-shoe-cell.max{opacity:.5;pointer-events:none}.hop-shoes .sc-h{height:5vh;font-size:2.8vh;line-height:5vh}.hop-shoes .sc-h img{height:3vh}.hop-shoes .sc-v{height:6.4vh;font-size:4.4vh}.hop-shoes .sc-v em.cap{font-size:2.8vh}.hop-shoes .sc-l{font-size:2.2vh;line-height:2.6vh}.hop-shoes .sc-bar{height:1.2vh;margin:0 1.4vh}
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
.hop-on .cc-card{position:relative;overflow:visible}
.hop-on .hop-rules{grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.hop-on .hop-rule{min-width:0}.hop-on .hop-rule div{padding:0 6px}.hop-on .hop-rule img{min-width:0;max-width:48%;height:48px;object-fit:contain}.hop-on .hop-rule small{display:block;padding:0 4px;white-space:nowrap}
.hop-rule.new{box-shadow:inset 0 0 0 4px #ffc23d}.hop-rule+.hop-rule.new{box-shadow:inset 0 0 0 4px #ffc23d}
.hop-rule h6 em{margin-left:6px;padding:0 8px;border-radius:12px;background:#ffc23d;color:#6b3d00;font:400 16px/22px Lilita;font-style:normal;vertical-align:2px}
.hop-g{position:absolute;z-index:3;left:-22px;top:-22px;width:109px;height:109px;border-radius:50%;overflow:hidden;background:#cfe9ff;box-shadow:0 0 0 6px #fff,0 0 0 11px #f0457a,0 6px 12px #0005;cursor:pointer;transform:rotate(-15deg);animation:hopGwob 1.6s ease-in-out infinite;pointer-events:auto}
.hop-g img{position:absolute;left:50%;top:-11px;width:207px;transform:translate(-50%)}
.hop-g.used{animation:none;cursor:default}
@keyframes hopGwob{0%,100%{transform:rotate(-15deg)}50%{transform:rotate(-7deg)}}
.hop-say{position:absolute;z-index:4;left:98px;top:-36px;padding:11px 22px;border-radius:26px;background:#f0457a;box-shadow:0 6px 16px #0004;font:24px/28px Lilita;color:#fff;white-space:nowrap;opacity:0;transform:scale(.6);transform-origin:0 50%;pointer-events:none;transition:opacity .15s,transform .2s cubic-bezier(.3,1.6,.5,1)}
.hop-say:before{content:"";position:absolute;left:-15px;top:12px;border:13px solid transparent;border-right:17px solid #f0457a;border-left:0}
.hop-say.on{opacity:1;transform:scale(1)}
.hop-gwin{display:flex;align-items:center;justify-content:center;gap:2vh;margin:1.5vh 0}
.hop-gwin .gh{position:relative;width:12vh;height:12vh;border-radius:50%;overflow:hidden;background:#cfe9ff;box-shadow:0 0 0 .6vh #fff,0 0 0 1.1vh #f0457a;flex:none}
.hop-gwin .gh img{position:absolute;left:50%;top:-1.2vh;width:23vh;transform:translate(-50%)}
.hop-gwin span{padding:1.4vh 2.4vh;border-radius:3vh;background:#f0457a;font:3.6vh Lilita,sans-serif;color:#fff;text-align:left}
.hop-gwin span small{display:block;font:600 3vh Signika,sans-serif;color:#ffe3ec}
.hop-gwin .hop-gc{display:flex;align-items:center;gap:.6vh;padding:1vh 2.2vh 1vh 1.2vh;border-radius:3vh;background:#fff;box-shadow:inset 0 0 0 .5vh #f6a9c0;font:400 4.4vh Lilita,sans-serif;color:#c2325f}
.hop-gwin .hop-gc img{width:6vh;height:6vh;object-fit:contain}
.hop-card.gw .hop-place{font-size:11vh}.hop-card.gw h2{font-size:6vh}.hop-card.gw .hop-gwin{margin:.8vh 0}.hop-card.gw .hop-row{margin:1.2vh 0}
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
// The game ctx (st, save, sfx) set by startV2Ui, so the Race tab card can open Hurdle Hop.
let hopCtx = null;
export const setHopCtx = (c) => (hopCtx = c);
export const getHopCtx = () => hopCtx;
export function openHurdleHop(ctx) {
  const st = ctx.st;
  if (document.querySelector(".hop")) return;
  // 8 Dec 2026: the lobby is a race-set screen (route "hop") like Career and Headline Cup.
  if (ctx.has?.("hop")) {
    if (ctx.originalRoute === "hop") ctx.hopPaint?.();
    else ctx.go("hop");
    return;
  }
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
      <div class="hop-how"><span>▲▼ change lane</span><span>JUMP hurdles and holes</span><span>DUCK under bars</span><span>Blue pads = boost</span></div>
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

// ---------- the race: the standalone Hurdle Hop track (src/hop/hurdle-hop-race.js) ----------
// Lane switch, jump and duck; the place comes from the player's hands, not stats.
async function startRace(ctx, who) {
  const st = ctx.st;
  st.career.who = who.id;
  style();
  const root = el("div", "hop hh-play");
  document.body.append(root);
  document.body.classList.add("hop-live");
  ctx.hopLive = { on: true, who };
  let res = { place: 5, hits: 0, time: 0 };
  try {
    res = await startHurdleHop(root, {
      runner: { name: who.name, coat: ((who.coat - 1) % 12) + 1 },
      round: hopStage(st),
      assets: "./img/hop/",
      onSound: (n) => { try { (n === "hit" ? ctx.sfx?.no : ctx.sfx?.pick)?.(); } catch {} },
    });
  } finally {
    root.remove();
    document.body.classList.remove("hop-live");
    ctx.hopLive = null;
  }
  const reward = hopReward(st, res.place);
  // Did you pass George? The race may report each rival's place (res.rivals: [{name, place}]);
  // without it, George is the fastest rival, so only 1st place is sure to be ahead of him.
  const g = (res.rivals || []).find((r) => r.name === "George");
  const beatGeorge = g ? res.place < g.place : res.place === 1;
  const wasAhead = hopGeorge(st).ahead;
  reward.carrots = hopAfterRun(st, beatGeorge);
  reward.georgeBeaten = wasAhead && beatGeorge;
  showResult(ctx, { result: { place: res.place, reward }, who, hits: res.hits, time: res.time });
}

// ---------- rewards ----------
function showResult(ctx, live) {
  const st = ctx.st, { place, reward } = live.result, who = live.who;
  const save = () => { try { ctx.original?.save(true); } catch {} };
  const root = el("div", "hop");
  const hop = hopState(st);
  const card = el("div", "hop-card" + (reward.georgeBeaten ? " gw" : ""));
  card.innerHTML = `
    <div class="hop-place">${ord(place)}</div>
    <h2>${place === 1 ? "You won!" : place <= 3 ? "On the podium!" : "Good try!"}</h2>
    <p>Time ${live.time}s · Hits ${live.hits}</p>
    ${reward.georgeBeaten ? `<div class="hop-gwin"><span class="gh">${GEORGE_FACE}</span><span>"${pickLine(GEORGE_LOSES)}"<small>George</small></span><b class="hop-gc"><img src="./img/feature/carrot-1.webp" alt="">+${reward.carrots}</b></div>` : ""}
    <div class="hop-row">
      ${reward.whistles ? `<span class="hop-chip">Coach Whistle <b>x${reward.whistles}</b><br><small style="font:600 3vh Signika,sans-serif;color:#8e7a62">turn one on in training for x3 (you hold ${hop.whistles})</small></span>` : `<span class="hop-chip">No reward below 3rd. Try again!</span>`}

      ${reward.shoe ? `<span class="hop-chip">Golden Horseshoe <b>x1</b><br><small style="font:600 3vh Signika,sans-serif;color:#8e7a62">raises one stat's cap by +5</small></span>` : ""}
    </div>
    <div class="hop-shoe"></div>
    <div class="hop-btns"></div>`;
  const shoeBox = card.querySelector(".hop-shoe");
  const renderShoe = () => {
    shoeBox.innerHTML = "";
    if (hopState(st).shoes <= 0) return;
    shoeBox.append(el("p", "", `Use a Golden Horseshoe on ${who.name}: pick a stat (cap now → after)`));
    // shared stat cell (stat-cell.js) in "cap" mode: the big number is the cap, the label shows the current value
    const row = el("div", "sc-row hop-shoes");
    STATS.forEach((name, i) => {
      const full = (who.shoes?.[i] || 0) >= 10, cap = statCap(who, i);
      const b = el("div", "hop-shoe-cell" + (full ? " max" : ""), statCellHTML(i, who.st?.[i] ?? 0, cap, { mode: "cap", capTo: full ? null : cap + 5 }));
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


// ---------- lobby screen (route "hop"), 8 Dec 2026 race set ----------
// Same frame as Career / Headline Cup: runner on the left with the picker, a strip of today's runs,
// the card (course, how to win, rewards, note) and the cost next to ENTER. No stat bars: timing wins.
export function createHopScreen(i) {
  return {
    hop: {
      enter() {
        const { S: t, st: e, root: n } = i;
        style();
        const racers = () => e.herd.filter((a) => !a.retired);
        let who = racers().find((a) => a.id === e.career?.who) || racers()[0];
        const stand = (a) => ({ name: a.name, coat: a.coat, st: [...a.st], skill: null });
        i.race.surfaceHint = { ground: "Grass", course: "Hurdle Hop" };
        t.guest = i.race;
        if (who) i.race.stand(stand(who));
        Ae(n, "Hurdle Hop", { icon: "nav-race" });
        An(n, e);
        tn(n);
        const side = M("div", "rc-side"), name = M("div", "rc-who"), pick = M("div", "rc-apts rs-pick");
        side.append(name, pick);
        n.append(side);
        const panel = M("div", "fx-panel rc-panel cc-on hl-on hop-on rs-a");
        n.append(panel);
        const entry = M("div", "rs-entry");
        n.append(entry);
        const img = (src, c = "") => `<img class="${c}" src="${src}" draggable="false">`;
        const go = Je(n, "ENTER", () => {
          if (!who || hopCanEnter(e, who)) return;
          hopEnter(e, who);
          try { i.original?.save(true); } catch {}
          startRace(i, who).then(() => paint());
        });
        const george = ["body-blank", "wrinkles", "stubble", "eyes-open", "nose", "mouth-smile"].map((f) => img(`./img/characters/george/${f}.webp`)).join("");
        function paint() {
          const hop = hopState(e);
          name.textContent = who ? who.name : "No racer";
          who && name.append(rn(who));
          pick.replaceChildren(
            ...racers().map((a) => {
              const left = Math.max(0, hopRunsLeft(e, a.id));
              const d = M("div", "rs-pk" + (a === who ? " on" : ""), `${img(a.face || `./img/feature/head-${a.coat}.webp`)}<b>${a.name}</b><em class="${left ? "g" : ""}">${left} run${left === 1 ? "" : "s"}</em>`);
              Qt(d, () => { if (a !== who) { who = a; e.career.who = a.id; i.fade(() => { i.race.stand(stand(a)); paint(); }); } }, !1);
              return d;
            }),
          );
          // 8 Dec 2026 option A: the track shows the 5-stage loop; tickets sit at the right end
          const stage = hopStage(e), S5 = HOP_STAGES[stage - 1];
          const msLeft = HOP.ticketMs - (Date.now() - hop.at);
          const row = raceStrip(
            HOP_STAGES.map((g, k) => ({
              art: g.art,
              name: `Stage ${k + 1}`,
              st: k + 1 < stage ? "done" : k + 1 === stage ? "now" : "next",
              sub: g.name + (k === HOP_STAGES.length - 1 ? " · ↻ 1" : ""),
            })),
            {
              tickets: {
                art: HOP_TICKET,
                label: `Tickets ${hop.tickets} / ${HOP.ticketHold}`,
                sub: hop.tickets >= HOP.ticketHold ? "Full" : ((m) => "+1 in " + (m >= 60 ? Math.floor(m / 60) + "h " : "") + (m % 60) + "m")(Math.max(1, Math.ceil(msLeft / 6e4))),
              },
            },
          );
          // Items work like this (8 Dec 2026): eat a carrot = speed up; eat wings = your next jump goes far.
          const RULE = {
            lane: ["Change lane", ["./img/hop/finished/btn_lane_up.webp", "./img/hop/finished/btn_lane_down.webp"], "Tap ▲ ▼"],
            jump: ["Jump", ["./img/hop/finished/btn_jump_up.webp", stage >= 4 ? "./img/hop/tire/obs_hole.webp" : stage >= 2 ? "./img/hop/refinement/obs_mud.webp" : "./img/hop/refinement/obs_hurdle.webp"], stage >= 4 ? "Hurdles, tires" : stage >= 2 ? "Hurdles, mud" : "Hurdles"],
            slide: ["Slide", ["./img/hop/finished/btn_duck_up.webp", "./img/hop/refinement/obs_bar.webp"], "Under bars"],
            speed: ["Speed up", ["./img/feature/carrot-1.webp", ...(stage >= 3 ? ["./img/hop/loop/speed-strip.webp"] : [])], stage >= 3 ? "Carrots, strips" : "Eat carrots"],
            wings: ["Wings", ["./img/hop/loop/wings.webp"], "Eat: jump far"],
          };
          const rule = (id) => {
            const [title, pics, sub] = RULE[id], nw = S5.isNew === id;
            return `<div class="hop-rule${nw ? " new" : ""}"><h6>${title}${nw ? "<em>NEW</em>" : ""}</h6><div>${pics.map((p) => img(p)).join("")}</div><small>${sub}</small></div>`;
          };
          const G = hopGeorge(e);
          const card = M("div", "cc-card");
          card.innerHTML = `${G.ahead ? `<div class="hop-g${G.tapped ? " used" : ""}">${george}</div><div class="hop-say"></div>` : ""}<div class="cc-thumb hl-pic" style="background-image:url(./img/hop-ui/hop-thumb.webp)"><span class="cc-dist">3 lanes</span></div>
            <div class="cc-info"><div class="cc-top"><b class="cc-name">${S5.title}</b><i class="cc-gnd coral">Stage ${stage}</i></div>
            <div><div class="rs-zone">How to win · clean jumps and slides add speed</div>
            <div class="hop-rules" style="--n:${S5.rules.length}">${S5.rules.map(rule).join("")}</div></div>
            <div class="hl-meds"><div class="hl-m on">${img("./img/hop-ui/whistle.webp")}<span><b>Whistle</b>×${HOP.whistles[1]} · ×${HOP.whistles[2]} · ×${HOP.whistles[3]}</span></div><div class="hl-m on">${img("./img/hop-ui/horseshoe.webp")}<span><b>1st bonus</b>Horseshoe</span></div>${G.ahead ? `<div class="hl-m on pk">${img("./img/feature/carrot-1.webp")}<span><b>Beat George</b>×${HOP.georgeCarrots[0]}–${HOP.georgeCarrots[1]}</span></div>` : ""}</div>
            <div class="cc-note">${G.ahead ? "George beat you last run. Pass him to win carrots." : `Coach Whistle: turn one on in training for <b>×${HOP.whistleBoost}</b>. You hold <b>${hop.whistles}</b>.`}</div></div>`;
          // George's face: tap once per appearance for one line (2 s)
          const gf = card.querySelector(".hop-g");
          if (gf && !G.tapped)
            Qt(gf, () => {
              if (G.tapped) return;
              G.tapped = true;
              gf.classList.add("used");
              const say = card.querySelector(".hop-say");
              say.textContent = pickLine(GEORGE_TAUNTS);
              say.classList.add("on");
              setTimeout(() => say.classList.remove("on"), 2000);
              try { i.original?.save(true); } catch {}
            }, !1);
          panel.replaceChildren(row, card);
          const carrots = e.carrots?.[0] || 0;
          entry.innerHTML = `${img(HOP_TICKET)}<b>1 ticket + ${HOP.carrots}</b>${img("./img/feature/carrot-1.webp")}<small>you have ${carrots}</small>`;
          entry.classList.toggle("out", carrots < HOP.carrots || hop.tickets <= 0);
          go.off?.(who ? hopCanEnter(e, who) : "Pick a racing alpaca");
        }
        i.hopPaint = paint;
        paint();
      },
      leave() {
        i.race.surfaceHint = null;
        i.S.guest = null;
        i.hopPaint = null;
      },
    },
  };
}
