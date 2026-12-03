// Presentation only: cooking, travel duration and rewards remain owned by model.js.
export const ROUTE_RADIUS = 24;
// A floor point uses the same radius as routePose. Adjacent sectors then share
// their side edges at every depth instead of leaving triangular gaps at the back.
export function arcPoint(x, z) {
  const angle = x / ROUTE_RADIUS, radius = ROUTE_RADIUS - z;
  return { x: radius * Math.sin(angle), z: ROUTE_RADIUS - radius * Math.cos(angle) };
}
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const smooth = (n) => {
  const p = clamp(n, 0, 1);
  return p * p * (3 - 2 * p);
};

// A local arc keeps wide habitats readable while turning them toward the tram.
export function routePose(distance) {
  const angle = distance / ROUTE_RADIUS;
  return {
    x: ROUTE_RADIUS * Math.sin(angle),
    z: ROUTE_RADIUS * (1 - Math.cos(angle)) - 0.8,
    yaw: -angle,
  };
}

// Arrival beat: the hungry animal perks up the moment the tram stops at its enclosure.
export const NOTICE_SECONDS = 0.42;
export function animateWaiting(animal, species, gaze, time, ready, walking, cue = {}) {
  const { head, legs = [], mane, hat } = animal.userData;
  const arrive = cue.arrive ?? -1,
    watching = !!cue.watching;
  head.rotation.y = clamp(gaze, -0.48, 0.48);
  if (arrive >= 0 && arrive < NOTICE_SECONDS) {
    const lift = Math.sin((arrive / NOTICE_SECONDS) * Math.PI);
    animal.position.y += lift * 0.17;
    head.scale.set(1 - lift * 0.05, 1 + lift * 0.1, 1 - lift * 0.05);
    head.rotation.x = -0.16 * lift;
    for (const eye of head.userData.eyes || []) eye.scale.y = 1 + lift * 0.3;
    for (const leg of legs)
      if (leg.userData.rest.z > 0) leg.rotation.x = -0.5 * lift;
    return;
  }
  if (walking) return;
  // Watching the food being cooked reads stronger than waiting for the tram.
  const energy = ready ? 1 : watching ? 0.8 : 0.45;
  const beat = (Math.sin(time * (species === 3 ? 2 : 4.2)) + 1) * 0.5;
  const front = legs.filter((leg) => leg.userData.rest.z > 0);
  if (watching || ready) head.rotation.x = 0.07 * energy; // lean toward the tram
  if (species === 0) {
    // Lion: slow cat stretch, front paws reach forward, chest dips.
    const cycle = (time % 3.2) / 3.2,
      stretch = watching || ready ? Math.sin(Math.min(1, cycle / 0.45) * Math.PI) : 0;
    head.rotation.x += 0.12 * stretch - 0.06 * energy * (1 - stretch);
    head.scale.set(1 + stretch * 0.04, 1 - stretch * 0.08, 1 + stretch * 0.07);
    if (mane) mane.scale.setScalar(1 + beat * 0.035 * energy);
    front.forEach((leg) => (leg.rotation.x = -1.0 * stretch));
    for (const leg of legs)
      if (leg.userData.rest.z > 0 && leg.userData.rest.x < 0 && !stretch)
        leg.rotation.x = -beat * 0.3 * energy;
  } else if (species === 2) {
    // Giraffe: bows its long neck down toward the tram for a closer look.
    const bow = watching || ready ? 0.22 : 0;
    head.rotation.x += bow + beat * 0.03 * energy;
    head.scale.y += beat * 0.035 * energy;
    head.rotation.z = Math.sin(time * 2.5) * 0.035 * energy;
  } else if (species === 5) {
    // Raccoon waits at the existing pond and rubs its front paws.
    head.rotation.x = -0.04;
    for (const leg of front) {
      leg.rotation.x = -0.75 * energy;
      leg.rotation.z =
        Math.sign(leg.userData.rest.x) * (0.12 + beat * 0.16) * energy;
    }
  } else if (species === 1) {
    // Zebra: impatient hoof scrape, one front foot at a time.
    front.forEach((leg, k) => {
      const scrape = Math.max(0, Math.sin(time * 5 + k * Math.PI));
      leg.rotation.x = -0.55 * scrape * energy;
    });
    head.rotation.x -= beat * 0.04;
  } else if (species === 3) {
    head.rotation.x += beat * 0.04;
    if (hat) hat.rotation.z = Math.sin(time * 2) * 0.08;
  } else {
    // Hyrax: sits up and begs with both front paws.
    head.rotation.x -= beat * 0.055 * energy;
    head.scale.y += (watching || ready ? 0.07 : 0) + beat * 0.025 * energy;
    front.forEach((leg) => (leg.rotation.x = -(watching || ready ? 1.1 : 0.3) * energy));
  }
}

export function animateAudience(visitor, mood, age, species, slot) {
  const show = mood === "show",
    happy = mood === "happy";
  const delay = 0.18 + slot * 0.018;
  const duration = show ? 1.15 : 0.65;
  const cheer =
    show || happy
      ? smooth((age - delay) / 0.12) * smooth((duration - age) / 0.18)
      : 0;
  const startle =
    show && species === 0 && age >= 0 && age < 0.22
      ? Math.sin((age / 0.22) * Math.PI)
      : 0;
  visitor.position.y += show
    ? Math.abs(Math.sin((age - delay) * 10)) * 0.16 * cheer
    : 0;
  visitor.rotation.x = -0.1 * startle;
  visitor.userData.response =
    cheer > 0.05
      ? show
        ? "cheer"
        : "clap"
      : startle > 0
        ? "startle"
        : "watch";
  visitor.userData.arms.forEach((arm, k) => {
    const sign = k === 0 ? -1 : 1;
    arm.rotation.z =
      sign *
      (0.08 +
        startle * 0.65 +
        cheer *
          (show
            ? 2.45 + Math.sin(age * 16 + slot) * 0.18
            : 1.05 + Math.sin(age * 18 + slot) * 0.24));
    arm.rotation.x = happy ? -0.6 * cheer : -0.22 * startle;
  });
}
