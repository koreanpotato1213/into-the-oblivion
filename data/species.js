// Monster species: your starters and the dungeon natives. Numbers come from balance.js, moves from
// moves.js. Names (ko/en) live here and are exposed to the UI as strings.js keys 'species.<id>'.
// Their pictures are in sprites.js.
// `types` stays empty: monster types are not part of this build.

import { BALANCE } from './balance.js';
import { FORGOTTEN, FORGOTTEN_BY_ID } from './forgotten.js';

function def(id, en, ko) {
  return Object.freeze({ id, name: Object.freeze({ en, ko }), ...BALANCE.species[id], types: Object.freeze([]) });
}

export const SPECIES = Object.freeze([
  def('dolmoss', 'Dolmoss', '고임돌'),
  def('origale', 'Origale', '접바람'),
  def('patchmere', 'Patchmere', '조각이불'),
  def('murkglim', 'Murkglim', '물밑반디'),
  def('sobwing', 'Sobwing', '눈물나방'),
  def('folioworm', 'Folioworm', '갈피벌레'),
  def('smearling', 'Smearling', '먹얼룩'),
  def('clatterkey', 'Clatterkey', '태엽북'),
  def('fraycoil', 'Fraycoil', '올풀림뱀'),
  def('pipetoad', 'Pipetoad', '관두꺼비'),
  def('valvesnail', 'Valvesnail', '밸브달팽이'),
  def('quillbur', 'Quillbur', '깃펜밤송이'),
  def('waxwick', 'Waxwick', '봉랍방울'),
  def('tatterkite', 'Tatterkite', '누더기연'),
  def('stubbin', 'Stubbin', '표딱지'),
  def('siltwhelk', 'Siltwhelk', '진흙고둥'),
  def('grateling', 'Grateling', '쇠창살이'),
  def('bindmoth', 'Bindmoth', '제본나방'),
  def('inkwisp', 'Inkwisp', '먹불꽃'),
  def('cottonmaw', 'Cottonmaw', '솜아귀'),
  def('calliopede', 'Calliopede', '오르간지네')
]);

export const SPECIES_BY_ID = Object.freeze(Object.fromEntries(SPECIES.map((s) => [s.id, s])));

// The three you choose from. The two you did not choose join later, in this order.
export const STARTER_IDS = Object.freeze(['dolmoss', 'origale', 'patchmere']);
export const NATIVE_IDS = Object.freeze(SPECIES.map((s) => s.id).filter((id) => !STARTER_IDS.includes(id)));
// Everything you can meet and defeat in a dungeon, in bestiary order.
export const BESTIARY_IDS = Object.freeze([...NATIVE_IDS, ...FORGOTTEN.map((f) => f.id)]);

// Anything that can stand on the dungeon map as an enemy: a wild species or one of the Forgotten.
export const FOE_BY_ID = Object.freeze({ ...SPECIES_BY_ID, ...FORGOTTEN_BY_ID });
