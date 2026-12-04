---
name: "asset-ready-prototype"
description: "Use when building or editing an HTML game prototype (2D canvas, layered shop cards, or 3D Three.js): structure all art, packs and models as named, registered pieces with file override so Asset Studio can extract and swap them."
---

# Asset-ready HTML game prototype

Every prototype is drawn in code (canvas, SVG or CSS), but its art must be easy to pull out, restyle in Asset Studio, and swap back as SVG or PNG files without touching game logic. Follow these rules for every new prototype, and when adding art to an existing one.

## 1. One function per art piece
- Each visual piece (character, item, button, panel, background layer, decoration, icon, effect) is drawn by its own function and nothing else draws it.
- The function draws the piece inside its own box with the origin at the box's top-left, at a fixed design size (`w`, `h`). The game positions, scales and rotates it; the function never reads game state except an optional `frame` and simple params.
- No piece is drawn inline inside the game loop. The same piece shown in two places calls the same function.
- Do not bake text into art. Labels, numbers and words are drawn by code on top, so art can be regenerated and text stays editable.
- Keep background layers separate: plain backdrop, each decoration, foreground frame pieces are their own ids, never one baked scene.

## 2. One art registry at the top of the file
A single `ART` list right after the constants, one entry per piece:

```js
const ART = [
  {id:'frog_green_teen', w:60,  h:60, type:'art', use:'green teen frog, swamp and kayak',
   frames:['normal','sleep','eat'], anchor:[30,52]},
  {id:'load_icon', w:48, h:48, type:'ui', use:'weight gauge icon',
   parts:['boat','face']},
  {id:'panel_card', w:200, h:120, type:'ui', use:'cream card behind popups', nine:[24,24,24,24]},
  {id:'btn_play', w:200, h:70, type:'ui', use:'Play button on the cover'},
];
```

- `id`: snake_case with a category prefix (`frog_`, `btn_`, `panel_`, `bg_`, `deco_`, `icon_`, `item_`, `fx_`). Never rename an id once art exists for it.
- `type`: `'ui'` (HUD, buttons, panels, icons) or `'art'` (world, characters, scene).
- `use`: one short line saying where it appears.
- `frames`: list every pose the game switches between (sleep, eat, open, pressed). Each frame is drawn in the same box with the same anchor so swapping never makes it jump.
- `parts`: list pieces that move separately (eyes vs body, boat vs face). Each part is drawn as its own id `<id>__<part>` in the same box, and code layers them.
- `anchor`: the pivot / feet point in box pixels, used for rotation and alignment.
- `nine`: 9-slice insets `[top,right,bottom,left]` for panels that stretch.
- Anything that animates is animated in code (move, scale, rotate, fade, swap frames). Art only supplies the pieces.

## 3. SVG / PNG override for every piece
All drawing goes through one helper:

```js
drawArt(ctx, id, x, y, {frame, scale, rot, alpha, w, h})
```

- Never probe for files by name (no request per id/frame/part): that floods the network with 404s and slows start-up. At start, fetch `assets/manifest.json` once. It maps keys to files, e.g. `{"frog_green_teen":"frog_green_teen.png","frog_green_teen_eat":"frog_green_teen_eat.svg","load_icon__boat":"load_icon__boat.png"}`. Load only the files it lists; no manifest (or a failed fetch) = everything is drawn by code, with zero image requests.
- Never block the game on image loading: start immediately with the code-drawn pieces and swap each image in as it finishes loading. If a listed file fails to load, keep the code version.
- When an image exists for a piece it draws that image fitted to the piece's box (respecting `anchor` and `nine`), otherwise it calls the code-drawn function.
- Asset Studio writes `assets/manifest.json` on export; when adding files by hand, add them to the manifest.
- SVG suits flat UI designed by hand (icons, buttons, panels): crisp at any size. PNG suits painted art and anything AI-generated. Rasterize SVGs once into the cache at device resolution; avoid relying on SVG filters.
- Pieces not in the manifest fall back to code, so new art can be dropped in piece by piece.
- The helper caches each piece/frame at device resolution in an offscreen canvas and reuses it every frame (this also keeps the game smooth).

## 4. Export hook
Expose this so Asset Studio can extract all art automatically:

```js
window.__ART = {
  list: ART,
  render(id, frame, scale = 2) { /* draws the piece alone on a transparent canvas of w*scale × h*scale and returns a PNG data URL */ },
};
```

## 5. Layered cards (shop / IAP packs, big pictures that move)
Big illustrations that should move a little (shop cards, offer banners) are *packs*, not single pieces: Asset Studio's Pack tab makes one picture, cuts it into layers, and exports each layer plus a small JSON.

- List them in `PACKS`, next to `ART`:

```js
const PACKS = [
  {id:'iap_starter', w:1200, h:800, layers:['bg','char','items','fx'],
   use:'starter pack card in the shop', brief:'A lion with a crown next to an open treasure chest'},
];
```

- Draw every card through `drawPack(ctx, id, x, y, w, h, t)`. When the manifest has the key `<id>` (a JSON file), load it and the layer images `<id>__<layer>` (plus `<id>__<layer>_blink` when listed) and play the motion; otherwise draw the placeholder (the old single image or code).
- `<id>.json` is `{id, size:[w,h], layers:[{id, anim, pivot?, ...}]}`. Layers are listed bottom to top, every layer image is the full card size, `pivot` and `px` are in card pixels.
- Motion, with `ph = 2π·(t + delay)/speed` (delay 0 and speed 3 when absent): `none`; `breathe` scaleY = 1 + amount·sin(ph) about pivot; `bob` translateY = px·sin(ph); `sway` rotate = deg·sin(ph) degrees about pivot; `float` translateY = px·sin(ph) and rotate = deg·sin(ph + π/2) degrees about pivot; `twinkle` opacity = min + (1 − min)·(0.5 + 0.5·sin(ph)), min 0.45 when absent. A layer with `blink` shows the image `<id>__<blink>` while `(t mod blinkEvery) < 0.12`.
- Load layers lazily, never block start-up, and show the placeholder until every layer of a card has loaded. One animation loop for all visible cards; draw the layers still under `prefers-reduced-motion`. Never rename these files or JSON fields — Asset Studio writes exactly these.
- Export hook: `window.__ART.packs = PACKS` and `window.__ART.renderPack(id)` → PNG data URL of the placeholder card.

## 6. 3D games (Three.js)
When the prototype is 3D, keep every rule above for 2D pieces (UI, HUD icons, buttons, sprites go through `ART` and `drawArt`), and add these for models and textures:

- **One function per model.** Each in-game object (character, prop, scenery piece, pickup, effect) is built by its own function that returns a `THREE.Object3D`, using simple low-poly primitives as placeholders. The same object in several places calls the same function.
- **Normalised models.** Pivot at the feet/base centre, facing +Z, real size in metres. The game positions, rotates and scales it; the function reads no game state.
- **Animations by name — pick one style per model and record it in `MODELS`.** *Clips*: placeholder animations use standard clip names (`idle`, `walk`, `run`, `jump`, `hit`, `eat`, `sleep`, `win`, `lose`); the game always asks for clips by name, never by index, so a loaded model's clips drop in. List them in `clips`. *Named parts*: when code animates the model itself (turning a head, swinging arms), every moving part is its own named node (`Head`, `EyeL`, `EyeR`, `ArmL`, `ArmR`, `LegL`, `LegR`, `Tail` …), found with `getObjectByName` and skipped when missing. List them in `nodes`. Asset Studio refuses a `.glb` that lacks a listed clip or node, so a model that would not animate never reaches the game.
- **Model registry** right after `ART`:

```js
const MODELS = [
  {id:'char_frog', type:'char', use:'player frog', size:[0.3,0.25,0.3], clips:['idle','jump','eat'], nodes:['Head','EyeL','EyeR'], maxTris:5000},
  {id:'prop_kayak', type:'prop', use:'player boat', size:[1.6,0.4,0.6]},
];
const TEXTURES = [
  {id:'tex_water', w:512, h:512, use:'pond surface, tiling'},
];
```

  ids are snake_case with a prefix (`char_`, `prop_`, `scene_`, `fx_`, `tex_`). Never rename an id once a file exists for it.
- **Textures and materials separate.** Any painted surface uses a texture with its own `tex_` id, drawn by code as a placeholder. Keep the palette as named material constants, not colours scattered through the code.
- **Loading.** The same `assets/manifest.json` also maps model ids to `.glb` files (load with GLTFLoader) and texture ids to `.png`. Load only listed files, never block start-up, and swap each in when it arrives. A loaded `.glb` replaces the code model at the same pivot and size; its clips are used by name.
- **Export hook for models:**

```js
window.__MODELS = {
  list: MODELS, textures: TEXTURES,
  render(id, view = 'front' /* 'side' | 'back' | '3q' */, size = 512) { /* that model alone, neutral light, orthographic camera, transparent PNG data URL */ },
  renderTexture(id) { /* PNG data URL */ },
};
```

- **Mobile performance.** Target 60 fps on a mid-range phone: under ~100 draw calls, reuse geometry and materials, `InstancedMesh` for repeated objects, textures at most 1024 px, at most one shadow-casting light.

## 7. Games in several files (modules, a local server)
Asset Studio is one HTML page that lives outside the game (`C:\Users\User\Documents\1DPrototype\tools\asset-studio\`; never copy or edit it inside a game project), so it cannot read `window.__ART` from a multi-file game. Add `tools/export-for-studio` (a small page or node script) that writes `<game>-studio-export.zip`. It must not change the game.

- `manifest.json`: `{game, assets:[{id,file,type,use,w,h,transparent}], packs:[{id,w,h,layers,use,brief,current}], models:[{id,type,use,file,nodes,clips,maxTris,views:{front,side,back,'3q'}}], textures:[{id,file,w,h,use}], screens:[{name,file}]}`. Every `file`, `current` and view is a path inside the zip; leave out sections the game does not have.
- `assets`: each 2D piece alone on a transparent background at 2×. `packs.current`: the card picture shown today. `models.file`: the current `.glb`; `views`: 512×512 straight-on renders on transparent. `screens`: 3–6 real gameplay screenshots.
- Coming back, Asset Studio's zip holds `assets/` with `assets/manifest.json`: copy it over the game's `assets/` and merge the manifest keys, never deleting a key you do not recognise.

## 8. Before handing over
- Every visible piece appears in `ART`; nothing is drawn outside `drawArt` except text, particles and simple debug shapes.
- `window.__ART.render` works for every id and frame and returns a clean transparent PNG with no game background.
- With an empty manifest (`{}`), the game makes no image requests at all (no 404s in the console). A missing manifest file still logs one browser 404 for `manifest.json` itself, so every prototype ships with an empty `assets/manifest.json` (`{}`) and `<link rel="icon" href="data:,">` (no favicon 404). When opened from `file://`, skip the manifest fetch (it would log a CORS error) and draw everything in code.
- Test over a local HTTP server: no 404s with the empty manifest; only listed files are requested with a filled one; with images delayed, the game is already playable and swaps them in when they arrive.
- 3D: `window.__MODELS.render` works for every model id and view, and `renderTexture` for every texture id; an empty manifest still means zero model/texture requests.
- Packs: `window.__ART.renderPack` works for every pack id; with no `<id>` key in the manifest each card looks exactly as before.
- Multi-file game: the export-for-studio script runs and its zip opens in Asset Studio.
- Mention in the reply that the prototype is asset-ready and list the number of pieces (UI / art, plus packs, models and textures when the game has them).