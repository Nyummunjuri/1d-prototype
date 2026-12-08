export const JUMP_TIME = 0.72, SLIDE_TIME = 0.78;
export const WING_JUMP_TIME=1.5;
// A press in the air queues one next move; the latest press wins. No mid-air slide teleport.
export function requestAction(s, action) {
  if(s.air>0){s.queued=action;return false;}
  if(action==='jump'){
    s.wingFlight=!!s.wings;s.airSpan=s.wingFlight?WING_JUMP_TIME:JUMP_TIME;
    if(s.wingFlight){s.wings=false;s.wingJumps=(s.wingJumps||0)+1;}
    s.air=s.airSpan;s.duck=0;s.land=0;return true;
  }
  if(s.duck<=0){s.duck=SLIDE_TIME;s.land=0;return true;}
  return false;
}
export function consumeQueuedAction(s) {
  if(s.air>0||!s.queued)return null;
  const action=s.queued;s.queued=null;
  return requestAction(s,action)?action:null;
}
const clamp = n => Math.max(0, Math.min(1, n));
export function motionOf(s) {
  const span=s.airSpan||JUMP_TIME,elapsed=span-s.air;
  const flight = clamp((elapsed - 0.055) / (span - 0.055));
  const lift = s.air > 0 && elapsed > 0.055 ? Math.sin(flight * Math.PI) * (s.wingFlight?90:64) : 0;
  const prep = s.air > 0 && elapsed < 0.055 ? Math.sin(clamp(elapsed / 0.055) * Math.PI) : 0;
  const slide = s.duck > 0 ? Math.min(clamp((SLIDE_TIME - s.duck) / 0.075), clamp(s.duck / 0.09)) : 0;
  return { lift, prep, slide, land: clamp((s.land || 0) / 0.16), flight };
}
export function tickActions(s, dt) {
  const wasAir = s.air;
  for (const k of ['air','duck','land','hurt','slow','boost','flash']) s[k] = Math.max(0, (s[k] || 0) - dt);
  if (wasAir > 0 && s.air === 0){s.land=0.16;s.wingFlight=false;}
}
export const obstacleHalfWidth = type => ({ hurdle: 10, hole: 28, bar: 26, mud: 36 }[type] || 0);
// Credit the whole obstacle, not a lane dodge or just reaching its centre.
// Each runner owns candidates; shared course objects never hold bot progress.
export function trackObstacleClear(state, obstacle, before, eligible) {
  const half=obstacleHalfWidth(obstacle.t);
  if(!half)return false;
  const candidates=state.clearCandidates||(state.clearCandidates=new Set());
  if(!eligible){candidates.delete(obstacle);return false;}
  if(before<=obstacle.x-half&&state.x>=obstacle.x-half)candidates.add(obstacle);
  if(state.x>obstacle.x+half&&candidates.delete(obstacle)){
    state.clears=(state.clears||0)+1;
    return true;
  }
  return false;
}
export function clearsObstacle(s, type) {
  const m = motionOf(s);
  if (type === 'bar') return m.slide >= 0.9 && m.lift < 1;
  return m.lift >= (type === 'hurdle' ? 24 : type === 'hole' ? 25 : 8);
}
