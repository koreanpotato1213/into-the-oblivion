// The move bar under the dungeon map: the moves of the companion on the field, on keys 1-4, with
// category, power and Focus. A highlighted move shows its range on the map.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { MOVES, CATEGORY_ICONS } from '../data/moves.js';
import { BALANCE } from '../data/balance.js';
import { lead } from '../systems/team.js';

const SLOTS = 4;

export function moveHud(run, { onUse }) {
  const slots = Array.from({ length: SLOTS }, (_, i) => h('button', { class: 'move-slot', tabindex: '-1', onClick: () => onUse(i) }));
  const el = h('div', { class: 'move-hud' }, slots);

  const powerText = (move) => (move.category === 'status' ? t('moves.noPower')
    : move.category === 'multi' ? t('moves.powerMulti', { n: move.power, min: BALANCE.moveRules.multiHits.min, max: BALANCE.moveRules.multiHits.max })
      : t('moves.power', { n: move.power }));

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
        slot.replaceChildren(h('span', { class: 'line1' }, h('b', {}, String(i + 1)), ' ', t('moves.locked', { n: BALANCE.moveRules.learnLevel })));
        return;
      }
      const move = { ...MOVES[id], power: MOVES[id].power + (member.powerBonus[id] || 0) };
      slot.replaceChildren(
        h('span', { class: 'line1' }, h('b', {}, String(i + 1)), h('span', { class: 'icon cat-' + move.category, title: t('cat.' + move.category) }, CATEGORY_ICONS[move.category]), h('span', { class: 'mname' }, t('move.' + id))),
        h('span', { class: 'line2' }, h('span', {}, t('cat.' + move.category) + ' · ' + powerText(move)), h('span', { class: 'focus-count mono' }, `${member.focus[id]}/${member.maxFocus[id]}`)));
    });
  };

  return { el, update };
}