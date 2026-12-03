import * as THREE from "./vendor/three.module.js";

// Keep each animal's animation hierarchy, but draw repeated rigid model parts
// together. Only shared GLB geometry is eligible; meals, mouths and skins stay live.
export function createAnimalInstances(parent, capacity) {
  const animals = new Set(),
    batches = new Map();
  const inverse = new THREE.Matrix4(),
    matrix = new THREE.Matrix4();
  function register(animal) {
    if (animals.has(animal)) return;
    animals.add(animal);
    const parts = new Map();
    animal.traverse((mesh) => {
      if (
        !mesh.isMesh ||
        mesh.isSkinnedMesh ||
        !mesh.userData.instanceableAnimalPart ||
        Array.isArray(mesh.material) ||
        mesh.material.transparent
      )
        return;
      const key = [
        mesh.geometry.id,
        mesh.material.id,
        mesh.castShadow,
        mesh.receiveShadow,
      ].join(":");
      if (!parts.has(key)) parts.set(key, []);
      parts.get(key).push(mesh);
    });
    for (const [key, sources] of parts) {
      let batch = batches.get(key);
      if (!batch) {
        const source = sources[0],
          mesh = new THREE.InstancedMesh(
            source.geometry,
            source.material,
            capacity * sources.length,
          );
        mesh.name = "Animal instances";
        mesh.castShadow = source.castShadow;
        mesh.receiveShadow = source.receiveShadow;
        mesh.frustumCulled = false; // The habitat is already culled as a whole.
        mesh.updateMatrix(); // New child of an already-frozen habitat needs a world update.
        mesh.matrixAutoUpdate = false;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        mesh.count = 0;
        mesh.layers.set(1);
        parent.add(mesh);
        // Separate instance lists preserve normal per-part frustum culling in
        // both passes. Offscreen animals can still cast visible shadows.
        const shadow = new THREE.InstancedMesh(
          source.geometry,
          source.material,
          capacity * sources.length,
        );
        shadow.name = "Animal shadow instances";
        shadow.layers.set(2);
        shadow.castShadow = source.castShadow;
        shadow.receiveShadow = source.receiveShadow;
        shadow.frustumCulled = false;
        shadow.updateMatrix();
        shadow.matrixAutoUpdate = false;
        shadow.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        shadow.count = 0;
        parent.add(shadow);
        batch = { mesh, shadow, sources: [] };
        batches.set(key, batch);
      }
      for (const mesh of sources) {
        // Layer filtering removes originals from both color and shadow passes,
        // while preserving matrices and references used by animations/projection.
        mesh.layers.mask = 0;
        batch.sources.push(mesh);
      }
    }
  }
  function update(cameraFrustum, shadowFrustum) {
    if (!parent.visible || !batches.size) return;
    inverse.copy(parent.matrixWorld).invert();
    for (const { mesh, shadow, sources } of batches.values()) {
      let count = 0,
        shadowCount = 0;
      for (const source of sources) {
        let visible = true;
        for (let node = source; node && node !== parent; node = node.parent) {
          if (!node.visible) {
            visible = false;
            break;
          }
        }
        if (!visible) continue;
        matrix.multiplyMatrices(inverse, source.matrixWorld);
        if (!cameraFrustum || cameraFrustum.intersectsObject(source))
          mesh.setMatrixAt(count++, matrix);
        if (!shadowFrustum || shadowFrustum.intersectsObject(source))
          shadow.setMatrixAt(shadowCount++, matrix);
      }
      mesh.count = count;
      mesh.visible = count > 0;
      if (count) mesh.instanceMatrix.needsUpdate = true;
      shadow.count = shadowCount;
      shadow.visible = shadowCount > 0;
      if (shadowCount) shadow.instanceMatrix.needsUpdate = true;
    }
  }
  return {
    register,
    update,
    get size() {
      return batches.size;
    },
  };
}
