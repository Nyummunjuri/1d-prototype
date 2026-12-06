export const RANCH_VIEW = {
  x: 2,
  y: 0.3,
  z: -2,
  d: 26,
  pitch: 42,
  yaw: 15,
  fov: 38,
  near: 0.3,
};
export const FEED_VIEW = {
  x: -0.45,
  y: 0.68,
  z: 1.55,
  d: 6.7,
  pitch: 16,
  yaw: 18,
  fov: 32,
  near: 0.3,
};
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

// Input belongs to the empty scene surface, never to food, tools or panels.
export function bindRanchCamera(surface, stage, enabled) {
  const pointers = new Map();
  let pair = null;
  const readPair = () => {
    const [a, b] = [...pointers.values()];
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    };
  };
  const apply = (values) => {
    // Free exploration must not repeatedly shoo the herd on every pointer move.
    stage.tw = null;
    Object.assign(stage.cam, {
      ...stage.cam,
      ...values,
      x: clamp(values.x ?? stage.cam.x, -6, 10),
      z: clamp(values.z ?? stage.cam.z, -7, 5),
      d: clamp(values.d ?? stage.cam.d, 9, 30),
      pitch: clamp(values.pitch ?? stage.cam.pitch, 24, 65),
      yaw: (((values.yaw ?? stage.cam.yaw) % 360) + 360) % 360,
    });
    stage.apply();
  };
  const pan = (dx, dy, zoom = 1) => {
    const c = stage.cam,
      angle = (c.yaw * Math.PI) / 180,
      scale =
        (2 * c.d * Math.tan((c.fov * Math.PI) / 360)) /
        surface.getBoundingClientRect().height,
      forward =
        (dy * scale) / Math.max(0.4, Math.sin((c.pitch * Math.PI) / 180));
    apply({
      x: c.x - dx * scale * Math.cos(angle) + forward * Math.sin(angle),
      z: c.z + dx * scale * Math.sin(angle) + forward * Math.cos(angle),
      d: c.d * zoom,
    });
  };
  const down = (e) => {
    if (!enabled() || e.button !== 0) return;
    e.preventDefault();
    surface.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) pair = readPair();
  };
  const move = (e) => {
    const old = pointers.get(e.pointerId);
    if (!old || !enabled()) return;
    const dx = e.clientX - old.x,
      dy = e.clientY - old.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      if (e.shiftKey) pan(dx, dy);
      else
        apply({
          yaw: stage.cam.yaw - dx * 0.22,
          pitch: stage.cam.pitch + dy * 0.15,
        });
    } else if (pointers.size === 2) {
      const next = readPair();
      if (pair) pan(next.x - pair.x, next.y - pair.y, pair.d / next.d);
      pair = next;
    }
  };
  const up = (e) => {
    pointers.delete(e.pointerId);
    pair = null;
  };
  const wheel = (e) => {
    if (enabled()) {
      e.preventDefault();
      apply({ d: stage.cam.d * Math.exp(e.deltaY * 0.001) });
    }
  };
  const key = (e) => {
    if (!enabled()) return;
    const changes = {
      ArrowLeft: { yaw: stage.cam.yaw - 5 },
      ArrowRight: { yaw: stage.cam.yaw + 5 },
      ArrowUp: { pitch: stage.cam.pitch + 4 },
      ArrowDown: { pitch: stage.cam.pitch - 4 },
      "+": { d: stage.cam.d - 2 },
      "-": { d: stage.cam.d + 2 },
    };
    if (changes[e.key]) {
      e.preventDefault();
      apply(changes[e.key]);
    }
  };
  const handlers = {
    pointerdown: down,
    pointermove: move,
    pointerup: up,
    pointercancel: up,
    lostpointercapture: up,
    keydown: key,
  };
  for (const [name, fn] of Object.entries(handlers))
    surface.addEventListener(name, fn);
  surface.addEventListener("wheel", wheel, { passive: false });
  return () => {
    for (const [name, fn] of Object.entries(handlers))
      surface.removeEventListener(name, fn);
    surface.removeEventListener("wheel", wheel);
    pointers.clear();
  };
}
