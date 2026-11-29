// The dungeon team display: every companion with HP, Sanity and Focus; the one on the field is highlighted.

import { h } from './dom.js';
import { t } from '../core/i18n.js';
import { MOVES, MOVE_IDS } from '../data/moves.js';
import { BALANCE } from '../data/balance.js';
import { spriteElement } from './sprite.js';
import { memberLabel } from './member-label.js';

const KEYS = { strike: '1', wave: '2' };

function meter(cls) {
  const value = h('span', { class: 'mono' });
  const fill = h('div', { class: 'fill ' + cls });
  return { row: h('div', { class: 'meter' }, h('div', { class: 'bar' }, fill), value), set: (cur, max, text) => { value.textContent = text; fill.style.width = (100 * cur / max) + '%'; } };
}

export function teamPanel(run) {
  const cards = run.team.map((m) => {
    const name = h('span', { class: 'who' });
    const tag = h('span', { class: 'tag' });
    const hp = meter('hp');
    const sanity = meter('sanity');
    const focus = h('div', { class: 'focus-lines' });
    const el = h('div', { class: 'member' }, h('div', { class: 'member-top' }, spriteElement(m.species, 1), h('div', {}, name, tag)), hp.row, sanity.row, focus);
    return { el, name, tag, hp, sanity, focus };
  });

  const update = () => {
    run.team.forEach((m, i) => {
      const c = cards[i];
      const active = i === run.active;
      c.el.classList.toggle('active', active);
      c.el.classList.toggle('fainted', m.fainted);
      c.name.textContent = memberLabel(m);
      c.tag.textContent = m.fainted ? t('dungeon.fainted') : active ? t('dungeon.onField') : t('dungeon.benched');
      c.hp.set(m.hp, m.maxHp, t('dungeon.hpValue', { cur: m.hp, max: m.maxHp }));
      c.sanity.set(m.sanity, BALANCE.team.sanityMax, t('dungeon.sanityValue', { cur: m.sanity }));
      c.focus.replaceChildren(...MOVE_IDS.map((id) => h('div', { class: 'focus' + (m.focus[id] === 0 ? ' empty' : '') },
        t(active ? 'dungeon.focusLine' : 'dungeon.focusBench', { keys: KEYS[id], move: t('move.' + id), cur: m.focus[id], max: MOVES[id].maxFocus }))));
    });
  };

  return { el: h('div', { class: 'team' }, cards.map((c) => c.el)), update, activeEl: () => cards[run.active].el };
}