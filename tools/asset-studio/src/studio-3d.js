import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { validateBytes, version as validatorVersion } from "gltf-validator";

const rounded = (v) => v.toArray().map((n) => +n.toFixed(5));
const sha = async (b) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", b)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
function unpack(buffer) {
  const d = new DataView(buffer);
  if (
    buffer.byteLength < 20 ||
    d.getUint32(0, true) !== 0x46546c67 ||
    d.getUint32(4, true) !== 2 ||
    d.getUint32(8, true) !== buffer.byteLength
  )
    throw Error("Invalid GLB header/version/declared byte length");
  let pos = 12,
    json,
    bin = null;
  while (pos < buffer.byteLength) {
    if (pos + 8 > buffer.byteLength) throw Error("Truncated GLB chunk header");
    const len = d.getUint32(pos, true),
      type = d.getUint32(pos + 4, true);
    pos += 8;
    if (len % 4 || pos + len > buffer.byteLength)
      throw Error("Invalid GLB chunk bounds/alignment");
    if (type === 0x4e4f534a) {
      if (json || pos !== 20) throw Error("Invalid GLB JSON chunk order");
      json = JSON.parse(
        new TextDecoder().decode(new Uint8Array(buffer, pos, len)),
      );
    }
    if (type === 0x004e4942) {
      if (bin) throw Error("Duplicate GLB BIN chunk");
      bin = new Uint8Array(buffer, pos, len);
    }
    pos += len;
  }
  if (!json) throw Error("GLB has no JSON chunk");
  for (const r of [...(json.buffers || []), ...(json.images || [])])
    if (r.uri && !r.uri.startsWith("data:"))
      throw Error("GLB must embed resources; external URI: " + r.uri);
  return { json, bin };
}
export async function load(blob) {
  const manager = new T.LoadingManager();
  manager.setURLModifier((url) => {
    if (!/^(blob:|data:)/.test(url))
      throw Error("External model resource blocked: " + url);
    return url;
  });
  return new GLTFLoader(manager).parseAsync(await blob.arrayBuffer(), "");
}
export function dispose(root) {
  const textures = new Set(),
    materials = new Set(),
    geometries = new Set();
  root?.traverse((o) => {
    if (o.geometry) geometries.add(o.geometry);
    for (const m of Array.isArray(o.material) ? o.material : [o.material])
      if (m) {
        materials.add(m);
        for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
      }
  });
  textures.forEach((t) => {
    t.source?.data?.close?.();
    t.dispose();
  });
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
}
export async function inspect(blob) {
  const bytes = await blob.arrayBuffer(),
    { json: j, bin } = unpack(bytes);
  const validation = await validateBytes(new Uint8Array(bytes), {
    format: "glb",
    maxIssues: 100,
    writeTimestamp: false,
    externalResourceFunction: (uri) =>
      Promise.reject(Error("External resource: " + uri)),
  });
  const parents = {},
    nodePaths = {},
    names = (j.nodes || []).map((n, i) => n.name || "@" + i),
    materialNames = (j.materials || []).map((m, i) => m.name || "@" + i);
  for (const [i, n] of (j.nodes || []).entries())
    for (const c of n.children || []) parents[names[c]] = names[i];
  const duplicates = names.filter((n, i) => names.indexOf(n) !== i);
  for (const [i, n] of (j.nodes || []).entries())
    nodePaths[names[i]] = {
      parent: parents[names[i]] || null,
      translation: n.translation || [0, 0, 0],
      rotation: n.rotation || [0, 0, 0, 1],
      scale: n.scale || [1, 1, 1],
      matrix: n.matrix || null,
    };
  const bindMatrices = [];
  for (const skin of j.skins || []) {
    const a = j.accessors?.[skin.inverseBindMatrices],
      v = j.bufferViews?.[a?.bufferView];
    const offset = (v?.byteOffset || 0) + (a?.byteOffset || 0),
      size = (a?.count || 0) * 64;
    bindMatrices.push({
      joints: skin.joints.map((i) => names[i]),
      hash:
        bin && v && offset + size <= bin.byteLength
          ? await sha(bin.slice(offset, offset + size))
          : null,
    });
  }
  let tris = 0;
  for (const m of j.meshes || [])
    for (const p of m.primitives) {
      const n = j.accessors?.[p.indices ?? p.attributes?.POSITION]?.count || 0;
      tris +=
        (p.mode ?? 4) === 4
          ? n / 3
          : [5, 6].includes(p.mode)
            ? Math.max(0, n - 2)
            : 0;
    }
  const issues = validation.issues.messages
    .filter((x) => x.severity <= 1)
    .map((x) => ({
      bad: x.severity === 0,
      t: `glTF ${x.code}: ${x.message}${x.pointer ? " (" + x.pointer + ")" : ""}`,
    }));
  if (validation.issues.numErrors && !issues.some((i) => i.bad))
    issues.push({
      bad: true,
      t: "glTF validation failed; see validation report",
    });
  let size = null,
    bounds = null,
    renderer = false;
  {
    let gltf;
    try {
      gltf = await load(blob);
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((o) => {
        if (o.isSkinnedMesh) o.skeleton.update();
      });
      const box = new T.Box3().setFromObject(gltf.scene, true);
      if (!box.isEmpty()) {
        size = rounded(box.getSize(new T.Vector3()));
        bounds = { min: rounded(box.min), max: rounded(box.max) };
      }
      renderer = true;
    } catch (e) {
      issues.push({
        bad: true,
        t: "Renderer could not decode this GLB: " + e.message,
      });
    } finally {
      if (gltf) dispose(gltf.scene);
    }
  }
  return {
    validationVersion: 1,
    validator: validatorVersion(),
    validation,
    issues,
    rendererDecoded: renderer,
    bytes: bytes.byteLength,
    sha256: await sha(bytes),
    nodes: names.filter((n) => !n.startsWith("@")),
    duplicateNames: duplicates,
    parents,
    nodePaths,
    bindMatrices,
    materialNames,
    materialBindings: (j.nodes || [])
      .filter((n) => n.mesh != null)
      .map((n) => ({
        node: n.name,
        materials: j.meshes[n.mesh].primitives.map(
          (p) => materialNames[p.material] || null,
        ),
      })),
    clips: (j.animations || []).map((a, i) => a.name || "clip_" + i),
    tris: Math.round(tris),
    meshes: (j.meshes || []).length,
    materials: (j.materials || []).length,
    textures: (j.images || []).length,
    skins: (j.skins || []).length,
    size,
    bounds,
    generator: j.asset?.generator || "",
    declarations: j.asset?.extras?.studio || {},
  };
}
export function contractIssues(info, original, contract = {}) {
  const result = [],
    bad = (t) => result.push({ bad: true, t }),
    warn = (t) => result.push({ bad: false, t });
  for (const [child, parent] of Object.entries(contract.parents || {}))
    if ((info.parents?.[child] || null) !== parent)
      bad(`Required parent: ${child} → ${parent ?? "(root)"}`);
  if (contract.skinCount != null && info.skins !== contract.skinCount)
    bad(`Expected ${contract.skinCount} skins; got ${info.skins}`);
  for (const name of contract.materials || [])
    if (!info.materialNames?.includes(name)) bad("Missing material: " + name);
  for (const binding of contract.materialBindings || [])
    if (
      !info.materialBindings?.some(
        (b) =>
          b.node === binding.node && b.materials.includes(binding.material),
      )
    )
      bad(`Missing material binding: ${binding.node} → ${binding.material}`);
  if (contract.preserveRig && original) {
    if (JSON.stringify(info.nodePaths) !== JSON.stringify(original.nodePaths))
      bad("Node hierarchy or bind transforms differ from the reference rig");
    if (
      JSON.stringify(info.bindMatrices) !==
      JSON.stringify(original.bindMatrices)
    )
      bad("Skin joints or inverse bind matrices differ from the reference rig");
  }
  if (
    contract.feetY != null &&
    info.bounds &&
    Math.abs(info.bounds.min[1] - contract.feetY) > (contract.tolerance ?? 0.01)
  )
    bad("World bounds do not meet the required feet/base Y");
  for (const k of ["units", "up", "forward", "pivot"])
    if (
      contract[k] != null &&
      JSON.stringify(info.declarations?.[k]) !== JSON.stringify(contract[k])
    )
      warn(
        `Unverified ${k}: add matching asset.extras.studio declaration or verify in the game`,
      );
  if (contract.customValidator)
    warn(
      "Game validator required: " +
        contract.customValidator +
        " (Studio does not execute arbitrary game code)",
    );
  return result;
}

export async function viewer(host, entries, options = {}) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0xe8ece8);
  renderer.outputColorSpace = T.SRGBColorSpace;
  host.replaceChildren(renderer.domElement);
  renderer.domElement.style.cssText =
    "width:100%;height:100%;display:block;touch-action:none";
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.01, 10000),
    controls = new OrbitControls(camera, renderer.domElement);
  scene.add(new T.HemisphereLight(0xffffff, 0x667766, 2.5));
  const sun = new T.DirectionalLight(0xffffff, 3);
  sun.position.set(4, 7, 5);
  scene.add(sun);
  const roots = [],
    mixers = [],
    helpers = [],
    materials = [],
    summaries = [];
  let stopped = false,
    raf = 0,
    last = 0,
    turn = false,
    playing = true,
    speed = 1;
  try {
    const loaded = await Promise.all(entries.map((e) => load(e.blob)));
    const boxes = loaded.map((g) => {
      g.scene.updateMatrixWorld(true);
      return new T.Box3().setFromObject(g.scene, true);
    });
    const span = Math.max(
      ...boxes.map((b) => b.getSize(new T.Vector3()).length()),
      0.1,
    );
    for (let i = 0; i < loaded.length; i++) {
      const g = loaded[i],
        root = g.scene,
        pivot = new T.Group(),
        center = boxes[i].getCenter(new T.Vector3());
      root.position.sub(center);
      pivot.position.x = (i - (loaded.length - 1) / 2) * span * 0.8;
      pivot.add(root);
      scene.add(pivot);
      roots.push(pivot);
      const skeleton = new T.SkeletonHelper(root),
        bounds = new T.BoxHelper(root, 0x3366ff);
      skeleton.visible = bounds.visible = false;
      scene.add(skeleton, bounds);
      helpers.push(skeleton, bounds);
      const mixer = new T.AnimationMixer(root);
      mixers.push({ mixer, clips: g.animations, action: null });
      root.traverse((o) => {
        if (o.isMesh)
          for (const [index, m] of (Array.isArray(o.material)
            ? o.material
            : [o.material]
          ).entries())
            if (m) materials.push({ material: m, mesh: o, index });
      });
      summaries.push({
        name: entries[i].name,
        clips: g.animations.map((c) => c.name),
        meshes: materials
          .filter((x) => root.getObjectById(x.mesh.id))
          .map((x) => x.mesh.name),
        materials: [...new Set(materials.map((x) => x.material.name))],
      });
    }
    const box = new T.Box3().setFromObject(scene),
      size = box.getSize(new T.Vector3()).length();
    camera.position.set(size * 0.7, size * 0.35, size * 1.3);
    controls.target.set(0, 0, 0);
    controls.update();
    const resize = () => {
      const w = Math.max(host.clientWidth, 1),
        h = Math.max(host.clientHeight, 1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    function tick(t) {
      if (stopped) return;
      const dt = Math.min((t - last) / 1000 || 0, 0.1);
      last = t;
      if (playing) mixers.forEach((m) => m.mixer.update(dt * speed));
      if (turn) roots.forEach((r) => (r.rotation.y += dt * 0.35));
      helpers.forEach((h) => h.update?.());
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    const extraTextures = [];
    return {
      summaries,
      roots,
      renderer,
      helpers,
      clips: [...new Set(mixers.flatMap((m) => m.clips.map((c) => c.name)))],
      play(name) {
        mixers.forEach((m) => {
          m.mixer.stopAllAction();
          const c = m.clips.find((c) => c.name === name);
          if (c) m.mixer.clipAction(c).reset().play();
        });
      },
      pause(v) {
        playing = !v;
      },
      speed(v) {
        speed = v;
      },
      turn(v) {
        turn = v;
      },
      skeleton(v) {
        helpers
          .filter((h) => h instanceof T.SkeletonHelper)
          .forEach((h) => (h.visible = v));
      },
      bounds(v) {
        helpers
          .filter((h) => h instanceof T.BoxHelper)
          .forEach((h) => (h.visible = v));
      },
      wireframe(v) {
        materials.forEach(({ material }) => {
          material.wireframe = v;
          material.needsUpdate = true;
        });
      },
      alpha(v) {
        materials.forEach(({ material }) => {
          material.alphaTest = v;
          material.needsUpdate = true;
        });
      },
      async texture(
        blob,
        binding = {},
        role = "color",
        colorSpace = "srgb",
        threshold = 0,
      ) {
        const url = URL.createObjectURL(blob);
        let texture;
        try {
          texture = await new T.TextureLoader().loadAsync(url);
        } finally {
          URL.revokeObjectURL(url);
        }
        texture.flipY = false;
        texture.channel = binding.uvSet || 0;
        texture.colorSpace =
          colorSpace === "srgb" ? T.SRGBColorSpace : T.NoColorSpace;
        extraTextures.push(texture);
        const slot =
          binding.slot ||
          {
            normal: "normalMap",
            roughness: "roughnessMap",
            metalness: "metalnessMap",
            ao: "aoMap",
            lightmap: "lightMap",
          }[role] ||
          "map";
        if (
          ![
            "map",
            "normalMap",
            "roughnessMap",
            "metalnessMap",
            "aoMap",
            "lightMap",
            "emissiveMap",
            "alphaMap",
          ].includes(slot)
        )
          throw Error("Unsupported material slot: " + slot);
        let n = 0;
        for (const { material } of materials)
          if (!binding.material || material.name === binding.material) {
            material[slot] = texture;
            material.alphaTest = threshold;
            material.needsUpdate = true;
            n++;
          }
        return n;
      },
      uv(canvas, materialName = "", uvSet = 0) {
        const x = canvas.getContext("2d");
        x.clearRect(0, 0, canvas.width, canvas.height);
        x.strokeStyle = "#00e5ff";
        x.lineWidth = 0.7;
        let triangles = 0;
        for (const { material, mesh, index } of materials) {
          if (materialName && material.name !== materialName) continue;
          const g = mesh.geometry,
            uv = g.getAttribute(uvSet ? "uv" + uvSet : "uv");
          if (!uv) continue;
          const count = g.index ? g.index.count : uv.count;
          const ranges = Array.isArray(mesh.material)
            ? g.groups.filter((g) => g.materialIndex === index)
            : [{ start: 0, count }];
          for (const range of ranges)
            for (
              let i = range.start;
              i + 2 < Math.min(count, range.start + range.count);
              i += 3
            ) {
              x.beginPath();
              for (let k = 0; k < 3; k++) {
                const n = g.index ? g.index.getX(i + k) : i + k,
                  u = uv.getX(n) * canvas.width,
                  v = uv.getY(n) * canvas.height;
                k ? x.lineTo(u, v) : x.moveTo(u, v);
              }
              x.closePath();
              x.stroke();
              triangles++;
            }
        }
        return triangles;
      },
      dispose() {
        stopped = true;
        cancelAnimationFrame(raf);
        observer.disconnect();
        controls.dispose();
        mixers.forEach((m) => m.mixer.stopAllAction());
        roots.forEach(dispose);
        extraTextures.forEach((t) => t.dispose());
        helpers.forEach((h) => {
          h.geometry?.dispose();
          h.material?.dispose();
        });
        renderer.dispose();
        renderer.forceContextLoss();
        host.replaceChildren();
      },
    };
  } catch (e) {
    roots.forEach(dispose);
    controls.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    throw e;
  }
}
