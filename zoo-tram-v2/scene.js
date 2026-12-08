import { attachAccessory, showAccessory } from "./accessories.js";
import { facilityModel, visitorPurchase } from "./facilities.js";
import { crowdSprite, setCrowdPose, setCrowdTint, CROWD } from "./crowd.js";
import { loaded, loadFailed } from "./load-state.js";
import { INGREDIENTS, unlockedIngredients } from "./kitchen-layout.js";
import * as THREE from "./vendor/three.module.js";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { clone as cloneSkinned } from "./vendor/SkeletonUtils.js";
import { HABITAT_KIT_MODEL } from "./version.js";
import { HABITAT_LAYOUTS, keepOnDryBank } from "./habitat-layout.js";
import { createAnimalInstances } from "./animal-instances.js";
import { SPECIES, FOODS, SETTINGS, hasPond, TRICK_SECONDS } from "./model.js";
import {
  FEEDING,
  feedingPhase,
  eatEnd,
  showLead,
  animateMeal,
  animateCelebration,
} from "./feeding.js";
import { createParkMap } from "./park-map.js";
import {
  ROUTE_RADIUS,
  routePose,
  arcPoint,
  animateWaiting,
  animateAudience,
} from "./safari-motion.js";
import {
  batchStatic,
  freezeStatic,
  tintObject,
  disposeGeometry,
  createFoodSlot,
  createSharedModelFactory,
} from "./render-utils.js";

// Camera offset at the top of the day-start tour (added to the play camera).
const TOUR_CAM = { y: 1.0, z: -4.0, lookY: 0.4, lookZ: -4.0 };
// Small push toward the counter during cooking lessons (~6 % closer).
// Tutorial focus: move this share of the way toward the taught button, aim this share toward
// it; arrows pan sideways instead.
const FOCUS_CAM = { move: 0.08, look: 0.2, panX: 0.3, panLook: 0.6 };
const palette = {
  cream: 0xffedcc,
  wood: 0xc39159,
  darkwood: 0x9c704a,
  grass: 0xb6c77a,
  dirt: 0xdbc693,
  leaf: 0x91ac62,
  darkleaf: 0x708f52,
  orange: 0xdda252,
  mane: 0xb74d19,
  black: 0x443b32,
};
let seed = 17;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const materialCache = new Map();
const dirtyWaterColor = new THREE.Color(0x797044);
function mat(color, roughness = 0.76) {
  const key = `${color}:${roughness}`;
  if (!materialCache.has(key))
    materialCache.set(
      key,
      new THREE.MeshStandardMaterial({ color, roughness }),
    );
  return materialCache.get(key);
}
const sphereGeometry = new THREE.SphereGeometry(1, 20, 14),
  detailSphere = new THREE.SphereGeometry(1, 12, 8);
sphereGeometry.userData.shared = detailSphere.userData.shared = true;
const grassGeometry = new THREE.SphereGeometry(1, 8, 6);
grassGeometry.userData.shared = true;
function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function ball(parent, color, x, y, z, sx, sy = sx, sz = sx) {
  const m = mesh(
    parent,
    Math.max(sx, sy, sz) < 0.22 ? detailSphere : sphereGeometry,
    mat(color),
    x,
    y,
    z,
  );
  m.scale.set(sx, sy, sz);
  return m;
}
function clayPaint(geometry, color) {
  // A subtle painted cool underside ties the procedural worktop/gallery to the GLB kit.
  geometry.computeBoundingBox();
  const p = geometry.attributes.position,
    bounds = geometry.boundingBox;
  const base = new THREE.Color(color),
    low = base.clone().multiply(new THREE.Color(0xa9b7c9));
  const colors = new Float32Array(p.count * 3),
    c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const t = THREE.MathUtils.smoothstep(p.getY(i), bounds.min.y, bounds.max.y);
    c.copy(low).lerp(base, t);
    c.toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return paintedMat(0.76);
}
function box(parent, color, x, y, z, w, h, d, r = 0.06) {
  const shape = new THREE.Shape();
  const a = -w / 2,
    b = -d / 2;
  const radius = Math.min(r, w / 3, d / 3);
  shape.moveTo(a + radius, b);
  shape.lineTo(a + w - radius, b);
  shape.quadraticCurveTo(a + w, b, a + w, b + radius);
  shape.lineTo(a + w, b + d - radius);
  shape.quadraticCurveTo(a + w, b + d, a + w - radius, b + d);
  shape.lineTo(a + radius, b + d);
  shape.quadraticCurveTo(a, b + d, a, b + d - radius);
  shape.lineTo(a, b + radius);
  shape.quadraticCurveTo(a, b, a + radius, b);
  const g = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: Math.max(0.005, h - radius * 0.65),
    bevelEnabled: true,
    bevelThickness: Math.min(radius * 0.45, h * 0.23),
    bevelSize: radius * 0.32,
    bevelSegments: 2,
    curveSegments: 4,
  });
  g.center();
  g.rotateX(-Math.PI / 2);
  return mesh(
    parent,
    g,
    typeof color === "number" ? clayPaint(g, color) : color,
    x,
    y,
    z,
  );
}
function cylinder(parent, color, x, y, z, rt, rb, height, segments = 16) {
  return mesh(
    parent,
    new THREE.CylinderGeometry(rt, rb, height, segments),
    mat(color),
    x,
    y,
    z,
  );
}
function tube(parent, color, points, radius = 0.04) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
  );
  return mesh(
    parent,
    new THREE.TubeGeometry(
      curve,
      points.length === 2 ? 1 : Math.min(24, points.length * 4),
      radius,
      6,
      false,
    ),
    mat(color),
  );
}
function torus(parent, color, x, y, z, radius, tubeSize) {
  const m = mesh(
    parent,
    new THREE.TorusGeometry(radius, tubeSize, 6, 32),
    mat(color),
    x,
    y,
    z,
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}
function shadow(parent, x, y, z, sx, sz, opacity = 0.15) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(42,72,82,${opacity})`);
  grad.addColorStop(1, "rgba(42,72,82,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(c);
  const m = mesh(
    parent,
    new THREE.PlaneGeometry(sx, sz),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    }),
    x,
    y,
    z,
  );
  m.rotation.x = -Math.PI / 2;
  m.castShadow = false;
  m.receiveShadow = false;
  return m;
}

function eyes(parent, y, z, separation = 0.24, size = 0.09) {
  parent.userData.eyes = [];
  for (const sign of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(sign * separation, y, z);
    ball(eye, 0x44342b, 0, 0, 0, size, size * 1.12, size * 0.65);
    ball(eye, 0xfffae8, -0.024, 0.027, size * 0.52, size * 0.28);
    batchStatic(eye);
    eye.userData.dynamic = true;
    parent.add(eye);
    parent.userData.eyes.push(eye);
  }
}
function rigLeg(parent, x, y, z, build) {
  const leg = new THREE.Group();
  leg.position.set(x, y, z);
  build(leg);
  batchStatic(leg);
  leg.userData.dynamic = true;
  parent.add(leg);
  (parent.userData.legs ??= []).push(leg);
  return leg;
}
function lion() {
  const g = new THREE.Group();
  ball(g, 0xf6af32, 0, 0.86, -0.2, 0.68, 0.72, 0.85);
  ball(g, 0xf4d49b, 0, 0.85, 0.45, 0.45, 0.58, 0.2);
  for (const x of [-0.44, 0.44])
    rigLeg(g, x, 0.75, 0.27, (leg) => {
      ball(leg, 0xe69a25, 0, -0.32, 0, 0.23, 0.48, 0.28);
      ball(leg, 0xf0c486, 0, -0.56, 0.21, 0.28, 0.17, 0.32);
      for (let j = -1; j <= 1; j++)
        tube(
          leg,
          0xc99459,
          [
            [j * 0.07, -0.52, 0.48],
            [j * 0.07, -0.58, 0.5],
          ],
          0.012,
        );
    });
  for (const x of [-0.39, 0.39])
    rigLeg(g, x, 0.71, -0.73, (leg) => {
      ball(leg, 0xe69a25, 0, -0.22, 0, 0.16, 0.3, 0.18);
      ball(leg, 0xf0c486, 0, -0.53, 0.08, 0.2, 0.16, 0.23);
    });
  const head = new THREE.Group();
  g.add(head);
  head.position.set(0, 1.66, 0.42);
  ball(head, palette.mane, 0, 0, -0.04, 0.88, 0.87, 0.44);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const m = ball(
      head,
      i % 3 === 0 ? 0xdd681e : 0xc65519,
      Math.cos(a) * 0.66,
      Math.sin(a) * 0.66,
      -0.015,
      0.25,
      0.29,
      0.29,
    );
    m.rotation.z = a;
  }
  for (const x of [-0.56, 0.56]) {
    ball(head, 0xeea32d, x, 0.54, 0.09, 0.23, 0.25, 0.15);
    ball(head, 0xc98652, x, 0.56, 0.22, 0.13, 0.15, 0.045);
  }
  ball(head, 0xffb841, 0, 0.02, 0.25, 0.61, 0.62, 0.4);
  ball(head, 0xf5ce90, 0, -0.2, 0.47, 0.41, 0.31, 0.18);
  eyes(head, 0.13, 0.61, 0.235, 0.093);
  for (const x of [-0.235, 0.235]) {
    const brow = ball(head, 0x9c683c, x, 0.32, 0.57, 0.13, 0.035, 0.035);
    brow.rotation.z = x < 0 ? 0.13 : -0.13;
  }
  ball(head, 0xfbe3b8, -0.14, -0.16, 0.62, 0.2, 0.15, 0.13);
  ball(head, 0xfbe3b8, 0.14, -0.16, 0.62, 0.2, 0.15, 0.13);
  const nose = ball(head, 0x644334, 0, -0.07, 0.745, 0.115, 0.077, 0.065);
  tube(
    head,
    0x8d5b3d,
    [
      [0, -0.14, 0.727],
      [0, -0.22, 0.72],
      [-0.09, -0.25, 0.703],
    ],
    0.018,
  );
  tube(
    head,
    0x8d5b3d,
    [
      [0, -0.22, 0.72],
      [0.09, -0.25, 0.703],
    ],
    0.018,
  );
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++)
      ball(
        head,
        0xc49367,
        s * (0.19 + 0.045 * (j % 2)),
        -0.12 - 0.06 * j,
        0.74,
        0.015,
      );
  const tail = new THREE.Group();
  tail.userData.dynamic = true;
  g.add(tail);
  g.userData.tail = tail;
  tube(
    tail,
    0xcf9651,
    [
      [0.45, 0.6, -0.7],
      [0.9, 0.65, -0.7],
      [1.05, 1.12, -0.65],
      [0.94, 1.27, -0.62],
    ],
    0.07,
  );
  ball(tail, 0x9f6035, 0.94, 1.27, -0.62, 0.16, 0.21, 0.14);
  g.userData.head = head;
  return g;
}

function giraffe() {
  const g = new THREE.Group();
  const gold = 0xf7bb37;
  ball(g, gold, 0, 0.85, -0.2, 0.49, 0.59, 0.7);
  for (const x of [-0.3, 0.3])
    for (const z of [-0.5, 0.25])
      rigLeg(g, x, 0.9, z, (leg) => {
        cylinder(leg, gold, 0, -0.4, 0, 0.095, 0.12, 0.85);
        ball(leg, 0x94704a, 0, -0.78, 0.04, 0.13, 0.12, 0.16);
      });
  const neck = cylinder(g, gold, 0, 1.64, 0.16, 0.22, 0.31, 1.35);
  neck.rotation.x = -0.08;
  const head = new THREE.Group();
  head.position.set(0, 2.45, 0.25);
  g.add(head);
  ball(head, gold, 0, 0, 0, 0.39, 0.45, 0.36);
  ball(head, 0xf4d6a1, 0, -0.18, 0.29, 0.38, 0.22, 0.3);
  eyes(head, 0.065, 0.32, 0.19, 0.072);
  for (const x of [-0.41, 0.41]) {
    const e = ball(head, gold, x, 0.22, 0, 0.23, 0.11, 0.1);
    e.rotation.z = x < 0 ? -0.5 : 0.5;
    ball(head, 0xc48b55, x, 0.22, 0.07, 0.13, 0.06, 0.04);
  }
  for (const x of [-0.18, 0.18]) {
    cylinder(head, 0xc39251, x, 0.49, -0.06, 0.045, 0.06, 0.28);
    ball(head, 0x8e613f, x, 0.65, -0.06, 0.09);
  }
  for (const x of [-0.12, 0.12])
    ball(head, 0x9e7951, x, -0.15, 0.57, 0.033, 0.045, 0.022);
  for (let i = 0; i < 7; i++) {
    ball(
      g,
      0xa15c23,
      (i % 2 ? 1 : -1) * 0.15,
      0.98 + i * 0.18,
      0.38,
      0.09,
      0.09,
      0.025,
    );
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 6; i++)
      ball(
        g,
        0x99531d,
        s * 0.45,
        0.64 + (i % 3) * 0.18,
        -0.4 + Math.floor(i / 3) * 0.45,
        0.04,
        0.12,
        0.12,
      );
  const tail = new THREE.Group();
  tail.userData.dynamic = true;
  g.add(tail);
  g.userData.tail = tail;
  tube(
    tail,
    0xd3a360,
    [
      [0, 0.85, -0.76],
      [0.2, 0.5, -0.93],
      [0.35, 0.4, -1],
    ],
    0.045,
  );
  ball(tail, 0x87603e, 0.35, 0.4, -1, 0.08, 0.16, 0.08);
  g.userData.head = head;
  return g;
}

function zebra() {
  const g = new THREE.Group();
  const white = 0xfffcf4;
  const dark = 0x253642;
  ball(g, white, 0, 0.94, -0.26, 0.56, 0.59, 0.8);
  for (const s of [-1, 1])
    for (const z of [-0.65, 0.25])
      rigLeg(g, s * 0.35, 0.9, z, (leg) => {
        cylinder(leg, white, 0, -0.42, 0, 0.105, 0.12, 0.85);
        cylinder(leg, dark, 0, -0.75, 0, 0.12, 0.13, 0.18);
        for (let j = 0; j < 3; j++)
          cylinder(leg, dark, 0, -0.59 + j * 0.16, 0, 0.109, 0.109, 0.055);
      });
  const neck = ball(g, white, 0, 1.36, 0.2, 0.3, 0.55, 0.31);
  neck.rotation.x = -0.3;
  const head = new THREE.Group();
  head.position.set(0, 1.8, 0.45);
  g.add(head);
  ball(head, white, 0, 0, 0, 0.36, 0.43, 0.4);
  ball(head, 0x424f58, 0, -0.19, 0.32, 0.32, 0.22, 0.3);
  for (const s of [-1, 1]) {
    ball(head, white, s * 0.23, 0.43, -0.06, 0.12, 0.31, 0.13);
    ball(head, 0x8c8271, s * 0.23, 0.46, 0.04, 0.055, 0.2, 0.03);
  }
  eyes(head, 0.09, 0.34, 0.19, 0.075);
  for (let j = 0; j < 4; j++) {
    const stripe = ball(
      head,
      dark,
      0,
      0.12 + j * 0.08,
      0.395 - j * 0.02,
      0.16 - j * 0.025,
      0.027,
      0.018,
    );
    stripe.rotation.z = 0.13;
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const stripe = ball(
        head,
        dark,
        s * (0.3 - j * 0.035),
        0.2 - j * 0.16,
        0.21 + j * 0.06,
        0.025,
        0.09,
        0.09,
      );
      stripe.rotation.z = s * 0.55;
    }
  for (let j = 0; j < 7; j++) {
    const stripe = torus(g, dark, 0, 0.96, -0.78 + j * 0.18, 0.52, 0.036);
    stripe.rotation.x = 0;
    stripe.scale.y = 1.02;
  }
  for (let j = 0; j < 7; j++)
    ball(g, dark, 0, 1.3 + j * 0.08, -0.13 + j * 0.06, 0.07, 0.13, 0.085);
  const tail = new THREE.Group();
  tail.userData.dynamic = true;
  g.add(tail);
  g.userData.tail = tail;
  tube(
    tail,
    dark,
    [
      [0, 1, -0.95],
      [0.18, 0.55, -1.1],
      [0.27, 0.35, -1.12],
    ],
    0.035,
  );
  ball(tail, dark, 0.27, 0.34, -1.12, 0.07, 0.15, 0.07);
  g.userData.head = head;
  return g;
}

function tree(parent, x, z, scale = 1, kind = "TreeRound") {
  const kitTree = prop(parent, kind, x, z, scale * 1.05, x * 0.7);
  if (kitTree) {
    shadow(parent, x, 0.04, z, 2.2 * scale, 1.7 * scale, 0.1);
    return kitTree;
  }
  const g = new THREE.Group();
  g.position.set(x, 0.08, z);
  g.scale.setScalar(scale);
  parent.add(g);
  const trunk = cylinder(g, 0x8e502b, 0, 0.9, 0, 0.11, 0.2, 1.8);
  trunk.rotation.z = -0.06;
  tube(
    g,
    0x8e502b,
    [
      [0, 1, 0],
      [-0.35, 1.65, 0.01],
      [-0.72, 1.95, 0],
    ],
    0.07,
  );
  tube(
    g,
    0x8e502b,
    [
      [0, 1.4, 0],
      [0.37, 1.85, 0],
      [0.66, 2.02, 0.04],
    ],
    0.07,
  );
  for (const [xx, yy, zz, s] of [
    [-0.6, 2.05, 0, 0.66],
    [0.12, 2.26, 0.02, 0.78],
    [0.72, 2.03, -0.1, 0.62],
    [0.05, 2.02, 0.45, 0.56],
  ]) {
    const m = mesh(
      g,
      new THREE.IcosahedronGeometry(s, 2),
      mat(xx < 0 ? 0x35bb39 : 0x158d3f),
      xx,
      yy,
      zz,
    );
    m.scale.y = 0.68;
  }
  shadow(g, 0, 0.02, 0, 2.5, 2, 0.12);
  return g;
}
function reactiveGrass(parent, width) {
  // One draw for all fifteen blades; only upload matrices during a show.
  const grass = new THREE.InstancedMesh(grassGeometry, mat(0xffffff), 15);
  grass.userData.dynamic = true;
  grass.castShadow = true;
  grass.receiveShadow = true;
  const blade = new THREE.Object3D(),
    rests = [];
  for (let j = 0; j < 5; j++) {
    const x = (j % 2 ? 1 : -1) * (width * 0.42 - random() * 0.3),
      z = 0.5 - random() * 4,
      scale = 0.6 + random() * 0.4;
    for (let k = 0; k < 3; k++) {
      rests.push({ x: x + (k - 1) * 0.06, z, scale, lean: (k - 1) * 0.42 });
      grass.setColorAt(
        rests.length - 1,
        new THREE.Color(k % 2 ? 0x9bd67a : 0x5fae5c),
      );
    }
  }
  let lastAge = -1;
  function update(age, source) {
    if (age === lastAge) return;
    lastAge = age;
    rests.forEach((rest, i) => {
      const delay = source
        ? Math.hypot(rest.x - source.x, rest.z - source.z) / 6
        : 0;
      const u = age - delay;
      const bend =
        age >= 0 && u > 0 ? Math.sin(u * 18) * Math.exp(-u * 5) * 0.8 : 0;
      blade.position.set(rest.x, 0.13 * rest.scale, rest.z);
      blade.scale.set(
        0.065 * rest.scale,
        0.17 * rest.scale,
        0.045 * rest.scale,
      );
      blade.rotation.z =
        rest.lean + Math.sign(rest.x - (source?.x || 0)) * bend;
      blade.updateMatrix();
      grass.setMatrixAt(i, blade.matrix);
    });
    grass.instanceMatrix.needsUpdate = true;
  }
  update(0, null);
  grass.computeBoundingSphere();
  grass.boundingSphere.radius += 0.15;
  parent.add(grass);
  return { update };
}
let crowdRound = null,
  crowdStart = 0,
  feverAt = 0;
// 2.8.11 · where a visitor is in their visit, from the day clock.
// Returns a sideways offset from their spot, whether they are walking, and
// the age of the arrival wave (or -1).
function crowdWalk(elapsed, cage, slot) {
  const WALK = 1.5,
    AWAY = 6.5,
    ease = (x) => x * x * (3 - 2 * x),
    seed = Math.abs(Math.sin(cage * 12.9898 + slot * 78.233)) * 43758.5453 % 1,
    side = slot % 2 ? 1 : -1,
    arrive = 0.2 + ((slot * 0.41) % 1.8) + cage * 0.1;
  if (elapsed < arrive) return { dx: side * AWAY, walking: false, hidden: true, hey: -1, dir: 0 };
  if (elapsed < arrive + WALK) {
    const k = ease((elapsed - arrive) / WALK);
    return { dx: side * AWAY * (1 - k), walking: true, hidden: false, hey: -1, dir: -side };
  }
  const since = elapsed - arrive - WALK;
  if (since < 0.9) return { dx: 0, walking: false, hidden: false, hey: since, dir: 0 };
  // later: every 24-38 s this spot changes hands (leave one side, new face from the other)
  const period = 16 + seed * 12,
    phase = (since + seed * period) % period,
    swap = Math.floor((since + seed * period) / period);
  if (since < period * 0.5) return { dx: 0, walking: false, hidden: false, hey: -1, dir: 0 };
  const out = (swap + slot) % 2 ? 1 : -1;
  if (phase > period - WALK) {
    const k = ease((phase - (period - WALK)) / WALK);
    return { dx: out * AWAY * k, walking: true, hidden: false, hey: -1, dir: out };
  }
  if (phase < WALK) {
    const k = ease(phase / WALK),
      from = -((swap + slot - 1) % 2 ? 1 : -1);
    return { dx: from * AWAY * (1 - k), walking: true, hidden: false, hey: -1, dir: -from };
  }
  return { dx: 0, walking: false, hidden: false, hey: -1, dir: 0 };
}
function visitor(index) {
  // 2.14 · 2.5D crowd: one clay-art card per visitor (crowd.js). The two arm
  // handles stay so the older pose code can still write to them harmlessly.
  const g = new THREE.Group(),
    sprite = crowdSprite(CROWD.adults[index % 5] + "_stand", 0.94 + ((index * 37) % 11) / 100);
  g.add(sprite);
  g.userData.sprite = sprite;
  g.userData.arms = [new THREE.Object3D(), new THREE.Object3D()];
  g.userData.arms.forEach((arm) => g.add(arm));
  g.userData.dynamic = true;
  return g;
}
// What a visitor holds after the cart: the cotton candy card, or the small gift.
function purchaseItem(type) {
  if (type === "cotton") {
    const s = crowdSprite("cotton_stand");
    s.position.set(0.4, 0.62, 0.15);
    return s;
  }
  const item = visitorPurchase(type);
  item.scale.multiplyScalar(1.4);
  item.position.set(0.4, 0.8, 0.15);
  return item;
}
// 2.14 · school-trip bus, modelled after the crowd pack's school-bus-left.png: a chunky
// clay toy bus, nose to -x, its long side to +z. Pivot on the ground, centre of the body.
function schoolBus() {
  const bus = new THREE.Group(),
    YELLOW = 0xffc62e,
    GLASS = 0x3c6670,
    FRAME = 0x2d4049;
  box(bus, YELLOW, 0.35, 1.02, 0, 3.7, 1.5, 1.72, 0.42); // cabin
  box(bus, 0xffd24a, 0.35, 1.78, 0, 3.5, 0.16, 1.56, 0.38); // soft roof
  box(bus, YELLOW, -1.82, 0.78, 0, 1.05, 1.02, 1.6, 0.36); // short nose
  box(bus, 0x3c3c42, -2.5, 0.46, 0, 0.16, 0.26, 1.62, 0.06); // front bumper
  box(bus, 0x3c3c42, 2.36, 0.46, 0, 0.14, 0.26, 1.66, 0.06); // rear bumper
  box(bus, FRAME, -1.66, 1.38, 0, 0.06, 0.62, 1.36, 0.05); // windscreen
  for (const side of [-1, 1]) {
    const z = side * 1.0;
    box(bus, 0x3a3a40, 0.4, 0.98, z, 3.5, 0.11, 0.03, 0.02); // black band
    // door behind the front wheel, down to the step so the class can climb out
    const door = box(bus, FRAME, -0.98, 0.98, z, 0.5, 1.22, 0.04, 0.06);
    const pane = box(bus, GLASS, -0.98, 1.2, z + side * 0.012, 0.36, 0.62, 0.03, 0.05);
    if (side > 0) {
      // open: the folding door swings away, leaving a dark doorway with a step
      const opening = box(bus, 0x1c262b, -0.98, 0.98, z + 0.006, 0.44, 1.14, 0.03, 0.05);
      opening.visible = false;
      bus.userData.door = { closed: [door, pane], opening };
    }
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.68;
      box(bus, FRAME, x, 1.37, z, 0.6, 0.52, 0.04, 0.07);
      box(bus, GLASS, x, 1.37, z + side * 0.012, 0.48, 0.4, 0.03, 0.06);
    }
    for (const x of [-1.85, 1.4]) {
      const wheel = cylinder(bus, 0x2f2f35, x, 0.4, side * 0.86, 0.4, 0.4, 0.34, 22);
      wheel.rotation.x = Math.PI / 2;
      const hub = cylinder(bus, 0xb9bec6, x, 0.4, side * 1.04, 0.17, 0.17, 0.04, 16);
      hub.rotation.x = Math.PI / 2;
    }
    ball(bus, 0xfff1c4, -2.47, 0.9, side * 0.55, 0.11, 0.11, 0.08); // headlight
    ball(bus, 0xff8a2a, -2.45, 0.66, side * 0.62, 0.06); // indicator
    ball(bus, 0xff4a3a, 2.34, 0.92, side * 0.62, 0.08, 0.13, 0.06); // tail light
  }
  bus.userData.dynamic = true;
  return bus;
}
const PEN_WIDTHS = SPECIES.map((s) => s.width);
// "Mochi blob" animals modelled in Blender (generator: art-src/blob_animals.py --species <id>).
// Head = the whole soft body (ears, face, tail) pivoting at its base, so tilt and squash move the
// creature as one piece; EyeL/EyeR blink; ArmL/ArmR are front stub feet (z > 0), LegL/LegR back feet.
const CLAY_MODELS = {},
  CLAY_HEIGHT = {};
// Mouth spot on the face, in Head-local units (open mouth while eating).
const CLAY_MOUTH = { raccoon: [0, 0.28, 0.575] };
const paintedMats = new Map();
function paintedMat(roughness = 0.72) {
  if (!paintedMats.has(roughness))
    paintedMats.set(
      roughness,
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        roughness,
      }),
    );
  return paintedMats.get(roughness);
}
async function loadGLB(name) {
  const result = await new GLTFLoader().loadAsync(
    new URL(`./assets/models/${name}.glb`, import.meta.url).href,
  );
  loaded("model:" + name);
  return result;
}
async function loadClayModel(type) {
  try {
    const gltf = await loadGLB(type);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.userData.shared = true;
      o.material = o.geometry.hasAttribute("color")
        ? paintedMat(o.material.roughness)
        : mat(o.material.color.getHex(), o.material.roughness);
      // Skinned body deforms every frame: never merge or freeze it.
      if (o.isSkinnedMesh) o.userData.dynamic = true;
      // Face stickers keep their depth offset when batched separately from the body.
      if (/^(Mask|Blush|Nose|Mouth|Snout)/.test(o.name)) {
        o.material = o.material.clone();
        o.material.polygonOffset = true;
        o.material.polygonOffsetFactor = -2;
        o.material.polygonOffsetUnits = -4;
      }
    });
    // Prepare rigid parts once per species. Clones share the merged geometry, while
    // eyes, limbs, tail and head retain independent transforms for every animal.
    for (const name of [
      "EyeL",
      "EyeR",
      "ArmL",
      "ArmR",
      "LegL",
      "LegR",
      "Tail",
      "Mane",
      "Hat",
      "Head",
    ]) {
      const joint = gltf.scene.getObjectByName(name);
      if (!joint) continue;
      batchStatic(joint);
      joint.userData.dynamic = true;
    }
    batchStatic(gltf.scene);
    gltf.scene.traverse((o) => {
      if (o.isMesh) {
        o.geometry.userData.shared = true;
        o.userData.instanceableAnimalPart = true;
      }
    });
    CLAY_MODELS[type] = gltf.scene;
    CLAY_HEIGHT[type] = new THREE.Box3().setFromObject(gltf.scene).max.y;
  } catch (error) {
    console.warn(`[models] ${type}.glb not loaded; using procedural`, error);
    loadFailed(type, error);
  }
}
function clayAnimal(type) {
  const g = new THREE.Group(),
    model = cloneSkinned(CLAY_MODELS[type]),
    node = (name) => model.getObjectByName(name);
  g.add(model);
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    if (o.isSkinnedMesh) o.userData.dynamic = true;
  });
  const joint = (o) => {
    o.userData.dynamic = true;
    return o;
  };
  const head = node("Head");
  head.userData.eyes = ["EyeL", "EyeR"].map((n) => joint(node(n)));
  g.userData.legs = ["ArmL", "ArmR", "LegL", "LegR"].map((n) => joint(node(n)));
  const tail = node("Tail");
  if (tail) g.userData.tail = joint(tail);
  g.userData.head = head;
  const mouthAt = node("MouthAt");
  g.userData.mouthAt = mouthAt ? mouthAt.position.toArray() : CLAY_MOUTH[type];
  const mane = node("Mane"),
    hat = node("Hat");
  if (mane) g.userData.mane = joint(mane);
  if (hat) g.userData.hat = joint(hat);
  g.userData.species = type;
  g.userData.iconScale = 0.62 * Math.min(1, 1.3 / (CLAY_HEIGHT[type] || 1.3));
  g.userData.blob = true;
  return g;
}
// Habitat kit in the same soft style (generator: art-src/habitat_kit.py).
const KIT = {},
  KIT_FLOOR = {};
async function loadKit() {
  if (!HABITAT_KIT_MODEL) return;
  try {
    const gltf = await loadGLB(HABITAT_KIT_MODEL);
    for (const node of [...gltf.scene.children]) {
      node.position.set(0, 0, 0);
      node.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.userData.shared = true;
        o.material = paintedMat(o.material.roughness);
        o.castShadow = o.receiveShadow = true;
      });
      KIT[node.name] = node;
      KIT_FLOOR[node.name] = new THREE.Box3().setFromObject(node).min.y;
    }
  } catch (error) {
    loadFailed(HABITAT_KIT_MODEL, error);
    console.warn(
      "[models] habitat-kit.glb not loaded; using procedural props",
      error,
    );
  }
}
await Promise.all([...SPECIES.map((s) => loadClayModel(s.id)), loadKit()]);
function prop(parent, name, x, z, scale = 1, turn = 0) {
  if (!KIT[name]) return null;
  const o = KIT[name].clone(true);
  o.position.set(x, 0.02, z);
  o.scale.setScalar(scale);
  o.rotation.y = turn;
  if (/^(Tree|Rock|Bush|Log|Fence)/.test(name))
    o.position.y = 0.035 - KIT_FLOOR[name] * scale;
  parent.add(o);
  return o;
}
function smallAnimal(type) {
  if (CLAY_MODELS[type]) return clayAnimal(type);
  const g = new THREE.Group(),
    cap = type === "capybara",
    rac = type === "raccoon",
    bodyColor = cap ? 0xb07d4a : rac ? 0x909aaa : 0x9b8164;
  ball(
    g,
    bodyColor,
    0,
    0.55,
    -0.2,
    cap ? 0.61 : 0.45,
    cap ? 0.47 : 0.39,
    cap ? 0.86 : 0.58,
  );
  for (const x of [-0.3, 0.3])
    for (const z of [-0.55, 0.22])
      rigLeg(g, x, 0.5, z, (l) => {
        ball(l, bodyColor, 0, -0.18, 0, 0.12, 0.23, 0.14);
        ball(l, 0x57483d, 0, -0.36, 0.09, 0.13, 0.08, 0.16);
      });
  const head = new THREE.Group();
  head.position.set(0, cap ? 0.9 : 0.86, 0.39);
  g.add(head);
  ball(head, bodyColor, 0, 0, 0, cap ? 0.47 : 0.37, 0.36, 0.38);
  if (cap) {
    box(head, 0xb78b5c, 0, -0.12, 0.31, 0.72, 0.36, 0.48, 0.16);
    for (const x of [-0.25, 0.25])
      ball(head, 0x765037, x, 0.31, -0.08, 0.1, 0.12, 0.08);
  } else {
    ball(head, rac ? 0xe7e5dc : 0xbea488, 0, -0.15, 0.3, 0.28, 0.21, 0.25);
    for (const x of [-0.27, 0.27]) {
      ball(head, bodyColor, x, 0.28, -0.03, rac ? 0.15 : 0.11, 0.16, 0.1);
      ball(head, 0x665648, x, 0.3, 0.06, 0.065, 0.08, 0.03);
    }
  }
  if (rac) {
    for (const x of [-0.18, 0.18]) {
      const mask = ball(head, 0x25323e, x, 0.035, 0.31, 0.2, 0.135, 0.055);
      mask.rotation.z = x < 0 ? -0.28 : 0.28;
    }
    tube(
      head,
      0xf1e8d5,
      [
        [0, 0.28, 0.28],
        [0, 0.05, 0.38],
      ],
      0.045,
    );
  }
  eyes(head, 0.07, cap ? 0.53 : 0.39, cap ? 0.29 : 0.17, 0.055);
  ball(head, 0x3f352e, 0, -0.11, cap ? 0.57 : 0.54, 0.075, 0.05, 0.035);
  if (rac) {
    const tail = new THREE.Group();
    tail.userData.dynamic = true;
    g.add(tail);
    g.userData.tail = tail;
    for (let n = 0; n < 8; n++)
      ball(
        tail,
        n % 2 ? 0x303d47 : 0xaeb6bf,
        0.2 + n * 0.1,
        0.43 + n * 0.04,
        -0.66 - n * 0.08,
        0.16,
        0.16,
        0.19,
      );
  }
  g.userData.head = head;
  return g;
}
const animalModel = (type) =>
  CLAY_MODELS[type]
    ? clayAnimal(type)
    : type === "lion"
      ? lion()
      : type === "zebra"
        ? zebra()
        : type === "giraffe"
          ? giraffe()
          : smallAnimal(type);
function bendSurface(root, frame) {
  // Bake only the hardscape once. Animals, ponds and prop models stay rigid.
  root.updateWorldMatrix(true, true);
  const inverseFrame = frame.matrixWorld.clone().invert();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const old = o.geometry;
    const toFrame = new THREE.Matrix4().multiplyMatrices(
      inverseFrame,
      o.matrixWorld,
    );
    const geometry = old.clone().applyMatrix4(toFrame);
    geometry.userData.shared = false;
    const points = geometry.attributes.position,
      normals = geometry.attributes.normal;
    const normal = new THREE.Vector3();
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i),
        z = points.getZ(i),
        p = arcPoint(x, z);
      points.setXYZ(i, p.x, points.getY(i), p.z);
      if (normals) {
        const angle = x / ROUTE_RADIUS,
          scale = 1 - z / ROUTE_RADIUS;
        const nx = normals.getX(i) / scale,
          nz = normals.getZ(i);
        normal
          .set(
            Math.cos(angle) * nx - Math.sin(angle) * nz,
            normals.getY(i),
            Math.sin(angle) * nx + Math.cos(angle) * nz,
          )
          .normalize();
        normals.setXYZ(i, normal.x, normal.y, normal.z);
      }
    }
    geometry.applyMatrix4(toFrame.invert());
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    o.geometry = geometry;
    if (!old.userData.shared) old.dispose();
  });
}
const CART_LEFT = 0.52;
function gallery(parent, index, width) {
  const back = -8.2;
  const surface = new THREE.Group(),
    floorWidth = width + 0.16;
  parent.add(surface);
  // Continuous visitor plaza, with an open rear lane for future facilities.
  // No overhead frame or opaque wall between the player and the sky.
  box(surface, 0x83afa6, 0, 0.1, back - 2.5, floorWidth, 0.3, 6.6, 0.12);
  box(surface, 0xe9d5b6, 0, 0.28, back - 2.5, floorWidth, 0.07, 6.6, 0.05);
  // Retain the raised viewing walkway directly under the visitors and glass fence.
  // The larger facility plaza continues behind it, one shallow step lower.
  box(surface, 0x8aaea9, 0, 0.25, back, floorWidth, 0.5, 1.65, 0.08);
  box(surface, 0xe2eee5, 0, 0.53, back, floorWidth, 0.07, 1.65, 0.04);
  box(surface, 0xd2dfd3, 0, 0.4, back - 1.04, floorWidth, 0.13, 0.45, 0.04);
  box(surface, 0xc5dcd8, 0, 0.42, back + 0.82, floorWidth, 0.12, 0.07, 0.025);
  for (const z of [back - 1.6, back - 3.6])
    box(surface, 0xd9c9b0, 0, 0.318, z, floorWidth, 0.004, 0.025, 0.005);
  // Reserved footprint only: purchases/upgrade rules are not implemented here.
  parent.userData.facilityAnchors = [
    { x: width * 0.25, y: 0.32, z: back - 3.4, width: 1.5, depth: 1.15 },
  ];
  if (index % 2 === 0) {
    const bench = new THREE.Group();
    // Farther along the plaza: keep the backrest above the mountain/base seam.
    const point = arcPoint(-width * 0.27, back - 4.9);
    bench.position.set(point.x, 0.32, point.z);
    bench.rotation.y = (width * 0.27) / ROUTE_RADIUS;
    parent.add(bench);
    box(bench, 0x8abbb6, 0, 0.28, 0, 0.92, 0.08, 0.3, 0.045);
    box(bench, 0x9dc9bc, 0, 0.49, -0.12, 0.92, 0.25, 0.065, 0.03);
    for (const x of [-0.31, 0.31])
      cylinder(bench, 0x839e98, x, 0.13, 0, 0.035, 0.035, 0.26, 8);
    bench.traverse((o) => {
      if (o.isMesh) o.castShadow = o.receiveShadow = false;
    });
  }
  const glass = mesh(
    surface,
    new THREE.BoxGeometry(floorWidth - 0.1, 1.03, 0.025),
    new THREE.MeshStandardMaterial({
      color: 0x9ecce8,
      transparent: true,
      opacity: 0.11,
      roughness: 0.2,
      depthWrite: false,
    }),
    0,
    1.09,
    back + 0.8,
  );
  glass.castShadow = false;
  for (const x of [-width / 2, width / 2]) {
    cylinder(surface, 0xc0c9da, x, 1.23, back + 0.8, 0.03, 0.03, 1.4, 8);
  }
  box(surface, 0xdfe4ef, 0, 1.65, back + 0.8, floorWidth, 0.04, 0.05, 0.012);
  bendSurface(surface, parent);
  const festival = new THREE.Group();
  festival.userData.dynamic = true;
  parent.add(festival);
  parent.userData.festival = festival;
  for (const x of [-width * 0.4, width * 0.4]) {
    cylinder(festival, 0xf3e7c6, x, 1.3, back - 1.65, 0.025, 0.025, 2, 8);
    for (let k = 0; k < 2; k++)
      ball(
        festival,
        k ? 0xffbd51 : 0xf78caa,
        x + k * 0.18,
        2.3 + k * 0.2,
        back - 1.65,
        0.17,
        0.22,
        0.17,
      );
  }
  tube(
    festival,
    0xe9e9e5,
    [
      [-width * 0.4, 1.9, back - 1.65],
      [0, 1.6, back - 1.65],
      [width * 0.4, 1.9, back - 1.65],
    ],
    0.015,
  );
  for (let k = 0; k < 7; k++) {
    const x = (k / 6 - 0.5) * width * 0.8;
    mesh(
      festival,
      new THREE.ConeGeometry(0.14, 0.25, 3),
      mat([0xf77b8e, 0x60c8df, 0xffce62][k % 3]),
      x,
      1.55 + Math.abs(k - 3) * 0.08,
      back - 1.65,
    ).rotation.z = Math.PI;
  }
  batchStatic(festival);
  // Night zoo (Sunday): a warm string of paper lanterns over the visitor walk.
  const lanterns = new THREE.Group();
  lanterns.userData.dynamic = true;
  lanterns.visible = false;
  parent.add(lanterns);
  parent.userData.lanterns = lanterns;
  tube(
    lanterns,
    0x6b5a4a,
    [
      [-width * 0.45, 2.05, back - 1.65],
      [0, 1.75, back - 1.65],
      [width * 0.45, 2.05, back - 1.65],
    ],
    0.012,
  );
  const glow = new THREE.MeshBasicMaterial({ color: 0xffc35a });
  const glowPink = new THREE.MeshBasicMaterial({ color: 0xff8f7a });
  for (let k = 0; k < 7; k++) {
    const x = (k / 6 - 0.5) * width * 0.88,
      y = 1.72 + Math.abs(k - 3) * 0.09;
    const lamp = ball(lanterns, 0xffc35a, x, y - 0.12, back - 1.65, 0.12, 0.15, 0.12);
    lamp.material = k % 2 ? glowPink : glow;
    lamp.castShadow = false;
  }
  batchStatic(lanterns);
  const visitors = [],
    baseCount = index === 0 ? 6 : 7,
    // 2.9.8 · base row + 3 festival extras + fever extras
    // 2.12 · two full fever rows behind the fence: the crowd more than triples
    count = baseCount * 3 + 3;
  for (let j = 0; j < count; j++) {
    const v = visitor(j + index * 2);
    v.userData.festivalOnly = j >= baseCount && j < baseCount + 3;
    v.userData.feverOnly = j >= baseCount + 3;
    const feverRow = Math.floor((j - baseCount - 3) / baseCount),
      feverSlot = (j - baseCount - 3) % baseCount;
    // 2.13.5 · school trip: the first fever row is a class all day; 1 adult in 10
    v.userData.schoolRow = v.userData.feverOnly && feverRow === 0;
    v.userData.adult = j === 1 || j === 13; // two teachers, kept apart
    const point = v.userData.feverOnly
      ? arcPoint(
          ((feverSlot + 0.5 + (feverRow % 2) * 0.35) / baseCount - 0.5) * (width - 0.65),
          back + 0.3 + feverRow * 0.42,
        )
      : j >= baseCount
        ? // 2.13.5 · the 3 extras stand in the gaps, not behind someone
          arcPoint(
            ((2 * (j - baseCount) + 0.5) / (baseCount - 1) - 0.5) * (width - 0.65),
            back - 1.2,
          )
        : arcPoint(
            ((j % baseCount) / (baseCount - 1) - 0.5) * (width - 0.65),
            back - (j % 2) * 0.27,
          );
    v.position.set(point.x, 0.58, point.z);
    v.scale.setScalar(1);
    v.userData.homeX = v.position.x;
    v.userData.homeY = v.position.y;
    v.userData.homeZ = v.position.z;
    v.userData.baseScale = v.scale.x;
    parent.add(v);
    visitors.push(v);
  }
  parent.userData.visitors = visitors;
  if (index === 0 || index === 2) {
    // 2.14.15 · the cotton candy cart stands at the far left of the plaza (it used to sit on the
    // right, hidden by the cage tree and covering the school bus); the souvenir shop stays right
    const type = index === 0 ? "cotton" : "souvenir",
      along = index === 0 ? -width * CART_LEFT : width * 0.26,
      point = arcPoint(along, back - 3.4);
    const facility = facilityModel(type);
    facility.position.set(point.x, 0.32, point.z);
    facility.rotation.y = -along / ROUTE_RADIUS;
    parent.add(facility);
    const buyers = Array.from({ length: 2 }, (_, j) => {
      const v = visitor(j + index + 10);
      v.scale.setScalar(0.82);
      v.userData.dynamic = true;
      const item = purchaseItem(type);
      v.add(item);
      v.userData.purchase = item;
      batchStatic(v);
      parent.add(v);
      return v;
    });
    for (const v of visitors) {
      const item = purchaseItem(type);
      item.visible = false;
      v.add(item);
      v.userData.purchase = item;
    }
    parent.userData.facility = { type, model: facility, buyers, point, side: index === 0 ? 1 : -1 };
    if (index === 0) {
      // 2.14.2 · school trip: the bus parks on the plaza behind the crowd
      // far back on the plaza, small and hazed like the hills, so it sets the scene
      // without pulling the eye from the animals
      const bus = schoolBus(),
        bp = arcPoint(width * 0.4, back - 4.95);
      bus.position.set(bp.x, 0.32, bp.z);
      bus.scale.setScalar(0.66);
      tintObject(bus, 0xe6eef2, 0.08);
      bus.rotation.y = -(width * 0.4) / ROUTE_RADIUS;
      bus.visible = false;
      parent.add(bus);
      parent.userData.bus = bus;
      parent.userData.busPark = bus.position.clone();
    }
  }
  const piles = [];
  for (let j = 0; j < 5; j++) {
    const pile = new THREE.Group();
    pile.userData.dynamic = true;
    const spots =
      index === 3
        ? [
            [-0.32, 0.65],
            [0.29, 0.65],
            [0.3, -1.55],
            [0.24, -3.8],
            [-0.43, -4.5],
          ]
        : index === 5
          ? [
              [-0.31, 0.65],
              [0.3, 0.65],
              [0.28, -1.8],
              [-0.41, -2.8],
              [0.2, -4.4],
            ]
          : [
              [-0.32, 0.65],
              [0.29, 0.65],
              [-0.32, -1.8],
              [0.27, -2.55],
              [0, 0.65],
            ];
    const x = spots[j][0] * width,
      z = spots[j][1];
    pile.position.set(x, 0.05, z);
    ball(pile, 0x9b8871, 0, 0.1, 0, 0.24, 0.13, 0.21);
    ball(pile, 0xaa957b, 0, 0.24, -0.02, 0.17, 0.1, 0.15);
    ball(pile, 0xb5a082, 0.02, 0.34, -0.03, 0.08, 0.08, 0.075);
    batchStatic(pile);
    pile.visible = false;
    parent.add(pile);
    piles.push(pile);
  }
  parent.userData.piles = piles;
  // 2.12 · poop robot: a little mint vacuum that waits by the front fence
  const robot = new THREE.Group();
  robot.userData.dynamic = true;
  cylinder(robot, 0x5fd3b8, 0, 0.09, 0, 0.26, 0.28, 0.14, 20);
  cylinder(robot, 0x2f5f78, 0, 0.02, 0, 0.29, 0.29, 0.04, 20);
  ball(robot, 0xffffff, 0, 0.2, 0, 0.17, 0.14, 0.17);
  box(robot, 0x26313d, 0, 0.21, 0.15, 0.2, 0.08, 0.05, 0.03);
  ball(robot, 0x8ff7ff, -0.045, 0.215, 0.18, 0.025, 0.025, 0.015);
  ball(robot, 0x8ff7ff, 0.045, 0.215, 0.18, 0.025, 0.025, 0.015);
  cylinder(robot, 0x2f5f78, 0, 0.36, 0, 0.012, 0.012, 0.1, 6);
  ball(robot, 0xffcc33, 0, 0.42, 0, 0.035);
  batchStatic(robot);
  robot.userData.home = new THREE.Vector3(0.36 * width, 0.05, 0.95);
  robot.position.copy(robot.userData.home);
  robot.visible = false;
  parent.add(robot);
  parent.userData.robot = robot;
  const halo = torus(parent, 0xffca3c, 0, 0.04, 0.5, 1.15, 0.035);
  halo.material = new THREE.MeshBasicMaterial({
    color: 0xffd84d,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  halo.userData.dynamic = true;
  halo.castShadow = false;
  parent.userData.halo = halo;
}
function rock(parent, x, z, size = 0.5) {
  const kitRock = prop(
    parent,
    size > 0.45 ? "RockA" : "RockB",
    x,
    z,
    size * 1.7,
    x * 1.3 + z,
  );
  if (kitRock) return kitRock;
  const stone = mesh(
    parent,
    new THREE.IcosahedronGeometry(size, 1),
    mat(0xa5b4c5),
    x,
    size * 0.4,
    z,
  );
  stone.scale.set(1.3, 0.7, 0.9);
  return stone;
}
function addAnimal(g, type, index, j) {
  const width = SPECIES[index].width;
  const animal = animalModel(type);
  const scale = j === 0 ? 1.05 : 0.85 + (j % 3) * 0.06;
  animal.scale.setScalar(scale * 0.75);
  animal.position.set(
    j === 0
      ? (HABITAT_LAYOUTS[index].feedDock?.x ?? 0)
      : (j === 1 ? -1 : 1) * (width * 0.32),
    0,
    j === 0 ? (HABITAT_LAYOUTS[index].feedDock?.z ?? 0.2) : -1.8,
  );
  animal.userData.baseScale = scale * 0.75;
  animal.userData.groundY = 0.035 - new THREE.Box3().setFromObject(animal).min.y;
  g.add(animal);
  if (type === "lion") {
    const mouth = new THREE.Group();
    ball(mouth, 0x4e2532, 0, -0.27, 0.8, 0.21, 0.2, 0.055);
    ball(mouth, 0xee7184, 0, -0.37, 0.855, 0.12, 0.06, 0.018);
    for (const x of [-0.12, 0.12]) {
      const fang = mesh(
        mouth,
        new THREE.ConeGeometry(0.035, 0.09, 10),
        mat(0xfff9de),
        x,
        -0.18,
        0.86,
      );
      fang.rotation.z = Math.PI;
    }
    batchStatic(mouth);
    mouth.userData.dynamic = true;
    animal.userData.head.add(mouth);
    animal.userData.roarMouth = mouth;
    const at = animal.userData.mouthAt;
    if (at) mouth.position.set(at[0], at[1] + 0.29, at[2] - 0.8);
  }
  const head = animal.userData.head;
  if (index === 3 && animal.userData.hat) animal.userData.hat.visible = false;
  attachAccessory(head, index);
  animal.userData.headRest = head.position.clone();
  for (const leg of animal.userData.legs || [])
    leg.userData.rest = leg.position.clone();
  const mouth = new THREE.Group();
  mouth.userData.dynamic = true;
  mouth.visible = false;
  const mouthZ =
    index === 0
      ? 0.795
      : index === 3
        ? 0.568
        : index === 2
          ? 0.573
          : index === 1
            ? 0.617
            : 0.558;
  ball(
    mouth,
    0x593d3b,
    0,
    index === 0 ? -0.28 : -0.25,
    mouthZ,
    index === 0 ? 0.13 : 0.105,
    0.055,
    0.018,
  );
  ball(
    mouth,
    0xe68e8a,
    0,
    index === 0 ? -0.3 : -0.27,
    mouthZ + 0.018,
    0.065,
    0.018,
    0.012,
  );
  const mouthAt = animal.userData.mouthAt;
  if (mouthAt)
    mouth.position.set(
      mouthAt[0],
      mouthAt[1] - (index === 0 ? -0.28 : -0.25),
      mouthAt[2] - mouthZ,
    );
  batchStatic(mouth);
  head.add(mouth);
  animal.userData.eatingMouth = mouth;
  if (index === 2) {
    // 2.8.17 · long purple giraffe tongue for the show (grows from the mouth along +Y)
    const tongue = new THREE.Group();
    tongue.userData.dynamic = true;
    tongue.visible = false;
    const at = animal.userData.mouthAt || [0, -0.25, mouthZ];
    tongue.position.set(at[0], at[1] - 0.04, at[2] + 0.02);
    const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.25, 4, 12), mat(0xc9a6f2, 0.4));
    tip.position.y = 0.165;
    tip.scale.z = 0.6;
    tongue.add(tip);
    head.add(tongue);
    animal.userData.tongue = tongue;
  }
  const meal = new THREE.Group();
  meal.userData.dynamic = true;
  meal.position.fromArray(FEEDING[index].point);
  // Food rests on the ground (giraffe: on top of its feeding pole). No serving tray.
  if (index !== 2) meal.position.y = index === 5 ? 0.09 : 0.03;
  if (index === 2) {
    // 2.8.11: lower and a little to the side so the pole never covers the face
    meal.position.set(0.32, 1.22, 0.38);
    meal.scale.setScalar(animal.userData.baseScale);
    g.add(meal);
  }
  if (index === 5) {
    const p = HABITAT_LAYOUTS[index].mealPoint;
    meal.position.set(p.x, p.y, p.z);
    meal.scale.setScalar(animal.userData.baseScale);
    g.add(meal);
  } else if (index !== 2) animal.add(meal);
  if (index === 5) {
    const ripple = mesh(
      meal,
      new THREE.RingGeometry(0.24, 0.26, 20),
      new THREE.MeshBasicMaterial({ color: 0xdafaff, side: THREE.DoubleSide }),
      0,
      0.055,
      0,
    );
    ripple.rotation.x = -Math.PI / 2;
    ripple.userData.dynamic = true;
    const drops = Array.from({ length: 4 }, () => {
      const drop = ball(meal, 0xb9f3ff, 0, 0.1, 0, 0.035, 0.06, 0.035);
      drop.userData.dynamic = true;
      return drop;
    });
    animal.userData.washRipple = ripple;
    animal.userData.washDrops = drops;
  }
  if (index === 2) {
    cylinder(meal, 0x9f7954, 0, -1.0, -0.12, 0.05, 0.07, 2.0, 8);
    box(meal, 0xc69b64, 0, -0.06, 0, 0.52, 0.1, 0.42, 0.08);
  }
  const mealFood = new THREE.Group();
  mealFood.userData.dynamic = true;
  meal.add(mealFood);
  animal.userData.meal = meal;
  animal.userData.mealFood = mealFood;
  animal.userData.mealSlot = createFoodSlot(mealFood, sharedMealFood);
  batchStatic(meal);
  meal.visible = false;
  return animal;
}
function prepareAnimal(animal) {
  const head = animal.userData.head;
  batchStatic(head);
  head.userData.dynamic = true;
  batchStatic(animal);
  animal.userData.dynamic = true;
  freezeStatic(animal);
}
function pondSurface(g, color, x, z, sx, sz, y = 0.035, rim = true) {
  const water = ball(g, color, x, y, z, sx, 0.065, sz);
  water.material = water.material.clone();
  water.material.roughness = 0.24;
  // Jelly depth without a costly transmission / screen-space refraction pass.
  water.material.transparent = true;
  water.material.opacity = 0.88;
  water.material.depthWrite = false;
  water.castShadow = false;
  const bed = ball(g, 0x569caa, x, y - 0.025, z, sx * 0.98, 0.035, sz * 0.98);
  bed.castShadow = false;
  if (rim) {
    // Soft pebble rim so water reads as a place, not a decal.
    const count = Math.round(((sx + sz) * Math.PI) / 0.32);
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      const s = 0.075 + ((k * 7) % 3) * 0.018;
      ball(
        g,
        k % 3 ? 0xc6ccd8 : 0xb3bac9,
        x + Math.cos(a) * (sx + 0.05),
        0.085,
        z + Math.sin(a) * (sz + 0.05),
        s,
        s * 0.6,
        s,
      );
    }
  }
  water.userData.cleanColor = new THREE.Color(color);
  water.userData.dynamic = true;
  (g.userData.waterSurfaces ??= []).push(water);
  g.userData.waterAnchor = new THREE.Vector3(x, 0.3, z);
  return water;
}
// Pastel biome per pen. The lighter "stage" under the feeding spot keeps the animal the clearest
// thing on screen; props stay at the back and sides so they frame it instead of competing.
const BIOMES = [
  { ground: 0xe8b69b, stage: 0xeecbb1 }, // lion: peach savanna sand
  { ground: 0x87cc65, stage: 0xa5dc78 }, // zebra: grassland
  { ground: 0xaecd68, stage: 0xc3dc89 }, // giraffe: dry savanna
  { ground: 0x60c98b, stage: 0x86dba1 }, // capybara: lush wetland
  { ground: 0xb5b4aa, stage: 0xcfcec0 }, // hyrax: rocky outcrop
  { ground: 0x4ab78e, stage: 0x7ad0a3 }, // raccoon: forest floor
];
function enclosure(type, index) {
  const g = new THREE.Group(),
    width = PEN_WIDTHS[index],
    front = 1.55,
    biome = BIOMES[index];
  // Sector-shaped ground shares its radius with the tram and adjacent habitats.
  const surface = new THREE.Group();
  g.add(surface);
  const island = prop(surface, "GroundTile", 0, -3.05);
  if (island) {
    island.scale.set(width - 0.06, 1, 10.2);
    island.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.color.setHex(biome.ground);
      }
    });
  } else
    box(surface, biome.ground, 0, -0.12, -3.05, width - 0.06, 0.28, 10.2, 0.6);
  // The open floor is deliberately quiet; no pale disc competing with the animal.
  const layout = HABITAT_LAYOUTS[index];
  g.userData.layoutAudit = {
    props: [],
    ponds: layout.ponds,
    feedDock: layout.feedDock ?? null,
  };
  for (const [category, name, x, z, scale] of layout.props) {
    const item =
      category === "tree"
        ? tree(g, x, z, scale, name)
        : category === "rock"
          ? rock(g, x, z, scale)
          : prop(g, name, x, z, scale);
    if (item) {
      const b = new THREE.Box3().setFromObject(item);
      // 2.14 · remember tree canopies so nobody stands hidden behind one
      if (category === "tree") {
        const canopy = b.clone();
        canopy.min.y += (b.max.y - b.min.y) * 0.45;
        (g.userData.treeBoxes ||= []).push(canopy);
      }
      g.userData.layoutAudit.props.push({
        name: name || "Rock",
        min: b.min.toArray(),
        max: b.max.toArray(),
      });
    }
  }
  if (layout.showRock) {
    const r = layout.showRock,
      ledge = rock(g, r.x, r.z, r.size),
      b = new THREE.Box3().setFromObject(ledge);
    g.userData.showRock = {
      x: r.x,
      z: r.z,
      top: Math.max(0.12, b.max.y),
      rx: (b.max.x - b.min.x) / 2,
      rz: (b.max.z - b.min.z) / 2,
      radius: Math.max(
        0.25,
        Math.min(b.max.x - b.min.x, b.max.z - b.min.z) * 0.42,
      ),
    };
    g.userData.layoutAudit.props.push({
      name: "ShowRock",
      min: b.min.toArray(),
      max: b.max.toArray(),
    });
  }
  for (const p of layout.ponds) pondSurface(g, p.color, p.x, p.z, p.rx, p.rz);
  shadow(g, 0, 0.035, 0.15, 3.5, 2.3, 0.12);
  if (!hasPond(index)) {
    const trough = new THREE.Group();
    trough.position.set(width * 0.32, 0.15, -0.95);
    g.add(trough);
    box(trough, 0x8fb3c4, 0, -0.1, 0, 0.94, 0.08, 0.62, 0.1);
    for (const side of [-1, 1]) {
      box(trough, 0xe2ebf1, side * 0.43, 0, 0, 0.12, 0.3, 0.62, 0.06);
      box(trough, 0xe2ebf1, 0, 0, side * 0.25, 0.8, 0.3, 0.12, 0.06);
    }
    const water = box(trough, 0x6fcdef, 0, 0.18, 0, 0.7, 0.025, 0.38, 0.08);
    water.material = water.material.clone();
    water.userData.dynamic = true;
    g.userData.waterSurfaces = [water];
    g.userData.waterAnchor = new THREE.Vector3(width * 0.32, 0.5, -0.95);
  }
  g.userData.grass = reactiveGrass(g, width);
  gallery(g, index, width);
  // One low front fence with sparse posts and a single rail: frames the pen without hiding the animal.
  const posts = Math.max(2, Math.round(width / 1.75));
  for (let j = 0; j <= posts; j++) {
    const x = -width / 2 + 0.15 + (j * (width - 0.3)) / posts;
    if (Math.abs(x) < 0.9) continue;
    if (!prop(surface, "FencePost", x, front)) {
      cylinder(surface, 0xc98e5a, x, 0.23, front, 0.075, 0.085, 0.46, 12);
      ball(surface, 0xf2c48a, x, 0.46, front, 0.1, 0.085, 0.1);
    }
  }
  tube(
    surface,
    0xdba46c,
    [
      [-width / 2 + 0.15, 0.24, front],
      [width / 2 - 0.15, 0.24, front],
    ],
    0.05,
  );
  // A single soft hedge on the left edge: neighbouring pens share it (no double fences).
  box(surface, 0x72af84, -width / 2, 0.12, -3.3, 0.28, 0.26, 9.4, 0.13);
  bendSurface(surface, g);
  const count = 1,
    animals = [];
  for (let j = 0; j < count; j++) {
    animals.push(addAnimal(g, type, index, j));
  }
  g.userData.animals = animals;
  g.userData.animal = animals[0];
  g.userData.type = type;
  g.userData.index = index;
  g.userData.width = width;
  return g;
}

const sharedMealFood = createSharedModelFactory((key) => {
  const food = foodModel(key);
  batchStatic(food);
  freezeStatic(food);
  return food;
});

export function foodModel(type, raw = false) {
  const g = new THREE.Group();
  if (type === "fillet" || type === "fish") {
    const make = (color, marks) => {
      const part = new THREE.Group();
      g.add(part);
      box(part, 0xc19a64, 0, 0.09, 0, 1.0, 0.04, 0.04, 0.02);
      for (let j = 0; j < 3; j++) {
        const chunk = new THREE.Group();
        chunk.userData.dynamic = true;
        part.add(chunk);
        chunk.position.x = (j - 1) * 0.25;
        box(chunk, color, 0, 0.13, 0, 0.22, 0.17, 0.3, 0.075);
        if (marks)
          for (const z of [-0.06, 0.06])
            box(chunk, 0x8a5537, 0, 0.219, z, 0.18, 0.008, 0.022, 0.005);
        (part.userData.chunks ||= []).push(chunk);
      }
      return part;
    };
    if (type === "fillet") {
      const raw = make(0xf39aaa, false);
      g.userData.chunks = raw.userData.chunks;
    } else {
      const pink = make(0xf39aaa, false),
        cooked = make(0xffbc57, true),
        burnt = make(0x34313a, true);
      g.userData.fishVariants = { raw: pink, cooked, burnt };
      pink.visible = raw;
      cooked.visible = !raw;
      burnt.visible = false;
      g.userData.chunks = cooked.userData.chunks;
    }
    return g;
  }
  if (type === "chicken" || type === "raw-chicken") {
    // Two plump drumsticks; the meat colour shows raw / golden / burnt on the grill.
    const isRaw = type === "raw-chicken" || raw;
    const meat = new THREE.Group();
    g.add(meat);
    const parts = [];
    for (const [x, z, r] of [
      [-0.14, 0.05, 0.4],
      [0.15, -0.06, -0.5],
    ]) {
      const leg = new THREE.Group();
      leg.position.set(x, 0, z);
      leg.rotation.y = r;
      meat.add(leg);
      parts.push(ball(leg, isRaw ? 0xf7c9b4 : 0xd98a3c, 0, 0.13, 0, 0.2, 0.13, 0.15));
      box(leg, 0xfff6e6, 0.24, 0.12, 0, 0.17, 0.05, 0.05, 0.025);
      ball(leg, 0xfff6e6, 0.33, 0.12, 0.03, 0.045);
      ball(leg, 0xfff6e6, 0.33, 0.12, -0.03, 0.045);
    }
    g.userData.palette = { raw: 0xf7c9b4, ready: 0xd98a3c, burnt: 0x302b28 };
    g.userData.meatParts = parts;
    return g;
  }
  // 2.9 · corn: one cob, kernels darken on the grill; flips over halfway
  if (type === "corn" || type === "raw-corn") {
    const cob = new THREE.Group();
    g.add(cob);
    const isRaw = type === "raw-corn" || raw;
    const body = ball(cob, isRaw ? 0xffd23f : 0xf2a93a, 0, 0.16, 0, 0.42, 0.14, 0.14);
    const rows = [];
    for (let k = -3; k <= 3; k++)
      rows.push(ball(cob, isRaw ? 0xffe066 : 0xffbf4a, k * 0.1, 0.27, 0, 0.05, 0.03, 0.1));
    for (const [z, r] of [[0.1, 0.5], [-0.1, -0.5]]) {
      const husk = ball(cob, 0x7cc95b, -0.42, 0.16, z, 0.2, 0.05, 0.08);
      husk.rotation.y = r;
    }
    g.userData.palette = { raw: 0xffd23f, ready: 0xf2a93a, burnt: 0x3a2f26 };
    g.userData.meatParts = [body];
    g.userData.cob = cob;
    return g;
  }
  // 2.9 · carrots: two whole carrots on the board turn into sticks as you chop
  if (type === "carrot" || type === "raw-carrot") {
    const whole = new THREE.Group(),
      sticks = new THREE.Group();
    g.add(whole, sticks);
    for (const [x, z, r] of [[-0.06, -0.09, 0.2], [0.05, 0.1, -0.15]]) {
      const c = mesh(whole, new THREE.ConeGeometry(0.085, 0.62, 12), mat(0xff8a2a), x, 0.1, z);
      c.rotation.z = Math.PI / 2;
      c.rotation.y = r;
      ball(whole, 0x5fbf45, x - 0.33, 0.12, z + r * 0.15, 0.09, 0.04, 0.06);
    }
    for (let k = 0; k < 6; k++) {
      const st = box(sticks, k % 2 ? 0xef6b16 : 0xff8a2a, ((k % 3) - 1) * 0.12, 0.08 + Math.floor(k / 3) * 0.06, (Math.floor(k / 3) - 0.5) * 0.14, 0.06, 0.06, 0.28, 0.02);
      st.rotation.y = 0.3 + k * 0.25;
    }
    const chopped = type === "carrot" && !raw;
    whole.visible = !chopped;
    sticks.visible = chopped;
    g.userData.carrot = { whole, sticks };
    return g;
  }
  if (type === "cookie") {
    const c = cylinder(g, 0xd99a55, 0, 0.1, 0, 0.2, 0.2, 0.07, 20);
    c.rotation.x = 0.25;
    for (const [x, z] of [[-0.08, 0.04], [0.07, -0.05], [0.02, 0.09], [-0.03, -0.1]])
      ball(g, 0x5a3420, x, 0.15, z, 0.03, 0.015, 0.03);
    return g;
  }
  if (type === "fruit") {
    // Smoothie ingredients: an apple, a banana and berries in a little pile.
    ball(g, 0xf0524f, -0.13, 0.14, 0.02, 0.15, 0.14, 0.15);
    box(g, 0x6b4b2d, -0.13, 0.3, 0.02, 0.02, 0.07, 0.02, 0.01);
    ball(g, 0x7cc657, -0.08, 0.31, 0.02, 0.06, 0.025, 0.035);
    const banana = mesh(
      g,
      new THREE.TorusGeometry(0.17, 0.055, 8, 16, Math.PI * 0.9),
      mat(0xffd84d),
      0.12,
      0.08,
      -0.02,
    );
    banana.rotation.set(Math.PI / 2, 0, 0.6);
    for (const [x, z] of [
      [0.05, 0.16],
      [0.13, 0.18],
      [0.09, 0.25],
    ])
      ball(g, 0x8c5bd6, x, 0.07, z, 0.055);
    return g;
  }
  if (type === "smoothie" || type.startsWith?.("smoothie-")) {
    // A tall cup with a straw: readable at tray size. 2.10.3: colour per fruit.
    const [body, foam] = {
      "smoothie-banana": [0xffd84a, 0xfff1a8],
      "smoothie-apple": [0xff6b6f, 0xffc2c4],
      "smoothie-orange": [0xffa12e, 0xffd49a],
    }[type] || [0xff8fb8, 0xffe6ef];
    cylinder(g, 0xffffff, 0, 0.2, 0, 0.16, 0.12, 0.4, 18);
    cylinder(g, body, 0, 0.22, 0, 0.145, 0.11, 0.34, 18);
    ball(g, foam, 0, 0.4, 0, 0.14, 0.04, 0.14);
    const straw = cylinder(g, 0x55c6e8, 0.05, 0.52, 0, 0.018, 0.018, 0.34, 8);
    straw.rotation.z = -0.25;
    ball(g, 0x8c5bd6, -0.05, 0.43, 0.04, 0.04);
    return g;
  }
  if (type === "raw-fish") type = "fish";
  const kitName =
    type === "fish"
      ? raw
        ? "FoodFishRaw"
        : "FoodFish"
      : type === "fillet"
        ? "FoodFillet"
        : type === "vegetables"
          ? raw
            ? "FoodVegetablesRaw"
            : "FoodVegetables"
          : type === "hay"
            ? "FoodHay"
            : null;
  if (kitName && KIT[kitName]) {
    const food = prop(g, kitName, 0, 0);
    if (type === "fish" && raw) {
      const cooked = prop(g, "FoodFish", 0, 0);
      const burnt = prop(g, "FoodFish", 0, 0);
      burnt.traverse((o) => {
        if (o.isMesh) {
          o.material = o.material.clone();
          o.material.color.setHex(0x39343e);
        }
      });
      cooked.visible = burnt.visible = false;
      g.userData.fishVariants = { raw: food, cooked, burnt };
    }
    return g;
  }
  if (type === "fillet") {
    for (let j = 0; j < 3; j++)
      box(g, 0xffc1a0, (j - 1) * 0.18, 0.08, 0, 0.16, 0.11, 0.4, 0.065);
    return g;
  }
  if (type === "fish") {
    ball(g, raw ? 0x61b8cc : 0xd9a449, 0, 0.13, 0, 0.43, 0.14, 0.19);
    const tail = mesh(
      g,
      new THREE.ConeGeometry(0.2, 0.33, 3),
      mat(raw ? 0x4b98bd : 0x9c6e32),
      -0.43,
      0.13,
      0,
    );
    tail.rotation.z = Math.PI / 2;
    ball(g, 0x183342, 0.25, 0.24, 0.02, 0.025);
    if (!raw)
      for (let i = -1; i < 2; i++)
        box(g, 0x81552e, i * 0.14, 0.26, 0, 0.025, 0.01, 0.24, 0.005);
    return g;
  }
  if (type === "vegetables") {
    for (let j = 0; j < 5; j++) {
      const piece = box(
        g,
        j % 2 ? 0xf9a226 : 0x75c748,
        ((j % 3) - 1) * 0.2,
        0.1 + Math.floor(j / 3) * 0.1,
        ((j % 2) - 0.5) * 0.18,
        raw ? 0.16 : 0.18,
        0.15,
        raw ? 0.5 : 0.2,
        0.04,
      );
      piece.rotation.y = j * 0.6;
    }
    return g;
  }
  if (type === "salad") {
    cylinder(g, 0x70c5e7, 0, 0.1, 0, 0.36, 0.26, 0.16, 24);
    for (let j = 0; j < 7; j++)
      ball(
        g,
        j % 2 ? 0x53b745 : 0x9bd44c,
        Math.cos(j) * 0.22,
        0.2,
        Math.sin(j) * 0.2,
        0.15,
        0.07,
        0.12,
      );
    for (let j = 0; j < 3; j++)
      ball(g, 0xf48645, (j - 1) * 0.15, 0.25, 0, 0.055);
    return g;
  }
  if (type === "steak") {
    const outer = ball(g, 0xefc7a2, 0, 0.07, 0, 0.4, 0.1, 0.31);
    outer.rotation.y = -0.23;
    const meat = ball(
      g,
      raw ? 0xe54f69 : 0xab552c,
      0.015,
      0.11,
      -0.012,
      0.35,
      0.075,
      0.265,
    );
    meat.rotation.y = -0.23;
    g.userData.meat = meat;
    ball(g, 0xf5dfb8, -0.18, 0.16, 0.11, 0.065, 0.018, 0.07);
    const marks = new THREE.Group();
    g.add(marks);
    for (let i = -1; i <= 2; i++) {
      const stripe = box(
        marks,
        0x76442e,
        i * 0.115,
        0.18,
        -0.035,
        0.027,
        0.009,
        0.35,
        0.01,
      );
      stripe.rotation.y = -0.32;
    }
    marks.visible = !raw;
    g.userData.marks = marks;
  } else if (type === "leaves") {
    for (let i = 0; i < 5; i++) {
      const leaf = ball(
        g,
        [0x41b526, 0x79d93d, 0x238e29][i % 3],
        (i - 2) * 0.09,
        0.08 + i * 0.023,
        (i % 2) * 0.1 - 0.07,
        0.13,
        0.055,
        0.37,
      );
      leaf.rotation.y = (i - 2) * 0.36;
      tube(
        g,
        0xc4f099,
        [
          [(i - 2) * 0.09, 0.13 + i * 0.023, -0.25],
          [(i - 2) * 0.09, 0.15 + i * 0.023, 0.3],
        ],
        0.009,
      );
    }
    const tie = new THREE.Group();
    for (const z of [-0.06, 0.015])
      tube(
        tie,
        0xd4a05b,
        [
          [-0.3, 0.13, z],
          [0, 0.26, z],
          [0.3, 0.13, z],
        ],
        0.018,
      );
    tie.visible = !raw;
    g.add(tie);
    g.userData.tie = tie;
  } else {
    box(g, 0xe5b135, 0, 0.17, 0, 0.62, 0.29, 0.4, 0.06);
    for (let i = 0; i < 16; i++)
      tube(
        g,
        i % 2 ? 0xf1d48b : 0xcda252,
        [
          [-0.3 + random() * 0.6, 0.31, -0.2],
          [-0.3 + random() * 0.6, 0.32, 0.2],
        ],
        0.009,
      );
    for (const x of [-0.16, 0.16])
      box(g, 0xb39860, x, 0.325, 0, 0.025, 0.012, 0.42, 0.005);
  }
  return g;
}

// 2.7 · Chef Rat: a small clay guest in a chef hat. Body, tail and hat move
// separately so the idle can bounce, wag and float the hat.
function makeChefRat() {
  const root = new THREE.Group(),
    body = new THREE.Group(),
    head = new THREE.Group(),
    tail = new THREE.Group(),
    hat = new THREE.Group();
  const grey = 0xb4bdc8,
    light = 0xdfe5ea,
    pink = 0xf4a3b4;
  root.add(body);
  ball(body, grey, 0, 0.2, 0, 0.16, 0.19, 0.2);
  ball(body, light, 0, 0.18, 0.1, 0.11, 0.13, 0.1);
  for (const side of [-1, 1]) {
    ball(body, pink, side * 0.08, 0.03, 0.09, 0.045, 0.03, 0.06);
    ball(body, grey, side * 0.13, 0.25, 0.08, 0.04, 0.07, 0.04);
  }
  head.position.set(0, 0.43, 0.03);
  body.add(head);
  ball(head, grey, 0, 0, 0, 0.15, 0.135, 0.145);
  ball(head, light, 0, -0.035, 0.11, 0.075, 0.06, 0.075);
  ball(head, pink, 0, -0.02, 0.19, 0.028);
  for (const side of [-1, 1]) {
    ball(head, 0x26323d, side * 0.062, 0.03, 0.118, 0.024);
    ball(head, 0xffffff, side * 0.056, 0.042, 0.137, 0.009);
    ball(head, grey, side * 0.125, 0.11, -0.01, 0.08, 0.08, 0.03);
    ball(head, pink, side * 0.125, 0.11, 0.014, 0.054, 0.054, 0.018);
    ball(head, 0xffa7b8, side * 0.09, -0.04, 0.11, 0.025, 0.018, 0.01);
  }
  tail.position.set(0, 0.1, -0.17);
  body.add(tail);
  for (let k = 0; k < 7; k++)
    ball(tail, pink, 0, Math.sin(k * 0.45) * 0.08, -k * 0.045, 0.022 - k * 0.0018);
  hat.position.set(0, 0.12, -0.01);
  head.add(hat);
  cylinder(hat, 0xffffff, 0, 0.045, 0, 0.085, 0.085, 0.09);
  for (const [x, z] of [
    [0, 0],
    [0.065, 0.03],
    [-0.065, 0.03],
    [0, -0.06],
  ])
    ball(hat, 0xffffff, x, 0.13, z, 0.07);
  root.userData = { body, head, tail, hat, dynamic: true };
  root.traverse((o) => {
    o.userData.dynamic = true;
    if (o.isMesh) o.castShadow = true;
  });
  root.visible = false;
  return root;
}
function spinTrick(animal, u) {
  const ease = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
  animal.position.y += Math.sin(Math.min(1, u) * Math.PI) * 1.15;
  animal.rotation.y += ease * Math.PI * 2;
  const land = Math.max(0, 1 - Math.abs(u - 0.97) * 12);
  animal.scale.y *= 1 - land * 0.18;
  animal.scale.x *= 1 + land * 0.1;
}
export async function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 2;
  skyCanvas.height = 256;
  const skyContext = skyCanvas.getContext("2d"),
    skyGradient = skyContext.createLinearGradient(0, 0, 0, 256);
  skyGradient.addColorStop(0, "#39bdff");
  skyGradient.addColorStop(0.55, "#87dcff");
  skyGradient.addColorStop(1, "#d2f3ff");
  skyContext.fillStyle = skyGradient;
  skyContext.fillRect(0, 0, 2, 256);
  scene.background = new THREE.CanvasTexture(skyCanvas);
  scene.background.colorSpace = THREE.SRGBColorSpace;
  const daySky = scene.background;
  // Night zoo sky: deep blue with a warm horizon glow.
  const nightCanvas = document.createElement("canvas");
  nightCanvas.width = 2;
  nightCanvas.height = 256;
  const nightContext = nightCanvas.getContext("2d"),
    nightGradient = nightContext.createLinearGradient(0, 0, 0, 256);
  nightGradient.addColorStop(0, "#1b2a5c");
  nightGradient.addColorStop(0.6, "#3d4f8f");
  nightGradient.addColorStop(1, "#f0a87a");
  nightContext.fillStyle = nightGradient;
  nightContext.fillRect(0, 0, 2, 256);
  const nightSky = new THREE.CanvasTexture(nightCanvas);
  nightSky.colorSpace = THREE.SRGBColorSpace;
  let nightMode = false;
  scene.fog = new THREE.Fog(0xb9ecff, 35, 95);
  const camera = new THREE.PerspectiveCamera(43, 9 / 16, 0.1, 100);
  camera.layers.enable(1); // Color instances; shadow instances use layer 2.
  camera.position.set(0, 7.0, 13.6);
  camera.lookAt(0, 1.15, 0);
  const hemi = new THREE.HemisphereLight(0xeaf5f0, 0x8ab5b2, 1.5);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3e2, 2.3);
  sun.position.set(-7, 13, 7);
  sun.castShadow = true;
  sun.shadow.camera.layers.enable(2);
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -13;
  sun.shadow.camera.right = 13;
  sun.shadow.camera.top = 12;
  sun.shadow.camera.bottom = -12;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 50;
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.0002;
  sun.shadow.radius = 1.5;
  sun.shadow.intensity = 0.65;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x9bcbc9, 0.3);
  fill.position.set(6, 4, 3);
  scene.add(fill);
  // Warm rim light from behind the pens: separates the animals' silhouettes from the ground.
  const rim = new THREE.DirectionalLight(0xf7e5c8, 0.35);
  rim.position.set(1, 6, -10);
  scene.add(rim);
  const ground = mesh(
    scene,
    new THREE.PlaneGeometry(160, 34),
    mat(0x62be94),
    0,
    -0.31,
    0,
  );
  ground.rotation.x = -Math.PI / 2;
  // Soft, low hills sit beyond the far trees. One unlit batch, no shadow pass.
  const backdrop = new THREE.Group();
  backdrop.userData.dynamic = true;
  scene.add(backdrop);
  const mountains = new THREE.Group();
  const mountainPaint = new THREE.MeshBasicMaterial({ vertexColors: true });
  const mountainProfile = [
    [0, 0],
    [1, 0],
    [0.95, 0.16],
    [0.74, 0.48],
    [0.45, 0.79],
    [0.18, 0.96],
    [0, 1],
  ];
  for (const [x, y, z, w, h, d, tint] of [
    [-8, -2.8, -24, 5.5, 2.5, 2.5, 0x8bbfc7],
    [-0.6, -2.8, -26, 6.0, 2.85, 2.8, 0x9ac7cf],
    [7, -2.8, -24.5, 5.8, 2.5, 2.5, 0x8fc3ca],
  ]) {
    const shape = new THREE.LatheGeometry(
      mountainProfile.map((p) => new THREE.Vector2(...p)),
      20,
    );
    const positions = shape.attributes.position,
      colors = new Float32Array(positions.count * 3);
    const low = new THREE.Color(tint),
      high = low.clone().lerp(new THREE.Color(0xc0dfe4), 0.3),
      color = new THREE.Color();
    for (let i = 0; i < positions.count; i++) {
      color
        .copy(low)
        .lerp(high, positions.getY(i))
        .toArray(colors, i * 3);
    }
    shape.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const hill = new THREE.Mesh(shape, mountainPaint);
    hill.position.set(x, y, z);
    hill.scale.set(w, h, d);
    mountains.add(hill);
  }
  batchStatic(mountains);
  backdrop.add(mountains);
  // Distant trees have smaller silhouettes, fewer details and a light cool paint.
  // The unlit material keeps their shadows from competing with foreground characters.
  const distantPaint = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    vertexColors: true,
  });
  for (let i = 0; i < 11; i++) {
    const distant = prop(
      backdrop,
      "TreeDistant",
      (i - 5) * 3.3,
      -15.5 - (i % 3) * 0.4,
      0.48 + (i % 3) * 0.07,
    );
    distant?.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = o.receiveShadow = false;
        o.material = distantPaint;
      }
    });
  }
  batchStatic(backdrop);
  const clouds = [];
  const cloudPaint = new THREE.MeshBasicMaterial({ color: 0xf4faff });
  for (const [x, y, z, s, speed] of [
    [-3.7, 1.6, -20, 1.1, 0.055],
    [0.2, 3.15, -21, 1.05, 0.04],
    [3.0, 2.4, -20, 0.95, 0.048],
  ]) {
    const cloud = new THREE.Group();
    cloud.position.set(x, y, z);
    cloud.userData = { dynamic: true, originX: x, driftSpeed: speed };
    for (let j = -1; j < 2; j++) {
      const c = ball(
        cloud,
        0xffffff,
        j * s * 0.5,
        (0.2 - Math.abs(j) * 0.2) * s,
        0,
        s * 0.7,
        s * 0.35,
        s * 0.35,
      );
      c.material = cloudPaint;
      c.castShadow = false;
      c.receiveShadow = false;
    }
    batchStatic(cloud);
    scene.add(cloud);
    clouds.push(cloud);
  }
  const stations = SPECIES.map((s, i) => enclosure(s.id, i));
  stations.forEach((g) => {
    g.position.z = -0.8;
    scene.add(g);
  });
  // 2.13.6 · school-trip lollipops are real 3D candy in five colours. A kid at
  // the fence throws each one over the rail; it spins through the air and lands
  // on the same ground spots the tap targets use.
  const CANDY_COLORS = [0xff5fa2, 0x4fb6ff, 0xffd23f, 0x5fd37a, 0xa47bff],
    candyHead = new THREE.CylinderGeometry(0.08, 0.08, 0.035, 22),
    candyStick = new THREE.CylinderGeometry(0.013, 0.013, 0.2, 6),
    candyMats = CANDY_COLORS.map((color) => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const x = c.getContext("2d");
      x.fillStyle = "#" + color.toString(16).padStart(6, "0");
      x.fillRect(0, 0, 128, 128);
      x.strokeStyle = "#ffffff";
      x.lineWidth = 9;
      x.lineCap = "round";
      x.beginPath();
      for (let t = 0; t < 1; t += 0.01) {
        const a = t * Math.PI * 5,
          r = 4 + t * 58;
        x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      }
      x.stroke();
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      const cap = new THREE.MeshStandardMaterial({ map, roughness: 0.35 });
      return [mat(color, 0.35), cap, cap];
    });
  stations.forEach((g) => {
    const items = [];
    for (let k = 0; k < 10; k++) {
      const pop = new THREE.Group();
      pop.userData.dynamic = true;
      const head = new THREE.Mesh(candyHead, candyMats[k % CANDY_COLORS.length]);
      head.castShadow = true;
      pop.add(head);
      const stick = new THREE.Mesh(candyStick, mat(0xfbf7ee, 0.5));
      stick.rotation.z = Math.PI / 2;
      stick.position.x = 0.17;
      stick.castShadow = true;
      pop.add(stick);
      pop.scale.setScalar(2.1);
      pop.visible = false;
      g.add(pop);
      items.push(pop);
    }
    g.userData.candy = { items, shown: -1 };
  });
  function candySpot(g, k) {
    const spot = g.userData.piles[k % 5].position,
      ring = Math.floor(k / 5),
      a = k * 2.4;
    return new THREE.Vector3(
      spot.x + Math.cos(a) * (0.16 + ring * 0.2),
      0.07,
      spot.z + Math.sin(a) * (0.12 + ring * 0.16),
    );
  }
  // 2.14 · the first time the tram stops at a cage, anyone whose standing spot is
  // hidden behind a tree canopy (from the real camera) steps sideways to a clear spot.
  const clearRay = new THREE.Ray(),
    clearHit = new THREE.Vector3(),
    clearPoint = new THREE.Vector3();
  function clearBehindTrees(state) {
    if (state.mode !== "playing" || state.travel > 0 || state.tourLift) return;
    const g = stations[state.station];
    // 2.14.8 · read-only: never recompute the cage's matrices here (the frame does that once,
    // after every cage is placed); wait until the cage is on screen and the camera has landed
    if (!g || g.userData.treeClear || !g.userData.treeBoxes || !g.parent || mapBlend > 0.01) return;
    g.userData.treeClear = true;
    const eye = g.worldToLocal(camera.position.clone());
    const hidden = (x, v) =>
      [0.55, 1.15].some((h) => {
        clearPoint.set(x, v.userData.homeY + h, v.position.z);
        clearRay.origin.copy(eye);
        clearRay.direction.subVectors(clearPoint, eye).normalize();
        const far = eye.distanceTo(clearPoint);
        return g.userData.treeBoxes.some(
          (box) => clearRay.intersectBox(box, clearHit) && eye.distanceTo(clearHit) < far,
        );
      });
    // ...and keeps a little gap from the others in its row so nobody stacks up
    const crowded = (x, v) =>
      g.userData.visitors.some(
        (o) => o !== v && Math.abs(o.userData.homeX - x) < 0.42 && Math.abs(o.position.z - v.position.z) < 0.3,
      );
    g.userData.visitors.forEach((v) => {
      const x0 = v.userData.homeX;
      if (!hidden(x0, v)) return;
      const box = g.userData.treeBoxes.find((b) => x0 >= b.min.x - 1.5 && x0 <= b.max.x + 1.5),
        side = box && x0 < (box.min.x + box.max.x) / 2 ? -1 : 1;
      for (let d = 0.15; d < 3; d += 0.15)
        for (const s of [side, -side])
          if (!hidden(x0 + s * d, v) && !crowded(x0 + s * d, v)) {
            v.userData.homeX = x0 + s * d;
            return;
          }
    });
  }
  // 2.14.2 · school trip: the bus drives in at the start of the day, the door opens,
  // the class climbs out one by one and walks to the fence, then the lion roars hello.
  const BUS_DRIVE = 2.2,
    BUS_DOOR = 2.5,
    RIDE_GAP = 0.45,
    RIDE_SPEED = 1.7,
    doorPoint = new THREE.Vector3(),
    busEye = new THREE.Vector3();
  let extrasFailed = false,
    busRides = null,
    busStart = null,
    roarCue = false;
  function rideOrder(g) {
    // the teachers lead the way out and close the line
    const school = g.userData.visitors
      .map((v, j) => j)
      .filter((j) => {
        const v = g.userData.visitors[j];
        return !v.userData.feverOnly || v.userData.schoolRow;
      });
    const teachers = school.filter((j) => g.userData.visitors[j].userData.adult);
    const kids = school.filter((j) => !g.userData.visitors[j].userData.adult);
    return [teachers[0], ...kids, ...teachers.slice(1)].filter((j) => j !== undefined);
  }
  function updateBus(time, state, clock) {
    const g = stations[0],
      bus = g.userData.bus;
    if (!bus) return;
    const on = !!state.schoolTrip && state.mode === "playing";
    if (!on) {
      bus.visible = false;
      busRides = null;
      busStart = null;
      g.userData.welcomeAt = 0;
      return;
    }
    // 2.14.6 · the bus waits for the day to start (after Prep time), so nothing covers it
    if (busStart === null && !state.inPrep) busStart = time;
    bus.visible = busStart !== null;
    clock = busStart === null ? -1 : time - busStart;
    busClock = clock;
    // face the long side to the camera when this cage is on screen
    if (state.station === 0 && g.parent && mapBlend < 0.01) {
      busEye.copy(camera.position);
      g.worldToLocal(busEye);
      bus.rotation.y = Math.atan2(busEye.x - g.userData.busPark.x, busEye.z - g.userData.busPark.z);
    }
    const k = Math.min(1, clock / BUS_DRIVE),
      ease = 1 - Math.pow(1 - k, 3),
      back = 6 * (1 - ease);
    bus.position.copy(g.userData.busPark);
    bus.position.x += Math.cos(bus.rotation.y) * back;
    bus.position.z -= Math.sin(bus.rotation.y) * back;
    const stop = clock - BUS_DRIVE;
    bus.position.y = 0.32 + (stop > 0 && stop < 0.5 ? Math.sin((stop / 0.5) * Math.PI) * 0.06 : 0);
    const open = clock > BUS_DOOR;
    bus.userData.door.closed.forEach((m) => (m.visible = !open));
    bus.userData.door.opening.visible = open;
    // the door, on the ground in the cage's own space
    doorPoint.set(-0.98, 0, 1.12);
    bus.updateMatrix();
    doorPoint.applyMatrix4(bus.matrix);
    doorPoint.y = 0.32;
    if (!busRides && busStart !== null) {
      busRides = new Map();
      rideOrder(g).forEach((j, n) => busRides.set(j, BUS_DOOR + 0.3 + n * RIDE_GAP));
    }
    if (!busRides) return;
    let last = 0;
    busRides.forEach((start, j) => {
      const v = g.userData.visitors[j],
        d = Math.hypot(v.userData.homeX - doorPoint.x, v.userData.homeZ - doorPoint.z);
      last = Math.max(last, start + d / RIDE_SPEED);
    });
    if (!g.userData.welcomeAt && clock > last + 0.4) {
      g.userData.welcomeAt = time;
      roarCue = true;
    }
  }
  // Where a bus rider is: null once they reached their spot (normal crowd from then on).
  let busClock = -1;
  function busRide(i, j, v, state) {
    if (i !== 0 || !state.schoolTrip || state.mode !== "playing") return null;
    const clock = busClock;
    // everyone rides the bus: until it arrives, the class is out of sight
    if (!busRides || !busRides.has(j))
      return busRides || v.userData.feverOnly && !v.userData.schoolRow
        ? null
        : { x: v.userData.homeX, z: v.userData.homeZ, y: v.userData.homeY, crowd: { dx: 0, walking: false, hidden: true, hey: -1, dir: 0 } };
    const t = clock - busRides.get(j),
      dx = v.userData.homeX - doorPoint.x,
      dz = v.userData.homeZ - doorPoint.z,
      dur = Math.hypot(dx, dz) / RIDE_SPEED;
    if (t >= dur + 0.9) return null;
    if (t >= dur) return { x: v.userData.homeX, z: v.userData.homeZ, y: v.userData.homeY, crowd: { dx: 0, walking: false, hidden: false, hey: t - dur, dir: 0 } };
    const u = Math.max(0, t) / dur;
    return {
      x: doorPoint.x + dx * u,
      z: doorPoint.z + dz * u,
      y: doorPoint.y + (v.userData.homeY - doorPoint.y) * u,
      crowd: { dx: 0, walking: t >= 0, hidden: t < 0, hey: -1, dir: Math.sign(dx) || 1 },
    };
  }
  function welcomeAge(i, time) {
    const at = i === 0 && stations[0].userData.welcomeAt;
    const age = at ? time - at : -1;
    return age >= 0 && age < 1.6 ? age : -1;
  }
  function updateCandy(time, state) {
    const live = state.meta?.live;
    stations.forEach((g, i) => {
      const c = g.userData.candy,
        n = live && state.mode === "playing" ? Math.min(c.items.length, live.pile(i)) : 0;
      if (c.shown >= 0 && n > c.shown) {
        const kids = g.userData.visitors.filter((v) => v.visible && !v.userData.exitAge);
        for (let k = c.shown; k < n; k++) {
          const item = c.items[k],
            thrower = kids.length ? kids[(k * 7 + i) % kids.length] : null;
          item.userData.from = thrower
            ? thrower.position.clone().add(new THREE.Vector3(0, 0.9 * (thrower.userData.height || 1.25), 0))
            : candySpot(g, k).add(new THREE.Vector3(0, 2.2, -1.5));
          item.userData.t0 = time + (k - c.shown) * 0.18;
          if (thrower) thrower.userData.throwAt = item.userData.t0;
        }
      } else if (c.shown < 0) c.items.forEach((item) => (item.userData.t0 = -99));
      c.shown = n;
      c.items.forEach((item, k) => {
        item.visible = k < n && time >= (item.userData.t0 ?? -99);
        if (!item.visible) return;
        const to = candySpot(g, k),
          u = (time - item.userData.t0) / 0.85;
        if (u < 1 && item.userData.from) {
          item.position.lerpVectors(item.userData.from, to, u);
          item.position.y += Math.sin(u * Math.PI) * 1.1;
          item.rotation.set(u * 9, k, u * 5);
        } else {
          const b = Math.max(0, time - item.userData.t0 - 0.85);
          item.position.copy(to);
          item.position.y += 0.07 + Math.abs(Math.sin(b * 14)) * 0.08 * Math.exp(-b * 7);
          item.rotation.set(0.75, ((k % 3) - 1) * 0.5, 0.15); // propped up so the swirl faces the camera
        }
      });
    });
  }
  const chefRat = makeChefRat(),
    ratSpot = new THREE.Vector3(),
    ratHead = new THREE.Vector3();
  chefRat.scale.setScalar(1.8);
  scene.add(chefRat);
  let ratDoneAt = -1;
  // Front corner of the pen, near the tram: the trees stand further back.
  const RAT_SIDE = [1, -1, 1, -1, 1, 1];
  function updateChefRat(time, state) {
    const r = state.rat;
    if (!r || state.mode !== "playing") {
      chefRat.visible = false;
      ratDoneAt = -1;
      return;
    }
    const g = stations[r.station],
      side = RAT_SIDE[r.station];
    g.updateWorldMatrix(true, false);
    g.localToWorld(ratSpot.set(side * PEN_WIDTHS[r.station] * 0.36, 0.06, 0.42));
    chefRat.position.copy(ratSpot);
    g.getWorldQuaternion(chefRat.quaternion);
    chefRat.rotateY(-side * 0.45);
    const { body, tail, hat } = chefRat.userData;
    let hop = 0,
      squash = 0,
      lift = 0;
    if (r.done) {
      if (ratDoneAt < 0) ratDoneAt = time;
      const k = time - ratDoneAt;
      hop = Math.max(0, Math.sin(Math.min(1, k / 0.8) * Math.PI)) * 0.55;
      lift = Math.min(1, k / 0.5) * 0.35;
      body.rotation.y = k * 9;
      chefRat.visible = k < 1.7;
      tail.rotation.y = Math.sin(time * 18) * 0.8;
    } else {
      chefRat.visible = true;
      body.rotation.y = 0;
      // Idle: bounce for a beat, then stand and wag the tail.
      const u = time % 3.4;
      if (u < 1.7) {
        const b = Math.abs(Math.sin(u * Math.PI * 2.35));
        hop = b * 0.07;
        squash = (1 - b) * 0.12;
        tail.rotation.y = Math.sin(time * 5) * 0.2;
      } else tail.rotation.y = Math.sin(time * 11) * 0.75;
      tail.rotation.x = -0.2 + Math.sin(time * 3) * 0.1;
    }
    body.position.y = hop;
    body.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6);
    // The hat floats on its own beat.
    hat.position.y = 0.12 + 0.03 + Math.sin(time * 3.6) * 0.03 + lift;
    hat.rotation.z = Math.sin(time * 1.8) * 0.08;
  }
  function ratAnchor() {
    if (!chefRat.visible) return null;
    chefRat.userData.head.getWorldPosition(ratHead);
    ratHead.y += 0.75;
    return project(ratHead);
  }
  // Curved rails cross in front of the enclosures, disappearing at both screen edges.
  for (const zOffset of [0, 0.7]) {
    const pts = [];
    for (let i = 0; i <= 50; i++) {
      const x = -15 + i * 0.6;
      pts.push([
        x,
        0.015,
        1.15 + zOffset + ROUTE_RADIUS - Math.sqrt(ROUTE_RADIUS ** 2 - x * x),
      ]);
    }
    tube(scene, 0x566f84, pts, 0.055);
    tube(
      scene,
      0xd4e5f3,
      pts.map((p) => [p[0], p[1] + 0.045, p[2]]),
      0.027,
    );
  }
  const sleepers = new THREE.Group();
  sleepers.position.z = ROUTE_RADIUS + 1.5;
  scene.add(sleepers);
  for (let i = -28; i <= 28; i++) {
    const angle = (i * 0.55) / ROUTE_RADIUS;
    const sleeper = box(
      sleepers,
      0x9d8571,
      ROUTE_RADIUS * Math.sin(angle),
      -0.025,
      -ROUTE_RADIUS * Math.cos(angle),
      0.16,
      0.075,
      1.12,
      0.02,
    );
    sleeper.rotation.y = -angle;
  }
  batchStatic(sleepers);
  sleepers.userData.dynamic = true;
  const kitchen = new THREE.Group();
  scene.add(kitchen);
  const woodTexture = await new THREE.TextureLoader().loadAsync(
    "./assets/maple-counter.webp",
  );
  woodTexture.colorSpace = THREE.SRGBColorSpace;
  woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
  woodTexture.repeat.set(1.2, 1.2);
  woodTexture.anisotropy = Math.min(
    8,
    renderer.capabilities.getMaxAnisotropy(),
  );
  const wood = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: woodTexture,
    roughness: 0.72,
  });
  box(kitchen, 0x238acf, 0, 0.35, 5.4, 6.05, 1.5, 6.8, 0.3);
  box(kitchen, 0x478fcf, 0, 0.5, 8.75, 5.9, 0.2, 0.08, 0.02);
  box(kitchen, 0xf76752, 0, 1.18, 5.4, 6.15, 0.34, 6.95, 0.3);
  box(kitchen, 0x8dd9f4, 0, 1.37, 5.4, 6.12, 0.12, 6.9, 0.28);
  box(kitchen, 0xf76752, 0, 1.38, 1.98, 6.16, 0.27, 0.18, 0.09);
  box(kitchen, 0xffffff, 0, 1.52, 1.98, 6.2, 0.055, 0.22, 0.03);
  // Side rails and the little mint carriage corners frame the first-person view.
  for (const s of [-1, 1]) {
    box(kitchen, 0x5aa6e2, s * 2.66, 1.65, 2.6, 0.14, 0.45, 1.4, 0.07);
    ball(kitchen, 0xffd144, s * 2.66, 1.9, 1.98, 0.12);
    tube(
      kitchen,
      0xf7fafc,
      [
        [s * 2.66, 1.88, 1.98],
        [s * 2.66, 1.88, 3.3],
      ],
      0.05,
    );
  }
  // Ingredient shelf, cooking worktop and serving runner are distinct quiet zones.
  box(kitchen, 0xd7f2fa, 0, 1.445, 5.05, 3.78, 0.025, 1.15, 0.2);
  box(kitchen, 0xbae7f7, -0.12, 1.446, 6.95, 4.05, 0.026, 1.55, 0.2);
  // Grill: enamel housing, dark grate, a visible steak and a pair of brass dials.
  const grill = new THREE.Group();
  grill.position.set(-1.12, 1.51, 7.0);
  grill.scale.setScalar(0.64);
  kitchen.add(grill);
  if (!prop(grill, "GrillBase", 0, 0)) {
    box(grill, 0xf2705f, 0, 0.17, 0, 1.74, 0.36, 1.57, 0.26);
    box(grill, 0xfff1e2, 0, 0.38, 0, 1.67, 0.12, 1.53, 0.2);
    box(grill, 0x2d3a4a, 0, 0.44, 0, 1.48, 0.08, 1.32, 0.16);
    for (let i = -5; i <= 5; i++)
      box(grill, 0x5c7080, i * 0.125, 0.5, 0, 0.035, 0.04, 1.25, 0.012);
    for (const x of [-0.51, 0.51]) {
      const dial = cylinder(grill, 0xd8b074, x, 0.15, 0.815, 0.1, 0.1, 0.06);
      dial.rotation.x = Math.PI / 2;
      ball(grill, 0xf4d99b, x, 0.16, 0.855, 0.035);
    }
    for (const x of [-0.97, 0.97])
      box(grill, 0x223d52, x, 0.3, 0, 0.21, 0.09, 0.62, 0.055);
  }
  let steak = foodModel("steak", true);
  steak.scale.setScalar(1.2);
  steak.position.set(0, 0.51, 0);
  steak.rotation.y = -0.2;
  grill.add(steak);
  const steam = [];
  for (let i = 0; i < 7; i++) {
    const puff = ball(
      grill,
      0xf9f4dc,
      (random() - 0.5) * 0.6,
      0.85 + random() * 0.6,
      (random() - 0.5) * 0.5,
      0.07,
      0.12,
      0.06,
    );
    puff.material = new THREE.MeshBasicMaterial({
      color: 0xfff5dc,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    puff.castShadow = false;
    steam.push(puff);
  }
  // Produce crate, deliberately separated from the grill and the hay bale.
  const crate = new THREE.Group();
  crate.position.set(0, 1.5, 5.3);
  crate.scale.setScalar(0.72);
  kitchen.add(crate);
  const produce = new THREE.Group();
  produce.userData.dynamic = true;
  crate.add(produce);
  if (!prop(crate, "ProduceCrate", 0, 0)) {
    box(crate, 0xc98e5a, 0, 0.04, 0, 1.12, 0.1, 1.18, 0.08);
    for (const x of [-0.56, 0.56])
      for (let i = 0; i < 3; i++)
        box(crate, 0xe0a86a, x, 0.13 + i * 0.11, 0, 0.07, 0.085, 1.2, 0.035);
    for (const z of [-0.56, 0.56])
      for (let i = 0; i < 3; i++)
        box(crate, 0xe0a86a, 0, 0.13 + i * 0.11, z, 1.16, 0.085, 0.065, 0.035);
  }
  for (let i = 0; i < 6; i++) {
    const leaves = foodModel("leaves", true);
    leaves.position.set(
      ((i % 2) - 0.5) * 0.29,
      0.2 + Math.floor(i / 2) * 0.045,
      (Math.floor(i / 2) - 1) * 0.23,
    );
    leaves.rotation.y = (random() - 0.5) * 1.5;
    leaves.scale.setScalar(0.84);
    produce.add(leaves);
  }
  const rawTray = new THREE.Group();
  rawTray.position.set(-1.1, 1.5, 5.3);
  kitchen.add(rawTray);
  box(rawTray, 0xfffaf2, 0, 0.04, 0, 1.1, 0.07, 0.8, 0.18);
  let rawMeat = foodModel("steak", true);
  rawMeat.position.y = 0.09;
  rawMeat.userData.dynamic = true;
  rawTray.add(rawMeat);
  const ingredientModels = INGREDIENTS.map((item) => {
    const holder = new THREE.Group();
    holder.userData.dynamic = true;
    kitchen.add(holder);
    box(holder, 0xf4fcff, 0, 0.04, 0, 0.76, 0.08, 0.8, 0.16);
    const food = foodModel(
      item.food === "fish" ? "raw-fish" : item.food === "smoothie" ? "fruit" : item.food,
      true,
    );
    food.position.y = 0.1;
    food.scale.setScalar(item.food === "hay" ? 0.64 : 0.75);
    holder.add(food);
    batchStatic(holder);
    return holder;
  });
  const binder = new THREE.Group();
  binder.position.set(0.12, 1.51, 6.85);
  binder.scale.setScalar(0.74);
  kitchen.add(binder);
  box(binder, 0xd9a46d, 0, 0.04, 0, 1.22, 0.08, 1.15, 0.18);
  box(binder, 0xf7e1bd, 0, 0.09, 0, 1.12, 0.025, 1.03, 0.14);
  let bundle = foodModel("leaves", true);
  bundle.position.y = 0.11;
  bundle.scale.setScalar(1.25);
  bundle.userData.dynamic = true;
  binder.add(bundle);
  cylinder(binder, 0xd3b47d, 0.47, 0.2, -0.39, 0.08, 0.08, 0.22, 16);
  const knife = new THREE.Group();
  knife.userData.dynamic = true;
  binder.add(knife);
  box(knife, 0xd7e8ee, 0.25, 0.38, 0, 0.04, 0.24, 0.52, 0.025);
  box(knife, 0x397c99, 0.25, 0.38, 0.38, 0.07, 0.1, 0.27, 0.025);
  const spoon = new THREE.Group();
  spoon.userData.dynamic = true;
  binder.add(spoon);
  cylinder(spoon, 0x98724b, 0.1, 0.36, 0, 0.025, 0.025, 0.55, 10);
  ball(spoon, 0xcb9f65, 0.1, 0.11, 0, 0.09, 0.035, 0.13);
  // Blender: glass jug on a mint base. The jug fills and the blade spins while blending.
  const blender = new THREE.Group();
  // 2.9.8 · kept out of the kitchen batch so it can be hidden before smoothie day
  blender.userData.dynamic = true;
  blender.position.set(1.08, 1.5, 6.95);
  blender.scale.set(0.62, 0.62, 1.24);
  kitchen.add(blender);
  box(blender, 0x58c7b8, 0, 0.12, 0, 0.62, 0.24, 0.62, 0.12);
  cylinder(blender, 0xfff6e3, 0.2, 0.13, 0.32, 0.05, 0.05, 0.04, 12).rotation.x = Math.PI / 2;
  const jug = cylinder(blender, 0xdff6ff, 0, 0.58, 0, 0.27, 0.22, 0.68, 20);
  jug.material = new THREE.MeshStandardMaterial({
    color: 0xe8f8ff,
    transparent: true,
    opacity: 0.45,
    roughness: 0.15,
  });
  cylinder(blender, 0x2a7fb5, 0, 0.95, 0, 0.29, 0.29, 0.07, 20);
  const blendFill = cylinder(blender, 0xff8fb8, 0, 0.34, 0, 0.24, 0.2, 0.2, 20);
  blendFill.userData.dynamic = true;
  blendFill.material = blendFill.material.clone(); // tinted per fruit (2.10.3)
  const FRUIT_TINT = { banana: 0xffd84a, apple: 0xff6b6f, orange: 0xffa12e, "smoothie-banana": 0xffd84a, "smoothie-apple": 0xff6b6f, "smoothie-orange": 0xffa12e, smoothie: 0xff8fb8 };
  const blade = new THREE.Group();
  blade.position.y = 0.3;
  blade.userData.dynamic = true;
  blender.add(blade);
  box(blade, 0xb9c8d2, 0, 0, 0, 0.32, 0.02, 0.05, 0.01);
  box(blade, 0xb9c8d2, 0, 0, 0, 0.05, 0.02, 0.32, 0.01);
  // one finished cup per flavour; the ready one waits beside the blender
  const blenderCups = {};
  for (const flavour of ["smoothie", "smoothie-banana", "smoothie-apple", "smoothie-orange"]) {
    const cup = foodModel(flavour);
    cup.position.set(0.5, 0, 0.12);
    cup.scale.set(1.1, 0.55, 1.1);
    cup.userData.dynamic = true;
    cup.visible = false;
    blender.add(cup);
    blenderCups[flavour] = cup;
  }
  const hay = new THREE.Group();
  hay.position.set(1.1, 1.5, 5.3);
  hay.scale.setScalar(0.65);
  kitchen.add(hay);
  if (!prop(hay, "HayBale", 0, 0)) {
    box(hay, 0xf2c34e, 0, 0.27, 0, 1.12, 0.52, 0.9, 0.22);
    for (let i = 0; i < 36; i++) {
      const z = -0.42 + random() * 0.84;
      tube(
        hay,
        i % 2 ? 0xf2d58a : 0xc69746,
        [
          [-0.54, 0.5 + random() * 0.015, z],
          [0, 0.55 + random() * 0.015, z + 0.02],
          [0.54, 0.5 + random() * 0.015, z],
        ],
        0.008,
      );
    }
    for (const x of [-0.29, 0.29]) {
      box(hay, 0xa88d57, x, 0.557, 0, 0.048, 0.014, 0.88, 0.005);
      box(hay, 0xa88d57, x, 0.28, 0.46, 0.048, 0.5, 0.018, 0.005);
    }
    for (let i = 0; i < 7; i++)
      tube(
        hay,
        0xe8c779,
        [
          [-0.45, 0.2 + i * 0.04, 0.46],
          [0.45, 0.2 + i * 0.04, 0.46],
        ],
        0.009,
      );
    for (let i = 0; i < 26; i++) {
      const y = 0.04 + i * 0.017;
      tube(
        hay,
        i % 3 ? 0xe8c779 : 0xc99845,
        [
          [-0.5 + random() * 0.05, y, 0.485],
          [0, y + 0.009, 0.491],
          [0.5 - random() * 0.04, y, 0.485],
        ],
        0.007,
      );
    }
    for (const x of [-0.29, 0.29])
      box(hay, 0x9f8551, x, 0.28, 0.5, 0.045, 0.5, 0.018, 0.005);
  }
  // Shallow rectangular holding trays sit on the enclosure side.
  // 2.10: two trays to start; the Trays upgrade shows the 3rd and 4th.
  const plateFoods = [],
    plateAnchors = [],
    trayGroups = [];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.9,
      z = 3.14,
      tray = new THREE.Group();
    tray.userData.dynamic = true;
    kitchen.add(tray);
    trayGroups.push(tray);
    box(tray, 0x258fc3, x, 1.46, z, 0.9, 0.025, 1.18, 0.03);
    box(tray, 0x90b8d0, x, 1.52, z, 0.84, 0.1, 1.04, 0.07);
    box(tray, 0xeaf7ff, x, 1.58, z, 0.76, 0.06, 0.94, 0.06);
    box(tray, 0xc6e4ef, x, 1.62, z, 0.64, 0.015, 0.75, 0.05);
    for (const side of [-1, 1])
      box(tray, 0xf6fcff, x + side * 0.37, 1.65, z, 0.05, 0.1, 0.9, 0.02);
    for (const side of [-1, 1])
      box(tray, 0xf6fcff, x, 1.65, z + side * 0.44, 0.74, 0.1, 0.05, 0.02);
    batchStatic(tray);
    tray.userData.baseX = x;
    const food = new THREE.Group();
    food.position.set(x, 1.66, z);
    kitchen.add(food);
    plateFoods.push(food);
    plateAnchors.push(new THREE.Vector3(x, 1.65, z));
  }
  // 2.10.4 · trays sit centred with gaps; when one is added the set slides apart and stays centred
  const plateLocal = plateAnchors.map((v) => v.clone()),
    trayX = [0, 0, 0, 0],
    trayPop = [1, 1, 1, 1];
  let trayLayoutN = 0;
  const TRAY_GAP = { 1: 0.3, 2: 0.34, 3: 0.2, 4: 0.06 };
  function layoutTrays(n, dt) {
    const pitch = 0.9 + (TRAY_GAP[n] ?? 0.06),
      first = trayLayoutN === 0;
    for (let i = 0; i < 4; i++) {
      const target = (i - (n - 1) / 2) * pitch,
        base = trayGroups[i].userData.baseX;
      if (first || i >= trayLayoutN) {
        // a new tray pops up in its place; the first layout snaps
        if (!first && i < n && i >= trayLayoutN) trayPop[i] = 0;
        trayX[i] = target;
      } else trayX[i] += (target - trayX[i]) * Math.min(1, dt * 6);
      trayPop[i] = Math.min(1, trayPop[i] + dt * 3);
      const pop = 1 - Math.pow(1 - trayPop[i], 3),
        dx = trayX[i] - base;
      trayGroups[i].position.x = dx;
      trayGroups[i].scale.setScalar(Math.max(0.001, pop));
      plateFoods[i].position.x = trayX[i];
      plateAnchors[i].copy(plateLocal[i]);
      plateAnchors[i].x = trayX[i];
      plateAnchors[i].applyMatrix4(kitchenRest);
    }
    trayLayoutN = n;
  }
  // Small useful details stay at the edges of the worktop.
  // The utensil pot makes room for the food launcher once it is bought.
  const potGroup = new THREE.Group();
  potGroup.userData.dynamic = true;
  kitchen.add(potGroup);
  const pot = cylinder(potGroup, 0xffffff, 2.56, 1.71, 5.87, 0.16, 0.13, 0.43);
  torus(potGroup, 0xfff3d5, 2.56, 1.93, 5.87, 0.14, 0.026);
  for (let i = 0; i < 3; i++) {
    const handle = cylinder(
      potGroup,
      0xb88851,
      2.49 + i * 0.065,
      2.07,
      5.87,
      0.022,
      0.028,
      0.48,
      8,
    );
    handle.rotation.z = (i - 1) * 0.14;
  }
  box(kitchen, 0xe6bd78, -2.62, 1.51, 6.85, 0.21, 0.09, 1.08, 0.08);
  batchStatic(potGroup);
  // ---- Upgrade machines: bought automation is visible on the tram itself.
  // Food launcher: spring cannon on the counter corner; aims at the hungry animal.
  const launcher = new THREE.Group();
  launcher.position.set(1.66, 1.5, 6.45);
  launcher.scale.set(0.82, 0.82, 1.64); // undo the kitchen's z squash so it stays round
  launcher.userData.dynamic = true;
  launcher.visible = false;
  kitchen.add(launcher);
  cylinder(launcher, 0x2a7fb5, 0, 0.07, 0, 0.3, 0.34, 0.14, 20);
  cylinder(launcher, 0xeaf7ff, 0, 0.16, 0, 0.24, 0.27, 0.05, 20);
  const turret = new THREE.Group();
  turret.position.y = 0.2;
  turret.userData.dynamic = true;
  launcher.add(turret);
  ball(turret, 0x3ba4e0, 0, 0.12, 0, 0.17, 0.14, 0.17);
  const barrel = new THREE.Group();
  barrel.position.y = 0.14;
  barrel.rotation.x = -0.75;
  barrel.userData.dynamic = true;
  turret.add(barrel);
  const tubeBody = cylinder(barrel, 0xfff3d5, 0, 0, -0.2, 0.11, 0.13, 0.42, 18);
  tubeBody.rotation.x = Math.PI / 2;
  const mouth = torus(barrel, 0xffb848, 0, 0, -0.42, 0.115, 0.03);
  const spring = new THREE.Group();
  spring.userData.dynamic = true;
  barrel.add(spring);
  for (let k = 0; k < 3; k++)
    torus(spring, 0xf2c34e, 0, 0, -0.06 - k * 0.11, 0.135, 0.022);
  batchStatic(launcher);
  // Grill timer: a kitchen timer with a lifter arm that moves cooked meat to a tray.
  const timerRig = new THREE.Group();
  timerRig.position.set(-1.86, 1.58, 7.05);
  timerRig.scale.set(0.72, 0.72, 1.44);
  timerRig.userData.dynamic = true;
  timerRig.visible = false;
  kitchen.add(timerRig);
  ball(timerRig, 0xff8a3d, 0, 0.2, 0, 0.19, 0.19, 0.19);
  cylinder(timerRig, 0xfff6e3, 0, 0.2, -0.17, 0.13, 0.13, 0.04, 18).rotation.x =
    Math.PI / 2;
  ball(timerRig, 0xff8a3d, 0, 0.42, 0, 0.06, 0.04, 0.06);
  const timerHand = new THREE.Group();
  timerHand.position.set(0, 0.2, -0.2);
  timerHand.userData.dynamic = true;
  timerRig.add(timerHand);
  box(timerHand, 0x31465c, 0, 0.05, 0, 0.022, 0.1, 0.01, 0.005);
  const lifter = new THREE.Group();
  lifter.position.set(0.16, 0.3, 0);
  lifter.userData.dynamic = true;
  timerRig.add(lifter);
  box(lifter, 0x8aa3b5, 0.3, 0, 0, 0.6, 0.07, 0.09, 0.03);
  box(lifter, 0x5c7080, 0.62, -0.05, 0, 0.07, 0.14, 0.22, 0.02);
  ball(lifter, 0x31465c, 0, 0, 0, 0.06);
  batchStatic(timerRig);
  const machineFire = { launcher: -9, timer: -9 },
    machineQueue = new Set();
  // ---- 2.10 · food box crate: rides in along the rail and parks on the tram's front rim ----
  // 2.10.4 · the crate rides a little flatbed tram car (red and cream, like ours) on the rail
  const crateCart = new THREE.Group();
  crateCart.userData.dynamic = true;
  crateCart.visible = false;
  crateCart.scale.set(1, 1, 2); // undo the kitchen's z squash
  kitchen.add(crateCart);
  box(crateCart, 0xe2533f, 0, 0.11, 0, 0.78, 0.07, 0.5, 0.03); // deck
  for (const sz of [-1, 1]) box(crateCart, 0xfff1d6, 0, 0.115, sz * 0.255, 0.8, 0.04, 0.02, 0.008); // cream stripes
  box(crateCart, 0xb83a2b, 0, 0.065, 0, 0.6, 0.05, 0.36, 0.02); // chassis
  for (const sx of [-1, 1]) box(crateCart, 0x8a9aa6, sx * 0.44, 0.1, 0, 0.08, 0.03, 0.06, 0.01); // couplers
  const cartWheels = [];
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const wheel = new THREE.Group();
      wheel.userData.dynamic = true;
      wheel.position.set(sx * 0.26, 0.06, sz * 0.25);
      crateCart.add(wheel);
      cylinder(wheel, 0x37414d, 0, 0, 0, 0.06, 0.06, 0.04, 14).rotation.x = Math.PI / 2;
      cylinder(wheel, 0xfff1d6, 0, 0, sz * 0.022, 0.025, 0.025, 0.012, 10).rotation.x = Math.PI / 2;
      box(wheel, 0xfff1d6, 0, 0.035, sz * 0.024, 0.016, 0.03, 0.006, 0.003); // spoke mark shows the roll
      cartWheels.push(wheel);
    }
  const foodCrate = new THREE.Group();
  foodCrate.userData.dynamic = true;
  foodCrate.position.y = 0.17;
  crateCart.add(foodCrate);
  const crateBody = new THREE.Group();
  crateBody.userData.dynamic = true;
  foodCrate.add(crateBody);
  // simple stand-in until prop_food_crate.glb (Blender) arrives
  const crateFallback = new THREE.Group();
  crateFallback.userData.dynamic = true;
  crateBody.add(crateFallback);
  box(crateFallback, 0xd9a868, 0, 0.2, 0, 0.6, 0.4, 0.42, 0.02);
  const crateLid = new THREE.Group();
  crateLid.userData.dynamic = true;
  crateLid.position.set(0, 0.42, 0);
  crateBody.add(crateLid);
  const lidFallback = box(crateLid, 0xc89a5e, 0, 0.012, 0, 0.62, 0.025, 0.44, 0.01);
  new GLTFLoader()
    .loadAsync(new URL("./assets/models/prop_food_crate.glb", import.meta.url).href)
    .then((gltf) => {
      const wood = woodTexture.clone();
      wood.repeat.set(1, 1);
      wood.needsUpdate = true;
      const tint = { crate_slat: 0xf6dcc0, crate_post: 0xbf8a55 };
      const meshes = [];
      gltf.scene.traverse((o) => o.isMesh && meshes.push(o));
      for (const o of meshes) {
        const m = o.material,
          name = m.name || "";
        o.material = tint[name]
          ? new THREE.MeshStandardMaterial({ map: wood, color: tint[name], roughness: 0.82 })
          : new THREE.MeshStandardMaterial({ color: m.color, roughness: m.roughness ?? 0.7 });
        o.castShadow = false;
        o.userData.dynamic = true;
        const lid = o.name.startsWith("crate_lid") || o.parent?.name?.startsWith("crate_lid");
        o.updateWorldMatrix(true, false);
        const placed = o.matrixWorld.clone();
        o.removeFromParent();
        o.matrixAutoUpdate = true;
        placed.decompose(o.position, o.quaternion, o.scale);
        if (lid) {
          o.position.y -= 0.42;
          crateLid.add(o);
        } else crateBody.add(o);
      }
      crateFallback.visible = false;
      lidFallback.visible = false;
      crateBody.add(numeral); // keep the numeral drawn after the wood
      invalidated = true;
    })
    .catch((error) => console.warn("[models] prop_food_crate.glb not loaded; using stand-in", error));
  const numeralCanvas = document.createElement("canvas");
  numeralCanvas.width = 256;
  numeralCanvas.height = 96;
  const numeralTexture = new THREE.CanvasTexture(numeralCanvas);
  numeralTexture.colorSpace = THREE.SRGBColorSpace;
  const numeral = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.14),
    new THREE.MeshBasicMaterial({ map: numeralTexture, transparent: true, depthWrite: false }),
  );
  numeral.position.set(0, 0.205, 0.219); // on the wide middle slat
  numeral.userData.dynamic = true;
  crateBody.add(numeral);
  const ROMAN = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  const roman = (n) => {
    let out = "";
    for (const [v, t] of ROMAN) while (n >= v) (out += t), (n -= v);
    return out;
  };
  function paintNumeral(n) {
    const c = numeralCanvas.getContext("2d"),
      text = roman(Math.max(1, Math.min(3999, n)));
    c.clearRect(0, 0, 256, 96);
    let size = 84;
    c.font = `900 ${size}px Georgia, "Times New Roman", serif`;
    const w = c.measureText(text).width;
    if (w > 236) size = Math.floor((size * 236) / w);
    c.font = `900 ${size}px Georgia, "Times New Roman", serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#3a1f0c";
    c.globalAlpha = 0.92; // stencilled paint on wood
    c.fillText(text, 128, 52);
    numeralTexture.needsUpdate = true;
  }
  const crateLocal = new THREE.Vector3(),
    crateAnchor = new THREE.Vector3();
  let crateShown = 0, // number painted on the crate in view
    cratePhase = "away", // away · in · parked · out · swap
    crateT = 0,
    crateHop = -9,
    crateHopPending = false,
    lidOff = false,
    lidPop = -9,
    crateLag = 0, // how far the car trails when the tram swings
    cratePrevOffset = 0,
    crateCartX = 0;
  kitchen.scale.z = 0.5;
  kitchen.position.z = 3.6;
  const anchors = {
    "raw-steak": new THREE.Vector3(-1.1, 1.75, 5.3),
    grill: new THREE.Vector3(-1.12, 1.7, 7.0),
    leaves: new THREE.Vector3(0, 1.75, 5.3),
    binder: new THREE.Vector3(0.12, 1.62, 6.85),
    blender: new THREE.Vector3(1.08, 1.75, 6.95),
    "chicken-source": new THREE.Vector3(),
    "fruit-source": new THREE.Vector3(),
    hay: new THREE.Vector3(1.1, 1.75, 5.3),
    "fish-source": new THREE.Vector3(),
    "corn-source": new THREE.Vector3(),
    "carrot-source": new THREE.Vector3(),
    "vegetables-source": new THREE.Vector3(),
    "salad-source": new THREE.Vector3(),
    "plate-0": plateAnchors[0],
    "plate-1": plateAnchors[1],
    "plate-2": plateAnchors[2],
    "plate-3": plateAnchors[3],
    "food-crate": crateAnchor,
  };
  // Machine anchors are not tap targets, so they live outside the HUD anchor map.
  const machineAnchors = { launcher: new THREE.Vector3(1.66, 1.95, 6.45) };
  kitchen.updateWorldMatrix(true, true);
  for (const [id, anchor] of Object.entries(anchors)) if (id !== "food-crate") kitchen.localToWorld(anchor);
  const kitchenRest = kitchen.matrixWorld.clone(); // tray anchors are laid out against the resting kitchen
  kitchen.localToWorld(machineAnchors.launcher);
  for (const station of stations) {
    station.userData.animals.forEach(prepareAnimal);
    batchStatic(station);
    station.userData.dynamic = true;
  }
  batchStatic(produce);
  batchStatic(rawMeat);
  steak.userData.dynamic = true;
  steam.forEach((puff) => (puff.userData.dynamic = true));
  plateFoods.forEach((food) => (food.userData.dynamic = true));
  rawTray.visible = crate.visible = hay.visible = false;
  rawTray.userData.dynamic =
    crate.userData.dynamic =
    hay.userData.dynamic =
      true;
  batchStatic(kitchen);
  // 2.10.3 · the counter is right under the camera: its shadows add a full extra pass for little
  kitchen.traverse((o) => {
    if (o.isMesh) o.castShadow = false;
  });
  kitchen.userData.dynamic = true;
  batchStatic(scene);
  const aimPoint = new THREE.Vector3();
  let currentOffset = 0,
    targetOffset = 0,
    lastStation = 0,
    tripStart = 0,
    plateKeys = ["", "", "", ""],
    dragSource = null,
    grillKey = "steak",
    binderKey = "leaves",
    rawKey = "steak",
    produceKey = "leaves",
    lastChops = -1,
    chopAt = -9;
  let trackLength = 19.36,
    centers = Array(6).fill(0);
  const wrapTrack = (v) =>
    ((((v + trackLength / 2) % trackLength) + trackLength) % trackLength) -
    trackLength / 2;
  const gameplay = new THREE.Group();
  for (const child of [...scene.children])
    if (!child.isLight) gameplay.add(child);
  scene.add(gameplay);
  let invalidated = true,
    lastFrameKey = "",
    framesRendered = 0;
  const preparedHabitats = new Set();
  // Restoring WebGL clears its drawing buffer even if the game state is unchanged.
  // Invalidate our idle-frame cache so a paused habitat or open map shop redraws.
  canvas.addEventListener("webglcontextrestored", () => {
    invalidated = true;
  });
  let mapBlend = 0,
    focusBlend = 0,
    focusSide = 0,
    focusPoint = new THREE.Vector3(),
    lookVec = new THREE.Vector3(),
    park = null;
  const overview = new THREE.Group();
  overview.visible = false;
  scene.add(overview);
  function createOverview() {
    return createParkMap(
      canvas,
      (i) => {
        const animal = animalModel(SPECIES[i].id),
          head = animal.userData.head;
        if (i === 3 && animal.userData.hat) animal.userData.hat.visible = false;
        attachAccessory(head, i);
        head.removeFromParent();
        disposeGeometry(animal);
        head.scale.setScalar(i === 0 ? 0.48 : 0.73);
        head.position.set(0, 0.68, 0);
        head.rotation.x = -0.5;
        if (animal.userData.blob) {
          head.scale.setScalar(animal.userData.iconScale);
          head.position.set(0, 0.16, 0);
        }
        return head;
      },
      () => {
        invalidated = true;
      },
    );
  }
  freezeStatic(scene);
  // Static station roots update only while the tram moves. Animated joints stay live.
  for (const station of stations) {
    station.updateMatrix();
    station.matrixAutoUpdate = false;
  }
  const rawSlot = createFoodSlot(rawTray, (key) => {
    const f = foodModel(key, true);
    f.position.y = 0.09;
    batchStatic(f);
    freezeStatic(f);
    return f;
  });
  const produceSlot = createFoodSlot(produce, (key) => {
    const f = foodModel(key, true);
    f.position.y = 0.3;
    f.scale.setScalar(1.3);
    batchStatic(f);
    freezeStatic(f);
    return f;
  });
  const grillSlot = createFoodSlot(grill, (key) => {
    const f = foodModel(key, true);
    f.position.y = 0.51;
    f.scale.setScalar(1.2);
    return f;
  });
  const binderSlot = createFoodSlot(binder, (key) => {
    const f = foodModel(key);
    f.position.y = 0.13;
    f.scale.setScalar(1.25);
    return f;
  });
  const traySlots = plateFoods.map((parent) =>
    createFoodSlot(parent, (key) => {
      const f = foodModel(key);
      f.scale.set(1.1, 0.65, 1.1);
      batchStatic(f);
      freezeStatic(f);
      return f;
    }),
  );

  // 2.10.3 · dynamic resolution: drop the pixel ratio while frames run slow, raise it back when there is room
  let qualityScale = 1,
    frameAvg = 16.7,
    lastFrameAt = 0,
    qualityCheckAt = 0;
  function pixelRatio() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    return Math.max(0.8, Math.min(devicePixelRatio, 1.5, Math.sqrt(1200000 / (w * h))) * qualityScale);
  }
  function adaptQuality() {
    const now = performance.now();
    if (lastFrameAt && document.visibilityState === "visible") {
      const gap = now - lastFrameAt;
      if (gap < 200) frameAvg += (gap - frameAvg) * 0.05;
    }
    lastFrameAt = now;
    if (now < qualityCheckAt) return;
    qualityCheckAt = now + 1500;
    const before = qualityScale;
    if (frameAvg > 24) qualityScale = Math.max(0.6, qualityScale - 0.1);
    else if (frameAvg < 17.5) qualityScale = Math.min(1, qualityScale + 0.05);
    if (qualityScale !== before) {
      renderer.setPixelRatio(pixelRatio());
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Tall phones: keep the 9:16 horizontal view (whole counter visible) and
    // let the extra height show more sky and counter instead of letterboxing.
    const base = 9 / 16;
    camera.fov =
      camera.aspect < base
        ? THREE.MathUtils.radToDeg(
            2 *
              Math.atan(
                (Math.tan(THREE.MathUtils.degToRad(21.5)) * base) / camera.aspect,
              ),
          )
        : 43;
    camera.updateProjectionMatrix();
    invalidated = true;
  }
  function project(v) {
    const p = v.clone().project(camera);
    return { x: (p.x + 1) * 0.5, y: (1 - p.y) * 0.5 };
  }
  const dryTarget = { x: 0, z: 0 };
  const animalInstances = stations.map((g, i) =>
    createAnimalInstances(g, SPECIES[i].capacity),
  );
  const dirtyHabitats = new Set();
  const colorFrustum = new THREE.Frustum(),
    viewProjection = new THREE.Matrix4();
  // We update the scene once, then upload instance poses before color/shadow draws.
  scene.matrixWorldAutoUpdate = false;
  function update(dt, time, state) {
    // 2.8.11: the crowd's own clock restarts with every new day (reduced motion: no walking)
    if (state.round !== crowdRound || state.mode !== "playing") {
      crowdRound = state.mode === "playing" ? state.round : null;
      crowdStart = time;
    }
    const crowdClock = time > 0 ? time - crowdStart : 999;
    // 2.14.8 · event extras must never stop a frame
    try {
      updateCandy(time, state);
      updateBus(time, state, crowdClock);
      clearBehindTrees(state);
    } catch (err) {
      if (!extrasFailed) console.warn("crowd/bus/candy update failed", err);
      extrasFailed = true;
    }
    if (state.fever && !feverAt) feverAt = time;
    else if (!state.fever) feverAt = 0;
    // Sunday night zoo: dim the sun, deepen the sky; restore on every other day.
    const night = state.event === "night" && state.mode !== "upgrades";
    if (night !== nightMode) {
      nightMode = night;
      scene.background = night ? nightSky : daySky;
      scene.fog.color.setHex(night ? 0x3d4f8f : 0xb9ecff);
      hemi.intensity = night ? 0.95 : 1.5;
      hemi.color.setHex(night ? 0x9fb0ff : 0xeaf5f0);
      sun.intensity = night ? 1.15 : 2.3;
      sun.color.setHex(night ? 0xbfc8ff : 0xfff3e2);
      invalidated = true;
    }
    const wantsMap = state.mode === "upgrades",
      frameKey =
        state.mode +
        ":" +
        state.paused +
        ":" +
        state.animalCounts.join(",") +
        ":" +
        state.station +
        ":" +
        state.shopOpen +
        ":" +
        state.event +
        ":" +
        state.schoolTrip +
        ":" +
        (state.meta?.revision || 0);
    const settled = Math.abs(mapBlend - Number(wantsMap)) < 0.002;
    if (
      !state.active &&
      settled &&
      !invalidated &&
      !park?.moving &&
      frameKey === lastFrameKey
    )
      return false;
    lastFrameKey = frameKey;
    invalidated = false;
    // Wrap beyond both viewport edges. Use the pause-aware animation clock.
    for (const cloud of clouds)
      cloud.position.x =
        ((cloud.userData.originX + time * cloud.userData.driftSpeed + 11) %
          22) -
        11;
    const owned = state.owned;
    trackLength = state.trackLength;
    let distance = 0;
    owned.forEach((i, j) => {
      if (j)
        distance += (SPECIES[owned[j - 1]].width + SPECIES[i].width) / 2 + 0.12;
      centers[i] = distance;
    });
    if (state.station !== lastStation) {
      tripStart = currentOffset;
      targetOffset += wrapTrack(centers[state.station] - targetOffset);
      lastStation = state.station;
    }
    if (state.travel > 0) {
      const p = 1 - state.travel / state.travelDuration;
      currentOffset =
        tripStart + (targetOffset - tripStart) * p * p * (3 - 2 * p);
    } else currentOffset = targetOffset;
    // 2.9.5 · day-start tour: the tram glides one loop past every cage, camera lifted
    const tourLift = state.tourLift || 0;
    currentOffset += state.tourOffset || 0;
    kitchen.position.y = -tourLift * 3.2;
    sleepers.rotation.y =
      (((currentOffset % 0.55) + 0.55) % 0.55) / ROUTE_RADIUS;
    backdrop.position.x =
      -Math.sin((currentOffset / trackLength) * Math.PI * 2) * 1.3;
    updateChefRat(time, state);
    const hereStation = state.travel > 0 || tourLift > 0 ? -1 : state.station;
    for (let i = 0; i < stations.length; i++) {
      const g = stations[i],
        order = state.orders[i],
        isOwned = owned.includes(i);
      // Pause-aware arrival clock for the "it noticed us" beat.
      if (hereStation === i) {
        if (g.userData.arriveAt == null) g.userData.arriveAt = time;
      } else g.userData.arriveAt = null;
      const arriveAge =
        g.userData.arriveAt == null ? -1 : time - g.userData.arriveAt;
      while (g.userData.animals.length < state.animalCounts[i]) {
        const animal = addAnimal(
          g,
          SPECIES[i].id,
          i,
          g.userData.animals.length,
        );
        prepareAnimal(animal);
        g.userData.animals.push(animal);
      }
      if (g.userData.animals.length > 1)
        for (const animal of g.userData.animals)
          animalInstances[i].register(animal);
      const rel = wrapTrack(centers[i] - currentOffset);
      g.visible = isOwned && Math.abs(rel) - g.userData.width / 2 < 8 + tourLift * 5;
      if (g.visible && !g.parent) {
        gameplay.add(g);
        dirtyHabitats.add(g);
      } else if (!g.visible && g.parent) g.removeFromParent();
      const pose = routePose(rel);
      if (
        g.position.x !== pose.x ||
        g.position.z !== pose.z ||
        g.rotation.y !== pose.yaw
      ) {
        g.position.set(pose.x, 0, pose.z);
        g.rotation.y = pose.yaw;
        g.updateMatrix();
        dirtyHabitats.add(g);
      }
      g.userData.animals.forEach((a, j) => {
        a.visible = isOwned && j < state.animalCounts[i];
        a.userData.meal.visible = false;
      });
      if (!g.visible || mapBlend >= 0.5) continue;
      const mood = order.reactionLeft > 0 ? order.reaction : null,
        t = order.reactionDuration - order.reactionLeft,
        mealPhase = feedingPhase(order, i),
        activeIndex = Math.max(0, order.animalIndex),
        members = g.userData.animals.slice(0, state.animalCounts[i]);
      const lead = showLead(i, mood),
        showAge =
          mood === "show" && mealPhase.stage === "reaction"
            ? t - eatEnd(i)
            : -1,
        trick = mood === "show" && !!state.meta?.live?.hasTrick(i),
        hello = welcomeAge(i, time),
        roarAge =
          showAge >= 0 ? showAge - lead - (trick ? TRICK_SECONDS : 0) : hello,
        perch = g.userData.showRock;
      const tramX =
        Math.cos(pose.yaw) * -pose.x - Math.sin(pose.yaw) * (6.5 - pose.z);
      const tramZ =
        Math.sin(pose.yaw) * -pose.x + Math.cos(pose.yaw) * (6.5 - pose.z);
      const foodReady =
        state.plates.includes(order.food) ||
        (state.grill === "ready" && state.grillFood === order.food) ||
        (state.binder === "ready" && state.binderFood === order.food);
      // Which kitchen spot holds this animal's meal right now (eyes follow it).
      let watchAnchor = null;
      if (hereStation === i && order.active) {
        const prepFood = order.food === "fish" ? "fillet" : order.food;
        if (
          state.grill !== "empty" &&
          state.grill !== "burnt" &&
          state.grillFood === order.food
        )
          watchAnchor = anchors.grill;
        else if (
          state.binder !== "empty" &&
          [order.food, prepFood].includes(state.binderFood)
        )
          watchAnchor = anchors.binder;
        else {
          const k = state.plates.findIndex(
            (f) => f === order.food || f === prepFood,
          );
          if (k >= 0) watchAnchor = anchors["plate-" + k];
        }
      }
      const watchX = watchAnchor
          ? Math.cos(pose.yaw) * (watchAnchor.x - pose.x) -
            Math.sin(pose.yaw) * (watchAnchor.z - pose.z)
          : 0,
        watchZ = watchAnchor
          ? Math.sin(pose.yaw) * (watchAnchor.x - pose.x) +
            Math.cos(pose.yaw) * (watchAnchor.z - pose.z)
          : 0;
      g.userData.animals.forEach(
        (a, j) => (a.visible = j < state.animalCounts[i]),
      );
      g.userData.animal = members[activeIndex];
      for (let j = 0; j < members.length; j++) {
        const animal = members[j],
          head = animal.userData.head,
          isActive = j === activeIndex,
          side = j % 2 ? -1 : 1;
        const onShowRock = isActive && showAge >= 0;
        const rockClearance = animal.userData.baseScale * 0.65;
        showAccessory(head, state.meta?.data.equipped[i]);
        // The giraffe keeps browsing when the tram arrives; it only walks over
        // after the leaves have been tossed onto its feeding pole.
        const engaged =
            isActive &&
            ((order.active && hereStation === i) ||
              !!mood),
          motionDt = state.active && time > 0 ? Math.min(dt, 0.1) : 0;
        const cycle = Math.floor((time + i * 1.1 + j * 2.3) / 8),
          phase = (time + i * 1.1 + j * 2.3) % 8,
          roaming = phase < 5.4;
        const slot = (j - activeIndex + members.length) % members.length,
          homeX =
            slot === 0
              ? 0
              : (slot % 2 ? -1 : 1) *
                g.userData.width *
                (0.23 + (Math.floor((slot - 1) / 2) % 2) * 0.1);
        const dock = HABITAT_LAYOUTS[i].feedDock;
        // A hungry animal waits further back, then comes forward to meet the tram.
        const waitingForTram = isActive && order.active && !mood,
          approach = hereStation === i ? -0.15 : -1.25;
        let tx = engaged
            ? dock
              ? order.feed
                ? dock.x
                : -1.95
              : 0
            : homeX + Math.sin(cycle * 2.4 + j * 1.7) * 0.28,
          tz = engaged
            ? dock
              ? order.feed
                ? dock.z
                : -1.4
              : waitingForTram
                ? approach
                : -0.35
            : -1.1 -
              Math.floor(slot / 3) * 0.75 +
              Math.cos(cycle * 1.8 + j) * 0.3;
        // Hold still for the perk-up beat before walking over.
        if (waitingForTram && arriveAge >= 0 && arriveAge < 0.4) {
          tx = animal.position.x;
          tz = animal.position.z;
        }
        if (
          isActive &&
          mood &&
          !(
            order.feed &&
            ["delivery", "approaching", "carrying"].includes(mealPhase.stage)
          ) &&
          !(dock && order.feed && mealPhase.stage !== "reaction")
        ) {
          tx = animal.position.x;
          tz = animal.position.z;
        }
        if (!engaged && !roaming) {
          tx = animal.position.x;
          tz = animal.position.z;
        }
        dryTarget.x = tx;
        dryTarget.z = tz;
        for (const pond of HABITAT_LAYOUTS[i].ponds)
          keepOnDryBank(dryTarget, pond);
        if (perch && !onShowRock)
          keepOnDryBank(dryTarget, perch, rockClearance);
        tx = dryTarget.x;
        tz = dryTarget.z;
        tx = THREE.MathUtils.clamp(
          tx,
          -g.userData.width / 2 + 0.75,
          g.userData.width / 2 - 0.75,
        );
        const dx = tx - animal.position.x,
          dz = tz - animal.position.z,
          distance = Math.hypot(dx, dz),
          step = Math.min(
            distance,
            motionDt * (engaged && i !== 2 ? 4.08 : 0.68),
          ),
          walking = step > 0.0002;
        if (distance > 0.001) {
          animal.position.x += (dx / distance) * step;
          animal.position.z += (dz / distance) * step;
        }
        if (perch && !onShowRock && !animal.userData.perchFrom && !animal.userData.perchExit)
          keepOnDryBank(animal.position, perch, rockClearance);
        animal.userData.walking = walking;
        animal.userData.gait = (animal.userData.gait || 0) + step * 13;
        const desiredHeading =
          engaged && distance < 0.35
            ? 0
            : walking
              ? Math.atan2(dx, dz)
              : engaged
                ? 0
                : animal.rotation.y;
        const turn =
          THREE.MathUtils.euclideanModulo(
            desiredHeading - animal.rotation.y + Math.PI,
            Math.PI * 2,
          ) - Math.PI;
        animal.rotation.y += turn * (1 - Math.exp(-motionDt * 8));
        animal.rotation.x = 0;
        animal.rotation.z = walking
          ? Math.sin(animal.userData.gait) * 0.018
          : 0;
        animal.position.y = animal.userData.groundY + (walking
          ? Math.abs(Math.sin(animal.userData.gait)) * 0.025
          : (1 + Math.sin(time * 1.5 + i + j)) * 0.006);
        if (perch) {
          // Show leap: from the meal spot onto the ledge, then stand on it while roaring.
          if (onShowRock) {
            const from = (animal.userData.perchFrom ||= {
                x: animal.position.x,
                z: animal.position.z,
              }),
              p = THREE.MathUtils.smoothstep(
                showAge / Math.max(0.01, lead),
                0,
                1,
              );
            animal.position.x = THREE.MathUtils.lerp(from.x, perch.x, p);
            animal.position.z = THREE.MathUtils.lerp(from.z, perch.z, p);
            animal.position.y += (perch.top - 0.035) * p + Math.sin(p * Math.PI) * 0.65;
            animal.userData.perchExit = null;
          } else {
            if (animal.userData.perchFrom) {
              const landing = { x: perch.x + perch.rx + rockClearance + 0.12, z: perch.z + 0.45 };
              animal.userData.perchExit = { ...landing, age: 0 };
              animal.userData.perchFrom = null;
            }
            const exit = animal.userData.perchExit;
            if (exit) {
              exit.age += motionDt;
              const p = THREE.MathUtils.smoothstep(exit.age / 0.36, 0, 1);
              animal.position.x = THREE.MathUtils.lerp(perch.x, exit.x, p);
              animal.position.z = THREE.MathUtils.lerp(perch.z, exit.z, p);
              animal.position.y += (perch.top - 0.035) * (1 - p) + Math.sin(p * Math.PI) * 0.45;
              if (p === 1) animal.userData.perchExit = null;
            }
          }
        }
        head.position.copy(animal.userData.headRest);
        animal.scale.setScalar(animal.userData.baseScale);
        animal.userData.meal.visible =
          isActive &&
          (order.active ||
            [
              "delivery",
              "approaching",
              "carrying",
              "washing",
              "eating",
            ].includes(mealPhase.stage));
        animal.userData.mealFood.visible = false;
        animal.userData.eatingMouth.visible = false;
        if (animal.userData.tongue) animal.userData.tongue.visible = false;
        if (isActive && order.feed)
          animal.userData.mealSlot.show(order.feed.food);
        head.rotation.set(
          engaged
            ? Math.sin(time * 1.6 + j) * 0.015
            : Math.sin(time * 0.8 + j) * 0.045,
          engaged
            ? Math.sin(time * 0.7 + j) * 0.045
            : Math.sin(time * 0.65 + j) * 0.12,
          Math.sin(time * 1.05 + i + j) * 0.02,
        );
        head.scale.setScalar(1);
        const speedBlend = walking
          ? Math.min(1, step / Math.max(0.001, motionDt))
          : 0;
        (animal.userData.legs || []).forEach((leg, k) => {
          leg.position.copy(leg.userData.rest);
          leg.rotation.z = 0;
          const phaseOffset =
            leg.position.x < 0 !== leg.position.z < 0 ? Math.PI : 0;
          leg.rotation.x =
            Math.sin(animal.userData.gait + phaseOffset) * 0.42 * speedBlend;
        });
        if (animal.userData.tail)
          animal.userData.tail.rotation.y = Math.sin(time * 2.2 + j) * 0.18;
        for (const eye of head.userData.eyes || [])
          eye.scale.y =
            (time + j * 0.83 + i * 0.37) % 4.6 < 0.13
              ? 0.08
              : isActive && mood === "show"
                ? 0.6
                : 1;
        if (animal.userData.mane) {
          animal.userData.mane.scale.setScalar(1);
          animal.userData.mane.rotation.set(0, 0, 0);
        }
        if (animal.userData.hat)
          animal.userData.hat.rotation.set(
            0,
            0,
            Math.sin(time * 1.6 + j) * 0.05,
          );
        if (animal.userData.blob) {
          const breathe = Math.sin(time * 2.4 + j * 1.3),
            hop = walking ? Math.abs(Math.sin(animal.userData.gait)) : 0;
          head.scale.set(
            1 + breathe * 0.012 - hop * 0.035,
            1 - breathe * 0.016 + hop * 0.06,
            1 + breathe * 0.012 - hop * 0.035,
          );
          animal.position.y += hop * 0.07 * speedBlend;
        }
        if (isActive && order.active && !mood && !order.dirty) {
          const gaze = watchAnchor
            ? (Math.atan2(
                watchX - animal.position.x,
                watchZ - animal.position.z,
              ) -
                animal.rotation.y) *
              2.6
            : Math.atan2(tramX - animal.position.x, tramZ - animal.position.z) -
              animal.rotation.y;
          animateWaiting(animal, i, gaze, time, foodReady, walking, {
            arrive: arriveAge,
            watching: !!watchAnchor,
          });
        }
        if (isActive) {
          if (i === 5) {
            const meal = animal.userData.meal,
              point = HABITAT_LAYOUTS[5].mealPoint;
            if (
              mealPhase.stage === "carrying" ||
              mealPhase.stage === "delivery" ||
              order.active
            ) {
              meal.position.set(
                animal.position.x,
                0.55,
                animal.position.z + 0.28,
              );
              meal.rotation.y = animal.rotation.y;
            } else {
              meal.position.set(point.x, point.y, point.z);
              meal.rotation.y = 0;
            }
          }
          const atWater = !dock || distance < 0.12;
          animateMeal(
            animal,
            i,
            order,
            atWater ? mealPhase : { ...mealPhase, stage: "delivery" },
          );
          // Food waits at the actual pond while the raccoon finishes approaching it.
          if (
            (i === 5 && mealPhase.stage === "carrying") ||
            (i === 2 && mealPhase.stage === "approaching") ||
            (!atWater && ["washing", "eating"].includes(mealPhase.stage))
          )
            animal.userData.mealFood.visible = true;
          if (mood === "angry" || mealPhase.stage === "reaction") {
            const ct = mood === "angry" ? t : t - eatEnd(i) - lead;
            // MAX-level costume: a spin jump first, then the species' own show.
            if (trick && ct < TRICK_SECONDS) spinTrick(animal, Math.max(0, ct) / TRICK_SECONDS);
            else animateCelebration(animal, i, mood, trick ? ct - TRICK_SECONDS : ct);
          }
          if (order.dirty && !mood) {
            head.rotation.x = 0.16;
            head.rotation.y = 0.33;
          }
        } else if (mood === "show") {
          head.rotation.y = -side * 0.16;
          head.rotation.x = Math.sin(time * 5 + j) * 0.04;
        }
        if (animal.userData.petAge !== undefined) {
          const occupied = isActive && (order.active || order.reactionLeft > 0);
          if (occupied || animal.userData.petAge >= 0.95) delete animal.userData.petAge;
          else {
            if (state.active) animal.userData.petAge += dt;
            animateCelebration(animal, i, 'happy', animal.userData.petAge);
          }
        }
        if (animal.userData.roarMouth) {
          animal.userData.roarMouth.visible =
            (isActive &&
              mood === "show" &&
              mealPhase.stage === "reaction" &&
              roarAge >= 0) ||
            (isActive && hello >= 0); // 2.14.2 · roars hello to the school class
          animal.userData.roarMouth.scale.y = 0.85 + Math.sin(t * 8) * 0.12;
        }
      }
      // Keep roaming companions clear of the animal accepting food.
      if (state.active && time > 0)
        for (let a = 0; a < members.length; a++)
          for (let b = a + 1; b < members.length; b++) {
            const first = members[a],
              second = members[b],
              dx = second.position.x - first.position.x,
              dz = second.position.z - first.position.z,
              d = Math.hypot(dx, dz),
              gap = i === 0 ? 1.12 : 0.78;
            if (d < gap) {
              const amount = Math.min(0.04, (gap - d) * 0.5),
                nx = d > 0.001 ? dx / d : 1,
                nz = d > 0.001 ? dz / d : 0,
                focused = order.active || !!mood || order.dirty;
              if (!(focused && a === activeIndex)) {
                first.position.x -= nx * amount;
                first.position.z -= nz * amount;
              }
              if (!(focused && b === activeIndex)) {
                second.position.x += nx * amount;
                second.position.z += nz * amount;
              }
              for (const member of [first, second]) {
                member.position.x = THREE.MathUtils.clamp(
                  member.position.x,
                  -g.userData.width / 2 + 0.75,
                  g.userData.width / 2 - 0.75,
                );
                member.position.z = THREE.MathUtils.clamp(
                  member.position.z,
                  -2.4,
                  0.4,
                );
              }
            }
          }
      for (const animal of members)
        for (const pond of HABITAT_LAYOUTS[i].ponds)
          keepOnDryBank(animal.position, pond);
      // 2.12 · the robot glides to the oldest pile, then back to its spot by the fence
      {
        const r = g.userData.robot,
          first = order.piles[0];
        r.visible = !!state.robot;
        if (r.visible) {
          const to = first ? g.userData.piles[first.slot].position : r.userData.home,
            dx = to.x - r.position.x,
            dz = to.z + (first ? 0.32 : 0) - r.position.z,
            d = Math.hypot(dx, dz),
            stepLen = Math.min(d, dt * 1.6);
          if (d > 0.01) {
            r.position.x += (dx / d) * stepLen;
            r.position.z += (dz / d) * stepLen;
            r.rotation.y = Math.atan2(dx, dz);
          }
          r.position.y = 0.05 + (first && d < 0.05 ? Math.abs(Math.sin(time * 18)) * 0.03 : 0);
        }
      }
      g.userData.piles.forEach((mesh, slot) => {
        const pile = order.piles.find((p) => p.slot === slot);
        mesh.visible = !!pile;
        if (pile) mesh.scale.setScalar((0.65 + pile.size * 0.23) * 0.55);
      });
      const waterValue =
        order.waterTask > 0
          ? order.waterStart +
            (1 - order.waterStart) * (1 - order.waterTask / order.waterDuration)
          : hasPond(i)
            ? order.waterClean
            : order.waterLevel;
      for (const water of g.userData.waterSurfaces || []) {
        if (hasPond(i))
          water.material.color
            .copy(water.userData.cleanColor)
            .lerp(dirtyWaterColor, 1 - waterValue);
        else {
          water.visible = waterValue > 0.015;
          water.position.y = -0.06 + waterValue * 0.18;
        }
      }
      const halo = g.userData.halo;
      halo.position.x = g.userData.animal.position.x;
      halo.position.z = g.userData.animal.position.z;
      halo.visible = mood === "angry" || mealPhase.stage === "reaction" || hello >= 0;
      halo.material.color.setHex(
        mood === "angry"
          ? 0xf85f57
          : mood === "show"
            ? 0xffd338
            : mood === "happy"
              ? 0x50df65
              : 0xffb848,
      );
      halo.scale.setScalar(1 + Math.sin(t * 5) * 0.09);
      halo.material.opacity = 0.6;
      if (showAge >= 0 || hello >= 0) {
        const ringAge = Math.max(0, roarAge);
        halo.scale.setScalar(1 + ringAge * 0.7);
        halo.material.opacity =
          roarAge < 0 ? 0 : 0.5 * Math.max(0, 1 - ringAge / 1.15);
        halo.position.y = perch ? perch.top * 0.9 : 0.04;
      } else halo.position.y = 0.04;
      g.userData.grass.update(roarAge, g.userData.animal.position);
      const facility = g.userData.facility;
      if (facility) {
        const enabled =
            (state.meta?.data.facilities[facility.type]?.level || 0) > 0,
          period = facility.type === "cotton" ? 9 : 11,
          phase = time % period;
        facility.model.visible = enabled;
        facility.buyers.forEach((v, k) => {
          v.visible = enabled;
          const t = Math.max(0, phase - k * 0.7),
            approach = Math.min(1, t / 2.8),
            leave = Math.max(0, (t - period / 2) / 3.5);
          v.position.set(
            facility.point.x + facility.side * (0.35 + k * 0.32),
            0.32,
            facility.point.z + 1.4 + (1 - approach) * 1.5 + leave * 1.6,
          );
          if (leave > 0) v.position.x += facility.side * leave * 1.7;
          v.rotation.y = leave > 0 ? -1.4 : Math.PI;
          v.position.y +=
            Math.abs(Math.sin(time * 9 + k)) *
            0.025 *
            (approach < 1 || leave > 0 ? 1 : 0);
          v.userData.arms.forEach(
            (arm, j) =>
              (arm.rotation.x = Math.sin(time * 9 + j * Math.PI) * 0.16),
          );
          v.userData.purchase.visible = phase >= period / 2;
          // 2.14 · cart buyers walk in and out as clay cards
          const walking = approach < 1 || leave > 0;
          setCrowdPose(v.userData.sprite, CROWD.adults[(k * 2 + i + 1) % 5], walking ? "walk" : "stand", false, walking ? Math.sin(time * 11 + k) * 0.06 : 0);
          setCrowdTint(v.userData.sprite, nightMode ? 0x8f98c4 : 0xffffff);
          v.rotation.set(0, 0, 0);
        });
      }
      const event = state.event;
      g.userData.festival.visible = state.festival;
      g.userData.lanterns.visible = event === "night";
      g.userData.visitors.forEach((v, j) => {
        if (v.userData.purchase) {
          const f = g.userData.facility,
            period = f.type === "cotton" ? 9 : 11;
          v.userData.purchase.visible =
            !!f.model.visible && j < Math.floor((time + period / 2) / period);
        }
        const flee = (j + 0.5) / g.userData.visitors.length > order.visitors;
        v.userData.exitAge = flee
          ? (v.userData.exitAge || 0) + (state.active ? dt : 0)
          : 0;
        const extraDay =
          state.festival || event === "family" || state.schoolTrip || event === "rush",
          // 2.9.8 · fever extras stroll in when the fever starts
          classDay = state.schoolTrip && v.userData.schoolRow,
          feverGuest = state.fever && ((v.userData.feverOnly && !classDay) || (v.userData.festivalOnly && !extraDay));
        v.visible =
          (v.userData.feverOnly
            ? !!state.fever || classDay
            : !v.userData.festivalOnly || extraDay || !!state.fever) &&
          (!flee || v.userData.exitAge < 1.2);
        // 2.8.11 · a living crowd: everyone walks in when the day opens and
        // gives a little "hey!" wave; later people drift off to another cage
        // and someone new strolls in from the other side.
        const ride = flee ? null : busRide(i, j, v, state);
        const crowd = flee
          ? null
          : ride
            ? ride.crowd
            : crowdWalk(feverGuest && time > 0 ? time - feverAt : crowdClock, i, j);
        v.position.x =
          v.userData.homeX +
          (flee ? v.userData.exitAge * (j % 2 ? 1 : -1) * 1.7 : crowd.dx);
        v.position.y = v.userData.homeY;
        if (ride) {
          v.position.x = ride.x;
          v.position.z = ride.z;
          v.position.y = ride.y;
        } else v.position.z = v.userData.homeZ;
        if (crowd && crowd.hidden) v.visible = false;
        v.rotation.y = flee
          ? j % 2
            ? 1.4
            : -1.4
          : crowd.walking
            ? crowd.dir * 1.4
            : Math.atan2(
                g.userData.animal.position.x - v.position.x,
                g.userData.animal.position.z - v.position.z,
              ) * 0.6;
        const reacting = mealPhase.stage === "reaction" && !flee;
        animateAudience(
          v,
          reacting ? mood : crowd && crowd.hey >= 0 ? "happy" : null,
          reacting ? t - eatEnd(i) - lead : crowd ? crowd.hey : 0,
          i,
          j,
        );
        // 2.13.6 · the kid who throws a lollipop swings an arm up
        const throwAge = time - (v.userData.throwAt ?? -99);
        if (throwAge >= 0 && throwAge < 0.45)
          v.userData.arms[1].rotation.z = 2.6 * Math.sin((throwAge / 0.45) * Math.PI);
        if (crowd && crowd.walking) {
          v.position.y += Math.abs(Math.sin(time * 9 + j)) * 0.05;
          v.userData.arms.forEach((arm, k) => (arm.rotation.x = Math.sin(time * 9 + k * Math.PI) * 0.35));
        }
        if (flee) {
          v.position.y += Math.abs(Math.sin(time * 15 + j)) * 0.07;
          v.userData.response = "leave";
          v.userData.arms.forEach(
            (arm, k) =>
              (arm.rotation.z =
                (k === 0 ? -1 : 1) * 0.6 * Math.sin(time * 14 + j)),
          );
        }
        // 2.14 · pick this visitor's clay card: students and a teacher on the school
        // trip, a few kids on family day, adults otherwise; then the pose.
        const school = state.schoolTrip,
          look = school
            ? v.userData.adult
              ? CROWD.teachers[j > 5 ? 1 : 0]
              : CROWD.students[(j * 3 + i) % 4]
            : event === "family" && j % 3 === 1
              ? CROWD.family[(j + i) % 2]
              : CROWD.adults[(j * 2 + i) % 5],
          moving = flee || !!(crowd && crowd.walking),
          response = v.userData.response;
        v.userData.height = look.startsWith("adult") || look.startsWith("teacher") ? 1.6 : 1;
        // 2.14.2 · paper-doll walk: a rocking waddle (cards without a walk frame stand and rock)
        const waddle = moving ? Math.sin(time * 11 + j * 1.7) * (look.startsWith("adult") ? 0.06 : 0.14) : 0,
          hello = welcomeAge(i, time),
          startled = response === "startle" || (hello >= 0 && hello < 0.3),
          cheering = response === "cheer" || response === "clap" || hello >= 0.3;
        if (moving) v.position.y += Math.abs(Math.sin(time * 11 + j * 1.7)) * 0.06;
        setCrowdPose(
          v.userData.sprite,
          look,
          school && throwAge >= 0 && throwAge < 0.45
            ? "throw"
            : moving
              ? "walk"
              : cheering
                ? "cheer"
                : "stand",
          moving ? (flee ? j % 2 === 1 : crowd.dir > 0) : (j + i) % 2 === 1,
          startled ? 0.18 : waddle,
        );
        setCrowdTint(v.userData.sprite, nightMode ? 0x8f98c4 : 0xffffff);
        v.rotation.set(0, 0, 0);
      });
    }
    const available = unlockedIngredients(state);
    ingredientModels.forEach((holder, k) => {
      const item = INGREDIENTS[k],
        n = available.indexOf(item);
      holder.visible = n >= 0 && dragSource !== item.id;
      if (n < 0) return;
      const gap = 3.8 / available.length,
        x = (n - (available.length - 1) / 2) * gap;
      holder.position.set(x, 1.5, 5.15);
      holder.scale.setScalar(Math.min(1, gap / 0.83));
      anchors[item.id].set(x, 1.7, 5.15);
      kitchen.localToWorld(anchors[item.id]);
    });
    const rawFood = state.pantry.grill,
      prepFood = state.pantry.binder;
    if (rawKey !== rawFood) {
      rawMeat.visible = false;
      rawMeat = rawSlot.show(rawFood);
      rawKey = rawFood;
    }
    if (produceKey !== prepFood) {
      for (const child of produce.children) child.visible = false;
      produceSlot.show(prepFood);
      produceKey = prepFood;
    }
    rawTray.visible = crate.visible = hay.visible = false;
    const gf = state.grillFood || "steak",
      bf = state.binderFood || "leaves";
    if (grillKey !== gf) {
      steak.visible = false;
      steak = grillSlot.show(gf);
      grillKey = gf;
    }
    if (binderKey !== bf) {
      bundle.visible = false;
      bundle = binderSlot.show(bf);
      binderKey = bf;
    }
    steak.visible = state.grill !== "empty" && dragSource !== "grill";
    if (steak.userData.meatParts) {
      const pal = steak.userData.palette,
        tone = mat(
          state.grill === "burnt"
            ? pal.burnt
            : state.grill === "ready"
              ? pal.ready
              : pal.raw,
        );
      for (const part of steak.userData.meatParts) part.material = tone;
    }
    if (steak.userData.meat)
      steak.userData.meat.material = mat(
        state.grill === "burnt"
          ? 0x302b28
          : state.grill === "ready"
            ? 0xb56331
            : 0xe54f69,
      );
    if (steak.userData.marks)
      steak.userData.marks.visible =
        state.grill === "ready" || state.grill === "burnt";
    if (steak.userData.cob) {
      // waiting for a flip: the cob hops; once flipped it lies the other way up
      const cob = steak.userData.cob,
        want = state.flipped || state.grill === "ready" || state.grill === "burnt" ? Math.PI : 0;
      cob.rotation.x += (want - cob.rotation.x) * (1 - Math.exp(-dt * 14));
      cob.position.y = state.grill === "flip" ? Math.abs(Math.sin(time * 9)) * 0.08 : 0;
      cob.position.y += Math.abs(Math.sin(cob.rotation.x)) * 0.25;
    }
    if (gf === "fish" && steak.userData.fishVariants) {
      const parts = steak.userData.fishVariants;
      parts.raw.visible = state.grill !== "ready" && state.grill !== "burnt";
      parts.cooked.visible = state.grill === "ready";
      parts.burnt.visible = state.grill === "burnt";
    } else if (gf === "fish")
      steak.children[0].material = mat(
        state.grill === "burnt"
          ? 0x302b28
          : state.grill === "ready"
            ? 0xd9a449
            : 0x61b8cc,
      );
    bundle.visible = state.binder !== "empty" && dragSource !== "binder";
    bundle.rotation.y =
      state.binder === "cooking" ? Math.sin(time * 8) * 0.1 : 0;
    if (bundle.userData.tie)
      bundle.userData.tie.visible = state.binder === "ready";
    if (bundle.userData.carrot) {
      const c = bundle.userData.carrot,
        done = state.binder === "ready";
      c.whole.visible = !done;
      c.sticks.visible = done || (state.chops || 0) > 0;
      c.whole.scale.x = 1 - Math.min(0.7, (state.chops || 0) * 0.14);
      c.sticks.children.forEach((st, k) => (st.visible = done || k < (state.chops || 0)));
    }
    if (state.binder === "chop") {
      // each tap drops the knife once
      if (state.chops !== lastChops) chopAt = time;
      lastChops = state.chops;
    } else lastChops = -1;
    const chopAge = time - chopAt;
    knife.visible =
      (state.binder === "cooking" && ["vegetables", "fillet"].includes(bf)) ||
      state.binder === "chop";
    knife.position.y =
      state.binder === "chop"
        ? 0.14 - Math.max(0, 1 - chopAge * 7) * 0.14
        : Math.abs(Math.sin(time * 10)) * 0.12;
    spoon.visible = state.binder === "cooking" && bf === "salad";
    // Blender: jug fills while blending, a finished cup waits beside it.
    const blending = state.blender === "blend";
    // 2.9.8 · the blender only stands on the counter once smoothies are on the menu
    blender.visible = state.shelfFruits ? state.shelfFruits.length > 0 || state.blender !== "empty" : true;
    blade.rotation.y = blending ? time * 40 : blade.rotation.y;
    blendFill.visible = state.blender !== "empty" && dragSource !== "blender";
    blendFill.scale.y = blending ? 0.6 + Math.min(3, state.fruits?.length || 0) * 0.45 : 2.2;
    blendFill.position.y = 0.24 + blendFill.scale.y * 0.1;
    for (const [flavour, cup] of Object.entries(blenderCups))
      cup.visible = state.blender === "ready" && state.blenderFood === flavour && dragSource !== "blender";
    {
      const tintKey = state.blender === "ready" ? state.blenderFood : state.fruits?.length === 1 ? state.fruits[0] : "smoothie";
      blendFill.material.color.setHex(FRUIT_TINT[tintKey] ?? 0xff8fb8);
    }
    blender.position.y = 1.5 + (blending ? Math.sin(time * 60) * 0.006 : 0);
    spoon.position.set(Math.sin(time * 8) * 0.12, 0, Math.cos(time * 8) * 0.12);
    for (let i = 0; i < steam.length; i++) {
      const puff = steam[i],
        phase = (time * 0.45 + i / steam.length) % 1;
      puff.visible = state.grill === "cooking" || state.grill === "ready";
      puff.position.y = 0.72 + phase * 0.9;
      puff.position.x = Math.sin(time + i) * 0.12 + ((i % 3) - 1) * 0.16;
      puff.scale.setScalar(0.08 + phase * 0.12);
      puff.material.opacity = (1 - phase) * 0.24;
    }
    layoutTrays(Math.min(4, state.plates.length), Math.min(dt, 0.05));
    for (let i = 0; i < plateFoods.length; i++) {
      trayGroups[i].visible = i < state.plates.length;
      plateFoods[i].visible = trayGroups[i].visible && dragSource !== "plate-" + i;
      const key = state.plates[i] || "";
      if (plateKeys[i] !== key) {
        traySlots[i].show(key);
        plateKeys[i] = key;
      }
    }
    // 2.10.4 · food crate on its little flatbed car on the rail
    {
      const live = state.meta?.live,
        count = live?.crateCount || 0,
        playing = state.mode === "playing" && !state.paused,
        park = 0.55, // on the rail just behind the trays, so its wheels show
        z = 1.5,
        dtc = Math.min(dt, 0.05);
      if (state.mode !== "playing") {
        cratePhase = "away";
      } else if (cratePhase === "away" && count > 0 && playing) {
        cratePhase = "in";
        crateT = 0;
        crateShown = count;
        paintNumeral(count);
        lidOff = (live?.d?.boxes?.open || 0) > 0;
        lidPop = -9;
      } else if (cratePhase === "parked" && count !== crateShown) {
        if (count < crateShown) {
          cratePhase = "out";
          crateT = 0;
        } else {
          crateShown = count;
          paintNumeral(count);
          crateHop = time;
        }
      }
      crateT += dtc;
      let cartX = park, // the car on the rail
        y = 0.17, // the crate on the car
        spin = 0,
        size = 1;
      if (cratePhase === "in") {
        // the car rolls in from the right, runs a little past its spot, rolls back
        const a = Math.min(1, crateT / 0.75),
          b = Math.max(0, Math.min(1, (crateT - 0.75) / 0.35));
        const ease = 1 - Math.pow(1 - a, 3),
          back = b * b * (3 - 2 * b);
        cartX = park + 3.6 * (1 - ease) - 0.32 * ease + 0.32 * back;
        if (b >= 1) cratePhase = "parked";
      } else if (cratePhase === "out") {
        // the empty crate spins off the car; the next one spins on with its new number
        const a = Math.min(1, crateT / 0.4);
        spin = a * Math.PI * 2;
        size = 1 - a;
        y += a * 0.35;
        if (a >= 1) {
          crateT = 0;
          if (count > 0) {
            cratePhase = "swap";
            crateShown = count;
            paintNumeral(count);
            lidOff = false;
            lidPop = -9;
          } else cratePhase = "leave";
        }
      } else if (cratePhase === "swap") {
        const a = Math.min(1, crateT / 0.4),
          e = 1 - Math.pow(1 - a, 3);
        spin = (1 - e) * -Math.PI * 2;
        size = e;
        y += (1 - e) * 0.35;
        if (a >= 1) cratePhase = "parked";
      } else if (cratePhase === "leave") {
        // no boxes left: the empty car rolls away
        const a = Math.min(1, crateT / 0.8);
        cartX = park + 3.8 * a * a;
        size = 0;
        if (a >= 1) cratePhase = "away";
      }
      // the car trails the tram: when the tram swings to another cage it lags behind, then settles
      const trackVel = dtc > 0 ? (currentOffset - cratePrevOffset) / Math.max(dt, 1e-3) : 0;
      cratePrevOffset = currentOffset;
      const lagTarget = Math.max(-0.5, Math.min(0.5, -trackVel * 0.15));
      crateLag += (lagTarget - crateLag) * Math.min(1, dtc * 3.5);
      // a tap: quick hop; the first tap on a crate knocks its lid off for good
      if (crateHopPending) {
        crateHop = time;
        crateHopPending = false;
        if (!lidOff) (lidOff = true), (lidPop = time);
      }
      const hop = time - crateHop;
      if (hop >= 0 && hop < 0.35) y += Math.sin((hop / 0.35) * Math.PI) * 0.06;
      const pop = time - lidPop;
      if (lidOff && pop >= 0 && pop < 0.55) {
        const a = pop / 0.55;
        crateLid.visible = true;
        crateLid.position.set(-0.25 * a, 0.42 + 0.55 * a - 0.7 * a * a, 0.1 * a);
        crateLid.rotation.set(-1.4 * a, 0, 0.9 * a);
        crateLid.scale.setScalar(Math.max(0.001, 1 - a * a));
      } else {
        crateLid.visible = !lidOff;
        crateLid.position.set(0, 0.42, 0);
        crateLid.rotation.set(0, 0, 0);
        crateLid.scale.setScalar(1);
      }
      const x = cartX + crateLag * 0.8;
      // wheels roll with every bit of movement
      const roll = (x - crateCartX) / 0.06;
      crateCartX = x;
      for (const w of cartWheels) w.rotation.z -= roll;
      crateCart.visible = cratePhase !== "away";
      crateCart.position.set(x, 1.5, z);
      crateCart.rotation.y = crateLag * 0.7;
      // the crate sits loose on the deck: it rocks a little on the move and breathes when parked
      const sway = Math.sin(time * 1.6) * 0.012 + crateLag * 0.12;
      foodCrate.visible = cratePhase !== "leave" && size > 0.001;
      foodCrate.position.set(0, y, 0);
      foodCrate.rotation.set(0, spin, sway);
      foodCrate.scale.setScalar(Math.max(0.001, size));
      crateAnchor.copy(crateLocal.set(x, 1.5 + y + 0.22, z));
      kitchen.localToWorld(crateAnchor);
      if (!foodCrate.visible || !crateCart.visible) crateAnchor.set(0, -999, 0);
    }
    // Upgrade machines.
    for (const kind of machineQueue) machineFire[kind] = time;
    machineQueue.clear();
    launcher.visible = !!state.upgrades.launcher;
    potGroup.visible = !launcher.visible;
    if (launcher.visible) {
      const g = stations[state.station],
        target = g?.userData.animal;
      let yaw = 0;
      if (target && g.visible) {
        target.getWorldPosition(aimPoint);
        yaw = Math.atan2(
          -(aimPoint.x - machineAnchors.launcher.x),
          -(aimPoint.z - machineAnchors.launcher.z),
        );
      }
      turret.rotation.y +=
        (THREE.MathUtils.clamp(yaw, -0.9, 0.9) - turret.rotation.y) *
        (1 - Math.exp(-dt * 10));
      const a = time - machineFire.launcher,
        kick =
          a >= 0 && a < 0.5
            ? Math.sin(Math.min(1, a / 0.08) * Math.PI * 0.5) * Math.exp(-a * 9)
            : 0;
      barrel.position.z = kick * 0.16;
      barrel.rotation.x = -0.75 - kick * 0.25;
      spring.scale.z = 1 - kick * 0.45;
      mouth.scale.setScalar(1 + kick * 0.5);
    }
    timerRig.visible = !!state.upgrades.timer;
    if (timerRig.visible) {
      timerHand.rotation.z = state.grill === "cooking" ? -time * 6 : 0;
      const a = time - machineFire.timer,
        swing = a >= 0 && a < 0.55 ? Math.sin((a / 0.55) * Math.PI) : 0;
      lifter.rotation.z = swing * 1.1;
      lifter.rotation.y = -swing * 0.9;
    }
    if (wantsMap) {
      if (!park) {
        park = createOverview();
        overview.add(park.group);
        if (location.search.includes("test")) window.__park = park;
        // 2.14.2 · the school bus also parks on the globe while the trip is on
        const globeBus = schoolBus();
        tintObject(globeBus, 0xe6eef2, 0.08);
        park.setEventProp(globeBus);
      }
      park.build(state);
      park.showEventProp(!!state.meta?.live?.schoolActive);
    }
    park?.update(dt, wantsMap, state.station, state.shopOpen);
    mapBlend += (Number(wantsMap) - mapBlend) * (1 - Math.exp(-dt * 4));
    if (Math.abs(mapBlend - Number(wantsMap)) < 0.002)
      mapBlend = Number(wantsMap);
    gameplay.visible = mapBlend < 0.5;
    overview.visible = mapBlend >= 0.5;
    if (park) park.group.visible = overview.visible;
    // Base FOV widens on tall phones so the whole counter stays in view.
    const playFov =
      camera.aspect < 9 / 16
        ? THREE.MathUtils.radToDeg(
            2 *
              Math.atan(
                (Math.tan(THREE.MathUtils.degToRad(21.5)) * (9 / 16)) /
                  camera.aspect,
              ),
          )
        : 43;
    const nextFov = playFov + mapBlend * (64 - playFov);
    if (camera.fov !== nextFov) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
    const halfWidth = Math.atan(
      Math.tan(THREE.MathUtils.degToRad(64 / 2)) * camera.aspect,
    );
    const distanceToPlanet =
      (((park?.radius || 4.2) + 0.8) / Math.sin(halfWidth)) * 1.22;
    camera.position.set(
      0,
      THREE.MathUtils.lerp(7, distanceToPlanet * 0.996, mapBlend),
      THREE.MathUtils.lerp(13.6, distanceToPlanet * 0.087, mapBlend),
    );
    const lift = (state.tourLift || 0) * (1 - mapBlend),
      rise = lift * lift * (3 - 2 * lift);
    camera.position.y += rise * TOUR_CAM.y;
    camera.position.z += rise * TOUR_CAM.z;
    // 2.9.9 · tutorial focus: lean toward the step being taught (a counter button, or the
    // side of an arrow), ease back out between steps
    const ft = state.focusTarget,
      fa = ft && (anchors[ft] || machineAnchors[ft]);
    let want = 0;
    if (fa) {
      focusPoint.lerp(fa, focusBlend < 0.05 ? 1 : 1 - Math.exp(-dt * 6));
      focusSide = 0;
      want = 1;
    } else if (ft === "left" || ft === "right") {
      focusSide = ft === "left" ? -1 : 1;
      want = 1;
    }
    focusBlend += (want - focusBlend) * (1 - Math.exp(-dt * 5));
    if (focusBlend < 0.001) focusBlend = 0;
    const push = focusBlend * (1 - mapBlend) * (1 - rise),
      look = lookVec.set(
        0,
        1.15 * (1 - mapBlend) + rise * TOUR_CAM.lookY,
        0.25 * mapBlend + rise * TOUR_CAM.lookZ,
      );
    if (push > 0) {
      if (focusSide) {
        camera.position.x += focusSide * FOCUS_CAM.panX * push;
        look.x += focusSide * FOCUS_CAM.panLook * push;
      } else {
        camera.position.lerp(focusPoint, FOCUS_CAM.move * push);
        look.lerp(focusPoint, FOCUS_CAM.look * push);
      }
    }
    camera.lookAt(look);
    if (overview.visible) park.faceHeads(camera);
    // Ancestor-only world queries (e.g. attaching a costume) can consume a
    // habitat's dirty flag without visiting its frozen children. Restore it
    // immediately before traversal so static meshes and animal instance roots
    // inherit the new pose, including same-pose reattachment. Stable habitats
    // keep the existing frozen-matrix optimization.
    for (const g of dirtyHabitats) {
      if (!g.parent) continue;
      g.matrixWorldNeedsUpdate = true;
      dirtyHabitats.delete(g);
    }
    scene.updateMatrixWorld();
    if (gameplay.visible) {
      camera.updateMatrixWorld();
      colorFrustum.setFromProjectionMatrix(
        viewProjection.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      );
      sun.shadow.updateMatrices(sun, camera);
      for (const instances of animalInstances)
        instances.update(colorFrustum, sun.shadow.getFrustum());
    }
    renderer.render(scene, camera);
    framesRendered++;
    if (state.mode === "playing") adaptQuality();
    else lastFrameAt = 0;
    return true;
  }
  async function prepare(state) {
    // Model downloads alone do not upload the visible meshes to the GPU.
    // Visit owned habitats behind the loading cover before enabling input.
    // This renders a presentation-only state: no orders, timers or coins advance.
    const preview = Object.assign(Object.create(state), {
      mode: "playing", paused: true, travel: 0, shopOpen: false,
    });
    for (const i of state.owned) {
      await new Promise(resolve => requestAnimationFrame(resolve));
      preview.station = i;
      invalidated = true;
      update(0, 0, preview);
      preparedHabitats.add(i);
    }
    targetOffset = currentOffset = tripStart = 0;
    lastStation = 0;
    for (const g of stations) g.userData.arriveAt = null;
    invalidated = true;
    update(0, 0, state);
  }
  function enclosurePositions() {
    return stations.map((g) => {
      const animal = g.userData.animal,
        v = new THREE.Vector3(0, 1.25, 0);
      animal.localToWorld(v);
      return project(v);
    });
  }
  function orderPositions() {
    return stations.map((g) => {
      const animal = g.userData.animal,
        v = new THREE.Vector3(
          0,
          // 2.12.1 · the bubble sits just above the head (was +0.85: it floated far behind)
          CLAY_HEIGHT[g.userData.type]
            ? CLAY_HEIGHT[g.userData.type] + 0.13
            : g.userData.type === "giraffe"
              ? 3.7
              : 3.2,
          0.15,
        );
      animal.localToWorld(v);
      return project(v);
    });
  }
  function poopPositions(state) {
    const i = state.station;
    return state.orders[i].piles.map((p) => {
      const g = stations[i].userData.piles[p.slot];
      return {
        ...p,
        ...project(
          g
            .getWorldPosition(new THREE.Vector3())
            .add(new THREE.Vector3(0, 0.14, 0)),
        ),
      };
    });
  }
  // School-trip lollipops lie around the same ground spots as poop, so a messy
  // cage hides its poop until the candy is picked up.
  function candyPositions(state, count) {
    const g = stations[state.station],
      out = [];
    for (let k = 0; k < count; k++) {
      const spot = g.userData.piles[k % 5],
        ring = Math.floor(k / 5),
        a = k * 2.4;
      out.push({
        k,
        ...project(
          spot
            .getWorldPosition(new THREE.Vector3())
            .add(
              new THREE.Vector3(
                Math.cos(a) * (0.16 + ring * 0.2),
                0.12,
                Math.sin(a) * (0.12 + ring * 0.16),
              ),
            ),
        ),
      });
    }
    return out;
  }
  function feedingPositions() {
    return stations.map((g) =>
      project(
        g.userData.animal.userData.meal.localToWorld(
          new THREE.Vector3(0, 0.12, 0),
        ),
      ),
    );
  }
  function audiencePositions(index) {
    const g = stations[index];
    return g.userData.visitors.map((visitor, slot) => ({
      ...project(visitor.localToWorld(new THREE.Vector3(0, (visitor.userData.height || 1.4) + 0.15, 0))),
      slot,
      visible: g.visible && visitor.visible && !visitor.userData.exitAge,
    }));
  }
  function waterPosition(index) {
    const g = stations[index];
    return project(g.localToWorld(g.userData.waterAnchor.clone()));
  }
  function mapPositions() {
    return park
      ? park.positions(camera)
      : { tram: null, zones: [], active: { visible: false } };
  }
  resize();
  return {
    // 2.14.2 · true once when the lion roars hello to the school class (game plays the sound)
    // 2.14.6 · 0 in a cage, 1 on the globe; in between while the camera flies
    get blend() {
      return mapBlend;
    },
    takeRoar() {
      const cue = roarCue;
      roarCue = false;
      return cue;
    },
    poopPositions,
    candyPositions,
    ratAnchor,
    feedingPositions,
    audiencePositions,
    waterPosition,
    mapPositions,
    renderer,
    scene,
    camera,
    resize,
    update,
    project,
    facilityPosition(type) {
      const g = stations[type === "cotton" ? 0 : 2],
        f = g.userData.facility;
      const p = project(
        f.model
          .getWorldPosition(new THREE.Vector3())
          .add(new THREE.Vector3(0, 1.7, 0)),
      );
      return {
        ...p,
        visible: g.visible && f.model.visible && p.x > 0 && p.x < 1,
      };
    },
    anchors,
    machineAnchors,
    orderPositions,
    enclosurePositions,
    stations,
    // Click-only hit test against each model's projected head bounds; never
    // creates a competing DOM layer over orders, cleaning targets or arrows.
    petAt(x, y, state) {
      if (!state.active || state.travel || state.inPrep || mapBlend > 0.02) return null;
      const i=state.station, g=stations[i], order=state.orders[i], now=performance.now();
      const hits=[];
      for (const [j, animal] of g.userData.animals.entries()) {
        if (!animal.visible || j>=state.animalCounts[i]) continue;
        const box=new THREE.Box3().setFromObject(animal.userData.head), points=[];
        for (const a of [box.min.x,box.max.x]) for (const b of [box.min.y,box.max.y]) for (const c of [box.min.z,box.max.z])
          points.push(project(new THREE.Vector3(a,b,c)));
        const left=Math.min(...points.map(p=>p.x)),right=Math.max(...points.map(p=>p.x)),top=Math.min(...points.map(p=>p.y)),bottom=Math.max(...points.map(p=>p.y));
        if (x>=left && x<=right && y>=top && y<=bottom)
          hits.push({animal,j,x:(left+right)/2,y:top,d:Math.hypot(x-(left+right)/2,y-(top+bottom)/2)});
      }
      const hit=hits.sort((a,b)=>a.d-b.d)[0];
      if (!hit || (hit.j===Math.max(0,order.animalIndex) && (order.active || order.reactionLeft>0)) ||
          now-(hit.animal.userData.petAt ?? -Infinity)<1000) return null;
      hit.animal.userData.petAt=now;hit.animal.userData.petAge=0;invalidated=true;
      return {x:hit.x,y:hit.y,index:hit.j};
    },
    prepare,
    setDragSource(id) {
      dragSource = id;
      invalidated = true;
    },
    machine(kind) {
      machineQueue.add(kind);
      invalidated = true;
    },
    crateTap() {
      crateHopPending = true;
      invalidated = true;
    },
    get crateReady() {
      return cratePhase === "parked";
    },
    reset() {
      targetOffset = 0;
      currentOffset = 0;
      lastStation = 0;
      tripStart = 0;
      invalidated = true;
    },
    get stats() {
      return {
        frames: framesRendered,
        preparedHabitats: [...preparedHabitats],
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        habitatKit: Object.keys(KIT),
        habitatLayouts: stations.map((g, i) => ({
          ...g.userData.layoutAudit,
          waterSurfaces: g.userData.waterSurfaces?.length ?? 0,
          mealPoint:
            i === 5 ? g.userData.animal.userData.meal.position.toArray() : null,
        })),
        visibleEnclosures: stations.filter((g) => g.visible).length,
        pixelRatio: renderer.getPixelRatio(),
        foodCacheSize:
          rawSlot.size +
          produceSlot.size +
          grillSlot.size +
          binderSlot.size +
          traySlots.reduce((n, s) => n + s.size, 0),
        mealCacheSize: stations.reduce(
          (n, g) =>
            n +
            g.userData.animals.reduce(
              (sum, a) => sum + a.userData.mealSlot.size,
              0,
            ),
          0,
        ),
      };
    },
    get drawCalls() {
      return renderer.info.render.calls;
    },
  };
}
