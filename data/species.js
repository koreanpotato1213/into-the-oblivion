// Companion species. Numbers come from balance.js. Names (ko/en) live here and are exposed to the UI
// as strings.js keys 'species.<id>'. `moves` lists the starting moves shown on the starter cards
// (strings 'smove.<id>' and 'cat.<category>'); they are not used in combat until the move update.
// `types` stays empty: monster types are not part of this build.

import { BALANCE } from './balance.js';

function def(id, en, ko, moves) {
  return Object.freeze({
    id, name: Object.freeze({ en, ko }), ...BALANCE.species[id], types: Object.freeze([]),
    moves: Object.freeze(moves.map(([move, category]) => Object.freeze({ id: move, category })))
  });
}

export const SPECIES = Object.freeze([
  def('dolmoss', 'Dolmoss', '고임돌', [['pebble_jab', 'single'], ['tumbledown', 'surround'], ['brace', 'status']]),
  def('origale', 'Origale', '접바람', [['paper_dart', 'line'], ['crease_peck', 'multi'], ['sharpen_folds', 'status']]),
  def('patchmere', 'Patchmere', '조각이불', [['patch_bump', 'single'], ['heavy_quiet', 'room'], ['lullaby_hum', 'status']])
]);

export const SPECIES_BY_ID = Object.freeze(Object.fromEntries(SPECIES.map((s) => [s.id, s])));

// The three you choose from. The two you did not choose join later, in this order.
export const STARTER_IDS = Object.freeze(['dolmoss', 'origale', 'patchmere']);