// Export for Asset Studio (handoff/GAME-EXPORT-SPEC.md §1).
// Writes output/zoo-tram-v2-studio-export.zip without touching the game.
//
//   node tools/export-for-studio.mjs
//
// Uses the game's own server and Playwright (already a devDependency). Edge is
// used when installed, otherwise Playwright's Chromium; STUDIO_BROWSER=<path>
// picks a specific browser executable.
import fs from "node:fs/promises";
import path from "node:path";
import zlib from "node:zlib";
import { chromium } from "playwright";
import { startServer, root } from "../server.mjs";
import { PACKS } from "../packs.js";

const GAME = "zoo-tram-v2",
  OUT = path.join(root, "output", `${GAME}-studio-export.zip`),
  ANIM_NODES = ["Head", "EyeL", "EyeR", "ArmL", "ArmR", "LegL", "LegR", "Tail", "Mane", "Hat", "MouthAt"],
  skipped = [];

// ---------------------------------------------------------------- tiny zip writer
const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const entries = [];
function add(name, data) {
  const raw = Buffer.isBuffer(data) ? data : Buffer.from(data),
    packed = /\.(png|webp|glb)$/.test(name) ? raw : zlib.deflateRawSync(raw);
  entries.push({ name, raw, packed, method: packed === raw ? 0 : 8, crc: crc32(raw) });
}
function zipBuffer() {
  const parts = [],
    central = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name),
      local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(e.method, 8);
    local.writeUInt32LE(e.crc, 14);
    local.writeUInt32LE(e.packed.length, 18);
    local.writeUInt32LE(e.raw.length, 22);
    local.writeUInt16LE(name.length, 26);
    parts.push(local, name, e.packed);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0);
    dir.writeUInt16LE(20, 4);
    dir.writeUInt16LE(20, 6);
    dir.writeUInt16LE(0x0800, 8);
    dir.writeUInt16LE(e.method, 10);
    dir.writeUInt32LE(e.crc, 16);
    dir.writeUInt32LE(e.packed.length, 20);
    dir.writeUInt32LE(e.raw.length, 24);
    dir.writeUInt16LE(name.length, 28);
    dir.writeUInt32LE(offset, 42);
    central.push(dir, name);
    offset += 30 + name.length + e.packed.length;
  }
  const size = central.reduce((n, b) => n + b.length, 0),
    end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...central, end]);
}
const png = (dataUrl) => Buffer.from(dataUrl.split(",")[1], "base64");

// ---------------------------------------------------------------- what the game draws
const ICON_USE = {
  coin: "coin currency (HUD, rewards)", gem: "gem currency", gems: "gem bundle", star: "star rating / stars",
  lock: "locked zone / item", launcher: "food launcher upgrade", tram: "tram upgrade", chef: "chef / kitchen",
  rat: "Michelin Chef event", lollipop: "School trip event candy", race: "Zoo Race event", goalxp: "Keeper Goals",
  crown: "costumes", bag: "shop", bolt: "boosts", clock: "timers / cooking clock", check: "done / ready",
  trash: "discard food", water: "drinking water", foodbox: "ready-made food box", heart: "happy / show burst",
  leaves: "giraffe food", steak: "lion food", fish: "raccoon food", smoothie: "blender food", poop: "cage dirt",
};
async function listAssets() {
  const dir = path.join(root, "assets", "icons", "clay"),
    files = (await fs.readdir(dir)).filter((f) => f.endsWith(".webp")).sort();
  return files.map((f) => {
    const id = f.slice(0, -5),
      chestLayer = /^chest.+-(open|base|lid)$/.test(id),
      chest = id.startsWith("chest"),
      size = chestLayer ? 192 : chest ? 96 : 64;
    return {
      id,
      src: "/assets/icons/clay/" + f,
      file: `assets/${id}.png`,
      type: "ui",
      use: chestLayer
        ? "chest opening animation layer (must stay aligned with the other layers of this chest)"
        : ICON_USE[id] || `UI icon: ${id}`,
      w: size,
      h: size,
      transparent: true,
    };
  });
}

// ---------------------------------------------------------------- run
const { url, close } = await startServer(0);
let browser;
try {
  browser = process.env.STUDIO_BROWSER
    ? await chromium.launch({ executablePath: process.env.STUDIO_BROWSER })
    : await chromium.launch({ channel: "msedge" }).catch(() => chromium.launch());
  const manifest = { game: GAME, assets: [], packs: [], models: [], textures: [], screens: [] };

  // 1) 2D pieces, packs, models, textures — rendered by a helper page
  const tool = await browser.newPage();
  await tool.goto(url + "/tools/studio-render.html");
  await tool.waitForFunction(() => window.studioRenderReady);

  for (const a of await listAssets()) {
    try {
      add(a.file, png(await tool.evaluate(([s, w, h]) => renderImage(s, w, h), [a.src, a.w * 2, a.h * 2])));
      const { src, ...entry } = a;
      manifest.assets.push(entry);
    } catch (e) {
      skipped.push(`asset ${a.id}: ${e.message}`);
    }
  }

  for (const p of PACKS) {
    try {
      const file = `packs/${p.id}.png`,
        data = p.current
          ? await tool.evaluate(([s, w, h]) => renderImage(s, w, h), ["/" + p.current, p.w, p.h])
          : await tool.evaluate(([w, h]) => renderPlaceholder("/assets/icons/clay/lollipop.webp", w, h, ["#ffe6f1", "#ff9fca"]), [p.w, p.h]);
      add(file, png(data));
      manifest.packs.push({ id: p.id, w: p.w, h: p.h, layers: p.layers, use: p.use, brief: p.brief, current: file });
      if (!p.current) skipped.push(`pack ${p.id}: no picture in the game yet — exported a placeholder (lollipops on pink)`);
    } catch (e) {
      skipped.push(`pack ${p.id}: ${e.message}`);
    }
  }

  const modelDir = path.join(root, "assets", "models");
  for (const f of (await fs.readdir(modelDir)).filter((f) => f.endsWith(".glb")).sort()) {
    const id = f.slice(0, -4);
    try {
      const info = await tool.evaluate(([u]) => renderModel(u, 512), ["/assets/models/" + f]),
        kit = id === "habitat-kit",
        nodes = kit
          ? [...new Set(info.names.filter((n) => n && !/^(Scene|RootNode)$/i.test(n)))]
          : ANIM_NODES.filter((n) => info.names.includes(n)),
        views = {};
      add(`models/${id}.glb`, await fs.readFile(path.join(modelDir, f)));
      for (const [v, data] of Object.entries(info.views)) {
        views[v] = `models/${id}_${v}.png`;
        add(views[v], png(data));
      }
      manifest.models.push({
        id,
        type: kit ? "scene" : "char",
        use: kit
          ? "habitat props kit — the code picks every prop by its node name"
          : `${id} — animated in code (no clips); keep every named part as its own node`,
        file: `models/${id}.glb`,
        nodes,
        clips: [],
        maxTris: Math.ceil((info.tris * 1.5) / 100) * 100,
        views,
      });
    } catch (e) {
      skipped.push(`model ${id}: ${e.message}`);
    }
  }

  try {
    add("textures/tex_maple_counter.png", png(await tool.evaluate(() => renderImage("/assets/maple-counter.webp", 1024, 1024, true))));
    manifest.textures.push({ id: "tex_maple_counter", file: "textures/tex_maple_counter.png", w: 1024, h: 1024, use: "kitchen counter wood, tiling" });
  } catch (e) {
    skipped.push("texture tex_maple_counter: " + e.message);
  }
  await tool.close();

  // 2) screenshots of real moments (test mode: no tutorial, no saves; cheat button hidden)
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await page.goto(url + "/?test");
  await page.waitForFunction(() => window.__zoo?.ready);
  await page.addStyleTag({ content: "#cheat-fab,#cheat-panel,.debug-clock{display:none!important}" });
  const shot = async (name) => {
    const file = `screens/${name}.png`;
    add(file, await page.screenshot());
    manifest.screens.push({ name, file });
  };
  const wait = (ms) => page.waitForTimeout(ms);
  try {
    await page.evaluate(() => __zoo.test.set({ started: true }));
    await wait(1500);
    await page.evaluate(() => document.getElementById("raw-steak").click());
    await wait(900);
    await shot("play_lion_kitchen");
    await page.evaluate(() => {
      __zoo.test.hungry(0, 0);
      __zoo.test.feed("steak");
    });
    await wait(2300);
    await shot("play_lion_show");
    await page.evaluate(() => __zoo.test.set({ station: 5 }));
    await wait(3000);
    await shot("play_raccoon");
    await page.evaluate(() => __zoo.test.set({ time: 0.2 }));
    for (let k = 0; k < 40 && (await page.evaluate(() => __zoo.snapshot().mode)) === "playing"; k++)
      await page.evaluate(() => __zoo.test.tick(1));
    await wait(1200);
    await shot("day_summary");
    await page.evaluate(() => document.getElementById("to-upgrades")?.click());
    await wait(4000);
    for (let k = 0; k < 6; k++) {
      const open = await page.evaluate(() => !!document.querySelector(".reward-backdrop"));
      if (!open) break;
      await page.evaluate(() => document.querySelector("[data-reward-skip]")?.click());
      await wait(300);
      await page.evaluate(() => document.querySelector("[data-reward-continue]")?.click());
      await wait(600);
    }
    await wait(800);
    await shot("zoo_map");
    await page.evaluate(() => {
      const b = document.createElement("button");
      b.dataset.action = "tab";
      b.dataset.tab = "store";
      document.querySelector(".park-bottom").append(b);
      b.click();
    });
    await wait(1200);
    await shot("shop");
  } catch (e) {
    skipped.push("screens after " + manifest.screens.length + ": " + e.message);
  }

  for (const k of Object.keys(manifest)) if (Array.isArray(manifest[k]) && !manifest[k].length) delete manifest[k];
  add("manifest.json", JSON.stringify(manifest, null, 2));
  await fs.mkdir(path.dirname(OUT), { recursive: true });
  await fs.writeFile(OUT, zipBuffer());

  console.log(`Wrote ${path.relative(root, OUT)}`);
  console.log(
    `assets ${manifest.assets?.length || 0} · packs ${manifest.packs?.length || 0} · models ${manifest.models?.length || 0} · textures ${manifest.textures?.length || 0} · screens ${manifest.screens?.length || 0}`,
  );
  if (skipped.length) console.log("Notes:\n- " + skipped.join("\n- "));
} finally {
  await browser?.close();
  await close();
}
