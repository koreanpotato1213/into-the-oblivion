// Enemy types. Numbers come from balance.js. Names (ko/en) live here and are exposed to the
// UI as strings.js keys 'enemy.<id>'. Shapes are drawn in code by scenes/dungeon.js.

import { BALANCE } from './balance.js';

const E = BALANCE.dungeon.enemies;

function def(id, en, ko, shape, color) {
  return Object.freeze({ id, name: Object.freeze({ en, ko }), hp: E[id].hp, damage: E[id].damage, shape, color });
}

export const ENEMIES = Object.freeze([
  def('crawler', 'Crawler', '크롤러', 'square', '#e06c75'),
  def('stalker', 'Stalker', '스토커', 'triangle', '#e5a04a'),
  def('brute', 'Brute', '브루트', 'bigsquare', '#b07be0')
]);

export const ENEMY_BY_ID = Object.freeze(Object.fromEntries(ENEMIES.map((e) => [e.id, e])));
