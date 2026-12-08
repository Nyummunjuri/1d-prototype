// Run the existing seed search unchanged, isolated from rendering and audio.
import { initialize as helpers } from '../platform/bundle-helpers.js';
import { initialize as equipment, xD } from '../data/equipment.js';
import { initialize as catalog } from '../data/catalog.js';
import { initialize as odds } from './odds.js';
import { initialize as simulation } from './simulation.js';
import { initialize as clock } from '../platform/clock.js';
import { initialize as breeding } from '../systems/breeding-rank.js';
import { initialize as career, initCareerRules, findRaceSeed } from '../systems/career.js';

helpers(); equipment(); catalog(); odds(); simulation(); clock(); breeding(); career();
initCareerRules();
self.onmessage = ({data: {id, profile, style, place, seed, gear}}) => {
  try {
    // Equipment also affects the simulated rivals; copy the current loadout.
    for (const key of Object.keys(xD)) delete xD[key];
    Object.assign(xD, gear);
    self.postMessage({id, result: findRaceSeed(profile, style, place, seed)});
  } catch (error) {
    self.postMessage({id, error: String(error)});
  }
};
