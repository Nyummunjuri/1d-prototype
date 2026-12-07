// Hurdle Hop (v2, 7 Dec 2026): the Alpaca Breeders' Association's practice race.
// Lobby, tickets and rewards live here; the run itself is the standalone
// Hurdle Hop track (lane switch, jump, duck) from src/hop/hurdle-hop-race.js.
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
import { startHurdleHop } from "../hop/hurdle-hop-race.js";
import { statCellHTML } from "./stat-cell.js";

const STATS = ["Speed", "Stamina", "Power", "Guts", "Wit"];
const ord = (n) => ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"][n - 1] || n + "th";

const CSS = `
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
      assets: "./img/hop/",
      onSound: (n) => { try { (n === "hit" ? ctx.sfx?.no : ctx.sfx?.pick)?.(); } catch {} },
    });
  } finally {
    root.remove();
    document.body.classList.remove("hop-live");
    ctx.hopLive = null;
  }
  const reward = hopReward(st, res.place);
  showResult(ctx, { result: { place: res.place, reward }, who, hits: res.hits, time: res.time });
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
    <h2>${place === 1 ? "You won!" : place <= 3 ? "On the podium!" : "Good try!"}</h2>
    <p>Time ${live.time}s · Hits ${live.hits}</p>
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
