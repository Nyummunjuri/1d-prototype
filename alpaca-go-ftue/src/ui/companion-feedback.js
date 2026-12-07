import { P } from "../vendor/three-runtime.js";
import { fx, px } from "../scenes/carrots.js";
import { vx, yM } from "../scenes/feed-effects.js";
import { gx } from "../scenes/crop-effects.js";
import { LA, PA, IA, Fe, OO, ea, n0, i0, RA } from "./screens/feeding.js";
import { Xe } from "./components.js";
import { dt } from "../audio/engine.js";
import { bindArtImage } from "./art-assets.js";

// Presentation only: D3 still commits/saves each action once, before animation.
// Reuses the original carrot meshes, chewing curve, care props and sounds.
export function createCompanionFeedback(ctx, stage, onDone) {
  const { root, S, st } = ctx;
  let actor, trough, bite, jaw, particles, layer, prop;
  let busy = false,
    elapsed = 0,
    end = 0,
    queue = [],
    action = "",
    crop = 0;
  const point = new P();
  const at = (time, fn) => queue.push({ time, fn });
  const head = (height = 0.36) => {
    actor.rig.b.head.bone.getWorldPosition(point);
    point.y += height;
    point.x += 0.1;
    const p = S.screen(point);
    return { x: p.x / ctx.k, y: p.y / ctx.k };
  };
  const heart = (index = 0, total = 1) => {
    const p = head(0.5);
    Xe(
      layer,
      '<img src="./img/feature/heart.webp">',
      p.x + (index - (total - 1) / 2) * 50,
      p.y,
      "fx-heart",
    );
    dt.heartUp(index);
  };
  const gain = (text, cls = "") => {
    const p = head(0.7);
    Xe(layer, text, p.x, p.y - 25, `fx-gain ${cls}`);
  };
  const resetPose = () => {
    if (!actor) return;
    actor.set({ joy: 0, sad: 0 });
    actor.earLift = 0;
    actor.rig.b.head.bone.scale.setScalar(1);
    jaw?.set(0, 0);
    bite?.done(true);
  };
  const dropFood = () => {
    resetPose();
    trough?.drop();
    bite?.drop();
    jaw?.drop();
    particles?.drop();
    trough = bite = jaw = particles = null;
  };
  const finish = () => {
    busy = false;
    queue = [];
    prop = null;
    layer?.remove();
    layer = null;
    delete root.dataset.interaction;
    root.removeAttribute("aria-busy");
    dt.rub(-1);
    resetPose();
  };
  const begin = (name, change) => {
    if (busy) return false;
    busy = true;
    action = name;
    elapsed = 0;
    queue = [];
    root.dataset.interaction = name;
    root.setAttribute("aria-busy", "true");
    if (change() === false) {
      finish();
      dt.no();
      return false;
    }
    layer = document.createElement("div");
    layer.className = "d3-companion-feedback";
    root.append(layer);
    return true;
  };
  return {
    get busy() {
      return busy;
    },
    configure(food, index = 0) {
      if (busy) return;
      if (actor !== stage.actor || !food) dropFood();
      actor = stage.actor;
      if (!food) {
        if (stage.zone === "feed") actor.root.rotation.y = 0.55;
        return;
      }
      actor.root.rotation.y = n0.yaw;
      crop = index;
      if (!trough) {
        trough = new fx(S.scene, ea);
        bite = new px(actor);
        jaw = new vx(actor);
        particles = new gx(S.scene, { y: ea.y, over: () => false });
      }
      trough.show(index, st.carrots[index], "now");
    },
    feed(index, change) {
      if (busy) return false;
      this.configure(true, index);
      const before = { ...ctx.session.selected() };
      const sp = st.career.sp;
      if (!begin("feed", change)) return false;
      const after = ctx.session.selected();
      const energy = Math.round(
        ((after.energy || 0) - (before.energy || 0)) * 100,
      );
      const mood = (after.mood || 0) - (before.mood || 0);
      const skill = st.career.sp - sp;
      const carrot = trough.peek();
      end = Fe.calm + 0.35;
      at(Fe.look - 0.02, () => i0.dive());
      at(Fe.dip - 0.1, () => trough.pull(carrot, () => bite.lips(point), 0.1));
      at(Fe.dip, () => {
        trough.take(carrot);
        bite.bite(index);
        const water = new P(ea.x, ea.y + 0.02, ea.z);
        particles.burst(water, {
          n: 16,
          shape: "drop",
          cols: RA,
          gloss: 1,
          size: [0.011, 0.022],
          speed: [1, 1.8],
          spread: 0.6,
          grav: 7,
        });
        particles.ring(water, 0.24, 0.7);
        i0.splash();
      });
      Fe.chomps.forEach((time, i) =>
        at(time + 0.05, () => {
          bite.set(OO[i]);
          bite.kick();
          const p = bite.lips(new P());
          particles.burst(p, {
            n: 9,
            cols: [0xff9c25, 0xffc855],
            size: [0.013, 0.024],
            speed: [0.65, 1.25],
            dir: [0, 1.3, 0],
            spread: 0.75,
            grav: 5.5,
            spin: 14,
          });
          const screen = S.screen(p);
          Xe(
            layer,
            "<i></i><i></i><i></i>",
            screen.x / ctx.k + 56,
            screen.y / ctx.k - 44,
            "tg-munch",
          );
          i0.chomp(i);
        }),
      );
      at(Fe.gulp, () => {
        bite.done();
        i0.gulp();
      });
      at(Fe.joy, () => {
        i0.joy();
        actor.jump.hop(0.62);
        heart();
        gain(
          [
            energy > 0 && `+${energy} Energy`,
            mood > 0 && `+${mood} Mood`,
            skill > 0 && `+${skill} Skill Pts`,
          ]
            .filter(Boolean)
            .join(" · "),
        );
      });
      at(Fe.free, () => trough.show(crop, st.carrots[crop], "float"));
      return true;
    },
    care(option, change) {
      if (busy) return false;
      this.configure(false);
      if (!begin(option.id, change)) return false;
      end = 2.1;
      prop = document.createElement("img");
      prop.className = `cr-prop cr-${option.id}`;
      if (!bindArtImage(prop, option.icon))
        prop.src = `./img/feature/${option.icon}.webp`;
      prop.alt = "";
      prop.draggable = false;
      layer.append(prop);
      actor.set({ joy: 1, sad: 0 });
      dt.click();
      if (option.id === "brush") {
        dt.rub(0.6);
        at(0.9, () => dt.rub(-1));
      }
      if (option.id === "treat") {
        at(0.42, () => dt.crunch(0));
        at(0.64, () => dt.crunch(1));
      }
      for (let i = 0; i < option.hearts; i++)
        at(0.38 + i * 0.17, () => heart(i, option.hearts));
      at(0.38 + option.hearts * 0.17, () =>
        gain(`+${option.hearts} Bond`, "pink"),
      );
      return true;
    },
    update(delta) {
      if (!actor) return;
      if (busy) elapsed += delta;
      if (trough) {
        const pose = LA(busy && action === "feed" ? elapsed : Fe.calm);
        const rig = actor.rig;
        for (const name of IA)
          rig.rot(name, ...PA[name].map((v, i) => v + pose[name][i]));
        const scale = 1 - pose.sq,
          wide = 1 / Math.sqrt(scale),
          bone = rig.b.head;
        bone.bone.scale.set(wide, wide, wide);
        bone.bone.scale[bone.up] = scale;
        for (const eye of ["eyeL", "eyeR"])
          if (rig.b[eye]) rig.scaleUp(eye, pose.eyes);
        jaw.set(pose.jaw, pose.wide);
        bite.sink(yM(pose.jaw) - yM(0.45));
        actor.earLift = pose.ear;
        if (pose.tail)
          rig.rot(
            "tail",
            -0.7 * pose.tail,
            Math.sin(elapsed * 15) * 0.55 * pose.tail,
            0,
          );
        bite.update(delta);
        trough.update(delta);
        particles.update(delta);
      }
      if (prop) {
        const p = head();
        prop.style.left = `${p.x}px`;
        prop.style.top = `${p.y}px`;
      }
      if (queue.length) {
        const due = queue.filter((item) => item.time <= elapsed);
        queue = queue.filter((item) => item.time > elapsed);
        for (const item of due) item.fn();
      }
      if (busy && elapsed >= end) {
        finish();
        onDone();
      }
    },
    dispose() {
      finish();
      dropFood();
      actor = null;
    },
  };
}
