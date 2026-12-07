import { calculateRaceOdds } from "../race/odds.js";
import { es } from "../data/equipment.js";

// UI and the session use this same snapshot. No terrain/skill promises are
// inferred from an art label: the current outcome rules are stats/mood/style.
export function racePreparation(
  alpaca,
  spec,
  style = spec?.style || "Pace",
  career = false,
) {
  if (!spec) return null;
  const stats = es(alpaca.coat, alpaca.st);
  return {
    style,
    mood: alpaca.mood ?? 70,
    needs: spec.need.map(([stat, want]) => ({ stat, have: stats[stat], want })),
    ...calculateRaceOdds(alpaca, spec.need, style, spec.style, career),
  };
}
