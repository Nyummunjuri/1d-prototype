import { showAccessory } from "./accessories.js";
import { facilityModel } from "./facilities.js";
import * as THREE from "./vendor/three.module.js";
import { batchStatic, freezeStatic } from "./render-utils.js";

// Each future habitat is its own island on the ocean, evenly spaced around the globe.
// `ground` is the island surface so the floor always matches the biome.
export const PARK_ZONES = [
  { id: "aquarium", name: "Aquarium", color: 0x5fe0d8, ground: 0x5fe0d8, angle: 0.75, polar: 1.42 },
  { id: "polar", name: "Polar", color: 0xeef8ff, ground: 0xeef8ff, angle: 2.32, polar: 1.42 },
  { id: "bird", name: "Bird", color: 0x4fb35a, ground: 0x4fb35a, angle: 3.89, polar: 1.42 },
  { id: "desert", name: "Desert", color: 0xf2cf7c, ground: 0xf2cf7c, angle: 5.46, polar: 1.42 },
];
const OCEAN = 0x3aa8e0,
  SHALLOW = 0x7fd6ee,
  BEACH = 0xf6e2a8,
  SAVANNA = 0xc9d86a,
  ISLAND = 0.36,
  HOME = 0.9;
const LOCKED_TINT = new THREE.Color(0xb5c0c8);
const UP = new THREE.Vector3(0, 1, 0),
  TRACK = 0.46;

// A curved miniature world, rendered in the existing scene without a post-process pass.
export function createParkMap(canvas, createHead, invalidate) {
  const group = new THREE.Group();
  group.userData.dynamic = true;
  group.visible = false;
  const materials = new Map();
  function material(color) {
    if (!materials.has(color))
      materials.set(
        color,
        new THREE.MeshStandardMaterial({ color, roughness: 0.75 }),
      );
    return materials.get(color);
  }
  function mesh(parent, geometry, color, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geometry, material(color));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function sphere(parent, color, x, y, z, sx, sy = sx, sz = sx) {
    const m = mesh(parent, new THREE.SphereGeometry(1, 16, 12), color, x, y, z);
    m.scale.set(sx, sy, sz);
    return m;
  }
  function box(parent, color, x, y, z, w, h, d) {
    return mesh(parent, new THREE.BoxGeometry(w, h, d), color, x, y, z);
  }
  function cylinder(parent, color, x, y, z, r, h) {
    return mesh(
      parent,
      new THREE.CylinderGeometry(r, r, h, 16),
      color,
      x,
      y,
      z,
    );
  }
  // Ocean globe; the savanna home continent sits on the north pole with the track.
  const base = mesh(group, new THREE.SphereGeometry(1, 48, 32), OCEAN);
  base.userData.dynamic = true;
  base.material = new THREE.MeshStandardMaterial({
    color: OCEAN,
    roughness: 0.35,
    metalness: 0.05,
  });
  const capGeometry = (theta) =>
    new THREE.SphereGeometry(1, 48, 10, 0, Math.PI * 2, 0, theta);
  const homeShallow = mesh(group, capGeometry(HOME + 0.07), SHALLOW);
  const homeBeach = mesh(group, capGeometry(HOME + 0.035), BEACH);
  const homeLand = mesh(group, capGeometry(HOME), SAVANNA);
  for (const m of [homeShallow, homeBeach, homeLand]) m.userData.dynamic = true;
  // Little acacia-style trees dot the savanna between the habitat tiles.
  const savannaTrees = Array.from({ length: 10 }, (_, k) => {
    const t = new THREE.Group();
    t.userData.dynamic = true;
    group.add(t);
    cylinder(t, 0x8e684d, 0, 0.12, 0, 0.03, 0.24);
    sphere(t, k % 2 ? 0x6fae3c : 0x86bf45, 0, 0.27, 0, 0.17, 0.07, 0.17);
    batchStatic(t);
    return t;
  });
  const bed = mesh(
    group,
    new THREE.SphereGeometry(1, 64, 3, 0, Math.PI * 2, TRACK - 0.065, 0.13),
    0xa9d4bf,
  );
  bed.userData.dynamic = true;
  const rails = [-0.027, 0.027].map(() => {
    const rail = mesh(
      group,
      new THREE.TorusGeometry(1, 0.027, 6, 64),
      0xe6f1f4,
    );
    rail.rotation.x = -Math.PI / 2;
    rail.userData.dynamic = true;
    return rail;
  });
  const ties = Array.from({ length: 48 }, () => {
    const tie = box(group, 0x5d7e91, 0, 0, 0, 0.09, 0.045, 0.3);
    tie.userData.dynamic = true;
    return tie;
  });
  const tiles = [];
  for (let i = 0; i < 6; i++) {
    const tile = new THREE.Group();
    tile.userData.dynamic = true;
    group.add(tile);
    const plinth = cylinder(
      tile,
      [0xf2cd7a, 0x9bd661, 0xb4d976, 0x68cbdc, 0xc4b9a6, 0x5cb786][i],
      0,
      0.09,
      0,
      0.48,
      0.18,
    );
    const head = createHead(i);
    head.userData.dynamic = true;
    tile.add(head);
    tile.userData.head = head;
    batchStatic(tile);
    tiles.push(tile);
  }
  const tram = new THREE.Group();
  tram.userData.dynamic = true;
  group.add(tram);
  box(tram, 0x168cdd, 0, 0.27, 0, 0.6, 0.4, 0.82);
  box(tram, 0xff5348, 0, 0.54, 0, 0.68, 0.12, 0.92);
  box(tram, 0xc4f4ff, 0, 0.36, 0.42, 0.43, 0.18, 0.02);
  const wheels = [];
  for (const x of [-0.3, 0.3])
    for (const z of [-0.27, 0.27]) {
      const wheel = sphere(tram, 0x244958, x, 0.08, z, 0.105);
      wheel.userData.dynamic = true;
      box(wheel, 0xf1faff, 0, 0, 0, 0.03, 0.16, 0.04);
      wheels.push(wheel);
    }
  batchStatic(tram);

  function landmark(id) {
    const g = new THREE.Group();
    g.userData.dynamic = true;
    group.add(g);
    if (id === "polar") {
      mesh(
        g,
        new THREE.SphereGeometry(0.53, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        0xf4fbff,
        0,
        0.02,
        0,
      );
      box(g, 0xc0e3f3, 0, 0.15, 0.48, 0.34, 0.3, 0.37);
      box(g, 0x285477, 0, 0.12, 0.675, 0.21, 0.23, 0.015);
      for (const y of [0.16, 0.31]) {
        const r = Math.sqrt(0.53 ** 2 - y ** 2);
        const seam = mesh(
          g,
          new THREE.TorusGeometry(r, 0.008, 4, 32),
          0xa9cedf,
          0,
          y,
          0,
        );
        seam.rotation.x = Math.PI / 2;
      }
      for (const a of [-1.1, 0, 1.1]) {
        const pts = [];
        for (let j = 0; j <= 12; j++) {
          const p = ((j / 12) * Math.PI) / 2;
          pts.push(
            new THREE.Vector3(
              Math.sin(a) * Math.sin(p) * 0.536,
              Math.cos(p) * 0.536,
              Math.cos(a) * Math.sin(p) * 0.536,
            ),
          );
        }
        mesh(
          g,
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(pts),
            12,
            0.008,
            4,
            false,
          ),
          0xa9cedf,
        );
      }
    } else if (id === "aquarium") {
      cylinder(g, 0x1a82b7, 0, 0.08, 0, 0.61, 0.16);
      const dome = mesh(
        g,
        new THREE.SphereGeometry(0.53, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        0x60e2ef,
        0,
        0.17,
        0,
      );
      for (const a of [0, Math.PI / 2]) {
        const hoop = mesh(
          g,
          new THREE.TorusGeometry(0.55, 0.022, 5, 32, Math.PI),
          0xe1faff,
          0,
          0.17,
          0,
        );
        hoop.rotation.y = a;
      }
      sphere(g, 0xffb847, 0, 0.45, 0.47, 0.22, 0.11, 0.055);
      const fin = mesh(
        g,
        new THREE.ConeGeometry(0.12, 0.16, 3),
        0xff8351,
        -0.25,
        0.45,
        0.47,
      );
      fin.rotation.z = -Math.PI / 2;
      sphere(g, 0x174d6b, 0.11, 0.48, 0.52, 0.022);
    } else if (id === "bird") {
      cylinder(g, 0x8e684d, 0, 0.26, 0, 0.065, 0.52);
      box(g, 0xf7bb5e, 0, 0.58, 0, 0.48, 0.43, 0.4);
      const roof = mesh(
        g,
        new THREE.ConeGeometry(0.41, 0.28, 4),
        0xec6a6d,
        0,
        0.92,
        0,
      );
      roof.rotation.y = Math.PI / 4;
      sphere(g, 0x305969, 0, 0.61, 0.211, 0.1, 0.1, 0.02);
      box(g, 0x8b6b53, 0, 0.37, 0.29, 0.28, 0.035, 0.035);
      sphere(g, 0x36aebc, 0.28, 0.43, 0.15, 0.12, 0.14, 0.1);
      sphere(g, 0x47ca7f, -0.46, 0.36, -0.12, 0.3, 0.42, 0.3);
    } else {
      const pyramid = mesh(
        g,
        new THREE.ConeGeometry(0.66, 0.72, 4),
        0xffd079,
        0,
        0.36,
        -0.05,
      );
      pyramid.rotation.y = Math.PI / 4;
      cylinder(g, 0x268967, 0.55, 0.28, 0.26, 0.07, 0.56);
      sphere(g, 0x268967, 0.55, 0.56, 0.26, 0.07);
      box(g, 0x268967, 0.68, 0.28, 0.26, 0.25, 0.11, 0.11);
      cylinder(g, 0x268967, 0.78, 0.38, 0.26, 0.055, 0.22);
    }
    batchStatic(g);
    return g;
  }
  const zones = PARK_ZONES.map((z) => {
    // 2.8.9: each zone is a slice of the globe (like an orange segment) from the
    // savanna coast down towards a small south sea, so the world reads as land, not ocean.
    // Shallow water, beach, then the biome ground on top; narrow channels between slices.
    const lune = (grow) =>
      new THREE.SphereGeometry(
        1,
        40,
        24,
        z.angle + Math.PI / 2 - (Math.PI / 4 - 0.07) - grow,
        2 * (Math.PI / 4 - 0.07) + 2 * grow,
        HOME + 0.17 - grow,
        Math.PI - 0.55 - (HOME + 0.17) + 2 * grow,
      );
    const shallow = mesh(group, lune(0.07), SHALLOW),
      beach = mesh(group, lune(0.035), z.id === "polar" ? 0xcfe9f6 : BEACH),
      cap = mesh(group, lune(0), z.ground);
    for (const m of [shallow, beach, cap]) m.userData.dynamic = true;
    const lockedMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(z.ground).lerp(LOCKED_TINT, 0.3),
      roughness: 0.8,
    });
    const openMaterial = cap.material;
    // A big golden padlock floats over every island that is still closed.
    const lock = new THREE.Group();
    lock.userData.dynamic = true;
    group.add(lock);
    box(lock, 0xffc83d, 0, 0.18, 0, 0.42, 0.34, 0.16);
    box(lock, 0xe0a21d, 0, 0.18, 0.085, 0.1, 0.14, 0.02);
    const shackle = mesh(lock, new THREE.TorusGeometry(0.14, 0.045, 8, 20, Math.PI), 0xdfe7ee, 0, 0.35, 0);
    shackle.rotation.z = 0;
    lock.scale.setScalar(1.45);
    batchStatic(lock);
    // Biome details so each island reads before its label does.
    const decor = new THREE.Group();
    decor.userData.dynamic = true;
    group.add(decor);
    if (z.id === "desert")
      for (const [x, zz, s] of [[-0.45, 0.25, 0.32], [0.4, -0.35, 0.26], [0.1, 0.5, 0.2]])
        sphere(decor, 0xe9bd62, x, 0, zz, s, s * 0.32, s * 0.8);
    else if (z.id === "polar")
      for (const [x, zz, s] of [[-0.45, 0.25, 0.2], [0.42, -0.3, 0.16]]) {
        const berg = mesh(decor, new THREE.ConeGeometry(s, s * 1.4, 5), 0xffffff, x, s * 0.6, zz);
        berg.rotation.y = x;
      }
    else if (z.id === "bird")
      for (const [x, zz] of [[-0.45, 0.2], [0.45, -0.25], [0.3, 0.45], [-0.3, -0.45]]) {
        cylinder(decor, 0x8e684d, x, 0.1, zz, 0.03, 0.2);
        sphere(decor, 0x2f9a4a, x, 0.28, zz, 0.15, 0.2, 0.15);
      }
    else
      for (const [x, zz, c] of [[-0.42, 0.28, 0xff8a7a], [0.45, -0.2, 0xffd166], [0.2, 0.48, 0xff8a7a]])
        sphere(decor, c, x, 0.04, zz, 0.11, 0.08, 0.11);
    batchStatic(decor);
    // 2.13.2 · stand-in residents for an opened Polar zone (globe only; their cages come later)
    let pets = null;
    if (z.id === "polar") {
      pets = new THREE.Group();
      pets.userData.dynamic = true;
      pets.visible = false;
      group.add(pets);
      const eye = (p, x, y, zz) => sphere(p, 0x1d2b38, x, y, zz, 0.03);
      // penguin
      const pen = new THREE.Group();
      sphere(pen, 0x22364a, 0, 0.17, 0, 0.12, 0.17, 0.11);
      sphere(pen, 0xffffff, 0, 0.15, 0.075, 0.09, 0.13, 0.06);
      sphere(pen, 0x22364a, 0, 0.35, 0, 0.09);
      sphere(pen, 0xffffff, 0, 0.35, 0.06, 0.07, 0.065, 0.05);
      eye(pen, -0.033, 0.37, 0.1); eye(pen, 0.033, 0.37, 0.1);
      sphere(pen, 0xffa23a, 0, 0.33, 0.11, 0.035, 0.022, 0.045);
      for (const sx of [-1, 1]) sphere(pen, 0xffa23a, sx * 0.05, 0.01, 0.03, 0.04, 0.015, 0.05);
      pen.position.set(-0.85, 0.05, 0.35);
      pets.add(pen);
      // polar bear
      const bear = new THREE.Group();
      sphere(bear, 0xfff1d6, 0, 0.17, 0, 0.2, 0.15, 0.25);
      sphere(bear, 0xfff1d6, 0, 0.26, 0.24, 0.12, 0.11, 0.11);
      for (const sx of [-1, 1]) sphere(bear, 0xfff1d6, sx * 0.08, 0.36, 0.22, 0.04);
      sphere(bear, 0x1d2b38, 0, 0.25, 0.35, 0.025);
      eye(bear, -0.05, 0.3, 0.33); eye(bear, 0.05, 0.3, 0.33);
      for (const [x, zz] of [[-0.11, 0.14], [0.11, 0.14], [-0.11, -0.14], [0.11, -0.14]]) sphere(bear, 0xf6e6c8, x, 0.05, zz, 0.06, 0.06, 0.06);
      bear.position.set(0.85, 0.05, 0.3);
      pets.add(bear);
      // seal
      const seal = new THREE.Group();
      sphere(seal, 0x9fb3c4, 0, 0.08, 0, 0.11, 0.08, 0.2);
      sphere(seal, 0x9fb3c4, 0, 0.17, 0.16, 0.09, 0.08, 0.08);
      eye(seal, -0.035, 0.2, 0.23); eye(seal, 0.035, 0.2, 0.23);
      sphere(seal, 0x1d2b38, 0, 0.16, 0.245, 0.018);
      sphere(seal, 0x9fb3c4, 0, 0.04, -0.2, 0.09, 0.02, 0.05);
      seal.position.set(0.0, 0.05, -0.8);
      pets.add(seal);
      // soft blue shadows so the white animals read on snow; the animals themselves face the camera
      for (const a of [pen, bear, seal]) {
        const sh = sphere(pets, 0x9cc8e0, a.position.x, 0.01, a.position.z, 0.28, 0.01, 0.22);
        sh.material = sh.material.clone();
        sh.material.transparent = true;
        sh.material.opacity = 0.55;
        a.scale.setScalar(a === pen ? 2.7 : 2.3);
        a.userData.billboard = true;
        a.userData.dynamic = true; // keep matrixAutoUpdate: they turn to face the camera
      }
    }
    return { ...z, cap, shallow, beach, lock, decor, pets, lockedMaterial, openMaterial, model: landmark(z.id) };
  });
  const facilities = ["cotton", "souvenir"].map((type) => {
    const model = facilityModel(type);
    model.scale.setScalar(0.75);
    group.add(model);
    return { type, model };
  });
  const pond = sphere(group, 0x3bbdd0, 0, 0, 0, 0.57, 0.045, 0.75);
  pond.userData.dynamic = true;
  freezeStatic(group);
  let radius = 4.2,
    key = "",
    owned = [0, 1, 2],
    station = 0,
    interactive = false;
  let yaw = 0.4,
    pitch = 0,
    targetYaw = 0.4,
    targetPitch = 0,
    gesture = null,
    suppressClick = false;
  const normal = new THREE.Vector3();
  function surface(object, angle, polar, height = 0, heading = angle) {
    normal.set(
      Math.sin(polar) * Math.sin(angle),
      Math.cos(polar),
      Math.sin(polar) * Math.cos(angle),
    );
    object.position.copy(normal).multiplyScalar(radius + height);
    object.quaternion.setFromUnitVectors(UP, normal);
    object.rotateY(heading);
    object.updateMatrix();
  }
  function build(state) {
    owned = state.owned;
    tiles.forEach((tile, i) =>
      showAccessory(tile.userData.head, state.meta?.data.equipped[i]),
    );
    facilities.forEach((f, k) => {
      f.model.visible = (state.meta?.data.facilities[f.type]?.level || 0) > 0;
      surface(f.model, k ? 4.3 : 1.2, 0.17, 0.02);
    });
    zones.forEach((z) => {
      const open = z.id === "polar" && !!state.meta?.data.polar;
      z.lock.visible = !open;
      z.cap.material = open ? z.openMaterial : z.lockedMaterial;
      if (z.pets) z.pets.visible = open;
    });
    const next = owned.join(",");
    if (next === key) return;
    key = next;
    radius = 4.2 + (owned.length - 3) * 0.24;
    base.scale.setScalar(radius);
    bed.scale.setScalar(radius + 0.018);
    rails.forEach((rail, i) => {
      const polar = TRACK + (i === 0 ? -0.027 : 0.027);
      rail.geometry.dispose();
      rail.geometry = new THREE.TorusGeometry(
        (radius + 0.06) * Math.sin(polar),
        0.027,
        6,
        64,
      );
      rail.position.y = (radius + 0.06) * Math.cos(polar);
      rail.updateMatrix();
    });
    ties.forEach((tie, k) =>
      surface(tie, (k / 48) * Math.PI * 2, TRACK, 0.035),
    );
    tiles.forEach((tile, i) => {
      const j = owned.indexOf(i);
      tile.visible = j >= 0;
      if (j >= 0) {
        const a = (j / owned.length) * Math.PI * 2;
        surface(tile, a, 0.73, 0.02, a + Math.PI);
      }
    });
    homeShallow.scale.setScalar(radius + 0.004);
    homeBeach.scale.setScalar(radius + 0.009);
    homeLand.scale.setScalar(radius + 0.014);
    for (const m of [homeShallow, homeBeach, homeLand]) m.updateMatrix();
    savannaTrees.forEach((t, k) =>
      surface(t, (k / savannaTrees.length) * Math.PI * 2 + 0.31, k % 2 ? 0.27 : 0.9, 0.01),
    );
    zones.forEach((z) => {
      [z.shallow, z.beach, z.cap].forEach((m, k) => {
        m.quaternion.identity();
        m.position.set(0, 0, 0);
        m.scale.setScalar(radius + 0.004 + k * 0.006);
        m.updateMatrix();
      });
      surface(z.model, z.angle, z.polar, 0.02, z.angle + Math.PI);
      surface(z.decor, z.angle, z.polar, 0.02, z.angle);
      if (z.pets) surface(z.pets, z.angle, z.polar, 0.02, z.angle);
      surface(z.lock, z.angle, z.polar - 0.05, 0.85, z.angle + Math.PI);
    });
    pond.position.y = radius + 0.02;
    pond.updateMatrix();
  }
  let tramAngle = 0,
    hold = false,
    resumeDelay = 0,
    rideTime = 0,
    shopPaused = false;
  const root = canvas.parentElement;
  root.addEventListener(
    "pointerdown",
    () => {
      hold = true;
      invalidate();
    },
    true,
  );
  for (const type of ["pointerup", "pointercancel"])
    window.addEventListener(type, () => {
      hold = false;
      resumeDelay = 0.6;
      invalidate();
    });
  root.addEventListener("pointerdown", (e) => {
    if (!interactive || !e.isPrimary || e.button !== 0) return;
    if (e.target !== canvas && !e.target.closest(".map-hit")) return;
    gesture = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  });
  root.addEventListener("pointermove", (e) => {
    if (!gesture || e.pointerId !== gesture.id) return;
    if (
      !gesture.moved &&
      Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) < 6
    )
      return;
    if (!gesture.moved) {
      gesture.moved = true;
      root.setPointerCapture(e.pointerId);
    }
    targetYaw += ((e.clientX - gesture.lastX) / root.clientWidth) * 4.5;
    targetPitch = THREE.MathUtils.clamp(
      targetPitch + ((e.clientY - gesture.lastY) / root.clientHeight) * 3,
      -0.72,
      0.72,
    );
    gesture.lastX = e.clientX;
    gesture.lastY = e.clientY;
    e.preventDefault();
    invalidate();
  });
  function finish(e) {
    if (!gesture || e.pointerId !== gesture.id) return;
    suppressClick = gesture.moved && e.type !== "pointercancel";
    gesture = null;
    if (root.hasPointerCapture(e.pointerId))
      root.releasePointerCapture(e.pointerId);
    if (suppressClick)
      setTimeout(() => {
        suppressClick = false;
      }, 0);
  }
  root.addEventListener("pointerup", finish);
  root.addEventListener("pointercancel", finish);
  root.addEventListener(
    "click",
    (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopImmediatePropagation();
        suppressClick = false;
      }
    },
    true,
  );
  function update(dt, wantsMap, currentStation, shopOpen = false) {
    interactive = wantsMap;
    shopPaused = shopOpen;
    station = currentStation;
    if (!wantsMap) {
      targetYaw = 0.4;
      targetPitch = 0;
      gesture = null;
    }
    const ease = 1 - Math.exp(-dt * 15);
    yaw += (targetYaw - yaw) * ease;
    pitch += (targetPitch - pitch) * ease;
    if (Math.abs(yaw - targetYaw) < 0.0001) yaw = targetYaw;
    if (Math.abs(pitch - targetPitch) < 0.0001) pitch = targetPitch;
    group.rotation.set(pitch, yaw, 0);
    resumeDelay = Math.max(0, resumeDelay - dt);
    // 2.13 · the tram keeps riding while the player turns the globe
    if (wantsMap && !shopOpen) {
      tramAngle += (dt * Math.PI * 2) / 40;
      rideTime += dt;
      wheels.forEach((w) => {
        w.rotation.x -= dt * 3;
      });
    }
    surface(
      tram,
      tramAngle,
      TRACK,
      0.065 + Math.sin(rideTime * 5) * 0.012,
      tramAngle + Math.PI / 2,
    );
  }
  function positions(camera) {
    function project(object, height = 0.55) {
      const world = object.localToWorld(new THREE.Vector3(0, height, 0));
      const center = group.getWorldPosition(new THREE.Vector3());
      const front =
        world
          .clone()
          .sub(center)
          .normalize()
          .dot(camera.position.clone().sub(world).normalize()) > -0.02;
      const p = world.project(camera);
      return {
        x: (p.x + 1) / 2,
        y: (1 - p.y) / 2,
        visible: group.visible && object.visible && front,
      };
    }
    return {
      tram: project(tram, 0.3),
      active: project(pond, 0),
      pens: tiles.map((t) => project(t)),
      zones: zones.map((z) => ({ ...project(z.model, 0.65), id: z.id })),
      // 2.12 · a pin over each built shop on the globe
      facilities: facilities.map((f) => ({ ...project(f.model, 2.6), base: project(f.model, 0.5), type: f.type })),
      rotation: { yaw, pitch },
    };
  }
  const worldQuaternion = new THREE.Quaternion(),
    FLIP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  function faceHeads(camera) {
    // These are selectable animal icons: keep faces upright while their bases follow the globe.
    group.updateMatrixWorld(true);
    for (const z of zones)
      if (z.pets?.visible)
        for (const a of z.pets.children)
          if (a.userData.billboard) {
            z.pets.getWorldQuaternion(worldQuaternion).invert();
            a.quaternion.copy(worldQuaternion).multiply(camera.quaternion);
          }
    for (const tile of tiles) {
      if (!tile.visible) continue;
      tile.getWorldQuaternion(worldQuaternion).invert();
      tile.userData.head.quaternion
        .copy(worldQuaternion)
        .multiply(camera.quaternion);
    }
  }
  return {
    group,
    build,
    update,
    positions,
    faceHeads,
    get radius() {
      return radius;
    },
    get moving() {
      return (
        (interactive && !shopPaused) ||
        Math.abs(yaw - targetYaw) > 0.0001 ||
        Math.abs(pitch - targetPitch) > 0.0001
      );
    },
  };
}
