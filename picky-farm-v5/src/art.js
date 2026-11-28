/** ทะเบียนภาพ SVG Canvas และ asset overrides
 * Extracted from baseline/index.html:609-1018.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.art, {
    PLANT_KINDS: { enumerable: true, get: () => PLANT_KINDS },
    PLANT_USE: { enumerable: true, get: () => PLANT_USE },
    SOILS: { enumerable: true, get: () => SOILS },
    SOIL_NAME: { enumerable: true, get: () => SOIL_NAME },
    ART: { enumerable: true, get: () => ART },
    ART_BY: {
      enumerable: true,
      get: () => ART_BY,
      set: (value) => {
        ART_BY = value;
      },
    },
    artEntry: { enumerable: true, get: () => artEntry },
    ARTSVG: { enumerable: true, get: () => ARTSVG },
    svgKey: { enumerable: true, get: () => svgKey },
    ARTSVG_IMG: { enumerable: true, get: () => ARTSVG_IMG },
    ART_SVG_READY: { enumerable: true, get: () => ART_SVG_READY },
    withCtx: { enumerable: true, get: () => withCtx },
    rrX: { enumerable: true, get: () => rrX },
    ARTFN: { enumerable: true, get: () => ARTFN },
    grooveCol: { enumerable: true, get: () => grooveCol },
    cssBtn: { enumerable: true, get: () => cssBtn },
    radial: { enumerable: true, get: () => radial },
    CONF_COLS: { enumerable: true, get: () => CONF_COLS },
    ART_FILE: { enumerable: true, get: () => ART_FILE },
    artNames: { enumerable: true, get: () => artNames },
    artFile: { enumerable: true, get: () => artFile },
    ART_FILES_READY: { enumerable: true, get: () => ART_FILES_READY },
    artSwap: { enumerable: true, get: () => artSwap },
    artCache: { enumerable: true, get: () => artCache },
    artPx: {
      enumerable: true,
      get: () => artPx,
      set: (value) => {
        artPx = value;
      },
    },
    artBitmap: { enumerable: true, get: () => artBitmap },
    renderArt: { enumerable: true, get: () => renderArt },
    drawArt: { enumerable: true, get: () => drawArt },
    artIcon: { enumerable: true, get: () => artIcon },
    fillArtIcons: { enumerable: true, get: () => fillArtIcons },
    ART_CSS: { enumerable: true, get: () => ART_CSS },
    applyArtCSS: { enumerable: true, get: () => applyArtCSS },
    GH: { enumerable: true, get: () => GH },
    roofY: { enumerable: true, get: () => roofY },
    ghPanes: { enumerable: true, get: () => ghPanes },
    grandmaHead: { enumerable: true, get: () => grandmaHead },
    AWN: { enumerable: true, get: () => AWN },
    SHIRT: { enumerable: true, get: () => SHIRT },
    HAIR: { enumerable: true, get: () => HAIR },
    PACKC: { enumerable: true, get: () => PACKC },
  });
  // ================= ART: every visual piece, its code drawing, and file overrides =================
  // Each piece draws inside its own w×h box (origin top-left). One board tile = 100 box units.
  // Drop assets/<id>.svg|png, assets/<id>_<frame>.svg|png or assets/<id>__<part>.svg|png to replace a piece.
  const PLANT_KINDS = [
    "carrot",
    "lettuce",
    "tomato",
    "marigold",
    "barrel",
    "potato",
    "cucumber",
    "radish",
    "chamomile",
    "sage",
    "corn",
    "eggplant",
    "cauliflower",
    "sunflower",
    "blueberry",
    "watermelon",
  ];
  const PLANT_USE = {
    carrot: "carrot, sand soil",
    lettuce: "lettuce, loam soil",
    tomato: "tomato, clay soil",
    marigold: "marigold, buddy of tomato",
    barrel: "barrel cactus, keep dry",
    potato: "potato, harvest eats neighbours",
    cucumber: "cucumber vine (one per cell of its 2 cells)",
    radish: "beetroot (loading screen, sand seed swap for carrot)",
    chamomile: "chamomile, loam seed swap for lettuce",
    sage: "sage, clay seed swap for tomato",
    corn: "corn, sand (unlocks at level 2)",
    eggplant: "eggplant, clay (level 3)",
    cauliflower: "cauliflower, loam (level 4)",
    sunflower: "sunflower, sand (level 5)",
    blueberry: "blueberry, clay (level 6)",
    watermelon: "watermelon, loam (level 7)",
  };
  const SOILS = {
      loam: "l",
      sand: "s",
      clay: "c",
    },
    SOIL_NAME = {
      l: "loam",
      s: "sand",
      c: "clay",
    };
  const ART = [
    // ---- plants (art): frames share one box; anchor = tile centre ----
    ...PLANT_KINDS.map((k) => ({
      id: "plant_" + k,
      w: 84,
      h: 84,
      type: "art",
      use:
        PLANT_USE[k] +
        " (seed on cards/flying back, sprout when planted, 2 growth stages, full grown)",
      frames: ["seed", "sprout", "sprout_sad", "stage1", "stage2", "full"],
      anchor: [42, 42],
    })),
    // ---- board (art) ----
    ...Object.keys(SOILS).map((s) => ({
      id: "tile_" + s,
      w: 100,
      h: 100,
      type: "art",
      use: s + " soil tile; top turns when tapped, side stays",
      parts: ["side", "top"],
      anchor: [50, 50],
    })),
    {
      id: "tile_groove_arm",
      w: 45.5,
      h: 15,
      type: "art",
      use: "one arm of a water groove (points right, turned for other sides)",
      frames: Object.keys(SOILS).flatMap((s) => [s + "_dark", s + "_fade"]),
      anchor: [0, 7.5],
    },
    {
      id: "icon_veg",
      w: 84,
      h: 84,
      type: "ui",
      use: "grown vegetable printed on a seed packet: simple, thick dark outline, no shadow (cards + bag)",
      frames: PLANT_KINDS,
    },
    {
      id: "fx_plant_shadow",
      w: 60,
      h: 20,
      type: "art",
      use: "soft ground shadow under a grown plant (stays still while the plant sways)",
      anchor: [30, 10],
    },
    {
      id: "tile_groove_wet",
      w: 45.5,
      h: 5,
      type: "art",
      use: "thin pale-blue line inside a connected groove that water can already reach (before watering)",
      anchor: [0, 2.5],
    },
    {
      id: "tile_groove_wet_hub",
      w: 7,
      h: 7,
      type: "art",
      use: "centre dot of the wet line",
      anchor: [3.5, 3.5],
    },
    {
      id: "tile_groove_hub",
      w: 15,
      h: 15,
      type: "art",
      use: "centre dot of a water groove",
      frames: Object.keys(SOILS).flatMap((s) => [s + "_dark", s + "_fade"]),
      anchor: [7.5, 7.5],
    },
    {
      id: "tile_pond",
      w: 100,
      h: 100,
      type: "art",
      use: "pond tile (rim + water; loading screen uses water only)",
      parts: ["rim", "water"],
      anchor: [50, 50],
    },
    {
      id: "bg_planter_cell",
      w: 124,
      h: 132,
      type: "art",
      use: "wooden planter around each tile, drawn in 3 passes so cells merge",
      parts: ["shadow", "rim", "inner"],
      anchor: [62, 62],
    },
    {
      id: "item_rock",
      w: 100,
      h: 100,
      type: "art",
      use: "rock on a tile (tap twice to break)",
      frames: ["full", "cracked"],
      anchor: [50, 50],
    },
    {
      id: "item_fence",
      w: 100,
      h: 100,
      type: "art",
      use: "fence on a tile edge (h = top/bottom edge, v = left/right edge); anchor = fence line centre",
      frames: ["h", "v"],
      anchor: [50, 50],
    },
    {
      id: "item_tuber",
      w: 18,
      h: 13,
      type: "art",
      use: "potato tuber popping out of neighbour tiles at harvest",
      anchor: [9, 6.5],
    },
    // ---- icons (ui) ----
    ...["water", "dry", "spread", "anchor", "buddy", "buddy_flower"].map((n) => ({
      id: "icon_" + n,
      w: 24,
      h: 24,
      type: "ui",
      use: "rule icon on seed cards / info popup (" + n + ")",
    })),
    {
      id: "icon_star",
      w: 24,
      h: 24,
      type: "ui",
      use: "result stars, flying stars",
    },
    {
      id: "icon_energy",
      w: 24,
      h: 24,
      type: "ui",
      use: "energy (header pill = normal, water button cost = light)",
      frames: ["normal", "light"],
    },
    {
      id: "icon_turns",
      w: 24,
      h: 24,
      type: "ui",
      use: "turn counter (header, result row)",
    },
    {
      id: "icon_reset",
      w: 24,
      h: 24,
      type: "ui",
      use: "restart button",
    },
    {
      id: "icon_drop",
      w: 24,
      h: 24,
      type: "ui",
      use: "white drop on the Water button",
    },
    {
      id: "icon_plant_dot",
      w: 24,
      h: 24,
      type: "ui",
      use: '"No plant lost" result row',
    },
    {
      id: "icon_soil_chip",
      w: 24,
      h: 16,
      type: "ui",
      use: "soil swatch in the info popup",
      frames: ["loam", "sand", "clay"],
    },
    // ---- buttons & panels (ui; shown with CSS, these drawings mirror the CSS for export) ----
    {
      id: "btn_small",
      w: 40,
      h: 41,
      type: "ui",
      use: "header buttons ‹ › restart",
      nine: [14, 14, 17, 14],
    },
    {
      id: "btn_info",
      w: 40,
      h: 41,
      type: "ui",
      use: "yellow info button",
      nine: [14, 14, 17, 14],
    },
    {
      id: "btn_water",
      w: 360,
      h: 58,
      type: "ui",
      use: "Water button",
      frames: ["normal", "off", "disabled"],
      nine: [14, 14, 18, 14],
    },
    {
      id: "btn_next",
      w: 140,
      h: 52,
      type: "ui",
      use: "green Next / Got it button",
      nine: [14, 14, 18, 14],
    },
    {
      id: "btn_plain",
      w: 140,
      h: 52,
      type: "ui",
      use: "cream Replay button",
      nine: [14, 14, 18, 14],
    },
    {
      id: "panel_card",
      w: 80,
      h: 108,
      type: "ui",
      use: "seed card in the tray",
      frames: ["normal", "on", "done"],
      nine: [20, 20, 24, 20],
    },
    {
      id: "deco_card_mound",
      w: 64,
      h: 20,
      type: "ui",
      use: "soil mound on a seed card",
      frames: ["loam", "sand", "clay"],
    },
    {
      id: "panel_popup",
      w: 320,
      h: 300,
      type: "ui",
      use: "Harvest / info popup",
      nine: [26, 26, 32, 26],
    },
    {
      id: "panel_row",
      w: 280,
      h: 38,
      type: "ui",
      use: "row inside popups (bonus = yellow)",
      frames: ["normal", "bonus"],
      nine: [12, 12, 12, 12],
    },
    {
      id: "panel_pill",
      w: 70,
      h: 28,
      type: "ui",
      use: "header counters",
      nine: [14, 14, 14, 14],
    },
    {
      id: "panel_toast",
      w: 120,
      h: 32,
      type: "ui",
      use: '"try again" toast',
      nine: [16, 16, 16, 16],
    },
    {
      id: "bg_field",
      w: 440,
      h: 844,
      type: "art",
      use: "green field behind the game",
    },
    {
      id: "bg_intro",
      w: 440,
      h: 844,
      type: "art",
      use: "loading screen background",
    },
    // ---- effects ----
    {
      id: "fx_ghost_hand",
      w: 48,
      h: 56,
      type: "ui",
      use: "tutorial ghost hand",
      anchor: [18, 4],
    },
    {
      id: "fx_glint",
      w: 20,
      h: 20,
      type: "art",
      use: "sparkle rising from marigold + tomato pairs",
      frames: ["light", "gold"],
      anchor: [10, 10],
    },
    {
      id: "fx_star_pop",
      w: 22,
      h: 22,
      type: "art",
      use: '"+1" star popping over a marigold pair (the +1 is text)',
      anchor: [11, 11],
    },
    {
      id: "fx_spark",
      w: 6,
      h: 6,
      type: "ui",
      use: "sparks around a result star",
      anchor: [3, 3],
    },
    {
      id: "fx_confetti_piece",
      w: 8,
      h: 4,
      type: "art",
      use: "one confetti strip (stretched per piece)",
      frames: ["c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7"],
      anchor: [4, 2],
    },
  ];
  let ART_BY = Object.fromEntries(ART.map((e) => [e.id, e]));
  const artEntry = (id) => ART_BY[id] || ART_BY[id.split("__")[0]];

  // ---- SVG sources for icons / hand (DOM uses the same markup) ----
  const ARTSVG = {
    icon_water:
      '<svg viewBox="0 0 24 24"><path d="M12 3c3.5 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.5 6-11z" fill="#4fb3ea"/></svg>',
    icon_dry:
      '<svg viewBox="0 0 24 24"><path d="M12 3c3.5 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.5 6-11z" fill="#4fb3ea"/><path d="M4.5 4.5l15 15" stroke="#d2493a" stroke-width="2.8" stroke-linecap="round"/></svg>',
    icon_spread:
      '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="6" height="6" rx="1.5" fill="#b98a4c"/><g fill="none" stroke="#b98a4c" stroke-width="1.6" stroke-dasharray="2 1.6"><rect x="9" y="2" width="6" height="6" rx="1.5"/><rect x="9" y="16" width="6" height="6" rx="1.5"/><rect x="2" y="9" width="6" height="6" rx="1.5"/><rect x="16" y="9" width="6" height="6" rx="1.5"/></g></svg>',
    icon_anchor:
      '<svg viewBox="0 0 24 24"><path d="M3 20c1-4 4-6 8-6s7 2 8 6z" fill="#9a9a94"/><path d="M13 13c0-4 2-7 5-7 2 0 3 1.5 3 3s-1 2.5-2.3 2.5-2-1-2-2" stroke="#3e9a35" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
    icon_buddy:
      '<svg viewBox="0 0 24 24"><circle cx="10" cy="14" r="7" fill="#e8432e"/><circle cx="7.6" cy="11.8" r="1.8" fill="rgba(255,255,255,.45)"/><path d="M6.4 8.2l3.6 1.8 3.6-1.8-1.7 2.8h-3.8z" fill="#3c9a35"/><path d="M18 1.5l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#ffc93a" stroke="#d39a14" stroke-width=".9" stroke-linejoin="round"/></svg>',
    icon_buddy_flower:
      '<svg viewBox="0 0 24 24"><ellipse cx="15.6" cy="14.0" rx="2.9" ry="2" transform="rotate(0 15.6 14.0)" fill="#f08a12"/><ellipse cx="14.5" cy="17.3" rx="2.9" ry="2" transform="rotate(36 14.5 17.3)" fill="#f08a12"/><ellipse cx="11.7" cy="19.3" rx="2.9" ry="2" transform="rotate(72 11.7 19.3)" fill="#f08a12"/><ellipse cx="8.3" cy="19.3" rx="2.9" ry="2" transform="rotate(108 8.3 19.3)" fill="#f08a12"/><ellipse cx="5.5" cy="17.3" rx="2.9" ry="2" transform="rotate(144 5.5 17.3)" fill="#f08a12"/><ellipse cx="4.4" cy="14.0" rx="2.9" ry="2" transform="rotate(180 4.4 14.0)" fill="#f08a12"/><ellipse cx="5.5" cy="10.7" rx="2.9" ry="2" transform="rotate(216 5.5 10.7)" fill="#f08a12"/><ellipse cx="8.3" cy="8.7" rx="2.9" ry="2" transform="rotate(252 8.3 8.7)" fill="#f08a12"/><ellipse cx="11.7" cy="8.7" rx="2.9" ry="2" transform="rotate(288 11.7 8.7)" fill="#f08a12"/><ellipse cx="14.5" cy="10.7" rx="2.9" ry="2" transform="rotate(324 14.5 10.7)" fill="#f08a12"/><circle cx="10" cy="14" r="3.6" fill="#ffb22e"/><circle cx="10" cy="14" r="1.6" fill="#d9670a"/><path d="M18 1.5l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#ffc93a" stroke="#d39a14" stroke-width=".9" stroke-linejoin="round"/></svg>',
    icon_star:
      '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#ffc93a" stroke="#d39a14" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    icon_energy_normal:
      '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#ffc93a" stroke="#d39a14" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    icon_energy_light:
      '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#ffe27a"/></svg>',
    icon_turns:
      '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.1-5" stroke="#3c8a30" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M17.5 2.5v5h-5" stroke="#3c8a30" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    icon_reset:
      '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12a7 7 0 1 0 2.1-5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M6.5 2.5v5h5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    icon_drop:
      '<svg viewBox="0 0 24 24"><path d="M12 2C9 7 5 10.5 5 15a7 7 0 0 0 14 0c0-4.5-4-8-7-13z" fill="#fff"/></svg>',
    icon_plant_dot: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#6cbf4f"/></svg>',
    fx_ghost_hand:
      '<svg viewBox="0 0 48 56"><path d="M18 3c3 0 5 2 5 5v17l2-1v-5c0-3 5-3 5 0v6l2-1v-2c0-3 5-3 5 0v4h1c0-3 5-3 5 0v13c0 9-6 15-15 15h-3c-6 0-10-3-13-8L4 32c-2-3 2-6 5-4l4 4V8c0-3 2-5 5-5z" fill="#fff" stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  };
  // ---------------- v3 pieces: greenhouse scene, grandma, chest, meta UI ----------------
  ART.push(
    {
      id: "bg_market",
      w: 390,
      h: 780,
      type: "art",
      use: "market home backdrop: plain sky with clouds over a cobbled floor",
    },
    {
      id: "stall_stand",
      w: 110,
      h: 120,
      type: "art",
      use: "market stall; produce is drawn on its counter by code",
      frames: ["red", "green", "blue", "yellow", "purple", "locked"],
      anchor: [55, 118],
    },
    {
      id: "char_customer",
      w: 40,
      h: 64,
      type: "art",
      use: "shopper walking to the stalls",
      frames: ["a", "b", "c", "d"],
      anchor: [20, 62],
    },
    {
      id: "fx_emote",
      w: 24,
      h: 24,
      type: "art",
      use: "shopper mood above the head",
      frames: ["happy", "sad"],
      anchor: [12, 12],
    },
    {
      id: "deco_well",
      w: 100,
      h: 110,
      type: "art",
      use: "market water well (makes energy once built)",
      frames: ["broken", "fixed"],
      anchor: [50, 106],
    },
    {
      id: "item_salad",
      w: 40,
      h: 30,
      type: "art",
      use: "grandma's salad bowl: on her second stall's shelf and sign",
      anchor: [20, 24],
    },
    {
      id: "deco_stall_sign",
      w: 56,
      h: 50,
      type: "art",
      use: "hanging board over a stall; code draws the stall's vegetable on it",
      anchor: [28, 48],
    },
    {
      id: "item_seedpack",
      w: 84,
      h: 104,
      type: "art",
      use: "seed packet card face (plant art is drawn on top by code)",
      frames: ["s", "l", "c", "any"],
    },
    {
      id: "icon_coin",
      w: 24,
      h: 24,
      type: "ui",
      use: "market money",
    },
    {
      id: "icon_ticket",
      w: 24,
      h: 24,
      type: "ui",
      use: "pass button",
    },
    {
      id: "icon_up",
      w: 24,
      h: 24,
      type: "ui",
      use: "upgrades button",
    },
    {
      id: "icon_box",
      w: 24,
      h: 24,
      type: "ui",
      use: "stock button",
    },
    {
      id: "icon_swap",
      w: 24,
      h: 24,
      type: "ui",
      use: "swap badge above a plant card that a seed from the bag can replace",
    },
    {
      id: "icon_seed",
      w: 24,
      h: 24,
      type: "ui",
      use: "seed drop / seed slots",
    },
    {
      id: "char_grandma",
      w: 100,
      h: 150,
      type: "art",
      use: "grandma who gives the orders",
      frames: ["idle", "blink", "happy"],
      anchor: [50, 148],
    },
    {
      id: "icon_grandma",
      w: 40,
      h: 40,
      type: "ui",
      use: "grandma face on the order chip",
      frames: ["idle", "blink", "happy", "worry"],
    },
    {
      id: "item_chest",
      w: 60,
      h: 52,
      type: "art",
      use: "treasure chest popping out of a tile",
      frames: ["closed", "open"],
      anchor: [30, 50],
    },
    {
      id: "deco_chest_clue",
      w: 34,
      h: 26,
      type: "art",
      use: "crack on a tile with a gem peeking out = chest hidden below",
      anchor: [17, 15],
    },
    {
      id: "item_hoe",
      w: 56,
      h: 56,
      type: "art",
      use: "hoe tool: fixes one soil tile (bag slot, drag ghost, chop animation)",
      anchor: [28, 28],
    },
    {
      id: "item_tractor",
      w: 56,
      h: 56,
      type: "art",
      use: "tractor tool: drives along a row fixing up to 3 tiles",
      anchor: [28, 28],
    },
    {
      id: "icon_bag",
      w: 24,
      h: 24,
      type: "ui",
      use: "tool bag button left of Water",
    },
    {
      id: "panel_bag",
      w: 300,
      h: 84,
      type: "ui",
      use: "tool bag slot panel",
      nine: [18, 18, 26, 18],
    },
    {
      id: "icon_cart",
      w: 24,
      h: 24,
      type: "ui",
      use: "shop button on the greenhouse",
    },
    {
      id: "icon_gem_pile",
      w: 24,
      h: 24,
      type: "ui",
      use: "gem pack tiers in the shop",
      frames: ["s", "m", "l"],
    },
    {
      id: "icon_clock",
      w: 24,
      h: 24,
      type: "ui",
      use: "timers (energy refill, deal ends, free item)",
    },
    {
      id: "panel_shop",
      w: 340,
      h: 520,
      type: "ui",
      use: "shop / out-of-energy popup",
      nine: [24, 24, 30, 24],
    },
    {
      id: "panel_deal",
      w: 300,
      h: 150,
      type: "ui",
      use: "Black-Friday style deal card",
      nine: [20, 20, 20, 20],
    },
    {
      id: "btn_price",
      w: 110,
      h: 44,
      type: "ui",
      use: "price button (gems or money)",
      nine: [14, 14, 18, 14],
    },
    {
      id: "icon_gem",
      w: 24,
      h: 24,
      type: "ui",
      use: "gems",
    },
    {
      id: "icon_hammer",
      w: 24,
      h: 24,
      type: "ui",
      use: "repair bubble / repair bar",
    },
    {
      id: "icon_home",
      w: 24,
      h: 24,
      type: "ui",
      use: "back to the market (stall icon)",
    },
    {
      id: "icon_orders",
      w: 24,
      h: 24,
      type: "ui",
      use: "orders list button",
    },
    {
      id: "icon_lock",
      w: 24,
      h: 24,
      type: "ui",
      use: "locked order",
    },
    {
      id: "icon_plus",
      w: 24,
      h: 24,
      type: "ui",
      use: "+ on the energy pill",
    },
    {
      id: "icon_check",
      w: 24,
      h: 24,
      type: "ui",
      use: "order item done",
    },
    {
      id: "btn_plot",
      w: 112,
      h: 112,
      type: "ui",
      use: "bottom-right button into the plots",
      nine: [24, 24, 30, 24],
    },
    {
      id: "btn_round",
      w: 64,
      h: 68,
      type: "ui",
      use: "bottom-left orders button, home button",
    },
    {
      id: "btn_repair",
      w: 66,
      h: 66,
      type: "ui",
      use: "repair bubble on a broken part",
    },
    {
      id: "panel_balloon",
      w: 170,
      h: 70,
      type: "ui",
      use: "grandma order balloon",
      nine: [18, 18, 26, 18],
    },
    {
      id: "panel_hud",
      w: 390,
      h: 52,
      type: "ui",
      use: "top currency bar",
    },
    {
      id: "panel_chip",
      w: 200,
      h: 44,
      type: "ui",
      use: "order chip / repair bar on the plot screen",
      nine: [16, 16, 16, 16],
    },
  );
  Object.assign(ARTSVG, {
    icon_coin:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e0a630"/><circle cx="12" cy="11" r="9" fill="#ffcf4a"/><circle cx="12" cy="11" r="6.3" fill="none" stroke="#e0a630" stroke-width="1.6"/><path d="M10 8.5h3.2a1.6 1.6 0 0 1 0 3.2H10.6h2.9a1.6 1.6 0 0 1 0 3.2H10z" fill="none" stroke="#b97d10" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    icon_ticket:
      '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z" fill="#ff9fb6"/><path d="M15 6v12" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 1.6"/><path d="M9 9.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2L5.8 11.5 8 11.2z" fill="#fff"/></svg>',
    icon_up:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3c8a30"/><path d="M12 6l5 6h-3v6h-4v-6H7z" fill="#fff"/></svg>',
    icon_box:
      '<svg viewBox="0 0 24 24"><path d="M3 8l9-4 9 4v10l-9 4-9-4z" fill="#c98a48"/><path d="M3 8l9 4 9-4M12 12v10" stroke="#8a5124" stroke-width="1.5" fill="none"/><path d="M7.5 6l9 4" stroke="#e8c08a" stroke-width="2"/></svg>',
    icon_swap:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#3c8a30"/><path d="M7 10.5a5.2 5.2 0 0 1 9.2-2.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M17.6 5.6l-.5 3.6-3.5-.8z" fill="#fff"/><path d="M17 13.5a5.2 5.2 0 0 1-9.2 2.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M6.4 18.4l.5-3.6 3.5.8z" fill="#fff"/></svg>',
    icon_seed:
      '<svg viewBox="0 0 24 24"><path d="M5 4h14l-1 2 1 2v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8l1-2z" fill="#f3d9a0"/><path d="M5 8h14" stroke="#c98a48" stroke-width="1.4"/><path d="M12 19v-6" stroke="#3c8a30" stroke-width="1.6"/><ellipse cx="9.6" cy="13" rx="2.6" ry="1.5" transform="rotate(-30 9.6 13)" fill="#5cb84a"/><ellipse cx="14.4" cy="12" rx="2.6" ry="1.5" transform="rotate(30 14.4 12)" fill="#3e9a35"/></svg>',
    icon_cart:
      '<svg viewBox="0 0 24 24"><path d="M2 4h3l2.4 11h11l2.3-8H6.2" fill="none" stroke="#3c8a30" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 8h13l-1.8 6H8.3z" fill="#bfe9a6"/><circle cx="9" cy="19.5" r="1.9" fill="#3c8a30"/><circle cx="17" cy="19.5" r="1.9" fill="#3c8a30"/></svg>',
    icon_clock:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff" stroke="#4a2e1a" stroke-width="2.2"/><path d="M12 7v5.5l3.5 2" fill="none" stroke="#4a2e1a" stroke-width="2.2" stroke-linecap="round"/></svg>',
    icon_gem_pile_s:
      '<svg viewBox="0 0 24 24"><g transform="translate(4 4) scale(.66)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#3fd0e8"/><path d="M2 9h20L12 21z" fill="#22a9c9"/></g></svg>',
    icon_gem_pile_m:
      '<svg viewBox="0 0 24 24"><g transform="translate(0 7) scale(.55)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#22a9c9"/><path d="M2 9h20L12 21z" fill="#1b8fae"/></g><g transform="translate(10 8) scale(.55)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#3fd0e8"/><path d="M2 9h20L12 21z" fill="#22a9c9"/></g><g transform="translate(5 1) scale(.6)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#5fe0f2"/><path d="M2 9h20L12 21z" fill="#2fbfdc"/></g></svg>',
    icon_gem_pile_l:
      '<svg viewBox="0 0 24 24"><path d="M1 21c2-6 6-8 11-8s9 2 11 8z" fill="#a8672e"/><g transform="translate(-1 8) scale(.5)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#22a9c9"/><path d="M2 9h20L12 21z" fill="#1b8fae"/></g><g transform="translate(13 8) scale(.5)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#22a9c9"/><path d="M2 9h20L12 21z" fill="#1b8fae"/></g><g transform="translate(6 3) scale(.55)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#3fd0e8"/><path d="M2 9h20L12 21z" fill="#22a9c9"/></g><g transform="translate(3 -1) scale(.42)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#5fe0f2"/><path d="M2 9h20L12 21z" fill="#2fbfdc"/></g><g transform="translate(12 0) scale(.4)"><path d="M6 3h12l4 6-10 12L2 9z" fill="#5fe0f2"/><path d="M2 9h20L12 21z" fill="#2fbfdc"/></g></svg>',
    icon_gem:
      '<svg viewBox="0 0 24 24"><path d="M6 3h12l4 6-10 12L2 9z" fill="#3fd0e8"/><path d="M2 9h20L12 21z" fill="#22a9c9"/><path d="M6 3l3 6 3-6 3 6 3-6" fill="none" stroke="#bff4ff" stroke-width="1.3" stroke-linejoin="round"/><path d="M9 9l3 12 3-12" fill="none" stroke="#1b8fae" stroke-width="1"/></svg>',
    icon_hammer:
      '<svg viewBox="0 0 24 24"><g transform="rotate(-35 12 12)"><rect x="10.4" y="8" width="3.2" height="15" rx="1.6" fill="#b5793f"/><rect x="11.2" y="9" width="1" height="12" rx=".5" fill="#d9a066"/><path d="M5 4.2h10.5v5H5a1.4 1.4 0 0 1-1.4-1.4V5.6A1.4 1.4 0 0 1 5 4.2z" fill="#6f7c86"/><path d="M5 4.2h10.5v1.8H3.7v-.4A1.4 1.4 0 0 1 5 4.2z" fill="#aab6bf"/><path d="M15.5 4.4c3.2-.6 5 1.3 5.4 4.1-1.6-1.2-3.4-1.6-5.4-1.2z" fill="#6f7c86"/></g></svg>',
    icon_bag:
      '<svg viewBox="0 0 24 24" fill="none" stroke="#3b2a1c" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M15 2.5l-4.5 9" /><path d="M13.6 2l3 1.4-1 2-3-1.4z" fill="#b9c3c9"/><path d="M3 11h18l-2.2 9.5H5.2z" fill="#e9a35c"/><path d="M2.5 9.5h19v2.2h-19z" fill="#c97b3a"/><path d="M8 14v4M12 14v4M16 14v4"/></svg>',
    icon_home:
      '<svg viewBox="0 0 24 24" fill="none" stroke="#3b2a1c" stroke-width="1.6" stroke-linejoin="round"><path d="M5 10.5V20M19 10.5V20" /><path d="M3 15h18v5.5H3z" fill="#e9a35c"/><path d="M2.5 6.5L4.5 3h15l2 3.5z" fill="#ff6b57"/><path d="M2.5 6.5h19v2a2.4 2.4 0 0 1-4.75 0a2.4 2.4 0 0 1-4.75 0a2.4 2.4 0 0 1-4.75 0a2.4 2.4 0 0 1-4.75 0z" fill="#fff"/><circle cx="8" cy="13" r="1.7" fill="#ff6b57"/><circle cx="12" cy="13" r="1.7" fill="#8ad65a"/><circle cx="16" cy="13" r="1.7" fill="#ffb23e"/></svg>',
    icon_orders:
      '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="18" rx="2.5" fill="#fff8ea" stroke="#b5793f" stroke-width="2"/><rect x="8" y="2" width="8" height="4" rx="1.5" fill="#b5793f"/><path d="M7.5 11l1.5 1.5 3-3M7.5 17l1.5 1.5 3-3" fill="none" stroke="#3c8a30" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11.5h3M14 17.5h3" stroke="#b9a98a" stroke-width="1.8" stroke-linecap="round"/></svg>',
    icon_lock:
      '<svg viewBox="0 0 24 24"><path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10" fill="none" stroke="#8a8a84" stroke-width="2.4"/><rect x="5" y="10" width="14" height="11" rx="2.5" fill="#b3b1a7"/><circle cx="12" cy="15" r="1.8" fill="#6b6a64"/></svg>',
    icon_plus:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3c8a30"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    icon_check:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3ec46d"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  });
  ART_BY = Object.fromEntries(ART.map((e) => [e.id, e]));
  const svgKey = (id, frame) => (ARTSVG[id + "_" + frame] ? id + "_" + frame : id);
  const ARTSVG_IMG = {};
  const ART_SVG_READY = Promise.all(
    Object.entries(ARTSVG).map(
      ([k, s]) =>
        new Promise((res) => {
          const i = new Image();
          i.onload = () => {
            ARTSVG_IMG[k] = i;
            res();
          };
          i.onerror = res;
          i.src =
            "data:image/svg+xml;charset=utf-8," +
            encodeURIComponent(
              s
                .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')
                .replace("currentColor", "#4a2e1a"),
            );
        }),
    ),
  );

  // ---- code drawings (each draws in its own box, origin top-left) ----
  const withCtx = (X, f) => {
    const o = game.board.ctx;
    game.board.ctx = X;
    try {
      f();
    } finally {
      game.board.ctx = o;
    }
  };
  const rrX = (X, x, y, w, h, r, f) => {
    X.beginPath();
    X.roundRect(x, y, w, h, r);
    X.fillStyle = f;
    X.fill();
  };
  const ARTFN = {};
  PLANT_KINDS.forEach((k) => {
    ARTFN["plant_" + k] = (X, f) => {
      const a = 42; // tile centre at (42,42)
      if (f === "seed") game.plants.drawSeed(X, k, a, a, 62, 0.4);
      else if (f === "sprout" || f === "sprout_sad")
        withCtx(X, () => game.plants.drawSprout(a, a, 140, f === "sprout_sad", 0, null, 0, 0, k));
      else if (f === "stage1" || f === "stage2")
        withCtx(X, () => game.plants.drawStage(a, a, 120, f === "stage1" ? 1 : 2, 1, k));
      else game.plants.drawPlant(X, k, a, a + 4, 105, 1);
    };
  });
  Object.entries(SOILS).forEach(([n, c]) => {
    const S = game.rules.SOIL[c];
    ARTFN["tile_" + n + "__side"] = (X) => rrX(X, 4.5, 9.5, 91, 91, 13, S.side);
    ARTFN["tile_" + n + "__top"] = (X) => rrX(X, 4.5, 4.5, 91, 91, 13, S.top);
  });
  const grooveCol = (f) => {
    const [n, m] = (f || "loam_dark").split("_");
    return m === "dark" ? game.rules.SOIL[SOILS[n]].groove : game.rules.SOIL[SOILS[n]].fade;
  };
  ARTFN.tile_groove_arm = (X, f) => {
    X.fillStyle = grooveCol(f);
    X.fillRect(0, 0, 45.5, 15);
  };
  // seed-packet picture: the grown plant without its ground shadow, wrapped in a thick outline that is a darker shade of its own colours (never black)
  ARTFN.icon_veg = (X, f) => {
    const k = f || "carrot",
      m = X.getTransform(),
      q = Math.max(1, Math.hypot(m.a, m.b)),
      W = Math.ceil(84 * q),
      c = document.createElement("canvas");
    c.width = c.height = W;
    const C = c.getContext("2d");
    C.scale(q, q);
    C.translate(42, 48);
    game.plants.SPR[k](C, 82);
    const t = document.createElement("canvas");
    t.width = t.height = W;
    const T = t.getContext("2d");
    T.drawImage(c, 0, 0);
    T.globalCompositeOperation = "source-atop";
    T.fillStyle = "rgba(55,25,8,.62)";
    T.fillRect(0, 0, W, W);
    const o = 2.6;
    for (let a = 0; a < 16; a++) {
      const an = (a / 16) * 6.283;
      X.drawImage(t, Math.cos(an) * o, Math.sin(an) * o, 84, 84);
    }
    X.drawImage(c, 0, 0, 84, 84);
  };
  ARTFN.fx_plant_shadow = (X) => {
    X.fillStyle = "rgba(0,0,0,.18)";
    X.beginPath();
    X.ellipse(30, 10, 28, 9.5, 0, 0, 7);
    X.fill();
  };
  ARTFN.tile_groove_wet = (X) => {
    X.fillStyle = "rgba(150,214,242,.95)";
    X.beginPath();
    X.roundRect(0, 0, 45.5, 5, 2.5);
    X.fill();
  };
  ARTFN.tile_groove_wet_hub = (X) => {
    X.fillStyle = "rgba(150,214,242,.95)";
    X.beginPath();
    X.arc(3.5, 3.5, 3.5, 0, 7);
    X.fill();
  };
  ARTFN.tile_groove_hub = (X, f) => {
    X.fillStyle = grooveCol(f);
    X.beginPath();
    X.arc(7.5, 7.5, 7.5, 0, 7);
    X.fill();
  };
  ARTFN.tile_pond__rim = (X) => rrX(X, 4.5, 4.5, 91, 91, 14, "#6b8f9c");
  ARTFN.tile_pond__water = (X) => {
    X.fillStyle = "#2f8fc4";
    X.beginPath();
    X.ellipse(50, 52, 38, 33, 0, 0, 7);
    X.fill();
    X.fillStyle = "#55bdf0";
    X.beginPath();
    X.ellipse(50, 50, 33, 27, 0, 0, 7);
    X.fill();
  };
  ARTFN.bg_planter_cell__shadow = (X) => rrX(X, 0, 8, 124, 124, 20, "#7a5430");
  ARTFN.bg_planter_cell__rim = (X) => rrX(X, 0, 0, 124, 124, 20, "#b98550");
  ARTFN.bg_planter_cell__inner = (X) => rrX(X, 7.2, 7.2, 109.6, 109.6, 12, "#3d2817");
  ARTFN.item_rock = (X, f) => {
    const w = 36,
      h = 30;
    X.save();
    X.translate(50, 54);
    X.fillStyle = "rgba(0,0,0,.2)";
    X.beginPath();
    X.ellipse(0, h * 0.62, w * 1.05, h * 0.32, 0, 0, 7);
    X.fill();
    X.fillStyle = "#8f8d85";
    X.beginPath();
    X.moveTo(-w, h * 0.4);
    X.quadraticCurveTo(-w * 1.05, -h * 0.55, -w * 0.25, -h * 0.9);
    X.quadraticCurveTo(w * 0.5, -h * 1.05, w * 0.95, -h * 0.2);
    X.quadraticCurveTo(w * 1.08, h * 0.45, w * 0.3, h * 0.62);
    X.quadraticCurveTo(-w * 0.5, h * 0.72, -w, h * 0.4);
    X.fill();
    X.fillStyle = "#b3b1a7";
    X.beginPath();
    X.moveTo(-w * 0.78, h * 0.1);
    X.quadraticCurveTo(-w * 0.8, -h * 0.55, -w * 0.2, -h * 0.74);
    X.quadraticCurveTo(w * 0.45, -h * 0.86, w * 0.72, -h * 0.25);
    X.quadraticCurveTo(w * 0.2, -h * 0.35, -w * 0.78, h * 0.1);
    X.fill();
    if (f === "cracked") {
      X.strokeStyle = "#5d5b55";
      X.lineWidth = 2;
      X.beginPath();
      X.moveTo(-w * 0.1, -h * 0.8);
      X.lineTo(w * 0.05, -h * 0.3);
      X.lineTo(-w * 0.15, 0);
      X.lineTo(w * 0.1, h * 0.4);
      X.stroke();
    }
    X.restore();
  };
  ARTFN.item_fence = (X, f) => {
    const hor = f !== "v",
      c = 50;
    X.fillStyle = "#8a5a2b";
    if (hor) X.fillRect(0, c - 3, 100, 6);
    else X.fillRect(c - 3, 0, 6, 100);
    for (let k = -1; k <= 1; k++) {
      const px = hor ? c + k * 33 : c,
        py = hor ? c : c + k * 33;
      rrX(X, px - 4.5, py - 16, 9, 24, 3, "#c08a4e");
      X.fillStyle = "#e0b67a";
      X.fillRect(px - 2.5, py - 14, 2, 18);
    }
  };
  ARTFN.item_tuber = (X) => {
    X.fillStyle = "#b98a4c";
    X.beginPath();
    X.ellipse(9, 6.5, 9, 6.5, 0, 0, 7);
    X.fill();
  };
  Object.keys(ARTSVG).forEach((k) => {
    const id = k.replace(/_(normal|light)$/, "");
    if (ART_BY[id] && !ARTFN[id])
      ARTFN[id] = (X, f) => {
        const e = ART_BY[id],
          im = ARTSVG_IMG[svgKey(id, f)];
        if (im) X.drawImage(im, 0, 0, e.w, e.h);
      };
  });
  ARTFN.icon_soil_chip = (X, f) => {
    X.fillStyle = game.rules.SOIL[SOILS[f || "loam"]].top;
    X.beginPath();
    X.ellipse(12, 8, 12, 8, 0, 0, 7);
    X.fill();
  };
  const cssBtn = (fill, shadow, h) => (X, w, hh) => {
    if (shadow) rrX(X, 0, h, w, hh - h, 14, shadow);
    rrX(X, 0, shadow ? 0 : h, w, hh - h, 14, fill);
  };
  ARTFN.btn_small = (X) => cssBtn("#fff8ea", "#e6d8b8", 3)(X, 40, 41);
  ARTFN.btn_info = (X) => cssBtn("#ffc93a", "#d39a14", 3)(X, 40, 41);
  ARTFN.btn_water = (X, f) =>
    f === "normal" || !f
      ? cssBtn("#3fa3dc", "#2a7fae", 4)(X, 360, 58)
      : cssBtn("#a9c3cf", null, 4)(X, 360, 58);
  ARTFN.btn_next = (X) => cssBtn("#3c8a30", "#2a6321", 4)(X, 140, 52);
  ARTFN.btn_plain = (X) => cssBtn("#fff8ea", "#e6d8b8", 4)(X, 140, 52);
  ARTFN.panel_card = (X, f) => {
    if (f === "done") {
      X.globalAlpha = 0.42;
      rrX(X, 0, 4, 80, 104, 18, "#fff8ea");
      return;
    }
    rrX(X, 0, 4, 80, 104, 18, "#e6d8b8");
    rrX(X, 0, 0, 80, 104, 18, "#fff8ea");
    if (f === "on") {
      X.strokeStyle = "#3c8a30";
      X.lineWidth = 3;
      X.beginPath();
      X.roundRect(1.5, 1.5, 77, 101, 16.5);
      X.stroke();
    }
  };
  ARTFN.deco_card_mound = (X, f) => {
    X.fillStyle = game.rules.SOIL[SOILS[f || "loam"]].top;
    X.beginPath();
    X.ellipse(32, 10, 32, 10, 0, 0, 7);
    X.fill();
  };
  ARTFN.panel_popup = (X) => {
    rrX(X, 0, 6, 320, 294, 24, "#e6d8b8");
    rrX(X, 0, 0, 320, 294, 24, "#fff8ea");
  };
  ARTFN.panel_row = (X, f) => rrX(X, 0, 0, 280, 38, 12, f === "bonus" ? "#fff1b8" : "#f3ecd9");
  ARTFN.panel_pill = (X) => rrX(X, 0, 0, 70, 28, 14, "rgba(255,248,234,.85)");
  ARTFN.panel_toast = (X) => rrX(X, 0, 0, 120, 32, 16, "#fff8ea");
  const radial = (X, w, h, cy, c0, c1, rx, ry) => {
    X.save();
    X.translate(w / 2, h * cy);
    X.scale(w * rx, h * ry);
    const g = X.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    X.fillStyle = g;
    X.fillRect(-5, -5, 10, 10);
    X.restore();
  };
  ARTFN.bg_field = (X) => {
    X.beginPath();
    X.rect(0, 0, 440, 844);
    X.clip();
    radial(X, 440, 844, 0.4, "#a6d16c", "#86b852", 1.2, 0.7);
  };
  ARTFN.bg_intro = (X) => {
    X.beginPath();
    X.rect(0, 0, 440, 844);
    X.clip();
    radial(X, 440, 844, 0.38, "#c4e891", "#8fc35a", 1.2, 0.75);
  };
  ARTFN.fx_glint = (X, f) => {
    const r = 10;
    X.translate(10, 10);
    X.fillStyle = f === "gold" ? "#ffd84a" : "#fff6c4";
    X.beginPath();
    for (let k = 0; k < 8; k++) {
      const rr2 = k % 2 ? r * 0.32 : r,
        an = (k * Math.PI) / 4;
      X.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2);
    }
    X.closePath();
    X.fill();
  };
  ARTFN.fx_star_pop = (X) => {
    const r = 10;
    X.translate(11, 11);
    X.beginPath();
    for (let k = 0; k < 10; k++) {
      const rr2 = k % 2 ? r * 0.45 : r,
        an = -Math.PI / 2 + (k * Math.PI) / 5;
      X.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2);
    }
    X.closePath();
    X.fillStyle = "#ffc93a";
    X.fill();
    X.strokeStyle = "#d39a14";
    X.lineWidth = 1.5;
    X.stroke();
  };
  ARTFN.fx_spark = (X) => {
    X.fillStyle = "#ffe27a";
    X.beginPath();
    X.arc(3, 3, 3, 0, 7);
    X.fill();
  };
  const CONF_COLS = [
    "#ff5a5f",
    "#ffb400",
    "#3ec46d",
    "#2fa3ff",
    "#a66bff",
    "#ff7ac6",
    "#ffe14d",
    "#38d6c8",
  ];
  ARTFN.fx_confetti_piece = (X, f) => {
    X.fillStyle = CONF_COLS[+(f || "c0").slice(1)];
    X.fillRect(0, 0, 8, 4);
  };

  // ---- file overrides ----
  const ART_FILE = {};
  const artNames = () =>
    ART.flatMap((e) => [
      e.id,
      ...(e.frames || []).map((f) => e.id + "_" + f),
      ...(e.parts || []).map((p) => e.id + "__" + p),
      ...(e.parts || []).flatMap((p) => (e.frames || []).map((f) => e.id + "__" + p + "_" + f)),
    ]);
  function artFile(id, frame) {
    const e = artEntry(id);
    if (frame && ART_FILE[id + "_" + frame]) return ART_FILE[id + "_" + frame];
    // a plain <id> file stands for the piece when it has no frames, or for its first frame
    if (!frame || !e.frames || e.frames[0] === frame) return ART_FILE[id];
  }
  // Files are only requested when assets/manifest.json lists them: {"plant_carrot_full":"plant_carrot_full.png"} (or a list of file names).
  // No manifest (or an empty one) = everything is drawn by code and no image is requested. The game never waits for images.
  const ART_FILES_READY = (async () => {
    if (location.protocol === "file:") return;
    let list;
    try {
      const r = await fetch("assets/manifest.json", {
        cache: "no-cache",
      });
      if (!r.ok) return;
      list = await r.json();
    } catch (e) {
      return;
    }
    // background music is listed in the same manifest: {"bgm":"bgm.mp3"} (or a bgm.* file in the list)
    const bg =
      list && !Array.isArray(list) ? list.bgm : (list || []).find((f) => /^bgm\./i.test(String(f)));
    if (bg && /\.(mp3|ogg|m4a|wav)$/i.test(String(bg)) && typeof game.audio.loadBgm === "function")
      game.audio.loadBgm("assets/" + bg);
    const names = new Set(artNames()),
      want = {};
    // map form {"<id>|<id>_<frame>|<id>__<part>":"file.png"} (what Asset Studio writes), or a plain list of file names
    if (list && !Array.isArray(list))
      Object.entries(list).forEach(([k, f]) => {
        if (names.has(k) && /\.(svg|png)$/i.test(String(f))) want[k] = String(f);
      });
    else
      (list || []).forEach((f) => {
        const m = /^(.+)\.(svg|png)$/.exec(String(f));
        if (m && names.has(m[1]) && (!want[m[1]] || m[2] === "svg")) want[m[1]] = m[0];
      });
    await Promise.all(
      Object.entries(want).map(
        ([n, f]) =>
          new Promise((res) => {
            const i = new Image();
            i.onload = () => {
              ART_FILE[n] = i;
              artSwap();
              res();
            };
            i.onerror = res;
            i.src = "assets/" + f;
          }),
      ),
    );
  })();
  // swap each image in as soon as it arrives
  function artSwap() {
    clearTimeout(artSwap.t);
    artSwap.t = setTimeout(() => {
      artCache.clear();
      artPx = 0;
      if (typeof game.market.mkL !== "undefined") game.market.mkL = null;
      applyArtCSS();
      if (typeof game.boot.onArtSwap === "function") game.boot.onArtSwap();
    }, 30);
  }

  // ---- drawArt with a device-resolution cache ----
  const artCache = new Map();
  let artPx = 0;
  function artBitmap(id, frame, q) {
    const key = id + "|" + (frame || "") + "|" + q;
    let c = artCache.get(key);
    if (c) {
      artCache.delete(key);
      artCache.set(key, c);
      return c;
    }
    const e = artEntry(id),
      W = Math.max(1, Math.ceil(e.w * q)),
      H = Math.max(1, Math.ceil(e.h * q));
    c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const X = c.getContext("2d");
    const f = artFile(id, frame);
    if (f) X.drawImage(f, 0, 0, W, H);
    else {
      X.scale(W / e.w, H / e.h);
      renderArt(X, id, frame);
    }
    artCache.set(key, c);
    artPx += W * H;
    while (artPx > 12e6 && artCache.size > 1) {
      const k = artCache.keys().next().value;
      const o = artCache.get(k);
      artPx -= o.width * o.height;
      artCache.delete(k);
    }
    return c;
  }
  function renderArt(X, id, frame) {
    const e = artEntry(id);
    if (id === e.id && e.parts) {
      e.parts.forEach((p) => {
        const f = artFile(id + "__" + p, frame);
        if (f) X.drawImage(f, 0, 0, e.w, e.h);
        else {
          X.save();
          ARTFN[id + "__" + p](X, frame);
          X.restore();
        }
      });
      return;
    }
    X.save();
    ARTFN[id](X, frame || (e.frames && e.frames[0]));
    X.restore();
  }
  function drawArt(X, id, x, y, o = {}) {
    const e = artEntry(id),
      sc = o.scale ?? 1,
      w = o.w ?? e.w,
      h = o.h ?? e.h,
      an = e.anchor || [e.w / 2, e.h / 2],
      t = X.getTransform();
    const px = Math.hypot(t.a, t.b) * sc * Math.max(w / e.w, h / e.h),
      q = 2 ** (Math.ceil(Math.log2(Math.max(px, 0.05)) * 6) / 6);
    const bm = artBitmap(id, o.frame, q);
    X.save();
    X.translate(x, y);
    if (o.rot) X.rotate(o.rot);
    if (sc !== 1) X.scale(sc, sc);
    if (o.alpha != null) X.globalAlpha *= o.alpha;
    X.drawImage(bm, (-an[0] * w) / e.w, (-an[1] * h) / e.h, w, h);
    X.restore();
  }

  // ---- DOM pieces: icons are inline SVG from ARTSVG; CSS pieces get file overrides as CSS ----
  function artIcon(id, frame) {
    const f = artFile(id, frame);
    if (!f && !ARTSVG[svgKey(id, frame)])
      return `<img class="artimg" data-art="${id}" alt="" src="${window.__ART.render(id, frame, 3)}">`;
    return f
      ? `<img class="artimg" data-art="${id}" alt="" src="${f.src}">`
      : ARTSVG[svgKey(id, frame)].replace(
          "<svg ",
          `<svg data-art="${id}"${frame ? ` data-frame="${frame}"` : ""} `,
        );
  }
  function fillArtIcons(root = document) {
    root.querySelectorAll("[data-art]:not(.artdone)").forEach((el) => {
      const id = el.dataset.art,
        fr = el.dataset.frame,
        f = artFile(id, fr);
      if (el.tagName === "IMG") return;
      const t = document.createElement("template");
      t.innerHTML = artIcon(id, fr).trim();
      const n = t.content.firstChild;
      if (f) {
        const r = el.getBoundingClientRect();
        n.style.width = (r.width || 24) + "px";
        n.style.height = (r.height || 24) + "px";
      }
      [...el.attributes].forEach((a) => {
        if (a.name === "class" || a.name === "style" || a.name === "width" || a.name === "height")
          n.setAttribute(a.name, a.value);
      });
      n.classList.add("artdone");
      el.replaceWith(n);
    });
  }
  const ART_CSS = {
    btn_small: [["header .btn:not(#info)"]],
    btn_info: [["#info"]],
    btn_water: [
      ["#water", "normal"],
      ["#water.off", "off"],
      ["#water:disabled", "disabled"],
    ],
    btn_next: [["#next, #infoClose"]],
    btn_plain: [["#again"]],
    panel_card: [
      [".card", "normal"],
      [".card.on", "on"],
      [".card.done", "done"],
    ],
    deco_card_mound: [
      [".card .mound i[data-soil=l]", "loam"],
      [".card .mound i[data-soil=s]", "sand"],
      [".card .mound i[data-soil=c]", "clay"],
    ],
    panel_popup: [[".panel"]],
    panel_row: [
      [".row", "normal"],
      [".row.bonus", "bonus"],
    ],
    panel_pill: [[".pill"]],
    panel_toast: [["#toast"]],
    icon_soil_chip: [
      [".soilchip[data-soil=l]", "loam"],
      [".soilchip[data-soil=s]", "sand"],
      [".soilchip[data-soil=c]", "clay"],
    ],
    fx_spark: [[".spark"]],
    bg_field: [[".app"]],
    bg_intro: [["#intro"]],
  };
  function applyArtCSS() {
    let css = "";
    for (const [id, rules] of Object.entries(ART_CSS)) {
      const e = ART_BY[id];
      for (const [sel, fr] of rules) {
        const f = artFile(id, fr);
        if (!f) continue;
        css += e.nine
          ? `${sel}{background:none!important;box-shadow:none!important;border-style:solid;border-color:transparent;border-image:url("${f.src}") ${e.nine.map((v) => v * (f.naturalWidth / e.w)).join(" ")} fill/${e.nine.join("px ")}px stretch}\n`
          : `${sel}{background:url("${f.src}") center/100% 100% no-repeat!important;box-shadow:none!important}\n`;
      }
    }
    let st = document.getElementById("artcss");
    if (!st) {
      st = document.createElement("style");
      st.id = "artcss";
      document.head.appendChild(st);
    }
    st.textContent = css;
    document.querySelectorAll("svg.artdone").forEach((s) => {
      if (artFile(s.dataset.art, s.dataset.frame)) s.classList.remove("artdone");
    });
    fillArtIcons();
  }
  [
    "icon_gem",
    "icon_hammer",
    "icon_home",
    "icon_orders",
    "icon_lock",
    "icon_plus",
    "icon_check",
    "icon_bag",
    "icon_cart",
    "icon_clock",
    "icon_gem_pile",
    "icon_coin",
    "icon_ticket",
    "icon_up",
    "icon_box",
    "icon_seed",
    "icon_swap",
  ].forEach((id) => {
    ARTFN[id] = (X, f) => {
      const im = ARTSVG_IMG[svgKey(id, f)];
      if (im) X.drawImage(im, 0, 0, 24, 24);
    };
  });
  // scene background
  ARTFN.bg_gh_scene = (X) => {
    let g = X.createLinearGradient(0, 0, 0, 560);
    g.addColorStop(0, "#a9dcfb");
    g.addColorStop(1, "#e6f6ff");
    X.fillStyle = g;
    X.fillRect(0, 0, 390, 780);
    X.fillStyle = "#fff";
    [
      [70, 90, 26],
      [100, 82, 20],
      [46, 96, 18],
      [300, 60, 22],
      [326, 54, 17],
      [278, 66, 15],
    ].forEach(([x, y, r]) => {
      X.beginPath();
      X.arc(x, y, r, 0, 7);
      X.fill();
    });
    X.fillStyle = "#b4dc86";
    X.beginPath();
    X.moveTo(0, 520);
    X.quadraticCurveTo(90, 430, 200, 500);
    X.quadraticCurveTo(300, 450, 390, 500);
    X.lineTo(390, 600);
    X.lineTo(0, 600);
    X.fill();
    X.fillStyle = "#9fcf6b";
    X.beginPath();
    X.moveTo(0, 545);
    X.quadraticCurveTo(150, 500, 260, 540);
    X.quadraticCurveTo(330, 520, 390, 530);
    X.lineTo(390, 600);
    X.lineTo(0, 600);
    X.fill();
    g = X.createLinearGradient(0, 555, 0, 780);
    g.addColorStop(0, "#8fc35a");
    g.addColorStop(1, "#76ad45");
    X.fillStyle = g;
    X.fillRect(0, 555, 390, 225);
    X.strokeStyle = "#5e9a37";
    X.lineWidth = 2;
    X.lineCap = "round";
    [
      [20, 600],
      [60, 628],
      [300, 610],
      [350, 640],
      [30, 700],
      [340, 720],
      [95, 760],
      [300, 770],
    ].forEach(([x, y]) => {
      X.beginPath();
      X.moveTo(x, y);
      X.lineTo(x - 4, y - 9);
      X.moveTo(x, y);
      X.lineTo(x + 1, y - 11);
      X.moveTo(x, y);
      X.lineTo(x + 5, y - 8);
      X.stroke();
    });
  };
  // greenhouse geometry (box units): body x10..290 y140..390, roof peak (150,12), door x122..178 y288..390
  const GH = {
    cols: [10, 65, 122, 178, 235, 290],
    rows: [140, 214, 288, 390],
    raft: [50, 100, 150, 200, 250],
  };
  const roofY = (x) => 140 - 128 * (1 - Math.abs(x - 150) / 150);
  function ghPanes() {
    const p = [];
    for (let c = 0; c < 5; c++)
      for (let r = 0; r < 3; r++) {
        const x0 = GH.cols[c],
          x1 = GH.cols[c + 1],
          y0 = GH.rows[r],
          y1 = GH.rows[r + 1];
        if (c === 2 && r === 2) continue;
        p.push([x0, y0, x1, y1]);
      }
    return p;
  }
  ARTFN.deco_gh_path = (X) => {
    X.translate(-90, -556);
    X.fillStyle = "#ddc99d";
    X.beginPath();
    X.moveTo(126, 556);
    X.lineTo(174, 556);
    X.quadraticCurveTo(190, 660, 242, 780);
    X.lineTo(98, 780);
    X.quadraticCurveTo(120, 660, 126, 556);
    X.fill();
    X.fillStyle = "rgba(150,120,70,.25)";
    [
      [140, 600, 12, 5],
      [162, 640, 15, 6],
      [130, 690, 17, 6],
      [180, 730, 20, 7],
      [150, 760, 19, 6],
    ].forEach(([x, y, a, b]) => {
      X.beginPath();
      X.ellipse(x, y, a, b, 0, 0, 7);
      X.fill();
    });
  };
  ARTFN.gh_house__back = (X) => {
    X.fillStyle = "#d9e6d4";
    X.beginPath();
    X.moveTo(0, 140);
    X.lineTo(150, 12);
    X.lineTo(300, 140);
    X.closePath();
    X.fill();
    X.fillStyle = "#cfe0ca";
    X.fillRect(10, 140, 280, 250);
    X.fillStyle = "#c3d8bd";
    for (let x = 20; x < 290; x += 28) X.fillRect(x, 140, 10, 250);
    X.fillStyle = "#86603f";
    X.fillRect(10, 370, 280, 22);
    X.strokeStyle = "#6d4c30";
    X.lineWidth = 1.5;
    for (let x = 30; x < 290; x += 34) {
      X.beginPath();
      X.moveTo(x, 372);
      X.lineTo(x, 392);
      X.stroke();
    }
    [
      [16, 118],
      [182, 284],
    ].forEach(([a, b]) => {
      X.fillStyle = "#8f5f33";
      X.fillRect(a + 6, 358, 5, 30);
      X.fillRect(b - 11, 358, 5, 30);
      X.fillStyle = "#b5793f";
      X.beginPath();
      X.roundRect(a, 350, b - a, 10, 3);
      X.fill();
      X.fillStyle = "#d39a5a";
      X.fillRect(a + 3, 351, b - a - 6, 3);
    });
  };
  ARTFN.gh_house__frame = (X) => {
    const L = (pts, w) => {
      X.beginPath();
      pts.forEach(([x, y], k) => (k ? X.lineTo(x, y) : X.moveTo(x, y)));
      X.stroke();
    };
    X.lineCap = "round";
    X.lineJoin = "round";
    const pass = (c, w) => {
      X.strokeStyle = c;
      X.lineWidth = w;
      L([
        [0, 140],
        [150, 12],
        [300, 140],
      ]);
      L([
        [10, 140],
        [290, 140],
      ]);
      GH.raft.forEach((x) =>
        L([
          [x, 140],
          [x, roofY(x)],
        ]),
      );
      GH.cols.forEach((x, k) =>
        L([
          [x, 140],
          [x, k === 2 || k === 3 ? 390 : 390],
        ]),
      );
      L([
        [10, 214],
        [290, 214],
      ]);
      L([
        [10, 288],
        [122, 288],
      ]);
      L([
        [178, 288],
        [290, 288],
      ]);
      L([
        [122, 288],
        [178, 288],
      ]);
      L([
        [6, 391],
        [294, 391],
      ]);
    };
    pass("#6f8f6c", 8);
    pass("#f3f7ef", 4.6);
  };
  ARTFN.gh_glass = (X, f) => {
    const fixed = f === "fixed";
    ghPanes().forEach(([x0, y0, x1, y1], n) => {
      const w = x1 - x0,
        h = y1 - y0;
      if (fixed) {
        X.fillStyle = "rgba(185,232,245,.42)";
        X.fillRect(x0, y0, w, h);
        X.save();
        X.beginPath();
        X.rect(x0, y0, w, h);
        X.clip();
        X.strokeStyle = "rgba(255,255,255,.65)";
        X.lineWidth = 5;
        X.beginPath();
        X.moveTo(x0 + w * 0.15, y0 + h * 0.75);
        X.lineTo(x0 + w * 0.6, y0 + h * 0.1);
        X.stroke();
        X.lineWidth = 2.5;
        X.beginPath();
        X.moveTo(x0 + w * 0.4, y0 + h * 0.85);
        X.lineTo(x0 + w * 0.8, y0 + h * 0.3);
        X.stroke();
        X.restore();
        return;
      }
      const miss = n === 3 || n === 10;
      if (miss) {
        X.fillStyle = "rgba(70,80,75,.55)";
        [
          [x0, y0, x0 + w * 0.45, y0, x0, y0 + h * 0.35],
          [x1, y1, x1 - w * 0.35, y1, x1, y1 - h * 0.4],
        ].forEach((t) => {
          X.beginPath();
          X.moveTo(t[0], t[1]);
          X.lineTo(t[2], t[3]);
          X.lineTo(t[4], t[5]);
          X.fill();
        });
        return;
      }
      X.fillStyle = "rgba(88,104,96,.5)";
      X.fillRect(x0, y0, w, h);
      X.fillStyle = "rgba(120,110,80,.25)";
      X.fillRect(x0, y1 - h * 0.3, w, h * 0.3);
      if (n % 3 !== 1) {
        X.strokeStyle = "rgba(235,240,235,.75)";
        X.lineWidth = 1.3;
        const cx = x0 + w * (0.3 + (0.4 * ((n * 37) % 10)) / 10),
          cy = y0 + h * (0.3 + (0.4 * ((n * 53) % 10)) / 10);
        X.beginPath();
        for (let k = 0; k < 5; k++) {
          const a = k * 1.3 + n;
          X.moveTo(cx, cy);
          X.lineTo(cx + Math.cos(a) * w * 0.45, cy + Math.sin(a) * h * 0.45);
        }
        X.stroke();
      }
    });
  };
  ARTFN.gh_roof = (X, f) => {
    const fixed = f === "fixed",
      xs = [0, ...GH.raft, 300];
    for (let k = 0; k < xs.length - 1; k++) {
      const a = xs[k],
        b = xs[k + 1];
      X.beginPath();
      X.moveTo(a, 140);
      X.lineTo(a, roofY(a));
      X.lineTo(b, roofY(b));
      X.lineTo(b, 140);
      X.closePath();
      if (fixed) {
        X.fillStyle = "rgba(185,232,245,.5)";
        X.fill();
        X.save();
        X.clip();
        X.strokeStyle = "rgba(255,255,255,.7)";
        X.lineWidth = 4;
        X.beginPath();
        X.moveTo(a + 8, 138);
        X.lineTo(b - 6, roofY(b) + 10);
        X.stroke();
        X.restore();
      } else if (k === 1 || k === 4) {
        X.save();
        X.clip();
        X.fillStyle = "rgba(60,68,62,.75)";
        X.beginPath();
        X.moveTo(a, 140);
        X.lineTo(a + 18, 140);
        X.lineTo(a, 110);
        X.fill();
        X.beginPath();
        X.moveTo(b, roofY(b));
        X.lineTo(b - 16, roofY(b) + 4);
        X.lineTo(b, roofY(b) + 26);
        X.fill();
        X.restore();
      } else {
        X.fillStyle = "rgba(60,68,62,.72)";
        X.fill();
        X.save();
        X.clip();
        X.fillStyle = "rgba(95,130,60,.55)";
        X.beginPath();
        X.ellipse((a + b) / 2, 140, 26, 9, 0, 0, 7);
        X.fill();
        X.strokeStyle = "rgba(230,235,230,.6)";
        X.lineWidth = 1.2;
        X.beginPath();
        X.moveTo((a + b) / 2, 120);
        X.lineTo(a + 6, 100);
        X.moveTo((a + b) / 2, 120);
        X.lineTo(b - 4, 126);
        X.stroke();
        X.restore();
      }
    }
  };
  ARTFN.gh_door = (X, f) => {
    if (f === "fixed") {
      X.fillStyle = "#3f7d3c";
      X.fillRect(120, 286, 60, 106);
      X.fillStyle = "#5aa05a";
      X.beginPath();
      X.roundRect(125, 291, 50, 99, 4);
      X.fill();
      X.fillStyle = "#4a8c48";
      X.beginPath();
      X.roundRect(131, 346, 38, 38, 3);
      X.fill();
      X.fillStyle = "#bfe9f5";
      X.beginPath();
      X.arc(150, 318, 15, 0, 7);
      X.fill();
      X.strokeStyle = "#3f7d3c";
      X.lineWidth = 3;
      X.stroke();
      X.beginPath();
      X.moveTo(150, 303);
      X.lineTo(150, 333);
      X.moveTo(135, 318);
      X.lineTo(165, 318);
      X.stroke();
      X.fillStyle = "#ffcf4a";
      X.beginPath();
      X.arc(167, 345, 3.6, 0, 7);
      X.fill();
      X.fillStyle = "#d39a14";
      X.beginPath();
      X.arc(168, 346, 1.6, 0, 7);
      X.fill();
      return;
    }
    X.fillStyle = "#3b3a36";
    X.fillRect(122, 288, 56, 102);
    X.fillStyle = "#8d8478";
    [
      [124, 0],
      [138, 0],
      [152, 0],
    ].forEach(([x]) => {
      X.beginPath();
      X.roundRect(x, 292, 13, 96, 2);
      X.fill();
    });
    X.save();
    X.translate(166, 300);
    X.rotate(0.32);
    X.fillStyle = "#9c9286";
    X.beginPath();
    X.roundRect(0, 0, 13, 84, 2);
    X.fill();
    X.restore();
    X.fillStyle = "#776f64";
    X.fillRect(122, 318, 56, 7);
    X.fillRect(122, 360, 46, 7);
    X.fillStyle = "#55504a";
    [
      [128, 321],
      [172, 321],
      [130, 363],
    ].forEach(([x, y]) => {
      X.beginPath();
      X.arc(x, y, 1.6, 0, 7);
      X.fill();
    });
    X.strokeStyle = "rgba(240,240,240,.55)";
    X.lineWidth = 0.8;
    X.beginPath();
    X.moveTo(122, 288);
    X.lineTo(138, 300);
    X.moveTo(122, 296);
    X.quadraticCurveTo(130, 294, 134, 290);
    X.moveTo(122, 304);
    X.quadraticCurveTo(134, 300, 140, 290);
    X.stroke();
  };
  ARTFN.item_pot = (X) => {
    X.fillStyle = "#b5552f";
    X.beginPath();
    X.moveTo(5, 8);
    X.lineTo(25, 8);
    X.lineTo(22, 26);
    X.lineTo(8, 26);
    X.fill();
    X.fillStyle = "#d0693d";
    X.beginPath();
    X.roundRect(2, 3, 26, 8, 3);
    X.fill();
    X.fillStyle = "rgba(255,255,255,.25)";
    X.fillRect(9, 12, 3, 11);
  };
  function grandmaHead(X, eyes) {
    X.fillStyle = "#d9d6d0";
    X.beginPath();
    X.arc(50, 22, 11, 0, 7);
    X.fill();
    X.fillStyle = "#c9c5be";
    X.beginPath();
    X.arc(50, 22, 6, 0, 7);
    X.fill();
    X.fillStyle = "#f1c7a5";
    X.beginPath();
    X.arc(50, 50, 23, 0, 7);
    X.fill();
    X.fillStyle = "#e2e0da";
    X.beginPath();
    X.ellipse(50, 33, 24, 13, 0, Math.PI, 0);
    X.fill();
    X.beginPath();
    X.arc(28, 42, 7, 0, 7);
    X.arc(72, 42, 7, 0, 7);
    X.fill();
    X.fillStyle = "rgba(240,120,110,.35)";
    X.beginPath();
    X.arc(35, 58, 5, 0, 7);
    X.arc(65, 58, 5, 0, 7);
    X.fill();
    X.strokeStyle = "#5a3d22";
    X.lineWidth = 2;
    X.lineCap = "round";
    if (eyes === "worry") {
      X.save();
      X.lineWidth = 1.8;
      X.beginPath();
      X.moveTo(37, 44);
      X.lineTo(45, 42);
      X.moveTo(63, 44);
      X.lineTo(55, 42);
      X.stroke();
      X.restore();
    }
    if (eyes === "happy") {
      [42, 58].forEach((x) => {
        X.beginPath();
        X.arc(x, 52, 4, Math.PI * 1.1, Math.PI * 1.9);
        X.stroke();
      });
    } else if (eyes === "blink") {
      [42, 58].forEach((x) => {
        X.beginPath();
        X.moveTo(x - 3, 51);
        X.lineTo(x + 3, 51);
        X.stroke();
      });
    } else {
      X.fillStyle = "#3a2a1a";
      [42, 58].forEach((x) => {
        X.beginPath();
        X.arc(x, 51, 2.4, 0, 7);
        X.fill();
      });
    }
    X.strokeStyle = "#8a5a2b";
    X.lineWidth = 1.6;
    X.beginPath();
    X.arc(42, 51, 6.5, 0, 7);
    X.moveTo(64.5, 51);
    X.arc(58, 51, 6.5, 0, 7);
    X.moveTo(48.5, 50);
    X.lineTo(51.5, 50);
    X.stroke();
    X.strokeStyle = "#a0523c";
    X.lineWidth = 2;
    X.beginPath();
    eyes === "happy"
      ? X.arc(50, 59, 6, 0.15 * Math.PI, 0.85 * Math.PI)
      : eyes === "worry"
        ? X.arc(50, 64, 4.5, 1.2 * Math.PI, 1.8 * Math.PI)
        : X.arc(50, 58, 4.5, 0.2 * Math.PI, 0.8 * Math.PI);
    X.stroke();
  }
  ARTFN.char_grandma = (X, f) => {
    const hap = f === "happy";
    X.fillStyle = "rgba(0,0,0,.18)";
    X.beginPath();
    X.ellipse(50, 146, 30, 5, 0, 0, 7);
    X.fill();
    X.fillStyle = "#5a4a5e";
    X.fillRect(40, 126, 7, 18);
    X.fillRect(53, 126, 7, 18);
    X.fillStyle = "#6b3d26";
    X.beginPath();
    X.ellipse(42, 145, 8, 4, 0, 0, 7);
    X.ellipse(58, 145, 8, 4, 0, 0, 7);
    X.fill();
    const arm = (sx, up) => {
      X.strokeStyle = "#8a5bb5";
      X.lineWidth = 10;
      X.lineCap = "round";
      X.beginPath();
      X.moveTo(sx, 80);
      up ? X.lineTo(sx + (sx < 50 ? -12 : 12), 58) : X.lineTo(sx + (sx < 50 ? -6 : 6), 110);
      X.stroke();
      X.fillStyle = "#f1c7a5";
      X.beginPath();
      up
        ? X.arc(sx + (sx < 50 ? -13 : 13), 53, 6, 0, 7)
        : X.arc(sx + (sx < 50 ? -7 : 7), 114, 6, 0, 7);
      X.fill();
    };
    if (!hap) {
      arm(31, false);
      arm(69, false);
    }
    X.fillStyle = "#8a5bb5";
    X.beginPath();
    X.moveTo(36, 70);
    X.quadraticCurveTo(50, 64, 64, 70);
    X.lineTo(78, 132);
    X.quadraticCurveTo(50, 138, 22, 132);
    X.closePath();
    X.fill();
    X.fillStyle = "#fff3d6";
    X.beginPath();
    X.roundRect(36, 84, 28, 44, 6);
    X.fill();
    X.fillStyle = "#f0dfb8";
    X.beginPath();
    X.roundRect(42, 106, 16, 12, 3);
    X.fill();
    X.strokeStyle = "#e7b4c8";
    X.lineWidth = 2;
    X.beginPath();
    X.moveTo(36, 86);
    X.quadraticCurveTo(50, 80, 64, 86);
    X.stroke();
    X.fillStyle = "#ff9fb6";
    X.beginPath();
    X.arc(46, 94, 2, 0, 7);
    X.arc(54, 98, 2, 0, 7);
    X.fill();
    if (hap) {
      arm(33, true);
      arm(67, true);
    }
    X.save();
    X.translate(0, hap ? -2 : 0);
    grandmaHead(X, f);
    X.restore();
  };
  ARTFN.icon_grandma = (X, f) => {
    X.save();
    X.translate(-7.5, -3);
    X.scale(0.55, 0.55);
    grandmaHead(X, f || "idle");
    X.restore();
  };
  ARTFN.item_chest = (X, f) => {
    X.fillStyle = "rgba(0,0,0,.2)";
    X.beginPath();
    X.ellipse(30, 49, 26, 4, 0, 0, 7);
    X.fill();
    if (f === "open") {
      const g = X.createRadialGradient(30, 22, 2, 30, 22, 30);
      g.addColorStop(0, "rgba(255,236,140,.95)");
      g.addColorStop(1, "rgba(255,236,140,0)");
      X.fillStyle = g;
      X.beginPath();
      X.arc(30, 22, 30, 0, 7);
      X.fill();
      X.fillStyle = "#7a4320";
      X.beginPath();
      X.moveTo(6, 24);
      X.lineTo(54, 24);
      X.lineTo(50, 6);
      X.lineTo(10, 6);
      X.fill();
      X.fillStyle = "#ffe27a";
      X.fillRect(9, 22, 42, 4);
    }
    X.fillStyle = "#a8672e";
    X.beginPath();
    X.roundRect(5, 24, 50, 24, 4);
    X.fill();
    X.fillStyle = "#8a5124";
    X.fillRect(5, 38, 50, 3);
    if (f !== "open") {
      X.fillStyle = "#b97636";
      X.beginPath();
      X.moveTo(5, 26);
      X.quadraticCurveTo(5, 6, 30, 6);
      X.quadraticCurveTo(55, 6, 55, 26);
      X.closePath();
      X.fill();
      X.fillStyle = "#c98a48";
      X.beginPath();
      X.ellipse(30, 13, 18, 4, 0, 0, 7);
      X.fill();
    }
    X.fillStyle = "#e0a630";
    [12, 44].forEach((x) => {
      X.fillRect(x, f === "open" ? 24 : 9, 5, f === "open" ? 24 : 39);
    });
    X.fillStyle = "#ffcf4a";
    X.beginPath();
    X.roundRect(25, 22, 10, 12, 2);
    X.fill();
    X.fillStyle = "#8a5a00";
    X.fillRect(29, 27, 2, 4);
  };
  ARTFN.deco_chest_clue = (X) => {
    X.fillStyle = "rgba(255,255,255,.18)";
    X.beginPath();
    X.ellipse(17, 17, 15, 8, 0, Math.PI, 0);
    X.fill();
    X.fillStyle = "rgba(45,28,12,.55)";
    X.beginPath();
    X.moveTo(5, 17);
    X.lineTo(11, 15);
    X.lineTo(14, 18);
    X.lineTo(20, 15);
    X.lineTo(24, 17.5);
    X.lineTo(30, 16);
    X.lineTo(26, 20);
    X.lineTo(20, 18.5);
    X.lineTo(14, 21);
    X.lineTo(10, 19);
    X.closePath();
    X.fill();
    X.save();
    X.beginPath();
    X.rect(0, 0, 34, 18);
    X.clip();
    X.translate(17, 13);
    X.rotate(-0.18);
    X.fillStyle = "#22a9c9";
    X.beginPath();
    X.moveTo(-7, -1);
    X.lineTo(-4, -7);
    X.lineTo(4, -7);
    X.lineTo(7, -1);
    X.lineTo(0, 9);
    X.closePath();
    X.fill();
    X.fillStyle = "#3fd0e8";
    X.beginPath();
    X.moveTo(-4, -7);
    X.lineTo(4, -7);
    X.lineTo(7, -1);
    X.lineTo(-7, -1);
    X.closePath();
    X.fill();
    X.fillStyle = "#bff4ff";
    X.beginPath();
    X.moveTo(-3, -6);
    X.lineTo(0, -6);
    X.lineTo(-2, -2);
    X.lineTo(-5, -2);
    X.closePath();
    X.fill();
    X.restore();
    X.strokeStyle = "rgba(45,28,12,.6)";
    X.lineWidth = 1.2;
    X.lineCap = "round";
    X.beginPath();
    X.moveTo(5, 17);
    X.lineTo(2, 21);
    X.moveTo(30, 16);
    X.lineTo(33, 13);
    X.moveTo(20, 18.5);
    X.lineTo(21, 23);
    X.stroke();
    X.fillStyle = "#fff";
    X.beginPath();
    X.moveTo(27, 4);
    X.lineTo(28, 7);
    X.lineTo(31, 8);
    X.lineTo(28, 9);
    X.lineTo(27, 12);
    X.lineTo(26, 9);
    X.lineTo(23, 8);
    X.lineTo(26, 7);
    X.closePath();
    X.fill();
  };
  ARTFN.item_hoe = (X) => {
    X.save();
    X.translate(28, 28);
    X.rotate(-0.65);
    X.fillStyle = "#8f5f33";
    X.beginPath();
    X.roundRect(-3.2, -20, 6.4, 44, 3);
    X.fill();
    X.fillStyle = "#c98a48";
    X.beginPath();
    X.roundRect(-1.2, -17, 2, 38, 1);
    X.fill();
    X.fillStyle = "#55606a";
    X.fillRect(-2.5, -24, 5, 6);
    X.fillStyle = "#7d8a94";
    X.beginPath();
    X.moveTo(-3, -25);
    X.lineTo(15, -25);
    X.quadraticCurveTo(19, -25, 19, -20);
    X.lineTo(19, -12);
    X.lineTo(11, -12);
    X.lineTo(9, -19);
    X.lineTo(-3, -19);
    X.closePath();
    X.fill();
    X.fillStyle = "#b3bec6";
    X.beginPath();
    X.moveTo(-3, -25);
    X.lineTo(15, -25);
    X.quadraticCurveTo(19, -25, 19, -21);
    X.lineTo(-3, -21.5);
    X.closePath();
    X.fill();
    X.strokeStyle = "#e8eef2";
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(11.5, -12.5);
    X.lineTo(18.5, -12.5);
    X.stroke();
    X.restore();
  };
  ARTFN.item_tractor = (X) => {
    X.fillStyle = "rgba(0,0,0,.18)";
    X.beginPath();
    X.ellipse(28, 49, 24, 3.5, 0, 0, 7);
    X.fill();
    X.fillStyle = "#d8402f";
    X.beginPath();
    X.roundRect(8, 26, 40, 14, 4);
    X.fill();
    X.fillStyle = "#ef5a45";
    X.beginPath();
    X.roundRect(30, 22, 18, 8, 3);
    X.fill();
    X.fillStyle = "#d8402f";
    X.beginPath();
    X.roundRect(10, 10, 18, 18, 3);
    X.fill();
    X.fillStyle = "#bfe9f5";
    X.beginPath();
    X.roundRect(13, 13, 12, 9, 2);
    X.fill();
    X.fillStyle = "#fff";
    X.fillRect(14, 14, 3, 7);
    X.fillStyle = "#555";
    X.fillRect(40, 12, 3, 11);
    X.fillStyle = "#777";
    X.fillRect(39, 10, 5, 3);
    const wh = (x, y, r) => {
      X.fillStyle = "#2f2f2f";
      X.beginPath();
      X.arc(x, y, r, 0, 7);
      X.fill();
      X.fillStyle = "#ffcf4a";
      X.beginPath();
      X.arc(x, y, r * 0.45, 0, 7);
      X.fill();
      X.fillStyle = "#b98a20";
      X.beginPath();
      X.arc(x, y, r * 0.18, 0, 7);
      X.fill();
    };
    wh(18, 40, 10);
    wh(43, 43, 6);
  };
  ARTFN.panel_bag = (X) => {
    rrX(X, 0, 0, 300, 72, 18, "#e4f1e8");
    X.fillStyle = "#e4f1e8";
    X.beginPath();
    X.moveTo(20, 70);
    X.lineTo(36, 70);
    X.lineTo(26, 84);
    X.fill();
  };
  ARTFN.scene_pond = (X) => {
    let g = X.createLinearGradient(0, 0, 0, 150);
    g.addColorStop(0, "#a9dcfb");
    g.addColorStop(1, "#e6f6ff");
    X.fillStyle = g;
    X.fillRect(0, 0, 340, 150);
    X.fillStyle = "#9fcf6b";
    X.beginPath();
    X.moveTo(0, 70);
    X.quadraticCurveTo(120, 40, 220, 66);
    X.quadraticCurveTo(290, 50, 340, 62);
    X.lineTo(340, 150);
    X.lineTo(0, 150);
    X.fill();
    X.fillStyle = "#4f9fd3";
    X.beginPath();
    X.ellipse(170, 112, 140, 34, 0, 0, 7);
    X.fill();
    X.fillStyle = "#7cc6ee";
    X.beginPath();
    X.ellipse(160, 106, 110, 22, 0, 0, 7);
    X.fill();
    [
      [90, 110, 16],
      [150, 118, 14],
      [230, 104, 18],
      [270, 120, 12],
    ].forEach(([x, y, r]) => {
      X.fillStyle = "#3e9a35";
      X.beginPath();
      X.ellipse(x, y, r, r * 0.45, 0, 0.3, 6.0);
      X.lineTo(x, y);
      X.fill();
    });
    [
      [95, 104],
      [232, 96],
    ].forEach(([x, y]) => {
      X.fillStyle = "#ff9fb6";
      for (let k = 0; k < 6; k++) {
        X.save();
        X.translate(x, y);
        X.rotate((k * Math.PI) / 3);
        X.beginPath();
        X.ellipse(0, -6, 3.5, 7, 0, 0, 7);
        X.fill();
        X.restore();
      }
      X.fillStyle = "#ffe27a";
      X.beginPath();
      X.arc(x, y, 3, 0, 7);
      X.fill();
    });
    X.strokeStyle = "#8f5f33";
    X.lineWidth = 6;
    X.beginPath();
    X.moveTo(20, 96);
    X.quadraticCurveTo(60, 70, 100, 92);
    X.stroke();
    X.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      X.beginPath();
      X.moveTo(28 + k * 16, 92 - Math.sin((k / 4) * Math.PI) * 12);
      X.lineTo(28 + k * 16, 104 - Math.sin((k / 4) * Math.PI) * 12);
      X.stroke();
    }
  };
  ARTFN.scene_woods = (X) => {
    let g = X.createLinearGradient(0, 0, 0, 150);
    g.addColorStop(0, "#cde9c0");
    g.addColorStop(1, "#eef7e6");
    X.fillStyle = g;
    X.fillRect(0, 0, 340, 150);
    [
      [30, 70, 40],
      [90, 58, 46],
      [260, 60, 48],
      [320, 72, 40],
      [180, 52, 36],
    ].forEach(([x, y, r]) => {
      X.fillStyle = "#6d4c30";
      X.fillRect(x - 5, y, 10, 70);
      X.fillStyle = "#3f7d3c";
      X.beginPath();
      X.arc(x, y, r, 0, 7);
      X.fill();
      X.fillStyle = "#4f9a48";
      X.beginPath();
      X.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, 7);
      X.fill();
    });
    X.fillStyle = "#7aa84a";
    X.fillRect(0, 118, 340, 32);
    X.fillStyle = "#8a5a2b";
    X.beginPath();
    X.roundRect(120, 104, 110, 24, 12);
    X.fill();
    X.fillStyle = "#c98a48";
    X.beginPath();
    X.ellipse(226, 116, 8, 12, 0, 0, 7);
    X.fill();
    X.strokeStyle = "#8a5a2b";
    X.lineWidth = 1.5;
    X.beginPath();
    X.ellipse(226, 116, 4, 7, 0, 0, 7);
    X.stroke();
    [
      [140, 102, 10],
      [170, 100, 13],
      [200, 103, 9],
      [270, 124, 11],
    ].forEach(([x, y, r]) => {
      X.fillStyle = "#f5ead8";
      X.fillRect(x - 3, y, 6, r);
      X.fillStyle = "#d8402f";
      X.beginPath();
      X.ellipse(x, y, r, r * 0.7, 0, Math.PI, 0);
      X.fill();
      X.fillStyle = "#fff";
      X.beginPath();
      X.arc(x - r * 0.35, y - r * 0.35, 1.8, 0, 7);
      X.arc(x + r * 0.3, y - r * 0.45, 1.5, 0, 7);
      X.fill();
    });
  };
  ARTFN.char_unknown = (X) => {
    X.fillStyle = "#5a5a5a";
    X.beginPath();
    X.arc(20, 15, 9, 0, 7);
    X.fill();
    X.beginPath();
    X.ellipse(20, 38, 15, 12, 0, Math.PI, 0);
    X.fill();
  };
  ARTFN.panel_scene = (X) => {
    rrX(X, 0, 6, 340, 194, 20, "#e6d8b8");
    rrX(X, 0, 0, 340, 194, 20, "#fff8ea");
  };
  ARTFN.panel_shop = (X) => {
    rrX(X, 0, 6, 340, 514, 24, "#e6d8b8");
    rrX(X, 0, 0, 340, 514, 24, "#fff8ea");
  };
  ARTFN.panel_deal = (X) => {
    const g = X.createLinearGradient(0, 0, 300, 150);
    g.addColorStop(0, "#2b1d3f");
    g.addColorStop(1, "#5a2d6e");
    X.fillStyle = g;
    X.beginPath();
    X.roundRect(0, 0, 300, 150, 20);
    X.fill();
    X.strokeStyle = "#ffcf4a";
    X.lineWidth = 3;
    X.stroke();
  };
  ARTFN.btn_price = (X) => {
    rrX(X, 0, 4, 110, 40, 14, "#2a6321");
    rrX(X, 0, 0, 110, 40, 14, "#3c8a30");
  };
  ARTFN.btn_plot = (X) => {
    rrX(X, 0, 6, 112, 106, 24, "#2a6321");
    rrX(X, 0, 0, 112, 106, 24, "#3c8a30");
  };
  ARTFN.btn_round = (X) => {
    X.fillStyle = "#e6d8b8";
    X.beginPath();
    X.arc(32, 36, 32, 0, 7);
    X.fill();
    X.fillStyle = "#fff8ea";
    X.beginPath();
    X.arc(32, 32, 32, 0, 7);
    X.fill();
  };
  ARTFN.btn_repair = (X) => {
    X.fillStyle = "#fff";
    X.beginPath();
    X.arc(33, 33, 31, 0, 7);
    X.fill();
    X.strokeStyle = "#3c8a30";
    X.lineWidth = 4;
    X.stroke();
  };
  ARTFN.panel_balloon = (X) => {
    rrX(X, 0, 0, 170, 58, 18, "#fff8ea");
    X.fillStyle = "#fff8ea";
    X.beginPath();
    X.moveTo(26, 56);
    X.lineTo(40, 56);
    X.lineTo(24, 70);
    X.fill();
  };
  ARTFN.panel_hud = (X) => {
    X.fillStyle = "rgba(34,54,26,.0)";
    X.fillRect(0, 0, 390, 52);
  };
  ARTFN.panel_chip = (X) => rrX(X, 0, 0, 200, 44, 16, "rgba(255,248,234,.92)");
  Object.assign(ART_CSS, {
    panel_scene: [[".scard"]],
    panel_shop: [[".shopbox"]],
    panel_deal: [[".deal"]],
    btn_price: [[".price"]],
    panel_bag: [["#bagP"]],
    btn_plot: [["#btnPlot"]],
    btn_round: [[".rbtn"]],
    btn_repair: [[".rep"]],
    panel_balloon: [["#balloon"]],
    panel_chip: [[".chip"]],
  });

  // ---------------- v4 market pieces ----------------
  ARTFN.bg_market = (X) => {
    let g = X.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, "#a9dcfb");
    g.addColorStop(1, "#e8f6ff");
    X.fillStyle = g;
    X.fillRect(0, 0, 390, 780);
    X.fillStyle = "#fff";
    [
      [60, 70, 22],
      [86, 64, 17],
      [300, 92, 20],
      [324, 86, 15],
    ].forEach(([x, y, r]) => {
      X.beginPath();
      X.arc(x, y, r, 0, 7);
      X.fill();
    });
    X.fillStyle = "#cbb894";
    X.fillRect(0, 326, 390, 22);
    X.fillStyle = "#e8d9b8";
    X.fillRect(0, 348, 390, 432);
    X.strokeStyle = "rgba(160,135,95,.25)";
    X.lineWidth = 2;
    for (let y = 370; y < 780; y += 26) {
      X.beginPath();
      X.moveTo(0, y);
      X.lineTo(390, y);
      X.stroke();
      for (let x = ((y / 26) % 2) * 20; x < 390; x += 40) {
        X.beginPath();
        X.moveTo(x, y);
        X.lineTo(x, y + 26);
        X.stroke();
      }
    }
  };
  const AWN = {
    red: "#e8432e",
    green: "#3e9a35",
    blue: "#2f8fd0",
    yellow: "#f0b030",
    purple: "#9a5ad0",
    locked: "#9a958e",
  };
  ARTFN.stall_stand = (X, f) => {
    const lock = f === "locked",
      c = AWN[f] || AWN.red;
    X.fillStyle = lock ? "#7d7770" : "#8f5f33";
    X.fillRect(8, 26, 6, 92);
    X.fillRect(96, 26, 6, 92);
    X.fillStyle = lock ? "#a9a39a" : "#c98a48";
    X.beginPath();
    X.roundRect(2, 72, 106, 46, 4);
    X.fill();
    X.fillStyle = lock ? "#8d877f" : "#a8672e";
    X.fillRect(2, 72, 106, 6);
    X.strokeStyle = lock ? "#7d7770" : "#a8672e";
    X.lineWidth = 2;
    [90, 104].forEach((y) => {
      X.beginPath();
      X.moveTo(4, y);
      X.lineTo(106, y);
      X.stroke();
    });
    if (lock) {
      X.strokeStyle = "#6b665f";
      X.lineWidth = 7;
      X.beginPath();
      X.moveTo(8, 80);
      X.lineTo(102, 112);
      X.moveTo(102, 80);
      X.lineTo(8, 112);
      X.stroke();
    }
    X.fillStyle = lock ? "#8d877f" : "#fff3d6";
    X.fillRect(0, 8, 110, 8);
    for (let k = 0; k < 6; k++) {
      const x = k * 18.33;
      X.fillStyle = k % 2 ? (lock ? "#c9c4bb" : "#fff8ea") : c;
      X.fillRect(x, 14, 18.4, 20);
      X.beginPath();
      X.arc(x + 9.2, 34, 9.2, 0, Math.PI);
      X.fill();
    }
    if (lock) {
      X.fillStyle = "rgba(60,55,50,.35)";
      X.beginPath();
      X.moveTo(70, 14);
      X.lineTo(92, 14);
      X.lineTo(80, 40);
      X.fill();
    }
  };
  const SHIRT = {
      a: "#5aa0e0",
      b: "#e87a5a",
      c: "#9a6ad0",
      d: "#3ea86a",
    },
    HAIR = {
      a: "#5a3d22",
      b: "#f0c060",
      c: "#2b2b2b",
      d: "#c0603a",
    };
  ARTFN.char_customer = (X, f) => {
    f = f || "a";
    X.fillStyle = "rgba(0,0,0,.15)";
    X.beginPath();
    X.ellipse(20, 62, 12, 3, 0, 0, 7);
    X.fill();
    X.fillStyle = "#4a4a5a";
    X.fillRect(13, 46, 6, 15);
    X.fillRect(21, 46, 6, 15);
    X.fillStyle = SHIRT[f];
    X.beginPath();
    X.roundRect(9, 25, 22, 25, 8);
    X.fill();
    X.fillStyle = "#f1c7a5";
    X.beginPath();
    X.arc(20, 15, 10, 0, 7);
    X.fill();
    X.fillStyle = HAIR[f];
    X.beginPath();
    X.arc(20, 13, 10.4, Math.PI * 1.05, Math.PI * 1.95);
    X.fill();
    if (f === "b") {
      X.beginPath();
      X.arc(11, 17, 4, 0, 7);
      X.arc(29, 17, 4, 0, 7);
      X.fill();
    }
    X.fillStyle = "#3a2a1a";
    X.beginPath();
    X.arc(16.5, 16, 1.4, 0, 7);
    X.arc(23.5, 16, 1.4, 0, 7);
    X.fill();
    X.fillStyle = "#d8a070";
    X.beginPath();
    X.roundRect(26, 32, 9, 11, 2);
    X.fill();
  };
  ARTFN.fx_emote = (X, f) => {
    X.fillStyle = "#fff";
    X.beginPath();
    X.arc(12, 12, 11, 0, 7);
    X.fill();
    if (f === "sad") {
      X.fillStyle = "#4fb3ea";
      X.beginPath();
      X.moveTo(12, 5);
      X.quadraticCurveTo(18, 12, 15, 16);
      X.quadraticCurveTo(12, 19, 9, 16);
      X.quadraticCurveTo(6, 12, 12, 5);
      X.fill();
    } else {
      X.fillStyle = "#ff5a7a";
      X.beginPath();
      X.moveTo(12, 18);
      X.bezierCurveTo(2, 11, 7, 4, 12, 8.5);
      X.bezierCurveTo(17, 4, 22, 11, 12, 18);
      X.fill();
    }
  };
  ARTFN.deco_well = (X, f) => {
    const ok = f === "fixed",
      st = ok ? "#a9a39a" : "#8d8880",
      dk = ok ? "#7f7a72" : "#6b6762",
      wd = ok ? "#8a5a33" : "#6f6a64",
      rf = ok ? "#c9573e" : "#8a8580";
    X.fillStyle = wd;
    X.fillRect(18, 22, 7, 62);
    X.fillRect(75, 22, 7, 62);
    X.fillStyle = rf;
    X.beginPath();
    X.moveTo(6, 28);
    X.lineTo(50, 4);
    X.lineTo(94, 28);
    X.lineTo(88, 34);
    X.lineTo(50, 13);
    X.lineTo(12, 34);
    X.fill();
    X.fillStyle = wd;
    X.fillRect(24, 40, 52, 5);
    X.fillStyle = "#6b4a2a";
    X.fillRect(47, 44, 2, 18);
    X.fillStyle = ok ? "#8a6a3a" : "#77726c";
    X.fillRect(41, 60, 14, 12);
    X.fillStyle = dk;
    X.beginPath();
    X.ellipse(50, 80, 40, 12, 0, 0, 7);
    X.fill();
    X.fillStyle = st;
    X.fillRect(10, 80, 80, 24);
    X.beginPath();
    X.ellipse(50, 104, 40, 6, 0, 0, 7);
    X.fill();
    X.fillStyle = dk;
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 5; c++) X.fillRect(12 + c * 16 + (r % 2) * 8, 84 + r * 10, 13, 1.6);
    X.fillStyle = ok ? "#4fb8ec" : "#5a5550";
    X.beginPath();
    X.ellipse(50, 80, 32, 8, 0, 0, 7);
    X.fill();
    if (!ok) {
      X.strokeStyle = "#5a5550";
      X.lineWidth = 3;
      X.beginPath();
      X.moveTo(20, 30);
      X.lineTo(80, 70);
      X.stroke();
    }
  };
  ARTFN.deco_stall_sign = (X) => {
    X.strokeStyle = "#6b4a2a";
    X.lineWidth = 2;
    X.beginPath();
    X.moveTo(14, 0);
    X.lineTo(14, 8);
    X.moveTo(42, 0);
    X.lineTo(42, 8);
    X.stroke();
    X.fillStyle = "#8a5a33";
    X.beginPath();
    X.roundRect(2, 8, 52, 40, 8);
    X.fill();
    X.fillStyle = "#fff3d6";
    X.beginPath();
    X.roundRect(6, 12, 44, 32, 6);
    X.fill();
  };
  const PACKC = {
    s: ["#f3d9a0", "#d8b66a"],
    l: ["#cfe8b0", "#8fbf5f"],
    c: ["#f2c2a4", "#d0825a"],
    any: ["#e3e3e3", "#a9adb1"],
  };
  ARTFN.item_seedpack = (X, f) => {
    const [c1, c2] = PACKC[f || "any"];
    X.fillStyle = "rgba(0,0,0,.12)";
    X.beginPath();
    X.roundRect(4, 8, 78, 96, 10);
    X.fill();
    X.fillStyle = c1;
    X.beginPath();
    X.moveTo(2, 12);
    for (let k = 0; k <= 10; k++) X.lineTo(2 + k * 8, k % 2 ? 6 : 12);
    X.lineTo(82, 96);
    X.quadraticCurveTo(82, 102, 76, 102);
    X.lineTo(8, 102);
    X.quadraticCurveTo(2, 102, 2, 96);
    X.closePath();
    X.fill();
    X.fillStyle = c2;
    X.fillRect(2, 16, 80, 6);
    X.fillStyle = "#fff8ea";
    X.beginPath();
    X.roundRect(8, 26, 68, 52, 10);
    X.fill();
    X.fillStyle = c2;
    X.beginPath();
    X.roundRect(
      2,
      84,
      80,
      18,
      {
        lower: [8, 8],
      }[0] || 0,
    );
    X.fill();
  };
  Object.assign(ART_CSS, {});

  // grandma's salad: a white bowl heaped with leaves, tomato and carrot
  ARTFN.item_salad = (X) => {
    X.fillStyle = "#6fbf3a";
    [
      [11, 13, 7],
      [19, 10, 8],
      [28, 13, 7],
      [15, 8, 5],
      [24, 7, 5],
    ].forEach(([x, y, r]) => {
      X.beginPath();
      X.arc(x, y, r, 0, 7);
      X.fill();
    });
    X.fillStyle = "#8fd650";
    [
      [14, 11, 3],
      [23, 9, 3],
      [29, 12, 2.5],
    ].forEach(([x, y, r]) => {
      X.beginPath();
      X.arc(x, y, r, 0, 7);
      X.fill();
    });
    X.fillStyle = "#e8412f";
    [
      [17, 13],
      [26, 11],
    ].forEach(([x, y]) => {
      X.beginPath();
      X.arc(x, y, 3.6, 0, 7);
      X.fill();
    });
    X.fillStyle = "#ffd27a";
    [
      [17, 13],
      [26, 11],
    ].forEach(([x, y]) => {
      X.beginPath();
      X.arc(x, y, 1.3, 0, 7);
      X.fill();
    });
    X.fillStyle = "#f39a2b";
    [
      [21, 14],
      [11, 12],
    ].forEach(([x, y]) => {
      X.beginPath();
      X.roundRect(x - 2, y - 1.5, 4, 3, 1);
      X.fill();
    });
    X.fillStyle = "#ffffff";
    X.strokeStyle = "#5a3a1e";
    X.lineWidth = 1.6;
    X.beginPath();
    X.moveTo(3, 14);
    X.lineTo(37, 14);
    X.quadraticCurveTo(36, 27, 20, 28);
    X.quadraticCurveTo(4, 27, 3, 14);
    X.closePath();
    X.fill();
    X.stroke();
    X.fillStyle = "#7fb8de";
    X.fillRect(8, 19, 24, 2.4);
  };

  // ---- export hook for Asset Studio ----
  window.__ART = {
    list: ART,
    ready: Promise.all([ART_SVG_READY, ART_FILES_READY]),
    render(id, frame, scale = 2) {
      const e = artEntry(id);
      if (!e) return null;
      const c = document.createElement("canvas");
      c.width = Math.ceil(e.w * scale);
      c.height = Math.ceil(e.h * scale);
      const X = c.getContext("2d");
      X.scale(scale, scale);
      const f = artFile(id, frame);
      if (f) X.drawImage(f, 0, 0, e.w, e.h);
      else renderArt(X, id, frame);
      return c.toDataURL("image/png");
    },
  };

  // ---- state ----
}
