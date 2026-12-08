// One simulation clock and speed rule for players and rivals.
export const SIM_STEP = 1 / 120;
// Repeating five-stage ladder; the host owns real daily counts and play limits.
export const stageForRound = round => Number.isInteger(round)&&round>0 ? (round-1)%5+1 : undefined;
export const ROUND_RULES = {
  1: {pace:.976,mistake:.04,reaction:.34,label:'ROOKIE',hint:'Jump, slide and collect carrots. A close opening race.'},
  2: {pace:.980,mistake:.035,reaction:.34,label:'CLUB',hint:'Mud joins the track. Jump it or choose another lane.'},
  3: {pace:.984,mistake:.03,reaction:.35,label:'CLUB',hint:'Run over flat blue speed strips for a burst of speed.'},
  4: {pace:.987,mistake:.025,reaction:.36,label:'PRO',hint:'Tires and linked obstacles put your timing to the test.'},
  5: {pace:.990,mistake:.02,reaction:.36,label:'PRO',hint:'Collect wings, then long-jump across two obstacles!'},
};
export function raceSpeed(state, { base, ramp }, pace = 1) {
  return base * ramp(state.x) * pace * (1+clearSpeedBonus(state)) * (state.slow > 0 ? 0.42 : state.boost > 0 ? 1.5 : 1);
}
export const clearSpeedBonus = state => Math.min(10,Math.max(0,state.clears||0))/100;
// Courses are sorted by x. Inspect only nearby obstacles instead of the full track.
export function obstacleStart(obstacles,x) {
  let lo=0,hi=obstacles.length;
  while(lo<hi){const m=(lo+hi)>>>1;if(obstacles[m].x<x)lo=m+1;else hi=m;}
  return lo;
}
