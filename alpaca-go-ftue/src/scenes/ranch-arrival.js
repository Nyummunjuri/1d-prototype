import { RANCH_VIEW, FEED_VIEW } from "./ranch-camera.js";
const smooth = (t) => t * t * (3 - 2 * t);
const path = [
  [-17, 9],
  [-10, 5.5],
  [-6, 3.1],
  [-1.14, 1.66],
];
const duration = 9.2;

// Presentation checkpoints only. No food, quota or progression is spent here.
export function createRanchArrival({
  stage,
  actor,
  elapsed = 0,
  checkpoint,
  done,
  phase,
}) {
  let time = Math.max(
      0,
      Math.min(duration, Number.isFinite(elapsed) ? elapsed : 0),
    ),
    previous = "",
    closed = false;
  const render = () => {
    const next =
      time < 1.3
        ? "wide"
        : time < 5.8
          ? "running"
          : time < 6.6
            ? "waiting"
            : "focusing";
    if (next !== previous) {
      previous = next;
      checkpoint(time);
      phase(next);
    }
    const progress = Math.max(0, Math.min(1, (time - 1.3) / 4.5)),
      scaled = progress * (path.length - 1),
      i = Math.min(path.length - 2, Math.floor(scaled)),
      blend = scaled - i;
    const a = path[i],
      b = path[i + 1];
    actor.root.position.set(
      a[0] + (b[0] - a[0]) * blend,
      0,
      a[1] + (b[1] - a[1]) * blend,
    );
    actor.root.rotation.y =
      progress < 1 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : 0.55;
    actor.set({
      speed: next === "running" ? 1.4 : 0,
      walk: 0,
      joy: next === "waiting" ? 0.45 : 0,
    });
    const p = smooth(Math.max(0, Math.min(1, (time - 6.6) / 2.6))),
      cam = {};
    for (const key of Object.keys(RANCH_VIEW))
      cam[key] = RANCH_VIEW[key] + (FEED_VIEW[key] - RANCH_VIEW[key]) * p;
    stage.tw = null;
    Object.assign(stage.cam, cam);
    stage.apply();
  };
  const finish = () => {
    if (closed) return;
    closed = true;
    actor.root.position.set(-1.14, 0, 1.66);
    actor.root.rotation.y = 0.55;
    actor.set({ speed: 0, walk: 0, joy: 0.25 });
    stage.cut(FEED_VIEW);
    checkpoint(duration);
    done();
  };
  render();
  return {
    update(delta) {
      if (closed) return;
      time = Math.min(duration, time + delta);
      render();
      if (time >= duration) finish();
    },
    skip: finish,
    dispose() {
      if (!closed) checkpoint(time);
      closed = true;
      actor.set({ speed: 0, walk: 0 });
    },
  };
}
