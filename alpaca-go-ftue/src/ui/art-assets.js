// Incremental registry for new art. Existing game art keeps its legacy paths.
export const ART = [
  {
    id: "item_carrot_juice",
    w: 512,
    h: 512,
    type: "art",
    use: "Care Treat icon and floating prop, D3 and demo",
    anchor: [256, 256],
    fallback: "./img/feature/carrot-juice.webp",
  },
];
const entries = new Map(ART.map((entry) => [entry.id, entry]));
const overrides = new Map();
let manifest;

export function artFallback(id) {
  return entries.get(id)?.fallback;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Art could not load: " + url));
    image.src = url;
  });
}

function override(id) {
  if (!overrides.has(id)) {
    // One manifest request, only listed registered pieces are fetched. Gameplay
    // and the visible built-in image never wait for the manifest or replacement.
    manifest ||=
      location.protocol === "file:"
        ? Promise.resolve({})
        : fetch("./assets/manifest.json")
            .then((response) => (response.ok ? response.json() : {}))
            .catch(() => ({}));
    overrides.set(
      id,
      manifest
        .then(async (map) => {
          const file = map?.[id];
          if (
            typeof file !== "string" ||
            !file ||
            /[\\:#?]/.test(file) ||
            file.startsWith("/") ||
            file.split("/").some((part) => part === "..")
          )
            return null;
          const base = new URL("./assets/", document.baseURI);
          const url = new URL(file, base);
          if (!url.href.startsWith(base.href)) return null;
          return loadImage(url.href);
        })
        .catch(() => null),
    );
  }
  return overrides.get(id);
}

// Returns false for a legacy ID, leaving its existing caller responsible for it.
export function bindArtImage(image, id) {
  const entry = entries.get(id);
  if (!entry) return false;
  image.dataset.artId = id;
  image.src = entry.fallback;
  override(id).then((loaded) => {
    if (!loaded || image.dataset.artId !== id) return;
    image.onerror = () => {
      image.onerror = null;
      image.src = entry.fallback;
    };
    image.src = loaded.src;
  });
  return true;
}

async function render(id, frame, scale = 2) {
  const entry = entries.get(id);
  if (!entry) throw new Error("Unregistered art: " + id);
  const image = (await override(id)) || (await loadImage(entry.fallback));
  const canvas = document.createElement("canvas");
  canvas.width = entry.w * scale;
  canvas.height = entry.h * scale;
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

// Coverage is intentionally just the new piece, not a full-game readiness claim.
window.__ART = { list: ART, render };
