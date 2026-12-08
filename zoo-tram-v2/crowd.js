import * as THREE from "./vendor/three.module.js";

// 2.14 · 2.5D crowd. The art is the clay-style crowd pack (assets/crowd-2.5d/complete-pack,
// 35 poses) packed into one atlas: every cell is the same size, feet sit FOOT px above the
// bottom of the cell and a soft ground shadow is baked under them, so one sprite size fits
// adults, kids and props and their heights stay in proportion.
const CELL = [128, 196],
  SIZE = [1024, 980],
  FOOT = 12,
  FRAMES = {
    adult1_stand: [0, 0], adult1_cheer: [1, 0], adult1_walk: [2, 0],
    adult2_stand: [3, 0], adult2_cheer: [4, 0], adult2_walk: [5, 0],
    adult3_stand: [6, 0], adult3_cheer: [7, 0], adult3_walk: [0, 1],
    adult4_stand: [1, 1], adult4_cheer: [2, 1], adult4_walk: [3, 1],
    adult5_stand: [4, 1], adult5_cheer: [5, 1], adult5_walk: [6, 1],
    family1_stand: [7, 1], family1_cheer: [0, 2],
    family2_stand: [1, 2], family2_cheer: [2, 2],
    student1_stand: [3, 2], student1_cheer: [4, 2], student1_throw: [5, 2],
    student2_stand: [6, 2], student2_cheer: [7, 2], student2_throw: [0, 3],
    student3_stand: [1, 3], student3_cheer: [2, 3], student3_throw: [3, 3],
    student4_stand: [4, 3], student4_cheer: [5, 3], student4_throw: [6, 3],
    teacher1_stand: [7, 3],
    teacher2_stand: [0, 4],
    cotton_stand: [1, 4],
  };
export const CROWD = {
  adults: ["adult1", "adult2", "adult3", "adult4", "adult5"],
  family: ["family1", "family2"],
  students: ["student1", "student2", "student3", "student4"],
  teachers: ["teacher1", "teacher2"],
};
// World height of a full-size adult (168 px in the atlas). Tuned so an adult is ~56 px tall
// on a 420-px-wide phone at a cage, as in the school-trip target art.
export const ADULT_HEIGHT = 1.6;
const CELL_HEIGHT = (ADULT_HEIGHT * CELL[1]) / 168,
  CELL_WIDTH = (CELL_HEIGHT * CELL[0]) / CELL[1];

const atlas = new THREE.TextureLoader().load("./assets/crowd/atlas.webp");
atlas.colorSpace = THREE.SRGBColorSpace;
atlas.anisotropy = 4;
const frameTextures = new Map();
// Sprites ignore a negative scale, so a mirrored pose is its own texture view.
function frameTexture(key, flip = false) {
  if (!FRAMES[key]) key = key.replace(/_[a-z]+$/, "_stand");
  const id = key + (flip ? "~" : "");
  if (!frameTextures.has(id)) {
    const [c, r] = FRAMES[key],
      t = atlas.clone(),
      w = CELL[0] / SIZE[0];
    t.repeat.set(flip ? -w : w, CELL[1] / SIZE[1]);
    t.offset.set((c + (flip ? 1 : 0)) * w, 1 - ((r + 1) * CELL[1]) / SIZE[1]);
    frameTextures.set(id, t);
  }
  return frameTextures.get(id);
}

// One camera-facing card with its pivot at the feet.
export function crowdSprite(key = "adult1_stand", size = 1) {
  const material = new THREE.SpriteMaterial({
    map: frameTexture(key),
    transparent: true,
    alphaTest: 0.3,
  });
  const sprite = new THREE.Sprite(material);
  sprite.center.set(0.5, FOOT / CELL[1]);
  sprite.scale.set(CELL_WIDTH * size, CELL_HEIGHT * size, 1);
  sprite.userData.size = size;
  sprite.userData.dynamic = true;
  return sprite;
}

// Show one pose; poses a character does not have fall back to standing.
// 2.14.1 · the everyday crowd (adults, family kids) stands a size smaller than the
// school trip, so it frames the cages instead of competing with the animals.
const EVERYDAY_SCALE = 0.85;
export function setCrowdPose(sprite, character, pose, flip = false, lean = 0) {
  const map = frameTexture(`${character}_${pose}`, flip);
  if (sprite.material.map !== map) sprite.material.map = map;
  const k =
    sprite.userData.size *
    (character.startsWith("adult") || character.startsWith("family") ? EVERYDAY_SCALE : 1);
  sprite.scale.set(CELL_WIDTH * k, CELL_HEIGHT * k, 1);
  sprite.material.rotation = lean;
}

export function setCrowdTint(sprite, hex) {
  if (sprite.material.color.getHex() !== hex) sprite.material.color.setHex(hex);
}
