// One feeding action for tap, keyboard and drag. The detailed pantry scrolls
// vertically; the ranch tray scrolls horizontally and accepts upward drags.
export function bindFeedingGesture(
  el,
  {
    root,
    target,
    busy,
    feed,
    onDrag,
    onCancel,
    allowVertical = false,
    panHorizontal = false,
  },
) {
  let pointer = null,
    ghost = null,
    suppressClick = false;
  const reset = () => {
    const id = pointer?.id;
    pointer = null;
    ghost?.remove();
    ghost = null;
    root.classList.remove("d3-feeding-drag");
    if (id != null && el.hasPointerCapture(id)) el.releasePointerCapture(id);
  };
  const down = (e) => {
    if (!e.isPrimary || e.button !== 0 || el.disabled || busy()) return;
    suppressClick = false;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false };
    el.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const dx = e.clientX - pointer.x,
      dy = e.clientY - pointer.y;
    if (!pointer.dragging) {
      if (Math.hypot(dx, dy) < 10) return;
      suppressClick = true;
      if (
        panHorizontal &&
        e.pointerType === "touch" &&
        Math.abs(dx) > Math.abs(dy) * 2
      ) {
        reset();
        return;
      }
      if (
        !allowVertical &&
        e.pointerType === "touch" &&
        Math.abs(dy) > Math.abs(dx)
      ) {
        reset();
        return;
      }
      pointer.dragging = true;
      onDrag?.();
      ghost = el.querySelector("img").cloneNode(true);
      ghost.className = "d3-food-ghost";
      ghost.setAttribute("aria-hidden", "true");
      document.body.append(ghost);
      root.classList.add("d3-feeding-drag");
    }
    ghost.style.left = `${e.clientX}px`;
    ghost.style.top = `${e.clientY}px`;
  };
  const up = (e) => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const dragged = pointer.dragging,
      r = target.getBoundingClientRect(),
      hit =
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom;
    reset();
    if (dragged && hit && !busy()) feed();
    else if (dragged) onCancel?.();
  };
  const cancel = () => {
    if (!pointer) return;
    suppressClick = true;
    reset();
    onCancel?.();
  };
  const click = (e) => {
    // A successful drop and its synthetic click must never feed twice.
    if (suppressClick && e.detail !== 0) {
      e.preventDefault();
      return;
    }
    suppressClick = false;
    if (!el.disabled && !busy()) feed();
  };
  const escape = (e) => {
    if (e.key === "Escape") cancel();
  };
  const handlers = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: cancel,
    lostpointercapture: cancel,
    click,
  };
  for (const [name, handler] of Object.entries(handlers))
    el.addEventListener(name, handler);
  document.addEventListener("keydown", escape);
  return () => {
    reset();
    for (const [name, handler] of Object.entries(handlers))
      el.removeEventListener(name, handler);
    document.removeEventListener("keydown", escape);
  };
}
