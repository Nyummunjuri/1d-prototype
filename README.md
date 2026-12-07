# 1 Day Prototypes

Small playable game prototypes, one folder per game. Each game has its own `index.html`; Picky Farm v5 loads its modular source from `src/`.

- `alpaca-go-v2/` — Alpaca Go v2: the FTUE build plus the 7 Dec 2026 balance, the Hurdle Hop mini-game, Headline tiers and the Medal Book (placeholder art). New work happens here
- `alpaca-go-ftue/` — Alpaca Go FTUE (first part): veteran Clover → train Power → Mud Run win → retire → shearing → Rosa gives Starry. Built on Alpaca Go 0.9.3; the full game stays in `d3-alpaca-go/`
- `zoo-tram-v2/` — Zoo Tram v2 (3D, v2.7.0): Three.js tram kitchen with prep phase, 4 trays, Monday–Sunday week, LiveOps events (Chef Rat, school trip, Zoo Race, Keeper Goals), food boxes and shared costumes
- `zoo-tram/` — Zoo Tram: cook on a tram that rotates between enclosures and feed the animals; grill, chop, blend, poop cleanup, upgrades and automation, new zones and herds
- `picky-farm-v5/` — Picky Farm v.5: refactored source, fixes for offline income and interrupted purchases/repairs, improved save recovery
- `picky-farm-v4/` — Picky Farm v.4 market: puzzle plots grow stock, stalls sell it, grandma's requests, seed-packet swaps, level unlocks, BGM in `assets/`
- `wad-da-frog-v4/` — Wad da Frog v.4: v.3 with new painted art (sprites in `assets/`, code-drawn fallback), new logo, cover/loading screen and cream-and-plum UI
- `wad-da-frog-v3/` — Wad da Frog v.3 endless: six frog species with abilities, events (row burst, red raid, egg feast), wanted-poster missions, cracks, heartbeat, text-free tutorial
- `picky-farm-v2/` — Picky Farm v.2 test plots: free placement, picky plant families, potato harvest, bonuses
- `picky-farm/` — turn soil tiles to connect water grooves, plant picky crops on matching soil
- `wad-da-frog-attack/` — flick frogs off a sinking raft; matching frogs merge
- `wad-da-frog/` — swipe frogs from a kayak into the swamp, upside-down Suika merge

Tools: `tools/asset-studio/` (restyle prototype art, layered packs, models) and `tools/layout-studio/` (place cut pieces by hand on a phone, add light/shadow/depth, send positions back as a zip — nothing is uploaded).

`index.html` at the root is the gallery page linking to every game. To add a game: create a folder with its `index.html`, add a thumbnail to `thumbs/`, and add a card to the gallery.
