// The Forgotten: horror enemies of some dungeons. They are not a species you can keep and they can
// never be recruited. Unsettling, never graphic. Numbers come from balance.js.

import { BALANCE } from './balance.js';

function def(id, en, ko, mark) {
  return Object.freeze({ id, name: Object.freeze({ en, ko }), ...BALANCE.forgotten[id], power: 0, guard: 0, nerve: 0, mark: Object.freeze(mark) });
}

export const FORGOTTEN = Object.freeze([
  def('smiling_steward', 'The Smiling Steward', '웃는 안내원', { shape: 'mask', color: '#e9e2d0', trim: '#b3374a' }),
  def('unstrung', 'The Unstrung', '줄 끊긴 인형', { shape: 'doll', color: '#c9b59a', trim: '#6b4a56' })
]);

export const FORGOTTEN_BY_ID = Object.freeze(Object.fromEntries(FORGOTTEN.map((f) => [f.id, f])));