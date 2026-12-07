// A single input owner for both the lesson and everyday grooming.
export function bindCareGesture({ target, tool, allowed, complete, progress }) {
  let pointer = null,
    previous,
    distance = 0,
    finished = false,
    suppressClick = false,
    taps = 0,
    tapTimer;
  const brush = document.createElement("img");
  brush.src = `./img/feature/${tool === "brush" ? "care-brush" : "hand"}.webp`;
  brush.className = "d3-held-care-tool";
  brush.draggable = false;
  const reset = () => {
    pointer = null;
    previous = null;
    distance = 0;
    brush.remove();
    target.closest("#feat")?.classList.remove("d3-caring");
    progress(0);
  };
  const finish = () => {
    if (finished || !allowed()) return;
    finished = true;
    clearTimeout(tapTimer);
    brush.remove();
    progress(1);
    complete();
  };
  const down = (e) => {
    if (e.button !== 0 || !allowed() || pointer != null) return;
    e.preventDefault();
    pointer = e.pointerId;
    finished = false;
    suppressClick = false;
    previous = { x: e.clientX, y: e.clientY };
    distance = 0;
    target.setPointerCapture(e.pointerId);
    target.closest("#feat")?.classList.add("d3-caring");
    document.body.append(brush);
    brush.style.left = `${e.clientX}px`;
    brush.style.top = `${e.clientY}px`;
  };
  const move = (e) => {
    if (pointer !== e.pointerId || finished) return;
    const b = target.getBoundingClientRect(),
      inside =
        e.clientX >= b.left &&
        e.clientX <= b.right &&
        e.clientY >= b.top &&
        e.clientY <= b.bottom;
    const delta = Math.hypot(e.clientX - previous.x, e.clientY - previous.y);
    if (delta > 3) suppressClick = true;
    if (inside && allowed()) distance += Math.min(delta, 55);
    previous = { x: e.clientX, y: e.clientY };
    brush.style.left = `${e.clientX}px`;
    brush.style.top = `${e.clientY}px`;
    const value = Math.min(1, distance / Math.max(120, b.width * 1.2));
    progress(value);
    if (value === 1) finish();
  };
  const up = (e) => {
    if (pointer === e.pointerId) reset();
  };
  const click = (e) => {
    if (suppressClick || finished || !allowed()) return;
    if (e.detail === 0) {
      finished = false;
      finish();
      return;
    }
    if (tool === "pet" && ++taps >= 3) {
      taps = 0;
      finished = false;
      finish();
    } else if (tool === "pet") {
      progress(taps / 3);
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => {
        taps = 0;
        progress(0);
      }, 1000);
    }
  };
  const cancel = () => {
    suppressClick = true;
    clearTimeout(tapTimer);
    taps = 0;
    reset();
  };
  const key = (e) => {
    if (e.key === "Escape") cancel();
  };
  const handlers = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: cancel,
    lostpointercapture: up,
    click,
  };
  for (const [name, fn] of Object.entries(handlers))
    target.addEventListener(name, fn);
  window.addEventListener("keydown", key);
  return () => {
    cancel();
    for (const [name, fn] of Object.entries(handlers))
      target.removeEventListener(name, fn);
    window.removeEventListener("keydown", key);
  };
}
