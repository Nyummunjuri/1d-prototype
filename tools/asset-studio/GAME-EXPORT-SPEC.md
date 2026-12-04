# Asset Studio ⇄ game contract

For the AI / developer on the **game side**. Asset Studio lives outside the game
(`1DPrototype/tools/asset-studio/`) and never edits game code. The two sides only exchange files.

- Game → Studio: one **export zip** (section 1)
- Studio → game: `assets/` folder with `manifest.json`, layer images, pack JSON, `.glb` models (sections 2–3)

The same texts are inside Asset Studio under **Rules / Prompts**.

---

## 1. Export for Studio (game → Studio)

```
Add an "Export for Asset Studio" script to this game. It must not change how the game plays or looks.

Asset Studio is a separate tool that lives outside the game. It cannot read a game made of several
files, so the game hands it one zip.

Make tools/export-for-studio (a small page or a node script) that writes <game>-studio-export.zip:

manifest.json
{ "game": "<name>",
  "assets":   [ { "id", "file", "type": "ui" | "art", "use", "w", "h", "transparent" } ],
  "packs":    [ { "id", "w", "h", "layers": ["bg","char","items","fx"], "use", "brief",
                  "current": "packs/<id>.png" } ],
  "models":   [ { "id", "type", "use", "file": "models/<id>.glb", "nodes": [], "clips": [], "maxTris": 0,
                  "views": { "front": "models/<id>_front.png", "side": "…", "back": "…", "3q": "…" } } ],
  "textures": [ { "id", "file", "w", "h", "use" } ],
  "screens":  [ { "name", "file": "screens/<name>.png" } ] }
Every "file" is a path inside the zip. Leave out a section the game does not have.
Optional asset metadata: preserveCanvas (defaults true for game exports), anchor:[x,y],
nine:[top,right,bottom,left], scale (defaults 1), parentId (alias parent), kind:"frame"|"part", label.
Parent references a root asset id, never a Studio session key. Explicit null keeps a piece independent.
Textures also accept transparent (defaults true), role (e.g. color, normal, mask, lightmap), colorSpace.
Keep texture dimensions and UV layout. Color space is retained metadata, not an automatic conversion.
IDs must be unique across assets/textures/packs/models. All declared files must exist, with relative
paths and no .. segments. Invalid entries stop the import before replacing current work.
The runtime assets/manifest.json remains key -> relative path. Studio's pack.json stores piece metadata;
use .studio for full editable sessions, versions, packs and models.

What goes in
- assets: every 2D piece the game draws (UI, icons, sprites), each alone on a transparent
  background, at 2× its on-screen size. w and h are the on-screen size.
- packs: every layered card (shop / IAP). current = the picture the game shows today.
  brief = one sentence saying what the card shows. w, h = the size the game wants back.
- models: every 3D model. nodes = the part names the code animates; clips = the clip names the
  code plays; views = 512×512 renders on a transparent background, straight-on camera, the model
  filling the frame.
- textures: flat textures (ground, sky, patterns).
- screens: 3–6 screenshots of real gameplay moments, with no debug UI.

Getting files back
- Asset Studio exports assets/manifest.json (key → file path under assets/) plus the files.
  Copy its assets/ folder over the game's assets/ and merge the manifest keys — never delete a key
  you do not recognise.
- The game loads only what the manifest lists and keeps its built-in art for everything else.

Report: how many assets / packs / models / textures / screens were exported, and anything that
could not be exported and why.
```

## 2. Play packs in the game (Studio → game)

```
Add a layered-card player to the game, for the packs Asset Studio exports.

Files — all listed in assets/manifest.json; load only what it lists
  "<id>"                  → <id>.json
  "<id>__<layer>"         → one image per layer, e.g. iap_starter__bg.webp, iap_starter__char.webp
  "<id>__<layer>_blink"   → optional closed-eyes frame of that layer

<id>.json
{ "id": "iap_starter", "size": [1200, 800],
  "layers": [
    { "id": "bg",    "anim": "none" },
    { "id": "items", "anim": "float",   "pivot": [600, 620], "px": 6, "deg": 2, "delay": 0.2, "speed": 3 },
    { "id": "char",  "anim": "breathe", "pivot": [420, 760], "amount": 0.025, "speed": 3,
      "blink": "char_blink", "blinkEvery": 4 },
    { "id": "fx",    "anim": "twinkle", "speed": 1.6, "min": 0.45 } ] }
layers are listed bottom → top. Every layer image is the full card size, so draw each one at the
card's origin and scale the whole card to its on-screen size. pivot and px are in card pixels.

Motion — t in seconds, ph = 2π · (t + delay) / speed (delay is 0 and speed is 3 when absent)
  none     nothing
  breathe  scaleY = 1 + amount · sin(ph), about pivot
  bob      translateY = px · sin(ph)
  sway     rotate = deg · sin(ph) degrees, about pivot
  float    translateY = px · sin(ph) and rotate = deg · sin(ph + π/2) degrees, about pivot
  twinkle  opacity = min + (1 − min) · (0.5 + 0.5 · sin(ph))   (min is 0.45 when absent)
  blink    a layer with "blink" shows the image "<id>__<blink>" instead of its own
           while (t mod blinkEvery) < 0.12

Rules
- No "<id>" key in the manifest → keep drawing the old single picture / placeholder.
- Load layer images lazily and never block start-up. Until every layer of a card is loaded,
  show the placeholder.
- One requestAnimationFrame loop for all visible cards; stop it when no card is on screen.
- With prefers-reduced-motion, draw the layers still.
- Do not rename files or JSON fields — Asset Studio writes exactly these.
```

### What Studio writes for a pack

```
assets/iap/                      (folder can be changed per project in the Pack tab)
  <id>__bg.webp
  <id>__char.webp
  <id>__char_blink.webp          optional
  <id>__items.webp
  <id>__fx.webp
  <id>.json
assets/manifest.json             keys for every file above
_versions/<id>/…                 every version, mask and prompt (PNG) — not for the game
```

- Every layer is the **full card size** with a transparent surround; `bg` is opaque. WebP, quality 90.
- Manifest keys → paths relative to `assets/`:
  `"iap_starter__bg": "iap/iap_starter__bg.webp"`, …, `"iap_starter": "iap/iap_starter.json"`.
  The zip's manifest lists only what Studio exported — **merge** it into the game's manifest.
- A raw export (layers cut but not regenerated) uses `bg` = the whole picture and `"anim": "none"` everywhere.
- Fields added to the original schema example: `speed` on `float`, `min` on `twinkle`
  (both optional for the player — defaults 3 and 0.45).

## 3. 3D models

- Studio exports only models that passed its checks and were approved:
  `assets/models/<id>.glb`, manifest key `"<id>": "models/<id>.glb"`.
- Checks: the file is a valid `.glb`; every name in `nodes` exists; every name in `clips` exists;
  triangle count ≤ `maxTris` (when set). Warnings: file > 5 MB, size very different from the current model.
- Code-animated models (no clips, like Zoo Tram v2) must keep the named parts
  (`Head`, `EyeL`, `EyeR`, `ArmL`, `ArmR`, `LegL`, `LegR`, `Tail`, `Mane`, `Hat`, `MouthAt` …)
  as separate nodes — put them in `nodes` so Studio can refuse a file that would not animate.
- View pictures and their restyled versions are concept art (`_concepts/`), never loaded by the game.

## 4. Import compatibility and metadata (2026-12-04 fix)

- `parentId` / `parent` is optional. Supply `kind` (`frame` or `part`) when a parent is set. Explicit relationships take precedence over filename inference. One root plus children is supported; nested or cyclic groups are rejected. Old `<id>_<pose>` inference remains; `<id>__<part>` is also recognised.
- `anchor` uses logical box coordinates; `nine` is `[top,right,bottom,left]`. Positive `scale` multiplies `w/h` for Game size export. Existing ZIPs keep scale 1 unless supplied; HTML ART render uses scale 2 as before. Import does not infer a new export size from source pixels.
- Game-export ZIP images and HTML textures preserve their canvas by default. Explicit `preserveCanvas:false` is honoured. Legacy flat packs and stored `.studio` values retain their previous defaults.
- `transparent`, `role`, `colorSpace`, `isTexture`, canvas/pivot/9-slice and frame/part labels persist in `.studio` and `pack.json` pieces. A selected child exported without its parent opens as a standalone piece and retains `sourceParentId`. This is not automatic merging into another session.
- ZIP import checks IDs, fields, paths, file presence and image decoding before replacing current work. Open displays an error report for failures. IDs use letters/numbers followed by letters/numbers/underscore/hyphen/dot; reserved prototype keys are refused. Invalid JSON does not silently become an image pack.
- The runtime `assets/manifest.json` format is unchanged. Export refuses duplicate keys across image, pack and model outputs. Reopening an exported ZIP restores piece metadata; `.studio` remains the full-fidelity editable project format.
- HTML supports `__MODELS.textures` with `renderTexture(id)` returning a PNG data URL, including `list:[]` with textures only. Texture role/color space appear in review; known data texture roles show a repaint warning. Studio does not validate UV/material semantics or convert color space.
- Warning-only GLBs show **Acknowledge warnings & approve**. Missing required nodes/clips, missing mesh or excess triangles still prevent approval/export. This is the existing model check, not a complete glTF/rig validator.

## 5. Review workflow fields and receipts (additive, 2026-12-04)

The current implementation also validates binary glTF with the Khronos validator and decodes it with Three.js. File/contract checks are separate from in-game verification. Legacy reference GLBs may contain errors and are retained for comparison; invalid candidates are blocked. Cached backup model checks must be rerun before export.

Optional image/texture fields:

```json
{
  "uses": [{"slot":"care.treat.icon","source":"src/ui/care.js","kind":"image"}],
  "sourceHash":"sha256 of original game source bytes",
  "sourcePixels":[512,512],
  "textureBindings":[{"modelId":"char_alpaca","material":"Body","slot":"map","uvSet":0}],
  "protectedRegions":[{"x":0,"y":0,"w":0.25,"h":1}]
}
```

- `w/h` are the canonical logical box. `sourcePixels` describe the input image; Game size export uses `w * scale` and `h * scale`. ZIP scale defaults 1; HTML ART render remains scale 2.
- Protected regions use normalized coordinates. Export composites the original pixels into these rectangles after fitting; it does not rely on AI following a mask. The preview never writes into GLB materials. UV overlay follows glTF's top-left texture convention and the declared UV set.
- Uses are declared integration slots, not an assertion that Studio found every code reference. Split creates a new stable ID and a pending `{from,to,slots,status}` plan. The original bindings are retained until the game integrates the plan.

Optional model `contract`:

```json
{
  "parents":{"Head":"Root"}, "skinCount":1,
  "materials":["Body"], "materialBindings":[{"node":"BodyMesh","material":"Body"}],
  "preserveRig":true, "feetY":0, "tolerance":0.01,
  "units":"metres", "up":"+Y", "forward":"+Z", "pivot":"feet",
  "lodGroup":"alpaca", "lodNodes":["Root","Head"],
  "customValidator":"game harness: fur and code animation"
}
```

`preserveRig` compares named hierarchy/transforms and inverse bind matrices/joint lists to the imported reference. Geometry world bounds include transforms. Unit/orientation/pivot declarations are checked against `asset.extras.studio`; unknown semantics and custom game validators remain explicit warnings, not guessed facts. The renderer supports its bundled glTF features; decoder-dependent extensions without a bundled decoder report an error.

Studio export adds `studio-handoff.json` (outside `assets/`) with `schemaVersion:1`, game, unique exportId, files `{id,path,sha256,bytes}` and bindingPlans. Runtime `assets/manifest.json` is unchanged.

Game adapter receipt:

```json
{
  "schemaVersion":1, "game":"D3-Alpaca go", "exportId":"matching export id",
  "items":[{"id":"ui_coin","sha256":"exported file hash","status":"loaded",
    "runtimePath":"img/ui/coin.webp","runtimeSHA256":"converted runtime file hash",
    "evidence":{"path":"img/ui/coin.webp","sha256":"same runtime hash",
      "screenshot":"output/after.png","beforeScreenshot":"output/before.png"}}]
}
```

Status meanings: `imported` = files stored; `bound` = runtime binding written; `loaded` = actual game requested and decoded the applied bytes in the tested view; `fallback` = game adapter observed a fallback; `failed` = load/check failed. Studio rejects mismatching game/export ID/hash and loaded claims without matching runtime path/hash and screenshot evidence. A receipt covers the last exported files, not later unexported edits. The Alpaca adapter does not invent fallback status when it only observes a missing request.

Merge import matches stable ID and compares source bytes/metadata. Missing IDs are not deleted. Conflicts default to Keep current work; Update source retains versions, stores prior image source metadata and clears approval for review. Packs retain their existing composition when source art changes; model replacements retain the edited GLB but require review again. This is a reviewed merge, not silent replacement or arbitrary game-source editing.
