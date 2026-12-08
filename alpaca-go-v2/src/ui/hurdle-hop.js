import { hopHold } from "../systems/live-rewards.js";
// Hurdle Hop (v2, 7 Dec 2026): the Alpaca Breeders' Association's practice race.
// Lobby, tickets and rewards live here; the run itself is the standalone
// Hurdle Hop track (lane switch, jump, duck) from src/hop/hurdle-hop-race.js.
import {
  HOP,
  hopCanEnter,
  hopEnter,
  hopAfterRun,
  hopGeorge,
  hopBoardRows,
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
body.hop-res-on #feat>*:not(.d3-title){visibility:hidden}
.hop.hop-res{background:none;pointer-events:none}.hop-res>*{pointer-events:auto}
.hr-big{position:absolute;left:4%;top:6%;font:400 24.65vh/27.00vh Lilita;font-style:italic;color:#fff;-webkit-text-stroke:2.35vh #3468de;paint-order:stroke fill;filter:drop-shadow(0 1.17vh 0 rgba(10,30,110,.5));animation:stamp .42s cubic-bezier(.2,1.4,.4,1) .2s both}
.hr-big.gold{color:#ffe066;-webkit-text-stroke-color:#e8590c;filter:drop-shadow(0 1.17vh 0 rgba(120,40,0,.5))}
.hr-card{position:absolute;right:2%;top:12%;width:86.85vh;box-sizing:border-box;padding:2.58vh 3.05vh 2.35vh;border-radius:4.23vh;background:linear-gradient(#ffffff,#f0f5fd);box-shadow:0 0.94vh 2.58vh #14326e66,inset 0 0 0 0.35vh #fff;color:#6a4522;animation:hrin .4s cubic-bezier(.2,1.3,.4,1) .55s both}
@keyframes hrin{from{opacity:0;transform:translateY(8.22vh)}to{opacity:1;transform:none}}
.hr-hd{display:flex;align-items:center;justify-content:center;gap:1.88vh;margin-bottom:1.17vh}
.hr-hd img{width:10.33vh;height:7.51vh;object-fit:contain;padding:0.70vh;border-radius:1.88vh;background:#e8f4ff;box-shadow:0 0 0 0.35vh #fff}
.hr-hd span{display:block;font:400 4.23vh/4.69vh Lilita;color:#2d3f7a}
.hr-hd small{display:block;font:600 2.82vh/3.52vh Signika;color:#8e7a62}.hr-hd small b{font:400 2.93vh Lilita;color:#d93576}
.hr-bh{display:flex;align-items:center;justify-content:space-between;margin:0 0.94vh 0.70vh;font:400 3.29vh Lilita;color:#2d3f7a}
.hr-bh small{padding:0.23vh 1.64vh;border-radius:1.64vh;background:#e8f4ff;font:400 2.35vh Lilita;color:#2d6fc0}
.hr-board{display:flex;flex-direction:column;gap:0.47vh}
.hb-row{position:relative;display:flex;align-items:center;gap:1.64vh;height:5.16vh;padding:0 1.88vh;border-radius:1.64vh;font:400 3.17vh Lilita;color:#6a3f1c}
.hb-row em{width:5.63vh;font-style:normal;color:#a99c88}.hb-row .nm{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hb-row i{font:600 2.82vh Signika;color:#8e7a62;font-style:normal}.hb-row i.up{color:#3a9a1e}
.hb-row.me{background:#fff3d6;box-shadow:inset 0 0 0 0.47vh #ffb92e;color:#2d3f7a}
.hb-row.g .nm{color:#c2325f}
.hb-dots{height:1.88vh;text-align:center;color:#b9c0cf;font:400 2.82vh/0.94vh Lilita}
.hb-gf{position:absolute;left:-10.09vh;top:50%;width:9.62vh;height:9.62vh;margin-top:-4.81vh;border-radius:50%;overflow:hidden;background:#cfe9ff;border:0.59vh solid #fff;box-shadow:0 0 0 0.47vh #f0457a,0 0.70vh 1.41vh #0004;transform:rotate(-12deg);cursor:pointer;z-index:3;animation:hopGwob 1.6s ease-in-out infinite}
.hb-gf.used{animation:none}
.hb-gf img{position:absolute;left:50%;top:-0.94vh;width:19.01vh;transform:translate(-50%)}
.hb-say{position:absolute;right:calc(100% + 5.16vh);bottom:calc(50% + 4.69vh);padding:1.41vh 2.58vh;border-radius:2.82vh;background:#f0457a;box-shadow:0 0.70vh 1.88vh #0004;font:400 2.82vh/3.52vh Lilita;color:#fff;white-space:nowrap;opacity:0;transform:scale(.6);transform-origin:100% 100%;pointer-events:none;transition:opacity .15s,transform .2s cubic-bezier(.3,1.6,.5,1);z-index:4}
.hb-say:before{content:"";position:absolute;right:2.82vh;bottom:-1.64vh;border:1.41vh solid transparent;border-top:1.88vh solid #f0457a;border-bottom:0}
.hb-say.on{opacity:1;transform:scale(1)}
.hr-rw{display:flex;gap:1.41vh;flex-wrap:wrap;margin-top:1.88vh}
.hr-c{display:flex;align-items:center;gap:0.94vh;padding:0.70vh 2.58vh 0.70vh 0.70vh;border-radius:3.52vh;background:#f1ece0;box-shadow:inset 0 0 0 0.35vh #dccfb6}
.hr-c img{width:6.57vh;height:6.57vh;object-fit:contain}.hr-c span{font:600 2.58vh/3.05vh Signika;color:#8e7a62}.hr-c span b{display:block;font:400 3.05vh/3.52vh Lilita;color:#6a3f1c}
.hr-c.gb{box-shadow:inset 0 0 0 0.35vh #f6a9c0}.hr-c.gb span b{color:#c2325f}
.hr-none{font:600 2.82vh Signika;color:#8e7a62}
.hr-entry{position:absolute;right:calc(2% + 39.91vh + 24.88vh + 5.63vh);bottom:4.69vh;height:8.45vh;padding:0 3.05vh;display:flex;align-items:center;gap:1.17vh;border-radius:4.23vh;background:#ffffffeb;box-shadow:0 0.47vh 1.17vh #28323c4d;font:400 3.29vh Lilita;color:#2d3f7a;white-space:nowrap}
.hr-entry img{width:6.10vh;height:6.10vh;object-fit:contain}.hr-entry small{font:600 2.58vh Signika;color:#8e7a62}
.hr-btn{position:absolute;bottom:3.76vh;height:10.09vh;border-radius:5.05vh;font:400 4.93vh/9.39vh Lilita;text-align:center;cursor:pointer;animation:hrin .34s cubic-bezier(.2,1.2,.4,1) 1s both}
.hr-btn.again{right:calc(2% + 42.72vh);width:24.88vh;background:linear-gradient(#fff,#e9e5de);color:#6a4522;box-shadow:0 0.59vh #b7afa3,0 0.82vh 1.17vh #00000040,inset 0 0 0 0.35vh #fff}
.hr-btn.done{right:2%;width:39.91vh;height:11.74vh;bottom:3.05vh;line-height:11.03vh;font-size:6.57vh;background:linear-gradient(#8fe43a,#49c317 55%,#2ba910);color:#fff;-webkit-text-stroke:0.59vh #1f8010;paint-order:stroke fill;box-shadow:0 0.70vh #1f7a10,0 0.94vh 1.64vh #0000004d,inset 0 0 0 0.35vh #fffc}
.hop.hop-shoe{background:#0a194680;z-index:90}
.hs-card{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);width:min(64vw,133.80vh);box-sizing:border-box;padding:3.99vh 4.69vh 3.29vh;border-radius:4.69vh;background:linear-gradient(#ffffff,#f0f5fd);box-shadow:0 2.35vh 5.87vh #0a194680,inset 0 0 0 0.59vh #fff;text-align:center}
.hs-ic{position:absolute;left:50%;top:-7.28vh;width:14.55vh;height:14.55vh;margin-left:-7.28vh;border-radius:50%;background:radial-gradient(#fff8d8,#ffe08a);box-shadow:0 0 0 0.94vh #fff,0 0 0 1.64vh #ffb92e,0 1.17vh 2.82vh #0003;display:grid;place-items:center}
.hs-ic img{width:10.56vh;height:10.56vh;object-fit:contain}
.hs-card h3{margin:6.10vh 0 0.47vh;font:400 4.93vh Lilita;color:#2d3f7a}
.hs-sb{font:600 2.93vh Signika;color:#8e7a62}.hs-sb b{font:400 3.05vh Lilita;color:#c46a00}
.hs-row{display:grid;grid-template-columns:repeat(5,1fr);gap:1.88vh;margin:3.05vh 0 1.17vh}
.hs-c{padding:0 0 1.64vh;border-radius:2.82vh;background:#fff;box-shadow:inset 0 0 0 0.47vh #e3e9f5;overflow:hidden;cursor:pointer}
.hs-c h6{margin:0 0 0.94vh;height:5.40vh;display:flex;align-items:center;justify-content:center;gap:0.70vh;font:400 2.93vh Lilita;color:#fff;background:linear-gradient(#67a4f2,#3f7fe0)}
.hs-c h6 img{height:3.29vh}
.hs-c .cap{font:400 3.05vh Lilita;color:#8e7a62}.hs-c .cap b{display:block;font:400 4.93vh/5.40vh Lilita;color:#2d3f7a}.hs-c .cap b i{font-style:normal;color:#3a9a1e;font-size:3.29vh}
.hs-c .now{margin-top:0.47vh;font:600 2.46vh Signika;color:#a9b0c2}
.hs-c .pips{display:flex;justify-content:center;gap:0.59vh;margin-top:1.17vh}.hs-c .pips i{width:1.29vh;height:1.29vh;border-radius:50%;background:#e3e7f1}.hs-c .pips i.on{background:#ffb92e}
.hs-c.on{box-shadow:inset 0 0 0 0.70vh #ffb92e,0 0 2.82vh #ffd96a;background:#fffaf0}.hs-c.on h6{background:linear-gradient(#ffb23e,#f58a12)}
.hs-c.max{opacity:.5;cursor:default}
.hs-hint{margin:0.94vh 0 2.82vh;font:600 2.70vh Signika;color:#8e7a62}
.hs-bt{display:flex;justify-content:center;gap:3.05vh}
.hs-bt span{width:35.21vh;height:10.33vh;border-radius:5.16vh;font:400 4.93vh/10.33vh Lilita;cursor:pointer}
.hs-bt .later{background:linear-gradient(#fff,#f1efea);box-shadow:0 0.70vh 0 #c9c2b6;color:#6a3f1c}
.hs-bt .use{background:linear-gradient(#9be04c,#4cb52c 60%,#3a9a1e);box-shadow:0 0.94vh 0 #2a7a14,inset 0 0 0 0.47vh #c7f59a;color:#fff;text-shadow:0 0.35vh 0 #2a7a14}
.hop-on .cc-card{position:relative;overflow:visible}
.hop-on .hop-rules{grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.hop-on .hop-rule{min-width:0}.hop-on .hop-rule div{padding:0 0.70vh}.hop-on .hop-rule img{min-width:0;max-width:48%;height:5.63vh;object-fit:contain}.hop-on .hop-rule small{display:block;padding:0 0.47vh;white-space:nowrap}
.hop-rule.new{box-shadow:inset 0 0 0 0.47vh #ffc23d}.hop-rule+.hop-rule.new{box-shadow:inset 0 0 0 0.47vh #ffc23d}
.hop-rule h6 em{margin-left:0.70vh;padding:0 0.94vh;border-radius:1.41vh;background:#ffc23d;color:#6b3d00;font:400 1.88vh/2.58vh Lilita;font-style:normal;vertical-align:0.23vh}
.hop-g{position:absolute;z-index:3;left:-2.58vh;top:-2.58vh;width:12.79vh;height:12.79vh;border-radius:50%;overflow:hidden;background:#cfe9ff;box-shadow:0 0 0 0.70vh #fff,0 0 0 1.29vh #f0457a,0 0.70vh 1.41vh #0005;cursor:pointer;transform:rotate(-15deg);animation:hopGwob 1.6s ease-in-out infinite;pointer-events:auto}
.hop-g img{position:absolute;left:50%;top:-1.29vh;width:24.30vh;transform:translate(-50%)}
.hop-g.used{animation:none;cursor:default}
@keyframes hopGwob{0%,100%{transform:rotate(-15deg)}50%{transform:rotate(-7deg)}}
.hop-say{position:absolute;z-index:4;left:11.50vh;top:-4.23vh;padding:1.29vh 2.58vh;border-radius:3.05vh;background:#f0457a;box-shadow:0 0.70vh 1.88vh #0004;font:2.82vh/3.29vh Lilita;color:#fff;white-space:nowrap;opacity:0;transform:scale(.6);transform-origin:0 50%;pointer-events:none;transition:opacity .15s,transform .2s cubic-bezier(.3,1.6,.5,1)}
.hop-say:before{content:"";position:absolute;left:-1.76vh;top:1.41vh;border:1.53vh solid transparent;border-right:2.00vh solid #f0457a;border-left:0}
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
        <span class="hop-chip${hop.tickets ? "" : " bad"}">Hop Tickets <b>${hop.tickets} / ${hopHold(st)}</b></span>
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
  // 8 Dec 2026: George is judged on Today's Best Times (the Association board), not on this race's order.
  const run = hopAfterRun(st, res.time);
  reward.carrots = run.carrots;
  showResult(ctx, { place: res.place, reward, who, hits: res.hits, time: res.time, run });
}

// ---------- rewards: the race-result frame (big place left, one card right, buttons bottom right) ----------
const ICON = { whistle: "./img/hop-ui/whistle.webp", shoe: "./img/hop-ui/horseshoe.webp", carrot: "./img/feature/carrot-1.webp" };
function boardHTML(st, run) {
  const rows = hopBoardRows();
  const me = run.best;
  const all = [...rows, ...(me != null ? [{ name: "You", me: true, t: me }] : [])].sort((x, y) => x.t - y.t || (x.me ? -1 : 1));
  all.forEach((r, k) => (r.rank = k + 1));
  const mi = all.findIndex((r) => r.me), gi = all.findIndex((r) => r.george);
  const show = new Set([0, 1, 2]);
  const around = mi >= 0 ? mi : gi;
  for (const k of [around - 1, around, around + 1, gi]) if (k >= 0 && k < all.length) show.add(k);
  const ks = [...show].sort((x, y) => x - y);
  let html = "", last = -1;
  for (const k of ks) {
    if (k > last + 1) html += `<div class="hb-dots">···</div>`;
    const r = all[k];
    const up = r.me && run.rankBefore && run.rankBefore > r.rank ? `<i class="up">▲ ${run.rankBefore - r.rank}</i>` : "";
    html += `<div class="hb-row${r.me ? " me" : ""}${r.george ? " g" : ""}">${r.george ? `<span class="hb-gf">${GEORGE_FACE}</span>` : ""}<em>${r.rank}</em><span class="nm">${r.me ? "You · " + esc(live_name) : r.name}</span>${up}<i>${r.t.toFixed(1)}s</i></div>`;
    last = k;
  }
  return html;
}
let live_name = "";
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function showResult(ctx, live) {
  const st = ctx.st, { place, reward, who, run } = live;
  const save = () => { try { ctx.original?.save(true); } catch {} };
  style();
  live_name = who.name;
  const root = el("div", "hop hop-res");
  const S5 = HOP_STAGES[(run.stage || 1) - 1];
  const left = Math.max(0, hopRunsLeft(st, who.id)), next = HOP_STAGES[hopStage(st) - 1];
  const chips = [
    reward.whistles ? `<div class="hr-c">${`<img src="${ICON.whistle}" alt="">`}<span><b>Whistle</b>×${reward.whistles}</span></div>` : "",
    reward.shoe ? `<div class="hr-c">${`<img src="${ICON.shoe}" alt="">`}<span><b>Horseshoe</b>×${reward.shoe}</span></div>` : "",
    reward.carrots ? `<div class="hr-c gb">${`<img src="${ICON.carrot}" alt="">`}<span><b>Beat George</b>+${reward.carrots}</span></div>` : "",
  ].join("") || `<div class="hr-none">No reward below 3rd. Try again!</div>`;
  root.innerHTML = `<div class="hr-big ${place <= 3 ? "gold" : "blue"}">${ord(place)}</div>
    <div class="hr-card">
      <div class="hr-hd"><img src="${S5.art}" alt=""><div><span>Hurdle Hop Result</span><small>Stage ${run.stage} · ${(+live.time).toFixed(1)}s${run.newBest ? " · <b>NEW BEST!</b>" : ""}</small></div></div>
      <div class="hr-bh">Today's Best Times<small>Resets at midnight</small></div>
      <div class="hr-board">${boardHTML(st, run)}</div>
      <div class="hr-rw">${chips}</div>
    </div>
    <div class="hr-entry"><img src="${HOP_TICKET}" alt=""><b>${left} run${left === 1 ? "" : "s"} left</b><small>· next: Stage ${hopStage(st)} ${next.name}</small></div>
    <div class="hr-btn again">Again</div><div class="hr-btn done">DONE</div>`;
  document.body.append(root);
  document.body.classList.add("hop-res-on");
  // George at the left edge of his row; his line comes out when you pass him, or once on tap
  const gf = root.querySelector(".hb-gf");
  if (gf) {
    const say = el("div", "hb-say", "");
    gf.after(say);
    const talk = (line) => { say.textContent = line; say.classList.add("on"); setTimeout(() => say.classList.remove("on"), 2000); };
    if (run.beatGeorge) setTimeout(() => talk(pickLine(GEORGE_LOSES)), 900);
    else { let used = false; gf.onclick = () => { if (used) return; used = true; gf.classList.add("used"); talk(pickLine(GEORGE_TAUNTS)); }; }
  }
  const close = () => { root.remove(); document.body.classList.remove("hop-res-on"); save(); };
  root.querySelector(".again").onclick = () => { close(); openHurdleHop(ctx); };
  root.querySelector(".done").onclick = () => {
    if (hopState(st).shoes > 0) { root.remove(); showShoes(ctx, who, () => { document.body.classList.remove("hop-res-on"); save(); ctx.hopPaint?.(); }); }
    else { close(); ctx.hopPaint?.(); }
  };
  save();
}

// ---------- Golden Horseshoe: pick a stat, +5 cap (after DONE; Later keeps it) ----------
function showShoes(ctx, who, done) {
  const st = ctx.st;
  const root = el("div", "hop hop-shoe");
  let pick = 0;
  const paint = () => {
    const have = hopState(st).shoes;
    const cells = STATS.map((n, i) => {
      const used = who.shoes?.[i] || 0, cap = statCap(who, i), full = used >= 10;
      return `<div class="hs-c${i === pick && !full ? " on" : ""}${full ? " max" : ""}" data-i="${i}"><h6><img src="./img/feature/stat-${n.toLowerCase()}.webp" alt="">${n}</h6><div class="cap">cap<b>${cap}${i === pick && !full ? ` <i>→ ${cap + 5}</i>` : ""}</b></div><div class="now">${full ? "Max +50" : "now " + (who.st?.[i] ?? 0)}</div><div class="pips">${Array.from({ length: 10 }, (_, j) => `<i class="${j < used ? "on" : ""}"></i>`).join("")}</div></div>`;
    }).join("");
    root.innerHTML = `<div class="hs-card"><div class="hs-ic"><img src="${ICON.shoe}" alt=""></div><h3>Golden Horseshoe</h3>
      <div class="hs-sb">Raise one stat's cap for <b>${esc(who.name)}</b> by +5 · You have <b>${have}</b></div>
      <div class="hs-row">${cells}</div><div class="hs-hint">Up to 10 horseshoes per stat. Pick the stat you train most.</div>
      <div class="hs-bt"><span class="later">Later</span><span class="use">USE</span></div></div>`;
    root.querySelectorAll(".hs-c").forEach((c) => (c.onclick = () => { if (!c.classList.contains("max")) { pick = +c.dataset.i; paint(); } }));
    root.querySelector(".later").onclick = () => { root.remove(); done(); };
    root.querySelector(".use").onclick = () => {
      if (useHorseshoe(st, who, pick)) { try { ctx.original?.save(true); } catch {} }
      if (hopState(st).shoes > 0) paint(); else { root.remove(); done(); }
    };
  };
  if ((who.shoes?.[pick] || 0) >= 10) pick = STATS.findIndex((_, i) => (who.shoes?.[i] || 0) < 10);
  paint();
  document.body.append(root);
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
                label: `Tickets ${hop.tickets} / ${hopHold(e)}`,
                sub: hop.tickets >= hopHold(e) ? "Full" : ((m) => "+1 in " + (m >= 60 ? Math.floor(m / 60) + "h " : "") + (m % 60) + "m")(Math.max(1, Math.ceil(msLeft / 6e4))),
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
            <div class="cc-note">${G.ahead ? "George is ahead of you on today&#39;s board. Pass him to win carrots." : `Coach Whistle: turn one on in training for <b>×${HOP.whistleBoost}</b>. You hold <b>${hop.whistles}</b>.`}</div></div>`;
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
