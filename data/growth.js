// Skill trees and team passives (DESIGN.md section 9). Numbers come from balance.js; the words are
// strings 'tree.*' and 'passive.<id>(.desc)'.

import { BALANCE } from './balance.js';

export const BRANCHES = Object.freeze(['moves', 'stats', 'mind']);

// The third node of the Moves branch is different for every species.
export const SIGNATURE_SPECIES = Object.freeze(['dolmoss', 'origale', 'patchmere', 'murkglim', 'sobwing', 'folioworm', 'smearling', 'clatterkey', 'fraycoil',
  'pipetoad', 'valvesnail', 'quillbur', 'waxwick', 'tatterkite', 'stubbin',
  'siltwhelk', 'grateling', 'bindmoth', 'inkwisp', 'cottonmaw', 'calliopede']);

export const PASSIVE_IDS = Object.freeze(Object.keys(BALANCE.growth.passives));