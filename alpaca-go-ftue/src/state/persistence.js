import { FTUE_STEPS } from "../data/progression.js";
import { validContent } from "../systems/ranch-content.js";
export const SAVE_VERSION = 1;
export const SAVE_KEY = "alpaca-go:d3:v1";
const clone = (value) => JSON.parse(JSON.stringify(value));

export function encodeSave(state, coats, now) {
  return JSON.stringify({
    version: SAVE_VERSION,
    savedAt: now,
    state,
    coats: Object.fromEntries(
      Object.entries(coats).filter(([id]) => Number(id) >= 13),
    ),
  });
}
export function decodeSave(raw) {
  const data = JSON.parse(raw);
  if (data.version !== SAVE_VERSION)
    throw new Error("Unsupported save version");
  const s = data.state;
  if (
    !s?.d3 ||
    !Array.isArray(s.herd) ||
    !s.herd.length ||
    s.herd.length > 500 ||
    !Array.isArray(s.carrots) ||
    s.carrots.length !== 4 ||
    !s.carrots.every((n) => Number.isFinite(n) && n >= 0) ||
    !Number.isFinite(s.coins) ||
    s.coins < 0 ||
    !s.career ||
    !s.missions ||
    !s.wool ||
    !Array.isArray(s.d3.events) ||
    !Number.isFinite(s.d3.lastNow) ||
    !s.d3.upgrades ||
    !s.d3.trials ||
    !s.d3.daily ||
    !s.d3.care ||
    !FTUE_STEPS.includes(s.d3.ftue) ||
    !s.herd.every(
      (a) =>
        typeof a.id === "string" &&
        Number.isInteger(a.coat) &&
        Array.isArray(a.st) &&
        a.st.length === 5 &&
        a.st.every((n) => Number.isFinite(n) && n >= 0),
    )
  ) {
    throw new Error("Save data is incomplete");
  }
  const ids = new Set(s.herd.map((a) => a.id));
  if (!validContent(s.d3.content, ids))
    throw new Error("Invalid ranch content");
  const presentation = s.d3.pendingPresentation;
  if (
    presentation &&
    (!["retire", "born"].includes(presentation.kind) ||
      !ids.has(presentation.who) ||
      (presentation.kind === "born" &&
        (!Array.isArray(presentation.parents) ||
          presentation.parents.length !== 2 ||
          !presentation.parents.every(
            (p) =>
              p &&
              typeof p.id === "string" &&
              typeof p.name === "string" &&
              Number.isInteger(p.coat) &&
              Number.isInteger(p.cut) &&
              Array.isArray(p.skills) &&
              p.skills.every((skill) => typeof skill === "string"),
          ) ||
          !presentation.parents.some((p) => p.id === presentation.source))))
  )
    throw new Error("Invalid pending presentation");
  if (
    s.training &&
    (!ids.has(s.training.who) ||
      !Number.isFinite(s.training.start) ||
      !(s.training.ms > 0) ||
      !Array.isArray(s.training.gains) ||
      s.training.gains.length !== 5 ||
      !s.training.gains.every(Number.isFinite))
  )
    throw new Error("Invalid pending training");
  if (
    s.plots &&
    Object.values(s.plots).some(
      (plots) =>
        !Array.isArray(plots) ||
        plots.some(
          (p) =>
            !Number.isInteger(p.level) ||
            p.level < -1 ||
            p.level > 3 ||
            !Number.isFinite(p.plantedAt),
        ),
    )
  )
    throw new Error("Invalid crop timers");
  if (ids.size !== s.herd.length || !ids.has(s.d3.selected))
    throw new Error("Invalid herd");
  for (const a of s.herd)
    if (a.coat >= 13 && !data.coats?.[a.coat])
      throw new Error("Missing inherited coat");
  for (const [id, coat] of Object.entries(data.coats || {})) {
    if (
      !/^\d+$/.test(id) ||
      Number(id) < 13 ||
      typeof coat !== "object" ||
      !coat
    )
      throw new Error("Invalid coat");
  }
  return data;
}
export function loadSave(storage, key = SAVE_KEY) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return { state: null };
    try {
      return { ...decodeSave(raw), raw };
    } catch (error) {
      if (error.message === "Unsupported save version")
        return { state: null, error: error.message, raw, blocked: true };
      const backup = storage.getItem(`${key}:backup`);
      if (backup)
        try {
          return { ...decodeSave(backup), recovered: true, raw };
        } catch {}
      return { state: null, error: error.message, raw, blocked: true };
    }
  } catch (error) {
    return { state: null, error: error.message };
  }
}
export function writeSave(storage, raw, key = SAVE_KEY) {
  // setItem replaces one complete record atomically; never clear the old record first.
  const previous = storage.getItem(key);
  if (previous) {
    try {
      decodeSave(previous);
      storage.setItem(`${key}:backup`, previous);
    } catch {}
  }
  storage.setItem(key, raw);
}
export function restoreCoats(catalog, saved = {}) {
  for (const [id, coat] of Object.entries(saved)) catalog[id] = clone(coat);
}
