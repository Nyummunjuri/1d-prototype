import * as THREE from "./vendor/three.module.js";
import { batchStatic, freezeStatic } from "./render-utils.js";
// Two reusable, low-detail toys. All parts share palette materials and simple meshes.
const mats = new Map();
const mat = (c) => {
  if (!mats.has(c))
    mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }));
  return mats.get(c);
};
function box(g, c, x, y, z, w, h, d) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
  return m;
}
function ball(g, c, x, y, z, r) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat(c));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
export function visitorPurchase(type) {
  const g = new THREE.Group();
  g.userData.dynamic = true;
  if (type === "cotton") {
    box(g, 0xdcc49f, 0, 0.09, 0, 0.025, 0.25, 0.025);
    ball(g, 0xffa2cd, 0, 0.28, 0, 0.12);
    ball(g, 0xffb5da, 0.05, 0.34, 0, 0.1);
  } else {
    box(g, 0xf3c75c, 0, 0.1, 0, 0.19, 0.22, 0.12);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.01, 4, 12),
      mat(0x957354),
    );
    handle.position.y = 0.23;
    g.add(handle);
  }
  batchStatic(g);
  return g;
}
export function facilityModel(type) {
  const g = new THREE.Group();
  g.userData.dynamic = true;
  const pink = type === "cotton";
  box(g, pink ? 0xf88db4 : 0x4ba4cf, 0, 0.43, 0, 1.1, 0.6, 0.7);
  box(g, 0xfff5dc, 0, 0.77, 0, 1.2, 0.1, 0.8);
  for (const x of [-0.51, 0.51]) {
    box(g, 0xf0e7d9, x, 1.1, 0, 0.045, 0.7, 0.045);
    for (const z of [-0.24, 0.24]) {
      const wheel = ball(g, 0x466476, x, 0.15, z, 0.12);
      wheel.scale.z = 0.5;
    }
  }
  for (let i = 0; i < 5; i++)
    box(
      g,
      i % 2 ? 0xfffbef : pink ? 0xff95b8 : 0x52b9de,
      (i - 2) * 0.25,
      1.5,
      0,
      0.25,
      0.15,
      0.92,
    );
  if (pink) {
    for (let i = 0; i < 3; i++) {
      const candy = visitorPurchase("cotton");
      candy.position.set((i - 1) * 0.27, 0.8, 0);
      g.add(candy);
    }
  } else {
    for (let i = 0; i < 3; i++)
      box(
        g,
        [0xffc564, 0xf890b3, 0x86cfa3][i],
        (i - 1) * 0.28,
        0.9,
        0,
        0.19,
        0.18,
        0.16,
      );
  }
  batchStatic(g);
  freezeStatic(g);
  return g;
}
