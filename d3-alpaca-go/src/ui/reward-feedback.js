import { dt } from "../audio/engine.js";
import { MILESTONES } from "../data/content.js";

// Presentation observes successful transactions. It never changes currency.
export function createRewardFeedback(ctx) {
  const layer = document.createElement("div");
  layer.className = "d3-reward-layer";
  layer.setAttribute("aria-live", "polite");
  document.body.append(layer);
  let point,
    playing = false,
    generation = 0;
  const queue = [],
    history = [];
  document.addEventListener(
    "pointerdown",
    (e) => {
      point = { x: e.clientX, y: e.clientY, at: performance.now() };
    },
    { passive: true },
  );
  const visible = (el) =>
    el &&
    el.getClientRects().length &&
    getComputedStyle(el).visibility !== "hidden";
  const bounds = () => document.getElementById("game").getBoundingClientRect();
  const center = (el) => {
    const b = el.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const pulse = (el) =>
    el?.animate([{ scale: "1" }, { scale: "1.13" }, { scale: "1" }], {
      duration: 290,
    });
  const notice = (title, copy) => {
    if (ctx.root.dataset.mode === "title") return;
    layer.querySelectorAll(".d3-reward-notice").forEach((el) => el.remove());
    const el = document.createElement("div");
    el.className = "d3-reward-notice";
    const strong = document.createElement("strong"),
      small = document.createElement("span");
    strong.textContent = title;
    small.textContent = copy;
    el.append(strong, small);
    layer.append(el);
    const b = bounds();
    el.style.top = `${b.top + 58}px`;
    dt.shing?.();
    setTimeout(() => el.remove(), 2300);
  };
  const run = () => {
    if (playing || !queue.length) return;
    if (ctx.root.dataset.interaction) {
      setTimeout(run, 120);
      return;
    }
    playing = true;
    const ticket = generation;
    const item = queue.shift(),
      delta = item.after - item.before;
    const b = bounds();
    let wallet = document.getElementById("d3-wallet-number"),
      temporary;
    if (!visible(wallet)) {
      temporary = document.createElement("div");
      temporary.className = "d3-reward-wallet";
      temporary.innerHTML = '<img src="./img/ui/coin.webp" alt="Coins"><b></b>';
      temporary.style.top = `${b.top + 12}px`;
      const close = document.getElementById("d3-race-close");
      const exitSpace = visible(close)
        ? close.getBoundingClientRect().width + 16
        : 0;
      temporary.style.right = `${innerWidth - b.right + 14 + exitSpace}px`;
      wallet = temporary.querySelector("b");
      layer.append(temporary);
    }
    const racePrize =
      item.name === "race_result" &&
      document.querySelector("#race .r-result .x-gain img");
    const start = racePrize
      ? center(racePrize)
      : item.origin || { x: b.x + b.width / 2, y: b.y + b.height * 0.5 };
    start.x = Math.min(b.right - 65, Math.max(b.left + 65, start.x));
    start.y = Math.min(b.bottom - 60, Math.max(b.top + 85, start.y));
    const money = document.createElement("div");
    money.className = `d3-money-change ${delta > 0 ? "gain" : "spend"}`;
    money.textContent = `${delta > 0 ? "+" : "−"}${Math.abs(delta).toLocaleString("en-US")}`;
    money.hidden = item.name === "race_result"; // The original result already has its own animated amount.
    money.style.left = `${start.x}px`;
    money.style.top = `${start.y - 28}px`;
    layer.dataset.moneyKind = delta > 0 ? "gain" : "spend";
    layer.append(money);
    if (item.name === "milestone_claimed")
      notice(
        "Reward collected!",
        `+${delta} coins · ${MILESTONES.find((m) => m.id === item.id)?.title || "Ranch milestone"}`,
      );
    const coins = Array.from({ length: delta > 0 ? 7 : 4 }, (_, i) => {
      const el = document.createElement("img");
      el.src = "./img/ui/coin.webp";
      el.alt = "";
      el.className = "d3-flying-coin";
      layer.append(el);
      return { el, delay: i * 65, landed: false };
    });
    const began = performance.now(),
      duration = 1050 + coins.length * 65;
    if (delta < 0) dt.confirm?.();
    const detail = {
      name: item.name,
      delta,
      before: item.before,
      after: item.after,
    };
    history.push(detail);
    if (history.length > 60) history.shift();
    window.dispatchEvent(new CustomEvent("d3:money-feedback", { detail }));
    const frame = (now) => {
      if (ticket !== generation) return;
      const elapsed = now - began;
      const liveWallet = document.getElementById("d3-wallet-number");
      if (visible(liveWallet)) {
        temporary?.remove();
        temporary = null;
        wallet = liveWallet;
      } else wallet = temporary?.querySelector("b") || wallet;
      wallet.textContent = Math.round(
        item.before + delta * Math.min(1, Math.max(0, elapsed - 250) / 850),
      ).toLocaleString("en-US");
      const target = center(wallet);
      coins.forEach((coin, i) => {
        const p = Math.min(1, Math.max(0, (elapsed - coin.delay) / 820));
        const from = delta > 0 ? start : target,
          to = delta > 0 ? target : start;
        const x =
          from.x + (to.x - from.x) * p + Math.sin(p * Math.PI) * (i - 3) * 8;
        const arc =
          delta < 0 ? -35 : Math.min(60, Math.max(0, (from.y - to.y) * 0.45));
        const y = from.y + (to.y - from.y) * p - Math.sin(p * Math.PI) * arc;
        coin.el.style.transform = `translate(${x - 14}px,${y - 14}px) rotate(${p * 140}deg) scale(${1 - p * 0.3})`;
        coin.el.style.opacity = elapsed < coin.delay || p >= 1 ? "0" : "1";
        if (p === 1 && !coin.landed) {
          coin.landed = true;
          if (delta > 0) {
            dt.coin?.(i);
            pulse(wallet);
          }
        }
      });
      if (elapsed < duration) requestAnimationFrame(frame);
      else {
        wallet.textContent = (
          queue.length ? item.after : ctx.st.coins
        ).toLocaleString("en-US");
        money.remove();
        coins.forEach((c) => c.el.remove());
        temporary?.remove();
        delete layer.dataset.moneyKind;
        playing = false;
        if (item.completed.length)
          notice("Task complete!", "Your reward is ready on the ranch.");
        run();
      }
    };
    requestAnimationFrame(frame);
  };
  return {
    history,
    notice,
    clear() {
      generation++;
      queue.length = 0;
      playing = false;
      layer.replaceChildren();
      delete layer.dataset.moneyKind;
    },
    transaction(item) {
      if (item.after !== item.before) {
        queue.push({
          ...item,
          origin:
            point && performance.now() - point.at < 3000 ? { ...point } : null,
        });
        // Race result panel appears after settlement; show the reward on that panel.
        setTimeout(run, item.name === "race_result" ? 1000 : 0);
      } else if (item.completed.length) {
        const names = item.completed
          .map((id) => MILESTONES.find((m) => m.id === id)?.title)
          .filter(Boolean);
        setTimeout(() => notice("Task complete!", names.join(" · ")), 350);
      }
    },
  };
}
