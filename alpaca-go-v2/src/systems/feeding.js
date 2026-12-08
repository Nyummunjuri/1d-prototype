import { scoutAction } from "./scout-goals.js";
// Resource changes only. The screen owns animation and calls this once per feed.
export function feedCarrot(state, career, carrotIndex, crop) {
  state.carrots[carrotIndex]--;
  state.missions.feed++;
  scoutAction(state, 'feeds');
  career.energy = Math.min(1, career.energy + crop.energy / 100);
  career.mood = Math.min(100, career.mood + crop.mood);
  if (crop.sp) career.sp += crop.sp;
}
