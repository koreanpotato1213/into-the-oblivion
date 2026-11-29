// Monster species: your starters and the dungeon natives. Numbers come from balance.js, moves from
// moves.js. Names (ko/en) live here and are exposed to the UI as strings.js keys 'species.<id>'.
// `mark` is the placeholder shape for a wild monster on the map (pixel art comes later).
// `types` stays empty: monster types are not part of this build.

import { BALANCE } from './balance.js';
import { FORGOTTEN_BY_ID } from './forgotten.js';

function def(id, en, ko, mark = null) {
  return Object.freeze({ id, name: Object.freeze({ en, ko }), ...BALANCE.species[id], types: Object.freeze([]), mark: mark && Object.freeze(mark) });
}

export const SPECIES = Object.freeze([
  def('dolmoss', 'Dolmoss', '고임돌'),
  def('origale', 'Origale', '접바람'),
  def('patchmere', 'Patchmere', '조각이불'),
  def('murkglim', 'Murkglim', '물밑반디', { shape: 'circle', color: '#7df2d0' }),
  def('sobwing', 'Sobwing', '눈물나방', { shape: 'wings', color: '#8fd3ff' }),
  def('folioworm', 'Folioworm', '갈피벌레', { shape: 'bar', color: '#e5cf9a' }),
  def('smearling', 'Smearling', '먹얼룩', { shape: 'blot', color: '#8a78e8' }),
  def('clatterkey', 'Clatterkey', '태엽북', { shape: 'square', color: '#e0685c' }),
  def('fraycoil', 'Fraycoil', '올풀림뱀', { shape: 'triangle', color: '#d070b4' })
]);

export const SPECIES_BY_ID = Object.freeze(Object.fromEntries(SPECIES.map((s) => [s.id, s])));

// The three you choose from. The two you did not choose join later, in this order.
export const STARTER_IDS = Object.freeze(['dolmoss', 'origale', 'patchmere']);
export const NATIVE_IDS = Object.freeze(SPECIES.map((s) => s.id).filter((id) => !STARTER_IDS.includes(id)));

// Anything that can stand on the dungeon map as an enemy: a wild species or one of the Forgotten.
export const FOE_BY_ID = Object.freeze({ ...SPECIES_BY_ID, ...FORGOTTEN_BY_ID });
