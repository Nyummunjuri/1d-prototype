export const ORIGINAL_SAVE_KEY = "alpaca-go:original:v1";
const finite = (n) => Number.isFinite(n) && n >= 0;
export function encodeOriginalSave(state, coats, now) {
  return JSON.stringify({
    version: 1,
    mode: "original",
    savedAt: now,
    state,
    coats: Object.fromEntries(
      Object.entries(coats).filter(([id]) => Number(id) >= 13),
    ),
  });
}
export function decodeOriginalSave(raw) {
  const data = JSON.parse(raw),
    s = data.state;
  if (data.version !== 1 || data.mode !== "original")
    throw Error("Unsupported save version");
  if (
    !s?.original ||
    s.d3 ||
    !s.original.lessons ||
    !finite(s.original.lastNow) ||
    !Array.isArray(s.herd) ||
    !s.herd.length ||
    s.herd.length > 500 ||
    !s.herd.every(
      (a) =>
        typeof a.id === "string" &&
        Number.isInteger(a.coat) &&
        Array.isArray(a.st) &&
        a.st.length === 5 &&
        a.st.every(finite),
    ) ||
    !Array.isArray(s.carrots) ||
    s.carrots.length !== 4 ||
    !s.carrots.every(finite) ||
    !finite(s.coins) ||
    !finite(s.gems) ||
    !s.career ||
    !s.missions ||
    !s.claimed ||
    !s.wool ||
    !s.built ||
    !Number.isInteger(s.ranchLvl) ||
    s.ranchLvl < 3
  )
    throw Error("Save data is incomplete");
  const ids = new Set(s.herd.map((a) => a.id));
  if (ids.size !== s.herd.length || !ids.has(s.career.who))
    throw Error("Invalid herd");
  if (
    s.training &&
    (!ids.has(s.training.who) ||
      !finite(s.training.start) ||
      !finite(s.training.ms) ||
      !finite(s.training.k) ||
      !["speed", "stamina", "power", "guts", "wit"].includes(s.training.item))
  )
    throw Error("Invalid pending training");
  if (
    Object.values(s.plots || {}).some(
      (plots) =>
        !Array.isArray(plots) ||
        plots.some(
          (p) =>
            !Number.isInteger(p.level) ||
            p.level < -1 ||
            p.level > 3 ||
            !finite(p.plantedAt),
        ),
    )
  )
    throw Error("Invalid crop timers");
  for (const a of s.herd)
    if (a.coat >= 13 && !data.coats?.[a.coat])
      throw Error("Missing inherited coat");
  for (const [id, coat] of Object.entries(data.coats || {}))
    if (
      !/^\d+$/.test(id) ||
      Number(id) < 13 ||
      !coat ||
      typeof coat !== "object"
    )
      throw Error("Invalid inherited coat");
  return data;
}
export function loadOriginalSave(storage, key = ORIGINAL_SAVE_KEY) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return { state: null };
    try {
      return { ...decodeOriginalSave(raw), raw };
    } catch (error) {
      if (error.message !== "Unsupported save version") {
        try {
          const backup = storage.getItem(key + ":backup");
          if (backup)
            return { ...decodeOriginalSave(backup), raw, recovered: true };
        } catch {}
      }
      return { state: null, raw, blocked: true, error: error.message };
    }
  } catch (error) {
    return { state: null, error: error.message };
  }
}
export function writeOriginalSave(storage, raw, key = ORIGINAL_SAVE_KEY) {
  decodeOriginalSave(raw);
  const previous = storage.getItem(key);
  if (previous) {
    try {
      decodeOriginalSave(previous);
      storage.setItem(key + ":backup", previous);
    } catch {}
  }
  storage.setItem(key, raw);
}
