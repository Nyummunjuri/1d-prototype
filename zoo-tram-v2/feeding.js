// Prototype timing: delivery is quick; eating is a visible, non-blocking animal performance.
import { BALANCE as B } from "./balance.js";
export const DELIVERY_SECONDS = B.deliverySeconds;
export const FEEDING = [
  { style: "tear", eat: 0.95, wash: 0, point: [0, 0.32, 0.8], voice: "roar" },
  { style: "graze", eat: 1.0, wash: 0, point: [0, 0.26, 0.8], voice: "zebra" },
  {
    style: "pluck",
    eat: 1.15,
    wash: 0,
    point: [0.1, 2.02, 0.88],
    voice: "giraffe",
  },
  {
    style: "nibble",
    eat: 1.2,
    wash: 0,
    point: [0, 0.18, 0.94],
    voice: "capybara",
  },
  {
    style: "quick-bites",
    eat: 0.9,
    wash: 0,
    point: [0, 0.12, 0.92],
    voice: "hyrax",
  },
  {
    style: "wash-and-hold",
    eat: 3.3,
    wash: 1.1,
    point: [0, 0.16, 0.95],
    voice: "raccoon",
  },
];
FEEDING.forEach((f, i) => Object.assign(f, B.feedingTimes[i]));
export const mealApproach = (index) => B.feedingTimes[index].approach;
export const eatEnd = (index) =>
  DELIVERY_SECONDS + mealApproach(index) + FEEDING[index].eat;
// Extra beat before a "show" performance: the lion leaps onto its rock, then roars.
export const SHOW_LEAD = [0.34, 0, 0, 0, 0, 0];
export const showLead = (index, mood) =>
  mood === "show" ? SHOW_LEAD[index] : 0;
export function feedingPhase(order, index) {
  if (!order.feed || order.reactionLeft <= 0)
    return { stage: "idle", age: 0, progress: 0 };
  const age = order.reactionDuration - order.reactionLeft,
    config = FEEDING[index];
  const progress = Math.max(
    0,
    Math.min(1, (age - DELIVERY_SECONDS - mealApproach(index)) / config.eat),
  );
  return {
    age,
    progress,
    stage:
      age < DELIVERY_SECONDS
        ? "delivery"
        : age < DELIVERY_SECONDS + mealApproach(index)
          ? index === 5
            ? "carrying"
            : "approaching"
          : age < eatEnd(index)
            ? age < DELIVERY_SECONDS + mealApproach(index) + config.wash
              ? "washing"
              : "eating"
            : "reaction",
  };
}

// Called after the idle pose has been reset. All movement uses the model's pause-aware clock.
export function animateMeal(animal, index, order, phase) {
  const head = animal.userData.head,
    legs = animal.userData.legs || [],
    front = legs.filter((l) => l.position.z > 0);
  const config = FEEDING[index],
    u = Math.max(0, phase.age - DELIVERY_SECONDS - mealApproach(index)),
    p = phase.progress;
  const eating = phase.stage === "eating" || phase.stage === "washing";
  if (animal.userData.washRipple) {
    const washing = phase.stage === "washing",
      ripple = animal.userData.washRipple;
    ripple.visible = washing;
    ripple.scale.setScalar(0.8 + ((u * 2.6) % 1) * 1.25);
    animal.userData.washDrops.forEach((drop, k) => {
      const t = (u * 2.4 + k * 0.23) % 1;
      drop.visible = washing;
      drop.position.set(
        (k % 2 ? 1 : -1) * (0.24 + t * 0.32),
        0.08 + Math.sin(t * Math.PI) * 0.32,
        (k < 2 ? -0.12 : 0.18) + t * 0.1,
      );
      drop.scale.y = 0.06 * (1 - t * 0.4);
    });
  }
  const jaw = animal.userData.eatingMouth;
  if (jaw) {
    jaw.visible = eating;
    jaw.scale.y = 0.35 + Math.abs(Math.sin(u * (index === 4 ? 30 : 18))) * 0.65;
  }
  const food = animal.userData.mealFood;
  if (food) {
    food.position.set(0, 0, 0);
    food.rotation.set(0, 0, 0);
    const consumed =
      index === 5
        ? Math.max(0, (u - config.wash) / (config.eat - config.wash))
        : p;
    const size = 1 - Math.floor(consumed * 3) * 0.2;
    food.scale.setScalar(Math.max(0.3, size));
    food.visible = eating;
    if (index === 5) {
      const eaten = Math.min(3, Math.floor(consumed * 3));
      food.traverse((o) => {
        if (o.userData.chunks)
          o.userData.chunks.forEach((chunk, k) => {
            chunk.visible = k >= eaten;
          });
      });
      food.scale.setScalar(1);
    }
  }
  if (!eating) return;
  if (animal.userData.blob)
    return blobMeal(animal, index, phase, u, config, food);
  const settle = Math.min(1, u / 0.16),
    chew = Math.sin(u * 18),
    nibble = Math.abs(chew);
  head.scale.set(1 + nibble * 0.018, 1 - nibble * 0.022, 1);
  for (const eye of head.userData.eyes || [])
    eye.scale.y = 0.45 + nibble * 0.18;
  if (index === 0) {
    head.position.y -= settle * (0.42 + nibble * 0.07);
    head.position.z += settle * 0.12;
    head.rotation.set(
      0.64 * settle,
      Math.sin(u * 9) * 0.1,
      Math.sin(u * 11) * 0.04,
    );
    front.forEach((l, k) => {
      l.rotation.x = -0.38;
      l.rotation.z = (k ? 1 : -1) * 0.1;
    });
    if (food) {
      food.rotation.y = Math.sin(u * 10) * 0.12;
      food.position.x = Math.sin(u * 9) * 0.045;
    }
  } else if (index === 1) {
    head.position.y -= settle * 0.73;
    head.position.z += settle * 0.18;
    head.rotation.set(0.72 + nibble * 0.07, Math.sin(u * 7) * 0.09, 0);
    animal.rotation.x = 0.045;
    front.forEach((l) => (l.rotation.x = -0.12));
  } else if (index === 2) {
    head.position.z += settle * (0.23 + nibble * 0.05);
    head.position.y -= settle * 0.09;
    head.rotation.set(
      0.18 + nibble * 0.05,
      Math.sin(u * 9) * 0.07,
      Math.sin(u * 5) * 0.05,
    );
    if (food) {
      food.rotation.z = Math.sin(u * 12) * 0.12;
      food.position.z = -nibble * 0.07;
    }
  } else if (index === 3) {
    head.position.y -= 0.15 * settle;
    head.rotation.set(0.26 + nibble * 0.05, 0, Math.sin(u * 6) * 0.04);
    animal.scale.y *= 0.94;
    animal.scale.x *= 1.03;
    front.forEach((l, k) => {
      l.rotation.x = -0.58;
      l.rotation.z = (k ? 1 : -1) * 0.18;
    });
    if (food) food.position.y = settle * 0.14;
  } else if (index === 4) {
    head.position.y -= 0.15 * settle;
    head.position.z += nibble * 0.035;
    head.rotation.set(
      0.3 + Math.sin(u * 30) * 0.05,
      Math.sin(u * 13) * 0.045,
      0,
    );
    front.forEach((l) => (l.rotation.x = -0.48));
    if (food) food.rotation.y = Math.sin(u * 16) * 0.08;
  } else {
    const washing = phase.stage === "washing",
      lift = washing ? 0 : Math.min(1, (u - config.wash) / 0.22);
    head.rotation.set(
      washing ? 0.38 : 0.12 + nibble * 0.05,
      Math.sin(u * 8) * 0.05,
      0,
    );
    head.position.y -= washing ? 0.12 : 0.05;
    animal.rotation.x = -lift * 0.16;
    front.forEach((l, k) => {
      l.rotation.x = -(washing ? 0.75 + Math.sin(u * 12) * 0.2 : 1.2);
      l.rotation.z = (k ? 1 : -1) * 0.27;
      l.position.x = (k ? 1 : -1) * 0.23;
    });
    if (food) {
      food.position.y = washing
        ? Math.abs(Math.sin(u * 10)) * 0.09
        : 0.37 * lift;
      food.position.z = washing ? -0.03 : -0.16 * lift;
      food.rotation.y = washing
        ? Math.sin(u * 12) * 0.3
        : Math.sin(u * 8) * 0.08;
      food.rotation.z = washing ? Math.sin(u * 10) * 0.12 : 0.08;
    }
  }
}

export function animateCelebration(animal, index, mood, t) {
  if (animal.userData.blob) return blobCelebration(animal, index, mood, t);
  const head = animal.userData.head,
    legs = animal.userData.legs || [],
    front = legs.filter((l) => l.position.z > 0);
  if (mood === "angry") {
    head.rotation.y = Math.sin(t * 19) * 0.18;
    animal.rotation.z = Math.sin(t * 12) * 0.05;
    return;
  }
  if (mood === "bored") {
    head.rotation.set(0.16, 0.35, 0);
    return;
  }
  const energy = mood === "show" ? 1 : 0.45,
    beat = Math.max(0, Math.sin(Math.min(t / 0.95, 1) * Math.PI));
  if (index === 0) {
    animal.rotation.x = -0.1 * energy;
    head.rotation.x = -0.28 * energy;
    head.scale.setScalar(1 + beat * 0.06 * energy);
    animal.scale.y *= 1 + beat * 0.08 * energy;
    front.forEach((l) => (l.rotation.x = -0.12 * energy));
  } else if (index === 1) {
    animal.position.y += Math.abs(Math.sin(t * 8)) * 0.23 * energy;
    animal.rotation.x = -0.22 * beat * energy;
    front.forEach((l, k) => {
      l.rotation.x = (-0.9 + Math.sin(t * 11 + k) * 0.22) * beat * energy;
    });
    head.rotation.x = -0.18 * energy;
  } else if (index === 2) {
    animal.rotation.z = Math.sin(t * 7) * 0.1 * energy;
    head.rotation.z = -Math.sin(t * 7) * 0.2 * energy;
    head.position.y += beat * 0.15 * energy;
    head.rotation.x = -0.16 * energy;
    front.forEach((l, k) => {
      l.rotation.x = Math.sin(t * 9 + k * Math.PI) * 0.2 * energy;
    });
  } else if (index === 3) {
    animal.rotation.z = Math.sin(t * 7) * 0.07 * energy;
    animal.scale.y *= 1 - beat * 0.1 * energy;
    head.rotation.set(-0.12 * energy, Math.sin(t * 5) * 0.11 * energy, 0);
    for (const eye of head.userData.eyes || []) eye.scale.y = 0.12;
  } else if (index === 4) {
    animal.position.y += Math.abs(Math.sin(t * 10)) * 0.21 * energy;
    head.rotation.z = Math.sin(t * 8) * 0.15 * energy;
    front.forEach((l) => (l.rotation.x = -0.4 * beat * energy));
  } else {
    animal.rotation.x = -0.23 * beat * energy;
    head.rotation.x = -0.12 * energy;
    front.forEach((l, k) => {
      l.rotation.x = -1.55 * beat * energy;
      l.rotation.z =
        (k ? 1 : -1) * (0.4 + Math.sin(t * 13 + k) * 0.22) * energy;
    });
    if (animal.userData.tail)
      animal.userData.tail.rotation.y = Math.sin(t * 13) * 0.38 * energy;
  }
}

// ---- "Mochi blob" body language: no hands, so the whole soft body acts. ----
// index: 0 lion, 1 zebra, 2 giraffe, 3 capybara, 4 hyrax, 5 raccoon
// Turn quickly to face the visitors (heading 0 in the habitat), plus an extra spin.
function faceCrowd(animal, spin) {
  const prev = animal.userData.spinPrev || 0;
  let base = animal.rotation.y - prev;
  const wrap = ((((0 - base) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  base += wrap * 0.35;
  animal.rotation.y = base + spin;
  animal.userData.spinPrev = spin;
}
const frontFeet = (animal) =>
  (animal.userData.legs || []).filter((l) => l.position.z > 0);
const backFeet = (animal) =>
  (animal.userData.legs || []).filter((l) => l.position.z <= 0);
function setEyes(head, v) {
  for (const eye of head.userData.eyes || []) eye.scale.y = v;
}
// a > 0 squashes (wider, lower); a < 0 stretches.
function squash(head, a) {
  head.scale.set(1 + a * 0.8, 1 - a, 1 + a * 0.8);
}

function blobMeal(animal, index, phase, u, config, food) {
  const head = animal.userData.head,
    front = frontFeet(animal),
    { mane, hat } = animal.userData;
  if (index === 5) {
    if (phase.stage === "washing") {
      // Dunk the face toward the water and scrub side to side.
      const scrub = Math.sin(u * 15),
        dip = Math.min(1, u / 0.18);
      head.rotation.set(0.42 * dip, 0, scrub * 0.12 * dip);
      head.scale.set(1.04 + Math.abs(scrub) * 0.03, 0.93, 1.04);
      front.forEach(
        (l, k) =>
          (l.rotation.x = -0.55 + Math.sin(u * 15 + k * Math.PI) * 0.25),
      );
      setEyes(head, 0.35);
      if (food) {
        food.position.y = Math.abs(Math.sin(u * 10)) * 0.06;
        food.rotation.y = scrub * 0.3;
      }
      return;
    }
    // Little feet hug the snack up to the mouth, body squashes with every chew.
    const chew = Math.abs(Math.sin(u * 16)),
      lift = Math.min(1, Math.max(0, u - config.wash) / 0.25);
    head.rotation.set(-0.06 * lift + chew * 0.04, Math.sin(u * 5) * 0.06, 0);
    head.scale.set(1 + chew * 0.07, 1 - chew * 0.09, 1 + chew * 0.07);
    front.forEach((l, k) => {
      l.rotation.x = -0.9 * lift;
      l.rotation.z = (k ? 1 : -1) * 0.2 * lift;
    });
    setEyes(head, 0.25 + chew * 0.1);
    if (food) {
      food.position.set(0, 0.22 * lift + chew * 0.02, -0.24 * lift);
      food.rotation.set(0, Math.sin(u * 8) * 0.08, 0.08);
    }
    return;
  }
  if (index === 0) {
    // Lion: big hungry chomps, mane shivers.
    const chomp = Math.abs(Math.sin(u * 11));
    head.rotation.set(0.3 + chomp * 0.06, Math.sin(u * 6) * 0.05, 0);
    squash(head, chomp * 0.12);
    if (mane) mane.rotation.z = Math.sin(u * 22) * 0.05;
    setEyes(head, 0.4);
    if (food) food.rotation.z = Math.sin(u * 20) * 0.15;
  } else if (index === 1) {
    // Zebra: dip to the hay and grind side to side.
    const chew = Math.abs(Math.sin(u * 14));
    head.rotation.set(0.5, 0, Math.sin(u * 9) * 0.06);
    squash(head, 0.05 + chew * 0.05);
    setEyes(head, 0.5);
    if (food) food.position.x = Math.sin(u * 9) * 0.04;
  } else if (index === 2) {
    // Giraffe: stretch tall to the leaves on the pole.
    const reach = Math.min(1, u / 0.2),
      chew = Math.abs(Math.sin(u * 12));
    head.rotation.set(0.42 * reach, 0.2 * reach + Math.sin(u * 5) * 0.04, 0);
    head.scale.set(
      1 - 0.06 * reach,
      1 + 0.1 * reach - chew * 0.03,
      1 - 0.06 * reach,
    );
    setEyes(head, 0.5);
    if (food) food.rotation.z = Math.sin(u * 12) * 0.12;
  } else if (index === 3) {
    // Capybara: slow, blissful chewing with eyes shut.
    const chew = Math.abs(Math.sin(u * 6));
    head.rotation.set(0.18, 0, Math.sin(u * 3) * 0.03);
    squash(head, chew * 0.06);
    setEyes(head, 0.15);
    if (hat) hat.rotation.z = Math.sin(u * 6) * 0.08;
  } else {
    // Hyrax: rapid little nibbles.
    const nib = Math.abs(Math.sin(u * 30));
    head.rotation.set(0.25 + nib * 0.04, Math.sin(u * 13) * 0.05, 0);
    squash(head, nib * 0.08);
    setEyes(head, 0.6);
    if (food) food.rotation.y = Math.sin(u * 16) * 0.08;
  }
}

function blobCelebration(animal, index, mood, t) {
  const head = animal.userData.head,
    front = frontFeet(animal),
    { mane, hat, tail } = animal.userData;
  if (mood === "angry") {
    // Puffed up and trembling.
    head.rotation.set(0.05, 0, Math.sin(t * 28) * 0.09);
    head.scale.set(1.08 + Math.sin(t * 9) * 0.02, 1.03, 1.08);
    animal.position.x += Math.sin(t * 41) * 0.02;
    if (mane) mane.scale.setScalar(1.1);
    setEyes(head, 0.55);
    return;
  }
  if (mood === "bored") {
    // Deflate a little and turn away.
    const s = Math.min(1, t / 0.4);
    head.rotation.set(0.12 * s, 0.55 * s, 0);
    head.scale.set(1 + 0.07 * s, 1 - 0.1 * s, 1 + 0.07 * s);
    setEyes(head, 0.45);
    return;
  }
  const energy = mood === "show" ? 1 : 0.55,
    beat = Math.max(0, Math.sin(Math.min(t / 0.95, 1) * Math.PI));
  if (index === 0) {
    // Lion roar: rear back, grow tall, mane puffs out (scene opens the roar mouth).
    head.rotation.set(-0.22 * beat * energy, 0, 0);
    squash(head, -0.1 * beat * energy);
    if (mane) mane.scale.setScalar(1 + 0.2 * beat * energy);
    setEyes(head, 0.3);
    return;
  }
  if (index === 1) {
    // Zebra: rocking buck, back feet kick.
    const rock = Math.sin(t * 10);
    head.rotation.set(-0.25 * rock * energy, 0, 0);
    animal.position.y += Math.max(0, rock) * 0.12 * energy;
    backFeet(animal).forEach(
      (l) => (l.rotation.x = 1.0 * Math.max(0, rock) * energy),
    );
    if (tail) tail.rotation.y = Math.sin(t * 16) * 0.4 * energy;
    setEyes(head, 0.3);
    return;
  }
  if (index === 2 && mood === "show") {
    // Giraffe show: squat, neck-disco figure-eight with the body leaning the
    // other way, then a long purple tongue licks the sky.
    faceCrowd(animal, 0);
    const ease = (x) => x * x * (3 - 2 * x),
      squat = t < 0.15 ? ease(t / 0.15) : t < 0.3 ? 1 - ease((t - 0.15) / 0.15) : 0,
      u = Math.min(1, Math.max(0, (t - 0.15) / 0.65)),
      a = u * Math.PI * 2,
      groove = Math.sin(u * Math.PI),
      v = Math.min(1, Math.max(0, (t - 0.8) / 0.35)),
      lick = Math.sin(v * Math.PI);
    animal.position.y += -0.06 * squat + 0.08 * Math.abs(Math.sin(2 * a)) * groove;
    animal.scale.y *= 1 - 0.08 * squat + 0.12 * groove;
    animal.rotation.z = -Math.sin(a) * 0.14 * groove;
    head.rotation.set(Math.sin(2 * a) * 0.22 * groove + 0.12 * lick, Math.sin(a) * 0.15 * groove, Math.sin(a) * 0.38 * groove);
    head.scale.set(1, 1 + 0.05 * groove, 1);
    const tongue = animal.userData.tongue;
    if (tongue) {
      tongue.visible = lick > 0.02;
      tongue.scale.set(1, Math.max(0.01, lick), 1);
      tongue.rotation.set(Math.PI - 0.4, 0, Math.sin(t * 26) * 0.22 * lick);
    }
    if (tail) tail.rotation.y = Math.sin(t * 14) * 0.5;
    setEyes(head, lick > 0.3 ? 0.12 : 0.3);
    return;
  }
  if (index === 5 && mood === "show") {
    // Raccoon show: the fluffy tail spins like a propeller, it lifts off and
    // turns once in the air, lands and throws both arms up — ta-da!
    const ease = (x) => x * x * (3 - 2 * x),
      crouch = t < 0.15 ? ease(t / 0.15) : 0,
      u = Math.min(1, Math.max(0, (t - 0.15) / 0.6)),
      lift = Math.sin(u * Math.PI),
      land = t > 0.75 ? Math.max(0, 1 - (t - 0.75) / 0.12) : 0,
      tada = t > 0.8 ? ease(Math.min(1, (t - 0.8) / 0.12)) : 0,
      spin = (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2) * Math.PI * 2;
    faceCrowd(animal, spin);
    animal.position.y += lift * 0.9;
    const sy = 1 - 0.14 * crouch - 0.16 * land + 0.08 * lift;
    head.scale.set(2 - sy, sy, 2 - sy);
    head.rotation.set(-0.15 - 0.15 * tada, 0, Math.sin(t * 9) * 0.06 * (1 - tada));
    front.forEach((l, k) => {
      l.rotation.x = -0.8 * lift - 2.3 * tada;
      l.rotation.z = (k ? 1 : -1) * (0.9 * lift + 0.5 * tada);
    });
    if (tail) tail.rotation.y = u > 0 && u < 1 ? t * 45 : Math.sin(t * 16) * 0.4;
    setEyes(head, tada > 0.5 ? 0.15 : 0.35);
    return;
  }
  if (index === 2) {
    // Giraffe: tall side-to-side dance sway.
    const b = Math.abs(Math.sin(t * 6));
    head.rotation.set(0, 0, Math.sin(t * 6) * 0.18 * energy);
    head.scale.set(1, 1 + b * 0.05 * energy, 1);
    animal.position.y += b * 0.08 * energy;
    if (tail) tail.rotation.y = Math.sin(t * 12) * 0.4 * energy;
    setEyes(head, 0.3);
    return;
  }
  if (index === 3) {
    // Capybara: zen float, eyes closed, yuzu wobbles.
    animal.position.y += (0.5 + 0.5 * Math.sin(t * 4)) * 0.08 * energy;
    head.rotation.set(0, 0, Math.sin(t * 2.5) * 0.06 * energy);
    if (hat) hat.rotation.z = Math.sin(t * 5) * 0.25 * energy;
    setEyes(head, 0.1);
    return;
  }
  // Hyrax (quick tiny hops) and raccoon (big bouncy hops): squash on landing, stretch in the air.
  const freq = index === 4 ? 4.5 : 2.6,
    height = index === 4 ? 0.2 : 0.32,
    hopT = (t * freq) % 1,
    air = Math.sin(Math.PI * hopT),
    land =
      hopT < 0.12 ? 1 - hopT / 0.12 : hopT > 0.88 ? (hopT - 0.88) / 0.12 : 0,
    sy = 1 + (air * 0.1 - land * 0.16) * energy,
    sxz = 1 + (land * 0.12 - air * 0.05) * energy;
  animal.position.y += air * height * energy;
  head.scale.set(sxz, sy, sxz);
  head.rotation.set(-0.12 * energy, 0, Math.sin(t * 7) * 0.08 * energy);
  front.forEach((l, k) => {
    l.rotation.x = -1.1 * air * energy;
    l.rotation.z = (k ? 1 : -1) * 0.5 * air * energy;
  });
  if (tail) tail.rotation.y = Math.sin(t * 16) * 0.45 * energy;
  setEyes(head, mood === "show" ? 0.3 : 0.6);
}
