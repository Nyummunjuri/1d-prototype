// A visual instruction follows its real target, including after camera/viewport changes.
export const WHITE_GLOVE = `<svg viewBox="0 0 100 120" aria-hidden="true">
  <path d="M30 104c-2-17-16-24-20-37-2-6 1-10 6-10 6 0 9 8 15 11V18c0-13 17-13 17 0v34c2-10 17-10 18 1 5-8 17-5 18 5 12-3 17 7 14 18-2 13-9 21-13 29Z" fill="#fff" stroke="#6f7584" stroke-width="4" stroke-linejoin="round"/>
  <path d="M37 66v13m16-20v17m15-14v14m14-10v10" fill="none" stroke="#d5dbe4" stroke-width="4" stroke-linecap="round"/>
  <path d="M34 96c16 5 34 5 49-1l-3 12H37Z" fill="#e6ebf3"/>
  <rect x="28" y="99" width="60" height="17" rx="7" fill="white" stroke="#6f7584" stroke-width="4"/>
</svg>`;

export function createTutorialGuide(host) {
  let layer,
    hand,
    caption,
    route,
    target,
    destination,
    mode = "tap",
    previous = "",
    lastUpdate = 0;
  const clear = () => {
    layer?.remove();
    layer = hand = caption = route = target = destination = null;
    previous = "";
    lastUpdate = 0;
  };
  const update = (force = false) => {
    if (!layer || !target?.isConnected) return;
    const now = performance.now();
    if (!force && now - lastUpdate < 100) return;
    lastUpdate = now;
    const box = host.getBoundingClientRect();
    const scale = box.width / host.clientWidth || 1;
    const center = (element) => {
      const b = element.getBoundingClientRect();
      return {
        x: (b.left + b.width / 2 - box.left) / scale,
        y: (b.top + b.height / 2 - box.top) / scale,
      };
    };
    const start = center(target),
      end = destination?.isConnected ? center(destination) : start;
    // Keep contextual text above the actual tray height, including five-drill
    // and narrow-phone layouts, rather than assuming one fixed panel size.
    const tray = host.querySelector(":scope > .d3-tool-tray");
    if (caption && tray) {
      const top = (tray.getBoundingClientRect().top - box.top) / scale;
      const bottom = `${host.clientHeight - top + 18}px`;
      if (caption.style.bottom !== bottom) caption.style.bottom = bottom;
    }
    const size =
      host.id === "ui"
        ? Math.max(48, Math.min(100, host.clientHeight * 0.13))
        : 110;
    const hidden = !target.getClientRects().length;
    const handHidden = !!target.disabled || mode === "wait";
    const side =
      mode === "tap" && target.matches(".d3-world-action,.d3-world-marker");
    const flip =
      mode === "tap" && (side || start.y + size * 1.1 > host.clientHeight);
    const signature =
      [start.x, start.y, end.x, end.y, size]
        .map((n) => n.toFixed(2))
        .join(",") + `:${hidden}:${handHidden}:${flip}:${side}`;
    if (signature === previous) return;
    previous = signature;
    hand.style.width = `${size}px`;
    hand.style.height = `${size * 1.2}px`;
    const edge = (target.getBoundingClientRect().left - box.left) / scale;
    hand.style.left = `${flip ? edge + 24 - size * 1.05 : start.x - size * 0.38}px`;
    hand.style.top = `${start.y - size * (flip ? 0.6 : 0.1)}px`;
    hand.style.rotate = flip ? "90deg" : "0deg";
    hand.style.transformOrigin = flip ? "50% 50%" : "38% 10%";
    hand.style.setProperty("--guide-dx", `${end.x - start.x}px`);
    hand.style.setProperty("--guide-dy", `${end.y - start.y}px`);
    if (route)
      route.setAttribute("d", `M${start.x} ${start.y} L${end.x} ${end.y}`);
    layer.hidden = hidden;
    hand.hidden = handHidden;
  };
  return {
    clear,
    update,
    show(element, { text = "", to = null, gesture = "tap" } = {}) {
      clear();
      target = element;
      destination = to;
      mode = gesture;
      layer = document.createElement("div");
      layer.className = "d3-guide";
      layer.setAttribute("aria-hidden", "true");
      if (to) {
        const svg = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "svg",
        );
        svg.classList.add("d3-guide-path");
        route = document.createElementNS(svg.namespaceURI, "path");
        svg.append(route);
        layer.append(svg);
      }
      hand = document.createElement("div");
      hand.className = `d3-glove ${mode}`;
      hand.innerHTML = WHITE_GLOVE;
      layer.append(hand);
      if (text) {
        caption = document.createElement("div");
        caption.className = "d3-guide-copy";
        caption.textContent = text;
        layer.append(caption);
      }
      host.append(layer);
      update(true);
    },
  };
}
