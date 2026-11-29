// The full key list (options menu > Controls).

import { t } from '../core/i18n.js';
import { h } from './dom.js';

const ROWS = [
  ['↑↓←→ / WASD', 'controls.walk'],
  ['Enter', 'controls.confirm'],
  ['Backspace / X', 'controls.back'],
  ['Esc', 'controls.options'],
  ['1', 'controls.move1'],
  ['2', 'controls.move2'],
  ['C', 'controls.swap'],
  ['Space', 'controls.wait'],
  ['I / Tab', 'controls.satchel']
];

export function controlsList() {
  return h('table', { class: 'keys' }, h('tbody', {},
    ...ROWS.map(([keys, what]) => h('tr', {}, h('th', {}, keys), h('td', {}, t(what))))));
}