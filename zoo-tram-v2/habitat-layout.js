// Presentation only: leave the front/centre clear for animals and cleanup.
// Prop tuple: category, GLB name, x, z, scale (rock scale uses scene.rock).
export const HABITAT_LAYOUTS = [
  {
    props: [
      ["tree", "TreeAcacia", 1.6, -5.6, 0.85],
      ["rock", null, -1.5, -4.7, 0.65],
      ["rock", null, -0.45, -5.3, 0.26],
      ["prop", "Bush", 2.15, -2.5, 0.55],
    ],
    ponds: [],
    // Low ledge the lion leaps onto for its roar; kept off the poop spots.
    showRock: { x: -1.35, z: -0.85, size: 0.56 },
  },
  {
    props: [
      ["tree", "TreeRound", 2.0, -5.5, 0.85],
      ["rock", null, -0.3, -5.9, 0.3],
      ["prop", "Bush", 2.8, -2.8, 0.55],
      ["prop", "Bush", -2.8, -2.8, 0.45],
    ],
    ponds: [{ x: -1.7, z: -4.4, rx: 0.85, rz: 0.65, color: 0x70d1ed }],
  },
  {
    props: [
      ["tree", "TreeTall", -2.6, -5.8, 0.95],
      ["tree", "TreeTall", 2.6, -6.1, 0.78],
      ["rock", null, -1.4, -4.6, 0.28],
      ["rock", null, 1.6, -4.9, 0.25],
      ["prop", "Bush", 3.05, -2.9, 0.4],
    ],
    ponds: [],
  },
  {
    props: [
      ["tree", "TreeWillow", 2.05, -6.0, 0.8],
      ["rock", null, 1.85, -3.5, 0.42],
      ["prop", "Bush", -2.4, -6.3, 0.4],
      ["prop", "Bush", 2.4, -1.7, 0.4],
    ],
    ponds: [{ x: -0.65, z: -4.4, rx: 1.4, rz: 1.15, color: 0x6fcdef }],
  },
  {
    props: [
      ["rock", null, -1.4, -5.9, 0.65],
      ["rock", null, 0, -4.5, 0.58],
      ["rock", null, 1.35, -5.7, 0.5],
      ["prop", "Bush", 1.8, -3.8, 0.4],
    ],
    ponds: [],
  },
  {
    props: [
      ["tree", "TreeCone", 2.0, -6.3, 0.9],
      ["tree", "TreeCone", -2.2, -6.1, 0.78],
      ["prop", "Log", 1.6, -4.4, 0.8],
      ["rock", null, 0.4, -5.7, 0.28],
      ["prop", "Bush", 2.4, -2.8, 0.45],
    ],
    ponds: [{ x: -0.7, z: -0.7, rx: 1.05, rz: 0.9, color: 0x63c5d1 }],
    feedDock: { x: -0.7, z: -2.15 },
    mealPoint: { x: -0.7, y: 0.1, z: -1.4 },
  },
];

// Kinematic presentation constraint; roaming animals stay on the dry bank.
export function keepOnDryBank(point, pond, padding = 0.3) {
  const rx = pond.rx + padding,
    rz = pond.rz + padding;
  const dx = point.x - pond.x,
    dz = point.z - pond.z;
  const d2 = (dx / rx) ** 2 + (dz / rz) ** 2;
  if (d2 >= 1) return;
  if (d2 < 0.0001) {
    point.z = pond.z - rz;
    return;
  }
  const gain = 1 / Math.sqrt(d2);
  point.x = pond.x + dx * gain;
  point.z = pond.z + dz * gain;
}
