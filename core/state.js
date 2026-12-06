// The game state of the current playthrough. What is saved is decided by systems/save.js.
// The seed is internal only: each new game gets one, and each dungeon entry uses seed + run number.

import { randomSeedString } from './rng.js';
import { createInventory } from '../systems/inventory.js';
import { BALANCE } from '../data/balance.js';
import { DEFAULT_DUNGEON } from '../data/dungeons.js';
import { createBoard } from '../systems/jobs.js';
import { createStory } from '../systems/story.js';
import { acceptedJobOf } from '../systems/save.js';
import { t } from './i18n.js';

const emptyPresets = () => Array(BALANCE.prep.maxPresets).fill(null);

export const state = {
  name: '',                       // the Keeper's name; '' = the default name in the current language
  seed: randomSeedString(),
  runCount: 0,                    // dungeon entries so far (gives every entry a new layout)
  roster: null,                   // your companions (systems/roster.js); null until the starter is chosen
  inventory: createInventory(),   // see systems/inventory.js
  job: null,                      // accepted Plea Post job id, or null
  board: null,                    // the Plea Post and your rank (systems/jobs.js)
  story: createStory(),           // systems/story.js
  visitors: [],                   // released companions visiting the square
  passives: [],                   // team passives claimed
  bestiary: [],                   // species you have defeated at least once
  destination: DEFAULT_DUNGEON,   // the dungeon chosen at the Threshold
  presets: emptyPresets(),        // null | { name, items:[{id,qty}] }
  lastRun: { items: [] },         // automatic "Last run" preset
  lastResult: null,               // summary of the last finished run (Results scene)
  lostRun: null                   // what an abandoned run cost (shown on Continue)
};

export function newGame(name) {
  const seed = randomSeedString();
  Object.assign(state, {
    name, seed, board: createBoard(seed), story: createStory(), visitors: [], passives: [], bestiary: [], runCount: 0, roster: null, inventory: createInventory(), job: null, destination: DEFAULT_DUNGEON,
    presets: emptyPresets(), lastRun: { items: [] }, lastResult: null, lostRun: null
  });
}

export function applySave(data) {
  Object.assign(state, {
    name: data.name, seed: data.seed, runCount: data.runCount, roster: data.roster, inventory: data.inventory, job: data.job, board: data.board, story: data.story, visitors: data.visitors, passives: data.passives, bestiary: data.bestiary, destination: data.destination,
    presets: data.presets, lastRun: data.lastRun, lastResult: null, lostRun: null
  });
}

// the accepted job as an object, or null
export const acceptedJob = () => (state.board ? acceptedJobOf(state) : null);

export const displayName = () => state.name || t('name.default');