import { openTrainingRing, openOffer, createRushEntry } from "./live-ui.js";
import { offerState, settleTrainingProgress } from "../systems/live-rewards.js";
// v2 additions on top of the original screens (7 Dec 2026):
// home buttons for the Hurdle Hop and the Medal Book, George's challenge,
// the Medal Book page and the "new medal" pop. Art is placeholder.
import { showDialogue } from "./dialogue.js";
import { openHurdleHop, setHopCtx } from "./hurdle-hop.js";
import { showRaceUnlock } from "./race-unlock.js";
import { BOOK_GEMS, COURSE_SET_GEMS, MEDAL_BANDS, MEDAL_GEMS, TRAIN_SLOT2_COST, hopState, medalCount, trainSlots } from "../data/balance-v2.js";
import { Px, Tc } from "../systems/headline-cup.js";
import { ensureEvents } from "../systems/live-events.js";
import { startHomeWidgets } from "./home-widgets.js";

// head picture for any alpaca (mutation foals carry their own face path)
const faceOf = (a) => a?.face || `./img/feature/head-${a?.coat}.webp`;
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
.mbk{position:fixed;inset:0;z-index:75;background:radial-gradient(120% 90% at 50% 0,#27408f,#0a1946);font-family:Lilita,sans-serif;color:#4a2f1a}
.mbk-top{display:flex;align-items:center;gap:2vh;height:13vh;padding:0 3vh}
.mbk-top h2{margin:0;font-weight:400;font-size:7vh;color:#fff}
.mbk-top .ss{padding:1vh 2vh;border-radius:2.4vh;background:#fff;font-size:3.6vh;color:#e0557a}
.mbk-top button{margin-left:auto;width:10vh;height:10vh;border:0;border-radius:50%;background:#e0557a;color:#fff;font:6vh Lilita,sans-serif;box-shadow:0 .8vh #a93a58}
.mbk-body{display:grid;grid-template-columns:52vh minmax(0,1fr);gap:2.4vh;height:87vh;padding:0 3vh 3vh}
.mbk-gp{border-radius:4vh;background:linear-gradient(#6a55c4,#3f2f8e);box-shadow:0 1.4vh 3vh #0a194659,inset 0 0 0 .7vh #8f7be0;color:#fff;padding:3vh 2.6vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3.4vh}
.mbk-gp h3{margin:0;font-weight:400;font-size:4.4vh;text-align:center}
.mbk-rw{display:flex;gap:1.6vh}
.mbk-rw div{position:relative;width:14.6vh;height:17vh;border-radius:2.6vh;background:#ffffff1f;display:flex;align-items:center;justify-content:center}
.mbk-rw img{max-width:11vh;max-height:12.5vh;filter:drop-shadow(0 .6vh .4vh #0005)}
.mbk-rw em{position:absolute;bottom:-1.2vh;left:50%;transform:translate(-50%);padding:0 1.4vh;border-radius:1.6vh;background:#fff;color:#3f2f8e;font:normal 2.8vh/4vh Lilita,sans-serif;white-space:nowrap}
.mbk-rw .ttl span{position:absolute;top:4.6vh;left:0;right:0;text-align:center;font-size:2.4vh;color:#b2335a}
.mbk-bar{width:100%;display:flex;align-items:center}
.mbk-bar .md{width:8vh;height:8vh;margin-right:-3vh;z-index:1;background:center/contain no-repeat;filter:drop-shadow(0 .4vh .3vh #0006)}
.mbk-bar .tk{flex:1;height:5.4vh;border-radius:2.7vh;background:#0005;position:relative;overflow:hidden;box-shadow:inset 0 .4vh .6vh #0004}
.mbk-bar u{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ffe37a,#ffb61e);border-radius:2.7vh}
.mbk-bar em{position:absolute;inset:0;text-align:center;font:normal 3.6vh/5.4vh Lilita,sans-serif;text-shadow:0 .3vh 0 #0006}
.mbk-tm{display:inline-flex;align-items:center;gap:1vh;padding:.4vh 2.2vh .4vh .6vh;border-radius:3vh;background:linear-gradient(#fff6c9,#ffe27a);box-shadow:0 0 0 .5vh #ffb61e;color:#6a3f1c;font-size:3.4vh}
.mbk-tm img{height:5vh}
.mbk-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:1fr 1fr;gap:2.4vh}
.mbk-cd{position:relative;display:flex;flex-direction:column;border-radius:3.6vh;background:linear-gradient(#fff,#fbf6ec);padding:1.6vh 1.6vh 1.4vh;box-shadow:0 1.4vh 3vh #0a194659}
.mbk-cd.today{background:linear-gradient(#fffbe8,#fff1c4);box-shadow:0 1.4vh 3vh #0a194659,inset 0 0 0 .8vh #f5a51c}
.mbk-cd .nm{display:block;font-weight:400;font-size:3.6vh;line-height:4.4vh;white-space:nowrap;text-align:center}
.mbk-pic{flex:1;position:relative;margin-top:.8vh;border-radius:2.4vh;background:center/cover no-repeat;box-shadow:inset 0 0 0 .4vh #ffffff99}
.mbk-pic .day{position:absolute;right:1vh;top:1vh;padding:.3vh 1.4vh;border-radius:1.6vh;background:#fffe;color:#8e7a62;font-size:2.8vh}
.today .mbk-pic .day{background:#f5a51c;color:#fff}
.mbk-pic .ds{position:absolute;left:50%;bottom:1.2vh;transform:translate(-50%);padding:.2vh 1.6vh;border-radius:2vh;background:#ffffffc8;backdrop-filter:blur(4px);font-size:2.8vh;color:#4a2f1a;white-space:nowrap}
.mbk-mds{display:flex;justify-content:space-around;margin-top:1vh}
.mbk-md{width:10vh;height:10vh;position:relative;background:center/contain no-repeat;filter:drop-shadow(0 .4vh .3vh #0003)}
.mbk-md.no{filter:grayscale(1) brightness(1.15) opacity(.28)}
.mbk-md.arriving{z-index:3;opacity:0}
.mbk-md.sparkle:after{content:"✦";position:absolute;inset:-20%;color:#fff5a4;text-align:center;font:8vh/14vh Lilita;text-shadow:0 0 1vh #ffcf3a;pointer-events:none;animation:medal-sparkle .45s ease-out both}
@keyframes medal-sparkle{0%{opacity:0;transform:scale(.5) rotate(-20deg)}35%{opacity:1}100%{opacity:0;transform:scale(1.5) rotate(20deg)}}
@media(prefers-reduced-motion:reduce){.mbk-md.sparkle:after{animation:none}}
.mbk-dot{position:absolute;right:-1vh;top:-1vh;width:5vh;height:5vh;border-radius:50%;background:radial-gradient(circle at 40% 30%,#ff5d7f,#e4284f 70%);border:.4vh solid #fff;color:#fff;font-size:3vh;line-height:4.2vh;text-align:center;box-shadow:0 .3vh .5vh #3c141466;z-index:2}
.mbk-help{border-radius:3.6vh;border:.5vh dashed #ffffff55;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;text-align:center;font-size:3.4vh}
.mbk-help div{display:flex;gap:1.4vh}.mbk-help span{display:flex;align-items:center;gap:.4vh;font-size:3.2vh}.mbk-help img{height:4.4vh}
.mbk-help small{font:600 2.4vh Signika,sans-serif;color:#c7d2f5}
.v2-pair{position:fixed;left:50%;top:14vh;transform:translate(-50%);z-index:79;display:flex;align-items:center;gap:2vh;padding:1.4vh 3vh 1.4vh 1.4vh;border-radius:6vh;background:linear-gradient(#fff,#ffe6f3);box-shadow:0 1vh 3vh #0a194666,inset 0 0 0 .6vh #ff9cc4;font-family:Lilita,sans-serif;animation:v2pin .5s cubic-bezier(.2,1.4,.4,1) both}
.v2-pair .hd{position:relative;display:flex;align-items:center}
.v2-pair .hd img{width:11vh;height:11vh;border-radius:50%;background:#fff;box-shadow:0 0 0 .5vh #fff}
.v2-pair .hd img+img{margin-left:-2vh}
.v2-pair .hd i{position:absolute;left:50%;top:-3vh;transform:translate(-50%);font-style:normal;font-size:6vh;color:#ef4b8e;animation:v2heart 1.2s ease-in-out infinite}
.v2-pair b{display:block;font-weight:400;font-size:4.4vh;color:#d93576}
.v2-pair span{font:600 3.2vh Signika,sans-serif;color:#6a3f1c}
@keyframes v2pin{0%{opacity:0;transform:translate(-50%,-4vh) scale(.8)}}
@keyframes v2heart{50%{transform:translate(-50%,-1vh) scale(1.25)}}
.v2-news{position:fixed;left:50%;top:9vh;transform:translateX(-50%);z-index:78;display:flex;align-items:center;gap:2vh;padding:1.6vh 3vh;border-radius:5vh;background:linear-gradient(#fff8d8,#ffeaa3);box-shadow:0 1vh 3vh #0006,inset 0 0 0 .7vh #f5a51c;font:4.6vh Lilita,sans-serif;color:#4a2f1a;animation:v2n .4s}
@keyframes v2n{from{transform:translate(-50%,-6vh);opacity:0}}
.hl-tier{font-style:normal;padding:.2em .7em;border-radius:1em;color:#fff;font-size:.8em;margin-left:.3em}
.hl-tier.t1{background:#f0a412}.hl-tier.t2{background:#3fa91e}.hl-tier.t3{background:#e0875a}.hl-tier.t0{background:#aa9f8c}
`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

// Medal art: img/medals/<course-slug>-<1|2|3>.webp (gold, silver, bronze). Not yet won = faded grey.
const medalArt = (i, p) => `./img/medals/${(Px[i]?.name || "").toLowerCase().replace(/[^a-z]+/g, "-")}-${p}.webp`;

// FTUE v2 beat 10: Training Ring upgrade, 2nd slot for the Mud Run prize
export function openRingUpgrade(ctx, done) {
 return openTrainingRing(ctx,upgraded=>{if(upgraded)showDialogue([{who:'rosa',face:'smile',text:'Two slots! Now train <b>Starry</b> and <b>Pip</b> together.'}],()=>done?.());else done?.();});
}

export function openMedalBook(ctx) {
  if (document.querySelector(".mbk")) return;
  const st = ctx.st, book = st.medals || {}, today = Px.indexOf(Tc());
  const n = medalCount(st);
  // 28-day season from the first visit (placeholder until a real season calendar exists)
  const season = (st.medalSeasonAt ||= Date.now()), left = Math.max(0, season + 28 * 864e5 - Date.now());
  const dd = Math.floor(left / 864e5), hh = Math.floor((left % 864e5) / 36e5);
  const arrival = st.medalFresh;
  const fresh = arrival && book[arrival.courseIndex]?.[arrival.place] ? arrival.courseIndex : -1;
  st.medalBookSeenAt = Date.now();
  const COURSE_ART = { Grass: "grass", Mud: "mud", Snow: "snow" };
  const root = el("div", "mbk");
  const cards = Px.map((c, i) => {
    const row = book[i] || {};
    return `<div class="mbk-cd${i === today ? " today" : ""}" data-course="${i}">${i === fresh ? '<div class="mbk-dot">!</div>' : ""}
      <b class="nm">${c.name}</b>
      <div class="mbk-pic" style="background-image:url(./img/headline/${c.name.toLowerCase().replace(/[^a-z]+/g, "-")}.webp);background-position:center"><span class="day">${i === today ? "TODAY" : DAYS[i]}</span><span class="ds">${c.ground} · ${c.m.toLocaleString("en-US")} m</span></div>
      <div class="mbk-mds">${[1, 2, 3].map((p) => `<i data-place="${p}" class="mbk-md${row[p] ? "" : " no"}${i === fresh && p === arrival.place ? " arriving" : ""}" style="background-image:url(${medalArt(i, p)})"></i>`).join("")}</div></div>`;
  }).join("");
  const gem = `<img src="./img/ui/gem.webp">`;
  root.innerHTML = `<div class="mbk-top"><h2>Medal Book</h2><span class="ss">Season 1 · Meadow Bloom</span><button>✕</button></div>
    <div class="mbk-body">
      <div class="mbk-gp"><h3>Collect all 21 medals<br>to get:</h3>
        <div class="mbk-rw"><div><img src="./img/feature/coat-8.webp"><em>Season coat</em></div><div class="ttl"><img src="./img/ui/rank-badge.webp"><span>Champ</span><em>Title</em></div><div>${gem}<em>${BOOK_GEMS}</em></div></div>
        <div class="mbk-bar"><i class="md" style="background-image:url(${medalArt(Math.max(0, today), 1)})"></i><div class="tk"><u style="width:${Math.max((n / 21) * 100, 14)}%"></u><em>${n} / 21</em></div></div>
        <div class="mbk-tm"><img src="./img/feature/tr-clock.webp">${dd}D ${hh}H</div></div>
      <div class="mbk-grid">${cards}
        <div class="mbk-help">New medal<div><span>${gem}+${MEDAL_GEMS[1]}</span><span>${gem}+${MEDAL_GEMS[2]}</span><span>${gem}+${MEDAL_GEMS[3]}</span></div><small>gold · silver · bronze<br>full course set +${COURSE_SET_GEMS}</small></div></div>
    </div>`;
  let animation;
  root.querySelector(".mbk-top button").onclick = () => { animation?.cancel(); root.remove(); };
  document.body.append(root);
  if (fresh >= 0) {
    const slot = root.querySelector(`[data-course="${fresh}"] [data-place="${arrival.place}"]`);
    const art = new Image();
    art.src = medalArt(fresh, arrival.place);
    art.decode().catch(() => {}).then(async () => {
      if (!root.isConnected) return;
      slot.closest('.mbk-cd').scrollIntoView({block:'nearest',inline:'nearest'});
      const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
      animation = slot.animate([
        {opacity:0,transform:reduced?'none':'scale(1.8)',filter:'drop-shadow(0 0 2vh #ffcf3a)'},
        {opacity:1,transform:reduced?'none':'scale(1.35)',filter:'drop-shadow(0 0 1.4vh #ffcf3a)',offset:.35},
        {opacity:1,transform:'scale(1)',filter:'drop-shadow(0 .4vh .3vh #0003)'}
      ],{duration:reduced?180:1100,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
      try { await animation.finished; } catch { return; }
      if (!root.isConnected) return;
      slot.classList.remove('arriving');
      animation.cancel();
      slot.classList.add('sparkle');
      if (st.medalFresh === arrival) st.medalFresh = null;
      ctx.original?.save(true);
    });
  }
}

export function startV2Ui(ctx) {
  const st = ctx.st;
  setHopCtx(ctx);
  // 9 Dec: fetch the Carrot Patch art early (cards, crop atlas, sprouts) so the planting lesson does not pop in.
  const keep = [];
  setTimeout(() => {
    for (const f of ["carrot-1", "carrot-2", "carrot-3", "carrot-4", "crops", "crop-sprout", "crop-mid", "crop-1", "crop-2", "crop-3", "crop-4"]) {
      const im = new Image();
      im.decoding = "async";
      im.src = `./img/feature/${f}.webp`;
      im.decode?.().catch(() => {});
      keep.push(im);
    }
  }, 1500);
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
  const widgets = startHomeWidgets(ctx, { openMedalBook, medalCount });
  // Only touch the DOM when a value changes (this runs twice a second).
  const setText = (n, t) => { if (n && n.textContent !== t) n.textContent = t; };
  const rushEntry=createRushEntry(ctx);
  let busy = false;
  setInterval(() => {
    const o = st.original || {};
    const route = ctx.originalRoute;
    const quiet = !document.querySelector(".dlg8, .ru, .hop, .mbk, .qte, .v2-ring, .hw-panel, .dg-layer, #shield.on") && !ctx.hopLive;
    // The Headline screen keeps the race stage in "prep" as its preview, so judge by route too.
    const raceOff = route !== "race" && (route === "headline" || !["run", "result", "prep"].includes(ctx.race?.state));
    const ready = o.ftueGift && o.v2Intro;
    dock.classList.toggle("on", !!ready && quiet && raceOff && (route === "home" || route === "headline"));
    // After the FTUE the Home widgets take over the Medal Book button and the old Missions clipboard.
    const after = !!o.ftueDone;
    settleTrainingProgress(st);
    rushEntry(after && quiet && raceOff && route==='home');
    if(after&&quiet&&raceOff&&route==='home'){const offers=offerState(st);if(!offers.starterShown&&!offers.starterBought){offers.starterShown=true;ctx.original?.save(true);openOffer(ctx,'starter');}}
    widgets.update(after && quiet && raceOff && route === "home");
    const medShow = after && route === "home" ? "none" : "";
    if (medB.style.display !== medShow) medB.style.display = medShow;
    const task = document.querySelector(".home .hw-task");
    if (task && task.style.display !== (after ? "none" : "")) task.style.display = after ? "none" : "";
    const hopShow = HOP_ON && route === "home" ? "" : "none";
    if (hopB.style.display !== hopShow) hopB.style.display = hopShow;
    if (ready) {
      const hop = hopState(st);
      setText(hopB.querySelector("small"), `${hop.tickets} ticket${hop.tickets === 1 ? "" : "s"} · ${hop.whistles} whistle${hop.whistles === 1 ? "" : "s"}`);
      setText(medB.querySelector("small"), `${medalCount(st)} / 21`);
      hopB.classList.toggle("pulse", !o.hopSeen);
    }
    // FTUE v2 beat 10: Pip is born → Rosa suggests the Training Ring upgrade (2nd slot)
    const pre = o.ftueGift && !o.hlMedal && !medalCount(st);
    if (ready && pre && st.herd.some((a) => a.foal) && trainSlots(st) < 2 && !busy && quiet && route === "home") {
      busy = true;
      const pip = st.herd.find((a) => a.foal);
      showDialogue(
        [
          { who: "rosa", face: "smile", text: `Welcome, <b>${pip?.name || "Pip"}</b>! Now you have two racers.` },
          { who: "rosa", face: "open", text: "But the Training Ring has <b>one slot</b>. Upgrade it with your <b>Mud Run</b> prize!" },
        ],
        () => openRingUpgrade(ctx, () => (busy = false)),
      );
    }
    // FTUE v2 beat 11: mother & foal train together (shown once, when the pair session starts)
    const tr = st.training;
    if (tr?.who2 && !o.pairDone) {
      o.pairDone = true;
      const mate = st.herd.find((a) => a.id === tr.momKid), mom = st.herd.find((a) => a.id === tr.mom);
      try { ctx.original?.save(true); } catch {}
      if (mom && mate) {
        const card = el("div", "v2-pair", `<div class="hd"><img src="${faceOf(mom)}"><img src="${faceOf(mate)}"><i>♥</i></div><div><b>Mother & foal</b><span>${mom.name} trains with ${mate.name}: +10%</span></div>`);
        document.body.append(card);
        setTimeout(() => card.remove(), 6000);
        busy = true;
        showDialogue(
          [{ who: "rosa", face: "smile", text: `${mom.name} is showing <b>${mate.name}</b> how it's done! Mother & foal train <b>+10%</b>.` }],
          () => (busy = false),
        );
      }
    }
    // 8 Dec: the Headline Cup opens with the race-unlock popup (once, right before the FTUE sends you there).
    if (ready && o.pairDone && !o.hlMedal && !medalCount(st) && !o.hlOpen && !busy && quiet && raceOff && route === "home") {
      busy = true;
      o.hlOpen = true;
      (st.letters ||= []).includes("headline") || st.letters.push("headline");
      try { ctx.original?.save(true); } catch {}
      showRaceUnlock("headline", { go: (r) => ctx.go(r), done: () => (busy = false) });
    }
    // FTUE v2 beat 13: after the Medal Book, George challenges you to the Hurdle Hop (once)
    if (ready && o.hlMedal && !o.hopIntro && !busy && quiet && (route === "home" || route === "headline" || route === "races")) {
      busy = true;
      o.hopIntro = true;
      showDialogue(
        [
          { who: "george", face: "closed", text: "Think that fluffball is quick?" },
          { who: "george", face: "open", text: "Beat me at the <b>Hurdle Hop</b>!" },
          { who: "rosa", face: "smile", text: "Win <b>Coach Whistles</b> there: training x3!" },
        ],
        () => showRaceUnlock("hop", { go: () => { o.hopSeen = true; openHurdleHop(ctx); }, done: () => (busy = false) }),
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
    // FTUE v2 beat 14: the first training with a Coach Whistle ends the FTUE and opens every gated system.
    if (ready && o.hopIntro && !o.ftueDone && !busy && quiet && st.training?.whistle) {
      busy = true;
      o.ftueDone = true;
      ensureEvents(st);
      Object.assign((o.lessons ||= {}), { ordersSeen: true, missionsSeen: true });
      try { ctx.original?.save(true); } catch {}
      showDialogue(
        [
          { who: "rosa", face: "smile", text: "Triple training! <b>Coach Whistles</b> make every session count." },
          { who: "rosa", face: "open", text: "Next goal: the <b>Debut</b>. Train <b>Starry</b> and <b>Pip</b>, then race in <b>Career</b>!" },
          { who: "rosa", face: "smile", text: "The whole ranch is yours now: <b>orders</b>, <b>Scout Goals</b> and more." },
        ],
        () => showRaceUnlock("career", { go: (r) => ctx.go(r), done: () => (busy = false) }),
      );
    }
    // FTUE (7 Dec): the first medal opens the Medal Book; FTUE v2 continues with the Hurdle Hop after it.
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
