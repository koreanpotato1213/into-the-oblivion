// The game state of the current playthrough. What is saved is decided by systems/save.js.
// The seed is internal only: each new game gets one, and each dungeon entry uses seed + run number.

import { randomSeedString } from './rng.js';
import { createInventory } from '../systems/inventory.js';
import { BALANCE } from '../data/balance.js';
import { DEFAULT_DUNGEON } from '../data/dungeons.js';
import { t } from './i18n.js';

const emptyPresets = () => Array(BALANCE.prep.maxPresets).fill(null);

export const state = {
  name: '',                       // the Keeper's name; '' = the default name in the current language
  seed: randomSeedString(),
  runCount: 0,                    // dungeon entries so far (gives every entry a new layout)
  roster: null,                   // your companions (systems/roster.js); null until the starter is chosen
  inventory: createInventory(),   // see systems/inventory.js
  job: null,                      // accepted Job Board job id, or null
  destination: DEFAULT_DUNGEON,   // the dungeon chosen at the Threshold
  presets: emptyPresets(),        // null | { name, items:[{id,qty}] }
  lastRun: { items: [] },         // automatic "Last run" preset
  lastResult: null,               // summary of the last finished run (Results scene)
  lostRun: null                   // what an abandoned run cost (shown on Continue)
};

export function newGame(name) {
  Object.assign(state, {
    name, seed: randomSeedString(), runCount: 0, roster: null, inventory: createInventory(), job: null, destination: DEFAULT_DUNGEON,
    presets: emptyPresets(), lastRun: { items: [] }, lastResult: null, lostRun: null
  });
}

export function applySave(data) {
  Object.assign(state, {
    name: data.name, seed: data.seed, runCount: data.runCount, roster: data.roster, inventory: data.inventory, job: data.job, destination: data.destination,
    presets: data.presets, lastRun: data.lastRun, lastResult: null, lostRun: null
  });
}

export const displayName = () => state.name || t('name.default');