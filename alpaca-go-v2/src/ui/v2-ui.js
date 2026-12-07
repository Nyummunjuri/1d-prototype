// v2 additions on top of the original screens (7 Dec 2026):
// home buttons for the Hurdle Hop and the Medal Book, George's challenge,
// the Medal Book page and the "new medal" pop. Art is placeholder.
import { showDialogue } from "./dialogue.js";
import { openHurdleHop, setHopCtx } from "./hurdle-hop.js";
import { MEDAL_BANDS, hopState, medalCount } from "../data/balance-v2.js";
import { Px, Tc } from "../systems/headline-cup.js";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STATS = ["Speed", "Stamina", "Power", "Guts", "Wit"];
const CSS = `
.v2-dock{position:fixed;left:1.5vw;bottom:4vh;z-index:40;display:none;flex-direction:column;gap:1.6vh;font-family:Lilita,sans-serif}
.v2-dock.on{display:flex}
.v2-dock button{position:relative;display:flex;align-items:center;gap:1.2vh;padding:1.4vh 2.6vh 1.4vh 1.4vh;border:0;border-radius:5vh;background:linear-gradient(#fff,#f3f1ec);box-shadow:0 .8vh 1.6vh #28323c4d;font:4.4vh Lilita,sans-serif;color:#2d3f7a}
.v2-dock i{width:8vh;height:8vh;border-radius:50%;display:inline-block;font:normal 4.6vh/8vh Lilita,sans-serif;color:#fff;text-align:center}
.v2-dock .hopb i{background:linear-gradient(#7fd35a,#3fa91e)}.v2-dock .medb i{background:radial-gradient(circle at 35% 30%,#fff7c2,#ffcf3a 45%,#d98f0c)}
.v2-dock small{font:600 2.8vh Signika,sans-serif;color:#8e7a62;display:block;text-align:left}
.v2-dock .pulse{animation:v2p 1s infinite}
@keyframes v2p{50%{transform:scale(1.08);box-shadow:0 0 0 1.4vh #8f6cd855}}
.v2-dock .dot{position:absolute;right:-.6vh;top:-.6vh;min-width:4.4vh;height:4.4vh;border-radius:2.2vh;background:#e0557a;color:#fff;font:3vh/4.4vh Lilita,sans-serif;text-align:center}
.mbk{position:fixed;inset:0;z-index:75;background:#0a1946d9;font-family:Lilita,sans-serif;color:#4a2f1a;overflow:auto}
.mbk-top{display:flex;align-items:center;gap:2vh;padding:2.4vh 3vh 1vh}
.mbk-top h2{margin:0;font-weight:400;font-size:7vh;color:#fff}
.mbk-top span{padding:1vh 2vh;border-radius:2.4vh;background:#fff;font-size:3.6vh;color:#e0557a}
.mbk-top span.n{background:linear-gradient(#45b6ff,#1f86e6);color:#fff}
.mbk-top button{margin-left:auto;width:10vh;height:10vh;border:0;border-radius:50%;background:#e0557a;color:#fff;font:6vh Lilita,sans-serif;box-shadow:0 .8vh #a93a58}
.mbk-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:2vh;padding:1vh 3vh 3vh}
.mbk-card{border-radius:4vh;background:linear-gradient(#fff,#fbf6ec);padding:2vh 2.4vh;box-shadow:0 1.4vh 3vh #0a194659}
.mbk-card.today{box-shadow:0 1.4vh 3vh #0a194659,inset 0 0 0 .9vh #f5a51c;background:linear-gradient(#fffbe8,#fff1c4)}
.mbk-hd{display:flex;align-items:center;gap:1vh}.mbk-hd b{font-weight:400;font-size:4.6vh;white-space:nowrap}
.mbk-hd i{margin-left:auto;padding:.6vh 1.4vh;border-radius:1.6vh;background:#efe8da;font:normal 3vh Lilita,sans-serif;color:#8e7a62}
.today .mbk-hd i{background:#f5a51c;color:#fff}
.mbk-card p{margin:.6vh 0 0;font:600 2.9vh/1.2 Signika,sans-serif;color:#8e7a62}.mbk-card p b{color:#2d3f7a}
.mbk-row{display:flex;justify-content:space-around;margin-top:1.6vh}
.mbk-md{width:11vh;height:11vh;position:relative;background:center/contain no-repeat;filter:drop-shadow(0 .4vh .3vh #0003)}
.mbk-md.no{filter:grayscale(1) brightness(1.15) opacity(.28)}
.mbk-need{margin-top:1vh;font:600 2.5vh/1.3 Signika,sans-serif;color:#a99c88;text-align:center}
.mbk-grand{border-radius:4vh;padding:2vh 2.4vh;background:linear-gradient(#5f4bb6,#3a2c86);color:#fff;box-shadow:0 1.4vh 3vh #0a194659,inset 0 0 0 .7vh #8f7be0}
.mbk-grand b{font-weight:400;font-size:4.4vh}.mbk-grand p{color:#d9d0ff}
.mbk-bar{margin-top:2vh;height:5vh;border-radius:2.5vh;background:#0004;position:relative;overflow:hidden}
.mbk-bar u{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffe37a,#ffb61e)}
.mbk-bar em{position:absolute;inset:0;text-align:center;font:normal 3.4vh/5vh Lilita,sans-serif}
.v2-news{position:fixed;left:50%;top:9vh;transform:translateX(-50%);z-index:78;display:flex;align-items:center;gap:2vh;padding:1.6vh 3vh;border-radius:5vh;background:linear-gradient(#fff8d8,#ffeaa3);box-shadow:0 1vh 3vh #0006,inset 0 0 0 .7vh #f5a51c;font:4.6vh Lilita,sans-serif;color:#4a2f1a;animation:v2n .4s}
@keyframes v2n{from{transform:translate(-50%,-6vh);opacity:0}}
.hl-tier{font-style:normal;padding:.2em .7em;border-radius:1em;color:#fff;font-size:.8em;margin-left:.3em}
.hl-tier.t1{background:#f0a412}.hl-tier.t2{background:#3fa91e}.hl-tier.t3{background:#e0875a}.hl-tier.t0{background:#aa9f8c}
`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

// Medal art: img/medals/<course-slug>-<1|2|3>.webp (gold, silver, bronze). Not yet won = faded grey.
const medalArt = (i, p) => `./img/medals/${(Px[i]?.name || "").toLowerCase().replace(/[^a-z]+/g, "-")}-${p}.webp`;

export function openMedalBook(ctx) {
  if (document.querySelector(".mbk")) return;
  const st = ctx.st, book = st.medals || {}, today = Px.indexOf(Tc());
  const root = el("div", "mbk");
  const n = medalCount(st);
  root.innerHTML = `<div class="mbk-top"><h2>Medal Book</h2><span>Season 1 · Meadow Bloom</span><span class="n">${n} / 21 medals</span><button>✕</button></div>`;
  const grid = el("div", "mbk-grid");
  Px.forEach((c, i) => {
    const row = book[i] || {};
    const card = el("div", "mbk-card" + (i === today ? " today" : ""));
    card.innerHTML = `<div class="mbk-hd"><b>${c.name}</b><i>${i === today ? "TODAY" : DAYS[i]}</i></div>
      <p>${c.ground} ${c.m} m · <b>${c.keys.map(([s]) => STATS[s]).join(", ")}</b></p>
      <div class="mbk-row">${[1, 2, 3].map((p) => `<div class="mbk-md ${row[p] ? "p" + p : "no"}" data-p="${p}" style="background-image:url(${medalArt(i, p)})"></div>`).join("")}</div>
      <div class="mbk-need">${[1, 2, 3].map((p) => MEDAL_BANDS[p].join(" / ")).join(" · ")}</div>`;
    grid.append(card);
  });
  const grand = el("div", "mbk-grand", `<b>Full book reward</b><p>All 21 medals this season: season coat, a title and 100 gems. Each new medal pays gems once: 5 / 3 / 2.</p><div class="mbk-bar"><u style="width:${(n / 21) * 100}%"></u><em>${n} / 21</em></div>`);
  grid.append(grand);
  root.append(grid);
  root.querySelector("button").onclick = () => root.remove();
  document.body.append(root);
}

export function startV2Ui(ctx) {
  const st = ctx.st;
  setHopCtx(ctx);
  document.head.append(el("style", "", CSS));
  const dock = el("div", "v2-dock");
  // Hurdle Hop is switched off for now (7 Dec): the FTUE ends at Starry + Headline Cup.
  const HOP_ON = false;
  const hopB = el("button", "hopb", `<i>H</i><span>Hurdle Hop<small></small></span>`);
  const medB = el("button", "medb", `<i>★</i><span>Medal Book<small></small></span>`);
  dock.append(hopB, medB);
  document.body.append(dock);
  hopB.onclick = () => { st.original.hopSeen = true; openHurdleHop(ctx); };
  medB.onclick = () => openMedalBook(ctx);
  // Only touch the DOM when a value changes (this runs twice a second).
  const setText = (n, t) => { if (n && n.textContent !== t) n.textContent = t; };
  let busy = false;
  setInterval(() => {
    const o = st.original || {};
    const route = ctx.originalRoute;
    const quiet = !document.querySelector(".dlg8, .hop, .mbk, .qte, #shield.on") && !ctx.hopLive;
    // The Headline screen keeps the race stage in "prep" as its preview, so judge by route too.
    const raceOff = route !== "race" && (route === "headline" || !["run", "result", "prep"].includes(ctx.race?.state));
    const ready = o.ftueGift && o.v2Intro;
    dock.classList.toggle("on", !!ready && quiet && raceOff && (route === "home" || route === "headline"));
    const hopShow = HOP_ON && route === "home" ? "" : "none";
    if (hopB.style.display !== hopShow) hopB.style.display = hopShow;
    if (ready) {
      const hop = hopState(st);
      setText(hopB.querySelector("small"), `${hop.tickets} ticket${hop.tickets === 1 ? "" : "s"} · ${hop.whistles} whistle${hop.whistles === 1 ? "" : "s"}`);
      setText(medB.querySelector("small"), `${medalCount(st)} / 21`);
      hopB.classList.toggle("pulse", !o.hopSeen);
    }
    // George's challenge, once, on the ranch
    if (HOP_ON && ready && !o.hopIntro && !busy && quiet && route === "home") {
      busy = true;
      o.hopIntro = true;
      showDialogue(
        [
          { who: "george", face: "closed", text: "Think that fluffball is quick?" },
          { who: "george", face: "open", text: "Beat me at the <b>Hurdle Hop</b>!" },
          { who: "rosa", face: "smile", text: "Win <b>Coach Whistles</b> there: training x3!" },
        ],
        () => (busy = false),
      );
    }
    // New medal pop after a Headline race
    const news = st.medalNews;
    if (news && quiet && raceOff && !document.querySelector(".v2-news")) {
      st.medalNews = null;
      const pop = el("div", "v2-news", `<div class="mbk-md p${news.place}" style="width:9vh;height:9vh;background-image:url(${medalArt(news.courseIndex, news.place)})"></div>New medal! ${Px[news.courseIndex]?.name || ""} · +${news.gems} gems`);
      document.body.append(pop);
      setTimeout(() => pop.remove(), 3800);
    }
    // FTUE end (7 Dec): the first medal opens the Medal Book. That is the end of the demo.
    if (ready && !o.hlMedal && !busy && medalCount(st) > 0 && quiet && raceOff && (route === "home" || route === "headline") && !document.querySelector(".v2-news")) {
      busy = true;
      o.hlMedal = true;
      try { ctx.original?.save(true); } catch {}
      showDialogue(
        [
          { who: "rosa", face: "smile", text: "Your first <b>medal</b>! Well done!" },
          { who: "rosa", face: "open", text: "Collect all <b>21</b> in your <b>Medal Book</b>." },
        ],
        () => { busy = false; openMedalBook(ctx); },
      );
    }
  }, 500);
}
