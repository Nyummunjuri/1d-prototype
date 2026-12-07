// platform/mobile — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
export {};
export function initialize() {
  (() => {
    let i = document.documentElement,
      t = () => i.style.setProperty("--app-vh", innerHeight + "px");
    (t(), addEventListener("resize", t));
    let e = () => {
      !i.requestFullscreen ||
        document.fullscreenElement ||
        i
          .requestFullscreen({
            navigationUI: "hide",
          })
          .then(() => screen.orientation?.lock?.("landscape"))
          .catch((n) => console.info("landscape-fullscreen:", n.message));
    };
    (screen.orientation?.addEventListener("change", () => {
      screen.orientation.type.startsWith("landscape") && e();
    }),
      addEventListener(
        "pointerup",
        (n) => {
          n.pointerType !== "mouse" && e();
        },
        !0,
      ));
  })();
  (() => {
    let i = navigator.userAgent;
    if (
      !/iPhone|iPod/.test(i) ||
      matchMedia("(display-mode: standalone)").matches ||
      matchMedia("(display-mode: fullscreen)").matches ||
      navigator.standalone === !0
    )
      return;
    let e =
        /Safari\//.test(i) &&
        !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|YaBrowser|DuckDuckGo|GSA\/|FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|MicroMessenger|Snapchat|Pinterest|LinkedInApp|Discord|WhatsApp/i.test(
          i,
        ),
      n =
        document.querySelector('meta[name="apple-mobile-web-app-title"]')
          ?.content || document.title,
      s = document.querySelector('link[rel="apple-touch-icon"]')?.href,
      r = (u) =>
        u.replace(
          /[&<>"]/g,
          (d) =>
            ({
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
            })[d],
        ),
      o = document.createElement("style");
    ((o.textContent = `
#save-app { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; gap: 4vmin 6vmin;
  padding: max(12px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  background: var(--save-app-bg, #1f6fd0); color: #fff; font-family: inherit; text-align: left; overflow: auto; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
#save-app .sa-head { display: flex; flex-direction: column; align-items: center; gap: 2.4vmin; text-align: center; flex: 0 1 34%; }
#save-app .sa-icon { width: 21vmin; height: 21vmin; border-radius: 22%; box-shadow: 0 1vmin 3vmin rgba(0,0,0,.3); }
#save-app h1 { margin: 0; font-size: max(20px, 6.4vmin); line-height: 1.05; font-weight: 400; }
#save-app .sa-why { margin: 0; font-size: max(13px, 3.7vmin); opacity: .9; line-height: 1.2; }
#save-app .sa-body { display: flex; flex-direction: column; gap: 2.4vmin; flex: 0 1 54%; }
#save-app ol { margin: 0; padding: 0; list-style: none; counter-reset: sa; display: flex; flex-direction: column; gap: 2vmin; }
#save-app li { counter-increment: sa; display: flex; align-items: flex-start; gap: 2.4vmin; font-size: max(14px, 4.2vmin); line-height: 1.2; }
#save-app li::before { content: counter(sa); flex: none; width: 1.55em; height: 1.55em; margin-top: -.18em; border-radius: 50%; display: grid; place-items: center;
  background: #fff; color: var(--save-app-bg, #1f6fd0); }
#save-app b { color: var(--save-app-accent, #ffe14d); font-weight: 400; }
#save-app .sa-copy { margin-left: .4em; padding: .15em .7em; border: 0; border-radius: 999px; background: var(--save-app-accent, #ffe14d); color: #1d2b5a;
  font: inherit; font-size: .9em; vertical-align: .05em; cursor: pointer; }
#save-app .sa-link { display: block; margin-top: .4em; font-family: system-ui, sans-serif; font-size: .7em; opacity: .85; word-break: break-all; user-select: text; -webkit-user-select: text; }
#save-app .sa-skip { align-self: flex-start; margin: 0; padding: 1.4vmin 0; border: 0; background: none; color: #fff; opacity: .75; font: inherit;
  font-size: max(13px, 3.4vmin); text-decoration: underline; cursor: pointer; }
@media (orientation: portrait) {
  #save-app { flex-direction: column; justify-content: center; gap: 6vmin; }
  #save-app .sa-head, #save-app .sa-body { flex: none; width: 100%; max-width: 30em; }
  #save-app .sa-icon { width: 24vmin; height: 24vmin; }
  #save-app h1 { font-size: max(22px, 8vmin); }
  #save-app .sa-why { font-size: max(14px, 4.4vmin); }
  #save-app li { font-size: max(16px, 5vmin); }
  #save-app .sa-skip { align-self: center; font-size: max(14px, 4.2vmin); }
}`),
      document.head.appendChild(o));
    let a = [
        ...(e
          ? []
          : [
              `Open this page in <b>Safari</b> <button class="sa-copy" type="button">Copy link</button><span class="sa-link">${r(location.href)}</span>`,
            ]),
        "Tap <b>\u2022\u2022\u2022</b> in Safari&#8217;s bar, then <b>Share</b>",
        "Tap <b>Add to Home Screen</b>, keep <b>Open as Web App</b> on, tap <b>Add</b>",
        `Open <b>${r(n)}</b> from your Home Screen and turn your phone sideways (Rotation Lock off)`,
      ],
      l = document.createElement("div");
    ((l.id = "save-app"),
      (l.innerHTML = `
<div class="sa-head">${s ? `<img class="sa-icon" src="${r(s)}" alt="">` : ""}<h1>Play full screen</h1>
  <p class="sa-why">Add ${r(n)} to your Home Screen. It opens with no Safari bars.</p></div>
<div class="sa-body"><ol>${a.map((u) => `<li><span>${u}</span></li>`).join("")}</ol>
  <button class="sa-skip" type="button">Play in browser</button></div>`));
    for (let u of [
      "pointerdown",
      "pointerup",
      "pointermove",
      "touchstart",
      "touchend",
      "touchmove",
      "mousedown",
      "mouseup",
      "click",
      "wheel",
    ])
      l.addEventListener(u, (d) => d.stopPropagation());
    l.querySelector(".sa-skip").addEventListener("click", () => {
      (l.remove(), o.remove());
    });
    let c = l.querySelector(".sa-copy");
    c?.addEventListener("click", () => {
      let u = () => {
          c.textContent = "Copied!";
        },
        d = () => {
          let f = document.createRange();
          (f.selectNodeContents(l.querySelector(".sa-link")),
            getSelection().removeAllRanges(),
            getSelection().addRange(f),
            (c.textContent = "Copy the link below"));
        };
      navigator.clipboard?.writeText(location.href).then(u, d) ?? d();
    });
    let h = () => document.body.appendChild(l);
    document.body ? h() : addEventListener("DOMContentLoaded", h);
  })();
}
