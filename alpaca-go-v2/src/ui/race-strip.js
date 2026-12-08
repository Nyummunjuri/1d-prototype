// Race prep "progress track" (option A, 8 Dec 2026): Career, Headline Cup and Hurdle Hop
// share one thin track above the card. Only the current stop is big and coloured;
// done = obstacle/course art with a green tick, locked = grey with a padlock.
// Mock: mocks/race-set/strip-options.html?v=A (sizes here are the mock's x2.18, the #feat design space).

const CSS = `
.fx-panel.rc-panel.cc-on.rs-a{top:96px;height:640px}
.rs-a .cc-card{margin-top:17px;height:405px;padding:18px 24px 18px 18px;gap:30px}
.rs-a .cc-thumb{width:380px;height:369px}
.rs-a .cc-info{display:flex;flex-direction:column;justify-content:space-between}
.rs-a .cc-info>*{flex-shrink:0}
.rs-a .cc-note,.rs-a .hl-meds,.rs-a .cc-top{margin-top:0;margin-bottom:0}
.rs-zone{margin-bottom:6px;font:600 18px/22px Signika;color:#8e7a62;letter-spacing:.06em;text-transform:uppercase}
.rs-a .hl-m{box-shadow:inset 0 0 0 3px #dccfb6}
.rs-a .hl-m.on img{filter:none}
.rs-a .hl-m.next{box-shadow:inset 0 0 0 3px #ffb92e}
.rs-a .hl-m.pk{box-shadow:inset 0 0 0 3px #f6a9c0}
.rs-trk{position:relative;display:flex;height:209px;padding:0 35px;box-sizing:border-box;border-radius:34px;background:linear-gradient(#fffdf6,#fbf3e2);box-shadow:0 0 0 5px #fff,0 10px 24px #0a194640;pointer-events:auto}
.rs-ln{position:absolute;top:65px;height:11px;border-radius:6px;background:#e4dfd3}
.rs-ln.f{background:#4cb52c}
.rs-nd{position:relative;z-index:1;flex:1;min-width:0;padding-top:13px;display:flex;flex-direction:column;align-items:center;cursor:pointer}
.rs-cw{height:113px;display:grid;place-items:center}
.rs-c{position:relative;width:78px;height:78px;border-radius:50%;background:#fff;box-shadow:0 0 0 7px #e4dfd3;display:grid;place-items:center}
.rs-c img{width:57px;height:57px;object-fit:contain;opacity:.55;filter:grayscale(.6)}
.rs-nd b{max-width:100%;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:23px/26px Lilita;color:#8e7a62}
.rs-nd small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 20px/24px Signika;color:#a99c88}
.rs-nd.now .rs-c{width:109px;height:109px;box-shadow:0 0 0 9px #ffb92e,0 0 30px 9px #ffd96a}
.rs-nd.now .rs-c img{width:87px;height:87px;opacity:1;filter:none}
.rs-nd.now b{font-size:26px;line-height:28px;color:#2d3f7a}
.rs-nd.now small{max-width:none;overflow:visible;margin-top:2px;padding:2px 17px;border-radius:17px;background:#ff8a2a;color:#fff;font:22px/28px Lilita}
.rs-nd.done .rs-c{box-shadow:0 0 0 7px #8fd16f}
.rs-nd.done .rs-c img{opacity:1;filter:none}
.rs-nd.done b{color:#3a9a1e}
.rs-nd.done .rs-c:after{content:"✓";position:absolute;right:-11px;bottom:-11px;width:35px;height:35px;border-radius:50%;background:#4cb52c;color:#fff;font:24px/35px Lilita;text-align:center;box-shadow:0 0 0 4px #fff}
.rs-nd.past .rs-c img{opacity:.35}
.rs-nd.lock .rs-c{background:#eceae5;box-shadow:0 0 0 7px #d9d5cc}
.rs-nd.lock .rs-c img{opacity:.35}
.rs-nd.lock .rs-c i{position:absolute;right:-9px;bottom:-9px;width:39px;height:39px;border-radius:50%;background:#7d7466 url(./img/feature/padlock.webp) center/28px no-repeat;box-shadow:0 0 0 4px #fff}
.rs-nd.sel:not(.now) .rs-c{box-shadow:0 0 0 7px #2b92ea,0 0 16px 4px #5fc8ff99}
.rs-tix{flex:none;width:200px;margin-left:17px;padding-top:13px;box-sizing:border-box;border-left:4px dashed #e4dfd3;display:flex;flex-direction:column;align-items:center}
.rs-tix .rs-cw{height:113px}
.rs-tix .rs-c{width:87px;height:87px;background:#e8f4ff;box-shadow:0 0 0 7px #b9dcff}
.rs-tix .rs-c img{width:74px;height:74px;opacity:1;filter:none}
.rs-tix b{margin-top:2px;font:24px/26px Lilita;color:#2d6fc0;white-space:nowrap}
.rs-tix small{font:600 20px/24px Signika;color:#8e7a62;white-space:nowrap}
`;

let styled = false;
function style() {
  if (styled) return;
  styled = true;
  const s = document.createElement("style");
  s.textContent = CSS;
  document.head.append(s);
}

const img = (src) => `<img src="${src}" draggable="false">`;

/**
 * raceStrip(items, opts) -> HTMLElement (.rs-trk)
 * items: [{ art, name, sub, st: "now" | "done" | "past" | "next" | "lock", sel?: bool }]
 * The returned element has .nodes (one per item) for tap handlers.
 * opts.tickets: { art, label, sub } adds the tickets block on the right (Hurdle Hop).
 * The green part of the line runs from the first stop to the current one.
 */
export function raceStrip(items, opts = {}) {
  style();
  const trk = document.createElement("div");
  trk.className = "rs-trk";
  const n = items.length;
  // the line runs centre to centre; the track is 35px padded and the tickets block is 217px wide
  const W = `(100% - 70px${opts.tickets ? " - 217px" : ""})`;
  const at = items.findIndex((x) => x.st === "now");
  const ln = (cls, k) =>
    `<span class="rs-ln${cls}" style="left:calc(35px + ${W} / ${2 * n});width:calc(${W} * ${k} / ${n})"></span>`;
  let html = ln("", n - 1) + (at > 0 ? ln(" f", at) : "");
  html += items
    .map(
      (it) =>
        `<div class="rs-nd ${it.st}${it.sel ? " sel" : ""}"><span class="rs-cw"><span class="rs-c">${img(it.art)}${it.st === "lock" ? "<i></i>" : ""}</span></span><b>${it.name}</b>${it.sub ? `<small>${it.sub}</small>` : ""}</div>`,
    )
    .join("");
  if (opts.tickets)
    html += `<div class="rs-tix"><span class="rs-cw"><span class="rs-c">${img(opts.tickets.art)}</span></span><b>${opts.tickets.label}</b><small>${opts.tickets.sub}</small></div>`;
  trk.innerHTML = html;
  // callers wire taps with the game's Qt() (sound + no click-through), like the old tiles
  trk.nodes = [...trk.querySelectorAll(".rs-nd")];
  return trk;
}
export const raceStripStyle = style;
// Short label for a stop: "River Bend Mile" -> "River Bend", "Primrose Springs" -> "Primrose".
export function shortName(name) {
  const w = name.split(" ");
  if (w.length > 2) return w.slice(0, 2).join(" ");
  return name.length > 13 ? w[0] : name;
}
