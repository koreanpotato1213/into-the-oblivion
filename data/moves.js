// The player's two moves. Each has its own Focus pool; every use costs 1 Focus. There is no free attack.
// Names are strings.js keys 'move.<id>'. Numbers come from balance.js.

import { BALANCE } from './balance.js';

const M = BALANCE.dungeon.moves;

export const MOVE_IDS = Object.freeze(['strike', 'wave']);

export const MOVES = Object.freeze({
  strike: Object.freeze({ id: 'strike', damage: M.strike.damage, maxFocus: M.strike.maxFocus, shape: 'front' }),
  wave: Object.freeze({ id: 'wave', damage: M.wave.damage, maxFocus: M.wave.maxFocus, shape: 'adjacent' })
});
