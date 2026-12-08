// Embed bridge for the panels shown inside the game.
// The game opens a panel as <iframe src="panel.html?embed=1&..."> and passes real times:
//   start / end = event or season window (ms), exp / plan = membership expiry and plan days.
// Claims and confirmed prototype purchases are handled by the parent game's saved state.
(function () {
  const q = new URLSearchParams(location.search);
  const on = q.get("embed") === "1";
  const num = (k) => Number(q.get(k)) || 0;
  let exp = num("exp");
  const fmt = (ms) => {
    if (ms <= 0) return "Ended";
    const s = Math.ceil(ms / 1000);
    if (s >= 86400) return Math.floor(s / 86400) + "d " + Math.floor((s % 86400) / 3600) + "h";
    if (s >= 3600) return Math.floor(s / 3600) + "h " + Math.floor((s % 3600) / 60) + "m";
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
  window.EMBED = {
    on,
    fmt,
    left: (k) => (num(k) ? fmt(num(k) - Date.now()) : "7d 0h"),
    // Day N opens at start + (N-1) days, so Day 7 opens at start + 6 days: one full day before the end.
    scoutDay: () => (num("start") ? Math.min(7, Math.max(1, Math.floor((Date.now() - num("start")) / 864e5) + 1)) : 1),
    member: () => (exp > Date.now() ? num("plan") || 7 : null),
    memberLeft: () => fmt(exp - Date.now()),
    // Mock buy: no money, no gems. The game stores the new expiry; this page shows it right away.
    bought: (days) => { exp = Math.max(Date.now(), exp) + days * 864e5; EMBED.post({ hw: "buy", days }); },
    post: (m) => { try { parent.postMessage(m, "*"); } catch (e) {} },
  };
  if (!on) return;
  document.documentElement.classList.add("embed");
  const css = document.createElement("style");
  css.textContent =
    ".mk-states,.mk-note,.mk-turn,.mk-rank,.mk-cur,.mk-nav,.as-wallet,.as-reviewbutton{display:none!important}" +
    "html,body{background:transparent!important}#ui.mk-stage,.mk-bg-ranch{background:transparent!important;background-image:none!important}" +
    ".emb-toast{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%);z-index:99;padding:14px 34px;border-radius:40px;background:#fffdf6;color:#6a3f1c;font:28px Lilita,sans-serif;box-shadow:0 8px 24px #0006;pointer-events:none;opacity:0;transition:opacity .2s}" +
    ".emb-toast.go{opacity:1}";
  document.head.append(css);
  let toastT = 0;
  const toast = (t) => {
    let n = document.querySelector(".emb-toast");
    if (!n) { n = document.createElement("div"); n.className = "emb-toast"; document.body.append(n); }
    n.textContent = t; n.classList.add("go");
    clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove("go"), 1400);
  };
  const close = () => EMBED.post({ hw: "close" });
  const page = location.pathname.split("/").pop();
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button,a");
    if (!b) return;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (b.matches('[data-action="close"],[data-exit],.mk-x,.rp-close')) { stop(); close(); return; }
    if (page === "scout-goals.html" && b.matches('[data-action="task"],[data-action="reward"]')) return;
    if (page === 'ranch-pass.html' || page === 'breeders-card.html') return;
    const soon =
      b.matches('[data-action="task"],[data-action="reward"],[data-claim],[data-all],[data-offer],[data-final]') ||
      (page === "ranch-pass.html" && b.matches("[data-buy]")) ||
      (page === "breeders-card.html" && b.matches('[data-action="claim"]'));
    if (soon) { stop(); toast("Coming soon"); }
  }, true);
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  // Keep the shown clock live without re-rendering the page.
  const tick = () => {
    const t = EMBED.left("end");
    document.querySelectorAll(".sx-time, .nx-time strong").forEach((el) => {
      const last = [...el.childNodes].reverse().find((n) => n.nodeType === 3);
      if (last && last.textContent !== t) last.textContent = t;
    });
  };
  setInterval(tick, 1000);
})();
