// Race unlock popup (8 Dec 2026): Codex's "arena family" layout with the readability pass Earth approved.
// Built in the mock's 1844x852 design space and scaled to the screen height.
import { dt } from "../audio/engine.js";

const RACES = {
  career: {
    eyebrow: "A NEW CHAPTER AT YOUR RANCH",
    title: "Career Cup",
    facts: "<b>4 races</b> to champion. Finish <b>top 3</b> to advance.",
    hint: "Become a champion, then retire and raise the next generation.",
    route: "route",
  },
  hop: {
    eyebrow: "READY, SET, HOP!",
    title: "Hurdle Hop",
    facts: "<b>Jump</b> hurdles. <b>Duck</b> under bars. Switch lanes!",
    hint: "Watch for tires and mud along the way.",
    route: "hop",
  },
  headline: {
    eyebrow: "A NEW RACE. A NEW MEDAL.",
    title: "Headline Cup",
    facts: "Race daily. Collect <b>Gold, Silver &amp; Bronze</b> medals.",
    hint: "Fill your Medal Book to unlock the season reward.",
    route: "headline",
    medals: true,
  },
};

const CSS = `
.ru{position:fixed;inset:0;z-index:60;overflow:hidden;color:#fff;text-align:center;font-family:Signika}
.ru-veil{position:absolute;inset:0;background:#091a32d9;backdrop-filter:blur(3px);animation:ruFade .3s both}
.ru-st{position:absolute;left:50%;top:0;width:1844px;height:852px;margin-left:-922px;transform-origin:50% 0}
.ru-halo{position:absolute;left:402px;top:0;width:1040px;height:620px;background:radial-gradient(ellipse,#ffe29c55,transparent 65%);animation:ruFade .4s .1s both,ruSpin 14s linear infinite}
.ru-eb{position:absolute;top:44px;left:0;right:0;font:650 24px Signika;letter-spacing:5px;color:#fff0b2;animation:ruDrop .35s .95s both}
.ru-arena{position:absolute;left:599.5px;top:92px;width:645px;height:345px;object-fit:contain;filter:drop-shadow(0 15px 20px #0005);animation:ruPop .5s .15s cubic-bezier(.2,1.5,.4,1) both}
.ru-al{position:absolute;left:599.5px;top:92px;width:645px;height:345px;object-fit:contain;animation:ruLand .45s .5s cubic-bezier(.3,1.4,.5,1) both}
.ru.idle .ru-al{animation:ruHop 1.2s ease-in-out infinite;transform-origin:50% 80%}
.ru-fan{position:absolute;left:920px;top:140px;width:280px;height:180px;filter:drop-shadow(0 5px 10px #34241488);transform:translateY(-124px) scale(.75);transform-origin:2px 421px}
.ru-fan img{position:absolute;object-fit:contain;width:115px;height:145px;animation:ruPop .4s .6s cubic-bezier(.2,1.5,.4,1) both}
.ru-fan .s{left:0;top:25px;rotate:-15deg}.ru-fan .b{right:0;top:25px;rotate:15deg}.ru-fan .g{left:65px;top:0;width:150px;height:170px;animation-delay:.7s}
.ru-x{position:absolute;left:1468px;top:60px;width:66px;height:66px;border:3px solid #fff;border-radius:50%;background:linear-gradient(#ff9292,#e64258);box-shadow:0 5px #a62a3e;color:#fff;font:44px/52px Lilita;cursor:pointer;z-index:10;animation:ruFade .25s 1.55s both}
.ru-t{position:absolute;left:0;right:0;top:420px;margin:0;font:82px/1.05 Lilita;color:#ffe46a;-webkit-text-stroke:10px #633921;paint-order:stroke fill;text-shadow:0 7px #402a20;animation:ruSlam .4s .7s cubic-bezier(.2,1.6,.4,1) both}
.ru-t small{display:block;margin-top:12px;font:36px/1 Lilita;color:#fff;-webkit-text-stroke:0;text-shadow:0 3px 7px #0008;animation:ruFade .3s 1s both}
.ru-f{position:absolute;top:582px;left:0;right:0;font:700 29px/1.3 Signika;color:#fff;text-shadow:0 2px 0 #0a1730,0 2px 8px #000d;animation:ruRise .3s 1.1s both}
.ru-f b{color:#ffe46a}
.ru-h{position:absolute;top:632px;left:0;right:0;font:650 22px Signika;color:#eef4fb;text-shadow:0 2px 0 #0a1730,0 2px 8px #000d;animation:ruRise .3s 1.22s both}
.ru-go{position:absolute;top:688px;left:772px;width:300px;height:88px;border:0;border-radius:999px;background:linear-gradient(#8fe43a,#49c317 55%,#2ba910);color:#fff;font:48px/82px Lilita;-webkit-text-stroke:5px #1f8010;paint-order:stroke fill;box-shadow:0 6px #1f7a10,0 8px 14px #00000047,inset 0 0 0 4px #ffffffd9;cursor:pointer;animation:ruPop .35s 1.35s cubic-bezier(.2,1.6,.4,1) both}
.ru.idle .ru-go{animation:ruBreathe 1.6s ease-in-out infinite}
.ru-sp{position:absolute;color:#ffe9a0;font-size:26px;text-shadow:0 0 8px #ffd85a;animation:ruTw 1.8s ease-in-out infinite;pointer-events:none}
.ru.skip *{animation-delay:0s!important;animation-duration:0s!important}
.ru.skip.idle .ru-al{animation:ruHop 1.2s ease-in-out infinite!important}
.ru.skip.idle .ru-go{animation:ruBreathe 1.6s ease-in-out infinite!important}
.ru.skip.idle .ru-halo{animation:ruSpin 14s linear infinite!important}
.ru.skip.idle .ru-sp{animation:ruTw 1.8s ease-in-out infinite!important}
.ru.out{opacity:0;transition:opacity .22s}
.ru.goes .ru-st>*{transition:transform .25s ease-in,opacity .25s;transform:scale(.85);opacity:0}
@keyframes ruFade{0%{opacity:0}}
@keyframes ruSpin{to{rotate:360deg}}
@keyframes ruDrop{0%{opacity:0;translate:0 -30px}}
@keyframes ruRise{0%{opacity:0;translate:0 14px}}
@keyframes ruPop{0%{opacity:0;scale:.6}}
@keyframes ruSlam{0%{opacity:0;scale:1.6}}
@keyframes ruLand{0%{opacity:0;translate:0 -120px}70%{scale:1.06 .92}}
@keyframes ruHop{0%,100%{transform:translateY(0)}45%,55%{transform:translateY(-14px)}}
@keyframes ruBreathe{0%,100%{scale:1}50%{scale:1.05}}
@keyframes ruTw{0%,100%{opacity:.2;scale:.7}50%{opacity:1;scale:1.1}}
`;

let styled = false;

// Shows the popup for "career" | "hop" | "headline". go(route) navigates; done() runs after it closes either way.
export function showRaceUnlock(kind, { go, done } = {}) {
  const r = RACES[kind];
  if (!r || document.querySelector(".ru")) return;
  if (!styled) {
    styled = true;
    const s = document.createElement("style");
    s.textContent = CSS;
    document.head.append(s);
  }
  const art = `img/race-unlock/${kind}`;
  const root = document.createElement("div");
  root.className = "ru";
  const sparks = [[470, 150], [1330, 120], [560, 380], [1270, 360], [700, 60], [1150, 70]]
    .map(([x, y], i) => `<i class="ru-sp" style="left:${x}px;top:${y}px;animation-delay:${1.5 + i * 0.3}s">✦</i>`)
    .join("");
  root.innerHTML = `<div class="ru-veil"></div><div class="ru-st">
    <div class="ru-halo"></div>${sparks}
    <div class="ru-eb">${r.eyebrow}</div>
    <img class="ru-arena" src="${art}-scene.webp" alt="">
    <img class="ru-al" src="${art}-alpaca.webp" alt="">
    ${r.medals ? `<div class="ru-fan"><img class="s" src="img/medals/clover-dash-2.webp" alt=""><img class="b" src="img/medals/river-bend-mile-3.webp" alt=""><img class="g" src="img/medals/bluebell-dash-1.webp" alt=""></div>` : ""}
    <button class="ru-x" aria-label="Close">×</button>
    <h1 class="ru-t">${r.title}<small>is open!</small></h1>
    <div class="ru-f">${r.facts}</div>
    <div class="ru-h">${r.hint}</div>
    <button class="ru-go">GO!</button>
  </div>`;
  document.body.append(root);
  const stage = root.querySelector(".ru-st");
  const fit = () => (stage.style.transform = `scale(${innerHeight / 852})`);
  fit();
  addEventListener("resize", fit);
  try { dt.fanfare(); } catch {}
  const idle = setTimeout(() => root.classList.add("idle"), 1700);
  let closed = false;
  const close = (route) => {
    if (closed) return;
    closed = true;
    clearTimeout(idle);
    removeEventListener("resize", fit);
    root.classList.add(route ? "goes" : "out");
    setTimeout(() => {
      root.remove();
      if (route) go?.(route);
      done?.();
    }, 260);
  };
  // A tap while it is still animating skips to the end; after that only GO and × act.
  root.addEventListener("pointerdown", (e) => {
    if (root.classList.contains("idle")) return;
    e.stopPropagation();
    e.preventDefault();
    root.classList.add("skip", "idle");
    clearTimeout(idle);
  }, true);
  root.querySelector(".ru-x").onclick = () => close(null);
  root.querySelector(".ru-go").onclick = () => close(r.route);
}
