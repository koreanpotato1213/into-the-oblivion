// The move bar along the bottom of the dungeon: the moves of the companion on the field, on keys
// 1-4. Each shows which tiles it reaches (a small picture), how hard it hits (one to three swords)
// and one mark for every use that is left. A highlighted move also shows its range on the map.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { MOVES } from '../data/moves.js';
import { lead } from '../systems/team.js';
import { icon } from './icon.js';
import { rangeIcon } from './range-icon.js';
import { signs, strengthOf, ticks } from './meters.js';

const SLOTS = 4;

function swords(move, power) {
  const level = strengthOf(move.category, power);
  return level ? signs('sword', level, t('moves.strength.' + level)) : null;
}

export function moveHud(run, { onUse }) {
  const slots = Array.from({ length: SLOTS }, (_, i) => h('button', { class: 'move-slot', tabindex: '-1', onClick: () => onUse(i) }));
  const el = h('div', { class: 'move-hud' }, slots);

  // selected: the highlighted slot while choosing, or null
  const update = (selected) => {
    const member = lead(run);
    el.classList.toggle('choosing', selected !== null);
    slots.forEach((slot, i) => {
      const id = member.moves[i];
      slot.classList.toggle('selected', i === selected);
      slot.classList.toggle('empty', !id || member.focus[id] === 0);
      slot.classList.toggle('locked', !id);
      if (!id) {
        slot.replaceChildren(h('kbd', {}, String(i + 1)), icon('lock', 2), h('span', { class: 'mname' }, t('moves.locked')));
        return;
      }
      const move = MOVES[id];
      slot.replaceChildren(h('kbd', {}, String(i + 1)), rangeIcon(move.category),
        h('span', { class: 'move-body' },
          h('span', { class: 'line1' }, h('span', { class: 'mname' }, t('move.' + id)), swords(move, move.power + (member.powerBonus[id] || 0))),
          ticks(member.focus[id], member.maxFocus[id])));
    });
  };

  return { el, update };
}