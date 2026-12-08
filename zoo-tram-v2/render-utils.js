import * as THREE from "./vendor/three.module.js";

// Merge rigid geometry across solid colors, keeping color as a vertex attribute.
// Dynamic joints and transparent/textured materials retain their own boundaries.
const vertexMaterials = new Map();
export function batchStatic(parent) {
  parent.updateWorldMatrix(true, true);
  const inverse = parent.matrixWorld.clone().invert(),
    groups = new Map();
  function visit(object) {
    for (const child of [...object.children]) {
      if (child.userData.dynamic || !child.visible) continue;
      if (!child.isMesh) {
        visit(child);
        continue;
      }
      const m = child.material;
      if (child.isSkinnedMesh || m.transparent || Array.isArray(m)) continue;
      const vertex =
        m.isMeshStandardMaterial &&
        !m.map &&
        !m.normalMap &&
        !m.emissiveMap &&
        m.emissive.getHex() === 0;
      const materialKey = vertex
        ? [
            "vertex",
            m.roughness,
            m.metalness,
            m.side,
            m.flatShading,
            m.fog,
            m.polygonOffset,
            m.polygonOffsetFactor,
            m.polygonOffsetUnits,
          ].join(":")
        : "material:" + m.id;
      const key =
        materialKey + ":" + child.castShadow + ":" + child.receiveShadow;
      if (!groups.has(key)) {
        let material = m;
        if (vertex) {
          if (!vertexMaterials.has(materialKey))
            vertexMaterials.set(
              materialKey,
              new THREE.MeshStandardMaterial({
                color: 0xffffff,
                vertexColors: true,
                roughness: m.roughness,
                metalness: m.metalness,
                side: m.side,
                flatShading: m.flatShading,
                fog: m.fog,
                polygonOffset: m.polygonOffset,
                polygonOffsetFactor: m.polygonOffsetFactor,
                polygonOffsetUnits: m.polygonOffsetUnits,
              }),
            );
          material = vertexMaterials.get(materialKey);
        }
        groups.set(key, {
          material,
          vertex,
          cast: child.castShadow,
          receive: child.receiveShadow,
          meshes: [],
        });
      }
      groups.get(key).meshes.push(child);
    }
  }
  visit(parent);
  for (const group of groups.values()) {
    if (group.meshes.length < 2) continue;
    const geometries = group.meshes.map((m) => {
      const g = m.geometry.clone();
      g.applyMatrix4(
        new THREE.Matrix4().multiplyMatrices(inverse, m.matrixWorld),
      );
      if (group.vertex) {
        const size = g.attributes.position.count,
          colors = new Float32Array(size * 3),
          source = g.getAttribute("color"),
          c = m.material.color;
        for (let j = 0; j < size; j++) {
          colors[j * 3] = (source ? source.getX(j) : 1) * c.r;
          colors[j * 3 + 1] = (source ? source.getY(j) : 1) * c.g;
          colors[j * 3 + 2] = (source ? source.getZ(j) : 1) * c.b;
        }
        g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      }
      return g;
    });
    const geometry = new THREE.BufferGeometry();
    for (const [name, size] of [
      ["position", 3],
      ["normal", 3],
      ["uv", 2],
      ["color", 3],
    ]) {
      if (!geometries.every((g) => g.hasAttribute(name))) continue;
      const data = new Float32Array(
        geometries.reduce((n, g) => n + g.attributes[name].array.length, 0),
      );
      let offset = 0;
      for (const g of geometries) {
        data.set(g.attributes[name].array, offset);
        offset += g.attributes[name].array.length;
      }
      geometry.setAttribute(name, new THREE.BufferAttribute(data, size));
    }
    const vertices = geometry.attributes.position.count,
      indices = new (vertices > 65535 ? Uint32Array : Uint16Array)(
        geometries.reduce(
          (n, g) => n + (g.index?.count || g.attributes.position.count),
          0,
        ),
      );
    let at = 0,
      base = 0;
    for (const g of geometries) {
      const count = g.index?.count || g.attributes.position.count;
      for (let j = 0; j < count; j++)
        indices[at++] = base + (g.index ? g.index.getX(j) : j);
      base += g.attributes.position.count;
    }
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.computeBoundingSphere();
    const merged = new THREE.Mesh(geometry, group.material);
    merged.castShadow = group.cast;
    merged.receiveShadow = group.receive;
    merged.updateMatrix();
    merged.matrixAutoUpdate = false;
    parent.add(merged);
    for (const m of group.meshes) {
      m.removeFromParent();
      if (!m.geometry.userData.shared) m.geometry.dispose();
    }
    geometries.forEach((g) => g.dispose());
  }
}
export function freezeStatic(root) {
  root.traverse((o) => {
    if (!o.userData.dynamic) {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    }
  });
}
export function tintObject(root, target, amount) {
  const tint = new THREE.Color(target);
  root.traverse((o) => {
    if (!o.isMesh) return;
    const colors = o.geometry.getAttribute("color");
    if (o.material.vertexColors && colors) {
      for (let i = 0; i < colors.count; i++) {
        colors.setXYZ(
          i,
          THREE.MathUtils.lerp(colors.getX(i), tint.r, amount),
          THREE.MathUtils.lerp(colors.getY(i), tint.g, amount),
          THREE.MathUtils.lerp(colors.getZ(i), tint.b, amount),
        );
      }
      colors.needsUpdate = true;
    } else {
      o.material = o.material.clone();
      o.material.color.lerp(tint, amount);
    }
    o.castShadow = false;
  });
}
export function disposeGeometry(root) {
  root.traverse((o) => {
    if (o.isMesh && !o.geometry.userData.shared) o.geometry.dispose();
  });
}
// Each attachment point owns a small, bounded cache. Serving no longer allocates meshes.
export function createFoodSlot(parent, create) {
  const cache = new Map();
  let active = null;
  return {
    show(key) {
      if (active === key) return key ? cache.get(key) : null;
      if (active) cache.get(active).visible = false;
      active = key;
      if (!key) return null;
      if (!cache.has(key)) {
        const item = create(key);
        item.userData.dynamic = true;
        parent.add(item);
        cache.set(key, item);
      }
      const item = cache.get(key);
      item.visible = true;
      return item;
    },
    get size() {
      return cache.size;
    },
  };
}

// Prepared food has independent poses/bite visibility, but identical vertex data.
// Remap named-part references in userData to the clone (Object3D.clone alone
// serializes those references and breaks e.g. the raccoon's skewer chunks).
export function createSharedModelFactory(build) {
  const templates = new Map();
  return (key) => {
    if (!templates.has(key)) {
      const template = build(key);
      template.traverse((o) => {
        if (o.isMesh) o.geometry.userData.shared = true;
      });
      templates.set(key, template);
    }
    const copies = new Map();
    function copyTree(source) {
      const metadata = source.userData;
      let copy;
      // Avoid serializing Object3D references embedded in the template metadata.
      source.userData = {};
      try { copy = source.clone(false); }
      finally { source.userData = metadata; }
      copies.set(source, copy);
      copy.matrixWorldNeedsUpdate = true;
      for (const child of source.children) copy.add(copyTree(child));
      return copy;
    }
    function remap(value) {
      if (value?.isObject3D) return copies.get(value) || value;
      if (Array.isArray(value)) return value.map(remap);
      if (value && Object.getPrototypeOf(value) === Object.prototype)
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, remap(v)]));
      return value;
    }
    const root = copyTree(templates.get(key));
    for (const [source, copy] of copies) copy.userData = remap(source.userData);
    return root;
  };
}
