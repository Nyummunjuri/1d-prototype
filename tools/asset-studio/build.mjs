import { build } from "esbuild";
import fs from "node:fs/promises";
await fs.mkdir("vendor", { recursive: true });
await build({
  entryPoints: ["src/studio-3d.js"],
  bundle: true,
  format: "iife",
  globalName: "Studio3D",
  outfile: "vendor/studio-3d.js",
  minify: true,
  legalComments: "linked",
  target: "es2022",
});
await fs.copyFile("node_modules/three/LICENSE", "vendor/THREE-LICENSE.txt");
await fs.copyFile(
  "node_modules/gltf-validator/LICENSE",
  "vendor/GLTF-VALIDATOR-LICENSE.txt",
);
await fs.copyFile(
  "node_modules/gltf-validator/NOTICES",
  "vendor/GLTF-VALIDATOR-NOTICES.txt",
);
console.log("Built offline Studio 3D viewer + validator");
