import { P } from "../vendor/three-runtime.js";
import { h0, Uu, kB, zM, MR, wR } from "../ui/screens/training.js";
import { dt } from "../audio/engine.js";
import { RANCH_VIEW, FEED_VIEW } from "./ranch-camera.js";
import { createRanchArrival } from "./ranch-arrival.js";

// Keep the blue hurdle in the scene. Flat drills take the open side of the ring;
// speed and Guts share the original hurdle lane, with their own pace/rewards.
const FLAT_RING = { x: 6.6, z: -4.3, half: 0.8, bend: 0.5 };

// Uses the original ranch, ring path and crops. No separate tutorial world.
export function createJourneyStage(ctx, onArrived = () => {}) {
  const { S, st, session: game } = ctx;
  let zone = null,
    selectedId = null,
    actor,
    restoreRing,
    frameOff,
    frame = () => {};
  const point = new P();
  let trainingEffects;
  let arrival;
  let handoff;
  let previousDrift;
  let originalJumpVisible;
  let hurdle;
  const clearTraining = () => {
    if (!trainingEffects) return;
    trainingEffects.dust.drop();
    trainingEffects.sack?.drop();
    trainingEffects.actor.onStep = trainingEffects.actor.onLand = null;
    trainingEffects = null;
  };
  const project = (x, y, z) => {
    const p = S.screen(point.set(x, y, z));
    return { x: p.x / ctx.k, y: p.y / ctx.k, z: p.z };
  };
  const resetActor = () => {
    if (!actor) return;
    actor.set({ speed: 0, walk: 0, joy: 0, sad: 0, dash: 0 });
    actor.jump?.over(null);
  };
  return {
    get actor() {
      return actor;
    },
    get zone() {
      return zone?.split(":")[0];
    },
    get arriving() {
      return !!arrival;
    },
    get moving() {
      return !!handoff;
    },
    startArrival(options) {
      if (arrival) return;
      arrival = createRanchArrival({
        stage: S,
        actor,
        ...options,
        done: () => {
          arrival = null;
          options.done();
        },
      });
    },
    skipArrival() {
      arrival?.skip();
    },
    cancelArrival() {
      arrival?.dispose();
      arrival = null;
    },
    resetCamera() {
      S.to(
        {
          ...RANCH_VIEW,
          yaw: S.cam.yaw + (((RANCH_VIEW.yaw - S.cam.yaw + 540) % 360) - 180),
        },
        650,
      );
    },
    project,
    mouth() {
      const p = actor.root.position;
      return project(p.x, p.y + (game.selected().foal ? 0.65 : 0.9), p.z);
    },
    set(next, sidePanel = false, tools = false) {
      const a = game.selected();
      const priorId = selectedId;
      S.ownedCoats = new Set(st.herd.map((member) => member.coat));
      const key = `${next}:${sidePanel}:${tools}`;
      if (key !== zone) {
        handoff = null;
        arrival?.dispose();
        arrival = null;
        clearTraining();
        restoreRing?.();
        restoreRing = null;
        if (next === "ring") restoreRing = kB(S.scene, S.R.world);
        const cam = ["ranch", "arrival"].includes(next)
          ? RANCH_VIEW
          : next === "ring"
            ? {
                x: 6.45 + (sidePanel ? 2.1 : 0),
                y: tools ? -0.3 : 0.2,
                z: tools ? -4.1 : -5.35,
                d: tools ? 10 : 8.4,
                pitch: tools ? 35 : 30,
                yaw: 0,
                fov: 32,
                near: 0.3,
              }
            : next === "farm"
              ? {
                  x: 4.0 + (sidePanel ? 1.8 : 0),
                  y: 0.02,
                  z: tools ? 0.6 : -0.96,
                  d: tools ? 11 : 7.8,
                  pitch: 38,
                  yaw: 28,
                  fov: 32,
                  near: 0.3,
                }
              : sidePanel
                ? {
                    x: 0.25,
                    y: 0.58,
                    z: 1.45,
                    d: 5.1,
                    pitch: 12,
                    yaw: 28,
                    fov: 27,
                    near: 0.3,
                  }
                : tools
                  ? { ...FEED_VIEW, y: -0.15, z: 2.35, d: 7.5, pitch: 20 }
                  : FEED_VIEW;
        const destination = {
          ...cam,
          yaw: S.cam.yaw + (((cam.yaw - S.cam.yaw + 540) % 360) - 180),
        };
        zone ? S.to(destination, 850) : S.settle(cam, 1.04, 600);
        zone = key;
        selectedId = null;
      }
      if (selectedId !== a.id) {
        clearTraining();
        const position =
          next === "ring"
            ? [6.45, -5.35]
            : next === "farm"
              ? [1.6, 0.6]
              : [-1.14, 1.66];
        if (priorId && priorId !== a.id && actor && next !== "arrival") {
          handoff = {
            t: 0,
            old: actor,
            from: actor.root.position.clone(),
            member: a,
            position,
            entered: false,
          };
        } else {
          S.clearCast();
          actor = S.put(a.coat, ...position, 0.55, {
            scale: a.foal ? 0.82 : 1.14,
          });
        }
        selectedId = a.id;
        resetActor();
      }
      if (!st.training || next !== "ring") {
        clearTraining();
        resetActor();
      }
    },
    enter(callback) {
      previousDrift = S.drift;
      hurdle = S.scene.getObjectByName("jump");
      originalJumpVisible = hurdle?.visible;
      S.drift = 0;
      zone = selectedId = null;
      frame = callback;
      frameOff = S.onFrame((delta) => {
        arrival?.update(delta);
        if (handoff) {
          const h = handoff;
          h.t += delta;
          if (h.t < 0.8) {
            h.old.root.position.x = h.from.x - (h.t / 0.8) * 3;
            h.old.root.rotation.y = -Math.PI / 2;
            h.old.set({ speed: 1, walk: 0 });
          } else {
            if (!h.entered) {
              S.clearCast();
              actor = S.put(
                h.member.coat,
                h.position[0] - 4,
                h.position[1],
                Math.PI / 2,
                { scale: h.member.foal ? 0.82 : 1.14 },
              );
              h.entered = true;
            }
            const p = Math.min(1, (h.t - 0.8) / 1.2);
            actor.root.position.x = h.position[0] - 4 * (1 - p);
            actor.set({ speed: p < 1 ? 1 : 0, walk: 0 });
            if (p === 1) {
              actor.root.rotation.y = 0.55;
              handoff = null;
              onArrived();
            }
          }
        }
        const training = st.training;
        if (hurdle) hurdle.visible = true;
        if (
          !handoff &&
          zone?.startsWith("ring:") &&
          training?.who === game.selected().id &&
          actor
        ) {
          const drill = Uu(training.item),
            time = Math.max(0, (game.now() - training.start) / 1000);
          if (trainingEffects?.item !== training.item) {
            clearTraining();
            const dust = MR(S.scene, 14),
              sack = drill.sack ? wR(S.scene) : null;
            const motion = drill.id === "speed" ? { ...drill, hops: 4 } : drill;
            trainingEffects = {
              item: training.item,
              actor,
              dust,
              sack,
              motion,
            };
            actor.onStep = () => {
              const p = actor.root.position,
                yaw = actor.root.rotation.y;
              for (let i = 0; i < 3; i++)
                dust.kick(
                  p.x - Math.sin(yaw) * 0.4 + (Math.random() - 0.5) * 0.3,
                  p.z - Math.cos(yaw) * 0.4 + (Math.random() - 0.5) * 0.3,
                  (0.42 + Math.random() * 0.3) * drill.dust,
                  -Math.sin(yaw) * drill.pace * 0.4,
                  -Math.cos(yaw) * drill.pace * 0.4,
                );
              dt.step?.(0.14 * drill.dust);
            };
            actor.onLand = () => {
              actor.onStep();
              actor.onStep();
            };
          }
          const motion = trainingEffects.motion,
            lane = motion.hops ? undefined : FLAT_RING,
            pos = h0(motion, time, lane),
            ahead = h0(motion, time + 0.03, lane);
          actor.root.position.set(...pos);
          actor.root.rotation.y = Math.atan2(
            ahead[0] - pos[0],
            ahead[2] - pos[2],
          );
          actor.set({ speed: drill.gait, walk: 0, joy: 0.4 });
          trainingEffects.dust.step(delta);
          if (trainingEffects.sack) {
            const [x, , z] = h0(motion, time - drill.sack, lane),
              yaw = actor.root.rotation.y;
            trainingEffects.sack.pull(
              x,
              z,
              pos[0] - Math.sin(yaw) * 0.4,
              pos[2] - Math.cos(yaw) * 0.4,
              time,
            );
          }
          if (motion.hops)
            actor.jump?.over(
              zM(motion, time),
              1 / drill.pace,
              drill.pace,
              pos[1],
            );
        }
        frame(delta);
      });
    },
    leave() {
      handoff = null;
      S.drift = previousDrift ?? 1;
      arrival?.dispose();
      arrival = null;
      clearTraining();
      frameOff?.();
      frameOff = null;
      restoreRing?.();
      restoreRing = null;
      if (hurdle) hurdle.visible = originalJumpVisible ?? true;
      hurdle = null;
      resetActor();
      zone = selectedId = null;
    },
  };
}
