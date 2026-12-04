/* Offline review, usage contracts and incremental file exchange. No game-code writes. */
window.StudioWorkflow = (() => {
  let api,
    library,
    activeViewer,
    currentDialog,
    importJob = null;
  const $ = (s) => document.querySelector(s),
    esc = (s) =>
      String(s ?? "").replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      );
  const json = (v) => JSON.stringify(v, null, 2),
    clone = (v) => structuredClone(v),
    same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const hash = async (b) =>
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", await b.arrayBuffer()),
      ),
      (v) => v.toString(16).padStart(2, "0"),
    ).join("");
  async function three() {
    if (window.Studio3D) return window.Studio3D;
    if (!library)
      library = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = new URL("vendor/studio-3d.js", document.baseURI).href;
        s.onload = () => resolve(window.Studio3D);
        s.onerror = () => {
          library = null;
          s.remove();
          reject(
            Error(
              "Missing vendor/studio-3d.js. Keep the Studio folder together.",
            ),
          );
        };
        document.head.appendChild(s);
      });
    return library;
  }
  const inspected = new WeakMap();
  async function inspectGlb(blob) {
    if (!inspected.has(blob))
      inspected.set(
        blob,
        three().then((t) => t.inspect(blob)),
      );
    return inspected.get(blob);
  }
  function validateContract(c = {}) {
    if (!c || typeof c !== "object" || Array.isArray(c))
      throw Error("Model contract must be an object");
    if (
      c.parents != null &&
      (typeof c.parents !== "object" ||
        Array.isArray(c.parents) ||
        Object.values(c.parents).some(
          (v) => v !== null && typeof v !== "string",
        ))
    )
      throw Error("parents must map child names to parent names or null");
    for (const k of ["materials", "lodNodes"])
      if (
        c[k] != null &&
        (!Array.isArray(c[k]) || c[k].some((v) => typeof v !== "string"))
      )
        throw Error(k + " must be an array of names");
    if (
      c.materialBindings != null &&
      (!Array.isArray(c.materialBindings) ||
        c.materialBindings.some(
          (b) =>
            !b || typeof b.node !== "string" || typeof b.material !== "string",
        ))
    )
      throw Error("materialBindings requires node and material names");
    if (
      c.skinCount != null &&
      (!Number.isInteger(c.skinCount) || c.skinCount < 0)
    )
      throw Error("skinCount must be a non-negative integer");
    if (c.preserveRig != null && typeof c.preserveRig !== "boolean")
      throw Error("preserveRig must be boolean");
    for (const k of ["feetY", "tolerance"])
      if (c[k] != null && !Number.isFinite(c[k]))
        throw Error(k + " must be finite");
    return c;
  }
  function modelIssues(m) {
    if (!m.glb) return [];
    const i = m.glb.info;
    if (!i.validationVersion || !inspected.has(m.glb.blob) || !window.Studio3D)
      return [
        { bad: true, t: "Cached checks — recheck this file before export" },
      ];
    try {
      validateContract(m.contract);
    } catch (e) {
      return [{ bad: true, t: e.message }];
    }
    const issues = [
      ...(i.issues || []),
      ...(window.Studio3D?.contractIssues(i, m.orig?.info, m.contract) || []),
    ];
    if (i.duplicateNames?.length)
      issues.push({
        bad: true,
        t: "Ambiguous duplicate node names: " + i.duplicateNames.join(", "),
      });
    if (m.contract?.lodGroup)
      for (const other of api.S.models.filter(
        (q) => q !== m && q.contract?.lodGroup === m.contract.lodGroup,
      )) {
        const info = (other.glb || other.orig)?.info;
        if (
          info &&
          (m.contract.lodNodes || m.nodes).some((n) => !info.nodes.includes(n))
        )
          issues.push({
            bad: true,
            t: "LOD " + other.id + " lacks required shared nodes",
          });
      }
    return issues;
  }
  function modal(title, body) {
    activeViewer?.dispose();
    activeViewer = null;
    $("#wfDialog")?.close();
    $("#wfDialog")?.remove();
    const d = document.createElement("dialog");
    d.id = "wfDialog";
    d.style.cssText = "width:min(1100px,96vw);max-height:94vh";
    d.innerHTML = `<div class="dlg"><div class="row2"><b style="font-size:18px">${esc(title)}</b><span style="flex:1"></span><button class="btn" id="wfClose">Close</button></div>${body}</div>`;
    document.body.append(d);
    currentDialog = d;
    d.onclose = () => {
      if (currentDialog === d) {
        activeViewer?.dispose();
        activeViewer = null;
        currentDialog = null;
      }
    };
    d.querySelector("#wfClose").onclick = () => d.close();
    d.showModal();
    return d;
  }
  async function previewModel(m) {
    const d = modal(
      "3D review · " + m.id,
      `<div class="row2"><select id="wfVersion">${m.orig ? '<option value="old">Reference file</option>' : ""}${m.glb ? '<option value="new" selected>Export candidate</option>' : ""}${m.orig && m.glb ? '<option value="both">Reference / candidate side by side</option>' : ""}</select><select id="wfClip"><option value="">Bind pose</option></select><label><input type="checkbox" id="wfPause"> Pause</label><label>Speed <input id="wfSpeed" type="number" value="1" min="0" max="3" step=".25" style="width:65px"></label></div><div class="row2">${["Turntable", "Skeleton", "Bounds", "Wireframe"].map((s) => `<label><input type="checkbox" id="wf${s}"> ${s}</label>`).join("")}</div><div id="wfViewport" style="height:430px;border-radius:8px;overflow:hidden"></div><p id="wfViewStatus" class="small" role="status">Loading local 3D tools…</p><details><summary>Materials and meshes</summary><pre id="wfInspector" class="code"></pre></details><p class="small mute">File preview only. Code-driven fur/animation/game shaders require the game's preview harness or integration receipt.</p>`,
    );
    let seq = 0;
    async function update() {
      const n = ++seq;
      activeViewer?.dispose();
      activeViewer = null;
      $("#wfViewStatus").textContent = "Loading GLB…";
      try {
        const t = await three(),
          mode = $("#wfVersion").value;
        const entries =
          mode === "both"
            ? [
                { blob: m.orig.blob, name: "Reference" },
                { blob: m.glb.blob, name: "Candidate" },
              ]
            : [{ blob: (mode === "old" ? m.orig : m.glb).blob, name: mode }];
        const view = await t.viewer($("#wfViewport"), entries);
        if (seq !== n || !d.open) {
          view.dispose();
          return;
        }
        activeViewer = view;
        $("#wfClip").innerHTML =
          '<option value="">Bind pose</option>' +
          view.clips.map((c) => `<option>${esc(c)}</option>`).join("");
        $("#wfViewStatus").textContent = view.clips.length
          ? "Drag to orbit · wheel/pinch to zoom · choose a clip"
          : "Drag to orbit · wheel/pinch to zoom. No clips; game code animation has not been tested.";
        $("#wfInspector").textContent = json(view.summaries);
        for (const [label, method] of [
          ["Turntable", "turn"],
          ["Skeleton", "skeleton"],
          ["Bounds", "bounds"],
          ["Wireframe", "wireframe"],
        ]) {
          const el = $("#wf" + label);
          el.checked = false;
          el.onchange = () => view[method](el.checked);
        }
        $("#wfClip").onchange = (e) => view.play(e.target.value);
        $("#wfPause").onchange = (e) => view.pause(e.target.checked);
        $("#wfSpeed").oninput = (e) => view.speed(+e.target.value || 0);
      } catch (e) {
        if (d.open)
          $("#wfViewStatus").textContent = "Preview failed: " + e.message;
      }
    }
    $("#wfVersion").onchange = update;
    await update();
  }
  function validateRegions(regions) {
    if (
      !Array.isArray(regions) ||
      regions.some(
        (r) =>
          !r ||
          !["x", "y", "w", "h"].every((k) => Number.isFinite(r[k])) ||
          r.x < 0 ||
          r.y < 0 ||
          r.w <= 0 ||
          r.h <= 0 ||
          r.x + r.w > 1.00001 ||
          r.y + r.h > 1.00001,
      )
    )
      throw Error("Protected regions use normalized x,y,w,h inside 0..1");
    return regions;
  }
  async function protectRegions(a, blob) {
    if (!a.isTexture || !a.protectedRegions?.length) return blob;
    validateRegions(a.protectedRegions);
    if (!a.origBlob)
      throw Error(a.id + ": protected regions require an original image");
    const images = await Promise.all([
      createImageBitmap(blob),
      createImageBitmap(a.origBlob),
    ]);
    try {
      const [next, old] = images,
        c = document.createElement("canvas");
      c.width = next.width;
      c.height = next.height;
      const x = c.getContext("2d");
      x.drawImage(next, 0, 0);
      for (const r of a.protectedRegions) {
        const dx = Math.round(r.x * c.width),
          dy = Math.round(r.y * c.height),
          dw = Math.round((r.x + r.w) * c.width) - dx,
          dh = Math.round((r.y + r.h) * c.height) - dy;
        x.clearRect(dx, dy, dw, dh);
        x.drawImage(
          old,
          r.x * old.width,
          r.y * old.height,
          r.w * old.width,
          r.h * old.height,
          dx,
          dy,
          dw,
          dh,
        );
      }
      return await new Promise((r) => c.toBlob(r, "image/png"));
    } finally {
      images.forEach((i) => i.close());
    }
  }
  async function previewTexture(a) {
    const d = modal(
      "Texture / UV · " + a.id,
      `<div class="row2"><label>Mode <select id="wfTexMode"><option value="single">Texture</option><option value="tile">Tile 3 × 3</option><option value="alpha">Alpha test</option></select></label><label>Alpha cutoff <input id="wfAlpha" type="range" min="0" max="1" step=".01" value=".5"></label><span class="small">${esc(a.role || "role unspecified")} · ${esc(a.colorSpace || "color space unspecified")}</span></div><div style="display:flex;gap:12px;flex-wrap:wrap"><div class="ck" style="width:480px;max-width:100%;position:relative"><canvas id="wfTexture" width="512" height="512" style="width:100%;display:block"></canvas><canvas id="wfUV" width="512" height="512" style="position:absolute;inset:0;width:100%;pointer-events:none"></canvas></div><div id="wfMaterialPreview" style="height:330px;flex:1 1 330px"></div></div><p class="small">Drag on the single texture to protect a region on export. Cyan lines show UV triangles; blue rectangles are protected.</p><div class="row2"><button class="btn sm" id="wfClearRegions">Clear protected regions</button><label><input id="wfShowUV" type="checkbox" checked> UV overlay</label><select id="wfTexModel"><option value="">Choose GLB for UV/material preview</option>${api.S.models
        .filter((m) => m.glb || m.orig)
        .map((m) => `<option value="${esc(m.id)}">${esc(m.id)}</option>`)
        .join(
          "",
        )}</select></div><label class="lbl">Texture bindings [{modelId, material, slot, uvSet}]</label><textarea id="wfBindings" rows="3">${esc(json(a.textureBindings || []))}</textarea><button class="btn sm" id="wfSaveBindings">Save bindings / refresh preview</button><p class="small" id="wfTextureStatus" role="status"></p>`,
    );
    const source = api.S.assets.find((x) => x.key === a.key),
      version = source.versions[source.cur],
      blob = version?.blob || source.origBlob;
    if (!blob) {
      $("#wfTextureStatus").textContent = "No texture image";
      return;
    }
    const image = await createImageBitmap(blob),
      canvas = $("#wfTexture"),
      x = canvas.getContext("2d");
    const repaint = () => {
      x.clearRect(0, 0, 512, 512);
      const mode = $("#wfTexMode").value,
        n = mode === "tile" ? 3 : 1;
      for (let y = 0; y < n; y++)
        for (let z = 0; z < n; z++)
          x.drawImage(image, (z * 512) / n, (y * 512) / n, 512 / n, 512 / n);
      if (mode === "alpha") {
        const data = x.getImageData(0, 0, 512, 512),
          cut = +$("#wfAlpha").value * 255;
        for (let i = 0; i < data.data.length; i += 4)
          data.data[i + 3] = data.data[i + 3] < cut ? 0 : 255;
        x.putImageData(data, 0, 0);
      }
      if (mode === "single") {
        x.strokeStyle = "#235bff";
        x.fillStyle = "#235bff33";
        for (const r of a.protectedRegions || []) {
          x.fillRect(r.x * 512, r.y * 512, r.w * 512, r.h * 512);
          x.strokeRect(r.x * 512, r.y * 512, r.w * 512, r.h * 512);
        }
      }
      $("#wfUV").style.display =
        mode === "single" && $("#wfShowUV").checked ? "" : "none";
    };
    $("#wfTexMode").onchange = repaint;
    $("#wfAlpha").oninput = () => {
      repaint();
      activeViewer?.alpha(+$("#wfAlpha").value);
    };
    $("#wfShowUV").onchange = repaint;
    let start = null;
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
        y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
      };
    };
    canvas.onpointerdown = (e) => {
      if ($("#wfTexMode").value === "single") {
        start = pos(e);
        canvas.setPointerCapture(e.pointerId);
      }
    };
    canvas.onpointerup = (e) => {
      if (!start) return;
      const p = pos(e),
        r = {
          x: Math.min(start.x, p.x),
          y: Math.min(start.y, p.y),
          w: Math.abs(p.x - start.x),
          h: Math.abs(p.y - start.y),
        };
      start = null;
      if (r.w > 0.005 && r.h > 0.005) {
        (a.protectedRegions ||= []).push(r);
        a.approved = -1;
        a.status = a.versions.length ? "review" : "todo";
        api.save();
        repaint();
      }
    };
    $("#wfClearRegions").onclick = () => {
      a.protectedRegions = [];
      api.save();
      repaint();
    };
    let seq = 0;
    async function materialPreview() {
      const n = ++seq;
      activeViewer?.dispose();
      activeViewer = null;
      $("#wfUV").getContext("2d").clearRect(0, 0, 512, 512);
      const model = api.S.models.find((m) => m.id === $("#wfTexModel").value);
      if (!model) return;
      $("#wfTextureStatus").textContent = "Loading model UVs…";
      try {
        const t = await three(),
          view = await t.viewer($("#wfMaterialPreview"), [
            { blob: (model.glb || model.orig).blob, name: model.id },
          ]);
        if (n !== seq || !d.open) {
          view.dispose();
          return;
        }
        activeViewer = view;
        const binding =
            (a.textureBindings || []).find((b) => b.modelId === model.id) || {},
          count = await view.texture(
            blob,
            binding,
            a.role,
            a.colorSpace,
            +$("#wfAlpha").value,
          ),
          triangles = view.uv(
            $("#wfUV"),
            binding.material || "",
            binding.uvSet || 0,
          );
        $("#wfTextureStatus").textContent =
          `${count} materials previewed · ${triangles} UV triangles. Preview does not change the model file.`;
      } catch (e) {
        $("#wfTextureStatus").textContent = e.message;
      }
    }
    $("#wfSaveBindings").onclick = () => {
      try {
        const b = JSON.parse($("#wfBindings").value);
        if (
          !Array.isArray(b) ||
          b.some(
            (v) => !v.modelId || !api.S.models.some((m) => m.id === v.modelId),
          )
        )
          throw Error("Bindings must reference an imported modelId");
        a.textureBindings = b;
        api.save();
        materialPreview();
      } catch (e) {
        $("#wfTextureStatus").textContent = e.message;
      }
    };
    $("#wfTexModel").onchange = materialPreview;
    const binding = a.textureBindings?.[0];
    if (binding) $("#wfTexModel").value = binding.modelId;
    repaint();
    await materialPreview();
    d.addEventListener(
      "close",
      () => {
        seq++;
        image.close();
      },
      { once: true },
    );
  }
  function assetMetadata(a) {
    return {
      uses: a.uses || [],
      textureBindings: a.textureBindings || [],
      protectedRegions: a.protectedRegions || [],
      sourceHash: a.sourceHash || null,
      sourcePixels: a.sourcePixels || null,
    };
  }
  function splitAsset(a, id, slots) {
    if (
      !api.safeId(id) ||
      api.S.assets.some((x) => x.id === id) ||
      api.S.models.some((x) => x.id === id) ||
      api.S.packs.some((x) => x.id === id)
    )
      throw Error("Choose a new, unique stable ID");
    if (!slots.length || slots.some((s) => !a.uses?.some((u) => u.slot === s)))
      throw Error("Select existing usage slots");
    const b = api.makeAsset({
      ...a,
      key: undefined,
      id,
      parent: null,
      kind: null,
      label: "",
      group: null,
      uses: a.uses.filter((u) => slots.includes(u.slot)),
      sourceHash: null,
    });
    b.versions = [];
    b.cur = -1;
    b.approved = -1;
    b.status = "todo";
    api.S.assets.push(b);
    api.S.bindingPlans ||= [];
    api.S.bindingPlans.push({
      id: crypto.randomUUID(),
      from: a.id,
      to: id,
      slots,
      status: "pending",
      created: new Date().toISOString(),
    });
    api.save();
    return b;
  }
  function usageDialog(a) {
    modal(
      "Usage slots · " + a.id,
      `<p>These are declared bindings. Splitting creates a new asset and a pending binding plan; it does not edit the game.</p><label class="lbl">Usage list [{slot, source, kind}]</label><textarea id="wfUses" rows="5">${esc(json(a.uses || []))}</textarea><button class="btn sm" id="wfSaveUses">Save usage list</button><div id="wfSlots">${(a.uses || []).map((u) => `<label class="opt"><input type="checkbox" value="${esc(u.slot)}"> ${esc(u.slot)} · ${esc(u.source || "")}</label>`).join("")}</div><div class="row2"><input id="wfNewId" placeholder="New stable id, e.g. item_carrot_juice"><button class="btn pri" id="wfSplit">Split selected uses</button></div><p id="wfUsageStatus" role="status"></p>`,
    );
    $("#wfSaveUses").onclick = () => {
      try {
        const uses = JSON.parse($("#wfUses").value);
        if (
          !Array.isArray(uses) ||
          uses.some((u) => typeof u.slot !== "string" || !u.slot) ||
          new Set(uses.map((u) => u.slot)).size !== uses.length
        )
          throw Error("Use unique, non-empty slots");
        a.uses = uses;
        api.save();
        usageDialog(a);
      } catch (e) {
        $("#wfUsageStatus").textContent = e.message;
      }
    };
    $("#wfSplit").onclick = () => {
      try {
        const b = splitAsset(
          a,
          $("#wfNewId").value.trim(),
          [...document.querySelectorAll("#wfSlots input:checked")].map(
            (e) => e.value,
          ),
        );
        $("#wfUsageStatus").textContent =
          "Created " + b.id + "; binding plan pending game integration.";
        api.render();
      } catch (e) {
        $("#wfUsageStatus").textContent = e.message;
      }
    };
  }
  function progress(label, total = 0) {
    if (importJob) throw Error("An import is already running");
    importJob = { cancelled: false };
    const d = document.createElement("dialog");
    d.id = "wfProgress";
    d.innerHTML = `<div class="dlg"><b>${esc(label)}</b><progress max="${total || 1}" value="0"></progress><span class="small" role="status">Reading ZIP…</span><button class="btn">Cancel</button></div>`;
    document.body.append(d);
    d.showModal();
    d.querySelector("button").onclick = () => {
      importJob.cancelled = true;
      d.querySelector("[role=status]").textContent =
        "Cancelling before changes are applied…";
    };
    d.oncancel = (e) => {
      e.preventDefault();
      importJob.cancelled = true;
    };
    return {
      check() {
        if (importJob.cancelled)
          throw Error("Import cancelled; current work kept");
      },
      update(n, total, text) {
        this.check();
        d.querySelector("progress").max = total || 1;
        d.querySelector("progress").value = n;
        d.querySelector("[role=status]").textContent =
          text || `${n} / ${total}`;
      },
      close() {
        d.close();
        d.remove();
        importJob = null;
      },
    };
  }
  async function mergeIncoming(
    incoming,
    { choices = null, preview = true } = {},
  ) {
    if (incoming.game && api.S.game && incoming.game !== api.S.game)
      throw Error("Merge belongs to another game: " + incoming.game);
    const s = api.S,
      rows = [];
    for (const kind of ["assets", "models", "packs"])
      for (const item of incoming[kind] || []) {
        const old = s[kind].find((x) => x.id === item.id);
        const b =
            kind === "assets"
              ? item.origBlob
              : kind === "models"
                ? item.orig?.blob
                : item.currentBlob,
          ob =
            kind === "assets"
              ? old?.origBlob
              : kind === "models"
                ? old?.orig?.blob
                : old?.current?.blob;
        const sameBytes =
          b && ob ? (await hash(b)) === (await hash(ob)) : !b && !ob;
        const metadata =
          kind === "assets"
            ? (x) => ({
                w: x.w,
                h: x.h,
                scale: x.scale,
                anchor: x.anchor,
                nine: x.nine,
                ...assetMetadata(x),
              })
            : kind === "models"
              ? (x) => ({
                  nodes: x.nodes,
                  clips: x.clips,
                  maxTris: x.maxTris,
                  contract: x.contract,
                })
              : (x) => ({
                  w: x.w,
                  h: x.h,
                  layers: x.layers?.map((l) => l.id || l),
                });
        const unchanged =
          old && sameBytes && same(metadata(old), metadata(item));
        rows.push({
          kind,
          id: item.id,
          old,
          item,
          state: !old ? "new" : unchanged ? "unchanged" : "conflict",
        });
      }
    if (preview && !choices) {
      modal(
        "Merge game export",
        `<p>Existing versions, prompts and approvals are kept by default. “Update source” keeps versions, records the previous source and asks for review again. Missing IDs are never deleted.</p><table style="width:100%"><thead><tr><th>ID</th><th>Change</th><th>Action</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${esc(r.id)}</td><td>${r.state}</td><td>${r.state === "conflict" ? `<select data-merge="${i}"><option value="keep">Keep current work</option><option value="update">Update source, keep versions</option></select>` : r.state === "new" ? "Add" : "Keep"}</td></tr>`).join("")}</tbody></table><div class="row2"><button class="btn pri" id="wfMergeApply">Apply merge</button><span class="small" id="wfMergeStatus"></span></div>`,
      );
      return new Promise((resolve) => {
        let applied = false;
        $("#wfDialog").addEventListener(
          "close",
          () => {
            if (!applied)
              resolve({
                cancelled: true,
                rows: rows.map(({ kind, id, state }) => ({ kind, id, state })),
              });
          },
          { once: true },
        );
        $("#wfMergeApply").onclick = async () => {
          try {
            const selected = Object.fromEntries(
              [...document.querySelectorAll("[data-merge]")].map((e) => [
                rows[+e.dataset.merge].id,
                e.value,
              ]),
            );
            const result = await mergeIncoming(incoming, {
              choices: selected,
              preview: false,
            });
            applied = true;
            $("#wfDialog").close();
            api.render();
            resolve(result);
          } catch (e) {
            $("#wfMergeStatus").textContent = e.message;
          }
        };
      });
    }
    const changes = [];
    for (const r of rows) {
      if (
        r.state === "unchanged" ||
        (r.state === "conflict" && choices?.[r.id] !== "update")
      )
        continue;
      const { old, item, kind } = r;
      if (!old) {
        if (kind === "assets") s.assets.push(item);
        else if (kind === "models") s.models.push(api.makeModel(item));
        else await api.importPackList({ packs: [item] });
        changes.push(r.id);
        continue;
      }
      if (kind === "assets") {
        old.sourceHistory ||= [];
        old.sourceHistory.push({
          blob: old.origBlob,
          w: old.w,
          h: old.h,
          scale: old.scale,
          sourceHash: old.sourceHash,
          at: Date.now(),
        });
        const kept = {
          key: old.key,
          versions: old.versions,
          cur: old.cur,
          note: old.note,
          group: old.group,
          sourceHistory: old.sourceHistory,
        };
        Object.assign(old, item, kept, {
          approved: -1,
          status: old.versions.length ? "review" : "todo",
        });
      } else if (kind === "models") {
        Object.assign(old, {
          orig: item.orig,
          nodes: item.nodes,
          clips: item.clips,
          maxTris: item.maxTris,
          contract: item.contract,
          views: item.views,
          approved: false,
        });
      } else {
        if (item.currentBlob)
          old.current = api.mkRef(item.currentBlob, "reimport.png");
        old.approved = false;
      }
      changes.push(r.id);
    }
    // Incoming keys are local to the imported batch. Translate them through stable IDs.
    const keyIds = new Map((incoming.assets || []).map((a) => [a.key, a.id]));
    for (const a of s.assets)
      if (a.parent && keyIds.has(a.parent)) {
        const p = s.assets.find((p) => p.id === keyIds.get(a.parent));
        if (p) a.parent = p.key;
      }
    api.save();
    return {
      cancelled: false,
      changed: changes,
      rows: rows.map(({ kind, id, state }) => ({ kind, id, state })),
    };
  }
  async function recordExport(man, zip) {
    const exportId = crypto.randomUUID(),
      files = [];
    for (const [id, path] of Object.entries(man)) {
      const blob = await zip.file("assets/" + path).async("blob");
      files.push({ id, path, sha256: await hash(blob), bytes: blob.size });
    }
    const data = {
      schemaVersion: 1,
      game: api.S.game,
      exportId,
      created: new Date().toISOString(),
      files,
      bindingPlans: api.S.bindingPlans || [],
    };
    zip.file("studio-handoff.json", json(data));
    api.S.lastExport = data;
    api.S.exportHashes ||= {};
    for (const f of files) api.S.exportHashes[f.id] = f.sha256;
    api.save();
    return data;
  }
  function acceptReceipt(receipt) {
    if (receipt.schemaVersion !== 1 || !Array.isArray(receipt.items))
      throw Error("Unsupported integration receipt");
    if (receipt.game !== api.S.game)
      throw Error("Receipt belongs to another game");
    const exported = api.S.lastExport;
    if (!exported || receipt.exportId !== exported.exportId)
      throw Error("Receipt does not match the last export");
    const seen = new Set();
    for (const item of receipt.items) {
      const file = exported.files.find((f) => f.id === item.id);
      if (seen.has(item.id) || !file || item.sha256 !== file.sha256)
        throw Error("Receipt asset/hash mismatch: " + item.id);
      seen.add(item.id);
      if (
        !["imported", "bound", "loaded", "fallback", "failed"].includes(
          item.status,
        )
      )
        throw Error("Unknown receipt status");
      if (
        item.status === "loaded" &&
        (!item.evidence?.path ||
          item.evidence.path !== item.runtimePath ||
          item.evidence.sha256 !== item.runtimeSHA256 ||
          !item.evidence.screenshot)
      )
        throw Error(
          "Loaded requires matching runtime hash/path and screenshot evidence",
        );
    }
    api.S.receipts ||= [];
    api.S.receipts.push(receipt);
    api.save();
    return receipt.items.length;
  }
  function integrationDialog() {
    const receipt = api.S.receipts?.at(-1),
      exported = api.S.lastExport;
    modal(
      "Game integration",
      `<p>Studio approval is separate from runtime use. Import the adapter receipt for the matching export.</p><div class="row2"><button class="btn pri" id="wfReceiptImport">Import receipt JSON</button>${exported ? '<button class="btn" id="wfHandoff">Download handoff JSON</button>' : ""}</div><p id="wfReceiptStatus" role="status"></p><table style="width:100%"><tr><th>ID</th><th>Status</th><th>Evidence</th></tr>${(
        exported?.files || []
      )
        .map((f) => {
          const r = receipt?.items.find((i) => i.id === f.id);
          return `<tr><td>${esc(f.id)}</td><td>${esc(r?.status || "exported")}</td><td>${esc(r?.evidence?.path || r?.message || "Awaiting game receipt")}</td></tr>`;
        })
        .join(
          "",
        )}</table><details><summary>Pending binding plans</summary><pre class="code">${esc(json(api.S.bindingPlans || []))}</pre></details>`,
    );
    $("#wfReceiptImport").onclick = async () => {
      const f = (await api.pickFile(".json"))[0];
      if (!f) return;
      try {
        const n = acceptReceipt(JSON.parse(await f.text()));
        integrationDialog();
        $("#wfReceiptStatus").textContent = `Accepted ${n} receipt items`;
      } catch (e) {
        $("#wfReceiptStatus").textContent = e.message;
      }
    };
    if ($("#wfHandoff"))
      $("#wfHandoff").onclick = () =>
        api.download(
          new Blob([json(exported)], { type: "application/json" }),
          "studio-handoff.json",
        );
  }
  function enhance() {
    if (!api) return;
    const s = api.S;
    if ($("#oDrop") && !$("#wfMergeOpen")) {
      const b = document.createElement("button");
      b.className = "btn";
      b.id = "wfMergeOpen";
      b.textContent = "Merge game ZIP into current work";
      b.disabled =
        !api.S.assets.length && !api.S.models.length && !api.S.packs.length;
      $("#oDrop").after(b);
      b.onclick = async () => {
        const f = (await api.pickFile(".zip"))[0];
        if (f)
          try {
            await api.openZip(f, { merge: true });
          } catch (e) {
            api.toast(e.message, 8000);
          }
      };
    }
    if (s.screen === "models" && $("#mdDrop") && !$("#wfModelReview")) {
      const m = s.models.find((m) => m.key === s.model);
      if (!m) return;
      const box = document.createElement("div");
      box.id = "wfModelReview";
      box.className = "card";
      box.innerHTML = `<div class="row2"><button class="btn pri" id="wfModelPreview" ${m.glb || m.orig ? "" : "disabled"}>Open live 3D preview</button><button class="btn" id="wfModelRecheck" ${m.glb || m.orig ? "" : "disabled"}>Recheck file / rig</button></div><details><summary>Model contract</summary><textarea id="wfModelContract" rows="7">${esc(json(m.contract || {}))}</textarea><button class="btn sm" id="wfContractSave">Save contract</button></details><p id="wfModelStatus" class="small" role="status">File checks do not certify game animation or shaders.</p>`;
      $("#mdDrop").before(box);
      $("#wfModelPreview").onclick = () => previewModel(m);
      $("#wfModelRecheck").onclick = async () => {
        try {
          if (m.orig) m.orig.info = await inspectGlb(m.orig.blob);
          if (m.glb) m.glb.info = await inspectGlb(m.glb.blob);
          m.approved = false;
          api.save();
          api.render();
        } catch (e) {
          $("#wfModelStatus").textContent = e.message;
        }
      };
      $("#wfContractSave").onclick = () => {
        try {
          const c = validateContract(JSON.parse($("#wfModelContract").value));
          m.contract = c;
          m.approved = false;
          api.save();
          api.render();
        } catch (e) {
          $("#wfModelStatus").textContent = e.message;
        }
      };
      const errors = m.orig?.info.validation?.issues.numErrors || 0;
      if (errors)
        $("#wfModelStatus").textContent =
          `Reference GLB: ${errors} validation errors. It is retained for comparison, not certified for export.`;
      if (m.orig || m.glb) {
        const b = document.createElement("button");
        b.className = "btn sm";
        b.textContent = "Download validation report";
        box.append(b);
        b.onclick = () =>
          api.download(
            new Blob(
              [
                json({
                  id: m.id,
                  contract: m.contract,
                  reference: m.orig?.info,
                  candidate: m.glb?.info,
                }),
              ],
              { type: "application/json" },
            ),
            m.id + "-validation.json",
          );
      }
    }
    if ($("#dvBack") && !$("#wfAssetTools")) {
      const a = s.assets.find((a) => a.key === s.review);
      if (a) {
        const box = document.createElement("div");
        box.id = "wfAssetTools";
        box.className = "row2";
        box.innerHTML = `<button class="btn sm" id="wfUsage">Usage / split ID (${a.uses?.length || 0})</button>${a.isTexture ? '<button class="btn sm" id="wfTextureReview">Texture / UV / protected regions</button>' : ""}`;
        $("#dvBack").parentElement.after(box);
        $("#wfUsage").onclick = () => usageDialog(a);
        if ($("#wfTextureReview"))
          $("#wfTextureReview").onclick = () => previewTexture(a);
      }
    }
    if ($("#eGo") && !$("#wfIntegration")) {
      const b = document.createElement("button");
      b.id = "wfIntegration";
      b.className = "btn";
      b.textContent = "Game integration / receipts";
      $("#eGo").parentElement.append(b);
      b.onclick = integrationDialog;
    }
  }
  function bind(value) {
    api = value;
    new MutationObserver(enhance).observe(document.body, {
      childList: true,
      subtree: true,
    });
    enhance();
  }
  return {
    bind,
    three,
    inspectGlb,
    modelIssues,
    previewModel,
    previewTexture,
    protectRegions,
    validateRegions,
    validateContract,
    assetMetadata,
    splitAsset,
    progress,
    mergeIncoming,
    recordExport,
    acceptReceipt,
    hash,
    get viewer() {
      return activeViewer;
    },
  };
})();
