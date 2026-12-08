// FTUE-only style overrides (the main game's css/ files stay untouched).
const s = document.createElement("style");
s.textContent = `
/* 1 · title: text logo, no white panel behind the single New Game button */
.ftue-logo{font:150px/1 Lilita,sans-serif;color:#b48cff;-webkit-text-stroke:20px #3b1f7a;paint-order:stroke fill;
  text-shadow:0 10px 0 #3b1f7a,0 18px 22px #0006;letter-spacing:.02em;transform:rotate(-3deg);margin-top:10px}
.ftue-logo b{font-weight:400;color:#ffc234;-webkit-text-stroke-color:#8a3d06;text-shadow:0 10px 0 #8a3d06,0 18px 22px #0006}
/* v2 title: no logo, no dark tint (it only covered the stage, not the full screen), same cream card on both pages */
.ftue-logo{display:none!important}
.original-play #feat > .d3-title,.d3-play #feat > .d3-title{background:none!important;justify-content:center!important}
#loading.gone{display:none!important}
/* 3 · tutorial style 7: purple tooltip with a tail + spotlight ring */
.og-copy,.dg-rosa{display:none!important}
.og-glove.drag{animation:ogDrag 1.8s ease-in-out infinite!important;rotate:0deg!important}
@keyframes ogDrag{0%{opacity:0;transform:translate(0,0)}12%{opacity:1;transform:translate(0,0) scale(.88)}22%{transform:translate(0,0) scale(.88)}70%{opacity:1;transform:translate(var(--dx),var(--dy)) scale(.88)}82%{opacity:1;transform:translate(var(--dx),var(--dy)) scale(1)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1)}}
.og-copy{background:linear-gradient(#b06cff99,#7b3fe099)!important;color:#fff!important;border:0!important;border-radius:16px!important;text-shadow:0 1px 3px #2a0a66,0 0 2px #2a0a66!important;
  font:700 15px/1.25 Signika,sans-serif!important;padding:9px 14px!important;box-shadow:none!important}
.og-copy::after{content:"";position:absolute;width:0;height:0;border:11px solid transparent}
.og-copy[data-tail="down"]::after{top:100%;left:var(--tx);margin-left:-11px;border-top-color:#7b3fe099;border-bottom:0}
.og-copy[data-tail="up"]::after{bottom:100%;left:var(--tx);margin-left:-11px;border-bottom-color:#b06cff99;border-top:0}
.og-copy[data-tail="right"]::after{left:100%;top:var(--ty);margin-top:-11px;border-left-color:#9452ef99;border-right:0}
.og-copy[data-tail="left"]::after{right:100%;top:var(--ty);margin-top:-11px;border-right-color:#9452ef99;border-left:0}
.og-copy[data-tail=""]::after{display:none}
.og-copy button{background:#ffffff33!important;box-shadow:none!important;border:2px solid #fff!important}
.og-focus.og-focus,.og-guide .og-focus,.og-world-target.og-world-target{outline:none!important;box-shadow:none!important}
.og-spot{position:absolute;border-radius:16px;border:4px solid #9b5cf6;box-shadow:0 0 18px 5px #b06cffaa;pointer-events:none;animation:ogSpot 1.2s ease-in-out infinite}
.og-spot[hidden]{display:none}
@keyframes ogSpot{50%{box-shadow:0 0 30px 10px #b06cffdd}}
/* 4 · career screen C: cup tiles + detail card */
.fx-panel.rc-panel.cc-on{top:112px;height:620px;padding:0;background:none;border:0;box-shadow:none;overflow:visible;pointer-events:none}
.cc-on .cg-list{display:block;height:100%;overflow:visible;padding:0;margin:0}
.cc-row{display:flex;gap:20px;align-items:flex-end;height:236px;pointer-events:auto}
.cc-tile{position:relative;flex:1;min-width:0;height:204px;border-radius:30px;text-align:center;box-sizing:border-box;padding-top:12px;cursor:pointer;transition:height .2s,flex .2s;
  background:linear-gradient(#5fc8ff,#2b78d8);box-shadow:0 6px #1b5fb0,inset 0 0 0 5px #ffffff66}
.cc-tile.g-grass{background:linear-gradient(#8fe43a,#39b414);box-shadow:0 6px #23820d,inset 0 0 0 5px #ffffff66}
.cc-tile.g-mud{background:linear-gradient(#d39a5e,#9a6332);box-shadow:0 6px #6d4320,inset 0 0 0 5px #ffffff66}
.cc-tile.won{background:linear-gradient(#fffdf6,#f6ecd6);box-shadow:0 6px #d9c9a6,inset 0 0 0 4px #fff}
.cc-tile.ret{flex:.85;background:linear-gradient(#ff9cc4,#ef4b8e);box-shadow:0 6px #a8245a,inset 0 0 0 5px #ffffff66}
.cc-tile.ret.lock{filter:saturate(.45);opacity:.92}
.cc-tile.cur{animation:ccShine 1.4s ease-in-out infinite}
@keyframes ccShine{0%,100%{outline:5px solid #ffb61e;outline-offset:3px}50%{outline:5px solid #ffe066;outline-offset:6px}}
.cc-tile.sel{height:236px;flex:1.15}
.cc-tile.won.sel{box-shadow:0 6px #d9c9a6,0 0 0 6px #2b92ea,0 0 18px 4px #5fc8ff99}
.cc-tile.ret.sel{box-shadow:0 6px #a8245a,0 0 0 6px #fff,0 0 18px 6px #ff9cc4}
.cc-em{width:104px;height:104px;margin:6px auto 0;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 -6px #0001,0 4px 8px #0003}
.cc-em img{width:74px;height:74px;object-fit:contain}.cc-sc{margin:4px 0 6px}.cc-sc .sc-h{height:34px;font-size:20px;line-height:34px}.cc-sc .sc-h img{height:22px}.cc-sc .sc-v{height:44px;font-size:32px}.cc-sc .sc-g{width:28px;height:28px;font-size:19px;line-height:28px}.cc-em img[src*=course-]{width:96px;height:64px}.cc-badge img[src*=course-]{width:42px;height:30px}
.cc-tile.won .cc-em{background:radial-gradient(#fff8d8,#ffe9a8)}
.cc-tile.won .cc-em img{width:92px;height:92px}
.cc-em.p2 img,.cc-res .p2 img{filter:grayscale(1) brightness(1.2)}
.cc-em.p3 img,.cc-res .p3 img{filter:sepia(1) hue-rotate(-20deg) saturate(1.6) brightness(.85)}
.cc-tile b{display:block;margin-top:8px;font:26px/30px Lilita;color:#fff;-webkit-text-stroke:5px #1b4f9a;paint-order:stroke fill;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 6px}
.cc-tile.g-grass b{-webkit-text-stroke-color:#1f6a0c}.cc-tile.g-mud b{-webkit-text-stroke-color:#5a3214}.cc-tile.ret b{-webkit-text-stroke-color:#a8245a}
.cc-tile.won b{color:#6a3f1c;-webkit-text-stroke:0}
.cc-pl{display:block;font:600 18px/20px Signika;color:#8e7a62}
.cc-badge{position:absolute;right:10px;top:10px;width:50px;height:50px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px #e7dcc4;display:flex;align-items:center;justify-content:center}
.cc-badge img{width:32px;height:32px;object-fit:contain}
.cc-lk{position:absolute;right:10px;top:10px;width:44px}
.cc-tag{display:inline-block;margin-top:4px;padding:0 12px;border-radius:10px;background:#ffd23a;color:#6a3f1c;font:20px/28px Lilita;font-style:normal}
.cc-tag.train{background:#fff;color:#e0702a}.cc-tag.wait{background:#fff;color:#6a3f1c}
.cc-card{display:flex;gap:26px;margin-top:22px;height:336px;box-sizing:border-box;padding:18px 22px;border-radius:30px;background:linear-gradient(#ffffff,#f0f5fd);
  box-shadow:0 0 0 5px #fff,0 10px 24px #0a194640;pointer-events:auto}
.cc-thumb{width:416px;height:298px;flex:none;border-radius:24px;background:url(./img/ftue/course-grass.webp) center/cover;box-shadow:inset 0 0 0 5px #fff;position:relative;overflow:hidden}
.cc-thumb.mud{background-image:url(./img/ftue/course-mud.webp)}.cc-thumb.snow{background-image:url(./img/ftue/course-snow.webp)}
.cc-thumb svg{position:absolute;inset:0;width:100%;height:100%}
.cc-dist{position:absolute;left:52%;top:46%;transform:translate(-50%,-50%) rotate(-12deg);display:flex;align-items:center;gap:6px;padding:4px 12px 4px 6px;border-radius:20px;background:#ffffffa6;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);box-shadow:inset 0 0 0 2px #ffffffd0,0 3px 8px #2d3f7a33;font:24px/1 Lilita,sans-serif;color:#2d3f7a;white-space:nowrap}
.cc-dist img{width:28px;height:28px}
.cc-info{flex:1;min-width:0}
.cc-top{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.cc-name{font:46px/52px Lilita;color:#2d3f7a}
.cc-gnd{display:inline-block;height:40px;padding:0 14px;border-radius:12px;color:#fff;font:24px/40px Lilita;font-style:normal}
.cc-gnd.mud{background:#9a6332}.cc-gnd.grass{background:#4caf1f}.cc-gnd.snow{background:#3d9be0}.cc-gnd.d{background:#eef0f6;color:#2d3f7a}
.cc-need{display:grid;grid-template-columns:40px 100px 1fr 190px;align-items:center;gap:10px;height:52px;font:26px/1 Lilita;color:#4a2f1a}
.cc-need img{width:38px}
.cc-need .bar{position:relative;height:22px;border-radius:11px;background:#e7e3da}
.cc-need .bar i{display:block;height:100%;border-radius:11px;background:linear-gradient(#8fe43a,#39b414)}
.cc-need.bad .bar i{background:linear-gradient(#ffb36b,#f07a2a)}
.cc-need .bar u{position:absolute;top:-7px;width:6px;height:36px;border-radius:3px;background:#2d3f7a;box-shadow:0 0 0 2px #fff}
.cc-need .v{text-align:right;white-space:nowrap;color:#39b414}.cc-need.bad .v{color:#e0702a}
.cc-need .ok{display:inline-block;width:30px;height:30px;border-radius:50%;background:#39b414;color:#fff;font:22px/30px Lilita;text-align:center;font-style:normal}
.cc-prize{margin-top:12px;font:26px/1 Lilita;color:#6a3f1c}.cc-prize img{width:30px;vertical-align:-6px}
.cc-note{margin-top:10px;font:600 22px/26px Signika;color:#8e7a62}
.cc-res{display:flex;align-items:center;gap:18px;margin:10px 0}.cc-res img{width:96px}
.cc-res b{display:block;font:60px/1 Lilita;color:#c27a10;font-weight:400}.cc-res em{font:600 22px/26px Signika;color:#8e7a62;font-style:normal}
.cc-ln{display:flex;justify-content:space-between;align-items:center;height:52px;border-top:3px solid #f1ede5;font:26px/1 Lilita;color:#4a2f1a}.cc-ln img{width:30px;vertical-align:-6px}
.cc-por{width:416px;height:298px;flex:none;border-radius:24px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}
.cc-card.lk .cc-por{background:repeating-linear-gradient(135deg,#efe9de 0 18px,#e8e0d2 18px 36px);box-shadow:inset 0 0 0 4px #fff}
.cc-card.on .cc-por{background:radial-gradient(circle at 50% 42%,#fff6c9,#ffd6e8 60%,#ffb3d1);box-shadow:inset 0 0 0 4px #fff}
.cc-por .ph{width:170px;height:170px;border-radius:50%;box-shadow:0 0 0 8px #fff,0 6px 14px #0003}
.cc-card.lk .cc-por .ph{filter:grayscale(1) brightness(1.1);opacity:.75}
.cc-card.on .cc-por .ph{box-shadow:0 0 0 8px #fff,0 0 0 14px #ffb61e,0 0 30px 10px #ffd23a;margin-top:-30px}
.cc-por .pad{position:absolute;left:50%;top:92px;width:70px;margin-left:46px}
.cc-por .pips{display:flex;gap:10px;margin-top:18px}.cc-por .pips img{width:40px}.cc-por .pips i{width:40px;height:40px;border-radius:50%;border:4px dashed #c9b89a;box-sizing:border-box}
.cc-por .rib{position:absolute;bottom:18px;padding:4px 26px;border-radius:14px;background:linear-gradient(#ffe066,#f2a81e);color:#fff;font:28px/36px Lilita;-webkit-text-stroke:4px #b86a06;paint-order:stroke fill;box-shadow:0 4px #b86a06}
.cc-h{font:44px/48px Lilita;color:#8e7a62}.cc-card.on .cc-h{color:#d93576}
.cc-sub{font:600 22px/26px Signika;color:#8e7a62;margin:4px 0 12px}.cc-sub b{color:#c27a10}
.cc-perks{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cc-pk{display:flex;align-items:center;gap:12px;height:88px;padding:0 14px;border-radius:18px;background:#f6f2ea;box-shadow:inset 0 0 0 3px #e7e0d2}
.cc-pk span{width:60px;height:60px;border-radius:16px;background:#e7e0d2;display:flex;align-items:center;justify-content:center;flex:none}
.cc-pk span img{width:42px;height:42px;object-fit:contain}
.cc-card.lk .cc-pk span img{filter:grayscale(1);opacity:.6}
.cc-card.on .cc-pk{background:#fff;box-shadow:inset 0 0 0 3px #ffd0e2}
.cc-card.on .cc-pk:nth-child(1) span{background:#fff1c9}.cc-card.on .cc-pk:nth-child(2) span{background:#dff3ff}.cc-card.on .cc-pk:nth-child(3) span{background:#ffe1ee}.cc-card.on .cc-pk:nth-child(4) span{background:#e9e3ff}
.cc-pk b{display:block;font:26px/28px Lilita;color:#4a2f1a;font-weight:400}.cc-card.lk .cc-pk b{color:#8e7a62}
.cc-pk em{font:600 18px/20px Signika;color:#8e7a62;font-style:normal}
.cc-pink{background:linear-gradient(#ff9cc4,#ef4b8e)!important;box-shadow:0 6px #a8245a!important}
.cc-blue{background:linear-gradient(#5fc8ff,#2b78d8)!important;box-shadow:0 6px #1b5fb0!important}
.rc-side{gap:14px}
/* feed gauge: the green part is a preview (striped, pulsing, "+20" at its end) */
.tg-bar i.n{background:repeating-linear-gradient(-45deg,#8fe43a 0 14px,#5fcf20 14px 28px)!important;background-size:40px 40px!important;
  animation:ftStripe 1s linear infinite,tgglow 1.5s ease-in-out infinite!important;opacity:.95}
@keyframes ftStripe{to{background-position:40px 0}}
.tg-bar i.n::after{content:attr(data-add);position:absolute;right:1.2cqw;top:50%;transform:translateY(-50%);color:#fff;font:3.6cqw/1 Lilita,sans-serif;-webkit-text-stroke:.7cqw #23820d;paint-order:stroke fill;white-space:nowrap}
.tg-bar i.n[data-add=""]::after{display:none}

`;
document.head.append(s);
