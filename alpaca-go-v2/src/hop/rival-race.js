// Trial tuning for this prototype, not numbers taken from another game.
import { tickActions, clearsObstacle, obstacleHalfWidth, requestAction, consumeQueuedAction, trackObstacleClear } from './actions.js';
import { raceSpeed, ROUND_RULES, obstacleStart } from './race-rules.js';
export const RIVAL_LEVELS = {
  easy: { pace: 0.985, mistake: 0.32, reaction: 0.24 },
  // With route-aware boosts, a perfect pro must remain beatable by a clean player.
  hard: { pace: 0.990, mistake: 0.055, reaction: 0.36 },
};

export function createRivals(entries, difficulty = "mixed", round) {
  return entries.map((entry, i) => {
    const level = entry.difficulty || (difficulty === "easy" || difficulty === "hard" ? difficulty : i < 2 ? "hard" : "easy");
    const tuning = (!entry.difficulty&&ROUND_RULES[round]) || RIVAL_LEVELS[level] || RIVAL_LEVELS.easy;
    const lane = Number.isInteger(entry.lane) ? Math.max(0, Math.min(2, entry.lane)) : [0, 2, 0, 2][i % 4];
    return { ...entry, difficulty: level, badge:tuning.label||(level==='hard'?'PRO':'ROOKIE'), pace: Number.isFinite(entry.pace) ? Math.max(0.1, entry.pace) : tuning.pace * (1 - (i % 2) * 0.007),
      mistake: tuning.mistake, reaction: tuning.reaction, lane, x: i < 2 ? 0 : -64 * Math.floor(i / 2),
      y: [205, 262, 319][lane], stride: i * 0.23, air: 0, duck: 0, slow: 0, boost: 0,
      flash: 0, hurt: 0, land: 0, hits: 0, clears:0, wings:false,wingFlight:false,pickups:0,wingJumps:0,at: null, decisions: new Set(), routes: new Set(), passed: new Set() };
  });
}

export function stepRivals(rivals, obstacles, dt, time, { base, ramp, track, random = Math.random }) {
  for (const r of rivals) {
    if (r.at != null) continue;
    const speed = raceSpeed(r, { base, ramp }, r.pace);
    tickActions(r, dt);
    consumeQueuedAction(r);
    const start=obstacleStart(obstacles,r.x-36);
    let route;
    for(let i=start;r.x>(r.routeUntil??-Infinity)&&i<obstacles.length&&obstacles[i].x<r.x+speed*.95;i++){
      const o=obstacles[i];if(o.group!=null&&o.x>=r.x&&!r.routes.has(o.group)){route=o;break;}
    }
    if (route) {
      r.routes.add(route.group);r.routeUntil=route.x;
      for(let i=start;i<obstacles.length&&obstacles[i].x<=route.x+1200;i++)if(obstacles[i].group===route.group)r.routeUntil=Math.max(r.routeUntil,obstacles[i].x);
      if(random()>=r.mistake)r.lane=route.safeLane;
    }
    r.y += ([205,262,319][r.lane]-r.y)*Math.min(1,dt*14);
    let next;
    for(let i=start;i<obstacles.length&&obstacles[i].x<=r.x+speed*r.reaction;i++){
      const o=obstacles[i];if(o.lane===r.lane&&o.x>=r.x&&!r.decisions.has(o)){next=o;break;}
    }
    if (next) {
      r.decisions.add(next);
      if (random() >= r.mistake) {
        if (next.t === "bar") requestAction(r,'slide');
        else if (["hurdle", "hole", "mud"].includes(next.t)&&!r.wingFlight) requestAction(r,'jump');
      }
    }
    const before = r.x;
    r.x += speed * dt;
    r.stride = (r.stride + (r.x - before) / 92) % 1;
    for (let i=start;i<obstacles.length&&obstacles[i].x<=r.x+36;i++) {
      const o=obstacles[i];
      const half = obstacleHalfWidth(o.t);
      const inLane=Math.abs([205,262,319][o.lane]-r.y)<=23,clear=clearsObstacle(r,o.t);
      trackObstacleClear(r,o,before,!r.passed.has(o)&&r.lane===o.lane&&inLane&&clear);
      if (!inLane || r.passed.has(o) || o.x+half < before || o.x-half > r.x) continue;
      if (['hurdle','hole','bar'].includes(o.t) && !clear) {
        r.slow = 1.25; r.flash = 0.3; r.hurt = 0.9; r.air = 0; r.duck = 0;r.wingFlight=false; r.queued=null;r.hits++; r.passed.add(o);
      } else if (o.t === 'mud' && !clear) { r.slow = 1; r.passed.add(o); }
      else if (o.t === 'boost' && r.air <= 0) { r.boost = Math.max(r.boost,1.6);r.pickups++;r.passed.add(o); }
      else if (o.t === 'item') { r.boost = Math.max(r.boost,2.4);r.pickups++;r.passed.add(o); }
      else if (o.t === 'wings') { r.wings=true;r.pickups++;r.passed.add(o); }
      else if (r.x > o.x+half) r.passed.add(o);
    }
    if (r.x >= track) { r.at = time - dt + (track - before) / speed; r.x = track; }
  }
}
