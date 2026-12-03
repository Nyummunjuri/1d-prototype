import * as THREE from "./vendor/three.module.js";
import { batchStatic, freezeStatic } from "./render-utils.js";
import { BALANCE as B } from "./balance.js";
const mats = new Map();
const material = (c) => {
  if (!mats.has(c))
    mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }));
  return mats.get(c);
};
function mesh(g, geo, c, x, y, z) {
  const m = new THREE.Mesh(geo, material(c));
  m.position.set(x, y, z);
  m.castShadow = true;
  g.add(m);
  return m;
}
function ball(g, c, x, y, z, r, sx = 1, sy = 1, sz = 1) {
  const o = mesh(g, new THREE.SphereGeometry(r, 16, 10), c, x, y, z);
  o.scale.set(sx, sy, sz);
  return o;
}
// 2.7 · Costumes are shared by every animal. Each head measures itself once,
// then builds a costume the first time an animal wears it (no per-frame work).
export function attachAccessory(head) {
  if (head.userData.costumeFit) return head.userData.costumeFit;
  head.updateWorldMatrix(true, true);
  const box = new THREE.Box3(),
    inverse = head.matrixWorld.clone().invert();
  head.traverseVisible((o) => {
    if (!o.isMesh) return;
    o.geometry.computeBoundingBox();
    box.union(
      o.geometry.boundingBox
        .clone()
        .applyMatrix4(
          new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld),
        ),
    );
  });
  const size = box.getSize(new THREE.Vector3());
  head.userData.costumeFit = {
    box,
    size,
    cx: (box.min.x + box.max.x) / 2,
    cz: (box.min.z + box.max.z) / 2,
    scale: Math.max(0.35, Math.min(1.2, size.x)),
    built: {},
  };
  return head.userData.costumeFit;
}
function buildCostume(head, id) {
  const fit = attachAccessory(head),
    { box, size, cx, cz, scale } = fit,
    g = new THREE.Group();
  g.userData.dynamic = true;
  head.add(g);
  g.position.set(cx, box.max.y - 0.03, cz);
  g.scale.setScalar(scale);
  if (id === "crown") {
    mesh(g, new THREE.CylinderGeometry(0.3, 0.28, 0.16, 20), 0xffc13e, 0, 0.08, 0);
    for (let k = 0; k < 5; k++) {
      const angle = (k / 5) * Math.PI * 2,
        x = Math.cos(angle) * 0.24,
        z = Math.sin(angle) * 0.24;
      mesh(g, new THREE.ConeGeometry(0.1, 0.25, 4), 0xffd65a, x, 0.24, z);
      ball(g, 0xffeaa4, x, 0.36, z, 0.035);
    }
    ball(g, 0x4ccce8, 0, 0.12, 0.29, 0.055);
  } else if (id === "yuzu") {
    ball(g, 0xffa52f, 0, 0.12, 0, 0.19, 1, 0.85, 1);
    ball(g, 0x65b84c, 0.07, 0.28, 0, 0.08, 1.3, 0.3, 0.7).rotation.z = 0.3;
  } else if (id === "party") {
    mesh(g, new THREE.ConeGeometry(0.2, 0.5, 18), 0x7d6cf0, 0.04, 0.25, 0).rotation.z = -0.15;
    ball(g, 0xff7aa8, 0.08, 0.52, 0, 0.07);
    const band = mesh(g, new THREE.TorusGeometry(0.17, 0.03, 6, 18), 0xffd84f, 0.02, 0.1, 0);
    band.rotation.x = Math.PI / 2;
  } else if (id === "flower") {
    const ring = mesh(g, new THREE.TorusGeometry(0.28, 0.035, 6, 22), 0x66b84a, 0, 0.04, 0);
    ring.rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ball(g, k % 2 ? 0xff8ab4 : 0xffd166, Math.cos(a) * 0.28, 0.08, Math.sin(a) * 0.28, 0.075);
    }
  } else if (id === "chef") {
    mesh(g, new THREE.CylinderGeometry(0.2, 0.2, 0.2, 18), 0xffffff, 0, 0.1, 0);
    for (const [x, z] of [[0, 0], [0.13, 0.05], [-0.13, 0.05], [0, -0.12]])
      ball(g, 0xffffff, x, 0.3, z, 0.15);
  } else if (id === "bow") {
    g.position.set(cx + size.x * 0.28, box.max.y - 0.02, cz);
    for (const side of [-1, 1])
      ball(g, 0xf379a7, side * 0.13, 0, 0, 0.14, 1, 0.85, 0.45);
    ball(g, 0xffb7d0, 0, 0, 0.04, 0.065);
  } else if (id === "glasses") {
    // Pushed up on the head like sunglasses: reads on every body shape.
    g.position.set(cx, box.max.y - 0.01, cz);
    g.rotation.x = -Math.PI / 2 + 0.35;
    for (const side of [-1, 1])
      mesh(g, new THREE.TorusGeometry(0.16, 0.026, 6, 20), 0x2e6881, side * 0.19, 0, 0);
    mesh(g, new THREE.BoxGeometry(0.1, 0.025, 0.03), 0x2e6881, 0, 0.02, 0);
  }
  batchStatic(g);
  freezeStatic(g);
  fit.built[id] = g;
  return g;
}
export function showAccessory(head, id) {
  const fit = head.userData.costumeFit;
  if (!fit) return;
  if (id && !fit.built[id]) buildCostume(head, id);
  for (const [key, g] of Object.entries(fit.built)) g.visible = key === id;
}
