# Layout Studio ⇄ AI contract

For Claude / Codex. A person places pieces by hand on a phone in Layout Studio
(`tools/layout-studio/`). Use the result as the source of truth for **where things go and how the
scene is lit** — do not guess positions from the picture when `layout.json` is there.

## Files
The person hands you a zip made with **Send → Save zip** (`<name>-editV<n>.zip`; `n` goes up every save and is also `editVersion` in layout.json — use the highest one). Unzip it; inside:
```
  layout.json                    positions + effects (this file)
  layout.png                     final picture with light / shadow / depth (use as the visual guide)
  layout-flat.png                same placement, no effects
  layout-labels.png              flat + a box and name on every piece (for matching names to the picture)
  layout-notes.png               the picture with the person's notes drawn on top: numbered pins, circles, arrows
  pieces/<img>.png               every piece image used, trimmed to its pixels, original resolution
  ghost.png                      the original whole picture before re-arranging
  versions/<name>-<id>.png       other saved variants (same edit state is in layout.json → edit.versions)
```
The zip can be opened again in the tool (☰ → Open) to keep editing. The input the phone received was
Asset Studio's Pack zip (Pack export + `_layout/whole.png` + `layout-source.json`).

## layout.json (`schema: "layout/1"`)
- `size: [W, H]` — canvas pixels. All coordinates below are in this space, origin top-left.
- `images: { "<img>": { "file": "pieces/<img>.png", "w", "h" } }`
- `items` — bottom → top (draw order). `z` is the index.

Piece:
```json
{ "kind":"piece", "name":"frog", "img":"frog", "z":10,
  "x":272.97, "y":789.72,          // centre of the piece image on the canvas
  "scale":2, "rotation":28.65,     // uniform scale; degrees clockwise about the centre
  "flipX":false, "flipY":false, "opacity":1, "visible":true, "locked":false,
  "background":false,              // true for the bg plate
  "depth":0.09, "depthAuto":true,  // 0 = nearest, 1 = farthest
  "parallax":0.91,                 // 1 - depth: multiply your parallax offset by this
  "bbox":[x0,y0,x1,y1], "foot":[x,y],   // axis-aligned box after transform; foot = bottom-centre (ground contact)
  "adjust": { "opacity":1, "light":-0.4, "saturation":-0.5, "tint":0.5, "tintColor":"#ff9a5c",
              "haze":0.22, "blur":0.1, "blurPx":3, "shadow":0.8 },   // the person's per-layer look, see below
  "castShadow":true, "contactShadow":true, "rimLight":true, "reflection":false,
  "original":{ "x":385.5, "y":980.5, "scale":1, "rotation":0 } }
```
Draw a piece: `translate(x, y) · rotate(rotation) · scale(scale·(flipX?-1:1), scale·(flipY?-1:1)) · drawImage(img, -w/2, -h/2)`.
For a game sprite with a different anchor, convert from the centre using `w`, `h`, `scale`, `rotation`.

Per-layer look (`adjust`, set with sliders in ADJUST / DEPTH): applied to the piece's own pixels, in this order —
saturation (−1 grey … +1 double), light (−1 black … +1 white), tint (mix toward `tintColor`), haze (mix toward
`global.haze.color` after desaturating by `global.haze.desat`), blur (`blurPx` canvas px). `shadow` scales the cast
shadow (0 = none). These are art direction for the AI painter / the game, not data to copy blindly.

Effect (`kind: "effect"`) — `appliesTo` is `"below"` (everything below it in `items`) or an object
`{ "piece name": amount 0–1 }` (drawn on each listed piece right after it, at that strength):
| type | fields |
|---|---|
| `shade` | `color`, `op` (0–1), `blend` (`multiply` / `color-burn` / `source-over` / `overlay`) — full-canvas fill |
| `sun` | `x`,`y` (0–1 of W/H) + `px` (pixels), `color`, `r` (radius, fraction of max(W,H)), `op`, `key` (shadows and rim follow the key sun), `rays`, `rayCount`, `rayLen`, `rayWidth`, `rayOp` — radial glow, `screen` blend |
| `light` | `x`,`y`,`px`,`color`,`r`,`op` — point light glow, `screen` blend |
| `fog` | `color`, `op`, `y0` (densest line, 0–1 of H), `y1` (gone by here) — a horizontal band: fades to 0 at `y1` and at the same distance on the other side of `y0` |
| `vignette` | `color`, `op`, `size` (clear centre) |
| `grade` | `mode` `tint` (`color`, `amount`, soft-light) or `map` (`dark`, `light`, `amount`: luminance → dark…light) |

`global` (scene settings):
- `shadow {color, op, blur, len, mode: ground|drop, fall: front|back}` — ground = silhouette flattened at `foot`, skewed away from the key sun; drop = offset away from the sun.
- `contact {op, size}` — soft ellipse at `foot`, width ≈ bbox width × 0.92 × size.
- `rim {width, op, useSun, color}` — light edge on the side of each piece that faces the key sun.
- `reflect {op, fade, ripple}` — mirror of the piece below its `foot` line.
- `haze {on, color, density, desat, bg}` — atmospheric perspective: colour = mix(desaturate(c, desat·t), haze.color, t), `t = density · depth^1.15`. `bg` = also on the background plate.
- `dof {on, focus, range, strength}` — blur px = strength · max(0, |depth − focus| − range) / (1 − range).
- `persp {on, horizon, vpx, autoscale}` — horizon y and vanishing point x as 0–1.
- `autoDepth` — `stack` (layer order) or `height` (distance below the horizon).
- `parallax {amount}` — px offset used in the preview; per piece offset = amount · input · `parallax`.

Notes (`notes`) — what the person wants changed. Read these first; they are instructions from the person:
```json
"notes": {
  "pins":  [ { "n":1, "text":"make the gate twice as big, add a sign", "tags":["Bigger","Text / sign"], "x":230, "y":680, "on":"house" } ],
  "marks": [ { "tool":"pen|marker|arrow|circle|box", "color":"#ff4d5e", "width":12.8, "points":[[x,y],…], "on":"house" } ] }
```
`x, y, points` are canvas pixels; `on` is the piece the note is attached to (it moves with that piece), or null.
Pins are numbered 1…n exactly as drawn on `layout-notes.png`. Notes are never part of `layout.png`.

Sketch layers — pieces with `"sketch": true` and `"what": "big tree"`: a rough shape the person drew for something
that does not exist yet. Treat the sketch as position + size + silhouette for a NEW piece to paint (in the same
art style), named by `what`. Its picture is in `pieces/<img>.png`; it sits in `items` like any piece (z order,
depth, scale), so the painted result should replace it at the same place.

Also: `palette` (hex list the person picked), `versions` (names + pictures), `source` (pack id), `edit` (raw editor state — ignore it, the tool uses it to reopen the file).

## How to use it
- Placing art in a game: take each piece's `x, y, scale, rotation, flip`, map from canvas size to the game's coordinate space, keep the `z` order. Pieces with `background:true` are the plate.
- Pieces named `<layer> 1`, `<layer> 2`… with `img` `<layer>-1`… were split out of one layer; `… copy` / numbered copies were duplicated or scattered — they reuse the same `img`.
- Lighting/depth are a guide. Reproduce them in code only when asked; otherwise treat `layout.png` as the art target for the AI image step (send it as the layout reference together with `layout-labels.png`).
- Keep the person's zip as-is; work from a copy. These pictures are private: do not commit them to the public repo unless the person asks.
