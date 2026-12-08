// FTUE story dialogue (tutorial style 8, agreed 7 Dec 2026): movie bars, the
// speaker's layered portrait (blinks, talks while text types) and a cream
// dialogue box in the game's own panel style. Tap: finish the line, then next.
//
// Portrait layers are full-canvas 640x640 WebP exported from
// "human character/<name>/" (1254x1254 originals), stacked at the same spot.

import { boundState } from "../data/balance-v2.js";
const BASE = "./img/characters/";
const CAST = {
  rosa: {
    name: "Rosa",
    side: "left",
    stack: ["body-blank", "nose-freckles", "@eyes", "@mouth"],
  },
  george: {
    name: "George",
    side: "right",
    stack: ["body-blank", "wrinkles", "stubble", "nose", "@eyes", "@mouth", "leaf"],
  },
};

let css = false;
function addCss() {
  if (css) return;
  css = true;
  const s = document.createElement("style");
  s.textContent = `
  .dlg8{position:fixed;inset:0;z-index:80;pointer-events:auto;font-family:Lilita,sans-serif;touch-action:manipulation}
  .dlg8.wait{visibility:hidden;pointer-events:none}
  .dlg8 .shade{position:absolute;inset:0;background:#0a194640;animation:dlgIn .25s ease-out}
  .dlg8 .bar{position:absolute;left:0;right:0;height:9vh;background:#000;transition:transform .3s ease-out}
  .dlg8 .bar.t{top:0}.dlg8 .bar.b{bottom:0}
  .dlg8 .por{position:absolute;bottom:0;height:min(60vh,40vw);aspect-ratio:1;animation:porIn .35s ease-out}
  .dlg8 .por.left{left:-2vw}.dlg8 .por.right{right:-2vw}
  .dlg8 .por img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .dlg8 .box{position:absolute;bottom:3.5vh;min-height:25vh;padding:4.4vh 3.2vw 3.2vh 3.6vw;border-radius:4.4vh;
    background:linear-gradient(#fffdf6,#fbf1dc);box-shadow:0 0 0 .7vh #fff,0 0 0 1.25vh #ecdcbc,0 1.6vh 3.4vh #0006;
    color:#4a2f1a;font:600 max(15px,4.6vh)/1.3 Signika,sans-serif;animation:boxIn .3s ease-out}
  .dlg8 .box.left{left:25vw;right:3vw}.dlg8 .box.right{left:3vw;right:25vw}
  .dlg8 .box b{color:#d93576}
  .dlg8 .nm{position:absolute;top:-3.8vh;left:3vw;padding:.4vh 2.4vw;border-radius:2.4vh;background:linear-gradient(#ff9cc4,#ef4b8e);
    color:#fff;font:max(16px,4.8vh)/1.25 Lilita,sans-serif;box-shadow:0 .5vh #a8245a,0 0 0 .5vh #fff;-webkit-text-stroke:.5vh #a8245a;paint-order:stroke fill}
  .dlg8 .nm.george{background:linear-gradient(#8fd0ff,#2b78d8);box-shadow:0 .5vh #1b5fb0,0 0 0 .5vh #fff;-webkit-text-stroke-color:#1b4f9a}
  .dlg8 .nx{position:absolute;right:2.4vw;bottom:2vh;width:0;height:0;border-left:1.8vh solid transparent;border-right:1.8vh solid transparent;
    border-top:2.4vh solid #ef4b8e;animation:nxBob 1s ease-in-out infinite;opacity:0}
  .dlg8 .nx.on{opacity:1}
  @keyframes nxBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1vh)}}
  @keyframes dlgIn{from{opacity:0}}
  @keyframes porIn{from{transform:translateY(12vh);opacity:0}}
  @keyframes boxIn{from{transform:translateY(6vh);opacity:0}}`;
  document.head.append(s);
}

// lines: [{ who: "rosa" | "george", text, face: "smile" | "open" | "closed" }]
// Text may use <b>…</b> for one highlighted word.
export function showDialogue(lines, done) {
  addCss();
  const root = document.createElement("div");
  // 9 Dec: every conversation waits for one tap anywhere; that tap only opens it.
  // The hidden root is in the DOM meanwhile, so other pop-ups still see a dialogue.
  root.className = "dlg8 wait";
  document.body.append(root);
  let i = -1, timer = 0, blink = 0, typing = false, full = "", shown = 0;
  let por, box, txt, nx, eyes, mouth, who;

  function build(line) {
    const c = CAST[line.who];
    if (who !== line.who) {
      por?.remove(); box?.remove();
      who = line.who;
      por = document.createElement("div");
      por.className = "por " + c.side;
      for (const layer of c.stack) {
        const img = document.createElement("img");
        img.alt = "";
        if (layer === "@eyes") eyes = img;
        else if (layer === "@mouth") mouth = img;
        else img.src = BASE + line.who + "/" + layer + ".webp";
        img.dataset.layer = layer;
        por.append(img);
      }
      box = document.createElement("div");
      box.className = "box " + c.side;
      box.innerHTML = `<span class="nm ${line.who}">${c.name}</span><div class="tx"></div><span class="nx"></span>`;
      txt = box.querySelector(".tx");
      nx = box.querySelector(".nx");
      root.append(por, box);
      eyes.src = BASE + who + "/eyes-open.webp";
    }
  }
  const leaf = () => por?.querySelector('[data-layer="leaf"]');
  function setMouth(m) {
    const src = BASE + who + "/mouth-" + m + ".webp";
    if (mouth.getAttribute("src") === src) return;
    mouth.src = src;
    const l = leaf();
    if (l) l.style.display = m === "closed" ? "" : "none"; // George's leaf only with a closed mouth
  }
  function blinkLoop() {
    clearTimeout(blink);
    blink = setTimeout(() => {
      if (!eyes) return;
      eyes.src = BASE + who + "/eyes-closed.webp";
      setTimeout(() => { if (eyes) eyes.src = BASE + who + "/eyes-open.webp"; blinkLoop(); }, 130);
    }, 2200 + Math.random() * 2400);
  }
  function next() {
    i++;
    if (i >= lines.length) return close();
    const line = lines[i];
    build(line);
    full = line.text;
    shown = 0;
    typing = true;
    nx.classList.remove("on");
    let flap = false, flapAt = 0;
    clearInterval(timer);
    // Type the text out; the mouth flaps while it types, about 4 times a second
    // (talking speed), and rests closed for a moment after , . ! ?
    const plain = full.replace(/<[^>]+>/g, "");
    timer = setInterval(() => {
      shown += 1;
      const now = performance.now();
      if (/[,.!?]/.test(plain[shown - 1] || "")) {
        flap = false;
        setMouth("closed");
        flapAt = now + 160;
      } else if (now >= flapAt) {
        flap = !flap;
        setMouth(flap ? "open" : "closed");
        flapAt = now + 125;
      }
      txt.innerHTML = cut(full, shown);
      if (shown >= plain.length) finish(line);
    }, 34);
  }
  function finish(line) {
    clearInterval(timer);
    typing = false;
    txt.innerHTML = full;
    setMouth(line.face || "smile");
    nx.classList.add("on");
  }
  function close() {
    clearInterval(timer);
    clearTimeout(blink);
    if (boundState()?.original && !boundState().original.ftueDone) {
      for (const t of TAP) window.addEventListener(t, swallow, true);
      setTimeout(() => { for (const t of TAP) window.removeEventListener(t, swallow, true); }, 450);
    }
    root.remove();
    done && done();
  }
  root.addEventListener("pointerup", (event) => {
    if (!typing && i === lines.length - 1 && boundState()?.original && !boundState().original.ftueDone) swallow(event);
    typing ? finish(lines[i]) : next();
  });
  const TAP = ["pointerup", "click", "touchend"];
  const swallow = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
  const open = (e) => {
    swallow(e);
    window.removeEventListener("pointerdown", open, true);
    for (const t of TAP) window.addEventListener(t, swallow, true);
    setTimeout(() => { for (const t of TAP) window.removeEventListener(t, swallow, true); }, 450);
    root.classList.remove("wait");
    root.insertAdjacentHTML("afterbegin", `<div class="shade"></div><div class="bar t"></div><div class="bar b"></div>`);
    next();
    blinkLoop();
  };
  window.addEventListener("pointerdown", open, true);
}

// First n visible characters of a string with simple <b> tags kept balanced.
function cut(html, n) {
  let out = "", seen = 0, open = false;
  for (let k = 0; k < html.length && seen < n; k++) {
    if (html[k] === "<") {
      const end = html.indexOf(">", k);
      const tag = html.slice(k, end + 1);
      open = tag === "<b>";
      out += tag;
      k = end;
      continue;
    }
    out += html[k];
    seen++;
  }
  return out + (open ? "</b>" : "");
}
