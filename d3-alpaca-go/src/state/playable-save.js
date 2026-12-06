import { D3_BALANCE } from "../data/progression.js";
// Older builds created a save just by loading the page. Presence is not play.
export function hasPlayedRanch(st) {
  if (!st?.d3) return false;
  if (st.d3.entered === true) return true;
  const actions = new Set([
    "fed",
    "cared",
    "train_started",
    "planted",
    "harvested",
    "shorn",
    "bred",
    "retired",
    "race_entered",
    "race_result",
    "intro_paused",
    "alpaca_selected",
    "upgrade_bought",
    "milestone_claimed",
  ]);
  return (
    st.d3.events?.some((e) => actions.has(e.name)) ||
    st.herd?.length > 1 ||
    st.herd?.some((a) => a.retired || a.career?.next > 0 || a.bond > 0) ||
    Object.values(st.missions || {}).some((n) => Number(n) > 0) ||
    !!st.training ||
    Object.keys(st.d3.trials || {}).length > 0 ||
    Object.values(st.d3.upgrades || {}).some(Boolean) ||
    (Number.isFinite(st.coins) && st.coins !== D3_BALANCE.initialCoins) ||
    st.carrots?.some(
      (n, i) => n !== (i === 0 ? D3_BALANCE.initialCarrots : 0),
    ) ||
    Object.values(st.wool || {}).some((n) => n > 0) ||
    Object.values(st.plots || {}).some(
      (plots) => Array.isArray(plots) && plots.some((p) => p.level >= 0),
    )
  );
}
