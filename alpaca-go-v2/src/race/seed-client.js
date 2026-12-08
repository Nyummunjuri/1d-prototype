import { xD } from '../data/equipment.js';
import { Gi, Rv } from './simulation.js';
import { findRaceSeed } from '../systems/career.js';

let worker, unavailable = false, nextId = 0;
const pending = new Map();
function stopWorker() {
  unavailable = true;
  worker?.terminate();
  worker = null;
  for (const task of pending.values()) task.reject(new Error('Seed worker unavailable'));
  pending.clear();
}
export function warmSeedWorker() {
  if (worker || unavailable) return worker;
  try {
    worker = new Worker(new URL('./seed-worker.js', import.meta.url), {type:'module'});
    worker.onmessage = ({data}) => {
      const task = pending.get(data.id);
      if (!task) return;
      pending.delete(data.id);
      data.error ? task.reject(new Error(data.error)) : task.resolve(data.result);
    };
    worker.onerror = event => { event.preventDefault(); stopWorker(); };
    worker.onmessageerror = stopWorker;
  } catch { stopWorker(); }
  return worker;
}
export async function findRaceSeedAsync(profile, style, place, seed) {
  const snapshot = structuredClone(profile), gear = {...xD}, id = ++nextId;
  try {
    const active = warmSeedWorker();
    if (!active) throw new Error('No worker');
    return await new Promise((resolve, reject) => {
      pending.set(id, {resolve, reject});
      try { active.postMessage({id, profile:snapshot, style, place, seed, gear}); }
      catch (error) { pending.delete(id); reject(error); }
    });
  } catch {
    // Retain the original behavior if workers are disabled by the host browser.
    const current = Rv();
    try { return findRaceSeed(snapshot, style, place, seed); }
    finally { Gi(current); }
  }
}
